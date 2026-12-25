// Conector do painel Fuse Control: assinatura, dados mínimos e ações.
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import request from 'supertest';

const KEY = vi.hoisted(() => (process.env.FUSE_ADMIN_KEY = 'ab'.repeat(32)));

import { prisma } from '../src/lib/prisma';
import { signFuse } from '../src/modules/fuseAdmin/router';
import { app, dropRestaurants, makeRestaurant, type Fixture } from './helpers';

const BASE = '/fuse-admin/v1';
let a: Fixture;
let owner = '';
let seq = 0;
const call = (method: 'GET' | 'POST' | 'PATCH', path: string, body?: object, o: { key?: string; ts?: string } = {}) => {
  const raw = body ? JSON.stringify(body) : '';
  const ts = o.ts ?? String(Date.now() + seq++); // horário único: chamadas iguais no mesmo ms não viram repetição
  const r = request(app)[method.toLowerCase() as 'get' | 'post' | 'patch'](BASE + path)
    .set('x-fuse-timestamp', ts).set('x-fuse-signature', signFuse(o.key ?? KEY, ts, method, BASE + path, raw));
  return raw ? r.set('content-type', 'application/json').send(raw) : r;
};
const act = (action: string, extra: object = {}) => call('POST', `/users/${owner}/actions`, { action, reason: 'teste', actor: 'dono@fuse', ...extra });

beforeAll(async () => {
  a = await makeRestaurant();
  owner = (await prisma.user.findFirstOrThrow({ where: { restaurantId: a.r.id, role: 'OWNER' } })).id;
});
afterAll(() => dropRestaurants(a.r.id));

describe('fuse-admin', () => {
  it('recusa sem assinatura, com chave errada, fora do horário e ação repetida', async () => {
    expect((await request(app).get(`${BASE}/users`)).status).toBe(401);
    expect((await call('GET', '/users', undefined, { key: 'cd'.repeat(32) })).status).toBe(401);
    expect((await call('GET', '/users', undefined, { ts: String(Date.now() - 6 * 60_000) })).status).toBe(401);
    const ts = String(Date.now() + 5000);
    const body = { action: 'unblock', reason: 'x', actor: 'y' };
    expect((await call('POST', `/users/${owner}/actions`, body, { ts })).status).toBe(200);
    expect((await call('POST', `/users/${owner}/actions`, body, { ts })).status).toBe(401);
  });

it('super admin: usa as rotas de /admin só com assinatura', async () => {
    const root = await prisma.user.create({ data: { name: 'Root', email: `root-${Date.now()}@fuse.test`, role: 'SUPERADMIN' } });
    try {
      expect((await request(app).get(`${BASE}/internal/admin/stats`)).status).toBe(401);
      expect((await call('GET', '/internal/admin/stats')).body).toHaveProperty('activeRestaurants');
      expect((await call('GET', `/internal/admin/billing/${a.r.id}`)).body.restaurantId).toBe(a.r.id);
      const r = await call('PATCH', `/internal/admin/restaurants/${a.r.id}`, { name: 'Pelo painel' });
      expect([r.status, r.body.name]).toEqual([200, 'Pelo painel']);
      const bad = await call('PATCH', `/internal/admin/restaurants/${a.r.id}`, { plan: 'X' });
      expect([bad.status, bad.body.error.code]).toEqual([400, 'VALIDATION']);
    } finally { await prisma.user.delete({ where: { id: root.id } }); }
  });

  it('capacidades, saúde e métricas', async () => {
    expect((await call('GET', '/capabilities')).body).toMatchObject({ version: '1', app: 'garfeed' });
    expect((await call('GET', '/health')).body).toMatchObject({ ok: true, checks: { db: 'ok' } });
    const m = (await call('GET', '/metrics/summary')).body;
    expect(m.signups).toBeGreaterThanOrEqual(1);
    expect(m.currency).toBe('BRL');
  });

  it('lista só donos e nunca devolve a senha', async () => {
    const res = await call('GET', `/users?q=${a.r.slug}&per_page=10`);
    expect(res.body.total).toBe(1);
    expect(res.body.users[0]).toMatchObject({ id: owner, status: 'active', plan: 'ESSENTIAL' });
    expect(JSON.stringify(res.body)).not.toMatch(/passwordHash|argon2/);
    const waiter = await prisma.user.findFirstOrThrow({ where: { restaurantId: a.r.id, role: 'WAITER' } });
    expect((await call('GET', `/users/${waiter.id}`)).status).toBe(404);
  });

  it('bloqueia, desbloqueia e troca o plano', async () => {
    expect((await act('block')).body.user.status).toBe('blocked');
    expect((await prisma.restaurant.findUniqueOrThrow({ where: { id: a.r.id } })).status).toBe('SUSPENDED');
    expect((await call('GET', `/users?status=blocked&q=${a.r.slug}`)).body.total).toBe(1);
    expect((await call('GET', `/users?status=active&q=${a.r.slug}`)).body.total).toBe(0);
    expect((await act('unblock')).body.user.status).toBe('active');
    expect((await act('set_plan', { plan: 'PRO' })).body.user.plan).toBe('PRO');
    expect((await act('set_plan', { plan: 'nada' })).status).toBe(400);
    expect((await act('approve')).status).toBe(400);
    expect((await act('block', { reason: '' })).status).toBe(400);
  });

  it('com assinatura no Asaas o plano não troca por fora, e a assinatura aparece na cobrança', async () => {
    await prisma.billing.create({ data: { restaurantId: a.r.id, cpfCnpj: '52998224725', asaasSubscriptionId: `sub_${a.r.id}`, valueCents: 19900, status: 'OVERDUE' } });
    expect((await act('set_plan', { plan: 'ESSENTIAL' })).status).toBe(400);
    const subs = (await call('GET', '/billing/subscriptions?status=past_due')).body.subscriptions as { user_id: string }[];
    expect(subs.find((s) => s.user_id === owner)).toMatchObject({ amount_cents: 19900, interval: 'month', status: 'past_due' });
    expect(JSON.stringify(subs)).not.toContain('52998224725');
  });
});
