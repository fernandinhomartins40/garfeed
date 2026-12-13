# Garfeed: plano de produto

> Gerado em 13/12/2026 a partir da auditoria FUSE e de pesquisa de mercado. Commit: 7556bfc (clone raso da main). Para implementar com o Claude Code: comece pela seção 9.

## 1. Resumo em uma página

**O que é.** Um cardápio digital para comer no salão, em formato de feed vertical de vídeos e fotos em tela cheia (como as redes sociais). O cliente encosta o celular numa plaquinha NFC ou lê o QR da mesa, sem baixar app e sem cadastro, e já cai na mesa certa para pedir, chamar o garçom ou pedir a conta. O restaurante recebe tudo num painel em tempo real com som (`CLAUDE.md`, `docs/01-MODELO-DE-NEGOCIO.md`). Não é app de delivery: é o pedido na mesa.

**Para quem.** Hamburguerias, pizzarias, bares, petiscarias, cafeterias e restaurantes casuais com 8 a 40 mesas, pratos bonitos e dono ativo no Instagram (`docs/01-MODELO-DE-NEGOCIO.md` §5).

**Por que alguém pagaria.** Vende mais pelo olho (o prato aparece em vídeo), libera o garçom no pico e dá ao dono dados de quais pratos são vistos e pedidos. Some-se a isso a venda de placas NFC e de produção de vídeo, que são receita e porta de entrada.

**Estado atual em uma frase.** MVP completo e publicado em 6 subdomínios, com cobrança de assinatura pelo Asaas pronta mas desligada sem chave (`docs/COBRANCA.md`), apps do painel para Android (TWA) e iOS (Capacitor) e 103 testes de API; faltam as funções V2 que mais vendem (relatórios, avaliações com Google, multi-idioma) e os limites dos planos não são aplicados.

**Nota da matriz.** 74 (operacional, classe B).

**Recomendação.** Levar ao mercado, com piloto pago em 3 restaurantes "instagramáveis" e foco em relatório de vendas por prato como argumento de renovação.

**Três próximos passos.**
1. Ligar a cobrança (chave Asaas e webhook) e fazer os limites de plano valerem (mesas, usuários) (tarefas 2 e 3).
2. Entregar o relatório de pratos e mesas a partir dos eventos que já são coletados (tarefa 4) e a avaliação pós-pedido com Google (tarefa 5).
3. Gerar automaticamente um cardápio impresso (PDF) a partir do mesmo cadastro, para responder à resistência ao QR e a leis municipais que exigem cardápio físico (tarefa 6).

## 2. Nome, marca e domínio

- **Domínio:** garfeed.com.br com `@`, `www`, `painel`, `api`, `g` (link curto das placas) e `midia` (mapa DNS no contexto). O nome fica.
- **O nome combina?** Sim. "Garfo + feed" explica o diferencial (cardápio em feed) e tem slogan pronto ("Deu fome? Rolou, pediu.", `docs/01-MODELO-DE-NEGOCIO.md`). Ressalva (inferida): a pronúncia não é óbvia para todo mundo ("gar-fíd"); a marca deve sempre aparecer escrita e com o logo, como o kit já prevê (`docs/assets/marca/`).
- **Marca registrada:** verificar no INPI (não verificado).

## 3. O que o produto faz hoje

### 3.1 Cliente na mesa (apps/cardapio, PWA leve)

| Funcionalidade | Evidência |
|---|---|
| Abertura pela placa NFC ou QR, com sessão anônima da mesa (cookie httpOnly, sem cadastro) | `CLAUDE.md` regra 6; `apps/api/src/modules/sessions`, `apps/api/src/modules/tags` |
| Feed vertical em tela cheia com vídeo ou foto, preço e botão "Quero" | `apps/cardapio/src/Feed.tsx`; último commit ajusta o deslize do feed |
| Grade de itens e páginas por categoria | `apps/cardapio/src/Grid.tsx`, `apps/cardapio/src/Pages.tsx` |
| Carrinho, opcionais, pedido identificado pela mesa | `apps/cardapio/src/Sheets.tsx`, `apps/api/src/modules/orders` |
| Chamar garçom e pedir a conta | `apps/api/src/modules/calls`, enum `CallType` |
| Acompanhar status do pedido (confirmado, em preparo, pronto) | `docs/DECISOES.md` (Fase 3) |
| Marca do restaurante (logo e cores) no cardápio | `docs/DECISOES.md` 13/11; `apps/api/test/branding.test.ts` |
| Eventos de navegação (visualização de item, tempo, pedidos), sem dado pessoal | `apps/api/src/modules/events/router.ts`, modelo `Event` |

### 3.2 Painel do restaurante (apps/painel)

| Funcionalidade | Evidência |
|---|---|
| Ao vivo: pedidos e chamados em tempo real com som, colunas por status | `apps/painel/src/pages/Live.tsx` |
| Mapa de mesas e gestão de mesas | `apps/painel/src/pages/TablesMap.tsx`, `TablesManage.tsx` |
| Cardápio: categorias, itens, mídia (vídeo e foto processados), opcionais, esgotado | `apps/painel/src/pages/Menu.tsx`, `ItemEdit.tsx`, `OptionGroups.tsx`; worker FFmpeg em `apps/worker` |
| Vincular placa à mesa pela câmera (QR), NFC no Android ou digitando o código | `apps/painel/src/pages/LinkTag.tsx`, `Tags.tsx` |
| Editor de adesivos e plaquinhas com o QR da mesa | `apps/painel/src/pages/PlateDesigns.tsx`, `PlateEditor.tsx`, modelo `PlateDesign` |
| Equipe com papéis (dono, gerente, garçom, cozinha) e setores (cozinha, bar) | `apps/painel/src/pages/Team.tsx`, enums `Role`, `Sector` |
| Configurações: logo, cores, horário, Wi-Fi, Instagram, link de avaliação do Google, plano e assinatura | `apps/painel/src/pages/Settings.tsx`; `apps/api/src/modules/restaurants/router.ts:22` |
| Autoatendimento: cadastro do restaurante e assinatura pelo dono | `apps/painel/src/pages/Signup.tsx`; `docs/DECISOES.md` 11/11 |
| Exclusão da conta pelo dono (exigência das lojas de apps) | `apps/api/src/modules/restaurants/router.ts:47-48` |

### 3.3 Admin Garfeed

| Funcionalidade | Evidência |
|---|---|
| Restaurantes, planos e assinaturas, lotes de placas | `apps/painel/src/pages/admin/Restaurants.tsx`, `Plans.tsx`, `TagBatches.tsx` |

### 3.4 Integrações e infraestrutura

- Cobrança da assinatura pelo Asaas (Pix, boleto, cartão), webhook idempotente, suspensão após 7 dias de atraso; desligada sem `ASAAS_API_KEY` (`docs/COBRANCA.md`).
- E-mail transacional pelo Velomail (`docs/DECISOES.md` 11/11, `docs/EMAILS.md`).
- Push: Web Push com VAPID e APNs direto da API para o app iOS (`docs/DECISOES.md` 11/11).
- Apps nativos do painel: Android em TWA e iOS em Capacitor 8, compilados por workflow sem Mac (`docs/apps-nativos/COMPILAR-SEM-MAC.md`).
- Tudo self-hosted em Docker: Postgres, Redis, MinIO, nginx com 6 server_names (`infra/`).
- Testes: 13 arquivos de teste da API (isolamento entre restaurantes, login, pedidos, cobrança, exclusão de conta, placas) e e2e Playwright do MVP (`apps/api/test`, `e2e/mvp.spec.ts`).
- No ar: garfeed.com.br respondeu em 11/12/2026 (contexto).

## 4. O que falta ou está quebrado

| # | Problema | Evidência | Impacto |
|---|---|---|---|
| F1 | Cobrança desligada em produção até configurar a chave e o webhook | `docs/COBRANCA.md` ("Sem `ASAAS_API_KEY` a cobrança fica desligada") | Nenhuma receita recorrente |
| F2 | Limites dos planos (Essencial até 15 mesas e 1 usuário) não são aplicados; o plano só controla a marca própria | busca por uso de `plan` na API: só `apps/api/src/modules/plates/router.ts:50` e billing (inferido pela busca) | Não há motivo técnico para subir de plano |
| F3 | Eventos coletados sem nenhuma tela de relatório | `apps/api/src/modules/events/router.ts` grava; rotas do painel em `apps/painel/src/App.tsx` não têm relatório | O dado que mais vende o Pro não aparece |
| F4 | Avaliação pós-pedido com nota alta indo ao Google não existe; só há o campo `googleReviewUrl` | `docs/02-PRD.md` §4.2 e §14 (V2); `restaurants/router.ts:22` | Argumento de venda prometido no modelo de negócio |
| F5 | Cardápio só em português | PRD §4.2 (multi-idioma é V2) | Perde bares turísticos e plano Pro |
| F6 | Sem pagamento na mesa (Pix) | PRD §14 (V3) | Conta ainda depende do garçom e da maquininha |
| F7 | Sem integração com PDV | PRD §14 (V3) | Pedido precisa ser relançado no caixa |
| F8 | Deploy da VPS sem volta automática para a versão anterior | registro do piloto (contexto): `infra/vps/garfeed-deploy` roda como comando forçado da chave SSH | Deploy quebrado fica no ar |
| F9 | Testes da API não rodavam antes do deploy; o piloto FUSE criou o job `api-tests` em commit local sem push | contexto (commit a9183dd) | Regressão chega à produção |
| F10 | Sem log de auditoria, sem cabeçalhos de segurança (helmet), sem proteção CSRF explícita | sinais da ficha: audit_log=0, helmet_headers=0, csrf=0 | Segurança e rastreabilidade |
| F11 | Limites conhecidos do iOS: token APNs fica ligado ao último usuário depois do logout; tocar na notificação não abre o pedido | `docs/DECISOES.md` 11/11 | Notificação errada para outro funcionário |
| F12 | Sem modo para restaurantes que querem cardápio impresso ou que estão em cidade com lei de cardápio físico | seção 5.4 | Objeção de venda |
| F13 | Sem multi-unidades (plano Rede é "sob consulta" sem suporte no código) | PRD §14 (V3); enum `Plan` tem `NETWORK` | Não atende redes |

## 5. Pesquisa de mercado

### 5.1 Público e problema

- O setor de alimentação fora do lar tem cerca de 1,35 milhão de empresas, 53,31% não MEI, e abriu 148.232 empresas não MEI entre nov/2023 e nov/2024 (Abrasel via Mercado&Consumo, 08/01/2025).
- Em pesquisa da Abrasel do 2º semestre de 2022, 38% dos estabelecimentos tinham cardápio digital por QR, 25% planejavam adotar e 11% adotaram e abandonaram. Entre quem não adotou, 40% citaram clientes que pedem o cardápio físico, 25% disseram que o garçom vende mais e 21% relataram dificuldade dos clientes para pedir pelo QR (Central do Varejo, 11/09/2026).
- Nos EUA, 81% dos clientes preferem cardápio físico e 66% preferem cardápio com foto dos pratos; as principais queixas do QR são texto pequeno (26%) e ter de usar o celular (20%) (pesquisa Toast com 850 adultos, set/2024). Leitura (inferida): o QR comum perde porque é uma lista pequena e feia; um cardápio visual, de foto grande, ataca as queixas de foto e de legibilidade, mas não a de "não quero usar o celular". Por isso o Garfeed precisa conviver com o cardápio impresso.

### 5.2 Concorrentes

| Nome | País | O que faz | Preço público (visto em 13/12/2026) | Ponto forte | Ponto fraco | Fonte |
|---|---|---|---|---|---|---|
| Goomer | Brasil | Cardápio digital, QR de mesa, comanda, delivery | Grátis até 30 pedidos; Básico R$ 99,90; Automatizar R$ 184,90 (inclui QR de mesa com impressão e fechamento de conta); Integrar R$ 299,90 | Marca conhecida e plano grátis | Cardápio em lista | hackceleration.com/pt/labs/melhor/cardapio-digital-restaurante |
| Anota AI (do iFood) | Brasil | Cardápio, WhatsApp, QR de mesa, app do garçom e KDS | R$ 99,99 até 150 pedidos; R$ 199,99 até 250; R$ 299,99 acima | Ligado ao iFood | Foco em delivery | mesma fonte |
| Consumer | Brasil | PDV com cardápio e comanda | Grátis até 200 pedidos; R$ 59,90 (anual); R$ 179,90; R$ 269,90 | Preço de entrada baixo | Produto de gestão, não de vitrine | mesma fonte |
| Cardápio Web | Brasil | Cardápio, mesas, comandas, KDS | R$ 169,99 a R$ 624,93 conforme módulos; a Saipos cita "a partir de R$ 115" | Completo para salão | Preço sob formulário | mesma fonte; saipos.com/cardapio-digital/quanto-custa-um-cardapio-digital (22/05/2026) |
| Saipos | Brasil | PDV completo com cardápio digital, app garçom e QR | A partir de R$ 240,79/mês; cardápio grátis para quem é cliente | Gestão completa | Caro para quem só quer cardápio | mesmas fontes |
| Hubt | Brasil | Cardápio com QR | Grátis sem pedidos; R$ 99,90 | Grátis para exibir | Pouco foco em salão | hackceleration.com |
| SipFlow | Portugal | Cardápio em feed com NFC e QR | Não achei preço público | Formato feed | Sem pedido pela mesa (segundo o comparativo do próprio repo) | `docs/01-MODELO-DE-NEGOCIO.md` §6 |

### 5.3 Tamanho e tendências

- Um cardápio digital custa em geral entre R$ 100 e R$ 1 mil por mês, conforme as funções (Saipos, 22/05/2026).
- Regulação: Taubaté (Lei 6.114) proíbe usar só QR e exige cardápio físico na entrada, com multa de R$ 1.347,10; um projeto paulista com a mesma exigência foi vetado em jan/2026; o PL federal 1.245/2023 permite o digital desde que haja versão impressa para consulta (Central do Varejo, 11/09/2026). Tendência (inferida): o digital fica, mas como complemento do impresso.
- Não achei número de mercado específico de cardápio digital no Brasil com fonte.

### 5.4 O que faz o cliente pagar e o que reclama dos concorrentes

- **Paga** quando o ticket médio sobe e o salão gira mais rápido; quando pode mudar preço e "esgotado" na hora; quando ganha avaliações no Google (prometido no modelo de negócio).
- **Reclama** (dos cardápios QR em geral): lista sem graça, texto pequeno, cliente que não quer usar o celular, internet ruim, e pedidos trote (o próprio PRD prevê confirmação e expiração de sessão).
- **Objeção principal (inferida):** "meu cliente prefere o garçom". Resposta do produto: o Garfeed não substitui o garçom (princípio em `docs/01-MODELO-DE-NEGOCIO.md` §1) e o cardápio impresso pode sair do mesmo cadastro.

### 5.5 Diferencial possível

1. Feed de vídeo em tela cheia: nenhum dos concorrentes da tabela vende por vídeo.
2. Plaquinha NFC + QR com ativação da mesa pelo celular do dono em segundos.
3. Produção de vídeo dos pratos como serviço local.
4. Dados de atenção por prato (tempo de tela) que um cardápio em lista não mede.
5. Relatório "o que o cliente olha e não pede": insumo para mudar foto, preço ou posição (inferido, a construir).

## 6. Proposta de produto

**Posicionamento.** "O cardápio que dá fome: seus pratos em vídeo na mesa, pedido sem esperar o garçom e relatório do que vende."

**Cliente ideal.** Restaurante casual, hamburgueria ou bar com 10 a 40 mesas, ticket médio acima de R$ 50 e dono ativo no Instagram, em cidade média (inferido a partir do ICP do modelo de negócio).

**Proposta de valor.** Mais pedidos por mesa, menos espera, garçom livre para vender, e prova em números no fim do mês.

**Planos e preços sugeridos.** Os preços do repositório (`packages/shared/src/enums.ts:83`) estão coerentes com o mercado; a sugestão é criar uma porta de entrada grátis e aplicar os limites (inferido, validar com os primeiros 5 donos).

| Plano | Mensal | Inclui | Lógica |
|---|---|---|---|
| Vitrine (novo) | R$ 0 | Feed só para olhar, sem pedido, até 10 itens, marca Garfeed visível | Compete com Goomer grátis e Hubt grátis; gera lead |
| Essencial | R$ 129 (anual R$ 1.290) | Pedidos e chamados, até 15 mesas, 2 usuários | Abaixo do Goomer Automatizar (R$ 184,90) com vídeo |
| Pro | R$ 199 (anual R$ 1.990) | Mesas ilimitadas, 5 usuários, relatórios, avaliações com Google, multi-idioma, marca própria | Relatório é o motivo de subir |
| Rede | sob consulta | Várias unidades e relatório consolidado | Precisa de F13 |
| Placas NFC + QR | kit de 10 por R$ 349, extra R$ 39 | já no modelo de negócio | Margem sobre custo de R$ 12 a R$ 20 por placa |
| Vídeos | 10 pratos por R$ 590; 20 por R$ 990 | já no modelo de negócio | Porta de entrada |

**Canais.** Venda porta a porta com placa demo ("encosta aqui"), parcerias com fotógrafos e social medias de gastronomia com comissão recorrente de 20% (modelo de negócio §11), Instagram com vídeos de clientes usando o produto, indicação com 1 mês grátis.

**Funil.** Teste grátis de 30 dias já existe (`TRIAL_DAYS` em billing); proposta: começar no Vitrine, subir para Essencial com o kit de placas e oferecer a gravação de vídeo no fechamento.

## 7. Inventário completo de melhorias

| ID | Área | Melhoria | Por que importa | Prio | Esforço | Critério de pronto |
|---|---|---|---|---|---|---|
| GF-01 | vendas/cobrança | Configurar Asaas em produção e cadastrar o webhook | F1 | P0 | P | Primeira cobrança real paga e espelhada em `BillingPayment` |
| GF-02 | vendas/cobrança | Aplicar limites de mesas e usuários por plano | F2 | P0 | M | API recusa a 16ª mesa no Essencial com mensagem e convite para subir; testes |
| GF-03 | vendas/cobrança | Plano Vitrine grátis (só visualização) | Porta de entrada | P1 | M | Restaurante Vitrine não recebe pedido; marca Garfeed visível |
| GF-04 | vendas/cobrança | Venda de kit de placas e de pacote de vídeo pelo painel (cobrança avulsa) | Receita única | P2 | M | Pedido de kit gera cobrança avulsa e entra na fila do admin |
| GF-05 | vendas/cobrança | Cupom de desconto e indicação (1 mês grátis por indicado que pagar) | Aquisição | P2 | M | Código de indicação aplica crédito na próxima fatura |
| GF-06 | produto | Relatórios: pratos mais vistos, mais pedidos, conversão vista para pedido, tempo de atenção, horários de pico, pedidos por mesa | F3 | P0 | M | Página Relatórios no Pro com filtros de período e CSV |
| GF-07 | produto | Relatório "olham e não pedem" com sugestão de ação | Diferencial | P1 | P | Lista de itens com muita visualização e pouca conversão |
| GF-08 | produto | Avaliação pós-pedido: nota alta leva ao Google, nota baixa vai só ao dono | F4 | P0 | M | Cliente avalia após "pronto"; 4-5 abre `googleReviewUrl`; 1-3 grava comentário privado |
| GF-09 | produto | Multi-idioma do cardápio (en, es) com tradução assistida | F5 | P1 | M | Cliente troca idioma; dono revisa traduções |
| GF-10 | produto | Cardápio impresso em PDF gerado do cadastro, com QR da mesa | F12 | P0 | P | Botão "Baixar cardápio impresso" com layout A4 e A5 |
| GF-11 | produto | "Combina com": sugestão de acompanhamento no item | Ticket médio | P2 | M | Dono liga itens; cliente vê sugestão no "Quero" |
| GF-12 | produto | Happy hour: preço e destaque por horário | V2 do PRD | P2 | M | Regra de horário aplica preço e selo no feed |
| GF-13 | produto | Ranking "mais pedidos" no feed | V2 do PRD | P2 | P | Selo nos 3 itens mais pedidos da semana |
| GF-14 | produto | Pix na mesa para fechar a conta | F6 | P2 | G | Cliente paga a parte dele por Pix; painel marca conta paga |
| GF-15 | produto | Dividir a conta por pessoa | Conta em grupo | P2 | M | Cliente marca itens que são dele |
| GF-16 | produto | Integração com PDV (começar por um PDV popular) | F7 | P3 | G | Pedido aceito vai para o PDV sem redigitar |
| GF-17 | produto | Multi-unidades com relatório consolidado | F13 | P3 | G | Dono vê várias lojas num login |
| GF-18 | produto | Modo balcão ou senha (sem mesa) para cafeterias e praças de alimentação | Público secundário | P2 | M | Pedido por placa de balcão gera número de senha |
| GF-19 | produto | Impressão automática na cozinha ou bar por setor | Operação | P2 | M | Pedido aceito imprime na térmica do setor |
| GF-20 | produto | Pedido "para levar" pelo mesmo feed (retirada no balcão) | Receita extra | P3 | M | Link público do restaurante aceita retirada |
| GF-21 | produto | Upsell de bebidas patrocinadas por marca | Receita futura (modelo de negócio §7) | P3 | G | Espaço patrocinado configurável pelo admin |
| GF-22 | UX | Acessibilidade do feed: legenda, contraste, tamanho de fonte, alternativa sem vídeo | Queixa de texto pequeno | P1 | M | axe sem violações sérias; modo grade com fonte grande |
| GF-23 | UX | Modo dados móveis: vídeo só depois de toque quando a conexão é ruim | Internet ruim no salão | P2 | P | Detecta conexão lenta e usa pôster |
| GF-24 | UX | Tocar na notificação abre o pedido no app iOS | F11 | P2 | P | Navegação para o pedido testada |
| GF-25 | UX | Logout desvincula o token APNs e o Web Push | F11 | P1 | P | Após logout, aparelho não recebe mais notificações daquele usuário |
| GF-26 | onboarding | Importar cardápio por planilha ou por foto do cardápio | Dono sem tempo (modelo §13) | P1 | M | Importação cria categorias e itens revisáveis |
| GF-27 | onboarding | Checklist de ativação (logo, 10 itens com foto, mesas, placas vinculadas, horário) | Tempo de ativação abaixo de 1 dia (métrica do modelo) | P1 | P | Barra de progresso no painel |
| GF-28 | onboarding | Restaurante demo público para o vendedor mostrar | Venda porta a porta | P1 | P | Link demo com dados do seed "Brasa & Pão" e pedido simulado |
| GF-29 | onboarding | Guia de gravação de vídeo no celular dentro do painel | Qualidade do feed | P2 | P | Página com o padrão de fotos e vídeos (`docs/DECISOES.md` 12/11) |
| GF-30 | segurança | Cabeçalhos de segurança (helmet) na API e CSP no painel e cardápio | F10 | P1 | P | Cabeçalhos presentes; teste |
| GF-31 | segurança | Log de auditoria de ações sensíveis (preço, equipe, plano, exclusão) | F10 | P1 | M | Tabela de auditoria e tela no admin |
| GF-32 | segurança | Proteção CSRF nas rotas com cookie | F10 | P1 | P | Verificação de origem testada |
| GF-33 | segurança | 2FA para superadmin e dono | Contas críticas | P2 | M | TOTP opcional para dono e obrigatório para superadmin |
| GF-34 | segurança | Limite de pedidos por sessão e confirmação contra trote revisados | Risco do modelo §13 | P1 | P | Teste de limite |
| GF-35 | LGPD | Política de privacidade e termos revisados, com versão | Base legal | P1 | P | Página com versão e data |
| GF-36 | LGPD | Retenção de eventos (apagar ou agregar após 13 meses) | Minimização | P2 | P | Job que agrega e apaga |
| GF-37 | infraestrutura | Subir o job `api-tests` do piloto e fazer o deploy depender dele | F9 | P0 | P | Deploy só roda com testes verdes |
| GF-38 | infraestrutura | Volta automática para a versão anterior no `garfeed-deploy` | F8 | P0 | M | Deploy quebrado volta sozinho; teste com stubs |
| GF-39 | infraestrutura | Backup externo do Postgres e do MinIO (vídeos) | Perda de mídia | P0 | M | Cópia fora da VPS restaurada uma vez |
| GF-40 | infraestrutura | Monitoramento e alerta de erros | Saber antes do cliente | P1 | P | Alerta por e-mail em erro 5xx |
| GF-41 | infraestrutura | Limites de disco para vídeos por plano | Custo de armazenamento | P2 | P | Cota por restaurante aplicada no upload |
| GF-42 | qualidade | Testes de unidade dos relatórios e da avaliação | Dados corretos | P1 | P | Cobertura dos cálculos de conversão |
| GF-43 | qualidade | E2E do fluxo Vitrine para Essencial | Funil | P2 | P | Playwright cobre upgrade |
| GF-44 | marketing/SEO | Landing com vídeo real e prova social | Conversão | P1 | M | Landing com 2 casos e formulário |
| GF-45 | marketing/SEO | Página pública do cardápio indexável (sem pedido) por restaurante | SEO local e Instagram | P2 | M | URL pública com dados estruturados `Restaurant` e `Menu` |
| GF-46 | marketing/SEO | Programa de parceiros (fotógrafos e social medias) com comissão recorrente | Canal do modelo §11 | P2 | M | Código de parceiro e relatório de comissão |
| GF-47 | suporte | Ajuda no painel com vídeos curtos | Reduz suporte | P2 | P | Central com 10 artigos |
| GF-48 | suporte | WhatsApp de suporte no painel e e-mail de boas-vindas com passo a passo | Ativação | P1 | P | Link no painel e e-mail enviado no cadastro |

## 8. Roteiro em fases

**Fase 0, arrumar a casa (1 semana).** Itens: GF-37, GF-38, GF-39, GF-40, GF-25. Saída: deploy só com testes verdes, volta automática testada, backup externo.

**Fase 1, produto vendável mínimo (3 a 4 semanas).** Itens: GF-01, GF-02, GF-06, GF-08, GF-10, GF-27, GF-28, GF-30, GF-32, GF-34, GF-35, GF-42, GF-48. Saída: 3 restaurantes piloto pagando, com relatório mensal e avaliações chegando ao Google.

**Fase 2, lançamento (4 semanas).** Itens: GF-03, GF-07, GF-09, GF-22, GF-26, GF-31, GF-44, GF-04. Saída: 10 restaurantes pagantes e funil Vitrine para Essencial medido.

**Fase 3, crescimento.** Itens: GF-05, GF-11 a GF-21, GF-23, GF-24, GF-29, GF-33, GF-36, GF-41, GF-43, GF-45 a GF-47. Saída: 30 restaurantes, churn abaixo de 4% (meta do modelo de negócio §12).

## 9. Plano de execução para o Claude Code

Regras do repositório (`CLAUDE.md`): tudo self-hosted (a cobrança pelo Asaas é exceção documentada em `docs/DECISOES.md`), TypeScript estrito, toda query filtra por `restaurantId` do token com teste de isolamento, dinheiro em centavos, Zod com schemas em `packages/shared`, cliente anônimo, interface em pt-BR, conferir a tela de referência em `docs/telas/` antes de criar tela, registrar dúvidas em `docs/DECISOES.md`, commits pequenos em pt-BR. Trabalhe em branch e abra PR; push na `main` dispara deploy.

### Tarefa 1: testes da API antes do deploy
- **Fecha:** GF-37. **Arquivos:** `.github/workflows/` (workflow "Build e deploy"). O piloto FUSE já tem o commit local a9183dd com o job `api-tests`; se o Charles fizer o push, esta tarefa vira só conferência.
- **Aceite:** o job sobe Postgres, Redis e MinIO, aplica migrações, roda seed e testes, e o deploy depende dele.

```text
Prompt para o Claude Code:
Crie no workflow de build e deploy um job api-tests que sobe Postgres,
Redis e MinIO pelo infra/docker-compose.dev.yml com o .env.example, cria o
bucket, roda prisma migrate deploy, o seed e pnpm --filter api test. O job
de deploy deve depender de build, tests e api-tests. Não mude o script da
VPS. Abra PR.
```

### Tarefa 2: limites dos planos
- **Fecha:** GF-02. **Arquivos:** `packages/shared/src/enums.ts`, `apps/api/src/modules/tables`, `apps/api/src/modules/users`, `apps/painel/src/pages/TablesManage.tsx`, `Team.tsx`.
- **Aceite:** Essencial até 15 mesas e 2 usuários (validar com o Charles), Pro ilimitado; mensagem com convite para subir; teste de isolamento continua verde.

```text
Prompt para o Claude Code:
Leia docs/01-MODELO-DE-NEGOCIO.md §8 e packages/shared/src/enums.ts. Crie
PLAN_LIMITS em packages/shared (ESSENTIAL: 15 mesas, 2 usuários; PRO e
NETWORK: sem limite) e aplique na API ao criar mesa e usuário, com erro
PLAN_LIMIT no formato ErrorResponse em pt-BR. Restaurante em TRIAL usa os
limites do Pro. No painel, mostre uso e limite e um botão para ver planos.
Testes supertest para os limites. Registre a decisão em docs/DECISOES.md.
Abra PR.
```

### Tarefa 3: ligar a cobrança em produção (operação assistida)
- **Fecha:** GF-01. **Arquivos:** `docs/COBRANCA.md`, `infra/docker-compose.yml`.
- **Passos:** conferir que o compose repassa as variáveis `ASAAS_*` e `BILLING_GRACE_DAYS`; escrever checklist de verificação; a chave real fica com o Charles.
- **Aceite:** checklist no PR; teste no sandbox passando.

```text
Prompt para o Claude Code:
Confira se infra/docker-compose.yml repassa ASAAS_API_KEY, ASAAS_API_URL,
ASAAS_WEBHOOK_TOKEN e BILLING_GRACE_DAYS ao serviço api, como pede
docs/COBRANCA.md. Se faltar, acrescente. Escreva em docs/COBRANCA.md um
checklist curto de ativação em produção e um script de verificação que
chama GET /health e confirma que a cobrança está habilitada sem expor a
chave. Não coloque nenhuma chave no repositório. Abra PR.
```

### Tarefa 4: relatórios a partir dos eventos
- **Fecha:** GF-06, GF-07, GF-42. **Arquivos:** novo `apps/api/src/modules/reports`, `packages/shared/src/contract.ts`, nova página `apps/painel/src/pages/Reports.tsx`, rota em `apps/painel/src/App.tsx`.
- **Aceite:** visualizações, pedidos e conversão por item; tempo de atenção; pico por hora; pedidos por mesa; "olham e não pedem"; filtro de período; CSV; só OWNER e MANAGER; só no Pro.

```text
Prompt para o Claude Code:
Os eventos do cardápio já são gravados (apps/api/src/modules/events/router.ts,
modelo Event). Crie o módulo reports na API com rotas no contrato de
packages/shared: itens (visualizações, pedidos, conversão, tempo médio de
atenção), horas de pico, pedidos por mesa e "olham e não pedem" (muitas
visualizações e conversão abaixo da mediana). Sempre filtrar por
restaurantId do token; teste de isolamento. Crie a página Relatórios no
painel (confira docs/telas/ para o padrão visual), com período e CSV,
visível para OWNER e MANAGER e liberada só no plano PRO e no TRIAL.
Testes dos cálculos. Abra PR.
```

### Tarefa 5: avaliação pós-pedido com Google
- **Fecha:** GF-08. **Arquivos:** `apps/api/prisma/schema.prisma` (novo modelo `Review`), `apps/api/src/modules/orders`, `apps/cardapio/src/Sheets.tsx`, painel.
- **Aceite:** depois de "pronto", o cliente vê "Como foi?"; 4 e 5 abrem o link do Google configurado; 1 a 3 gravam comentário visível só ao dono; um pedido avalia uma vez.

```text
Prompt para o Claude Code:
Implemente a avaliação pós-pedido do PRD §14 (V2). Modelo Review (sessão,
mesa, nota 1-5, comentário, restaurantId), uma por pedido. No cardápio,
após o status READY, mostre "Como foi?" com estrelas. Nota 4-5: agradecer e
abrir googleReviewUrl do restaurante se houver. Nota 1-3: pedir comentário
e gravar só para o dono. No painel, lista de avaliações com filtro e aviso
no Ao vivo quando chega nota baixa. Migração aditiva, testes de isolamento
e de regra. Abra PR.
```

### Tarefa 6: cardápio impresso em PDF
- **Fecha:** GF-10. **Arquivos:** `apps/api/src/modules/menu`, painel `Menu.tsx`.
- **Aceite:** PDF A4 e A5 com logo, cores, categorias, itens disponíveis, preços e QR da mesa ou geral.

```text
Prompt para o Claude Code:
Crie a geração de cardápio impresso em PDF a partir do cadastro (categorias,
itens ativos, preços com formatBRL, logo e cores do restaurante), em A4 e
A5, com QR opcional da mesa ou do link geral. Use uma biblioteca leve já
compatível com Node 20 e sem serviço externo. Botão "Baixar cardápio
impresso" no painel Cardápio. Teste que o PDF é gerado e contém os nomes
dos itens. Registre em docs/DECISOES.md o motivo (leis de cardápio físico).
Abra PR.
```

### Tarefa 7: logout desvincula notificações
- **Fecha:** GF-25, GF-24. **Arquivos:** `apps/api/src/modules/push`, `apps/painel/src/lib/native.ts`.

```text
Prompt para o Claude Code:
Ao fazer logout no painel, remova a PushSubscription e o ApnsDevice daquele
aparelho para o usuário (rota nova no contrato). Ao tocar na notificação no
app iOS, navegue para o pedido (payload com orderId). Testes da rota.
Atualize os limites conhecidos em docs/DECISOES.md. Abra PR.
```

### Tarefa 8: segurança da API
- **Fecha:** GF-30, GF-32, GF-34. **Arquivos:** `apps/api/src/index.ts`, middlewares.

```text
Prompt para o Claude Code:
Adicione cabeçalhos de segurança na API (equivalente ao helmet, sem quebrar
CORS dos subdomínios), verificação de Origin nas rotas que usam cookie e
revise o limite de pedidos por sessão de mesa. Testes supertest para cada
um. Abra PR.
```

### Tarefa 9: volta automática no deploy da VPS
- **Fecha:** GF-38. **Arquivos:** `infra/vps/garfeed-deploy`, `infra/vps/preparar-vps.sh`.
- **Aceite:** se a nova versão não responder ao `/health` em 120 s, volta à anterior e termina com erro; teste com docker e curl simulados. Atenção: o script roda na VPS a partir de `/usr/local/bin` e só vale depois de reinstalado à mão (contexto); o PR deve explicar isso.

```text
Prompt para o Claude Code:
Em infra/vps/garfeed-deploy, guarde a tag em produção antes de trocar,
suba a nova, espere /health por até 120 s e, se falhar (inclusive se o
próprio compose up falhar), volte para a anterior e saia com erro dizendo
qual versão ficou no ar. Migrations não são desfeitas. Escreva um teste em
shell com docker e curl simulados cobrindo: nova saudável, nova quebrada,
up falha, primeiro deploy. Explique no PR que o script precisa ser
reinstalado na VPS pelo Charles. Abra PR.
```

### Tarefa 10: onboarding e demo
- **Fecha:** GF-27, GF-28, GF-48. **Arquivos:** `apps/painel/src/pages/Live.tsx` ou layout, `apps/api/src/seed`.

```text
Prompt para o Claude Code:
Crie no painel um checklist de ativação (logo, 10 itens com mídia pronta,
mesas criadas, placas vinculadas, horário, link do Google) com barra de
progresso calculada na API. Crie um restaurante demo público, somente
leitura, a partir do seed "Brasa & Pão", com pedido simulado que não grava
no banco. Envie e-mail de boas-vindas com os passos no cadastro (Velomail).
Testes. Abra PR.
```

### Tarefa 11: plano Vitrine
- **Fecha:** GF-03. **Arquivos:** enum `Plan`, billing, cardápio.

```text
Prompt para o Claude Code:
Crie o plano SHOWCASE (Vitrine): R$ 0, até 10 itens, sem pedido nem
chamado (o cardápio esconde o botão "Quero" e mostra "Peça ao garçom"),
selo "feito com Garfeed". Migração aditiva no enum, limites em PLAN_LIMITS,
upgrade pelo fluxo de assinatura existente. Testes. Registre em
docs/DECISOES.md. Abra PR.
```

### Tarefa 12: multi-idioma
- **Fecha:** GF-09. **Arquivos:** modelos `Item`, `Category`, `Option`; cardápio.

```text
Prompt para o Claude Code:
Acrescente traduções opcionais (en, es) para nome e descrição de item,
categoria e opcional, em colunas JSON aditivas. O cardápio detecta o idioma
do navegador e permite trocar. O painel mostra os campos de tradução no
plano PRO. Sem serviço externo de tradução obrigatório. Testes. Abra PR.
```

## 10. Métricas de sucesso

- MRR e número de restaurantes pagantes (metas do modelo: 10 no mês 3, 30 no mês 6, 80 no mês 12).
- Churn mensal abaixo de 4%; tempo de ativação abaixo de 1 dia (modelo de negócio §12).
- Percentual de mesas que abrem o cardápio; pedidos via Garfeed sobre total do salão.
- Tempo médio entre abrir o cardápio e pedir; chamados atendidos em menos de 2 minutos.
- Avaliações no Google por mês por restaurante (após a tarefa 5).
- Conversão Vitrine para Essencial e Essencial para Pro.
- Receita única de placas e vídeos por restaurante novo.

## 11. Riscos, dependências e decisões do Charles

**Só o Charles pode:**
1. Push dos commits do piloto (job de testes) e reinstalar o script de deploy na VPS.
2. Chave de produção do Asaas e token do webhook; decidir se a conta Asaas compartilhada com outros negócios segue (o código já ignora eventos alheios).
3. Preços finais, limites do Essencial e criação do plano Vitrine.
4. Contas Google Play e Apple para os apps do painel.
5. Fornecedor das tags NFC e das placas, e custo real por kit.
6. Contratar ou treinar quem grava os vídeos.

**Riscos.** Resistência ao QR e leis de cardápio físico (seção 5.3); concorrentes com plano grátis; dependência de vídeo bom (sem vídeo, o diferencial some); armazenamento de vídeo crescendo na mesma VPS.

## 12. Fontes

Consultadas em 13/12/2026, salvo indicação.
- https://hackceleration.com/pt/labs/melhor/cardapio-digital-restaurante (preços de Goomer, Anota AI, Consumer, Cardápio Web, Saipos, Hubt; 2026)
- https://saipos.com/cardapio-digital/quanto-custa-um-cardapio-digital (faixa de preço, 22/05/2026)
- https://mercadoeconsumo.com.br/08/01/2025/foodservice/em-12-meses-brasil-registra-mais-de-148-mil-novas-empresas-no-setor-de-foodservice/ (Abrasel)
- https://centraldovarejo.com.br/menu-digital-adocao-lei-e-o-que-muda-no-foodservice/ (leis e pesquisa Abrasel de adoção, 11/09/2026)
- https://pos.toasttab.com/blog/on-the-line/qr-code-menu-insights (pesquisa Toast, set/2024)
- Documentos do repositório: `CLAUDE.md`, `README.md`, `docs/01-MODELO-DE-NEGOCIO.md`, `docs/02-PRD.md`, `docs/COBRANCA.md`, `docs/DECISOES.md`.
