// Conector Fuse Admin v1 (/fuse-admin/v1): o painel Fuse Control lê contas, métricas e assinaturas e age sobre elas.
// Toda chamada vem assinada com HMAC-SHA256(FUSE_ADMIN_KEY, ts \n MÉTODO \n caminho com query \n corpo cru).
// Sem FUSE_ADMIN_KEY (32+ caracteres) as rotas respondem 404. "Usuário" aqui é o dono de um restaurante.
import { createHmac, timingSafeEqual } from 'node:crypto';
import express, { Router, type ErrorRequestHandler, type RequestHandler } from 'express';
import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { env } from '../../lib/env';
import { restaurantStatusEmail, passwordResetEmail } from '../../lib/emails';
import { logger } from '../../lib/logger';
import { mailConfigured, sendMail } from '../../lib/mailer';
import { menuChanged } from '../../lib/menuCache';
import { issuePasswordLink } from '../../lib/passwordTokens';
import { prisma } from '../../lib/prisma';
import { router as adminRouter } from '../admin/router';
import { adminRouter as billingRouter } from '../billing/router';

const WINDOW_MS = 5 * 60_000;
const DAY_MS = 86_400_000;
const PAID = ['CONFIRMED', 'RECEIVED', 'RECEIVED_IN_CASH'];

class FuseError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export const signFuse = (key: string, ts: string, method: string, path: string, body: string) =>
  createHmac('sha256', key).update(`${ts}\n${method}\n${path}\n${body}`).digest('hex');

/** Assinaturas de ações já aceitas, até vencerem: a mesma ação copiada não roda duas vezes. */
const used = new Map<string, number>();

const verify: RequestHandler = (req, _res, next) => {
  const key = env.FUSE_ADMIN_KEY;
  if (!key) throw new FuseError(404, 'Não encontrado');
  const ts = req.get('x-fuse-timestamp') ?? '';
  if (!/^\d{13}$/.test(ts) || Math.abs(Date.now() - Number(ts)) > WINDOW_MS) throw new FuseError(401, 'Assinatura expirada ou ausente');
  const raw = Buffer.isBuffer(req.body) ? req.body.toString('utf8') : '';
  const want = signFuse(key, ts, req.method, req.originalUrl, raw);
  const got = Buffer.from(req.get('x-fuse-signature') ?? '');
  if (got.length !== want.length || !timingSafeEqual(got, Buffer.from(want))) throw new FuseError(401, 'Assinatura inválida');
  if (req.method !== 'GET') {
    for (const [s, until] of used) if (until < Date.now()) used.delete(s);
    if (used.has(want)) throw new FuseError(401, 'Chamada repetida');
    used.set(want, Number(ts) + WINDOW_MS);
  }
  next();
};

const select = {
  id: true, name: true, email: true, active: true, createdAt: true, lastLoginAt: true,
  restaurant: { select: { id: true, name: true, slug: true, plan: true, status: true, billing: { select: { phone: true, asaasSubscriptionId: true, status: true } } } },
} satisfies Prisma.UserSelect;
type Owner = Prisma.UserGetPayload<{ select: typeof select }>;

const isBlocked = (o: Owner) => !o.active || o.restaurant?.status === 'SUSPENDED';
const toUser = (o: Owner) => ({
  id: o.id, name: o.name, email: o.email, phone: o.restaurant?.billing?.phone ?? null, plan: o.restaurant?.plan ?? null,
  status: isBlocked(o) ? 'blocked' : 'active', created_at: o.createdAt.toISOString(),
});
const find = async (id: string) => {
  const o = await prisma.user.findFirst({ where: { id, role: 'OWNER' }, select });
  if (!o) throw new FuseError(404, 'Usuário não encontrado');
  return o;
};

const ListQuery = z.object({
  q: z.string().trim().max(200).default(''),
  status: z.string().default(''),
  page: z.coerce.number().int().min(1).catch(1),
  per_page: z.coerce.number().int().min(1).catch(50).transform((n) => Math.min(n, 200)),
});
const Period = z.object({ from: z.coerce.date().optional(), to: z.coerce.date().optional() });
const Action = z.object({
  action: z.string(), plan: z.string().optional(),
  reason: z.string().trim().min(1).max(500), actor: z.string().trim().min(1).max(200),
});
const parse = <T extends z.ZodType>(schema: T, input: unknown): z.output<T> => {
  const r = schema.safeParse(input);
  if (!r.success) throw new FuseError(400, `Campo inválido: ${r.error.issues[0]?.path.join('.') ?? ''}`);
  return r.data;
};

export const router = Router();
router.use(express.raw({ type: () => true, limit: '100kb' }), verify);

router.get('/capabilities', (_req, res) => {
  res.json({ version: '1', app: 'garfeed', features: ['health', 'metrics', 'users', 'actions', 'billing', 'super_admin'] });
});

router.get('/health', async (_req, res) => {
  const ok = await prisma.$queryRaw`SELECT 1`.then(() => true, () => false);
  res.json({ ok, version: '1', checks: { db: ok ? 'ok' : 'fail' } });
});

router.get('/metrics/summary', async (req, res) => {
  const p = parse(Period, req.query);
  const to = p.to ?? new Date();
  const from = p.from ?? new Date(to.getTime() - 30 * DAY_MS);
  // Só existe a data do último login: períodos passados contam a menos.
  const active = (days: number) => prisma.user.count({ where: { role: 'OWNER', lastLoginAt: { gte: new Date(to.getTime() - days * DAY_MS), lte: to } } });
  const [signups, daily, monthly, paying, revenue] = await Promise.all([
    prisma.user.count({ where: { role: 'OWNER', createdAt: { gte: from, lte: to } } }),
    active(1),
    active(30),
    prisma.billing.count({ where: { asaasSubscriptionId: { not: null }, status: { in: ['OK', 'PENDING', 'OVERDUE'] }, restaurant: { invoices: { some: { status: { in: PAID } } } } } }),
    prisma.billingPayment.aggregate({ _sum: { valueCents: true }, where: { status: { in: PAID }, paidAt: { gte: from, lte: to } } }),
  ]);
  res.json({ signups, active_daily: daily, active_monthly: monthly, paying, revenue_cents: revenue._sum.valueCents ?? 0, currency: 'BRL' });
});

router.get('/users', async (req, res) => {
  const { q, status, page, per_page: take } = parse(ListQuery, req.query);
  if (status && status !== 'active' && status !== 'blocked') { res.json({ total: 0, page, users: [] }); return; }
  const like = { contains: q, mode: 'insensitive' as const };
  const blocked: Prisma.UserWhereInput = { OR: [{ active: false }, { restaurant: { is: { status: 'SUSPENDED' } } }] };
  const where: Prisma.UserWhereInput = {
    role: 'OWNER',
    AND: [
      q ? { OR: [{ name: like }, { email: like }, { restaurant: { is: { OR: [{ name: like }, { slug: like }] } } }] } : {},
      status === 'blocked' ? blocked : status === 'active' ? { NOT: blocked } : {},
    ],
  };
  const [total, rows] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({ where, select, orderBy: [{ createdAt: 'desc' }, { id: 'asc' }], skip: (page - 1) * take, take }),
  ]);
  res.json({ total, page, users: rows.map(toUser) });
});

router.get('/users/:id', async (req, res) => {
  const o = await find(req.params.id);
  res.json({ user: toUser(o), extra: { restaurante: o.restaurant?.name, endereco: o.restaurant?.slug, situacao: o.restaurant?.status, cobranca: o.restaurant?.billing?.status ?? 'NONE', ultimo_login: o.lastLoginAt?.toISOString() ?? null } });
});

router.post('/users/:id/actions', async (req, res) => {
  let json: unknown;
  try { json = JSON.parse((req.body as Buffer).toString('utf8')); } catch { throw new FuseError(400, 'Corpo não é JSON válido'); }
  const b = parse(Action, json);
  const o = await find(String(req.params.id));
  const r = o.restaurant;
  if (!r) throw new FuseError(400, 'Conta sem restaurante');

  if (b.action === 'block' || b.action === 'unblock') {
    const suspend = b.action === 'block';
    if ((r.status === 'SUSPENDED') !== suspend) {
      await prisma.restaurant.update({ where: { id: r.id }, data: { status: suspend ? 'SUSPENDED' : 'ACTIVE' } });
      await menuChanged(r.id); // o status muda canOrder no cardápio público
      const owners = await prisma.user.findMany({ where: { restaurantId: r.id, role: 'OWNER', active: true } });
      for (const w of owners) sendMail({ to: w.email, ...restaurantStatusEmail({ name: w.name, restaurantName: r.name, suspended: suspend, loginUrl: `${env.PAINEL_URL}/login` }) });
    }
  } else if (b.action === 'set_plan') {
    const plan = parse(z.enum(['ESSENTIAL', 'PRO', 'NETWORK']), b.plan);
    if (r.billing?.asaasSubscriptionId) throw new FuseError(400, 'Este restaurante tem assinatura no Asaas; troque o plano pela assinatura');
    await prisma.restaurant.update({ where: { id: r.id }, data: { plan } });
    await menuChanged(r.id); // o plano liga/desliga a marca própria no cardápio
  } else if (b.action === 'reset_access') {
    if (!o.active) throw new FuseError(400, 'Este usuário está desativado');
    if (!mailConfigured()) throw new FuseError(400, 'Envio de e-mail não configurado');
    sendMail({ to: o.email, ...passwordResetEmail({ name: o.name, url: await issuePasswordLink(o.id, 'PASSWORD_RESET') }) });
  } else throw new FuseError(400, 'Ação não suportada neste app');

  // O Garfeed não tem tabela de auditoria: a trilha fica no log da API e na Auditoria do Fuse Control.
  logger.info({ fuse: { action: b.action, userId: o.id, restaurantId: r.id, plan: b.plan, reason: b.reason, actor: b.actor } }, 'fuse-admin: ação');
  res.json({ ok: true, user: toUser(await find(o.id)) });
});

const SUB_STATUS = { OK: 'active', PENDING: 'active', OVERDUE: 'past_due', CANCELED: 'canceled', NONE: 'canceled' } as const;
router.get('/billing/subscriptions', async (req, res) => {
  const rows = await prisma.billing.findMany({
    where: { valueCents: { not: null }, status: { not: 'NONE' } },
    include: { restaurant: { select: { plan: true, users: { where: { role: 'OWNER' }, orderBy: { createdAt: 'asc' }, take: 1, select: { id: true } } } } },
    orderBy: { updatedAt: 'desc' },
    take: 1000,
  });
  const subscriptions = rows.flatMap((b) => (b.restaurant.users[0] ? [{
    user_id: b.restaurant.users[0].id, plan: b.restaurant.plan, status: SUB_STATUS[b.status], amount_cents: b.valueCents ?? 0, currency: 'BRL',
    interval: b.cycle === 'YEARLY' ? 'year' : 'month', current_period_end: b.nextDueDate?.toISOString() ?? null,
  }] : [])).filter((s) => !req.query.status || s.status === req.query.status);
  res.json({ subscriptions });
});

// ---------- Super admin completo pelo painel: as mesmas rotas, regras e validações de /admin ----------
const asPanelAdmin: RequestHandler = async (req, res, next) => {
  if (req.body?.length) {
    try { req.body = JSON.parse((req.body as Buffer).toString('utf8')); } catch { throw new FuseError(400, 'Corpo não é JSON válido'); }
  } else req.body = {};
  const admin = await prisma.user.findFirst({ where: { role: 'SUPERADMIN', active: true }, orderBy: { createdAt: 'asc' }, select: { id: true } });
  if (!admin) throw new FuseError(503, 'Nenhum super admin ativo no Garfeed');
  req.auth = { sub: admin.id, role: 'SUPERADMIN', restaurantId: null, sector: null };
  if (req.method !== 'GET') res.on('finish', () => logger.info({ fuse: { method: req.method, path: req.originalUrl, status: res.statusCode, actor: req.get('x-fuse-actor')?.slice(0, 100) } }, 'fuse-admin: super admin'));
  next();
};
router.use('/internal/admin/billing', asPanelAdmin, billingRouter);
router.use('/internal/admin', asPanelAdmin, adminRouter);

router.use((_req, _res, next) => next(new FuseError(404, 'Não encontrado')));

const onError: ErrorRequestHandler = (err, req, res, next) => {
  if (err instanceof FuseError) { res.status(err.status).json({ error: err.message }); return; }
  if (req.path.startsWith('/internal/')) { next(err); return; } // erros do admin seguem o tratamento do próprio app
  logger.error({ err }, 'fuse-admin');
  res.status(500).json({ error: 'Erro interno' });
};
router.use(onError);
