# Plano de Implementação — ControlBusiness (Front-End + Back-End, unificado)

> Documento único, replicado tal e qual nos dois repositórios
> (`ControleCore_BackEnd/Docs/plano_implementacao.md` e
> `ControleCore_FrontEnd/Docs/plano_implementacao.md`). Não é uma cópia resumida —
> é o mesmo ficheiro nos dois sítios. Ao actualizar, actualizar as duas cópias no
> mesmo commit/PR de cada lado.

## Como usar este documento

- **A Secção 2 é histórico.** Descreve o que já está implementado e em produção,
  reconstruído a partir dos *merges* de cada repositório (não de cada commit
  individual — um merge é a unidade de entrega). Não se edita o histórico depois de
  escrito, salvo para corrigir um erro factual.
- **A Secção 3 é o backlog.** Lista o que falta fazer, em checklist. Cada item novo
  entra com `- [ ]`. Quando implementado, muda para `- [x]` **e** ganha uma entrada
  correspondente na Secção 2 (data, repositório, autor, branch, o que foi feito),
  no mesmo commit que fecha a funcionalidade — a mesma disciplina que a Secção 8 do
  `CLAUDE.md` pede para os planos de feature.
- **A Secção 4 são os planos das funcionalidades por fazer**, completos, uma
  subsecção por funcionalidade. Não há ficheiros de plano separados — um plano novo
  entra aqui, e o seu resumo em checklist na Secção 3.
- **Cada fase tem um plano próprio enquanto dura** — na secção «Fase em curso», logo
  abaixo. Ao começar uma fase, escreve-se lá o plano detalhado dela (tarefas,
  ficheiros, como verificar). Cada tarefa concluída passa a `- [x]`. Ao terminar a
  fase, no mesmo commit: o item da fase na Secção 3 passa a `- [x]`, entra a entrada
  na Secção 2, e **o plano da fase é apagado** da «Fase em curso». O que foi feito
  fica na Secção 2 e no git; o plano da fase só servia para a executar.
- Fonte de verdade para "o que já existe": `git log --merges` dos dois
  repositórios. Este documento é a leitura human-friendly desse histórico; se
  divergirem, o `git log` é que manda — corrigir aqui.
- Para a stack técnica, APIs e serviços de terceiros (pagos ou não), ver
  [`TRD.md`](./TRD.md). Este documento não repete essa informação.

---

## Fase em curso

> Plano detalhado da fase que está a ser implementada. Só existe enquanto a fase
> dura: ao terminar, apaga-se daqui no mesmo commit que regista a entrega na
> Secção 2 e marca o item na Secção 3.

**Fase 5 — Rastreio ao vivo** (plano completo em **§4.6**, aprovado em 2026-10-11). **5A, 5B e 5C estão feitas** (Fases 42 e 43); falta só a **5D — o teste real num telemóvel**, que é do utilizador, e a decisão final sobre o fornecedor de rotas (a 5C está escrita para o OpenRouteService e fica **desligada sem `ORS_API_KEY`**). A **Fase 6 (webhooks)** também está feita (Fase 45). Tudo o que é entrega está num só ramo (`feat/rastreio-fase5`, nos dois repositórios), à espera do merge único; **não há mais código por escrever na entrega** — só a 5D e as decisões abaixo. Quando a 5D estiver feita, este bloco apaga-se.

**Fase 62 — Mandarim (`zh`) no Multilíngua** (plano completo em **§4.14**; branch `feat/multilingua-mandarim` nos dois repositórios, backend primeiro).

- [x] **M1 — Infra.** `IDIOMAS`/`IDIOMAS_SUPORTADOS` com `zh`; ternários `idioma === 'en'` do backend e do frontend trocados por `Record<Idioma, …>`; `formatMoeda`/`formatData`/locale; plural (só `other`) no teste de paridade; teste de paridade de `{{variáveis}}`; `zh` carregado sob pedido; selector «中文»; `lang="zh-CN"`; pilha de tipos de letra CJK.
- [x] **M2 — Superfícies públicas.** Namespaces de login, site, Compra Fácil e portal do fornecedor em `zh`.
- [x] **M3 — ERP e POS.** Restantes namespaces em `zh`.
- [x] **M4 — Mayra e servidor.** Prompt de texto e persona de voz por idioma, análises assíncronas, reconhecimento e síntese de voz do browser, `erros`/`validacao`/`notificacoes`, e-mails.
- [ ] **M5 — Fecho.** *(testes, TRD e plano feitos; revisão do chinês feita.)* **Revisão do chinês: feita pelo utilizador em 2026-10-20** — nenhuma alteração ao texto foi entregue nem commitada. **Por fazer, e é do utilizador:** (1) teste real da voz da Mayra em mandarim (Gemini Live, reconhecimento e síntese do browser); (2) ver os ecrãs em «中文» no browser (estouros de layout). Quando estiverem feitos, este bloco apaga-se.

---

## 1. Arquitectura em duas linhas

SaaS ERP/POS multi-empresa para Moçambique. Frontend React 19 + Vite na Vercel,
backend NestJS 11 + Prisma 6 no Fly.io (Frankfurt), base de dados PostgreSQL 17 e
ficheiros no Supabase (`eu-central-1`; desde 10/12/2026, antes no Neon) + Redis. Dois
repositórios git separados
(`ControleCore_FrontEnd`, `ControleCore_BackEnd`), deploy independente, backend
sempre primeiro. Detalhe completo em [`TRD.md`](./TRD.md).

---

## 2. Histórico de entregas

Cada entrada é um *merge* para `main` (ou para a branch de integração `dev`, quando
aplicável). `[BE]` = `ControleCore_BackEnd`, `[FE]` = `ControleCore_FrontEnd`. A
data e o autor são os do commit de merge; os pontos por baixo são os commits que
esse merge trouxe.

### Fase 0 — Fundação (1–2 Jul 2026)

- **2026-07-01 · [BE] · Tony M** — `Merge branch 'main' of .../SRGControleCore`
  - refactor(config): altera a estrutura de pastas do projecto
- **2026-07-02 · [BE] · srgitdep** — PR #3, `ModuloLojasArmazens`
  - feat(lojas): implementar módulo de lojas e armazéns

### Fase 1 — Estabilização de Stock/POS/Compras e RH (7–13 Ago 2026)

- **2026-08-07 · [BE] · Antonio Mambo** — `correcções gerais — recuperação de senha
  e reconciliação schema/BD`
  - fix(prisma): reconciliar schema com a base de dados multi-tenant
  - feat(auth): recuperação de senha com verificações e envio de credenciais
- **2026-08-07 · [BE] · Antonio Mambo** — `correcções Stock/POS — 6 fases de
  análise e correcção`
  - feat(pos): anulação de venda, auditoria de stock e tools MCP por loja
  - feat(pos): recálculo de saldos históricos e série de facturação por loja
  - fix(stock): resolver `/stock/movements` capturado pela rota `:id`
  - feat(pos): expor stock por armazém na listagem de produtos
  - fix(pos): reverificar stock na transacção e explicitar armazém de venda
  - fix(pos): corrigir fecho de caixa, descontos e numeração de facturas
- **2026-08-07 · [BE] · Antonio Mambo** — `correcções Compras/Armazém — 3 fases de
  análise e correcção`
  - fix(compras): impedir duplicação de stock em recepções concorrentes
  - fix(armazem): gravar tipo do armazém, garantir ponto de venda único e auditar
  - fix(compras): corrigir custo médio ponderado e validações de recepção
- **2026-08-07 · [FE] · Antonio Mambo** — `correcções Stock/POS no frontend`
  - test(pos): instalar Vitest e cobrir a lógica do carrinho
  - feat(pos): carrinho consciente de stock e invalidação de cache entre módulos
  - fix(pos): enviar descontos ao backend e usar o store como fonte do total
- **2026-08-11 · [BE] · Antonio Mambo** — `correcções de RH — Ponto e Salário`
  - fix(rh): relógio de ponto estava inoperacional por guard e por fuso horário
  - feat(rh): cálculo salarial com divisores reais e ausências justificadas
  - fix(rh): processar salário deixa de falhar e recibos ficam isolados por empresa
- **2026-08-11 · [BE] · Antonio Mambo** — `correcções de Catálogo e Auditoria`
  - fix(catalogo): validar categoria e preço; endurecer tools de catálogo
  - fix(catalogo): proteger categoria com produtos e validar registo de auditoria
  - fix(catalogo): impedir que apagar um produto destrua stock e histórico
- **2026-08-11 · [BE] · Antonio Mambo** — `Financeiro/CRM e P2 de Compras/Armazém`
  - fix(mayra): validar empresa e parâmetros nas tools de finanças e CRM
  - feat(compras): prazo de pagamento ao fornecedor indicado na recepção
  - fix(financeiro): reverter conta a pagar na anulação de recepção e validar
    lançamentos
  - feat(financeiro): venda a crédito gera conta a receber; excluir anuladas do
    caixa
  - fix(permissoes): reconciliar nomenclaturas no guard de permissões
  - fix(mayra): pesquisa por nome tolerante a hífenes, maiúsculas e acentos
  - feat(compras): anulação de recepção, tool MCP `receive_goods` e gestão de
    armazéns
  - docs: guia de testes manuais e script de reposição do ambiente
- **2026-08-11 · [FE] · Antonio Mambo** — `páginas de Fornecedores e Armazéns, e
  selector de tipo de armazém`
  - feat(ui): página de Fornecedores própria e secção de Armazéns no menu
  - fix(lojas): permitir escolher o tipo de armazém e corrigir a desactivação
- **2026-08-13 · [BE] · Antonio Mambo** — `reduzir latência — menos idas à base de
  dados e cache de leituras`
  - perf: reduzir idas à base de dados e cachear leituras estáveis
- **2026-08-13 · [FE] · Antonio Mambo** — `interface para anular vendas e
  recepções, e processar salários`

### Fase 2 — Primeiro deploy em produção: Render → Fly.io, Vercel (13 Ago 2026)

- **2026-08-13 · [BE] · Antonio Mambo** — `preparar deploy em Render e Vercel`
  - fix(deploy): corrigir três bloqueadores do deploy em Render e Vercel
- **2026-08-13 · [BE] · Antonio Mambo** — `corrigir build do Render`
  - fix(deploy): instalar `devDependencies` no build do Render
  - docs: explicar porque o build do Render precisa de `--include=dev`
- **2026-08-13 · [BE] · Antonio Mambo** — `normalizar origens de CORS`
  - fix(cors): normalizar origens e registar recusas
- **2026-08-13 · [BE] · Antonio Mambo** — `corrigir recuperação de senha que
  deixava a conta sem acesso`
  - fix(auth): não trocar a senha antes de o e-mail sair
- **2026-08-13 · [BE] · Antonio Mambo** — `reorganizar navegação, sugestão de
  compras e tools da Mayra`
  - fix(mayra): fechar falha de isolamento na criação de pedidos e corrigir tools
    de compras
  - feat(backend): stock por armazém, stock inicial, sugestão de compras e
    desempenho de fornecedor
- **2026-08-13 · [FE] · Antonio Mambo** — `vercel.json para deploy no Vercel`
  - feat(deploy): `vercel.json` com SPA routing e política de cache
- **2026-08-13 · [FE] · Antonio Mambo** — `refazer a landing page e o ecrã de
  entrada`
  - feat(sitio): refazer a landing page e o ecrã de entrada
- **2026-08-13 · [FE] · Antonio Mambo** — `reorganizar as secções e tornar
  funcional a sugestão de compras`

  > Nota de arquitectura registada no repositório: o backend acabou por ficar no
  > **Fly.io** (`fra`), não no Render — ver a justificação de latência ao Neon em
  > [`TRD.md` §7](./TRD.md). O deploy em Fly.io fica formalizado na Fase 4.

### Fase 3 — Responsividade mobile-first e POS no telemóvel (24 Ago 2026)

- **2026-08-24 · [FE] · Antonio Mambo** — `@ merge: responsividade mobile-first
  para produção`
  - feat(mayra): esfera fluida no modo de voz, sobreposta e sem ícones
  - feat(produto): captar dados do produto por fotografia, no formulário
  - feat(stock): transferir por selector de armazém, e leitor sempre visível
  - style(financeiro): paleta sóbria e caracteres corrompidos
  - fix(pos): distinguir "esgotado" de "está no armazém"
  - feat(mayra): painel encostado que encolhe o conteúdo, e ecrã inteiro no
    telemóvel
  - fix: não assumir que `VITE_API_URL` existe
  - docs: separar o uso em produção do andaime de desenvolvimento
  - feat(pos): POS utilizável no telemóvel, com acesso pela rede
  - feat(pos): ler códigos de barras com a câmara do telemóvel
  - fix(produtos): tornar visível a falha ao carregar os mínimos por armazém
  - fix(stock): coluna de armazém, filtro de zeros e stock mínimo obrigatório
  - feat(mayra): voz multilingue — síntese e reconhecimento seguem o idioma da
    conversa
  - fix(landing): responsividade da página pública e do ecrã de entrada
  - feat(ui): responsividade mobile-first com carrossel de KPIs e cartão unificado
- **2026-08-24 · [BE] · Antonio Mambo** — `trazer para a main o trabalho que
  faltava em produção`
  - feat(deploy): alojar o backend no Fly.io em Joanesburgo *(mudou depois para
    Frankfurt — ver nota de arquitectura no `TRD.md` §7)*
  - fix(mayra): deixar de negar dados que existem na base de dados
  - feat(produto): ler dados do produto a partir de fotografias da embalagem
  - feat(pos): permitir vender pelo telemóvel na rede local
  - fix(stock): esconder posições a zero e limpar produtos de teste
  - feat(mayra): responder no idioma de quem fala, com português por omissão
  - fix(mayra): responder sempre em português, qualquer que seja o idioma do
    pedido

### Fase 4 — Saúde do Stock, Validades e Lotes (27 Ago 2026)

- **2026-08-27 · [BE] · Antonio Mambo** — `merge(dev): saúde do stock, validades e
  lotes`
  - feat(mayra): tools e voz para a saúde do stock e as validades
  - feat(catalogo): configurar controlo de validade e lote no produto
  - feat(compras): registar lote e validade na entrada de mercadoria
  - feat(stock): centro de saúde do stock, validades e FEFO
  - refactor(bd): fixar produtos como master e remover a família artigos
  - docs(stock): análise de conformidade dos Documentos Técnicos 01 e 02

### Fase 5 — Portal B2B do Fornecedor e Documento Técnico 02 (8–9 Set 2026)

- **2026-09-08 · [BE] · srgitdep** — PR #5, `feat/b2b-fornecedor-organizacao`
  - fix(erros): dizer quando a base está atrás do código, em vez de «Internal
    server error»
  - fix(compras): o passo de enviar ao fornecedor, e a validação de tolerância que
    deixava passar
  - feat(b2b): conferência tripla, tolerâncias e Centro de Excepções
  - feat(b2b): aviso de expedição, e a ligação à recepção do Documento 01
  - feat(b2b): catálogo do fornecedor com mapeamento, preços vigentes e
    importação reversível
  - feat(compras): a ordem de compra passa a ter aprovação, versão e resposta do
    fornecedor
  - feat(b2b): a identidade do fornecedor separa-se da relação comercial
  - *(repete a Fase 4 — saúde do stock, validades e lotes — trazida por rebase)*
- **2026-09-08 · [FE] · Antonio Mambo** — `ecrãs B2B do Documento 02, e saúde do
  stock`
  - feat(compras): botão de enviar ao fornecedor
  - feat(catalogo): importar catálogo de fornecedor com revisão linha a linha
  - feat(compras): avisos de expedição e prova de entrega
  - feat(fornecedores): contas bancárias com dupla aprovação e aviso de
    duplicados
  - feat(conferencia): facturas, conferência tripla e Centro de Excepções
  - feat(compras): aprovar, submeter e registar a resposta do fornecedor
  - feat(stock): atribuir mercadoria a prateleiras, e ver onde ela está
  - feat(armazens): gerir as posições físicas de um armazém
  - feat(stock): libertar da quarentena, desbloquear, e FEFO no ecrã
  - feat(stock): ecrã das reservas, quarentena e bloqueio
  - feat(stock): mostrar o disponível, e onde está o que não pode sair
  - feat(compras): campos de lote e validade na recepção e no produto
  - feat(stock): ecrãs de saúde do stock e de validades
  - refactor(ui): tirar o nome da página de dentro da página
- **2026-09-08 · [FE] · Antonio Mambo** — `fix/compras-lista-produtos`
  - fix(compras): o campo de produtos mostra o catálogo, em vez de o esconder
- **2026-09-09 · [BE] · Antonio Mambo** — `feat/b2b-fornecedor-organizacao into
  main`
  - feat(b2b): portal fornecedor, vitrine, sourcing, adesão e registo público

### Fase 6 — CRM Omnicanal (12 Set 2026)

- **2026-09-12 · [BE] · Antonio Mambo** — `CRM omnicanal — identidade,
  segmentação, campanhas e fidelização`
  - feat(crm): pontos de fidelização com resgate e histórico
  - feat(crm): acompanhar o que acontece às mensagens depois de saírem
  - chore(crm): script de dados de demonstração para experimentar o CRM
  - feat(crm): definições de CRM por empresa, em vez de valores fixos no código
  - refactor(crm): cada consulta passa a filtrar pela empresa por si própria
  - perf(crm): segmentação de 34 s para 6 s, ficha do cliente de 4,3 s para 2 s
  - fix(crm): fechar fuga de dados entre empresas nas campanhas
  - feat(crm): a MAYRA diz o que fazer com cada cliente, e por onde começar na
    base
  - feat(crm): a MAYRA avisa quando o histórico não chega para escrever
  - feat(crm): MAYRA recomenda quem contactar e escreve as mensagens da campanha
  - feat(crm): campanhas com supressão, tecto de frequência e atribuição de
    conversão
  - fix(crm): SMS era recusado por o número ir sem indicativo
  - feat(crm): registo de cliente com identidades e consentimentos numa
    transacção
  - feat(crm): envio por SMS, WhatsApp e e-mail via Zavu, com supressão antes de
    cada mensagem
  - feat(crm): segmentação de clientes com limiares relativos ao hábito de cada
    um
  - perf: arranque de 48 s para 4 s, deixando de duplicar o `PrismaService`
  - feat(crm): visão 360 do cliente a partir dos dados já existentes
  - feat(crm): timeline do cliente a partir dos eventos já emitidos
  - feat(crm): identidade canónica do cliente, consentimentos e fusão auditável
  - refactor(cliente): remover módulo `customers` duplicado
  - feat(ai-copilot): tool `list_supplier_products` para consultar catálogo do
    fornecedor
- **2026-09-12 · [FE] · Antonio Mambo** — `CRM omnicanal — identidade,
  segmentação, campanhas e fidelização`
  - feat(crm): resgate de pontos no POS, histórico na ficha, regras no painel
  - feat(crm): distinguir no ecrã o que saiu do que chegou
  - feat(crm): painel de definições do CRM
  - feat(crm): recomendação da MAYRA na ficha do cliente e aba de análise
  - feat(crm): explicar quando e porque a MAYRA não consegue ajudar
  - feat(crm): MAYRA no ecrã de campanhas
  - feat(crm): ecrã de campanhas na secção CRM
  - feat(pos): perguntar o consentimento ao registar o cliente no balcão
  - refactor(crm): tirar os ícones dos cartões de medida na ficha do cliente
  - fix(crm): reticências apareciam corrompidas ("a€\|") no ecrã de clientes
  - feat(pos): identificar o cliente da venda, e registar um novo sem sair do
    balcão
  - feat(crm): vista de segmentos na secção CRM
  - feat(crm): ficha do cliente passa a mostrar a visão 360

### Fase 7 — DT01: Necessidades de Compra e Transferências entre Lojas (16 Set 2026)

- **2026-09-16 · [BE] · srgitdep** — PR #6, `feature/dt01-necessidades-compra`
  - feat: completa as peças restantes do DT01 (§7.1, §15.3, §15.4, §17, §23)
  - fix(necessidade): corrige claim JWT errada em 8 endpoints (`id` → `sub`)
  - feat(necessidade): Fase 4 — análise MAYRA real sobre a fila (DT01 §14)
  - feat(necessidade): endpoint de listagem de transferências entre lojas
  - feat(necessidade): Fase 3 — stock em trânsito e transferência entre lojas
  - feat(necessidade): Fase 2 — recálculo automático por evento (DT01 §23)
  - feat(necessidade): painel de Necessidades de Compra — Fase 1 (DT01)
- **2026-09-16 · [FE] · srgitdep** — PR #2, `feature/dt01-necessidades-compra`
  - fix: elimina os 3 erros de TypeScript pré-existentes no repositório
  - fix(frontend): fecha os hooks sem consumo (regra do `CLAUDE.md`)
  - fix(pesquisa): debounce de 300 ms na pesquisa global
  - feat(necessidades): UI das peças restantes do DT01 (§7.1, §15.3, §15.4, §17)
  - feat(necessidades): UI da Fase 4 — recomendação real da MAYRA (DT01 §14)
  - feat(transferencias): UI da Fase 3 — transferências entre lojas (DT01)
  - feat(necessidades): painel de Necessidades de Compra — Fase 1 (DT01)
- **2026-09-16 · [BE] · srgitdep** — PR #7,
  `fix/ai-copilot-daily-sales-tenant-scope`
  - fix(ai-copilot): `get_my_daily_sales` passa a filtrar por `empresaId`

### Fase 8 — Estabilização da voz da Mayra (Gemini Live API) (16–17 Set 2026)

- **2026-09-16 · [BE] · srgitdep** — PR #8, `fix/mayra-voz-latencia-e-identidade-ia`
  - fix(ai-copilot): corrige identidade de IA e latência na voz da Mayra
- **2026-09-16 · [BE] · srgitdep** — PR #9,
  `fix/gemini-live-realtime-input-deprecated`
  - fix(ai-copilot): corrige formato de áudio depreciado na Gemini Live API
- **2026-09-16 · [BE] · srgitdep** — PR #10,
  `diag/gemini-live-observabilidade-mensagens`
  - diag(ai-copilot): loga mensagens não tratadas da Gemini Live API
- **2026-09-17 · [BE] · srgitdep** — PR #11,
  `diag/gemini-live-confirmar-turnos-de-sucesso`
  - diag(ai-copilot): confirma turnos de sucesso da Gemini Live nos logs
- **2026-09-17 · [BE] · srgitdep** — PR #13,
  `fix/mayra-voz-texto-nao-chega-a-gemini-live`
  - fix(ai-copilot): encaminha `text_input` para a sessão Gemini Live nativa
- **2026-09-17 · [FE] · Antonio Mambo** — PR #3,
  `fix/mayra-voz-texto-nao-chega-a-gemini-live`
  - fix(ai-copilot): `sendTextMessage` enviava áudio vazio em vez do texto
- **2026-09-17 · [BE] · Antonio Mambo** — `fix/mayra-erro-stock-armazem-reserva`
  - fix(ai-copilot): `get_warehouse_stock` não filtrava por produto e escondia a
    causa real dos erros

### Fase 9 — Conferência de Recepção, Preços e ajustes de POS/Compras (17 Set 2026)

- **2026-09-17 · [BE] · Antonio Mambo** — `feat/sessao-conferencia-rececao`
  - feat(compra): endpoints de sessão de conferência de recepção por contagem
  - feat(compra): adiciona `SessaoConferenciaRececao` para contagem incremental
    de recepção
- **2026-09-17 · [FE] · Antonio Mambo** — `feat/sessao-conferencia-rececao`
  - feat(conferencia): contagem incremental de recepção por factura
- **2026-09-17 · [FE] · Antonio Mambo** — `fix/aprovacao-modal-nao-mostra-itens`
  - fix(compras): `AprovacaoModal` mostrava Linhas/Valor "—" mesmo com produtos
- **2026-09-17 · [FE] · Antonio Mambo** — `feat/pos-quantidade-editavel`
  - feat(pos): quantidade do carrinho passa a ser editável directamente
- **2026-09-17 · [FE] · Antonio Mambo** — `feat/pagina-precos`
  - feat(landing): adiciona secção de Preços e página `/precos` dedicada

### Fase 10 — Compra Fácil: loja online B2C (Fases 11–12) (21 Set 2026)

- **2026-09-21 · [BE] · Antonio Mambo** — `feat/compra-facil-fase11`
  - feat(commerce): implementa o Compra Fácil (Fases 11 e 12) e armazenamento
    real de imagens de produto
  - fix(prisma): recupera a DDL do Inventário v1.1 que faltava no histórico
- **2026-09-21 · [FE] · Antonio Mambo** — `feat/compra-facil-fase11`
  - feat(compra-facil): implementa o frontend do Compra Fácil (Fases 11 e 12) e
    upload real de imagens de produto

  > Merge de dependência explícita: o frontend regista no corpo do commit que
  > "requer o backend correspondente, já em produção" — o backend entrou primeiro,
  > como manda a Secção 7 do `CLAUDE.md`.

- **2026-09-21 · [FE] · Antonio Mambo** — `fix/loja-cabecalho-duplicado`
  - fix(compra-facil): remove o cabeçalho de marketing duplicado nas rotas
    `/loja`
- **2026-09-21 · [FE] · Antonio Mambo** — `feat/loja-online-pontos-entrada`
  - feat(compra-facil): adiciona pontos de entrada para a loja online
- **2026-09-21 · [FE] · Antonio Mambo** — `fix/loja-links-de-volta`
  - fix(compra-facil): adiciona ligações de volta que faltavam na loja
- **2026-09-21 · [FE] · Antonio Mambo** — `fix/loja-links-de-volta-restantes`
  - fix(compra-facil): adiciona "voltar" ao carrinho, checkout e meus pedidos

### Fase 11 — E-mail do CRM via SMTP próprio (21 Set 2026)

- **2026-09-21 · [BE] · Antonio Mambo** — `feat/crm-email-mailer`
  - feat(crm): move o e-mail do CRM do Zavu para o `MailerService` (SMTP), e
    reorganiza os templates numa classe única e moderna
- **2026-09-21 · [BE] · Antonio Mambo** — `docs/changelog-crm-email-mailer`
  - docs(compra-facil): regista no changelog o routing de e-mail do CRM e o
    redesign dos templates

### Fase 12 — Entrar/criar conta com Google no Compra Fácil (21 Set 2026)

- **2026-09-21 · [BE] · Antonio Mambo** — `feat/login-google-compra-facil`
  - feat(commerce): implementa entrar/criar conta com Google no Compra Fácil
  - fix(prisma): remove reformatação não intencional do schema
- **2026-09-21 · [FE] · Antonio Mambo** — `feat/login-google-compra-facil`
  - feat(compra-facil): adiciona "Continuar com Google" ao entrar/criar conta

### Fase 13 — Mercado entre lojas, pesquisa sem acentos e UI moderna do Compra Fácil (21 Set 2026)

- **2026-09-21 · [BE] · Antonio Mambo** — `feat/mercado-compra-facil`
  - feat(commerce): adiciona catálogo de mercado entre lojas ao Compra Fácil
    (`GET /commerce/produtos`, `GET /commerce/categorias`,
    `GET /commerce/conta/lojas-compradas`)
- **2026-09-21 · [FE] · Antonio Mambo** — `feat/mercado-compra-facil`
  - feat(compra-facil): página inicial (`/loja`) vira um mercado entre lojas —
    `LojaHomePage` substitui `EscolherLojaPage`; produtos de todas as lojas à
    vista de imediato, com pesquisa, filtro de categoria e barra lateral de
    lojas, em vez de obrigar a escolher uma loja primeiro
- **2026-09-21 · [FE] · Antonio Mambo** — `feat/mercado-visual-premium`
  - style(compra-facil): dá cor e profundidade à página inicial do mercado
    (hero em gradiente, categorias como chips de cor, cartões de produto com
    elevação)
  - feat(compra-facil): repõe o ícone de carrinho e "Entrar"/"Criar conta" no
    cabeçalho do mercado (tinham desaparecido com a troca do `LojaTopo` pelo
    cabeçalho novo), e adiciona sugestões de pesquisa ao digitar
- **2026-09-21 · [BE] · Antonio Mambo** — `fix/busca-produtos-sem-acento`
  - fix(commerce): pesquisa de produtos deixa de depender de acentuação
    ("agua" passa a encontrar "Água") — filtra do lado da aplicação em vez de
    `ILIKE`, tanto no catálogo de uma loja como no mercado
- **2026-09-21 · [FE] · Antonio Mambo** — `style/carrinho-moderno`
  - style(compra-facil): redesenha o carrinho ao padrão moderno de
    e-commerce — duas colunas (itens + resumo do pedido fixo), stepper de
    quantidade em pílula, CTA em destaque
- **2026-09-21 · [FE] · Antonio Mambo** — `style/checkout-moderno`
  - style(compra-facil): redesenha o checkout ao mesmo padrão do carrinho —
    mesmo cartão de "Resumo do pedido", método de pagamento como cartões
    seleccionáveis com ícone (Numerário/M-Pesa/E-Mola)

  > Decisões de arquitectura do mercado: um cartão por produto, nunca por
  > (produto × loja) — evita mostrar o mesmo artigo duplicado pelas várias
  > lojas da mesma empresa; escolhe-se a loja com maior disponibilidade.
  > "Lojas onde já comprei" fica limitado à empresa da conta autenticada
  > actual — `ContaCliente` é isolado por empresa neste sistema, sem
  > identidade de cliente entre empresas diferentes (ver Backlog).

### Fase 14 — Visibilidade dos pedidos do Compra Fácil no ERP (22 Set 2026)

- **2026-09-22 · [BE] · Antonio Mambo** — `feat/visibilidade-pedidos-ecommerce`
  - feat(dashboard): acrescenta aos KPIs o contador de pedidos do Compra Fácil
    por atender (`ESTADOS_PENDENTES`, sem filtro de data)
  - feat(crm): a venda vinda do Compra Fácil passa a registar-se na timeline como
    `COMPRA_ECOMMERCE`/canal `ECOMMERCE`, em vez de `COMPRA_POS`/`POS`
- **2026-09-22 · [FE] · Antonio Mambo** — `feat/kpi-pedidos-pendentes`
  - feat(dashboard): cartão "Pedidos Compra Fácil por atender", clicável para
    `/commerce/pedidos` quando há pedidos em espera
  - feat(compra-facil-gestao): selector de loja na fila de pedidos — a
    canalização do filtro já existia toda (controlador, use-case, tipo e camada
    de API); faltava só o controlo no ecrã
  - feat(compra-facil-gestao): cancelar um pedido a partir do drawer, com motivo
    obrigatório e confirmação em dois passos

  > **Correcções encontradas na auditoria de integração** (mesma entrega, a
  > seguir aos dois pontos acima):
  >
  > - `fix(commerce)`: **o levantamento passa a recusar um pedido de outra loja.**
  >   A reserva sai do armazém da loja do pedido, mas `ProcessarVendaUseCase`
  >   abate do armazém da loja do caixa de quem confirma — e nada ligava os dois.
  >   Com lojas diferentes, a reserva libertava-se numa loja sem lhe descontar o
  >   stock e a venda saía da outra: duas posições erradas e a venda na loja que
  >   não a fez. Não exigia má intenção — a fila mostra os pedidos de toda a
  >   empresa, porque o token do funcionário não tem `lojaId`.
  > - `fix(commerce)`: **a reserva deixa de expirar com o pedido já em
  >   preparação.** `expiraEm` é escrito uma vez, na criação, e nunca renovado; a
  >   tarefa libertava a reserva ao fim dos 30 minutos iniciais fosse qual fosse o
  >   estado do pedido. Uma encomenda confirmada e separada perdia a protecção de
  >   stock, o POS voltava a poder vender o artigo, e o levantamento falhava com o
  >   cliente ao balcão. Num *click & collect* isso é o caso normal, não o raro.
  > - `feat(commerce)`: **a loja passa a poder cancelar um pedido em preparação.**
  >   O cliente só cancela até `CONFIRMADO` e a expiração só apanha `CRIADO`; um
  >   pedido em `EM_PREPARACAO`/`PRONTO` não tinha saída nenhuma e segurava a
  >   reserva para sempre. Não é opcional depois da correcção anterior — é o que
  >   lhe dá saída. `PATCH /commerce/gestao/pedidos/:id/cancelar`.

- **2026-09-22 · [BE] · Antonio Mambo** — `fix/anulacao-venda-reverte-pedido`
  - fix(vendas): anular a venda reverte o pedido do Compra Fácil para
    `CANCELADO`, dentro da transacção de anulação, e a devolução passa a
    registar-se no CRM com o canal da compra que desfaz
  - **Migração**: `20260922230000_devolucao_ecommerce` — acrescenta
    `DEVOLUCAO_ECOMMERCE` a `TipoEventoCliente`. Aditiva, com
    `ADD VALUE IF NOT EXISTS`; nenhuma linha existente é tocada e as devoluções
    já gravadas continuam `DEVOLUCAO_POS`, porque reclassificá-las exigiria
    adivinhar a origem de cada venda antiga.

  > As duas incoerências tinham a mesma raiz: a `Venda` não guarda por onde
  > entrou, e `AnularVendaUseCase` não conhecia a tabela `Pedido`. Uma só
  > consulta resolve ambas — `Pedido.vendaId` é único e só é preenchido ao
  > confirmar o levantamento, pelo que a existência de um pedido é a prova do
  > canal. Não foi preciso campo novo na `Venda`.
  >
  > Sem alterações no frontend: a página de detalhe do pedido do cliente já
  > mostrava `motivoCancelamento`, pelo que ele passa a ver a explicação (número
  > da factura e motivo) sem uma linha nova.
  >
  > `calcular-medidas.ts` passou a contar os dois tipos de devolução. Sem isso, a
  > taxa de devolução da visão 360 ignorava as devoluções online — a correcção da
  > classificação teria aberto um buraco nas métricas.

  > **Porquê**: um pedido online só produz factos no ERP quando o levantamento é
  > confirmado (`ConfirmarLevantamentoUseCase` — exige estado `PRONTO` e sessão
  > de caixa aberta). Até lá vive só em `Pedido`/`PedidoItem`/`ReservaStock` e
  > não aparece na facturação, no caixa nem no financeiro. Isto é deliberado — o
  > modelo é *click & collect*, sem gateway, e o dinheiro entra fisicamente no
  > levantamento —, mas o pedido pendente não tinha indicador nenhum: quem não
  > abrisse a fila por iniciativa própria não sabia que havia encomendas.
  >
  > **Achado durante a análise**: o POS **já respeitava** as reservas do Compra
  > Fácil desde a Fase 11 — `findProdutosComStock` subtrai `reservas_stock`
  > activas ao saldo vendível (`prisma-venda.repository.ts`). Uma primeira
  > análise concluiu o contrário por procurar o nome do modelo Prisma
  > (`reservaStock`) numa query que é SQL cru e usa o nome da tabela. Não houve
  > correcção a fazer aqui.
  >
  > `CanalVenda` fica fora do `ProcessarVendaDto` de propósito: se viajasse no
  > corpo do pedido HTTP, um cliente do POS podia declarar-se `ECOMMERCE` e
  > enviesar a segmentação do CRM.

### Fase 15 — Retry para 503 transitório do Gemini na Mayra (28 Set 2026)

- **2026-09-28 · [BE] · Antonio Mambo** — `fix/mayra-retry-gemini-503`
  - fix(ai-copilot): repete a chamada ao Gemini até duas vezes (500ms, 2s) quando
    a resposta é 503 "UNAVAILABLE" — cobre o chat, a geração do título da sessão
    e a análise da fila de necessidades
- **2026-09-28 · [BE] · Antonio Mambo** — `fix/gemini-retry-sem-instanceof`
  - fix(shared): detecta o 503 do Gemini pelo `status`, sem `instanceof` — com o
    `@google/genai` simulado nos testes, o `instanceof ApiError` lançava um
    `TypeError` que escondia o erro original; acrescenta `gemini-retry.spec.ts`

  > **Porquê**: os logs de produção de 28/09/2026 mostraram seis picos de
  > `ApiError 503 "This model is currently experiencing high demand"` ao longo
  > do dia (12:03–17:53), cada um resolvido horas depois sem qualquer alteração
  > de código — sinal de sobrecarga transitória do lado do Google, não de
  > configuração errada. Nenhuma das três chamadas ao Gemini
  > (`AiCopilotSessionService.getOrCreateSession`, `AiCopilotService.chat`,
  > `AnalisarNecessidadesMayraUseCase`) tinha retry; um 503 ia direto ao
  > utilizador como erro. `generateContent` não tem efeito colateral do lado do
  > servidor além de consumir quota, por isso repetir é sempre seguro aqui — ao
  > contrário de uma escrita na base de dados, onde só é seguro repetir leituras
  > (`ligacao-intermitente.ts`).
  >
  > Novo `src/shared/gemini-retry.ts` (`comRetryGemini`) — mesma progressão de
  > esperas (500ms, 2s) já usada para a intermitência do Neon, para não tratar
  > um 503 do Gemini com mais paciência do que uma ligação de base de dados a
  > acordar.
  >
  > **Achado, fora de âmbito, não corrigido**: a geração do título da sessão já
  > apanhava o próprio erro e caía em "Nova Conversa" — não bloqueava o chat,
  > ao contrário do que uma primeira leitura dos logs sugeria (as duas falhas
  > apareciam juntas por serem duas chamadas Gemini na mesma pedida, não uma a
  > bloquear a outra).

- **2026-09-28 · [BE] · Antonio Mambo** — `docs/gemini-3.8-flash-e-chave`
  - docs: regista a troca de modelo para `gemini-3.8-flash` e a chave do Gemini
    corrigida em produção (`.env.example`, `TRD.md`)

  > **A causa real não era o modelo — era a chave.** O retry (v58) e a troca para
  > `gemini-3.8-flash` (v59) não resolveram: a Mayra continuou a falhar. Um teste
  > feito dentro da máquina do Fly mostrou que o segredo `GEMINI_API_KEY` tinha
  > **7 caracteres** — não era uma chave — e a Google recusava-o com
  > `400 "API key not valid"` em qualquer modelo. Com a chave correcta (v60/v61) a
  > Mayra voltou a responder, confirmado por pedido real.
  >
  > **Por explicar:** com a chave inválida, a aplicação registava `503 "high
  > demand"` e não `400`. Não se chegou a ver a chave que o processo tinha em
  > memória (leitura de produção não autorizada). Se o 503 voltar com a chave
  > actual, há uma segunda causa e deve investigar-se.
  >
  > Sem alterações de configuração no Fly além dos segredos `GEMINI_MODEL` e
  > `GEMINI_API_KEY`, ambos alterados à mão pelo utilizador. O
  > `gemini-2.5-flash`, a primeira alternativa considerada, aparece na lista de
  > modelos mas devolve `404` — não usar.

- **2026-09-28 · [BE] · Antonio Mambo** — `fix/mayra-varias-ferramentas`
  - fix(ai-copilot): executa todas as ferramentas que o Gemini pede numa resposta e
    repete até ele responder (máximo 4 voltas; na última, sem ferramentas)

  > **Porquê**: depois de corrigida a chave, a Mayra respondia "Não encontrei dados
  > suficientes" a qualquer pergunta ampla ("como aumentar as vendas", "auditoria
  > anti-fraude") e acertava nas simples ("vendas do mês"). Reproduzido com as
  > instruções e ferramentas reais: numa pergunta ampla o Gemini pede **3 a 5
  > ferramentas na mesma resposta**, e `AiCopilotService.chat` só executava a
  > primeira (`parts.find`). O modelo voltava a pedir as outras, o serviço não fazia
  > mais nenhuma volta, a resposta chegava sem texto e caía em `PROMPTS.NO_DATA`.
  > Não tinha relação com o modelo nem com a chave.
  >
  > Mudanças de comportamento:
  >
  > - Um erro de uma ferramenta (ex.: sem permissão) deixa de cortar a conversa:
  >   vai ao modelo como resultado `{ erro }` e as restantes ferramentas contam.
  > - `CopilotMessage.toolCall` passa a guardar uma **lista** de chamadas;
  >   `getGeminiHistory` continua a ler as mensagens antigas, com um só objecto.
  >   Sem migração — a coluna é JSON. O frontend não lê este campo.
  > - Uma resposta sem texto passa a ficar registada nos logs com o
  >   `finishReason` — antes não deixava rasto nenhum.
  > - Perguntas amplas demoram mais (8–12 s medidos), porque passam de facto a
  >   recolher todos os dados.
  >
  > Testes novos: `ai-copilot.service.spec.ts` (várias ferramentas na mesma
  > resposta, voltas encadeadas, limite de voltas, erro de uma ferramenta, HITL) e
  > `ai-copilot-session.service.spec.ts` (histórico nos dois formatos).

- **2026-09-29 · [FE] · Antonio Mambo** — `fix/voz-mayra-a-falar`
  - fix(ai-copilot): a voz nativa marca a Mayra como "a falar" em cada bloco de
    áudio — falar por cima dela volta a interrompê-la; o fim do turno passa a
    esperar que o áudio em fila acabe de tocar; aviso na consola quando o browser
    não deixa tocar o áudio

  > **Porquê**: um utilizador em Chrome, no computador, relatou que a Mayra "não
  > falou nada". Nos logs do Fly o Gemini gerou o áudio e o servidor reenviou-o ao
  > browser — o caminho servidor → browser estava bem, e nada no código cortava o
  > som. A causa mais provável é o **som do site bloqueado no Chrome**, que descarta
  > o áudio sem erro nenhum; ainda por confirmar pelo utilizador. Como não deixava
  > rasto, o `PCMPlayer` passa a avisar na consola quando o `AudioContext` não
  > arranca.
  >
  > Na mesma análise, dois defeitos em `useGeminiVoice.ts`:
  >
  > - **O barge-in nunca funcionava na voz nativa.** `audio_chunk` punha o ecrã em
  >   `SPEAKING` mas não marcava `mayraAFalarRef` — só o MP3 de recurso o marcava —,
  >   e o `onaudioprocess` só interrompe com essa marca.
  > - **O ecrã passava a "a ouvir" com ela ainda a falar.** O `turn_complete` lia um
  >   `state` fechado no render em que o socket foi criado, e a condição era sempre
  >   verdadeira. Passa a decidir por `ref`s, e só dá a Mayra como calada quando o
  >   turno terminou **e** o `PCMPlayer` esvaziou a fila (`aoFicarEmSilencio`) — o
  >   `turn_complete` chega com segundos de áudio ainda por tocar. O modo de recurso
  >   mantém o seu comportamento: lá quem sabe que ela se calou é o `onended` do MP3,
  >   e mexer em `mayraAFalarRef` no `turn_complete` reabria o microfone a meio da
  >   frase dela.
  >
  > Teste novo: `src/shared/utils/pcm-player.test.ts`.

### Fase 16 — Fila de pedidos do Compra Fácil para Gestor e Caixa (29 Set 2026)

- **2026-09-29 · [BE] · Antonio Mambo** — `fix/permissoes-commerce-perfis`
  - fix(commerce): liga `commerce.pedido.ler` e `commerce.pedido.gerir` aos perfis
    de sistema `Gestor` e `Funcionário / Caixa`
  - **Migração**: `20260929090000_commerce_permissoes_perfis_sistema` — só
    acrescenta linhas a `perfil_permissoes`, por nome de perfil de sistema,
    idempotente (`ON CONFLICT DO NOTHING`); se os perfis não existirem não faz
    nada, em vez de falhar e impedir o contentor de arrancar.

  > **Porquê**: a migração `20260920070000` criou as duas permissões sem as ligar a
  > perfil nenhum. Quem não é ADMIN via "Pedidos Compra Fácil" no menu (que filtra
  > por role) e recebia 403 ao abrir — a fila só funcionava para ADMIN e
  > SUPER_ADMIN, que têm bypass no `PermissoesGuard`.
  >
  > - `prisma/seed.ts`: `pedidos_commerce` nas listas do Gestor e do Caixa. O seed
  >   apaga e recria as ligações dos perfis de sistema; sem isto, corrê-lo em
  >   desenvolvimento desfazia a migração.
  > - `src/utils/redis.service.ts`: a chave da cache de permissões passa a
  >   `permissions:v2:<userId>`. A cache dura 24 h e não sabe que a base de dados
  >   mudou; subir a versão torna as permissões novas válidas logo após o deploy.
  > - `Armazenista` fica de fora (assunção 10 da §4.1). O menu continua a mostrar a
  >   fila a STOCK_KEEPER, que recebe 403 — a corrigir se o picking passar a ser
  >   deles.
  > - Perfis **próprios** de cada empresa não são tocados: recebem a permissão no
  >   editor de perfis, que já a mostra ("Pedidos Compra Fácil").
  >
  > Testes: 3 casos novos em `permissoes.guard.spec.ts` (ver e gerir com as
  > permissões da migração; ver não dá gerir).

- **2026-09-29 · [BE+FE] · Antonio Mambo** — `fix/perfil-por-cargo`
  - fix(permissoes): o cargo escolhe o perfil de sistema quando o utilizador não tem
    perfil próprio; o login devolve as permissões; só o SUPER_ADMIN altera perfis de
    sistema

  > **Porquê**: com a migração acima aplicada, um Caixa continuava a receber «O
  > utilizador não tem nenhum perfil atribuído». Em produção (3 empresas) existiam os
  > 4 perfis de sistema — `Administrador` com os 4 administradores, e `Gestor`,
  > `Funcionário / Caixa` e `Armazenista` com **zero** utilizadores —, e os 2 Caixas
  > sem perfil. O ecrã de utilizadores chama «Perfil de Acesso» ao **cargo** e não liga
  > ninguém a um perfil; o backend não tem endpoint para isso. O RBAC por perfil nunca
  > chegou a ninguém que não fosse ADMIN.
  >
  > - `src/shared/perfil-por-cargo.ts`: Caixa → «Funcionário / Caixa», Gerente →
  >   «Gestor», Armazenista → «Armazenista»; «Funcionário Geral» (`USER`) fica sem, por
  >   não haver perfil com permissões decididas para ele. Um `perfilId` explícito tem
  >   prioridade. A excepção do POS para Caixas mantém-se.
  > - `jwt.strategy.ts`: o `perfilId` passa a chegar ao pedido. Antes o guard lia
  >   `user.perfilId`, que nunca existia — o ramo do perfil era código morto.
  > - `src/middlewares/permissoes-do-utilizador.ts`: uma só função carrega as
  >   permissões (com a cache) para o guard **e** para o `LoginUseCase`, que passa a
  >   devolver `user.permissions`. O frontend escondia os botões de acção (`<Can>`,
  >   `usePermissions`) a quem não era ADMIN porque o login nunca enviava a lista.
  > - `AssignPermissionsUseCase`: um perfil de sistema só o SUPER_ADMIN o altera. Com o
  >   cargo a usá-los, o ADMIN de uma empresa passaria a mudar as permissões dos
  >   funcionários das outras. `PermissionsPage` mostra o motivo (`mensagemDeErro`).
  > - `PrismaPerfilRepository.assignPermissions`: editar um perfil de sistema invalida
  >   também a cache de quem o usa pelo cargo.
  >
  > Quem já tinha sessão tem de sair e voltar a entrar para o ecrã receber as
  > permissões. **Verificado em produção** (v65, 2026-09-29) pelo utilizador: um
  > Caixa abre a fila de pedidos do Compra Fácil.
  >
  > Testes novos: 4 em `permissoes.guard.spec.ts` (perfil do cargo, prioridade do
  > perfil próprio, perfil inexistente) e `assign-permissions.use-case.spec.ts` (4).

### Fase 17 — Fuso horário de Maputo no servidor (29 Set 2026)

- **2026-09-29 · [BE] · Antonio Mambo** — `fix/fuso-horario-maputo`
  - fix(infra): `TZ = "Africa/Maputo"` no `fly.toml`; testes no mesmo fuso; teste
    do ponto com relógio fixo; acentos nas mensagens do ponto

  > **Porquê**: ao investigar o teste instável do ponto, viu-se que a máquina do Fly
  > corria em **UTC** (`TZ` vazio). `BaterPontoUseCase` monta o início do turno com
  > `setHours` — hora local do processo —, e os comentários assumiam Maputo. Um turno
  > das 08:00 era lido como 08:00 UTC, 10:00 em Maputo: uma entrada às 09:30 contava
  > como PRESENTE em vez de 90 min de atraso, e entre as 00:00 e as 02:00 o dia era o
  > anterior. Sem impacto real: não havia nenhum registo de ponto em produção.
  >
  > - O teste instável tinha a mesma raiz: turnos «daqui a uma hora» e «há duas
  >   horas» pelo relógio real mudavam de dia perto da meia-noite, e o CI (UTC)
  >   falhava entre as 01:00 e as 02:00 de Maputo. Passa a relógio fixo, com casos
  >   novos (09:30 → 90 min; 00:30 → dia novo).
  > - `test/definir-fuso-horario.js` (`globalSetup` do Jest) põe todos os testes em
  >   `Africa/Maputo`. Verificado com `TZ=UTC` forçado: passam; sem o `globalSetup`,
  >   o teste que confirma o fuso falha.
  > - Crons diários passam a correr 2 h mais cedo em relação a antes, todos de noite
  >   e agora à hora de Maputo: inadimplência 00:00, segmentos 01:00, documentos B2B
  >   03:00.
  > - As 5 mensagens de `bater-ponto.use-case.ts` tinham os acentos apagados
  >   («O funcionrio no est associado…») e chegavam assim ao funcionário.
  >
  > **Verificado em produção** (v67, 2026-09-29): `TZ=Africa/Maputo` na máquina,
  > hora local GMT+0200, e os logs passaram a sair na hora de Maputo.


### Fase 18 — Multilínguas, Fase 1: infraestrutura de tradução (29 Set 2026)

- **2026-09-29 · [BE] · Antonio Mambo** — `feat/multilinguas-infraestrutura`
  - feat(i18n): infraestrutura de tradução no backend
  - **Migração**: `20260929150000_idioma_utilizadores` — não destrutiva: `idioma`
    (texto, NULL = não escolheu) em `users`, `contas_cliente` e
    `utilizadores_fornecedor`; `idiomaPadrao` (`'pt'`) em `empresas`. Toda a gente
    fica em português no dia do deploy.
- **2026-09-29 · [FE] · Antonio Mambo** — `feat/multilinguas-infraestrutura`
  - feat(i18n): infraestrutura de tradução no frontend

  > **O que muda à vista nesta fase:** o selector de língua (ERP, loja, portal,
  > páginas públicas), os erros de validação dos formulários — que saíam em **inglês**
  > para toda a gente («lojaId should not be empty») e passam a sair em português, ou
  > em inglês para quem o escolhe —, os formatadores partilhados de moeda e data, e o
  > `lang` da página (era `en`). **Os ecrãs continuam em português:** traduzi-los é a
  > Fase 2 (§4.2).
  >
  > - Backend: `nestjs-i18n`, língua pelo `Accept-Language`
  >   (`src/shared/configuracao-i18n.ts`); `mensagensDeValidacao` traduz as mensagens
  >   por omissão do `class-validator` pela regra e deixa as escritas à mão;
  >   `TraduzirExcecaoFilter` traduz os erros com `codigo` e deixa os outros como
  >   sempre; `resolverIdioma` para onde não há pedido; a língua vem no login dos três
  >   tipos de conta; `PATCH /auth/eu/idioma` e `PATCH /commerce/conta/eu/idioma`.
  > - Frontend: `i18next` com chaves tipadas; `Accept-Language` nas **6** instâncias
  >   do axios (5 eram independentes e teriam ficado de fora); `SelectorIdioma`;
  >   `formatMoeda`/`formatData` pela língua (em português, o mesmo resultado de antes —
  >   há teste); teste de paridade de chaves.
  > - Achado: o nome da regra do `class-validator` não é o do decorador (`@IsUUID` gera
  >   `isUuid`). Um teste passou a confirmar que cada chave do catálogo é uma regra real.
  > - Testes: backend 1828 (novos: `idiomas`, `traduzir-validacao`,
  >   `traduzir-excecao.filter` e `multilinguas.integracao`, este com pedidos HTTP
  >   reais em `pt`, `en-GB` e `fr-FR`); frontend 116 (formatadores e paridade).
  >
  > **Verificado em produção** (backend v68, frontend no Vercel, 2026-09-29): catálogos
  > em `dist/src/i18n`, migrações aplicadas; `POST /auth/entrar` com um campo a mais
  > responde «o campo intruso não é aceite» sem língua e «the field intruso is not
  > accepted» com `Accept-Language: en-GB`; o site publicado serve `lang="pt"`. A troca
  > de língua no browser (selector, preferência noutro browser) fica por confirmar pelo
  > utilizador — não há forma de a exercitar daqui.


### Fase 19 — Multilínguas, Fase 2A: Compra Fácil e login em inglês (1 Out 2026)

- **2026-10-01 · [BE] · Antonio Mambo** — `feat/multilinguas-fase-2a`
  - feat(i18n): erros do cliente e notificações de pedido traduzidos
- **2026-10-01 · [FE] · Antonio Mambo** — `feat/multilinguas-fase-2a`
  - feat(i18n): loja online e login em inglês

  > **A Fase 2 da §4.2 divide-se em três blocos** (o inventário deu ~1.300 textos, mais do
  > que a §4.2 estimava), cada um com merge e deploy próprios: **A** — Compra Fácil, login
  > e notificações de pedido (esta entrada); **B** — portal do fornecedor e mercado; **C** —
  > landing, preços e adesão.
  >
  > **O que passa a existir em inglês:** a loja online do princípio ao fim (catálogo,
  > produto, carrinho, checkout, conta, pedidos), o login, a recuperação e a redefinição
  > de senha, os erros do servidor dessas áreas, e os e-mails de confirmação, preparação,
  > entrega e cancelamento do pedido — que saem na língua **do cliente** (a da conta, ou a
  > da empresa, ou português). O selector aparece também no login e na página inicial da
  > loja, que tem um topo próprio.
  >
  > - Frontend: namespaces `loja` (98 textos) e `auth` (53), 9 páginas e 5 componentes da
  >   loja, 3 páginas de autenticação, schemas Zod por língua, `COPY.AUTH` removido do
  >   `copywriting.ts`. As etiquetas `ETIQUETA_ESTADO_PEDIDO` e
  >   `ETIQUETA_METODO_PAGAMENTO` da loja passaram a chaves (as do ERP ficam para a Fase 3).
  > - Backend: 35 chaves em `erros.json` (Compra Fácil, autenticação e DTOs de auth) e
  >   `notificacoes.json`; `mensagemTraduzida()`; `NotificarClientePedidoService` recebe
  >   tipo + parâmetros em vez do texto.
  > - Testes: backend 1878 (novos: consistência dos catálogos — cada `codigo` usado no
  >   código existe nas duas línguas —, o serviço de notificação com o `I18nService` e os
  >   catálogos reais, e dois casos no teste HTTP); frontend 118.
  > - **Tradução do inglês escrita por Claude, ainda sem revisão por uma pessoa fluente**
  >   (§4.4) — decisão do utilizador: publica-se e revê-se depois. Corrigir um texto não
  >   mexe em código: está em `src/locales/en/` e `src/i18n/en/`.
  > - Fica por fazer nesta área: os erros do lado de **gestão** do Compra Fácil (conferir,
  >   confirmar levantamento, transitar — 19 excepções) pertencem ao ERP, Fase 4.
  >
  > **Verificado em produção** (backend v69, frontend no Vercel, 2026-10-01):
  > `POST /auth/login` com um código inexistente responde «Código Inválido. Usuário não
  > existe.» sem língua e «Invalid code. User does not exist.» com `Accept-Language: en-GB`;
  > a validação escrita à mão num DTO («The access code is required») e o erro da conta de
  > cliente («Session not found. Please sign in again.») saem em inglês; o catálogo
  > `notificacoes.json` está no `dist`; o bundle publicado contém os textos ingleses da
  > loja. **Por confirmar pelo utilizador**, que não consigo exercitar daqui: percorrer a
  > loja em inglês no browser (catálogo, carrinho, checkout, conta, pedidos) e receber o
  > e-mail de um pedido na língua escolhida.


### Fase 20 — Multilínguas, Fases 2B a 4: ERP, POS e servidor completos em inglês (3 Out 2026)

- **2026-10-03 · [BE] · Antonio Mambo** — `feat/multilinguas-fase-2b`
  - feat(i18n): erros do portal do fornecedor e e-mail de boas-vindas em inglês (Fase 2B)
  - feat(i18n): pedido de adesão e e-mails de boas-vindas em inglês (Fase 2C)
  - feat(i18n): código traduzível em todas as excepções do servidor (Fase 4)
  - fix(i18n): a Mayra responde na língua do utilizador também nas análises assíncronas
- **2026-10-03 · [FE] · Antonio Mambo** — `feat/multilinguas-fase-2b`
  - feat(i18n): portal do fornecedor e mercado em inglês (Fase 2B)
  - feat(i18n): site público, preços e adesão em inglês (Fase 2C)
  - feat(i18n): ERP e POS completos em inglês (Fase 3)

  > **Fecha de uma vez as Fases 2B, 2C, 3 e 4 da §4.2** — implementadas em paralelo por
  > vários agentes, sobre a mesma branch, e verificadas e mescladas juntas.
  >
  > **Backend**
  > - `codigo` + `parametros` generalizados a **todas** as excepções HTTP que faltavam:
  >   `compra`, `inventory`/`stock`, `armazem`, `crm`, `commerce` (gestão do Compra
  >   Fácil), `b2b` (requisições, sourcing, adjudicação, qualificação, fusão de
  >   organizações, importação de catálogo), `necessidade` (incl. transferências entre
  >   lojas), `fornecedor` (conta bancária), `vendas`, `caixa`, `financeiro`, `produto`,
  >   `users`, `hr`, `ponto`, `turno`, `perfil`, `modulo`, `empresa`, `contrato`,
  >   `salario`, `categoria`, `cliente`, `loja`, e os guards/decorators partilhados
  >   (`jwt-auth`, `permissoes`, `roles`, `modulo-access`, segregação de funções). ~480
  >   chaves novas em `erros.json`, confirmadas pelo teste de paridade
  >   `codigos-de-erro.spec.ts` contra as duas línguas.
  > - Mensagens de validação escritas à mão nos DTOs passam a `mensagemTraduzida()`.
  > - A Mayra responde por omissão na língua preferida do utilizador
  >   (`idiomaDoUtilizadorPorId`, em `src/shared/idiomas.ts`, partilhada pelo chat de
  >   texto, pela voz — Gemini Live — e pelas duas análises assíncronas): a recomendação
  >   do painel de necessidades (cache agora separada por língua, R3 do plano) e a
  >   classificação de excepções de inventário.
  > - `pedidos_adesao.idioma` (migração não destrutiva) e `utilizadores_fornecedor`
  >   passam a gravar a língua de quem se regista; os e-mails de boas-vindas e de
  >   confirmação/recusa saem nessa língua.
  > - `diagnosticoDoNuit()` passa a devolver código + parâmetros em vez de uma frase
  >   fixa, para o aviso do NUIT se poder traduzir também no registo público.
  >
  > **Frontend**
  > - Namespaces novos: `portal`, `mercado`, `site` (substitui `copywriting.ts` —
  >   `useCopy()` lê o catálogo activo), `precos`, `adesao`, `pos`, `stock`, `armazens`,
  >   `transferencias`, `compras`, `conferencia`, `catalogo`, `crm`, `rh`, `financeiro`,
  >   `fornecedores`, `b2b`, `produtos`, `lojas`, `empresas`, `utilizadores`, `modulos`,
  >   `painel`, `historico`, `pesquisa`, `lojaGestao` (gestão do Compra Fácil no ERP),
  >   `copiloto` (UI da Mayra) e `shell` (layout, guards, componentes genéricos) — as 24
  >   áreas do ERP e o POS ficam todas traduzíveis.
  > - `precos.dados.ts` reduzido a números, booleanos e códigos; os textos (nomes,
  >   frases, limites) saem do namespace `precos`.
  > - `formatInteiro`/`formatMoedaInteira` novos em `formatMoeda.ts`, para valores sem
  >   casas decimais (preçário, módulos) que antes concatenavam `MT` à mão.
  > - O aviso do NUIT no browser (`diagnosticoDoNuit`/`diagnosticoDoNuitAoEscrever` em
  >   `shared/utils/nuit.ts`) devolve código + parâmetros, traduzidos pelo namespace
  >   `comum` (`nuit.*`) — usado no registo do fornecedor e no pedido de adesão.
  > - `SelectorIdioma` acessível também no menu móvel (o POS corre em telemóvel).
  > - Etiquetas por mapa fixo (`Record<string,string>`) substituídas por código + chave
  >   em todas as áreas tocadas — nenhuma lista de estados/tipos ficou por traduzir.
  >
  > **Testes**: backend 2332 (todos os suites, incl. o novo `nuit-catalogo.spec.ts` e os
  > dois testes de língua das análises da Mayra); frontend 147 (10 ficheiros, incl. a
  > paridade `pt`↔`en` de todos os 29 namespaces). `tsc` e `npm run build` limpos nos
  > dois repositórios.
  > - **Tradução do inglês escrita por Claude, ainda sem revisão por uma pessoa fluente**
  >   (§4.4) — mesma decisão da Fase 19: publica-se e revê-se depois.
  > - **Fica por fazer**: a regra de lint que proíbe texto solto em JSX (§4.4) não foi
  >   implementada — a prevenção depende por agora da revisão humana. As 65 ferramentas
  >   da Mayra continuam a devolver texto em português (R7, opcional) — o modelo
  >   reformula na língua do utilizador.
  >
  > **Por confirmar pelo utilizador**, que não consigo exercitar daqui: percorrer o ERP e
  > o POS em inglês no browser (todas as 24 áreas), confirmar o e-mail de boas-vindas do
  > fornecedor e da adesão na língua escolhida, e pedir à Mayra uma recomendação de
  > necessidades/classificação de excepção com a conta em inglês.
  >
  > **Correcção depois de fechada a fase** (2026-10-03, mesmo dia): o utilizador pediu
  > confirmação de que a Mayra já falava inglês, o que levou a rever outra vez todas as
  > 29 áreas à procura de texto solto — não apareceu nenhum (nem com útil `useTranslation`
  > em falta, nem texto por traduzir ao lado de texto já traduzido). Apareceu, sim, um
  > defeito mais subtil: `cleanTextForSpeech()` (`useGeminiVoice.ts`, voz de recurso do
  > browser quando a Gemini Live não está disponível) expandia `MZN`/`USD`/`kg`/`%` para
  > palavras portuguesas sempre, mesmo numa resposta em inglês — a frase lida ficava com
  > uma palavra em português a meio de uma frase inglesa. Corrigido: a detecção de língua
  > passa a correr sobre o texto em bruto, antes de qualquer substituição, com as duas
  > versões da expansão. `fix/mayra-voz-tts-ingles`, mesclado directamente (correcção
  > pequena e já verificada, sobre trabalho desta mesma fase já autorizado).

- **2026-10-03 · [FE] · Antonio Mambo** — `fix(i18n): tres falhas encontradas depois de
  fechada a Fase 20`

  > Três defeitos encontrados numa segunda passagem pelo produto em inglês, já depois de
  > fechada a Fase 20:
  >
  > - `CardCarousel` decidia grelha/carrossel pela largura da **janela**, não pela do seu
  >   próprio contentor — com o painel da Mayra aberto ao lado, a janela continuava larga
  >   mas o espaço do carrossel ficava espremido numa grelha de 5 colunas, cortando o texto
  >   dos cartões (mais visível em inglês, por o texto ser nalguns casos mais longo, mas o
  >   defeito já existia em português). Passa a decidir por `ResizeObserver` sobre o próprio
  >   componente.
  > - `site.css`: o CTA da barra do site público («Pedir demonstração») só se escondia abaixo
  >   de 560px, limiar pensado para o texto em português; entre 561 e 900px a barra não tinha
  >   espaço para logótipo + selector de idioma + dois botões sem transbordar, e só não
  >   transbordava em inglês por o texto ser mais curto. Passa a esconder-se no mesmo ponto do
  >   menu móvel (900px), com a acção reposta dentro do menu.
  > - `adoptarIdiomaSeNuncaEscolhido()` (`src/i18n/index.ts`): quando a conta nunca gravou
  >   uma língua, passa a adoptar a do browser no login — antes, escolher inglês como
  >   visitante não chegava a gravar-se na conta, e a mesma conta voltava a português noutro
  >   aparelho ou sessão. Ligado em `useAuthStore`, `useContaClienteStore` e `usePortalStore`.

### Fase 21 — Reservado do Compra Fácil no stock, favoritos e modelo Gemini centralizado (3 Out 2026)

- **2026-10-03 · [BE+FE] · Antonio Mambo** — itens do backlog «Compra Fácil» e «Infra /
  observação» pedidos directamente pelo utilizador, sem passar por «Fase em curso»
  (três correcções pontuais, não uma funcionalidade nova com plano próprio).

  > **Reservado por pedidos online, na listagem de stock.** `GetStockQueriesUseCase`
  > soma as `ReservaStock` activas por posição (produto × armazém,
  > `IStockRepository.getReservadoPorPosicoes`) e devolve `reservadoCommerce` em cada
  > linha; a tabela mostra «N reservadas para o Compra Fácil» sob o disponível. Antes de
  > implementar, verificou-se que o frontend já tem um mecanismo mais amplo
  > (`Stock.estados`, `RetencaoModal`, `useReservas`) — mas está desligado do backend
  > real (ver achado na Secção 3, «Infra / observação»), por isso o campo novo é
  > independente e não reutiliza esse caminho.
  >
  > **Favoritos (`FavoritoCliente`).** O modelo já existia no schema desde a Fase 11;
  > faltava a funcionalidade. Novo `FavoritoController` (`GET/POST /commerce/favoritos`,
  > `DELETE /commerce/favoritos/:produtoId`), idempotente nos dois sentidos (favoritar
  > duas vezes não duplica, desfavoritar o que já não está marcado não é erro), com
  > validação de que o produto pertence à empresa da conta. Frontend: botão de coração
  > no `ProdutoCartao` (mercado e catálogo de loja) e página «Os meus favoritos»
  > (`/loja/:lojaId/favoritos`), ligada no topo ao lado de «Os meus pedidos».
  >
  > **Modelo Gemini centralizado.** Novo `src/shared/gemini-model.ts`: as 8 chamadas
  > que recorriam a `'gemini-2.0-flash'` (retirado da API) quando `GEMINI_MODEL`
  > faltava passam a usar `modeloGeminiPadrao(config)`, que lança em vez de recair no
  > modelo morto. `main.ts` chama `validarModeloGeminiNoArranque()` antes de
  > `app.listen` — sem `GEMINI_MODEL`, a aplicação recusa-se a arrancar, com mensagem
  > clara, em vez de falhar horas depois num 404 sem relação óbvia com a causa.
  >
  > **Testes**: `adicionar-favorito.use-case.spec.ts` novo (produto de outra empresa
  > recusado; idempotência do `upsert`); dois mocks de `ConfigService` existentes
  > (`analisar-necessidades-mayra`, `analisar-excecao-mayra`) ajustados para incluir
  > `GEMINI_MODEL` — caíam no fallback antigo e passavam por acidente, mesmo simulando
  > um ambiente correctamente configurado. Catálogo de erros: nova chave
  > `commerce.favorito.produto_nao_encontrado` em `pt`/`en`. Backend 2335 (suite
  > completa), frontend 147 — ambos limpos; `tsc`/`npm run build` sem erros nos dois
  > repositórios.
  >
  > **Não implementado nesta entrega, por decisão ou âmbito** (itens dos mesmos dois
  > blocos do backlog que ficam por fazer — ver Secção 3 para o porquê de cada um):
  > cobrança M-Pesa/e-Mola no checkout; CRM/recomendações/promoções com risco de
  > stock; histórico de compras entre empresas; galeria de produto com várias fotos;
  > decisão `AGUARDA_CONFIRMACAO`/`AGUARDA_LEVANTAMENTO` (amarrada à migração da
  > Entrega ao Domicílio); confirmar em produção a estabilidade da voz da Mayra;
  > confirmar que a chave do Gemini pertence à facturação da SRG (verificação
  > administrativa, não código).
  >
  > **Achado durante a análise, fora de âmbito, não corrigido**: o sistema de
  > retenção manual de stock que o frontend já tem construído
  > (`RetencaoModal`/`useReservas`/`reservas.api.ts`, rotas `/stock/reservas`,
  > `/stock/:id/quarentena`, `/stock/:id/bloqueio`) não existe no backend — ver
  > entrada própria na Secção 3.

  > **Extensão da mesma entrega (2026-10-03, mesmo dia)**: pedido para avançar os
  > restantes sub-pontos dos blocos «Compra Fácil» e «Infra / observação» que fosse
  > possível implementar sem decisão nova.
  >
  > - **Confirmado pelo utilizador**: a voz da Mayra está estável em produção —
  >   fecha o item pendente desde as Fases 8–9.
  > - **`AGUARDA_CONFIRMACAO`/`AGUARDA_LEVANTAMENTO` removidos do enum
  >   `EstadoPedido`**, antecipando a decisão já tomada para a Entrega ao Domicílio
  >   (§4.1) — ver essa secção para o detalhe da migração
  >   (`20261003030000_remove_estados_mortos_pedido`) e o desvio ao plano (mapear
  >   para `CONFIRMADO`/`PRONTO`, não para `CRIADO`). Limpeza a acompanhar em
  >   `pedido-estado.ts`/`.spec.ts` e em quatro ficheiros de tradução do frontend
  >   (`loja`/`lojaGestao`, pt/en) que ainda listavam os dois estados.
  > - **Confirmado pelo utilizador**: a chave Gemini em produção é da facturação
  >   da SRG — fecha o item pendente desde 28/09/2026.
  > - **Esclarecimento do utilizador sobre "histórico de compras entre empresas"**:
  >   o pedido original da lista semanal não era sobre identidade de cliente entre
  >   empresas (que continua fora de âmbito, por contradizer o isolamento
  >   multi-tenant) — era sobre a loja/empresa ver o histórico das suas próprias
  >   vendas online. Resolvido: ver a entrada própria no backlog («Histórico de
  >   vendas online, por empresa/loja»).
  >
  > **Autorizado pelo utilizador e implementado nesta extensão** (revertendo a
  > avaliação anterior de que exigiam decisão de produto):
  >
  > - **Galeria de fotos do produto.** `GerirImagensProdutoUseCase` passa a
  >   acrescentar em vez de substituir (até 6 imagens por produto — `sharp`
  >   continua a converter tudo para WebP); a primeira imagem nasce principal,
  >   novos endpoints `PATCH .../imagens/:imagemId/principal` e
  >   `PATCH .../imagens/reordenar` trocam isso depois. ERP: grelha de miniaturas
  >   com estrela (definir principal) e remover. Compra Fácil: carrossel com
  >   miniaturas no detalhe do produto, em vez de uma imagem só.
  > - **Promoções com risco de stock.** Novo módulo `promocao`: modelo `Promocao`
  >   (desconto 1–90% por produto ou por categoria, com período), domínio puro
  >   `calcularRiscoStockPromocao` (heurística declarada: elasticidade assumida de
  >   1.5 — cada 10% de desconto sobe a procura esperada 15% sobre a média
  >   histórica de 30 dias; devolve `SEM_DADOS` sem histórico de vendas, nunca uma
  >   previsão inventada), `PrecoPromocionalService` (prioriza promoção directa do
  >   produto sobre a da categoria) e tool da MAYRA `assess_promotion_stock_risk`
  >   (avalia uma promoção hipotética, antes de criar). **O desconto é real, não
  >   só visual**: `CatalogoPublicoService` e `CriarPedidoUseCase` chamam o mesmo
  >   `PrecoPromocionalService` — o preço que o catálogo mostra é o preço que o
  >   checkout cobra. Só `Gestor`/`Admin` podem criar/cancelar (`promocao.gerir`,
  >   migração `20261003050000_promocao_permissoes`). Frontend: página
  >   `/promocoes` (criar com preview do risco antes de confirmar; listar;
  >   cancelar), preço promocional riscado + badge de desconto no detalhe do
  >   produto do Compra Fácil. Fica por fazer a *recomendação* automática (a MAYRA
  >   sugerir por iniciativa própria que promover) — ver item próprio no backlog.
  > - **Histórico de vendas online por empresa/loja.** Nenhum endpoint novo — o
  >   `ListarPedidosGestaoUseCase` já aceitava `estado=CONCLUIDO` e `lojaId`. Só
  >   faltava mostrar isso como histórico: `PedidosCommercePage` passa a somar e
  >   contar os pedidos concluídos num resumo visível quando esse filtro está
  >   activo.
  >
  > **Ainda não implementado** (sem novidade sobre a avaliação anterior):
  > cobrança M-Pesa/e-Mola no checkout (gateway, conta de comerciante, reembolsos
  > — ver Secção 3); CRM, recomendação por regras (a MAYRA sugerir promoções por
  > iniciativa própria — distinto da avaliação de risco, já feita); histórico de
  > compras entre empresas diferentes (identidade de cliente cross-tenant,
  > continua fora de âmbito).
  >
  > **Testes desta extensão**: `risco-stock-promocao.spec.ts` (5),
  > `preco-com-desconto.spec.ts` (2), `preco-promocional.service.spec.ts` (6) —
  > todos novos, domínio puro sem mocks de I/O onde possível. Backend 2352 (suite
  > completa), frontend 148 — ambos limpos; `tsc` sem erros nos dois repositórios.

### Fase 22 — Entrega ao domicílio, Fase 0: Preparar (6 Out 2026)

- **2026-10-06 · [BE+FE] · Antonio Mambo** — `feat/entrega-fase0-preparar`
  - feat(entrega): migração `20261005100000_entrega_domicilio` — só acrescenta: cinco
    enums, nove modelos, colunas novas em `Loja`, `Pedido`, `Venda` e
    `ComercioConfiguracao`, e as seis permissões da entrega
  - feat(permissoes): `entregas`, `estafetas`, `acertos_estafeta`, `zonas_entrega` e
    `webhooks` no editor de perfis (pt/en)

  > **O que entra.** Enums `TipoEntregaPedido`, `EstadoEntregaPedido` (não
  > `EstadoEntrega`, que é o das mensagens do CRM), `EstadoEstafeta`, `EstadoAcerto`,
  > `EstadoWebhookEnvio`; modelos `EnderecoCliente`, `ZonaEntregaLoja`, `Estafeta`,
  > `EntregaPedido`, `EventoEntrega`, `AcertoEstafeta`, `WebhookSubscricao`,
  > `WebhookEnvio`, `WebhookEventoRecebido` (mais a tabela de ligação estafeta–loja);
  > `Pedido` (+`tipoEntrega`, `enderecoId`, `taxaEntrega`), `Venda.taxaEntrega`,
  > `Loja.latitude/longitude`, `ComercioConfiguracao` (+`entregaActiva`,
  > `tempoPreparacaoMinutos`, `raioMaximoKm`, `permiteAgendamento`). Os pedidos existentes
  > ficam `LEVANTAMENTO` com taxa 0. Nada escreve nestas tabelas até à Fase 1/2.
  >
  > **Permissões.** `commerce.entrega.ler/gerir`, `estafeta.gerir`, `acerto.gerir`,
  > `zona_entrega.gerir`, `webhook.gerir`. `Gestor`: entregas (ler e gerir), estafetas,
  > acertos; `Funcionário / Caixa`: entregas só em leitura; `zonas_entrega` e `webhooks`
  > só ADMIN (*bypass*). Na migração **e** no `seed.ts` (senão o seed desfazia a migração).
  > `permissoes.guard.spec.ts` ganha um caso por permissão e um teste de que as raízes novas
  > não colidem com as existentes.
  >
  > **Desvios ao plano.**
  >
  > - **Os três estados novos de `EstadoPedido`** (`EXPEDIDO`, `EM_ROTA`, `FALHADA`)
  >   **não entram aqui**: sem escritor até à Fase 2 seriam o mesmo «estado morto» que a
  >   Fase 21 removeu. Entram na migração da Fase 2, com a classificação em
  >   `pedido-estado.ts` (D12).
  > - **`ZonaEntregaLoja` é por faixas de distância à loja** (haversine), não por
  >   província/cidade como `ZonaEntregaFornecedor`.
  > - **A §4.1 não definia os campos dos nove modelos** («como na versão anterior», que já
  >   não existia): desenhados nesta fase e aprovados pelo utilizador.
  > - **O SQL gerou-se por `prisma migrate diff` entre o `schema.prisma` do `main` e o
  >   novo**, sem *shadow database* — ver o achado abaixo.
  >
  > **Correcção à migração antes de ir para produção (2026-10-06).** Relendo a Fase 1
  > (US-01), a morada pedia província e o modelo só tinha cidade e bairro:
  > `EnderecoCliente.provincia` (obrigatória) acrescentada **na própria
  > `20261005100000_entrega_domicilio`**, que ainda não tinha sido publicada — não numa
  > migração nova. Quem já a aplicou à mão num branch de ensaio tem de o repor. O texto da
  > US-02 foi reescrito para só faixas de distância, como o schema.
  >
  > **Achado, fora de âmbito, não corrigido: o histórico de migrações não se reaplica do
  > zero.** Aplicada a uma base vazia, a `20260730125000_plano02_empresa_id_obrigatorio`
  > falha com «a tabela `copilot_sessions` não existe» (P3006). Consequência: `prisma
  > migrate dev` e `migrate diff --from-migrations` não funcionam (precisam de uma *shadow
  > database*), e uma máquina nova só sobe a partir de uma cópia da base existente. É a mesma
  > família de lacunas que o `fix(prisma): recupera a DDL do Inventário v1.1` já fechou uma vez.
  > Está no backlog (Secção 3, «Infra / observação»).
  >
  > **Verificação.** Backend 2359 testes e frontend 148, `tsc` limpo nos dois. Migração sem
  > nenhum `DROP`/`TRUNCATE`/`DELETE`. **Ensaiada num branch do Neon reposto a partir do
  > principal**, aplicando em SQL as quatro migrações que a produção ainda não tem (as três da
  > Fase 21 e esta), numa transacção: pedidos todos `LEVANTAMENTO` e taxa 0; `EstadoPedido`
  > sem os dois estados mortos; as 11 tabelas e o índice parcial das zonas; as 8 permissões
  > novas (6 da entrega + 2 das promoções) e as ligações certas aos perfis. **Limites:** o
  > branch tinha só 2 pedidos (verificação fraca dos valores por omissão) e aplicou-se à mão,
  > não por `prisma migrate deploy` — o caminho do arranque do contentor não foi exercitado.
  >
  > **Notas de deploy.**
  >
  > - A primeira publicação leva **quatro** migrações, não uma: as três da Fase 21 (que
  >   ainda não foram para produção) e esta. A `20261003030000` recria o enum
  >   `EstadoPedido` — convém um ponto de segurança (branch do Neon a partir do principal)
  >   antes de publicar.
  > - A Fase 21 trouxe uma validação que recusa o arranque sem `GEMINI_MODEL`: confirmar com
  >   `fly secrets list` (só mostra nomes) que está definido antes de publicar.
  > - Depois de publicar: invalidar `permissions:*` no Redis (cache de 24 h), senão quem não
  >   é ADMIN só vê as permissões novas no dia seguinte.
  > - `JWT_ESTAFETA_SECRET` está no `.env.example`, mas **nada o lê** até à Fase 4 — não é
  >   preciso nos `fly secrets` agora.
  > - Backend primeiro, frontend depois.

### Fase 23 — Entrega ao domicílio, Fase 1: O cliente escolhe entrega (6 Out 2026)

- **2026-10-06 · [BE+FE] · Antonio Mambo** — `feat/entrega-fase1-cliente-escolhe`
  - feat(entrega): módulo `entrega` — domínio puro (haversine, cálculo da taxa por faixas,
    validação de sobreposição), zonas (`/entregas/zonas`), configuração
    (`/entregas/configuracao`) e `CotarEntregaUseCase`
  - feat(commerce): moradas do cliente (`/commerce/enderecos`), cotação
    (`POST /commerce/entrega/cotacao`) e `tipoEntrega`/`enderecoId` no pedido, com a taxa
    recotada no servidor
  - feat(loja): `latitude`/`longitude` na loja; `entregaDisponivel` em `GET /commerce/lojas`
  - feat(compra-facil): moradas com mapa, escolha Levantar/Entregar no checkout, taxa e prazo
  - feat(entrega-gestao): ecrã de zonas e configuração (ADMIN), localização da loja, distintivo
    «Entrega» e morada na fila de pedidos

  > **Regras.** A taxa decide-se pela distância em linha recta loja→morada, em faixas
  > `[min, max)` por loja; zona inactiva é como se não existisse; duas zonas activas da mesma
  > loja não se sobrepõem (recusado ao gravar). `calcularTaxa` ordena os motivos de recusa:
  > entrega desactivada → loja sem coordenadas → acima do raio → fora de área → abaixo do
  > valor mínimo; cada um é um código com parâmetros, traduzido no frontend. O servidor
  > **recota** ao criar o pedido (nunca confia na taxa do cliente), antes de reservar stock, e
  > o valor mínimo avalia-se sobre o subtotal já com promoções. `totalFinal = subtotal + taxa`;
  > levantamento não cota nem cobra (testado). Activação por empresa (`entregaActiva`),
  > disponibilidade por loja (coordenadas + zona activa); ligar sem nenhuma loja pronta é 400.
  > Apagar uma morada desactiva-a; 409 se um pedido em curso a usa. Todas as consultas de
  > morada levam `clienteId` e `empresaId`.
  >
  > **Protecções.** `ConfirmarLevantamentoUseCase` recusa pedidos de entrega
  > (`commerce.levantamento.pedido_de_entrega`); a notificação «pronto» tem variantes de entrega
  > (pt/en); o botão de levantamento some do detalhe de gestão para esses pedidos.
  >
  > **Desvios ao plano.** (1) `ConferirPedidoUseCase` recalculava `totalFinal` sem a taxa — a
  > taxa desaparecia ao marcar o pedido como pronto; corrigido (`+ taxaEntrega`), com
  > a regressão coberta pelos testes do pedido. (2) `MapaEntrega` ficou em `src/shared/ui/mapa/`
  > e não em `compra-facil`, porque a gestão de lojas também o usa; continua a ser o único
  > ficheiro que conhece o Leaflet. (3) O texto do carrinho passou a «No levantamento ou na
  > entrega». (4) Namespace i18n novo `entrega` (gestão); os textos do cliente ficaram em
  > `loja`.
  >
  > **Verificação.** Backend: `tsc --noEmit` limpo, 2418 testes. Frontend: `tsc -b` limpo, 149
  > testes, `npm run build` (o mapa sai num chunk à parte, ~159 kB). **Não foi exercitado no
  > browser** nem contra a base de dados real.
  >
  > **Notas de deploy.**
  >
  > - Sem migração nova e sem variáveis de ambiente novas.
  > - `entregaActiva` continua desligada em produção: o checkout só mostra «Entregar» depois de
  >   uma loja ter coordenadas **e** zona activa **e** a empresa ligar a entrega. Até lá o
  >   comportamento é o de sempre.
  > - Os pedidos de entrega ficam em «Pronto» até à Fase 2 (despacho e estafeta).
  > - Os tiles do mapa vêm do servidor público do OpenStreetMap (uso moderado; atribuição
  >   obrigatória no mapa). Para tráfego sério, trocar `URL_TILES` em `MapaEntrega.tsx`.
  > - Backend primeiro, frontend depois (o frontend novo chama `/commerce/enderecos`).

### Fase 24 — Barra de navegação do site sem quebras de linha (6 Out 2026)

- **2026-10-06 · [FE] · Antonio Mambo** — `fix/navbar-site-quebra-de-linha`
  - fix(landing): as ligações da barra (`A operação`, `A Mayra`, `Como começa`, `Comprar online`)
    partiam em duas linhas e ficavam desalinhadas; ganham `white-space: nowrap` e o menu móvel
    passa a entrar abaixo de 1120px (era 900px)

  > A barra precisa de ~1100px para logótipo, seis ligações, selector e dois botões; entre 900 e
  > 1120px não cabia e as ligações de duas palavras quebravam. Frontend apenas; sem notas de deploy.

### Fase 25 — Localização da loja: separador próprio, GPS e atalho na lista (6 Out 2026)

- **2026-10-06 · [FE] · Antonio Mambo** — `fix/loja-localizacao-separador-e-gps`
  - fix(lojas): a localização da loja saiu do separador «Gestor principal» (onde ninguém a
    procurava) para um separador próprio, «Localização», em «Gerir Infraestrutura»
  - feat(lojas): botão «Usar a minha localização (GPS)», com aviso de precisão (>100 m) e
    escondido fora de contexto seguro; marcar no mapa continua possível e substitui o GPS
  - feat(lojas): a lista de lojas mostra se a localização está definida e abre o separador
    directamente

  > A localização decide se uma loja pode fazer entregas, e estava dois cliques e um scroll
  > dentro de um modal. O GPS não grava sozinho: preenche o pino e o gestor confirma em
  > «Guardar localização». Frontend apenas; sem migração nem variáveis novas.

### Fase 26 — Mapa e GPS: precisão, tamanho do mapa e posição à vista (7 Out 2026)

- **2026-10-07 · [FE] · Antonio Mambo** — `fix/mapa-gps-precisao-e-visibilidade`
  - fix(mapa): o GPS passa a ouvir o dispositivo até ~15 s (`watchPosition`) e fica com a posição
    de menor erro, em vez da primeira que `getCurrentPosition` devolve (Wi-Fi/IP, com centenas de
    metros ou quilómetros de erro); cada melhoria aparece no mapa
  - fix(mapa): o mapa remede-se ao mudar de tamanho (`invalidateSize` + `ResizeObserver`) — dentro
    do modal os tiles ficavam deslocados e mostravam outro sítio
  - feat(mapa): círculo com a margem de erro do GPS, coordenadas em texto e ligação «Ver no Google
    Maps» para conferir o ponto; aviso a amarelo acima de 100 m (loja e morada do cliente)

  > Utilitário `obterMelhorPosicao` em `src/shared/utils/geolocalizacao.ts`, com testes. Num
  > computador sem GPS a precisão continua fraca (a posição vem da rede): o aviso diz-o, e o
  > ponto deve ser marcado à mão. Frontend apenas; sem migração nem variáveis novas.

### Fase 27 — Transição de estado do pedido sem corrida (7 Out 2026)

- **2026-10-07 · [BE] · Antonio Mambo** — `fix/transitar-estado-pedido-concorrencia`
  - fix(commerce): `TransitarEstadoPedidoUseCase.transitar` passa a usar `updateMany` condicional
    ao estado esperado (e à empresa), verificando `count`; antes lia e depois fazia `update` por
    id, e dois funcionários a avançar o mesmo pedido passavam ambos

  > Antes, dois «confirmar» em simultâneo passavam ambos a validação e o segundo notificava o
  > cliente em duplicado. Agora só um vence; o outro recebe `commerce.pedido.estado_inesperado`
  > com o estado real e **não** notifica. Quatro testes novos (condição do update, corrida
  > perdida, estado inesperado, outra empresa). Pré-requisito da Fase 2 da entrega, que mexe nas
  > mesmas transições. Backend apenas; sem migração nem variáveis novas.

### Fase 28 — Entrega ao domicílio, Fase 2A: Despachar (7 Out 2026)

- **2026-10-07 · [BE+FE] · Antonio Mambo** — `feat/entrega-fase2a-despachar`
  - feat(entrega): migração `20261007100000_entrega_estados_pedido` — `EstadoPedido` +
    `EXPEDIDO`, `EM_ROTA`, `FALHADA` (só acrescenta)
  - feat(commerce): `ExpedirPedidoUseCase` e `POST /commerce/gestao/pedidos/:id/expedir` —
    despachar um pedido de entrega: sai o stock, nasce a venda e a `EntregaPedido`
  - feat(vendas): método `A_COBRAR_NA_ENTREGA` (só canal `ECOMMERCE`, sem troco, fora da gaveta)
    e `taxaEntrega` na venda, fora do COGS e da margem
  - fix(commerce,vendas): com a mercadoria na rua o pedido já não se cancela (400) nem a venda se
    anula (409)
  - feat(compra-facil-gestao): «Despachar» na gaveta do pedido, estados novos na fila
  - feat(compra-facil): passo «A caminho» e nota de entrega falhada no detalhe do pedido

  > **Ordem do despacho** (cada passo com a sua razão no comentário do código): (1) loja do caixa
  > = loja do pedido; (2) `updateMany` condicional `PRONTO → EXPEDIDO` com `count === 1`, que
  > decide entre dois despachos simultâneos; (3) reservas → `CONSUMIDA`; (4) `EntregaPedido` em
  > `AGUARDA_RECOLHA` com o destino copiado da morada, mais um `EventoEntrega`; (5) a venda;
  > (6) a conta a receber (`RECEITA`/`PENDING`, sem cliente). Vende o que a conferência decidiu
  > (`calcularItensFinais`, partilhado com o levantamento).
  >
  > **Dinheiro.** O pagamento é `A_COBRAR_NA_ENTREGA`: não conta para o saldo do caixa nem para o
  > fecho (só `NUMERARIO` conta — `numerarioLiquidoDaGaveta`, com testes). A taxa soma-se ao total
  > mas não entra na margem. O POS recusa este método e a taxa (só se passam por dentro).
  >
  > **Desvios ao plano.** (1) **Se a venda falhar, o despacho desfaz-se** (entrega e evento
  > apagados, reservas de volta, pedido em `PRONTO`), em vez de deixar «EXPEDIDO sem venda» como
  > no levantamento — aqui a falha não é rara (stock alterado, total que não bate). Se nem a
  > reversão correr, regista-se um erro bem visível. (2) `recusarLojaDiferenteDaDoCaixa` e
  > `calcularItensFinais` extraídas para funções (não para um provider), para os testes do
  > levantamento passarem **sem alteração**. (3) A Fase 2 dividiu-se em 2A (esta) e 2B.
  >
  > **Verificação.** Backend: `tsc --noEmit` limpo, 2477 testes (despacho: 13, incluindo «dois
  > funcionários criam uma só venda» e o desfazer). Frontend: `tsc -b` limpo, 155 testes. **Não foi
  > exercitado contra a base de dados real nem num browser.**
  >
  > **Risco que já existia e que o despacho herda — por resolver.** `ProcessarVendaUseCase`
  > recalcula o total a partir de `precoVenda` + IVA do catálogo, mas o pedido guarda o preço
  > **com promoção** e **sem IVA** (`CriarPedidoUseCase`). Um produto com IVA > 0 ou em promoção faz
  > o total da venda exceder o pedido e a venda falha com «pago insuficiente» — no levantamento (já
  > hoje) e agora no despacho (que desfaz e diz porquê). Só passa quando o IVA é 0 e não há
  > promoção. Registado no backlog; precisa de decisão (o preço do pedido manda, ou o do catálogo?).
  >
  > **Notas de deploy.**
  >
  > - **Uma migração nova**, só `ALTER TYPE ... ADD VALUE` ×3 (um valor de enum não se retira):
  >   branch de segurança no Neon antes de publicar.
  > - Sem variáveis novas. Backend primeiro, frontend depois.
  > - **Não activar a entrega numa loja real** antes da Fase 2B: um pedido despachado fica em
  >   `EXPEDIDO` sem forma de o fechar (entregar, falhar, devolver).
  > - Invalidar `permissions:*` só se ainda não foi feito desde a Fase 22.

### Fase 29 — Entrega ao domicílio, Fase 2B: Operar (7 Out 2026)

- **2026-10-07 · [BE+FE] · Antonio Mambo** — `feat/entrega-fase2b-operar`
  - feat(entrega): estafetas (`/entregas/estafetas`, código `E####` e senha gerados pelo servidor,
    mostrados uma só vez, «repor senha»)
  - feat(entrega): operar a entrega à mão — atribuir, recolher, iniciar rota, entregar, falhar
    (`PATCH /entregas/:id/...`), com `EventoEntrega` imutável e aviso ao cliente
  - feat(entrega): painel (`GET /entregas`, `GET /entregas/:id`) e **devolver**
    (`POST /entregas/:id/devolver`: repõe o stock e anula a venda)
  - fix(vendas): `AnularVendaUseCase` aceita a sessão de caixa fechada quando a venda é de entrega
    sem numerário; a reversão do pedido aceita `FALHADA`
  - feat(entrega-gestao): páginas «Entregas» (painel por estados) e «Estafetas», com diálogos de
    atribuir, entregar, falhar e devolver

  > **Uma só forma de transitar.** `OperarEntregaService.transitar` faz, numa transacção: (1) a
  > entrega muda por `updateMany` condicional ao estado de onde a operação é permitida, (2) o pedido
  > muda por `updateMany` condicional ao estado em que é coerente, (3) grava-se o evento. Dois gestores a
  > avançar a mesma entrega: só um passa, o outro recebe 409. Se o pedido já não estiver onde devia,
  > desfaz-se tudo (`entrega.pedido_incoerente`). O autor é um parâmetro (`FUNCIONARIO` agora): a
  > Fase 4 reutiliza o serviço para o `ESTAFETA`. As transições estão por extenso em
  > `entrega/domain/entrega-estado.ts`, com teste de invariante.
  >
  > **Devolver** corre em dois tempos e é seguro de repetir: (1) `AnularVendaUseCase` (a parte
  > irreversível, com a sua guarda de concorrência; «já anulada» não é erro); (2) numa transacção,
  > `FALHADA → DEVOLVIDA` e conta a receber `PENDING → CANCELLED`, ambos condicionais. Só um gestor
  > (a anulação já o exige). A sessão de caixa fechada só se aceita para venda de entrega **sem
  > numerário**; uma venda de POS com a sessão fechada continua recusada (teste de regressão).
  >
  > **Decisões do utilizador (as seis do plano, com as recomendações):** credenciais geradas pelo
  > servidor; login pelo código `E####`; «em entrega» deriva-se das entregas em curso (o gestor só
  > marca disponível/indisponível); `falhar` vale de qualquer estado antes de `ENTREGUE` (substitui
  > `cancelar`); atribuir só a estafeta activo da mesma loja (ou sem lojas = serve todas); entregar
  > grava método, referência (obrigatória fora do numerário) e hora — o valor é o `valorACobrar`.
  >
  > **Desvios ao plano.** (1) Cinco casos de uso viraram **um serviço** (`OperarEntregaService`) com
  > cinco operações, porque partilham a transacção. (2) `entregar` também vale a partir de
  > `RECOLHIDA` (salta `EM_ROTA`): com o gestor a marcar à mão, um clique que não diz nada de novo só
  > convidava a deixar o estado por actualizar. (3) `NotificarClientePedidoService` é registado
  > **também** no `EntregaModule` (instância sem estado) em vez de importado do `CommerceModule`:
  > importá-lo fechava um ciclo commerce ⇄ entrega. (4) `VendasModule` passa a exportar
  > `AnularVendaUseCase`. (5) `EntregaController` tem de ser o **último** do módulo (`GET /entregas/:id`
  > apanharia `zonas`, `configuracao` e `estafetas`).
  >
  > **Verificação.** Backend: `tsc --noEmit` limpo, 2563 testes; o `AppModule` compila e resolve as
  > dependências (verificado com um teste descartável). Frontend: `tsc -b` limpo, 155 testes, build.
  > **Não foi exercitado contra a base de dados real nem num browser.**
  >
  > **Por fazer / limites.** A ligação do detalhe do pedido da gestão à sua entrega não foi feita
  > (o painel mostra o número do pedido). O estafeta ainda não tem aplicação nem login (Fase 4): as
  > credenciais ficam gravadas e prontas. A diferença entre o que se cobrou e o que devia e o acerto de
  > contas são da Fase 3. **O risco do total da venda (IVA e promoções, Fase 28) continua por
  > resolver e bloqueia a entrega real.**
  >
  > **Notas de deploy.**
  >
  > - **Sem migração nova e sem variáveis novas.**
  > - Backend primeiro, frontend depois.
  > - Invalidar `permissions:*` no Redis se ainda não foi feito desde a Fase 22 (a gestão usa
  >   `VER_ENTREGAS`, `GERIR_ENTREGAS` e `GERIR_ESTAFETAS`).
  > - **Não activar a entrega numa loja real** antes de decidir o preço (IVA/promoções) e de ensaiar o
  >   fluxo completo numa loja piloto.

### Fase 30 — Entrega ao domicílio, Fase 3: As contas batem (8 Out 2026)

- **2026-10-08 · [BE+FE] · Antonio Mambo** — `feat/entrega-fase3-contas`
  - feat(entrega): migração `20261007200000_entrega_valor_cobrado` — `EntregaPedido.valorCobrado`
    (anulável, só acrescenta); `entregar` aceita o valor cobrado e regista a diferença
  - feat(entrega): M-Pesa e e-Mola fecham a conta a receber ao entregar; o numerário fica por acertar
  - feat(entrega): acerto de contas dos estafetas — `GET /entregas/acertos/pendentes`,
    `POST /entregas/acertos`, `GET /entregas/acertos`; o reforço entra no caixa de quem recebe
  - feat(entrega-gestao): página «Acerto dos estafetas» (por acertar e histórico) e o valor
    cobrado no diálogo «Entregue», com a diferença em tempo real

  > **O que entra no acerto.** Só as entregas `ENTREGUE`, cobradas em `NUMERARIO` e sem `acertoId`.
  > M-Pesa e e-Mola nunca entram (o dinheiro foi para a carteira da loja; contá-lo aqui seria
  > contá-lo duas vezes) e uma entrega acertada não volta a entrar. As contas são puras e testadas
  > em `entrega/domain/acerto.ts` (arredondamento a 2 casas; `valorCobrado ?? valorACobrar`, de modo
  > que um valor cobrado a **zero** é zero e não «o previsto»).
  >
  > **O acerto, numa só transacção:** (1) cria o `AcertoEstafeta`; (2) **reclama** as entregas com
  > `updateMany … acertoId: null` e confere o número — dois acertos em simultâneo: só um as leva, o
  > outro recebe 409 (`entrega.acerto.ja_acertada`) e nada fica; (3) `MovimentoCaixa(REFORCO)` com o
  > valor **entregue** e o saldo da sessão a subir (`deltaDoMovimento`, extraído do caixa para as
  > duas escritas aplicarem a mesma conta); (4) as contas a receber das vendas passam a `PAID`.
  > O que entra no caixa é o que foi entregue, não o devido. Sem sessão de caixa aberta do operador:
  > 409 com a instrução (antes de tocar em nada). `totalEntregue = 0` regista o acerto sem movimento.
  >
  > **A diferença não bloqueia** — nem ao cobrar (`entregar`) nem ao acertar: regista-se
  > (`COM_DIFERENCA`, `diferenca`, notas) e vê-se no painel e no histórico. As contas a receber
  > fecham mesmo com diferença: o dinheiro que não veio é uma diferença a explicar, não uma dívida
  > por cobrar do cliente.
  >
  > **Segregação de funções.** Nova regra `ENTREGA_MARCAR_ACERTAR` em `EXCEPCAO_AUTORIZADA`: quem
  > marcou as entregas como entregues pode fechar o acerto delas, mas o evento de auditoria leva a
  > marca `segregacao`. Nunca bloqueia (uma loja com uma só pessoa tem de poder acertar).
  >
  > **Decisões do utilizador (aprovadas com as recomendações):** valor cobrado numa coluna nova
  > (omitido = o previsto); M-Pesa/e-Mola fora do acerto; o acerto não bloqueia por diferença; o
  > reforço entra na sessão de caixa de quem recebe, de qualquer loja; a segregação como excepção
  > autorizada. A decisão 1 (**preço: IVA e promoções**) ficou à parte e foi resolvida na Fase 31.
  >
  > **Desvios ao plano.** (1) A marca de segregação fica no evento de auditoria e não numa coluna: a
  > consulta é sobre o `AuditLog`. (2) «Por acertar» só lista estafetas com numerário em aberto.
  > (3) `GET /entregas/acertos` devolve os últimos 50, sem paginação.
  >
  > **Audit Log (acrescentado a pedido do utilizador, 2026-10-08).** O `PrismaService` audita sozinho
  > cada `create`, `update` e `delete` (senhas mascaradas) — o que já cobria estafetas, zonas, a
  > criação da entrega e o reforço do caixa —, mas **não vê `updateMany` nem `upsert`**, e é por
  > `updateMany` condicional que se move o dinheiro e o stock: despachar, atribuir, recolher, rota,
  > entregar, falhar e devolver ficavam **sem rasto no Histórico**; o mesmo para a configuração
  > (`upsert`). Passa a haver `AuditoriaEntregaService`, que regista **uma linha por operação, depois
  > de a transacção confirmar** (uma operação desfeita ou perdida numa corrida não deixa linha), com o
  > antes e o depois: `EntregaPedido` (estado, operação, estafeta, método e valor cobrado, diferença,
  > motivo da falha), `Pedido` no despacho (venda, entrega, total, taxa) e `ComercioConfiguracao`
  > (ligar/desligar a entrega). O estafeta (Fase 4) audita-se sem `userId` e com `depois.autor`.
  > `EventoEntrega` saiu da auditoria automática (é ele próprio o rasto, e duplicava cada transição).
  > Quatro testes novos por operação garantem que cada uma regista, e que a recusada não regista.
  >
  > **Verificação.** Backend: `tsc --noEmit` limpo, 2667 testes (já com a correcção do preço da Fase 31;
  > acerto: 21; valor cobrado e conta a receber: 8; domínio do acerto: 14; auditoria: 17). O `AppModule`
  > compila e resolve as dependências. Frontend: `tsc -b` limpo, 160 testes, build. **Não foi exercitado
  > contra a base de dados real nem num browser.**
  >
  > **Notas de deploy.**
  >
  > - **Uma migração nova, só uma coluna anulável** (`ADD COLUMN`, sem `DEFAULT`; as entregas que
  >   existem ficam com `NULL` = o previsto). Branch de segurança no Neon antes de publicar, por rotina.
  > - Sem variáveis novas. Backend primeiro, frontend depois.
  > - A página usa `GERIR_ACERTOS_ESTAFETA`: invalidar `permissions:*` no Redis se ainda não foi feito.
  > - O preço (IVA e promoções) já está resolvido na Fase 31. Antes de activar a entrega numa loja real,
  >   falta ensaiar o fluxo completo numa loja piloto.

### Fase 31 — Preço do Compra Fácil com IVA e promoção: o pedido e a venda passam a coincidir (8 Out 2026)

- **2026-10-08 · [BE+FE] · Antonio Mambo** — `fix/preco-pedido-com-iva-e-promocao`
  - fix(commerce): o pedido calcula o total **com IVA** (`totaisDoPedido`), com a mesma aritmética da
    venda; a conferência refaz o total com o IVA do produto que sai (o substituto, se o houve)
  - fix(vendas): a venda do Compra Fácil usa o **preço acordado no pedido** (sem IVA, com promoção) em
    vez do do catálogo; aceita meio cêntimo de ruído de vírgula flutuante no valor pago
  - fix(compra-facil): a montra, o carrinho e o checkout mostram o preço **com IVA** («IVA incluído»)

  > **O defeito.** O pedido guardava o preço **sem IVA e com promoção**; a venda, ao levantar ou
  > despachar, recalculava o total com o **preço do catálogo mais IVA**, sem a promoção. Com qualquer
  > produto com IVA > 0 o total da venda excedia o do pedido, e a venda falhava com «pago
  > insuficiente»: o levantamento não fechava e o despacho desfazia-se. Confirmado em produção a
  > 2026-10-08: **8 dos 10 produtos activos têm IVA** (0 promoções activas). Já afectava o levantamento.
  >
  > **A regra (decisão do utilizador, depois de conferir os recibos do POS):** os preços do catálogo
  > são sem IVA e o cliente paga **preço + IVA**, como no POS; a promoção aplica-se antes do IVA
  > ((100 − 10%) + 16% = 104,40). `PedidoItem.precoUnitario` continua sem IVA e com promoção — é o
  > **preço acordado**, que a venda reutiliza; `PedidoItem.subtotal` e `Pedido.totalFinal` passam a
  > levar IVA; `Pedido.subtotal` é a base sem IVA (o IVA é `totalFinal − subtotal − taxaEntrega`).
  > Só comentários no schema: **sem migração**.
  >
  > **A mesma conta nos dois sítios.** `totaisDoPedido` copia a ordem de operações de
  > `ProcessarVendaUseCase` (bruto da linha, IVA da linha, soma de cada um, total). Cinco testes põem
  > o total do pedido e o da venda lado a lado (IVA, promoção, várias taxas, taxa de entrega, peso) e
  > exigem igualdade a 9 casas. A venda só usa preços acordados no canal `ECOMMERCE` (o POS é sempre o
  > catálogo) e valida que correspondem aos itens.
  >
  > **O valor mínimo da zona de entrega** avalia-se sobre o total da mercadoria **com IVA** (o que o
  > cliente vê), e o catálogo e os favoritos devolvem `precoComIva` / `precoOriginalComIva`.
  >
  > **Efeitos a ter em conta.** (1) O cliente online passa a pagar o preço do catálogo mais o IVA: o que
  > antes via 100 passa a ver 116 nos produtos com IVA. (2) Os carrinhos guardados no browser antes do
  > deploy são **descartados** (`version: 1` do carrinho): tinham o preço sem IVA. (3) Um pedido que já
  > estivesse em `PRONTO` antes do deploy tem o total antigo (sem IVA) e **não** se refaz — só a
  > conferência o recalcula; esses poucos pedidos, se existirem, têm de voltar a `EM_PREPARACAO`/serem
  > conferidos de novo ou cancelados. (4) O IVA usado ao levantar é o actual do produto; se o IVA de um
  > produto mudar entre o pedido e o levantamento, a venda leva o novo. (5) Os favoritos continuam a
  > mostrar o preço de tabela (sem promoção), agora com IVA.
  >
  > **Verificação.** Backend: `tsc --noEmit` limpo, 2602 testes. Frontend: `tsc -b` limpo, 160 testes,
  > build. **Não foi exercitado contra a base de dados real nem num browser.** Para ver em produção:
  > fazer um pedido de levantamento com um produto com IVA e confirmar que fecha.
  >
  > **Notas de deploy.** Sem migração e sem variáveis novas. Backend primeiro, frontend depois. Entre os
  > dois deploys o catálogo já devolve `precoComIva` mas o frontend antigo ainda soma sem IVA: faz o
  > deploy do frontend logo a seguir.

### Fase 32 — Mapa: o nome do local, e a correcção do GPS que deitava a página abaixo (8 Out 2026)

- **2026-10-08 · [FE] · Antonio Mambo** — `fix/mapa-nome-do-local`
  - fix(mapa): **o GPS rebentava a página inteira** («Cannot read properties of undefined (reading
    'layerPointToLatLng')»). O enquadramento do círculo de precisão usava `L.circle(...).getBounds()`, que
    só funciona com o círculo desenhado num mapa; passa a `limitesDoCirculo` (conta simples, testada)
  - fix(mapa): uma falha do mapa já não derruba a página — `BarreiraDoMapa` mostra «não foi possível
    mostrar o mapa» e o resto do ecrã continua a funcionar
  - feat(mapa): o nome do sítio (rua, bairro, cidade, província) por cima das coordenadas, na
    localização da loja e na morada do cliente, para a pessoa conferir se o ponto é o certo; avisa a
    vermelho se o ponto cair **fora de Moçambique**
  - fix(mapa): **uma posição de GPS aproximada demais já não vai para o mapa** — acima de 1 km de erro
    (um computador sem GPS dá a posição pela rede/IP e pode pôr o pino noutra província: aconteceu com
    a loja, que ficou em Cabo Delgado) explica-se porquê e sugere-se o telemóvel; entre 100 m e 1 km usa-se
    com aviso (`avaliarPrecisao`)
  - feat(mapa): **pesquisar o local por nome** («Bairro Central, Maputo»), só em Moçambique, na loja e na
    morada do cliente — a saída quando o GPS não ajuda

  > **O defeito (da Fase 26).** O erro estava em produção desde a Fase 26 e nunca foi apanhado porque o
  > mapa não foi aberto num browser durante o desenvolvimento: só havia testes do utilitário de GPS, não do
  > mapa. Foi o utilizador que o encontrou ao carregar em «Usar a minha localização (GPS)».
  >
  > **O nome do local** vem do **Nominatim** (o serviço de pesquisa do OpenStreetMap, o mesmo dos tiles):
  > gratuito, sem chave, com política de uso — no máximo 1 pedido por segundo. Por isso espera 800 ms
  > depois da última mudança do pino e guarda cada resposta (`staleTime: Infinity`, `retry: 0`). As
  > coordenadas da loja ou da morada que a pessoa marca são enviadas ao servidor do OSM. Se o serviço
  > falhar, não bloqueia nada: diz que não conseguiu obter o nome e a pessoa confere no mapa.
  >
  > **Porque a localização estava errada.** O GPS não tinha bug de leitura (latitude e longitude vão
  > pela ordem certa): a posição vinha de um computador, que sem GPS dá a que a rede ou o IP adivinham,
  > com erros de dezenas de km. Nenhum navegador pode garantir mais do que isso; o que se garante agora é que
  > uma posição assim **não é aceite em silêncio**, e que o nome do sítio aparece para se conferir.
  >
  > **Verificação.** `tsc -b` limpo, 182 testes (o enquadramento: 6; o nome e a pesquisa: 13; a qualidade da posição: 3),
  > build. **O mapa continua sem teste automático de renderização** — a correcção do GPS não foi
  > exercitada num browser por mim. Notas de deploy: só frontend, sem variáveis novas.

### Fase 33 — Estafeta: os dados de acesso seguem por e-mail (8 Out 2026)

- **2026-10-08 · [BE+FE] · Antonio Mambo** — `feat/estafeta-credenciais-por-email`
  - feat(estafeta): ao registar um estafeta, o servidor gera o código `E####` e a senha e **envia-os por
    e-mail ao estafeta** (`MailerService.sendWelcomeEstafetaEmail`, modelo `getWelcomeEstafetaTemplate`,
    pt/en conforme a língua da empresa) — a mesma lógica de onboarding do resto do sistema. A senha **já não
    aparece no ecrã** nem viaja na resposta da API; o diálogo «credenciais mostradas uma só vez» foi removido
  - feat(estafeta): **nome, telefone e e-mail passam a obrigatórios** (DTO e formulário); «Repor senha» gera
    outra e envia-a por e-mail (400 `entrega.estafeta.sem_email` se o estafeta não tiver e-mail — os criados
    antes desta fase podem não ter)
  - feat(estafeta): se o SMTP falhar, o estafeta fica criado e a resposta traz `emailEnviado: false`; o ecrã
    di-lo e manda usar «Repor senha». Não se desfaz a criação por causa do e-mail
  - fix(auth): no login, um código `E####` falhado mostra que **os estafetas ainda não entram por este ecrã**
    em vez de «utilizador não existe», que fazia crer que a conta não tinha sido criada

  > **Porque o login do estafeta «não existe».** `POST /auth/entrar` só procura utilizadores e fornecedores;
  > o login do estafeta e a aplicação dele são a **Fase 4**, ainda por construir. O código e a senha estão
  > certos e gravados — só não há onde os usar. O e-mail di-lo explicitamente e não traz ligação.
  >
  > **Verificação.** Backend: `tsc` limpo; 162 testes do módulo `entrega` e `i18n` (e-mail com código e
  > senha; resposta sem senha; hash da senha enviada; falha do SMTP; repor senha; sem e-mail → 400).
  > Frontend: `tsc -b` limpo, 182 testes. **O e-mail real não foi enviado a partir daqui** (o `.env` local
  > não alcança o Neon) — confirmar com um registo em produção. Notas de deploy: **sem migração e sem
  > variáveis novas** (usa o SMTP que já envia os e-mails do sistema); backend primeiro, depois o frontend —
  > o frontend novo espera `emailEnviado` em vez de `credenciais`.

### Fase 34 — Checkout: «Loja não encontrada» passa a dizer que a conta é de outra empresa (9 Out 2026)

- **2026-10-09 · [BE+FE] · Antonio Mambo** — `fix/checkout-conta-de-outra-empresa`
  - fix(commerce): quem tinha sessão de cliente numa empresa e abria o checkout de uma loja **de outra
    empresa** recebia «Loja não encontrada» (404) — a loja existia e estava activa. Passa a 403 com o código
    `commerce.conta_de_outra_empresa` e uma mensagem que diz o que se passa (`CriarPedidoUseCase` e
    `CotarEntregaUseCase`; função `contaDeOutraEmpresa` em `commerce/domain`)
  - fix(compra-facil): o checkout mostra um aviso com o botão «Sair e entrar nesta loja» (sai da conta e
    leva ao ecrã de entrada da loja, com regresso ao checkout) em vez de só um toast

  > **Causa.** O catálogo público lista as lojas de **todas** as empresas, mas a conta do cliente (cookie
  > `tokenCliente`) pertence a uma só. O frontend só verificava se havia sessão, não se era desta loja. Foi
  > encontrado pelo utilizador com a conta «Nexel» num checkout de outra empresa. Não confirmei a empresa da
  > conta na BD (o `.env` local não alcança o Neon); a causa é a única que o código deixa.
  >
  > **Decisões.** 403 e não 401: o interceptor do frontend trata 401 como sessão caída e limparia a sessão sem
  > explicação. Dizer que a loja é de outra empresa não revela nada — a loja é pública. A cotação (`CotarEntrega`)
  > continua a procurar a loja **com** o `empresaId` do cliente; só depois de falhar faz uma consulta que
  > diz se a loja existe, sem devolver dados dela. **Fica por fazer:** impedir a situação à partida (por ex. o
  > carrinho ou a página da loja avisarem antes do checkout) — exige o `/eu` devolver a empresa da conta.
  >
  > **Verificação.** Backend: `tsc` limpo; 288 testes de `commerce`, `entrega` e `i18n` (novo: loja de
  > outra empresa → 403). Frontend: `tsc -b` limpo, 182 testes; **o aviso do checkout não tem teste
  > automático** — por verificar no browser com uma conta de outra empresa. Notas de deploy: sem migração e
  > sem variáveis; backend primeiro.

### Fase 35 — Conta de cliente única, Fase 0: o esquema e o primeiro registo da procura (9 Out 2026)

- **2026-10-09 · [BE] · Antonio Mambo** — `feat/conta-cliente-unica-fase0` (plano §4.4)
  - feat(prisma): tabela `contas_cliente_empresa` (liga a conta de uma pessoa ao seu `Cliente` **em cada empresa**;
    única por `(contaClienteId, empresaId)`); `enderecos_cliente.contaClienteId` (a morada passa a poder ser da conta);
    tabela `procura_online_eventos` + enum `TipoProcuraOnline` (os factos da procura online de toda a plataforma)
  - feat(prisma): *backfill* — cada conta existente fica ligada ao seu `Cliente`; as moradas recebem a conta; cada
    pedido já feito entra no registo como `PEDIDO_CRIADO` (uma linha por pedido) e `PEDIDO_ITEM` (uma por produto)
  - feat(permissoes): `VER_PROCURA_ONLINE` (`commerce.procura.ler`, `read` sobre `procura_online`), ligada ao perfil
    `Gestor` na migração e no `seed.ts`
  - **Nada muda para quem usa o sistema:** é puramente aditiva, e o backend e o frontend em produção não a leem
    ainda. O comportamento muda na Fase 1.

  > **Desvios ao plano §4.4.** (1) `ContaCliente.empresaId` opcional e `clienteId` deixar de ser único **passaram para a
  > Fase 1**: relaxá-los agora não traria nada (o código ainda os exige) e deixava de ser aditiva. (2) Acrescentei o tipo
  > `PEDIDO_ITEM`: um evento por produto de cada pedido, separado do `PEDIDO_CRIADO`, porque «mais pedidos» e frequência
  > são por produto, e somar valores e taxas no mesmo evento contaria duas vezes. (3) O *backfill* só cria os eventos de
  > **criação**; cancelamento e conclusão chegam com a Fase 3. (4) A reconciliação de contas com o mesmo e-mail não era
  > necessária: com 4 contas e uma por empresa, não há duplicados; fica para a Fase 1, que muda o registo.
  >
  > **Decisões de desenho.** `procura_online_eventos` **não tem chaves estrangeiras** de propósito: é histórico, apagar
  > uma loja ou um produto não pode apagá-lo nem bloqueá-lo. Guarda célula de ~1 km e bairro/cidade/província, nunca
  > coordenadas exactas. `(chaveOrigem, tipo)` é único: repetir o *backfill* (a Fase 3 vai repeti-lo para os pedidos feitos
  > até lá) não duplica.
  >
  > **Verificação.** `prisma validate` e `migrate diff` limpos; `tsc` limpo; 2679 testes (novo: o mapeamento
  > `VER_PROCURA_ONLINE`). A migração foi corrida **contra a base real dentro de uma transacção desfeita no fim** (nada
  > ficou gravado): 4 contas ligadas, 6 eventos (2 pedidos + 4 itens), permissão ligada ao Gestor, e **idempotente** (repetir o
  > *backfill* não muda as contagens). A fórmula de distância (Haversine) e a célula foram conferidas com valores
  > conhecidos. **Limite do teste:** os 2 pedidos reais são de levantamento, por isso o *backfill* **da geografia** de um
  > pedido de entrega não correu sobre dados reais — só a fórmula isolada.
  >
  > **Notas de deploy.** Migração `20261009100000_conta_cliente_unica_fase0`, aplicada no arranque do contentor. **Criar antes
  > uma branch de segurança no Neon** (`backup-pre-conta-unica-fase0-2026-10-09`). Sem variáveis novas. Só backend (o frontend
  > não muda). Depois do deploy, **invalidar `permissions:*` no Redis** para o Gestor ganhar a permissão nova.

### Fase 36 — Conta de cliente única, Fase 1: o servidor (9 Out 2026)

- **2026-10-09 · [BE] · Antonio Mambo** — `feat/conta-cliente-unica-fase1` (plano §4.4)
  - feat(commerce): **a conta passa a ser da pessoa e compra em qualquer loja de qualquer empresa.** O pedido fica na
    empresa da **loja** e no `Cliente` que a conta tem nessa empresa; já não se compara com a empresa do token
  - feat(commerce): `ClienteDaEmpresaService` — devolve o `Cliente` de uma conta numa empresa e **cria-o na primeira
    compra**, só depois de a pessoa aceitar a partilha de dados (`aceitaPartilhaDados` em `POST /commerce/pedidos`, 409
    `commerce.partilha_dados_necessaria` se faltar). Reaproveita o `Cliente` de balcão com o mesmo e-mail, concede o
    consentimento transaccional, é idempotente sob concorrência e cura a linha de origem de contas criadas depois da Fase 0
  - feat(commerce): `GET /commerce/conta/partilha/:lojaId` diz ao checkout se é a primeira compra (e de que empresa)
  - feat(commerce): **entrar procura o e-mail/telefone em todas as empresas** (já não só na da loja; `lojaId` ficou opcional);
    **registar** recusa um e-mail com conta em qualquer empresa; **Google** liga-se à conta existente em qualquer empresa.
    Contas repetidas (só de antes) valem pela usada mais recentemente
  - feat(commerce): moradas da **conta** (qualquer empresa); «os meus pedidos» e cancelar pela conta, com a loja de cada um;
    favoritos de qualquer loja (guardados no `Cliente` de origem) e listados de todos os `Cliente` da conta
  - feat(entrega): `CotarEntregaUseCase` cota para a loja de **qualquer** empresa (zonas e configuração são as da empresa da loja)
  - **remove** o 403 `commerce.conta_de_outra_empresa` da Fase 34 e o guarda que comparava a empresa do token

  > **Contrato.** O token passa a levar só `sub` e `email`; os tokens antigos (7 dias) continuam válidos, com os campos
  > extra ignorados. `ClienteAutenticado` passou a `{contaClienteId, email, empresaIdOrigem, clienteIdOrigem}` (a empresa e o
  > `Cliente` de origem guardam moradas e favoritos e dão nome/e-mail a uma empresa nova — nunca decidem onde se compra).
  >
  > **Desvios ao plano §4.4.** (1) **Sem migração:** `ContaCliente.empresaId/clienteId` **não se relaxam** — a conta nasce
  > com a empresa e o `Cliente` da loja onde se registou, que passam a ser a «origem». (2) Os **favoritos ficam no `Cliente`
  > de origem**, com o `empresaId` do produto, em vez de criar um `Cliente` por favoritar: favoritar não é comprar e a empresa
  > não deve saber quem a pessoa é antes de ela aceitar. Nenhum código do CRM lê favoritos. Só se aceitam produtos que o
  > catálogo público mostra (activos, de empresa com o módulo `commerce`). (3) A **reconciliação de contas repetidas** não foi
  > precisa: confirmei na base real que as 4 contas têm 4 e-mails distintos. (4) O `Cliente` nasce **antes** da transacção do
  > pedido: se o stock faltar a seguir, o `Cliente` já existe — inofensivo, a pessoa aceitou ao confirmar.
  >
  > **Pontos sensíveis.** A empresa de cada pedido vem da **loja**; os pedidos e as moradas filtram só pela **conta**.
  > Os testes de isolamento cobrem: a morada nunca se procura por empresa nem por pessoa alheia; «os meus pedidos» só lê os da
  > conta; o `Cliente` só nasce na empresa da loja e só com aceitação; duas compras em simultâneo não duplicam; um `Cliente` já
  > ligado a outra conta recusa em vez de ser partilhado.
  >
  > **Verificação.** `tsc` limpo, `nest build`, 2716 testes (+37 sobre os 2679 anteriores, e vários specs reescritos: o resolver, o login global, o registo, a
  > partilha, os pedidos da conta, as moradas, os favoritos e a cotação). Contra a base real, **só leitura**: as consultas novas
  > executam (login global, `orderBy` aninhado do Google, moradas da conta) e há 0 e-mails com mais de uma conta. **A criação do
  > `Cliente` na primeira compra não correu contra a base real** (gravaria na produção): fica por verificar com a Fase 2.
  >
  > **Notas de deploy.** Sem migração e sem variáveis novas. Só backend. **Entre este deploy e o da Fase 2 (frontend), a primeira
  > compra numa empresa nova recusa** com «aceite a partilha de dados» (o frontend antigo não tem a caixa); a compra na empresa
  > de origem e a navegação não mudam. Fazer o deploy da Fase 2 logo a seguir. Quem tem sessão aberta continua com ela.

### Fase 37 — Conta de cliente única, Fase 2: o frontend (9 Out 2026)

- **2026-10-09 · [FE + BE] · Antonio Mambo** — `feat/conta-cliente-unica-fase2` (frontend) e `feat/conta-cliente-unica-fase1` (backend), plano §4.4
  - feat(compra-facil): **o checkout pede a aceitação na primeira compra de cada empresa** — um cartão «A sua primeira compra
    nesta loja» (diz que empresa passa a receber o nome, telefone e e-mail) com uma caixa que tem de estar marcada para confirmar.
    Consulta `GET /commerce/conta/partilha/:lojaId` e envia `aceitaPartilhaDados: true`; depois de comprar, a cache é invalidada
    para o aviso não voltar na compra seguinte
  - **remove** o aviso âmbar «a sua conta pertence a outra empresa» da Fase 34 (o problema deixou de existir) e as suas chaves de tradução
  - feat(compra-facil): «os meus pedidos» juntam as lojas de todas as empresas — cada pedido abre na **sua** loja e mostra o nome dela
    quando não é a actual
  - feat(compra-facil): a página de favoritos de uma loja mostra só o que se compra nela (`GET /commerce/favoritos?lojaId=`, backend
    novo, devolve só os favoritos da empresa dessa loja); o coração dos cartões de produto continua a usar a lista completa
  - Textos pt/en no namespace `loja`, com paridade

  > **Porque o filtro dos favoritos.** A Fase 1 fez os favoritos de **todas** as lojas, mas o carrinho é por loja: um produto de outra
  > empresa na página de favoritos de uma loja não se conseguia pôr no carrinho dali. Com `?lojaId=` cada loja mostra só o que
  > vende; uma página «os meus favoritos» global fica para a Fase 5 (descoberta).
  >
  > **Entrar e registar não mudaram no frontend:** continuam a enviar o `lojaId` (o backend aceita-o e já não escolhe a empresa por ele); o
  > comentário que dizia «a conta é da empresa» foi corrigido. As moradas já eram da conta no servidor.
  >
  > **Verificação.** Frontend: `tsc -b` limpo, 182 testes, lint sem avisos novos. Backend: `tsc` limpo, 2718 testes (os 2 novos cobrem o
  > filtro de favoritos por loja). **O checkout não tem teste automático nem foi exercitado num browser por mim** (a criação do `Cliente`
  > numa empresa nova gravaria na produção). Por verificar à mão: com uma conta de uma empresa, abrir o checkout de uma loja de **outra** —
  > aparece o cartão de aceitação; o botão fica desactivado até marcar; o pedido cria-se; na compra seguinte o cartão já não aparece; e
  > «os meus pedidos» mostra os dois.
  >
  > **Notas de deploy.** Sem migração e sem variáveis novas. **Enviar as Fases 36 e 37 juntas, backend primeiro:** o frontend novo precisa
  > de `/commerce/conta/partilha/:lojaId` e do `aceitaPartilhaDados`. O frontend antigo contra o backend novo só falha na primeira compra
  > numa empresa nova.

### Fase 38 — Registo da procura online, Fase 3 (10 Out 2026)

- **2026-10-10 · [BE + FE] · Antonio Mambo** — `feat/procura-online-fase3` (plano §4.4)
  - feat(procura): **cada pedido do Compra Fácil fica registado na procura online** no momento em que é criado — um facto `PEDIDO_CRIADO`
    (valor total, taxa, tipo de entrega, método de pagamento) e um `PEDIDO_ITEM` por produto (quantidade, valor, categoria), com o
    **destino copiado** (bairro, cidade, província, célula de ~1 km, distância à loja). Novo módulo `procura` (`RegistarProcuraService`),
    ligado por um evento emitido depois da transacção do pedido: uma falha de analítica nunca desfaz uma venda
  - feat(procura): **varrimento de 10 em 10 minutos** (`SincronizarProcuraTask`) que deriva do estado dos pedidos o **desfecho**
    (`PEDIDO_CONCLUIDO`, `PEDIDO_CANCELADO`) e funciona como rede de segurança da criação. É também o *backfill* dos pedidos feitos entre a
    Fase 0 e este deploy — **sem migração nova**
  - feat(procura): `POST /commerce/telemetria` (público, `204`) para a **navegação anónima** — pesquisa, produto visto, carrinho
    adicionado/removido, checkout iniciado. **Desligada por omissão**: com `TELEMETRIA_PROCURA_ACTIVA` diferente de `true` responde 204
    e não grava nada
  - feat(compra-facil): `telemetria.ts` envia esses eventos a partir da pesquisa (com *debounce*), da página de produto, de adicionar e
    remover do carrinho e do checkout — **desligado por omissão** (`VITE_TELEMETRIA_PROCURA`). `sessaoId` anónimo em `sessionStorage`
  - `ProcuraOnlineEvento` fica fora da auditoria (`ignoredModels`): é analítica escrita pelo sistema

  > **Porque o desfecho vem de um varrimento.** Um pedido conclui-se (levantamento, entrega) e cancela-se (cliente, gestão, expiração da
  > reserva, anulação da venda) por **seis caminhos** no código. Emitir um evento em cada um é esquecer um na próxima alteração; ler o
  > estado final é um sítio só. O custo: a hora do desfecho é aproximada (`updatedAt`, ou `canceladoEm` nos cancelamentos) e pode
  > atrasar até 10 minutos. A **criação** é diferente: precisa do destino **no momento do pedido** (a morada pode ser editada depois), por
  > isso é um evento síncrono; o varrimento só a regista, com a morada de agora, se o evento falhar.
  >
  > **O que a navegação NÃO faz.** É anónima: só leva o `sessaoId` — nunca a conta, a morada ou coordenadas. O servidor deduz a empresa
  > e a categoria da loja e do produto **na base de dados**, descarta ids inexistentes ou incoerentes e usa a **sua** hora. Os tipos são uma
  > lista fechada: o browser não consegue forjar `PEDIDO_*`. Ligá-la a uma pessoa exige um consentimento de personalização que **ainda
  > não existe**.
  >
  > **A telemetria fica desligada até haver resposta à pergunta 1 do plano** (o enquadramento legal da recolha em Moçambique e o texto de
  > consentimento). Para a ligar são precisos **dois** interruptores: `fly secrets set TELEMETRIA_PROCURA_ACTIVA=true` **e** `VITE_TELEMETRIA_PROCURA=true`
  > no build do frontend. Os pedidos, que são transaccionais, são registados sempre.
  >
  > **Verificação.** Backend: `tsc` limpo, `nest build`, 2755 testes (+37: a célula, o construtor de factos, o ouvinte, o varrimento, a
  > navegação e a validação do DTO público). Frontend: `tsc -b` limpo, lint limpo, 188 testes (+6), build. Contra a **base real**, numa
  > transacção desfeita no fim: o SQL do varrimento corre, é **idempotente** (a 2.ª execução dá 0), cria os 2 cancelamentos dos pedidos
  > reais com a hora de `canceladoEm`, e a **célula do TypeScript é igual à do SQL** em 6 casos (incluindo negativos e perto de zero).
  > **Limites:** os 2 pedidos reais são de levantamento e cancelados, por isso **nunca correu sobre dados reais** o ramo de um pedido de
  > **entrega** (geografia e distância) nem o de **concluído**; só a fórmula isolada e os testes unitários. O ouvinte ao vivo e a navegação
  > também não foram exercitados num servidor a sério. Confirmar depois do deploy com um pedido de entrega (Passo C do ensaio).
  >
  > **Notas de deploy.** **Sem migração.** Variável nova de backend `TELEMETRIA_PROCURA_ACTIVA` (omissão: desligada; nada a fazer no Fly) e de
  > frontend `VITE_TELEMETRIA_PROCURA` (omissão: desligada). Backend primeiro. O varrimento arranca sozinho no primeiro ciclo e regista os
  > pedidos dos últimos 7 dias que ainda não tenham factos.

### Fase 39 — Procura online, Fase 4: os painéis (10 Out 2026)

- **2026-10-10 · [BE + FE] · Antonio Mambo** — `feat/procura-online-fase4` (plano §4.4)
  - feat(procura): `GET /procura-online` (`VER_PROCURA_ONLINE` + módulo `commerce`) — a procura **das lojas da empresa**: produtos mais
    pedidos e frequência (pedidos por semana), zonas (bairro/cidade) que mais pedem, distância média das entregas, pedidos por hora e por dia
    da semana (hora de Maputo), ticket médio, concluídos e cancelados, quebra por loja e, se a recolha estiver ligada, o funil de navegação
    e o que mais se pesquisa. Filtros: período (`dias`, 1–365, omissão 30) e loja
  - feat(procura): `GET /relatorios/procura-online/sistema` (`SUPER_ADMIN_ONLY`) — a mesma visão **entre empresas**, com a quebra por empresa
  - feat(procura-online): página **«Procura online»** (`/procura`, para ADMIN e MANAGER) e **«Procura (plataforma)»** (`/procura/sistema`, só
    SUPER_ADMIN), com indicadores, produtos, zonas, gráficos de horas e de dias (`recharts`, já existente — sem dependência nova), por loja e por
    empresa; estados de carregamento, erro e vazio. Textos pt/en no namespace novo `procura`; entradas no menu e o recurso `procura_online` na
    lista de permissões

  > **O alcance decide-se pela rota, nunca por um parâmetro.** A rota da empresa lê o `empresaId` do **token**; um `empresaId` no pedido é
  > ignorado (o DTO nem o aceita). Uma `lojaId` que não é da empresa responde 404 `procura.loja_nao_encontrada`. Só a rota do sistema consulta sem
  > filtro de empresa, e exige `SUPER_ADMIN_ONLY`. Esconder o menu é conforto; a autorização é do servidor.
  >
  > **Privacidade.** Os painéis mostram **bairro/cidade** e contagens, nunca coordenadas nem células. O limiar de 5 pedidos por célula do
  > plano só passa a ser necessário quando houver partilha **fora** da empresa dona (benchmarks), que continua fora de âmbito; a visão do sistema é
  > do Super Admin, dono da plataforma.
  >
  > **Desvios ao plano §4.4.** (1) A rota da empresa é `GET /procura-online` (e não `/commerce/procura`): o módulo `procura` é da plataforma, não do
  > commerce. (2) A **tabela de agregados diários** (opcional) **não foi feita**: as consultas são `GROUP BY` sobre eventos indexados e, com o
  > volume actual, chegam; faz-se quando alguma ficar lenta. (3) As zonas mostram só **entregas** (os levantamentos não têm morada).
  >
  > **Verificação.** Backend: `tsc` limpo, 2775 testes (+20; os novos: contas puras, isolamento — **todas** as consultas da empresa levam o
  > `empresaId` e as do sistema não —, o controlador e a protecção das rotas por metadados). Frontend: `tsc -b` limpo, lint sem avisos novos, 189 testes
  > (inclui a paridade pt/en do namespace novo), build. Contra a **base real** (só leitura): as 10 consultas executam, o fuso está certo (pedidos
  > das 15:35 UTC aparecem às 17h, e o dia 1 é segunda-feira), a empresa vê os seus 2 pedidos e **outra empresa vê 0**. **Limites:** com os dados
  > actuais (2 pedidos de levantamento) as zonas e a distância saem **vazias**, por isso essas partes só se confirmam com um pedido de **entrega**
  > real; **a página não foi aberta num browser por mim** e não tem teste automático de renderização.
  >
  > **Notas de deploy.** Sem migração e sem variáveis novas. A permissão `VER_PROCURA_ONLINE` já existe (Fase 35); **invalidar `permissions:*` no Redis**
  > para o Gestor a ter. Backend primeiro.

### Fase 40 — Entrega ao domicílio, Fase 4A: o servidor da aplicação do estafeta (10 Out 2026)

- **2026-10-10 · [BE] · Antonio Mambo** — `feat/estafeta-app-fase4a` (plano §4.5)
  - feat(auth): **o estafeta entra no ecrã único** com o código `E####` e a senha que recebeu por e-mail (3.º ramo do `ResolverEntradaUseCase`,
    `tipo: 'ESTAFETA'`) — acaba o «utilizador não existe». Cookie próprio `tokenEstafeta`, 12 h, sem renovação. Código inexistente, senha errada e conta
    desactivada dão a **mesma** resposta, em tempo constante
  - feat(entrega): `estafeta-token.ts` (segredo `JWT_ESTAFETA_SECRET`, audience `controlcore-estafeta`; **lança** sem o segredo, não cai para outro) e
    `EstafetaGuard` + `@Estafeta()`/`GetEstafeta`: confirma na base de dados **a cada pedido** que o estafeta existe e está activo, e a empresa vem da BD, não do token
  - feat(entrega): `/estafeta/…` — `eu`, `eu/estado` (disponível/indisponível), `sair`, `entregas` (por fazer, ou `?historico=true`), `entregas/:id` e
    `recolher`, `iniciar-rota`, `entregar`, `falhar`. O estafeta vê o telefone do cliente e o valor a cobrar, **nunca** o e-mail nem o total do pedido
  - fix(entrega): **a posse da entrega** — `OperarEntregaService` passa a levar `estafetaId` à leitura **e** ao `updateMany` quando o autor é `ESTAFETA`: a
    entrega de outro responde 404, e uma reatribuída a meio dá 409 `entrega.ja_nao_e_sua`. O estafeta não atribui nem devolve (403)
  - feat(email): o e-mail do estafeta leva agora a **ligação** para a aplicação (`/estafeta`) e deixa de dizer que ela «ainda não existe»

  > **Desvios ao plano §4.5.** (1) **Sem `GET /auth/eu` para o estafeta:** a identidade é `GET /estafeta/eu` (o `/auth/eu` é do utilizador do ERP). (2) O
  > `/auth/entrar` **não** põe o estafeta em `TipoDeConta` (comprador/fornecedor): é uma identidade própria da entrega, e esse tipo é «de que lado do mercado».
  >
  > **Pontos sensíveis, cobertos por testes.** A recusa **cruzada** de tokens: um token de cliente, ou de funcionário, ou com a audience errada, ou expirado, não passa
  > o guarda do estafeta; e o guarda só lê o **seu** cookie. A posse está **na escrita**, não numa verificação antes dela. Um estafeta desactivado perde a sessão no pedido
  > seguinte. Sem `JWT_ESTAFETA_SECRET` (ou com menos de 16 caracteres), entrar falha — e só isso.
  >
  > **Verificação.** `tsc` limpo, `nest build`, 2841 testes (+66: a autenticação, o guarda e a recusa cruzada de tokens, a posse, as minhas entregas e o seu isolamento, o 3.º ramo
  > do login, o e-mail). Um teste novo **compila a `AppModule` inteira** (com Prisma e Redis substituídos): o `tsc` não vê um fornecedor em falta nem um ciclo entre módulos
  > (`AuthModule` passou a importar `EntregaModule`), e um erro aí deitaria o sistema todo abaixo no arranque, não só esta funcionalidade. Demora ~75 s (o custo de arrancar
  > o grafo todo). **Não corri nada contra a base real:** esta fase não tem migração nem consultas novas além do que os testes simulam.
  >
  > **Notas de deploy.** **Sem migração.** **Segredo novo obrigatório no Fly:** `fly secrets set JWT_ESTAFETA_SECRET=…` (≥ 16 caracteres) — sem ele o estafeta não consegue entrar
  > (o resto funciona). `JWT_ESTAFETA_EXPIRES_IN` é opcional (omissão 12 h). **Não enviar a 4A sozinha:** o ecrã de entrada antigo, quando um estafeta entra com sucesso, não sabe
  > tratar `tipo: 'ESTAFETA'` e mostra a mensagem antiga de «ainda sem aplicação»; a 4B corrige isso. Enviar **4A e 4B juntas**, backend primeiro.

### Fase 41 — Entrega ao domicílio, Fase 4B: a aplicação do estafeta (10 Out 2026)

- **2026-10-10 · [FE] · Antonio Mambo** — `feat/estafeta-app-fase4a` (plano §4.5; as duas subfases saem juntas)
  - feat(estafeta-app): a **aplicação do estafeta**, em `/estafeta`, pensada para o telemóvel (uma mão, alvos de toque de 44–56 px, sem tabelas):
    **as minhas entregas** (por fazer / histórico, com consulta de 30 s e botão de actualizar), o **detalhe** (morada com «abrir no mapa», telefone do cliente com
    «ligar», o que cobrar, o prazo) e os passos, **um botão grande de cada vez**: «Recolhi na loja», «Saí para a entrega», «Entreguei» e «Não consegui entregar»
  - feat(estafeta-app): **«Entreguei»** abre uma folha com o método (dinheiro, M-Pesa, e-Mola), a referência (obrigatória nos dois últimos) e o valor cobrado, já preenchido
    com o previsto; uma diferença **diz-se em palavras** («cobrou 50 MT a mais») e não bloqueia — regista-se para o acerto. **«Não consegui»** pede o motivo da lista fechada
  - feat(estafeta-app): o estafeta alterna **disponível / indisponível** no cabeçalho; «em entrega» deriva-se das entregas em curso
  - feat(auth): o ecrã de entrada único passa a reconhecer `tipo: 'ESTAFETA'` e leva para `/estafeta`; **sai** a mensagem «os estafetas ainda não têm aplicação» (e a sua chave)
  - feat(pwa): **instalável no ecrã inicial**, só a aplicação do estafeta: manifest (`public/estafeta.webmanifest`, âmbito `/estafeta/`), ícones PNG (192, 512, *maskable* e
    *apple-touch*) e *service worker* (`vite-plugin-pwa`, **dependência nova**) com âmbito `/estafeta/`
  - **Sem ligação** há um aviso fixo e os botões ficam desactivados: nada finge ter sido enviado. Se a rede cair a meio, mantém-se a sessão boa em vez de a deitar fora

  > **A PWA é só do estafeta, de propósito.** O ControlBusiness, a loja e o portal do fornecedor **não** são PWA. Por isso o plugin corre com `manifest: false` e `injectRegister: false`: o
  > manifest liga-se (e o *service worker* regista-se, com âmbito `/estafeta/`) só quando a aplicação do estafeta monta, e o `index.html` **não tem** manifest — confirmado no `dist`. Um
  > *worker* de âmbito `/` serviria páginas guardadas ao ERP inteiro. Também **sem precache**: a aplicação é uma só e grande, e só uma parte é do estafeta; guarda-se o que se usa
  > (`runtimeCaching`: ficheiros com *hash* em `/assets/` por `CacheFirst`; páginas `/estafeta` por `NetworkFirst`). **O *service worker* nunca guarda a API** (confirmado no `dist/sw.js`):
  > dados de entregas velhos seriam pior do que um aviso «sem ligação».
  >
  > **Desvios ao plano §4.5.** (1) `fetch`/axios próprio: a instância é `estafetaApi` (cookie `tokenEstafeta`), nunca a do funcionário, que num 401 mandava para `/login`. (2) O
  > estafeta não vê um mapa dentro da aplicação — **«abrir no mapa»** abre o destino na aplicação de mapas do telemóvel (ligação Google Maps com as coordenadas): é o que um
  > estafeta realmente usa para navegar, e evita trazer o Leaflet para um ecrã de telemóvel. O rastreio em mapa é a Fase 5.
  >
  > **Verificação.** Frontend: `tsc -b` limpo, **199 testes** (+10: os passos permitidos em cada estado — espelham as transições do servidor —, a cobrança, as ligações de mapa e telefone,
  > e a paridade pt/en do namespace novo), lint sem avisos novos, **build** (gera `sw.js` e o `workbox`). Backend (4A): 2841 testes. **Não abri a aplicação num telemóvel nem num browser**: os ecrãs
  > e a instalação como PWA só se confirmam à mão (plano §4.5, 4C). Os ecrãs não têm teste automático de renderização.
  >
  > **Notas de deploy.** **4A e 4B juntas, backend primeiro.** Antes: `fly secrets set JWT_ESTAFETA_SECRET=…` (≥ 16 caracteres). Dependência nova no frontend (`vite-plugin-pwa`). O primeiro acesso
  > de um estafeta é por `/login` com o código do e-mail; quem já tinha o código recebeu um e-mail **sem** a ligação — usa «Repor senha» para o receber de novo, ou abre
  > `/estafeta` directamente.

### Fase 42 — Entrega ao domicílio, Fase 5A: o servidor do rastreio ao vivo (11 Out 2026)

- **2026-10-11 · [BE] · Antonio Mambo** — `feat/rastreio-fase5` (plano §4.6, subfase 5A; **sem migração**)
  - feat(entrega): **canal `/entregas`** (`EntregasGateway`, namespace próprio — a raiz `EventsGateway` não se toca). Três tipos de ligação, cada um na sua sala: **funcionário** → `empresa_<id>`;
    **estafeta** → `estafeta_<id>` (confirma-se na base que continua activo); **cliente** → **nenhuma** à entrada, só entra em `pedido_<id>` com `seguir`, e o servidor confirma que o pedido é da sua conta (máximo 20 seguidos)
  - feat(entrega): **três tokens de socket** de 15 min, pedidos por REST (a Vercel não encaminha o cookie para o WebSocket): `GET /entregas/socket-token` (`VER_ENTREGAS`),
    `GET /commerce/conta/socket-token` (conta de cliente), `GET /estafeta/socket-token` (estafeta). São assinados com um segredo **derivado** (`HMAC(segredo do tipo, 'entregas-socket:<tipo>')`) e
    audience própria: um token de socket nunca serve de token do REST, nem o contrário. O cookie **não** é lido no WebSocket. Sem o segredo do tipo, não se emite
  - feat(entrega): **posição do estafeta** (`posicao`): só é aceite com uma entrega `EM_ROTA`; o servidor valida (coordenadas dentro de Moçambique, precisão ≤ 100 m, ≥ 2 s desde a anterior (era 10 s; ver a nota da Fase 43), velocidade ≤ 150 km/h;
    a anterior esquece-se após 10 min). Guarda **só a última** posição (`Estafeta.ultima*`, sem rasto). A loja recebe-a com o estafeta; o cliente **sem** o identificador dele
  - feat(entrega): **`OperarEntregaService`** emite `entrega.estado_mudou` depois de gravar (o gateway difunde `entrega.estado` à loja, ao pedido e ao estafeta) e **apaga a última posição** quando o estafeta
    deixa de ter entregas em rota. Falhas do socket ou da limpeza registam-se e nunca desfazem a entrega
  - feat(commerce): `GET /commerce/pedidos/:id/entrega` — o que o cliente vê: estado, linha do tempo, destino, loja, **só o primeiro nome** do estafeta e, em rota e com menos de 2 min, a posição; senão `posicaoDesactualizada`
  - i18n: `entrega.socket.token_invalido` e `entrega.socket.sem_empresa` (pt/en)

  > **Não se faz nada ao Redis nem ao `fly.toml`.** As salas vivem na memória do processo, o que serve enquanto o Fly corre **uma** máquina. Com duas, um evento emitido numa máquina não chega aos sockets da
  > outra: seria preciso o adaptador Redis do socket.io. Fica registado no TRD.
  >
  > **Verificação.** `tsc` limpo, `nest build` limpo, **2916 testes (206 suites)** (+75 face aos 2841 da Fase 41: a validação da posição, os tokens — incluindo forjar o tipo e trocar entre REST e socket —, o isolamento das salas,
  > a posse do pedido, o que o cliente nunca recebe, a emissão do evento e a limpeza da posição). **Não liguei um cliente socket.io real**: o gateway testa-se com sockets simulados; a ligação ponta a ponta só
  > se confirma com a 5B e o teste real (5D).
  >
  > **Notas de deploy.** Sem migração e **sem variável nova** (reutiliza `JWT_ACCESS_SECRET`, `JWT_CLIENTE_SECRET` e `JWT_ESTAFETA_SECRET`). Backend primeiro; nada muda para o utilizador até a 5B sair.

### Fase 43 — Entrega ao domicílio, Fases 5B e 5C: os ecrãs do rastreio e o tempo estimado (11 Out 2026)

- **2026-10-11 · [BE+FE] · Antonio Mambo** — `feat/rastreio-fase5` nos dois repositórios (plano §4.6, subfases 5B e 5C; **sem migração**)
  - feat(estafeta-app): **partilha da posição.** Com uma entrega «a caminho», a aplicação lê o GPS (`watchPosition`) e envia a posição pelo canal `/entregas` quando passaram 2,5 s **e** o estafeta se
    moveu 5 m (parado, dá sinal de vida ao fim de 10 s; ver a nota abaixo). **Aviso permanente** no topo de todos os ecrãs («A partilhar a sua posição com o cliente e a loja») e **consentimento na primeira
    vez**, com o que se lê, quem vê e o que se guarda. Pede ao navegador para não apagar o ecrã (*Wake Lock*, pedido de novo ao voltar à página) e **diz com todas as letras** que, com o telemóvel
    bloqueado ou outra aplicação à frente, a posição deixa de ser enviada. Estados honestos: sem permissão, sem suporte (fora de HTTPS), sem canal. Fora de rota não se lê nada
  - feat(compra-facil): **o cliente segue o pedido** (`PedidoDetalhePage`): mapa com o estafeta, o **rasto** (em memória), o destino e a loja, «{nome} está a caminho», a distância em linha recta, o
    indicador **«Ao vivo» / «A actualizar a cada 2,5 s»** e, sem posição recente (> 2 min), o aviso «sem posição recente» **em vez de um pino parado**. O canal pede `seguir` a cada (re)ligação; sem canal a
    entrega refaz-se de 2,5 em 2,5 s
  - feat(entrega-gestao): **mapa dos estafetas em rota** no painel de entregas (só aparece com entregas `EM_ROTA`), com o nome de cada um; pontos com mais de 2 min ficam esbatidos. Uma mudança de estado
    **refaz as colunas na hora** (antes esperava pela consulta de 30 s)
  - feat(shared): `useCanalDeEntregas` (a ligação a `/entregas`, com o token pedido por REST **a cada reconexão** e nova tentativa se o servidor fechar), `shared/utils/rastreio.ts` (regras puras: quando
    enviar, posição recente, rasto limitado a 300 pontos, distância) e `MapaEntrega` estendido (estafeta, rasto, rota prevista, vários estafetas) — **continua a ser o único ficheiro que conhece o Leaflet**
  - feat(entrega) **[5C, BE]**: `ServicoRotas` (interface; devolve `null` quando não sabe) com o adaptador `OpenRouteServiceRotas`, e o `EstimativaEntregaService` que guarda o resultado em Redis **por entrega e
    por célula de ~110 m, um minuto**. `GET /commerce/pedidos/:id/entrega` passa a devolver `previsao` (minutos, distância por estrada, caminho aligeirado a ≤ 120 pontos) — só com a posição fresca; o ecrã
    mostra «Faltam cerca de N minutos» e o caminho tracejado em vez da linha recta
  - **Sem serviço, sem número.** Sem `ORS_API_KEY`, com a cota esgotada, a rede em baixo ou uma resposta estranha, `previsao` é nulo e o cliente vê só a posição e a linha recta. A chave nunca vai para o browser
  - i18n: namespaces `loja`, `estafeta` e `entrega` (pt/en) com a chave `rastreio` / `partilha`

  > **Alteração a pedido do utilizador (11 Out 2026): de 30 s / 15 s para 2,5 s.** A actualização que o cliente via era de 15 s (o estafeta enviava de 15 em 15 s, o servidor recusava abaixo de 10 s) e, sem canal, de 30 s.
  > Passou a: o estafeta envia a cada **2,5 s** se se moveu ≥ **5 m** (parado, sinal de vida a cada 10 s; antes 25 m e 1 min); o servidor aceita a partir de **2 s** (`INTERVALO_MINIMO_MS`), abaixo dos 2,5 s para
  > não recusar por folga de relógios; o GPS pede leituras com `maximumAge` de 1 s; **sem canal, o cliente consulta a entrega a cada 2,5 s**. Custo assumido: ~24 envios/min por estafeta em rota (eram 4) e, sem
  > canal, um pedido à base de dados a cada 2,5 s por cliente a olhar — aceitável para o volume actual, a rever se houver centenas de entregas em simultâneo. A rota por estrada continua a renovar-se de minuto a
  > minuto (a cache da 5C) e o painel da loja continua a consultar as colunas de 30 s (a posição dos estafetas no mapa da loja só vem pelo canal; sem ele o mapa diz «sem tempo real»).
  > Com 2,5 s, a recusa por velocidade impossível fica mais sensível a saltos do GPS (100 m em 2,5 s = 144 km/h): a posição saltada é ignorada e a seguinte, comparada com a última aceite, passa.
  >
  > **Desvios ao plano.** (1) O mapa da loja não pede a última posição por REST: mostra as que chegam pelo canal desde que o painel abriu (uma por estafeta, em ≤ 1 min) e diz «a aguardar posição» até lá —
  > evita um endpoint novo só para o primeiro desenho. (2) O tempo estimado só é mostrado ao **cliente**; a loja vê posições, não estimativas (um só pedido ao fornecedor, partilhado, quando a loja o quiser). (3) A 5C
  > ficou escrita para o OpenRouteService, a recomendação do plano, **e desligada**: a escolha do fornecedor continua a ser decisão do utilizador. A interface permite trocar sem tocar no resto.
  >
  > **Verificação.** Backend: `tsc` e `nest build` limpos, **2943 testes (209 suites)**. Frontend: `tsc -b` limpo, **215 testes** (+16 face aos 199 da Fase 41: as regras de envio, posição recente, rasto, distância), lint sem avisos novos,
  > `vite build` limpo. **Ponta a ponta do canal:** num teste pontual (não commitado, porque depende do caminho do outro repositório) liguei o cliente `socket.io-client` **real** do frontend ao `EntregasGateway`
  > **real** sobre um servidor Nest: a loja recebeu a posição **com** o estafeta, o cliente do pedido **sem** ele, o cliente de outro pedido e a loja de outra empresa **nada**, e um token inválido foi recusado.
  > **Não** testei: os ecrãs num telemóvel, o GPS real, o *Wake Lock*, nem o OpenRouteService com uma chave verdadeira — o adaptador está testado contra respostas simuladas (formato `geojson` conforme a documentação
  > pública do serviço, **não verificado contra o serviço**). A cota e os termos do plano gratuito **não foram confirmados**: confirmar antes de ligar em produção.
  >
  > **Notas de deploy.** Sem migração. **Backend primeiro** (5A+5C), frontend depois. Variáveis novas, ambas **opcionais**: `ORS_API_KEY` (sem ela não há tempo estimado, o resto funciona) e `ORS_BASE_URL`
  > (só para um servidor próprio). Para ligar o tempo estimado: criar a chave e `fly secrets set ORS_API_KEY=…`. As salas do canal estão em memória: serve com **uma** máquina Fly (ver Fase 42).

### Fase 44 — Nome do local: a província que faltava (11 Out 2026)

- **2026-10-11 · [FE] · Antonio Mambo** — `feat/nome-local-provincia` (sobre `feat/rastreio-fase5`; sem alterações ao backend)
  - fix(mapa): o nome do local («Rua, Bairro, Cidade, Província») passa a obter a **província** do código ISO (`ISO3166-2-lvl4`, tabela das 11 províncias em `nomeDoLocal.ts`) quando o Nominatim não devolve
    `state`. Só acrescenta; o que o serviço diz em `state` tem prioridade
  - **Porquê.** Comparação de 10 pontos reais de Maputo (Nominatim, OpenRouteService e Google Geocoding): o **Nominatim acertou rua ou bairro em 10/10**, Google e OpenRouteService em 7/10; mas o Nominatim
    trouxe a província em apenas 1 (na cidade de Maputo não devolve `state`, só o código). No Zimpeto — onde o Google do PiquetePro24 devolvia Plus Codes — o Nominatim dá o bairro. **Decisão: manter o Nominatim**
    para nomes de local; Google não se adopta (pago, e mais fraco nestas zonas). A comparação foi um script pontual fora do repositório; o Google e o ORS **não** foram avaliados para rotas e tempo estimado.
  - **Verificação.** `tsc -b` limpo; +4 testes em `nomeDoLocal.test.ts` (código ISO sem `state`, província diferente da cidade, `state` com prioridade, código desconhecido ou de outro país). Sem variável nova nem migração.

### Fase 45 — Entrega ao domicílio, Fase 6: webhooks de saída e de entrada (11 Out 2026)

- **2026-10-11 · [BE+FE] · Antonio Mambo** — `feat/rastreio-fase5` nos dois repositórios (plano da Fase 6, aprovado em 2026-10-11; **sem migração**: as tabelas existem desde a Fase 22)
  - feat(entrega): **webhooks de saída com caixa de saída (*outbox*).** Cada mudança de estado de uma entrega (`entrega.atribuida`, `.recolhida`, `.em_rota`, `.entregue`, `.falhada`, `.devolvida`) e a criação e o despacho
    do pedido (`pedido.criado`, `pedido.expedido`) gravam uma linha por subscrição activa **na mesma transacção** da mudança: se esta desfaz, o aviso desfaz-se; se confirma, o aviso fica garantido. O payload leva
    ids, número do pedido, estado, morada de entrega e valor a cobrar — **nunca** telefone, e-mail, posição ou senhas
  - feat(entrega): **envio** (`EnviarWebhooksTask`, a cada minuto): reserva cada linha por update condicional atómico (duas máquinas não enviam o mesmo), `POST` assinado — `X-ControlCore-Evento`, `X-ControlCore-Id`,
    `X-ControlCore-Assinatura: t=<s>,v1=HMAC-SHA256(segredo, "<t>.<corpo cru>")` —, tempo-limite 10 s, **sem seguir redirecções**; recuo 1 min · 5 · 15 · 60 · 6 h · 24 h e `DESISTIDO` à 7.ª falha (fica visível);
    limpeza diária (enviados 30 dias, desistidos 90)
  - feat(segurança): **defesa contra SSRF** em três camadas: (1) ao criar/editar, o URL tem de ser https, sem credenciais, e o nome não pode resolver para rede privada; (2) antes de cada envio o URL volta a validar-se; (3) o
    `lookup` do socket valida o IP **no momento de ligar** (contra *DNS rebinding*), e um IP literal privado — incluindo IPv6 e `::ffff:` — é recusado antes de qualquer pedido. Um teste do enviador apanhou
    que o Node **não chama o `lookup` para IP literal**; a verificação do literal foi acrescentada
  - feat(entrega): **gestão** (`/webhooks/subscricoes`, `GERIR_WEBHOOKS`, só ADMIN): criar (segredo completo **uma só vez**), listar (mascarado), editar, activar, **rodar o segredo**, apagar, **«Enviar teste»** (envia já e devolve o
    resultado), histórico de envios paginado e **reenviar**. Limite de 20 subscrições por empresa
  - feat(entrega): **delegar a um operador externo** (`PATCH /entregas/:id/delegar`): é uma atribuição como outra (mesma transição, auditoria e evento), grava `operadorId` e tira o estafeta próprio; atribuir a um estafeta
    tira a entrega ao operador. `GET /entregas/operadores` dá só id e nome a quem delega (que não é quem gere webhooks)
  - feat(entrega): **webhook de entrada** (`POST /webhooks/entrega/:operadorId`, `@Public()` **deliberado**): assinatura sobre o **corpo cru** (`rawBody: true` em `main.ts`), `timingSafeEqual`, janela de ±5 min,
    `202` antes de processar, idempotente por `eventoExternoId`. O operador só pode `recolhida`, `em_rota`, `entregue`, `falhada` — pelo **mesmo** `OperarEntregaService` (autor `OPERADOR`, mesmas regras, auditoria,
    stock e rastreio) e só nas entregas que lhe foram delegadas; a empresa vem da subscrição, nunca do corpo. Operador desconhecido, desactivado ou assinatura errada dão o **mesmo 401**
  - *(O ecrã de Webhooks e o «Delegar» foram **retirados** na Fase 47, a pedido do utilizador; o servidor dos webhooks continua adormecido.)* feat(frontend): ecrã **Webhooks** (`/entregas/webhooks`, só ADMIN): lista, criar/editar com os eventos em caixas, **segredo mostrado uma vez** (só o botão o fecha, não o clique fora nem o Esc), rodar segredo, testar com
    o resultado na página, histórico de envios com estado/erro/«reenviar»; e **«Delegar»** no painel de entregas (só com operadores activos), com o operador no cartão. pt/en
  - i18n (erros): 10 códigos novos pt/en

  > **Desvios ao plano da Fase 6.** (1) `entrega.cancelada` sai da lista de eventos: uma entrega não se cancela (falha-se e devolve-se, `entrega.devolvida`) — não havia quem a emitisse. (2) O `pedido.criado` e o
  > `pedido.expedido` também entram na mesma transacção do pedido, em `CriarPedidoUseCase` e `ExpedirPedidoUseCase`, o que exigiu um argumento novo nos seus construtores (e nos testes). (3) `EnviadorHttp` usa
  > `http(s).request` com `lookup` próprio e **não** o `fetch`: o `fetch` não deixa validar o IP a que liga. (4) Acrescentei `GET /entregas/operadores`, que o plano não previa, para o painel poder delegar sem dar a quem
  > delega acesso aos URLs e segredos.
  >
  > **Verificação.** Backend: `tsc` e `nest build` limpos, **3117 testes (217 suites)**, incluindo a compilação do `AppModule` completo. Os testes que pesam: assinatura (valores, adulteração, janela, tamanho errado),
  > IPs privados (IPv4, IPv6, mapeado, metadados da cloud), o enviador contra um **servidor HTTP real** (recusa localhost por omissão, não segue 302, corta a resposta), o envio **ponta a ponta com um receptor que verifica a
  > assinatura só a partir do que a documentação diz**, o endpoint de entrada **por HTTP a sério com `rawBody`** (sem assinatura, segredo errado e corpo adulterado dão 401; repetido dá 200) e a protecção dos controladores (só a
  > rota de entrada é pública). Frontend: `tsc -b` limpo, **219 testes**, lint sem avisos novos, *build* limpo. **Não testei:** o ecrã num browser, nem um receptor de terceiros real — o ensaio foi com um receptor local.
  >
  > **Notas de deploy.** Sem migração. **Backend primeiro**, frontend depois. Variável nova **só para desenvolvimento**: `WEBHOOKS_PERMITIR_REDE_PRIVADA` — **nunca pôr a `true` em produção** (deixava um administrador fazer o servidor
  > ler metadados da cloud). Os webhooks só têm utilidade depois de um ADMIN criar uma subscrição; sem nenhuma, a caixa de saída não grava nada. O `rawBody: true` em `main.ts` é transversal (guarda o *buffer* de cada pedido
  > JSON), sem efeito nas outras rotas.

### Fase 46 — Correcção: a «Saúde do stock» parava a API inteira (11 Out 2026)

- **2026-10-11 · [BE] · Antonio Mambo** — `fix/saude-stock-cache-congelamento` (sem migração; o frontend só leva a cópia dos documentos)
  - **O sintoma (relato do utilizador):** em PC e em telemóvel, o site «congelava» ao entrar na secção de Stock — sobretudo ao abrir «Saúde do stock» e «Produtos» — e depois de alguns cliques deixava de responder.
  - **A causa:** cada chamada a `GET /stock/saude` e `/stock/saude/produtos` (`GetSaudeStockUseCase.carregar`) lia o **catálogo inteiro** com stocks, fazia um `GROUP BY` sobre **todo o histórico** de linhas de venda e de
    recepções da empresa, e lia os lotes — tudo em memória, para depois paginar. O ecrã faz as duas chamadas **ao mesmo tempo** ao abrir, e **repetia a carga toda** a cada página, filtro ou cartão carregado. O servidor tem uma
    CPU partilhada e um conjunto pequeno de ligações à base de dados: poucos cliques enchiam a fila e **todos** os pedidos da aplicação (não só os do stock) ficavam à espera — a aplicação inteira parecia parada.
  - **A correcção:** o diagnóstico passa a ser **partilhado**: pedidos simultâneos esperam pela mesma carga (um só voo) e o resultado reaproveita-se durante **60 s**, por empresa e por conjunto de limiares. Paginar, filtrar por classe
    e abrir o resumo já não tocam na base de dados. Uma falha **não** fica guardada. A chave leva a empresa (nunca cruza dados entre empresas); a cache tem teto de 50 entradas e limpeza oportunista.
  - **Verificação.** `tsc` limpo; +8 testes (`get-saude-stock.cache.spec.ts`): resumo e lista em simultâneo fazem uma só carga, paginar e filtrar não voltam à base de dados, empresas diferentes não partilham, limiares diferentes
    dão diagnósticos diferentes, expira ao fim de um minuto, uma falha não fica guardada e os pedidos que a partilham falham todos sem ficarem pendurados. Módulos de stock e da Mayra: 147 testes verdes. **Não medi o tempo
    real em produção** (não tenho sessão iniciada nem dados da empresa do utilizador); o efeito esperado é a primeira abertura igual à de antes e tudo o resto instantâneo durante um minuto.
  - **Por fazer / limites conhecidos.** (1) A **primeira** abertura de cada minuto continua a pagar a carga completa: o `GROUP BY` das vendas varre todo o histórico e `venda_itens` só tem índice por `empresaId`
    (não por `vendaId`) — com histórico muito grande convém uma tabela de agregados ou um índice (migração, a decidir). (2) A cache é por máquina Fly; com uma só máquina (hoje) é exacta. (3) Os dados da saúde podem ter até 60 s
    de atraso em relação a um movimento acabado de fazer; o ecrã já assumia 5 minutos (`staleTime`). (4) Não encontrei outra causa de bloqueio no frontend: uma sonda num Chrome real, com 30 cliques no site público, não
    deu bloqueios nem erros; o ficheiro principal do frontend tem **3,7 MB** (4,7 s a abrir) e dividi-lo por rota é uma melhoria separada, ainda **não feita**.
  - **Notas de deploy.** Backend apenas; sem variáveis nem migração.

### Fase 47 — Notificações dentro da aplicação: cliente, gestão e estafeta (12 Out 2026)

- **2026-10-12 · [BE+FE] · Antonio Mambo** — `feat/notificacoes-na-aplicacao` nos dois repositórios (plano §4.7, aprovado em 2026-10-12 com as recomendações; **uma migração aditiva**)
  - **Pedido do utilizador:** tudo o que acontece com um pedido e uma entrega — embalado, entregue ao estafeta, a caminho, **o estafeta chegou**, entregue, falhada — tem de aparecer **dentro** do ControlBusiness a quem está envolvido, sem SMS nem WhatsApp. Substitui o ecrã de Webhooks.
  - feat(dados): tabela `notificacoes` (uma linha por destinatário: `FUNCIONARIO`, `ESTAFETA` ou `CLIENTE`; guarda o **tipo e os parâmetros**, nunca a frase, para o ecrã a dizer na língua de quem lê) e `entregas_pedido.chegouEm`. Migração `20261011170000_notificacoes_na_aplicacao`, só aditiva.
  - feat(notificacao): `NotificacaoService` (criar, listar, contar, marcar lida, retenção: lidas 30 dias, não lidas 90); **cada pessoa só lê as suas** — o destinatário vem sempre do token e está na própria condição de cada consulta. `AvisosDaAplicacaoService` tem a tabela inteira «quem é avisado de quê» num só sítio;
    `DestinatariosDaGestaoService` escolhe a gestão **por permissão** (`VER_ENTREGAS`, `GERIR_PEDIDOS_COMMERCE`) com a mesma regra do `PermissoesGuard`, extraída para `satisfazPermissao` (o guard passou a usá-la).
  - feat(notificacao): **quem recebe o quê.** Cliente: pedido recebido, confirmado, em preparação, pronto («embalado»), saiu da loja, cancelado, **já tem estafeta** (só o primeiro nome), recolhido, a caminho, **o estafeta chegou**, entregue, falhada. Gestão (por permissão): pedido novo, atribuída, recolhida, em rota, chegou, entregue, falhada, devolvida.
    Estafeta: **nova entrega** (com a morada) e **«já não é sua»** numa reatribuição. «Entregue» e «falhada» chegam ao cliente pelo caminho do pedido (o mesmo do e-mail) e os passos da rota pelo da entrega — **nunca duas vezes**.
  - feat(entrega): **«Cheguei»** (`PATCH /estafeta/entregas/:id/cheguei`): grava `chegouEm` e avisa; **não muda o estado** (continua a caminho até «entreguei»). Só o dono, só em rota (409 fora disso), idempotente e seguro contra toques em simultâneo.
  - feat(tempo real): o `/entregas` empurra `notificacao.nova` para a **sala pessoal** (`conta_<id>`, `utilizador_<id>`, `estafeta_<id>`), deduzida do token. Um **token pessoal** novo (`GET /notificacoes/socket-token`, qualquer funcionário com empresa) liga só à sala pessoal; a sala da empresa (posições e estados de todas as entregas) passou a exigir a marca `entregas` no token, que só o
    endpoint de `VER_ENTREGAS` põe.
  - feat(frontend): **sino** partilhado (`SinoDeNotificacoes`) no cabeçalho do ERP, na loja (com a página «As minhas notificações») e na aplicação do estafeta: contador, lista, «marcar todas como lidas», aviso passageiro em tempo real (mais demorado nos urgentes), os quatro estados, pt/en; sem canal, consulta de 30 s. O estafeta ganha o botão grande **«Cheguei»**, e o cliente vê «o estafeta chegou» no rastreio.
  - **N3 — retirado o ecrã de Webhooks**: sai do menu, da rota e o «Delegar» do painel, e apagaram-se os ficheiros do ecrã no frontend (eram código morto). **O servidor dos webhooks fica adormecido** (sem subscrições não grava nem envia nada; `GERIR_WEBHOOKS` continua só ADMIN).

  > **Desvios ao plano §4.7.** (1) O sino das notificações fica **ao lado** do dos alertas de reposição, não fundido com ele: são coisas diferentes (o que falta repor / o que acontece aos pedidos) e fundir exigia mexer no dropdown de reposição. (2) `entrega.cancelada` para o estafeta sai: uma entrega só existe depois de a mercadoria sair da loja, e nessa altura o pedido já não se cancela — nada o emitiria.
  > (3) **Token de socket pessoal** (`marca entregas`): não estava no plano; apareceu ao desenhar o sino do caixa, que **não** pode receber as posições da empresa inteira. (4) O `pedido.recebido` e o `pedido.em_preparacao` do cliente são só dentro da aplicação (não há e-mail novo). (5) Os e-mails ao cliente mantêm-se como estão (pergunta 4 do plano).
  >
  > **Verificação.** Backend: `tsc` e `nest build` limpos, **3201 testes (223 suites)**. Frontend: `tsc -b` limpo, **245 testes**, `vite build` limpo (o pacote contém o canal `notificacao.nova` e já não tem a rota de webhooks). Testes que pesam: a tabela «quem é avisado de quê» caso a caso (incluindo que o cliente só vê o **primeiro nome** do estafeta), o isolamento (cada ponto de leitura usa o destinatário do token e o guarda do seu tipo), o isolamento das salas
  > (o cliente só entra na sua conta, o caixa só na pessoal), «Cheguei» (só o dono, só em rota, repetir e toque em simultâneo não avisam duas vezes) e que uma falha de notificação **nunca desfaz** uma transição. **Não testei:** os ecrãs num browser nem num telemóvel, e **a ligação em tempo real ponta a ponta** (testei o gateway com sockets simulados e, na Fase 43, com um cliente real; falta fazê-lo com o sino novo).
  >
  > **Limite que o utilizador tem de saber.** O estafeta e o cliente só veem o aviso **com a aplicação aberta**. Uma PWA fechada não recebe nada dentro da aplicação. A solução real são as **notificações *push*** do navegador (chaves VAPID e permissão do utilizador), que ficam para uma fase própria.
  >
  > **Notas de deploy.** **Há uma migração** (aditiva, corre no arranque do contentor). **Backend primeiro**, frontend depois — o sino chama endpoints novos. Sem variáveis novas. `POST`/`GET` novos: `/notificacoes`, `/commerce/conta/notificacoes`, `/estafeta/notificacoes` (cada um com `/contagem`, `PATCH /lidas`, `PATCH /:id/lida`), `/notificacoes/socket-token` e `PATCH /estafeta/entregas/:id/cheguei`.

### Fase 48 — Compatibilidade com o Safari do iPhone e o Chrome do Android (12 Out 2026)

- **2026-10-12 · [FE] · Antonio Mambo** — `fix/compatibilidade-ios-android` (só frontend; sem migração nem variáveis novas)
  - **Pedido do utilizador:** os browsers do Android e do iPhone (Safari) comportam-se de maneira diferente; procurar a lista pública dessas diferenças, varrer o sistema e corrigir o que se aplica.
  - **Fontes usadas** (listas públicas e mantidas): *iOS PWA Compatibility* (firt.dev — Web Push só em PWA instalada com iOS ≥ 16.4, sem `beforeinstallprompt`, sem *background sync*, sem vibração), *Full Third-Party Cookie Blocking and More* / ITP (webkit.org — limite de 7 dias ao armazenamento da página no Safari, isenta a PWA instalada) e *caniuse* (`BarcodeDetector`, `dvh`, lookbehind em regex).
  - fix(frontend): **ecrã branco em iPhones com iOS ≤ 16.3.** O `react-markdown`/`remark-gfm` traz um regex literal com *lookbehind* (`(?<=…)`); o Safari antigo não o consegue **ler**, e um erro de leitura derruba o *bundle* inteiro, não só a Mayra. O `MessageBubble` passou a carregar sob pedido (`React.lazy`), por isso o regex já não está no ficheiro principal (verificado: `grep '(?<='` só acerta no pedaço `MessageBubble-*.js`). O pior que acontece agora é a Mayra não mostrar respostas formatadas nesses aparelhos.
  - fix(frontend): **zoom involuntário no iPhone** ao tocar num campo com letra < 16 px (o iOS não volta atrás sozinho): regra global `font-size: max(16px, 1em)` em `input/select/textarea`, **só** dentro de `@supports (-webkit-touch-callout: none)` (WebKit do iOS) — Android e desktop ficam iguais.
  - fix(frontend): **`100vh` no iOS** conta a altura sem as barras do Safari — o fundo do ecrã ficava escondido. `.min-h-screen`/`.h-screen` usam `100dvh` onde existe (`@supports (height: 100dvh)`).
  - feat(estafeta): **zona segura do iPhone** — `viewport-fit=cover` acrescentado **só** nas rotas `/estafeta` (e retirado à saída) e o cabeçalho e a barra fixa de acções respeitam `env(safe-area-inset-*)`; `overscroll-behavior-y: none` para o «puxar para recarregar» do Android não recarregar a página a meio de uma entrega.
  - feat(estafeta): **cartão «Instale a aplicação»** (`AjudaDeInstalacao`): no Android/Chrome, botão que usa o `beforeinstallprompt`; no iPhone, as instruções «Partilhar → Adicionar ao ecrã principal» (o iOS não tem o evento). Some se já estiver instalada (`standalone`) ou se for dispensado.
  - fix(tempo real): **recuperação ao voltar ao ecrã.** O iOS suspende a página em segundo plano: o WebSocket morre sem aviso e o `watchPosition` fica calado sem erro. Ao `visibilitychange` para visível, o canal religa-se se estiver desligado (`useCanalDeEntregas`) e o GPS recomeça (`useEmitirPosicao`).
  - **Varrido e já correcto (nada a fazer):** AudioContext/som só após gesto; datas sempre ISO (o Safari recusa formatos soltos); leitor de códigos com alternativa ao `BarcodeDetector` (ausente no Safari); armazenamento sempre dentro de `try/catch`; `localStorage` só para conveniências (a sessão é por cookie HttpOnly *first-party*, via `vercel.json`).
  - **Não se resolve com código (limites honestos):** sem aplicação nativa, a posição do estafeta **pára com o telemóvel bloqueado** em qualquer sistema; no iPhone, *push* só com a PWA instalada (§4.8, P3 — o cartão acima já ajuda a instalar).

  > **Verificação.** `tsc -b` limpo, **245 testes**, `vite build` limpo. **Não testei em aparelhos reais** (iPhone nem Android): o que é CSS/viewport/*visibility* só se confirma no telemóvel — ver zoom ao tocar num campo, a barra do fundo no iPhone e o GPS depois de bloquear e desbloquear o ecrã.
  >
  > **Notas de deploy.** Só frontend; sem migração nem variáveis.

### Fase 49 — Menu lateral: E-Commerce com separadores (12 Out 2026)

- **2026-10-12 · [FE] · Antonio Mambo** — `refactor/menu-lateral-ecommerce` (só frontend; sem migração nem variáveis novas)
  - **Pedido do utilizador:** seis entradas do menu lateral tratavam do mesmo assunto (a loja online); passam a separadores de uma só entrada **E-Commerce**, no padrão dos outros separadores (como o RH).
  - refactor(frontend): nova página `features/ecommerce/ECommercePage` (`Tabs` partilhado, `?tab=`, separador montado só quando activo): Pedidos Compra Fácil, Entregas, Estafetas, Acerto dos estafetas, Zonas de entrega, Procura online e, só para o Super Admin, Procura (plataforma). Cada papel vê só os separadores que já via no menu; a rota `/e-commerce` aceita quem vê pelo menos um. A autorização fina continua a ser do servidor e do `<Can>`.
  - refactor(frontend): as páginas desses separadores perderam o `<h1>`/ícone repetido e o padding/`max-w` próprios; filtros e botões passam para a `BarraDaPagina`. O total «na rua» dos acertos passou a linha de resumo.
  - refactor(frontend): `/commerce/pedidos`, `/entregas`, `/entregas/estafetas`, `/entregas/acertos`, `/entregas/zonas`, `/procura` e `/procura/sistema` **redireccionam** para o separador respectivo (notificações, dashboard e ligações gravadas apontam para elas). Sidebar, título do cabeçalho e `shell.json` (pt/en) actualizados.

  > **Desvios.** (1) «Procura (plataforma)» entrou como separador, embora não estivesse na captura do pedido: é o mesmo assunto e ficaria órfã no menu. (2) Chaves de tradução antigas (`entrega.json`, `procura.json`: títulos/subtítulos das páginas) ficam por limpar — fora de âmbito.
  >
  > **Verificação.** `tsc -b` limpo, **245 testes**, `vite build` limpo. **Não testei no browser:** percorrer as tabs e abrir `/entregas` directamente (deve cair em `/e-commerce?tab=entregas`).
  >
  > **Notas de deploy.** Só frontend; sem migração nem variáveis.

### Fase 50 — Estafetas da plataforma: onboarding com documentos e atribuição por proximidade (12 Out 2026)

- **2026-10-12 · [BE+FE] · Antonio Mambo** — `feat/estafetas-plataforma` (backend `64a22aa`, `50e973f`; frontend `a1491b8`) — plano em **§4.9**
  - **Pedido do utilizador:** o estafeta deixa de ser de uma loja ou empresa e passa a ser **da plataforma**: regista-se sozinho, entrega BI, carta, veículo + documentos e rosto (lidos por IA, confirmados por ele, fotografias guardadas para sempre) e recebe as entregas por **proximidade à loja**. As empresas podem manter frota própria.
  - feat(dados): migração `20261012180000_estafetas_da_plataforma` — `Estafeta.empresaId` opcional (+ contacto de emergência, `onboardingCompletoEm`, `documentosConferidosEm`, `onlineDesde`, contador de leituras IA), `EstafetaDocumento`/`EstafetaDocumentoImagem` (imagem substituída fica com `substituidaEm`), `OfertaEntrega`, `EntregaPedido.procuraIniciadaEm`, `Empresa.codigoConviteEstafetas`, `ComercioConfiguracao.frotaEntrega`, permissão `commerce.documento_estafeta.ler`. Índices únicos parciais (telefone/e-mail da plataforma, uma oferta pendente por entrega e por estafeta, uma imagem vigente por documento/lado). Estafetas anteriores ficam com o onboarding «completo» (`createdAt`).
  - feat(backend): registo público (`@Throttle` 5/h, convite opcional), onboarding (`/estafeta/onboarding`: imagens → WebP, leitura por Gemini, confirmação estrita, conclusão), online/offline com posição, motor de proximidade (Haversine; raio 2 km +1 km de 7 em 7 s até 25 km; desempate por menos recusas recentes), ofertas sequenciais de 30 s com aceitação atómica, tarefa de 7 s, procura que não desiste e aviso à gestão aos 10 min; gestão (`/entregas/estafetas/convite[/rodar]`, `:id/documentos[/conferir]`, `POST /entregas/:id/procurar-estafeta`) e `/plataforma/estafetas` (Super Admin). `EstafetaOnboardingCompletoGuard` (403 `entrega.estafeta.onboarding_incompleto`). Auditoria de cada visualização de documentos (sem o conteúdo); URLs assinados de 5 min.
  - feat(frontend): registo público, assistente de documentos com captura e compressão no cliente, interruptor online, folha de oferta (30 s), gestão (convite, emblemas, documentos, selector de frota, «Procurar estafeta») e separador «Plataforma (estafetas)» do Super Admin; notificações `oferta.nova` e `entrega.sem_estafeta`; pt/en.

  > **Desvios.** (1) **B13 fora** (retenção da taxa e carteira): depende do pagamento online (§4.10), adiado — não há chave de API. Consequência: a frota da plataforma **não abre a empresas** (`FROTA_PLATAFORMA_ACTIVA=false`). (2) Não há notificação «novo estafeta registado»: a notificação exige `empresaId` e o estafeta da plataforma não tem. (3) Os dados que o cliente precisa de uma excepção (`erros`, `imagensEmFalta`…) vão no **topo** do corpo, porque o filtro retira `parametros`.
  >
  > **Assunções.** P1 convite por empresa; P5 basta o livrete; P6 todos os campos obrigatórios; raio inicial 2 km, passo 1 km, tecto 25 km. **P3b — o texto de consentimento é provisório e precisa de validação legal antes de abrir o registo a estafetas reais.**
  >
  > **Verificação.** Backend: **240 suites / 3653 testes**, `nest build` limpo. Frontend: **301 testes**, `tsc -b` e `vite build` limpos. **Não verificado:** a migração nunca correu numa base de dados real; a leitura por Gemini com fotografias reais; câmara e ofertas num telemóvel. Pendente: `tsc --noEmit` acusa tipos em `avisos-da-aplicacao.service.spec.ts` (Jest e build passam).
  >
  > **Riscos.** Retenção permanente de identificação (P3b); as ofertas só chegam com a aplicação aberta (§4.8, *push*, por fazer); a tarefa de 7 s mantém o Neon acordado com a flag ligada; `onDelete: Restrict` nos documentos bloqueia apagar uma empresa com estafetas documentados; **pré-existente:** rotas `@Permissao('SUPER_ADMIN_ONLY')` (`/relatorios/*/sistema`) são alcançáveis por um ADMIN de empresa (o `PermissoesGuard` dá bypass ao ADMIN).
  >
  > **Notas de deploy.** **Backend primeiro**, depois frontend. A migração corre no arranque do contentor: **testar antes numa branch do Neon.** Variável nova `FROTA_PLATAFORMA_ACTIVA` (por omissão falso; sem ela a frota da plataforma fica fechada). Sem outras variáveis; usa a `GEMINI_API_KEY` e o armazenamento S3 existentes.

### Fase 51 — Correcções: carrinho do POS, armazéns por loja, menu, «Produtos em falta» e criar caixa (13 Out 2026)

- **2026-10-13 · [BE+FE] · Antonio Mambo** — `fix/correccoes-pos-armazens-compras-caixas` (backend `04ba91d`; frontend `e8e0c9d`) — sem migração nem variáveis novas
  - **Pedido do utilizador:** cinco correcções de interface a partir de capturas de ecrã.
  - fix(frontend): **carrinho do POS** é, em ecrã grande (≥ lg), uma coluna `fixed` de altura total à direita; o cabeçalho (`useUIStore.carrinhoLateralActivo`) e a faixa de separadores encurtam 420 px. Respeita a margem da Mayra aberta (`classeMargemDaMayra`, só em ≥ lg). Telemóvel inalterado.
  - fix(frontend): **Armazéns** — o formulário passa a ter o campo **Loja** (obrigatório ao criar, fixo ao editar) e há um botão «Novo armazém» geral. O modelo já ligava armazém a loja (`Armazem.lojaId`; stock e recepções por `armazemId`).
  - fix(frontend): **menu lateral** — `caminhoActivo` acende só a entrada mais específica por segmentos (antes `/compras/necessidades` acendia também «Compras»). Com testes.
  - fix(frontend): separador **«A repor» → «Produtos em falta»** (en «Low stock»), ícone `PackageX`.
  - fix(backend): **criar caixa** — `CreateCaixaDto` já não exige `lojaId` (vem do caminho `POST /caixas/gestao/:lojaId`, agora com `ParseUUIDPipe`). O `ValidationPipe` recusava com 400 «lojaId é obrigatório» um pedido que o frontend montava bem. Com teste.

  > **Desvios.** Nenhum. **Por decidir (fora de âmbito):** hoje recepções e transferências aceitam qualquer armazém activo; restringi-las ao armazém da loja é regra de negócio por definir. Os separadores «A caminho» e «Fornecedores» de Compras partilham o ícone de camião.
  >
  > **Verificação.** Frontend: `tsc -b` limpo, **306 testes**; backend: `nest build` limpo, testes do módulo `caixa` a passar. **Não verificado no browser.**
  >
  > **Notas de deploy.** Backend primeiro (só DTO e controller de caixa), depois frontend. Sem migração nem variáveis.

### Fase 52 — Correcção: criar loja com gestor dava «Internal server error» (13 Out 2026)

- **2026-10-13 · [BE+FE] · Antonio Mambo** — `fix/criar-loja-erro-500` (backend `dab879b`; frontend `ebaf21d`) — sem migração nem variáveis novas
  - **Pedido do utilizador:** ao adicionar uma loja o ecrã mostrava «Internal server error».
  - **Causa:** `CreateLojaUseCase` juntava `empresa: { connect }` com o `gestorId` solto no mesmo `create`; o Prisma recusa a mistura (relação + chave estrangeira). Só falhava com gestor escolhido.
  - fix(backend): o gestor liga-se por `gestor: { connect: { id, empresaId } }` — o `empresaId` no `connect` impede ligar um utilizador de **outra** empresa (antes aceitava-se qualquer id). Com 3 testes.
  - fix(frontend): `LojasPage` deixa de enviar campos vazios ao criar (`gestorId: ''` falhava como «não é UUID», um 400 à parte).

  > **Desvios.** Nenhum. **Fora de âmbito, por decidir:** `UpdateLojaUseCase` aceita `gestorId` solto (o Prisma aceita-o no `update`) sem verificar que o utilizador é da mesma empresa.
  >
  > **Verificação.** Backend: testes de `loja` e `nest build` limpos. Frontend: `tsc -b` limpo, 306 testes. **Não verificado no browser.**
  >
  > **Notas de deploy.** Backend primeiro, depois frontend. Sem migração nem variáveis.

### Fase 53 — Correcções: um só sino no cabeçalho e o separador «Reservas» do stock deixa de congelar (13 Out 2026)

- **2026-10-13 · [BE+FE] · Antonio Mambo** — `fix/sino-duplicado-e-reservas-congela` (backend `e84a6cc`; frontend `ad319e5`) — sem migração nem variáveis novas
  - **Pedido do utilizador:** (1) o cabeçalho do POS tinha dois sinos; (2) o separador «Reservas» de Produtos & Stock congelava o sistema ao abrir.
  - fix(frontend): **um só sino.** `SinoDeNotificacoes` ganha `secaoExtra`; o `Header` mete os alertas de reposição como segunda secção do mesmo painel e o número do sino soma as duas listas. Saiu o segundo botão e o seu efeito de clique-fora.
  - fix(frontend): **congelamento.** `ReservasTab` passava `data: reservas ?? []` (array novo a cada render) ao TanStack Table e refazia as colunas a cada render (`mutacoes` é um objecto novo por render): um ciclo de re-renders sem fim. Agora `SEM_RESERVAS` é uma constante e as colunas dependem só de `t`. O separador passa a ter estado de erro com «Tentar outra vez».
  - feat(backend): **`GET /stock/reservas`** (`VER_STOCK`, só leitura, por empresa, filtro `?estado=`, tecto de 200) lê `ReservaStock` — as reservas dos pedidos do Compra Fácil — e traduz para a forma do ecrã (`reservaParaListagem`; `CANCELADA` ↔ «libertada»). Antes o frontend chamava uma rota que não existia e caía em `GET /stock/:id`.
  - fix(frontend): saíram do separador os botões «Libertar» e «Caducar agora» (o servidor não os tem; davam 404).

  > **Desvios.** Só leitura, deliberadamente: o resto do sistema de retenção manual (criar reserva, libertar, caducar à mão, quarentena, bloqueio) **continua por implementar** — o item «Achado fora de âmbito (2026-10-03)» da Secção 3 fica aberto, agora só para esses. `resolvidoEm` vai sempre nulo (o esquema não o regista) e `stockId` é a chave composta produto:armazém.
  >
  > **Verificação.** Backend: `nest build` limpo, 115 testes de stock. Frontend: `tsc -b` limpo, 306 testes. **Sem teste automático do congelamento** (o projecto não tem testes de componentes) e **não verificado no browser**.
  >
  > **Notas de deploy.** Backend primeiro, depois frontend. Sem migração nem variáveis.

### Fase 54 — Correcção: o painel lateral de Necessidades era cortado (13 Out 2026)

- **2026-10-13 · [FE] · Antonio Mambo** — `fix/necessidades-painel-lateral-cortado` (frontend `3fb901c`) — só frontend; sem migração nem variáveis
  - **Pedido do utilizador:** a coluna da direita (cobertura da fila e Mayra) aparecia cortada.
  - fix(frontend): a grelha de `NecessidadesPage` usava `lg:grid-cols-[1fr_320px]`; uma faixa `1fr` tem o conteúdo como mínimo, e a tabela larga empurrava a coluna lateral para fora do ecrã. Passou a `minmax(0,1fr)` com `min-w-0`: a tabela encolhe e desliza no seu espaço.

  > **Desvios.** Nenhum. **Fora de âmbito:** `PainelContagem.tsx` (`lg:grid-cols-[1fr_360px]`) tem o mesmo padrão e pode cortar do mesmo modo; não se mexeu.
  >
  > **Verificação.** `tsc -b` limpo. **Não verificado no browser.**
  >
  > **Notas de deploy.** Só frontend.

### Fase 55 — Compras: todos os fornecedores no pedido e comparação por critérios (13 Out 2026)

- **2026-10-13 · [BE+FE] · Antonio Mambo** — `feat/comparacao-fornecedores` — plano em **§4.11** (aprovado pelo utilizador em 2026-10-13 com os valores assumidos: perguntas P1–P5 sem resposta explícita)
  - **Pedido do utilizador:** o seletor de fornecedor do «Novo pedido de compra» deve mostrar todos os fornecedores cadastrados, e deve haver forma de os comparar segundo critérios definidos.
  - feat(dados): migração `20261013150000_compras_criterios_comparacao` — tabela `compras_criterios_comparacao` (um registo por empresa, cinco pesos inteiros). **Aditiva**; sem registo valem os pesos por omissão (40/20/15/15/10). Gerada pelo `prisma migrate diff`.
  - feat(backend): domínio puro `compra/domain/comparar-fornecedores.ts` (normalização mínimo-máximo, média ponderada, dados em falta reponderados em vez de zero, só se classificam os que se podem comprar, cobrem todas as linhas e cotam em MZN, preço por unidade base, ajuste a MOQ/múltiplo, preferencial desempata); `CompararFornecedoresUseCase` (tudo escopado por `empresaId`; desempenho via `GetFornecedorAnaliseUseCase`, só para quem conta); `POST /compras/comparacao-fornecedores`, `GET/PUT /compras/comparacao-fornecedores/criterios` (`GERIR_COMPRAS`); códigos `compra.comparacao.*` em pt/en.
  - feat(frontend): o seletor lista **todos** os fornecedores (preferenciais primeiro; os que não se podem comprar desactivados, com o motivo); painel «Comparar fornecedores para este pedido» (`ComparacaoFornecedores`) com cursores de pesos que recalculam sem gravar, tabela ordenada com as marcas, «Usar este» e «Guardar como padrão».

  > **Desvios ao plano.** (1) **D9 (pedir o motivo da escolha) ficou de fora** — era a parte «pode cortar-se». (2) O aviso de preço antigo (> 90 dias) entrou como marca. (3) «Usar este» só escolhe o fornecedor: **não altera os custos das linhas** (ficam os do produto), para não mudar valores sem o utilizador ver. (4) Tecto de **50 linhas** por comparação.
  >
  > **Assunções (não confirmadas pelo utilizador).** P1: «todos» = todos os da empresa, sem fornecedores do portal B2B; P2: cinco critérios e pesos 40/20/15/15/10; P3: sem prazo prometido (usa-se o real); P5: pontualidade por fornecedor. **A validar com quem compra:** os pesos por omissão.
  >
  > **Verificação.** Backend: `nest build`/`tsc` limpos; domínio (17 testes) e caso de uso (9) novos. Frontend: `tsc -b` limpo, **318 testes**. **Não verificado no browser:** o painel com dados reais, nem o desempenho da consulta com muitos fornecedores.
  >
  > **Notas de deploy.** **Backend primeiro** — a migração (tabela nova) corre no arranque do contentor; depois o frontend. Sem variáveis novas. Sem a migração, só `GET/PUT …/criterios` falham; a comparação em si funciona com os pesos por omissão.

### Fase 56 — Correcção: o utilizador técnico «Sistema — Compra Fácil» aparecia no RH (13 Out 2026)

- **2026-10-13 · [BE] · Antonio Mambo** — `fix/rh-sem-utilizador-sistema` — só backend; sem migração nem variáveis
  - **Pedido do utilizador:** a lista de colaboradores do RH mostrava «Sistema — Compra Fácil», com o cargo por traduzir (`cargo.SYSTEM_COMMERCE`).
  - **Causa:** `SYSTEM_COMMERCE` é uma conta técnica (uma por empresa, assina os movimentos de stock do Compra Fácil quando não há funcionário); as consultas de pessoas não a excluíam.
  - fix(backend): novo `shared/utilizadores-tecnicos.ts` (`ROLES_TECNICOS`, `SO_PESSOAS`); aplicado à lista do RH (`HrService.listEmployees`) e ao número de activos do *turnover*, à lista de utilizadores (`PrismaUserRepository.findAll`, também para o Super Admin) e à lista de colaboradores que a Mayra lê. Com testes.

  > **Desvios.** Nenhum. **Fora de âmbito, por verificar:** outras consultas a `user.findMany` (presenças da Mayra, destinatários de notificações) não filtram técnicos; a conta não tem permissões nem sessão, pelo que não deve aparecer lá, mas não se confirmou.
  >
  > **Verificação.** `tsc` limpo e testes dos módulos `hr`, `users`, `ai-copilot` e do filtro. **Não verificado no browser.**
  >
  > **Notas de deploy.** Só backend. Sem migração nem variáveis.

### Fase 57 — Transferências entre armazéns: pedido em massa, stock de origem à vista, movimentos ligados e histórico (13 Out 2026)

- **2026-10-13 · [BE+FE] · Antonio Mambo** — `feat/transferencias-e-clientes-online` — plano em **§4.12** (aprovado em 2026-10-13: «podes manter» — mantêm-se os dois mecanismos de transferência)
  - **Pedido do utilizador:** o ecrã «Nova transferência» levava um só produto e não mostrava o que há na origem; devia listar os produtos em massa com as quantidades existentes, e cada transferência devia ficar nos movimentos de stock como saída (origem) e entrada (destino), com histórico.
  - feat(dados): migração `20261013190000_transferencias_em_massa` — `transferencias_loja.grupoId` e `stock_movements.transferenciaId` (FK `SET NULL`, índice). Aditiva.
  - feat(backend): `TransferenciaEmMassaUseCase` — `POST /transferencias-loja/em-massa` (**tudo ou nada**: devolve todas as linhas recusadas em `erros`, no topo do corpo), `GET /transferencias-loja/armazens/:id/disponivel` (físico, reservado, disponível, cedível e stock no destino; paginado, com pesquisa), `GET/POST …/grupos/:grupoId[/decidir|expedir|receber|cancelar]` (acções de grupo linha a linha, com as falhadas no resultado). `GerirTransferenciaLojaUseCase` passa a **respeitar** o armazém de origem e o de destino escolhidos e liga os movimentos de expedição (OUT) e de recepção (IN) à transferência (`RegisterMovementUseCase` recebe `{ transferenciaId }` fora do DTO público). Histórico: filtros por armazém, produto, grupo, datas e referência, referência `TRF-XXXXXXXX` e nomes dos armazéns; detalhe com os movimentos gerados. Permite mover entre armazéns da **mesma loja**.
  - feat(frontend): `NovaTransferenciaEmMassa` (origem e destino, tabela com pesquisa, selecção em massa e quantidades, cesto que não se perde ao mudar de página, erros marcados nas linhas), `DetalheDoPedidoEmMassa`, histórico com filtros, movimentos no detalhe, e, no separador Movimentos do stock, «Transferência TRF-… → destino / ← origem» com ligação.

  > **Desvios ao plano.** (1) A referência deriva-se do `grupoId` (8 caracteres), **sem** coluna `referencia` nem contador. (2) A **reserva** continua a fazer-se na aprovação, com revalidação — não no pedido. (3) **Transferência directa (D6) não feita** (era opcional). (4) Saiu o pedido de um só produto (modal, hook e `solicitar` da API): o pedido em massa cobre-o e era o único consumidor; o endpoint `POST /transferencias-loja` mantém-se (as necessidades usam-no). (5) Receber um grupo recebe o expedido; uma divergência por linha regista-se na lista, na linha.
  >
  > **Verificação.** Backend: `nest build` limpo, **253 suites / 3767 testes**. Frontend: `tsc -b` limpo, **344 testes**. **Não verificado no browser nem com dados reais.**
  >
  > **Notas de deploy.** Backend primeiro (migração aditiva no arranque), depois frontend. Sem variáveis.

### Fase 58 — Clientes online no CRM e pedidos online com os dados completos de quem pede (13 Out 2026)

- **2026-10-13 · [BE+FE] · Antonio Mambo** — `feat/transferencias-e-clientes-online` — plano em **§4.13** (aprovado em 2026-10-13 com a resposta: **os pedidos mostram os dados actualizados do cliente**)
  - **Pedido do utilizador:** o CRM deve listar toda a informação dos clientes e a lista completa de quem comprou na loja online; o ecrã de pedidos online deve mostrar o máximo de dados de quem pede, e essa informação deve ficar registada.
  - feat(dados): migração `20261013170000_pedido_copia_do_cliente` — `pedidos.clienteNome/Telefone/Email/Nuit`, `enderecoSnapshot` (JSON) e `snapshotAproximado`; *backfill* dos pedidos existentes a partir do cliente e da morada **actuais**, marcados como aproximados.
  - feat(backend): `CriarPedidoUseCase` grava a cópia do que o cliente deu e a morada de entrega (`copiaDoCliente`, `copiaDaMorada`); `GET /clientes` ganha `?origem=ONLINE|BALCAO|AMBOS`, a `origem` de cada cliente, a conta (sem `googleId`) e as compras online (consulta agrupada); `GET /clientes/:id/compras-online` (pedidos, conta e moradas); a fila de pedidos devolve o cliente completo (e-mail, NUIT, conta, historial) e a cópia do pedido.
  - feat(frontend): CRM com filtros «Compraram online / Só balcão / Online e balcão», colunas de origem e compras online, e a secção «Compras na loja online» no detalhe; abre-se do pedido com `/crm?cliente=<id>`. A gaveta do pedido passa a ter o bloco «Quem pede» com os dados **actuais**, o que ficou registado quando difere, a morada completa com contacto e ligação ao mapa, e as compras anteriores; a tabela mostra telefone e morada resumida.

  > **Desvios ao plano.** (1) D1 ajustada pela resposta do utilizador: o ecrã mostra os dados **actuais**, e a cópia do pedido serve de registo e só se destaca quando difere. (2) Não se auditam as visualizações dos dados do cliente (P3 por responder).
  >
  > **Verificação.** Backend: `nest build` limpo e a suite completa a passar (ver Fase 57); frontend: `tsc -b` limpo, **344 testes**. **Não verificado no browser.** O *backfill* **não foi corrido numa base real**.
  >
  > **Notas de deploy.** Backend primeiro; a migração faz *UPDATE*s com junção em `pedidos` (rápidos com o volume actual, mas convém ver a duração com muitos pedidos). Sem variáveis.

### Fase 59 — Vídeo de lançamento no painel esquerdo do login (15 Out 2026)

- **2026-10-15 · [FE] · Antonio Mambo** — `feat/video-boas-vindas-login`
  - **Pedido do utilizador:** converter o vídeo `ControlCore_lancamento_15s.mp4` para WebM, guardá-lo numa pasta dentro de `src/` e usá-lo no lado esquerdo do ecrã de login.
  - feat(frontend): `src/assets/videos/controlcore-lancamento.webm` (VP9, 1280×720, 15 s, **sem áudio**, 1,15 MB; o MP4 original tinha 7,7 MB). `PainelDaMarca` (`features/auth/pages/LoginPage.tsx`) mostra-o inteiro (`object-fit: contain`, cantos redondos) entre a marca e os slides, em *loop*, mudo e `aria-hidden`.
  - **Só monta o `<video>` acima de 960 px** (onde o painel é visível, ver `site.css`) e **não arranca sozinho com `prefers-reduced-motion`** — em telemóvel o ficheiro nem se descarrega.

  > **Desvios.** A primeira versão pôs o vídeo como fundo do painel com `cover`: sendo 16:9 num painel quase quadrado, cortava-o a uma fatia e o texto do próprio vídeo chocava com os slides. Passou a elemento do painel, com `contain`.
  >
  > **Verificação.** `tsc -b` limpo; `oxlint` sem avisos novos; o Vite serve o `.webm` (200, `video/webm`). **Não verificado no browser pelo assistente** (o utilizador viu a primeira versão e pediu a correcção; a segunda foi aprovada para merge sem nova captura).
  >
  > **Notas de deploy.** Só frontend. Sem migrações nem variáveis. O `ffmpeg` (Gyan.FFmpeg) foi instalado na máquina de desenvolvimento só para a conversão e não entra no repositório. O ficheiro entra no *bundle* do Vite (asset com *hash*).

### Fase 60 — Mayra: passos de progresso animados, resposta em stream, menos espera e voz sem persona nem ferramentas (17 Out 2026)

- **2026-10-17 · [BE+FE] · Antonio Mambo** — `feat/mayra-progresso-streaming` (backend `3c8bae3`, frontend `1ea6f0d`)
  - **Pedido do utilizador:** quando se pergunta algo à Mayra (texto ou voz) deve aparecer uma animação moderna do que ela está a fazer — em termos gerais, sem passos técnicos («a consultar dados de stock», «a ler os dados», «a interpretar os resultados») — em vez dos três pontos parados; a Mayra demorava muito a responder; e na voz lia a persona e mostrava as ferramentas que usava.
  - feat(backend): `domain/progresso.ts` — fases (`entender`, `consultar`, `ler`, `interpretar`, `responder`) e `areaDaFerramenta()` (60 ferramentas → `stock`, `vendas`, `financas`, `clientes`, `equipa`, `compras`, `mercado`, `auditoria`, `empresa`); o servidor só envia **códigos**, as frases vivem nas traduções do frontend. Um teste falha se aparecer uma ferramenta nova sem área.
  - feat(backend): `AiCopilotService.chat` aceita `OpcoesChat` (`onProgresso`, `onTexto`, `onTextoDescartado`); com `onTexto` consulta o Gemini em stream (`generateContentStream`) e o texto chega à medida que é escrito; sem ele comporta-se como antes (voz de recurso e `/copilot/chat`).
  - feat(backend): `POST /copilot/chat/stream` (SSE: `progresso`, `texto`, `texto_reiniciar`, `fim`; batimento de 15 s; `X-Accel-Buffering: no`). `JwtStrategy` passa a aceitar também `Authorization: Bearer` (depois do cookie): o stream vai directo ao Fly, onde o cookie da Vercel não segue — o cliente pede um token curto a `/copilot/voice-token`.
  - perf(backend): as ferramentas pedidas na mesma volta correm em paralelo (`Promise.all`); o **título da conversa deixa de ser gerado antes da primeira resposta** (era uma chamada completa ao Gemini; corre agora em paralelo e é esperado só no fim); idioma e gravação da mensagem + histórico em paralelo; `MAYRA_THINKING_LEVEL` opcional (`MINIMAL|LOW|MEDIUM|HIGH`) para encurtar o raciocínio do modelo.
  - fix(voz): no modo nativo (Gemini Live, `responseModalities: ['AUDIO']`) as partes de **texto** são o raciocínio interno do modelo — citam personas e nomes de ferramentas — e o gateway reencaminhava-as como `text_chunk`, que o browser lia em voz alta por cima do áudio. O texto do modo nativo deixa de ser reencaminhado (e o frontend só aceita `text_chunk` no modo de recurso); as tags `[PERSONA: X]` saem do prompt de voz; a persona de voz proíbe nomear personas, áreas internas e ferramentas. O gateway passa a emitir `progresso` (área, nunca o nome da ferramenta nem os argumentos) em vez de `tool_executing`/`tool_executed`.
  - feat(frontend): `streamChatApi` (`copilot.api.ts`) lê o SSE com `lerEventosSse` (`shared/utils/sse.ts`); o `copilotStore` mantém `passos` e uma mensagem `aEmitir` que o texto final substitui, e **recorre ao `/copilot/chat` de sempre** se o stream não estiver disponível; `MayraPensando` (avatar com anel de luz + passos que entram um a um, cada um ≥ 0,9 s, brilho no passo activo, `prefers-reduced-motion` respeitado) substitui os três pontos no chat e, em formato de cartão, no ecrã de voz; cursor a piscar na resposta que está a chegar.

  > **Desvios.** (1) O `JwtStrategy` aceitar `Bearer` alarga a autenticação de toda a API (mesma validação, mesmo segredo): foi o preço de o stream ir directo ao Fly sem cookie. (2) Na voz nativa só há passos quando a Mayra usa uma ferramenta; numa pergunta que responde sem consultar nada não há feedback (activar `inputAudioTranscription` do Gemini Live resolveria, mas altera a sessão de voz — **por decidir**). (3) A causa de o frontend não ser publicado pela Vercel foi o trailer `Co-Authored-By: Claude` dos commits (ver notas).
  >
  > **Verificação.** Backend: suite completa **3778 testes** a passar (`tsc --noEmit` só acusa erros antigos em `notificacao/*.spec.ts`); frontend: `tsc -b` limpo, `vite build` limpo, **354 testes** (inclui `sse.test.ts` e `copilotStore.test.ts`). **Não verificado com o Gemini real nem com o áudio da voz**, e o SSE **não foi confirmado atrás do proxy do Fly** — testar uma pergunta de texto e uma de voz (nativa e de recurso) depois do deploy.
  >
  > **Notas de deploy.** Backend primeiro (o frontend novo recorre ao `/chat` se o stream não existir). `MAYRA_THINKING_LEVEL` é opcional (`fly secrets set`; vazio = padrão do modelo; afinar observando a escolha de ferramentas). **`VITE_SOCKET_URL=https://srg-controlcore-api.fly.dev` tem de estar na Vercel** (entra no *bundle* no build: redeploy), o mesmo valor que a voz já exige. **No frontend, os commits não levam `Co-Authored-By`:** com o trailer a Vercel não criou deploy; um commit vazio sem ele (`9476370`) desbloqueou-o. O `origin` do frontend passou a SSH (`git@github.com-trabalho:srgitdep/ControleCore_FrontEnd.git`), igual ao backend — o HTTPS caía na credencial errada.

### Fase 61 — Português europeu nas traduções (17 Out 2026)

- **2026-10-17 · [FE] · Antonio Mambo** — `fix/portugues-europeu`
  - **Pedido do utilizador:** percorrer as telas do sistema e substituir o português brasileiro por europeu.
  - fix(i18n): 152 valores em 20 ficheiros de `src/locales/pt/` — vocabulário (`estoque`→`stock`, `cadastro/cadastrar`→`registo/registar`, `registro`→`registo`, `você` reescrito, «faça login»→«inicie sessão») e a grafia anterior ao Acordo que o resto do projecto já usava (`acção`, `activo`, `actualizar`, `projecto`, `seleccionar`, `excepção`, `factura/facturação`). **Só valores; as chaves e a formatação dos ficheiros não mudaram.**
  - O texto visível passa todo por `t('chave')`: nos componentes só havia identificadores e chaves (`isActive`, `tab_estoque`), que não se tocam.

  > **Deixado como está, de propósito.** `senha` (47 ocorrências; muito usada em Moçambique), `login` como nome, `frete`, `ticket médio` e a voz `pt-BR` de recurso da síntese de voz (`idioma.ts`).
  >
  > **Por fazer.** O **backend** (≈130 ocorrências de «usuário», «estoque», «cadastro»… em mensagens de erro, e-mails — `email.templates.ts` — e descrições das ferramentas da Mayra; estas últimas exigem cuidado porque mexem no que o modelo lê). **Não revisto no ecrã.**
  >
  > **Verificação.** JSON válido em todos os ficheiros; **354 testes** do frontend a passar.
  >
  > **Notas de deploy.** Só frontend; sem migrações nem variáveis.

### Fase 62 — Mandarim (`zh`) no Multilíngua (20 Out 2026)

- **2026-10-20 · [BE] · Antonio Mambo** — `feat/multilingua-mandarim`
  - **Pedido do utilizador:** acrescentar o mandarim às línguas do sistema (plano §4.14).
  - docs(plano): grava o plano 4.14 do mandarim e a fase 60
  - feat(i18n): mandarim (zh) no servidor — catálogos, e-mails, Mayra e análises. `IDIOMAS_SUPORTADOS` com `zh` e fallback `'zh-*'`; catálogos `erros` (667 mensagens), `validacao` e `notificacoes` em `src/i18n/zh`; os seis modelos de e-mail com versão por língua ganham a versão em mandarim; prompt da Mayra (texto e voz), personas e as duas análises assíncronas passam de ternários `idioma === 'en'` a `Record<Idioma, …>` (um ternário deixava uma língua nova cair em português **sem erro**); `codigos-de-erro.spec.ts` compara agora também os `{marcadores}`.
- **2026-10-20 · [FE] · Antonio Mambo** — `feat/multilingua-mandarim`
  - docs(plano): grava o plano 4.14 do mandarim e a fase 60
  - feat(i18n): mandarim (zh) na interface — catálogo, voz, moeda e carregamento sob pedido. 37 namespaces em `src/locales/zh`, num chunk próprio (`src/i18n/zh.ts`, 241 KB / 87 KB comprimido) que só se descarrega quando alguém usa `zh`; `mudarIdioma`/`carregarIdioma` fazem a língua só mudar depois de o catálogo chegar, e o `main.tsx` espera por ele quando o browser já está em chinês; `formatMoeda` com tabela por língua (`MT 1,234.50`); locale `zh-CN`, `<html lang="zh-CN">`, tipos de letra do sistema para chinês; selector «中文»; voz da Mayra (`detectarIdioma`, `expandirParaFala`, reconhecimento e síntese em `pt-PT`/`en-US`/`zh-CN`); teste de paridade com o plural do mandarim (só `other`) e as `{{variáveis}}`.

  > **Desvios ao plano.** (1) O botão «ouvir» da Mayra (`MessageBubble`) e o reconhecimento do primeiro turno deixaram de estar fixos em `pt-PT` e seguem a língua — o que muda também o inglês, para melhor. (2) O português é o recurso final do catálogo `zh`, como no inglês. (3) Chave nova `idioma.erro_ao_carregar` em `comum` (pt/en/zh) para a falha de descarregamento. (4) **Numeração:** a fase foi planeada como 60, mas as Fases 60 e 61 (Mayra em stream, português europeu) foram publicadas por outra sessão antes do push; o mandarim passou a **Fase 62**, e os commits `docs(plano): grava o plano 4.14…` ainda dizem «fase 60». (5) Na integração com essas fases, o teste de paridade apanhou as 14 chaves novas `copiloto.progresso.*` (passos de progresso da Mayra), que ficaram traduzidas; o `ai-copilot-prompt.service.spec.ts` e os imports de `useGeminiVoice.ts` juntaram o trabalho das duas sessões.
  >
  > **Assunções do plano (A1–A4)** mantidas: só chinês simplificado; âmbito completo; moeda `MT 1,234.50`; tradução de Claude publicada para rever depois.
  >
  > **Verificação.** Backend: `tsc` do build limpo e a suite de `src/shared` a passar (748 testes), mais os novos de e-mails em mandarim e do prompt da Mayra; os 10 erros de `tsc` em `avisos-da-aplicacao.service.spec.ts` **já existem em `main`**. Frontend: `tsc -b` limpo, `vite build` ok, **476 testes**. **Revisão do chinês** indicada como feita pelo utilizador em 2026-10-20 (sem alterações ao texto). **Não verificado:** a voz da Mayra em mandarim com um microfone, e os ecrãs no browser.
  >
  > **Notas de deploy.** Sem migrações (`idioma` é texto na base de dados) e sem variáveis novas. Backend primeiro; o frontend acrescenta um chunk `zh-*.js` ao `dist`. Os e-mails de recuperação de senha e de relatório de inventário continuam só em português (já eram), e o rodapé de todos os e-mails está em português.

### Fase 63 — Rebrand: o sistema passa a chamar-se CoreBusiness (23 Out 2026)

- **2026-10-23 · [BE] · Antonio Mambo** — `chore/rebrand-corebusiness`
  - **Pedido do utilizador:** o nome do sistema muda de «ControlCore» para «CoreBusiness»; enquadrar o sistema no nome novo.
  - chore(marca): o sistema passa a chamar-se CoreBusiness. Todos os modelos de e-mail (pt/en/zh) e o remetente «CoreBusiness Support»; personas e prompts da Mayra (texto, voz, análise de excepções do inventário e de necessidades); título do Swagger «CoreBusiness API»; nome de reserva da plataforma no registo de estafeta, da organização no login e da empresa no recibo; criador do Excel exportado; mensagem do teste de webhook; `README.md`. A importação do catálogo do fornecedor reconhece o cabeçalho «codigo corebusiness» **além** de «codigo controlcore», para não partir os ficheiros que já existem.
- **2026-10-23 · [FE] · Antonio Mambo** — `chore/rebrand-corebusiness`
  - chore(marca): o sistema passa a chamar-se CoreBusiness. Todos os textos visíveis em `src/locales/{pt,en,zh}` (site, login, adesão, preços, mercado, portal, POS, estafeta, Mayra); `MARCA.NOME_DESTAQUE` passa a «Business», e o site escreve «Core**Business**»; título da página, Sidebar, Header, mercado, registo do estafeta e manifesto da PWA; monograma «CC» → «CB»; o favicon (que ainda era o logótipo do Vite) passa a ser o cubo da marca; `README.md` e `.env.example`.

  > **Decisões do utilizador.** Grafia **CoreBusiness** (o pedido escrevia «CoreBussiness»; confirmado o inglês correcto). **Sem «SRG»** no nome do produto; «SRG» fica onde designa a empresa dona (© SRG, «Super Administrador (SRG)», `itdep@srg.co.mz`). Âmbito: texto visível no frontend e no backend.
  >
  > **Ficam com «controlcore», de propósito** — nenhum é visto pelo utilizador final, e mudá-los parte coisas: `srg-controlcore-api.fly.dev` e o projecto Vercel; cabeçalhos `X-ControlCore-*` dos webhooks (os receptores validam-nos); audiências JWT `controlcore-*` (mudar termina as sessões activas); chaves `controlcore.*` do `localStorage`; `userAgent: 'ControleCore'` da auditoria; nomes dos repositórios e do `package.json`; comentários no código; o remetente de reserva `support@controlcore.com` (só sem `SMTP_USER`).
  >
  > **Verificação.** Backend: `nest build` limpo; suites de `auth`, `entrega`, `fornecedor`, `ai-copilot` e `utils` a passar (85 suites, 1233 testes). Frontend: `tsc -b` e `vite build` limpos, **486 testes**. **Não verificado:** os ecrãs no browser e um e-mail real.
  >
  > **Notas de deploy.** Sem migrações e sem variáveis novas. Backend primeiro (e-mails e Mayra mudam com ele), frontend depois.

### Fase 64 — Super Admins: criar a partir do painel da plataforma (26 Out 2026)

- **2026-10-26 · [BE] · Antonio Mambo** — `feat/superadmin-adicionar-superadmin`
  - **Pedido do utilizador:** criar uma conta Super Admin e ter, no painel do Super Admin, a opção de adicionar outro.
  - feat(users): `GET` e `POST /super-admins` (`SuperAdminsController`), com `RolesGuard` + `@Roles(SUPER_ADMIN)` — sem o bypass que o `PermissoesGuard` dá ao ADMIN de tenant — e `@Permissao('GERIR_SUPER_ADMINS')` declarada. `CriarSuperAdminUseCase`: só nome e e-mail no DTO; código `SA###` em série e senha de 12 caracteres `base64url` gerados pelo servidor (`src/shared/super-admin.ts`); conta sem empresa; e-mail de boas-vindas e a senha devolvida **uma vez** na resposta, com `emailEnviado`. Script `npm run super-admin:criar -- --email … --nome … [--aplicar]` para criar a conta sem painel nem SMTP (simula por omissão; recusa e-mail existente).
- **2026-10-26 · [FE] · Antonio Mambo** — `feat/superadmin-adicionar-superadmin`
  - feat(dashboard): cartão «Super Administradores» no painel da plataforma (`SuperAdminsCard`: lista, carregamento, erro, vazio) e diálogo «Adicionar Super Admin» (`NovoSuperAdminDialog`) que mostra o código e a senha uma só vez, com cópia e aviso quando o e-mail falhou; traduções pt/en/zh em `painel.json`.

  > **Conta criada.** `tonymambo89@gmail.com` → `SA003`, pelo script, na base de produção. O e-mail pedido primeiro (`antonio.mambo002@gmail.com`) já é o único ADMIN da SHOPRITE (`A8156`); por decisão do utilizador não foi promovido, e usou-se outro e-mail.
  >
  > **Verificação.** Backend: `nest build` limpo; 27 testes de `users` e `shared/super-admin` a passar (os erros de `tsc` em `avisos-da-aplicacao.service.spec.ts` já existiam em `main`). Frontend: `tsc -b` e `vite build` limpos, oxlint limpo, **486 testes**. **Não verificado:** o diálogo num browser e o e-mail de boas-vindas real.
  >
  > **Notas de deploy.** Sem migrações e sem variáveis novas. Backend primeiro (a rota nova), frontend depois.
### Fase 65 — Super Admin S0: fechar os furos de autorização (26 Out 2026)

- **2026-10-26 · [BE] · Antonio Mambo** — `fix/superadmin-s0-furos-autorizacao`
  - **Pedido do utilizador:** analisar o poder do Super Admin e planear melhorias (plano §4.15, aprovado em 2026-10-26); a S0 primeiro, por ser uma falha de segurança activa.
  - fix(autorizacao): as rotas da plataforma passam a `RolesGuard` + `@Roles(SUPER_ADMIN)` — `GET /empresas`, `GET /empresas/:id` (novo: detalhes com utilizadores sem campos secretos, assinaturas e lojas), `PATCH /empresas/:id/status`, `DELETE /empresas/:id`, `POST /empresas/onboarding` (deixa de ser `@Public()`), a escrita de `/modulos`, `/relatorios/dashboard/sistema` e `/relatorios/procura-online/sistema`. `PATCH /empresas/:id` e `/:id/branding`: o ADMIN só na sua empresa e nunca o `isActive` (`src/shared/acesso-empresa.ts`). `POST /users` e `PATCH /users/:id`: quem não é Super Admin não atribui `SUPER_ADMIN` nem roles técnicos, nem muda o `empresaId` (`src/shared/roles-reservados.ts`). Códigos de erro `empresa.outra_empresa`, `empresa.estado_so_plataforma` e `users.utilizador.role_reservado` em pt/en/zh.
- **2026-10-26 · [FE] · Antonio Mambo** — `fix/superadmin-s0-furos-autorizacao`
  - fix(empresas): o tipo `EmpresaDetails` corresponde ao `GET /empresas/:id` (`valorTotal` é texto, morada pode ser nula).

  > **Desvios ao plano.** Os roles técnicos (`SYSTEM_COMMERCE`) também ficaram reservados — o mesmo furo. `GET /empresas/modulos/catalogo` ficou como estava: só as Adesões o usam e os preços são públicos. O Prettier reformatou código antigo de `consulta-procura.controller.ts`.
  >
  > **Verificação.** Backend: `nest build` limpo; suíte completa a passar; specs novos `autoridade-da-plataforma.spec.ts` (metadados das rotas da plataforma), `acesso-empresa.spec.ts`, `roles-reservados.spec.ts`, `update-empresa.use-case.spec.ts`. Frontend: `tsc -b` e `vite build` limpos, testes a passar. **Não verificado:** os 403 com um ADMIN real e o modal de detalhes no browser. **Do utilizador:** trocar a senha do SA001/SA002 se ainda for a do seed.
  >
  > **Notas de deploy.** Sem migrações e sem variáveis novas. Backend primeiro. Quem dependesse do `POST /empresas/onboarding` sem sessão deixa de conseguir — a entrada pública é `POST /adesoes`.
### Fase 66 — Super Admin S1: contas seguras e MFA (26 Out 2026)

- **2026-10-26 · [BE] · Antonio Mambo** — `feat/superadmin-s1-contas-seguras`
  - feat(auth): MFA por TOTP obrigatório para o Super Admin (`otplib`; segredo cifrado com AES-256-GCM em `mfaSegredoEncriptado`; `MFA_CHAVE_CIFRA` dá por HKDF a chave de cifra e a de assinatura). Depois da senha o login devolve `mfa: { etapa, desafio }` em vez da sessão — desafio de 5 min assinado com a chave do MFA e audiência própria, que o `JwtStrategy` nunca aceita. `POST /auth/mfa/configurar` (QR com `qrcode`; reaproveita o segredo pendente) e `POST /auth/mfa/verificar` (emite a sessão e liga o MFA na primeira vez). Cinco códigos errados bloqueiam 15 min (`tentativasLoginFalhadas`/`bloqueadoAte`, na base de dados). Sem a chave, o Super Admin não entra (503). `PATCH /super-admins/:id/estado`, `POST :id/repor-senha` e `POST :id/repor-mfa`, nunca sobre a própria conta nem deixando a plataforma sem nenhum activo (`SELECT … FOR UPDATE`). `PATCH /users/:id/status` passa a filtrar pela empresa de quem pede e recusa Super Admins. Script `npm run super-admin:repor-mfa`.
  - feat(auth): interruptor `MFA_ACTIVO` (pedido do utilizador durante a fase) — `false`/`0` desliga o segundo passo para todos e dispensa a chave; em falta ou com outro valor, ligado.
- **2026-10-26 · [FE] · Antonio Mambo** — `feat/superadmin-s1-contas-seguras`
  - feat(auth): passo do código no login (`PassoMfa` em `LoginPage.tsx`: QR com a chave em texto, ou só o código); o axios trata `/auth/mfa/*` como o login. Cartão «Super Administradores» com o estado do MFA e as acções por linha (`AccaoSuperAdminDialog`); credenciais em `CredenciaisSuperAdmin` (criação e reposição); traduções pt/en/zh.

  > **Desvios ao plano.** (1) `PATCH /users/:id/status` não filtrava por empresa — o ADMIN de qualquer empresa desactivava utilizadores de outra e Super Admins; corrigido aqui. (2) O `ThrottlerGuard` não está registado: nenhum `@Throttle` do projecto limita pedidos (item novo no backlog); o MFA tem o limite na base de dados e não depende dele. (3) O interruptor `MFA_ACTIVO`, pedido durante a fase, por variável de ambiente (escolha do utilizador).
  >
  > **Verificação.** Backend: `nest build` limpo; suíte completa a passar (267 suites, 3885 testes antes do interruptor; `auth` e `shared` de novo depois, 855). Frontend: `tsc -b`, `vite build` e oxlint limpos, 486 testes. **Não verificado:** o QR lido por uma aplicação real e as acções do cartão no browser.
  >
  > **Notas de deploy.** Sem migrações (as colunas do MFA já existiam). Duas variáveis novas no backend, `MFA_CHAVE_CIFRA` e `MFA_ACTIVO=true`, deixadas em *staged* nos `fly secrets` antes do merge, com autorização do utilizador; entram no deploy. Dependências novas: `otplib` 12.0.1, `qrcode` 1.5.4, `@types/qrcode`. Backend primeiro. No primeiro login depois do deploy, cada Super Admin configura o MFA.
### Fase 67 — Super Admin S2a: gestão manual das assinaturas (26 Out 2026)

- **2026-10-26 · [BE] · Antonio Mambo** — `feat/superadmin-s2a-assinaturas`
  - **Pedido do utilizador:** implementar a S2 do plano §4.15 («podes implementar»), dividida em S2a (gestão manual) e S2b (expiração automática, depois do relatório).
  - feat(assinatura): módulo `assinatura`, rotas da plataforma com `RolesGuard`. `GET /plataforma/empresas/:id/assinatura` (a actual: a mais recente não cancelada; com módulos, pagamentos, `fimDoAcesso` e `situacao`). `PATCH …/assinatura` (módulos com preço acordado — substitui a lista —, ciclo, valor, desconto, `dataFim`, `trialAte`, renovação, estado `ATIVA`/`SUSPENSA`/`CANCELADA`; motivo obrigatório; sem valor explícito, o valor é a soma dos preços). `POST …/assinatura/pagamentos` (pagamento recebido por fora: `PAGO`, estende um ciclo a contar do fim actual ou de hoje, repõe `ATIVA` um trial, atraso ou expiração; uma suspensão fica). `GET /plataforma/assinaturas/relatorio-expiracao` (quem ficaria sem acesso se as datas contassem, por empresa, pela assinatura que acaba mais tarde). Linha bloqueada com `SELECT … FOR UPDATE`. Regras de datas puras em `domain/regras-assinatura.ts`. Auditoria com o motivo por `audit.plataforma.event` (listener novo), na auditoria da empresa.
- **2026-10-26 · [FE] · Antonio Mambo** — `feat/superadmin-s2a-assinaturas`
  - feat(empresas): «Gerir assinatura» nos detalhes da empresa (`GerirAssinaturaModal`: resumo, alterar com motivo, pagamentos) e «Relatório de expiração» na página Empresas (`RelatorioExpiracaoModal`, com atalho para gerir cada empresa); traduções pt/en/zh.

  > **Decisões assumidas** (recomendações aceites com o «podes implementar»): P6 — um pagamento estende a assinatura um ciclo; P8 — sem facturação. P2, P5 e P7 ficam para a S2b.
  >
  > **Achados fora do âmbito** (backlog): `audit.adesao.event` sem listener; `getModulosAtivos` procura o estado inexistente `ACTIVE`. Antes da fase, 6 ficheiros do backend apagados (só bytes nulos) pela queda da sessão anterior foram repostos dos commits, e a referência `main` do frontend, corrompida da mesma forma, reposta pelo reflog — sem perda; a produção não foi afectada.
  >
  > **Verificação.** Backend: `nest build` limpo; 270 suites, 3922 testes. Frontend: `tsc -b`, `vite build` e oxlint limpos, 486 testes. **Não verificado:** os dois modais num browser e uma alteração real de módulos a reflectir-se no acesso da empresa.
  >
  > **Notas de deploy.** Sem migrações (os campos já existiam) e sem variáveis novas. Backend primeiro.
### Fase 68 — Super Admin S2b: expiração automática das assinaturas (27 Out 2026)

- **2026-10-27 · [BE] · Antonio Mambo** — `feat/superadmin-s2b-expiracao`
  - **Pedido do utilizador:** a S2b do plano §4.15, com as decisões de 26/10/2026 — P2: tolerância com aviso, depois **bloqueio total**; P5: o POS também, com o aviso durante a tolerância; P7: **30 dias** de graça para as vencidas no dia em que se liga; um e-mail aos ADMIN **7 dias antes** do fim. Durante a fase, o utilizador pediu também: corte das ligações em tempo real, e-mails de suspensão e de reactivação, e o estado do interruptor no relatório.
  - feat(assinatura): interruptor `EXPIRACAO_ASSINATURAS_ACTIVA`, **desligado por omissão** (só `true`/`1`). `ExpirarAssinaturasTask` (02:30, Maputo): `TRIAL` com o fim + tolerância passados → `EXPIRADA`; `ATIVA` → `EM_ATRASO` → `SUSPENSA`; `updateMany` condicional ao estado (várias máquinas do Fly), auditado; aviso dos 7 dias uma vez por fim (coluna nova `avisoExpiracaoPara`, migração `20261026120000`). Bloqueio total no `JwtAuthGuard` (403 `auth.guard.assinatura_bloqueada`; só o `commerce` usava `@ModuloNecessario`), salvo rotas `@PermitidoComAssinaturaBloqueada()` (`/auth/eu`, idioma, logout, `/assinatura/minha`). Estados com acesso partilhados (`src/shared/acesso-assinatura.ts`, `EM_ATRASO` incluído) no `ModuloAccessGuard` e no Compra Fácil. `GET /assinatura/minha`. Script `npm run assinaturas:periodo-graca`. Templates de e-mail novos (pt/en/zh): fim próximo, prazo de graça, suspensão, reactivação.
  - feat(assinatura): os três gateways de WebSocket (eventos, entregas, voz da Mayra) recusam a ligação de uma empresa bloqueada e cortam as abertas no evento `assinatura.bloqueio_mudou`; `NotificarBloqueioService` emite-o e manda o e-mail de suspensão ou reactivação **só nas transições** (tarefa, alteração no painel, pagamento); o relatório de expiração devolve `expiracaoActiva`.
- **2026-10-27 · [FE] · Antonio Mambo** — `feat/superadmin-s2b-expiracao`
  - feat(assinatura): feature `assinatura` — faixa no topo do ERP e do POS (`AvisoAssinatura`) antes do fim e durante a tolerância; ecrã «Acesso suspenso» (`AssinaturaBloqueada`) em vez da aplicação; o axios lança `corebusiness:assinatura-bloqueada` num 403 com esse código; o relatório mostra se o interruptor está ligado; namespace `assinatura` em pt/en/zh.

  > **Desvios ao plano.** (1) O trial também tem os 7 dias de tolerância antes de expirar, coerente com P2 — o relatório da S2a passou a contar assim. (2) Uma empresa **sem assinatura nenhuma** não é bloqueada (contas internas, empresas antigas): fica no relatório para se tratar à mão. (3) `CANCELADA` também bloqueia, como `EXPIRADA` e `SUSPENSA`. (4) O spec do MFA ganhou 20 s de limite: falhou uma vez por tempo com a máquina carregada (gerar o QR disputa CPU).
  >
  > **Verificação.** Backend: `nest build` limpo; suíte completa a passar. Frontend: `tsc -b`, `vite build` e oxlint limpos; testes a passar. O frontend não tem infra-estrutura de testes de componentes — a decisão do que mostrar é do backend (`avisoParaAEmpresa`, `MinhaAssinaturaUseCase`), testada lá. **Não verificado:** a faixa e o ecrã de bloqueio num browser, o corte de um WebSocket real, e o script e a tarefa contra dados reais.
  >
  > **Notas de deploy.** Migração aditiva `20261026120000_assinatura_aviso_expiracao` (corre no arranque do contentor). Variável nova `EXPIRACAO_ASSINATURAS_ACTIVA` (sem ela, desligada — nada muda). Backend primeiro. **Ordem para ligar:** relatório no painel → `npm run assinaturas:periodo-graca -- --dias 30 --aplicar` → `fly secrets set EXPIRACAO_ASSINATURAS_ACTIVA=true`.
### Fase 69 — Limite de pedidos e auditoria das adesões (27 Out 2026)

- **2026-10-27 · [BE] · Antonio Mambo** — `fix/limite-de-pedidos-e-auditoria`
  - **Pedido do utilizador:** seguir a ordem recomendada — depois da S2b, os três itens do backlog encontrados nas Fases 66 e 67.
  - fix(seguranca): `LimiteDePedidosGuard` (o `ThrottlerGuard`) passa a `APP_GUARD` — os `@Throttle` do projecto nunca tinham valido. Conta pelo IP real (`src/shared/ip-do-cliente.ts`: primeiro do `X-Forwarded-For`, que a Vercel escreve; senão `Fly-Client-IP`; senão `req.ip`): por `req.ip`, todos os clientes contavam como o proxy, e o limite da adesão (5/h) bloqueava o país inteiro. Limite global de 20/min (impraticável) para **300/min**; limites próprios no login e no entrar (20/min), MFA (10/min), recuperar senha (5 por 15 min) e redefinir senha (10 por 15 min); `/health` sem limite. **Bloqueio por conta:** 10 senhas erradas seguidas → 15 min (`tentativasLoginFalhadas`/`bloqueadoAte`), 429 `auth.conta_bloqueada`; o contador soma senha e código do MFA e só volta a zero quando a sessão sai. A auditoria passa a gravar o IP real. O `AuditLogListener` escuta `audit.adesao.event`. `GET /empresas/modulos/meus` procurava o estado inexistente `ACTIVE`.

  > **Desvio ao plano.** O bloqueio por conta não estava no item do backlog: o `X-Forwarded-For` de quem fala directamente com o Fly é falsificável, e só o limite por IP não fechava o ataque de senhas que motivou o item.
  >
  > **Efeito em produção.** Os `@Throttle` que já existiam passam a valer pela primeira vez (catálogo público 60/min, mercado 30–60/min, registos públicos 5/h, etc.), agora por cliente. A contagem é em memória, por máquina: com mais de uma máquina no Fly, passar a Redis.
  >
  > **Verificação.** `nest build` limpo; 278 suites, 3972 testes. Specs novos: `ip-do-cliente.spec.ts`, `limite-de-pedidos.guard.spec.ts`; bloqueio por conta em `login.use-case.spec.ts`. **Não verificado:** o `X-Forwarded-For` real que chega ao Fly pela Vercel (confirmar nos registos que o IP da auditoria é o do cliente).
  >
  > **Notas de deploy.** Sem migrações e sem variáveis novas. Só backend (o frontend leva só a cópia do plano).
### Fase 70 — Super Admin S3: modo suporte (27 Out 2026)

- **2026-10-27 · [BE] · Antonio Mambo** — `feat/superadmin-s3-modo-suporte`
  - **Pedido do utilizador:** a S3 do plano §4.15, a seguir à Fase 69, pela ordem recomendada. P3 decidido: só leitura por omissão, escrita pedida com motivo e visível para a empresa.
  - feat(suporte): tabela `sessoes_suporte` (migração `20261027100000_sessoes_suporte`) e módulo `suporte`. `POST /plataforma/suporte/entrar` (Super Admin; motivo obrigatório; 1 h; fecha a sessão anterior, uma activa de cada vez), `POST /suporte/sair`, `GET /suporte/actual`, `GET /suporte/sessoes` (quem entrou, quando, porquê e se podia escrever; `VER_AUDITORIA`). A sessão vai num cookie HttpOnly `sessaoSuporte` com **só o id**; o `JwtStrategy` aceita-o apenas para um `SUPER_ADMIN` dono de uma sessão aberta, não expirada e de uma empresa activa, e apresenta-o como **`ADMIN` da empresa alvo** (`suporte: { sessaoId, escrita }`). O `JwtAuthGuard` recusa `POST`/`PUT`/`PATCH`/`DELETE` em suporte sem escrita (403 `suporte.so_leitura`), salvo `@PermitidoEmSuporte()` (logout, idioma, registo de auditoria). A auditoria grava `sessaoId` (coluna que já existia sem uso) e o `userId` do Super Admin verdadeiro; entrar e sair ficam na auditoria **da empresa**.
  - feat(users): `PATCH /users/:id/desbloquear` (`EDITAR_USER`; ADMIN na sua empresa, Super Admin em qualquer) repõe um utilizador bloqueado por tentativas; a lista de utilizadores devolve `bloqueadoAte`.
- **2026-10-27 · [FE] · Antonio Mambo** — `feat/superadmin-s3-modo-suporte`
  - feat(suporte): feature `suporte` — «Entrar em modo suporte» nos detalhes da empresa (motivo e escrita); faixa fixa no topo (`BarraDeSuporte`) com a empresa, o modo, a hora de fim e «Sair»; sincronização com `GET /suporte/actual` de 60 em 60 s (a sessão expira no servidor sem o browser saber); lista «Sessões de suporte» no Histórico do ADMIN. `papelEfectivo`: em suporte o `useAuth()` devolve `ADMIN`. Fora do modo, a Sidebar do Super Admin mostra só as rotas da plataforma. Botão «Desbloquear» no ecrã de utilizadores. Namespace `suporte` em pt/en/zh.

  > **Desvios ao plano.** (1) Em vez de um guarda global novo, a recusa de escrita vive no `JwtAuthGuard`, onde já se decidia o bloqueio por assinatura. (2) A sessão é apresentada como `ADMIN` da empresa e não como `SUPER_ADMIN` com `empresaId`: cerca de 56 ramos «se SUPER_ADMIN, não filtrar por empresa» veriam todas as empresas misturadas. (3) Uma empresa bloqueada por assinatura continua acessível em suporte (é para isso que serve). (4) `/e-commerce` e `/historico` ficam visíveis ao Super Admin fora do modo. (5) «Repor a senha do ADMIN» não ganhou botão no ecrã da empresa: já existe o fluxo de recuperação; o desbloqueio sim.
  >
  > **Verificação.** Backend: 281 suites, 3990 testes. Frontend: `vite build` limpo; 28 ficheiros, 498 testes; oxlint só com os avisos antigos. Specs novos: `jwt.strategy.spec.ts`, `modo-suporte.use-case.spec.ts`, `desbloquear-utilizador.use-case.spec.ts`, o ramo de suporte do `jwt-auth.guard.spec.ts`, `papelEfectivo.test.ts`; `autoridade-da-plataforma.spec.ts` inclui a rota de entrada. **Não verificado:** a faixa, a entrada e a saída num browser, e o cookie `sessaoSuporte` através da Vercel (se a faixa não aparecer depois de entrar, é aí que se procura primeiro). `imagem-documento.spec` falha de vez em quando com a máquina carregada e passa isolado (anterior a esta fase).
  >
  > **Notas de deploy.** Migração aditiva `20261027100000_sessoes_suporte` (uma tabela; corre no arranque do contentor). Sem variáveis novas. **Backend primeiro**, depois frontend.
### Fase 71 — Super Admin S4: painel da plataforma (31 Out 2026)

- **2026-10-31 · [BE] · Antonio Mambo** — `feat/superadmin-s4-painel-plataforma`
  - **Pedido do utilizador:** a S4 do plano §4.15, a seguir à S3.
  - feat(plataforma): `GET /relatorios/dashboard/sistema` devolve, além dos totais, `trialsAExpirar` (TRIAL cujo `trialAte ?? dataFim` cai nos próximos 7 dias), `empresasEmAtraso`, `empresasSuspensas` (`assinaturaBloqueia`; conta empresas, não assinaturas) e `receitaMensalRecorrente` (`src/shared/receita-recorrente.ts`), mais `actividade`: os últimos 15 eventos da plataforma lidos da `audit_logs` (`domain/actividade-da-plataforma.ts`), com o nome da empresa e de quem actuou. Sem tabela nova.
  - feat(auditoria): `GET /auditoria/logs?empresaId=` — só o `SUPER_ADMIN` escolhe a empresa; para os outros (incluindo o Super Admin em modo suporte, que é `ADMIN`) o parâmetro é ignorado.
- **2026-10-31 · [FE] · Antonio Mambo** — `feat/superadmin-s4-painel-plataforma`
  - feat(plataforma): quatro indicadores novos no painel da plataforma, cartão «Actividade recente» e estado de erro com «Tentar novamente»; filtro «Empresa» no Histórico do Super Admin; pt/en/zh.

  > **Desvios ao plano.** (1) Sem tabela de eventos: a actividade lê a auditoria que já existia, e descarta a mutação crua que duplica o evento da plataforma (assinatura e sessão de suporte só contam com `operacao`). (2) `GET /empresas` só é pedido pelo Super Admin no Histórico (`useEmpresas({ activo })`), porque dá 403 aos outros.
  >
  > **Assunções.** `valorTotal` é o valor de **um ciclo** (dividido por 1, 3, 6 ou 12). Se for já mensal, um ciclo anual sai subestimado. Só `ATIVA`, `EM_ATRASO` e `EM_RENOVACAO` contam como receita; o trial não.
  >
  > **Verificação.** Backend: `nest build` limpo; 285 suites, 4011 testes. Frontend: `tsc -b`, `vite build` e 498 testes. Specs novos: `receita-recorrente.spec.ts`, `actividade-da-plataforma.spec.ts`, `prisma-dashboard-sistema.spec.ts`, `auditoria.controller.spec.ts`. **Não verificado:** o painel e o filtro num browser, nem contra dados reais.
  >
  > **Notas de deploy.** Sem migrações e sem variáveis novas. **Backend primeiro**, depois frontend.
### Fase 72 — Primeiro acesso: a senha provisória tem de ser mudada (14 Nov 2026)

- **2026-11-14 · [BE+FE] · Antonio Mambo** — `feat/primeiro-acesso-mudar-senha`
  - **Pedido do utilizador:** quem é criado recebe as credenciais por e-mail; no primeiro login deve ser forçado a mudar a senha recebida. Para isso, um atributo `firstLogin` (data e hora, vazio por omissão): vazio = ainda não fez o primeiro acesso.
  - feat(auth): `users.firstLogin` (`DateTime?`); migração `20261114100000_primeiro_acesso_first_login` — `ADD COLUMN` e **`UPDATE users SET firstLogin = createdAt`**, para ninguém que já exista ser forçado a nada.
  - feat(auth): `JwtStrategy.validate` lê `firstLogin` a cada pedido e põe `mudarSenha: !firstLogin` no utilizador; `JwtAuthGuard` responde **403 `auth.guard.mudar_senha`** a qualquer rota que não esteja marcada com `@PermitidoComSenhaProvisoria()` — só `GET /auth/eu`, `POST /auth/alterar-senha` e `POST /auth/logout`. É a API que impede, e não só o ecrã.
  - feat(auth): `POST /auth/alterar-senha` (`{ senhaActual, novaSenha }`; 10/min por cliente) — `AlterarSenhaUseCase`: confirma a senha actual, recusa uma nova igual à actual (400 `auth.alterar_senha.igual_a_actual`; senha actual errada 401 `auth.alterar_senha.senha_actual_incorrecta`), grava o hash e **preenche `firstLogin` se estiver vazio** (mudar a senha mais tarde mantém a data do primeiro acesso). Audita sem guardar senhas. `emitirSessao` devolve `user.mudarSenha` (`/auth/login`, `/auth/entrar` e o fim do MFA).
  - feat(users): o `reenviar-senha` e o `repor-senha` do Super Admin voltam a pôr `firstLogin` a `null`; o «esqueci-me da senha» (`applySelfPasswordRecovery`, que gera e envia uma senha nova) também; a redefinição por token (`updateUserPassword`, senha escolhida pela pessoa) preenche-o se estiver vazio. Contas novas (`CreateUserUseCase`, onboarding da empresa, Super Admin) nascem com `firstLogin` vazio, sem código novo.
  - feat(frontend): `PrimeiroAcessoPage` (`/primeiro-acesso`, fora do `ProtectedRoute` de propósito — é ele que lá manda quem tem `mudarSenha`); `ProtectedRoute` redirecciona; `alterarSenhaApi`; `useAuthStore.concluirPrimeiroAcesso` / `exigirMudancaDeSenha` (gravam `mudarSenha` no `authUser` do `sessionStorage`); o interceptor do axios dispara `EVENTO_MUDAR_SENHA` num 403 `auth.guard.mudar_senha` (senha reposta a meio da sessão); traduções pt/en/zh (`auth.primeiro_acesso.*`) e os três códigos de erro nos catálogos do backend.

  > **Desvios ao pedido.** (1) **`firstLogin` preenche-se ao mudar a senha, e não no próprio login** (decisão do utilizador, sobre a proposta): preenchido no login, quem entrasse e abandonasse a sessão a meio ficava com a senha provisória válida e já não era forçado no login seguinte. Continua a significar «ainda não completou o primeiro acesso». (2) **Uma reposição por um administrador volta a forçar** (decisão do utilizador): a senha nova também viaja por e-mail. (3) Estafetas, fornecedores e clientes da loja têm contas e logins próprios (outras tabelas) e **não** entram neste fluxo.
  >
  > **Assunções.** Senha mínima de 6 caracteres, como no resto do sistema. O Super Admin em modo suporte não é afectado (o payload do modo suporte não leva `mudarSenha`; a sessão é a do Super Admin verdadeiro, que já passou por aqui).
  >
  > **Verificação.** Backend: suite completa a passar (286 suites, 4028 testes); specs novos: `alterar-senha.use-case.spec.ts`, e acrescentados `jwt-auth.guard.spec.ts`, `jwt.strategy.spec.ts`, `login.use-case.spec.ts`; o `codigos-de-erro.spec.ts` apanhou os códigos que faltavam nos catálogos. Frontend: `tsc -b` e `vite build` limpos, 29 ficheiros e 502 testes (`useAuthStore.primeiroAcesso.test.ts`). **Não verificado no browser nem com um e-mail real**, e o ecrã e o redireccionamento do `ProtectedRoute` só estão cobertos por tipos (o frontend não tem testes de componentes).
  >
  > **Notas de deploy.** **Backend primeiro**, depois frontend. A migração corre no arranque do contentor (`prisma migrate deploy`) e é rápida (uma coluna e um `UPDATE` sem junções). Sem variáveis novas. Num backend antigo com o frontend novo nada parte (o frontend só reage a `mudarSenha`); num backend novo com o frontend antigo, quem tiver a senha provisória recebe 403 em todos os pedidos até o frontend ser publicado — por isso a ordem.

### Fase 73 — Permissões: os recursos que os controladores pedem podem ser dados (18 Nov 2026)

- **2026-11-18 · [BE+FE] · Antonio Mambo** — `fix/permissoes-recursos-reais`
  - **Incidente:** numa empresa nova, um funcionário com o cargo «Utilizador» e depois «Gerente» não conseguia criar produtos («sem permissão»), mesmo com o catálogo marcado na matriz.
  - **Causa:** os controladores pediam `CRIAR_PRODUTO`, `VER_FORNECEDOR`, `VER_ORDENS_COMPRA`…; a matriz gravava `catalogo` e `compras`; `satisfazPermissao` comparava as cinco primeiras letras (`produ` contra `catal`) e nunca coincidia. 47 das 105 permissões pedidas não tinham linha na matriz (38 de empresa; 9 só da plataforma). A cache de 24 h das permissões não era limpa ao mudar o cargo ou o perfil de um utilizador, e o frontend verificava `fornecedor` e `user`, que não existem.
  - fix(permissoes): `src/shared/catalogo-permissoes.ts` — catálogo único (recurso, grupo, acções e os nomes que os controladores usam); o guard resolve o nome por ele, sem radical; `GET /perfis/recursos`; `catalogo-permissoes.spec.ts` falha se um controlador pedir uma permissão que nenhuma linha satisfaz.
  - fix(permissoes): migração `20261118150000_permissoes_recursos_reais` — cria as linhas em falta; copia cada `acção:catalogo` para produtos, categorias, fornecedores, contas bancárias e catálogo de fornecedor, e cada `acção:compras` para as sub-áreas de compras; Administrador com tudo, Gestor com financeiro, Caixa e Armazenista a ver produtos e categorias. O seed cria as permissões a partir do catálogo. Chave da cache de permissões `v3`.
  - fix(users): `UpdateUserUseCase` limpa a cache de permissões quando muda `role` ou `perfilId`.
  - fix(frontend): a matriz lê `GET /perfis/recursos`, agrupada por área, só com as acções de cada recurso, e grava só o que mostra; traduções `pt`/`en`/`zh` (`permissoes.recurso.*`, `permissoes.grupo.*`); `hasPermission` com `fornecedores` e `users`.

  > **Verificação.** Backend: 288 suites, 4043 testes; `nest build` limpo. Frontend: `tsc -b` e `vite build` limpos, 29 ficheiros e 502 testes (paridade incluída). **Ensaiada numa branch Neon com os dados de produção:** antes, o Gerente da empresa do incidente (perfil Gestor) não via nem criava produtos; depois, cria, edita e vê fornecedores, ordens de compra e financeiro; ligações perfil–permissão 312 → 431, nenhuma removida. **Não verificado no browser.**
  >
  > **Fica de fora.** O cargo «Utilizador» continua sem perfil e recusado em tudo, e as empresas continuam sem perfis próprios — Parte 2, na Secção 3 → «Permissões e perfis». O Armazenista de sistema já tinha `catalogo` e `compras` em produção, que passaram para os recursos novos: a rever pela SRG.
  >
  > **Notas de deploy.** **Backend primeiro**: o frontend novo lê `GET /perfis/recursos`, que o backend antigo não tem (a matriz ficaria vazia). No intervalo entre os dois, o frontend antigo ainda mostra «Catálogo»: **não gravar perfis na matriz até o frontend novo estar publicado**, porque a gravação antiga retira os recursos novos ao perfil. A migração corre no arranque do contentor e é rápida (inserções idempotentes). Sem variáveis novas.


### Fase 74 — Permissões, Parte 2: perfis próprios por empresa, e cada empresa decide o que cada perfil faz (19–21 Nov 2026)

- **2026-11-19 · [BE+FE] · Antonio Mambo** — `feat/perfis-por-empresa`
  - **Pedido do utilizador (2026-11-18):** «cada empresa deve poder atribuir qualquer permissão a qualquer perfil».
  - feat(permissoes): P2a — unicidade por empresa: `@@unique([nome, isSystem])` dá lugar a `@@unique([empresaId, nome])`, com um índice único parcial (SQL) para os nomes dos perfis de sistema (`empresaId` nulo); migração `20261118170000_perfis_unicos_por_empresa`; os `findUnique({ nome_isSystem })` (guard, seed, spec) passam a `findFirst`.
  - feat(perfil): P2b — CRUD de perfis da empresa: `POST /perfis` (`nome`, `descricao?`, `copiarDe?`), `PATCH /perfis/:id` e `DELETE /perfis/:id` (409 se algum utilizador o usa, a dizer quantos). Só perfis da própria empresa; `manage:users`; nome repetido na empresa → 409.
  - fix(users): P2c — `CreateUserUseCase` e `UpdateUserUseCase` só aceitam um `perfilId` de sistema ou da própria empresa; `perfilId: null` volta ao perfil do cargo. Corrigiu também um 500 ao criar um utilizador com perfil (`perfilId` ia nos dados e na relação ao mesmo tempo).
  - feat(frontend): P2d — no ecrã de Permissões, criar (com «copiar de»), renomear e apagar perfis próprios; no formulário do funcionário, o cargo e um campo «Perfil de permissões» *(retirado a 21/11, ver abaixo)*. P2e — o menu lateral e as rotas com `ProtectedRoute roles` (Dashboard, Financeiro, RH, E-Commerce, Utilizadores, Permissões) abrem pelo cargo **ou** pela permissão de leitura do recurso; a decisão está em `acessoDaRota.ts` (9 testes).

  > **Verificação (19 Nov).** **Migração ensaiada numa branch Neon com os dados de produção:** aplicou sem erros, os 4 perfis de sistema ficaram intactos (167/95/16/153 permissões, os mesmos utilizadores), o índice `perfis_nome_isSystem_key` deu lugar a `perfis_empresaId_nome_key` mais o parcial `perfis_sistema_nome_key`. Onze casos corridos contra essa base, todos como esperado (duas empresas com um perfil do mesmo nome, cópia das 153 permissões do Gestor, nome repetido → 409, nome de perfil de sistema → 409, perfil de outra empresa → 404, apagar um de sistema → 403, apagar um perfil em uso → 409). Backend: 289 suites, 4065 testes. Frontend: 30 ficheiros, 511 testes. **Não verificado no browser.**

- **2026-11-21 · [BE+FE] · Claude Code** — `feat/permissoes-por-empresa`, `feat/remover-campo-perfil-permissoes`, `fix/login-destino-por-cargo`
  - **Pedido do utilizador:** «o sistema não pode definir de forma global, ou para todas as empresas, as mesmas permissões para os diferentes tipos de utilizadores […] cada administrador ou gerente da empresa tem a liberdade de definir o que cada utilizador faz para a sua empresa». **Sintoma:** empresas que deram ao caixa só o Ponto de Venda viam «não tem permissões para aceder a esta tela», e o POS nem aparecia no menu.
  - **Causas.** (1) Os perfis de sistema eram **uma só linha** (`empresaId` nulo, `isSystem`) partilhada por todas as empresas, escolhida pelo cargo (`perfil-por-cargo.ts`); por isso `AssignPermissionsUseCase` recusava a gravação a quem não era SUPER_ADMIN (403 `perfil.sistema_so_srg`) — certo para esse modelo, errado como produto: nenhuma empresa decidia o que o seu Caixa fazia. (2) O guard dava ao `CASHIER` um acesso fixo ao POS (`VENDER_CAIXA`, `ABRIR_CAIXA`…) **só quando não tinha `perfilId`**: atribuir-lhe um perfil retirava-lhe o POS. (3) O menu «Ponto de Venda» exigia `read:vendas`, mas na matriz «Caixas / POS» e «Vendas» são linhas diferentes. (4) A cache de 24 h não era limpa para quem usa a cópia da empresa pelo cargo.
  - feat(permissoes): os perfis de sistema passam a ser **modelos**. `src/shared/perfil-da-empresa.ts` (`perfilEditavelPelaEmpresa`): na primeira gravação da matriz de um perfil de sistema por uma empresa, copia-se o modelo (mesmo nome, `isSystem: false`, `empresaId`, com as permissões actuais) e grava-se nessa cópia; o SUPER_ADMIN grava no próprio modelo. `carregarPermissoesDoUtilizador` recebe o `empresaId` e, pelo cargo, procura primeiro a cópia da empresa e só depois o modelo — o guard, a auditoria, os destinatários das notificações e o «criar promoção» passam-no. **Sem migração:** quem nunca edita continua no modelo da SRG.
  - fix(permissoes): removido o acesso fixo do `CASHIER` do guard (o acesso vem só do perfil). `PrismaPerfilRepository`: a cache é limpa também a quem usa a cópia pelo cargo (`perfilId` nulo, cargo, **na empresa** da cópia); `findAll` esconde o modelo que a empresa já personalizou (senão apareciam dois «Funcionário / Caixa»); `assignPermissions` devolve o `perfilId` onde gravou.
  - feat(frontend): a matriz deixa de ser só de leitura para quem não é da SRG; o aviso passa a `permissoes.aviso_modelo` («ao guardar, fica uma cópia só da sua empresa», pt/en/zh) e, depois de gravar, o ecrã passa a seleccionar a cópia. `Sidebar`: `permissao` aceita uma lista — o POS abre com `read:vendas` **ou** `read:caixas`.
  - feat(utilizadores): o formulário tem **um só campo**, «Perfil de acesso» (o cargo), com os perfis da matriz — nomes alinhados («Funcionário / Caixa», «Armazenista», «Gestor», «Administrador»). Saem o «Perfil de permissões» e o cargo «Funcionário Geral» (`USER`); o `perfilId` deixa de ser enviado. O Administrador da empresa passa a poder atribuir «Administrador» (o servidor sempre o aceitou — `roles-reservados.ts` só reserva o Super Admin e as contas técnicas —, era o ecrã que o escondia).
  - fix(login): o login e o primeiro acesso mandam para `/`, e `router/destinoDoCargo.ts` (com testes) diz onde cada cargo aterra. Iam todos para `/dashboard`, que só aceita SUPER_ADMIN, ADMIN e MANAGER: o Operador de Caixa via «Sem permissão para aceder a esta página» e só depois era reencaminhado para o POS.
  - fix(testes): `npm test` passa por `scripts/testes.mjs`. No Windows, `d:\…` e `D:\…` são, para o Node, dois módulos `vitest` diferentes; arrancando pela forma minúscula as 31 suites falhavam na primeira linha (`Cannot read properties of undefined (reading 'config')`, nenhum teste a correr). O arranque normaliza a letra da unidade.
  - **Dados (produção):** a única conta com o cargo `USER` — U1268, o funcionário do incidente de 18/11 — passou a `MANAGER`, por `UPDATE` directo, a pedido do utilizador. Já não há utilizadores `USER`.

  > **Decisões do utilizador.** (1) Perfis de sistema como modelos com cópia ao editar — entre esta, copiar já para todas as empresas, e deixar o ADMIN editar o modelo (que mudaria os funcionários de todas as outras). (2) O ADMIN mantém o acesso total: a matriz do «Administrador» é informativa, e o aviso amarelo di-lo. (3) O campo «Perfil de permissões» sai do formulário e, com ele, o cargo «Funcionário Geral»: o cargo (agora «Perfil de acesso») escolhe o perfil, e o que cada perfil pode fazer define-se na matriz.
  >
  > **Fica de fora — a rever.** (a) **Os perfis criados pela empresa em Permissões («Novo perfil») já não têm como ser atribuídos a um funcionário pelo formulário**: o único campo é o cargo, que escolhe um dos perfis de sistema. A API continua a aceitar `perfilId`; o que falta é o ecrã. Foi consequência da decisão (3). (b) O cargo `USER` continua no enum, no DTO (`create-user.dto.ts` usa-o por omissão) e no esquema do formulário (para editar contas antigas); quem for criado pela API sem `role` fica sem perfil e é recusado em tudo. (c) Quem já tinha sessão tem de sair e voltar a entrar: as permissões chegam ao ecrã no login.
  >
  > **Verificação.** Backend: 316 suites, 4343 testes; specs novos `assign-permissions.use-case.spec.ts` (reescrito), `prisma-perfil.repository.spec.ts`, e o do guard passou a provar que o POS do Caixa vem do perfil. Frontend: `tsc -b` e `vite build` limpos, 32 ficheiros e 531 testes (`destinoDoCargo.test.ts`). **Verificado no browser pelo utilizador:** o Operador de Caixa vê e abre o Ponto de Venda; o aviso vermelho que aparecia por cima era o redireccionamento do login, corrigido a seguir.
  >
  > **Notas de deploy.** **Backend primeiro**: um frontend novo a gravar a matriz de um perfil de sistema contra um backend antigo recebe 403. Sem migrações nem variáveis novas. Publicado no Fly a 2026-11-21; a Vercel **não foi confirmada**.

### Fase 75 — «Cobrar IVA» passa a ser respeitado em todos os sítios (21 Nov 2026)

- **2026-11-21 · [BE+FE] · Claude Code** — `fix/toggle-iva`, `fix/cobra-iva-no-pos`, `fix/cobra-iva-no-catalogo-e-pos`, `fix/fiscalidade-legivel-pelo-caixa`
  - **Pedido do utilizador:** o interruptor «Cobrar IVA» (Configurações da Empresa) «não está funcional»; depois, que com o Administrador o POS deixava de cobrar IVA mas com o Operador de Caixa continuava; e por fim uma análise a todos os sítios onde o IVA é usado.
  - **Causa.** `Empresa.cobraIva` gravava bem, mas quase ninguém o lia. Inventário: a venda no servidor (`ProcessarVendaUseCase` — POS, levantamento e despacho) e `CriarPedidoUseCase` já o respeitavam; **não o respeitavam** o total no ecrã do POS (`getTotalIva` somava sempre), o catálogo público (loja, produto e mercado), os favoritos e `ConferirPedidoUseCase` — este refazia o total do pedido com a taxa do produto: o pedido nascia sem imposto, a conferência subia-o acima do que o cliente pagou e o levantamento falhava com «pago insuficiente». O POS lia a empresa por `GET /empresas/minha` (`VER_EMPRESA`): o Administrador tem bypass, o Operador de Caixa levava 403 e o ecrã ficava no valor por omissão (cobra). E o interruptor «saltava para trás»: `useUpdateEmpresa` invalidava a cache sem lá pôr a resposta, e o `useEffect` da página repunha o valor antigo.
  - feat(empresa): `GET /empresas/fiscalidade` → `{ cobraIva }`, **sem `@Permissao`** (qualquer utilizador autenticado; 401 sem token). Só o booleano: decide o preço que o cliente vê e paga, e dar `VER_EMPRESA` ao caixa abriria as Configurações inteiras (NUIT, morada, contactos, módulos). Frontend: `getFiscalidade` → `useFiscalidade` → `POSPage`.
  - fix(commerce): `commerce/domain/iva-da-empresa.ts` (`comIvaDaEmpresa`) zera a taxa **à saída** quando a empresa não cobra; as funções que montam os cartões derivam dela `precoComIva`, `precoOriginalComIva` e `taxaIva`. Aplicado nos três pontos do catálogo (no mercado é **por empresa** — a página mistura várias, numa só consulta), nos favoritos (idem) e na conferência. A taxa **não se apaga do produto**: desliga-se o comportamento, não o dado.
  - fix(pos): `posStore.cobraIva` / `setCobraIva`; `getTotalIva` devolve 0 sem IVA. fix(empresa): `useUpdateEmpresa` põe a resposta na cache antes de invalidar, e a página não se sobrepõe enquanto há gravação a decorrer.
  - **Não é afectado:** o lado da compra (facturas de fornecedor, B2B, requisições) — é o IVA que o *fornecedor* cobra, não o que a empresa cobra aos clientes. O recibo, o financeiro e o caixa lêem o `totalIva` já gravado na venda.

  > **Verificação.** Backend: 319 suites, 4364 testes; specs novos `iva-da-empresa.spec.ts`, `catalogo-publico.iva.spec.ts` (os três pontos de entrada, incluindo duas empresas na mesma página), `fiscalidade.use-case.spec.ts`, e acrescentados os de `conferir-pedido` e `listar-favoritos`. **Teste de mutação:** com o helper a deixar de zerar a taxa, 14 testes falham nos quatro sítios; restaurado, passam. Frontend: 32 ficheiros, 533 testes. **Não verificado de ponta a ponta com o Operador de Caixa**: não havia credenciais para o fazer contra a API ligada à produção; está coberto pelo guard (sem `@Permissao`), pelo 401 sem token e pelos testes.
  >
  > **Fica de fora.** O recibo mostra «IVA 0,00 MT» quando a empresa não cobra (honesto, mas podia esconder-se a linha). O carrinho do Compra Fácil persiste o `precoComIva` de quando o produto foi adicionado; se o IVA mudar entretanto, o checkout detecta a diferença (`totalEsperado`, D7-3) e mostra o total novo para o cliente aceitar — por desenho.
  >
  > **Notas de deploy.** **Backend primeiro**: o POS novo chama `GET /empresas/fiscalidade`, que o backend antigo não tem (404 — o ecrã ficaria a cobrar IVA). Sem migrações nem variáveis novas.

### Fase 76 — O sistema volta a chamar-se ControlCore (21 Nov 2026)

- **2026-11-21 · [BE+FE] · Claude Code** — `claude/dois-projetos-lfvrja`
  - **Pedido do utilizador:** mudar o nome do sistema para ControlCore, «todo ele»; desfaz o nome da Fase 63.
  - chore(marca): CoreBusiness → ControlCore em todo o texto visível — `src/locales/{pt,en,zh}`, `index.html`, PWA do estafeta, e-mails e remetente «ControlCore Support», personas da Mayra, Swagger, emissor do QR do MFA, nome por omissão da organização e da plataforma do estafeta, criador das folhas exportadas. Os «SRG Controle» que a Fase 63 deixou nos e-mails de boas-vindas também passam a ControlCore.
  - chore(marca): identificadores internos `corebusiness:*` (eventos do frontend) e a audiência `corebusiness-desafio-mfa` passam a `controlcore-*`, como os restantes.

  > **Verificação.** Backend: 319 suites, 4364 testes, `nest build` limpo. Frontend: `tsc -b` e `vite build` limpos, 32 ficheiros, 533 testes. **Não verificado no browser.**
  >
  > **Fica com «corebusiness», de propósito.** Os rótulos HKDF `corebusiness-mfa-*` de `src/shared/mfa.ts` (mudá-los torna ilegíveis os segredos MFA gravados — comentário no código) e o alias de importação «Código CoreBusiness». «SRG» continua onde designa a empresa dona.
  >
  > **Notas de deploy.** Backend primeiro. Sem migrações nem variáveis novas. Um desafio MFA emitido antes do deploy deixa de valer (a audiência mudou): quem estiver nesse passo repete o login. As apps de autenticação já configuradas continuam a mostrar «CoreBusiness» até se voltar a ler o QR; os códigos não mudam.

### Fase 77 — Precificação D7-0 e D7-1: piso de preço, promoções sobrepostas, dinheiro decimal e políticas de margem (19 Nov 2026)

> **Registo retroactivo** (2026-11-22), reconstruído do `git log --merges`: as Fases 77 a 83 foram fundidas entre 19 e 21 Nov, antes da Fase 76, mas não tinham entrada nesta secção. A numeração segue a ordem de registo, não a de entrega.

- **2026-11-19 · [BE] · Antonio Mambo** — `feat/precificacao-politicas` (`a3a5b11`)
  - fix(produto): recusa preço de venda abaixo do custo ao criar, editar e na MAYRA (D7-0a, 422 `produto.preco.abaixo_do_custo`).
  - fix(promocao): recusa promoções sobrepostas no mesmo alvo (409 `promocao.sobreposta`) e desempata a leitura pela mais recente (D7-0b); `npm run promocoes:sobrepostas` lista as que já existem.
  - feat(shared): `dinheiro.ts` — aritmética de preços em decimal exacto (D7-0c); levantamento Float → Decimal só em documentação (D7-0d, §4.16 secção 11).
  - feat(precificacao): módulo `precificacao` — políticas de margem por empresa, categoria e produto, os três estados de decisão e simulação (D7-1).
- **2026-11-19 · [FE] · Antonio Mambo** — `feat/precificacao-politicas` (`c13d712`)
  - feat(precificacao): ecrã de Precificação — políticas e simulação.

  > **Verificação.** Detalhe por tarefa em §4.16. Migração da D7-1 verificada numa branch Neon com o schema de produção. Publicada no Fly a 2026-11-19.
  >
  > **Por fazer, do utilizador:** `npm run promocoes:sobrepostas` contra a base de produção e cancelar o que não for para valer. Era para correr **antes** do deploy e **não foi corrido**; até lá, as promoções sobrepostas antigas resolvem-se pelo desempate (a mais recente vence).

### Fase 78 — Precificação D7-2: versões de preço, fila de excepções e MAYRA (19 Nov 2026)

- **2026-11-19 · [BE] · Antonio Mambo** — `feat/precificacao-versoes` (`2b014c8`)
  - feat(precificacao): versões de preço e fila de aprovação; propor um preço concreto, com publicação directa ou fila.
  - feat(produto): o preço de venda passa pela precificação. feat(mayra): o cartão de preço avisa quando o preço vai ficar pendente.
- **2026-11-19 · [FE] · Antonio Mambo** — `feat/precificacao-fila-e-historico` (`6742ae1`)
  - feat(precificacao): fila de excepções e histórico de preço.

  > Publicada no Fly e na Vercel a 2026-11-19, confirmado pelo utilizador. Detalhe em §4.16/D7-2.

### Fase 79 — Precificação D7-3 e D7-4: piso nas promoções, preço alterado no checkout, reprecificação por custo (19–21 Nov 2026)

- **2026-11-19 · [BE] · Antonio Mambo** — `feat/pedidos-cliente` (`e7613d6`)
  - feat(precificacao): piso da política nas promoções (D7-3, parte 1). feat(commerce): aceite do preço no checkout — `totalEsperado` opcional em `CriarPedidoDto` (D7-3, parte 2). *Entraram em `main` por este ramo, não por `feat/precificacao-checkout`.*
- **2026-11-21 · [BE] · Antonio Mambo** — `feat/precificacao-checkout` (`bca911d`)
  - feat(precificacao): reprecificação por custo, erosão de margem e simulação em lote (D7-4) — propostas, nunca publicação directa.
- **2026-11-21 · [FE] · Antonio Mambo** — `feat/pedidos-cliente` (`52e2b03`), `feat/precificacao-reprecificacao-custo` (`607da8c`)
  - feat(compra-facil): aceite do preço no checkout (D7-3). feat(precificacao): reprecificação por custo e simulação em lote (D7-4).

  > Fecha o primeiro âmbito da DT-07 (D7-0 a D7-4). O que ficou para depois está em Secção 3 → «Precificação (DT-07)» → «Mais tarde».

### Fase 80 — Imagens de produto: upload, conversão WebP e imagem em todos os ecrãs (19 Nov 2026)

- **2026-11-19 · [BE] · Antonio Mambo** — `fix/upload-imagem-produto-main`, `fix/stock-imagem-produto`, `fix/imagem-produto-restantes`, `feat/webp-todos-uploads`, `refactor/estafeta-usa-imagem-webp`
  - fix(produto): a lista devolve a imagem principal com URL assinado. fix(stock, imagens): stock, inventário, transferências, necessidades e armazéns mostram a imagem carregada.
  - feat(imagens): `shared/imagem-webp.ts` — valida pelo conteúdo, orienta pelo EXIF, remove metadados e converte para WebP; o upload de produto aceita até 15 MB (o limite de 5 MB recusava as imagens que mais ganham com a conversão). O upload do estafeta passa a usar a mesma conversão.
- **2026-11-19 · [FE] · Antonio Mambo** — `fix/upload-imagem-produto-main`, `fix/pdv-imagem-produto`, `feat/webp-limite-upload`
  - fix(produtos): upload na criação e miniatura na lista; o PDV mostra a imagem da galeria, não só `imagemUrl`; limite de 15 MB.

### Fase 81 — Stock e produtos: retificar quantidade, pedidos de clientes, categoria no produto (19–21 Nov 2026)

- **2026-11-19 · [BE] · Antonio Mambo** — `feat/retificar-quantidade-stock` (`32a5405`), `test/retificar-rota`, `feat/pedidos-cliente` (`e7613d6`)
  - feat(stock): `POST /stock/retificar` — recebe a quantidade certa e o motivo, grava a diferença como ajuste com sinal (sobra ou falta), autor e antes/depois no Audit Log; recusa se o saldo mudou desde que o utilizador o viu.
  - feat(pedidos-cliente): modelo `PedidoCliente` (migração `20261119130000_pedidos_cliente`) — produto que o cliente pede no balcão e a loja não vende; `POST /pedidos-cliente` (loja pela sessão de caixa) e `GET /pedidos-cliente/ranking`.
- **2026-11-19 / 21 · [FE] · Antonio Mambo** — `feat/retificar-quantidade-stock`, `feat/criar-categoria-no-produto`, `feat/pedidos-cliente`
  - feat(stock): retificar a quantidade na edição do produto. feat(produtos): «Nova categoria» ao lado do seletor do formulário. feat(pedidos-cliente): registar produto em falta no PDV e aba em Stock.

### Fase 82 — Armazéns e transferências: preço de venda por loja e dados completos (21 Nov 2026)

- **2026-11-21 · [BE] · Antonio Mambo** — `feat/preco-venda-por-loja` (`b5a24e1`), `feat/transferencia-dados-completos-produto` (`510552a`)
  - feat(armazens): `PrecoVendaLoja` (migração `20261121110000_add_preco_venda_loja`) — preço de venda próprio por loja (não por armazém), com `Produto.precoVenda` como fallback; `PATCH`/`DELETE /armazens/:armazemId/stock/:produtoId/preco-venda`.
  - feat(transferencias): a tabela de «Nova Transferência» devolve custo médio e preço de venda, como a do armazém de destino.
- **2026-11-21 · [FE] · Antonio Mambo** — `feat/preco-venda-por-loja`, `feat/transferencia-dados-completos-produto`, `feat/distinguir-armazens-mesmo-nome`, `fix/invalidar-cache-armazem-stock-transferencia`
  - Editar o preço por loja no detalhe do armazém; tipo de armazém sempre em badge; cache de stock por armazém invalidada depois de transferências.

  > **Furo verificado em 2026-11-22:** o preço por loja não passa por validação nenhuma — aceita preço abaixo do custo e não passa pela política nem pela fila da D7-2. Ver Secção 3 → «Urgente».

### Fase 83 — PDV minimalista, IVA opcional, exportar PDF e correcções (14–21 Nov 2026)

- **2026-11-21 · [BE+FE] · Antonio Mambo** — `feat/iva-opcional-empresa` (`05bc34b` / `f6e0907`)
  - feat(empresa): `Empresa.cobraIva` (migração `20261121100000_empresa_cobra_iva`, por omissão `true`) e ecrã de Configurações da Empresa com o interruptor. Base da Fase 75.
- **2026-11-21 · [FE] · Antonio Mambo** — `feat/pdv-minimalista`, `fix/pdv-remover-metodo-pagamento`, `fix/pdv-checkout-mobile-minimalista`, `fix/pos-valor-pago-tolerancia`, `feat/exportar-listas-pdf`
  - feat(pos): ecrã do PDV minimalista (carrinho em linhas finas, um só pagamento por venda). fix(pos): **remove a selecção de método de pagamento — envia sempre `NUMERARIO`** (ver aviso abaixo). Checkout mobile sem cabeçalho nem «Abrir Sessão». Tolerância de meio cêntimo ao validar o pago, como o backend.
  - feat(listas): `exportarTabelaPDF` e `<BotaoExportarPDF>` partilhados; a lista de Produtos exporta o catálogo inteiro.
- **2026-11-21 · [BE] · Antonio Mambo** — `fix/historico-auditoria-visivel-a-todos` (`eab860b`)
  - fix(auditoria): «o que eu fiz» deixa de exigir `VER_AUDITORIA`; ver o de outros continua a exigir.
- **2026-11-14 / 19 · [BE+FE] · Antonio Mambo** — `fix/permissoes-matriz-completa`, `fix/eventos-entrega-tipo-nos-testes`, `chore/env-example-bucket`
  - Permissões de necessidades e inventário criadas em produção e matriz com modo de leitura para perfis de sistema; tipagem dos testes de avisos de entrega; bucket real no `.env.example`.

  > **⚠ Problema aberto — o PDV regista tudo como numerário.** Desde `fix/pdv-remover-metodo-pagamento`, `POSPage.tsx` envia sempre `metodo: 'NUMERARIO'`. O fecho de caixa (`fechar-sessao-caixa.use-case.ts`) conta **só o numerário** no saldo esperado da gaveta: cada venda paga com cartão, M-Pesa ou e-Mola faz subir o esperado sem o dinheiro lá estar, e aparece como **quebra** igual ao seu valor. Os relatórios por método de pagamento ficam errados pela mesma razão. Ver Secção 3.

### Fase 84 — PDV: o método de pagamento volta a ser escolhido (22 Nov 2026)

- **2026-11-22 · [FE] · Claude Code** — `claude/dois-projetos-lfvrja`
  - **Pedido do utilizador:** corrigir o problema aberto na Fase 83 (o PDV gravava tudo como numerário).
  - fix(pos): revert de `fix/pdv-remover-metodo-pagamento` — o seletor de método (Numerário, Cartão, M-Pesa, e-Mola) volta como uma linha discreta de botões de texto, o desenho do `feat/pdv-minimalista`; a venda envia o método escolhido. Comentário no código a explicar porque não se pode fixar em `NUMERARIO`; sai o `as any` do seletor.

  > **Verificação.** `tsc -b`, `vite build`, 32 ficheiros e 533 testes do frontend. **Não verificado no browser.** Sem alterações no backend.
  >
  > **Fica de fora.** As vendas gravadas como numerário entre 2026-11-21 e este deploy — ver Secção 3 → «Urgente».

### Fase 85 — Mayra: mensagens de erro que dizem o que falhou (23 Nov 2026)

- **2026-11-23 · [BE] · Claude Code** — `claude/dois-projetos-lfvrja`
  - **Pedido do utilizador:** a Mayra falhava em texto e em voz com «Ocorreu um erro ao tentar aceder a essa informação no sistema», a mesma mensagem para qualquer causa; melhorar as mensagens de erro.
  - feat(mayra): `ai-copilot/domain/erro-da-mayra.ts` (puro, com spec) classifica a falha em `SEM_QUOTA` (429, `RESOURCE_EXHAUSTED`), `CONFIGURACAO` (chave inválida ou sem permissão — 400 com «API key», 401, 403 —, modelo inexistente 404, `GEMINI_MODEL` em falta), `INDISPONIVEL` (5xx, rede) e `DESCONHECIDO` (o resto, incluindo a base de dados). Cada categoria tem mensagem em `pt`/`en`/`zh`, no idioma do utilizador (o do pedido se a falha vier antes de o saber), sem expor a chave, o modelo nem o texto da Google. `CONFIGURACAO` diz que tentar outra vez não resolve.
  - O log passa a `[Mayra] Erro grave no Chat (categoria=…, status=…)`, e a falha de ligação ao Gemini Live (`ai-copilot-voice.gateway.ts`) também leva a categoria. `PROMPTS.ERROR_TOOL` sai (sem uso).

  > **Verificação.** Backend: 320 suites, 4373 testes; `nest build` limpo; lint sem erros novos. **Teste de mutação:** com o classificador a devolver sempre `DESCONHECIDO`, 6 testes falham; reposto, passam.
  >
  > **Diagnóstico de 2026-11-23 (por confirmar nos logs).** Texto e voz falharam juntos. A voz só chega à mensagem do texto quando a ligação ao Gemini Live **também** falha e passa ao modo de reserva, que chama o mesmo `chat()`: as duas ligações ao Gemini falharam, o que aponta para a `GEMINI_API_KEY` (revogada, sem faturação ou sem quota) ou para o `GEMINI_MODEL` nos secrets do Fly. As 66 declarações de ferramentas foram validadas e estão correctas; o modelo do `.env.example` (`gemini-3.8-flash`) está em GA. Com esta fase em produção, a própria mensagem da Mayra diz qual das categorias é.

### Fase 86 — Piso no preço por loja e sem segredo de reserva nos tokens (28 Nov 2026)

- **2026-11-28 · [BE] · Claude Code** — `fix/preco-loja-piso-e-segredo-voz`
  - **Pedido do utilizador:** os dois itens de código da Secção 3 → «Urgente».
  - fix(armazens): `GerirPrecoVendaLojaUseCase` lê o produto **na empresa da loja** e recusa com 422 `produto.preco.abaixo_do_custo` um preço por loja abaixo do custo (`validarPrecoVenda`, a regra da D7-0a); com custo conhecido, preço zero também é recusado (tirar o preço da loja é o `DELETE`). Fecha também um furo: um `produtoId` de outra empresa ganhava preço por esta rota. O frontend já mostra a mensagem do servidor (`mensagemDeErro`), sem alterações.
  - fix(auth): `shared/jwt-access-secret.ts` — a estratégia JWT, o token do socket (`auth.controller.ts`) e o token de voz da Mayra (controller e gateway) deixam de recair em `'fallback_secret'`; sem `JWT_ACCESS_SECRET` o servidor não arranca (`main.ts`), como com o `GEMINI_MODEL`.

  > **Verificação.** `nest build` limpo; 322 suites, 4385 testes. A passagem do preço por loja pela fila da D7-2 continua por decidir (Secção 3).

### Fase 87 — PDV: só o stock da loja do caixa aberto (28 Nov 2026)

- **2026-11-28 · [BE+FE] · Claude Code** — `fix/pdv-stock-por-loja`
  - **Pedido do utilizador:** o «Airpods Pro 2 Geracao Branco» aparecia no PDV com «restam 5», a venda era recusada por falta de stock, e a lista de stock da Shoprite mostrava 4. Cada PDV deve mostrar só o stock da sua loja.
  - **Causa:** `GET /produtos` devolvia os stocks de **todas** as lojas e o POS não filtrava. Um produto com posição só noutra loja chegava com um único stock, que `getStockDisponivel` tomava como o da loja. Havia também dois produtos diferentes com o mesmo nome (ver Fase 91).
  - fix(produto): `GET /produtos?lojaId=` restringe `stocks` aos armazéns dessa loja; sem o parâmetro, o comportamento mantém-se (ecrã de Produtos).
  - fix (FE): `POSPage` passa a loja da sessão de caixa (`minhaSessao.caixa.lojaId`) e não carrega o catálogo enquanto ela não for conhecida.

  > **Verificação.** Backend: 83 testes do módulo produto; consulta real (só leitura) com o filtro da Shoprite. Frontend: 533 testes, `tsc` limpo. **Não verificado no browser.**

### Fase 88 — Mayra: pesquisa por nome com números e produtos homónimos (28 Nov 2026)

- **2026-11-28 · [BE] · Claude Code** — `fix/mayra-busca-nome-numeros`
  - **Pedido do utilizador:** a Mayra dizia que o produto não tinha stock.
  - **Causa:** `busca-por-nome.ts` descartava palavras com menos de 3 caracteres, **números incluídos**: «Zimpeto 2» ficava «zimpeto» e encontrava a Loja do Zimpeto 1 (visto no histórico de 21/11), «Airpods Pro 2» não se distinguia do Pro 3. E `get_product_stock` devolvia só nome e armazém, sem distinguir dois produtos homónimos.
  - fix(mayra): números isolados passam a contar e têm de aparecer inteiros («2» não corresponde a «i12»); `encontrarPorNome` confirma em memória os candidatos em vez de ficar com o primeiro do `findFirst`. `get_product_stock` devolve código de barras, SKU e loja; `get_store_stock` usa `encontrarPorNome` para a loja.

  > **Verificação.** 4389 testes; consulta real: «Zimpeto 2» → Loja Zimpeto 2.

### Fase 89 — Armazém novo abre posições de stock para os produtos existentes (28 Nov 2026)

- **2026-11-28 · [BE+FE] · Claude Code** — `fix/posicoes-stock-armazem-novo`
  - **Causa de fundo dos duplicados:** criar um produto abria posições nos armazéns existentes, mas criar um armazém não as abria para os produtos já existentes. Um produto criado antes de uma loja não aparecia no stock dela, e o ajuste manual (que exige a posição) não tinha onde dar entrada — a equipa criava o produto de novo, por loja.
  - fix(armazem): `PrismaArmazemRepository.create` abre, na mesma transacção, uma posição a zero por produto da empresa.
  - fix(stock): migration `20261128120000_posicoes_stock_em_falta` — abriu as **162** posições em falta (126 SRG, 36 Shoprite); idempotente.
  - fix(mayra): `get_low_stock` ignora posições sem mínimo (`minQuantity > 0`), como o painel — na SRG contava 531 posições «em stock baixo», das quais só 129 têm mínimo.
  - fix (FE): criar armazém invalida o cache `['stocks']`.

  > **Verificação.** 4392 testes (3 novos do repositório de armazém); migration validada contra a base numa transacção desfeita (insere 162, segunda execução 0) e confirmada em produção depois do deploy (0 posições em falta).
  >
  > **Base de dados.** Confirmado neste dia que a base do `.env` local (`ep-restless-term…neon.tech`) **é a de produção**: a migration aplicada pelo deploy do Fly encheu-a. As ressalvas «se essa base não for a de produção» da Secção 3 → «Urgente» ficam resolvidas.

### Fase 90 — PDV só com produtos activos e preço da loja; venda recusa inactivos (28 Nov 2026)

- **2026-11-28 · [BE+FE] · Claude Code** — `fix/pdv-activos-e-preco-loja`
  - **Pré-requisito da fusão (Fase 91):** o PDV, a venda e a Mayra não ignoravam produtos inactivos — as cópias desactivadas reapareceriam como linhas a zero. E o PDV mostrava o preço base enquanto a venda cobrava o preço da loja (`findProdutosComStock` faz `COALESCE(pvl.preco, p.precoVenda)`): com preços por loja, o operador via 1000 MT e o sistema cobrava 700.
  - fix(produto): `GET /produtos?lojaId=` devolve em `precoVenda` o preço efectivo da loja (o base fica em `precoVendaBase`); `?activos=true` filtra inactivos. O POS passa os dois.
  - fix(vendas): a venda recusa produto desactivado (`venda.produto_inactivo`, pt/en/zh).
  - fix(stock): `shared/posicao-visivel.ts` — a posição de um produto desactivado esconde-se **só quando está a zero** (stock real nunca se esconde). Aplicado à listagem de stock, ao ecrã de stock da loja (`findPosicoes`) e às tools da Mayra (`get_product_stock`, `get_store_stock`, `get_inventory_list`).

  > **Verificação.** 4406 testes backend, 533 frontend. **Não verificado no browser.**

### Fase 91 — Fusão de produtos duplicados por loja (28 Nov 2026, dados)

- **2026-11-28 · [BE, dados de produção] · Claude Code** — `chore/fusao-produtos-duplicados` (script `scripts/fundir-produtos-duplicados.ts`)
  - **Pedido do utilizador:** juntar os produtos criados uma vez por loja. Havia **89 registos em 38 grupos** com o mesmo nome; os códigos de barras tinham sido alterados no último dígito para passar a unicidade (ex.: `190199246857` é o código do «Preto» `190199246850` com o último dígito mudado — dígito de controlo inválido).
  - Executado na empresa SRG (`52be8b0b…`), movimentos em nome de yolanda jamisse (`976360d7…`), com `--excluir="Airpods Pro 5s,Bateria Itel BL-25BI"` e `--sem-categoria="JBL Pro Max,Samsung Pro Max"`. **36 grupos fundidos; 49 cópias desactivadas** (não apagadas, sem código de barras); 49 transferências de saldo (saída na cópia, entrada no principal, CMP ponderado); **30 preços por loja** onde a cópia vendia a outro preço; 7 referências de histórico re-apontadas. **Stock total da empresa: 744 antes e depois.** Ficam 127 produtos activos.
  - Regra do principal: código GS1 válido > tem código > mais antigo. O script corre em ensaio por omissão (transacção desfeita) e aborta se o stock total mudar.
  - Cópia de segurança de todas as linhas afectadas: `backup-fusao-produtos-2026-11-28.json`, **só no computador onde foi corrida** (pasta-mãe `ControlCore/`, fora dos repositórios — contém dados de negócio).

### Fase 92 — Aviso de produto duplicado ao criar produto (28 Nov 2026)

- **2026-11-28 · [BE+FE] · Claude Code** — `feat/aviso-produto-duplicado`
  - feat(produto): `domain/produto-duplicado.ts` — duplicado é um produto activo com o mesmo nome (normalizado: maiúsculas, acentos, pontuação, espaços) ou o mesmo código de barras **até ao último dígito**. «Airpods Pro 2» e «Pro 3» não contam.
  - A criação devolve 409 `produto.duplicado` (com a lista em `duplicados`) sem `confirmarDuplicado: true`. `GET /produtos/duplicados?nome=&codigoBarras=` devolve os duplicados com o stock por loja.
  - feat (FE): `AvisoProdutoDuplicado` (reutilizável) no formulário de criação, enquanto se escreve: mostra os produtos existentes, o stock em cada loja e «Ver stock»; só grava com «É um produto diferente — criar mesmo assim». Traduções pt/en/zh.

  > **Verificação.** 4424 testes backend, 533 frontend; consulta real: um código com o último dígito alterado encontra o JBL Pro Max. **Não verificado no browser.**

### Fase 93 — Número da factura e do pedido únicos por empresa (28 Nov 2026)

- **2026-11-28 · [BE] · Claude Code** — `fix/numeracao-documentos-por-empresa`
  - **Pedido do utilizador:** a venda do «Airpods Pro 2 Geracao Branco» (1000 MT) dava 500 em `POST /vendas/processar`.
  - **Causa:** a numeração (`sequencias_documento`) é por empresa — todas começam em `FT-<ano>/0001` —, mas `vendas.numeroFatura` tinha índice único **global**. A SRG nunca tinha vendido: a primeira venda gerou `FT-2026/0001`, já usado pela SHOPRITE, e falhou com P2002. Afectava qualquer produto da SRG e a primeira venda de qualquer empresa nova. `pedidos.numeroPedido` (Compra Fácil, `PED-<ano>/00001`) tinha o mesmo defeito.
  - fix(vendas): migration `20261128150000_numeracao_documentos_por_empresa` — os índices passam a `(empresaId, numeroFatura)` e `(empresaId, numeroPedido)`. Só índices; os dados existentes já respeitavam a regra nova.

  > **Verificação.** Reproduzido localmente contra a base de produção (venda real, em transacção desfeita): P2002 antes; com a migration aplicada na mesma transacção, a venda passa. `tsc` limpo; 4424 testes. Sem alterações no frontend.

### Fase 94 — Aviso de duplicado: espaços e hífenes dentro das palavras (1 Dez 2026)

- **2026-12-01 · [BE] · Claude Code** — `fix/duplicado-ignora-hifenes` (PR #16)
  - **Pedido do utilizador:** os itens de código do bloco «Logo a seguir» da Secção 3.
  - **Causa:** `normalizarTexto` troca o hífen por espaço: «PD-11» ficava «pd 11» e não coincidia com «PD11». «Cabo TPC-Iphone PD11» / «PD-11», «Airpods TWS X15» / «TWS-X15» e «Galaxy Buds2» / «GalaxyBuds2» escapavam ao aviso da Fase 92.
  - fix(produto): `domain/produto-duplicado.ts` — `nomeCompacto` (o nome normalizado sem separadores) passa a ser a comparação de nomes. Entre dois números o espaço fica («Pack 1 10» ≠ «Pack 11 0»); «Airpods Pro 2» e «Pro 3» continuam diferentes. Vale para o 409 da criação e para `GET /produtos/duplicados`.

  > **Verificação.** `tsc` limpo; 327 suites, 4426 testes. Deploy no Fly a 2026-12-01 (Actions verde; `/api/v1/health` 200). Sem alterações no frontend nem migrations.

### Fase 95 — O sino só pede os alertas a quem os pode ver (1 Dez 2026)

- **2026-12-01 · [FE] · Claude Code** — `fix/alertas-so-com-permissao` (PR #4)
  - **Causa:** o sino do cabeçalho está em todas as páginas, também no PDV, e chamava `GET /necessidades/alertas` para qualquer utilizador. O caixa não tem `VER_NECESSIDADES`: 403 a cada carregamento e a cada 2 minutos.
  - fix (FE): `useAlertas` só liga a consulta com `read:necessidades` (a permissão do menu de Necessidades). Sem ela, o sino mostra 0 alertas de reposição; as notificações de pedidos e entregas não mudam.

  > **Verificação.** `tsc` limpo; 533 testes. Deploy na Vercel a 2026-12-01. **Não verificado no browser.**

### Fase 96 — Stock mínimo explicado no formulário de criação (1 Dez 2026)

- **2026-12-01 · [FE] · Claude Code** — `feat/minimo-stock-explicado` (PR #5)
  - **Causa:** 127 das 176 posições com saldo tinham o mínimo igual ao saldo — a equipa escrevia no mínimo a quantidade de entrada, e o produto nascia em alerta.
  - feat (FE): `ProductFormModal` — a ajuda diz que o mínimo é o saldo a partir do qual se quer repor, não a quantidade que entra; exemplo «Ex: 10» → «Ex: 2»; aviso amarelo, **sem bloquear**, quando o mínimo não é menor que a quantidade de entrada. pt/en/zh.
  - **Fica de fora:** corrigir os mínimos que já existem (da equipa, na tabela «Mínimos por armazém») e a acção em massa por loja (Secção 3).

  > **Verificação.** `tsc` limpo; 533 testes. Deploy na Vercel a 2026-12-01. **Não verificado no browser.**

### Fase 97 — Fusão de duplicados por grupos indicados à mão (1 Dez 2026)

- **2026-12-01 · [BE] · Claude Code** — `feat/fusao-grupos-manuais` (PR #18)
  - feat(scripts): `fundir-produtos-duplicados.ts --grupos="*idA+idB;idC+idD"` funde só os grupos indicados, por id (para os ~8 grupos com nomes diferentes); `*` escolhe o principal, senão a regra de sempre. Valida antes de ler o resto (produto activo da empresa, nenhum id em dois grupos, ≥ 2 por grupo, um `*` no máximo); `--grupos` com `--excluir` é recusado. O relatório do ensaio mostra o id do principal e as cópias de cada grupo.

  > **Verificação.** `tsc -p tsconfig.build.json` limpo; validações de argumentos testadas. **O script não foi corrido** — falta confirmar os grupos (Secção 3) e uma máquina com o `.env` de produção.

### Fase 98 — Redefinir os mínimos de uma loja de uma vez (1 Dez 2026)

- **2026-12-01 · [BE+FE] · Claude Code** — `feat/redefinir-minimos-por-loja` (BE PR #19, FE PR #7)
  - feat(stock): `POST /stock/minimos/redefinir` `{ lojaId, minimo, criterio, simular? }` (`GERIR_STOCK`). `EM_ALERTA` muda só as posições abaixo do mínimo, por `whereStockBaixo` (a regra do painel); `TODAS`, todas. Só produtos activos; salta as que já têm o mínimo pedido; `simular` só conta; loja de outra empresa → 404. Sem movimento de stock. `domain/redefinir-minimos.ts` com spec.
  - feat (FE): botão «Redefinir mínimos» na lista de stock (quem pode gerir stock) e `RedefinirMinimosModal` — loja, que produtos, novo mínimo (2 por omissão); «Ver quantos mudam» simula, e só depois «Mudar N posições» grava. pt/en/zh.

  > **Verificação.** Backend: `tsc` limpo, 328 suites, 4428 testes; deploy no Fly a 2026-12-01 (a rota responde 401 sem sessão). Frontend: `tsc -b` e oxlint limpos, 533 testes; deploy na Vercel. **Não verificado contra a base nem no browser.**

### Fase 99 — Português europeu no texto visível do backend (2 Dez 2026)

- **2026-12-02 · [BE] · Claude Code** — `fix/pt-pt-backend` (PR #21)
  - fix(i18n): mensagens de erro, catálogo pt, descrições das ferramentas e personas da Mayra e Swagger — usuário → utilizador, estoque → stock, cadastro/cadastrado/cadastrou → registo/registado/registou, registro → registo, tela → ecrã, faturamento → faturação (36 ficheiros). Trocado **só dentro de strings** (pela árvore do TypeScript): identificadores como `EM_CADASTRO` ficam. A persona «ESTOQUE» passa a «STOCK» (o ecrã mostra o nome da etiqueta com uma regex genérica).
  - **Fica de fora:** o tratamento «Você» nos prompts da Mayra (instruções ao modelo, não texto ao utilizador) e vocabulário menos marcado («Retorna…»).

  > **Verificação.** `tsc` limpo; 328 suites, 4428 testes. Deploy no Fly a 2026-12-02.

### Fase 100 — Regra de senha: 8 caracteres, letra e número (2 Dez 2026)

- **2026-12-02 · [BE+FE] · Claude Code** — `feat/regra-senha-forte` (BE PR #22, FE PR #9)
  - **Decisão do utilizador:** 8 caracteres, com letra e número.
  - feat(auth): `shared/regra-senha.ts` (`@SenhaForte`) — 8 a 72 caracteres (limite do bcrypt), pelo menos uma letra e um número, fora de ~35 senhas comuns; mensagem por problema (`erros.dto.senha.*`, pt/en/zh). Onde se **escolhe** uma senha: alterar (primeiro acesso), redefinir por e-mail, criar utilizador com senha, registo de cliente do Compra Fácil, registo de estafeta. **O login não a aplica** (as senhas antigas continuam a entrar); as geradas pelo sistema também não.
  - feat (FE): `shared/utils/regraSenha.ts` (a mesma regra, `campoSenhaNova` para zod) no primeiro acesso, redefinir a senha, registo de estafeta e criar conta no Compra Fácil; mensagens em `comum:senha.*`.

  > **Verificação.** Backend: 329 suites, 4433 testes. Frontend: `tsc -b` limpo, 535 testes. Deploy no Fly e na Vercel a 2026-12-02. **Não verificado no browser.**

### Fase 101 — Primeiro acesso para estafetas e fornecedores do portal (2 Dez 2026)

- **2026-12-02 · [BE+FE] · Claude Code** — `feat/primeiro-acesso-estafeta-fornecedor` (BE PR #23, FE PR #10)
  - feat(auth): `estafetas.firstLogin` e `utilizadores_fornecedor.firstLogin`; migração `20261202100000_primeiro_acesso_estafeta_fornecedor` — **quem já existe fica com `createdAt`** e não é forçado a nada.
  - `EstafetaGuard` e `PortalFornecedorGuard`: com `firstLogin` vazio, 403 `auth.guard.mudar_senha` fora das rotas `@PermitidoComSenhaProvisoria` (`eu`, `alterar-senha`, `sair`); o contexto e o login devolvem `mudarSenha`. `POST /estafeta/alterar-senha` e `POST /portal-fornecedor/alterar-senha` (`@SenhaForte`, 10/min), pela regra partilhada `shared/mudar-senha-propria.ts`.
  - Estafeta criado pelo gestor e «repor senha» → mudar; auto-registo (escolhe a senha) → não. Fornecedor: a senha inicial é gerada no registo → mudar.
  - feat (FE): `MudarSenhaObrigatoria` (componente partilhado, também usado pela `PrimeiroAcessoPage` dos funcionários); `EstafetaLayout` e `PortalLayout` mostram só esse ecrã com `mudarSenha`.
  - **Fica de fora:** os clientes do Compra Fácil — escolhem sempre a própria senha (ou entram com Google); não há senha provisória.

  > **Verificação.** Backend: 330 suites, 4440 testes (novos: `mudar-senha-propria.spec.ts`, 403 e rota permitida no guarda do estafeta). Frontend: `tsc -b` limpo, 535 testes. Deploy a 2026-12-02. **Não verificado com uma conta real nem no browser.**

### Fase 102 — Voz da Mayra: «a pensar» quando o utilizador acaba de falar (2 Dez 2026)

- **2026-12-02 · [BE] · Claude Code** — `feat/mayra-voz-a-pensar` (PR #25)
  - feat(mayra): o Gemini Live passa a transcrever a fala (`inputAudioTranscription`), só para se saber quando ela acaba. `domain/fim-da-fala.ts` dá o sinal (`progresso: entender`, que o ecrã já conhecia) quando a transcrição pára 700 ms ou vem com `finished`, ignora a que chega com a resposta a decorrer, e retira-o ao fim de 8 s sem resposta. O texto transcrito não é guardado, registado nem enviado ao ecrã.
  - `MAYRA_VOZ_A_PENSAR=false` desliga (vazio = ligado). Sem alterações no frontend.

  > **Verificação.** `tsc` limpo; 331 suites, 4446 testes (6 novos). **Não testado com o Gemini real:** se o modelo recusar o campo, a sessão cai para o modo de recurso — desligar com a variável.

### Fase 103 — O menu «E-Commerce» sai ao Armazenista (2 Dez 2026)

- **2026-12-02 · [FE] · Claude Code** — `fix/menu-ecommerce-armazenista`
  - **Decisão do utilizador:** tirar o item do menu em vez de dar a permissão.
  - fix (FE): `STOCK_KEEPER` sai dos cargos da entrada «E-Commerce» (`Sidebar`) e da rota `/e-commerce`. O perfil de sistema «Armazenista» não tem `pedidos_commerce` nem `entregas`: os dois separadores davam-lhe 403. Uma empresa que lhe dê `read:pedidos_commerce` continua a ver a entrada (`permissaoAlternativa`), e por isso os separadores ficam como estavam.

  > **Verificação.** `tsc -b` limpo; 535 testes. **Não verificado no browser.**

### Fase 104 — Notificações *push*: o servidor (3 Dez 2026)

- **2026-12-03 · [BE] · Claude Code** — `feat/push-servidor` (PR #27) — §4.8, P1
  - **Decisões do utilizador:** a lista de avisos aprovada; e o estafeta vê a morada, o nome e o telefone do cliente no aviso de entrega nova (**altera a D5**). Só nesse: a oferta por aceitar e todos os outros avisos não levam dados do cliente.
  - Migração `20261203100000_subscricoes_push` (só cria). `EnviarPushService` ouve a notificação já gravada e nunca lança; `SubscricaoPushService` (até 10 aparelhos por pessoa; saem ao fim de 90 dias sem sinal). Rotas `…/push/chave` e `…/push/subscrever` para gestão, cliente e estafeta. Só se aceitam endereços dos serviços de *push* conhecidos.
  - `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`: sem as três, fica desligado.

  > **Verificação.** `tsc` limpo; 332 suites, 4475 testes. Em produção: API saudável e as três rotas a responder 401 sem sessão. **Nenhum aviso real enviado:** faltam as chaves.

### Fase 105 — Notificações *push*: o aparelho (3 Dez 2026)

- **2026-12-03 · [FE] · Claude Code** — `feat/push-aparelho` (PR #13) — §4.8, P2
  - `public/push-handlers.js` (sem `fetch` nem cache): importado pelo *worker* do estafeta; a loja (`/loja/`) e a gestão (`/`) registam-no só ao activar. Dois âmbitos, para o cliente e a gestão não partilharem a subscrição no mesmo navegador.
  - `AvisosPush`: linha no painel do sino; convite no ecrã do estafeta e na página do pedido. Explica antes de pedir a permissão. O estafeta com iPhone vê como instalar a aplicação.
  - **Sair da conta desliga os avisos nesse aparelho** (fora do plano original): o aviso do estafeta leva dados do cliente.
  - Tocar no aviso foca a janela já aberta nesse destino, ou abre outra; nunca muda a página de uma aberta.

  > **Verificação.** `tsc -b` e *build* limpos; 552 testes (17 novos). **Não testado em telemóvel.**

### Fase 106 — Segredos locais pelo Infisical (4 Dez 2026)

- **2026-12-04 · [BE] · Antonio Mambo** — `chore/infisical-setup`
  - chore: adiciona configuração do Infisical para partilha de segredos
  - chore: liga .infisical.json ao projecto Backend criado na cloud
  - fix: scripts Infisical libertam a porta antes de arrancar
- **2026-12-04 · [FE] · Antonio Mambo** — `chore/infisical-setup`
  - chore: adiciona configuração do Infisical para partilha de segredos
  - chore: liga .infisical.json ao projecto Frontend criado na cloud
  - fix: scripts Infisical libertam a porta antes de arrancar
  - `.infisical.json` (projecto e ambiente `dev`) e os *scripts* `start:dev:infisical` (BE) e `dev:infisical` (FE) (`infisical run --env=dev -- …`), precedido de `scripts/libertar-porto.mjs`. Só desenvolvimento local: produção continua com `fly secrets` e Vercel.

  > **Verificação.** Não registada na entrega.

### Fase 107 — Todos os fornecedores em Compras, stock em falta no pedido e ficha técnica do produto (4 Dez 2026)

- **2026-12-04 · [BE] · Antonio Mambo** — `feat/fornecedores-ficha-tecnica-pedido-compra`
  - fix(b2b): lista de fornecedores mostra todos os do portal e deixa de exigir o módulo B2B
  - feat(produto): ficha técnica — especificações característica/valor
  - feat(commerce): detalhe do produto na loja online devolve a ficha técnica
- **2026-12-04 · [FE] · Antonio Mambo** — `feat/fornecedores-ficha-tecnica-pedido-compra`
  - fix(fornecedores): lista mostra o erro em vez de "ainda não há fornecedores"
  - feat(compras): produtos em falta e com stock baixo no formulário de pedido de compra
  - feat(produtos): descrição e ficha técnica no formulário de produto
  - Migração `20261204100000_ficha_tecnica_produto` (`produtos.especificacoes` JSONB, opcional; não toca em dados).

  > **Verificação.** Não registada na entrega.

### Fase 108 — Preço de atacado por quantidade (4 Dez 2026)

- **2026-12-04 · [BE] · Antonio Mambo** — `feat/precos-atacado`
  - docs: desenho dos preços de atacado por quantidade
  - feat(produto): preço de atacado por quantidade no produto
  - feat(vendas): PDV aplica o preço de atacado quando a linha chega à quantidade mínima
  - feat(commerce): atacado no pedido e no catálogo do Compra Fácil
- **2026-12-04 · [FE] · Antonio Mambo** — `feat/precos-atacado`
  - feat(pdv): carrinho aplica o preço de atacado a partir da quantidade mínima
  - feat(produtos): preço de atacado e quantidade mínima no formulário de produto
  - feat(compra-facil): carrinho e página do produto com preço de atacado
  - Migração `20261204110000_precos_atacado` (`produtos.precoAtacado`, `produtos.quantidadeMinimaAtacado`, opcionais). Com a quantidade da linha ≥ mínimo, o preço é `min(base, atacado)`; com promoção, ganha o mais baixo. A mesma regra nos dois lados: `shared/preco-atacado.ts` (BE) e `shared/utils/precoAtacado.ts` (FE). Validação `produto.atacado.*` (422). Desenho: `Docs/specs/2026-12-04-precos-atacado-design.md` (BE).

  > **Verificação.** Não registada na entrega.

### Fase 109 — Despesas por loja, recorrentes e avulsas (4 Dez 2026)

- **2026-12-04 · [BE] · Antonio Mambo** — `feat/despesas-loja`
  - docs: desenho das despesas por loja
  - feat(financeiro): modelo das despesas por loja e regras de geração mensal
  - feat(financeiro): API das despesas por loja e geração mensal das recorrentes
- **2026-12-04 · [FE] · Antonio Mambo** — `feat/despesas-loja`
  - feat(financeiro): cliente, hooks e traduções das despesas das lojas
  - feat(financeiro): separador Despesas das lojas
  - Migração `20261204120000_despesas_loja`: `RegistroFinanceiro` ganha `lojaId`, `categoriaDespesa`, `valorPrevisto`, `despesaRecorrenteId`, `competencia`; modelo `DespesaRecorrente`; enum `CategoriaDespesa`. Cron `'0 6 1 * *'` (dia 1, 06:00 de Maputo) gera as recorrentes do mês. API `/finance/despesas-loja` (GET, POST, PATCH `:id`; `recorrentes` GET/POST/PATCH; POST `gerar`). Desenho: `Docs/specs/2026-12-04-despesas-loja-design.md` (BE).

  > **Verificação.** Não registada na entrega.

### Fase 110 — Relatório diário de vendas por e-mail (4 Dez 2026)

- **2026-12-04 · [BE] · Antonio Mambo** — `feat/relatorio-diario-vendas`
  - docs: desenho do relatório diário de vendas por loja
  - feat(vendas): schema do relatório diário — interruptor por loja e registo de envios
  - feat(vendas): regras do relatório diário — somas do dia, comparação, stock e despesas
  - feat(vendas): e-mail do relatório diário em pt/en/zh
  - feat(vendas): envio do relatório diário — serviço, cron das 07:00 e API
- **2026-12-04 · [FE] · Antonio Mambo** — `feat/relatorio-diario-vendas`
  - feat(lojas): relatório diário de vendas no detalhe da loja
  - fix(lojas): relatório diário usa o gestor gravado na loja
  - Migração `20261204130000_relatorio_diario_vendas`: `Loja.relatorioDiarioActivo` e `RelatorioDiarioEnvio` (`chaveAutomatica` única, para duas máquinas não enviarem o mesmo). `POST /vendas/relatorio-diario/enviar`, `GET /vendas/relatorio-diario/envios`. `RELATORIO_DIARIO_ACTIVO` liga ou desliga o envio automático (sem ela, só em produção). Desenho: `Docs/specs/2026-12-04-relatorio-diario-vendas-design.md` (BE); quem recebe e a que horas mudou na Fase 116.

  > **Verificação.** Não registada na entrega.

### Fase 111 — Funcionários com e sem acesso ao sistema (4 Dez 2026)

- **2026-12-04 · [BE] · Antonio Mambo** — `feat/rh-funcionarios-sem-acesso`
  - docs: desenho dos funcionários com e sem acesso ao sistema
  - feat(users): acesso ao sistema por utilizador e e-mail opcional
  - feat(hr): adicionar funcionário com ou sem acesso e dar acesso depois
- **2026-12-04 · [FE] · Antonio Mambo** — `feat/rh-funcionarios-sem-acesso`
  - feat(rh): API, hooks e traduções para adicionar funcionários e dar acesso ao sistema
  - feat(rh): adicionar funcionário com ou sem acesso ao sistema
  - Migração `20261204140000_funcionarios_sem_acesso`: `User.acessoSistema`, e-mail opcional, `telefone`. `POST /hr/funcionarios` e `POST /hr/funcionarios/:id/acesso`. O login e o `JwtStrategy` recusam quem não tem acesso (`auth.sem_acesso_sistema`); o ponto por biometria continua. Desenho: `Docs/specs/2026-12-04-rh-funcionarios-sem-acesso-design.md` (BE).

  > **Verificação.** Não registada na entrega.

### Fase 112 — Relatório diário só para um gestor com e-mail (4 Dez 2026)

- **2026-12-04 · [BE] · Antonio Mambo** — `fix/relatorio-diario-email-opcional`
  - fix(vendas): relatório diário só envia a um gestor com e-mail
  - Consequência da Fase 111 (o e-mail deixou de ser obrigatório): um gestor sem e-mail conta como «sem destinatário».

  > **Verificação.** Não registada na entrega.

### Fase 113 — Cargo do funcionário (4 Dez 2026)

- **2026-12-04 · [BE] · Antonio Mambo** — `feat/rh-cargo-funcionario`
  - feat(hr): cargo do funcionário no utilizador, copiado do contrato activo
  - feat(hr): cargo obrigatório ao adicionar funcionário, edição no RH e sincronizado com o contrato
- **2026-12-04 · [FE] · Antonio Mambo** — `feat/rh-cargo-funcionario`
  - feat(rh): cargo ao adicionar funcionário, editável na lista e mostrado em vez do role
  - Migração `20261204150000_cargo_funcionario` (`users.cargo`, preenchido a partir do contrato activo). `PATCH /hr/funcionarios/:id`.

  > **Verificação.** Não registada na entrega.

### Fase 114 — Vitrine: falta o módulo B2B (4 Dez 2026)

- **2026-12-04 · [FE] · Antonio Mambo** — `fix/vitrine-erro-modulo`
  - fix(fornecedores): vitrine diz que falta o módulo B2B em vez de «fornecedor não encontrado»

  > **Verificação.** Não registada na entrega.

### Fase 115 — Mayra: novas ferramentas, resumos falados e confirmação no ecrã em voz (7 Dez 2026)

- **2026-12-07 · [BE] · Antonio Mambo** — `feat/mayra-novas-tools`
  - feat(mayra): novas tools, resumos falados e confirmação no ecrã em voz
  - Ferramentas novas para o que a Mayra não sabia: panorama das lojas, procura não satisfeita, fila de preços, notificações, assinatura, cliente 360, clientes a contactar, duplicados (produtos e clientes), pontos, promoções activas, entregas, fluxo de caixa, contas a receber, despesas por loja, perfil do funcionário, contratos, folha salarial, localização, inventários e previsão de fecho, reservas, transferências, mercadoria a caminho, necessidades de compra, excepções de facturas, alertas de abastecimento, pedidos online e histórico de compras por fornecedor (`get_supplier_purchase_history`). 95 ferramentas registadas.
  - `resumoFalado` nas ferramentas mais usadas (`domain/resumos-falados.ts`, `shared/numeros-falados`): frases sem dígitos nem símbolos, para a voz dizer os montantes por extenso. `messageFalada` nas confirmações das ferramentas de escrita.
  - Em voz, o «sim» dito não executa nada: o gateway envia `hitl_action` e o cartão aparece no ecrã; só o botão executa (`POST /copilot/action/execute`) e o resultado volta à conversa (`hitl_resultado`). `domain/hitl-voz.ts`.
  - Períodos em hora de Maputo nas ferramentas (`domain/periodo-maputo.ts`). Projecção do fluxo de caixa com contas em atraso, saldo mínimo e primeiro dia negativo; previsão de fecho de inventário partilhada com a ferramenta.
- **2026-12-07 · [FE] · Antonio Mambo** — `feat/mayra-confirmacao-ecra`
  - feat(mayra): confirmação no ecrã em modo de voz e fluxo de caixa com atrasos
  - Cartão de confirmação no widget de voz; títulos dos cartões para pedido de compra, recepção, lote e validade; notificação `preco.erosao` com texto e destino (reprecificação).

  > **Verificação.** Backend: 4822 testes. Frontend: 571 testes. **Não testado com o Gemini real nem no browser** (a confirmação em voz e as frases faladas).

### Fase 116 — Relatório diário: cada administrador ou gestor escolhe se recebe, a hora e as lojas (7 Dez 2026)

- **2026-12-07 · [BE] · Antonio Mambo** — `feat/relatorio-diario-preferencias`
  - feat(relatorio-diario): cada administrador ou gestor escolhe se recebe, a hora e as lojas
  - Migração `20261207120000_preferencias_relatorio_diario` (só cria a tabela `preferencias_relatorio_diario`: uma linha por pessoa — `receber`, `hora`, `todasAsLojas`, `lojaIds`).
  - `GET` e `PUT /vendas/relatorio-diario/preferencias` (`RolesGuard`, ADMIN e MANAGER). Hora de meia em meia hora, em Maputo; lojas: todas ou as escolhidas. Erros `venda.relatorio_diario.*` (pt/en/zh).
  - **Sem preferência gravada, tudo como antes:** o gestor de cada loja recebe às 07:00. Desligada, a pessoa não recebe nem o das lojas que gere. Quem deixar de ser ADMIN ou MANAGER fica só com as lojas que gere. O interruptor da loja manda sobre tudo.
  - O cron passa a correr de 15 em 15 min (Maputo) e envia tudo o que já devia ter saído nesse dia (uma máquina reiniciada recupera o atrasado). Chave do envio por pessoa × loja × dia; no dia da passagem, a chave antiga com o mesmo e-mail conta como enviado (sem e-mails repetidos). Regras puras em `vendas/domain/destinatarios-relatorio-diario.ts`.
- **2026-12-07 · [FE] · Antonio Mambo** — `feat/relatorio-diario-preferencias`
  - feat(configuracoes): preferência do relatório diário de vendas
  - Secção «Relatório diário de vendas» em Configurações da Empresa (`RelatorioDiarioPreferencias`): recebe sim/não, hora, todas as lojas ou as escolhidas, e um resumo do que vai receber. pt/en/zh.

  > **Verificação.** Backend: 390 suites, 4844 testes; a aplicação arranca e monta os módulos (pára só por não haver base de dados local). Frontend: 575 testes. **Não testado contra a base, com SMTP real nem no browser.** A migração aplica-se no arranque do contentor.

### Fase 117 — Mayra: clientes mascarados no ranking e o último dia do período (8 Dez 2026)

- **2026-12-08 · [BE] · Antonio Mambo** — `fix/mayra-clientes-mascara-datas`
  - fix(mayra): ranking de clientes mascara o NUIT e o telefone, e o período conta o último dia
  - `get_top_customers` devolvia o NUIT e o telefone de cada cliente por inteiro, contra a regra 3 da persona de CRM. Passam a ir mascarados (`telefoneMascarado`, que as outras ferramentas de CRM já usavam, e `nuitMascarado`, novo, em `crm/encontrar-cliente.ts`).
  - `get_top_customers` e `get_customer_purchase_history` faziam `new Date(endDate)`: o período parava à meia-noite UTC do último dia e deixava-o de fora. Passam a usar `filtroDeDatasOpcional` (nova, em `domain/periodo-maputo.ts`): datas opcionais, em hora de Maputo, com o último dia inteiro; datas inválidas ou invertidas devolvem a mensagem de erro ao modelo sem consultar.

  > **Verificação.** `tsc` limpo; specs novos das duas ferramentas e de `filtroDeDatasOpcional`; 392 suites, 4856 testes (numa primeira corrida falhou um teste noutra suite, que não se repetiu em duas corridas seguintes — instável, não identificado). **Não testado contra a base nem com o Gemini real.**

### Fase 118 — Mayra: segurança segundo o OWASP Top 10 para LLM 2026 (8 Dez 2026)

- **2026-12-08 · [BE] · Antonio Mambo** — `fix/mayra-owasp-llm`
  - fix(mayra): confirmação guardada no servidor, ferramentas pelas permissões do perfil, limites de uso e retenção das conversas
  - **Confirmação das acções de escrita no servidor.** `POST /copilot/action/execute` aceitava `action` + `payload` vindos do cliente: quem chamasse a rota directamente executava qualquer acção, sem a Mayra a ter proposto. Agora o executor guarda a acção pendente (`AcoesPendentesService`, Redis, 15 min, um uso) e o cliente envia só o `acaoId`. Verifica utilizador, empresa, ferramenta e permissão da acção (`domain/permissao-das-accoes.ts`). `CREATE_USER` só cria `MANAGER`/`CASHIER`/`STOCK_KEEPER`/`USER`; `TRANSFER_STOCK` recusa armazém de destino de outra empresa. `RedisService` ganha `guardarComValidade`, `consumir` (ler e apagar atómico) e `incrementar`.
  - **Ferramentas pelas permissões do perfil.** `domain/permissao-das-ferramentas.ts` dá a cada ferramenta a permissão do catálogo que o ecrã equivalente pede; o registo filtra o que vai ao Gemini (texto e voz) e o executor volta a verificar. Sem permissões carregadas, nega. Os cargos com perfil de sistema perderam as ferramentas que o perfil não dá no ecrã (aprovado pelo utilizador; lista em `RETIRADAS_DECIDIDAS` no spec). A voz passa a usar o `perfilId` do utilizador.
  - **Módulo actual validado** (`domain/modulo-actual.ts`): o `currentModule` do cliente só entra no prompt se for um nome conhecido ou uma rota da aplicação.
  - **Limites de uso** (`LimiteDaMayraService`, constantes no ficheiro, sem variáveis de ambiente): 20/min e 400/dia por utilizador, 4000/dia por empresa, mensagem até 4000 caracteres, 15 min por sessão de voz e uma sessão de voz por utilizador.
  - **Retenção de 90 dias** (`LimparConversasAntigasTask`, 03:45; `DIAS_DE_RETENCAO` no ficheiro): apaga mensagens antigas e conversas vazias (aprovado pelo utilizador).
  - **Transparência:** a persona diz que a Mayra é uma assistente virtual (IA) e não se faz passar por pessoa. **Logs:** o erro de uma ferramenta regista só os nomes dos argumentos.
  - Erros `ai_copilot.accao.*`, `ai_copilot.limite.*`, `ai_copilot.mensagem.*` (pt/en/zh).
  - test(stock): o spec de `get_stock_reservations` fixa o relógio (`jest.useFakeTimers`) — falhava desde 08/12/2026 10:00 UTC, quando as datas fixas das reservas passaram a contar como expiradas.
- **2026-12-08 · [FE] · Antonio Mambo** — `fix/mayra-owasp-llm`
  - fix(mayra): confirmar uma acção envia só o `acaoId`
  - `executeHitlActionApi(acaoId)`; o cartão (texto e voz) confirma pelo `acaoId`; sem ele, mostra `erro.confirmacao_expirada` (pt/en/zh). A caixa de texto aceita até 4000 caracteres. O stream mostra o erro de um 400/429 em vez de recorrer a `/copilot/chat`.

  > **Verificação.** Backend: `tsc` limpo, 397 suites, 4890 testes. Frontend: `tsc` limpo, 578 testes. **Não testado contra a base, com o Gemini real nem no browser.** **Deploy dos dois lados juntos:** um frontend antigo envia `action` + `payload` e recebe 410. Detalhe técnico em `TRD.md` §5.1.

### Fase 119 — Financeiro: ler pede a permissão Financeiro, não a do Dashboard (8 Dez 2026)

- **2026-12-08 · [BE] · Antonio Mambo** — `fix/financeiro-permissao-ler`
  - fix(financeiro): ler pede VER_FINANCEIRO em vez de VER_DASHBOARD
  - As 7 rotas de leitura (`/finance/lucro`, `dre-summary`, `cash-flow-projection`, `contas-receber`, `contas-pagar`, e as duas das despesas por loja) pediam `VER_DASHBOARD`: quem tinha o Dashboard via as contas da empresa, e marcar «Financeiro» em leitura na matriz não dava acesso a nada. O menu e a rota do frontend já verificavam `read:financeiro`; a Mayra (Fase 118) também.
  - Migração `20261208120000_financeiro_ler_pede_financeiro` (só acrescenta): `read:financeiro` aos perfis das empresas criados antes da `20261118150000` (quando a linha nasceu) que tinham o Dashboard e nenhuma linha do Financeiro — não perdem o que viam. Os criados depois ficam como a empresa os marcou (ex.: «Gestor sem financeiro» deixa de ver o Financeiro). Perfis de sistema sem mudança: o Gestor já o tinha.
  - Cache de permissões `permissions:v4` (a migração muda perfis em uso).
  - Mayra: `get_profit_margin_analysis` (lucro bruto, o mesmo que `/finance/lucro`) passa de `VER_DASHBOARD` a `VER_FINANCEIRO`.
  - `financeiro-permissoes.spec.ts`: falha se uma rota do Financeiro pedir outra permissão que não `VER_FINANCEIRO`/`GERIR_FINANCEIRO`.
- **2026-12-08 · [FE] · Antonio Mambo** — `fix/financeiro-permissao-ler`
  - fix(menu): o Financeiro só aparece a quem tem read:financeiro
  - A entrada do menu e a rota `/financeiro` abriam-se pelo cargo de gestor, mesmo sem o Financeiro no perfil (a página só dava 403). Passam a exigir `read:financeiro` (ADMIN e SUPER_ADMIN passam sempre). Regra do menu extraída para `app/layout/entradaVisivel.ts`, com a marca `soPelaPermissao` (o cargo não chega); a rota usa `requiredPermission` sem `roles`.
  - fix(menu): todas as entradas com permissão só aparecem a quem a tem
  - `soPelaPermissao` em todas as entradas que têm permissão (os `roles` delas saíram, já não contavam), por decisão do utilizador: o servidor não aceita ninguém pelo cargo nessas páginas. Com os perfis de sistema, o Gestor deixa de ver CRM e Permissões, e o Armazenista Necessidades, Requisições e Compras — páginas que só lhes davam 403. Ficam pelo cargo as Configurações da Empresa (o relatório diário do gestor usa `RolesGuard`) e as entradas da plataforma.
  - fix(rotas): as páginas da empresa só abrem com a permissão do perfil
  - `router/permissaoDaPagina.ts` (`PERMISSAO_DA_PAGINA`): a permissão de cada página, usada pelo menu e pela rota, para não divergirem. As rotas passam a `soComPermissao(...)` (`ProtectedRoute` com `requiredPermission`, que aceita várias — basta uma). Antes, Dashboard, Utilizadores, Permissões, E-commerce e RH abriam pelo cargo, e Stock, Armazéns, Transferências, Necessidades, Requisições, Compras, Conferência, Promoções, Precificação, Vendas, Lojas e CRM não tinham guarda nenhuma além da sessão.
  - A página inicial (`/`) passa a ser `destinoInicial`: a do cargo se o perfil a abre, senão a primeira do menu que abre, senão o Histórico. Sem isto, um gestor sem o Dashboard era recusado em `/dashboard`, mandado para `/` e de volta, sem fim. Recusa de página mostra «Sem permissão para aceder a esta página».

  > **Verificação.** Backend: `tsc` limpo, 398 suites, 4892 testes; o spec novo falha com uma rota posta de volta em `VER_DASHBOARD`. Frontend: `tsc` limpo, 599 testes. **Menus e rotas não testados no browser.** **A migração não foi corrida** (não há base local): ensaiar num branch do Neon antes do deploy. **Deploy dos dois lados juntos.**

### Fase 120 — IA: limites de uso fora do chat e auditoria das dependências (8 Dez 2026)

- **2026-12-08 · [BE] · Antonio Mambo** — `fix/ia-limites-e-auditoria`
  - fix(ia): as leituras e análises automáticas contam para os limites de uso da IA
  - O `LimiteDaMayraService` (Fase 118) passa a cobrir as outras chamadas ao Gemini feitas a pedido de alguém, com o mesmo orçamento por pessoa e por empresa: ler um produto de fotografias (ERP), a mensagem sugerida do CRM, a análise de uma excepção de inventário e a análise das necessidades de compra (só quando vai ao Gemini, não quando vem da cache). Antes, só o limite global de 300 pedidos/min por IP.
  - Portal do fornecedor: ler um artigo de fotografias e ler um catálogo de um documento contam por utilizador do portal e por organização (`registarPedidoDoFornecedor`, novo), além do `@Throttle` por IP que já tinham.
  - A leitura dos documentos do estafeta já tinha limite próprio (10/hora, na base de dados) e ficou igual.
  - Mensagens `ai_copilot.limite.*` (pt/en/zh) falam de «inteligência artificial», não só da Mayra.
  - `limite-da-mayra.rotas.spec.ts`: em cada uma das cinco rotas, o limite vem antes do serviço pago e um pedido recusado não lhe chega. Testes do fornecedor no spec do serviço; o da análise de necessidades confirma que a cache não conta.
  - ci: `auditoria-dependencias.yml` — `npm audit --omit=dev --audit-level=high` em cada push para a `main` e pull request que mude as dependências, e às segundas-feiras. À parte do `deploy.yml`, de propósito: não bloqueia deploys. **Fica a vermelho até se corrigirem as vulnerabilidades de hoje** (backlog; as que não pedem versão maior já foram, no mesmo dia).
- **2026-12-08 · [FE] · Antonio Mambo** — `ci/auditoria-dependencias`
  - ci: `auditoria-dependencias.yml`, o mesmo do backend (o primeiro workflow do frontend; o deploy continua na Vercel).
- **2026-12-08 · [BE] · Antonio Mambo** — `chore/npm-audit-fix`
  - chore(deps): `npm audit fix` sem `--force`, mais `npm update brace-expansion` (o `audit fix` deixou-a na 1.1.15, e o `minimatch` aceita a 1.1.22). Só muda o `package-lock.json`; o `package.json` fica igual.
  - Produção (`--omit=dev`): de 26 (1 crítica, 18 altas, 7 moderadas) para 13 (7 altas, 6 moderadas). Saíram, entre outras, `proxy-addr`, `body-parser`, `multer`, `sharp`, `ws`, `socket.io-*`, `engine.io` e `js-yaml`. O que fica só se resolve com versão maior (ver o backlog).
  - Verificado: `tsc`, 399 suites / 4909 testes, `nest build` e arranque dos 62 módulos.
- **2026-12-08 · [FE] · Antonio Mambo** — `chore/npm-audit-fix`
  - chore(deps): o `npm audit fix` do npm 10.9.9 rebenta neste projecto (`Cannot read properties of null (reading 'edgesOut')`, defeito do npm a resolver os *peers* do `vite`/`vitest`). Feito com `npm update` dos pacotes vulneráveis, dentro das versões do `package.json`; o `vite` e o `vitest` com `npx npm@11 update vite vitest`. O lockfile continua na versão 3 e o `npm ci` do npm 10 instala-o. Só muda o `package-lock.json`.
  - Cuidado: o lockfile do frontend é escrito pelo npm 11. Um `npm install`/`update`/`audit fix` com o npm 10 apaga o campo `libc` (glibc/musl) dos binários Linux e, sem ele, o build na Vercel instala as duas variantes. Usar `npx npm@11 …` para mexer nas dependências (o `npm ci` do npm 10 só lê, não faz mal). Os `libc` que se perderam pelo caminho foram repostos a partir dos manifestos publicados, sem mudar versões.
  - Versões: `axios` 1.22.0, `zod` 4.6.7, `react-router(-dom)` 7.18.7, `dompurify` 3.5.1, `follow-redirects` 1.16.3, `socket.io-parser` 4.2.7, `vite` 8.4.2, `vitest` 4.1.12, `postcss` 8.5.34.
  - Produção: de 10 altas para 3, todas do mesmo `ws` (ver o backlog).

  > **Verificação.** `tsc` limpo; a aplicação compilada arranca e monta os 62 módulos (pára só por não haver base de dados local). Os três workflows são YAML válido, mas **ainda não correram no GitHub**. Auditoria local das dependências de produção: backend 1 crítica, 18 altas e 7 moderadas; frontend 10 altas.

### Fase 121 — Base de dados e ficheiros passam do Neon para o Supabase (10 Dez 2026)

- **2026-12-10 · [BE] · Antonio Mambo** — `chore/migracao-neon-supabase`
  - chore(prisma): `directUrl = env("DIRECT_URL")`. As migrações vão pela ligação de sessão e a app pelo *Transaction pooler* (`pgbouncer=true`). Sem `DIRECT_URL`, o `prisma migrate`/`validate` falha (P1012) e o contentor não arranca; o cliente em execução não precisa dela. O `.env.example` passa a documentar as duas ligações e o storage do Supabase.
  - feat(scripts): `npm run migracao:comparar` (`scripts/comparar-bases-dados.ts`). Compara duas bases tabela a tabela: número de linhas e uma impressão digital do conteúdo (md5 de cada linha, ordenado, com `extra_float_digits = 3`) e as sequências. Só lê, numa transacção REPEATABLE READ, e só termina com código 0 se tudo coincidir.
  - feat(scripts): `npm run storage:testar` (`scripts/testar-storage.ts`). Prova o storage de ponta a ponta com o `S3StorageService`: WebP, upload, URL assinado, leitura e apagar.
  - docs: `Docs/migracao_neon_supabase.md`, o guia por fases (preparação, ensaio, código, corte, depois), com as regras e os problemas conhecidos.
  - **Corte a 10/12/2026, das 12:43 às 13:27 (Maputo), com a API parada.** Dump e restore das 138 tabelas; imagens copiadas com `rclone`; no Fly, `DATABASE_URL` e `AWS_*` trocados e `DIRECT_URL` acrescentada; o merge `a781a53` fez de deploy. O Neon ficou intacto, como rollback.
  - Supabase: Data API desligada; `anon` e `authenticated` sem permissões no `public`; RLS em todas as tabelas (`ensure_rls`). Extensão `unaccent` instalada no schema `extensions` para igualar o Neon (a app não a usa).

  > **Verificação.** 400 suites, 4921 testes; `nest build` limpo. Com a API parada: 138 tabelas iguais em linhas e conteúdo (7 503 linhas), `migrate status` em dia (91 migrações), `migrate diff` sem diferenças, 352 ficheiros iguais (9 490 650 bytes). Depois do deploy: health 200, sem migrações pendentes, a app ligada ao Supabase e nenhuma ligação no Neon. 3 imagens abertas por link assinado com os valores do Fly: HTTP 200, WebP válido. **Não testado na aplicação** (login, imagens no backoffice, upload, uma venda): fica para o responsável. **O deploy sem máquinas criou 2**; voltou-se a 1. Sem frontend: nenhuma rota mudou.

### Fase 122 — O sistema passa a chamar-se ControlBusiness (10 Dez 2026)

- **2026-12-10 · [BE+FE] · Claude Code** — `chore/rebrand-controlbusiness` nos dois repositórios
  - **Pedido do utilizador:** o nome do sistema passa a ser ControlBusiness; tudo o que mencionava ControlCore tem de mudar.
  - chore(marca) [BE]: texto visível — e-mails (pt/en/zh) e o remetente «ControlBusiness Support», rodapé do relatório diário, personas e prompts da Mayra (texto, voz, excepções do inventário, necessidades) e a descrição da tool de assinatura, título do Swagger, emissor do QR do MFA, nomes por omissão (organização no login, plataforma do estafeta, Super Admin, empresa no recibo), criador do Excel exportado, mensagem do teste de webhook.
  - chore(marca) [FE]: todos os textos de `src/locales/{pt,en,zh}`; o site escreve Control**Business** (`NOME_DESTAQUE` «Business»); título da página, Sidebar, Header, mercado, registo do estafeta, manifesto e notificações da PWA do estafeta; a chave `entrar_controlcore` do portal passa a `entrar_controlbusiness`. O monograma «CB» já servia.
  - chore(marca): identificadores internos — `userAgent` da auditoria, `User-Agent: ControlBusiness-Webhooks/1`, eventos `controlbusiness:*` e chaves `controlbusiness.*.modo` do `localStorage`, e-mail técnico `@controlbusiness.internal` (só contas novas), remetente de reserva `support@controlbusiness.com` (só sem `SMTP_USER`), pacotes `controlbusiness-backend` e `controlbusiness-frontend`. Acrescentados sem tirar os antigos: `controlbusiness1/123` nas senhas proibidas (BE e FE) e a coluna «codigo controlbusiness» na importação do catálogo do fornecedor.
  - feat(auth): audiências JWT `controlbusiness-*` (conta de cliente, estafeta, socket de entregas, desafio MFA). A validação aceita também as `controlcore-*` (`audienciasAceites`, `src/shared/audiencias-jwt.ts`), para a mudança não terminar as sessões abertas.
  - feat(entrega): os webhooks de saída levam `X-ControlBusiness-Evento`, `-Id` e `-Assinatura` **e**, com os mesmos valores, os `X-ControlCore-*`. O webhook de entrada lê `X-ControlBusiness-Assinatura` e, na falta dele, `X-ControlCore-Assinatura`.
  - chore(prisma): migração `20261210140000_marca_controlbusiness` — `ProdutoSaaS.CONTROLCORE` → `CONTROLBUSINESS` (`RENAME VALUE`, sem reescrever linhas) e o valor por omissão de `planos.produto`; `cliente_eventos.sistemaOrigem` passa a `'controlbusiness'` por omissão e nas linhas que tinham `'controlcore'`. Nenhum código lê estes valores além do schema.
  - docs: comentários do código, README, CONTRIBUTING, `.env.example` (o bucket passa a `controlbusiness-storage`, o real desde a Fase 121), TRD §1 e a skill `feature-planner`. As fases anteriores deste plano e o guia da migração para o Supabase ficam como estão: são registo do que aconteceu.

  > **Ficam com o nome antigo, de propósito.** Os rótulos HKDF `corebusiness-mfa-*` de `src/shared/mfa.ts`. A infraestrutura, que exige acções fora do código: app Fly `srg-controlcore-api` (o Fly não renomeia apps), projecto Vercel `controle-core-front-end`, repositórios `SRGControleCore` e `ControleCore_FrontEnd`, secret `FLY_CONTROLCORE_ACESS_TOKE`, projectos do Infisical, pastas locais. O vídeo do login, cujo conteúdo mostra «ControlCore» (ecrã final e telemóveis). Os relatórios antigos em `testsprite_tests/`.
  >
  > **Verificação.** Backend: 401 suites, 4927 testes, `nest build` e `tsc --noEmit` limpos, `prisma validate` válido. Frontend: `tsc -b` e `vite build` limpos, 42 ficheiros, 612 testes. A largura de «ControlBusiness» na Sidebar foi medida no Chrome headless com a Plus Jakarta Sans: 128 px dos 132 disponíveis, numa linha. **Não verificado:** os ecrãs no browser, um e-mail real, e a migração contra uma base de dados (não há Postgres local, e o `.env` local aponta para o Neon).
  >
  > **Notas de deploy.** Backend primeiro (traz a migração, as audiências e os cabeçalhos), frontend depois. Sem variáveis novas. Quem tem o MFA configurado continua a ver «ControlCore» na app de autenticação até voltar a ler o QR; os códigos não mudam. Cada utilizador perde uma vez a escolha grelha/lista nas vitrines.

### Fase 123 — Vídeo do login refeito com o nome ControlBusiness (10 Dez 2026)

- **2026-12-10 · [FE] · Claude Code** — `feat/video-login-controlbusiness`
  - **Pedido do utilizador:** analisar o vídeo do login e fazer um melhor, onde esteja escrito ControlBusiness.
  - **O que o vídeo antigo tinha:** «ControlCore» no cartão final e dentro dos telemóveis; roxo e um logótipo que não eram os da marca (o site e o painel do login são azul-noite, com o cubo isométrico); legendas e etiquetas pequenas demais para os ~600 px a que é mostrado; o ponto de venda em inglês com as legendas em português; transições desfocadas, com o primeiro fotograma (o que fica parado com `prefers-reduced-motion`) um borrão escuro, e um salto no loop.
  - feat(login): `src/assets/videos/controlbusiness-lancamento.webm` (substitui `controlcore-lancamento.webm`; VP9, 1280×720, 15 s, sem áudio, 1,04 MB). Uma venda atravessa o sistema: «Uma venda na caixa» (Arroz Agulha 1kg, 70,00 MT), «O stock baixa sozinho» (48 → 47), «O dia fica somado» (faturação 12.371,60 → 12.441,60 MT, 87 → 88 vendas) e «A Mayra já sabe» (responde com os mesmos números). Janela da aplicação com a barra lateral «CB ControlBusiness»; em cada cena a câmara aproxima-se do número que muda. Começa e acaba no cartão da marca (cubo, Control**Business**, «No controlo do seu negócio.»).
  - feat(scripts): `scripts/video-login/` — `video.html` (a animação, com as fotografias de produto recortadas de `HeroPages/POS.png`) e `gravar.cjs` (grava e codifica; `amostra` para rever). Refazer o vídeo é editar o HTML e correr o script.

  > **Verificação.** Loop: SSIM 0,9998 entre o último e o primeiro fotograma. O script do repositório regenera o mesmo vídeo (SSIM 1,000 com o revisto). No `vite preview`, em Chrome a 1440×900: `/login` carrega o ficheiro novo, toca sem erro, a 608 px de largura, e os números de cada cena lêem-se a esse tamanho. `tsc -b` e `vite build` limpos, 42 ficheiros, 612 testes. **Não verificado** noutros browsers além do Chrome.
  >
  > **Notas de deploy.** Só frontend; sem variáveis novas.

### Fase 124 — Vídeo do login sem caixa à volta: fundo transparente (10 Dez 2026)

- **2026-12-10 · [FE] · Claude Code** — `fix/video-login-bordas-limpas`
  - **Pedido do utilizador:** o vídeo tinha sombra nas bordas; devia ter as bordas limpas e encaixar no painel do login.
  - **Causa:** o `<video>` tinha `boxShadow` e `borderRadius: 16`. E o próprio vídeo trazia um fundo (gradiente, pontos a outra escala e duas manchas azuis cortadas pela borda) que não coincidia com o do painel naquela posição: o rectângulo via-se mesmo sem sombra.
  - fix(login): sem sombra nem cantos; `mask-image` esbate as bordas (4 % dos lados, 7 % em cima e em baixo — só apanha fundo, o conteúdo do vídeo fica a ≥ 62 px e ≥ 76 px da borda).
  - feat(login): o vídeo passa a ter fundo transparente (VP9 com canal alfa, 1,26 MB) e o painel vê-se por trás. O Safari e os browsers WebKit não mostram transparência em VP9 (pintariam preto nas sombras): levam `controlbusiness-lancamento-opaco.webm` (0,96 MB), escolhido por `semVideoTransparente()` (user agent WebKit sem `Chrome/`). Só um dos dois é descarregado.
  - feat(scripts): `video.html` sem fundo próprio (`?fundo` para rever); `gravar.cjs` grava com `omitBackground` e codifica os dois ficheiros.

  > **Verificação.** Capturas do painel a 1900×880, antes e depois, em três momentos (cartão da marca, painel do dia, Mayra). No Chrome (vídeo transparente) já não há caixa: os pontos e as manchas do painel continuam por trás do vídeo. Com o user agent do Safari carrega o opaco; resta uma zona ligeiramente mais escura no canto superior direito, onde o vídeo opaco tapa a mancha do painel. Canal alfa confirmado (`alpha_mode=1`, alfa de 0 a 255); 450 fotogramas em cada ficheiro; loop: SSIM 0,993 (transparente) e 0,994 (opaco) entre o último e o primeiro fotograma. O `<video>` mantém 16:9 de 1024×600 a 2560×1300, por isso a máscara coincide com as bordas da imagem. `tsc -b` e `vite build` limpos, 42 ficheiros, 612 testes. **Não verificado** num Safari ou num Firefox reais.
  >
  > **Notas de deploy.** Só frontend; sem variáveis novas.

### Fase 125 — Descarregar, imprimir e partilhar todas as listas (18 Dez 2026)

- **2026-12-18 · [BE+FE] · Claude Code** — `feat/exportar-partilhar-listas` nos dois repositórios
  - **Pedido do utilizador:** em todos os ecrãs com listas ou tabelas (produtos, funcionários, histórico, transferências…), descarregar, imprimir e partilhar por WhatsApp ou e-mail; e, em cada loja, no inventário ou na transferência, imprimir a lista de produtos que a loja tem naquele momento. Primeiro as rotas no backend, com a lógica de cada lista; depois os caminhos no frontend.
  - feat(exportacao) [BE]: `GET /exportacoes/:lista` (PDF, Excel, CSV) e `POST /exportacoes/:lista/email`, com a autorização da listagem (perfil, permissões, módulo), limites em constantes (5 000 linhas, 20 e-mails por hora) e registo no Histórico. 50 listas, cada uma no módulo da sua consulta (TRD §3.2m). `stock-da-loja` é a lista de produtos de uma loja (ou de um armazém) naquele momento, com folha de contagem; `inventario-contagem` respeita o inventário cego.
  - refactor(auditoria) [BE]: a regra de quem vê o histórico de quem passa para `alvo-do-historico.ts`, usada pela listagem e pela exportação.
  - feat(i18n) [BE]: `src/i18n/{pt,en,zh}/exportacoes.json` (títulos, colunas, valores); o PDF em mandarim sai em inglês.
  - feat(exportacao) [FE]: `shared/exportacao/` — `MenuExportar` (PDF, Excel, CSV, Imprimir, Partilhar, WhatsApp, E-mail) e `EnviarPorEmailModal`; `ExportarStockDaLoja` em `features/lojas`. O menu está em todas as listas, com os filtros do ecrã: catálogo, categorias, stock e os seus separadores, detalhe de uma posição, inventário (ciclos e folha de contagem, também para o operador), transferências e a guia de cada pedido em massa, necessidades, RH, utilizadores, perfis, histórico, lojas, armazéns, empresas, clientes e CRM, fornecedores, compras e cada pedido, conferência, avisos de expedição, caixas, financeiro, promoções, precificação, entregas, pedidos online, pedidos de clientes, requisições, módulos e adesões.
  - refactor [FE]: saem o `BotaoExportarPDF`, o `exportarTabelaPDF` e os PDF feitos à mão com jsPDF (produtos, empresas, utilizadores, histórico). O recibo de venda fica.
  - test: `ExportarListaUseCase` (404, perfil, permissões, ADMIN, módulo, filtros, corte), `EnviarListaPorEmailUseCase` (limite, falha de envio), e-mail em mandarim, catálogo `exportacoes` em três línguas, inscrição das 50 listas no arranque, permissões dos exportadores na matriz; frontend: filtros, nome do ficheiro, ligação do WhatsApp.

  > **Verificação.** Backend: 405 suites, 4 975 testes, `tsc --noEmit` limpo. Frontend: `tsc -b`, `oxlint` e `vite build` limpos, 42 ficheiros, 618 testes; as 50 listas do servidor têm um ecrã que as chama. **Não verificado:** os ecrãs no browser, a impressão e a folha de partilha num telemóvel real, e um e-mail real com anexo.
  >
  > **Notas de deploy.** Backend primeiro (traz as rotas), frontend depois. Sem migrações e sem variáveis novas.

### Fase 126 — Caixas: sessões consistentes e fecho pelo gestor (18 Dez 2026)

- **2026-12-18 · [BE+FE] · Claude Code** — `fix/caixas` nos dois repositórios
  - **Pedido do utilizador:** analisar a lógica de criar, abrir, fechar e gerir caixas (ponto de partida: «Este caixa já está a ser operado por outro utilizador» sem forma de o libertar) e corrigir todos os problemas encontrados.
  - fix(caixa) [BE]: fecho pelo gestor (`POST /caixas/gestao/sessao/:id/fechar`, `GERIR_CAIXA`, motivo obrigatório) e `SessaoCaixa.fechadoPorId`; a mensagem de caixa ocupado diz quem e desde quando; a lista de caixas traz a sessão aberta de cada um. Recusa desactivar ou apagar um utilizador com caixa aberto, e desactivar um caixa aberto.
  - fix(caixa) [BE]: o fecho tranca a sessão e apura dentro da transacção; venda, anulação, sangria, reforço e acerto do estafeta só gravam com a sessão aberta. Dois fechos simultâneos não lançam a quebra duas vezes; uma venda a meio do fecho entra nas contas ou é recusada.
  - fix(caixa) [BE]: apuramento em decimal arredondado ao cêntimo — acabam as quebras de 0,0000000000009 MT (metade das sessões com contagem certa); a quebra leva a loja do caixa.
  - fix(caixa) [BE]: no máximo uma sessão aberta por caixa e por operador (índices únicos parciais, criados só se não houver duplicados); a empresa da sessão gravada na abertura (e preenchida nas antigas), o assistente volta a ver os caixas abertos.
  - perf(caixa) [BE]: histórico por páginas, sem as vendas; as vendas de uma sessão numa rota própria. Sem `pagina` nem `limite`, o formato antigo (limitado a 50 sessões) para os PDV em cache.
  - fix(caixa) [BE]: nomes de caixa sem espaços nas pontas e únicos sem distinguir maiúsculas, também ao reactivar.
  - fix(caixa) [FE]: PDV — caixas ocupados marcados, falha de rede já não pede para abrir caixa, confirmação ao fechar com 0, «Vendas em numerário» em vez de um «Total facturado» que não o era. Histórico — páginas, vendas ao abrir, anuladas visíveis, «Fechada por», fecho pelo gestor. Lojas › Caixas — quem tem cada caixa aberto, fechar sessão, mudar nome, reactivar (antes dava erro de propósito); o modal da loja mostra a razão das recusas.
  - test: apuramento do fecho (incl. ruído binário), fecho pelo operador/gestor/Super Admin, outra empresa, fecho concorrente, venda/anulação/acerto com a sessão fechada entretanto, desactivação com caixa aberto, nome em branco; frontend: só o 404 quer dizer «sem sessão».

  > **Verificação.** Backend: 407 suites, 4 995 testes, `tsc --noEmit` limpo; `prisma migrate diff` contra a main coincide com a migração. Frontend: `tsc -b`, `oxlint` e `vite build` limpos, 43 ficheiros, 621 testes. **Não verificado:** os ecrãs no browser e o comportamento concorrente contra uma base de dados real (os testes simulam a transacção).
  >
  > **Notas de deploy.** Backend primeiro: traz a migração `20261218120000_caixas_sessoes_consistentes` (coluna `fechadoPorId`, empresa das sessões, índices) e as rotas novas; o histórico passa a `{ itens, total, … }` quando se pede `pagina`/`limite`, e sem eles mantém a lista antiga (50 sessões, com vendas), para um PDV em cache não rebentar. Se o registo do arranque tiver o aviso «há caixas com mais de uma sessão ABERTA», fechar as duplicadas pela gestão e criar o índice à mão. Sem variáveis novas.

### Fase 127 — Stock: transferências, reservas, custo, lotes e inventário consistentes (18 Dez 2026)

- **2026-12-18 · [BE+FE] · Claude Code** — `fix/stock-transferencias-inventario` nos dois repositórios
  - **Pedido do utilizador:** verificar a lógica de transferências de stock, inventário, recepção de stock, abate na origem e aumento no destino, e corrigir todos os problemas encontrados (18 pontos: 6 graves, 7 médios, 5 menores).
  - fix(inventario) [BE]: um produto em várias prateleiras era ajustado uma vez por prateleira e a perda lançada outras tantas; a recontagem comparava uma prateleira com o teórico do armazém inteiro. A divergência passa a ser do stock em todo o fluxo (reconciliação, recontagem, previsão, fecho), com uma excepção por stock.
  - fix(inventario) [BE]: o fecho voltava a aplicar o ajuste que o gestor já tinha aprovado, e ajustava o que ele tinha rejeitado; os dois caminhos de fecho davam stocks diferentes. Agora há um só fecho, que respeita as decisões finais do gestor. Recontagens por fazer e divergências na fila sem decisão não impedem o fecho directo (é o atalho), mas aparecem como avisos.
  - fix(inventario) [BE]: dois cliques em «Fechar» ou em «Aprovar» já não ajustam nem lançam despesas duas vezes (estado reservado primeiro, decisão com condição e na mesma transacção que o ajuste, ciclo trancado); não se decide nem se reconta num ciclo encerrado; o fecho tem 120 s em vez de 5; o motivo do ajuste já não diz «undefined».
  - fix(inventario) [BE]: teórico no momento da contagem (as vendas entre a contagem e a reconciliação já não aparecem como sobras); valorização ao custo de referência em todo o lado.
  - fix(transferencias) [BE]: nenhuma transição repete reserva, abate ou entrada; aprovar, propor e listar contam as reservas online; o PDV, o catálogo público e os pedidos online contam as reservas das transferências; reservas e trânsito nunca abaixo de 0.
  - fix(transferencias) [BE]: o custo e os lotes acompanham a mercadoria (origem → trânsito → destino), também na transferência directa, que passa a recusar produtos diferentes e quantidades acima do livre; a perda em trânsito entra como despesa.
  - fix(compras) [BE]: o custo médio calcula-se com a posição trancada (duas recepções simultâneas já não o estragam); posições sem custo já não puxam o custo global para baixo.
  - fix [BE]: auditoria, necessidades, despesas e relatórios só depois do commit (`EventosAposTransacao`).
  - fix(inventario) [FE]: o modal de fecho serve o fecho directo e o final, com razões de bloqueio, avisos e o tratamento de cada divergência; «Encerrar ciclo» mostra o resumo antes de confirmar.
  - test: transições repetidas e concorrentes, reservas cruzadas, lotes e custo na expedição e recepção, perda em trânsito, eventos adiados, prateleiras múltiplas, teórico no momento da contagem, recontagem por stock, decisão repetida, ciclo fechado, fecho pelos dois caminhos (incl. o fluxo completo §14 até ao encerramento).

  > **Verificação.** Backend: 411 suites, 5 104 testes, `tsc --noEmit` limpo; `prisma migrate diff` contra a main coincide com a parte estrutural da migração. Frontend: `tsc -b`, `oxlint` e `vite build` limpos, 43 ficheiros, 621 testes. **Não verificado:** os ecrãs no browser e o comportamento concorrente contra uma base de dados real (os testes simulam as transacções).
  >
  > **Notas de deploy.** Backend primeiro: traz a migração `20261218180000_stock_transferencias_inventario_consistentes` (coluna `custoUnitario`, tabela `transferencias_loja_lotes`, correcção de reservas/trânsito negativos e do custo médio das posições a 0). A previsão de fecho muda de forma (`bloqueios`, `avisos`, `tratamento`): o frontend antigo continua a funcionar, mas mostra só parte. Sem variáveis novas.

### Fase 128 — CRM comercial, F0 e F1: fundações e cadastro progressivo (19 Dez 2026)

- **2026-12-19 · [BE+FE] · Antonio Mambo** — `feat/crm-comercial-fundacoes` nos dois repositórios (plano §4.17, F0 e F1; AC01, AC02)
  - feat(crm) [BE+FE]: permissões `oportunidades` (`read`/`write`/`manage`) e `crm_regras` (`manage`), com migração aditiva a copiar direitos de `clientes`; catálogo `crm_motivos` (`PERDA`, `ESPERA`, `PROCURA`) com motivos iniciais por empresa e secção «Motivos» nas Definições do CRM.
  - feat(crm) [BE+FE]: cadastro mínimo com `clientes.nome` opcional (nome ou telefone válido de 7 a 15 algarismos), `nomeDeExibicao` em todo o sistema e nas exportações, dados comerciais (tipo, origem, localização, loja de origem, responsável, etiquetas, perfil comercial, sugestões via `GET /clientes/sugestoes`) e controlo de versão concorrente (`versao`, 409 `crm.conflito_versao`).
  - feat(crm) [BE+FE]: detecção de possíveis duplicados na criação (telefone, e-mail, NUIT) com 409 `crm.cliente.possivel_duplicado`, motivo obrigatório para criar mesmo assim e entrada na fila de fusão; contactos da empresa (`cliente_contactos`) com papéis `SOLICITA`/`DECIDE`/`RECEBE`; preferências de contacto por pessoa/canal/finalidade (`contactoId`, `evidencia`, bloqueio prevalece na fusão); notas do cliente (`cliente_notas`) e eventos `NOTA_ADICIONADA` / `RESPONSAVEL_ALTERADO` na cronologia.

  > **Notas de deploy.** As 5 migrações (`20261219100000` a `20261219140000`) foram aplicadas em produção a 2026-12-19 antes do merge, após `pg_dump` (`backups/supabase-producao-2026-12-19-antes-fase125.dump`, 1,5 MB) e ensaio em `ROLLBACK`. Backend primeiro, frontend depois.

### Fase 129 — CRM comercial, F2: pedidos de procura (19 Dez 2026)

- **2026-12-19 · [BE+FE] · Antonio Mambo** — `feat/crm-pedidos-procura` nos dois repositórios (plano §4.17, F2; AC03)
  - feat(crm) [BE]: `pedidos_cliente` alargado (artigo opcional do catálogo, quantidade, unidade, `CanalComercial`, `EstadoProcura`, causa, pedido de aviso, `duplicadoDeId`, observação, stock observado, resolução, `versao`) e evento `PROCURA_REGISTADA` na cronologia do cliente.
  - feat(perfil) [BE+FE]: restrição por loja no CRM comercial (`lojasPermitidas` sobre `perfil_lojas`; perfil sem lojas ou administrador vê todas), `GET`/`PUT /perfis/:id/lojas` e secção «Lojas no CRM comercial» em Permissões.
  - feat(pos+crm) [BE+FE]: regra única de registo de procura no POS (`POST /pedidos-cliente`) e no CRM (`POST /crm/procura`), com `FormularioProcura` e `EscolherArtigo` partilhados, causa sugerida pelo stock e aviso condicionado a cliente identificado.
  - feat(crm) [BE+FE]: aba «Procura» no CRM (`GET /crm/procura`, `GET /crm/procura/lojas`, `GET /crm/procura/resumo`, `PATCH /crm/procura/:id`, `POST /crm/procura/:id/cliente`), com filtros, disponibilidade em tempo real, resumo da procura insatisfeita por causa e por artigo (quantidades separadas por unidade), mudança de estado, marcação de duplicado (restrita às lojas permitidas), associação/substituição atómica de cliente com confirmação e traduções `pt`/`en`/`zh`.
  - feat(procura) [BE]: exclusão de `DUPLICADO` no ranking do Stock, na exportação `pedidos-cliente` e nas ferramentas da Mayra (`get_unmet_demand` e `get_stores_overview`).

  > **Verificação.** Backend: 433 suites (incluindo os 5 testes HTTP em loopback e os 30 testes de `GerirProcuraUseCase`), `nest build` limpo. Frontend: 52 ficheiros (679 testes, incl. `paridade.test.ts` e `procura.test.ts`), `oxlint` e `tsc -b && vite build` limpos.
  >
  > **Notas de deploy.** Backup de produção `backups/supabase-producao-2026-12-19-antes-fase128.dump` (1,52 MB) e ensaio em `ROLLBACK` da migração aditiva `20261219150000_pedidos_procura` concluídos sem erros em 2026-12-19. Backend primeiro (migração corre no arranque do Fly.io); frontend só depois de `GET /api/v1/health` responder 200.

### Fase 130 — Rentabilidade das lojas: custos, resultado e stock investido por loja (20 Dez 2026)

- **2026-12-20 · [BE+FE] · Antonio Mambo** — `feat/rentabilidade-lojas` nos dois repositórios (plano §4.18)
  - feat(financeiro) [BE]: `GET /finance/rentabilidade-lojas?de=AAAA-MM&ate=AAAA-MM` (`VER_FINANCEIRO`, até 12 meses). Domínio puro `rentabilidade-lojas.ts`: vendas líquidas (sem IVA nem taxas de entrega), CMV (`Venda.totalCogs`), margem bruta, taxas de entrega e sobras de caixa como outras receitas, custos por categoria e por grupo com o peso nas vendas, resultado «de porta», ranking, custos da sede à parte, resultado da empresa, stock investido (recepções e transferências a custo) e valor do stock hoje; avisos `salarios_duplicados`, `sem_vendas`, `sem_custos`, `margem_negativa` e `recibos_sem_loja`. Somas em cêntimos.
  - feat(financeiro) [BE+FE]: 16 categorias de despesa novas (encargos sociais, subsídios, formação e fardamento, condomínio, gerador, sistemas, controlo de pragas, recolha de lixo, embalagens, marketing, comissões de pagamento, seguros, serviços profissionais, encargos bancários, amortizações, quebras e perdas), arrumadas em 7 grupos; selector com `optgroup`.
  - feat(hr+salario) [BE+FE]: «Loja onde trabalha» (`users.lojaId`) ao criar e ao editar um funcionário (`PATCH /hr/funcionarios/:id` aceita `cargo` e `lojaId`, `null` tira a loja); o recibo de vencimento grava a loja (`recibos_vencimento.lojaId`); os salários do RH contam na loja com 4% de INSS patronal (`TAXA_INSS_PATRONAL`).
  - feat(inventory+caixa) [BE]: as perdas de inventário passam a ter a loja do armazém e `QUEBRAS_PERDAS`; quebras de caixa e perdas em trânsito ganham `QUEBRAS_PERDAS`; as despesas antigas do sistema sem categoria lêem-se como `QUEBRAS_PERDAS`.
  - feat(financeiro) [FE]: separador «Rentabilidade das lojas» no Financeiro (mês ou acumulado do ano; indicadores; lojas por resultado com a mais rentável destacada; sede e empresa; conta de resultados, custos por grupo e categoria, stock investido e avisos por loja; «Adicionar custo» e «Custo fixo mensal»), em `pt`/`en`/`zh`.
  - fix(i18n) [BE]: o `pt` de `financeiro.mes_invalido` dizia «Ms invlido».

  > **Verificação.** Backend: `tsc`, 435 suites (5405 testes, incluindo `rentabilidade-lojas.spec.ts` e `inventory-loss.listener.spec.ts`), `nest build` limpo. Frontend: `tsc`, 53 ficheiros (687 testes, incl. `paridade.test.ts` e `rentabilidade.test.ts`), `oxlint` sem nada nos ficheiros mexidos, `tsc -b && vite build` limpo; o separador renderizado com dados de exemplo em `pt`, `en` e `zh`, sem chaves por traduzir.
  >
  > **Notas de deploy.** Migração aditiva `20261220100000_rentabilidade_lojas` (16 valores de `CategoriaDespesa`, `users.lojaId`, `recibos_vencimento.lojaId`), **aplicada em produção a 2026-12-20 pelo arranque do Fly.io** (`prisma migrate deploy` no `CMD` do `Dockerfile`), no deploy do merge `214e3fa` (Actions `50635980780`, máquina `8656465f714468` saudável às 14:22 UTC). **Sem `pg_dump` antes**, por decisão do utilizador: a máquina do merge não tinha credenciais da base nem `pg_dump`. Confirmação indirecta: o `CMD` só arranca a API se a migração passar, e a rota nova passou de 404 a 401 (existe, pede sessão), com `GET /api/v1/health` a 200. Frontend publicado depois (merge `2d3fce7`, Vercel).

### Fase 131 — Margem bruta sem IVA e compras a fornecedores fora do lucro do DRE (20 Dez 2026)

- **2026-12-20 · [BE+FE] · Antonio Mambo** — `fix/margem-bruta-sem-iva` nos dois repositórios (backlog §3, «Rentabilidade das lojas»)
  - fix(vendas) [BE]: `Venda.grossMargin` passa a ser `totalFinal − totalIva − taxaEntrega − totalCogs` (= subtotal − descontos − CMV). Incluía o IVA, que é do Estado, quando a empresa o cobra. Migração de dados `20261220120000_margem_bruta_sem_iva` recalcula **todas** as vendas antigas (decisão do utilizador); o SQL para desfazer está no cabeçalho da migração.
  - fix(financeiro) [BE]: o DRE (`GET /finance/dre-summary`) passa a ter as linhas que fecham umas com as outras — facturação − IVA cobrado − taxas de entrega = vendas líquidas; − CMV = margem bruta (% sobre as vendas líquidas); + taxas de entrega − despesas pagas = lucro operacional estimado. Regras puras em `domain/dre.ts`, somas em cêntimos. Campos novos: `ivaCobrado`, `taxasEntrega`, `vendasLiquidas`, `comprasFornecedoresPagas`.
  - fix(financeiro) [BE]: as contas a fornecedores criadas pelo sistema (`createdBySystem` com `fornecedorId`: compras de stock) deixam de contar como despesa no lucro do DRE e no DRE da Mayra — o custo dessa mercadoria já entra pelo CMV quando é vendida, e contá-las também descontava a mesma mercadoria duas vezes (decisão do utilizador). Mostram-se à parte, só para informação. O critério está num só sítio (`domain/compras-fornecedor.ts`) e a rentabilidade das lojas passa a usá-lo. As perdas em trânsito não têm fornecedor e continuam a contar.
  - fix(vendas) [BE]: o relatório diário por e-mail calcula a margem % sobre as vendas sem IVA nem taxas de entrega.
  - fix(ai-copilot) [BE]: a Mayra deixa de ler o IVA como lucro — `get_dre_report` usa as regras do DRE (e diz quanto se pagou a fornecedores, fora do resultado), `get_profit_margin` e o desempenho das lojas calculam a % sobre as vendas sem IVA, e a margem das promoções activas é sem IVA. As frases faladas dizem «as vendas sem IVA foram de…».
  - fix(financeiro) [FE]: a demonstração de resultados mostra o IVA cobrado, as taxas de entrega e as vendas líquidas (só quando há IVA ou entregas no mês), a margem como «% das vendas líquidas», a receita das entregas e uma nota com as compras a fornecedores pagas, em `pt`/`en`/`zh`.

  > **Verificação.** Backend: `tsc`, 436 suites (5412 testes, incluindo `dre.spec.ts`, `processar-venda.use-case.spec.ts`, `relatorio-diario.spec.ts`, `resumos-falados.spec.ts` e `desempenho-lojas.spec.ts`), `nest build` limpo; o ESLint não tem problemas novos nos ficheiros mexidos, além de três acessos a `any` no *spec* da venda, no padrão que o ficheiro já usa. Frontend: 53 ficheiros (687 testes, incl. `paridade.test.ts`), `oxlint` limpo nos ficheiros mexidos, `tsc -b && vite build` limpo. **Não testei:** o DRE no browser com dados reais.
  >
  > **Notas de deploy.** Migração só de dados (`UPDATE "vendas"`, sem mudar o esquema), **aplicada em produção a 2026-12-20 pelo arranque do Fly.io**, no deploy do merge `ecab064` (Actions `50643537581`; `GET /api/v1/health` a 200 depois). Sem `pg_dump` antes: a máquina do merge não tem credenciais da base nem `pg_dump` (decisão do utilizador). O `CMD` só arranca a API se a migração passar. Backend primeiro, como sempre; o frontend aguenta o backend antigo (sem os campos novos, as linhas novas só não aparecem). Os números de margem e de lucro do DRE descem nas empresas que cobram IVA e nos meses com compras a fornecedores pagas: é a correcção, não um erro.

### Fase 132 — Exportar a rentabilidade das lojas (20 Dez 2026)

- **2026-12-20 · [BE+FE] · Antonio Mambo** — `feat/exportar-rentabilidade-lojas` nos dois repositórios (a partir de `fix/margem-bruta-sem-iva`; pedido do utilizador)
  - feat(financeiro) [BE]: lista exportável `rentabilidade-lojas` (`GET /exportacoes/rentabilidade-lojas?de=AAAA-MM&ate=AAAA-MM`, `VER_FINANCEIRO`), no mecanismo partilhado das exportações (Fase 125) — PDF, Excel, CSV, imprimir, partilhar e e-mail, sem lógica de exportação nova. Lê o mesmo `RentabilidadeLojasService` do ecrã. A tabela é a conta de resultados de cada loja lado a lado: uma coluna por loja pela ordem do ranking, os custos sem loja (só quando os há) e a empresa; linhas das vendas líquidas, CMV, margem bruta (e %), outras receitas, **cada custo por categoria** (com o grupo; os do RH à parte), total dos custos e resultado (e %). A linha do resultado soma na horizontal (lojas − sede = empresa). Regras puras em `tabelaDaRentabilidade`, com testes.
  - refactor(financeiro) [BE]: os rótulos das categorias de despesa e o mês por extenso das exportações passam para `rotulos-financeiro.ts`, partilhados pela `despesas-loja` e pela nova lista.
  - feat(financeiro) [FE]: o menu «Exportar» (`MenuExportar`, o mesmo de todas as listas) no separador «Rentabilidade das lojas», com o período do ecrã (mês ou acumulado do ano).
  - i18n [BE+FE]: `exportacoes.rentabilidade_lojas`, colunas `rubrica` e `grupo`, `valores.grupo_despesa` e `rentabilidade.titulo_exportar`, em `pt`/`en`/`zh` (os termos de `en` e `zh` são os do separador).

  > **Verificação.** Backend: `tsc`, 437 suites (5420 testes, incluindo `rentabilidade-lojas.exportacao.spec.ts`, o catálogo das exportações nas três línguas e o arranque da aplicação com a lista inscrita), `nest build` limpo; PDF, Excel e CSV gerados com dados de exemplo e o PDF visto (paisagem, legível). Frontend: 53 ficheiros (687 testes), `oxlint` limpo, `tsc -b && vite build` limpo. **Não testei:** o descarregamento no browser contra a API.
  >
  > **Notas de deploy.** Sem migração. Em produção a 2026-12-20: backend no mesmo deploy da Fase 131 (merge `ecab064`), frontend depois (merge `3243503`, Vercel).

### Fase 133 — Imprimir cadastros por data e produtos de cada categoria (28 Dez 2026)

- **2026-12-28 · [BE+FE] · Antonio Mambo** — `feat/imprimir-cadastros` nos dois repositórios (pedido do utilizador)
  - feat(produto) [BE]: lista exportável `produtos-cadastrados` (`GET /exportacoes/produtos-cadastrados`, `VER_PRODUTO`), no mecanismo partilhado das exportações (Fase 125). Filtros: `registadoDe` e `registadoAte` (`AAAA-MM-DD`, inclusive; iguais para um só dia), `categoryId`, `armazemId`, `search`, e a escolha feita à mão (`ids` ou `excluir`, até 100). Exige um período ou uma categoria (`exportacao.filtro_obrigatorio`); o armazém sozinho seria o inventário inteiro. Sem preço de custo nem margem. O dia conta-se sobre `createdAt` em hora de Maputo (`periodoDeCadastro`).
  - feat(produto) [BE]: `GET /produtos` aceita `registadoDe`, `registadoAte` e `armazemId`, e os `stocks` trazem o nome do armazém. «Existe no armazém» é a regra da listagem de stock: saldo diferente de zero ou mínimo definido. Um produto cadastrado sem stock inicial não aparece com o filtro de armazém.
  - feat(produtos) [FE]: diálogo «Imprimir cadastros» (`ImprimirCadastros.tsx`) nos separadores Produtos e Stock, com o atalho «Cadastros de hoje»: período, categoria, armazém e produtos a desmarcar (até 200 na lista; acima disso imprimem-se todos, com aviso). O menu «Exportar» desses dois separadores deixa de ter PDF e impressão sem filtro (ficam o Excel e o CSV; no Stock, o PDF mantém-se com «abaixo do mínimo»). «Imprimir stock da loja» não muda: é a folha de contagem.
  - feat(produtos) [FE]: clicar numa categoria abre os seus produtos (`ProdutosDaCategoria.tsx`, `?tab=categorias&categoria=<id>`), com a quantidade total e por armazém, pesquisa, filtro por armazém e impressão.
  - i18n [BE+FE]: `exportacoes.produtos_cadastrados`, coluna `cadastrado_em`, dois erros novos, `cadastros` e `categorias` em `produtos.json`, em `pt`/`en`/`zh`.

  > **Verificação.** Backend: `tsc` limpo e 439 suites (5444 testes, incluindo `filtro-cadastro.spec.ts`, `produtos-cadastrados.exportacao.spec.ts` e o arranque da aplicação com a lista inscrita); PDF gerado com dados de exemplo e visto. Frontend: 54 ficheiros (697 testes, incl. `paridade.test.ts` e `cadastros.test.ts`), `oxlint` sem erros, `tsc -b` e `vite build` limpos; os ecrãs percorridos no Chrome com a API simulada. **Não testei:** com dados reais.
  >
  > **Notas de deploy.** Sem migração. Em produção a 2026-12-28: backend primeiro (merge `a42e403`, Actions `52327100751`, `GET /api/v1/health` a 200 com a máquina acabada de arrancar), frontend depois (merge `2b1f091`, Vercel). A ordem importa: o servidor antigo ignora os filtros novos, e o ecrã mostraria o catálogo inteiro.

### Fase 134 — O menu «Exportar» fecha ao redimensionar a janela (28 Dez 2026)

- **2026-12-28 · [FE] · Antonio Mambo** — directo em `main` (pedido do utilizador)
  - fix(exportacao) [FE]: com o menu aberto, redimensionar a janela dava erro na consola e o menu ficava aberto, fora do sítio. O scroll e o `resize` partilhavam a mesma função, que perguntava ao menu se continha o alvo do evento; no `resize` o alvo é a `window`, que não é um `Node`. Em `MenuExportar.tsx`, cada evento tem agora a sua função, e o `resize` fecha sempre.

  > **Verificação.** No Chrome, com a API simulada: a versão anterior reproduz o erro, a nova não; reabrir, scroll dentro e fora do menu, Escape e clique fora mantêm-se. 54 ficheiros (697 testes), `tsc -b` e `oxlint` sem erros. Sem teste automático deste caso: o projecto não tem ambiente de DOM nos testes.
  >
  > **Notas de deploy.** Só frontend (Vercel). Sem migração e sem alterações no backend.

### Fase 135 — Dependências com vulnerabilidades altas (28 Dez 2026)

- **2026-12-28 · [BE+FE] · Antonio Mambo** — `chore/dependencias-vulneraveis` nos dois repositórios (pedido do utilizador)
  - chore(deps) [BE]: `mammoth` 1.12.2 → 1.13.1 (ReDoS no leitor de *style maps*; lê os catálogos em Word do portal do fornecedor).
  - chore(deps) [FE]: `es-toolkit` 1.49.0 → 1.54.0 (vem do `recharts`), `ws` 8.21.0 → 8.23.4 e `engine.io-client` 6.6.6 → 6.6.9 (vêm do `socket.io-client`).
  - Só muda o `package-lock.json`. O npm 10 apagou o campo `libc` das 40 entradas com binários para Linux ao regravar o ficheiro do frontend; foi reposto à mão. Conferir o mesmo em actualizações futuras.

  > **Verificação.** Backend: `tsc`, 439 suites (5444 testes); dois `.docx` reais lidos com a versão nova. Frontend: 54 ficheiros (697 testes), `tsc -b`, `oxlint` e `vite build` sem erros; no Chrome, gráficos do `recharts` e ligação `socket.io` (WebSocket e *polling*) numa página de teste. `npm audit --omit=dev`: frontend 0; backend 7 altas (antes 8), todas de `prisma`, `exceljs` e `nodemailer` (Secção 3).
  >
  > **Notas de deploy.** Sem migração. Backend primeiro, frontend depois.

### Fase 136 — Preparar o lançamento (29 Dez 2026)

- **2026-12-29 · [BE+FE] · Antonio Mambo** — `chore/preparar-lancamento` nos dois repositórios (pedido do utilizador)
  - fix(seguranca) [BE]: a documentação da API (`/api/docs` e `/api/docs-json`) deixa de ser servida em produção (`src/shared/documentacao-api.ts`). Em desenvolvimento não muda.
  - fix(scripts) [BE]: `clear-stock.ts` só corre contra uma base desta máquina (`src/shared/base-de-dados-local.ts`) e, sem `--apagar`, só mostra o que apagaria. `clear-perfis.js`, `fix-users.js` e `get_user.ts` ganham a mesma guarda.
  - fix(cors) [BE]: `https://www.controlbusiness.co.mz` e `https://controlbusiness.co.mz` são aceites em produção sem dependerem de `CORS_ORIGINS` (`ORIGENS_DO_SITE`, em `src/shared/cors-origens.ts`). O domínio já servia o site, mas o tempo real era recusado pelo browser. Os links dos e-mails para fornecedores e estafetas passam a usar o domínio novo, salvo se houver `APP_URL`. O remetente de recurso do correio deixa de usar `controlbusiness.com`, que não é nosso.
  - chore(marca) [FE]: o rodapé do site e o do login passam a «© SRG Logistics».
  - perf(router) [FE]: cada página descarrega-se quando se abre (`src/router/pagina.ts`), em vez de irem todas num só ficheiro. O inglês passa a carregar-se sob pedido, como o mandarim. Barra no topo enquanto a página não chega (`RaizDoRouter`) e ecrã próprio quando não abre (`ErroDaPagina`): não recarrega sozinho, porque o carrinho do POS vive só em memória.
  - ci [FE]: `.github/workflows/verificar.yml` — lint, compilação e testes em cada pull request e push para a `main`.

  > **Verificação.** Backend: `tsc` limpo e 441 suites (5465 testes). Frontend: 56 ficheiros (705 testes, também com o relógio em UTC), `tsc -b`, `oxlint` e `vite build` sem erros. No Chrome, com a API simulada, 77 endereços em três cenários comparados com a versão anterior: mesmo texto e mesmo destino em todos. **Não testei:** com dados reais, no Safari nem num telemóvel. O workflow só corre depois do push.
  >
  > **Notas de deploy.** Sem migração. Os dois deploys são independentes. Quem tiver o sistema aberto durante uma publicação do frontend vê o ecrã «Não foi possível abrir esta página» ao mudar para uma página que ainda não abriu, e recarrega.

### Fase 137 — Origem dos pedidos (29 Dez 2026)

- **2026-12-29 · [BE] · Antonio Mambo** — `fix/origem-dos-pedidos` (pedido do utilizador: confirmar o CORS antes do lançamento)
  - fix(seguranca): os cookies de sessão e do modo suporte passam a `SameSite=Lax` em produção. O `None` era do tempo em que o site chamava a API noutro domínio.
  - fix(seguranca): alterações pedidas a partir de outro site são recusadas com 403 (`src/shared/origem-do-pedido.ts`), e os WebSockets recusam-nas ao abrir (`opcoesDoSocket()`, nos três gateways).
  - fix(cors): os `localhost` de `CORS_ORIGINS` deixam de contar em produção.

  > **Verificação.** `tsc` e `nest build` limpos, 442 suites (5488 testes), com um servidor NestJS a sério a receber um formulário e um WebSocket de outro site. **Não testei** com uma sessão iniciada em produção.
  >
  > **Notas de deploy.** Sem migração e sem mudança no frontend. Ninguém perde a sessão: os cookies antigos são substituídos na renovação seguinte.

### Fase 138 — Cópias de segurança (29 Dez 2026)

- **2026-12-29 · [BE] · Antonio Mambo** — `feat/copias-de-seguranca` (ponto 1 da lista de lançamento)
  - feat(copias): workflow diário que copia a base de produção, repõe a cópia, compara as duas pelo conteúdo e a guarda cifrada (`scripts/copias/`). Ao domingo leva também os ficheiros do storage.
  - docs: guia de reposição em `Docs/copias_de_seguranca.md` [BE].

  > **Verificação.** Ensaio no GitHub com uma base inventada: 141 tabelas repostas e iguais, e oito falhas provocadas, todas apanhadas (cópia estragada, senha errada, dados diferentes, entre outras).
  >
  > **Primeira cópia real (29/12/2026).** A primeira tentativa foi recusada pela comparação: a produção arredonda as casas decimais ao escrevê-las e a base de ensaio não. Corrigido em `retrato.sql`, com o caso no ensaio. A segunda ficou igual à produção (142 tabelas, 745 ficheiros) e abriu com a chave privada do responsável.
  >
  > **Notas de deploy.** Chaves e segredos já criados. Sem migração.

### Fase 139 — Senhas das contas iniciais (29 Dez 2026)

- **2026-12-29 · [BE] · Antonio Mambo** — `fix/senhas-iniciais` (ponto 2 da lista de lançamento)
  - fix(seguranca): as contas criadas por `prisma/seed.ts` e `prisma/seed-spar-adapted.ts` nascem com uma senha aleatória, mostrada uma só vez no terminal, em vez de uma senha fixa escrita no código. Continua a ter de ser mudada na primeira entrada.
  - test: `src/shared/senhas-no-codigo.spec.ts` recusa uma senha fixa em qualquer ficheiro de seed.
  - docs [BE+FE]: plano e TRD actualizados.

  > **Verificação.** Os dois ficheiros corridos em bases vazias deste PC: cada conta abre com a senha mostrada, não abre com a antiga e é obrigada a mudá-la. Correr o `seed.ts` outra vez não muda as senhas.
  >
  > **Notas de deploy.** Sem migração. O seed não corre em produção.

### Fase 140 — Mudar a senha termina as outras sessões (29 Dez 2026)

- **2026-12-29 · [BE] · Antonio Mambo** — `fix/sessoes-ao-mudar-senha` (ponto 2 da lista de lançamento)
  - fix(seguranca): cada sessão fica ligada à senha com que foi aberta (`src/shared/marca-da-senha.ts`). Quando a senha muda, as sessões de todos os aparelhos acabam no pedido seguinte e não se renovam; o aparelho onde se mudou a senha recebe logo uma sessão nova. Vale para funcionários, estafetas e fornecedores, e também quando a senha é reposta por um administrador ou por «esqueci-me da senha». O cliente do Compra Fácil ainda não tem forma de mudar a senha.
  - fix(seguranca): as ligações em tempo real abertas com a senha antiga são cortadas.
  - chore: apagado o `check_pass.ts`, um teste antigo sem utilidade.

  > **Verificação.** 446 suites (5510 testes). API a correr neste PC com uma base descartável e dois aparelhos por tipo de conta: 26 verificações certas. **Não testei** no browser nem com contas reais.
  >
  > **Notas de deploy.** Sem migração e sem mudança no frontend. Todos têm de entrar outra vez, uma única vez, depois da publicação: as sessões abertas antes não têm a marca. Publicar fora do horário de vendas, porque o carrinho do POS vive só em memória.

### Fase 141 — SEO e GEO, etapa S1: base técnica (29 Dez 2026)

- **2026-12-29 · [FE] · Antonio Mambo** — `feat/seo-base-tecnica` (ponto 9 da lista de lançamento; plano em §4.19)
  - feat(seo): a página inicial e a dos preços saem da compilação já com o texto, título, descrição, endereço canónico, dados para partilha e a ficha do produto com os três planos em meticais (`src/seo/`, `scripts/gerar-paginas.mjs`). `robots.txt` e `sitemap.xml` geram-se da mesma lista.
  - feat(seo): tudo o que não está na lista de páginas públicas recebe a `app.html`, com `noindex`. O endereço antigo da Vercel redirecciona para o domínio, sem tocar em `/api/`.
  - feat(seo): sem língua escolhida, as páginas públicas abrem em português, com um convite para a língua do browser. O robô do Google apresenta-se em inglês e lia a tradução. O resto do sistema continua a seguir o browser. Só fica guardada uma língua escolhida, e não a adivinhada.
  - perf: o tipo de letra vem do nosso domínio (o Inter, que ninguém usava, saiu); a imagem principal deixa de entrar com animação.
  - feat: as respostas às perguntas frequentes e a descrição de todos os módulos estão sempre na página.

  > **Verificação.** 59 ficheiros (726 testes), lint e compilação. Num browser, com um servidor local que segue o `vercel.json`: texto sem JavaScript (1100 e 846 palavras), troca pelo React sem mudança visível, línguas, sessão aberta, perguntas e redireccionamento. Com rede móvel lenta simulada, o primeiro texto aparece aos 3,6 s (7,0 s com a página vazia). A compilação falha se uma página pública tiver `noindex` ou se a `app.html` o perder. **Não testei** na Vercel nem num telemóvel.
  >
  > **Notas de deploy.** Sem migração e sem mudança na API. Na pré-visualização do ramo, confirmar que `/precos` traz o texto e que recarregar `/login` funciona. Quem usa o endereço antigo entra outra vez no novo; os estafetas que instalaram a aplicação por lá têm de a reinstalar.

### Fase 142 — O topo das páginas em ecrã estreito (29 Dez 2026)

- **2026-12-29 · [FE] · Antonio Mambo** — `fix/topo-no-telemovel`
  - fix(site): num telemóvel, «Entrar» aparecia cortado e o botão do menu ficava fora do ecrã (a barra precisava de 491px). O selector de língua mostra só o ícone (`SelectorIdioma compacto`) e «Entrar» passou para dentro do menu. O defeito é anterior à Fase 141.
  - fix(site): entre 1121 e 1230px, «Pedir demonstração» também saía do ecrã; o menu passa a aparecer até aos 1240px.
  - fix(precos): a tabela de capacidades esticava a página até 544px; agora desliza só a tabela.
  - fix(loja): na entrada do Compra Fácil, «Entrar» estava escondido no telemóvel. Numa loja, o cliente com sessão iniciada também não tinha caminho para «Os meus pedidos».
  - fix: o mesmo selector compacto no topo da loja, do mercado, da ficha do fornecedor e do portal. O convite de língua do sítio deixou de partir em três linhas.

  > **Verificação.** 59 ficheiros (726 testes), lint e compilação. Num browser, 24 páginas em 320, 360 e 390px e nas três línguas, com dados reais da loja e do mercado (só leitura) e sessões simuladas de cliente e de fornecedor: nenhuma ligação ou botão passa a margem. **Não testei** num telemóvel verdadeiro.
  >
  > **Notas de deploy.** Só frontend. Sem migração e sem mudança na API.

### Fase 143 — Dados da empresa no rodapé (29 Dez 2026)

- **2026-12-29 · [FE] · Antonio Mambo** — `fix/rodape-e-precos` (ponto 4 da lista de lançamento, primeira parte)
  - feat(site): o rodapé mostra os telefones, o NUIT e o nome legal da empresa, em vez de «a confirmar». Os dados vivem só em `src/shared/config/empresa.ts`, de onde os lêem também a página de entrada e os dados estruturados. Um dado por indicar não aparece.
  - fix(precos): a resposta a «E se deixar de pagar?» diz o que o sistema faz: aviso nos 7 dias antes, 7 dias de tolerância, suspensão até regularizar, cópia dos dados a pedido.

  > **Notas de deploy.** Só frontend. Sem migração e sem mudança na API. Os termos e a política de privacidade são a segunda parte do ponto 4, à espera de revisão.

### Fase 144 — Termos e Condições (29 Dez 2026)

- **2026-12-29 · [FE] · Antonio Mambo** — `feat/termos` (ponto 4 da lista de lançamento, segunda parte)
  - feat(legal): página `/termos`, com índice, ligação directa a cada secção e a data da última revisão. O texto está em `src/features/legal/termos.ts`, só em português: em inglês e chinês, um aviso diz que é essa a versão que vale. Sai com o texto no HTML, como as outras páginas públicas (Fase 141).
  - feat(site): o rodapé tem uma coluna «Legal».
  - feat: aviso de aceitação, com ligação aos termos, ao criar conta de comprador, de fornecedor e de estafeta, ao entrar com a Google, ao pedir a adesão e ao confirmar uma compra (`AvisoLegal`).
  - fix(site): uma ligação do rodapé abria a página nova a meio, na altura em que se estava. Já acontecia com «Preços».

  > **Notas de deploy.** Só frontend. Sem migração e sem mudança na API. A política de privacidade é a terceira parte do ponto 4.

### Fase 145 — Bibliotecas da API sem falhas conhecidas (29 Dez 2026)

- **2026-12-29 · [BE] · Antonio Mambo** — `chore/actualizar-bibliotecas` (ponto 8 da lista de lançamento)
  - fix(deps): `nodemailer` 9.1 → 10.6. A versão antiga aceitava um endereço como `user@um.exemplo @outro.exemplo` e entregava-o no primeiro domínio; a nova recusa-o. Traz os seus tipos, e o `@types/nodemailer` saiu. A 11 ficou para depois: saiu há uma semana e muda o que se aceita como endereço.
  - fix(deps): `overrides` no `package.json` para bibliotecas trazidas por outras, que não têm correcção na sua versão principal: `unzipper` e `uuid` (do `exceljs`, sem versão estável nova desde 2023), `effect` e `deepmerge-ts` (do `@prisma/config` 6). A alternativa era o Prisma 8, que pede Node 22 e é uma migração à parte.
  - fix(deps): `protobufjs` 7.6.6.

  > **Verificação.** `npm audit --omit=dev`: 0 (eram 9, 7 graves). Em Node 20, como no servidor: compilação, 446 ficheiros de teste (5510 testes), instalação limpa sem as dependências de desenvolvimento. Oito e-mails enviados a um servidor local são iguais byte a byte aos da versão antiga, com anexo e em três línguas. Excel de 2000 linhas escrito e lido. `prisma migrate deploy` e arranque da API contra uma base local. **Não testei** um envio real nem a leitura de um catálogo com o Gemini.
  >
  > **Notas de deploy.** Sem migração. Restam 19 avisos moderados em ferramentas de desenvolvimento (Jest e Nest CLI), que não vão para o servidor.

### Fase 146 — API em Node 22 e Vite 8.4.6 (29 Dez 2026)

- **2026-12-29 · [BE] · Antonio Mambo** — `chore/node-22`
  - chore: o servidor, a CI e as cópias de segurança passam do Node 20, que deixou de receber correcções em Abril de 2026, para o 22. As duas imagens assentam no mesmo Debian (bookworm).
- **2026-12-29 · [FE] · Antonio Mambo** — `chore/vite`
  - chore(deps): Vite 8.4.2 → 8.4.6 e `semver` 6.3.2. O mínimo no `package.json` sobe para a 8.4.6: as versões 8.3 anteriores à 8.3.7 (e 8.0 a 8.1.6) deixam correr código a quem chegue ao servidor de desenvolvimento pela rede, e o nosso escuta na rede local (`host: true`). **O sítio publicado não usa o Vite**, e a versão em uso já não tinha a falha desde 08/12/2026. Quem tiver uma cópia do projecto com o `node_modules` antigo corre `npm ci`.

  > **Verificação.** API em Node 22.24: compilação, 446 ficheiros de teste (5510 testes), migração e arranque contra uma base local, correio e Excel. Site: 60 ficheiros (732 testes), lint, compilação, 25 páginas em três larguras e três línguas num browser, e o modo de desenvolvimento.
  >
  > **Notas de deploy.** Sem migração. A imagem do Docker só se constrói no Fly: não a testei antes. Quem desenvolve a API precisa do Node 22.

### Fase 147 — Política de Privacidade (29 Dez 2026)

- **2026-12-29 · [FE] · Antonio Mambo** — `feat/privacidade` (ponto 4 da lista de lançamento, terceira parte)
  - feat(legal): página `/privacidade`: que dados se guardam, para quê, quem os vê, em que serviços ficam, durante quanto tempo e como pedir para os ver, corrigir ou apagar. O texto está em `src/features/legal/privacidade.ts`, só em português, com o mesmo aviso dos termos nas outras línguas.
  - feat(legal): diz o que o Gemini recebe e o que a Google faz com isso. Assenta em a chave ser **paga** (confirmado a 2026-12-29): com uma gratuita, as condições da Google são outras e o texto tem de mudar.
  - feat: o `AvisoLegal`, o rodapé e os termos passam a ligar também à política.

  > **Notas de deploy.** Só frontend. Sem migração e sem mudança na API.

### Fase 148 — SEO e GEO, etapa S2: um endereço por língua (30 Dez 2026)

- **2026-12-30 · [FE] · Antonio Mambo** — `feat/seo-linguas` (plano em §4.19)
  - feat(seo): a página inicial e a dos preços passam a ter endereço próprio em inglês (`/en`, `/en/pricing`) e em mandarim (`/zh`, `/zh/pricing`), com o texto, o título e a descrição já no HTML. As três versões ligam-se entre si (`hreflang`), e o mapa do sítio leva-as todas.
  - feat(site): o selector e o convite de língua mudam de endereço nestas páginas, sem perder a altura em que se estava. As ligações internas mantêm a língua. Quem já tinha escolhido inglês ou mandarim passa de `/` para o endereço da sua língua; uma ligação `/en` abre em inglês a toda a gente.
  - test: a compilação falha se uma versão não apontar para as outras, se tiver o `lang` errado ou se a página chinesa não sair em chinês.

  > **Verificação.** 60 ficheiros (746 testes), lint e compilação. No Chrome, com um servidor local que segue o `vercel.json` e a API bloqueada: 31 verificações (convite, selector, «voltar», âncoras, escolha guardada, sem JavaScript, e 360 e 1300px). **Não testei** na Vercel, num telemóvel, nem `/en` com sessão aberta (deve abrir o painel, como `/`).
  >
  > **Notas de deploy.** Só frontend. Sem migração e sem mudança na API. Depois de publicar, submeter o `sitemap.xml` no Search Console.

### Fase 149 — SEO e GEO, etapa S3: três páginas de conteúdo (30 Dez 2026)

- **2026-12-30 · [FE] · Antonio Mambo** — `feat/seo-conteudo` (plano em §4.19)
  - feat(site): páginas `/software-para-supermercados-e-lojas`, `/controlo-de-stock` e `/perguntas-frequentes`, só em português, com a resposta nas primeiras frases, tabelas, exemplo em meticais, data de revisão e quem assina. Dizem também o que o sistema não faz. Ligadas entre si e no rodapé.
  - refactor(legal): `PaginaDeTexto` serve os documentos legais e estas páginas.

  > **Verificação.** 60 ficheiros (762 testes), lint e compilação. No Chrome, com a API bloqueada: as três páginas em 360 e 1300px, índice, ligações, rodapé, sem JavaScript e com a interface em inglês. **Não testei** na Vercel nem num telemóvel.
  >
  > **Notas de deploy.** Só frontend. Sem migração e sem mudança na API. Textos revistos e confirmados pelo utilizador em 2026-12-30, incluindo a ajuda a carregar os produtos, a formação na primeira loja, a demonstração de meia hora e a instalação local por proposta.

### Fase 150 — PDV: pesquisa do cabeçalho, quebras de rede e versões novas (30 Dez 2026)

- **2026-12-30 · [FE] · Antonio Mambo** — `fix/pdv-pesquisa-e-versao-nova`
  - fix(pesquisa): um produto escolhido na pesquisa do cabeçalho levava a `/stock`, que o Operador de Caixa não abre: via «Sem permissão» e o PDV montava-se de novo. No PDV, o produto passa a procurar-se na própria grelha. Os resultados que a pessoa não pode abrir deixam de aparecer.
  - fix(pos): uma verificação da sessão que falhasse por rede mostrava o caixa como fechado, embora continuasse aberto no servidor.
  - fix(router): depois de uma publicação, uma página nova recarrega sozinha em vez de mostrar «Não foi possível abrir esta página». Com uma venda a meio, o ecrã e o aviso continuam, para não se perder o carrinho.

  > **Verificação.** 63 ficheiros (784 testes), tipos, lint e compilação. No Chrome, com a API simulada, os mesmos seis cenários na versão publicada (que falhava) e nesta. Depois de publicar, repetidos no site com a API simulada. **Não testei** num telemóvel nem com um caixa real.
  >
  > **Notas de deploy.** Só frontend. Quem tiver o sistema aberto quando isto for publicado ainda tem a versão antiga: precisa de recarregar uma última vez à mão.

### Fase 151 — A pesquisa do cabeçalho só devolve o que o perfil pode ler (30 Dez 2026)

- **2026-12-30 · [BE] · Antonio Mambo** — `fix/pesquisa-global-permissoes` (pedido do utilizador, na sequência da Fase 150)
  - fix(seguranca): `GET /pesquisa` não verificava permissões. Qualquer utilizador com sessão, mesmo sem perfil, recebia da sua empresa os nomes e NUIT dos fornecedores, as requisições, os RFQ e as ordens de compra. Cada categoria pede agora a permissão da sua própria listagem: `VER_PRODUTO`, `VER_FORNECEDOR`, `VER_REQUISICOES`, `VER_SOURCING` e, nas ordens, `GERIR_COMPRAS` ou `VER_ORDENS_COMPRA`. Sem ela, a categoria nem se consulta e vem vazia. Um caixa recebe só produtos; o administrador continua a ver tudo.
  - Uma categoria nova na pesquisa tem de entrar em `PERMISSAO_DA_CATEGORIA` (`pesquisar-global.use-case.ts`); sem isso não compila.

  > **Verificação.** 446 suites (5520 testes) e compilação. Pedidos HTTP ao módulo, com base de dados simulada, como caixa, gestor e administrador. Depois de publicar: a API responde e recusa a pesquisa sem sessão. **Não testei** em produção com a conta de um caixa.
  >
  > **Notas de deploy.** Só backend. Sem migração e sem mudança no frontend: o formato da resposta é o mesmo. Quem tem um perfil criado pela empresa pode deixar de ver alguns resultados; se fizerem falta, dá-se a permissão correspondente ao perfil.

### Fase 152 — PDV: não perder a venda a meio (30 Dez 2026)

- **2026-12-30 · [FE] · Antonio Mambo** — `fix/pdv-nao-perder-a-venda` (pedido do utilizador, na sequência da Fase 150)
  - fix(sessao): a sessão renova-se a cada 15 minutos, e qualquer falha nesse pedido levava ao login. Agora só leva se o servidor recusar a sessão (401 ou 403); sem rede ou com a API em baixo, a pessoa fica onde está e o pedido seguinte volta a tentar.
  - fix(cabecalho): os alertas de reposição do sino só aparecem a quem tem `read:necessidades`. O caixa via «Ver todos», a página recusava-o e o PDV montava-se de novo.
  - feat(pos): a venda por terminar fica guardada na aba (`sessionStorage`) com o cliente, os descontos e o método de pagamento, até ser concluída ou a pessoa sair da conta. Se entrar outra pessoa na mesma aba, não a herda. Com isto, a página recarrega sozinha depois de uma publicação mesmo com uma venda a meio.
  - fix(pos): a venda sai do carrinho assim que o servidor a regista, e não ao fechar o recibo. Uma venda a ser cobrada não volta ao recarregar. Sair do PDV e voltar a meio da cobrança já não deixa cobrar a mesma venda outra vez.

  > **Cuidado.** Ao mudar a forma de `CartItem` ou do que se guarda, subir a `version` em `posStore.ts`: o código novo lê vendas escritas pelo antigo.
  >
  > **Verificação.** 66 ficheiros (803 testes), tipos, lint e compilação. No Chrome, com a API simulada, dez cenários na versão publicada e nesta. **Não testei** num telemóvel nem com um caixa real.
  >
  > **Por resolver.** O servidor não reconhece uma venda repetida: se a registar e a resposta se perder na rede, o caixa vê um erro e, se repetir, fica registada duas vezes. *(Resolvido na Fase 153.)*
  >
  > **Notas de deploy.** Só frontend. Sem migração e sem mudança na API.

### Fase 153 — Vendas: a mesma cobrança não fica registada duas vezes (30 Dez 2026)

- **2026-12-30 · [BE] · Antonio Mambo** — `fix/venda-repetida` (pedido do utilizador, na sequência da Fase 152)
  - fix(vendas): se a resposta de `POST /vendas/processar` se perdesse na rede, o caixa via um erro, repetia, e ficavam duas vendas com o stock e a gaveta mexidos duas vezes. O pedido leva agora uma chave no cabeçalho `Idempotency-Key`, guardada em `Venda.chaveIdempotencia` e única por empresa. Repetido, devolve a venda já registada com `repetida: true`, mesmo com o caixa já fechado ou o stock esgotado. Dois pedidos ao mesmo tempo dão uma só venda.
  - Se os artigos, o cliente, o desconto ou a forma de pagamento mudaram, responde 409 `venda.ja_registada_diferente` com a factura e o total. Devolver a venda antiga deixava sair sem cobrar o que se acrescentou.
  - Anular uma venda liberta a chave, para o mesmo carrinho se poder cobrar de novo.
  - fix(commerce): o levantamento e o despacho usam a chave `pedido:<id>`. Dois funcionários a fechar o mesmo pedido já não criam duas vendas, e repetir um despacho que falhou a meio reaproveita a venda que ficou gravada.
- **2026-12-30 · [FE] · Antonio Mambo** — `fix/venda-repetida`
  - fix(pos): cada carrinho tem uma chave, a mesma em todas as tentativas e depois de recarregar. Muda quando a venda acaba ou o carrinho se esvazia.
  - feat(pos): sem resposta do servidor, o PDV avisa que não se sabe se a venda ficou registada e que se pode cobrar outra vez. Recarregar a meio da cobrança traz a venda de volta com esse aviso; antes desaparecia. Se o servidor disser que já a tem com outro conteúdo, pergunta se se cobra como venda nova.
  - fix(pos): sem rede, a cobrança falha logo. Ficava à espera e saía sozinha quando a rede voltasse.
  - fix(pos): os pontos usados na venda ficam ligados a ela. O PDV lia o número da venda no campo errado e gravava-os sem venda.

  > **Verificação.** Backend: 448 suites (5545 testes), compilação, e um PostgreSQL local descartável com a migração aplicada: oito cobranças simultâneas das últimas unidades dão uma venda, um movimento de stock e nenhum salto na numeração. Frontend: 68 ficheiros (814 testes), tipos, lint e compilação; no Chrome, com a API simulada, doze cenários na versão publicada e nesta. **Não testei** com um caixa real nem num telemóvel verdadeiro.
  >
  > **Notas de deploy.** Backend primeiro, com `pg_dump` antes: a migração `20261230100000_venda_chave_idempotencia` acrescenta uma coluna vazia e um índice único. Só depois o frontend, que promete ao caixa que a venda não se repete. Um PDV com a versão antiga continua a vender, sem esta protecção, até recarregar.

### Fase 154 — O talão diz quem vendeu (30 Dez 2026)

- **2026-12-30 · [BE] · Antonio Mambo** — `fix/talao-dados-da-empresa` (pedido do utilizador, na sequência do levantamento sobre a certificação da AT)
  - fix(vendas): a resposta da venda (nova e repetida) e as vendas de uma sessão de caixa trazem `emitente` (empresa, NUIT, sede, telefone e loja) e `cliente` (nome e NUIT). Saem de um só sítio, `vendas/domain/talao.ts`. O cliente só aparece se for da mesma empresa.
  - fix(vendas): no recibo por e-mail o NUIT nunca saía, porque se lia um campo que não existe. A hora era a do servidor, duas horas atrás, e o nome era o de quem enviava. Passa também a mostrar o cliente, a taxa de IVA por linha e a taxa de entrega.
- **2026-12-30 · [FE] · Antonio Mambo** — `fix/talao-dados-da-empresa`
  - fix(pos): o talão mostrava a todas as empresas um nome e um NIF escritos à mão, e a data em que era aberto em vez da data da venda. Mostra agora a empresa, a loja e o cliente verdadeiros, a hora de Maputo e a taxa de IVA de cada linha.
  - fix(pos): o PDF partilhado e o descarregado do histórico são o mesmo. O do histórico não trazia artigos nem empresa.
  - fix(pos): ao imprimir, uma compra grande perdia o total, porque só saía a primeira folha, e o aviso «Venda processada» saía por cima do talão.

  > **Cuidado.** O talão lê o nome, o NUIT e a morada que a empresa tem **hoje**, e o nome actual dos artigos: se mudarem, um talão antigo reimpresso muda também. Guardar esses dados em cada venda faz parte do que falta para a certificação da AT, tal como as notas de crédito. O recibo de uma venda anulada ainda não diz que está anulada.
  >
  > **Verificação.** Backend: 450 suites (5562 testes), compilação, e um PostgreSQL local descartável com uma venda real, a repetição, o histórico e o e-mail. Frontend: 69 ficheiros (823 testes), tipos e compilação; no Chrome, com a API simulada, a venda, o histórico, o PDF e a impressão nas três línguas, e um talão de 60 artigos. **Não testei** numa impressora de talões nem enviei um e-mail verdadeiro.
  >
  > **Notas de deploy.** Sem migração. Backend primeiro: com o servidor antigo, o talão sai sem o cabeçalho da empresa.

### Fase 155 — O ControlBusiness instala-se como aplicação (30 Dez 2026)

- **2026-12-30 · [FE] · Antonio Mambo** — `feat/pwa-sistema` (pedido do utilizador)
  - feat(pwa): a gestão e o PDV instalam-se no telemóvel e no computador, com ícone próprio e em ecrã inteiro. O manifest, os ícones e o *worker* ligam-se só depois de entrar: o site público e a página de entrada não os trazem.
  - feat(pwa): convite para instalar no menu lateral, nas três línguas. Quem o fecha encontra a opção no menu do utilizador. O cartão é o do estafeta, que passou a componente partilhado.
  - feat(pwa): sem internet, aparece uma página do ControlBusiness que volta a abrir quando o servidor responde. Pergunta de 5 em 5 segundos, porque o evento `online` do browser nem sempre dispara.

  > **Continua a precisar de internet.** O *worker* de âmbito `/` só guarda a página «sem ligação»: nem páginas nem dados. Mantém-se assim a razão da D6 (§4.5), que é não mostrar versões, stock ou preços velhos. Vender sem rede é outro projecto.
  >
  > **Cuidado.** O *worker* da gestão é também o que recebe os avisos *push* dela; dois com o âmbito `/` substituíam-se um ao outro. Ao mudar `sem-ligacao.html`, subir a versão em `sistema-sw.js`. A sessão vive em `sessionStorage`: ao abrir a aplicação instalada, pede-se a entrada. A loja e o portal do fornecedor não se instalam (§4.8, pergunta 2).
  >
  > **Verificação.** 70 ficheiros (834 testes), lint, tipos e compilação. No Chrome, com a API simulada: cumpre os critérios de instalação, sem rede mostra o aviso, em português e em chinês, e volta sozinha. Repetido no site depois de publicar, com a API simulada. **Não testei** a instalação num telemóvel verdadeiro, Android ou iPhone, nem um aviso *push* recebido na aplicação instalada.
  >
  > **Notas de deploy.** Só frontend, sem migração.

---

### Fase 156 — Menu com sub-secções e PDV mais limpo (30 Dez 2026)

- **2026-12-30 · [FE] · Antonio Mambo** — `feat/menu-seccoes-pdv` (pedido do utilizador)
  - feat(menu): as secções com separadores passam a expandir-se no menu lateral, com as sub-secções por baixo. As barras de separadores saíram de 11 páginas. O menu recolhido mostra-as num painel ao lado.
  - feat(cabecalho): saíram o título da página, em todos os ecrãs, e a língua, que passou para o menu do utilizador.
  - feat(pos): uma só barra no topo do PDV, com uma só pesquisa, o leitor de código em ícone e o caixa em ícone, que o abre e fecha. Saíram o título, os separadores, o sino, a língua e a segunda pesquisa. O histórico de sessões está no menu.
  - feat(mayra): só o administrador da empresa, o gestor e o Super Admin a vêem.
  - fix(tabelas): uma tabela sem dados (a carregar ou com erro) podia congelar a página quando o ecrã se redesenhava. Onze sítios passaram a usar `LISTA_VAZIA`.

  > **Cuidado.** A restrição da Mayra é só do ecrã. No servidor, `/copilot` e a voz aceitam qualquer utilizador com sessão. *(Resolvido na Fase 157.)* No PDV não há sino: os avisos vêem-se nos outros ecrãs.
  >
  > **Verificação.** 71 ficheiros (858 testes), lint, tipos e compilação. No Chrome, com a API simulada: as 54 sub-secções abertas pelo menu, o menu recolhido, a gaveta do telemóvel, abrir e fechar o caixa, a pesquisa, a ficha do cliente e a Mayra por cargo. **Não testei** com o servidor verdadeiro nem num telemóvel ou leitor de código físico.
  >
  > **Notas de deploy.** Só frontend, sem migração.

---

### Fase 157 — A Mayra por cargo, também no servidor (30 Dez 2026)

- **2026-12-30 · [BE] · Antonio Mambo** — `fix/mayra-cargo-no-servidor` (pedido do utilizador, na sequência da Fase 156)
  - fix(mayra): as seis rotas `/copilot` e a voz só aceitam ADMIN, MANAGER e SUPER_ADMIN. Aos outros cargos, as rotas respondem 403 e a voz desliga com uma mensagem, sem gastar um pedido de IA. A voz lê o cargo da base de dados, e não o do token.
  - fix(crm): `GET /crm/mayra/atencao`, que só serve a sub-secção «Mayra» do CRM, segue a mesma regra.

  > **O que ficou de fora, de propósito.** As sugestões de IA dentro de outros ecrãs continuam só pela permissão: as oportunidades e as mensagens em Campanhas, e a análise nas Necessidades. Outros cargos usam esses ecrãs no seu trabalho.
  >
  > **Verificação.** 451 suites (5620 testes) e tipos. Os testes novos fazem pedidos HTTP a cada rota com os sete cargos e ligam a voz com cada um. **Não testei** com o servidor de produção.
  >
  > **Notas de deploy.** Só backend, sem migração. O frontend da Fase 156 já esconde a Mayra a estes cargos.

---

### Fase 158 — Sem barra no topo e aviso de versão nova (30 Dez 2026)

- **2026-12-30 · [FE] · Antonio Mambo** — `feat/sem-cabecalho-aviso-de-versao` (pedido do utilizador)
  - feat(cabecalho): no computador, a barra do topo saiu de todos os ecrãs. A pesquisa global abre-se pelo menu lateral ou com Ctrl+K, e o sino está ao fundo do menu. No telemóvel fica a barra com o botão do menu e o sino.
  - feat(cabecalho): saíram os títulos que repetiam o nome do menu em Configurações da Empresa, Precificação, Promoções e Requisições.
  - feat(pwa): quando sai uma versão nova, uma faixa avisa e um botão actualiza. Também na aplicação do estafeta. No PDV, a venda em curso mantém-se.
  - fix(pos): no PDV, o carrinho tapava os botões das faixas de aviso, incluindo o de sair do modo suporte.
  - fix(crm): no telemóvel, o botão «Novo Cliente» saía do ecrã.

  > **Cuidado.** O aviso só existe a partir desta versão: quem tem a aplicação aberta numa anterior ainda tem de a fechar e abrir uma vez.
  >
  > **Verificação.** 72 ficheiros (861 testes), lint, tipos e compilação. No Chrome, sobre a compilação de produção e com a API simulada: as 62 páginas do menu sem barra, a pesquisa, o sino com o menu aberto e recolhido, o telemóvel, e o aviso com e sem versão nova, incluindo actualizar com uma venda no carrinho. Também na aplicação do estafeta. **Não testei** num telemóvel verdadeiro.
  >
  > **Notas de deploy.** Só frontend, sem migração.

---

## 3. Backlog — Por Fazer

### Bibliotecas e Node — depois da Fase 145 (2026-12-29)

- [x] **Passar a API para o Node 22** (`Dockerfile` e os três workflows). *(Fase 146, 2026-12-29.)* O 22 recebe correcções até Abril de 2027: planear o 24 antes disso.
- [ ] **Prisma 7 ou 8**, depois do Node 22. Permite tirar os `overrides` do `@prisma/config`.
- [ ] **O histórico de migrações não constrói uma base do zero**: a `20260730125000` altera `copilot_sessions`, que nenhuma anterior cria. Uma base nova faz-se a partir do esquema, e não com `migrate deploy`.

### Termos e privacidade — depois da Fase 144 (2026-12-29)

- [ ] **Preencher `empresa.ts`**: morada, número de registo e nome do representante. *(Utilizador.)*
- [x] **Publicar a política de privacidade** e juntá-la ao `AvisoLegal`, ao rodapé e aos termos. *(Fase 147, 2026-12-29.)*
- [ ] **Ligação para deixar de receber campanhas** em cada mensagem.
- [ ] **Nome e contacto do vendedor** na página de cada loja do Compra Fácil.
- [ ] **Exportar e apagar os dados de uma empresa ou de uma conta** a partir do sistema.

### Produtos — depois da Fase 133 (2026-12-28)

- [x] **Imprimir cadastros por data e ver os produtos de cada categoria.** *(Concluída em 2026-12-28, Fase 133; em produção no mesmo dia.)*
- [ ] **Rever a Fase 133 em produção** (publicada a 2026-12-28). Ver com dados reais: «Cadastros de hoje», um intervalo com categoria e armazém, e a página de uma categoria.
- [x] **`MenuExportar`: erro ao redimensionar a janela com o menu aberto.** *(Concluída em 2026-12-28, Fase 134.)*

### Stock e inventário — depois da Fase 127 (2026-12-18)

- [ ] **Procurar em produção os dados já estragados** antes de os corrigir à mão: transferências com a reserva ou o trânsito em duplicado, inventários fechados com ajustes repetidos (um movimento de fecho por prateleira do mesmo stock) ou com ajustes já aprovados pelo gestor, e despesas de inventário em duplicado. Só leitura; decidir caso a caso com o responsável.
- [ ] **As vendas não abatem lotes** — só o saldo da posição. Até lá, o stock por lote diverge do saldo depois de cada venda; a transferência tira dos lotes por FEFO até onde há.
- [ ] **Testar no browser** a transferência com lotes e a perda em trânsito, e o fecho de inventário pelos dois caminhos (directo e «Encerrar ciclo»).

### Migração para o Supabase — depois da Fase 121 (2026-12-10)

Detalhe e valores no guia `migracao_neon_supabase.md`, Fase 4.

- [ ] **O backend local corre contra a produção.** O ambiente `dev` do Infisical aponta para a produção do Supabase, por decisão do responsável (10/12/2026). Um arranque local escreve em dados reais, e os crons mandam mensagens a pessoas reais. **O `.env` local continua no Neon** (a cópia de rollback): arrancar só com `npm run start:dev:infisical`, nunca com `npm run start:dev`. Fica resolvido com o ambiente de desenvolvimento (abaixo).
- [ ] **Testar na aplicação:** login, imagens no backoffice, upload de uma imagem nova e uma venda.
- [x] **Infisical** — feito em 2026-12-10: `DATABASE_URL`, `DIRECT_URL` (nova) e `AWS_*` com os valores do Supabase em `dev` e `prod`, lidas de volta iguais às do Fly. O `prod` tem só estas 7; o resto dos segredos de produção está só no Fly.
- [ ] **Ambiente de desenvolvimento:** um projecto Supabase próprio, com o Infisical `dev` a apontar para ele. O Neon só tem a branch de produção, por isso não há dados de dev para trazer: schema sem dados e histórico das migrações copiados da produção (`pg_dump --schema-only` e `--data-only --table=public._prisma_migrations`), mais dados de teste. Nunca dados de produção.
- [ ] **Plano do Supabase:** o gratuito não tem backups automáticos e pausa ao fim de 7 dias sem uso. Decidir o Pro. Enquanto for o gratuito, fazer `pg_dump` de produção antes de cada deploy com migração.
- [ ] **Desligar o Neon:** ao fim de 1 a 2 semanas sem problemas, e só com o OK do responsável. Antes, um último `pg_dump` de arquivo. Até lá não se apaga nada no Neon, e o `migracao.env` fica (tem os valores para o rollback).
- [ ] **Comentários do `fly.toml` e do `.env.example`** que ainda falam do Neon: actualizar com o próximo deploy de código. Mudá-los sozinhos dispara um deploy.
- [ ] **O `comparar-bases-dados.ts` não confere extensões, funções, views nem triggers.** A `unaccent` do Neon só apareceu numa verificação à parte. Acrescentar antes de outra migração de base.
- [ ] **Rotina de migrações sem branches:** onde este plano diz «branch de segurança no Neon», passa a ser `pg_dump` de produção antes do deploy e, para migrações arriscadas, ensaio num projecto Supabase de ensaio (TRD §4).

### Mayra e relatório diário — encontrados a 2026-12-07 (Fases 115 e 116)

- [x] **`get_top_customers` devolve o NUIT e o telefone sem máscara** — feito em 2026-12-08 (Fase 117). a regra 3 do CRM manda mascarar os dois em listas de vários clientes. Mascarar na ferramenta (não só no prompt).
- [x] **`get_customer_purchase_history` e `get_top_customers` perdem o último dia do período** — feito em 2026-12-08 (Fase 117). fazem `new Date(endDate)` em UTC (meia-noite do dia, não o fim). Usar `domain/periodo-maputo.ts`, como as ferramentas novas.
- [ ] **`resumoFalado` nas restantes ~40 ferramentas** — a Fase 115 cobriu as mais usadas; nas outras, a voz lê os números como vêm. Em pausa por decisão do utilizador.
- [ ] **Testar no browser e com o Gemini real** — confirmação no ecrã em voz (Fase 115) e a secção do relatório diário em Configurações da Empresa (Fase 116).
- [ ] **Relatório diário em produção** — confirmar o primeiro envio depois da Fase 116: quem tem preferência recebe à hora escolhida; quem não tem, às 07:00 como antes; sem e-mails repetidos no dia da passagem.

### Mayra — segurança, depois da Fase 118 (2026-12-08)

- [ ] **Confirmar o `REDIS_URL` em produção antes do deploy** — as confirmações pendentes e os limites de uso vivem no Redis; sem ele, com várias máquinas no Fly, uma confirmação feita noutra máquina dá 410 e os limites contam por máquina.
- [ ] **Deploy do backend e do frontend juntos** — o frontend antigo envia `action` + `payload` e recebe 410.
- [ ] **Testar no browser e com o Gemini real** — confirmar uma acção (texto e voz), uma confirmação expirada, o 429 ao passar o limite, o corte da voz aos 15 min e o que cada cargo (Gestor, Caixa, Armazenista) vê depois de perder as ferramentas.
- [x] **Financeiro: `VER_DASHBOARD` no ERP, `VER_FINANCEIRO` na Mayra** — feito em 2026-12-08 (Fase 119): vale `VER_FINANCEIRO` nos dois, e o menu e a rota do frontend só o mostram a quem o tem.
- [x] **Outros menus abertos pelo cargo sem a permissão do perfil** — feito em 2026-12-08 (Fase 119): `soPelaPermissao` em todas as entradas com permissão, menos Configurações da Empresa.
- [x] **Rotas das mesmas páginas só pela permissão** — feito em 2026-12-08 (Fase 119): `router/permissaoDaPagina.ts`, partilhado com o menu; a página inicial é a primeira que o perfil abre.
- [ ] **Testar no browser os menus e as rotas por perfil** — entrar como Gestor, Caixa e Armazenista (perfis de sistema) e com um perfil próprio sem o Dashboard: o menu, a página onde aterra e o aviso ao abrir pelo endereço uma página sem permissão.
- [ ] **Uma sessão de voz por utilizador em todas as máquinas** — hoje só fecha a sessão antiga se estiver na mesma máquina (sessões em memória do gateway).
- [x] **Limites de uso nas outras funcionalidades de IA** — feito em 2026-12-08 (Fase 120).
- [x] **`npm audit` no CI** — feito em 2026-12-08 (Fase 120): `auditoria-dependencias.yml` nos dois repositórios.
- [ ] **Quota mensal de IA por empresa, ligada ao plano da assinatura** — o que o relatório OWASP pedia; hoje há limites diários de pedidos iguais para todos. Falta decidir quanto pode gastar cada plano.
- [x] **Corrigir as vulnerabilidades com correção sem versão maior** — feito em 2026-12-08 (`npm audit fix` sem `--force`). Backend de 26 para 13 em produção, frontend de 10 para 3.
- [x] **Corrigir as vulnerabilidades que pedem versão maior** — frontend na Fase 135, backend na Fase 145. O que estava em causa:
  - Backend, `prisma` (altas em `@prisma/config`, `deepmerge-ts`, `effect`): a 2026-12-28 o `npm audit` já pede a 8.0.1 (antes, a 7) — migração de versão maior do Prisma. É o CLI, que corre as migrações no arranque do contentor.
  - Backend, `exceljs` (alta em `unzipper`, *Zip Slip*; moderadas em `archiver`, `glob`, `uuid`): o `npm audit` propõe descer para a 3.4.0, que não serve. Ver se há versão nova do `exceljs` ou forçar as dependências com `overrides`. Usado na exportação de excepções de inventário e na leitura de catálogos do fornecedor.
  - Backend, `nodemailer`: a 2026-12-28 o `npm audit` já pede a 11.4.1 (antes, a 10): versão maior.
  - ~~Frontend, `ws`, `engine.io-client`, `socket.io-client`~~ — corrigido na Fase 135, sem `overrides`: o `engine.io-client` 6.6.9 já pede `ws ^8.23.0`.
  - Só desenvolvimento (não entram no `--omit=dev` do CI): no frontend `@tailwindcss/typography`/`postcss-selector-parser` e `vite-plugin-pwa`/`workbox-build`/`glob`/`minimatch`; no backend mais 18 moderadas.

### Logo a seguir — organização dos produtos (de 2026-11-28)

> Continuação directa das Fases 87–92. Números de 2026-11-28, empresa SRG, 127 produtos
> activos depois da fusão. Para refazer a contagem e a lista por produto (o CSV
> `ficha-produtos-a-corrigir.csv` só existe no computador onde foi gerado), correr uma
> consulta só de leitura aos produtos activos com `codigoBarras`, `categoriaId` e as
> posições de stock.

- [ ] **Fundir os ~8 grupos de duplicados com nomes diferentes** — *(a opção `--grupos` do script está feita: Fase 97, 2026-12-01; falta confirmar os grupos e correr.)* a fusão da Fase 91 agrupou só nomes iguais. Mesmo padrão (um registo por loja), quase todos com o código igual até ao último dígito. **Alguém tem de confirmar que é o mesmo artigo**; depois, acrescentar ao script uma opção de grupos indicados à mão (por id) e correr em ensaio antes de `--executar`.
  - Carregador 14 Pro Max: «Carregador 14 pro maz 35W» `194252157022` (Choupal 5) · «Carregador  14 pro Max 35W» `194252157028` (Shoprite 10) · «Carregador 14 Pro Max» `194252157020` (Zimpeto 2 3)
  - Cabo Iphone USB-C: «Cabo Iphone USB IPHONE» `190198496263` (Choupal 6) · «Cabo USB-C Iphone» `190198496262` (Shoprite 10) · «Cabo Iphone  USB-C» `190198496267` (Zimpeto 1 4, Zimpeto 2 10)
  - Cabo TPC-Iphone PD-11 (sem código): «Cabo TPC-Iphone PD11» (Choupal 20) · «Cabo TPC-IPHONE PD-11» (Shoprite 8, Zimpeto 1 5) · «Cabo -TPC IPHONE PD-11» (Zimpeto 2 7)
  - Carregador Samsung 45W: «Carregador Samsung 45W PD» `8806098987848` (Shoprite 3) · «Carregador  Samsung 45W» `8806098987849` (Choupal 3, Zimpeto 2 2)
  - Samsung 60W: «Carregador  Samsung 60W» `8806097735676` (Shoprite 2) · «Transformador Samsung 60W» `8806097735670` (Choupal 2, Zimpeto 1 1)
  - Transformador Samsung 45W: «… 45W Preto» `8806090104510` (Choupal 3) · «… 45W PD» `8806090104519` (Shoprite 4) — **podem ser modelos diferentes**
  - Carregador 67W PD: «Carregador Xiaomi 67W PD» `6934177744815` (Choupal 4) · «Carregador 67W PD» `6934177744811` (Shoprite 1)
  - Airpods TWS X15 (sem código): «Airpods TWS X15» (Shoprite 4, Zimpeto 2 1) · «Airpods TWS-X15» (Zimpeto 1 1)
- [ ] **Os 2 grupos excluídos da fusão** — decisão do utilizador: **Airpods Pro 5s** tem dois códigos válidos e diferentes (`6945688824453` Choupal, `6945688824477` Shoprite — ver as caixas); **Bateria Itel BL-25BI** tem custo 70 MT (Zimpeto 2) e 15 MT (Zimpeto 1) — outro modelo ou custo mal registado.
- [ ] **Corrigir os mínimos de stock** — *(a explicação no formulário está feita (Fase 96) e a acção em massa por loja também (Fase 98, 2026-12-01); falta a equipa usá-la para corrigir os mínimos existentes.)* **127 das 176 posições com saldo têm o mínimo igual ao saldo**: o formulário de criação exige o mínimo e a equipa escreveu lá a quantidade de entrada. Resultado: 129 alertas «abaixo do mínimo» (Shoprite: 50 de 61), que ninguém consegue usar. A equipa tem de definir mínimos reais (1–2 un. para a maioria dos acessórios). Do lado do código: explicar no formulário o que é o mínimo; considerar uma acção em massa para o redefinir por loja.
- [ ] **Códigos de barras** — **82 produtos sem código** (o leitor do PDV não os encontra) e **15 com código inválido**: os 8 grupos acima, `SUBSKC198`/`SUBSKC199` (Galaxy Buds2 Pro / GalaxyBuds2 Pro — possível duplicado), `698976421561` (Samsung Pro Max), `6520266155069` (Samsung Buds Pro60), `4894947025548` (Carregador Oraimo 20w), `697501128790` (Cabo USB-Normal Gerlax), `6040801011363176786N` (bateria itel). Ler da caixa, loja a loja.
- [ ] **Categorias** — **30 produtos sem categoria**, entre eles JBL Pro Max e Samsung Pro Max (deixados sem categoria na fusão: a das cópias era «Airpods»). Há também «mouse» em minúsculas ao lado das restantes.
- [x] **Regra de duplicado: ignorar espaços e hífenes dentro das palavras** — feito em 2026-12-01 (Fase 94). «PD11» e «PD-11» escapam ao aviso da Fase 92 (`normalizarTexto` separa no hífen). Comparar também a forma compacta (só letras e números).
- [ ] **Conta de utilizador duplicada** — há duas «yolanda jamisse» MANAGER activas; a `69b26758…` («yolanda  jamisse », com espaços a mais) nunca foi usada (0 produtos, 0 movimentos). Desactivar.
- [ ] **Processo da equipa** — do utilizador: o produto cria-se **uma vez**; em cada loja dá-se **entrada** (compra/recepção ou ajuste «+» com «Incluir sem saldo»); entre lojas, **transferência**. Limitar a criação de produtos a 1–2 responsáveis.
- [ ] **Teste no browser** (Fases 87–92) — PDV em cada loja (stock e preço da loja, sem cópias), aviso de duplicado ao criar produto, criar armazém (posições novas na lista de stock).
- [ ] **Preços por loja criados pela fusão (30)** — confirmar que são intencionais (ex.: InPods 12Simple 400 MT na Shoprite, 200 MT no Zimpeto 2).

### Depois da organização dos produtos — encontrados a 2026-11-28 (Fase 93)

> A tratar depois do bloco «Logo a seguir». Encontrados ao investigar o 500 na venda.

- [x] **403 em `/necessidades/alertas` no PDV** — feito em 2026-12-01 (Fase 95). o perfil de caixa não tem `VER_NECESSIDADES` e o frontend pede os alertas na mesma (aparece na consola a cada carregamento; não impede a venda). O frontend só deve pedir os alertas a quem tem a permissão (ver `usePermissions`).
- [ ] **Loja «shoprite» da SRG sem armazém activo** — além da «Loja da Shoprite», a SRG tem uma loja «shoprite» (minúsculas) sem nenhum armazém activo. Um caixa ligado a ela recusa todas as vendas («A loja "shoprite" não tem nenhum armazém activo…»). Decisão do utilizador: parece criada a mais — desactivar, ou dar-lhe um armazém de venda.
- [ ] **Três empresas chamadas «SHOPRITE»** — a tabela `sequencias_documento` tem três empresas distintas com esse nome, e há um caixa aberto em «SHOPRITE Central». Verificar se é intencional (teste/demonstração) ou duplicação.
- [ ] **Sem acesso aos logs de produção nesta máquina** — o `fly` CLI está instalado mas sem sessão (`flyctl auth login`). Sem ele, um 500 só se diagnostica reproduzindo contra a base.

### Urgente (do registo retroactivo de 2026-11-22)

- [x] **PDV: voltar a registar o método de pagamento real.** Corrigido em 2026-11-22 (Fase 84): o seletor voltou.
- [ ] **Vendas gravadas como numerário entre 2026-11-21 e o deploy da Fase 84** — verificado em 2026-11-28 (só leitura, base do `.env` local, `ep-restless-term…neon.tech`): na janela 2026-11-21 08:58 UTC → 2026-11-22 08:00 UTC há **uma venda**, da SHOPRITE, em `NUMERARIO`, na sessão `8491b16f…` fechada às 09:27 UTC com declarado 0 e diferença −1661,25. Falta o utilizador confirmar com o operador o método real e se a sessão precisa de nota. Se essa base não for a de produção, repetir lá.
- [x] **Correr `npm run promocoes:sobrepostas`** — corrido em 2026-11-28 na base do `.env` local: «Nenhuma sobreposição». Se essa base não for a de produção, repetir lá.
- [ ] **Mayra a falhar em texto e voz (2026-11-23)** — ver o erro real com `fly logs -a srg-controlcore-api --no-tail | grep -A15 "Erro grave no Chat"` (depois da Fase 85, a linha traz a categoria) e corrigir a chave, a quota ou o modelo nos secrets do Fly. Do utilizador.
- [x] **Segredo de reserva no token de voz** — corrigido em 2026-11-28 (Fase 86), também na estratégia JWT e no token do socket. `ai-copilot.controller.ts` assina o token do Voice Gateway com `JWT_ACCESS_SECRET || 'fallback_secret'`: sem a variável, qualquer pessoa forja tokens com um segredo escrito no código. Deve falhar no arranque, como o `GEMINI_MODEL`.
- [x] **Preço por loja: piso do custo** — feito em 2026-11-28 (Fase 86).
- [ ] **Preço por loja e fila de aprovação** — decisão do utilizador: o preço por loja deve passar pela política de margem e pela fila da D7-2? Texto original: o `PrecoVendaLoja` (Fase 82) não passa por validação nenhuma: `GerirPrecoVendaLojaUseCase` aceita um preço **abaixo do custo** (contorna a D7-0a) e publica sem passar pela política nem pela fila de aprovação da D7-2. Pelo menos o piso devia aplicar-se já; a fila é decisão do utilizador.

> Checklist viva. Ao concluir um item, mudar para `- [x]` e acrescentar a entrada
> correspondente na Secção 2 (nova fase ou item dentro da fase em curso), no mesmo
> commit/PR.

### Compra Fácil

- [x] **Primeiro acesso para estafetas, fornecedores e clientes da loja** — feito em 2026-12-02 (Fase 101) para estafetas e fornecedores; os clientes escolhem sempre a própria senha e ficam de fora. a Fase 72 cobre só os utilizadores da tabela `users`. Os estafetas (`E####`, senha gerada em `estafetas.use-cases.ts` e reposta em `repor-senha`), os fornecedores do portal e as contas do Compra Fácil têm login e tabela próprios; a regra («mudar a senha recebida por e-mail») ainda não existe para eles.
- [x] **Regra de senha mais forte** — feito em 2026-12-02 (Fase 100): 8 caracteres, letra e número. o primeiro acesso e a redefinição aceitam 6 caracteres, sem exigir maiúsculas, números ou comparação com listas de senhas comuns.
- [x] **Português europeu no backend** — feito em 2026-12-02 (Fase 99). mensagens de erro, e-mails (`email.templates.ts`) e descrições das ferramentas da Mayra ainda têm ≈130 ocorrências de vocabulário brasileiro («usuário», «estoque», «cadastro»). O frontend fez-se na Fase 61.
- [x] **Voz nativa sem ferramenta: sem feedback de «a pensar»** — feito em 2026-12-02 (Fase 102); falta o teste com voz real. Texto original: activar `inputAudioTranscription` no Gemini Live para detectar o fim da fala do utilizador e mostrar o primeiro passo (Fase 60, desvio 2).

- [ ] **CRM, recomendação por regras** (Compra Fácil) — a MAYRA sugerir, por
      iniciativa própria, que produtos promover. Distinto do item de promoções
      abaixo, já resolvido: aqui falta a parte de *recomendação*, não a de
      *avaliação*. Fonte: `plano_feature_compra_facil.md` §8.3 (documento de
      planeamento já removido do `Docs/` por estar superado; texto completo no
      histórico git, commit `feat/compra-facil-fase11`).
- [x] `FavoritoCliente` — resolvido em 2026-10-03 (Fase 21): endpoints
      `GET/POST /commerce/favoritos`, `DELETE /commerce/favoritos/:produtoId`, botão
      de coração no cartão de produto e página «Os meus favoritos».
- [x] **Promoções com verificação de risco de stock** — resolvido em 2026-10-03
      (Fase 21): novo módulo `promocao` (desconto por produto ou categoria, com
      período), tool da MAYRA `assess_promotion_stock_risk`, e o desconto aplicado
      de verdade no catálogo público e no checkout (não é só visual). Ver §4.3 para
      o detalhe. Fica a faltar a *recomendação por regras* (item acima).
- [ ] Histórico de compras entre empresas diferentes — hoje "lojas onde já
      comprei" só vê a empresa da `ContaCliente` autenticada actual (Fase 13);
      exigiria um projecto de identidade de cliente entre empresas, fora do
      âmbito do mercado. **Não confundir** com o item seguinte, que é outra coisa.
- [x] Histórico de vendas online, por empresa/loja — resolvido em 2026-10-03 (Fase
      21). Pedido esclarecido pelo utilizador: não é sobre identidade de cliente
      entre empresas (item acima), é sobre o **lojista** ver o que já vendeu online.
      `ListarPedidosGestaoUseCase` já aceitava filtrar por `estado=CONCLUIDO` e por
      loja — só faltava um resumo visível; a fila de gestão (`PedidosCommercePage`)
      mostra agora a contagem e o total vendido quando esse filtro está activo.
- [x] Galeria de produto com várias fotos no mercado — resolvido em 2026-10-03
      (Fase 21): `GerirImagensProdutoUseCase` passa a acrescentar em vez de
      substituir (até 6 imagens), com `definirPrincipal`/`reordenar`; o ERP mostra
      a grelha e o Compra Fácil mostra um carrossel com miniaturas.
- [x] Mostrar no ecrã de stock quanto está reservado por pedidos online — resolvido
      em 2026-10-03 (Fase 21): `GetStockQueriesUseCase` soma as `ReservaStock`
      activas por posição (produto × armazém) e a tabela de stock mostra a legenda
      sob o disponível. Independente do mecanismo `estados`/retenção manual — ver
      achado fora de âmbito mais abaixo.
- [x] Devolução de uma compra online entrava no CRM como `DEVOLUCAO_POS`/canal
      `POS` — resolvido em 2026-09-22 (Fase 14), com `DEVOLUCAO_ECOMMERCE` novo
      no enum `TipoEventoCliente`.
- [x] Anular a venda não revertia o pedido — resolvido em 2026-09-22 (Fase 14):
      o pedido passa a `CANCELADO` dentro da transacção de anulação.
- [x] `AGUARDA_CONFIRMACAO` e `AGUARDA_LEVANTAMENTO` existem em `EstadoPedido`
      mas nenhum código os escreve — resolvido em 2026-10-03 (Fase 21): removidos do
      enum, antecipando a decisão já tomada para a migração da Entrega ao Domicílio
      (ver nota nessa secção).
- [x] Atribuir `commerce.pedido.ler` e `commerce.pedido.gerir` aos perfis das
      lojas — resolvido em 2026-09-29 (Fase 16): migração
      `20260929090000`, e o cargo passa a escolher o perfil de sistema. Verificado
      em produção com um Caixa.
- [ ] Criar perfis próprios de empresa e atribuí-los a utilizadores. Hoje o ecrã
      de utilizadores só grava o cargo e não há endpoint para ligar um utilizador a
      um perfil; os perfis de sistema, que o cargo usa, são comuns a todas as
      empresas e só a SRG os altera. Uma empresa que queira permissões diferentes
      das do perfil do seu cargo não tem como. Encontrado em 2026-09-29.
- [x] *(Feito em 2026-12-02, Fase 103: o item saiu do menu.)* O menu mostra «Pedidos Compra Fácil» a Armazenistas, que recebem 403 — o
      perfil «Armazenista» não tem `pedidos_commerce` (assunção 10 da §4.1). Ou se
      tira o item do menu a esse cargo, ou se dá a permissão se o picking for dele.
- [ ] **Cobrança no checkout com carteira móvel (M-Pesa/e-Mola), reembolsos e liquidação.** Hoje o método de pagamento do pedido é só uma intenção (`schema.prisma`, modelo `Pedido`) e o valor é cobrado fisicamente no levantamento ou à porta. Passar a cobrar no checkout torna o pedido um facto financeiro imediato (reembolsos, conciliação, pagamento falhado, prestação de contas às empresas) — **projecto próprio**, planeado em **§4.10** (rascunho). **ADIADO pelo utilizador em 2026-10-12: ainda não há chave de API de um operador de pagamentos.** **É o pré-requisito do §4.9** (a taxa só se retém e liberta ao estafeta se o cliente a pagou no checkout).
  - [ ] **PG1 — Dados, porta e simulado.** Migração (pagamentos, eventos, reembolsos, `AGUARDA_PAGAMENTO`), interface `GatewayPagamento` e gateway simulado, com os testes de toda a máquina de estados **sem rede**.
  - [ ] **PG2 — O cliente paga.** Iniciar, confirmar (aviso do operador e consulta de estado, idempotentes), expirar; checkout com ecrã de espera e retomar «Os meus pedidos» — de ponta a ponta com o simulado.
  - [ ] **PG3 — Reembolsos e a ligação ao resto.** Cancelamento, diferença da conferência e entrega falhada; a venda da expedição sem conta a receber e o acerto de numerário a ignorar pedidos pagos.
  - [ ] **PG4 — Liquidação às empresas e conciliação.** Extrato por empresa, liquidação (à mão no início), conciliação diária, ecrãs do operador.
  - [ ] **PG5 — O operador real.** Adaptador M-Pesa, ensaio no *sandbox*, **um pagamento real de valor mínimo e o seu reembolso**; piloto com uma empresa. **Depende das perguntas P1 (licença) e P2 (operador e contrato) do §4.10.**

### Entrega ao domicílio (Compra Fácil)

Funcionalidade nova, planeada em 2026-09-22 — ainda **sem código**. Acrescenta ao
Compra Fácil a opção "receber em casa", com estafeta, rastreio no mapa e acerto de
contas do dinheiro cobrado na porta. O levantamento em loja não muda.

- Plano técnico (decisões, alternativas, riscos) e backlog da equipa (22 histórias,
  6 sprints, 124 pontos — revisto em 2026-09-24): **§4.1** deste documento.

**Decisão central, já tomada:** a venda nasce na **expedição**, não na entrega
(`ProcessarVendaUseCase` exige sessão de caixa aberta, e quando a entrega se
confirma o turno pode já estar fechado). O dinheiro cobrado na porta **não** entra
no caixa nesse momento — fica como conta a receber do estafeta até ao acerto.

- [x] **Fase 0 — Desbloquear.** Decidido pelo Product Owner em 2026-09-29 (§4.1, §7):
      (1) **Leaflet + OpenStreetMap** (gratuito; o Google Maps chegou a
      ser escolhido e foi trocado no mesmo dia); (2) `Pedido.estado` **espelha** a entrega;
      (3) um estafeta **pode servir várias lojas** da empresa; (4) **remover**
      `AGUARDA_CONFIRMACAO`/`AGUARDA_LEVANTAMENTO` — **antecipado para 2026-10-03
      (Fase 21), fora desta migração**: não dependiam de nenhuma decisão da entrega
      em si, só da remoção em si, e ficar à espera só atrasava uma limpeza já
      decidida. A migração da entrega já nasce sem eles no enum.
- [x] **Fase 0 — Preparar.** Concluída em 2026-10-06 (Fase 22): migração
      `20261005100000_entrega_domicilio` (não destrutiva, ensaiada num branch do Neon),
      permissões ligadas a perfis na migração e no seed, `.env.example`. **Desvio:** os
      três estados novos de `EstadoPedido` ficam para a migração da Fase 2.
- [x] Coordenadas (`latitude`/`longitude`) das lojas piloto — **feito para a SHOPRITE Central** (2026-10-09); as outras lojas preenchem-se à medida que aderem. As colunas existem desde a
      Fase 22, mas nenhuma loja as tinha preenchidas. **Bloqueia a activação**: sem elas (e sem
      uma zona activa) a loja não oferece entrega no checkout.
- [x] `JWT_ESTAFETA_SECRET` nos `fly secrets` — **feito** (confirmado pelo utilizador em 2026-10-10, antes do deploy das Fases 40 e 41); já está no `.env.example`.
- [x] **Fase 1 — O cliente escolhe entrega.** Concluída em 2026-10-06 (Fase 23): moradas
      do cliente, zonas por loja com taxa e prazo, cotação, e escolha entrega/levantamento no
      checkout com a taxa como linha própria. **Desvio:** corrigido o total do pedido na
      conferência, que perdia a taxa. `entregaActiva` fica desligada até haver lojas piloto.
- [x] **Fase 2A — Despachar.** Concluída em 2026-10-07 (Fase 28): migração dos estados
      `EXPEDIDO`/`EM_ROTA`/`FALHADA`, «Despachar» (sai o stock, nasce a venda e a entrega),
      pagamento `A_COBRAR_NA_ENTREGA`, e os dois buracos fechados (com a mercadoria na rua o
      pedido não se cancela nem a venda se anula). **Desvio:** o despacho desfaz-se se a venda
      falhar. **Não activar a entrega numa loja real antes da 2B.**
- [x] **Fase 2B — Operar.** Concluída em 2026-10-07 (Fase 29): estafetas (credenciais geradas pelo
      servidor, mostradas uma vez), atribuir / recolher / rota / entregar / falhar, painel de entregas e
      devolver (stock reposto, venda anulada, mesmo com o caixa de quem despachou já fechado). **A partir
      daqui já se opera entregas a sério**, com o gestor a marcar os estados à mão. **Desvios:** um
      serviço único para as cinco operações; `entregar` também a partir de `RECOLHIDA`. **Por fazer:** a
      ligação do detalhe do pedido à sua entrega.
- [x] **Total da venda vs. total do pedido.** Resolvido em 2026-10-08 (Fase 31): o cliente paga preço +
      IVA como no POS, o pedido e a venda usam a mesma conta e a venda reutiliza o preço acordado. **Sem
      migração.** Antes de activar a entrega: ver as notas de deploy da Fase 31.
- [x] **Fase 3 — As contas batem.** Concluída em 2026-10-08 (Fase 30): valor cobrado e diferença
      registados (sem bloquear), M-Pesa/e-Mola a fechar a conta a receber, e o acerto de contas do
      estafeta (reforço de caixa com o valor entregue, contas a receber pagas, segregação marcada).
      Migração aditiva (`valorCobrado`). O preço (IVA e promoções), que bloqueava a entrega real, ficou
      resolvido na Fase 31.
- [ ] **Ensaio real da entrega — SHOPRITE Central (loja piloto).** Em curso desde 2026-10-09, **pausado** até à
      implementação da conta única (§4.4), por decisão do utilizador. Estado por passo: **A — preparar a loja:**
      ✅ feito (localização, zona 0–5 km a 100 MT, «Entrega ao domicílio» ligada; confirmado em produção: `entrega: true`).
      **B — estafeta e caixa:** ✅ feito (estafeta registado, e-mail com código e senha recebido — **foi para o spam**; caixa aberto).
      **C — dois pedidos como cliente (entrega e levantamento):** ⏳ por fazer. **D — despachar e percorrer
      atribuir → recolhida → em rota → entregue:** ⏳. **E — acerto de contas:** ⏳. **F — entrega falhada e devolução:** ⏳.
      **G — conferir tudo no Histórico do Sistema:** ⏳. **Achados do ensaio:** (1) o checkout com a conta de outra empresa
      dava «Loja não encontrada» — remendado na Fase 34, resolvido de raiz pela §4.4; (2) o e-mail do estafeta cai no spam.
- [ ] **E-mails do sistema vão para o spam.** O envio é por uma conta Gmail normal ("ControlBusiness Support", `SMTP_USER`),
      sem domínio próprio. Afecta todos os e-mails (fornecedor, recuperação de senha, estafeta). Solução: domínio da
      empresa com **SPF e DKIM** ou um serviço de e-mail transaccional. Por decidir e planear.
- [ ] **Fase 4 — O estafeta na rua.** Plano detalhado em **§4.5** (aprovado em 2026-10-10; **4A e 4B feitas**, falta a 4C — o teste num telemóvel real). Aplicação web (PWA): entrar com o
      código `E####`, ver as suas entregas, recolher, iniciar rota, entregar (com a cobrança) e falhar. **Desvios ao plano 4.1:** sem o passo
      «aceitar» e o login passa a ser o ecrã único (e não `/estafeta/entrar`). Atribuição automática e foto de prova ficam fora.
  - [x] **4A — Servidor.** Concluída em 2026-10-10 (Fase 40): `estafeta-token.ts`, guarda, 3.º ramo do login único, `/estafeta/…`, posse da entrega, e-mail com a ligação,
        testes (incluindo o arranque da `AppModule`). **Por enviar junto com a 4B.**
  - [x] **4B — A aplicação.** Concluída em 2026-10-10 (Fase 41): PWA só do estafeta (manifest, *service worker* de âmbito `/estafeta/`, ícones), ecrãs, ligação ao login.
        **Por enviar com a 4A, e por confirmar num telemóvel (4C).**
  - [ ] **4C — Fecho.** Documentação **feita** (Fase 41). **Por fazer, e é do utilizador:** o teste num telemóvel real (instalar no ecrã inicial, entrar com o código, percorrer os passos). O e-mail com a ligação à aplicação não saiu: o código chega por e-mail e a aplicação abre-se em `/estafeta`.
- [ ] **Fase 5 — Rastreio ao vivo.** Plano detalhado em **§4.6** (aprovado em 2026-10-11; 5A, 5B e 5C feitas — falta a 5D, o teste real). Namespace WebSocket `/entregas` que aceita
      funcionário, cliente e estafeta, cada um na sua sala; o estafeta emite a posição **só em rota**; mapa para o cliente (no pedido) e para a loja (no painel),
      com recurso a consulta de 30 s quando não há WebSocket. A rota prevista e o tempo estimado ficam na **5C**, que depende de um fornecedor de rotas por decidir.
  - [x] **5A — Servidor.** Concluída em 2026-10-11 (Fase 42): `/entregas` (3 tokens de socket, salas), posição do estafeta validada, eventos de estado, endpoint do cliente, testes.
  - [x] **5B — Os ecrãs.** Concluída em 2026-10-11 (Fase 43): o estafeta emite (e vê o aviso), o cliente segue o pedido no mapa, o painel da loja mostra os estafetas em rota.
  - [x] **5C — Rota prevista e tempo estimado.** Escrita em 2026-10-11 (Fase 43) para o OpenRouteService e **desligada sem `ORS_API_KEY`**. Falta confirmar a cota/termos do plano gratuito e criar a chave.
  - [ ] **5D — Fecho.** Teste real, num telemóvel, de uma entrega seguida do outro lado; documentação.
- [ ] **Notificações dentro da aplicação (cliente, gestão e estafeta).** *(N1–N3 feitas em 2026-10-12, Fase 47; falta o teste real em telemóvel.)* Pedido do utilizador em 2026-10-11: tudo o que muda num pedido e numa
      entrega — embalado, entregue ao estafeta, a caminho, **o estafeta chegou**, entregue, falhada — tem de aparecer **dentro** do ControlBusiness a quem está envolvido,
      sem SMS nem WhatsApp. O cliente é quem mais precisa de saber. Plano detalhado em **§4.7** (rascunho, a aguardar aprovação). Substitui o ecrã de Webhooks, que sai do menu.
  - [x] **N1 — Servidor.** Feita em 2026-10-12 (Fase 47). Tabela `notificacoes` (migração), serviço que cria e empurra por WebSocket, três pontos de leitura (um por tipo de utilizador), a operação «Cheguei».
  - [x] **N2 — Os ecrãs.** Feita em 2026-10-12 (Fase 47). Sino com contador e lista no cabeçalho do cliente, da gestão e do estafeta; avisos em tempo real; «Cheguei» na aplicação do estafeta.
  - [x] **N3 — Retirar o ecrã de Webhooks** — feita em 2026-10-12 (Fase 47): do menu e o «Delegar» do painel (o servidor dos webhooks fica adormecido).
  - [ ] **N4 — Fecho.** Testes e documentação **feitos** (Fase 47). **Por fazer, e é do utilizador:** o teste real em telemóvel — um pedido de ponta a ponta com o cliente, o gestor e o estafeta cada um no seu aparelho, a ver cada passo e o «Cheguei».
- [ ] **Notificações *push* (avisar com a aplicação fechada e o telemóvel bloqueado).** Pedido do utilizador em 2026-10-12, depois de se ver que a PWA **não recebe nada com a aplicação fechada**
      (limite da Fase 47): o estafeta tem de saber que há uma entrega nova e o cliente que o estafeta chegou **mesmo com o telemóvel no bolso**. Plano detalhado em **§4.8** (lista aprovada em 2026-12-03). **Falta:** pôr as chaves VAPID no Fly. **Só avisos** —
      a localização com o telemóvel bloqueado **não** se resolve com *push* (ver §4.8, secção 1).
  - [x] **P1 — Servidor.** Feita em 2026-12-03 (Fase 104). Chaves VAPID, tabela de subscrições (migração), `web-push`, envio a partir das notificações já existentes, limpeza das subscrições mortas.
  - [x] **P2 — O aparelho.** Feita em 2026-12-03 (Fase 105); falta o teste em telemóvel. *Handler* de *push* no *service worker*, pedido de permissão e activação por aparelho (estafeta, cliente e gestão), «abrir» a partir do aviso.
  - [ ] **P3 — O iPhone.** *(As instruções de instalação estão feitas desde a Fase 105, onde a aplicação se instala — a do estafeta e, desde a Fase 155, a gestão; falta a decisão sobre a loja instalável, pergunta 2 da §4.8.)* Instruções de instalação no ecrã inicial (o iOS só entrega *push* a PWA instalada) e, se aprovado, a loja instalável.
  - [ ] **P4 — Fecho.** Testes, documentação, teste real com o telemóvel **bloqueado** (Android e iPhone).
- [ ] **Estafetas da plataforma: onboarding com documentos e atribuição por proximidade.** Pedido do utilizador em 2026-10-12: o estafeta deixa de ser de uma loja ou empresa e passa a ser **da plataforma**. Regista-se sozinho e entrega, obrigatoriamente, **BI, carta de condução, veículo e documentos do veículo (frente e verso) e fotografia do rosto**, mais os contactos; os dados são **lidos das fotografias por IA** e gravados na base de dados, e as fotografias vão para o armazenamento de imagens, ligadas ao estafeta. Quando uma compra pede entrega, o servidor oferece-a ao estafeta **online mais perto da loja** (só a loja conta), com aceitar/recusar e tempo limite; recusa ou silêncio passa ao seguinte. O numerário é acertado **por empresa**, e a **frota própria** de cada empresa continua a existir (a empresa escolhe). Decidido pelo utilizador: **auto-registo público**, **activação ao submeter sem aprovação**, **cliente a pagar o estafeta pela taxa**, **dados guardados para sempre** e **procura forçada com raio crescente de 7 em 7 s** (divergências e compensações em §4.9, secção 3). Plano detalhado em **§4.9** (**aprovado em 2026-10-12**; Fase 50 em curso, sem o B13). **Depende do §4.8 (*push*) e de um pagamento online no checkout (§4.10, rascunho: o sistema ainda só cobra à entrega).**
  - [x] **O1 — Dados e leitura.** Migração (`empresaId` do estafeta opcional, documentos, imagens, ofertas, `frotaEntrega`), `ExtrairDocumentoEstafetaService` e validação pura com testes.
  - [x] **O2 — Registo e documentos.** Registo público, envio/leitura/confirmação/conclusão dos documentos, convite da frota própria.
  - [x] **O3 — Gestão dos documentos.** Ver e conferir (permissão nova, URLs de 5 min, auditoria), suspender; **nada se apaga** (retenção permanente); operador da plataforma (`SUPER_ADMIN`).
  - [x] **D1 — Online e posição.** Ficar online/offline, posição de quem está online (só a última, apagada ao sair), sem alterar o que o cliente vê.
  - [x] **D2 — O algoritmo e as ofertas.** Ordenar por distância à loja, oferta sequencial com tempo limite, aceitar atómico, raio que cresce de 7 em 7 s, **procura que não desiste**, aviso ao gestor aos 10 min, atribuição manual só à frota própria.
  - [ ] **D3 — Acertos e carteira.** Garantir que o acerto de numerário só abrange a frota própria; **retenção da taxa no pagamento** e **libertação para a carteira do estafeta no instante da entrega**. **Depende do pagamento online (§4.10) e das perguntas P9 a P11.**
  - [x] **O4/D4 — Os ecrãs.** Registo, assistente de documentos com captura e compressão, interruptor online, ecrã de oferta, gestão (convite, documentos, frota própria/plataforma) e o ecrã da plataforma.
  - [ ] **O5 — Fecho.** *(testes, documentação e TRD feitos na Fase 50; falta o teste real e a validação legal P3b.)* Testes, documentação e TRD; **teste real** com dois telemóveis e um BI verdadeiro. Perguntas **P1, P3b, P5, P6 e P9 a P11** do §4.9 respondidas **antes** de começar (a P11, o enquadramento legal de a plataforma guardar dinheiro de terceiros, decide se o B13 se pode fazer).
- [x] **Fase 6 — Webhooks.** Concluída em 2026-10-11 (Fase 45): saída pelo padrão *outbox* (assinatura HMAC, recuo
      exponencial, defesa contra SSRF) e entrada assinada e idempotente, para um operador de entregas
      externo poder substituir a frota própria; ecrã de gestão e «Delegar» no painel.
- [x] Ligar as permissões novas da entrega aos perfis de sistema `Gestor` e
      `Funcionário / Caixa` — feito em 2026-10-06 (Fase 22), na migração e no seed;
      `zonas_entrega` e `webhooks` só ADMIN. Texto original: **na migração e no `seed.ts`** — o seed apaga e recria
      as ligações dos perfis de sistema, e desfaria a migração. A parte do commerce
      (`pedidos_commerce`, que o "Despachar" exige) ficou feita em 2026-09-29 —
      Fase 16; seguir o mesmo padrão da migração `20260929090000`.
- [x] Defeito pré-existente: `TransitarEstadoPedidoUseCase.transitar` lia o pedido e só
      depois o actualizava, sem update condicional atómico. Corrigido em 2026-10-07
      (Fase 27), com `updateMany` condicional ao estado e testes.
- [x] Base de PWA no frontend (`vite-plugin-pwa`, manifest, service worker) para a
      Fase 4 — feita em 2026-10-10 (Fase 41; só a aplicação do estafeta é PWA). Texto original: **não existe hoje** e não está estimada no plano da entrega.
      Encontrado no planeamento multilíngue (2026-09-28).

### Compras: comparação de fornecedores

> Plano completo em **§4.11** (aprovado em 2026-10-13; implementado na Fase 55).

- [ ] **Compras: todos os fornecedores no «Novo pedido de compra» e comparação por critérios.** Pedido do utilizador em 2026-10-13: o seletor de fornecedor deve mostrar **todos** os fornecedores cadastrados e deve existir uma forma de os **comparar com base em critérios definidos**. O sistema já tem os dados (preço vigente por produto, MOQ/múltiplo, dias de crédito, prazo real, pontualidade, cumprimento, estado da relação); falta o cálculo e o ecrã.
  - [x] **C1 — O cálculo.** Função pura `comparar-fornecedores` (normalização, pesos, dados em falta, exclusões) com testes.
  - [x] **C2 — O servidor.** `POST /compras/comparacao-fornecedores` e a configuração de pesos por empresa (migração aditiva).
  - [x] **C3 — O seletor.** Todos os fornecedores da empresa, com o estado e o motivo de não se poder comprar.
  - [x] **C4 — A comparação no pedido.** Painel de comparação no modal, pesos ajustáveis, «Usar este fornecedor».
  - [ ] **C5 — Fecho.** *(testes, documentação e TRD feitos na Fase 55; falta validar os pesos por omissão com quem compra e o teste no browser.)* Testes, documentação, TRD; pesos por omissão validados com quem compra.

### Transferências entre armazéns

> Plano completo em **§4.12** (aprovado em 2026-10-13; implementado na Fase 57).

- [ ] **Transferências: várias linhas de uma vez, stock de origem à vista, movimentos ligados e histórico.** Pedido do utilizador em 2026-10-13: o ecrã «Nova transferência» só leva um produto e não mostra o que há na origem; deve listar os produtos em massa com as quantidades existentes, e cada transferência deve ficar nos movimentos de stock como **saída** na origem e **entrada** no destino, com histórico.
  - [x] **T1 — Pedido em massa.** Vários produtos num só pedido (grupo de transferências) e armazém de origem/destino escolhidos logo no pedido.
  - [x] **T2 — O ecrã.** Lista dos produtos do armazém de origem com físico, reservado, disponível e stock no destino; selecção em massa.
  - [x] **T3 — Movimentos ligados.** `StockMovement.transferenciaId` e a origem/destino à vista no separador Movimentos.
  - [x] **T4 — Histórico.** Lista com filtros e detalhe com a linha do tempo (quem e quando).
  - [x] **T5 — Fecho.** Testes, documentação e TRD (Fase 57). *Fica por testar no browser.*

### Clientes online e pedidos

> Plano completo em **§4.13** (aprovado em 2026-10-13; implementado na Fase 58).

- [ ] **CRM com os clientes da loja online, e pedidos online com os dados completos do cliente, registados no pedido.** Pedido do utilizador em 2026-10-13: o CRM deve listar toda a informação dos clientes e a lista **completa** de quem comprou na loja online; o ecrã de pedidos online deve mostrar o máximo de dados de quem pede, e essa informação deve ficar **registada**.
  - [x] **K1 — Registo.** Cópia dos dados do cliente e da morada no pedido, na criação (migração aditiva; pedidos antigos preenchidos a partir do cliente actual, marcados como aproximados).
  - [x] **K2 — O servidor.** Origem do cliente (online, balcão ou ambos) e indicadores de compras online na lista; detalhe com pedidos e moradas.
  - [x] **K3 — O CRM.** Coluna e filtro «Origem», separador/filtro «Loja online» e detalhe completo.
  - [x] **K4 — Os pedidos.** Bloco «Cliente» completo na gaveta do pedido, com a ligação ao CRM.
  - [x] **K5 — Fecho.** Testes, documentação e TRD (Fase 58). *Fica por testar no browser.*

### Multilínguas (internacionalização)

Funcionalidade nova, planeada em 2026-09-28 — ainda **sem código**. Interface,
mensagens do servidor, e-mails e Mayra na língua de cada pessoa, com o português
como origem e recurso final. Não inclui traduzir o conteúdo escrito pelos
utilizadores (produtos, campanhas).

- Plano técnico: **§4.2** deste documento.
- Tamanho: ~2.500–3.500 textos no frontend (176 `.tsx`); ~580 mensagens de erro,
  16 e-mails e 65 ferramentas da Mayra no backend. Hoje não há biblioteca de
  tradução em nenhum dos lados, nem campo de língua em nenhum utilizador.

**Decisões centrais propostas:** `i18next` no frontend e `nestjs-i18n` no backend;
erros com chave estável (`codigo`) traduzida por um filtro global, para
`mensagemDeErro()` não mudar; preferência `idioma` por utilizador, com recurso à
língua da empresa e à do browser; moeda sempre MZN, só a formatação muda.

- [x] **Fase 0 — Decidir.** Decidido pelo Product Owner em 2026-09-29 (§4.2, §7):
      (1) **português e inglês**; (2) começar pelo **Compra Fácil e pelo portal do
      fornecedor**; (3) a infraestrutura entra **antes** da entrega ao domicílio.
- [x] **Fase 1 — Infraestrutura.** Migração `idioma_utilizadores` (não destrutiva:
      `idioma` em `User`, `ContaCliente`, `UtilizadorFornecedor`; `idiomaPadrao` em
      `Empresa`); `nestjs-i18n`, filtro de tradução e `ValidationPipe` traduzido
      (hoje as mensagens do `class-validator` saem em inglês); `i18next` com
      `Accept-Language` no axios; selector de língua; `formatMoeda`/`formatData`
      pela língua activa, substituindo as 143 chamadas `toLocale*` com cinco locales
      diferentes; testes de paridade de chaves.
- [x] **Fase 2A — Compra Fácil e login.** Concluída em 2026-10-01 (Fase 19).
- [x] **Fase 2B — Portal do fornecedor e mercado.** Concluída em 2026-10-03 (Fase 20):
      o portal e o mercado público, as etiquetas de `portal.api.ts`/`mercado.api.ts`, os
      formatadores, 28 erros do `b2b` e o e-mail de boas-vindas ao fornecedor (ganhou
      `idioma`, gravado no registo).
- [x] **Fase 2C — Site público e adesão.** Concluída em 2026-10-03 (Fase 20):
      `copywriting.ts` substituído pelo namespace `site` (`useCopy()`), `precos.dados.ts`
      reduzido a números e códigos, a landing, o pedido de adesão público (que ganhou
      `idioma`, gravado no pedido) e os e-mails de adesão/boas-vindas na língua de quem
      pediu.
- [x] **Fase 3 — ERP e POS.** Concluída em 2026-10-03 (Fase 20): extracção por feature,
      todas as 24 áreas do ERP e o POS, com `SelectorIdioma` também acessível no menu
      móvel.
- [x] **Fase 4 — Servidor e Mayra.** Concluída em 2026-10-03 (Fase 20): `codigo` +
      catálogo generalizado a todos os módulos do backend restantes; a Mayra responde
      por omissão na língua preferida do utilizador no chat, na voz e nas duas análises
      assíncronas (necessidades, excepções de inventário), com a cache separada por
      língua (R3).
- [ ] Revisão das traduções em inglês por uma pessoa fluente (§4.4), de todas as fases
      1 a 4 — decisão de 2026-10-01: publicar com a tradução de Claude e rever depois.
- [ ] Regra de lint que proíba texto solto em JSX nas pastas já migradas (§4.4) — não
      implementada; as 24 áreas do ERP e o POS (Fase 3) dependem por agora só da revisão
      humana para não reintroduzir texto fixo.
- [x] Defeito pré-existente, encontrado no planeamento: `index.html` declara
      `lang="en"` com a interface em português — afecta leitores de ecrã e a
      tradução automática do browser. Corrige-se na Fase 1.

- [ ] **Mandarim (`zh`, chinês simplificado).** Pedido do utilizador em 2026-10-20. Plano em **§4.14**
      (aprovado em 2026-10-20, com as recomendações da análise como assunções).
  - [x] **M1 — Infra.** · [x] **M2 — Superfícies públicas.** · [x] **M3 — ERP e POS.**
  - [x] **M4 — Mayra e servidor.** · [ ] **M5 — Fecho** (revisão do chinês feita em 2026-10-20; falta o teste real da voz e a verificação no browser).

### Login com Google (Compra Fácil)

- [x] Configurar `GOOGLE_CLIENT_ID`/`VITE_GOOGLE_CLIENT_ID` reais em produção
      (Google Cloud Console) — configurado e confirmado funcional em produção
      em 2026-09-21 (Fase 12).
- [ ] Estados de loading/erro dedicados à volta do `<GoogleLogin>` — falta
      confirmar se o comportamento por omissão do componente chega.

### Infra / observação

- [x] Confirmar em produção, com tráfego real, que as correcções de voz da Mayra
      (Fases 8–9) resolveram definitivamente a latência e os turnos perdidos na
      Gemini Live API — confirmado pelo utilizador em 2026-10-03: a voz está estável.
- [x] Trocar o modelo por defeito do Gemini no código — resolvido em 2026-10-03
      (Fase 21): `src/shared/gemini-model.ts` centraliza as 8 chamadas que recorriam
      a `'gemini-2.0-flash'` (modelo retirado da API); `main.ts` recusa o arranque,
      com mensagem clara, se `GEMINI_MODEL` faltar.
- [x] Verificar se a chave do Gemini em produção pertence ao projecto Google e à
      facturação da SRG — confirmado pelo utilizador em 2026-10-03: a chave é da
      empresa SRG.
- [x] Teste instável `bater-ponto.use-case.spec.ts` — resolvido em 2026-09-29 (Fase 17):
      relógio fixo no teste, testes no fuso de Maputo e `TZ` no servidor, que
      corria em UTC e calculava o atraso do ponto 2 h ao lado.
- [ ] Fuso horário por empresa — hoje o servidor inteiro corre em
      `Africa/Maputo` (`fly.toml`). Só é preciso se o SaaS for vendido fora de
      Moçambique; entra com a §4.2 (Multilínguas) ou antes, se aparecer um cliente
      noutro fuso.
- [ ] **Achado fora de âmbito, não corrigido (2026-10-06): o histórico de migrações não se
      reaplica do zero.** A `20260730125000_plano02_empresa_id_obrigatorio` falha numa base
      vazia («a tabela `copilot_sessions` não existe», P3006), pelo que `prisma migrate dev` e
      `migrate diff --from-migrations` não funcionam e uma máquina nova só sobe a partir de
      uma cópia da base. Não está claro quantas migrações têm este defeito — só a primeira a
      falhar aparece. Corrigir exige uma *baseline*: uma migração inicial com o esquema
      actual, marcada como já aplicada em produção (`migrate resolve`) — projecto à parte.
- [ ] **Achado fora de âmbito, parcialmente resolvido (Fase 53, 13/10/2026): `GET /stock/reservas` existe agora (só leitura); faltam `POST /stock/reservas`, libertar, caducar, quarentena e bloqueio.** *(Original, 2026-10-03:)* o frontend do stock
      (`RetencaoModal`, `useReservas`, `reservas.api.ts`) chama
      `/stock/reservas`, `/stock/:id/quarentena`, `/stock/:id/bloqueio` e os
      endpoints de libertação — **nenhum existe no backend**
      (`stock.controller.ts` não os declara). Qualquer clique em "Reservar",
      "Quarentena" ou "Bloquear" no ecrã de stock dá 404. O mesmo vale para
      `Stock.estados` (reservado/quarentena/bloqueado/disponível): o tipo é
      opcional e nunca chega preenchido da listagem real — é código escrito a
      antecipar um backend que não foi implementado. Encontrado ao verificar que
      "mostrar reservado por pedidos online" (acima) não colidia com este
      mecanismo; ficou de fora por ser um projecto à parte (cinco endpoints e o
      cálculo de `EstadosDaPosicao` no servidor), não uma correcção pontual.

### Conta de cliente única e registo da procura online (Compra Fácil)

Pedido do utilizador, 2026-10-09. Plano em **§4.4** (rascunho, a aguardar aprovação). Decidido pelo utilizador: a
implementação vem **antes** de retomar o ensaio da entrega.

- [x] **Fase 0 — Esquema.** Concluída em 2026-10-09 (Fase 35): `contas_cliente_empresa`, moradas da conta, `procura_online_eventos`,
      *backfill* de contas, moradas e pedidos, permissão `VER_PROCURA_ONLINE`. Puramente aditiva. **Por aplicar em produção** (a
      migração corre no deploy; criar antes a branch `backup-` no Neon). **Desvio:** relaxar `ContaCliente.empresaId`/`clienteId`
      passou para a Fase 1.
- [x] **Fase 1 — Servidor (conta única).** Concluída em 2026-10-09 (Fase 36): token sem `empresaId`; o `Cliente` da empresa resolve-se
      pela loja e nasce na primeira compra, com aceitação da partilha de dados; pedido, cotação, moradas, favoritos e «os meus
      pedidos» deixam de exigir a mesma empresa; login e registo globais. Remove o 403 da Fase 34. **Sem migração. Em teste:** a
      criação do `Cliente` numa empresa nova só se verifica com a Fase 2 (frontend). **Desvios:** sem relaxar `ContaCliente`; favoritos
      no `Cliente` de origem.
- [x] **Fase 2 — Frontend (conta única).** Concluída em 2026-10-09 (Fase 37): comprar em qualquer loja com a mesma sessão; cartão de
      aceitação da partilha de dados na primeira compra de cada empresa; «os meus pedidos» de todas as lojas; favoritos filtrados pela
      loja. **Em teste:** falta confirmar à mão no browser (ver a Fase 37).
- [x] **Fase 3 — Registo da procura.** Concluída em 2026-10-10 (Fase 38): cada pedido online fica registado, com o destino congelado
      (criação ao vivo; desfecho por varrimento); telemetria de navegação anónima **construída mas desligada** até haver validação legal
      (`TELEMETRIA_PROCURA_ACTIVA` + `VITE_TELEMETRIA_PROCURA`). **Em teste:** o ramo de um pedido de entrega só se confirma com dados reais.
- [x] **Fase 4 — Painéis.** Concluída em 2026-10-10 (Fase 39): «Procura online» por empresa (`/procura`) e visão macro para o Super Admin
      (`/procura/sistema`). **Em teste:** a página não foi aberta num browser, e as zonas só se confirmam com um pedido de entrega real.
- [ ] **Fase 5 — Descoberta.** Escolher a loja por distância, preço e histórico (plano próprio).

### Marca ControlBusiness

- [x] **Rebrand do texto visível** — concluído em 2026-10-23 (Fase 63): ControlCore → CoreBusiness no frontend, nos e-mails, na Mayra e no Swagger.
- [x] **Regresso a ControlCore** — 2026-11-21 (Fase 76), ramo `claude/dois-projetos-lfvrja` nos dois repositórios: CoreBusiness → ControlCore em todo o texto visível (pt/en/zh, e-mails, Mayra, Swagger, PWA do estafeta, emissor do MFA) e nos restantes «SRG Controle» dos e-mails de boas-vindas; eventos `controlcore:*` do frontend; audiência JWT `controlcore-desafio-mfa`. Ficam de propósito os rótulos HKDF `corebusiness-mfa-*` (TRD). *Fundido em `main` a 2026-11-21.*
- [x] **Vídeo do login** — `src/assets/videos/controlcore-lancamento.webm` volta a ter o nome certo com o regresso a ControlCore.
- [x] **ControlBusiness** — 2026-12-10 (Fase 122), ramo `chore/rebrand-controlbusiness` nos dois repositórios: texto visível, identificadores internos, audiências JWT, cabeçalhos de webhook e enum `ProdutoSaaS`.
- [ ] **Retirar a transição das audiências JWT** — a partir de 2026-12-17 (7 dias depois do deploy da Fase 122, a validade do token de cliente; confirmar que `JWT_CLIENTE_EXPIRES_IN` no Fly não é maior), `audienciasAceites` passa a devolver só a actual.
- [ ] **Retirar os cabeçalhos `X-ControlCore-*` dos webhooks** — quando os integradores (de saída e de entrada) confirmarem que usam os `X-ControlBusiness-*`. Exige confirmação do utilizador.
- [x] **Vídeo do login refeito** — 2026-12-10 (Fase 123): `controlbusiness-lancamento.webm`, gerado de `scripts/video-login/`. Sem caixa à volta, com fundo transparente — 2026-12-10 (Fase 124).
- [ ] **Infraestrutura com o nome antigo** — app Fly `srg-controlcore-api` (não se renomeia: app nova ou domínio próprio), projecto Vercel, repositórios no GitHub (o GitHub redirecciona os endereços antigos), secret `FLY_CONTROLCORE_ACESS_TOKE`, nomes dos projectos no Infisical (o `workspaceId` não muda), pastas locais. Exige decisão do utilizador.
- [ ] **Domínio próprio** — `controle-core-front-end.vercel.app` e `srg-controlcore-api.fly.dev` ainda têm o nome ControlCore; um domínio próprio esconde-os de vez. Exige decisão do utilizador; mudar implica `vercel.json`, `VITE_SOCKET_URL`, a lista de CORS e o domínio no Google OAuth. *(2026-12-29, Fase 136: o frontend já responde em `www.controlbusiness.co.mz`; a API continua em `fly.dev`, atrás do encaminhamento do Vercel. Falta o correio do domínio.)*
- [ ] **Captura do CRM do site** — `src/assets/HeroPages/CRM.png` mostra «NUITâ€¦» (codificação partida) na caixa de pesquisa; refazer a captura.

### Plataforma (Super Admin)

- [x] **Adicionar Super Admin pelo painel** — concluído em 2026-10-26 (Fase 64): `POST /super-admins` e o diálogo no painel da plataforma.
- [ ] **Poderes do Super Admin** — plano completo em **§4.15** (aprovado em 2026-10-26). Por fases:
  - [x] **S0 — Fechar os furos de autorização** — concluída em 2026-10-26 (Fase 65): `empresas`, `modulos`, `POST /users` com `role`, painéis `/sistema` e onboarding público — hoje o ADMIN de qualquer empresa passa por eles.
  - [x] **S1 — Contas de Super Admin seguras** — concluída em 2026-10-26 (Fase 66): MFA obrigatório, desactivar/reactivar e repor senha de um Super Admin, nunca ficar sem nenhum activo.
  - [x] **S2a — Gestão manual das assinaturas** — concluída em 2026-10-26 (Fase 67): ver e alterar a assinatura, registar pagamentos, relatório de expiração.
  - [x] **S2b — Expiração automática** — concluída em 2026-10-27 (Fase 68), desligada por omissão (`EXPIRACAO_ASSINATURAS_ACTIVA`). **Por fazer, do utilizador:** relatório → prazo de graça de 30 dias → ligar o interruptor.
  - [x] **S3 — Modo suporte** — concluída em 2026-10-27 (Fase 70): entrar numa empresa 1 h, só leitura por omissão, escrita pedida com motivo, tudo auditado e visível para a empresa; fora do modo, o Super Admin só vê os menus da plataforma.
  - [x] **S4 — Painel da plataforma a sério** — concluída em 2026-10-31 (Fase 71): actividade recente, trials a expirar, empresas em atraso e sem acesso, receita mensal recorrente, auditoria filtrada por empresa.
  - [ ] **S5 — Avisos da plataforma** (opcional): mensagem para todas as empresas ou para uma.
- [x] **Auditar as decisões de adesão** — concluído em 2026-10-27 (Fase 69): o `AuditLogListener` escuta `audit.adesao.event`.
- [x] **`GET /empresas/modulos/meus` procurava `ACTIVE`** — corrigido em 2026-10-27 (Fase 69): usa os estados com acesso partilhados.
- [x] **Registar o `ThrottlerGuard`** — concluído em 2026-10-27 (Fase 69): `APP_GUARD` pelo IP real, 300/min por omissão, limites próprios nas rotas de entrada, e bloqueio por conta no login. **Por fazer, se houver mais de uma máquina no Fly:** armazenamento da contagem em Redis.

### Permissões e perfis

> Origem: incidente de 2026-11-18. Um funcionário de uma empresa nova, com o cargo «Utilizador» e depois «Gerente», não conseguia criar produtos.

- [x] **Parte 1 — As permissões que os controladores pedem podem ser dadas** — concluída em 2026-11-18 (Fase 73), ramo `fix/permissoes-recursos-reais` (backend e frontend). 47 das 105 permissões pedidas pelos controladores não tinham linha na matriz (38 de empresa; 9 são só da plataforma e ficam assim). Catálogo único em `src/shared/catalogo-permissoes.ts` (guard, matriz via `GET /perfis/recursos`, seed), correspondência exacta em vez de radical, migração `20261118150000_permissoes_recursos_reais` (cria as linhas em falta e copia `catalogo`/`compras` de cada perfil para os recursos novos, sem tirar nada), cache de permissões limpa ao mudar o cargo/perfil e chave `v3`. Spec que falha se um controlador pedir uma permissão que a matriz não dá. **Ensaiada numa branch Neon com os dados de produção:** o Gerente da empresa do incidente passa a criar produtos; ligações 312 → 431, nenhuma removida. **Notas de deploy:** backend primeiro (o frontend novo lê `GET /perfis/recursos`, que o backend antigo não tem); a migração corre no arranque. **A rever pela SRG depois do deploy:** o perfil de sistema Armazenista já tinha `catalogo` e `compras` em produção, que passaram para os recursos novos (95 permissões).
- [x] **Parte 2 — Perfis próprios por empresa** — concluída em 2026-11-21 (Fase 74), ramos `feat/perfis-por-empresa`, `feat/permissoes-por-empresa` e `feat/remover-campo-perfil-permissoes`. Cada empresa cria, edita e apaga os seus perfis, e **decide as permissões de cada perfil de sistema**: gravar a matriz de um cria a cópia da empresa, e o cargo passa a usá-la. O formulário do funcionário tem um só campo, «Perfil de acesso». O cargo «Utilizador» já não se escolhe; a única conta que o tinha (U1268) passou a Gestor. **Por rever:** os perfis criados em Permissões já não têm como ser atribuídos pelo formulário (ver Fase 74, «Fica de fora»).

### Precificação (DT-07)

> Plano completo em **§4.16** (aprovado em 2026-11-18). Origem: o pacote `Docs/F14.11.26/` (DT-07, baseline v6.5, **não FROZEN**). Backend primeiro em cada fase; cada fase fecha com o consumo no frontend.

- [x] **D7-0 — Correcções que valem sempre** — piso de preço na edição e na MAYRA; promoções sobrepostas sem desempate; aritmética decimal; levantamento Float → Decimal. *(Tarefas a a d feitas em 2026-11-18; fundida em `main` e publicada (Fly) a 2026-11-19.)*
- [x] **D7-1 — Políticas de margem e cálculo do preço sugerido** — módulo `precificacao`, políticas por empresa, categoria e produto, os três estados de decisão, simulação. *(Feita em 2026-11-18; detalhe em §4.16/D7-1. Migração verificada numa branch Neon com o schema de produção. Fundida em `main` e publicada (Fly) a 2026-11-19.)*
- [x] **D7-2 — Versões de preço, fila de excepções e MAYRA** — preço regular versionado, aprovação com segregação de funções, a ferramenta da MAYRA passa a propor. *(Backend e frontend feitos e fundidos em `main` a 2026-11-19; publicado no Fly e na Vercel a 2026-11-19, confirmado pelo utilizador.)*
- [x] **D7-3 — Piso nas promoções e aceite do preço no checkout** — `PRECO_ALTERADO` e consentimento do cliente. *(Fundida em `main`: backend a 2026-11-19 por `feat/pedidos-cliente`, frontend a 2026-11-21. Fase 79.)*
- [x] **D7-4 — Reprecificação por custo, alertas de erosão e simulação em lote** — propostas, nunca publicação directa. *(Fundida em `main` a 2026-11-21. Fase 79.)*

**Mais tarde — fora do primeiro âmbito.** Cada item abaixo espera por outro módulo ou por uma decisão que o pacote ainda não fechou; **não se implementa sem o contrato desse módulo aceite** (ver §4.16, secção 6).

- [ ] **Custo económico versionado (DT-06)** — snapshot de custo com versão, proveniência e finalidade, no lugar do `Produto.precoCusto` mutável.
- [ ] **Fiscalidade e câmbio (DT-11)** — moeda e taxa de câmbio datadas, impostos por jurisdição, preço com impostos inclusivos.
- [ ] **Frete, Incoterms e preço entregue (DT-16)** — cotação internacional, total entregue, retalho B2C internacional.
- [ ] **Publicação por destino com ACK, reconciliação e reversão (DT-18, AC-09)** — POS e marketplaces; reaproveita o *outbox* dos webhooks.
- [ ] **Autorização fina e segregação de funções completa (DT-12)** — matriz por risco, limiares por empresa, canal e moeda.
- [ ] **Preços B2B do lado da venda** — contratos, MOQ e escalões de quem vende (hoje só existe o lado de quem compra).
- [ ] **Serviços** — catálogo, tarifas por hora e por intervenção, orçamentos versionados, avenças e projectos.
- [ ] **Marketplace e prestadores** — planos e mensalidades, publicidade patrocinada, comparação transparente de ofertas.
- [ ] **Rentabilidade prevista versus realizada (DT-09, DT-15)** — por canal, serviço e prestador.
- [ ] **Optimização por procura e inteligência de concorrência** — opcional, nunca acima dos limites duros.
- [ ] **Precificação a partir de documentos** — factura ou catálogo a iniciar candidatos de preço em lote.
- [ ] **Políticas por loja, canal e país** — a D7-1 só cobre empresa, categoria e produto.
- [ ] **Dinheiro exacto nas colunas existentes (`Float` → `Decimal`)** — fora do caminho da D7; plano em **§4.16, secção 11**. Por fatias, por ordem de risco: **F0** preparação (sem schema, **antes da D7-2**), **F1** desconto de promoções (piloto), **F2** custo e preço do produto, **F3** IVA, **F4** preços de fornecedor, **F5** documentos e totais (projecto próprio).

### CRM comercial (P0) — especificação «ControlCore CRM — Gestão Comercial Multissectorial v0.1»

Plano completo em **§4.17** (aprovado em 2026-12-19). Uma branch por fase nos dois repositórios; cada fase entrega a cadeia endpoint → API → hook → ecrã. O CRM comercial fica desligado por omissão e activa-se loja a loja (F8).

- [x] **F0 — Fundações.** Permissões `oportunidades` e `crm_regras`; catálogo de motivos (perda, espera, procura). *(Concluída em 2026-12-19, Fase 128.)*
- [x] **F1 — Cadastro progressivo** (AC01, AC02). Nome ou telefone; campos de origem e relação; duplicados na criação; contactos da empresa com papéis; preferências por contacto; notas. *(Concluída em 2026-12-19, Fase 128.)*
- [x] **F2 — Pedidos de procura** (AC03). `pedidos_cliente` com quantidade, canal, estado, causa, pedido de aviso, duplicado e vínculo; restrição por loja (`perfil_lojas`); aba «Procura». *(Concluída em 2026-12-19, Fase 129.)*
- [ ] **F3 — Oportunidades e linhas** (AC04). Estados e transições da especificação §4; histórico; lista e quadro.
- [ ] **F4 — Agenda comercial** (AC04). Tarefas; concluir obriga a definir a seguinte ou a fechar; reagendar, reatribuir, vencidas ao gestor.
- [ ] **F5 — Propostas** (AC05). Versões, envio pelo canal existente ou registo manual, tarefa de retorno; desconto desligado enquanto não houver aprovação de desconto.
- [ ] **F6 — Ligação à venda** (AC06, AC07). Por factura e linha, cobertura, fecho parcial autorizado, anulação idempotente.
- [ ] **F7 — Perfis por sector** (AC09). Campos tipados por perfil, loja e categoria, validados no servidor por etapa.
- [ ] **F8 — Gestão, activação e migração** (AC08, AC10). Conversão, receita atribuída, procura insatisfeita, retorno no prazo; activação por loja; reconciliação antes/depois; evidência por critério e os três percursos.
- [ ] **Pendentes por falta de contrato** (ficam desligados com estado explícito): aprovação de desconto em proposta; módulo de serviços (ordens, contratos, visitas); integração «Conecta»; devolução parcial no POS; conversão entre unidades; perfil de auditor com dados mascarados; exportação.
- [ ] **Antes de ligar em produção, confirmar com a direcção:** nomes finais, canais activos, vigência das regras comerciais, políticas de contacto, prazos, limites e prioridades P1/P2 (especificação §11).

### Rentabilidade das lojas — pedida a 2026-12-20

Plano completo em **§4.18** (aprovado em 2026-12-20).

- [x] **Custos e rentabilidade por loja** (Fase 130). Separador no Financeiro com o resultado de cada loja no mês ou acumulado, a sede à parte, o stock investido, salários do RH e categorias de custo alargadas. *(Concluída em 2026-12-20, Fase 130.)*
- [ ] **Depois do deploy da Fase 130.** Confirmar directamente que a migração `20261220100000_rentabilidade_lojas` está registada (`prisma migrate status` ou `_prisma_migrations`; só foi confirmada de forma indirecta); indicar no RH a loja de cada funcionário (até lá, os salários contam na sede); rever o separador no browser com dados reais.
- [x] **`Venda.grossMargin` inclui o IVA.** Passa a ser `totalFinal − totalIva − taxaEntrega − totalCogs`, e as vendas antigas foram recalculadas. O DRE também deixou de contar as compras a fornecedores como despesa (já estão no CMV). *(Concluída em 2026-12-20, Fase 131.)*
- [ ] **O desconto sobre o total não reduz o IVA da venda.** Em `processar-venda`, o IVA calcula-se por linha antes do `descontoGlobal`, e o desconto sai do total já com IVA: o `totalIva` gravado (e o da factura) fica acima do IVA do valor realmente cobrado. A margem já está certa (Fase 131); o que falta é fiscal — decidir se o desconto se reparte pelas linhas antes do IVA, e o que fazer às facturas já emitidas.
- [ ] **Depois da Fase 130** (fora do primeiro âmbito, §4.18 §7): rateio da sede pelas lojas; fotografia mensal do valor do stock (stock no fim de cada mês, rotação); orçamento por loja e desvio; ferramenta da Mayra para a rentabilidade. *(Exportar o ranking e os custos de cada loja: feito na Fase 132.)*

### SEO e GEO — pedido a 2026-12-29

Plano completo em **§4.19**.

- [ ] **S0 — Preparação** (utilizador): perguntas do §7, Search Console, Bing, dados do rodapé.
- [x] **S1 — Base técnica**: HTML gerado na compilação, metadados, mapa, `robots.txt`, dados estruturados, `noindex` por omissão, endereço antigo a redireccionar. *(Fase 141, 2026-12-29; em produção e verificada no mesmo dia.)*
- [x] **S2 — Línguas**: um endereço por língua. *(Fase 148, 2026-12-30.)*
- [ ] **S3 — Conteúdo**: páginas que respondem ao que as pessoas perguntam. *(Três feitas na Fase 149, 2026-12-30. Falta a `/sobre`, à espera dos dados da empresa, e os guias.)*
- [ ] **S4 — Lojas e produtos do Compra Fácil**, a pedido de cada empresa.
- [ ] **S5 — Medir** todos os meses.

---

## 4. Planos de funcionalidades

> Cada funcionalidade planeada e por concluir tem aqui o seu plano completo — análise,
> decisões, riscos, plano técnico e, quando existe, o backlog da equipa. **Não há
> ficheiros de plano separados:** este documento é o único sítio onde os planos vivem,
> e por isso são iguais nos dois repositórios.
>
> Dentro de cada subsecção, as referências «§N» são à numeração do próprio plano, que
> os títulos mantêm. O item correspondente na Secção 3 é o resumo em checklist.

| # | Funcionalidade | Estado | Checklist |
| --- | --- | --- | --- |
| 4.1 | Entrega ao domicílio (Compra Fácil) | **Código completo** — Fases 0 a 6 feitas (Fases 22, 23, 28, 29, 30, 40, 41, 42, 43, 45); faltam só os testes em dispositivos reais (4C, 5D) e o ensaio na loja piloto | Secção 3 → «Entrega ao domicílio» |
| 4.2 | Multilínguas (internacionalização) | Concluído em inglês — Fases 0 a 4 (Fases 18 a 20); falta a revisão humana das traduções | Secção 3 → «Multilínguas» |
| 4.3 | Promoções com risco de stock (Compra Fácil) | Implementado — 2026-10-03 (Fase 21) | Secção 3 → «Compra Fácil» |
| 4.4 | Conta de cliente única e registo da procura online (Compra Fácil) | **Rascunho** — a aguardar aprovação do utilizador | Secção 3 → «Conta de cliente única e registo da procura online» |
| 4.5 | Entrega ao domicílio — Fase 4: a aplicação do estafeta | **Aprovado** — 4A e 4B feitas (Fases 40 e 41); falta o teste num telemóvel (4C) | Secção 3 → «Entrega ao domicílio» → Fase 4 |
| 4.6 | Entrega ao domicílio — Fase 5: o rastreio ao vivo | **Aprovado** — 5A, 5B e 5C feitas; falta a 5D | Secção 3 → «Entrega ao domicílio» → Fase 5 |
| 4.7 | Notificações dentro da aplicação (cliente, gestão e estafeta) | **Aprovado** — N1 a N3 feitas (Fase 47); falta o teste real (N4) | Secção 3 → «Notificações dentro da aplicação» |
| 4.8 | Notificações *push* (avisar com a aplicação fechada) | **Em curso** — P1 e P2 feitas (Fases 104 e 105); faltam as chaves, a decisão sobre a loja instalável no iPhone (P3) e o teste real | Secção 3 → «Notificações *push*» |
| 4.9 | Estafetas da plataforma: onboarding com documentos e atribuição por proximidade | **Implementado** (Fase 50, 2026-10-12) — sem o B13; falta teste real e validação legal | Secção 3 → «Entrega ao domicílio» → Estafetas da plataforma |
| 4.10 | Pagamento online no checkout (carteira móvel), reembolsos e liquidação | **Rascunho — adiado** (sem chave de API do operador); pré-requisito do B13 do §4.9 | Secção 3 → «Compra Fácil» → Cobrança no checkout |
| 4.11 | Compras: todos os fornecedores no pedido e comparação por critérios | **Implementado** (Fase 55, 2026-10-13) — falta validar os pesos e testar no browser | Secção 3 → «Compras: comparação de fornecedores» |
| 4.12 | Transferências entre armazéns: várias linhas, stock de origem à vista e histórico | **Implementado** (Fase 57, 2026-10-13) — sem a transferência directa | Secção 3 → «Transferências entre armazéns» |
| 4.13 | Clientes online no CRM e pedidos online com os dados completos do cliente | **Implementado** (Fase 58, 2026-10-13) | Secção 3 → «Clientes online e pedidos» |
| 4.16 | Precificação (DT-07): políticas, decisão de preço e fila de excepções | **Primeiro âmbito concluído** — D7-0 a D7-4 fundidas em `main` (19–21 Nov, Fases 77 a 79); o que fica é «Mais tarde» | Secção 3 → «Precificação (DT-07)» |
| 4.17 | CRM comercial (P0): procura, oportunidades, agenda, propostas e ligação à venda | **Em curso** — F0, F1 e F2 concluídas (Fases 128 e 129); próxima: F3 | Secção 3 → «CRM comercial (P0)» |
| 4.18 | Rentabilidade das lojas: custos, resultado e stock investido por loja | **Implementado** (Fase 130, 2026-12-20) — em produção desde 2026-12-20 | Secção 3 → «Rentabilidade das lojas» |
| 4.19 | SEO e GEO: ser encontrado no Google e citado pelos assistentes de IA | **Em curso** — S1 e S2 feitas (Fases 141 e 148); S3 em curso (Fase 149) | Secção 3 → «SEO e GEO» |

### 4.1 Entrega ao domicílio (Compra Fácil)

- **Data**: 2026-09-22 · **revisto** 2026-09-24 (ver §0)
- **Estado**: Aprovado — decisões do Product Owner de 2026-09-29 (§7). Começa depois da
  Fase 1 da §4.2 (infraestrutura de tradução), para os ecrãs novos nascerem traduzíveis.
- **Âmbito**: Fullstack (Backend + Frontend + Infra)
- **Repositórios afectados**: `ControleCore_BackEnd`, `ControleCore_FrontEnd`
- **Backlog da equipa**: no fim desta secção (histórias e sprints)

---

#### 0. Revisão de 2026-09-24 — o que mudou e porquê

A primeira versão foi escrita antes de quatro commits que tocam directamente nas peças
que este plano usa (`cfd1eb9`, `2b5f83c`, `a6d8ad1`, `af68cdd`), e antes de se ler o
backlog do `plano_implementacao.md`. A revisão confrontou cada afirmação com o código
actual de `main`. Correcções:

| # | O que estava | O que passa a estar | Origem |
| --- | --- | --- | --- |
| 1 | Diagrama com `PRONTO → AGUARDA_LEVANTAMENTO → CONCLUIDO` | `PRONTO → CONCLUIDO`. `AGUARDA_CONFIRMACAO` e `AGUARDA_LEVANTAMENTO` existem no enum mas **nenhum código os escreve**. Decisão sobre eles passa a pergunta bloqueante 4 | `grep` em `src/` · backlog |
| 2 | 4 valores novos em `EstadoPedido` (incl. `ENTREGUE`) | **3**: `EXPEDIDO`, `EM_ROTA`, `FALHADA`. `ENTREGUE` vive só na `EntregaPedido`; o pedido fecha em `CONCLUIDO`, como o levantamento | Simplificação |
| 3 | "Pagamento na entrega vira conta a receber do estafeta" — sem dizer como se regista na venda | Método de pagamento novo **`A_COBRAR_NA_ENTREGA`**, e conta a receber **sem `clienteId`** (D3) | `FecharSessaoCaixaUseCase` · `InadimplenciaScheduler` |
| 4 | `DevolverEntregaUseCase` reimplementava stock + venda + pedido, assinado por `SYSTEM_COMMERCE` | **Reutiliza `AnularVendaUseCase`**, que já faz tudo isso desde `af68cdd`. Exige gestor. Dois ajustes nele (D11) | `af68cdd` |
| 5 | — | `AnularVendaUseCase` passa a **recusar** enquanto a mercadoria está com o estafeta (risco R11) | `af68cdd` |
| 6 | — | `CancelarPedidoGestaoUseCase` passa a recusar a partir de `EXPEDIDO` (risco R12) | `2b5f83c` |
| 7 | — | A expedição reutiliza a verificação "caixa da mesma loja do pedido" | `a6d8ad1` |
| 8 | Regra 7: "a reserva não expira depois de confirmado — já é assim" | **Agora** é assim (não era quando foi escrito). Os estados novos não entram em `ESTADOS_QUE_A_EXPIRACAO_LIBERTA` | `cfd1eb9` |
| 9 | Permissões `VER_ENTREGAS`… sem ligação ao mecanismo real | Convenção real documentada (§3.1), `ACERTAR_CONTAS_ESTAFETA` → `GERIR_ACERTOS_ESTAFETA`, ligação a perfis na migração **e** no seed | Migração `20260920070000` · `PermissoesGuard` · `seed.ts` |
| 10 | Referências por número de linha | Referências por símbolo. O schema mudou e as linhas deslocaram-se (ex.: `enum EstadoEntrega` passou de 918 para 922) | — |

---

#### 1. Objectivo

O Compra Fácil v1 só sabe uma coisa: o cliente compra online e vai levantar à loja.
Isso limita o e-commerce ao raio de quem está disposto a deslocar-se, e deixa a loja
sem o canal que mais cresce em Maputo — a entrega ao domicílio. Este plano abre esse
canal: o cliente escolhe uma morada no checkout, paga a taxa correspondente à zona,
acompanha o estafeta no mapa e recebe em casa; a loja despacha, sabe onde está cada
entrega, e acerta contas com o estafeta no fim do turno.

A decisão de adiar isto está escrita no próprio schema, no comentário do bloco
*COMMERCE — COMPRA FÁCIL*: *«A entrega ao domicílio foi deliberadamente adiada para
uma fase própria, desenhada sobre a lógica de aplicações de entrega (estafeta com
localização em tempo real), em vez de um campo de texto que teria de ser substituído
mais tarde.»* **Este documento é essa fase.**

---

#### 2. Requisito interpretado

Construir o *last-mile* do Compra Fácil: uma entidade de entrega com ciclo de vida
próprio (`EntregaPedido`), atrelada ao `Pedido` mas não confundida com ele; moradas
de cliente georreferenciadas; zonas de entrega com taxa e raio por loja; estafetas
com uma aplicação web própria (PWA) que emite posição; rastreio em tempo real para o
cliente; e uma camada de webhooks — de saída e de entrada — que permite que um
operador de entregas externo substitua a frota própria sem reescrever o domínio.

**Onde a leitura diverge do literal do pedido:** o pedido fala de «como funciona o
webhook» como se o webhook fosse o mecanismo de comunicação com o estafeta. Não é:

| Quem comunica | Mecanismo | Porquê |
| --- | --- | --- |
| Estafeta da frota própria (PWA) | REST + WebSocket (`socket.io`) já existentes | É código nosso, autenticado por token nosso. Um webhook aqui seria uma volta ao quarteirão. |
| Operador de entregas **externo** (Fase 6) | Webhook de **entrada** (ele chama-nos) + webhook de **saída** (nós chamamo-lo) | É código de terceiros, que não pode manter uma ligação persistente à nossa API nem conhecer os nossos tokens internos. |
| Sistemas do próprio lojista (ERP, BI, bot de WhatsApp) | Webhook de **saída** | Integração sem *polling*. |

**O webhook é a fronteira com o mundo exterior, não o transporte interno.** A §4.2.4
descreve o mecanismo completo.

##### Modelo de referência: iFood vs Amazon

| Eixo | iFood | Amazon | Escolha aqui |
| --- | --- | --- | --- |
| Horizonte | Minutos. Uma entrega, um estafeta | Dias. Rede de armazéns, transportadoras | **iFood** — a loja entrega da sua loja, no mesmo dia |
| Facto financeiro | Nasce na aceitação | Nasce na expedição (*shipment*) | **Amazon** — a venda nasce na expedição (D2) |
| Rastreio | Posição ao vivo | Eventos discretos (*scan events*) | **Ambos** — eventos persistidos, posição efémera (D6) |
| Falha de entrega | Devolve à origem | Reagenda, ponto de recolha | **iFood** — devolve à loja, com reposição de stock |
| Cobrança | Pré-paga | Pré-paga | **Nenhum** — em MZ paga-se na porta, e é o caso difícil (D3) |

##### Actores e permissões

Nomes de permissão na forma do controller; a correspondência com a base de dados está
na §3.1.

| Actor / perfil | O que pode fazer | Permissão |
| --- | --- | --- |
| **Cliente final** (`ContaCliente`) | Gerir moradas; escolher entrega ou levantamento; ver a taxa antes de confirmar; acompanhar no mapa | `@ContaCliente()` |
| **Operador de balcão** | Despachar um pedido — é quem entrega a mercadoria ao estafeta, com a sua sessão de caixa aberta **na loja do pedido** | `GERIR_PEDIDOS_COMMERCE` (já existe) |
| **Gestor de loja** | Atribuir/reatribuir estafeta, ver o painel, marcar desfecho, **devolver entrega falhada** (anula a venda — exige perfil `MANAGER`+, como qualquer anulação) | `VER_ENTREGAS`, `GERIR_ENTREGAS`, `GERIR_ESTAFETAS` |
| **Quem fecha o turno do estafeta** | Acerto de contas: dinheiro cobrado na rua → caixa | `GERIR_ACERTOS_ESTAFETA` |
| **Estafeta** (principal novo) | Ver as suas entregas; aceitar; emitir posição; recolher/entregar/falhar; registar o valor cobrado | `@Estafeta()` |
| **ADMIN** | Zonas de entrega, taxas, raio; subscrições de webhook | `GERIR_ZONAS_ENTREGA`, `GERIR_WEBHOOKS` |
| **Operador externo** (Fase 6) | Só via webhook assinado — nunca sessão interactiva | assinatura HMAC |

##### Regras de negócio

1. **Uma `EntregaPedido` por `Pedido`, e só para pedidos `tipoEntrega = ENTREGA`.** Um
   pedido de levantamento continua exactamente como está hoje.
2. **A taxa de entrega é fixada no checkout** e não muda depois — como
   `PedidoItemSubstituicao` fixa preço: o cliente autoriza um valor concreto.
3. **Uma morada fora de qualquer zona activa não permite entrega.** O checkout oferece
   levantamento, não recusa o pedido.
4. **A venda nasce na expedição, não na entrega** (D2). O stock sai quando a mercadoria
   sai fisicamente da loja.
5. *(Implícita)* **O dinheiro só entra no caixa quando entra fisicamente no caixa.** A
   venda da expedição regista o pagamento como `A_COBRAR_NA_ENTREGA`, que
   `FecharSessaoCaixaUseCase` não soma à gaveta (só soma `NUMERARIO`). Entra no acerto.
6. **Uma entrega falhada devolve stock e anula a venda**, pelo caminho que já existe
   (`AnularVendaUseCase`) — não há segunda forma de desfazer uma venda.
7. **A reserva de stock só expira com o pedido em `CRIADO`** — regra em vigor desde
   `cfd1eb9` (`ESTADOS_QUE_A_EXPIRACAO_LIBERTA`). Na entrega a reserva é **consumida**
   na expedição, por isso os estados novos não entram nessa lista. Um pedido de entrega
   parado em `PRONTO` segura a reserva até alguém o despachar ou cancelar — e é por isso
   que `CancelarPedidoGestaoUseCase` existe.
8. *(Implícita)* **Depois de a mercadoria sair, o pedido já não se cancela** — nem pelo
   cliente, nem pela loja, nem anulando a venda. O único caminho é: entrega `FALHADA` →
   mercadoria regressa → devolver. Cancelar com a mercadoria na mota do estafeta daria
   stock reposto sem a mercadoria estar na loja.
9. **A expedição exige o caixa aberto na loja do pedido** — mesma regra que o
   levantamento ganhou em `a6d8ad1`, pela mesma razão: senão o stock sai da loja errada.
10. *(Implícita)* **A posição do estafeta é dado pessoal.** Só é visível ao cliente
    enquanto a entrega dele estiver `EM_ROTA`, e nunca a outro cliente.
11. **Todo o acesso a `EntregaPedido`, `Estafeta`, `EnderecoCliente` e `ZonaEntregaLoja`
    filtra por `empresaId`.**
12. **Um webhook de entrada nunca é aceite sem assinatura válida nem processado duas
    vezes.**

##### Fora de âmbito

- **Cobrança online no checkout** (gateway M-Pesa/e-Mola) — projecto próprio no backlog.
  O modelo não atrapalha quando chegar (assunção 4).
- **Conciliação de pagamentos M-Pesa/e-Mola recebidos na porta.** O estafeta regista a
  referência; conciliar com o extracto da carteira é o mesmo problema do gateway.
- **Devolução depois de entregue** (cliente recebe e devolve dias depois). É uma anulação
  de venda normal, pelo `AnularVendaUseCase`, com as regras que já tem.
- **Optimização de rota multi-paragem**, **previsão estatística de tempo**, **entrega
  entre empresas** (mercado, Fase 13), **app nativa** — como na versão anterior.

---

#### 3. Análise técnica

##### 3.1 Como funcionam as permissões neste código — a convenção a seguir

Há **duas nomenclaturas legítimas**, reconciliadas pelo `PermissoesGuard`:

| Onde | Forma | Exemplo existente |
| --- | --- | --- |
| Tabela `permissoes` | `codigo` + `action` + `resource` + `modulo` | `commerce.pedido.ler` · `read` · `pedidos_commerce` · `commerce` |
| Controller | `@Permissao('VERBO_RECURSO')` | `VER_PEDIDOS_COMMERCE` |
| Frontend (editor de perfis) | `AVAILABLE_RESOURCES` + `IGNORED_PERMISSIONS` | `pedidos_commerce`; `write:`/`delete:` ignorados |

O guarda traduz o verbo (`ver` → `read`/`manage`, `gerir` → `manage`) e compara o
recurso **pela raiz** (primeiros 5 caracteres, sem plural). Um verbo que não esteja em
`ACOES_POR_VERBO` cai só no `manage` — o comentário do guarda diz que isso funciona
**por acidente**. Por isso `ACERTAR_CONTAS_ESTAFETA` passa a `GERIR_ACERTOS_ESTAFETA`.

**Permissões novas** (todas `modulo = commerce`; só `read`/`manage`, como as do
commerce — sem `write`/`delete`):

| `codigo` | `action` | `resource` | Controller | Raiz |
| --- | --- | --- | --- | --- |
| `commerce.entrega.ler` | `read` | `entregas` | `VER_ENTREGAS` | `entre` |
| `commerce.entrega.gerir` | `manage` | `entregas` | `GERIR_ENTREGAS` | `entre` |
| `commerce.estafeta.gerir` | `manage` | `estafetas` | `GERIR_ESTAFETAS` | `estaf` |
| `commerce.acerto.gerir` | `manage` | `acertos_estafeta` | `GERIR_ACERTOS_ESTAFETA` | `acert` |
| `commerce.zona_entrega.gerir` | `manage` | `zonas_entrega` | `GERIR_ZONAS_ENTREGA` | `zonas` |
| `commerce.webhook.gerir` | `manage` | `webhooks` | `GERIR_WEBHOOKS` | `webho` |

*Colisão de raízes verificada* contra todos os recursos das migrações e do seed
(`adeso`, `audit`, `aviso`, `pedid`, `stock`, `user`, `rh`, …): nenhuma raiz nova começa
por uma existente nem o contrário.

**Ligação a perfis — o buraco a não repetir.** A migração `20260920070000` criou as
permissões do commerce e não as ligou a perfil nenhum; hoje só ADMIN/SUPER_ADMIN (com
*bypass*) abrem a fila de pedidos. Como **"Despachar" é uma acção de
`pedidos_commerce`**, a entrega não é operável por um operador de balcão sem fechar esse
buraco. Esta funcionalidade fecha-o:

| Perfil de sistema | Recebe |
| --- | --- |
| `Gestor` | `pedidos_commerce` (read, manage) · `entregas` (read, manage) · `estafetas` · `acertos_estafeta` |
| `Funcionário / Caixa` | `pedidos_commerce` (read, manage) · `entregas` (read) |
| `Administrador` | tudo (já recebe tudo pelo seed; ADMIN tem *bypass*) |

Três armadilhas no mecanismo:

- **O seed desfaz a migração.** `seed.ts` apaga todas as ligações dos perfis de sistema
  (`perfilPermissao.deleteMany({ perfil: { isSystem: true } })`) e recria-as a partir de
  listas de recursos. Se os recursos novos não entrarem nessas listas, correr o seed em
  desenvolvimento remove o que a migração ligou.
- **O seed não corre em produção** (o `Dockerfile` só faz `prisma migrate deploy`). A
  ligação para produção tem de estar **na migração**, por nome de perfil de sistema
  (`@@unique([nome, isSystem])` garante que o nome identifica o perfil).
- **Cache de permissões de 24 h** no Redis (`permissions:<userId>`). Sem invalidar,
  quem tinha sessão continua sem as permissões novas até um dia depois do deploy.

##### 3.2 Impacto no sistema

| Camada | Criar | Alterar |
| --- | --- | --- |
| **Dados** | `EnderecoCliente`, `ZonaEntregaLoja`, `Estafeta`, `EntregaPedido`, `EventoEntrega`, `AcertoEstafeta`, `WebhookSubscricao`, `WebhookEnvio`, `WebhookEventoRecebido` + enums `TipoEntregaPedido`, `EstadoEntregaPedido`, `EstadoEstafeta`, `EstadoAcerto`, `EstadoWebhookEnvio` | `EstadoPedido` (+3; e ver pergunta 4), `Pedido`, `Venda` (+`taxaEntrega`), `Loja` (+coordenadas), `ComercioConfiguracao`; linhas em `permissoes` e `perfil_permissoes` |
| **Backend** | `src/modules/entrega/`, `src/modules/webhooks/` | `pedido-estado.ts`, `CriarPedidoUseCase`, `ConfirmarLevantamentoUseCase` (extracção), `CancelarPedidoGestaoUseCase`, `AnularVendaUseCase` + `anularVendaTransacional`, `ProcessarVendaUseCase` + DTO, `main.ts`, `seed.ts` |
| **Frontend** | `features/entrega/`, `features/estafeta/`, `MoradasPage`, `SelectorMorada`, `MapaEntrega` | `CheckoutPage`, `PedidoDetalhePage`, `PedidosCommercePage`, `pedidos.api.ts`, `useSocket.ts`, `permissions.config.ts`, `router/index.tsx` |

##### 3.3 Decisões de arquitectura

| # | Decisão | Alternativa descartada | Porquê |
| --- | --- | --- | --- |
| **D1** | Módulo `entrega/` separado de `commerce/` | Campos de entrega em `Pedido` | Ciclo de vida, actores e eventos próprios; e um dia serve também o POS. |
| **D2** | **A venda nasce na expedição** (`PRONTO → EXPEDIDO`), pelo funcionário que entrega a mercadoria ao estafeta | Nascer na confirmação de entrega | `ProcessarVendaUseCase` exige sessão de caixa aberta; na confirmação — horas depois, por webhook ou PWA — pode já não haver nenhuma. E mercadoria a circular precisa de documento. |
| **D3** | **Pagamento `A_COBRAR_NA_ENTREGA`** na venda + `RegistroFinanceiro` `RECEITA`/`PENDING` com `vendaId` e **`clienteId` nulo**; o elo ao estafeta vive em `EntregaPedido` | (a) `NUMERARIO` na expedição; (b) `CREDITO` | (a) `FecharSessaoCaixaUseCase` somaria à gaveta dinheiro que está no bolso do estafeta — quebra certa no fecho. (b) `CREDITO` exige cliente e prazo e faz do **cliente** o devedor: o `InadimplenciaScheduler` (filtra `clienteId: { not: null }`) iria cobrá-lo por uma dívida que é do estafeta. Com `clienteId` nulo o motor não lhe toca. |
| **D4** | `taxaEntrega` como campo em `Venda` e `Pedido`, `@default(0)`, fora de COGS e margem | Produto de serviço "Taxa de entrega" | `ProcessarVendaUseCase` move stock por item; um produto de serviço iria a stock negativo. O default 0 deixa o POS igual. |
| **D5** | Frota própria primeiro; operador externo como adaptador (`CanalEntrega`) | Integrar já com operador externo | Não há em MZ um operador com API pública estável; o domínio fica atrás de uma interface desde o dia um. |
| **D6** | Posição efémera no WebSocket, eventos discretos na BD (`EventoEntrega`) | Gravar cada ponto de GPS | ~2.900 linhas/dia/estafeta. O valor de auditoria está nos eventos. |
| **D7** | Zonas por bairro/cidade/província + raio em km | PostGIS | O raio resolve o caso real; uma extensão espacial é custo desproporcionado. |
| **D8** | Webhooks de saída pelo padrão *outbox*, na mesma transacção da mudança de estado | `fetch` dentro do use-case | Não prender a ligação ao Neon à latência de terceiros; uma falha de rede não reverte uma entrega real. |
| **D9** | `fetch` nativo, sem biblioteca HTTP | `axios` / `@nestjs/axios` | O backend não tem cliente HTTP e não precisa. |
| **D10** | `Estafeta` como principal próprio (`JWT_ESTAFETA_SECRET`) | `User` com `Role.COURIER` | Mesma razão de `cliente-token.ts` e `fornecedor-token.ts`: `users.empresaId` é chave de tenant em ~30 módulos. |
| **D11** | **Devolução reutiliza `AnularVendaUseCase`**, com dois ajustes: (i) sessão fechada **deixa de bloquear** quando a venda é de entrega **e** não há numerário a devolver; (ii) a reversão do pedido passa a aceitar `FALHADA` além de `CONCLUIDO` | Reimplementar a anulação em `entrega/` | Uma segunda forma de desfazer uma venda divergiria da primeira. (i) A regra da sessão protege a conferência de um caixa fechado; uma venda `A_COBRAR_NA_ENTREGA` não pôs nada na gaveta, logo anulá-la não mexe nessa conferência. Limitado a vendas de entrega para **não mudar o comportamento do POS**. |
| **D12** | **Três predicados novos** em `pedido-estado.ts`, escritos por extenso: `lojaPodeCancelar` (até `PRONTO`), `ESTADOS_EM_ENTREGA` (`EXPEDIDO`, `EM_ROTA`) e `FALHADA` em `ESTADOS_PENDENTES` | Deixar `estaConcluido` decidir tudo | `estaConcluido` só conhece `CONCLUIDO`/`CANCELADO`; com os estados novos, tudo o que o usa passaria a tratar um pedido na rua como "ainda em curso na loja". `FALHADA` é trabalho à espera na loja (receber e devolver); `EXPEDIDO`/`EM_ROTA` não — está com o estafeta, e não deve somar aos "pedidos por atender" do painel. |

##### 3.4 Riscos e pontos sensíveis

| # | Risco | Impacto | Mitigação |
| --- | --- | --- | --- |
| **R1** | Já existe `enum EstadoEntrega` — estado de entrega de **mensagens** do CRM | Alto | Enum novo chama-se `EstadoEntregaPedido`. Não renomear o existente. |
| **R2** | `EventsGateway` só aceita `JWT_ACCESS_SECRET` e só junta a `empresa_<id>`; um cliente na sala da empresa veria todos os pedidos | Alto | Namespace `/entregas` próprio; salas `empresa_<id>`, `pedido_<id>`, `estafeta_<id>`. Não tocar no namespace raiz (configura o Engine.IO para todos). |
| **R3** | `TransitarEstadoPedidoUseCase.transitar` lê-e-depois-escreve; dois despachos concorrentes criariam duas vendas | Alto | Código novo usa `updateMany` condicional + `count === 1`. Defeito pré-existente, fora de âmbito — registado no backlog. |
| **R4** | Nenhuma coordenada no schema; `Loja` sem ponto | Alto | `Loja.latitude/longitude`; loja sem coordenadas não activa entrega, com erro claro. |
| **R5** | `main.ts` sem `rawBody: true` | Médio | `NestFactory.create(AppModule, { rawBody: true })`. Não altera o `ValidationPipe`. |
| **R6** | Expedição falhada a meio (reserva consumida, venda criada, entrega não) | Médio | Criar `EntregaPedido` **antes** da venda. Sobra uma entrega órfã visível, não uma venda sem entrega invisível. |
| **R7** | Operador externo repete o mesmo evento | Médio | `@@unique([operadorId, eventoExternoId])`; duplicado responde `200`, nunca `409`. |
| **R8** | Posições em memória com mais de uma instância Fly | Médio | Última posição na BD; adaptador Redis do `socket.io` quando houver >1 instância. |
| **R9** | `ALTER TYPE ... ADD VALUE` | Baixo | Postgres do Neon suporta; uma instrução por valor. Se a pergunta 4 decidir remover valores, passa a **Alto** — ver §4.1. |
| **R10** | Bateria e dados do telemóvel | Baixo | Emissão só entre recolha e entrega, 15 s, só se andou >25 m. |
| **R11** | **`AnularVendaUseCase` reverte o pedido só `WHERE estado = CONCLUIDO`.** Anular a venda com o pedido `EXPEDIDO`/`EM_ROTA` repunha o stock e cancelava a venda, e o pedido continuava "a caminho" com a mercadoria na mota — a incoerência que `af68cdd` acabou de corrigir | **Alto** | `AnularVendaUseCase` recusa (`409`) quando o pedido associado está em `ESTADOS_EM_ENTREGA`, com mensagem: registar a entrega como falhada e devolver. |
| **R12** | **`CancelarPedidoGestaoUseCase` só recusa `estaConcluido`.** Com os estados novos cancelaria um pedido `EXPEDIDO` — venda feita, stock abatido — e "não reverte stock" (está escrito nele), porque até hoje o stock só descia no levantamento | **Alto** | Passa a usar `lojaPodeCancelar` (D12). Teste: cancelar um pedido `EXPEDIDO` dá `400`. |
| **R13** | Devolução de entrega falhada que regressa **depois do fecho do caixa** de quem despachou: `AnularVendaUseCase` recusa sessões fechadas | **Alto** | D11 (i). Sem este ajuste, toda a entrega falhada ao fim do dia exigiria ajuste manual de stock e financeiro. |
| **R14** | Seed apaga ligações de perfis de sistema e desfaz a migração; cache de permissões 24 h | Médio | §3.1: recursos novos nas listas do seed; invalidar `permissions:*` no deploy. |
| **R15** | `A_COBRAR_NA_ENTREGA` usado no POS por engano | Médio | `ProcessarVendaUseCase` só o aceita com `canal = 'ECOMMERCE'` (o parâmetro já existe). |

---

#### 4. Plano de implementação

Cada passo **[obrigatório]** ou **[opcional]**.

##### 4.1 Dados

Migração `prisma/migrations/<timestamp>_entrega_domicilio/migration.sql`.
**Não destrutiva** na versão base — só adiciona. Os pedidos existentes ficam
`tipoEntrega = 'LEVANTAMENTO'`.

- [x] **[obrigatório]** Enums novos: `TipoEntregaPedido { LEVANTAMENTO, ENTREGA }` ·
      `EstadoEntregaPedido { AGUARDA_RECOLHA, ATRIBUIDA, RECOLHIDA, EM_ROTA, ENTREGUE,
      FALHADA, DEVOLVIDA, CANCELADA }` · `EstadoEstafeta` · `EstadoAcerto` ·
      `EstadoWebhookEnvio`.
- [x] **[obrigatório]** `EstadoPedido` ganha **`EXPEDIDO`, `EM_ROTA`, `FALHADA`**. **Adiado para a migração da Fase 2** (decisão de 2026-10-05): sem escritor antes disso seriam estados mortos. — **feito: Fase 28, na migração dos estados**
- [x] **[já feito, fora desta migração]** `AGUARDA_CONFIRMACAO` e
      `AGUARDA_LEVANTAMENTO` — removidos em 2026-10-03 (Fase 21), antes desta
      funcionalidade ter código. Migração
      `20261003030000_remove_estados_mortos_pedido`: mapeou
      `AGUARDA_CONFIRMACAO → CONFIRMADO` e `AGUARDA_LEVANTAMENTO → PRONTO` (não
      `CRIADO`, como este plano previa — mapear para a frente é mais seguro do que
      recuar um pedido de estado, e o esperado continua a ser zero linhas em
      qualquer dos dois destinos), depois recriou o tipo sem os dois valores. Já
      sem código de `pedido-estado.ts` nem de etiquetas no frontend a referenciá-los.
- [x] **[obrigatório]** (Fase 22: `ZonaEntregaLoja` por **faixas de distância**, não por província/cidade) `EnderecoCliente`, `ZonaEntregaLoja` (espelha
      `ZonaEntregaFornecedor`, incluindo a nota sobre índices únicos parciais no SQL),
      `Estafeta`, `EntregaPedido`, `EventoEntrega`, `AcertoEstafeta`,
      `WebhookSubscricao`, `WebhookEnvio`, `WebhookEventoRecebido` — campos como na
      versão anterior. `EntregaPedido` ganha `metodoCobrado?` e `referenciaPagamento?`
      (M-Pesa/e-Mola recebidos na porta).
- [x] **[obrigatório]** `Pedido`: `tipoEntrega @default(LEVANTAMENTO)`, `enderecoId?`,
      `taxaEntrega Float @default(0)`, relação `entrega`.
- [x] **[obrigatório]** `Venda.taxaEntrega Float @default(0)`, com comentário no schema
      a dizer que não entra em `totalCogs` nem `grossMargin`.
- [x] **[obrigatório]** `Loja.latitude/longitude` opcionais;
      `ComercioConfiguracao` + `entregaActiva`, `tempoPreparacaoMinutos`,
      `raioMaximoKm?`, `permiteAgendamento`.
- [x] **[obrigatório]** **Permissões na migração**: `INSERT INTO permissoes` das seis
      linhas da §3.1 com `ON CONFLICT DO NOTHING` **sem alvo** (a tabela tem duas
      restrições de unicidade — mesma nota da migração `20260920070000`); e
      `INSERT INTO perfil_permissoes … SELECT` a ligar aos perfis de sistema por nome
      (`Gestor`, `Funcionário / Caixa`, `Administrador`), **incluindo `pedidos_commerce`**.
- [x] **[obrigatório]** `prisma/seed.ts`: `pedidos_commerce`, `entregas`, `estafetas`,
      `acertos_estafeta` nas listas de `permissoesGestor`; `pedidos_commerce` e
      `entregas` na de `permissoesCaixa`. Sem isto, o seed desfaz a migração (R14).
- [ ] **[opcional]** Seed de zonas de Maputo num script de desenvolvimento, não numa
      migração. — **não feito**: as zonas criam-se no ecrã «Zonas de entrega».

##### 4.2 Backend

Módulo novo `src/modules/entrega/`, na estrutura de `commerce` e `b2b` (controllers de
gestão, estafeta, moradas e zonas; `domain/` com funções puras; `application/`;
`infrastructure/` com auth, adaptadores, gateway e tasks). Controllers de gestão com
`@UseGuards(PermissoesGuard, ModuloAccessGuard)` e `@ModuloNecessario('commerce')`, como
`PedidoGestaoController`.

###### 4.2.1 Domínio — [obrigatório]

- [x] `distancia-haversine.ts` e `calcular-taxa.ts` — funções puras, testadas antes de — **feito: Fase 23**
      existir controller (casos: sem coordenadas, sobreposição, fora de área, inactiva,
      abaixo do mínimo).
- [x] `entrega-estado.ts` — transições da `EntregaPedido`, escritas por extenso. — **feito: Fase 29 (`TRANSICOES`)**
- [x] **`pedido-estado.ts`** (D12): — **feito: Fase 28, em `commerce/domain/pedido-estado.ts`**
  - `ESTADOS_CANCELAVEIS_PELA_LOJA` / `lojaPodeCancelar`: `CRIADO`, `CONFIRMADO`,
    `EM_PREPARACAO`, `PRONTO`.
  - `ESTADOS_EM_ENTREGA`: `EXPEDIDO`, `EM_ROTA`.
  - `ESTADOS_PENDENTES` += `FALHADA`; **não** `EXPEDIDO`/`EM_ROTA`.
  - `ESTADOS_QUE_A_EXPIRACAO_LIBERTA` **não muda** (continua só `CRIADO`).
  - `ESTADOS_CANCELAVEIS_PELO_CLIENTE` não muda.

###### 4.2.2 Ciclo de vida — [obrigatório]

O que existe hoje em cima, o que é novo a **negrito**:

```
CRIADO ─confirmar─→ CONFIRMADO ─iniciarPreparacao─→ EM_PREPARACAO ─conferir─→ PRONTO
                                                                               │
                  ┌────────────────────────────────────────────────────────────┤
                  │ tipoEntrega = LEVANTAMENTO                                 │ tipoEntrega = ENTREGA
                  │ confirmarLevantamento                                      │ **despachar**
                  │  (venda nasce aqui — como hoje)                            │  (**venda nasce aqui**,
                  ▼                                                            ▼   A_COBRAR_NA_ENTREGA)
              CONCLUIDO                                                  **EXPEDIDO**
                                                                               │ estafeta recolhe
                                                                               ▼
                                                                          **EM_ROTA**
                                                                         ┌─────┴─────┐
                                                                entregue │           │ falhou
                                                                         ▼           ▼
                                                                    CONCLUIDO   **FALHADA**
                                                                                     │ devolver
                                                                                     │ (AnularVendaUseCase)
                                                                                     ▼
                                                                                 CANCELADO
Cancelável: cliente até CONFIRMADO · loja até PRONTO · a partir de EXPEDIDO, só FALHADA → devolver.
```

- [x] **Extrair de `ConfirmarLevantamentoUseCase`** para um serviço partilhado: — **feito: Fase 28, em `commerce/application/services/fecho-pedido.ts`**
      `itensFinais` (quantidades da conferência e substituições) e
      `recusarLojaDiferenteDaDoCaixa`. **Extrair, não copiar** — a regra da loja do
      caixa foi corrigida há dois dias e duas cópias voltariam a divergir.
- [x] `ExpedirPedidoUseCase` — por ordem: (1) loja do caixa = loja do pedido; — **feito: Fase 28**
      (2) `updateMany` condicional `PRONTO → EXPEDIDO`, `count === 1`; (3) reservas →
      `CONSUMIDA`; (4) `EntregaPedido` em `AGUARDA_RECOLHA` (R6); (5)
      `ProcessarVendaUseCase(..., 'ECOMMERCE')` com `taxaEntrega` e pagamento
      `A_COBRAR_NA_ENTREGA` (ou o método pré-pago, quando o gateway existir);
      (6) `RegistroFinanceiro` `RECEITA`/`PENDING`, `vendaId`, `clienteId` nulo;
      (7) `WebhookEnvio`; (8) notificação.
- [x] `AtribuirEstafetaUseCase`, `RegistarRecolhaUseCase`, `RegistarPosicaoUseCase` — **feito: as operações vivem em `OperarEntregaService` (Fase 29) e `RegistarPosicaoUseCase` (Fase 42); a `ExpirarAtribuicoesTask` **não** foi feita — a atribuição automática ficou fora do âmbito (§4.5)**
      (não grava evento — D6), `ExpirarAtribuicoesTask`.
- [x] `ConfirmarEntregaUseCase` — entrega `EM_ROTA → ENTREGUE`, pedido — **feito: `OperarEntregaService.entregar` (Fase 29)**
      `EM_ROTA → CONCLUIDO`; regista `valorCobrado`, `metodoCobrado` e, se não for
      numerário, `referenciaPagamento`.
- [x] `RegistarFalhaEntregaUseCase` — `EM_ROTA → FALHADA`, motivo obrigatório. — **feito: `OperarEntregaService.falhar` (Fase 29)**
- [x] `DevolverEntregaUseCase` (D11) — exige `MANAGER`+ (herdado da anulação). Por ordem: — **feito: Fase 29**
      (1) `AnularVendaUseCase` — a parte irreversível, com a sua própria guarda de
      concorrência (`updateMany … estado: CONCLUIDA`); (2) numa transacção:
      `EntregaPedido FALHADA → DEVOLVIDA` e `RegistroFinanceiro → CANCELLED`, ambos
      condicionais e por isso seguros de repetir se (2) falhar depois de (1).
- [x] `AcertarContasEstafetaUseCase` — só soma entregas com `metodoCobrado = NUMERARIO` — **feito: Fase 30**
      (M-Pesa/e-Mola não passam pelo bolso do estafeta); `AcertoEstafeta` +
      `MovimentoCaixa(REFORCO)` na sessão de quem recebe + `RegistroFinanceiro → PAID`.
      Diferença regista-se, não bloqueia.

###### 4.2.3 Alterações a código existente — [obrigatório]

- [x] **`CancelarPedidoGestaoUseCase`**: trocar `estaConcluido` por `lojaPodeCancelar`; — **feito: Fase 28**
      mensagem para `EXPEDIDO`/`EM_ROTA`/`FALHADA` a dizer o caminho certo (R12).
- [x] **`AnularVendaUseCase`**: recusar com `409` se o pedido associado estiver em — **feito: Fase 28**
      `ESTADOS_EM_ENTREGA` (R11); aceitar sessão fechada quando o pedido associado é
      `tipoEntrega = ENTREGA` **e** `numerarioADevolver === 0` (R13). Os dois ajustes
      só disparam quando há pedido de entrega — o POS não muda.
- [x] **`anularVendaTransacional`**: a reversão do pedido passa de — **feito: Fase 28**
      `estado: CONCLUIDO` para `estado: { in: [CONCLUIDO, FALHADA] }`.
- [x] **`ProcessarVendaUseCase` + `processar-venda.dto.ts`**: `A_COBRAR_NA_ENTREGA` em — **feito: Fase 28**
      `MetodoPagamento`, aceite só com `canal = 'ECOMMERCE'` (R15), sem troco (tratar
      como o `CREDITO` já é tratado no cálculo do troco); `taxaEntrega?` fora de COGS.
      `PagamentoVenda.metodo` é texto — **não há migração** para o método.
- [x] **`CriarPedidoUseCase` + DTO**: `tipoEntrega`, `enderecoId`, taxa no `totalFinal`. — **feito: Fase 23**
- [x] **`main.ts`**: `{ rawBody: true }` (R5). — **feito: Fase 45 (webhook de entrada)**

###### 4.2.4 Autenticação do estafeta, webhooks e tempo real

Sem alterações de fundo face à versão anterior:

- [x] **[obrigatório]** `estafeta-token.ts` — cópia estrutural de `cliente-token.ts`: — **feito: Fase 40**
      cookie `tokenEstafeta`, audience `controlcore-estafeta`, `segredoEstafeta()` que
      **lança** sem `JWT_ESTAFETA_SECRET`, validade 12 h. `EstafetaGuard` +
      `@Estafeta()`, com verificação em BD a cada pedido.
- [x] **[obrigatório na Fase 6]** (feito na Fase 45) **Webhooks de saída** — *outbox* na mesma transacção;
      `EnviarWebhooksTask` a cada minuto; `POST` com `X-ControlCore-Evento`,
      `X-ControlCore-Id` (idempotência do lado de lá) e
      `X-ControlCore-Assinatura: t=<ts>,v1=HMAC-SHA256(segredo, "<ts>.<corpo cru>")`;
      *timeout* 10 s; recuo 1 min · 5 · 15 · 60 · 6 h · 24 h; à 7.ª `ABANDONADO`.
      Eventos: `pedido.criado`, `pedido.expedido`, `entrega.atribuida`,
      `entrega.recolhida`, `entrega.em_rota`, `entrega.entregue`, `entrega.falhada`,
      `entrega.cancelada`.
- [x] **[obrigatório na Fase 6]** (feito na Fase 45) **Webhook de entrada** —
      `POST /webhooks/entrega/:operadorId`, `@Public()`; assinatura sobre o corpo cru
      com `crypto.timingSafeEqual`; desfasamento >5 min recusado; duplicado → `200`;
      responde `202` antes de processar; evento de outra empresa ou transição inválida é
      registado em `erro` e ignorado.
- [x] **[obrigatório]** (feito na Fase 42, em `infrastructure/socket/entregas.gateway.ts`) `entrega.gateway.ts` — namespace `/entregas`, três segredos,
      três salas; nunca um cliente em `empresa_<id>` (R2).

###### Endpoints

| Método | Rota | Entrada | Resposta | Erros | Permissão |
| --- | --- | --- | --- | --- | --- |
| `GET`/`POST`/`PATCH`/`DELETE` | `/commerce/enderecos[/:id]` | `EnderecoDto` | `EnderecoCliente` | `400`, `404`, `409` (em uso) | `@ContaCliente()` |
| `POST` | `/commerce/entrega/cotacao` | `{ lojaId, enderecoId, subtotal }` | `{ disponivel, taxa, prazoMinutos, motivo? }` | `400`, `404` | `@ContaCliente()` |
| `POST` | `/commerce/pedidos` | `CriarPedidoDto` + `tipoEntrega`, `enderecoId?` | `Pedido` | `400`, `404`, `409` | `@ContaCliente()` |
| `GET` | `/commerce/pedidos/:id/entrega` | — | `EntregaPublica` | `404` | `@ContaCliente()` |
| `POST` | `/commerce/gestao/pedidos/:id/expedir` | `{ estafetaId? }` | `{ pedido, entrega, venda }` | `400` (não `PRONTO`, loja do caixa ≠ loja do pedido), `409` (sem caixa) | `GERIR_PEDIDOS_COMMERCE` |
| `GET` | `/entregas` | filtros | `Entrega[]` paginado | `403` | `VER_ENTREGAS` |
| `PATCH` | `/entregas/:id/atribuir` · `/:id/cancelar` | `{ estafetaId }` · `{ motivo }` | `Entrega` | `400`, `404`, `409` | `GERIR_ENTREGAS` |
| `POST` | `/entregas/:id/devolver` | `{ motivo }` | `{ entrega, vendaAnulada }` | `400`, `403` (não é gestor), `404`, `409` | `GERIR_ENTREGAS` + perfil `MANAGER`+ |
| `GET`/`POST` | `/entregas/estafetas` | `EstafetaDto` | `Estafeta` | `400`, `403` | `GERIR_ESTAFETAS` |
| `POST` | `/entregas/acertos` | `{ estafetaId, totalEntregue }` | `AcertoEstafeta` | `400`, `409` (sem caixa) | `GERIR_ACERTOS_ESTAFETA` |
| `GET`/`POST`/`PATCH` | `/entregas/zonas` | `ZonaEntregaDto` | `ZonaEntregaLoja` | `400`, `403` | `GERIR_ZONAS_ENTREGA` |
| `POST` | `/estafeta/auth/entrar` | `{ telefone, password }` | cookie `tokenEstafeta` | `401` | `@Public()` |
| `GET` | `/estafeta/entregas` | — | as suas | `401` | `@Estafeta()` |
| `POST` | `/estafeta/entregas/:id/{aceitar,recolher,entregar,falhar}` | conforme a acção | `Entrega` | `400`, `409` | `@Estafeta()` |
| `POST` | `/estafeta/posicao` | `{ latitude, longitude, precisao? }` | `{ ok: true }` | `400` | `@Estafeta()` |
| `POST` | `/webhooks/entrega/:operadorId` | corpo do operador | `202` \| `200` (duplicado) | `401`, `400` | `@Public()` + assinatura |
| `GET`/`POST`/`DELETE` | `/webhooks/subscricoes` | `SubscricaoDto` | `WebhookSubscricao` | `400`, `403` | `GERIR_WEBHOOKS` |

##### 4.3 Frontend

- [x] **[obrigatório]** **Checkout** — selector levantar/entregar, `SelectorMorada`, — **feito: Fase 23**
      cotação a cada mudança; taxa como linha própria antes do botão; fora de área →
      frase concreta e volta a levantamento. Estados: skeleton na linha da taxa, erro
      via `mensagemDeErro()`, sem morada, fora de área.
- [x] **[obrigatório]** **Moradas** — `MoradasPage` com react-hook-form + Zod; pino no — **feito: Fase 23**
      mapa; geolocalização **escondida** fora de contexto seguro.
- [x] **[obrigatório]** **Rastreio** — linha do tempo + `MapaEntrega` quando `EM_ROTA`; — **feito: Fases 42 e 43; sem WebSocket a consulta é de **2,5 s** (alterado a pedido, 11/10/2026)**
      namespace `/entregas`; sem WebSocket, consulta a cada 30 s. O mapa desenha o rasto
      das posições recebidas (só em memória) e o marcador da morada; mais a rota
      prevista até à morada e o tempo estimado (US-19b, ver Sprint 5), vindos do
      backend — o ecrã não fala com o fornecedor de rotas.
- [x] **[obrigatório]** **`pedidos.api.ts`** — `EstadoPedido` e — **feito: Fase 23**
      `ETIQUETA_ESTADO_PEDIDO` com `EXPEDIDO` ("A caminho"), `EM_ROTA` ("O estafeta está a
      caminho"), `FALHADA` ("Não foi possível entregar"); sem os `AGUARDA_*` se a
      pergunta 4 decidir remover. `ETIQUETA_METODO_PAGAMENTO` hoje diz "no
      levantamento" — passa a depender de `tipoEntrega`.
- [x] **[obrigatório]** **PWA do estafeta** — `/estafeta/*` fora do `ProtectedRoute` — **feito: Fase 41; o envio da posição é de **2,5 s / 5 m** (alterado a pedido, 11/10/2026)**
      (como `/loja` e `/fornecedor`); telemóvel primeiro, uma mão, alvos grandes;
      `useEmitirPosicao` com *throttle* 15 s / 25 m. Fila offline **[opcional]**, mas o
      único que não cortaria.
- [x] **[obrigatório]** **Gestão** — `EntregasPage` (mapa + colunas por estado, socket); — **feito: Fases 28, 29 e 30; o mapa dos estafetas é da Fase 43**
      "Despachar" em `PedidosCommercePage` para pedidos de entrega em `PRONTO`;
      `ZonasEntregaPage`, `EstafetasPage`, `AcertoEstafetaPage`. O botão "Cancelar" some
      a partir de `EXPEDIDO`; o de devolver só aparece em `FALHADA` e só a gestor.
- [x] **[obrigatório]** **`permissions.config.ts`** — `AVAILABLE_RESOURCES` += — **feito: Fase 22**
      `entregas`, `estafetas`, `acertos_estafeta`, `zonas_entrega`, `webhooks`;
      `IGNORED_PERMISSIONS` += `write:`/`delete:` de cada um (só existem `read`/`manage`,
      como em `pedidos_commerce`). Sem isto, perfis personalizados não conseguem receber
      as permissões novas — o editor de perfis não as mostra.
- [x] **[obrigatório]** **`useSocket.ts`** aceita namespace (hoje fixo na raiz). — **feito: feito num hook novo, `useCanalDeEntregas` (Fase 43); o `useSocket` da raiz ficou como estava**
- [x] **[obrigatório]** `MapaEntrega.tsx` único — a biblioteca de mapas (pergunta 1) não — **feito: Fase 23; continua a ser o único ficheiro que conhece o Leaflet**
      se espalha por seis ficheiros.

##### 4.4 Transversal

- [x] **[obrigatório]** Testes backend, além dos da versão anterior — **feito: cada caso de uso e regra tem o seu `*.spec.ts`**
      (taxa, haversine, estados, expedição concorrente, confirmar entrega, acerto,
      assinatura de webhook):
  - `pedido-estado.spec.ts` — `lojaPodeCancelar` recusa `EXPEDIDO`/`EM_ROTA`/`FALHADA`;
    `FALHADA` está em `ESTADOS_PENDENTES`; `EXPEDIDO` não.
  - `cancelar-pedido-gestao.use-case.spec.ts` — pedido `EXPEDIDO` dá `400`.
  - `anular-venda.use-case.spec.ts` — recusa com pedido `EM_ROTA`; aceita sessão fechada
    só com pedido de entrega e numerário zero; **uma venda de POS com sessão fechada
    continua recusada** (regressão).
  - `processar-venda.use-case.spec.ts` — `A_COBRAR_NA_ENTREGA` recusado com canal `POS`;
    não gera troco.
  - `expedir-pedido.use-case.spec.ts` — caixa de outra loja dá `400`; a gaveta não sobe.
  - `devolver-entrega.use-case.spec.ts` — repetir depois de falha parcial não duplica.
- [x] **[obrigatório]** Frontend: etiqueta para todo o `EstadoPedido` (falha se faltar). — **feito: garantido pelo compilador: `Record<EstadoPedido, …>` no `PedidoDetalhePage`**
- [x] **[obrigatório]** Auditoria em expedição, atribuição, entrega, falha, devolução e — **feito: `AuditoriaEntregaService`**
      acerto (dinheiro e stock).
- [x] **[obrigatório]** `.env.example`: `JWT_ESTAFETA_SECRET`, `JWT_ESTAFETA_EXPIRES_IN`, — **feito: `JWT_ESTAFETA_SECRET`, `JWT_ESTAFETA_EXPIRES_IN`, `ORS_API_KEY`, `ORS_BASE_URL` e `WEBHOOKS_PERMITIR_REDE_PRIVADA`. **Desvio:** `WEBHOOK_TIMEOUT_MS` e `WEBHOOK_MAX_TENTATIVAS` não existem — o tempo-limite (10 s) e as 7 tentativas são constantes no código, para não haver um valor que alguém afrouxe por engano**
      `WEBHOOK_TIMEOUT_MS`, `WEBHOOK_MAX_TENTATIVAS`, e do lado do frontend a variável do
      mapa — cada uma com o que acontece se faltar.
- [ ] **[opcional]** Métricas no dashboard; ferramenta MAYRA `consultar_entregas_em_curso`. — **não feito**.

##### 4.5 Documentação — [obrigatório]

Pela regra do projecto: código → autorização do merge → documentação → merge.

- [x] `Docs/plano_implementacao.md` (duas cópias idênticas): Secção 2 por fase fechada; — **feito: a cada fase**
      fechar na Secção 3 o item das permissões do commerce (resolvido aqui) e, conforme a
      pergunta 4, o dos `AGUARDA_*`.
- [x] `Docs/TRD.md` (duas cópias): fornecedor de mapas, variáveis novas, namespace — **feito: a cada fase**
      `/entregas`.
- [x] Esta secção (plano e backlog da equipa) actualizada a cada desvio, no commit — **feito: a cada desvio**
      que o introduz.

---

#### 5. Ficheiros afectados

##### `ControleCore_BackEnd`

| Ficheiro | Acção | Porquê |
| --- | --- | --- |
| `prisma/schema.prisma` | alterar | Modelos e enums novos; `EstadoPedido`; colunas em `Pedido`/`Venda`/`Loja`/`ComercioConfiguracao` |
| `prisma/migrations/<ts>_entrega_domicilio/migration.sql` | criar | DDL, permissões e ligação a perfis; parte destrutiva só se a pergunta 4 o decidir |
| `prisma/seed.ts` | alterar | Recursos novos + `pedidos_commerce` nas listas dos perfis de sistema |
| `src/modules/entrega/**`, `src/modules/webhooks/**` | criar | Módulos novos |
| `src/modules/commerce/domain/pedido-estado.ts` | alterar | Predicados D12 |
| `src/modules/commerce/application/services/<fecho-de-pedido>.service.ts` | criar | `itensFinais` + `recusarLojaDiferenteDaDoCaixa` extraídos |
| `src/modules/commerce/application/use-cases/confirmar-levantamento.use-case.ts` | alterar | Passa a usar o serviço extraído |
| `src/modules/commerce/application/use-cases/cancelar-pedido-gestao.use-case.ts` | alterar | `lojaPodeCancelar` (R12) |
| `src/modules/commerce/application/use-cases/criar-pedido.use-case.ts` + `dto/pedido.dto.ts` | alterar | Tipo de entrega, morada, taxa |
| `src/modules/commerce/pedido-gestao.controller.ts` | alterar | Rota `:id/expedir` |
| `src/modules/vendas/application/use-cases/anular-venda.use-case.ts` | alterar | R11, R13 |
| `src/modules/vendas/infrastructure/database/prisma-venda.repository.ts` | alterar | Reversão aceita `FALHADA` |
| `src/modules/vendas/application/use-cases/processar-venda.use-case.ts` + `dto/processar-venda.dto.ts` | alterar | `A_COBRAR_NA_ENTREGA`, `taxaEntrega` |
| `src/main.ts` | alterar | `rawBody: true` |
| `src/app.module.ts` | alterar | Registar os módulos novos |
| `.env.example` | alterar | Variáveis novas |

##### `ControleCore_FrontEnd`

| Ficheiro | Acção | Porquê |
| --- | --- | --- |
| `src/features/estafeta/**`, `src/features/entrega/**` | criar | PWA e gestão |
| `src/features/compra-facil/pages/MoradasPage.tsx` | criar | Moradas |
| `src/features/compra-facil/components/SelectorMorada.tsx`, `MapaEntrega.tsx` | criar | Reutilizados em três ecrãs |
| `src/features/compra-facil/pages/CheckoutPage.tsx`, `PedidoDetalhePage.tsx` | alterar | Entrega, taxa, rastreio |
| `src/features/compra-facil/api/pedidos.api.ts` | alterar | Estados, etiquetas, método de pagamento |
| `src/features/compra-facil-gestao/pages/PedidosCommercePage.tsx` | alterar | "Despachar"; cancelar escondido a partir de `EXPEDIDO` |
| `src/shared/hooks/useSocket.ts` | alterar | Namespace como parâmetro |
| `src/shared/config/permissions.config.ts` | alterar | Recursos novos |
| `src/router/index.tsx` | alterar | `/estafeta/*` e rotas de gestão |

---

#### 6. Assunções

1. **A entrega sai da loja que prepara o pedido.** Sem consolidação entre lojas.
2. **Uma entrega, uma viagem** na v1.
3. **O estafeta tem telemóvel com dados e GPS.** Sem isso funciona na mesma, sem rastreio.
4. **O pagamento continua a ser cobrado fisicamente.** Quando o gateway entrar, a venda da
   expedição passa a levar o método pré-pago em vez de `A_COBRAR_NA_ENTREGA`, não se cria
   `RegistroFinanceiro` a receber, e o acerto ignora esses pedidos — por isso
   `valorACobrar` é campo e não derivado.
5. **A taxa de entrega tem IVA de serviço**, não decomposto na v1. Confirmar com a
   facturação.
6. **O estafeta é da empresa ou subcontratado por ela** — `Estafeta.empresaId`
   obrigatório.
7. **`Pedido.taxaEntrega` entra em `totalFinal`.**
8. **Devolver uma entrega falhada é acção de gestor** (`MANAGER`+), porque anula uma
   venda. O operador de balcão recebe a mercadoria; um gestor confirma a devolução.
   *Nova nesta revisão* — consequência de reutilizar `AnularVendaUseCase`.
9. **O acerto de contas é feito pelo perfil `Gestor`**, não por um perfil financeiro
   dedicado — em regra uma loja não tem um. Proposta de regra nova em
   `REGRAS_SEGREGACAO` (`src/shared/segregacao-funcoes.ts`): `ACERTO_ESTAFETA_PROPRIO` —
   ninguém fecha o acerto de um estafeta ligado ao seu próprio `userId` — em modo
   `EXCEPCAO_AUTORIZADA`, como `REQ_CRIAR_APROVAR`: uma loja de uma pessoa tem de
   conseguir operar, mas fica registado. *Nova nesta revisão.*
10. **`Armazenista` não recebe permissões de entrega nem de `pedidos_commerce`.** Se o
    picking for feito por armazenistas, acrescenta-se `pedidos_commerce` a esse perfil.
    *Nova nesta revisão.*

---

#### 7. Perguntas em aberto

Nenhuma bloqueante. Decididas pelo Product Owner em **2026-09-29**:

1. **Fornecedor de mapas → Leaflet + OpenStreetMap**, como recomendado. O Product Owner
   escolheu primeiro o Google Maps e trocou no mesmo dia, para experimentar a opção
   gratuita. Consequências para a implementação:
   - **Sem custo e sem chave de API** — nada entra no `.env.example` nem nos segredos.
   - Os *tiles* públicos do OpenStreetMap têm uma política de uso justo (identificar a
     aplicação, sem tráfego pesado). Se o uso crescer, troca-se o servidor de *tiles*
     (auto-alojado ou um fornecedor pago) sem mudar o resto — é um URL.
   - **Sem pesquisa de moradas escritas na v1:** o cliente marca o pino no mapa. A
     geocodificação (Nominatim) fica como melhoria, se a marcação à mão se revelar
     difícil.
   - `MapaEntrega.tsx` continua a ser o único ficheiro a conhecer a biblioteca: se o
     OpenStreetMap não servir, voltar ao Google Maps mexe só aí e numa variável nova.
2. **`Pedido.estado` espelha a entrega → sim**, como o plano assumia (`EXPEDIDO`,
   `EM_ROTA`, `FALHADA`).
3. **Um estafeta pode servir várias lojas da empresa → sim.** `Estafeta` liga-se à
   empresa, não a uma loja; a atribuição (manual ou automática) escolhe entre os
   estafetas activos da empresa, e a loja fica na `EntregaPedido`.
4. **`AGUARDA_CONFIRMACAO` e `AGUARDA_LEVANTAMENTO` → remover**, na migração da
   entrega, com a estratégia da §4.1 (mapear antes de remover, recriar o tipo).

**Não bloqueantes:** tudo o que está na §6.

---

#### 8. Ordem de execução e verificação

| Fase | Conteúdo | Depende de |
| --- | --- | --- |
| **0 — Desbloquear e preparar** | 4 decisões; migração (incl. permissões e perfis); segredos; coordenadas | — |
| **1 — O cliente escolhe entrega** | Moradas, zonas, cotação, checkout | 0 |
| **2 — A loja despacha** | Estafetas, expedição, painel, desfecho, devolução + alterações a `CancelarPedidoGestao`/`AnularVenda` | 1 |
| **3 — As contas batem** | Valor cobrado, acerto, visão do que cada estafeta deve | 2 |
| **4 — O estafeta na rua** | PWA, auth, atribuição | 2 |
| **5 — Rastreio ao vivo** | Namespace, posição, mapa | 4 |
| **6 — Webhooks** | Saída, entrada, adaptador | 2 |

**Como verificar no fim da Fase 2/3** (o resto como na versão anterior):

```bash
cd C:/Documentos/SRG/ControlCore/ControleCore_BackEnd && npm run lint && npm run build && npm test
cd C:/Documentos/SRG/ControlCore/ControleCore_FrontEnd && npm run lint && npm run build && npm test
```

1. Com um utilizador **de perfil `Funcionário / Caixa`** (não ADMIN — o ADMIN tem
   *bypass* e esconderia um erro de permissões), abrir a fila de pedidos e despachar.
2. Despachar com o caixa aberto noutra loja → `400` com o nome das duas lojas.
3. Despachar certo: venda com `taxaEntrega` e pagamento `A_COBRAR_NA_ENTREGA`; stock
   desce; `RegistroFinanceiro` a receber **sem cliente**; saldo calculado do caixa
   **não sobe**.
4. Com o pedido `EM_ROTA`: tentar cancelar pela gestão → `400`; tentar anular a venda →
   `409`.
5. Marcar falhada; **fechar o caixa de quem despachou**; como gestor, devolver → aceita;
   stock reposto, venda `CANCELADA`, pedido `CANCELADO`, registo financeiro `CANCELLED`.
6. Anular uma venda de **POS** com a sessão fechada → continua recusada.
7. Entregar em numerário, fazer o acerto com 50 MZN de diferença → fecha, diferença
   registada, `MovimentoCaixa(REFORCO)` na sessão de quem recebe.
8. Pedido de levantamento de ponta a ponta → nada mudou.

**Notas de deploy:**

- Migração corre no arranque do contentor. Se a pergunta 4 decidir remover, é destrutiva
  — correr primeiro numa *branch* do Neon com cópia de produção.
- `fly secrets set JWT_ESTAFETA_SECRET=…` **antes** do deploy — sem ele o módulo lança e
  o contentor não sobe.
- **Invalidar a cache de permissões** depois do deploy (`permissions:*` no Redis), senão
  as permissões novas só aparecem a quem tinha sessão ao fim de 24 h.
- Backend primeiro, frontend depois. Variável do mapa na Vercel exige novo build.
- Coordenadas das lojas preenchidas antes de activar a entrega por empresa.

#### Backlog da equipa — histórias e sprints

**Épico:** levar as compras do Compra Fácil a casa do cliente.
**Equipa:** desenvolvimento ControlBusiness · **Sprints:** 6 × 2 semanas · **Total:** 124 pontos · *revisto em 2026-09-24*

> **Como usar este documento.** É o que se lê no refinamento e se tem aberto durante o
> sprint. Cada história diz o que entregar, quando está pronta e que tarefas tem.
> O **porquê** de cada decisão técnica está no plano técnico acima, nesta mesma
> secção — o backlog não repete essas razões, remete para elas.

---

##### 1. O que vamos construir, em linguagem simples

Hoje o cliente compra no Compra Fácil e vai buscar à loja. Vamos acrescentar a
alternativa: escolher uma morada, pagar uma taxa, e receber em casa por um estafeta
que ele acompanha no mapa — como no iFood.

**O percurso completo, do princípio ao fim:**

1. O cliente guarda uma morada ("Casa — Sommerschield, prédio azul ao lado da farmácia").
2. No checkout escolhe **Entregar em casa** em vez de **Levantar na loja**.
3. O sistema vê em que zona cai a morada e mostra a taxa (ex.: 150 MZN). O cliente confirma.
4. A loja recebe o pedido, prepara e confere — **exactamente como já faz hoje**.
5. Em vez de "Confirmar levantamento", o funcionário carrega em **Despachar** e escolhe o
   estafeta. **É aqui que nasce a venda** e o stock sai.
6. O estafeta vê a entrega no telemóvel, aceita, recolhe na loja e segue.
7. O cliente vê o estafeta a mover-se no mapa. Recebe, paga (se for na entrega), confirma.
8. No fim do turno, o estafeta entrega o dinheiro e faz o **acerto de contas** — só nesse
   momento o dinheiro entra no caixa.

**Se a entrega falhar** (cliente ausente, morada errada): a mercadoria volta à loja, o
stock é reposto e a venda é anulada. Não fica dinheiro nem stock por explicar.

---

##### 2. Vocabulário — as palavras novas

| Palavra | O que significa aqui |
| --- | --- |
| **Pedido** | O que já existe. O processo entre o checkout e a venda. |
| **Entrega** (`EntregaPedido`) | A viagem até casa do cliente. Tem vida própria: um pedido pode existir sem entrega (levantamento), uma entrega nunca existe sem pedido. |
| **Estafeta** | Quem faz a entrega. Não é um `User` do ControlBusiness — é um tipo de utilizador novo, com login e token próprios. |
| **Zona de entrega** | Onde a loja entrega e por quanto. Definida por bairro/cidade ou por raio em km à volta da loja. |
| **Cotação** | A pergunta "quanto custa entregar nesta morada?", respondida antes de o cliente confirmar. |
| **Acerto de contas** | O fecho do turno do estafeta: o dinheiro que ele cobrou na rua entra no caixa. |
| **Webhook** | Como um sistema **de fora** nos avisa, ou é avisado. Não é como o nosso estafeta comunica — esse usa a API normal. |
| **Expedir / despachar** | O momento em que a mercadoria sai da loja para o estafeta. |

---

##### 3. Decisões já fechadas — não reabrir em refinamento

Estão justificadas no plano técnico (§3, "Decisões de arquitectura"). Quem discordar
levanta no retro, não a meio do sprint.

1. **A venda nasce na expedição, não na entrega.** Porque `ProcessarVendaUseCase` exige
   sessão de caixa aberta, e quando a entrega se confirma o turno pode já estar fechado.
2. **O dinheiro cobrado na rua não entra no caixa na expedição.** A venda regista o
   pagamento como `A_COBRAR_NA_ENTREGA` — o fecho de caixa só soma `NUMERARIO`, por isso
   a gaveta não espera dinheiro que está no bolso do estafeta. Fica uma conta a receber
   **sem cliente** (senão o motor de inadimplência cobrava o cliente por uma dívida do
   estafeta), e entra no caixa no acerto.
3. **A taxa de entrega é um campo em `Venda` e `Pedido`**, com `@default(0)`. Não é um
   produto de serviço (iria a stock negativo).
4. **O estafeta tem token próprio** (`JWT_ESTAFETA_SECRET`), como já acontece com o
   fornecedor e com a conta de cliente.
5. **Módulo novo `src/modules/entrega/`**, não campos dentro de `commerce`.
6. **Devolver uma entrega falhada é anular a venda** pelo `AnularVendaUseCase` que já
   existe — não se escreve uma segunda forma de desfazer uma venda.

---

##### 4. Definição de Pronto (vale para todas as histórias)

Uma história só se dá por fechada quando **tudo** isto se verifica:

- [ ] Compila: `npm run build` nos dois repositórios que tocou.
- [ ] `npm run lint` limpo.
- [ ] `npm test` verde, **incluindo testes novos** para as regras de negócio da história —
      não só o caminho feliz.
- [ ] Toda a consulta filtra por `empresaId`. Sem excepção.
- [ ] A rota declara o seu guarda (`@Permissao`, `@ContaCliente()`, `@Estafeta()`).
- [ ] No frontend: os quatro estados tratados — a carregar (skeleton), erro, lista vazia,
      sucesso. Erros passam por `mensagemDeErro()`.
- [ ] Identificadores e mensagens em português; comentários explicam o *porquê*.
- [ ] Demonstrada na review, a correr, não em slides.
- [ ] `Docs/plano_implementacao.md` actualizado **nas duas cópias**.

---

##### 5. O caminho — visão de conjunto

| Sprint | Objectivo numa frase | Demo no fim | Pontos |
| --- | --- | --- | --- |
| **0** | Desbloquear e preparar o terreno | Migração aplicada, permissões ligadas, segredos no Fly | 11 |
| **1** | O cliente consegue escolher entrega e ver a taxa | Pedido criado com morada e taxa | 21 |
| **2** | A loja despacha e a venda nasce | Pedido ponta a ponta, sem estafeta na rua | 29 |
| **3** | As contas batem | Dinheiro da rua a entrar no caixa pelo acerto | 18 |
| **4** | O estafeta trabalha pelo telemóvel | Entrega feita inteira pela PWA | 23 |
| **5** | O cliente vê onde está a sua encomenda | Mapa ao vivo no detalhe do pedido | 13 |
| **6** | Um operador externo pode substituir a frota | Webhook assinado a mudar o estado | 9 |

**Cada sprint entrega valor sozinho e vai para produção.** O Sprint 2 já permite operar
entregas a sério — com o gestor a marcar os estados à mão. Do 4 em diante é conforto e
escala, não viabilidade.

**Regra de deploy, todos os sprints: backend primeiro, frontend depois.**

---

##### 6. Sprint 0 — Preparar o terreno · 11 pontos

> Não é um sprint de funcionalidades. São 2 a 3 dias antes do Sprint 1.

###### T-00.1 · Fechar as quatro decisões bloqueantes · [Product Owner] — ✅ feita em 2026-09-29

1. **Mapas:** Leaflet + OpenStreetMap, com o cliente a marcar o pino.
2. **`Pedido.estado` espelha a entrega:** sim.
3. **Um estafeta serve várias lojas da mesma empresa:** sim.
4. **`AGUARDA_CONFIRMACAO` e `AGUARDA_LEVANTAMENTO`:** remover nesta migração, com
   mapeamento para `CRIADO`/`PRONTO` antes, para a migração nunca falhar no arranque.

O porquê de cada uma está no plano técnico, §7.

###### T-00.2 · Migração base · 5 pts · [BE]

- Modelos novos e alterações de `schema.prisma` conforme §4.1 do plano técnico.
- `npx prisma migrate dev --name entrega_domicilio` · `npx prisma generate`.
- **Não destrutiva:** os pedidos existentes ficam `tipoEntrega = LEVANTAMENTO`, que é o que
  já são. Confirmar com um pedido antigo em base de dados de desenvolvimento.
- **Excepção:** se a decisão 4 for remover os `AGUARDA_*`, essa parte é destrutiva —
  estratégia no plano técnico §4.1; ensaiar numa *branch* do Neon com cópia de produção.
- ⚠️ O enum novo chama-se **`EstadoEntregaPedido`** e não `EstadoEntrega` — esse nome já
  está ocupado pelo estado de entrega de mensagens do CRM, e reutilizá-lo parte o CRM.

###### T-00.3 · Segredos e configuração · 3 pts · [BE/Infra]

- `fly secrets set JWT_ESTAFETA_SECRET=$(openssl rand -base64 48)` **antes** do deploy do
  código — se faltar, o módulo lança no arranque e o contentor não sobe.
- `.env.example` com as variáveis novas, **cada uma com o comentário do que acontece se
  faltar**.
- Preencher `latitude`/`longitude` das lojas piloto. Sem isso, todas as moradas caem em
  "fora de área" — falha visível, mas confusa se ninguém souber a causa.

###### T-00.4 · Permissões ligadas a perfis · 3 pts · [BE + FE]

Hoje as permissões do commerce existem mas **não estão ligadas a perfil nenhum**: só ADMIN
abre a fila de pedidos. Como "Despachar" é uma acção dessa fila, a entrega não funciona
para um operador de balcão sem fechar isto primeiro.

- Na migração: inserir as seis permissões novas (tabela no plano técnico §3.1) **e** ligá-las,
  junto com `pedidos_commerce`, aos perfis de sistema `Gestor` e `Funcionário / Caixa`.
- No `seed.ts`: os mesmos recursos nas listas de cada perfil. ⚠️ **O seed apaga as ligações
  dos perfis de sistema e recria-as** — se os recursos novos não estiverem nas listas, correr
  o seed desfaz a migração.
- No frontend: recursos novos em `AVAILABLE_RESOURCES` e `write:`/`delete:` em
  `IGNORED_PERMISSIONS` — senão o editor de perfis não os mostra.
- Nomes: `GERIR_ACERTOS_ESTAFETA`, não `ACERTAR_CONTAS_ESTAFETA` — `acertar` não é um verbo
  que o `PermissoesGuard` conheça, e funcionaria só por acidente.
- No deploy: invalidar a cache de permissões no Redis, senão só aparecem ao fim de 24 h.

---

##### 7. Sprint 1 — O cliente escolhe entrega · 21 pontos

**Objectivo:** no fim deste sprint um cliente consegue criar um pedido com morada e taxa.
Ninguém entrega nada ainda — o pedido fica em `PRONTO` como hoje.

###### US-01 · Guardar as minhas moradas · 5 pts · [BE + FE]

**Como** cliente do Compra Fácil, **quero** guardar as minhas moradas, **para** não as
escrever a cada compra.

**Pronto quando:**
- Crio, edito e apago moradas em `/loja/:lojaId/moradas`, e escolho uma como predefinida.
- Cada morada tem província, cidade, bairro, linha de morada e **referência** — em Maputo
  "casa amarela depois da bomba" vale mais do que um número de porta.
- Consigo marcar a localização: botão "Usar a minha localização" **ou** arrastar um pino
  no mapa.
- O botão de geolocalização **esconde-se** fora de contexto seguro (HTTP), não falha — a
  mesma restrição que a câmara do POS já tem.
- Não consigo apagar uma morada que está a ser usada por um pedido em curso (erro `409`
  com explicação).

**Tarefas:** modelo `EnderecoCliente` · `endereco-cliente.controller.ts` com `@ContaCliente()`
· `MoradasPage.tsx` + react-hook-form + Zod · `SelectorMorada.tsx` (reutilizado no checkout)
· `MapaEntrega.tsx` em modo selecção.

###### US-02 · Configurar onde a loja entrega · 5 pts · [BE + FE]

**Como** administrador, **quero** definir zonas com taxa e prazo, **para** controlar onde e
por quanto entregamos.

**Pronto quando:**
- Crio zonas por **faixa de distância à loja** (de X a Y km, em linha recta), cada uma com
  nome, taxa, prazo estimado em minutos, valor mínimo de pedido (opcional) e interruptor
  activa/inactiva. *(Decidido em 2026-10-06: só faixas de distância — bairro, cidade e
  província em texto livre são pouco fiáveis em Maputo e não decidem a taxa. O plano
  original previa também zonas por bairro/cidade/província.)*
- Uma loja **sem coordenadas** não deixa activar entrega, com mensagem clara a dizer porquê.
- **Faixas sobrepostas são recusadas ao gravar**, com mensagem a dizer com qual colide — em
  vez de uma regra de «ganha a mais específica» que ninguém vê. Daí que a cotação nunca
  tenha de escolher entre duas zonas.

**Tarefas:** modelo `ZonaEntregaLoja` (**já existe desde a Fase 22**, por faixas de
distância; só a unicidade parcial do nome entre zonas activas está no SQL da migração, não
no `@@unique` do Prisma) · validação de sobreposição no domínio · `ZonasEntregaPage.tsx`.

###### US-03 · Saber quanto custa entregar · 5 pts · [BE]

**Como** cliente, **quero** ver a taxa antes de confirmar, **para** não ter surpresas.

**Pronto quando:**
- `POST /commerce/entrega/cotacao` devolve `{ disponivel, taxa, prazoMinutos, motivo? }`.
- Morada fora de todas as zonas → `disponivel: false` com motivo legível.
- Subtotal abaixo do mínimo da zona → `disponivel: false` com o valor em falta.
- Zona inactiva é tratada como inexistente.

**Tarefas:** `domain/distancia-haversine.ts` e `domain/calcular-taxa.ts` — **funções puras,
com os testes a passar antes de existir controller** · `calcular-taxa.spec.ts` cobre: sem
coordenadas, zonas sobrepostas, fora de todas, inactiva, abaixo do mínimo.

###### US-04 · Escolher entrega no checkout · 6 pts · [BE + FE]

**Como** cliente, **quero** escolher entre levantar e receber em casa, **para** decidir como
me dá mais jeito.

**Pronto quando:**
- O checkout mostra dois botões: **Levantar na loja** / **Entregar em casa**.
- Escolhida a entrega: lista das minhas moradas e a taxa aparece como **linha própria** no
  resumo, antes do botão de confirmar.
- Morada fora de área → mensagem concreta ("Ainda não entregamos em Matola-Rio. Pode
  levantar na loja.") e volta a levantamento. **Nunca um botão desactivado sem explicação.**
- O pedido guarda `tipoEntrega`, `enderecoId` e `taxaEntrega`; a taxa entra no `totalFinal`.
- 🔴 **Um pedido de levantamento comporta-se exactamente como antes.** Teste de regressão
  obrigatório.

**Tarefas:** `CriarPedidoDto` + `CriarPedidoUseCase` · `CheckoutPage.tsx` · tipos em
`pedidos.api.ts`.

---

##### 8. Sprint 2 — A loja despacha · 29 pontos

**Objectivo:** uma entrega completa, operada pelo painel de gestão. Sem app de estafeta
ainda — o gestor marca os estados à mão. **Já dá para operar a sério.**

###### US-05 · Registar estafetas · 3 pts · [BE + FE]

**Como** gestor, **quero** registar quem faz entregas, **para** poder atribuir-lhes trabalho.

**Pronto quando:** CRUD de estafetas com nome, telefone, veículo, matrícula e loja
(opcional = serve todas) · password definida no registo · estafeta inactivo não aparece nas
atribuições.

###### US-06 · Despachar um pedido · 8 pts · [BE + FE]

**Como** funcionário de loja, **quero** entregar a mercadoria ao estafeta e fechar a saída,
**para** a encomenda seguir caminho.

**Pronto quando:**
- Um pedido em `PRONTO` com `tipoEntrega = ENTREGA` mostra **Despachar**, não "Confirmar
  levantamento".
- Despachar, por esta ordem: (1) muda o estado com **update condicional atómico**;
  (2) reservas → `CONSUMIDA`; (3) cria a `EntregaPedido` em `AGUARDA_RECOLHA`;
  (4) só então chama `ProcessarVendaUseCase` com a `taxaEntrega`.
- 🔴 **Dois funcionários a despachar o mesmo pedido ao mesmo tempo criam UMA venda.** O
  segundo recebe `400`. Teste obrigatório — é o defeito mais caro deste épico.
- Sem sessão de caixa aberta → `409` com mensagem que diz o que fazer.
- Caixa aberto **noutra loja** → `400` com o nome das duas lojas. É a regra que o
  levantamento ganhou há dois dias, pela mesma razão: senão o stock sai da loja errada.
- A venda leva o pagamento `A_COBRAR_NA_ENTREGA` e cria uma conta a receber sem cliente.
  🔴 **O saldo calculado do caixa não sobe.** Verificar na demo.
- A venda usa o que a conferência decidiu (`quantidadeConferida`, substituições), nunca o
  que foi pedido no checkout.

**Tarefas:** `ExpedirPedidoUseCase` · extrair `itensFinais` **e**
`recusarLojaDiferenteDaDoCaixa` de `ConfirmarLevantamentoUseCase` para um serviço
partilhado — **extrair, não copiar** · `A_COBRAR_NA_ENTREGA` em `MetodoPagamento`, aceite
só com canal `ECOMMERCE` ·
`taxaEntrega` opcional em `ProcessarVendaUseCase`, fora do cálculo de COGS e margem ·
teste que prova que o POS não mudou.

###### US-07 · Ver as entregas em curso · 5 pts · [FE]

**Como** gestor, **quero** um painel com as entregas por estado, **para** saber o que está
a acontecer sem telefonar a ninguém.

**Pronto quando:** coluna por estado · filtros por loja, estafeta e data · actualiza pelo
socket · lista vazia diz "Nenhuma entrega em curso", não um ecrã em branco.

###### US-08 · Marcar entregue ou falhada · 5 pts · [BE + FE]

**Como** gestor, **quero** registar o desfecho da entrega, **para** fechar o pedido.

**Pronto quando:** marcar entregue fecha o pedido em `CONCLUIDO` · marcar falhada exige
motivo de uma lista fechada (cliente ausente, morada errada, recusou, inacessível, outro) ·
cada mudança grava um `EventoEntrega` **imutável** (quem, quando, onde) · o cliente é
notificado por e-mail, pelo caminho que já existe.

###### US-09 · Devolver uma entrega falhada · 8 pts · [BE + FE]

**Como** gestor, **quero** que a mercadoria devolvida volte ao stock, **para** as contas
não ficarem penduradas.

**Pronto quando:**
- Devolver chama o `AnularVendaUseCase` que já existe: repõe o stock, anula a venda e põe
  o pedido em `CANCELADO`. Depois, a entrega passa a `DEVOLVIDA` e a conta a receber a
  `CANCELLED`. Repetir depois de uma falha a meio não duplica nada.
- Só um **gestor** pode devolver — a anulação já exige esse perfil, e é uma venda que se
  desfaz.
- 🔴 **Funciona com o caixa de quem despachou já fechado.** Hoje a anulação recusa sessões
  fechadas; passa a aceitar quando a venda é de entrega **e** não há numerário a devolver
  (a venda não pôs nada na gaveta, logo não mexe na conferência). **Uma venda de POS com
  sessão fechada continua recusada** — teste de regressão obrigatório.
- 🔴 **Com a mercadoria na rua, nada cancela o pedido.** Com o pedido `EXPEDIDO` ou
  `EM_ROTA`: cancelar pela gestão dá `400`, anular a venda dá `409`. Os dois com
  mensagem a dizer o caminho certo: marcar falhada e devolver.

**Tarefas:** `DevolverEntregaUseCase` · em `AnularVendaUseCase`, os dois ajustes acima ·
em `anularVendaTransacional`, a reversão do pedido passa a aceitar `FALHADA` além de
`CONCLUIDO` · em `CancelarPedidoGestaoUseCase`, trocar `estaConcluido` por
`lojaPodeCancelar` · em `pedido-estado.ts`, `lojaPodeCancelar`, `ESTADOS_EM_ENTREGA` e
`FALHADA` em `ESTADOS_PENDENTES` (conta nos "por atender" do painel; `EXPEDIDO` e
`EM_ROTA` não — estão com o estafeta).

---

##### 9. Sprint 3 — As contas batem · 18 pontos

**Objectivo:** o dinheiro cobrado na porta chega ao caixa por um caminho rastreável.

###### US-10 · Registar o valor cobrado · 5 pts · [BE + FE]

**Como** quem confirma a entrega, **quero** registar quanto recebi, **para** o acerto ter
base.

**Pronto quando:** confirmar entrega pede o valor **e o método** cobrados · numerário
fica como dívida do estafeta; M-Pesa/e-Mola pedem a referência e **não** entram no acerto
(o dinheiro foi para a carteira da loja, não para o bolso do estafeta) · valor diferente do
esperado **não bloqueia** — regista-se a diferença e fica visível.

###### US-11 · Acerto de contas do estafeta · 8 pts · [BE + FE]

**Como** gestor, **quero** fechar as contas do turno, **para** o dinheiro entrar no caixa.

**Pronto quando:**
- O ecrã soma as entregas do estafeta ainda por acertar e mostra o total esperado.
- Registo o que ele entregou de facto. A diferença **não impede fechar** — fica registada e
  visível. Bloquear o fecho por 50 MZN deixava o estafeta sem poder acabar o turno.
- Fechar cria `MovimentoCaixa(REFORCO)` na sessão de quem recebe e passa os registos
  financeiros a `PAID`.
- Sem sessão de caixa aberta → `409`.
- Auditado, com segregação de funções.

###### US-12 · Quanto é que cada estafeta deve · 5 pts · [FE]

**Como** gestor, **quero** ver o que está por acertar, **para** saber quem tem dinheiro meu
na rua.

**Pronto quando:** lista por estafeta com valor em aberto, entregas pendentes e data do
último acerto · ordenada pelo maior valor em aberto.

---

##### 10. Sprint 4 — O estafeta na rua · 23 pontos

**Objectivo:** a entrega deixa de ser marcada pelo gestor e passa a ser feita pelo estafeta,
no telemóvel dele.

> **Desenhar para telemóvel primeiro, para ser usado com uma mão, na rua, ao sol.** Alvos de
> toque grandes, contraste alto, sem tabelas. Se precisa de zoom, está errado.

###### US-13 · Entrar na app do estafeta · 5 pts · [BE + FE]

**Pronto quando:** `/estafeta/entrar` com telefone e password · token próprio,
**cookie próprio**, validade 12h (um turno) · rotas `/estafeta/*` **fora do
`ProtectedRoute`**, como `/loja` e `/fornecedor` já estão · o guarda confirma na base de
dados a cada pedido que a conta continua activa.

**Tarefa:** `estafeta-token.ts` é uma cópia estrutural de `cliente-token.ts` — **ler esse
ficheiro primeiro**, incluindo o comentário que explica porque não cai para
`JWT_ACCESS_SECRET`.

###### US-14 · Ver e aceitar as minhas entregas · 5 pts · [BE + FE]

**Pronto quando:** vejo só as minhas · aceitar uma já aceite por outro dá `409` com
mensagem clara · uma atribuição não aceite em N minutos volta à fila (tarefa agendada, ao
lado da que expira reservas) · morada com botão que abre o mapa do telemóvel.

###### US-15 · Recolher, entregar, falhar · 8 pts · [BE + FE]

**Pronto quando:** três botões grandes, um por passo · entregar pede o valor cobrado quando
aplicável · falhar exige motivo · foto de prova opcional, para o bucket S3 que já existe ·
cada acção grava `EventoEntrega` · transição inválida (entregar sem ter recolhido) é
recusada com mensagem, não com erro genérico.

###### US-16 · Atribuição automática · 5 pts · [BE] · **opcional**

Atribui ao estafeta `DISPONIVEL` mais próximo da loja. Por proximidade e não por leilão:
um leilão precisa de uma massa de estafetas que uma loja não tem. **Corta-se sob pressão de
prazo** — o gestor continua a atribuir à mão.

---

##### 11. Sprint 5 — O cliente vê onde está · 13 pontos

###### US-17 · Canal de tempo real para três tipos de utilizador · 5 pts · [BE]

**Pronto quando:**
- Namespace novo `/entregas` aceita os três tokens: funcionário, cliente e estafeta.
- 🔴 **Um cliente nunca entra na sala da empresa** — veria as entregas de toda a gente.
  Cada um na sua sala: `empresa_<id>`, `pedido_<id>`, `estafeta_<id>`.
- O namespace raiz **não se toca**: é ele que configura o Engine.IO e os seus cabeçalhos
  valem para todos os namespaces (está comentado no ficheiro).

###### US-18 · Emitir a posição · 3 pts · [FE + BE]

**Pronto quando:** a PWA emite de 15 em 15 segundos, **só** se andou mais de 25 m e **só**
entre recolher e entregar · pára quando a entrega fecha · a última posição guarda-se no
estafeta (sobrescrita), o rasto contínuo **não se grava** — são ~2.900 linhas por dia por
estafeta e o valor de auditoria está nos eventos, não no rasto.

###### US-19 · Mapa e linha do tempo · 5 pts · [FE]

**Pronto quando:** o detalhe do pedido mostra a linha do tempo dos eventos e, em rota, o
mapa com o estafeta · **sem WebSocket, degrada para consulta de 30 em 30 segundos** — um
mapa parado sem aviso é pior do que um mapa lento · etiquetas em linguagem de cliente ("O
estafeta está a caminho"), nunca o nome do estado do sistema.

**Percurso no mapa (acrescentado em 2026-10-05, a pedido do utilizador).** O mapa não
mostra só o ponto actual:
- **Rasto no ecrã** — `MapaEntrega` desenha uma linha com as posições recebidas desde
  que o ecrã abriu. Vive só na memória do browser: **não se grava nada** (a decisão de
  não guardar o rasto, acima, mantém-se). Quem abre o mapa a meio da entrega vê o rasto
  a partir desse momento, não o percurso desde a recolha.
- **Marcador da morada** de destino, com a distância em linha recta.
- **Rota prevista e tempo estimado de chegada (US-19b) — [obrigatório], decidido pelo
  utilizador em 2026-10-05. Pontos por estimar: os 13 do Sprint 5 e o total de 124 do
  plano não a incluem.** Linha da posição actual do estafeta à morada, e o tempo
  restante, no ecrã do cliente e na página de entregas da loja.
  - **Serviço de rotas atrás de uma interface** (`ServicoRotas`, no estilo do
    `CanalEntrega`, D5): o ecrã e o domínio não sabem qual é o fornecedor.
  - **Chamado pelo backend, nunca pelo browser:** a chave não vai para o cliente e o
    resultado partilha-se — cliente e loja a ver a mesma entrega gastam um pedido, não
    dois. Rota e tempo guardam-se em cache (Redis, que já existe), por entrega.
  - **Recalcula-se pouco:** só quando o estafeta se desviou da rota guardada mais de
    ~100 m, ou passado ~1 minuto. Cada pedido de rota custa cota; recalcular a cada
    posição (15 s) gastaria quatro vezes mais sem o cliente notar a diferença.
  - **Sem serviço, sem número:** se o fornecedor falhar ou a cota acabar, o ecrã
    mantém o rasto e a linha recta até à morada e **não mostra tempo estimado** — nunca
    um valor inventado. Mensagem concreta, não um mapa que parece avariado.
  - **Variáveis de ambiente** (no `.env.example`, cada uma com o que acontece se
    faltar): chave e endereço do fornecedor. Faltar = só desliga a rota prevista, não
    impede o arranque nem o rastreio.
  - **Decisão por tomar — o fornecedor** (bloqueia só esta US, não a Fase 0 nem as
    Fases 1 a 4): recomendo começar pelo **OpenRouteService** (plano gratuito com
    chave, cobertura OpenStreetMap), por não exigir infra nossa; o servidor público de
    demonstração do **OSRM não serve** para produção (política de uso, sem garantias).
    Se a cota gratuita não chegar ao volume real, o caminho seguinte é um OSRM próprio
    numa máquina Fly com o extracto de Moçambique do OpenStreetMap. **Antes de fechar:
    confirmar a cota e os termos actuais do fornecedor e orçamentá-la contra o número
    de entregas simultâneas esperado** — não os assumi aqui de memória.

---

##### 12. Sprint 6 — Integrações externas · 9 pontos

**Objectivo:** um operador de entregas externo pode substituir a frota própria sem
reescrever nada do domínio.

###### US-20 · Avisar sistemas de fora · 5 pts · [BE]

**Pronto quando:**
- Uma subscrição diz que URL avisar e de que eventos.
- A linha da fila é criada **na mesma transacção** da mudança de estado. Se o envio falhar,
  o facto fica na mesma; se a transacção falhar, não se avisa ninguém de algo que não
  aconteceu.
- Uma tarefa agendada envia com assinatura HMAC-SHA256 e recuo exponencial
  (1 min, 5, 15, 60, 6 h, 24 h). À 7.ª tentativa desiste e alerta.
- ⚠️ **Nunca chamar o URL externo dentro do use-case** — prendia a transacção do Neon à
  latência de um servidor alheio.

###### US-21 · Receber avisos de fora · 4 pts · [BE]

**Pronto quando:**
- `POST /webhooks/entrega/:operadorId` verifica a assinatura sobre o **corpo cru**
  (exige `rawBody: true` no `main.ts` — hoje não está), em comparação de tempo constante.
- Assinatura inválida → `401`. Desfasamento de mais de 5 minutos → recusado.
- 🔴 **O mesmo evento duas vezes responde `200` e não faz nada.** Nunca `409` — um erro faz
  o operador insistir mais.
- Responde `202` **antes** de processar. Um operador que espera 30 s pela nossa lógica marca
  o webhook como falhado e repete.

---

##### 13. O que a equipa tem de saber antes de começar

**Cinco armadilhas conhecidas.** Estão em detalhe no plano técnico (§3.4, "Riscos"):

1. **`EstadoEntrega` já existe** e é do CRM. O nosso chama-se `EstadoEntregaPedido`.
2. **`TransitarEstadoPedidoUseCase` lê-e-depois-escreve** — defeito **já existente**, que
   não corrigimos neste épico. O código novo usa update condicional atómico. Quem lhe mexer
   por engano, abre um `fix/` próprio.
3. **Não há uma única coordenada no schema.** A `Loja` não tem ponto. Sem isso não há raio
   nem mapa — por isso a T-00.3 vem antes de tudo.
4. **O código que já existe não conhece os estados novos.** `CancelarPedidoGestaoUseCase` e
   `AnularVendaUseCase` aceitariam um pedido com a mercadoria na mota do estafeta. A US-09
   fecha os dois — não é opcional.
5. **Testar com um utilizador que não seja ADMIN.** O ADMIN tem *bypass* de permissões e
   esconde qualquer erro de ligação a perfis. Usar um `Funcionário / Caixa`.

**Convenções que não se negoceiam:** branch por alteração (nunca `main` directo, que faz
deploy automático) · Conventional Commits em português no imperativo · reutilizar antes de
criar (procurar em `src/shared/` primeiro) · `Docs/plano_implementacao.md` actualizado nas
duas cópias, no mesmo PR que fecha a história.

---

##### 14. Como demonstrar no fim de cada sprint

Sempre a correr, com `npm run start:dev` (3100) e `npm run dev` (5273).

| Sprint | O guião da demo |
| --- | --- |
| **1** | Criar morada dentro do raio → taxa aparece. Criar morada fora → mensagem, volta a levantamento. Fazer um pedido de **levantamento** e provar que nada mudou. |
| **2** | Com um **Funcionário / Caixa**: confirmar → preparar → conferir → **Despachar**. Mostrar a venda com a taxa, o stock em baixa e o caixa **na mesma**. Com o pedido na rua, tentar cancelar e anular — ambos recusados. Marcar entregue. Depois repetir, marcar falhada, **fechar o caixa**, e devolver como gestor → stock reposto, venda anulada. |
| **3** | Fechar o acerto de um estafeta com uma diferença de 50 MZN: fecha à mesma, a diferença fica registada, o caixa sobe. |
| **4** | Fazer uma entrega inteira só pelo telemóvel, com a app de gestão aberta ao lado a actualizar sozinha. |
| **5** | Dois ecrãs: o estafeta a andar, o cliente a ver o pino mexer. |
| **6** | `curl` com assinatura válida muda o estado; assinatura errada dá `401`; o mesmo evento repetido não duplica nada. |

**A demo do Sprint 2 é a que importa.** Se aquela correr, a funcionalidade existe — o resto
é torná-la confortável.

---

### 4.2 Multilínguas (internacionalização)

- **Data**: 2026-09-28
- **Estado**: Concluído — Fases 0 a 4 implementadas e mescladas (Secção 2, Fases 18 a
  20). Fica por fazer só a revisão do inglês por uma pessoa fluente e a regra de lint
  anti-texto-solto (ambas na Secção 3), e tudo o que a Secção 2.4 deixa para a entrega
  ao domicílio.
- **Desvios feitos ao longo da implementação** (prevalecem sobre o texto abaixo onde
  divergem):
  1. **A língua do servidor vem só do `Accept-Language`**, que o frontend envia com a
     língua activa — e não do utilizador autenticado (D2): o `nestjs-i18n` resolve a
     língua num middleware, antes do `JwtAuthGuard`. A Mayra é a excepção: o chat de
     texto já tem o pedido HTTP, mas a voz chega por WebSocket sem `Accept-Language` da
     aplicação, por isso as duas análises assíncronas e a voz resolvem a língua a partir
     da base de dados (`idiomaDoUtilizadorPorId`), não do cabeçalho.
  2. **`idioma` é opcional** (`NULL` = não escolheu), e não `@default("pt")` (§4.1):
     com um valor por omissão, `Empresa.idiomaPadrao` nunca seria usada.
  3. **A preferência vem na resposta do login**, e não de `GET /auth/eu` (§4.2/§4.3): o
     frontend não chama essa rota.
  4. **As 143 chamadas `toLocale*` espalhadas mudam com cada ecrã**, nas Fases 2 e 3, e
     não na Fase 1 (§4.3): esses 72 ficheiros são tocados de qualquer forma na extracção.
  5. **O frontend não envia explicitamente a língua à Mayra** (nem no chat nem na voz),
     ao contrário do que a §4.3 previa: o chat de texto já vai com `Accept-Language` no
     `axios`, e a voz lê a preferência gravada do utilizador directamente no servidor —
     enviar a língua a mais seria um segundo caminho para a mesma decisão.
- **Âmbito**: Fullstack (Backend + Frontend + Base de dados)
- **Repositórios afectados**: `ControleCore_BackEnd`, `ControleCore_FrontEnd`
- **Relacionado**: Entrega ao domicílio, §4.1 deste documento (por fazer) — ver §2.4 abaixo

---

#### 1. Objectivo

Hoje todo o sistema fala uma só língua: o português, escrito à mão em cada ecrã, em
cada erro do servidor e em cada e-mail. Isso fecha a porta a três públicos que já
tocam no produto ou vão tocar: clientes do Compra Fácil que não lêem português,
fornecedores da região (África do Sul, Essuatíni, Zimbabué) no portal B2B, e empresas
fora de Moçambique a quem o SaaS se possa vender. Esta funcionalidade cria a estrutura
para o sistema mostrar a interface, as mensagens, os e-mails e as respostas da Mayra na
língua de cada pessoa, e acrescentar uma língua nova sem mexer em código.

---

#### 2. Requisito interpretado

Construir **a infraestrutura de tradução** e **traduzir o sistema existente**, com o
português como língua de origem e por defeito. Na prática são dois trabalhos de tamanho
muito diferente:

1. **Infraestrutura** (pequena, fixa): biblioteca de tradução no frontend e no backend,
   preferência de língua guardada por utilizador, detecção da língua do browser,
   selector de língua, formatação de datas e números pela língua activa.
2. **Extracção e tradução** (grande, proporcional ao código): tirar do código cerca de
   **2.500–3.500 textos** do frontend e **~580 mensagens de erro, 16 e-mails e 65
   ferramentas da Mayra** do backend, e escrevê-los noutra língua.

**Onde a leitura diverge do literal do pedido:** "MultiLínguas" não inclui traduzir o
**conteúdo que os utilizadores escrevem** — nomes de produtos, descrições, textos de
campanhas do CRM, observações. Isso é conteúdo multilíngue (cada produto com o nome em
várias línguas), um projecto diferente e muito mais caro. Fica fora de âmbito (§2.3).

##### 2.1 Actores e permissões

Não há permissões novas: escolher a própria língua é algo que qualquer pessoa com sessão
pode fazer sobre si mesma.

| Actor | O que pode fazer |
| --- | --- |
| **Funcionário** (`User`, qualquer perfil) | Escolher a sua língua da interface |
| **ADMIN da empresa** | Definir a língua por defeito da empresa (para quem ainda não escolheu) |
| **Cliente do Compra Fácil** (`ContaCliente`) | Escolher a língua da loja e dos e-mails de pedido |
| **Utilizador do portal** (`UtilizadorFornecedor`) | Escolher a língua do portal e dos e-mails do portal |
| **Visitante sem sessão** (landing, mercado, loja) | Muda a língua no selector; fica guardada no browser |

##### 2.2 Regras de negócio

1. **O português é a língua de origem e o recurso final.** Uma chave que falte noutra
   língua mostra o texto em português, nunca a chave crua (`checkout.titulo`).
2. **A língua de cada pessoa decide-se por esta ordem:** preferência guardada da pessoa
   → língua da empresa (`Empresa.idiomaPadrao`) → língua do browser, se for suportada →
   português.
3. **A moeda nunca muda com a língua.** É sempre MZN (`Empresa.moeda`). Muda só a
   formatação: `1 234,50 MT` em português, `MT 1,234.50` em inglês.
4. *(Implícita)* **Os e-mails vão na língua do destinatário, não na de quem dispara a
   acção.** Um gestor em inglês que confirma um pedido manda ao cliente o e-mail na
   língua do cliente.
5. *(Implícita)* **Nomes próprios, códigos e valores de enum não se traduzem na base de
   dados.** A API continua a devolver `EM_PREPARACAO`; a etiqueta ("Em preparação" /
   "Being prepared") é do frontend. Já é esta a regra que a Mayra segue
   (`base.persona.ts`).
6. *(Implícita)* **Uma tarefa agendada ou um listener não tem pedido HTTP.** A língua de
   um e-mail enviado por cron vem da preferência guardada do destinatário, não de um
   cabeçalho.

##### 2.3 Fora de âmbito

- **Conteúdo escrito pelos utilizadores** em várias línguas (produtos, categorias,
  campanhas). Projecto próprio, se um dia for pedido.
- **Textos já gravados na base de dados em português** (ex.: descrições geradas em
  `listar-alertas.use-case.ts`, histórico de auditoria). Ficam como estão; só os novos
  passam a ser gerados a partir de códigos.
- **Documentos fiscais noutra língua.** O recibo continua em português (assunção 3).
- **Línguas da direita para a esquerda** (árabe). Nenhuma está pedida; o Tailwind v4
  suporta-as depois, sem refazer o que este plano cria.
- **Tradução automática em tempo real** do que não tiver tradução.

##### 2.4 Relação com a entrega ao domicílio

A entrega ao domicílio (§4.1 deste documento) está por fazer e cria
**muitos textos novos**: cerca de 15 ecrãs, a aplicação do estafeta, etiquetas de
`EstadoPedido` (`EXPEDIDO`, `EM_ROTA`, `FALHADA`), notificações ao cliente e mensagens de
erro dos casos novos (R11, R12).

- **Se a Fase 1 deste plano (infraestrutura) entrar antes da Fase 1 da entrega**, todo
  esse código já nasce com chaves de tradução, e traduzi-lo é só escrever mais um ficheiro.
  **É a ordem recomendada** (pergunta 3).
- Se a entrega vier primeiro, os textos dela entram na extracção em massa da Fase 3 —
  mais trabalho repetido, e sobre código acabado de escrever.
- **Pontos de contacto concretos**, para não esquecer em nenhum dos dois planos:
  - `ETIQUETA_ESTADO_PEDIDO` e `ETIQUETA_METODO_PAGAMENTO` (`pedidos.api.ts`) passam a
    chaves; os estados novos da entrega entram directamente como chaves.
  - As notificações de pedido (`notificar-cliente-pedido.service.ts` e os use-cases que o
    chamam) passam a ir na língua do cliente. A entrega acrescenta notificações — devem
    usar o mesmo mecanismo desde o início.
  - A aplicação do estafeta escolhe a língua pela preferência do `Estafeta` (campo
    `idioma`, a acrescentar ao modelo novo da entrega, com a mesma regra da §4.1).
- **Achado para o plano da entrega:** o frontend **não tem nenhuma base de PWA** (sem
  `vite-plugin-pwa`, sem manifest, sem service worker). A Fase 4 da entrega pressupõe uma
  PWA; esse trabalho não está estimado lá.

---

#### 3. Análise técnica

##### 3.1 Estado actual — o que já existe

| Área | Situação | Onde |
| --- | --- | --- |
| Bibliotecas de tradução | **Nenhuma**, nos dois lados | `package.json` |
| Língua no HTML | `<html lang="en">` com a interface em português — errado hoje | `index.html` |
| Preferência de língua | **Nenhum campo** em `User`, `ContaCliente`, `UtilizadorFornecedor`, `Empresa`, `Cliente` | `prisma/schema.prisma` |
| Formatação de moeda e data | Centralizada em `formatMoeda.ts` e `formatData.ts` (fixas em `pt-MZ`), mas contornada em **143 chamadas `toLocale*` espalhadas por 72 ficheiros**, com 5 locales diferentes (`pt-PT` ×99, `pt-MZ` ×74, `en-US` ×12, `pt-BR` ×4, `en-GB` ×2) | `src/shared/utils/` |
| Moeda escrita à mão | ~43 `MT` concatenados no frontend; **86 em 34 ficheiros** no backend | vários |
| Textos centralizados | Só o site público e o login: `src/shared/constants/copywriting.ts` (433 linhas) | frontend |
| Erros do servidor | **576 `throw new ...Exception('...')`** em português. O `ValidationPipe` global não tem `exceptionFactory` → as mensagens do class-validator saem **em inglês** hoje | `src/main.ts`, módulos |
| E-mails | 16 modelos HTML em template strings, `lang="pt"` fixo | `src/utils/email.templates.ts` |
| Mayra | As personas já mandam **responder na língua do utilizador**; a voz não fixa `languageCode` (detecta pelo áudio). O frontend adivinha `pt-PT`/`en-US` pelo texto (`utils/idioma.ts`) mas **não envia a língua ao backend** | `base.persona.ts`, `voice.persona.ts`, `useGeminiVoice.ts` |
| Preferências do cliente CRM | Tabela chave/valor `ClientePreferencia`, com `idioma` já documentado como exemplo de chave | `schema.prisma` · `identidade.dto.ts` |
| Rotas "a minha conta" | `GET /auth/eu`, `GET /commerce/conta/eu`, `PATCH /portal-fornecedor/perfil` | controllers respectivos |
| Testes | Frontend: Vitest, 7 ficheiros. Backend: Jest, 143 specs | — |

##### 3.2 Impacto no sistema

| Camada | Criar | Alterar |
| --- | --- | --- |
| **Dados** | Migração `idioma_utilizadores` | `User`, `ContaCliente`, `UtilizadorFornecedor` (+`idioma`); `Empresa` (+`idiomaPadrao`) |
| **Backend** | `src/i18n/<lingua>/*.json`; `src/shared/idiomas.ts`; resolvedor da língua | `app.module.ts`, `main.ts` (`ValidationPipe`), `prisma-excecao.filter.ts`, `email.templates.ts`, `mailer.service.ts`, `notificar-cliente-pedido.service.ts`, `ai-copilot-prompt.service.ts`, prompts Gemini, ~576 excepções (Fase 4, por módulo) |
| **Frontend** | `src/i18n/` (configuração), `src/locales/<lingua>/<ns>.json`, `SelectorIdioma` | `main.tsx`, `index.html`, `axios.ts`, `formatMoeda.ts`, `formatData.ts`, `mensagemDeErro.ts`, `useAuthStore.ts`, `useContaClienteStore.ts`, `usePortalStore.ts`, `Header`, schemas Zod (6 ficheiros), 176 `.tsx` de `features/` (Fase 3) |
| **Permissões** | Nenhuma | — |

##### 3.3 Decisões de arquitectura

| # | Decisão | Alternativa descartada | Porquê |
| --- | --- | --- | --- |
| **D1** | **Frontend: `i18next` + `react-i18next`**, com ficheiros JSON por língua e por *namespace* (um por feature), carregados sob pedido | `react-intl` (FormatJS); Lingui | A maior base de utilizadores em React; chaves tipadas em TypeScript; plurais; carregamento por namespace encaixa no *code-splitting* do Vite. `react-intl` obriga a mensagens ICU em todo o lado; Lingui exige um passo de compilação. |
| **D2** | **Backend: `nestjs-i18n`**, com a língua resolvida pelo `AsyncLocalStorage` que o projecto já usa | Traduzir erros só no frontend, por código | O backend precisa de traduzir de qualquer forma: e-mails, notificações e respostas de cron não passam pelo frontend. Um catálogo único no backend evita duas cópias. Traduz também as mensagens do `class-validator` (hoje em inglês). Lê o contexto por ALS, logo os use-cases continuam a não importar nada do Express (regra da Secção 3 do `CLAUDE.md`). |
| **D3** | **Erros ganham uma chave estável**: `throw new NotFoundException({ codigo: 'compra.pedido_nao_encontrado', parametros })`; o filtro global traduz para `message` | Traduzir a string portuguesa como chave | A frase portuguesa como chave parte a tradução sempre que alguém corrige um acento. Com o `message` preenchido pelo filtro, **`mensagemDeErro()` no frontend não muda**. |
| **D4** | **Migração das 576 excepções por módulo, progressiva**; uma excepção sem `codigo` continua a sair em português | Converter todas de uma vez | Um PR com 576 alterações não é revisível. O sistema funciona durante a migração: o que falta traduzir aparece em português, como hoje. |
| **D5** | **`idioma` como `String` validada** contra uma lista em `src/shared/idiomas.ts` (`'pt' \| 'en'`), `@default("pt")` | `enum Idioma` no Prisma | Acrescentar uma língua passa a ser uma linha de código e um ficheiro de traduções, sem migração nem `ALTER TYPE`. |
| **D6** | **Cliente do CRM (`Cliente`) usa `ClientePreferencia` com a chave `idioma`**, sem coluna nova | Coluna `Cliente.idioma` | A tabela existe para isto e o próprio schema dá `idioma` como exemplo. Uma coluna nova duplicaria o conceito. |
| **D7** | **Formatação só por `formatMoeda`/`formatData`/`formatNumero`**, que lêem a língua activa; as 143 chamadas `toLocale*` e os `MT` concatenados passam a usar estas funções | Deixar cada ecrã escolher o locale | Hoje já há cinco locales diferentes no mesmo sistema. Centralizar é o que faz a troca de língua ser real. |
| **D8** | **Personas da Mayra ficam em português**; o backend passa a indicar a língua preferida (`Responde em: <língua>`) no prompt | Traduzir as 9 personas | As personas são instruções para o modelo, não texto para o utilizador; o Gemini segue-as em qualquer língua. Traduzi-las duplicava a manutenção sem ganho. |
| **D9** | **O recibo de venda fica em português** na v1 | Recibo na língua do cliente | É um documento fiscal (NUIT, IVA). Em caso de dúvida legal, o português é a escolha segura (assunção 3). |

##### 3.4 Riscos e pontos sensíveis

| # | Risco | Impacto | Mitigação |
| --- | --- | --- | --- |
| **R1** | **Tamanho da extracção** (2.500–3.500 textos): regressões visuais, textos esquecidos | Alto | Por feature, uma de cada vez; regra de lint que proíbe texto solto em JSX nas features já migradas; teste que falha se uma chave existir em `pt` e faltar em `en`. |
| **R2** | **Textos em inglês são mais longos ou mais curtos**: botões partidos no POS em telemóvel | Médio | Verificar o POS e o checkout em 360 px nas duas línguas antes de fechar cada fase. |
| **R3** | **Cache da análise da Mayra por língua**: `AnalisarNecessidadesMayraUseCase` guarda a análise por `empresa:loja` durante 5 min; um gestor em inglês receberia a análise em português de outro | Médio | A chave de cache passa a incluir a língua. |
| **R4** | **E-mails de cron sem destinatário conhecido** (ex.: relatórios para todos os ADMIN) | Médio | Um e-mail por língua de destinatário; recurso a `Empresa.idiomaPadrao`. |
| **R5** | **Cache de sessão no frontend**: `useAuthStore` guarda o utilizador em `sessionStorage`; quem já tinha sessão não vê o campo `idioma` até voltar a entrar | Baixo | Ler `idioma` de `GET /auth/eu`, que já é chamado ao arrancar. |
| **R6** | **Mensagens de erro já traduzidas pelo filtro chegam a testes que comparam o texto** | Baixo | Os testes passam a comparar `codigo`, não a frase. |
| **R7** | **Ferramentas da Mayra devolvem texto em português** (31 ficheiros) e dinheiro formatado à mão (26) | Baixo | O modelo reformula na língua do utilizador; aceitável na v1. Converter só se aparecerem respostas mistas. |
| **R8** | **Tamanho do bundle** se todas as línguas forem carregadas de uma vez | Baixo | Namespaces carregados sob pedido (D1). |

---

#### 4. Plano de implementação

Cada passo **[obrigatório]** ou **[opcional]**. As fases estão na §8.

##### 4.1 Dados

Migração `prisma/migrations/<timestamp>_idioma_utilizadores/migration.sql`.
**Não destrutiva** — só acrescenta colunas com valor por defeito. As linhas existentes
ficam `'pt'`.

- [x] **[obrigatório]** `User.idioma`, `ContaCliente.idioma`, `UtilizadorFornecedor.idioma`
      — **`String?` opcional**, não `@default("pt")` (desvio 2).
- [x] **[obrigatório]** `Empresa.idiomaPadrao String @default("pt")`.
- [x] **[opcional]** Nada para `Cliente` — usa `ClientePreferencia` (D6).
- [x] **Acrescentado, fora do previsto aqui:** `PedidoAdesao.idioma` (Fase 2C) — o pedido
      de adesão é público, sem conta nem empresa, e precisava da própria coluna.
- [ ] **[obrigatório, na entrega ao domicílio]** `Estafeta.idioma` no modelo novo, com a
      mesma regra (§2.4) — por fazer, a entrega ao domicílio continua por implementar.

##### 4.2 Backend

- [x] **[obrigatório]** `src/shared/idiomas.ts`: `IDIOMAS_SUPORTADOS`, `IDIOMA_PADRAO`,
      `eIdiomaSuportado()` e `resolverIdioma(preferencia, empresa, cabecalho)` com a
      ordem da regra 2. Função pura, testada. Ganhou também `idiomaDoUtilizadorPorId()`
      (Fase 20), partilhada pela Mayra e pelas duas análises assíncronas.
- [x] **[obrigatório]** `nestjs-i18n` em `app.module.ts`: catálogo em `src/i18n/pt/*.json`
      e `src/i18n/en/*.json`, recurso a `pt`, resolvedor que lê o `Accept-Language`
      (desvio 1). Copiado para `dist/` no build (`nest-cli.json` → `assets`).
- [x] **[obrigatório]** `ValidationPipe` com `exceptionFactory` que traduz as mensagens do
      `class-validator` (hoje em inglês).
- [x] **[obrigatório]** Filtro global que traduz `{ codigo, parametros }` para `message`
      na língua do pedido; **sem `codigo`, deixa a mensagem como está** (D4).
      `PrismaExcecaoFilter` passa as suas duas mensagens a chaves.
- [x] **[obrigatório]** Endpoints para guardar a preferência (tabela abaixo); `idioma` na
      resposta do login dos três tipos de conta (desvio 3), não de `GET /auth/eu`.
- [x] **[obrigatório]** E-mails: `email.templates.ts` recebe a língua e lê os textos do
      catálogo; `mailer.service.ts` resolve a língua do destinatário (regra 4). O recibo
      fica em português (D9).
- [x] **[obrigatório]** Notificações de pedido do Compra Fácil (`transitar-estado-pedido`,
      `cancelar-pedido-gestao`, `conferir-pedido`, `confirmar-levantamento` →
      `notificar-cliente-pedido.service.ts`) na língua de `ContaCliente.idioma`.
- [x] **[obrigatório]** Mayra: `ai-copilot-prompt.service.ts` acrescenta a língua preferida
      (lida da base de dados, desvio 1 — não do `Accept-Language`) e formata a data com
      ela; `AnalisarNecessidadesMayraUseCase` e `AnalisarExcecaoMayraUseCase` pedem a
      resposta nessa língua e a cache passa a incluí-la (R3) — concluído na Fase 20,
      depois de verificado em falta após o resto da Fase 4.
      O `assistente-campanha.use-case.ts` **mantém** o português europeu fixo quando a
      campanha é em português — é regra de negócio do CRM, não da interface.
- [x] **[obrigatório, Fase 4]** Converter as excepções por módulo — concluído para
      **todos** os módulos (não só `commerce`/`b2b`/`auth`): `compra`, `inventory`,
      `armazem`, `crm`, `necessidade`, `fornecedor`, `vendas`, `caixa`, `financeiro`,
      `produto`, `users`, `hr`, `ponto`, `turno`, `perfil`, `modulo`, `empresa`,
      `contrato`, `salario`, `categoria`, `cliente`, `loja`, e os guards partilhados.
- [ ] **[opcional]** Converter os textos das 65 ferramentas da Mayra (R7) — não feito; o
      modelo reformula o resultado das ferramentas na língua do utilizador.

###### Endpoints

| Método | Rota | Entrada | Resposta | Erros | Permissão |
| --- | --- | --- | --- | --- | --- |
| `PATCH` | `/auth/eu/idioma` | `{ idioma: 'pt' \| 'en' }` | `{ idioma }` | `400` (não suportada), `401` | `JwtAuthGuard` (o próprio) |
| `PATCH` | `/commerce/conta/eu/idioma` | `{ idioma }` | `{ idioma }` | `400`, `401` | `@ContaCliente()` |
| `PATCH` | `/portal-fornecedor/perfil` (existente) | `+ idioma?` no DTO | perfil | `400`, `401` | guarda do portal (existente) |
| `PATCH` | `/empresas/:id` (existente) | `+ idiomaPadrao?` no DTO | empresa | `400`, `403` | a que já protege a edição da empresa |
| `GET` | `/auth/eu`, `/commerce/conta/eu` (existentes) | — | `+ idioma` | — | existentes |

##### 4.3 Frontend

- [x] **[obrigatório]** `src/i18n/index.ts`: `i18next` + `react-i18next` +
      `i18next-browser-languagedetector`; recurso a `pt`; **todos os namespaces no bundle
      inicial** (`import.meta.glob` eager, não `import()` sob pedido — ver a nota do
      próprio ficheiro: sem isso o ecrã mostrava a chave crua enquanto descarregava, por
      não haver `Suspense`). Inicializado antes do router.
- [x] **[obrigatório]** Tipos: declaração de `react-i18next` a partir de
      `src/locales/pt/*.json`, para que uma chave mal escrita seja erro de `tsc`.
- [x] **[obrigatório]** `index.html` e `document.documentElement.lang` seguem a língua
      activa (hoje `lang="en"` com a interface em português).
- [x] **[obrigatório]** `axios.ts`: interceptor que envia `Accept-Language` com a língua
      activa — é o que faz o servidor responder na língua certa a quem não tem sessão.
- [x] **[obrigatório]** Preferência: ao entrar, a língua vem da resposta do login (desvio
      3); sem sessão, do `localStorage` ou do browser. **Não** guardada em Zustand além
      do que o `i18next` já guarda.
- [x] **[obrigatório]** `SelectorIdioma` em `src/shared/ui/`, usado no `Header` do ERP
      (incl. o menu móvel, Fase 20 — o POS corre em telemóvel), no `LojaPublicaLayout`,
      no `PortalLayout` e na landing/adesão.
- [x] **[obrigatório]** `formatMoeda`, `formatMoedaCompacta`, `formatData`,
      `formatDataRelativa` e `formatInteiro`/`formatMoedaInteira` (acrescentados na Fase
      20, para valores sem casas decimais) passam a ler a língua activa (D7); as 143
      chamadas `toLocale*` e os `MT` concatenados foram substituídos, feature a feature.
- [x] **[obrigatório]** Zod: os schemas passam a mensagens por chave, criados dentro do
      componente com `useMemo(() => criarSchema(t), [t])`.
- [x] **[obrigatório]** Etiquetas de enum (`ETIQUETA_ESTADO_PEDIDO`,
      `ETIQUETA_METODO_PAGAMENTO` e as restantes, em todas as features) passam a chaves.
- [x] **[obrigatório, Fase 2–3]** Extracção por feature, com `copywriting.ts` substituído
      pelo namespace `site` (Fase 2C) e as 24 áreas do ERP + POS (Fase 3).
- [x] **[obrigatório, com desvio]** Mayra: a língua chega ao backend **sem** envio
      explícito no payload (desvio 5) — o chat de texto já vai com `Accept-Language` no
      `axios`; a voz (WebSocket, sem esse cabeçalho) lê a preferência gravada do
      utilizador do lado do servidor. `detectarIdioma()` continua a servir o
      reconhecimento de voz em tempo real, sem alteração.
- [ ] **[opcional]** Pseudo-língua de teste (`[!! Ţéxţö !!]`) — não feita.

##### 4.4 Transversal

- [x] **[obrigatório]** Testes backend: resolução de língua, filtro de tradução
      (`codigos-de-erro.spec.ts` confirma que todo `codigo`/`mensagemTraduzida` usado
      existe nos dois catálogos), e-mail na língua do cliente/destinatário, cache da
      análise de necessidades separada por língua (R3).
- [x] **[obrigatório]** Testes frontend: paridade de chaves `pt` ↔ `en` em todos os
      namespaces (falha se faltar uma); `formatMoeda`/`formatInteiro` nas duas línguas;
      `mensagemDeErro` sem alterações de comportamento.
- [ ] **[obrigatório]** Lint: proibir texto solto em JSX nas pastas já migradas — **não
      implementada** (Secção 3, backlog).
- [ ] **[obrigatório]** Tradução: revisão do `en` por uma pessoa fluente — **não feita**;
      decisão de 2026-10-01 foi publicar com a tradução de Claude e rever depois
      (Secção 3, backlog).
- [x] **[opcional]** Sem variáveis de ambiente novas.

##### 4.5 Documentação — [obrigatório]

- [x] `Docs/plano_implementacao.md` (duas cópias idênticas): entrada por fase fechada.
- [x] `Docs/TRD.md` (duas cópias): `i18next`, `react-i18next`,
      `i18next-browser-languagedetector`, `nestjs-i18n`.
- [ ] Guia curto para a equipa (neste plano ou no `README`): como criar uma chave, onde
      fica cada namespace, como acrescentar uma língua — **não feito**; este §4.2 e o
      padrão já em código (`gerar-catalogo.js`/`gerar-erros.js`, usados pelas Fases 2–4)
      servem de referência por agora.
- [x] Este plano actualizado a cada desvio, no commit que o introduz.

---

#### 5. Ficheiros afectados

##### `ControleCore_BackEnd`

| Ficheiro | Acção | Porquê |
| --- | --- | --- |
| `prisma/schema.prisma` | alterar | `idioma` em `User`, `ContaCliente`, `UtilizadorFornecedor`; `idiomaPadrao` em `Empresa` |
| `prisma/migrations/<ts>_idioma_utilizadores/migration.sql` | criar | Colunas novas, não destrutiva |
| `src/shared/idiomas.ts` + `idiomas.spec.ts` | criar | Línguas suportadas e ordem de resolução |
| `src/i18n/pt/*.json`, `src/i18n/en/*.json` | criar | Catálogo de mensagens |
| `nest-cli.json` | alterar | Copiar `src/i18n/` para `dist/` |
| `src/app.module.ts` | alterar | Registar `nestjs-i18n` |
| `src/main.ts` | alterar | `exceptionFactory` no `ValidationPipe`; filtro de tradução |
| `src/shared/prisma-excecao.filter.ts` | alterar | Mensagens por chave |
| `src/utils/email.templates.ts`, `src/utils/mailer.service.ts` | alterar | Língua do destinatário |
| `src/modules/commerce/application/services/notificar-cliente-pedido.service.ts` + 4 use-cases | alterar | Notificações na língua do cliente |
| `src/modules/auth/auth.controller.ts` (+ DTO) | alterar | `PATCH eu/idioma`; `idioma` em `GET eu` |
| `src/modules/commerce/conta-cliente.controller.ts` (+ DTO) | alterar | `PATCH eu/idioma`; `idioma` em `GET eu` |
| `src/modules/b2b/portal-fornecedor.controller.ts` (+ DTO de perfil) | alterar | `idioma` no `PATCH perfil` |
| `src/modules/ai-copilot/application/services/ai-copilot-prompt.service.ts` | alterar | Língua preferida no prompt |
| `src/modules/necessidade/.../analisar-necessidades-mayra.use-case.ts`, `src/modules/inventory/.../analisar-excecao-mayra.use-case.ts` | alterar | Língua da resposta e da cache |
| `src/modules/ai-copilot/infrastructure/gateways/ai-copilot-voice.gateway.ts` | alterar | `voice_error` por chave |
| `src/modules/**` (excepções) | alterar | Fase 4, por módulo |
| `package.json` | alterar | `nestjs-i18n` |

##### `ControleCore_FrontEnd`

| Ficheiro | Acção | Porquê |
| --- | --- | --- |
| `package.json` | alterar | `i18next`, `react-i18next`, `i18next-browser-languagedetector` |
| `src/i18n/index.ts`, `src/i18n/tipos.d.ts` | criar | Configuração e chaves tipadas |
| `src/locales/pt/*.json`, `src/locales/en/*.json` | criar | Textos por namespace |
| `src/main.tsx`, `index.html` | alterar | Inicialização; `lang` dinâmico |
| `src/shared/config/axios.ts` | alterar | `Accept-Language` |
| `src/shared/utils/formatMoeda.ts`, `formatData.ts` | alterar | Língua activa |
| `src/shared/ui/SelectorIdioma.tsx` | criar | Selector reutilizado em 4 sítios |
| `src/app/layout/Header.tsx`, layouts da loja e do portal | alterar | Selector |
| `src/features/auth/types/index.ts`, `useAuthStore.ts`, `useContaClienteStore.ts`, `usePortalStore.ts` | alterar | `idioma` do utilizador |
| `src/shared/constants/copywriting.ts` | alterar | Primeira extracção (já centralizado) |
| `src/features/compra-facil/api/pedidos.api.ts` e restantes mapas de etiquetas | alterar | Etiquetas por chave |
| 6 ficheiros com schemas Zod (`auth/pages/*`, `EmpresaDialog`, `ProductFormModal`, `UserDialog`) | alterar | Mensagens por chave |
| `src/features/ai-copilot/api/*`, `hooks/useGeminiVoice.ts` | alterar | Enviar a língua ao backend |
| `src/features/**/*.tsx` (176 ficheiros) | alterar | Extracção de textos, Fases 2–3 |

---

#### 6. Assunções

1. **Línguas da v1: português (`pt`, grafia europeia, como hoje) e inglês (`en`).** As
   línguas nacionais (changana, macua, sena…) ficam para depois; a estrutura aceita-as
   sem alterações. Ver pergunta 1.
2. **O português continua a ser a língua em que a equipa escreve o código e as chaves.**
   Os identificadores das chaves são em português (`checkout.confirmar_pedido`), seguindo
   a Secção 2 do `CLAUDE.md`.
3. **O recibo de venda fica em português**, por ser documento fiscal (D9). Confirmar com
   a contabilidade antes da Fase 2.
4. **A tradução para inglês é feita ou revista por uma pessoa fluente**, não só por
   tradução automática.
5. **A Mayra continua a detectar a língua pelo que o utilizador escreve ou diz**; a
   preferência só decide a língua por defeito.
6. **Os textos das campanhas do CRM continuam a ser escritos por quem cria a campanha**,
   na língua que escolher. O sistema não os traduz.

---

#### 7. Perguntas em aberto

Nenhuma bloqueante. Decididas pelo Product Owner em **2026-09-29**:

1. **Que línguas → português e inglês** na v1.
2. **Por onde começar → Compra Fácil e portal do fornecedor** (superfícies públicas).
   O ERP e o POS ficam para a Fase 3.
3. **A infraestrutura entra antes da entrega ao domicílio → sim.** Todo o código da
   entrega (§4.1) usa chaves de tradução desde o início.

**Não bloqueantes:** tudo o que está na §6.

---

#### 8. Ordem de execução e verificação

| Fase | Conteúdo | Tamanho aproximado | Depende de |
| --- | --- | --- | --- |
| **0 — Decidir** | Perguntas 1–3; revisor de inglês identificado | — | — |
| **1 — Infraestrutura** | Migração; `idiomas.ts`; `nestjs-i18n` + filtro + `ValidationPipe`; `i18next`; `Accept-Language`; selector; formatadores; endpoints de preferência; testes de paridade e de resolução | 1–2 semanas | 0 |
| **2 — Superfícies públicas** | `copywriting.ts`; Compra Fácil (26 ficheiros); mercado; portal do fornecedor (14); e-mails e notificações ao cliente; erros de `commerce`, `b2b` e `auth` | 2–3 semanas | 1 |
| **3 — ERP e POS** | Extracção por feature: POS (`vendas`) primeiro, por correr em telemóvel; depois `stock`, `compras`, `necessidades`, `crm`, `hr`, `financeiro` e as restantes. Os ecrãs da entrega ao domicílio entram aqui se tiverem sido feitos antes da Fase 1 | 4–6 semanas | 1 |
| **4 — Mensagens do servidor e Mayra** | Excepções dos módulos restantes; língua preferida no prompt da Mayra; cache por língua | 2–3 semanas, em paralelo com a 3 | 1 |

A Fase 2 e a 3 podem correr em paralelo com pessoas diferentes; a 4 também.

**Como verificar no fim de cada fase:**

```bash
cd C:/Documentos/SRG/ControlCore/ControleCore_BackEnd && npm run lint && npm run build && npm test
cd C:/Documentos/SRG/ControlCore/ControleCore_FrontEnd && npm run lint && npm run build && npm test
```

1. Browser em inglês, sem sessão: a landing e a loja abrem em inglês; mudar para
   português no selector e recarregar → continua em português.
2. Entrar como funcionário, mudar para inglês, sair e voltar a entrar noutro browser →
   abre em inglês (a preferência vem do servidor).
3. Provocar um erro de validação num formulário → mensagem na língua activa, sem
   `lojaIdshould not be empty`.
4. Cliente com a conta em inglês faz um pedido; um gestor em português confirma → o
   e-mail do cliente chega em inglês.
5. Valores em MZN nas duas línguas: `1 234,50 MT` / `MT 1,234.50`; datas no formato de
   cada língua.
6. POS e checkout num telemóvel de 360 px, nas duas línguas: nenhum botão partido.
7. Mayra: utilizador com preferência inglês → saudação e análise de necessidades em
   inglês; outro em português na mesma loja → a análise dele em português (R3).

**Notas de deploy:**

- A migração corre no arranque do contentor e não é destrutiva.
- Sem variáveis de ambiente novas.
- Backend primeiro, frontend depois: o frontend passa a ler `idioma` de `/auth/eu`.
- Confirmar que `src/i18n/` foi copiado para `dist/` na imagem — sem isso o backend
  arranca, mas todas as traduções caem no recurso em português.

---

### 4.3 Promoções com risco de stock (Compra Fácil)

Implementado em 2026-10-03 (Fase 21), a pedido directo do utilizador — sem passar
por «Fase em curso», por ser menor que a Entrega ao Domicílio ou o Multilínguas e
não exigir fases sequenciais.

**O que é:** desconto por período num produto ou numa categoria inteira do Compra
Fácil, com uma avaliação de risco de rutura de stock antes de a promoção ser
lançada — nunca bloqueante, só informativa (mesmo princípio de `saude-stock.ts`:
este sistema informa, não decide por quem lança a promoção).

**Dados** (`prisma/schema.prisma`): `enum TipoPromocao { PRODUTO, CATEGORIA }`;
`model Promocao` (`empresaId`, `nome`, `tipo`, `produtoId?`, `categoriaId?`,
`percentualDesconto` 1–90, `dataInicio`, `dataFim`, `isActive`, `criadoPorId?`).
Migração `20261003040000_promocoes`. O preço com desconto **nunca é persistido**
— calcula-se sempre na leitura, para a promoção acabar sozinha em `dataFim` sem
ser preciso repor nada.

**A heurística do risco** (`src/modules/promocao/domain/risco-stock-promocao.ts`,
testado sem I/O): sem dados históricos de elasticidade de preço reais — nenhuma
promoção tinha corrido ainda —, assume-se uma elasticidade de 1.5: cada 10% de
desconto sobe a procura esperada 15% sobre a média de vendas dos últimos 30 dias.
É uma estimativa declarada, não uma previsão; `SEM_DADOS` é devolvido em vez de
um número quando não há histórico de vendas. Classifica `BAIXO`/`MEDIO`/`ALTO`
comparando a cobertura do stock disponível com a duração da promoção.

**O desconto é real, não só visual** — o mesmo `PrecoPromocionalService`
(`src/modules/promocao/application/services/`) é chamado por
`CatalogoPublicoService` (o que o cliente vê) e por `CriarPedidoUseCase` (o que o
cliente paga no checkout). Prioridade: uma promoção directa no produto vale mais
do que uma da sua categoria. Sem isto, uma promoção seria decorativa — o
catálogo mostraria um preço que o checkout não cobraria.

**Tool da MAYRA** `assess_promotion_stock_risk`
(`src/modules/ai-copilot/infrastructure/tools/crm/`): avalia uma promoção
hipotética por nome de produto ou categoria, antes de ela existir — não cria
nada, só informa.

**Permissões:** `promocao.ver`/`promocao.gerir`, só ligadas ao perfil de sistema
`Gestor` (migração `20261003050000_promocao_permissoes`) — decidir um desconto de
preço é decisão de gestão, ao contrário da fila de pedidos, que o Caixa também
opera.

**Frontend:** página `/promocoes` — criar (com o risco mostrado antes de
confirmar, nunca bloqueando), listar, cancelar. Preço promocional riscado + badge
de desconto no detalhe do produto do Compra Fácil (`ProdutoDetalhePage`).

**Fica por fazer:** a MAYRA *recomendar* por iniciativa própria que produtos
promover (`CRM, recomendação por regras` no backlog) — este plano cobre só a
*avaliação* de uma promoção já decidida por uma pessoa.

### 4.4 Conta de cliente única e registo da procura online (Compra Fácil)

- **Data:** 2026-10-09 · **Estado:** rascunho — **não implementar antes da aprovação do utilizador**
- **Âmbito:** fullstack · **Repositórios:** `ControleCore_BackEnd`, `ControleCore_FrontEnd`
- **Ordem combinada:** aprovar → implementar → retomar o ensaio da entrega (SHOPRITE Central).

#### 1. Objectivo

Duas coisas que se alimentam uma à outra:

1. **Comprar em qualquer loja.** O cliente não pertence a uma loja nem a uma empresa. Procura, compara (distância,
   preço, histórico) e compra onde quiser, com **uma só conta**. O histórico de lojas onde já comprou é só uma lista.
2. **Registar toda a procura online**, de todas as lojas e empresas, com o máximo de detalhe útil: que produtos se
   pedem, com que frequência, **de que zonas** se pede, para onde se entrega, a que horas. É o activo que, mais tarde,
   permitirá dizer a uma loja «a sua promoção interessa a estas zonas e a este tipo de cliente» — a base do futuro
   **tráfego pago** (promoções patrocinadas). Este plano **só prepara os dados**; a publicidade em si é outro plano.

#### 2. O que existe hoje (verificado no código, 2026-10-09)

| Facto | Onde | Consequência |
| --- | --- | --- |
| `ContaCliente` tem `empresaId` e `clienteId @unique`; `Cliente` é o registo de CRM **de uma empresa** | `prisma/schema.prisma` | a conta é presa a uma empresa |
| O token `tokenCliente` leva `empresaId` e o guarda compara-o com o registo | `commerce/infrastructure/auth/cliente-token.ts`, `conta-cliente.guard.ts` | idem |
| `CriarPedidoUseCase` e `CotarEntregaUseCase` recusam loja de outra empresa (403 `commerce.conta_de_outra_empresa`, Fase 34) | `commerce/application/use-cases/criar-pedido.use-case.ts`, `entrega/.../cotar-entrega.use-case.ts` | a Fase 34 só **explicou** o problema |
| Registo e entrada pedem `lojaId` para descobrir a empresa; o mesmo e-mail pode ter contas separadas | `registar-conta-cliente.use-case.ts`, `autenticar-conta-cliente.use-case.ts` | duplicação de contas |
| `EnderecoCliente` e `FavoritoCliente` são do `Cliente` (empresa) | schema | moradas e favoritos presos |
| `ClienteEvento` (timeline do CRM) é **por empresa** e exige `clienteId`; o enum `TipoEventoCliente` já reserva `PRODUTO_VISTO`, `PRODUTO_PESQUISADO`, `CARRINHO_*`, `CHECKOUT_INICIADO` **sem emissor** | schema, `crm/events/application/cliente-evento.listener.ts` | só `COMPRA_ECOMMERCE` é registado, e só quando a **venda** se conclui; não há registo de procura, de visitantes anónimos nem de geografia |
| `Pedido` guarda `enderecoId`, mas a morada pode ser **editada depois**; `EntregaPedido` congela o destino só no despacho | schema | sem destino imutável por pedido |
| Existe `GET /relatorios/dashboard/sistema` (`SUPER_ADMIN_ONLY`) | `dashboard/dashboard.controller.ts` | ponto natural para a visão macro |

#### 3. Requisito interpretado

Separar **identidade** de **relação comercial**, e acrescentar uma camada de **factos de procura** própria da plataforma
(não do CRM de nenhuma empresa). Interpretação que diverge do literal em dois pontos: (a) o pedido fala em «registar tudo»;
aqui separa-se o que é **transaccional** (pedidos — registado sempre) do que é **comportamento de navegação**
(pesquisa, vistas — anónimo, e só ligado à pessoa com consentimento); (b) a localização é guardada **em grelha de ~1 km**
e por bairro/cidade, nunca as coordenadas exactas, para a análise não identificar uma casa.

##### Decisões já tomadas pelo utilizador (2026-10-09)

| # | Pergunta | Decisão |
| --- | --- | --- |
| 1 | Mesmo e-mail com senhas diferentes em empresas diferentes | Fica a senha da conta **usada mais recentemente**; nas outras a senha antiga deixa de valer (usam «esqueci a senha») |
| 2 | Moradas | São da **conta**: cadastra-se uma vez e vale em qualquer loja |
| 3 | O que a empresa passa a ver | **Aviso no checkout**, com aceitação, na primeira compra de cada empresa: «esta loja recebe o seu nome, telefone e e-mail» |

##### Actores e permissões

| Actor | O que pode |
| --- | --- |
| Cliente | Uma conta, comprar em qualquer loja, gerir as suas moradas, ver os pedidos de **todas** as lojas |
| Gestor da empresa | Ver a **procura das suas lojas** (nova permissão `VER_PROCURA_ONLINE`); nunca a de outras empresas |
| Super Admin | Ver a procura **de toda a plataforma** (macro), em `relatorios/…/sistema` |
| Visitante anónimo | Gera eventos de navegação anónimos (sem identificação) |

##### Regras de negócio

1. Uma `ContaCliente` global; um `Cliente` (CRM) por empresa, criado na **primeira compra** nessa empresa e ligado à conta.
2. A empresa de um pedido deduz-se da **loja** e nunca do token. É a regra «toda a consulta filtra por `empresaId`», com a
   fonte do `empresaId` trocada — o ponto onde um erro vazaria dados entre empresas.
3. Pontos, crédito, histórico e consentimentos continuam **por empresa**; o consentimento de marketing nunca se herda.
4. Cada pedido criado gera um facto imutável com o destino **copiado** (morada, bairro, cidade, província, célula de
   ~1 km, distância à loja, taxa) — editar a morada depois não reescreve o histórico.
5. Eventos de navegação são anónimos por omissão (id de sessão). Só se ligam à conta com consentimento explícito de
   personalização (desligado por omissão).
6. Nenhuma vista mostra coordenadas exactas. Qualquer agregado **partilhado fora da empresa dona** (benchmarks, públicos
   para anúncios) só mostra uma célula com pelo menos 5 pedidos.

##### Fora de âmbito

- O produto de **tráfego pago** (escolher público, cobrar, mostrar patrocinados) — este plano só garante os dados.
- *Benchmarks* para as empresas («a sua zona pede X») — decisão futura, exige regras de partilha.
- Recomendações automáticas da Mayra a partir destes dados.

#### 4. Análise técnica

##### Impacto

| Camada | Criar | Alterar |
| --- | --- | --- |
| Dados | `ContaClienteEmpresa` (liga conta↔`Cliente` por empresa, único por `(contaClienteId, empresaId)`); `ProcuraOnlineEvento` + enum `TipoProcuraOnline`; `EnderecoConta` (ou `EnderecoCliente` com `contaClienteId`) | `ContaCliente.empresaId` deixa de ser obrigatório; `ContaCliente.clienteId` deixa de ser único |
| Backend | `ResolverClienteDaEmpresaService`; `RegistarProcuraService` (ouvinte, engole erros como `cliente-evento.listener.ts`); `TelemetriaController` (`POST /commerce/telemetria`, `@Public()` deliberado); casos de uso de consulta (`procura-online`) | guarda e token; `registar/autenticar/entrar-com-google`; `criar-pedido`; `cotar-entrega`; `enderecos-cliente`; `listar-favoritos`; `listar-lojas-compradas`; `dashboard.controller.ts` |
| Frontend | `useTelemetria`; página «Procura» na gestão; aviso de partilha no checkout; aviso de consentimento | `useContaClienteStore`, `conta.api.ts`, `CheckoutPage`, registo/entrada, «os meus pedidos», favoritos |
| Permissões | `VER_PROCURA_ONLINE` (+ migração a ligar aos perfis e ao `seed.ts`, como as da entrega) | — |

##### Decisões de arquitectura

| Decisão | Alternativa descartada | Porquê |
| --- | --- | --- |
| Tabela própria `procura_online_eventos`, da plataforma | Reutilizar `ClienteEvento` | `ClienteEvento` é CRM **de uma empresa** e exige `clienteId`; a análise é entre empresas e inclui visitantes anónimos. Misturar apagaria quem é dono e quem vê o quê |
| Grelha de ~1 km (lat/lng a 2 casas) + bairro/cidade/província | Guardar coordenadas exactas | Privacidade: a zona chega para marketing e não identifica uma casa |
| Consultas directas por `GROUP BY` sobre os eventos, com índices | Tabela de agregados diários logo à partida | Com o volume actual chega; acrescenta-se `procura_online_diaria` quando for lento (opcional na Fase 4) |
| Facto de pedido emitido por ouvinte, **sem bloquear** o pedido | Gravar dentro da transacção do pedido | Uma falha de analítica nunca pode impedir uma venda; mesma regra do ouvinte do CRM |
| Navegação anónima por omissão; ligação à conta só com consentimento | Ligar sempre ao cliente autenticado | Menor risco legal e de confiança; os pedidos (transaccionais) ficam sempre ligados |
| `ClienteEvento` mantém-se como timeline do CRM | Remover | Cada empresa continua a ver só o seu cliente |

##### Riscos

| Risco | Impacto | Mitigação |
| --- | --- | --- |
| `empresaId` passa a vir da loja: um erro vaza dados entre empresas | **Alto** | `ResolverClienteDaEmpresaService` único; testes de **isolamento** (empresa A nunca lê cliente, pontos ou pedidos da B) |
| Privacidade: a empresa nova passa a ver nome, telefone e e-mail | **Alto** | Aviso com aceitação no checkout; consentimento de marketing nunca herdado |
| Reconciliação de contas com o mesmo e-mail | Médio | Migração aditiva testada numa branch do Neon com cópia dos dados; `backup-` antes; respeitar `ClienteIdentidade` única por `(empresaId, tipo, valor)` e `ClienteFusao` |
| Telemetria pública abusada (spam de eventos) | Médio | Lista fechada de tipos, limite de pedidos por IP, tamanho máximo do lote, nada de dados pessoais no corpo |
| Enquadramento legal da protecção de dados | **Alto** (só a telemetria) | Pergunta em aberto 1: validar **antes** de a telemetria ir a produção |
| Crescimento da tabela de eventos | Médio | Índices por `(lojaId, ocorridoEm)` e `(produtoId, ocorridoEm)`; retenção a decidir (pergunta 3) |

#### 5. Plano de implementação

##### Fase 0 — Dados (aditiva) **[obrigatório]** — ✅ feita em 2026-10-09 (Fase 35)

- [x] `ContaClienteEmpresa(id, contaClienteId, empresaId, clienteId, createdAt)`, únicos `(contaClienteId, empresaId)` e `clienteId`;
      *backfill* a partir das `ContaCliente` actuais (cada uma passa a ter uma linha).
- [x] ~~`ContaCliente.empresaId` opcional, `clienteId` deixa de ser único~~ — **passou para a Fase 1** (só faz sentido quando o código deixar de os exigir). `googleId` mantém-se único (já é global).
- [x] Moradas da conta: `EnderecoCliente.contaClienteId` (preenchido por *backfill* via `Cliente.contaCliente`).
- [x] `ProcuraOnlineEvento`: `id`, `ocorridoEm`, `tipo`, `empresaId?`, `lojaId?`, `produtoId?`, `categoriaId?`,
      `contaClienteId?`, `sessaoId?`, `pedidoId?`, `termo?`, `quantidade?`, `valor?` (Decimal), `tipoEntrega?`,
      `metodoPagamento?`, `provincia?`, `cidade?`, `bairro?`, `celula?` (ex. `-25.97:32.58`), `distanciaKm?`, `taxa?`,
      `chaveOrigem?`; único `(chaveOrigem, tipo)` (idempotência, como `ClienteEvento`); índices por loja, produto, célula, tempo.
      `TipoProcuraOnline`: `PESQUISA`, `PRODUTO_VISTO`, `CARRINHO_ADICIONADO`, `CARRINHO_REMOVIDO`, `CHECKOUT_INICIADO`,
      `PEDIDO_CRIADO`, `PEDIDO_ITEM` (acrescentado: uma linha por produto do pedido), `PEDIDO_CONCLUIDO`, `PEDIDO_CANCELADO`.
- [x] *Backfill* dos pedidos existentes como `PEDIDO_CRIADO` (`chaveOrigem = pedido:<id>`) e `PEDIDO_ITEM` (`pedido-item:<id>`), geografia a partir da morada actual
      (aproximada: pode ter sido editada) e da loja.
- [x] Migração aditiva, verificada com `prisma migrate diff`; **branch de segurança no Neon antes** de correr.
- [x] Permissão `VER_PROCURA_ONLINE` (migração + `seed.ts`).

##### Fase 1 — Backend: conta única **[obrigatório]** — ✅ feita em 2026-10-09 (Fase 36)

- [x] Guarda e token sem `empresaId` (só a conta); os tokens antigos continuam válidos (o campo extra é ignorado).
- [x] `ClienteDaEmpresaService` (nome final; o plano dizia `ResolverClienteDaEmpresaService`): devolve ou cria, na primeira compra, o
      `Cliente` da empresa da loja, ligando por e-mail ao de balcão. Usado por criar pedido; as listas de pedidos e de
      lojas compradas filtram pela conta, e os favoritos usam `todosOsClientes`.
- [x] `criar-pedido`/`cotar-entrega` deixam de recusar loja de outra empresa; **removidos** o 403 `commerce.conta_de_outra_empresa`, a sua
      função, o seu teste e a chave de `erros.json`.
- [x] Registo/entrada/Google: procura global; `lojaId` já não escolhe a empresa. Contas repetidas: vale a mais recente (decisão 1).
- [x] Aceitação da partilha: `aceitaPartilhaDados` no pedido (409 se faltar) e `GET /commerce/conta/partilha/:lojaId`; grava-se como
      `ClienteConsentimento` transaccional com `origem = COMPRA_FACIL_PRIMEIRA_COMPRA`.
- [x] ~~Relaxar `ContaCliente.empresaId/clienteId`~~ — **cancelado**: a conta guarda a empresa e o `Cliente` «de origem», que servem às
      moradas e aos favoritos. Sem migração.

##### Fase 2 — Frontend: conta única **[obrigatório]** — ✅ feita em 2026-10-09 (Fase 37), a confirmar no browser

- [x] Remover o aviso âmbar da Fase 34. (O checkout nunca dependeu do `lojaId` para a sessão — só do carrinho.)
- [x] Cartão de partilha + caixa de aceitação na primeira compra de cada empresa (consulta `GET /commerce/conta/partilha/:lojaId`).
- [x] «Os meus pedidos» juntam todas as lojas e cada um abre na sua; favoritos filtrados pela loja (`?lojaId=`, acrescentado no backend);
      moradas da conta (já eram, no servidor); «lojas onde comprei» já vinha de todas as empresas.
- [x] Textos pt/en no namespace `loja`, com paridade.
- [ ] «Os meus favoritos» global (todas as lojas) — **fica para a Fase 5** (descoberta).

##### Fase 3 — Registo da procura **[obrigatório para os pedidos; telemetria condicionada à pergunta 1]** — ✅ feita em 2026-10-10 (Fase 38)

- [x] `RegistarProcuraService` (módulo `procura`) ouve um evento próprio, `procura.pedido_criado`, emitido por `criar-pedido` **depois** da transacção, e
      grava `PEDIDO_CRIADO` + `PEDIDO_ITEM` com o destino congelado, a distância e a taxa. **Desvio:** não ouve `COMMERCE_PEDIDO_RESERVADO` (o payload
      não leva o id do pedido); engole os erros — nunca derruba o pedido.
- [x] **Desvio:** o **desfecho** (`PEDIDO_CONCLUIDO`/`PEDIDO_CANCELADO`) não se emite em cada caminho — há seis; deriva-se do estado do pedido por um
      varrimento de 10 em 10 minutos (`SincronizarProcuraTask`), que é também a rede de segurança da criação e o *backfill* dos pedidos desde a Fase 0.
- [x] `POST /commerce/telemetria` (`@Public()`): lote de até 20 eventos, tipos em lista fechada, `sessaoId` UUID, termo até 80 caracteres, limite de
      60 pedidos por minuto por IP; **desligado por omissão** (`TELEMETRIA_PROCURA_ACTIVA`).
- [x] Frontend `telemetria.ts` (**desvio:** `fetch` com `keepalive` e não `sendBeacon` — o corpo é JSON com cabeçalho; `sessaoId` em `sessionStorage`; falha
      silenciosa); ligado a pesquisa, produto, carrinho e checkout; **desligado por omissão** (`VITE_TELEMETRIA_PROCURA`).
- [ ] Consentimento de personalização (ligar a navegação a uma pessoa) — **não feito**: exige a resposta à pergunta 1 e fica fora de âmbito até lá.

##### Fase 4 — Painéis **[obrigatório a vista por empresa; macro opcional]** — ✅ feita em 2026-10-10 (Fase 39), a confirmar no browser

- [x] `GET /procura-online` (**desvio:** não `/commerce/procura`) com `VER_PROCURA_ONLINE`, **sempre** filtrado pelo `empresaId` do token: produtos mais
      pedidos e frequência (pedidos/semana), zonas e bairros que mais pedem, distância média de entrega, horas e dias de pico, ticket médio.
- [x] Página «Procura online» na gestão, com carregamento, erro, vazio e sucesso (filtros: período e loja).
- [x] `GET /relatorios/procura-online/sistema` (`SUPER_ADMIN_ONLY`): a mesma visão **entre empresas**, com quebra por empresa e loja; página própria.
- [ ] **[opcional]** tabela de agregados diários — **não feita**: com o volume actual as consultas directas chegam.

##### Fase 5 — Descoberta de lojas **[plano próprio]**

Pesquisa de produtos entre lojas, ordenar e filtrar por distância (a partir da morada), preço e «já comprei aqui».

#### 6. Ficheiros afectados (verificados)

| Repositório | Ficheiro | Acção |
| --- | --- | --- |
| BE | `prisma/schema.prisma` + migração nova | criar modelos, alterar `ContaCliente`/`EnderecoCliente` |
| BE | `commerce/infrastructure/auth/{cliente-token,conta-cliente.guard}.ts` | alterar |
| BE | `commerce/application/use-cases/{registar-conta-cliente,autenticar-conta-cliente,entrar-com-google,criar-pedido,enderecos-cliente.use-cases,listar-favoritos,listar-lojas-compradas}.ts` | alterar |
| BE | `entrega/application/use-cases/cotar-entrega.use-case.ts`, `commerce/domain/conta-de-outra-empresa.ts` | alterar / **apagar** |
| BE | `commerce/application/services/resolver-cliente-da-empresa.service.ts`, `registar-procura.service.ts`, `telemetria.controller.ts`, DTOs, casos de uso de consulta | criar |
| BE | `dashboard/dashboard.controller.ts` | alterar |
| FE | `features/compra-facil/{store/useContaClienteStore.ts,api/conta.api.ts,pages/CheckoutPage.tsx}` e páginas de registo/entrada, pedidos, favoritos | alterar |
| FE | `features/compra-facil/hooks/useTelemetria.ts`; página «Procura» (`features/` da gestão); `locales/{pt,en}/*.json` | criar / alterar |
| Docs | `plano_implementacao.md` e `TRD.md` (os dois repos) | actualizar por fase |

#### 7. Assunções

1. Existem poucas contas reais (sobretudo de teste): a reconciliação por «a senha mais recente» é aceitável sem aviso prévio.
2. O Super Admin é o único a ver dados entre empresas; as empresas só veem os seus.
3. A célula de ~1 km (lat/lng a 2 casas) chega para o marketing de zona.
4. Pedidos de **levantamento** não têm destino: a geografia vem da morada predefinida da conta, se existir; senão fica vazia.
5. A telemetria usa só `sessaoId` anónimo até haver consentimento de personalização.
6. O volume actual dispensa agregados pré-calculados.

#### 8. Perguntas em aberto

1. **Bloqueante só para a telemetria de navegação (Fase 3, parte 2):** o enquadramento legal da protecção de dados em
   Moçambique e o texto do consentimento. Os **pedidos** (transaccionais) não dependem disto. Sem resposta, a telemetria
   fica por ligar e o resto avança.
2. **Retenção:** quanto tempo guardar os eventos brutos? Proposta: 24 meses brutos e agregados indefinidamente.
3. **Benchmarks para as empresas:** querem ver a procura da sua zona (anonimizada)? Fica fora deste plano; muda a regra 6.

#### 9. Ordem de execução e verificação

1. Fase 0 (BE, com branch de segurança no Neon) → 2. Fase 1 (BE) → 3. Fase 2 (FE) → 4. Fase 3 (BE depois FE) → 5. Fase 4.
   Cada fase sai em branch própria, backend primeiro, com os documentos actualizados no mesmo commit.

**Como verificar:** (a) uma conta, duas lojas de **empresas diferentes**, dois pedidos, e cada empresa vê só o seu cliente e o seu
pedido; (b) a empresa B não consegue ler nada da A (teste de isolamento); (c) criar um pedido de entrega e ver o facto com
bairro, célula, distância e taxa; (d) editar a morada depois e confirmar que o facto não muda; (e) a página «Procura» mostra
só as lojas da empresa; o dashboard do sistema mostra todas; (f) `npm run build` e `npm test` nos dois repos.

**Notas de deploy:** migração aditiva (branch `backup-` no Neon antes); backend primeiro; sem variáveis novas previstas.

### 4.5 Entrega ao domicílio — Fase 4: a aplicação do estafeta

- **Data:** 2026-10-10 · **Estado:** **aprovado em 2026-10-10** — 4A e 4B feitas (Fases 40 e 41); falta a 4C (teste num telemóvel real)
- **Âmbito:** fullstack · **Repositórios:** `ControleCore_BackEnd`, `ControleCore_FrontEnd`
- **Relação com o §4.1:** detalha e **corrige** a Fase 4 desse plano com o que o código é hoje (a §4.1 foi escrita antes das Fases 22 a 30).

#### 1. Objectivo

Hoje o gestor marca tudo à mão: atribui, e depois clica «recolhida», «em rota» e «entregue» por conta do estafeta. A Fase 4 dá ao
estafeta **a sua própria aplicação, no telemóvel**, para ver as entregas que lhe foram atribuídas e fazer ele próprio os passos — recolher,
iniciar a rota, entregar (registando o que cobrou) e falhar (com o motivo). O gestor passa a ver o estado real em vez de o adivinhar.

#### 2. O que existe hoje (verificado no código, 2026-10-10)

| Facto | Onde | Consequência para a fase |
| --- | --- | --- |
| `OperarEntregaService` já aceita o autor `ESTAFETA` e grava-o no `EventoEntrega` e na auditoria | `entrega/application/services/operar-entrega.service.ts` | as acções do estafeta **reutilizam** este serviço — as regras são as mesmas |
| Mas `transitar` procura a entrega só por `(id, empresaId)`: **não verifica de quem é** | idem, `transitar` | **ponto de segurança central:** um estafeta não pode operar a entrega de outro. Tem de entrar na condição do `updateMany` |
| `Estafeta` tem `codigo` (único), `password` (hash), `estado`, `isActive`, `lojas`, `idioma`, `ultimoLoginEm` e já tem `ultimaLatitude/Longitude/PosicaoEm` | `prisma/schema.prisma` | **sem migração**; a posição é da Fase 5 |
| O login único `POST /auth/entrar` resolve comprador **ou** fornecedor; o resto cai no comprador | `auth/application/use-cases/resolver-entrada.use-case.ts` | o código `E7827` dá «utilizador não existe» — foi o que o utilizador encontrou em 2026-10-08 |
| O `LoginPage` já diz, para um `E####` falhado, que os estafetas ainda não têm aplicação | `features/auth/pages/LoginPage.tsx` | passa a **entrar**; a mensagem sai |
| `JWT_ESTAFETA_SECRET` está no `.env.example` desde a Fase 22 e **nada o lê** | `.env.example` | o `estafeta-token.ts` lê-o e **lança sem ele** (como `cliente-token.ts`); o segredo tem de estar no Fly **antes** do deploy |
| **Não existe nada de PWA**: sem `vite-plugin-pwa`, manifest, service worker nem ícones | `package.json`, `public/`, `index.html` | trabalho novo, **não estimado** no §4.1 |
| Os estados da entrega são `AGUARDA_RECOLHA → ATRIBUIDA → RECOLHIDA → EM_ROTA → ENTREGUE` (e `FALHADA`): **não há «aceite»** | `entrega/domain/entrega-estado.ts` | a US-14 do §4.1 («aceitar, ou voltar à fila») **não cabe** sem mexer na máquina de estados |
| O e-mail de boas-vindas do estafeta diz que **não há** ligação, porque a aplicação não existia | `EmailTemplates.getWelcomeEstafetaTemplate` | passa a levar a ligação |
| A autenticação do cliente (`cliente-token.ts`, `ContaClienteGuard`, `@ContaCliente()`) é o molde: segredo, audience e cookie próprios, confirmação na BD a cada pedido | `commerce/infrastructure/auth/` | copia-se a estrutura |

#### 3. Requisito interpretado

O estafeta entra **no mesmo ecrã de entrada** que todos (código `E####` + a senha que recebeu por e-mail), ganha um cookie próprio de 12 h
e cai numa aplicação de telemóvel com três ecrãs: **as minhas entregas**, **o detalhe de uma entrega** (morada com «abrir no mapa», telefone do
cliente com «ligar», o que cobrar, e os botões do passo seguinte) e **o meu estado** (disponível / indisponível, sair). Tudo o que faz passa
pelo `OperarEntregaService`. Diverge do literal do §4.1 em dois pontos, justificados nas decisões D1 e D2.

##### Actores e permissões

| Actor | O que pode |
| --- | --- |
| **Estafeta** | Só as **suas** entregas: ver, recolher, iniciar rota, entregar, falhar; mudar o seu estado; sair. Não atribui, não devolve, não vê as dos outros nem nada de gestão |
| **Gestor** | Como hoje (atribuir, devolver, acertar). Desactivar um estafeta **tira-lhe o acesso no pedido seguinte** |

O estafeta **não tem perfil nem permissões** do ControlBusiness: é uma identidade própria (D10 do §4.1), como o cliente e o fornecedor.

##### Regras de negócio

1. Um estafeta só opera entregas com `estafetaId` igual ao seu — **na própria condição da escrita**, para uma reatribuição pelo gestor a meio
   não deixar o antigo estafeta marcar a entrega que já não é dele (409).
2. As transições são as de sempre (`TRANSICOES`): entregar sem ter recolhido, por exemplo, é recusado com a mensagem do serviço.
3. `entregar` pede o método de cobrança (e a referência em M-Pesa/e-Mola) e aceita um valor cobrado diferente do previsto — regista-se a diferença, não bloqueia.
4. `falhar` exige um motivo da lista fechada (e nota com «outro»).
5. Uma conta de estafeta **desactivada** deixa de entrar e perde a sessão aberta (o guarda confirma a BD a cada pedido).
6. O código `E####` e a senha são os que o sistema já gera e envia por e-mail; **não há registo nem recuperação de senha** nesta fase (o gestor usa «Repor senha»).

##### Fora de âmbito

- **Aceitar ou recusar** uma atribuição e o regresso à fila por falta de resposta (US-14 do §4.1) — ver D2.
- **Atribuição automática** por proximidade (US-16, já marcada opcional).
- **Posição ao vivo e mapa de rastreio** (Fase 5), incluindo o canal WebSocket.
- **Foto de prova** da entrega (US-15, opcional) — o bucket S3 existe, fica para depois.
- **Fila offline** (acções feitas sem rede, enviadas depois) — ver riscos.
- Webhooks e operadores externos (Fase 6).

#### 4. Análise técnica

##### Impacto

| Camada | Criar | Alterar |
| --- | --- | --- |
| Dados | — (**sem migração**) | — |
| Backend | `estafeta-token.ts`, `EstafetaGuard` + `@Estafeta()`/`GetEstafeta`; `AutenticarEstafetaUseCase`; `estafeta-app.controller.ts` (`/estafeta/…`); casos de uso das minhas entregas | `ResolverEntradaUseCase` (3.º ramo), `auth.controller.ts` (`entrar`, `eu`), `OperarEntregaService` (posse), `email.templates.ts`, `entrega.module.ts` |
| Frontend | `features/estafeta-app/` (layout, ecrãs, store, API, hooks); manifest, ícones, service worker | `LoginPage.tsx` (ramo `ESTAFETA`, sai a mensagem do `E####`), `router/index.tsx`, `vite.config.ts`, `index.html`, locales |
| Permissões | nenhuma (o estafeta não tem perfil) | — |
| Configuração | `JWT_ESTAFETA_EXPIRES_IN`; **segredo no Fly** | `.env.example` |

##### Decisões de arquitectura

| # | Decisão | Alternativa descartada | Porquê |
| --- | --- | --- | --- |
| **D1** | **Login único:** o `E####` entra em `POST /auth/entrar` (3.º ramo, `tipo: 'ESTAFETA'`) e o frontend reencaminha para `/estafeta` | `/estafeta/entrar` com telefone + senha (§4.1, US-13) | O que enviamos por e-mail é o **código**, não o telefone; o telefone só é único **por empresa**, o código é global. E o ecrã único já existe e é onde o estafeta tentou entrar. O ramo por **código** não é ambíguo: o identificador tem de existir na tabela `estafetas` |
| **D2** | **Sem passo «aceitar»** (v1): o gestor atribui e o estafeta executa | Estado `ACEITE` + recusar + regresso à fila (US-14) | A máquina de estados não o tem e o gestor atribui directamente a quem está disponível; acrescentá-lo é uma migração e uma tarefa agendada por uma regra de negócio que ninguém pediu. Se na prática houver recusas, faz-se à parte |
| **D3** | **Reutilizar `OperarEntregaService`** com `autor: ESTAFETA` e acrescentar a **posse** (`estafetaId`) à condição do `updateMany` | Duplicar a lógica nas rotas do estafeta | As duas vias têm de respeitar as mesmas regras; só a posse é nova, e tem de estar **na escrita**, não numa leitura antes dela (corrida com uma reatribuição) |
| **D4** | **Token próprio:** `JWT_ESTAFETA_SECRET`, audience `controlcore-estafeta`, cookie `tokenEstafeta`, 12 h (um turno), sem renovação | Reaproveitar o do cliente ou o do funcionário | Mesma razão do `cliente-token.ts`: um token de estafeta nunca pode ser aceite por um guarda de funcionário. **Lança** se o segredo faltar |
| **D5** | **Cookie *first-party*** pelo `/api/*` do Vercel (já é assim) | Token em `localStorage` ou cabeçalho | Safari/iOS bloqueia cookies de terceiros; é o que o CLAUDE.md manda. Aplica-se a uma PWA instalada |
| **D6** | **PWA com `vite-plugin-pwa`** (nova dependência → TRD): manifest, ícones, *service worker* que guarda só o **casco** da aplicação e **nunca** `/api` | PWA escrita à mão; app nativa | Ecrã inicial, ecrã inteiro e abertura rápida sem loja de aplicações. Cachear a API serviria dados de entregas velhos — pior do que um aviso «sem ligação» |
| **D7** | **Actualização por consulta de 30 s** (`refetchInterval`), como o painel do gestor | WebSocket já | O canal em tempo real é a Fase 5; antes disso, 30 s chega para ver uma entrega nova |
| **D8** | O estafeta vê o **telefone** e o **valor a cobrar** do cliente; nunca o e-mail nem dados da conta | Esconder o telefone | Sem telefone não há como ligar ao cliente à porta; é o mínimo para entregar |

##### Riscos e pontos sensíveis

| Risco | Impacto | Mitigação |
| --- | --- | --- |
| Um estafeta opera ou **lê** a entrega de outro | **Alto** (dinheiro e dados do cliente) | Posse na condição da escrita (D3) e em **toda** a leitura (`WHERE estafetaId`); testes de isolamento entre dois estafetas e entre empresas |
| Token de estafeta aceite por um guarda de funcionário (ou ao contrário) | **Alto** | Segredo, audience e cookie próprios; o guarda lê só o seu cookie; teste que prova a recusa cruzada |
| Telemóvel perdido ou estafeta que sai da empresa | Alto | O guarda confirma `isActive` **a cada pedido**; desactivar corta o acesso de imediato; a senha reposta invalida a antiga |
| Código `E####` igual a um código de funcionário | Médio | O ramo só dispara se o identificador **existe** em `estafetas`; se existir nas duas tabelas, a resposta já é «identificador ambíguo» |
| Tentativas de adivinhar a senha | Médio | O limite de pedidos de `/auth/entrar` já existe; a senha tem 16 hexadecimais |
| *Service worker* a servir uma versão velha da aplicação | Médio | `registerType: 'autoUpdate'`, `index.html` sem cache (já é assim no `vercel.json`), e o *worker* nunca guarda `/api` |
| Sem rede na rua (cobertura em Maputo) | Médio | Aviso claro «sem ligação — a acção não foi enviada», nunca a falhar em silêncio; a fila offline é o que **não** se corta se houver prazo (ver §7) |
| Cobrança registada errada (dinheiro) | Alto | Pede-se o método e, em M-Pesa/e-Mola, a referência; a diferença para o previsto regista-se e vai ao acerto do gestor (Fase 3) |

#### 5. Plano de implementação

##### 4A — Servidor **[obrigatório]** — ✅ feita em 2026-10-10 (Fase 40), por enviar com a 4B

- [x] `entrega/infrastructure/auth/estafeta-token.ts` (cópia estrutural de `commerce/infrastructure/auth/cliente-token.ts`: `COOKIE_ESTAFETA`, `AUDIENCE_ESTAFETA`,
      `segredoEstafeta()` que lança, `validadeEstafeta()` = `JWT_ESTAFETA_EXPIRES_IN` ou 12 h) e `estafeta.guard.ts` (`EstafetaGuard`, `@Estafeta()`,
      `@GetEstafeta()` → `{ estafetaId, empresaId, nome, codigo }`; confirma na BD que existe e está activo).
- [x] `AutenticarEstafetaUseCase`: procura por `codigo` (normalizado a maiúsculas), compara `bcrypt` em **tempo constante** (hash de referência quando
      não existe), recusa inactivo com a **mesma** mensagem de credenciais inválidas, actualiza `ultimoLoginEm`, devolve o token e `{ nome, codigo, idioma }`.
- [x] `ResolverEntradaUseCase`: 3.º ramo — se o identificador existe em `estafetas` → `{ tipo: 'ESTAFETA', sessao }`; ambiguidade com `User`/fornecedor → a
      resposta que já existe. `auth.controller.ts`: `entrar` põe o cookie `tokenEstafeta` (12 h, `httpOnly`, `sameSite: 'lax'`, `secure` em produção); `eu` e
      `sair` cobrem o estafeta.
- [x] `OperarEntregaService`: quando o autor é `ESTAFETA`, a condição do `findFirst` **e** a do `updateMany` levam `estafetaId = autor.id`; sem isso, 404/409.
- [x] `estafeta-app.controller.ts` (`@Controller('estafeta')`, tudo `@Estafeta()`): rotas abaixo; casos de uso `ListarMinhasEntregasUseCase`,
      `ObterMinhaEntregaUseCase` (só as do estafeta; o telefone do cliente e o valor a cobrar, nunca o e-mail), `DefinirEstadoEstafetaUseCase`.
- [x] `email.templates.ts`: o e-mail do estafeta ganha a ligação para `/estafeta` e deixa de dizer que «a aplicação ainda não existe» (pt/en).
- [x] `erros.json` pt/en para os códigos novos (paridade); `.env.example`: `JWT_ESTAFETA_SECRET` (obrigatório, o que acontece se faltar) e `JWT_ESTAFETA_EXPIRES_IN`.

###### Endpoints

| Método | Rota | Entrada | Resposta | Erros | Protecção |
| --- | --- | --- | --- | --- | --- |
| POST | `/auth/entrar` (existente) | `{ identificador, password }` | `{ tipo: 'ESTAFETA', utilizador }` + cookie | 401 | pública, com limite |
| GET | `/estafeta/eu` | — | `{ nome, codigo, estado, idioma, lojas }` | 401 | `@Estafeta()` |
| PATCH | `/estafeta/eu/estado` | `{ estado: 'DISPONIVEL' \| 'INDISPONIVEL' }` | `{ estado }` | 400, 401 | `@Estafeta()` |
| POST | `/estafeta/sair` | — | `{ ok }` | — | `@Estafeta()` |
| GET | `/estafeta/entregas` | `?historico=true` | as minhas, por estado (por fazer primeiro) | 401 | `@Estafeta()` |
| GET | `/estafeta/entregas/:id` | — | detalhe | 404 (**também** se for de outro) | `@Estafeta()` |
| PATCH | `/estafeta/entregas/:id/recolher` | — | `{ id, estado }` | 404, 409 | `@Estafeta()` |
| PATCH | `/estafeta/entregas/:id/iniciar-rota` | — | idem | 404, 409 | `@Estafeta()` |
| PATCH | `/estafeta/entregas/:id/entregar` | `EntregarDto` (existente) | idem | 400, 404, 409 | `@Estafeta()` |
| PATCH | `/estafeta/entregas/:id/falhar` | `FalharEntregaDto` (existente) | idem | 400, 404, 409 | `@Estafeta()` |

##### 4B — A aplicação **[obrigatório]** — ✅ feita em 2026-10-10 (Fase 41), por confirmar num telemóvel

- [x] `vite-plugin-pwa` (`registerType: 'autoUpdate'`, `navigateFallbackDenylist: [/^\/api/]`, **sem** cache de `/api`), `manifest` (nome, `display: 'standalone'`,
      `start_url: '/estafeta'`, cor, ícones 192/512 e *maskable*), `<meta name="theme-color">` e `apple-touch-icon` em `index.html`.
- [x] `features/estafeta-app/`: `api/estafeta.api.ts` (instância **própria** de axios, como `contaApi` — nunca `api` do funcionário, que mandava para `/login` num 401),
      `store/useEstafetaStore.ts` (sessão), `hooks/useMinhasEntregas.ts` (`refetchInterval: 30_000`), `components/EstafetaLayout.tsx` (guarda a sessão contra o servidor e
      redirecciona para `/login`), `pages/MinhasEntregasPage.tsx`, `pages/EntregaPage.tsx`, `components/{AccaoEntrega,EntregarFolha,FalharFolha,EstadoDoEstafeta}.tsx`.
- [x] Telemóvel primeiro: uma mão, alvos de toque grandes, contraste alto, sem tabelas; **«Abrir no mapa»** (ligação `geo:`/Google Maps com as coordenadas do destino) e **«Ligar»** (`tel:`).
- [x] Os quatro estados em cada chamada: carregamento (esqueleto), erro (com «tentar de novo»), vazio («Sem entregas atribuídas») e sucesso; **sem ligação** tem aviso próprio e nunca finge que enviou.
- [x] `LoginPage.tsx`: o ramo `ESTAFETA` navega para `/estafeta`; sai a mensagem do `E####` (e a chave `login.estafeta_sem_aplicacao` de `auth.json`).
- [x] `router/index.tsx`: `/estafeta/*` **fora** do `ProtectedRoute` (como `/loja` e `/fornecedor`), com o `EstafetaLayout`.
- [x] Textos pt/en no namespace novo `estafeta` (língua do `Estafeta.idioma` ou do browser), tipados em `i18n/tipos.d.ts`, com paridade.

##### 4C — Fecho **[obrigatório]**

- [ ] **Teste num telemóvel real**, com um estafeta real: instalar no ecrã inicial, entrar com o código do e-mail, percorrer recolher → rota → entregar com numerário e com M-Pesa, e uma falhada.
- [x] Documentação: entrada na Secção 2, Fase 4 marcada na Secção 3, TRD (a dependência nova, o segredo, as rotas, o cookie), nos dois repositórios. — **feito** (Fase 41)

#### 6. Ficheiros afectados

| Repositório | Ficheiro | Acção |
| --- | --- | --- |
| BE | `src/modules/entrega/infrastructure/auth/{estafeta-token.ts,estafeta.guard.ts}` | criar |
| BE | `src/modules/entrega/application/use-cases/{autenticar-estafeta,minhas-entregas}.use-case(s).ts` + specs | criar |
| BE | `src/modules/entrega/estafeta-app.controller.ts`, `dto/` | criar |
| BE | `src/modules/auth/application/use-cases/resolver-entrada.use-case.ts`, `auth.controller.ts`, `dto/entrar.dto.ts` | alterar |
| BE | `src/modules/entrega/application/services/operar-entrega.service.ts` (+ spec), `entrega.module.ts` | alterar |
| BE | `src/utils/email.templates.ts`, `src/i18n/{pt,en}/erros.json`, `.env.example` | alterar |
| FE | `src/features/estafeta-app/**`, `src/locales/{pt,en}/estafeta.json` | criar |
| FE | `vite.config.ts`, `index.html`, `public/` (ícones), `package.json` (`vite-plugin-pwa`) | alterar / criar |
| FE | `src/features/auth/pages/LoginPage.tsx`, `src/router/index.tsx`, `src/i18n/tipos.d.ts`, `src/locales/{pt,en}/auth.json` | alterar |
| Docs | `plano_implementacao.md` e `TRD.md` (os dois repositórios) | actualizar |

#### 7. Assunções

1. O estafeta entra **só pelo código** `E####` (o telefone não entra: é único por empresa, não globalmente).
2. Uma só sessão por estafeta de cada vez **não** é imposta: um telemóvel perdido resolve-se desactivando ou repondo a senha.
3. Não há renovação do token: ao fim de 12 h entra-se outra vez, no início do turno.
4. O volume é pequeno (dezenas de estafetas): a consulta de 30 s e a lista sem paginação chegam.
5. Os ícones e a cor da aplicação usam a identidade já existente do ControlBusiness (não há desenho novo).
6. **A fila offline não se faz nesta fase.** Se houver prazo, é a primeira coisa a acrescentar (uma entrega marcada sem rede é o pior caso na rua).

#### 8. Perguntas em aberto

Nenhuma **bloqueia** o início; cada resposta muda pouco:

1. **Aceitar/recusar atribuição (D2):** confirmas que a v1 não precisa? Se precisar, é uma migração (estado `ACEITE`) e um regresso à fila — +1 fase.
2. **Foto de prova:** preferes **antes** do teste real (as disputas com clientes resolvem-se com ela) ou depois? É o bucket S3 que já existe; estimo ~2 dias.
3. **Fila offline:** vale o risco de a deixar para depois, sabendo que sem rede o estafeta não consegue marcar a entrega?
4. **O estafeta pode mudar o seu estado** (disponível/indisponível) ou só o gestor? Assumi que **ele** pode.

#### 9. Ordem de execução e verificação

1. **Antes de tudo:** criar o segredo no Fly (`fly secrets set JWT_ESTAFETA_SECRET=…`) — sem ele o backend **não arranca** a ler o módulo.
2. **4A** (backend, branch própria, sem migração) → deploy → **4B** (frontend) → **4C** (teste real). Backend primeiro, como sempre.
3. Cada subfase em branch própria, com plano em «Fase em curso» e documentos no mesmo commit.

**Como verificar:** `npx tsc --noEmit` e `npx jest` (backend); `npx tsc -b`, `npx vitest run`, `npm run build` (frontend). Testes que **têm** de existir: um estafeta nunca lê nem opera a entrega de outro (nem de outra
empresa); o token do estafeta é recusado por um guarda de funcionário e ao contrário; um estafeta desactivado perde a sessão; entregar sem recolher é recusado; uma reatribuição a meio não deixa o antigo estafeta marcar (409).
Manual: o guião da fase 4C, num telemóvel.

**Notas de deploy:** **sem migração.** Variável nova obrigatória no backend (`JWT_ESTAFETA_SECRET`) e opcional (`JWT_ESTAFETA_EXPIRES_IN`); dependência nova no frontend (`vite-plugin-pwa`). Backend primeiro.
Os estafetas já criados mantêm o código e a senha; os que ainda não receberam o e-mail com a ligação usam «Repor senha».

### 4.6 Entrega ao domicílio — Fase 5: o rastreio ao vivo

- **Data:** 2026-10-11 · **Estado:** **aprovado em 2026-10-11** — 5A, 5B e 5C feitas (Fases 42 e 43); falta a 5D (teste real)
- **Âmbito:** fullstack · **Repositórios:** `ControleCore_BackEnd`, `ControleCore_FrontEnd`
- **Relação com o §4.1:** detalha e **corrige** a Fase 5 desse plano (US-17, US-18, US-19 e US-19b) com o que o código é hoje.

#### 1. Objectivo

Quem compra vê **onde vai a entrega** — no mapa, a mexer, com «o estafeta está a caminho» — em vez de só um estado. A loja vê **onde estão os estafetas em rota** no painel de entregas.
Isto reduz as chamadas de «onde está o meu pedido?» e dá ao gestor a imagem real da rua, que hoje adivinha pelos estados.

#### 2. O que existe hoje (verificado no código, 2026-10-11)

| Facto | Onde | Consequência para a fase |
| --- | --- | --- |
| O único gateway do ERP (`EventsGateway`) ocupa o namespace **raiz**, aceita **só** o token de funcionário (`JWT_ACCESS_SECRET`) e mete-o na sala `empresa_<id>` | `src/events/events.gateway.ts` | o cliente e o estafeta **não entram**; o namespace novo não pode tocar na raiz (configura o Engine.IO para todos) |
| O cookie **não chega** ao gateway: a página está na Vercel, a API no Fly, e os `rewrites` não encaminham WebSockets | `useSocket.ts`, `token-do-handshake.ts` | cada tipo de utilizador precisa de um **token de socket pedido por REST** (curto, 15 min) — hoje só o funcionário o tem (`GET /auth/socket-token`) |
| `Estafeta` já tem `ultimaLatitude`, `ultimaLongitude`, `ultimaPosicaoEm` | `prisma/schema.prisma` | **sem migração** |
| `OperarEntregaService` é o único sítio onde o estado muda (gestor e estafeta) | `entrega/application/services/` | é daí que sai o evento «o estado mudou», sem espalhar emissões |
| O comentário do enum diz que a posição «só se emite e se vê» em `EM_ROTA`; a US-18 do §4.1 diz «entre recolher e entregar» | `EstadoEntregaPedido` vs §4.3 | **contradição**: resolvida na D2 (só em rota) |
| `MapaEntrega.tsx` é o único ficheiro que conhece o Leaflet; só suporta um pino, um círculo e a loja | `shared/ui/mapa/` | estende-se (rasto, estafeta, destino, linha) **sem** espalhar o Leaflet |
| O cliente só vê o estado do **pedido**; a entrega e os seus eventos não lhe chegam | `PedidoDetalhePage.tsx`, `pedido.controller.ts` | endpoint novo do cliente para a entrega |
| A PWA do estafeta corre em primeiro plano; o navegador **não** dá geolocalização fiável em segundo plano nem com o ecrã apagado | Fase 4B | limitação real, tratada na D7 e nos riscos |
| A Fly corre **uma** máquina; as salas do socket.io vivem em memória | `fly.toml` | serve hoje; com duas máquinas precisa de um adaptador Redis (risco) |

#### 3. Requisito interpretado

O estafeta, **enquanto uma entrega sua está em rota**, envia a posição do telemóvel de 2,5 em 2,5 segundos (e só se andou mais de ~5 m; parado, a cada 10 s) — ritmo alterado a pedido do utilizador em 11/10/2026, antes 15 s / 25 m. O servidor valida-a, guarda só a **última** (sobrescreve) e
difunde-a por um namespace `/entregas` para **duas** audiências: a loja (todos os estafetas em rota da empresa) e o cliente (só o estafeta do **seu** pedido). Cada mudança de estado de uma entrega também
se difunde, para os ecrãs deixarem de esperar 30 s. Sem WebSocket, tudo degrada para consulta de 30 s. A rota prevista e o tempo estimado são uma subfase à parte (5C), porque dependem de um fornecedor externo por escolher.

##### Actores e permissões

| Actor | O que vê / faz |
| --- | --- |
| **Estafeta** | Emite a **sua** posição, só em rota; vê um aviso claro de que está a ser partilhada e quando pára |
| **Cliente** | Vê a posição **do estafeta do seu pedido**, e só enquanto esse pedido está em rota; nunca a de outro nem a lista de estafetas |
| **Gestor / balcão** (`VER_ENTREGAS`) | Vê os estafetas em rota **da sua empresa** no painel |

##### Regras de negócio

1. A posição só se aceita se o estafeta tem **uma entrega `EM_ROTA`** (D2). Fora disso é ignorada em silêncio.
2. **Nunca se grava o rasto** — só a última posição, sobrescrita (D3). Quando o estafeta fica sem entregas em rota, a última posição **apaga-se** (D9).
3. O servidor **valida** o que o telemóvel manda (D4): intervalo mínimo, coordenadas plausíveis para Moçambique, precisão aceitável e velocidade possível — porque o cliente é um telemóvel e não se confia nele.
4. **Um cliente nunca entra numa sala que não é a do seu pedido.** O servidor verifica a posse (`Pedido.contaClienteId`) antes de o pôr na sala; o cliente não escolhe salas.
5. A posição **não é dado do pedido**: não vai para a procura online nem para a auditoria; o valor de auditoria está nos eventos de estado, que já existem.
6. Sem posição recente (mais de 2 minutos), o cliente vê «sem posição recente», nunca um ponto parado a fingir que é ao vivo.

##### Fora de âmbito

- Rasto **gravado** do percurso (o rasto desenhado no ecrã vive só na memória do browser).
- Atribuição automática por proximidade (opcional, outra fase).
- Rastreio em **segundo plano** nativo (exigiria uma aplicação nativa).
- Notificações *push* («o estafeta chegou») — as mensagens por e-mail/WhatsApp existentes mantêm-se.
- Webhooks e operadores externos (Fase 6).

#### 4. Análise técnica

##### Impacto

| Camada | Criar | Alterar |
| --- | --- | --- |
| Dados | — (**sem migração**) | — |
| Backend | `EntregasGateway` (`/entregas`); tokens de socket (funcionário com `VER_ENTREGAS`, cliente, estafeta); `RegistarPosicaoUseCase` + domínio de validação; endpoint `GET /commerce/pedidos/:id/entrega` do cliente; `ServicoRotas` (5C) | `OperarEntregaService` (emite o evento de estado), `entrega.module.ts`, `commerce.module.ts` |
| Frontend | `useSocket` com namespace; `useEntregasSocket` (loja, cliente, estafeta); `useEmitirPosicao` e aviso na PWA; mapa de entrega do cliente; mapa dos estafetas no painel | `MapaEntrega.tsx` (rasto, estafeta, destino, linha), `PedidoDetalhePage`, `EntregasPage`, `EstafetaLayout`, locales |
| Permissões | nenhuma nova (`VER_ENTREGAS` já existe) | — |
| Configuração | 5C: chave e endereço do fornecedor de rotas | `.env.example`, `fly secrets` (5C) |

##### Decisões de arquitectura

| # | Decisão | Alternativa descartada | Porquê |
| --- | --- | --- | --- |
| **D1** | Namespace novo **`/entregas`**, com **três** tokens de socket pedidos por REST (funcionário: `GET /entregas/socket-token` com `VER_ENTREGAS`; cliente: `GET /commerce/conta/socket-token`; estafeta: `GET /estafeta/socket-token`), cada um assinado com o **seu** segredo e audience, 15 min | Alargar o namespace raiz; ou um token único | O raiz configura o Engine.IO para todos e é só do funcionário; um token único misturaria segredos que existem separados de propósito |
| **D2** | A posição só existe em **`EM_ROTA`** | «Entre recolher e entregar» (§4.1, US-18) | É o que diz o enum; antes de sair da loja a posição não interessa ao cliente e é o estafeta ainda a recolher; e partilha-se menos do que o necessário (privacidade) |
| **D3** | Guarda-se só a **última** posição (sobrescreve); **nada** de rasto na base de dados | Gravar o rasto (~2.900 linhas/dia/estafeta) | O valor de auditoria está nos eventos; um rasto gravado é dado pessoal sem uso. O rasto que o ecrã desenha vive só na memória do browser |
| **D4** | O servidor **valida** cada posição: ≥ 2 s desde a anterior (era 10 s, até ao envio de 2,5 em 2,5 s); latitude -27,5…-10 e longitude 30…41 (Moçambique, com folga); precisão ≤ 100 m; velocidade implícita ≤ 150 km/h; senão ignora | Confiar no telemóvel | Um telemóvel com GPS ruim (ou um cliente malicioso) não pode pôr o estafeta noutra província nem inundar o servidor |
| **D5** | O evento de estado sai do `OperarEntregaService` como evento interno (`EventEmitter2`) e o gateway **ouve-o** | O gateway ser chamado pelo serviço | Mesmo princípio dos ouvintes de procura e de CRM: o serviço não depende do transporte, e uma falha do socket nunca desfaz uma entrega |
| **D6** | **Rota prevista e tempo estimado** (5C) por um `ServicoRotas` atrás de uma interface, chamado **só pelo backend**, com cache e **sem número inventado** quando falha | Chamar o fornecedor do browser; mostrar uma estimativa a olho | A chave não vai para o cliente; cliente e loja partilham um só pedido ao fornecedor; sem serviço o ecrã diz que não sabe, em vez de mentir |
| **D7** | A PWA mantém o ecrã **acordado** durante a rota (**Wake Lock**) e **avisa** que a posição só se envia com a aplicação aberta | Prometer rastreio em segundo plano | Os navegadores param a geolocalização com o ecrã apagado ou a aplicação em segundo plano; prometer o contrário seria falso. É a limitação honesta de uma PWA |
| **D8** | O cliente vê o **primeiro nome** do estafeta e a posição, nunca o telefone nem o código | Mostrar tudo / não mostrar nada | É o que as aplicações de entrega fazem e dá confiança; o resto não é necessário |
| **D9** | Quando o estafeta fica **sem entregas em rota**, a última posição **apaga-se** (`null`) | Deixar a última posição para sempre | Uma posição guardada de quem já não está a trabalhar é vigilância sem fim; apaga-se quando o seu propósito acaba |

##### Riscos e pontos sensíveis

| Risco | Impacto | Mitigação |
| --- | --- | --- |
| Um cliente entra na sala da empresa, ou segue o pedido de outro | **Alto** (dados de toda a gente) | O cliente **não escolhe salas**: o servidor verifica a posse do pedido e só então o junta; testes de isolamento entre dois clientes e entre empresas |
| Um token de socket de um tipo aceite como de outro | **Alto** | Segredo e audience próprios por tipo (e distintos dos do REST); teste de recusa cruzada, como no guarda do estafeta |
| **Vigilância do estafeta** (posição de um trabalhador) | Alto (privacidade) | Só em rota (D2); aviso visível na aplicação enquanto se partilha; apaga-se ao acabar (D9); **sem rasto gravado** (D3); o cliente não vê mais do que o necessário (D8) |
| Posições falsas ou em enxurrada | Médio | Validação e intervalo mínimo no servidor (D4); limite por estafeta |
| A PWA em segundo plano deixa de emitir | **Alto para o produto** | Wake Lock (D7), aviso, e o cliente vê «sem posição recente» (regra 6) em vez de um ponto parado |
| Uma única máquina: as salas do socket.io vivem em memória | Médio | Serve hoje; **antes de escalar para 2 máquinas** é obrigatório o adaptador Redis (assinalar no `fly.toml`) |
| Custo e cota do fornecedor de rotas | Médio | 5C à parte; cache por entrega, recálculo só se o estafeta se desviou ~100 m ou passou ~1 min; sem serviço, sem tempo estimado |
| Socket indisponível (rede, firewall) | Médio | Degrada para consulta de 30 s, como o resto do sistema; nunca um mapa parado sem aviso |

#### 5. Plano de implementação

##### 5A — Servidor **[obrigatório]**

- [x] `entrega/domain/validar-posicao.ts` (puro, testado): coordenadas plausíveis, precisão, intervalo e velocidade implícita (Haversine, já existente em `distancia-haversine.ts`).
- [x] `entrega/infrastructure/socket/entregas-socket-token.ts`: os três tokens de socket (segredo do respectivo tipo, audience `…-socket`, 15 min) e a sua verificação; `EntregasGateway` (`@WebSocketGateway({ namespace: '/entregas' })`, **sem** tocar na raiz): no `handleConnection` extrai o token (`extrairTokenDoHandshake`, já existente), identifica o tipo,
      e junta **só** à sala certa — funcionário → `empresa_<id>`; estafeta → `estafeta_<id>`; cliente → nenhuma até pedir `seguir` com um `pedidoId` cuja posse o servidor confirma → `pedido_<id>`.
- [x] `RegistarPosicaoUseCase`: (evento `posicao` do estafeta) confirma que o estafeta existe/está activo e tem uma entrega `EM_ROTA`; valida (D4); sobrescreve `ultimaLatitude/Longitude/PosicaoEm`; difunde `entrega.posicao` para `empresa_<id>` e para o `pedido_<id>` de cada entrega em rota desse estafeta.
- [x] `OperarEntregaService`: depois da transacção, emite o evento interno `entrega.estado_mudou` (`{ empresaId, entregaId, pedidoId, estado, estafetaId }`); o gateway ouve-o e difunde `entrega.estado` às mesmas salas; quando o estafeta fica sem entregas em rota, **apaga** a última posição (D9). Falhas engolidas e registadas — nunca desfazem a entrega.
- [x] Endpoints de token: `GET /entregas/socket-token` (`VER_ENTREGAS`), `GET /commerce/conta/socket-token` (`@ContaCliente()`), `GET /estafeta/socket-token` (`@Estafeta()`).
- [x] `GET /commerce/pedidos/:id/entrega` (`@ContaCliente()`, **só do próprio pedido**): estado em linguagem de cliente, linha do tempo (hora de cada passo), destino, loja, primeiro nome do estafeta, e — só se `EM_ROTA` e a posição for recente — a posição. Nunca o telefone, o código nem a lista de estafetas.
- [x] `erros.json` pt/en para os códigos novos; testes (secção 5.4). **Sem migração.**

> **Desvio.** O evento interno `entrega.estado_mudou` leva também `lojaId`, `estadoAnterior` (o gateway precisa dele para o painel da loja e a limpeza da posição precisa de saber se o estafeta saiu de `EM_ROTA`).

###### Eventos do socket

| Evento | Sentido | Quem | Conteúdo |
| --- | --- | --- | --- |
| `posicao` | estafeta → servidor | estafeta | `{ latitude, longitude, precisao }` |
| `seguir` | cliente → servidor | cliente | `{ pedidoId }` (o servidor verifica a posse) |
| `entrega.posicao` | servidor → salas | loja, cliente | `{ entregaId, pedidoId, estafetaId, latitude, longitude, em }` (o cliente não recebe `estafetaId`) |
| `entrega.estado` | servidor → salas | loja, cliente, estafeta | `{ entregaId, pedidoId, estado }` |

##### 5B — Os ecrãs **[obrigatório]** — ✅ feita em 2026-10-11 (Fase 43), por confirmar num telemóvel

- [x] `useSocket` passa a aceitar **namespace** e **de onde vem o token** (hoje fixo na raiz e no `/auth/socket-token`); `useEntregasSocket` (três variantes) com **recurso à consulta de 2,5 s** se o socket falhar (era 30 s), e indicador de «ao vivo» / «actualiza a cada 30 s».
- [x] **Estafeta:** `useEmitirPosicao` (`watchPosition`, `throttle` 2,5 s / 5 m (era 15 s / 25 m), **só** com uma entrega em rota, pára quando fecha); **Wake Lock**; aviso permanente «A sua posição está a ser partilhada com o cliente e com a loja» e o consentimento na primeira vez; pedido de permissão de localização com explicação.
- [x] **Cliente:** no `PedidoDetalhePage`, o mapa da entrega em rota (estafeta, destino, loja, **rasto desenhado na memória**) e a linha do tempo em linguagem de cliente («O estafeta está a caminho»); «sem posição recente» quando for o caso.
- [x] **Loja:** no painel de entregas, o mapa com os estafetas em rota, a actualizar pelo socket.
- [x] `MapaEntrega.tsx` estende-se (rasto, marcador do estafeta, destino, linha recta e distância) — **continua a ser o único ficheiro que conhece o Leaflet**.
- [x] Textos pt/en; estados de carregamento, erro, vazio e sem-posição em cada ecrã.

##### 5C — Rota prevista e tempo estimado **[obrigatório]** — ✅ escrita em 2026-10-11 (Fase 43), desligada sem chave

- [x] `ServicoRotas` (interface) + implementação do fornecedor escolhido; chamado só pelo backend; cache em Redis por entrega; recálculo só se o estafeta se desviou ~100 m ou passou ~1 min.
- [x] **Sem serviço, sem número:** se o fornecedor falhar ou a cota acabar, o ecrã mantém o rasto e a linha recta e **não mostra tempo estimado**.
- [x] `.env.example`: chave e endereço do fornecedor, cada uma com o que acontece se faltar (só desliga a rota prevista; não impede o arranque nem o rastreio).

##### 5D — Fecho **[obrigatório]**

- [ ] Teste real: um telemóvel de estafeta em rota, e o do cliente e o do gestor a verem; ecrã apagado (para confirmar a limitação); sem rede; entrega que fecha (a posição apaga-se).
- [x] Documentação (Secção 2, Fase 5 na Secção 3, TRD — namespace, tokens, variáveis, a limitação do segundo plano), nos dois repositórios. — **feito** (Fases 42 e 43)

#### 6. Ficheiros afectados

| Repositório | Ficheiro | Acção |
| --- | --- | --- |
| BE | `src/modules/entrega/domain/validar-posicao.ts` (+ spec) | criar |
| BE | `src/modules/entrega/infrastructure/socket/{entregas.gateway.ts,entregas-socket-token.ts}` (+ specs) | criar |
| BE | `src/modules/entrega/application/use-cases/registar-posicao.use-case.ts`, `acompanhar-entrega.use-case.ts` (+ specs) | criar |
| BE | `src/modules/entrega/application/services/operar-entrega.service.ts`, `entrega.module.ts`, `estafeta-app.controller.ts`, `entrega.controller.ts` | alterar |
| BE | `src/modules/commerce/pedido.controller.ts`, `conta-cliente.controller.ts`, `commerce.module.ts`, `src/i18n/{pt,en}/erros.json`, `.env.example` | alterar |
| FE | `src/shared/hooks/useSocket.ts`, `src/features/estafeta-app/hooks/useEmitirPosicao.ts`, `src/features/entrega-gestao/**`, `src/features/compra-facil/**` | criar / alterar |
| FE | `src/shared/ui/mapa/MapaEntrega.tsx`, `src/locales/{pt,en}/*.json` | alterar |
| Docs | `plano_implementacao.md` e `TRD.md` (os dois repositórios) | actualizar |

#### 7. Assunções

1. As **dezenas** de estafetas e centenas de entregas por dia: uma máquina e as salas em memória chegam; não há fila nem adaptador Redis agora.
2. A precisão dos GPS dos telemóveis em Maputo é de dezenas de metros: o limite de 100 m rejeita só o lixo.
3. O cliente vê o **primeiro nome** do estafeta (D8).
4. O Wake Lock é suportado pelos navegadores dos telemóveis em uso; onde não for, a aplicação avisa que o ecrã tem de ficar ligado.
5. O consentimento do estafeta é um aviso aceite na primeira vez e um indicador permanente; **não** é um contrato de trabalho nem substitui a política da empresa.

#### 8. Perguntas em aberto

1. **O fornecedor de rotas (bloqueia só a 5C):** o plano recomenda o **OpenRouteService** (plano gratuito com chave, mapas do OpenStreetMap); o servidor público de demonstração do OSRM **não serve** para produção. Confirma a escolha, ou queres outro? **Antes de fechar é preciso confirmar a cota e os termos actuais** do fornecedor e orçamentá-la contra as entregas simultâneas esperadas — não os assumi de memória.
2. A **5A, 5B e 5D** não dependem de nada: podem avançar já, e a 5C entra quando houver fornecedor e chave. Preferes **parar a Fase 5 na 5B** (rastreio sem tempo estimado) e decidir a 5C depois de veres o rastreio a funcionar?
3. O estafeta deve poder **desligar a partilha** durante a rota (por exemplo, numa pausa)? Assumi que **não** — a rota é trabalho — mas é uma decisão tua.

#### 9. Ordem de execução e verificação

1. **5A** (backend, branch própria, sem migração) → deploy → **5B** (frontend) → **5D** (teste real) → **5C** quando houver fornecedor.
2. Cada subfase com o plano em «Fase em curso» e os documentos no mesmo commit, como o CLAUDE.md manda.

**Como verificar:** `npx tsc --noEmit` e `npx jest` (backend); `npx tsc -b`, `npx vitest run`, `npm run build` (frontend). Testes que **têm** de existir: um cliente nunca entra na sala da empresa nem segue o pedido de outro; um token de um tipo é
recusado no outro; só se aceita posição com entrega `EM_ROTA`; posições inválidas (longe, rápidas, imprecisas, em enxurrada) são ignoradas; a posição apaga-se ao acabar a rota; o evento de estado só vai às salas certas; o arranque da `AppModule` continua a compilar.
Manual: o guião da 5D.

**Notas de deploy:** **sem migração.** O namespace é novo e **não** toca no raiz. `VITE_SOCKET_URL` já aponta para o Fly (os `rewrites` da Vercel não encaminham WebSockets). Backend primeiro. 5C acrescenta variáveis de ambiente e um segredo no Fly.

---

### 4.7 Notificações dentro da aplicação (cliente, gestão e estafeta)

- **Data:** 2026-10-11 · **Estado:** **aprovado em 2026-10-12** (com as recomendações) — N1 a N3 feitas (Fase 47); falta o teste real em telemóvel (N4)
- **Âmbito:** fullstack · **Repositórios:** `ControleCore_BackEnd`, `ControleCore_FrontEnd`
- **Origem:** pedido do utilizador em 2026-10-11, ao ver o ecrã de Webhooks: «não precisa de uma secção dedicada a isso; qualquer agente envolvido numa transacção online — gestores, quem gere as entregas, o estafeta e, sobretudo, o cliente — tem de ser actualizado **dentro da aplicação** sobre o que está a acontecer, sem sair dela nem receber SMS ou WhatsApp. Embalado, entregue ao estafeta, a caminho, **o estafeta já chegou**: tudo notificado ali mesmo». O sistema é centralizado: não há aplicações externas.

#### 1. O que existe hoje (verificado no código)

| O quê | Estado |
| --- | --- |
| Cliente avisado de uma mudança do pedido | **Só por e-mail** (`NotificarClientePedidoService` → `EnviarMensagemUseCase`, canal EMAIL). Os e-mails do sistema vão para o spam (pendente na Secção 3). Dentro da aplicação, o cliente só vê o estado se abrir o pedido (com consulta ou canal em tempo real, Fases 42–43) |
| Gestão | Um sino no cabeçalho (`Header.tsx`) que mostra **só alertas de reposição** (`useAlertas`). Não há aviso de pedido novo nem de mudança de entrega; o painel de entregas consulta de 30 em 30 s |
| Estafeta | Lista que se refaz de 30 em 30 s. **Não há aviso** de entrega atribuída, reatribuída ou retirada |
| Tabela de notificações | **Não existe** (`prisma/schema.prisma` não tem nenhuma) |
| Canal em tempo real | Existe: namespace `/entregas` (Fase 42), com salas `empresa_<id>`, `estafeta_<id>`, `pedido_<id>`. O cliente só entra em `pedido_<id>` com `seguir` |
| «O estafeta chegou» | **Não existe.** A entrega vai de `EM_ROTA` a `ENTREGUE`; nada marca a chegada |
| Pontos onde o estado muda | `OperarEntregaService` (entrega, já emite `entrega.estado_mudou`), os casos de uso do pedido (já chamam `NotificarClientePedidoService`), `CriarPedidoUseCase` (pedido novo) |

#### 2. Interpretação

Um **centro de notificações** dentro do ControlBusiness, igual para os três tipos de utilizador: cada mudança relevante gera uma notificação **guardada** para quem deve saber, **empurrada em tempo real** se essa pessoa tiver a aplicação aberta, e **visível depois** num sino com contador e numa lista — para quem abre a aplicação mais tarde. O cliente é o destinatário prioritário. O texto não se guarda pronto: guarda-se o tipo e os parâmetros, e o ecrã traduz na língua de quem lê (pt/en).

#### 3. Decisões de arquitectura

| # | Decisão | Alternativa rejeitada | Porquê |
| --- | --- | --- | --- |
| **D1** | Tabela própria `notificacoes`, **uma linha por destinatário** (utilizador, estafeta ou conta de cliente), com `tipo`, `parametros` (JSON), `pedidoId?`, `entregaId?`, `lidaEm?` | Reaproveitar `WebhookEnvio`; guardar a frase pronta | O estado «lida» é de cada pessoa; a frase pronta fixaria a língua de quem disparou, e o cliente pode ler noutra |
| **D2** | O destinatário vem **sempre do token**, nunca de um parâmetro. Três pontos de leitura: `GET /notificacoes` (funcionário), `GET /commerce/conta/notificacoes` (cliente), `GET /estafeta/notificacoes` (estafeta), cada um com `/contagem` e `PATCH /:id/lida` + `/lidas` | Um só endpoint com `?destinatarioId=` | Um endpoint com o destinatário no pedido é uma fuga de dados esperando um erro |
| **D3** | **Criar no mesmo sítio onde o estado já muda**: o `NotificarClientePedidoService` (cliente: confirmado, pronto, expedido, entregue, falhada, cancelado) e um ouvinte do evento interno `entrega.estado_mudou` (gestão, estafeta e os passos da rota do cliente). Depois de gravar, **melhor esforço**: uma falha de notificação nunca desfaz a transição (a regra que o serviço de e-mail já segue) | Gravar a notificação dentro da transacção | Um aviso perdido é aceitável; uma entrega que não fecha por causa de um aviso, não |
| **D4** | **Empurrar por WebSocket** no `/entregas` já existente: o cliente entra automaticamente numa sala `conta_<id>` (o servidor deduz-a do token, o cliente não a escolhe), o funcionário em `utilizador_<id>`, o estafeta já tem `estafeta_<id>`. Evento `notificacao.nova` com o mínimo (id, tipo, parâmetros, instante, ids) | Consulta de 30 s; um canal novo | Reaproveita a autenticação, os tokens e o isolamento já testados; com o canal em baixo, o sino refaz-se por consulta |
| **D5** | **Quem recebe o quê** — tabela na secção 4. A gestão recebe por **permissão** (`VER_ENTREGAS` para as entregas, `GERIR_PEDIDOS_COMMERCE` para os pedidos novos), da mesma empresa | Notificar toda a gente de tudo | Ruído: um caixa não precisa de saber de todas as entregas |
| **D6** | **«O estafeta chegou»**: nova operação do estafeta `PATCH /estafeta/entregas/:id/cheguei` (só em `EM_ROTA`, condicional, idempotente), que grava `EntregaPedido.chegouEm` (migração aditiva) e gera a notificação ao cliente e à gestão. **Não** muda o estado da entrega (continua `EM_ROTA` até «Entreguei»). Aviso automático por proximidade fica **fora** desta fase | Detecção automática pelo GPS | Um GPS impreciso avisaria «chegou» a 300 m, ou nunca; o botão é fiável e o estafeta já está com o telemóvel na mão |
| **D7** | O ecrã de **Webhooks sai do menu** e o botão «Delegar» sai do painel. O servidor dos webhooks (a caixa de saída, o envio e o endpoint de entrada) **fica adormecido**: sem subscrições, não grava nem envia nada | Apagar todo o código dos webhooks | Está testado e sem custo adormecido; apagá-lo é uma decisão separada (ver pergunta 1) |
| **D8** | Retenção: as lidas apagam-se aos 30 dias e as não lidas aos 90, por tarefa diária | Guardar para sempre | A tabela cresce com cada mudança de cada entrega |

#### 4. Quem é avisado de quê (proposta)

| Acontece | Cliente | Gestão (por permissão) | Estafeta |
| --- | --- | --- | --- |
| Pedido criado | «Recebemos o seu pedido» | **Novo pedido** (`GERIR_PEDIDOS_COMMERCE`) | — |
| Pedido confirmado / em preparação | «Confirmado» / «Está a ser preparado» | — | — |
| Pedido **pronto** («embalado») | «O seu pedido está pronto» | — | — |
| Entrega **atribuída** | «Já tem estafeta» (primeiro nome) | Atribuída a X | **Nova entrega para si** (morada e valor a cobrar) |
| Entrega **reatribuída** | — | Reatribuída | **«Já não é sua»** ao antigo; «nova entrega» ao novo |
| **Recolhida** («entregue ao estafeta») | «O estafeta recolheu o seu pedido» | Recolhida | — |
| **Em rota** («a caminho») | «O estafeta está a caminho» (com ligação ao mapa) | Em rota | — |
| **Cheguei** | **«O estafeta chegou»** | Chegou à morada | — |
| **Entregue** | «Entregue. Obrigado!» | Entregue (com o valor cobrado) | — |
| **Falhada** | «Não foi possível entregar» (motivo) | **Falhou** (motivo) | — |
| Cancelado pela loja | «Cancelado» (motivo) | — | «Entrega cancelada» (se tinha) |

#### 5. Plano de implementação

##### N1 — Servidor **[obrigatório]**

- [x] **Migração aditiva** `notificacoes_na_aplicacao`: enum `DestinatarioNotificacao { FUNCIONARIO, ESTAFETA, CLIENTE }`; tabela `notificacoes` (`id`, `empresaId`, `destinatarioTipo`, `destinatarioId`, `tipo`, `parametros Json`, `pedidoId?`, `entregaId?`, `lidaEm?`, `createdAt`; índice `(destinatarioTipo, destinatarioId, lidaEm, createdAt)`); coluna `entregas_pedido.chegouEm` (nulável). Sem dados a migrar.
- [x] `NotificacaoService` (`criar(destinatarios, tipo, parametros, …)`, `listar`, `contar`, `marcarLida`, `marcarTodasLidas`): **sempre** com o destinatário vindo do chamador autenticado; `criar` agrupa num `createMany` e empurra `notificacao.nova` ao canal; nunca lança.
- [x] **Quem recebe (gestão):** consulta dos utilizadores da empresa com a permissão do evento (reaproveitar a resolução de permissões já usada pelo guarda).
- [x] **Cliente:** estender `NotificarClientePedidoService` para criar a notificação **além** do e-mail (mantém-se) e juntar os tipos que faltam (`em_preparacao`, `atribuida`, `recolhida`, `em_rota`, `chegou`). **Estafeta e gestão:** `@OnEvent('entrega.estado_mudou')` + o pedido novo.
- [x] `EntregasGateway`: o cliente entra em `conta_<id>` e o funcionário em `utilizador_<id>` **por dedução do token**; testes de que nenhum entra na sala de outro.
- [x] `PATCH /estafeta/entregas/:id/cheguei` → `OperarEntregaService.chegar` (condicional a `EM_ROTA` e `chegouEm IS NULL`, posse do estafeta, auditoria, repetir não duplica o aviso).
- [x] Os três pontos de leitura (D2), tarefa de retenção (D8), códigos de erro pt/en, testes.

##### N2 — Os ecrãs **[obrigatório]**

- [x] **Componente partilhado** `SinoDeNotificacoes` (contador, lista, «marcar todas como lidas», cada linha leva ao pedido ou à entrega) em `src/shared/ui/`; os quatro estados (a carregar, erro, vazio, sucesso); pt/en; `aria-live` para o contador.
- [x] `useNotificacoes(tipo)`: lista e contagem por consulta, **mais o canal** `notificacao.nova` (invalida e mostra um aviso passageiro); sem canal, consulta a cada 30 s.
- [x] **Cliente:** sino no `LojaTopo` e página «As minhas notificações»; o aviso «O estafeta chegou» destacado. **Gestão:** o sino do `Header` passa a juntar os alertas de reposição e as notificações (separados por título). **Estafeta:** sino na `EstafetaLayout`, aviso de «nova entrega» e o botão grande **«Cheguei»** na entrega em rota.
- [x] Textos: um namespace `notificacoes` (pt/en) com uma frase por tipo e os seus parâmetros; teste de paridade já existente.

##### N3 — Retirar o ecrã de Webhooks **[obrigatório]**

- [x] Sai a entrada do menu (`Sidebar`), a rota `/entregas/webhooks` e o «Delegar» do painel; o código do ecrã apaga-se do frontend (sem consumo, é código morto). O servidor fica como está (D7).

##### N4 — Fecho **[obrigatório]**

- [x] Testes: isolamento (cada pessoa só lê as suas), a tabela da secção 4 caso a caso, melhor esforço (uma falha não desfaz a transição), «Cheguei» idempotente, retenção. `tsc`, `jest`, `vitest` e *builds*.
- [x] Documentação: Secção 2, esta secção, TRD (tabela, canal, salas, retenção), nos dois repositórios.
- [ ] **Teste real no telemóvel** com o cliente a ver cada passo — **por fazer, do utilizador**.

#### 6. Riscos

| Risco | Gravidade | Mitigação |
| --- | --- | --- |
| **O estafeta só vê o aviso com a aplicação aberta** (é uma PWA; fechada, não há aviso nenhum) | **Alta para a operação** | Dito com todas as letras no ecrã. A solução real são notificações *push* do navegador (precisa de chaves VAPID e permissão do utilizador): proponho como **fase seguinte**, não nesta |
| O cliente também só vê os avisos quando abre a loja | Média | O e-mail mantém-se como segundo canal |
| Ruído para a gestão | Média | Por permissão (D5); sem preferências nesta fase |
| Crescimento da tabela | Baixa | Retenção (D8) |
| Fuga entre pessoas | Alta se falhar | Destinatário sempre do token; salas deduzidas; testes de isolamento |

#### 7. Perguntas

1. **O ecrã de Webhooks:** retiro só o ecrã e o «Delegar» e **deixo o servidor adormecido** (recomendo), ou **apago também o servidor** dos webhooks? Apagar é mais limpo mas perde-se código testado que pode servir a um operador externo no futuro.
2. **Notificações *push*** (para o estafeta e o cliente verem o aviso com a aplicação fechada): deixo para uma fase própria depois desta (recomendo), ou queres já nesta?
3. **«O estafeta chegou»** por botão (recomendo) — confirmas, ou queres também o aviso automático quando ele está a menos de ~100 m?
4. **Os e-mails ao cliente** mantêm-se como estão enquanto não se resolver o spam — confirmas?

#### 8. Ficheiros afectados (previsão)

- **Backend:** `prisma/schema.prisma` + migração; `modules/notificacao/` (serviço, três controladores, tarefa, DTOs); `commerce/application/services/notificar-cliente-pedido.service.ts`; `entrega/application/services/operar-entrega.service.ts` (+ `chegar`); `entrega/infrastructure/socket/entregas.gateway.ts`; `entrega/estafeta-app.controller.ts`; `i18n/{pt,en}/{erros,notificacoes}.json`.
- **Frontend:** `shared/ui/SinoDeNotificacoes.tsx`, `shared/hooks/useNotificacoes.ts`; `LojaTopo.tsx`, `Header.tsx`, `EstafetaLayout.tsx`, página de notificações do cliente; `estafeta-app` (botão «Cheguei»); retirada do ecrã de Webhooks (`Sidebar`, router, `entrega-gestao`); `locales/{pt,en}/notificacoes.json`.

---

### 4.8 Notificações *push*: avisar com a aplicação fechada

- **Data:** 2026-10-12 · **Estado:** **P1 e P2 feitas em 2026-12-03 (Fases 104 e 105).** Lista aprovada nessa data, com `oferta.nova` (estafeta) e `entrega.sem_estafeta` (gestão) a mais do que a secção 4; a D5 mudou: o aviso `entrega.nova` leva a morada, o nome e o telefone do cliente
- **Âmbito:** fullstack · **Repositórios:** `ControleCore_BackEnd`, `ControleCore_FrontEnd`
- **Relação com o §4.7:** é a fase que o §4.7 deixou de fora. As notificações dentro da aplicação (Fase 47) só chegam com a aplicação aberta; o *push* leva o **mesmo aviso** ao ecrã bloqueado.

#### 1. O que é possível e o que não é (verificado no código e no que os navegadores permitem)

| Coisa | Com o telemóvel bloqueado | Esta fase |
| --- | --- | --- |
| **Receber um aviso** (entrega nova, «o estafeta chegou») | **Sim**, por *Web Push*: o navegador acorda o *service worker* e mostra o aviso, com a aplicação fechada | **Sim — é o objecto desta fase** |
| **Enviar a localização** (GPS) | **Não.** O navegador pára o JavaScript e a geolocalização. Nenhum *push* muda isto | **Não.** Só uma aplicação nativa o resolve — decisão separada, depois do teste real (5D) |
| **Manter o WebSocket** | Não é fiável (o sistema suspende-o) | Não é preciso: o *push* é o canal que fica |

**O que existe hoje.** O *service worker* é gerado pelo `vite-plugin-pwa` (`generateSW`, `vite.config.ts`), com âmbito `/estafeta/`, **sem precache e sem *handler* de *push***; só a aplicação do estafeta é PWA (`public/estafeta.webmanifest`). `web-push` **não** está instalado. As notificações já existem (Fase 47: `NotificacaoService.criar`), com o tipo e os parâmetros — não a frase. O ControlCore, a loja e o portal **não** têm `manifest` nem *service worker* (decisão da §4.5, D6: um *worker* de âmbito `/` serviria páginas guardadas ao ERP). *(Desde a Fase 155 a gestão tem manifest e worker próprios, que não guardam páginas.)*

#### 2. Interpretação

Quando se grava uma notificação **urgente**, o servidor envia também um *Web Push* às subscrições registadas dessa pessoa; o *service worker* mostra o aviso e, ao tocar, abre o pedido ou a entrega. A pessoa activa-o **por aparelho**, depois de dar a permissão. O texto sai do servidor **na língua de quem lê**, porque o *service worker* não tem o catálogo dos ecrãs.

#### 3. Decisões de arquitectura

| # | Decisão | Alternativa rejeitada | Porquê |
| --- | --- | --- | --- |
| **D1** | **Só os avisos que mudam o que a pessoa faz** vão por *push* (lista na secção 4). O resto fica no sino | *Push* para tudo | Um telemóvel que vibra a cada passo leva a desactivar tudo — e o aviso importante perde-se com o resto |
| **D2** | Biblioteca `web-push` (assinatura VAPID e cifra do corpo). **Dependência nova**, para o TRD | Escrever a cifra à mão | É um protocolo (RFC 8291) em que um erro de cifra falha em silêncio |
| **D3** | Tabela `subscricoes_push` (`destinatarioTipo`, `destinatarioId`, `endpoint` único, `p256dh`, `auth`, `idioma`, `agenteUtilizador`, `criadoEm`, `ultimoEnvioEm`). Uma pessoa tem **várias** (telemóvel e computador). O destinatário vem **sempre do token**, como nas notificações | Guardar a subscrição no `localStorage` | Sem ela no servidor, não há a quem enviar |
| **D4** | **Chaves VAPID próprias**, geradas uma vez (`VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`); a pública serve-se por endpoint (o frontend não leva variável nova). **Sem chaves, o *push* fica desligado e o resto funciona** — nunca impede o arranque | Variável `VITE_*` | As `VITE_*` entram no *build*; um endpoint evita novo *deploy* por trocar a chave |
| **D5** | O texto vai em **catálogo do servidor** (`i18n/<língua>/push.json`), na língua da pessoa. **O corpo não leva a morada nem o telefone** — o ecrã bloqueado mostra-o a quem tiver o telemóvel na mão | Mandar só o tipo e traduzir no *worker* | O *worker* não tem o catálogo; e o aviso no ecrã bloqueado é público |
| **D6** | **Uma subscrição que o serviço de *push* recusa com 404 ou 410 apaga-se** na hora; outras falhas contam e desistem à 5.ª | Repetir sempre | Uma subscrição morta (desinstalou, limpou os dados) ficava a gastar um pedido a cada aviso |
| **D7** | O *handler* de *push* vive num ficheiro próprio (`public/push-handlers.js`, sem *cache* nem `fetch`) que o *worker* do estafeta **importa** (`workbox.importScripts`) e que um *worker* **só de *push*** (âmbito `/`, sem `fetch`) usa para a loja e a gestão | Aumentar o âmbito do *worker* do estafeta | Um *worker* só de *push* não guarda páginas nem toca na API: não reintroduz o risco que a §4.5 evitou |
| **D8** | O pedido de permissão faz-se **num momento que o explica**, nunca ao carregar a página: o estafeta, no primeiro ecrã depois de entrar; o cliente, **depois de fazer um pedido**; a gestão, num botão no painel do sino. Recusado, não se volta a pedir — mostra-se como reactivar | Pedir à entrada | Um pedido de permissão sem contexto é recusado, e uma recusa só se desfaz nas definições do navegador |

#### 4. Que avisos vão por *push* (proposta)

| Para | Avisos | Texto (exemplo) |
| --- | --- | --- |
| **Estafeta** | `entrega.nova`, `entrega.retirada` | «Nova entrega: PED-42.» · «A entrega PED-42 já não é sua.» |
| **Cliente** | `entrega.em_rota`, `entrega.chegou`, `pedido.pronto` (para levantar), `entrega.falhada`, `pedido.cancelado` | «O estafeta está a caminho.» · «O estafeta chegou!» |
| **Gestão** | `pedido.novo`, `entrega.falhada` | «Pedido novo: PED-42.» · «PED-42: não foi possível entregar.» |

#### 5. Plano de implementação

##### P1 — Servidor **[obrigatório]**

- [ ] **Migração aditiva** `subscricoes_push` (D3). Sem dados a migrar.
- [ ] `SubscricaoPushService` (subscrever com *upsert* por `endpoint`, anular, listar as de um destinatário, apagar as mortas) e `EnviarPushService` (`web-push`, `TTL` curto — um «o estafeta chegou» com 6 horas já não serve —, `urgency` alta nos avisos do estafeta). **Nunca lança**: uma falha de *push* regista-se e **não** desfaz nada.
- [ ] Gancho no `NotificacaoService.criar`: depois de gravar, se o tipo está na lista da secção 4, envia às subscrições do destinatário. Sem chaves VAPID, não faz nada.
- [ ] Endpoints, por tipo de utilizador, com o destinatário sempre do token: `GET …/push/chave` (a pública), `POST …/push/subscrever`, `DELETE …/push/subscrever` — em `/notificacoes`, `/commerce/conta/notificacoes` e `/estafeta/notificacoes`.
- [ ] `i18n/{pt,en}/push.json` (um texto por tipo da secção 4); `.env.example` com as três variáveis e o que acontece se faltarem; tarefa diária que apaga subscrições sem envio há 90 dias.
- [ ] Testes: isolamento (só se subscreve e anula o seu), 404/410 apaga, falha não lança, sem chaves não envia, o corpo **não** leva morada nem telefone, língua da pessoa.

##### P2 — O aparelho **[obrigatório]**

- [ ] `public/push-handlers.js` (`push` → `showNotification`; `notificationclick` → focar a janela aberta ou abrir o destino) e o *worker* só de *push*; o do estafeta importa o mesmo ficheiro.
- [ ] `usePush(tipo)`: estado (sem suporte, por pedir, activo, recusado), activar (permissão → `pushManager.subscribe` → `POST`), desactivar. Ecrã de explicação **antes** do pedido do navegador (D8).
- [ ] Estafeta (depois de entrar), cliente (depois do primeiro pedido, na página do pedido) e gestão (botão no painel do sino). Os quatro estados e pt/en. Um aparelho sem suporte (`PushManager` em falta) nunca vê o botão.

##### P3 — O iPhone **[obrigatório para quem usa iPhone]**

- [x] *(Feito na Fase 105, 2026-12-03: `consultarPush` devolve `instalar` num iPhone sem a aplicação instalada, e o cartão ensina a instalá-la; só onde há manifest — o estafeta e, desde a Fase 155, a gestão.)* O iOS (a partir do 16.4) só entrega *push* a uma PWA **instalada no ecrã inicial**. O ecrã diz-o, com o passo a passo («Partilhar» → «Adicionar ao ecrã inicial»), e só oferece o botão quando a aplicação está instalada. O estafeta já é instalável.
- [ ] **[opcional, decisão sua — pergunta 2]** Tornar a **loja** instalável (`manifest` de âmbito `/loja/`) para o cliente em iPhone receber avisos. Sem isto, o cliente em iPhone só os recebe com a loja aberta.

##### P4 — Fecho **[obrigatório]**

- [ ] `tsc`, `jest`, `vitest` e *builds*; TRD (dependência, variáveis, tabela, *worker*); Secção 2 e esta secção, nos dois repositórios.
- [ ] **Teste real, com o telemóvel BLOQUEADO**: Android e iPhone, estafeta e cliente — o aviso chega, toca-se, abre o sítio certo; recusar a permissão; desactivar; um aparelho desinstalado deixa de receber.

#### 6. Riscos e limites (ditos com franqueza)

| Risco | Gravidade | O que fazer |
| --- | --- | --- |
| **Marcas Android com poupança de bateria agressiva** (Xiaomi, Huawei, Oppo…) matam o navegador em segundo plano e o *push* não chega até ele ser aberto | **Alta para a operação** | É um problema do telemóvel, não do código. O ecrã do estafeta explica como retirar a aplicação da poupança de bateria; o teste real diz se basta |
| O iPhone só recebe com a PWA **instalada** (e iOS ≥ 16.4) | Média | P3; e é a razão da pergunta 2 |
| Uma recusa de permissão só se desfaz nas definições do navegador | Média | D8: pedir no momento certo; mostrar como reactivar |
| O aviso aparece num ecrã bloqueado | Média | D5: sem morada nem telefone |
| Um aviso que chega tarde engana («o estafeta chegou» 3 horas depois) | Média | `TTL` curto: o serviço de *push* descarta o que não conseguir entregar a tempo |
| **A localização continua a parar com o telemóvel bloqueado** | **Alta** | **Não é desta fase.** Ver a secção 1; decide-se depois do teste real (5D) |

#### 7. Perguntas

1. **As chaves VAPID:** gero-as eu (numa linha, com `web-push generate-vapid-keys`) e dou-te os valores para os pores nos `fly secrets`, ou preferes gerá-las tu? Em qualquer caso, a **chave privada nunca entra no repositório nem na conversa**.
2. **A loja instalável (iPhone):** incluo-a nesta fase (P3 opcional) ou fica para depois? Sem ela, o cliente em iPhone só recebe avisos com a loja aberta; em Android recebe sempre.
3. **A lista da secção 4:** confirmas os avisos que vão por *push*? É a decisão que mais pesa no incómodo do dia-a-dia.

#### 8. Ficheiros afectados (previsão)

- **Backend:** `prisma/schema.prisma` + migração; `modules/notificacao/` (subscrições, envio, endpoints, tarefa); os controladores do cliente e do estafeta; `i18n/{pt,en}/push.json`; `.env.example`; `package.json` (`web-push`).
- **Frontend:** `public/push-handlers.js` e o *worker* só de *push*; `vite.config.ts` (`importScripts`); `shared/notificacoes/usePush.ts` e o botão/ecrã de activação; `EstafetaLayout`, a página do pedido do cliente e o painel do sino; textos pt/en.

---

### 4.9 Estafetas da plataforma: onboarding com documentos e atribuição por proximidade

- **Data:** 2026-10-12 · **Estado:** **aprovado em 2026-10-12, implementado na Fase 50 (sem o B13)** — falta o teste real num telemóvel com um BI verdadeiro, a validação legal do consentimento (P3b) e a migração numa BD real — que depende do pagamento online (§4.10), adiado (reescrito no mesmo dia: o estafeta deixa de ser de uma empresa)
- **Âmbito:** fullstack · **Repositórios:** `ControleCore_BackEnd`, `ControleCore_FrontEnd`
- **Relação com o resto:** altera o §4.1 (Fase 2B: hoje o gestor cria o estafeta e atribui-o à mão), o §4.5 (aplicação do estafeta) e o §4.6 (a posição só se emite «em rota»). **Depende do §4.8** (avisos *push*): sem eles, a oferta de uma entrega só chega ao estafeta com a aplicação aberta (ver secção 8).

#### 1. Objectivo

O estafeta deixa de ser «da loja» ou «da empresa». Passa a ser **um profissional de entregas da plataforma**: regista-se sozinho, entrega os seus documentos, fica **online**, e o sistema oferece-lhe as entregas que estão **perto dele** — da loja onde se fez a compra, seja de que empresa for. A empresa continua a poder ter a sua frota própria (como hoje); a decisão é dela.

Duas metades, que se constroem em conjunto porque uma não faz sentido sem a outra:

- **Onboarding.** Quem quer trabalhar como estafeta entrega **BI, carta de condução, veículo e documentos do veículo, fotografia do rosto**, e contactos; tudo obrigatório. As fotografias vão para o armazenamento de imagens, ligadas ao estafeta; os dados lidos delas vão para a base de dados.
- **Atribuição.** Quando uma entrega está pronta a recolher, o servidor procura o estafeta **disponível mais perto da loja**, faz-lhe uma **oferta com tempo limite**, e se ele recusar ou não responder passa ao seguinte mais perto.

#### 2. O que existe hoje (verificado no código, 2026-10-12)

| Coisa | Estado |
| --- | --- |
| `Estafeta` | `empresaId` **obrigatório**; `telefone` único **por empresa**; `lojas` (muitos-para-muitos, vazio = serve todas); `estado` `DISPONIVEL`/`EM_ENTREGA`/`INDISPONIVEL`; **sem documentos, sem fotografia**; só a última posição (`ultimaLatitude/Longitude/PosicaoEm`) |
| `EntregaPedido`, `AcertoEstafeta` | Ambos com `empresaId`; o acerto é «numerário por acertar de um estafeta numa empresa» |
| Atribuição | **Manual**: o gestor chama `OperarEntregaService.atribuir` (transição `AGUARDA_RECOLHA` → atribuída); não há algoritmo |
| Posição | `RegistarPosicaoUseCase` só aceita se o estafeta tem uma entrega `EM_ROTA` (§4.6 D2) e apaga-a quando a rota acaba (D9) |
| Token | `EstafetaJwtPayload` leva `empresaId`; cookie `tokenEstafeta`, segredo e *audience* próprios |
| Distância | `domain/distancia-haversine.ts` (linha recta, com testes); `servico-rotas.ts` (OpenRouteService, desligado sem `ORS_API_KEY`) |
| Lojas | `Loja.latitude/longitude` já existem (`DisponibilidadeEntregaService` exige-as para oferecer entrega) |
| Armazenamento / IA | `S3StorageService` (Neon Object Storage) e Gemini com visão (`ExtrairProdutoDeFotoService`: uma chamada por imagem, «omite o que não leres», validação pura, **não grava**) |
| Documentos com estado | `DocumentoFornecedor` (B2B) é o modelo de referência |
| Rotas públicas com defesa | `@Throttle` já usado em `adesao.controller.ts` |
| Pagamento online | **Não existe.** `MetodoPagamentoCommerce` (`MPESA`/`EMOLA`/`NUMERARIO`) é só **intenção** registada no pedido: o valor «só é cobrado fisicamente no levantamento/entrega» e o M-Pesa/e-Mola é registado à mão pelo estafeta (referência). Não há integração com operador nem agregador de pagamentos |
| Onde a entrega nasce | `ExpedirPedidoUseCase` cria o `EntregaPedido` em `AGUARDA_RECOLHA` quando a loja despacha o pedido — o ponto de partida natural da procura |

#### 3. Requisito interpretado

**Decidido pelo utilizador em 2026-10-12:**

1. **Auto-registo público** e **activação ao submeter, sem aprovação**.
2. **Estafeta da plataforma**, não da empresa: é atribuído pela **proximidade à loja** (só a loja conta — o destino do cliente não entra na escolha).
3. **Oferta com aceitar/recusar**, com tempo limite; recusa ou silêncio passa ao seguinte.
4. **Numerário acertado por empresa**: o estafeta deve a cada empresa o que cobrou nas entregas dela, e cada empresa fecha as contas com ele (o acerto de hoje, um por empresa).
5. **Os dois modelos coexistem:** frota própria (como hoje) e frota da plataforma. A empresa escolhe. Os estafetas actuais **continuam a ser da empresa que os criou**.
6. **Tudo obrigatório** no onboarding (secção 5, «Campos obrigatórios»).
7. **O fluxo, nas palavras do utilizador (2026-10-12):** o cliente faz o pedido, **paga no checkout por carteira móvel**, a encomenda é preparada e passa a **«pronta para entrega»** — **é aí que se activa a procura de estafeta** (D7). O estafeta é **pago pelo cliente**, através da taxa de entrega incluída no pedido, **no instante em que entrega a encomenda** (D16): nada de saldos nem dívidas entre empresa, plataforma e estafeta. **Consequência: exige um pagamento online real no checkout, que o sistema ainda não tem** (secção 2) — é o pré-requisito do plano, ver secção 11.
8. **Dados e fotografias guardados para sempre** (D13): não há verificação humana por agora, e o utilizador quer o histórico disponível para uso futuro. Nada se apaga — nem ao desactivar o estafeta, nem ao substituir uma fotografia.
9. **Sem limite de numerário:** o pagamento ao estafeta em dinheiro vai ser raro, porque há pagamento online por carteira móvel. O numerário continua suportado como hoje (acerto por empresa).
10. **Procura forçada:** o servidor **nunca desiste** de procurar estafeta para uma entrega. **O raio de procura cresce sozinho a cada 7 segundos** (D6/D7). O checkout continua a oferecer entrega mesmo sem estafetas online.

**Divergência técnica, em duas linhas.** (a) Activar sem ninguém conferir era arriscado com um estafeta de uma só empresa; com um da plataforma a cobrar **numerário de qualquer empresa** a exposição é maior — mantive o pedido, e o risco fica contido por o numerário ser raro (ponto 9), pela suspensão imediata pela plataforma e pela marca «por conferir». (b) **Guardar BI, carta e rosto para sempre sem finalidade e prazo escritos** é o ponto onde a legislação de protecção de dados costuma exigir mais: mantive o pedido e deixei a mitigação possível em D13 (cifra, acesso mínimo, consentimento que **nomeia o uso futuro**) e a pergunta P3 sobre quem valida o texto.

#### 4. Decisões de arquitectura

| # | Decisão | Alternativa rejeitada | Porquê |
| --- | --- | --- | --- |
| **D1** | **`Estafeta.empresaId` passa a ser opcional:** `NULL` = estafeta da plataforma; preenchido = frota própria da empresa (o que existe hoje). Os existentes **não mudam**. `telefone` e `e-mail` únicos entre os da plataforma por **índice parcial** (`WHERE "empresaId" IS NULL`), porque o `@@unique([empresaId, telefone])` não protege linhas com `empresaId` nulo (no PostgreSQL `NULL` nunca é igual a `NULL`) | Duas tabelas (`Estafeta`, `EstafetaPlataforma`); mudar tudo para plataforma | Duas tabelas duplicariam as entregas, os acertos e o token. E mudar todos obrigava a migrar a frota em produção de uma vez |
| **D2** | **A regra «toda a consulta filtra por `empresaId`» ganha uma excepção explícita e estreita:** o estafeta da plataforma vê **apenas** as entregas em que é o `estafetaId` (nunca por empresa) e, **antes de aceitar**, só vê a loja e a distância — o nome, o telefone e a morada do cliente aparecem **depois de aceitar**. Cada consulta da aplicação do estafeta filtra por `estafetaId` do token | Dar-lhe o `empresaId` de cada empresa | Não há `empresaId` único a dar-lhe, e tinha de ser a regra de «quem vê dados de cliente» a decidir. Um estafeta que recusa uma oferta não fica com a morada de uma pessoa |
| **D3** | **Quem manda nos estafetas da plataforma é a plataforma** (`SUPER_ADMIN`): conferir documentos, suspender, ver as fotografias de BI/carta. Uma empresa **não** vê os documentos de um estafeta da plataforma — só o nome, a fotografia do rosto, o telefone e o veículo **dos que lhe estão atribuídos**. Os da frota própria continuam a ser da empresa (`VER_DOCUMENTOS_ESTAFETA`) | Dar às empresas acesso a todos | Identificação pessoal de terceiros não se distribui por empresas que não têm relação com eles |
| **D4** | **A empresa escolhe a frota:** `ComercioConfiguracao.frotaEntrega` = `PROPRIA` (por omissão, mantém tudo como está) ou `PLATAFORMA`. **Com `PLATAFORMA` o checkout só aceita pagamento online** (carteira móvel): sem dinheiro à porta, o estafeta da plataforma nunca transporta numerário de empresas. Com `PLATAFORMA` o servidor oferece as entregas pelo algoritmo; com `PROPRIA` o gestor atribui à mão, como hoje | Uma entrega tentar a própria e depois a plataforma | Comportamento previsível: cada empresa sabe de onde vem o estafeta. Misto é uma melhoria, não é preciso para arrancar |
| **D5** | **O estafeta fica «online» / «offline»**, e só então emite posição e recebe ofertas. Online = `estado DISPONIVEL` com **posição recente (≤ 2 min)**. A posição é a **última** (sobrescrita), nunca um rasto, e **apaga-se ao ficar offline**. A posição de um estafeta online **sem entrega** nunca vai para nenhum cliente (só `EM_ROTA` continua a ser mostrado, §4.6) | Emitir sempre; guardar rasto | Mantém o espírito do §4.6 D2/D3/D9, estendendo-o só ao que a atribuição exige: saber quem está perto. Quem está offline não é localizado |
| **D6** | **A distância é em linha recta (Haversine) estafeta → loja, e o raio de procura cresce com o tempo** (decidido pelo utilizador): `raio(t) = min(tecto, inicial + passo × ⌊t / 7 s⌋)`, com `t` = tempo desde que a procura começou (`EntregaPedido.procuraIniciadaEm`). Valores iniciais (A1): **inicial 2 km, passo 1 km, tecto 25 km**; o intervalo de **7 s** é do utilizador. Calculado **a partir do relógio**, não guardado: qualquer máquina chega ao mesmo raio. Dentro do raio: o mais perto; desempate pelo que tem menos recusas recentes | Raio fixo; distância por estrada (ORS) para cada candidato | Um raio fixo pequeno deixa a entrega sem ninguém numa zona calma, e um grande oferece-a a quem está longe antes de quem está ao lado. Crescer dá sempre ao mais perto a primeira vez. A rota por estrada para cada candidato multiplica as chamadas a um serviço externo limitado, e para **ordenar** a linha recta chega |
| **D7** | **Procura forçada, oferta sequencial.** Tabela `ofertas_entrega` (`entregaId`, `estafetaId`, `estado` `PENDENTE`/`ACEITE`/`RECUSADA`/`EXPIRADA`, `distanciaMetros`, `expiraEm`). Uma entrega tem **no máximo uma oferta pendente**. A cada passo de 7 s, se não há oferta pendente, oferece-se ao mais perto, dentro do raio actual, **que ainda não recusou esta entrega**. **A procura nunca termina** enquanto o pedido existir (decidido pelo utilizador, P7): no tecto do raio continua a esperar quem fique online. Quem deixou **expirar** (silêncio) pode voltar a ser oferecido ao fim de 60 s (A8); quem **recusou** não volta a esta entrega. Passado um limiar (A9, **10 min**) o gestor é **avisado** (§4.7), sem a procura parar, e pode cancelar o pedido ou atribuir à mão a um estafeta da frota própria | Desistir após N tentativas; oferecer a todos de uma vez | Desistir deixa um cliente que já pagou sem entrega e sem resposta. Em simultâneo, dez telemóveis vibram por uma entrega e nove ficam com «já foi atribuída» — treina os estafetas a ignorar avisos. Em sequência, quem recebe sabe que é a sua vez |
| **D8** | **Aceitar é um *update* condicional atómico** (`WHERE estafetaId IS NULL AND estado = 'AGUARDA_RECOLHA'` e oferta ainda `PENDENTE`, na mesma transacção); linhas afectadas = 0 → «já não está disponível». O estafeta passa a `EM_ENTREGA` na mesma transacção | Ler e depois escrever | Dois estafetas a tocar em «aceitar» no mesmo segundo (ou o gestor a atribuir à mão) não podem ficar os dois com a entrega — é a corrida que as regras do projecto mandam fechar |
| **D9** | **A procura avança por uma varredura periódica a cada 7 s** (`@nestjs/schedule`): marca como `EXPIRADA` as ofertas `PENDENTE` com `expiraEm` passado e, para cada entrega **sem oferta pendente**, calcula o raio (D6) e cria a oferta seguinte. Idempotente e segura com **mais de uma máquina**: cada transição é condicional (`WHERE estado = 'PENDENTE'`) e a oferta nova só se cria se a entrega não tiver uma pendente | Temporizador em memória por entrega | Em memória perde-se num *restart* do Fly e duplica-se com duas máquinas. A varredura sobrevive a ambos, e o raio calculado do relógio não precisa de estado |
| **D10** | **Guardar primeiro, ler depois, confirmar no fim** (onboarding): cada fotografia sobe **uma vez** (`POST …/imagens`), a leitura corre **sobre a imagem já guardada** (`POST …/ler`), o estafeta corrige e confirma (`PUT …/:tipo`). Compressão no telemóvel (lado maior ≤ 1600 px, JPEG ~0.8) | Enviar para ler e voltar a enviar para guardar | Dados móveis custam dinheiro e a ligação cai: uma subida por fotografia, e retoma-se onde ficou |
| **D11** | **A leitura é uma sugestão** (nunca um facto): guarda-se o que a IA leu (`dadosLidos`, JSON) **e** o que o estafeta confirmou (colunas) | Gravar directamente o que a IA leu | Um dígito trocado no BI, nunca corrigido, é um documento falso na base de dados |
| **D12** | **Uma linha por documento** em `estafeta_documentos` (`tipo`: `BI`, `CARTA_CONDUCAO`, `DOCUMENTO_VEICULO`, `FOTO_VEICULO`, `FOTO_ROSTO`; colunas tipadas para o que se consulta; `@@unique([estafetaId, tipo])`) e **uma linha por imagem** em `estafeta_documento_imagens` (`FRENTE`/`VERSO`/`UNICA`, `chaveArmazenamento`) | Uma coluna JSON; colunas no `Estafeta` | JSON não se filtra nem se valida à expiração («cartas a expirar este mês»); no `Estafeta` engordaria uma tabela quente com dados sensíveis |
| **D13** | **Chave `estafetas/<estafetaId>/<tipo>/<uuid>.webp`** (sem `empresaId`: o estafeta da plataforma não tem); **URL assinado de 5 min**, calculado na leitura, nunca guardado. BI e carta **nunca** vêm nas listagens; cada visualização fica na **auditoria**. **Retenção permanente** (decidido pelo utilizador): **nenhum objecto nem linha de documento se apaga** — desactivar ou «remover» um estafeta só desliga a conta; substituir uma fotografia **não apaga a anterior**, marca-a `substituidaEm` e a nova passa a ser a vigente (histórico completo). Mitigação do risco de reter identificação para sempre: o *bucket* é privado, **sem** URL público nem política de expiração; o acesso é por permissão e **auditado**; o consentimento do registo **diz que os dados se guardam e para quê** (P3) | URL de 1 h; apagar com o estafeta | Um BI não é uma foto de produto: se o URL vazar, tem de morrer em minutos. E guardar tudo sem rasto de quem viu é o pior dos mundos — por isso a retenção permanente vem com auditoria |
| **D16** | **A taxa é paga pelo cliente no checkout, retida pela plataforma, e libertada ao estafeta no instante da entrega** (decidido pelo utilizador). **(1)** No checkout o cliente paga, por carteira móvel, o total do pedido, **que inclui a taxa de entrega**; a parte da taxa fica **retida** pela plataforma (`MovimentoTaxa`, estado `RETIDA`) desde o pagamento. **(2)** Na transacção que marca a entrega `ENTREGUE`, a taxa **passa a `LIBERTADA` e entra na carteira do estafeta** (`carteiras_estafeta` + `movimentos_carteira_estafeta`, um movimento por entrega, `entregaId` único): o estafeta vê o saldo e o extrato no mesmo instante. **(3)** O dinheiro **já está na plataforma** desde o checkout, por isso **ninguém fica a dever a ninguém** e **não há saldo pré-pago da empresa**. **(4)** Cancelado o pedido antes da entrega, a taxa retida **volta ao cliente**; entrega falhada: P10. **(5)** Só pagamento **online**: a frota da plataforma não aceita numerário (D4). **Levantar** da carteira para o M-Pesa/e-Mola real é um passo à parte (P9) | Conta corrente com fecho semanal; saldo pré-pago por empresa (descartado: o utilizador quer que o pagamento venha do cliente) | A taxa já foi paga pelo cliente: retê-la e libertá-la na entrega é o que dá ao estafeta o lucro logo e certo, sem a plataforma antecipar dinheiro nem cobrar depois a ninguém. **O custo é ter um pagamento online e uma retenção de fundos** — o pré-requisito da secção 11 |
| **D14** | **Serviço novo `ExtrairDocumentoEstafetaService`** (uma instrução por tipo; validação pura em `domain/`). Sem biblioteca de OCR nova | Tesseract; reutilizar o serviço de produto | O Gemini já está integrado e lê fotografias tortas; o serviço de produto tem campos de produto |
| **D15** | **Conta no passo 1, documentos um a um.** Até estarem os quatro blocos, `onboardingCompletoEm` é nulo: o estafeta entra mas só vê o assistente e **não pode ficar online**. Estafetas existentes ficam com o campo preenchido e um aviso | Um formulário único no fim | Oito fotografias num único envio falham a meio e perdem tudo |

#### 5. Plano de implementação

##### Campos obrigatórios (decidido pelo utilizador, 2026-10-12)

**Nada é opcional no onboarding.** Sem tudo isto, `POST /concluir` recusa e o estafeta não pode ficar online. A regra vale **no servidor** (DTOs e `concluir`); o ecrã só a espelha (Zod).

| Bloco | Imagens obrigatórias | Campos obrigatórios (lidos por IA, **confirmados** pelo estafeta) |
| --- | --- | --- |
| **Conta e contactos** | — | nome, telefone, e-mail, senha, contacto de emergência (nome **e** telefone) |
| **BI** | frente **e** verso | número, nome completo, data de nascimento, data de emissão, validade, naturalidade, filiação, NUIT |
| **Carta de condução** | frente **e** verso | número, nome, categorias, data de emissão, validade |
| **Documentos do veículo** | frente **e** verso (ou face única, se só a tiver) | matrícula, marca, modelo, cor, ano, proprietário |
| **Fotografia do veículo** | uma | — |
| **Fotografia do rosto** | uma | — |

- Um campo que a IA **não conseguiu ler** não passa em branco: o estafeta escreve-o à mão e só então confirma. Não existe «confirmar com campo vazio».
- Validação de formato no servidor (nº do BI, NUIT de 9 dígitos, datas coerentes, documento **não expirado**) além de «preenchido». Excepção para um campo que o documento fisicamente não tem: P6.

##### B — Backend

**Onboarding e modelo**

- **B1 — Dados (obrigatório).** Migração **aditiva**:
  - `estafeta_documentos`, `estafeta_documento_imagens` (D12; a imagem tem `substituidaEm`, D13); enums `TipoDocumentoEstafeta`, `LadoDocumento`; `ganhos_estafeta` (D16).
  - `Estafeta`: `empresaId` → **opcional** (D1) com índices parciais únicos de telefone e e-mail para `empresaId IS NULL`; `contactoEmergenciaNome/Telefone`; `onboardingCompletoEm`; `documentosConferidosEm/PorId`; `onlineDesde DateTime?`.
  - `ofertas_entrega` (D7), enum `EstadoOferta`; `EntregaPedido.procuraIniciadaEm DateTime?` (D6).
  - `ComercioConfiguracao.frotaEntrega` (D4), por omissão `PROPRIA`.
  - Parâmetros do algoritmo (raio inicial, passo, tecto, intervalo de 7 s, duração da oferta, repetição após silêncio, limiar do aviso): **constantes em `domain/`**, com testes (A1); passam a configuração da plataforma só se vier a ser preciso.
  - Na migração: `UPDATE estafetas SET "onboardingCompletoEm" = "createdAt"`. O `tsc` tem de ficar limpo: `empresaId` opcional afecta **todos** os sítios que o lêem (token, guarda, listagens, acertos) — o compilador aponta cada um.
- **B2 — Registo público (obrigatório).** `POST /estafeta/registo` (`@Public()` **deliberado**, `@Throttle` 5/hora por IP): `{ nome, telefone, email, senha, contactoEmergencia{nome,telefone}, idioma }`; sem convite → estafeta **da plataforma**. Com `convite` válido da empresa → frota própria dessa empresa (D1; `Empresa.codigoConviteEstafetas`, rodável, `GET/POST /estafetas/convite[/rodar]`, `GERIR_ESTAFETAS`). Gera `E####`, envia por e-mail **e** devolve-o, abre a sessão (`tokenEstafeta`).
- **B3 — Documentos, do lado do estafeta (obrigatório).** Sob `EstafetaGuard`, `/estafeta/onboarding`: `GET /estado`; `POST /documentos/:tipo/imagens` (multipart, valida o tipo **pelo conteúdo**, converte para WebP sem reduzir abaixo de 1600 px, a imagem anterior fica `substituidaEm` e **nunca se apaga** (D13)); `POST /documentos/:tipo/ler` (sobre a imagem guardada, **não grava**, limite por estafeta porque cada leitura é paga); `PUT /documentos/:tipo` (campos confirmados, DTO por tipo, recusa expirados); `POST /concluir` (verifica tudo, idempotente). Tudo filtrado pelo `estafetaId` do **token**.
- **B4 — Leitura por IA (obrigatório).** `ExtrairDocumentoEstafetaService` + `domain/extracao-documento-estafeta.ts` (validação pura, com testes): BI, carta e documento do veículo, com os campos da tabela acima; o que falha a validação vai para `recusados`, como na leitura de produto.
- **B5 — Gestão dos documentos (obrigatório).** `GET /estafetas/:id/documentos` (permissão **nova** `VER_DOCUMENTOS_ESTAFETA`; para estafetas da plataforma, só `SUPER_ADMIN`, D3): dados + URLs de 5 min, **auditados**. `PATCH …/documentos/conferir`. **Nada se apaga** (D13): desactivar um estafeta só desliga a conta; os documentos e as fotografias ficam. As listagens devolvem `onboardingCompleto`, `documentosConferidos`, nunca números de documento.

**Atribuição por proximidade**

- **B6 — Online e posição (obrigatório).** `POST /estafeta/online` e `/offline`: online exige `onboardingCompletoEm`, `isActive` e uma posição válida no pedido; offline limpa a posição. `RegistarPosicaoUseCase` passa a aceitar a posição de um estafeta **online** além de «em rota» (D5); **a difusão ao cliente continua só `EM_ROTA`**. Um estafeta online sem sinal há > 2 min deixa de ser candidato (não é «offline» por isso: só deixa de ser elegível até voltar a emitir).
- **B7 — Motor de atribuição (obrigatório).** `AtribuirEntregaPorProximidadeService` (lógica pura em `domain/`, com testes): quando uma entrega de uma empresa com `frotaEntrega = PLATAFORMA` fica **pronta para entrega** (a loja despacha o pedido e `ExpedirPedidoUseCase` cria o `EntregaPedido` em `AGUARDA_RECOLHA` — o ponto onde hoje o gestor a atribui), calcula os candidatos — plataforma (`empresaId IS NULL`), `DISPONIVEL`, online com posição recente, `onboardingCompletoEm`, `isActive`, **sem entrega em curso** e **sem oferta pendente** —, ordena por Haversine à loja (D6), aplica o **raio crescente** (D6) e cria a oferta ao primeiro; ao entrar em «pronta a recolher» fixa `procuraIniciadaEm`. **Uma entrega de cada vez por estafeta** (sem agrupar pedidos — fora de âmbito).
- **B8 — Ofertas (obrigatório).** `GET /estafeta/ofertas/actual` (o que o estafeta vê: loja, distância, taxa, **sem dados do cliente**, D2); `POST /estafeta/ofertas/:id/aceitar` (atómico, D8; devolve a entrega com o destino) e `…/recusar`. Aceitar usa o `OperarEntregaService.atribuir` **na mesma transacção** para não haver dois caminhos de atribuição. Recusa/expiração → próxima (D7). A varredura de expiração (D9) corre num serviço agendado.
- **B9 — Procura forçada (obrigatório).** A procura **não termina** (D7): sem candidato no raio actual, o raio cresce no passo seguinte de 7 s e, no tecto, espera quem fique online. Passados 10 min (A9) o gestor da empresa é notificado (§4.7) — a procura continua — e pode cancelar o pedido ou atribuir à mão a um estafeta **da própria frota**. O cliente vê «à procura de estafeta».
- **B10 — Acertos (obrigatório).** O **acerto de numerário continua a existir só para a frota própria** (por `(empresaId, estafetaId)`, como hoje). O estafeta da plataforma **não transporta numerário** (D4/D16), pelo que não gera acertos; **verificar e testar** que o acerto da frota própria não muda e que nenhuma entrega da plataforma entra nele.
- **B11 — Atribuição manual e `onboarding_incompleto` (obrigatório).** `OperarEntregaService.atribuir` recusa estafeta sem onboarding completo (`entrega.estafeta.onboarding_incompleto`); a atribuição manual só aceita estafetas **da própria empresa** (um gestor não atribui à mão um da plataforma: essa escolha é do algoritmo, D4).
- **B12 — Transversal.** Mensagens `mensagemTraduzida` (pt/en); eventos de auditoria (`estafeta.registado`, `estafeta.documento_enviado`, `estafeta.documentos_vistos`, `estafeta.documentos_conferidos`, `entrega.oferta_criada/aceite/recusada/expirada`); notificações (§4.7): oferta nova (**urgente** → *push*, §4.8), «ainda sem estafeta ao fim de 10 min» ao gestor, «novo estafeta registado» ao `SUPER_ADMIN`; testes (secção 7).
- **B13 — Retenção da taxa e carteira do estafeta (obrigatório).** Depende do **pagamento online** (secção 11, passo 1). `MovimentoTaxa` criado quando o pagamento do pedido é confirmado (`RETIDA`, **um por pedido**, valor = `EntregaPedido.taxa` congelada); **na mesma transacção que marca a entrega `ENTREGUE`** passa a `LIBERTADA` e credita a carteira do estafeta (um movimento por entrega, `entregaId` único, idempotente — se falhar um, falham os dois); cancelamento antes da entrega devolve a taxa ao cliente. `GET /estafeta/carteira` (saldo e extrato, por empresa e total). Movimentos **imutáveis** (correcção = movimento novo), saldo sempre calculado dos movimentos, cada um auditado. **Levantar** não está neste plano — P9.

##### F — Frontend

- **F1 — Registo público (obrigatório).** `/estafeta/registo` (e `?convite=…` para a frota própria): `react-hook-form` + Zod; convite inválido → ecrã de erro claro.
- **F2 — Assistente de documentos (obrigatório).** `OnboardingPage` com 5 passos (BI · Carta · Veículo · Rosto · Revisão), TanStack Query, e **`CapturaDeDocumento`** genérico (`capture="environment"`; `capture="user"` no rosto; frente/verso com pré-visualização e «repetir»; compressão por canvas). Os campos lidos entram num formulário **editável**. Quatro estados, `mensagemDeErro()`, ecrã pequeno, retoma onde ficou.
- **F3 — Online / offline e oferta (obrigatório).** Em `EstafetaLayout`: interruptor **Online/Offline** (pede a permissão de localização; explica porquê); ecrã de **oferta** (loja, distância, taxa, contagem decrescente, Aceitar/Recusar); `useEmitirPosicao` também enquanto online. Sem estar completo o onboarding, tudo redirecciona para o assistente.
- **F4 — Gestão (obrigatório).** Separador **Estafetas** do E-Commerce: ligação de convite (frota própria), emblemas «Onboarding incompleto» / «Por conferir», painel de documentos (`<Can>`), «Marcar como conferido». Nas **configurações de entrega**, o seletor **Frota: própria / plataforma**. No painel de **Entregas**: estado «sem estafeta» com a acção de voltar a procurar.
- **F5 — Plataforma (obrigatório).** Um ecrã do `SUPER_ADMIN` para os estafetas da plataforma: lista, documentos, conferir, **suspender**. (Entra como separador do E-Commerce ou secção própria — a decidir na implementação, no mesmo padrão dos separadores.)
- **F6 — i18n e permissões na UI (obrigatório).** `locales/pt|en/estafeta.json`; a UI esconde, o servidor autoriza.

##### Opcional (cortar sob pressão)

- Reconhecimento facial do rosto contra a fotografia do BI e prova de vida — **fora de âmbito** (serviço de biometria à parte).
- Avisos de expiração da carta/BI (cron + notificação).
- Distância por estrada no ranking; agrupar pedidos; zonas de actuação por estafeta; **frota mista** (tentar a própria e depois a plataforma).
- Recorte do documento no ecrã.

#### 6. Ficheiros afectados

- **Backend, criar:** migração `…_estafetas_da_plataforma`; em `entrega/`: `application/use-cases/onboarding-estafeta.use-cases.ts`, `ofertas-entrega.use-cases.ts`, `ganhos-estafeta.use-cases.ts`, `application/services/extrair-documento-estafeta.service.ts`, `atribuir-entrega-por-proximidade.service.ts`, `procura-de-estafeta.task.ts`, `domain/extracao-documento-estafeta.ts`, `domain/ordenar-candidatos.ts`, `dto/onboarding-estafeta.dto.ts`, `estafeta-onboarding.controller.ts`, `estafeta-registo.controller.ts`, `estafeta-ofertas.controller.ts` — cada regra com o seu `.spec`.
- **Backend, alterar:** `prisma/schema.prisma`; `entrega.module.ts`; `estafeta-token.ts` e `estafeta.guard.ts` (`empresaId` opcional); `estafetas.use-cases.ts`; `operar-entrega.service.ts`; `registar-posicao.use-case.ts`; `acertos-estafeta.use-cases.ts` (verificar o isolamento por empresa); `minhas-entregas.use-cases.ts` (filtro por `estafetaId`, D2); `configuracao-entrega.use-cases.ts` (`frotaEntrega`); `seed.ts` + `permissoes.guard.spec.ts` (`VER_DOCUMENTOS_ESTAFETA`); catálogos i18n do servidor. **Variáveis de ambiente novas: nenhuma** (o Gemini e o armazenamento já estão configurados).
- **Frontend, criar:** em `features/estafeta-app`: `pages/OnboardingPage.tsx`, `RegistoEstafetaPage.tsx`, `components/CapturaDeDocumento.tsx`, `FormularioDocumento.tsx`, `OfertaDeEntrega.tsx`, `InterruptorOnline.tsx`, `hooks/useOnboarding.ts`, `useOfertas.ts`, `api/onboarding.api.ts`, `types/onboarding.ts`; `shared/utils/comprimir-imagem.ts` (+ teste); em `entrega-gestao`: `components/DocumentosDoEstafeta.tsx`, `ConviteEstafetas.tsx`, `SeletorDeFrota.tsx`, `EstafetasDaPlataforma.tsx`.
- **Frontend, alterar:** `router/index.tsx`; `EstafetaLayout.tsx`; `useEmitirPosicao.ts`; `ECommercePage.tsx`; `EstafetasPage.tsx`; `EntregasPage.tsx`; `shared/config/permissions.config.ts`; `locales/pt|en/estafeta.json` e `entrega.json`.
- **Docs, nos dois repositórios:** `plano_implementacao.md` e `TRD.md` (armazenamento, Gemini, modelo de estafeta da plataforma, atribuição, permissão).

#### 7. Verificação

- **Backend, onboarding:** validação pura (nº do BI, NUIT, datas, expirado); registo (convite inválido ou rodado, telefone/e-mail repetidos entre os da plataforma, limite de pedidos); **isolamento** — um estafeta não lê nem escreve documentos de outro; `concluir` recusa com um bloco em falta e é idempotente; substituir uma imagem **não** apaga a anterior (fica `substituidaEm`) e desactivar o estafeta **não apaga nada**; listagens nunca devolvem números nem chaves; cada visualização gera auditoria; uma empresa **não** vê documentos de estafeta da plataforma.
- **Backend, atribuição:** ordenação por distância e desempates; **o raio corta**; ignora offline, sem sinal, sem onboarding, em entrega ou com oferta pendente; **uma oferta pendente por entrega**; recusa e expiração passam ao seguinte; **o raio cresce de 7 em 7 s** (valores exactos nos limites do intervalo) e **para no tecto**; **a procura não desiste**; quem recusou não volta, quem deixou expirar volta ao fim de 60 s; aviso ao gestor aos 10 min; taxa **retida** ao confirmar o pagamento e **libertada uma só vez** ao entregar, **na mesma transacção** que credita a carteira; cancelamento antes da entrega devolve-a ao cliente; entrega que não é `ENTREGUE` não credita; com `frotaEntrega = PLATAFORMA` o checkout recusa numerário (D16); **dois aceites em simultâneo → só um fica** (D8); a varredura é idempotente; um estafeta nunca vê dados do cliente antes de aceitar; o estafeta da plataforma só vê as suas entregas; dois acertos independentes para duas empresas.
- **Frontend:** compressão de imagem; o assistente retoma o passo certo; campo recusado pela leitura; a oferta expira no ecrã sem aceitar; ficar offline para a emissão de posição.
- **Manual:** registar-se num telemóvel real; fotografar um BI torto e com pouca luz; cortar a ligação a meio e retomar; pôr dois telemóveis online a distâncias diferentes de uma loja e ver a oferta ir primeiro ao mais perto; recusar e ver passar ao outro; deixar expirar; com a aplicação **em segundo plano** e **bloqueada** (depende do §4.8).
- Comandos: `npm run build` e `npm test` nos dois repositórios.

#### 8. Riscos

| Risco | Tratamento |
| --- | --- |
| **A oferta não chega com o telemóvel bloqueado** (o WebSocket morre e o GPS pára — limite já registado no §4.8) | **Dependência dura do §4.8:** a oferta é um aviso urgente por *push*. Sem *push*, o estafeta tem de manter a aplicação aberta e o ecrã ligado para ficar online. Dizê-lo no ecrã de «Ficar online» |
| **Posição desactualizada** → oferta ao estafeta errado | Só conta posição de ≤ 2 min; sem sinal deixa de ser candidato |
| **Dados pessoais sensíveis** (BI com filiação e naturalidade, carta, rosto) | D3/D13: acesso por permissão, URL de 5 min, auditoria, **retenção permanente** (D13) com *bucket* privado e sem expiração, nunca em listagens nem em logs. **O texto de consentimento nomeia a retenção e o uso futuro** e precisa de validação legal — P3 |
| **Activação sem aprovação** com numerário de várias empresas | Suspensão imediata pela plataforma, marca «por conferir». O numerário é raro (carteiras móveis), o que contém a exposição; **não há limite de numerário** (decidido pelo utilizador) |
| **Pagamento online inexistente** | É o **pré-requisito**: sem cobrança real no checkout não há dinheiro para reter nem para libertar. Planear e construir primeiro (secção 11), com operador ou agregador de pagamentos, conta comercial e testes em ambiente de ensaio |
| **A plataforma passa a reter dinheiro de clientes** (a taxa, entre o checkout e a entrega) | Menos do que guardar saldos, mas **continua a poder exigir enquadramento legal** (P11, antes de avançar). Tecnicamente: movimentos imutáveis, saldo calculado, auditoria; e a taxa retida **nunca** se mistura com o dinheiro da empresa |
| **Ninguém online perto da loja** | D7: a procura **não desiste** e o raio cresce; o checkout **continua a oferecer entrega** (decidido pelo utilizador). O cliente pode esperar muito numa zona sem estafetas: o aviso ao gestor aos 10 min e o «à procura de estafeta» no ecrã do cliente são o que há |
| **Linha recta engana** (um rio, uma estrada cortada) | Aceite para ordenar (D6); o estafeta pode recusar |
| **Custo do Gemini** | Limite por estafeta; só os três tipos que se lêem; sem releitura automática |
| **`empresaId` opcional** num modelo que o assume em 30 módulos | O compilador aponta todos os usos; D2 limita o que o estafeta da plataforma consulta a `estafetaId`; testes de isolamento |

#### 9. Assunções (não bloqueantes, declaradas)

- **A1.** Parâmetros iniciais (ajustáveis, como constantes): raio **inicial 2 km**, **+1 km a cada 7 s** (o intervalo é do utilizador), **tecto 25 km**; oferta de **30 s**.
- **A2.** Um estafeta faz **uma entrega de cada vez**.
- **A3.** O veículo é «mota por omissão» mas livre; **não** se verifica a categoria da carta contra o veículo — só se grava.
- **A4.** «Documentos do veículo» = livrete e/ou título de registo.
- **A5.** Um documento **expirado** não se aceita.
- **A6.** O estafeta da plataforma recebe a **taxa inteira** que o cliente pagou, **no instante da entrega** (D16); sem comissão até decisão (P9c).
- **A7.** Os estafetas actuais ficam como frota própria da empresa, sem passar por documentos (têm um aviso).
- **A8.** Quem deixa uma oferta **expirar** (silêncio) pode ser oferecido outra vez ao fim de **60 s**; quem a **recusa** não volta a essa entrega.
- **A9.** O gestor é avisado de que uma entrega continua sem estafeta aos **10 minutos**; a procura **não pára**.

#### 10. Perguntas

**Respondidas pelo utilizador em 2026-10-12** (já reflectidas acima):

- **P2 — Quem paga ao estafeta:** o cliente, pela taxa de entrega incluída no pedido que paga **no checkout**, retida pela plataforma e **creditada na carteira do estafeta no instante da entrega** (D16, A6).
- **P3 — Retenção:** dados e fotografias guardados **permanentemente**, sem verificação humana por agora (D13). O texto de consentimento continua por escrever e validar.
- **P4 — Limite de numerário:** não há; o numerário será raro por haver carteiras móveis.
- **P7 — Checkout sem estafetas:** continua a oferecer entrega, e a procura é **forçada** (D7).
- **P8 — Raio e tempo:** o raio **cresce automaticamente a cada 7 s** (D6); os restantes parâmetros ficam como constantes (A1).

**Ainda em aberto** (não bloqueiam o rascunho; bloqueiam a implementação):

- **P1 — Convite da frota própria.** Por **empresa** (um código) ou por loja? Recomendo por empresa.
- **P3b — Texto de consentimento.** Quem o redige e quem o valida legalmente, dado que BI, carta e rosto se guardam **para sempre**? Tem de nomear a retenção e o uso futuro.
- **P5 — Documentos do veículo.** Basta o livrete, ou também o seguro obrigatório e a inspecção?
- **P6 — Campo que o documento não tem.** Aceita-se uma excepção marcada («não consta do documento») ou o campo é sempre exigido?
- **P9 — Levantar o dinheiro da carteira.** O ganho aparece logo na carteira, mas passar para o M-Pesa/e-Mola real exige um meio de pagamento a terceiros. **A plataforma tem acesso a uma API de pagamentos (M-Pesa, e-Mola ou um agregador) que permita pagar ao estafeta?** Se sim, o levantamento é automático e imediato; se não, é um pedido que o operador paga à mão («no mesmo dia»). **Valor mínimo** e **taxas do operador:** quem as paga?
- **P9b — O pagamento online no checkout (pré-requisito).** Qual operador ou agregador de pagamentos, e **o dinheiro do pedido vai para onde**: **(a)** para a plataforma, que depois **repassa a parte da mercadoria a cada empresa**; ou **(b)** dividido logo à cabeça (mercadoria à empresa, taxa à plataforma), se o operador o permitir? A escolha decide quem responde por reembolsos e quando a empresa recebe. **Está planeado em §4.10** (rascunho), e é a condição para o B13.
- **P9c — Comissão.** A plataforma fica com uma percentagem da taxa, ou o estafeta recebe tudo? Por omissão, **tudo**.
- **P10 — Entrega falhada.** Se o estafeta chega e a entrega falha, a taxa **volta ao cliente** ou **fica com o estafeta** (fez a viagem)? Recomendo: **falha por culpa do cliente** (ausente, morada errada) → fica com o estafeta; **falha por culpa da loja ou do estafeta** → volta ao cliente. Quem decide o caso duvidoso?
- **P11 — Enquadramento legal de reter dinheiro de clientes.** Reter a taxa entre o checkout e a entrega, e guardar a carteira do estafeta, pode exigir licença ou parceria com uma instituição autorizada. **Quem o confirma antes de se implementar o B13?** Alternativa: a retenção fica no parceiro de pagamentos, e a plataforma só dá a ordem de libertar.

#### 11. Ordem de execução

0. **Pré-requisito: o pagamento online no checkout** (P9b), planeado em **§4.10** (rascunho) e construído **antes** do B13. Sem ele, as partes da atribuição por proximidade e o onboarding podem avançar (não dependem de dinheiro), mas **o estafeta da plataforma não pode receber**, e portanto a frota da plataforma não deve abrir a empresas.
1. **§4.8 (*push*) primeiro**, ou em simultâneo, porque a oferta depende dele para chegar com o telemóvel bloqueado.
2. **Backend:** B1 (migração) → B4 (leitura, com testes) → B2/B3 → B5 → **B6 → B7 → B8 → B9** → B10/B11. Backend primeiro, como em toda a mudança de contrato.
3. **Frontend:** F1–F2 (onboarding) → F3 (online e oferta) → F4–F5 (gestão e plataforma).
4. Documentação e TRD nos dois repositórios, no mesmo ciclo.
5. **Teste real** com dois telemóveis e um BI verdadeiro, antes de abrir o registo a estafetas reais.

### 4.10 Pagamento online no checkout (carteira móvel), reembolsos e liquidação

- **Data:** 2026-10-12 · **Estado:** **rascunho — adiado pelo utilizador em 2026-10-12: ainda não há chave de API de um operador de pagamentos.** Não implementar antes da aprovação e de haver acesso ao operador
- **Âmbito:** fullstack · **Repositórios:** `ControleCore_BackEnd`, `ControleCore_FrontEnd`
- **Relação com o resto:** é o **pré-requisito do §4.9** (a taxa só se retém e liberta ao estafeta se o cliente a pagou no checkout). É também o item «Cobrança no checkout com gateway M-Pesa/e-Mola» que o backlog e o §4.1 deixaram como «projecto próprio». O §4.1 já deixou o encaixe: *«quando o gateway entrar, a venda da expedição passa a levar o método pré-pago em vez de `A_COBRAR_NA_ENTREGA`, não se cria `RegistroFinanceiro` a receber, e o acerto ignora esses pedidos»* (assunção 4).

#### 1. Objectivo

O cliente do Compra Fácil **paga no checkout**, pelo telemóvel (M-Pesa ou e-Mola), e só depois o pedido chega à loja. O sistema passa a **saber** se um pedido está pago — hoje não sabe: `Pedido.metodoPagamento` é uma intenção, e o dinheiro é cobrado à porta ou no balcão, com o M-Pesa registado à mão. Isto é uma mudança de natureza: o pedido torna-se um **facto financeiro imediato**, com reembolsos, conciliação e prestação de contas às empresas.

#### 2. O que existe hoje (verificado no código, 2026-10-12)

| Coisa | Estado |
| --- | --- |
| Pagamento online | **Não existe.** Nenhuma integração com operador ou agregador; `MetodoPagamentoCommerce` (`NUMERARIO`/`MPESA`/`EMOLA`) é só intenção |
| `Pedido` | Estados `CRIADO → CONFIRMADO → EM_PREPARACAO → PRONTO → EXPEDIDO → EM_ROTA → CONCLUIDO` (+ `FALHADA`, `CANCELADO`); `totalFinal`, `taxaEntrega`; **sem estado nem campos de pagamento** |
| Reserva de stock | `ReservaStock` com `estado` e **`expiraEm`** (já há expiração agendada): o encaixe natural para «pedido à espera de pagamento» |
| Conferência | `ConferirPedidoUseCase` **refaz o total** com o que foi de facto separado (rupturas, substituições): o valor pago no checkout pode **diferir** do final → reembolso parcial |
| Expedição | `ExpedirPedidoUseCase` cria a venda com pagamento `A_COBRAR_NA_ENTREGA` |
| Webhooks de entrada | Padrão já escrito e testado (`ReceberWebhookEntregaUseCase`): assinatura sobre o corpo cru, janela de tempo, idempotência por `@@unique`, `202` e processamento depois — **a reutilizar** |
| Tarefas agendadas / Redis | `@nestjs/schedule` e Redis existem |
| Segredos | `fly secrets`; variável nova entra no `.env.example` com o que acontece se faltar |

#### 3. O que se sabe do mercado (pesquisa de 2026-10-12 — **a confirmar com cada operador**)

| Via | O que apurei | Fonte |
| --- | --- | --- |
| **M-Pesa (Vodacom) — API directa** | Há um portal de desenvolvedor com chaves, ambiente de ensaio (*sandbox*) e produção, e operações de **cobrança (C2B)**, **pagamento (B2C)** e **reversão** (a reversão devolve uma transacção já concluída). Os detalhes vêm de bibliotecas de terceiros; a documentação oficial exige conta no portal | SDKs públicos (`emagombe/mpesa-api`, `tekmpesa` — Moçambique) — **não oficial** |
| **e-Mola (Movitel)** | **Não encontrei documentação pública de API.** O caminho é contactar a Movitel (apoio a empresas) e pedir documentação, ensaio e contrato | Resultado de pesquisa — **sem confirmação** |
| **PawaPay** | Obteve **licença de PSP do Banco de Moçambique** (filial Quidexplus Mozambique) e diz que passa a integrar comerciantes directamente; segundo outra fonte, o e-Mola só aparece para **pagamentos de saída**, e há conversações para alargar as cobranças. Declarações da própria empresa, **sem verificação independente** | techtrendske.co.ke, 2026-10-09 |
| **Regulação** | Desde 2019 o Banco de Moçambique distingue entidades de moeda electrónica, empresas de transferência e **agregadores de pagamentos** (quem cobra em nome de comerciantes). Não há registo público | Pesquisa — **confirmar legalmente (P11 do §4.9)** |
| **Interligação** | M-Pesa, e-Mola e mKesh estão interligados desde 2022 (transferências entre carteiras) | Banco de Moçambique |

**Conclusão honesta:** a via mais directa e mais documentada é a **API do M-Pesa**; o e-Mola precisa de contacto comercial e não se deve prometer antes de existir documentação. Por isso o desenho é **por adaptadores** (D2) e a primeira entrega é **só M-Pesa**.

#### 4. Requisito interpretado

1. Checkout com **M-Pesa** (e **e-Mola** quando houver acesso): o cliente indica o número da carteira, recebe o pedido de confirmação **no telemóvel** (PIN), e o ecrã mostra «a aguardar confirmação».
2. **Só depois de pago** o pedido chega à loja. Não pago em N minutos → cancela-se e libertam-se as reservas.
3. A **taxa de entrega** vem dentro do que o cliente paga (§4.9 D16). **Com frota da plataforma, o pagamento online é obrigatório**; com frota própria ou levantamento, é uma escolha (mantém-se o pagamento à porta/balcão).
4. **Reembolsos:** cancelamento antes da entrega, diferença da conferência (ruptura/substituição) e entrega falhada (regra do §4.9 P10).
5. **Prestação de contas à empresa:** o dinheiro entra na conta da plataforma; a mercadoria é **liquidada à empresa** (D4).
6. **Conciliação:** o que o sistema diz que recebeu tem de bater com o que o operador diz que enviou.

#### 5. Decisões de arquitectura

| # | Decisão | Alternativa rejeitada | Porquê |
| --- | --- | --- | --- |
| **D1** | **Um pagamento é uma entidade com máquina de estados própria** (`pagamentos`), separada do `Pedido`: `INICIADO → PENDENTE → CONFIRMADO` ou `FALHADO`/`EXPIRADO`/`INCERTO`, e depois `REEMBOLSADO_PARCIAL`/`REEMBOLSADO`. O `Pedido` ganha só o **resumo** (`estadoPagamento`, `totalPago`, `pagoEm`) | Campos soltos no `Pedido` | Um pedido pode ter **várias tentativas** (o cliente falha o PIN e repete) e vários reembolsos; cada um é uma linha com a sua referência e o seu histórico |
| **D2** | **Porta e adaptadores:** interface `GatewayPagamento` (`iniciarCobranca`, `consultarEstado`, `reembolsar`, `pagar`) em `domain/`, e **um adaptador por operador** (`MpesaGateway`, depois `EmolaGateway`/`PawaPayGateway`). Há também um **`GatewaySimulado`** para desenvolvimento e testes | Chamar a API do M-Pesa directamente dos casos de uso | Os operadores vão ser trocados ou somados (o e-Mola ainda não tem API conhecida); a regra de negócio não pode saber de URLs. O simulado deixa testar o fluxo inteiro sem dinheiro |
| **D3** | **Idempotência em todos os pontos:** cada tentativa tem uma `referenciaInterna` única (a chave que o operador recebe); um `webhook`/consulta repetido não confirma duas vezes (`@@unique([fornecedor, eventoExternoId])`); confirmar é um *update* condicional (`WHERE estado = 'PENDENTE'`) | Confiar em que o operador não repete | Os operadores repetem avisos, e o cliente carrega duas vezes. Um pagamento confirmado duas vezes é uma receita duplicada |
| **D4** | **A plataforma é o comerciante** (recebe tudo numa conta sua) e **liquida às empresas** a parte da mercadoria, **depois da entrega concluída** (D+1 ou semanal, P3). A taxa de entrega fica retida para o estafeta (§4.9 D16) | **Pagamento dividido** (mercadoria à empresa, taxa à plataforma) logo à cabeça; uma conta de comerciante por empresa | Não conto que os operadores ofereçam divisão; e uma conta por empresa obrigaria o cliente a **duas** confirmações (mercadoria e taxa). **Custo assumido:** a plataforma passa a **dever dinheiro às empresas** entre o pagamento e a liquidação, e a ser, para efeitos legais, quem cobra em nome de terceiros — **P1 (licença) é a primeira pergunta** |
| **D5** | **O resultado incerto é um estado, não um erro:** um tempo-limite do operador **não** dá `FALHADO`; passa a `INCERTO` e o servidor **consulta o estado** (a cada ~10 s durante 2 min, depois de forma espaçada até 24 h) até haver resposta. **Nunca** se cancela um pedido nem se deixa o cliente repetir o pagamento enquanto um anterior está `INCERTO` | Dar erro e deixar tentar de novo | O cliente pode ter sido **debitado** e o ecrã dizer «falhou»: ao repetir, paga duas vezes |
| **D6** | **O pedido nasce em `AGUARDA_PAGAMENTO`** (estado novo, antes de `CRIADO`): com a reserva de stock a expirar (`ReservaStock.expiraEm`, ~10 min). Pago → `CRIADO` e a loja vê-o; não pago → `CANCELADO` e reservas libertadas, pela mesma varredura que já expira reservas | Reservar sem estado; só criar o pedido depois de pago | Sem estado, um pedido pago «desaparece» se o ecrã fechar; e criar só depois de pago deixa o stock livre para outro durante o PIN |
| **D7** | **Valor verificado contra a nossa base de dados, nunca contra o que chega:** o valor, a moeda (`MZN`) e a empresa vêm do `Pedido`; um aviso do operador com valor diferente **não confirma** — fica para revisão do operador da plataforma | Aceitar o valor do aviso | Um aviso forjado ou mal formado não pode dar um pedido por pago |
| **D8** | **O número de telemóvel não se guarda em claro nos registos nem nos *logs*** (mascarado, `84•••••12`) e **o servidor limita os pedidos de confirmação** (por conta, por número e por IP) | Deixar enviar quantos pedidos se quiser | Sem limite, o checkout é uma forma de **enviar pedidos de PIN a qualquer número** — assédio e fraude |
| **D9** | **Reembolso por operação própria** (`reembolsos`, uma linha cada): total ou parcial, com motivo (`CANCELAMENTO`, `DIFERENCA_CONFERENCIA`, `ENTREGA_FALHADA`), executado pelo adaptador (reversão ou pagamento ao cliente) e **repetido com recuo** se falhar; falhando sempre, fica **«reembolso por fazer à mão»** num ecrã do operador | Reembolsar dentro da transacção do cancelamento | Uma chamada externa não pode estar dentro de uma transacção da base de dados, e um reembolso que falha não pode impedir o cancelamento |
| **D10** | **A diferença da conferência** (a loja separa menos do que foi pago) gera um **reembolso parcial automático** quando o pedido passa a `PRONTO`; se a conferência **aumentar** o total (substituição mais cara), **não se cobra mais**: a empresa absorve ou recusa a substituição | Pedir ao cliente que pague a diferença | Uma segunda cobrança a meio de um pedido é fricção e risco; o caso comum é faltar mercadoria, não sobrar |

#### 6. Plano de implementação

##### B — Backend

- **B1 — Dados (obrigatório).** Migração **aditiva**: `pagamentos` (`pedidoId`, `empresaId`, `fornecedor`, `metodo`, `msisdnMascarado`, `valor`, `moeda`, `estado`, `referenciaInterna` único, `referenciaExterna`, `expiraEm`, `confirmadoEm`, `respostaResumo` JSON **sem dados sensíveis**), `eventos_pagamento` (único por `fornecedor`+`eventoExternoId`, corpo cru para auditoria), `reembolsos`; `Pedido.estadoPagamento`, `totalPago`, `pagoEm`; valor novo `AGUARDA_PAGAMENTO` em `EstadoPedido`. **Os pedidos existentes ficam `NAO_APLICAVEL`** e todo o comportamento actual mantém-se. (`ALTER TYPE … ADD VALUE` não corre na mesma transacção que o usa: a migração separa-o.)
- **B2 — A porta e o simulado (obrigatório).** `domain/gateway-pagamento.ts` e `GatewaySimulado` (resultados escolhidos pelo número de teste: aprovado, recusado, sem saldo, *timeout*, **confirmação tardia**); testes de toda a máquina de estados **sem rede**.
- **B3 — Adaptador M-Pesa (obrigatório).** `MpesaGateway`: cobrança, consulta de estado e reversão/pagamento, com cifra da chave pública exigida pelo operador, *timeouts* explícitos e **sem repetir uma cobrança** (só consultas se repetem). Ensaio no *sandbox* do operador **antes** de produção. **Depende de conta no portal e de contrato — P2.**
- **B4 — Iniciar o pagamento (obrigatório).** `POST /commerce/pedidos/:id/pagamento` (conta do cliente; **o pedido tem de ser dele**): valida o pedido (`AGUARDA_PAGAMENTO`, não expirado, sem pagamento `PENDENTE`/`INCERTO`), o número e o limite de pedidos (D8), cria o `Pagamento` e chama o gateway. `GET /commerce/pedidos/:id/pagamento` devolve o estado (o ecrã consulta-o a cada 3 s).
- **B5 — Confirmar (obrigatório).** Dois caminhos para o mesmo resultado, ambos idempotentes (D3): o **aviso do operador** (`POST /pagamentos/webhook/:fornecedor`, `@Public()` **deliberado**, assinatura sobre o corpo cru e janela de tempo, `202` e processamento depois — o padrão de `ReceberWebhookEntregaUseCase`) e a **consulta de estado** (D5). Confirmar = *update* condicional `PENDENTE → CONFIRMADO` + valor/moeda verificados (D7) + `Pedido` `AGUARDA_PAGAMENTO → CRIADO`, **na mesma transacção**; notifica a loja (§4.7).
- **B6 — Expirar (obrigatório).** Tarefa agendada: pedidos `AGUARDA_PAGAMENTO` vencidos **sem pagamento `PENDENTE`/`INCERTO`** → `CANCELADO` e reservas libertadas; os `INCERTO` não se tocam (D5).
- **B7 — Reembolsos (obrigatório).** `ReembolsarPagamentoUseCase` (D9) e as três origens: cancelamento (cliente ou gestão), diferença da conferência (D10), entrega falhada (regra do §4.9 P10). Tarefa de repetição com recuo; ecrã do operador para os que falharam.
- **B8 — Liga ao resto (obrigatório).** `ExpedirPedidoUseCase` passa a criar a venda com pagamento **já cobrado** (método e referência do `Pagamento`), **sem** `RegistroFinanceiro` a receber, e a entrega com `metodoCobrado` preenchido — por isso o **acerto de numerário ignora estes pedidos** (assunção 4 do §4.1). Com `frotaEntrega = PLATAFORMA` (§4.9), o checkout **recusa `NUMERARIO`**.
- **B9 — Liquidação às empresas (obrigatório para abrir a empresas).** Tabela `liquidacoes_empresa`: o que a plataforma deve a cada empresa = mercadoria (e IVA) dos pedidos **concluídos** e pagos online, **menos** reembolsos, **menos** a taxa (que não é da empresa). Extrato por empresa; **a liquidação faz-se à mão pelo operador no início** (transferência bancária ou carteira), registada no sistema; automatizar (pagamento pelo adaptador) é melhoria. **A empresa só vê as suas.**
- **B10 — Conciliação (obrigatório).** Tarefa diária: pagamentos `CONFIRMADO`/`PENDENTE`/`INCERTO` do dia contra a consulta ao operador (e o extracto, se houver); **divergência = alerta** ao operador da plataforma, nunca correcção silenciosa. Relatório de totais por dia/método/empresa.
- **B11 — Transversal.** Variáveis de ambiente (secção 7), `.env.example` com o que acontece se faltarem (**sem as chaves, o pagamento online fica desligado e o checkout mantém o pagamento à porta**, nunca impede o arranque); auditoria de cada mudança de estado de dinheiro; permissões novas (`pagamentos.ver`, `pagamentos.reembolsar`, `liquidacoes.gerir`); mensagens pt/en; testes (secção 8).

##### F — Frontend

- **F1 — Checkout (obrigatório).** Escolha do método e do número (validação do prefixo por operador: o número pré-preenche-se com o da conta, mas pode ser outro), botão «Pagar», **ecrã de espera** («Confirme no seu telemóvel», contagem decrescente, consulta a cada 3 s) com resultados claros: pago, recusado, sem saldo, expirado, **incerto** («estamos a confirmar — não pague outra vez»). Quatro estados e `mensagemDeErro()`. Funciona em telemóvel e com a ligação a falhar.
- **F2 — Retomar (obrigatório).** O pedido `AGUARDA_PAGAMENTO` aparece em «Os meus pedidos» com «Pagar agora» e o tempo que resta; fechar o separador a meio não perde o pagamento.
- **F3 — Gestão (obrigatório).** O pedido mostra o pagamento (método, referência, estado, reembolsos); a **fila de pedidos** só inclui os pagos; ecrã do operador da plataforma para **reembolsos por fazer**, **divergências da conciliação** e **liquidações às empresas**; a empresa vê o seu extrato.
- **F4 — Configuração (obrigatório).** Na empresa, a escolha de **aceitar pagamento online** e (com a §4.9) a frota.
- **F5 — i18n e permissões na UI (obrigatório).** pt/en; a UI esconde, o servidor autoriza.

##### Opcional (cortar sob pressão)

- Segundo operador (**e-Mola**) e um agregador (PawaPay) como alternativa ao M-Pesa directo.
- Liquidação às empresas **automática**.
- Cartão bancário e QR.
- Pagamento por **referência** (o cliente paga fora do ecrã) e pagamento em **prestações**.

#### 7. Ficheiros e configuração

- **Backend, criar:** migração `…_pagamento_online`; `modules/pagamento/` (`domain/gateway-pagamento.ts`, `domain/estado-pagamento.ts`, `infrastructure/gateways/{simulado,mpesa}.gateway.ts`, `application/use-cases/{iniciar-pagamento,confirmar-pagamento,reembolsar-pagamento,liquidar-empresa,conciliar}.use-case.ts`, `application/tasks/{expirar-pagamentos,repetir-reembolsos,conciliar-diario}.task.ts`, `dto/`, `pagamento.controller.ts`, `pagamento-webhook.controller.ts`, `pagamento-gestao.controller.ts`, `pagamento.module.ts`) — cada regra com o seu `.spec`.
- **Backend, alterar:** `schema.prisma`; `criar-pedido.use-case.ts` (nasce `AGUARDA_PAGAMENTO` quando o método é online); `conferir-pedido.use-case.ts` (reembolso da diferença, D10); `cancelar-pedido*.use-case.ts` (reembolso); `expedir-pedido.use-case.ts` (venda já paga, B8); `transitar-estado-pedido.use-case.ts` (novo estado); `acertos-estafeta.use-cases.ts` (ignora pré-pagos); `app.module.ts`; `seed.ts` e `permissoes.guard.spec.ts`; `.env.example`.
- **Variáveis de ambiente (novas):** `PAGAMENTOS_GATEWAY` (`simulado` | `mpesa`; **por omissão `simulado` fora de produção e desligado em produção**), `MPESA_BASE_URL`, `MPESA_API_KEY`, `MPESA_PUBLIC_KEY`, `MPESA_SERVICE_PROVIDER_CODE`, `PAGAMENTOS_WEBHOOK_SEGREDO`; os nomes exactos fixam-se depois de ler a documentação oficial do operador. **Sem elas, o pagamento online fica desligado** (o checkout só mostra o pagamento à porta) — e o §4.9 não pode abrir a frota da plataforma.
- **Frontend, criar:** em `features/compra-facil`: `components/PagamentoMovel.tsx`, `EsperaDeConfirmacao.tsx`, `hooks/usePagamento.ts`, `api/pagamento.api.ts`; em `features/compra-facil-gestao`/`financeiro`: o painel de reembolsos, conciliação e liquidações; `locales/pt|en`.
- **Frontend, alterar:** `CheckoutPage.tsx`, `MeusPedidosPage`, o detalhe do pedido da gestão, o separador de pedidos (só pagos), `router/index.tsx`.
- **Docs, nos dois repositórios:** `plano_implementacao.md` e `TRD.md` (serviço novo e **pago** — taxas do operador —, variáveis, estados, endpoints).

#### 8. Verificação

- **Backend:** máquina de estados completa com o simulado (aprovado, recusado, sem saldo, expirado, **tempo-limite → incerto → confirmado depois**); **confirmar duas vezes não duplica** (aviso repetido, aviso + consulta); valor diferente **não confirma**; `AGUARDA_PAGAMENTO` expira e liberta reservas, mas **não** com um pagamento `INCERTO`; limite de pedidos de PIN por conta, número e IP; o cliente só paga o **seu** pedido; reembolso total e parcial, repetição com recuo e «por fazer à mão»; **diferença da conferência reembolsa**; a venda da expedição sai **sem conta a receber** e o acerto de numerário **ignora** pedidos pagos; liquidação só soma pedidos **concluídos**; a empresa só vê o seu extrato; um pagamento que falhou **não** cria o pedido na fila da loja; sem chaves, pagamento online desligado e arranque normal.
- **Frontend:** o ecrã de espera cobre pago, recusado, expirado e incerto; retomar um pedido a pagar; botão «Pagar» desactivado durante o pedido.
- **Manual (antes de produção):** ciclo completo no ambiente de ensaio do operador; **um pagamento real de valor mínimo**, e o seu reembolso; fechar o separador a meio; recusar o PIN; não responder ao PIN; conciliar o dia contra o operador.
- Comandos: `npm run build` e `npm test` nos dois repositórios.

#### 9. Riscos

| Risco | Tratamento |
| --- | --- |
| **A plataforma cobra em nome de terceiros** (pode ser «agregador de pagamentos» para o Banco de Moçambique) | **P1, antes de qualquer código de produção.** Alternativas: parceiro com licença (ex.: um PSP) que cobra e liquida, com a plataforma só a dar as ordens |
| **Cliente debitado e pedido não criado** (tempo-limite, aviso perdido) | D5 (`INCERTO` + consulta contínua) e a conciliação diária; reembolso à mão como última rede |
| **Pagamento duplicado** | D3 (referência única, confirmação condicional, bloqueio de nova tentativa durante `INCERTO`) |
| **Aviso forjado** | Assinatura + janela de tempo + valor verificado contra a nossa base (D7); o corpo nunca decide a empresa |
| **Abuso do pedido de PIN** | D8 (limites, número mascarado) |
| **Diferença entre o pago e o conferido** | D10 (reembolso parcial automático; nunca se cobra mais) |
| **Plataforma deve dinheiro às empresas** | Liquidação só de pedidos **concluídos**, extrato visível à empresa, conciliação diária, prazo curto (P3) |
| **Dependência de um operador** | D2 (adaptadores) e o simulado; sem chaves, o sistema continua a funcionar com pagamento à porta |
| **O operador muda a API** (bibliotecas de terceiros avisam que a API ainda se estabiliza) | Adaptador isolado, versão fixada, ensaio antes de cada mudança; ler a **documentação oficial**, não as bibliotecas |
| **e-Mola sem API conhecida** | Fora da primeira entrega; contacto comercial com a Movitel (P2) |

#### 10. Assunções (não bloqueantes, declaradas)

- **A1.** A primeira entrega é **só M-Pesa**; o e-Mola entra se e quando houver documentação.
- **A2.** O pedido espera **10 minutos** pelo pagamento antes de expirar (a reserva de stock segue esse prazo).
- **A3.** Pagamento online **opcional** no levantamento e na frota própria; **obrigatório** com frota da plataforma.
- **A4.** Só **MZN**.
- **A5.** A **taxa de entrega não se reembolsa** em cancelamento depois de o estafeta ter recolhido (regra a confirmar com a P10 do §4.9).
- **A6.** O **IVA** continua a ser da empresa (a venda é dela); a plataforma não factura a mercadoria.
- **A7.** Reembolsos vão **para o mesmo número** que pagou.

#### 11. Perguntas em aberto (bloqueiam a implementação)

- **P1 — Licença.** Cobrar em nome das empresas e reter a taxa exige licença de agregador/instituição de pagamento, ou parceria com quem a tenha? **Quem o confirma, e a quem se pergunta?** Sem esta resposta não há produção.
- **P2 — Operador e contrato.** **A SRG já tem (ou pode abrir) conta comercial M-Pesa e acesso ao portal de desenvolvedor da Vodacom?** E o e-Mola (Movitel)? Em alternativa, **um PSP/agregador** (ex.: PawaPay, que tem licença do Banco de Moçambique) — aceitas ir por aí? Taxas e prazos de cada um decidem a escolha.
- **P3 — Liquidação às empresas.** Prazo (D+1, semanal) e **meio** (transferência bancária ou carteira). Quem é o operador da plataforma que a executa?
- **P4 — Taxas do operador.** Cobradas sobre cada pagamento: **quem as paga** — a empresa (descontadas na liquidação), a plataforma (da margem) ou o cliente (acréscimo no checkout)?
- **P5 — Reembolso da taxa.** Depois de o estafeta recolher a mercadoria, um cancelamento devolve a taxa ao cliente? (liga ao §4.9 P10)
- **P6 — Substituição mais cara.** Confirmas a regra de **nunca cobrar mais** a meio do pedido (D10)?
- **P7 — Quando se abre.** O pagamento online abre a **todas** as empresas ou a um **piloto** (uma empresa, poucos clientes)? Recomendo piloto.

#### 12. Ordem de execução

1. **Respostas a P1 e P2** (licença e operador) — sem elas, só o que não toca em dinheiro real avança.
2. **B1 → B2** (dados, porta e simulado, **com testes de toda a máquina de estados**) → **B4 → B5 → B6** → **F1 → F2** (o cliente paga com o simulado, de ponta a ponta).
3. **B7 → B8** (reembolsos e a ligação à venda e ao acerto) → **B9 → B10 → F3** (liquidação e conciliação).
4. **B3** (adaptador M-Pesa) assim que houver acesso ao portal: ensaio completo; **depois um pagamento real de valor mínimo e o seu reembolso**.
5. **Piloto** com uma empresa (P7), e só depois o §4.9 abre a frota da plataforma.
6. Documentação e TRD nos dois repositórios, no mesmo ciclo.

### 4.11 Compras: todos os fornecedores no pedido e comparação por critérios

- **Data:** 2026-10-13 · **Estado:** **implementado na Fase 55** (aprovado em 2026-10-13 com os valores assumidos). Falta validar os pesos por omissão com quem compra e testar no browser.
- **Repositórios:** `ControleCore_BackEnd` e `ControleCore_FrontEnd`. Backend primeiro.

#### 1. Pedido e interpretação

Ao abrir «Novo pedido de compra», o utilizador quer (a) ver **todos** os fornecedores cadastrados no seletor e (b) poder **compará-los segundo critérios definidos**, para escolher bem a quem comprar.

Leitura: a escolha do fornecedor é hoje às cegas (uma lista de nomes). A comparação é uma **ajuda à decisão**, não um bloqueio: o comprador pode escolher qualquer fornecedor comprável, e o sistema diz como se classificam. «Todos» entende-se como **todos os fornecedores da empresa** — o isolamento por empresa mantém-se (ver P1).

#### 2. O que já existe (confirmado no código)

| Dado | Onde | Para a comparação |
|---|---|---|
| Fornecedores da empresa e **estado da relação** (`EM_CADASTRO`, `EM_ANALISE`, `ACTIVO`, `PREFERENCIAL`, `SUSPENSO`, `BLOQUEADO`, `ENCERRADA`) | `Fornecedor.estadoRelacao` | quem se pode comprar; `PREFERENCIAL` desempata |
| **Preço vigente** por produto e fornecedor, com moeda e vigência | `ProdutoFornecedor.custoCompra` / `PrecoFornecedor` | critério **preço** |
| Unidade do fornecedor, **factor de conversão**, **MOQ**, **múltiplo** | `ProdutoFornecedor` | custo por unidade base; viabilidade da quantidade |
| **Prazo real**, **pontualidade**, **cumprimento**, atraso médio | `calcularDesempenho` (`fornecedor/domain/desempenho-fornecedor.ts`, `GET /fornecedores/:id/desempenho`) | critérios prazo, pontualidade, cumprimento |
| **Dias de crédito** e condição de pagamento | `Fornecedor.diasCredito`, `condicaoPagamento` | critério condições de pagamento |

Hoje o seletor (`CriarPedidoModal`) usa `suppliersApi.getSuppliers()` e **esconde** os que não são `isActive`; não há nenhuma comparação.

#### 3. Decisões

- **D1 — O seletor mostra todos.** Todos os fornecedores da empresa, **preferenciais primeiro**; os que não se podem comprar (`EM_CADASTRO`, `EM_ANALISE`, `SUSPENSO`, `BLOQUEADO`, `ENCERRADA`) aparecem **desactivados com o motivo** em vez de desaparecerem — quem os procura percebe porque não pode, em vez de achar que «não existe». O servidor continua a recusar a emissão a quem não é comprável.
- **D2 — Comparação sobre as linhas do pedido.** Compara-se **para os produtos e quantidades que estão no pedido**, não «em geral»: o melhor fornecedor depende do que se compra. Sem linhas, o botão explica que é preciso acrescentar produtos.
- **D3 — Cinco critérios, com pesos.** **Preço total** do pedido, **pontualidade**, **prazo real**, **cumprimento** e **dias de crédito**. Pesos por omissão (a validar, P2): preço 40 · pontualidade 20 · prazo 15 · cumprimento 15 · crédito 10 (somam 100).
- **D4 — Pesos ajustáveis a dois níveis.** Por **empresa** (padrão, guardado, só quem gere compras) e **ao vivo** no painel (cursores que recalculam sem guardar). Mudar um peso nunca altera dados, só a ordem.
- **D5 — Normalização simples e explicável.** Cada critério vai a 0–100 **entre os candidatos desta comparação** (mínimo-máximo; no preço e no prazo, o menor é o melhor); a pontuação é a média ponderada. Um só candidato não tem com quem se comparar: mostra os valores sem classificação.
- **D6 — Dados em falta não se escondem.** Um critério sem dado (fornecedor novo, sem histórico) **não conta como zero**: a pontuação recalcula-se sobre os critérios que existem, com os pesos reponderados, e o fornecedor leva a marca «dados insuficientes» (menos de 3 pedidos entregues, ou sem preço para alguma linha). Um fornecedor **sem preço** para algum produto aparece com «cobre X de Y linhas» e **não é classificado como o mais barato** só por faltar custo.
- **D7 — Só o comparável.** Preços em **moeda diferente** de MZN não se comparam (não há câmbio no sistema): o fornecedor aparece, marcado «moeda não comparável», fora da classificação de preço. O custo compara-se **por unidade base** (`custoCompra` e `factorConversao`), para uma caixa de 6 e uma unidade não parecerem preços equivalentes. **Verificar na implementação** que `custoCompra` é por unidade do fornecedor e não por unidade base.
- **D8 — Viabilidade da quantidade.** Se a quantidade pedida não cumpre o **MOQ** ou o **múltiplo** do fornecedor, mostra-se o aviso («mínimo 12 cx», «múltiplos de 6») e a quantidade ajustada que seria necessária; não se altera sozinho.
- **D9 — Consultivo.** A escolha do fornecedor continua livre. Se o utilizador escolhe um fornecedor que **não** é o primeiro, o sistema pergunta **opcionalmente** o motivo (fica nas observações do pedido); nunca bloqueia (P4).
- **D10 — Sem IA.** É aritmética sobre os dados da empresa, reproduzível e auditável. Nenhuma chamada a serviços externos.

#### 4. Dados

Migração **aditiva**: `ComprasCriteriosComparacao` (um por empresa: `empresaId` único, `pesoPreco`, `pesoPontualidade`, `pesoPrazo`, `pesoCumprimento`, `pesoCredito`, inteiros ≥ 0, soma > 0, `atualizadoPorId`, datas). Sem registo, valem os pesos por omissão (D3). Nada se altera nas tabelas existentes.

#### 5. Backend

- **Domínio** `compra/domain/comparar-fornecedores.ts` (puro, com testes): recebe candidatos (preços por linha, desempenho, crédito, estado) e pesos; devolve, por fornecedor, os valores por critério, a pontuação por critério, a total, a posição, as marcas (dados insuficientes, moeda, linhas não cobertas, MOQ/múltiplo) e o motivo de exclusão.
- **Caso de uso** `CompararFornecedoresUseCase`: lê `ProdutoFornecedor` aprovados (`estadoMapeamento = APROVADO`) com o preço vigente, o desempenho (reutilizando `calcularDesempenho`, sem duplicar a definição de «entrega válida») e o crédito, **sempre com `empresaId` do contexto**.
- **Endpoints** (permissão de compras já existente): `POST /compras/comparacao-fornecedores` (`{ linhas: [{ produtoId, quantidade }], pesos? }`, máximo 50 linhas, `pesos` opcionais para o cálculo ao vivo) e `GET/PUT /compras/comparacao-fornecedores/criterios` (padrão da empresa; o `PUT` exige gerir compras).
- **Erros** novos nos catálogos pt/en (`compra.comparacao.*`): sem linhas, demasiadas linhas, produto de outra empresa, pesos inválidos.

#### 6. Frontend

- `CriarPedidoModal`: seletor com **todos** os fornecedores, estado e motivo (D1); botão **«Comparar fornecedores»** que abre um painel por baixo das linhas: tabela ordenada (fornecedor, total do pedido, prazo, pontualidade, cumprimento, crédito, pontuação, marcas), **cursores de pesos** que recalculam, **«Usar este fornecedor»** e «Guardar pesos como padrão» (só com permissão).
- Quatro estados em tudo (carregar, erro, vazio, resultado); layout que funcione em ecrã pequeno; i18n pt/en com paridade.
- Feature nova pequena em `features/compras` (`api`, `hooks`, `components/ComparacaoFornecedores.tsx`), sem tocar no resto.

#### 7. Riscos

- **Preço desactualizado:** a comparação é tão boa quanto o catálogo; mostra-se a **data de vigência** do preço e marca-se o que tem mais de 90 dias.
- **Pouco histórico** dá percentagens enganadoras (1 entrega = 100 % de pontualidade): daí D6.
- **Moeda e unidade** (D7): comparar o que não é comparável é o erro mais provável; fica explícito e testado.
- **Desempenho por pedido, não por produto:** a pontualidade é do fornecedor, não do artigo. Assume-se que é suficiente (P5).
- **Custo da consulta:** o desempenho percorre pedidos e recepções; com muitos fornecedores usa-se uma só consulta agregada e um tecto de pedidos por fornecedor (os mesmos 50 do histórico).

#### 8. Testes

Domínio (puro): normalização, pesos, reponderação com dados em falta, um só candidato, moeda diferente, MOQ/múltiplo, empate (preferencial desempata), pesos inválidos. Caso de uso: isolamento por empresa, fornecedor sem preço, produto de outra empresa. Frontend: a função de apresentação das marcas e o recálculo local dos pesos.

#### 9. Assunções

- **A1.** «Todos os fornecedores cadastrados no sistema» = **todos os da empresa** (nunca de outras empresas).
- **A2.** Os cinco critérios e os pesos por omissão da D3.
- **A3.** A comparação é **consultiva** (D9).
- **A4.** Só se comparam fornecedores com **mapeamento aprovado** do produto e preço vigente.
- **A5.** Moeda única, MZN (D7).

#### 10. Perguntas

- **P1 — «Todos»:** inclui também fornecedores do **portal B2B** (organizações globais) que a empresa ainda **não** tem cadastrados — para os convidar ou associar a partir do pedido? Assumido **não** nesta fase (é um fluxo de convite, projecto à parte).
- **P2 — Critérios e pesos:** confirma os cinco critérios e os pesos por omissão (40/20/15/15/10)? Quer outros (por exemplo **qualidade/devoluções** ou **distância**), para os quais **hoje não há dados** no sistema?
- **P3 — Prazo de entrega prometido:** o prazo que o fornecedor **promete** (não o histórico) não existe como dado por fornecedor; usa-se o real. Quer cadastrá-lo?
- **P4 — Motivo da escolha:** pedir (opcional) o motivo quando não se escolhe o primeiro classificado — sim ou não?
- **P5 — Pontualidade por fornecedor** (e não por produto): chega?

#### 11. Fases e ficheiros

**C1** domínio + testes → **C2** servidor + migração + catálogos de erro → **C3** seletor → **C4** painel de comparação → **C5** fecho (documentação, TRD, validação dos pesos).

- **BE (criar):** `compra/domain/comparar-fornecedores.ts` (+ spec), `compra/application/use-cases/comparar-fornecedores.use-case.ts`, DTOs, migração `..._compras_criterios_comparacao`. **(alterar):** `schema.prisma`, controller de compras, `src/i18n/{pt,en}/erros.json`, `.env.example` (nada), documentação.
- **FE (criar):** `features/compras/components/ComparacaoFornecedores.tsx`, `api` e `hooks` da comparação. **(alterar):** `CriarPedidoModal.tsx`, `locales/{pt,en}/compras.json`, documentação.

**Obrigatório para funcionar:** C1, C2, C4 e a parte do seletor. **Pode cortar-se:** a configuração de pesos por empresa (C2 parcial), o aviso de preço antigo, o motivo da escolha (D9).

### 4.12 Transferências entre armazéns: várias linhas, stock de origem à vista e histórico

- **Data:** 2026-10-13 · **Estado:** **implementado na Fase 57** (aprovado em 2026-10-13; a transferência directa, D6, ficou de fora).
- **Repositórios:** `ControleCore_BackEnd` e `ControleCore_FrontEnd`. Backend primeiro.

#### 1. Pedido e interpretação

O utilizador quer que o ecrã de transferência (a) **liste os produtos em massa**, com a quantidade existente no armazém de origem «e tudo o mais» que facilite a decisão; (b) transfira **vários produtos de uma vez**; e (c) que cada transferência fique **registada**, com **histórico**: no armazém de origem entra nos movimentos como **saída** e no de destino como **entrada**, referindo o que foi transferido.

#### 2. O que já existe (confirmado no código)

- O fluxo `TransferenciaLoja` (`necessidade/`): `SOLICITADA → APROVADA → EXPEDIDA → RECEBIDA` (ou `CANCELADA`). A aprovação **reserva** o stock da origem; a expedição regista um movimento **`OUT`** na origem («Transferência para loja (expedição) — XXXXXXXX») e põe a quantidade **em trânsito** no destino; a recepção regista um movimento **`IN`** no destino («Transferência entre lojas (recepção) — XXXXXXXX») e acerta a divergência (`quantidadeExpedida` − `quantidadeRecebida`). Ambos passam pelo `RegisterMovementUseCase` (auditoria e recálculo de necessidades).
- `TransferenciaLoja` é **de um só produto**; origem e destino são **lojas** (o armazém de origem escolhe-se na aprovação, o de destino é o «principal» da loja); `origemArmazemId` e `destinoArmazemId` já existem no modelo.
- A ligação do movimento à transferência é **só texto** no campo `reason` (oito caracteres do id): não se consulta, não se filtra e não se abre.
- Existe também `POST /stock/transferencia` (`TransferStockUseCase`), que o frontend tem em `stock.api.ts`.

**Portanto o essencial do pedido sobre movimentos já acontece; o que falta é torná-lo visível e ligado, e o ecrã de pedido.**

#### 3. Decisões

- **D1 — Um pedido, várias linhas.** Mantém-se uma `TransferenciaLoja` por produto (não se mexe na máquina de estados nem nos testes existentes) e acrescenta-se **`grupoId`** (e `referencia` legível, «TRF-2026/00012»): um pedido em massa cria N transferências com o mesmo grupo, e o ecrã mostra-as agrupadas. A aprovação, a expedição e a recepção continuam a poder ser feitas **por linha** (uma linha pode ser aprovada em parte ou cancelada sem afectar as outras) e **em lote** («aprovar todas»).
- **D2 — Armazéns escolhidos logo no pedido.** Origem e destino passam a ser **armazéns** (e a loja deduz-se deles). Permite também **mover entre armazéns da mesma loja** (Reserva → Sala de Vendas), que hoje não tem caminho. A regra de a origem e o destino serem armazéns **diferentes** é do servidor.
- **D3 — A lista em massa.** Ao escolher o armazém de origem, o ecrã mostra uma tabela dos produtos **com stock aí**: físico, reservado, **disponível** (o único que se pode transferir), mínimo, stock no destino e, na linha, uma quantidade (limitada ao disponível), com pesquisa, filtro por categoria, «seleccionar todos com stock» e totais (n.º de linhas e de unidades). Linhas sem disponível aparecem desactivadas, com o motivo (reservado, quarentena).
- **D4 — Movimentos ligados.** `StockMovement` ganha **`transferenciaId`** (nulo, com chave estrangeira); a expedição e a recepção preenchem-no, e o texto do `reason` continua a existir. O separador **Movimentos** passa a mostrar «Transferência TRF-… → *destino*» na saída e «Transferência TRF-… ← *origem*» na entrada, com a ligação ao detalhe. Os movimentos antigos ficam sem ligação (o texto mantém-se).
- **D5 — O histórico.** Uma lista de transferências com filtros (estado, armazém ou loja, produto, datas), pesquisa pela referência e o **detalhe com a linha do tempo**: solicitada, aprovada, expedida e recebida — quem e quando —, quantidades pedida, expedida e recebida, **divergência** e o motivo do cancelamento. Exportável.
- **D6 — Transferência directa (opcional, P1).** Para mover dentro da mesma loja sem as quatro etapas: expedir e receber numa só acção (saída e entrada na mesma transacção), com permissão própria e o mesmo registo.

#### 4. Dados

Migração **aditiva**: `transferencias_loja.grupoId` e `.referencia` (a referência com numeração por empresa e ano, como `numeroPedido`), e `stock_movements.transferenciaId` (FK, índice). Sem alterar colunas existentes. As transferências antigas ficam sem grupo (cada uma é o seu grupo) e com referência gerada por *backfill*.

#### 5. Backend

- `POST /transferencias-loja/em-massa` (`{ origemArmazemId, destinoArmazemId, motivo?, linhas: [{ produtoId, quantidade }] }`, máx. 100 linhas): valida a **disponibilidade** de cada linha (físico − reservado − quarentena/bloqueio), recusa armazéns iguais, linhas repetidas e produtos de outra empresa, e cria o grupo **numa transacção** (ou tudo, ou nada).
- `GET /transferencias-loja/armazens/:id/disponivel`: os produtos com stock num armazém, com físico, reservado, disponível, mínimo e o stock no armazém de destino (`?destino=`), paginado e com pesquisa.
- `POST /transferencias-loja/grupos/:grupoId/decidir|expedir|receber` (lote), reutilizando os casos de uso por linha.
- `GET /transferencias-loja` ganha filtros e o detalhe devolve a linha do tempo.
- `RegisterMovementUseCase` aceita `transferenciaId`; a expedição e a recepção passam-no. Tudo escopado por `empresaId`.

#### 6. Frontend

Nova «Nova transferência» em ecrã largo: armazém de origem e de destino no topo, tabela em massa (D3) com selecção e quantidades, resumo fixo e «Solicitar transferência»; histórico agrupado por referência com detalhe e linha do tempo; Movimentos com a origem/destino. Quatro estados em tudo, ecrã pequeno, i18n pt/en.

#### 7. Riscos

- **Concorrência:** duas transferências do mesmo produto não podem reservar o mesmo disponível — a validação e a reserva fazem-se na mesma transacção, com a actualização condicional já usada na aprovação.
- **Retrocompatibilidade:** o fluxo de um produto e o das necessidades (`CriarTransferenciaDeNecessidade`) têm de continuar iguais; o `grupoId` é opcional.
- **Desempenho** da lista em massa em armazéns com milhares de produtos: paginação e pesquisa no servidor.
- **Dois mecanismos de transferência** (`TransferenciaLoja` e `POST /stock/transferencia`): convém decidir se o segundo se mantém (P2).

#### 8. Testes

Disponibilidade (reservado, quarentena), atomicidade do pedido em massa (uma linha inválida não cria nenhuma), armazéns iguais, produto de outra empresa, expedição e recepção com `transferenciaId`, divergência, direccção do movimento (saída na origem, entrada no destino), concorrência.

#### 9. Assunções

- **A1.** A transferência continua com as etapas (pedido, aprovação, expedição, recepção); a directa é opcional (D6).
- **A2.** Os movimentos já são saída na origem (ao expedir) e entrada no destino (ao receber): o pedido do utilizador cumpre-se **ligando-os** à transferência e mostrando-os.
- **A3.** «Armazém de origem/destino» substitui «loja» no ecrã; a loja deduz-se.

#### 10. Perguntas

- **P1 — Directa:** quer a transferência **directa** (sem aprovação/expedição/recepção) para mover entre armazéns da mesma loja? Quem a pode fazer?
- **P2 — `POST /stock/transferencia`:** mantém-se, ou o fluxo único passa a ser o `TransferenciaLoja`?
- **P3 — Quem aprova:** o limite de quem pode aprovar transferências em massa (uma regra de valor ou de quantidade)?

#### 11. Fases e ficheiros

**T1** dados + pedido em massa → **T2** o ecrã → **T3** movimentos ligados → **T4** histórico → **T5** fecho.

- **BE:** `schema.prisma` e migração; `necessidade/application/use-cases/` (criar em massa, disponível, lote), `stock/.../register-movement.use-case.ts`, `transferencia-loja.controller.ts`, catálogos de erro.
- **FE:** `features/transferencias/` (ecrã novo, histórico, detalhe), separador Movimentos de `features/stock`, i18n.

**Obrigatório:** T1–T3. **Pode cortar-se:** a transferência directa, a exportação e os filtros avançados do histórico.

### 4.13 Clientes online no CRM e pedidos online com os dados completos do cliente

- **Data:** 2026-10-13 · **Estado:** **implementado na Fase 58** (aprovado em 2026-10-13; os pedidos mostram os dados **actualizados** do cliente, e a cópia do pedido é o registo).
- **Repositórios:** `ControleCore_BackEnd` e `ControleCore_FrontEnd`. Backend primeiro.

#### 1. Pedido e interpretação

(a) O **CRM** deve listar toda a informação dos clientes e, em particular, a **lista completa dos clientes que compraram na loja online**. (b) O ecrã de **pedidos online** deve mostrar o **máximo de dados** de quem faz o pedido, e essa informação deve **ficar registada** no pedido.

#### 2. O que já existe (confirmado no código)

- Um cliente da loja online é um `Cliente` da empresa **com** uma `ContaCliente` (palavra-passe ou Google, e-mail verificado, último acesso) e uma `ContaClienteEmpresa`. O CRM lista **todos** os `Cliente` (balcão e online misturados), sem dizer de onde vêm nem quanto compraram online.
- O `Pedido` guarda só `clienteId`, `contaClienteId` e `enderecoId`: **não há cópia** dos dados no momento do pedido. Se o cliente mudar o telefone ou a morada, os pedidos antigos mudam com ele.
- A gaveta do pedido mostra o nome, o telefone («sem telefone» quando falta) e a loja; e, nos pedidos de entrega, a morada com o contacto. Estão por mostrar o e-mail, o NUIT, o estado da conta, o historial do cliente e as moradas.
- `EnderecoCliente` (editável) tem o contacto, o bairro, a cidade, a província e as coordenadas.

#### 3. Decisões

- **D1 — O pedido guarda uma cópia.** No momento da criação, o `Pedido` grava **`clienteNome`, `clienteTelefone`, `clienteEmail`, `clienteNuit`** e **`enderecoSnapshot`** (JSON com a morada de entrega e o contacto, coordenadas incluídas). É o **registo** do que o cliente deu **naquele** pedido, e não muda depois. O ecrã mostra a cópia, e, quando difere do cadastro actual, assinala-o.
- **D2 — CRM com a origem.** A lista de clientes ganha a coluna e o filtro **«Origem»**: *Loja online*, *Balcão* ou *Ambos*, e um filtro rápido **«Compraram online»** com o número de pedidos online, o valor total, o último pedido, e o estado da conta (verificada, Google, último acesso). A lista **completa** com paginação e pesquisa (nome, e-mail, telefone, NUIT).
- **D3 — O detalhe do cliente.** Uma secção **«Compras online»** com os pedidos (número, estado, total, data, loja, entrega ou levantamento), as **moradas** guardadas e os contactos, ao lado do que o CRM já mostra (pontos, total gasto, segmentos, eventos, Visão 360).
- **D4 — Pedidos online completos.** A gaveta do pedido passa a ter o bloco **«Cliente»**: nome, telefone, e-mail, NUIT, estado da conta, n.º de pedidos anteriores e total gasto, a **morada de entrega completa** (com contacto, referência e uma ligação ao mapa) e o método de pagamento, e uma ligação **«Ver cliente no CRM»**. A tabela ganha o telefone e a morada resumida.
- **D5 — Só o que o cliente deu.** «O máximo de dados» é o que o cliente forneceu ao registar-se e ao pedir; **não se recolhem** dados novos (nem se pede BI). Os dados pessoais ficam atrás das permissões que já protegem os pedidos (`VER_PEDIDOS_COMMERCE`) e os clientes (CRM); **cada visualização do detalhe não se audita** nesta fase (P3).
- **D6 — Isolamento.** Só os clientes **desta empresa**: a conta de cliente única entre empresas (plano §4.4) não alarga o que uma empresa vê.

#### 4. Dados

Migração **aditiva**: `pedidos.clienteNome`, `.clienteTelefone`, `.clienteEmail`, `.clienteNuit` (texto, nulos) e `.enderecoSnapshot` (JSON, nulo). *Backfill* dos pedidos existentes a partir do cliente e da morada **actuais**, marcados como `snapshotAproximado = true` (verdadeiro só para estes): são o melhor que há, e não se apresentam como o registo original.

#### 5. Backend

- `CriarPedidoUseCase` grava a cópia (dentro da transacção que cria o pedido).
- `GET /clientes` (`cliente.controller`) ganha `origem` (`ONLINE|BALCAO|AMBOS`), `somenteOnline`, indicadores (`pedidosOnline`, `totalOnline`, `ultimoPedidoOnline`) e o estado da conta; `GET /clientes/:id` (e a Visão 360, `GET /crm/clientes/:id/…`) devolve também os pedidos online e as moradas. Consultas agregadas, sem N+1, sempre com `empresaId`.
- `GET /commerce/gestao/pedidos[/:id]` devolve o bloco `cliente` (cópia + actual + indicadores) e o `enderecoSnapshot`.

#### 6. Frontend

CRM: coluna e filtro «Origem», filtro «Compraram online», colunas de compras online e secção «Compras online» no detalhe. Pedidos: bloco «Cliente» na gaveta e telefone/morada na tabela. Quatro estados em tudo, ecrã pequeno, i18n pt/en.

#### 7. Riscos

- **Dados pessoais:** guardar uma cópia **duplica** dados pessoais por pedido. É deliberado (registo do que se declarou) e fica nos mesmos acessos dos pedidos; convém validar o prazo de retenção (P3).
- **Backfill aproximado:** pedidos antigos mostram o cliente de hoje; marcados.
- **Desempenho** do agregado de pedidos online na lista de clientes: uma só consulta agrupada.

#### 8. Testes

Cópia gravada na criação e imutável depois de editar o cliente; origem (online, balcão, ambos); agregados; isolamento por empresa; *backfill* marcado; apresentação do bloco «Cliente» com dados em falta.

#### 9. Assunções

- **A1.** «Clientes que compraram na loja online» = clientes com pelo menos um pedido (qualquer estado) — filtro por estado como opção.
- **A2.** «O máximo de dados» = o que o cliente deu; sem recolha nova.
- **A3.** O registo é uma cópia no pedido, não um histórico de versões do cliente.

#### 10. Perguntas

- **P1 — Pedidos cancelados** contam como «compraram»? Assumido que não aparecem nos totais, mas o cliente aparece.
- **P2 — Backfill:** aceita pedidos antigos com os dados actuais, marcados como aproximados?
- **P3 — Retenção e auditoria:** durante quanto tempo se guardam estas cópias e quer registar quem vê os dados de um cliente (como nos documentos dos estafetas)?

#### 11. Fases e ficheiros

**K1** dados e registo → **K2** servidor → **K3** CRM → **K4** pedidos → **K5** fecho.

- **BE:** `schema.prisma` e migração; `commerce/application/use-cases/criar-pedido.use-case.ts`, `listar-pedidos-gestao.use-case.ts` e o detalhe do pedido, `cliente/` e `crm/visao360/` (lista e detalhe de clientes), catálogos de erro.
- **FE:** `features/crm/` (lista, filtros, detalhe), `features/compra-facil-gestao/` (gaveta e tabela), i18n.

**Obrigatório:** K1, K2, K4 e a coluna «Origem». **Pode cortar-se:** a auditoria de visualização e o filtro por estado.

### 4.14 Mandarim (`zh`) no Multilíngua

- **Data:** 2026-10-20 · **Estado:** **aprovado em 2026-10-20 ("podes iniciar")**, com as recomendações da análise como assunções (A1–A4). **Implementado em 2026-10-20 (Fase 62, M1 a M4)**; falta o M5 — teste real da voz e verificação no browser, que são do utilizador. A revisão do chinês foi indicada como feita em 2026-10-20.
- **Repositórios:** `ControleCore_BackEnd` e `ControleCore_FrontEnd`. Backend primeiro.

#### 1. Pedido e interpretação

Acrescentar o mandarim às línguas da interface, das mensagens do servidor, dos e-mails e da Mayra (texto e voz), com o português como origem e recurso final (como em §4.2). Não se traduz o conteúdo escrito pelos utilizadores (produtos, notas).

#### 2. O que já serve

`idioma` é texto na base de dados (**sem migração**). Uma língua nova é uma entrada em `IDIOMAS` (FE) e `IDIOMAS_SUPORTADOS` (BE), um ficheiro por namespace em `src/locales/zh/` (FE) e `src/i18n/zh/` (BE), e o `DefinirIdiomaDto` valida-a sozinho. O detector do browser escolhe `zh` a quem tem o browser em `zh-*`.

#### 3. Decisões e assunções

- **D1 — Chinês simplificado, código `zh`**, locale `Intl` `zh-CN`, `<html lang="zh-CN">`. `zh-TW` do browser cai em `zh` (simplificado).
- **D2 — Os ramos `'en'` hardcoded passam a `Record<Idioma, …>`**, para o compilador obrigar a completar cada língua. Com `zh`, um ternário `idioma === 'en' ? … : …` cairia em português **sem erro**.
- **D3 — Plural:** o mandarim só tem `other`; o teste de paridade normaliza os sufixos de plural por língua.
- **D4 — Teste novo:** paridade dos `{{placeholders}}` entre `pt` e `zh`.
- **D5 — `zh` carrega sob pedido** (`import()`); `pt` e `en` continuam no bundle. O `pt` é o recurso final, logo o ecrã nunca mostra chaves cruas. Se o browser já pede `zh`, carrega-se antes do primeiro render.
- **D6 — Tipo de letra:** pilha do sistema (`PingFang SC`, `Microsoft YaHei`, `Noto Sans CJK SC`); sem web font CJK.
- **D7 — Mayra:** prompt de texto com instrução de idioma por língua; persona base e de voz passam a «responda no idioma do utilizador»; análises assíncronas por `Record`; `SpeechRecognition`/`speechSynthesis` do browser seguem o idioma da conversa/da interface (`zh-CN`). A voz do Gemini Live continua sem `languageCode` fixo.
- **D8 — Glossário** fechado antes de traduzir (stock 库存, armazém 仓库, fornecedor 供应商, IVA 增值税, estafeta 配送员…); siglas e marcas locais (NUIT, M-Pesa, e-Mola, BI, MT) ficam como estão.

**Assunções (a corrigir pelo utilizador):** **A1** só simplificado; **A2** âmbito completo, por fases (M2 antes de M3); **A3** moeda `MT 1,234.50` (ponto decimal, como em inglês); **A4** o chinês traduzido por Claude é publicado e **revisto depois por pessoa fluente** (mesma decisão do inglês, 2026-10-01) — a revisão é um item aberto do backlog, não está feita.

#### 4. Riscos

- Tradução sem revisão humana: erros num idioma que a equipa não lê passam despercebidos.
- Qualidade/latência da voz do Gemini Live em mandarim: só se confirma ao ouvir.
- Tamanho do bundle: contido por D5.

#### 5. Ficheiros

- **BE:** `src/shared/idiomas.ts`, `configuracao-i18n.ts`, `src/i18n/zh/*`, `utils/email.templates.ts`, `ai-copilot-prompt.service.ts`, `personas/*`, `analisar-*-mayra.use-case.ts`, `decidir-adesao`, `registar-fornecedor-publico`, `onboarding-empresa`, `registo-estafeta` (use-case e DTO).
- **FE:** `src/i18n/index.ts`, `paridade.test.ts`, `src/locales/zh/*`, `SelectorIdioma.tsx`, `formatMoeda.ts`, `useGeminiVoice.ts`, `MessageBubble.tsx`, `RegistoEstafetaPage.tsx`, `types/onboarding.ts`, `index.html`/CSS (tipos de letra).

### 4.15 Poderes do Super Admin (operador da plataforma)

- **Data:** 2026-10-26 · **Estado:** **aprovado em 2026-10-26 («aprovo»)**, com as recomendações de P1 a P4 como decisões. **S0, S1, S2a, S2b, S3 e S4 concluídas (Fases 65 a 68, 70 e 71, 26/10–31/10/2026).** P2, P5 e P7 decididos pelo utilizador em 26/10/2026 (bloqueio total; POS incluído com aviso; 30 dias de graça). Próxima: S5 (opcional).
- **Repositórios:** `ControleCore_BackEnd` e `ControleCore_FrontEnd`. Backend primeiro em cada fase.
- Os «§N» dentro desta subsecção são da numeração do próprio plano.

#### 1. Objectivo

O Super Admin é quem opera a plataforma ControlBusiness: aprova clientes, decide o que cada um contrata, presta suporte e responde quando algo corre mal. Hoje tem poucos poderes próprios, e vários dos que tem **não lhe são exclusivos**: o ADMIN de qualquer empresa também os tem. Este plano fecha primeiro esses furos e depois dá ao Super Admin o que lhe falta para operar o negócio.

#### 2. O que o Super Admin pode fazer hoje (levantado do código em 2026-10-26)

| Área | O que existe | Exclusivo do Super Admin? |
|---|---|---|
| Adesões | Fila, ficha, aprovar/recusar (`/adesoes`) | **Sim** — `RolesGuard` |
| Super Admins | Listar e criar (`/super-admins`, Fase 64) | **Sim** — `RolesGuard` |
| Estafetas da plataforma | Lista, documentos, conferir, suspender (`/plataforma/estafetas`) | **Sim** — `RolesGuard` |
| Empresas | Listar todas, editar, branding, suspender, **apagar em cascata** (`/empresas`) | **Não** — só `@Permissao`, que o ADMIN contorna; os use-cases não comparam o `id` com o `empresaId` de quem pede |
| Catálogo de módulos | Criar, editar, activar, apagar (`/modulos`) | **Não** — idem |
| Criar empresa sem adesão | `POST /empresas/onboarding` (empresa + ADMIN + trial) | **Não** — é `@Public()` e sem limite de pedidos: qualquer pessoa salta a fila de adesões |
| Painéis do sistema | `/relatorios/dashboard/sistema`, `/relatorios/procura-online/sistema` | **Não** — `@Permissao('SUPER_ADMIN_ONLY')` deixa passar o ADMIN |
| Utilizadores | Ver todos, editar, repor senha e PIN, apagar, em qualquer empresa | Sim nos use-cases; mas `POST /users` aceita `role: SUPER_ADMIN` de um ADMIN |
| Perfis de sistema | Alterar permissões dos perfis comuns | Sim (`AssignPermissionsUseCase`) |
| Auditoria | Ver os registos de todas as empresas | Sim |
| Operação (vendas, stock, caixa…) | Os menus aparecem-lhe todos | Sem `empresaId`: conforme o use-case, vê os dados de **todas** as empresas misturados ou recebe erro |
| Assinaturas e pagamentos | **Nada.** Os modelos `Assinatura`, `AssinaturaModulo` e `Pagamento` existem, sem nenhuma rota de gestão | — |
| Expiração | **Nada.** O `ModuloAccessGuard` só olha a `estado` (`ATIVA`/`TRIAL`), nunca `dataFim` nem `trialAte`, e nenhum processo muda o estado: **um trial nunca acaba** | — |
| MFA | Colunas `mfaActivo` e `mfaSegredoEncriptado` em `users`, **sem código que as use** | — |

Também encontrado e **a confirmar no browser**: o frontend chama `GET /empresas/:id` (detalhes da empresa) e o backend não tem essa rota — o modal de detalhes deve estar a falhar com 404.

#### 3. Decisões

- **D1 — A autoridade da plataforma usa sempre `RolesGuard` + `@Roles(SUPER_ADMIN)`**, como as adesões. `@Permissao` fica declarada ao lado (para um futuro role de operador), mas nunca é a única guarda: o bypass do `PermissoesGuard` é certo para um tenant e errado para a plataforma.
- **D2 — As rotas novas da plataforma vivem sob `/plataforma/...`** (já existe `/plataforma/estafetas`). As rotas de `empresas` que o ADMIN usa para a **sua** empresa ficam onde estão e passam a comparar `id` com `user.empresaId`.
- **D3 — Fase S0 antes de qualquer poder novo.** Dar mais poderes ao Super Admin enquanto o ADMIN de um cliente os partilha é alargar o furo.
- **D4 — Modo suporte em vez de dar `empresaId` ao Super Admin.** Uma sessão de suporte de curta duração (1 h), emitida para uma empresa escolhida, com `suporteDe: <superAdminId>`; só leitura por omissão, escrita exige motivo; cada pedido fica na auditoria com o Super Admin verdadeiro. Fora desse modo, os menus operacionais deixam de aparecer ao Super Admin.
- **D5 — A expiração liga-se só depois de um levantamento.** Activar a verificação de `dataFim`/`trialAte` cortaria hoje o acesso a quem está em trial desde sempre. Primeiro um relatório (quantas empresas ficariam bloqueadas), depois a decisão de prolongar, e só então o cron.

#### 4. Plano por fases

##### S0 — Fechar os furos de autorização (urgente)

- `EmpresaController`: `GET /empresas`, `PATCH /:id/status`, `DELETE /:id` → `RolesGuard` + `@Roles(SUPER_ADMIN)`. `PATCH /:id` e `PATCH /:id/branding`: Super Admin em qualquer empresa; ADMIN só quando `id === user.empresaId` (403 caso contrário).
- `GET /empresas/:id` (detalhes) — criar a rota que o frontend já chama, só Super Admin.
- `POST /empresas/onboarding`: deixa de ser `@Public()`; passa a Super Admin (é o «Nova empresa» de `/empresas`). A entrada pública é a adesão.
- `ModuloController`: escrita (`POST`, `PATCH`, `DELETE`) só Super Admin. A leitura fica como está.
- `CreateUserUseCase`/`UpdateUserUseCase`: quem não é Super Admin não atribui `SUPER_ADMIN` (403). `ADMIN` entre colegas da mesma empresa: ver P1.
- `/relatorios/dashboard/sistema` e `/relatorios/procura-online/sistema` → `RolesGuard`.
- **Testes:** um spec por guarda nova, com um ADMIN de outra empresa a receber 403 (o caso que hoje passa).
- **Operacional (do utilizador):** confirmar que as contas iniciais (SA001 e SA002) já não têm a senha do seed. *(Concluído em 2026-12-29, Fase 139.)*

##### S1 — Contas de Super Admin seguras

- MFA por TOTP, **obrigatório para o Super Admin**: activação com QR, segredo cifrado em `mfaSegredoEncriptado` (as colunas já existem), código pedido no login a seguir à senha. Biblioteca TOTP nova → TRD §6. Precisa de uma chave de cifra nova em `fly secrets` (entra no `.env.example` com o que acontece se faltar).
- `PATCH /super-admins/:id/estado` (desactivar/reactivar, com motivo) e `POST /super-admins/:id/repor-senha`. O `ReenviarSenhaUseCase` actual recusa quem não tem empresa, e um Super Admin não tem.
- Regra: não se desactiva o último Super Admin activo, nem a própria conta. Update condicional numa `$transaction`, para que dois pedidos em simultâneo não desactivem os dois últimos.
- Frontend: no `SuperAdminsCard`, as acções por linha; um ecrã de MFA no perfil e no login.

##### S2 — Assinaturas e cobrança

- `GET /plataforma/empresas/:id/assinatura` (plano, módulos, estado, datas, pagamentos).
- `PATCH /plataforma/empresas/:id/assinatura`: acrescentar ou retirar módulos (`AssinaturaModulo`, com `precoAcordado`), mudar ciclo e valor, prolongar trial (`trialAte`), mudar estado (`SUSPENSA`, `CANCELADA`, `ATIVA`). Sempre com motivo; sempre auditado.
- `POST /plataforma/empresas/:id/pagamentos`: registar um pagamento recebido por fora (transferência, M-Pesa). Valores em `Decimal`, como o schema.
- Relatório «antes de ligar» (D5): empresas por estado, e quantas ficariam sem acesso com a verificação de datas.
- Depois da decisão: `ExpirarAssinaturasTask` (`@Cron` diário) — `TRIAL` com `trialAte` passado → `EXPIRADA`; `ATIVA` com `dataFim` + `diasToleranciaPagamento` passado → `EM_ATRASO` e depois `SUSPENSA`. Transições condicionais (`WHERE estado = ...`). E-mail ao ADMIN da empresa antes de expirar.
- Frontend: separador «Assinatura» nos detalhes da empresa em `/empresas`.

##### S3 — Modo suporte

- `POST /plataforma/suporte/entrar` `{ empresaId, motivo, escrita?: boolean }` → cookie de sessão de suporte, 1 h, com `empresaId` e `suporteDe`. `POST /plataforma/suporte/sair`.
- Um guarda global recusa escrita (`POST`/`PATCH`/`DELETE`) em sessão de suporte sem `escrita: true`. Na auditoria, o `userId` é o do Super Admin verdadeiro, com `suporteDe` ao lado.
- A empresa vê, na sua auditoria, que houve uma sessão de suporte (quem, quando, motivo).
- Frontend: botão «Entrar em modo suporte» nos detalhes da empresa; faixa fixa no topo durante a sessão («Em suporte a <empresa> — sair»); fora do modo, a Sidebar do Super Admin mostra só o grupo da plataforma.
- Acções de suporte comuns: desbloquear um utilizador bloqueado por tentativas (`bloqueadoAte`, `tentativasLoginFalhadas`) e repor a senha do ADMIN de uma empresa (já possível hoje; passa a estar no ecrã da empresa).

##### S4 — Painel da plataforma

- O cartão «Actividade recente do sistema», que hoje é um espaço vazio, passa a mostrar os eventos da plataforma a partir do `AuditLog`: adesões, empresas criadas, suspensas e apagadas, Super Admins criados, sessões de suporte.
- KPIs novos: trials a expirar em 7 dias, empresas em atraso, receita recorrente mensal (soma de `valorTotal` das assinaturas activas, por ciclo).
- Auditoria: filtro por empresa para o Super Admin.

##### S5 — Avisos da plataforma (opcional)

- `POST /plataforma/avisos` `{ texto, empresaId?: string }` → uma `Notificacao` por funcionário (todas as empresas ou uma), pelo caminho que já existe (Fase 47). Para manutenções e mudanças de preço.

#### 5. Fora de âmbito

- Cobrança automática por gateway (o pagamento online do checkout está em §4.10; a cobrança das assinaturas fica para depois de S2).
- Roles de operador mais finos (`SUPORTE`, `FINANCEIRO`): a `@Permissao` declarada em cada rota prepara-os, mas não entram agora.
- Apagar os dados de uma empresa a pedido: o `DELETE /empresas/:id` em cascata existe; a política de retenção é outra decisão.

#### 6. Riscos

- **S0 pode partir um ecrã do ADMIN** que hoje dependa sem saber de uma rota da plataforma. Antes de fechar cada rota, procurar quem a chama no frontend (as funções de `features/empresas/api/empresa.api.ts` só são usadas por `/empresas`, que já é só Super Admin).
- **S2 corta acessos** se a expiração for ligada sem o levantamento (D5).
- **S3 é o poder mais sensível**: um bug no guarda de escrita deixa um operador alterar dados de um cliente sem rasto. Testes do guarda com cada método HTTP.

#### 7. Perguntas em aberto

- **P1 — Um ADMIN pode criar outro ADMIN na sua empresa?** Hoje pode. Recomendação: sim (uma empresa pode ter dois donos), mas nunca `SUPER_ADMIN`.
- **P2 — Quando um trial ou uma assinatura expira, o que vê a empresa?** Recomendação: só leitura durante a tolerância, bloqueio total depois — nunca apagar.
- **P3 — No modo suporte, escrita permitida?** Recomendação: só leitura por omissão; escrita pedida explicitamente, com motivo, e visível para a empresa.
- **P4 — Ordem das fases.** Recomendação: S0 já, como correcção (`fix/`); depois S1, S2, S3, S4; S5 só se fizer falta.

#### 8. Verificação por fase

- **S0:** com um ADMIN da empresa A, `GET /empresas`, `DELETE /empresas/<B>`, `POST /modulos` e `POST /users` com `role: SUPER_ADMIN` dão 403; com o Super Admin, 200. Specs dos guardas; build e testes dos dois lados.
- **S1:** o login do Super Admin pede o código TOTP; tentar desactivar o último Super Admin dá 409.
- **S2:** alterar os módulos de uma empresa reflecte-se no `ModuloAccessGuard` dela; o relatório D5 corre antes do cron.
- **S3:** em suporte só leitura, um `POST` dá 403; a auditoria da empresa mostra a sessão.
- **S4:** o feed mostra a criação de um Super Admin feita no próprio painel.

### 4.16 Precificação (DT-07): políticas, decisão de preço e fila de excepções

- **Data:** 2026-11-18 · **Estado:** **aprovado em 2026-11-18** (a fatia inicial D7-0 a D7-4, e a lista «mais tarde» da secção 6). Nada implementado. As «Decisões» da secção 3 são recomendações adoptadas por omissão, a **confirmar antes da fase indicada** em cada uma.
- **Repositórios:** `ControleCore_BackEnd` e `ControleCore_FrontEnd`. Backend primeiro em cada fase; nenhuma fase fecha sem o consumo no frontend (endpoint → `*.api.ts` → hook → ecrã navegável).
- **Fonte:** pacote `Docs/F14.11.26/` (DT-07 Mestre v6.5, matrizes P01–P70, contratos, bloqueios e gates). O pacote está **NÃO FROZEN**: autoriza prototipagem e desenho, não a publicação produtiva de integrações. Por isso este plano só implementa o que **não depende** de contratos de outros módulos por aceitar.
- Os «§N» dentro desta subsecção são da numeração do próprio plano.

#### 1. Objectivo

Hoje o preço de um produto é **um número que alguém escreve**: a edição do produto e a ferramenta da MAYRA gravam `Produto.precoVenda` sem piso, sem versão e sem regra. O objectivo é passar a um motor que **propõe** preços a partir do custo e das políticas da empresa, decide cada linha (aprovada automaticamente, a rever ou bloqueada), e só publica o que as regras e as pessoas autorizadas deixarem passar — com o preço antigo guardado e o motivo de cada decisão à vista.

Princípios do pacote que se mantêm em todas as fases: o motor é **automático e orientado a políticas**, o simulador é auxiliar; sem custo conhecido não se publica; a MAYRA explica e recomenda mas **não autoriza** nem inventa custos; uma falha de qualquer componente obrigatório **bloqueia** (nunca publica por omissão); lote não é uma transacção única (uma linha má não bloqueia as outras).

#### 2. O que existe hoje (levantado do código em 2026-11-18)

| Tema | Estado hoje | Onde |
|---|---|---|
| Preço, custo e margem | Três campos `Float` no `Produto`, sobrescritos sem versão; só o `AuditLog` guarda o valor antigo | `schema.prisma` (`Produto`), `update-produto.use-case.ts` |
| Margem | Calculada sobre o preço de venda (`(venda − custo) / venda`), em `Float` | `update-produto.use-case.ts` |
| Alteração pela MAYRA | Cartão HITL; ao confirmar chama o mesmo `UpdateProdutoUseCase`. Sem piso, sem estados de decisão | `update-product-price.tool.ts`, `ai-copilot.service.ts` (`executeHitlAction`) |
| Validação do preço | Só `@IsNumber()` nos DTOs e «maior que zero» na ferramenta: **um preço abaixo do custo passa** | `create-produto.dto.ts` |
| Promoções | Calculadas na leitura; `precoVenda` nunca muda (**cumpre** o pacote). Sem `orderBy` e com `Map` por produto: com duas activas, **ganha a última lida**. `criar-promocao` não impede sobreposição. Sem piso de margem | `preco-promocional.service.ts`, `criar-promocao.use-case.ts` |
| Checkout | O servidor recalcula preço, desconto, IVA e entrega (**cumpre** a revalidação). Sem aceite: se o preço mudar, o cliente paga o novo valor sem aviso | `criar-pedido.use-case.ts` |
| Custo | `Produto.precoCusto` (escrito pela compra, em dois pontos de `prisma-compra.repository.ts`) e `Stock.custoMedio` por armazém; ambos mutáveis, sem histórico | `schema.prisma` |
| Custo na venda | `VendaItem.precoCusto` fixa o custo no momento da venda; a margem exclui a taxa de entrega | `processar-venda.use-case.ts` |
| Escalão B2B (compra) | `escolherEscalao`: maior limiar elegível, nunca o maior preço | `b2b/domain/preco-escalao.ts` |
| Vigência de preços | `PrecoArtigo` (fornecedor): `vigenteDe`, `vigenteAte`, `substituiu` — o padrão a copiar para o preço de venda | `schema.prisma` |
| *Outbox* e idempotência de entrada | `WebhookEnvio` e `WebhookEventoRecebido` (único por operador e evento) | `schema.prisma` |
| Auditoria e avisos | `AuditLog` encadeado por hash, com `contextoMayra`; `Notificacao` (Fase 47) | `schema.prisma` |
| Permissões por funcionalidade | `promocao.ver`/`promocao.gerir`, ligadas só ao perfil `Gestor` por migração — o modelo para `precificacao.*` | migração `20261003050000_promocao_permissoes` |
| Frontend | `PromocoesPage`, `ProductsTab`/`ProductFormModal` e o `HitlActionCard` da MAYRA existem. **Nenhuma** das 8 vistas do handoff DT-07 existe. `PrecosPage` é a página comercial dos **planos de assinatura** da plataforma, sem relação | `ControleCore_FrontEnd/src/features/` |
| Sem equivalente | Políticas de preço, estados de decisão, preço regular versionado, aceite de preço no checkout, reprecificação por custo, FX, Incoterms, publicação por destino, serviços | — |

#### 3. Decisões

- **D1 — Módulo novo `precificacao`** (`src/modules/precificacao/`), a reaproveitar `produto`, `promocao` e `AuditLog` em vez de espalhar regras por onde já há preços. *Recomendação; confirmar antes da D7-1.*
- **D2 — `Produto.precoVenda` continua a ser o preço que o POS e o catálogo lêem.** O motor escreve-o ao publicar uma versão, na mesma transacção que fecha a versão anterior. Assim nenhum consumidor existente muda (POS, catálogo, checkout, relatórios).
- **D3 — Os estados de decisão têm os nomes do pacote** em código: `AUTO_APPROVED`, `REVIEW_REQUIRED`, `BLOCKED` (enum Prisma); os rótulos para o utilizador vão nos catálogos `pt`/`en`/`zh`. O pacote escreve `AUTO-APPROVED` num sítio e `AUTO_APPROVED` noutros; usa-se **o sublinhado**.
- **D4 — Duas políticas igualmente válidas que colidem dão `REVIEW_REQUIRED`**, nunca bloqueio nem escolha arbitrária. O pacote tem `BLOCK_POLICY_CONFLICT` na v3.3 e `REVIEW_REQUIRED` na v3.9, v4.3 e v5.7; prevalece a maioria e a regra mais prudente em ambiente de produção. *Confirmar antes da D7-1.*
- **D5 — Precedência por atributo, não uma hierarquia única:** margem-alvo, margem-piso, incremento de arredondamento e limites resolvem-se cada um por si, com `produto > categoria > empresa`. Restrições obrigatórias (piso) prevalecem sempre e nenhuma política as relaxa. Nunca se desempata por ordem de leitura, UUID ou data de criação.
- **D6 — Preço sugerido sem IVA.** O `Produto.precoVenda` é o preço sem IVA (o IVA entra por `taxaIva`, Fase 31). A fórmula é a do pacote para preço líquido: `P = C / (1 − m − t)`, com `1 − m − t > 0` (senão `BLOCKED`), arredondado **para cima** ao incremento da política, recalculando a margem depois de arredondar. `t` é a taxa variável sobre a venda (comissão de pagamento ou de canal), por política; começa em 0.
- **D7 — Dinheiro em decimal.** Código novo calcula em `Prisma.Decimal` (`dinheiro.ts`). As tabelas novas nascem em `Decimal`. As colunas `Float` existentes **não migram dentro da D7**: o levantamento (secção 11) concluiu que não estão no caminho crítico e que a migração é um item próprio, em fatias. A fronteira converte `Float → Decimal` num único sítio (`dinheiroDeFloat`), e publicar um preço escreve `Number(decimal)` arredondado a 2 casas.
- **D8 — Segregação de funções:** quem pede uma excepção não a aprova. Aprovar exige `precificacao.aprovar`.
- **D9 — A MAYRA propõe, não grava.** A ferramenta passa a criar um candidato pelo mesmo caminho das pessoas; o cartão HITL mostra o estado da decisão e o motivo. Continua a ser uma pessoa com permissão a confirmar.
- **D10 — Limiar de autoaprovação por política**, em percentagem de variação face ao preço em vigor. Sem valor definido a política **não autoaprova** (tudo `REVIEW_REQUIRED`). O valor é decisão do utilizador (decisão D-03 do pacote, que não a define). *Confirmar antes da D7-2.*

#### 4. Plano por fases

Em cada fase: ramo próprio nos dois repositórios, backend primeiro, um commit por sub-tarefa concluída e validada, traduções `pt`/`en`/`zh` dos textos e códigos de erro novos, e o `graphify update .` no fim.

##### D7-0 — Correcções que valem sempre (`fix/preco-piso-promocoes-sobrepostas`)

Detalhe das tarefas no bloco «Fase em curso». Em resumo: **a** piso de preço na edição e na MAYRA; **b** promoções sobrepostas (recusa na criação + ordem determinística na leitura); **c** `dinheiro.ts` (decimal); **d** levantamento Float → Decimal.

- **Frontend:** sem páginas novas. As mensagens vêm já traduzidas do servidor (`erros.json`, `pt`/`en`/`zh`), e os hooks `useUpdateProduct`, `useCreateProduct` e o `copilotStore` mostram-nas, e o `useCriarPromocao` também (`mensagemDeErro`).
- **Verificação:** specs do piso (custo 0, igual, abaixo, acima), da sobreposição (datas contíguas, mesmo alvo, alvos diferentes) e da ordem determinística; `dinheiro.spec.ts` com **TC01** (C=100, m=0,20, t=0,05, incremento 0,01 → 133,34), **T07-02** (margem 25% sobre 100 → 133,33; markup daria 125) e **T07-04** (m=80%, t=25% → bloqueado).

##### D7-1 — Políticas de margem e cálculo do preço sugerido (`feat/precificacao-politicas`) — feita em 2026-11-18

- **Dados (backend):** `PoliticaPreco` (`empresaId`, `escopo EscopoPoliticaPreco = EMPRESA | CATEGORIA | PRODUTO`, `categoriaId?`, `produtoId?`, `margemAlvo Decimal(6,4)`, `margemPiso Decimal(6,4)`, `taxaVariavel Decimal(6,4)` por omissão 0, `incrementoArredondamento Decimal(10,4)` por omissão 0.01, `limiteAutoaprovacao Decimal(6,4)?`, `vigenteDe`, `vigenteAte?`, `substituiuId?`, `criadoPorId?`). Nunca se sobrescreve: `CriarPoliticaPrecoUseCase` fecha a vigente do mesmo escopo+alvo (`vigenteAte = agora`) e cria a nova encadeada por `substituiuId`, numa `$transaction`; detecta e recusa (409) uma concorrência rara em que duas ficassem vigentes ao mesmo tempo. Migração `20261118120000_precificacao_politicas_candidatos` escrita à mão (sem `migrate dev`: sem base local disponível). **Verificada em 2026-11-18** numa branch Neon só com o schema de produção (`teste-migracao-precificacao-20261118`): `migrate deploy` aplicou-a sem erros, `migrate status` dá o schema em dia, e o `migrate diff` contra o `schema.prisma` não mostra nenhuma diferença em `politicas_preco` nem em `candidatos_preco`. O diff mostra uma diferença **anterior e alheia** a esta fase, em FKs de `inventory_counts`/`localizacoes` e no índice `lotes_localizacaoId_idx`, que fica registada para investigar à parte. Colunas, precisões, 9 FKs, 7 índices, enums e as duas permissões conferem. A ligação ao `Gestor` não aconteceu nessa branch porque ela não tem dados (0 perfis): é a cláusula defensiva a funcionar, e em produção liga. **Nota de procedimento:** uma branch Neon só com schema não copia `_prisma_migrations`; antes do `deploy` foi preciso marcar as 72 migrações anteriores com `migrate resolve --applied`. Ainda não corrida em produção. Também cria `CandidatoPreco` (ver desvio abaixo) e as permissões `precificacao.ver`/`precificacao.gerir`, ligadas ao perfil `Gestor` (mesmo padrão de `promocao.*`); `prisma/seed.ts` actualizado.
- **Domínio puro, sem I/O, com spec:** `resolver-politica.ts` (precedência por atributo `PRODUTO > CATEGORIA > EMPRESA`; colisão no mesmo nível → `REVIEW_REQUIRED`, nunca `BLOCKED`; sem política elegível → `BLOCKED`, nunca uma margem por omissão); `decidir-preco.ts`, que junta `resolverPolitica` a `precoMinimo` (`dinheiro.ts`, D7-0c) e decide `AUTO_APPROVED`/`REVIEW_REQUIRED`/`BLOCKED` pelo limiar de autoaprovação (D10): sem limiar, nada autoaprova; com limiar, só autoaprova se a variação face ao preço em vigor não o exceder.
- **API:** `GET/POST /precificacao/politicas`; `POST /precificacao/simular` (resolve as políticas elegíveis do produto — a sua, a da sua categoria, a da empresa — e devolve a decisão; **não grava `Produto.precoVenda`**); `GET /precificacao/candidatos`. Permissões `VER_PRECIFICACAO`/`GERIR_PRECIFICACAO` (confirmado o mapeamento para `read:precificacao`/`manage:precificacao` em `satisfazPermissao`).
- **Frontend:** `src/features/precificacao/` (api, tipos, hooks, página) e a rota `/precificacao`, item no menu lateral (ícone `Tag`, ao lado de Promoções): separador **Políticas** (listar vigentes, criar) e **Simulação** (escolher produto, custo hipotético opcional, ver decisão/motivos e o histórico de candidatos). Traduções `pt`/`en`/`zh` (`locales/*/precificacao.json`) e os recursos `precificacao`/`item.precificacao` em `shell.json` e `permissions.config.ts`.
- **Desvio ao plano:** `CandidatoPreco` nasceu **nesta fase**, não na D7-2 — `/simular` precisa de registar o resultado para a explicabilidade e para o separador de simulação mostrarem histórico; `preco`/`margemEfectiva` ficam nulos quando `BLOCKED`. Continua sem ligação a `Produto.precoVenda`: publicar é da D7-2.
- **Verificação:** domínio — `resolver-politica.spec.ts` e `decidir-preco.spec.ts` com **TC01**, **T07-02**, **T07-04**, colisão, política em falta, variação acima/dentro do limiar (19 testes); casos de uso — `criar-politica-preco` (piso acima do alvo, concorrência, encadeamento por `substituiuId`) e `simular-preco` (produto sem categoria não herda política de categoria por acidente do `undefined` no Prisma; produto novo sem preço actual não bloqueia a autoaprovação) (16 testes). Backend: 296 suites, 4156 testes; `nest build` limpo. Frontend: `tsc -b` e `vite build` limpos; 29 ficheiros, 506 testes (paridade pt/en/zh incluída). Migração verificada numa branch Neon (ver «Dados»). **Não verificado no browser.**

##### D7-2 — Versões de preço, fila de excepções e MAYRA (`feat/precificacao-versoes`) — feita em 2026-11-19

- **Dados (backend):** `CandidatoPreco` (a proposta: `produtoId`, `precoActual`, `precoSugerido`, `decisao`, `motivos[]`, `politicaId`+`politicaVersao`, `custoUsado`, `margemEfectiva`, `origem` = `POLITICA | MANUAL | MAYRA`, `estado`, `chaveIdempotencia`, `pedidoPorId`, `decididoPorId?`, `decididoEm?`) e `PrecoVersao` (o preço publicado: `produtoId`, `preco`, `vigenteDe`, `vigenteAte?`, `substituiuId?`, `candidatoId`). `chaveIdempotencia` única por empresa, para um candidato repetido não duplicar.
- **Publicar** = numa `$transaction`: fechar a `PrecoVersao` activa, abrir a nova, escrever `Produto.precoVenda` (D2) e registar no `AuditLog`. Rejeição não gera preço activo.
- **`UpdateProdutoUseCase`:** uma mudança de `precoVenda` passa a gerar uma `PrecoVersao` (origem `MANUAL`), com o piso da D7-0a. **Abaixo do custo** deixa de ser um erro seco: passa a ser um candidato `REVIEW_REQUIRED` que outra pessoa com `precificacao.aprovar` aprova ou recusa (D8).
- **MAYRA (D9):** `UpdateProductPriceTool` cria o candidato e o cartão mostra a decisão e o motivo; `executeHitlAction` publica só se a decisão e as permissões o permitirem.
- **API:** `GET /precificacao/candidatos` com filtros por estado; `POST /precificacao/candidatos/:id/aprovar` e `/recusar` (com motivo); `GET /precificacao/produtos/:id/historico`.
- **Frontend:** separadores **Excepções** (fila com motivo, margem, impacto, aprovar/recusar) e **Histórico**, em `/precificacao`; histórico de preços no `ProductsTab`; o cartão HITL com o estado da decisão; o aviso (`Notificacao`, Fase 47) a quem aprova.
- **Verificação:** specs do publicar (atómico, idempotente), do pedido e aprovação pela **mesma pessoa** (403), da chave repetida (**TC10**: uma só aplicação), do isolamento entre empresas (outra empresa → 404/403, como **T07-13**); um preço abaixo do custo pela MAYRA acaba na fila, não publicado.
- **Feita:** backend (versionamento, fila, aprovação/recusa, publicação atómica, MAYRA) e frontend (separadores Excepções e Histórico em `/precificacao`, aberto por `?tab=`, notificação `preco.pendente` a quem aprova). Backend: 308 suites, 4268 testes; `nest build` limpo. Frontend: `tsc -b`, `vitest` (518 testes) e `vite build` limpos. Fundida em `main` e **publicada** (Fly + Vercel) a 2026-11-19, confirmado pelo utilizador. **Não verificada no browser** (só testes automatizados).

##### D7-3 — Piso nas promoções e aceite do preço no checkout (`feat/precificacao-checkout`) — feita em 2026-11-19

- **Promoções:** `CriarPromocaoUseCase` calcula o preço promocional (preço de venda, não o custo) contra o piso da política elegível do produto, ou de **cada** produto da categoria numa promoção de categoria; abaixo do piso exige `motivo` no DTO e a permissão `precificacao.aprovar` (403 sem um dos dois — primeiro o motivo, depois a permissão), auditado em `AuditLog`. Sem custo conhecido (`precoCusto = 0`), não há piso para calcular e não se bloqueia. `avaliarPisoPromocao` (domínio puro) isola a regra. Continua a **não** alterar o preço regular.
- **Checkout:** `CriarPedidoDto.totalEsperado` opcional. Se o total recalculado (`totais-pedido.ts`) divergir (arredondado a 2 casas, `preco-alterado.ts`), responde **409 `checkout.preco_alterado`** com `totalAtual` e as linhas actuais, **antes** de reservar stock ou criar o pedido. Sem o campo, comportamento inalterado.
- **Frontend:** `CheckoutPage.tsx` (Compra Fácil) envia `totalEsperado` e mostra o diálogo «O preço mudou» (total antigo riscado, total novo, Rever/Aceitar) no 409; aceitar reenvia com o total novo como `totalEsperado`.
- **Verificação:** backend — `criar-promocao.use-case.spec.ts` (piso com/sem motivo/permissão, categoria com produtos distintos) e `criar-pedido-entrega.use-case.spec.ts` (totalEsperado ausente/igual/diferente, linhas no 409); `piso-promocao.spec.ts` e `preco-alterado.spec.ts` isolados. Backend: 310 suites, 4320 testes; `nest build` limpo. Frontend: `tsc -b`, `vitest` e `vite build` limpos.

##### D7-4 — Reprecificação por custo, alertas de erosão e simulação em lote (`feat/precificacao-checkout`, backend; `feat/precificacao-reprecificacao-custo`, frontend) — feita em 2026-11-19

- **Evento de custo:** `precificacao.custo_alterado` (`eventos-precificacao.ts`) emitido nos dois pontos de `prisma-compra.repository.ts` que escrevem `Produto.precoCusto` (recepção de mercadoria), fora da transacção que gravou o custo — como o `onEvent('stock.movement.in', …)` já existente. `CustoAlteradoListener` chama `ReprecificarPorCustoUseCase`, que cria um **candidato** (`origem POLITICA`) e **nunca publica** — `decidirReprecificacaoPorCusto` força `PENDENTE` mesmo quando o motor diria `AUTO_APPROVED`; só `BLOCKED` fica `RECUSADO`. Idempotente por `(produto, custo novo, documento de origem)`: a chave `custo:<produtoId>:<custoNovo>:<documentoOrigem>` usa o índice único existente de `chaveIdempotencia`; uma corrida entre dois disparos do mesmo evento resolve-se por `P2002`, nunca por um erro ao utilizador (**T07-12**).
- **Alertas de erosão:** `avaliarErosaoDeMargem` — se a margem do preço **em vigor** ficar abaixo do piso da política depois do custo novo, avisa quem tem `GERIR_PRECIFICACAO` (tipo `preco.erosao`). Informa, não publica nem decide.
- **Simulação em lote:** `POST /precificacao/simular-politica` — «e se a margem desta categoria (ou da empresa) fosse X?» sobre até 1000 produtos, sem gravar nada (nem candidato, nem política). O limiar de autoaprovação é sempre omitido: o resultado é sempre informativo.
- **Frontend:** separador **Reprecificação** (`GET /precificacao/candidatos?estado=PENDENTE&origem=POLITICA`, reaproveita a tabela de decisão das Excepções) e separador **Simulação em lote** (categoria opcional, margem alvo/piso, tabela de resultado).
- **Corrigido de caminho:** a notificação `preco.pendente` da D7-2 nunca tinha sido ligada no backend — só o texto/destino existiam no frontend. `ProporPrecoUseCase` avisa agora quem tem `PRECIFICACAO_APROVAR` quando um preço fica pendente.
- **Verificação:** `reprecificar-por-custo.use-case.spec.ts` (idempotência, nunca publica, erosão), `erosao-de-margem.spec.ts`, `decidir-reprecificacao-por-custo.spec.ts`, `simular-politica.use-case.spec.ts` (sem gravar nada), `propor-preco.use-case.spec.ts` (aviso a quem aprova). Backend: 314 suites, 4320 testes; `nest build` limpo. Frontend: `tsc -b`, `vitest` (518 testes, paridade pt/en/zh incluída) e `vite build` limpos.
- **Limite conhecido:** o custo continua a ser o `precoCusto` mutável (sem versão), por isso a idempotência assenta no valor e no documento. O custo versionado é o primeiro item de «mais tarde».

#### 5. Mapa para os requisitos do pacote

| Fase | Requisitos P01–P70 | Testes do pacote |
|---|---|---|
| D7-0 | P02, P09 (parcial), P24 (promoções), P15 (preservar regular) | TC01, T07-02, T07-04 |
| D7-1 | P01, P02, P04, P13 | T07-02, T07-04, TC01, TC06 |
| D7-2 | P09, P11, P16, P34 | TC10, T07-05 (parcial), T07-13 |
| D7-3 | P23, P24, P41 (parcial), P15 | T07-08, T07-10, TC05, TC09 |
| D7-4 | P03, P08, P14, P13 | T07-01, T07-12, C-01, C-02 |

Não cobertos nesta fatia (ficam em «mais tarde»): P05–P07 em parte (UOM, moeda, impostos), P10, P19, P22, P32 (publicação), P12, P28–P34 (B2B de venda), P35, P37–P45 (internacional), P46–P65 (serviços), P66–P70 (marketplace), P17, P18, P27 (optimização).

#### 6. Mais tarde — fora do primeiro âmbito

Cada linha é um item do backlog (Secção 3 → «Precificação (DT-07)»). Esperam por outro módulo ou por uma decisão que o pacote deixa em aberto.

| Item | Porque espera | Depende de | Requisitos | O que já existe para reaproveitar |
|---|---|---|---|---|
| Custo económico versionado | Hoje o custo é um campo mutável; o pacote exige snapshot com versão, proveniência e finalidade | Contrato DT-06 (homologação condicionada) | P08, P20 | `Produto.precoCusto`, `Stock.custoMedio`, `VendaItem.precoCusto` |
| Fiscalidade e câmbio | O sistema só tem `taxaIva` por produto e uma moeda | Contrato DT-11, sem documento oficial | P07, P21, P35, P69 | `taxaIva`, `PrecoArtigo.moeda` |
| Frete, Incoterms e preço entregue | Só há entrega local por zonas e distância | Contrato DT-16, sem documento oficial | P37–P45 | `entrega/domain/calcular-taxa.ts` |
| Publicação por destino com ACK | Só existe a loja online própria; sem POS nem marketplaces externos | Contrato DT-18 (checkout e publicação) | P10, P19, P22, P32 | `WebhookEnvio` (*outbox*), `WebhookEventoRecebido` |
| Autorização fina e SoD completa | A D7-2 cobre só «quem pede não aprova» | Contrato DT-12 | P09, P34 | `Perfil`, `Permissao`, `RolesGuard` |
| Preços B2B do lado da venda | Hoje só existe o lado de quem compra | Decisão de produto | P12, P28–P33 | `PrecoArtigo`, `escolherEscalao` |
| Serviços | Não existe módulo de serviços, orçamentos nem avenças | Fronteira com «Operações de Serviços» (bloqueio B04) | P46–P65 | `PedidoCompraVersao` (padrão de versão aprovada) |
| Marketplace e prestadores | Planos, publicidade e comparação de ofertas | Serviços, plataforma | P66–P70 | `Assinatura`, `compare-marketplace-prices.tool.ts` |
| Rentabilidade prevista versus realizada | Exige DT-09 (realização) e DT-15 (contabilidade analítica) | Contratos DT-09 e DT-15 | P25, P55, P70 | `Venda.grossMargin`, `totalCogs` |
| Optimização por procura e concorrência | Prioridade P2; nunca acima dos limites duros | Dados históricos reais | P17, P18, P27 | `risco-stock-promocao.ts`, módulo `procura` |
| Precificação a partir de documentos | Factura ou catálogo a iniciar candidatos em lote | DT-03 e DT-04 | P03, P36, P57 | `CatalogoImportacao`, `FacturaFornecedor` |
| Políticas por loja, canal e país | A D7-1 só tem empresa, categoria e produto | D7-1 estável, DT-11 | P06, P20 | `Loja`, `ZonaEntregaLoja` |

#### 7. Dependências documentais do pacote (a devolver ao autor)

O pacote tem inconsistências que **não bloqueiam** a D7-0 a D7-4, mas têm de ser resolvidas antes de qualquer item da secção 6:

- `03_CONTRATOS_INTER_DT.csv` não inclui **DT-16 nem DT-18**, que são autoridade dos gates G07-05 e G07-07; o Mestre (INT-05, INT-07, INT-08) trata-os como críticos.
- **DT-13** tem dois significados: «eventos, fiabilidade, idempotência» (CSV 03 e handoff 07) e «operação» (Mestre v5.7); a publicação e o ACK são do DT-18. A vista «Publicação por Destino» do handoff cita DT-13.
- A adenda `06` conclui que `AUTO-APPROVED` tem 0 ocorrências por pesquisar com hífen; o Mestre usa `AUTO_APPROVED` (11 ocorrências). O critério de fecho do G07-06 tem de ser reescrito.
- Vocabulário divergente para o mesmo estado: conflito de políticas (`BLOCK_POLICY_CONFLICT`, `POLICY_CONFLICT`, `REVIEW_REQUIRED`) e cotação incompleta (`QUOTE_REQUIRED`, `QUOTE_INCOMPLETE`, `REQUOTE`, `REQUOTE_REQUIRED`).
- `02_RASTREABILIDADE_P01_P70.csv` carrega o mesmo estado e a mesma evidência nas 70 linhas, e os critérios do corpo histórico P01–P45 são modelos repetidos: o aceite individual (B02) não está feito.
- Os anexos citados na capa do Mestre (`01_CRITERIOS…`, `02_BLOQUEIOS…`, `04_PARECER_FECHO…`) não correspondem aos nomes reais dos ficheiros da pasta.
- Os pareceres são de 2026-10-23 e a pasta é de 14/11; não há evidência nova de aceites ou de fecho de gates desde então.

#### 8. Riscos

- **D7-0a recusa preços abaixo do custo**, incluindo liquidações que hoje alguém faça editando o produto. Mitigação: a liquidação com prazo é uma promoção (que já existe) e, a partir da D7-2, a excepção aprovada. Avisar o Gestor antes do deploy.
- **D7-0b: promoções já sobrepostas** continuam a existir nos dados; a ordem determinística só evita a sorte, não decide o que o gestor queria. Listar antes do deploy e pedir-lhe que as corrija.
- **Float → Decimal** toca em colunas lidas por POS, catálogo, compras, stock e relatórios, e é a parte de maior risco. O levantamento (secção 11) tirou-a do caminho da D7 e dividiu-a em fatias com critérios de fecho próprios; **não corre em simultâneo com as fases D7-1 a D7-4**.
- **D7-2 muda um comportamento que o Gestor conhece** (preço grava-se na hora). Mitigação: a edição manual dentro das regras continua imediata; só passa por fila o que viola o piso.
- **D7-3 e a ordem de deploy:** o `totalEsperado` opcional permite o backend ir primeiro; tornar obrigatório só quando o frontend novo estiver publicado.
- **O pacote não está FROZEN.** Se a baseline mudar (por exemplo, a precedência por atributo da decisão D-01), a D7-1 e a D7-2 são as que mais mudam; D7-0 e D7-3 não dependem dela.
- O frontend não tem testes de componentes: os ecrãs novos ficam cobertos por tipos e por testes de hooks e de *stores*, e têm de ser vistos no browser.

#### 9. Perguntas em aberto

- **P1 — Preço abaixo do custo na edição manual: recusar ou pedir confirmação?** Recomendação: recusar já (D7-0a) e passar a excepção aprovada na D7-2.
- **P2 — Produto com `precoCusto = 0`** (custo desconhecido): a D7-0a não recusa (não há referência) e regista-o na auditoria. Confirmar.
- **P3 — Limiar de autoaprovação (D10):** qual a variação máxima, face ao preço em vigor, que uma empresa deixa passar sozinha? Sem resposta, nada se autoaprova.
- **P4 — Colisão de políticas:** `REVIEW_REQUIRED` (recomendado) ou bloqueio (D4)?
- **P5 — Nome e fronteira do módulo:** `precificacao` novo (recomendado) ou evolução de `produto`/`promocao` (D1)?
- **P6 — Quem recebe os alertas de erosão** (D7-4): só o perfil `Gestor`, ou também quem pediu o preço?

#### 10. Verificação por fase

- **D7-0:** preço abaixo do custo → 422 (edição e MAYRA); duas promoções sobrepostas → 409; `dinheiro.spec.ts` com 133,34.
- **D7-1:** simular não grava nada; política em falta → `BLOCKED`; colisão → `REVIEW_REQUIRED`; Caixa sem acesso (403).
- **D7-2:** publicar fecha a versão anterior na mesma transacção; quem pede não aprova; preço da MAYRA abaixo do custo acaba na fila.
- **D7-3:** preço alterado no checkout → 409 e aceite; promoção abaixo do piso exige permissão.
- **D7-4:** custo repetido → um só candidato; lote de 1000 com 5 excepções isoladas.
- **Todas:** `nest build` e suite do backend; `tsc -b`, `vite build` e testes do frontend; ecrã visto no browser; `graphify update .` nos dois repositórios.

#### 11. Levantamento Float → Decimal (D7-0d, feito em 2026-11-18)

Levantado do código e do schema, sem alterar nada e **sem tocar na base de dados** (o `DATABASE_URL` local aponta para um Neon que pode ser produção). As contagens de ficheiros são **por nome de campo, não por modelo**: `precoCusto` e `taxaIva` existem também em `VendaItem`, `PedidoCompraItem` e outros, pelo que os números são um majorante.

**Conclusão.** A migração das colunas existentes **não está no caminho crítico da D7**. O motor calcula em `Decimal` (`dinheiro.ts`), as tabelas novas (D7-1, D7-2) nascem em `Decimal`, e publicar um preço é `Number(decimal)` arredondado a 2 casas para `Produto.precoVenda`. A migração faz-se na mesma — soma exacta na base de dados, fim da deriva do custo médio, `CHECK` de valores — mas como **item próprio, em fatias, fora do caminho da D7**, porque tem as armadilhas de 11.2. O que tem de acontecer antes da D7-2 é a fatia F0 (preparação, sem alterar o schema).

##### 11.1 O que existe

- **~70 colunas monetárias em `Float`** (`SessaoCaixa`, `Venda`, `VendaItem`, `Pedido`, `PedidoItem`, `Produto`, `Stock`, `Lote`, `PrecoArtigo`, `PrecoFornecedor`, `PedidoCompraItem`, `FacturaFornecedor*`, `ZonaEntrega*`, `EntregaPedido`, `AcertoEstafeta`, …) e **21 em `Decimal`** (assinaturas, planos, CRM, `RegistroFinanceiro`, `ProcuraOnlineEvento`). As precisões já em uso são `(12,2)`, `(10,2)`, `(10,4)` e `(18,4)`.
- A cadeia de preço da D7:

| Campo | Ficheiros de produção (BE) | Specs (BE) | Frontend | Onde pesa mais |
|---|---|---|---|---|
| `precoCusto` | 28 | 11 | 6 | `ai-copilot` 8, `produto` 6, `inventory` 4, `compra` 4, `vendas` 3 |
| `precoVenda` | 26 | 10 | 12 | `ai-copilot` 8, `produto` 6, `commerce` 4, `vendas` 3 |
| `margemLucro` | 5 | 1 | 2 | `produto` 4 |
| `taxaIva` | 27 | 11 | 11 | `compra` 12, `commerce` 5, `b2b` 4, `vendas` 3, `produto` 3 |
| `percentualDesconto` | 8 | 3 | 4 | `promocao` 6 |
| `PrecoArtigo` / `PrecoFornecedor` (`.preco`) | `b2b` 5, `fornecedor` 2 | — | — | `b2b` |

Também escrevem estas colunas 4 *seeds* (`prisma/seed*.ts`) e 2 scripts (`repor-ambiente-testes.ts`, `smoke-b2b.ts`); o Prisma aceita `number` numa coluna `Decimal`, pelo que as escritas não partem.

##### 11.2 As armadilhas (verificadas)

- **A1 — O JSON de um `Decimal` é texto.** `JSON.stringify({preco: new Prisma.Decimal('60.5')})` dá `{"preco":"60.5"}`. Não há nenhum serializador global de `Decimal`, e muitos controladores devolvem a entidade do Prisma tal como vem (`UpdateProdutoUseCase` devolve o produto). Cada campo migrado passaria de `60.5` a `"60.5"` **sem erro de compilação** no frontend, que os tipa como `number` (`z.coerce.number()` no formulário esconde-o; `.toFixed()` num texto rebenta).
- **A2 — Os operadores mentem.** `new Prisma.Decimal('60.5') + 1` dá `"60.51"` (concatenação), e `>` compara como texto. O `tsc` apanha-o quando o tipo é `Decimal`, **mas não em `any`** (há `updateData: any` em `update-produto.use-case.ts`) **nem em SQL cru**. E `!==` entre dois `Decimal` compara referências: `update-produto.use-case.ts:113-116` (a auditoria) passaria a registar uma alteração em todas as gravações, e o piso da D7-0a (`dto.precoVenda !== produtoAtual.precoVenda`) passaria a disparar em todas as edições, impedindo renomear um produto já abaixo do custo. O `tsc` assinala as duas comparações (número contra `Decimal`); têm de passar a `.equals(...)`.
- **A3 — SQL cru com tipos escritos à mão.** `prisma-venda.repository.ts:152-158` e `get-low-stock.tool.ts:39-46` declaram `precoVenda: number`, `precoCusto: number`, `taxaIva: number` no genérico de `$queryRaw`. Com colunas `numeric` o driver devolve `Decimal` e o tipo **mente** em tempo de execução, sem o `tsc` dar por isso. `consultar-procura.use-case.ts` já faz o mesmo com `ProcuraOnlineEvento.valor`, que **já é `Decimal(12,2)`** — **a verificar** se converte o valor (não foi verificado).
- **A4 — Os custos não cabem em 2 casas.** O custo médio ponderado (`compra/domain/custo-medio.ts`) devolve um `number` **sem arredondar** e é gravado em `Stock.custoMedio` e `Produto.precoCusto` (dois pontos de `prisma-compra.repository.ts`). Converter para `Decimal(12,2)` arredondaria os custos que já existem e o erro entraria no cálculo seguinte da média. Os custos precisam de pelo menos 4 casas, e a política de arredondamento ao gravar a média tem de ser decidida. As vendas passadas não mudam: `VendaItem.precoCusto` é um *snapshot* à parte.
- **A5 — A auditoria muda de formato.** O `AuditLog` guarda `precoCusto` e `precoVenda` em JSON. Depois da migração (e sem conversão) passam a texto: o histórico fica com dois formatos, e o ecrã de auditoria tem de os aceitar.
- **A6 — O frontend calcula totais em `number`** (`posStore.ts`, `useCarrinhoStore.ts`). Fica fora do âmbito: o servidor continua a ser a fonte da verdade (o checkout recalcula tudo).

##### 11.3 Estratégia recomendada

1. **O contrato JSON mantém-se `number`**, com a conversão explícita no limite da API. Assim o frontend não muda e **não há ordem de deploy** a respeitar. O mecanismo está em aberto (P7): **(a)** um conversor por resposta nos módulos migrados — explícito e testável; **(b)** um interceptor global que converte `Decimal` em `number` — muda também as 21 colunas que já são `Decimal` (hoje saem como texto, e o frontend já as tipa `number`, o que provavelmente corrige, mas tem de se confirmar ecrã a ecrã). *Recomendação:* **(a)** na fatia piloto; avaliar **(b)** só depois.
2. **Uma fatia de cada vez.** Cada fatia é: migração (`ALTER COLUMN … TYPE numeric(p,s) USING round(col::numeric, s)`) + schema + código guiado pelo `tsc` + SQL cru revisto **à mão** + specs + contrato JSON inalterado.
3. **Ensaiar na base de testes de migrações** (`DATABASE_URL_TESTE`, `srg_core_migracoes_teste`) e correr a auditoria de 11.5 **antes e depois**. Em produção, ponto de restauro antes de cada fatia.

##### 11.4 Fatias, por ordem de risco

Precisões **propostas**, a confirmar com a auditoria de 11.5.

| Fatia | O quê | Precisão | Toca (aprox.) | Risco | Quando |
|---|---|---|---|---|---|
| **F0 — Preparação** (sem schema) | Auditoria de precisão (11.5); converter à mão os dois `$queryRaw` de A3 para `Number(...)`/`dinheiroDeFloat`; decidir o mecanismo (P7) | — | 3 ficheiros | Baixo | **Antes da D7-2** |
| **F1 — Desconto** | `Promocao.percentualDesconto`; `calcularPrecoComDesconto` passa a `dinheiro.ts` | `(5,2)` | `promocao` 6, `commerce` 1, `ai-copilot` 1; FE 4 | Baixo | Piloto do mecanismo |
| **F2 — Custo e preço do produto** | `Produto.precoCusto`, `precoVenda`, `margemLucro`; `Stock.custoMedio`; `Lote.custoUnitario` | custos `(14,4)`; `precoVenda` `(14,2)`; `margemLucro` `(9,4)` | ~35 ficheiros BE, ~12 specs; FE 12 | **Alto** | Depois da D7-2 |
| **F3 — IVA** | `Produto.taxaIva` e as colunas `taxaIva` de linhas (`VendaItem`, `PedidoCompraItem`, `FacturaFornecedorLinha`) | `(5,2)` | `compra` 12, `commerce` 5, `b2b` 4, `vendas` 3 | Médio | Depois da F2 |
| **F4 — Preços de fornecedor** | `PrecoArtigo.preco`, `PrecoFornecedor.preco`, `ProdutoFornecedor.custoCompra`, `ConfirmacaoFornecedorLinha.precoConfirmado` | `(14,4)` | `b2b` 5, `fornecedor` 2 | Médio | Independente |
| **F5 — Documentos e totais** | `Venda*`, `Pedido*`, caixa, compras, facturas, RH, entregas (dezenas de colunas) | `(14,2)` | muito alto (históricos, DRE, caixa, SQL cru) | **Muito alto** | **Fora da D7**: projecto próprio |

##### 11.5 Auditoria de precisão (só leitura, por correr)

Corre-se na base certa antes da F0/F2 e diz quantos valores perderiam informação com cada precisão. **Não foi corrida.**

```sql
SELECT 'produtos.precoCusto' AS coluna, count(*) AS linhas,
       count(*) FILTER (WHERE "precoCusto"::numeric <> round("precoCusto"::numeric, 4)) AS acima_de_4_casas,
       count(*) FILTER (WHERE "precoCusto"::numeric <> round("precoCusto"::numeric, 2)) AS acima_de_2_casas,
       max("precoCusto") AS maximo
FROM produtos
UNION ALL
SELECT 'produtos.precoVenda', count(*),
       count(*) FILTER (WHERE "precoVenda"::numeric <> round("precoVenda"::numeric, 4)),
       count(*) FILTER (WHERE "precoVenda"::numeric <> round("precoVenda"::numeric, 2)),
       max("precoVenda")
FROM produtos
UNION ALL
SELECT 'stocks.custoMedio', count(*),
       count(*) FILTER (WHERE "custoMedio"::numeric <> round("custoMedio"::numeric, 4)),
       count(*) FILTER (WHERE "custoMedio"::numeric <> round("custoMedio"::numeric, 2)),
       max("custoMedio")
FROM stocks
UNION ALL
SELECT 'promocoes.percentualDesconto', count(*),
       count(*) FILTER (WHERE "percentualDesconto"::numeric <> round("percentualDesconto"::numeric, 4)),
       count(*) FILTER (WHERE "percentualDesconto"::numeric <> round("percentualDesconto"::numeric, 2)),
       max("percentualDesconto")
FROM promocoes;
```

Esperado: `acima_de_2_casas` alto em `stocks.custoMedio` (A4); perto de zero em `precoVenda` e `percentualDesconto`. Se `acima_de_4_casas` não for zero nos custos, a precisão `(14,4)` já perde informação e a política de arredondamento do custo médio passa a ser decisão obrigatória.

##### 11.6 Critério de fecho de cada fatia

Migração aplicada na base de testes e auditoria igual antes e depois; zero erros novos no `tsc` (e **nenhum `any` novo** a esconder uma comparação); SQL cru revisto à mão; suites do backend a passar; um spec a provar que o JSON dos endpoints da fatia continua `number`; `AuditLog` legível nos dois formatos; frontend sem alterações.

##### 11.7 Perguntas em aberto deste levantamento

- **P7 — Mecanismo do limite da API:** conversor por resposta (a, recomendado para a fatia piloto) ou interceptor global (b)?
- **P8 — Precisões de 11.4**, depois de correr a auditoria. E a **política de arredondamento do custo médio** ao gravar (A4): 4 casas?
- **P9 — Calendário:** a F0 antes da D7-2 (recomendado) e a F1 como piloto; F2 depois da D7-2; F3 e F4 quando houver apetência; F5 só como projecto próprio.

### 4.17 CRM comercial (P0): procura, oportunidades, agenda, propostas e ligação à venda

- **Data**: 2026-12-19
- **Estado**: Aprovado pelo utilizador em 2026-12-19. F0, F1 e F2 concluídas (Fases 128 e 129); próxima: F3 (Oportunidades).
- **Âmbito**: Fullstack (Backend + Frontend)
- **Fonte**: «ControlCore CRM — Especificação Técnica e Funcional — Gestão Comercial Multissectorial», v0.1 CANDIDATE. Só o P0; P1 (alertas de stock, recompra, distribuição de pedidos) e P2 (campanhas com grupo de controlo) ficam fora.

#### 1. O que existe e o que falta (especificação §11)

O CRM actual é de relacionamento e marketing (Fase 6 e seguintes). O que a especificação pede no P0 é a camada comercial, que não existe.

| Requisito | Já existe | Falta |
| --- | --- | --- |
| Cadastro mínimo | `Cliente`, `POST /clientes`, `POST /crm/identidade/clientes` | `nome` obrigatório (DTO e coluna `NOT NULL`); tipo, zona, origem, responsável, etiquetas |
| Telefone alternativo | `ClienteIdentidade` (vários `TELEFONE`, `principal`), `normalizar-identidade.ts` | O valor como foi escrito; país |
| Contactos B2B com papéis | — | Entidade nova |
| Preferências de contacto | `ClienteConsentimento` (finalidade × canal, histórico) | Por contacto; evidência |
| Duplicados e fusão | `ClienteCandidatoFusao`, `FundirClientesUseCase`, `FusaoDuplicadosPanel` | Aviso na criação; bloqueio prevalece na fusão |
| Notas e cronologia | `ClienteEvento`, `ConsultarTimelineUseCase`, `Visao360Panel` | Notas; eventos comerciais |
| Pedido de procura anónimo | `PedidoCliente`, `PedirProdutoModal` (POS), ranking no Stock | Quantidade, unidade, canal, estado, causa, aviso, vínculo |
| Oportunidade, proposta, agenda | — (`/crm/mayra/oportunidades` são sugestões de campanha) | Tudo |
| Ligação à venda | `Venda.numeroFatura`, `VendaItem`, eventos `venda.concluida` / `venda.anulada` | Ligação por linha. Só há anulação total |
| Preço e aprovação | `Produto.precoVenda`, `PrecoVendaLoja`, `precificacao` (aprova alterações de preço) | Aprovação de desconto numa proposta |
| Serviços, «Conecta» | — (`contrato` é o contrato de trabalho do RH) | Módulos inexistentes |
| Permissões | `catalogo-permissoes.ts`, `PermissoesGuard` | Recursos comerciais |
| Restrição por loja | Tabela `perfil_lojas` | Nenhum código a lê: só há isolamento por empresa |
| Edição concorrente | — | Padrão novo |

#### 2. Decisões

- **D1 — Dentro do módulo `crm`**, em submódulos novos com a estrutura de casos de uso e repositório Prisma que já lá está. No frontend, abas novas na `ClientesPage` (`/crm`), não páginas soltas.
- **D2 — `PedidoCliente` cresce** (colunas aditivas) em vez de uma tabela nova: o POS e o ranking do Stock continuam a funcionar e os registos antigos entram nas métricas.
- **D3 — `clientes.nome` passa a opcional** (AC01). O que se mostra sai de `nomeDeExibicao` (nome, senão telefone, senão «Cliente sem nome»), igual no backend e no frontend.
- **D4 — Preferências por contacto** em `ClienteConsentimento` (`contactoId` opcional, `evidencia`). Sem linha, o estado é «desconhecido». A supressão das campanhas continua a ser a mesma.
- **D5 — A proposta é do CRM**: não há outra fonte de cotação a cliente. Preço lido de `PrecoVendaLoja`/`Produto.precoVenda` no momento; desconto desligado com estado explícito até haver aprovação de desconto.
- **D6 — Ligação à venda** por `numeroFatura` e linha, uma atribuição por `VendaItem`; `venda.anulada` recalcula a cobertura e marca revisão comercial.
- **D7 — Restrição por loja** num serviço reutilizável sobre `perfil_lojas` (perfil sem lojas vê todas), aplicado às entidades com loja do CRM comercial (procura, oportunidades, tarefas). Os clientes continuam visíveis em toda a empresa, como o POS precisa. Os outros módulos não são alterados.
- **D8 — `versao`** nas entidades editáveis em concorrência (`Cliente`, `Oportunidade`): a escrita compara a versão e responde 409 `crm.conflito_versao`.
- **D9 — Datas em UTC**; «fim do dia» pela hora de Maputo (`shared/hora-maputo.ts`).
- **D10 — Permissões.** `oportunidades` (read/write/manage) para o trabalho comercial; `crm_regras` (manage) para motivos, prazos e perfis. Quem tem `X:clientes` recebe `X:oportunidades` na migração; quem tem `manage:clientes` recebe `manage:crm_regras`. Reatribuir, fechar com venda parcial e reabrir pedem `manage:oportunidades`.

#### 3. Assunções (não bloqueantes)

Moeda única MZN (o campo `moeda` é guardado; não se consolidam moedas). A unidade de cada linha é a `unidadeMedida` do produto. Sem módulo de serviços, uma oportunidade de serviços só fecha como ganha com venda oficial ligada; o terceiro percurso de demonstração é B2B. Sem exportação nem perfil de auditor no P0.

#### 4. Riscos

- `nome` opcional toca POS, recibos, campanhas (`{{nome}}`) e Mayra: rever todos os usos e testar.
- O backend local corre contra a produção: não arrancar sem o utilizador saber; migração ensaiada sobre `pg_dump`; `pg_dump` antes de cada deploy com migração.
- `perfil_lojas` com linhas antigas incoerentes pode esconder dados: consulta só de leitura antes de activar (F2).
- Volume: cerca de 15 tabelas novas ou alteradas, 40 endpoints, 5 ecrãs. Por isso, fases.

#### 5. Fases

| Fase | Conteúdo | Critérios |
| --- | --- | --- |
| F0 | Permissões; catálogo de motivos com os iniciais da especificação §4 | — |
| F1 | Cadastro progressivo, duplicados na criação, contactos com papéis, preferências por contacto, notas | AC01, AC02 |
| F2 | Pedidos de procura; restrição por loja; aba «Procura»; modal do POS alargado | AC03 |
| F3 | Oportunidades, linhas, transições (§4 da especificação), histórico; lista e quadro | AC04 |
| F4 | Agenda comercial | AC04 |
| F5 | Propostas | AC05 |
| F6 | Ligação à venda, fecho parcial, anulação | AC06, AC07 |
| F7 | Perfis por sector e campos tipados | AC09 |
| F8 | Relatórios (§9 da especificação), activação por loja, reconciliação, evidência e percursos | AC08, AC10 |

Cada fase: testes Jest das regras e dos casos de uso, Vitest no frontend, textos em `pt`/`en`/`zh`, erros `{ codigo, message }` com tradução, `graphify update .` no fim.

### 4.18 Rentabilidade das lojas: custos, resultado e stock investido por loja

- **Data**: 2026-12-20
- **Estado**: Aprovado pelo utilizador em 2026-12-20 (D1, D2 e D3 escolhidas por ele). Implementado na Fase 130 (2026-12-20) e em produção no mesmo dia (migração `20261220100000_rentabilidade_lojas` aplicada no arranque do Fly.io).
- **Âmbito**: Fullstack (Backend + Frontend). Branch `feat/rentabilidade-lojas` nos dois repositórios.

#### 1. Pedido e interpretação

Uma cadeia de supermercados tem N lojas. O gestor quer saber, no fim de cada mês, quanto custou cada loja (energia, salários, renda, mercadoria e o resto) e qual foi a mais rentável. O ecrã é um **separador novo no Financeiro**, decidido pelo utilizador (e não em «Lojas & Caixas»). Os custos lançam-se a partir desse separador.

#### 2. O que já existe (verificado no código, 2026-12-20)

| Peça | Onde | Serve? |
| --- | --- | --- |
| Despesas por loja, recorrentes e avulsas (Fase 109) | `RegistroFinanceiro.lojaId/categoriaDespesa/competencia`, `DespesaRecorrente`, separador «Despesas das lojas» | Sim: é onde se lançam os custos. 11 categorias |
| Vendas por loja | `Venda → sessao → caixa.lojaId` (as do Compra Fácil também passam por um caixa da loja) | Sim. `totalFinal` traz o IVA; `totalIva`, `taxaEntrega`, `totalCogs` à parte |
| Margem gravada na venda | `Venda.grossMargin = totalFinal − taxaEntrega − totalCogs` | **Não**: inclui o IVA (ver backlog §3). *Corrigida na Fase 131: `totalFinal − totalIva − taxaEntrega − totalCogs`.* |
| Salários | `ReciboVencimento` por funcionário e mês (`totalLiquido` = base − faltas + bónus; sem INSS nem IRPS) | Só com loja: `User` e `Contrato` não têm loja |
| Quebras e sobras de caixa | `RegistroFinanceiro` com `lojaId`, sem categoria | Sim |
| Perdas de inventário | `inventory-loss.listener.ts`: despesa sem loja | O stock tem armazém → loja: dá para atribuir |
| Perdas em trânsito | Sem loja, por decisão da Fase 127 (não se sabe onde faltou) | Ficam na sede |
| Compras de stock | Conta a pagar ao fornecedor, sem loja | Não é custo do mês (D3). A recepção tem armazém → loja |
| Transferências | `TransferenciaLoja.custoUnitario` × quantidade expedida ou recebida | Sim, para o stock investido |
| Branches por integrar | `feat/fundacoes-operacionais` tem um ecrã de lucro **da empresa** (`/finance/lucro`) | Não é por loja; nada a reaproveitar |

#### 3. Decisões

- **D1 — Salários: RH automático e manual** (escolhida pelo utilizador). O funcionário ganha `lojaId` («loja onde trabalha»). O recibo grava a loja do funcionário quando é processado (`recibos_vencimento.lojaId`), para uma mudança de loja não reescrever os meses passados; os recibos antigos usam a loja actual. Custo = `totalLiquido` + INSS patronal de 4% sobre esse valor (constante `TAXA_INSS_PATRONAL`). Quem não processa salários no sistema lança-os como despesa `SALARIOS`. Se a mesma loja tiver as duas coisas no período, aparece o aviso `salarios_duplicados`.
- **D2 — A sede fica à parte** (escolhida pelo utilizador). O resultado de cada loja é «de porta» (*four-wall*): só os custos que são dela. Custos da empresa sem loja = despesas sem `lojaId` e não canceladas, **excepto** as contas a pagar a fornecedores criadas pelo sistema (são compras de stock, D3), mais os recibos de funcionários sem loja. Resultado da empresa = soma das lojas − sede.
- **D3 — O custo da mercadoria é o CMV** (escolhida pelo utilizador). O stock investido mostra-se à parte, só para informação: recepções de fornecedores (não anuladas), transferências recebidas e enviadas a custo, e o valor do stock **hoje** (`currentQuantity × custoMedio` dos armazéns activos). Não há valor do stock no fim de um mês passado: não existe fotografia histórica (backlog).
- **D4 — Receitas.** Vendas líquidas = `totalFinal − totalIva − taxaEntrega` das vendas `CONCLUIDA`. As taxas de entrega e as sobras de caixa entram como «outras receitas». A margem bruta calcula-se aqui e não se lê de `grossMargin`.
- **D5 — Competência.** Uma despesa conta no mês a que respeita (`competencia`, senão `dataVencimento`), paga ou por pagar, com a mesma regra do separador «Despesas das lojas». As canceladas não contam.
- **D6 — Categorias alargadas e agrupadas** (§4). O grupo é derivado da categoria no código, não fica gravado.
- **D7 — Perdas.** As perdas de inventário passam a ter a loja do armazém contado e a categoria `QUEBRAS_PERDAS`; as quebras de caixa também ganham `QUEBRAS_PERDAS`. Uma despesa antiga sem categoria e criada pelo sistema lê-se como `QUEBRAS_PERDAS`: não há *backfill*, porque um valor novo de *enum* não se pode usar na migração que o cria. As perdas em trânsito continuam sem loja (Fase 127) e ganham a categoria.
- **D8 — Período.** Um mês, ou vários (`de`, `ate`, até 12, para o acumulado do ano). Meses em hora de Maputo (`despesas-loja.ts`).
- **D9 — Permissões.** Ler pede `VER_FINANCEIRO`. Lançar custos usa os modais e as rotas da Fase 109 (`GERIR_FINANCEIRO`). A loja do funcionário é do RH (`GERIR_RH`).

#### 4. Categorias de custo (pesquisa de 2026-12-20)

Fontes: no retalho alimentar do Canadá, o CMV é cerca de 76% das despesas, o pessoal 11,8% e os outros custos de funcionamento 12,2% ([Statistics Canada, 2024](https://ised-isde.canada.ca/app/ixb/cis/retail-detail/445)). O resultado «de porta» exclui os custos centrais. As quebras andam entre 1% e 3,5% das vendas. As comissões de cartão ficam entre 1,5% e 3,5% de cada venda ([Shopify](https://www.shopify.com/blog/retail-store-monthly-expenses)). O INSS patronal é de 4% em Moçambique ([PwC](https://taxsummaries.pwc.com/mozambique/individual/other-taxes)). Fora do sul a rede eléctrica é menos fiável, e o gerador pesa ([The Conversation](https://theconversation.com/mozambiques-unstable-and-expensive-power-supply-is-devastating-small-businesses-study-examines-whats-gone-wrong-222642)). Os números de referência variam muito entre fontes: servem para orientar, não para comparar.

| Grupo | Categorias (as novas a **negrito**) |
| --- | --- |
| Pessoal | `SALARIOS`, **`ENCARGOS_SOCIAIS`** (INSS patronal, seguro de acidentes de trabalho), **`SUBSIDIOS_BENEFICIOS`** (alimentação, transporte, horas extra, prémios), **`FORMACAO_FARDAMENTO`** |
| Ocupação | `RENDA`, **`CONDOMINIO_ESPACO`** (condomínio ou taxas do centro comercial), `ENERGIA`, `AGUA`, **`GERADOR_COMBUSTIVEL`** |
| Funcionamento | `INTERNET_TELEFONE`, **`SISTEMAS_SOFTWARE`**, `SEGURANCA`, `LIMPEZA`, **`CONTROLO_PRAGAS`**, **`RECOLHA_LIXO`**, `MANUTENCAO` (frio, equipamento, edifício), **`EMBALAGENS_CONSUMIVEIS`** (sacos, papel de talão, etiquetas), `TRANSPORTE_COMBUSTIVEL` |
| Comercial | **`MARKETING_PUBLICIDADE`**, **`COMISSOES_PAGAMENTO`** (POS bancário, M-Pesa, e-Mola) |
| Administração e financeiros | **`SEGUROS`**, `IMPOSTOS_TAXAS`, **`SERVICOS_PROFISSIONAIS`** (contabilidade, jurídico), **`ENCARGOS_BANCARIOS`**, **`AMORTIZACOES`** (arcas, balcões, equipamento, em prestação mensal) |
| Perdas | **`QUEBRAS_PERDAS`** (inventário, caixa, fora de validade, estragados) |
| Outras | `OUTRAS` |

#### 5. Plano

- **R1 — Dados.** Migração `20261220100000_rentabilidade_lojas`: os 16 valores novos de `CategoriaDespesa`; `users.lojaId` e `recibos_vencimento.lojaId` (`TEXT NULL`, FK para `lojas` com `ON DELETE SET NULL`, índice). Só acrescenta.
- **R2 — Servidor.**
  - `financeiro/domain/despesas-loja.ts`: categorias novas e `grupoDaCategoria`.
  - `financeiro/domain/rentabilidade-lojas.ts` (puro): receitas, margem, custos por categoria e grupo, peso de cada grupo nas vendas, resultado, ranking, sede, avisos (`salarios_duplicados`, `sem_vendas`, `sem_custos`, `margem_negativa`; e `recibos_sem_loja`, geral). Somas em cêntimos, porque as vendas são `Float`.
  - `financeiro/application/services/rentabilidade-lojas.service.ts`: agregações por loja (vendas, despesas, recibos, recepções, transferências, valor do stock) e a sede.
  - `GET /finance/rentabilidade-lojas?de=AAAA-MM&ate=AAAA-MM` (`VER_FINANCEIRO`). Erros `financeiro.rentabilidade.periodo_invalido` e `financeiro.rentabilidade.periodo_longo`.
  - `inventory-loss.listener.ts`: loja do armazém e `QUEBRAS_PERDAS`. Fecho de caixa e perda em trânsito: `QUEBRAS_PERDAS`.
  - RH: `lojaId` em `POST /hr/funcionarios` e `PATCH /hr/funcionarios/:id` (a loja tem de ser da empresa; `null` tira a loja); a lista devolve a loja. O processamento de salário grava `lojaId` no recibo.
- **R3 — Ecrãs.**
  - Separador «Rentabilidade das lojas» no Financeiro (`RentabilidadeLojasTab.tsx`): navegação por mês e «acumulado do ano»; indicadores (vendas líquidas, custos das lojas, resultado das lojas, resultado da empresa, loja mais rentável; a margem bruta fica na tabela); ranking por resultado, com a melhor loja destacada por ícone e texto; colunas pessoal, ocupação e outros custos; linhas da sede e da empresa; detalhe da loja com a conta de resultados, os custos por grupo e por categoria (as do RH marcadas), o stock investido e os avisos; «Adicionar custo» e «Custo fixo mensal» reutilizam os modais da Fase 109. Regras do ecrã em `financeiro/domain/rentabilidade.ts`.
  - Selector de categoria agrupado (`optgroup`) nos modais existentes; `CATEGORIAS_POR_GRUPO` espelha o `GRUPO_DE` do backend.
  - RH: «Loja onde trabalha» ao criar e ao editar um funcionário (o modal «Editar cargo» passa a «Editar cargo e loja»); a lista mostra a loja por baixo do cargo. Mudar a loja invalida a rentabilidade.
  - Textos em `pt`/`en`/`zh`; testes Vitest das regras do ecrã.
- **R4 — Fecho.** `jest`, `lint` e `build` no backend; `test`, `lint` e `build` no frontend; Secção 2; o bloco da «Fase em curso» apaga-se.

#### 6. Riscos

- **O backend local corre contra a produção**: a migração não se corre aqui. Vai no *deploy*, com `pg_dump` antes.
- Até cada funcionário ter loja, os salários do RH caem na sede. O ecrã diz quantos recibos estão sem loja.
- Os recibos processados antes da Fase 130 contam na loja actual do funcionário.
- O CMV usa `Venda.totalCogs`, o custo dos produtos no momento da venda, e não o custo médio actual do armazém.
- Desempenho: uma consulta agregada por fonte, agrupada por loja, e não linha a linha.

#### 7. Fora de âmbito

Rateio da sede; fotografia mensal do stock e rotação; orçamento e desvio por loja; ferramenta da Mayra; exportar o ranking (feito na Fase 132); corrigir `Venda.grossMargin` (backlog §3; feito na Fase 131).

### 4.19 SEO e GEO: ser encontrado no Google e citado pelos assistentes de IA

- **Data**: 2026-12-29
- **Estado**: S1 aprovada pelo utilizador e feita em 2026-12-29 (Fase 141). S2 aprovada e feita em 2026-12-30 (Fase 148). Segue-se a S3; a S4 aguarda a resposta 1 do §7.
- **Âmbito**: Frontend nas etapas S1 a S3; Fullstack na S4.
- **Endereço**: `https://www.controlbusiness.co.mz` (o endereço sem `www` já redirecciona para este).

#### 1. Objectivo

Quem gere uma loja ou um supermercado em Moçambique e procura um programa de gestão tem de encontrar o ControlBusiness em dois sítios: nos resultados do Google e do Bing (SEO) e nas respostas do ChatGPT, do Gemini, do Perplexity e do Claude (GEO). Hoje não aparece em nenhum, porque a página pública chega vazia a quem não executa JavaScript.

#### 2. Requisito interpretado

O pedido foi «aplicar SEO e GEO». São quatro trabalhos, por esta ordem de efeito: (1) o texto tem de chegar no HTML; (2) cada página tem de se identificar; (3) tem de haver páginas que respondam ao que as pessoas perguntam; (4) mais tarde, as lojas e os produtos do Compra Fácil. SEO e GEO partilham os três primeiros: o guia do Google para as funcionalidades de IA diz que o que conta é o SEO de base e conteúdo próprio, e que `llms.txt`, marcação especial e texto partido em bocados não são precisos.

- **Actores**: visitante sem conta; robôs de pesquisa e de IA; empresa cliente (decide se a sua loja aparece nos motores); Super Admin e equipa SRG (textos, Search Console).
- **Regras**:
  - Só entra num motor de pesquisa a página que estiver na lista de páginas públicas. O resto fica de fora por omissão.
  - Nada se afirma que o sistema não faça: sem testemunhos, certificações, estrelas ou números inventados (regra já escrita em `useCopy.ts`). Vale também para os dados estruturados.
  - A loja de um cliente só aparece nos motores se a empresa o tiver ligado.
- **Fora de âmbito**: anúncios pagos, compra de ligações, gestão de redes sociais, e as páginas de dentro do sistema.

#### 3. Análise técnica

##### 3.1 O que existe (verificado em produção e no código, 2026-12-29)

| Ponto | Estado | Efeito |
| --- | --- | --- |
| HTML recebido | 1156 bytes, `<div id="root">` vazio, igual em todos os endereços | Os robôs do ChatGPT, do Claude e do Perplexity não executam JavaScript: recebem só o título. O Google executa, mas mais tarde |
| Título | `ControlBusiness - ERP para Supermercados`, igual em todas as páginas | As páginas não se distinguem |
| Descrição, canónico, Open Graph, dados estruturados | Não existem | Resultado sem resumo; ligação partilhada no WhatsApp sem imagem nem texto |
| `robots.txt`, `sitemap.xml` | 404 | Os motores descobrem as páginas ao acaso |
| Endereço inexistente | 200 com a página normal | Página repetida sem fim |
| Endereço antigo da Vercel | Continua a responder 200 com o mesmo sítio | Conteúdo repetido em dois domínios |
| Línguas | `pt`, `en` e `zh` no mesmo endereço, escolhidas no browser | Só uma pode ser indexada |
| Palavras que o cliente procura | «software» 0 vezes, «supermercado» 0, «ponto de venda» 1, «ERP» 2, «Moçambique» 3 (textos de `site.json` e `precos.json`) | O texto é bom, mas não diz ao motor o que o produto é |
| Perguntas frequentes (`PrecosPage`) | A resposta só entra na página ao abrir a pergunta | Mesmo com HTML gerado, as respostas não estariam lá |
| Peso inicial | 423 KB de JavaScript e 22 KB de CSS, comprimidos; tipo de letra pedido ao Google | Primeira imagem tardia em rede móvel. Não foi medido num telemóvel |
| Robôs | Googlebot, Bingbot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot e PerplexityBot recebem 200 | Nenhum está bloqueado |
| Compra Fácil e mercado | 5 lojas, 11 produtos, 1 fornecedor; páginas públicas mas sem HTML | Ver D7 |

**Ensaio feito (2026-12-29).** A página inicial e a dos preços foram geradas em Node, fora do browser, sem alterar o código: 1112 e 868 palavras em português, com um `h1` cada, e também em inglês e mandarim. A compilação demorou 1,6 s. O caminho da D1 está provado.

##### 3.2 Impacto

| Área | Criar | Alterar |
| --- | --- | --- |
| Frontend, geração | Lista de páginas públicas, entrada de geração, script que escreve o HTML | `index.html`, `package.json` (`build`), `vercel.json`, `main.tsx` |
| Frontend, páginas | Páginas de conteúdo (S3) | `LandingSections.tsx`, `PrecosPage.tsx`, `Cromo.tsx`, `router/index.tsx`, `SelectorIdioma.tsx`, `i18n/index.ts`, `locales/*/site.json` |
| Backend (só S4) | Endpoint do mapa de lojas e produtos, endereço fixo de imagem, uma coluna | `catalogo-publico.*`, configuração de comércio, `schema.prisma` |

##### 3.3 Decisões

- **D1 — O HTML gera-se na compilação**, com o próprio React, e não com um servidor nem mudando para Next.js. O sítio público muda poucas vezes e a aplicação fica como está. Não entra nenhuma dependência nova.
- **D2 — Duas páginas-base.** `index.html` passa a ser a página inicial gerada; tudo o que é aplicação passa a receber uma `app.html` vazia com `noindex`. Sem esta separação, `/login` e `/dashboard` mostrariam por instantes a página inicial. Dá também a regra «fechado por omissão»: uma rota nova nunca aparece no Google sem alguém a pôr na lista, e um endereço inexistente deixa de ser indexável.
- **D3 — Substituir, não hidratar.** O React desenha por cima do HTML gerado quando a página já está pronta a mostrar. Evita as diferenças entre o gerado e o browser (ano do rodapé, preferência de movimento, rota carregada a pedido) sem mudança visível.
- **D4 — Cada língua tem o seu endereço**: `/` em português, `/en` e `/zh`, ligadas por `hreflang`, com português por omissão. Muda um comportamento: quem abre `/` com o browser em inglês passa a ver português com uma ligação para inglês, e já não a tradução automática. Quem já escolheu uma língua neste browser continua a tê-la. *(O português por omissão já entrou na S1, com um convite para a língua do browser: o robô do Google apresenta-se em inglês. Os endereços entraram na S2.)*
- **D5 — Uma só lista de páginas** (`src/seo/paginas.ts`) alimenta títulos, descrições, canónicos, `hreflang`, `sitemap.xml`, `llms.txt` e os testes. Sem biblioteca de metadados: um `hook` pequeno actualiza o título ao navegar.
- **D6 — Dados estruturados só do que é verdade**: `Organization`, `WebSite`, `BreadcrumbList` e `SoftwareApplication` com os três planos em MZN, lidos de `PLANOS`. Sem `aggregateRating`: não há avaliações. `FAQPage` é opcional, porque o Google deixou de o mostrar em 2026-05-07.
- **D7 — Lojas e produtos ficam para depois (S4)** e a pedido de cada empresa. Hoje `CatalogoPublicoService` publica todas as lojas activas de qualquer empresa com o módulo `commerce`, sem uma escolha própria para os motores. Até lá, `/loja` e `/mercado` ficam com `noindex`.
- **D8 — Os robôs de IA são aceites todos**, os de resposta e os de treino, no sítio público. O objectivo é que os modelos conheçam o produto. Só `/api/` fica fechado.
- **D9 — O endereço antigo redirecciona** (308) para o domínio novo, só no nome exacto de produção (as pré-visualizações dos ramos continuam a abrir) e sem tocar em `/api/`.

##### 3.4 Riscos

- **`noindex` na página errada** apaga o sítio do Google sem erro visível. O teste do §4.4 é obrigatório e corre em cada PR.
- **Ordem das regras na Vercel**: um ficheiro gerado tem de ganhar à regra que serve a aplicação. Confirma-se na pré-visualização do ramo antes do merge.
- **Quem ainda usa o endereço antigo** (estafeta com a aplicação instalada, sessões abertas) entra de novo uma vez. Avisar antes.
- **Dois elementos começam transparentes** (`LandingSections.tsx:140` e `:641`), e um é a imagem principal: no HTML gerado ficariam invisíveis até o JavaScript chegar.
- **Imagens dos produtos (S4)**: os endereços assinados expiram ao fim de 1 hora e parte das imagens está alojada noutros sítios. Não servem para o Google nem para partilhas.
- **Prazo**: um domínio novo demora semanas a meses a ganhar posição, e nenhuma técnica garante que um assistente de IA o cite. O que se controla é estar legível, ser específico e ser referido por outros.

#### 4. Plano de implementação

##### 4.1 S0 — Preparação (utilizador)

- [obrigatório] Responder ao §7.
- [obrigatório] Criar a conta do Google Search Console e a do Bing Webmaster Tools para o domínio. A validação é um registo TXT no DNS.
- [obrigatório] Telefone, NUIT e nome legal para o rodapé, que hoje diz «a confirmar».
- [opcional] Perfil da SRG Logistics no Google Business (Maputo) e página da empresa no LinkedIn, com o mesmo nome, endereço e telefone do sítio.

##### 4.2 S1 — Base técnica (frontend)

- [obrigatório] `src/seo/paginas.ts`: por página e por língua, caminho, título (até 70 caracteres, com o essencial nos primeiros 60), descrição (70 a 160) e data de revisão. Começa com a página inicial e os preços.
- [obrigatório] `src/seo/gerar.tsx` e `scripts/gerar-paginas.mjs`: depois do `vite build`, geram o HTML de cada página, os metadados, `sitemap.xml` e `robots.txt`, e escrevem a `app.html`. `npm run build` passa a incluir este passo e falha se uma página falhar.
- [obrigatório] `vercel.json`: a regra geral passa de `/index.html` para `/app.html`; redireccionamento do endereço antigo (D9).
- [obrigatório] `main.tsx`: esperar que a rota esteja pronta antes de substituir o HTML gerado (D3).
- [obrigatório] Tirar a animação de entrada da imagem principal; as respostas da `PrecosPage` passam a estar sempre no HTML, com `<details>`.
- [obrigatório] Título e descrição que digam o que o produto é. Proposta: «Software de gestão e POS para lojas em Moçambique | ControlBusiness».
- [obrigatório] Imagem de partilha 1200×630, Open Graph e Twitter Card.
- [obrigatório] Dados estruturados da D6.
- [obrigatório] Tipo de letra servido do próprio domínio (é o Plus Jakarta Sans; o Inter era pedido e não se usava).
- [opcional] Capturas dos módulos em AVIF (a maior tem 325 KB em PNG); `llms.txt` gerado da mesma lista, que custa pouco mas que o Google diz não usar; 404 verdadeiro para endereços inexistentes.

##### 4.3 S2 — Línguas

- [obrigatório] Rotas `/en`, `/en/pricing`, `/zh`, `/zh/pricing`; `hreflang` nos dois sentidos e `x-default` para o português.
- [obrigatório] O selector de língua muda de endereço nas páginas públicas; dentro da aplicação continua como está. As ligações internas (`/#modulos`) mantêm a língua.

##### 4.4 S1 e S2 — Testes

- [obrigatório] Verificação no fim da própria compilação, que a faz falhar na Vercel e no GitHub, com testes Vitest das regras: cada página da lista tem um `h1`, título e descrição únicos e dentro do tamanho, canónico no domínio certo, mais de 300 palavras (menos em mandarim, que não separa palavras) e **não** tem `noindex`; `app.html` **tem** `noindex`; o `sitemap.xml` contém exactamente a lista.
- [obrigatório] Os preços dos dados estruturados são iguais aos de `PLANOS`.

##### 4.5 S3 — Conteúdo (é o que mais pesa no GEO)

Cada página responde à pergunta nas primeiras duas ou três frases, traz números ou uma tabela, mostra a data de revisão e quem a escreveu, e liga ao preço e ao pedido de demonstração. Primeiro em português.

| Etapa | Página | Pergunta a que responde |
| --- | --- | --- |
| [obrigatório] | `/software-para-supermercados-e-lojas` | Que programa usar para gerir uma loja ou um supermercado em Moçambique? |
| [obrigatório] | `/controlo-de-stock` | Como controlar o stock de várias lojas e armazéns? |
| [obrigatório] | `/perguntas-frequentes` | Preço, internet, telemóvel, instalação, dados, formação |
| [obrigatório] | `/sobre` | Quem é a SRG Logistics e como se contacta |
| [feito, Fases 144 e 147] | `/termos`, `/privacidade` | Ponto 4 do lançamento; entram na mesma lista |
| [opcional] | `/guias/quanto-custa-um-software-de-gestao` | Preços em meticais, com exemplos |
| [opcional] | `/guias/fecho-de-caixa-sem-diferencas` | Como fechar a caixa e explicar uma diferença |
| [opcional] | `/guias/custo-medio-ponderado` | O que é e como se calcula, com exemplo em meticais |
| [opcional] | Página sobre facturação | Só depois de um contabilista rever o texto |

Os preços públicos em meticais são a vantagem a explorar: nas pesquisas feitas a 2026-12-29 não apareceu nenhum fornecedor a publicá-los.

##### 4.6 S4 — Lojas e produtos do Compra Fácil (fullstack)

Começa quando houver a primeira loja real que o queira.

- **Dados** [obrigatório]: `ComercioConfiguracao.visivelNosMotores Boolean @default(false)`. Migração aditiva; nenhuma empresa passa a aparecer por causa dela.
- **Backend** [obrigatório]: `GET /commerce/indexaveis` (público, com cache) devolve lojas e produtos só das empresas que ligaram a opção, com `updatedAt`; `GET /commerce/imagens/:id` dá um endereço fixo que encaminha para o assinado; o detalhe do produto e o da loja dizem se são indexáveis.
- **Frontend** [obrigatório]: função na Vercel que responde a `/loja/:lojaId` e `/loja/:lojaId/produtos/:produtoId` com HTML preenchido, 404 verdadeiro, e `Store`, `Product` e `Offer` com o preço com IVA; `sitemap-lojas.xml`; interruptor no separador de configuração do E-Commerce, com texto nas três línguas.
- **Limite de pedidos** [obrigatório]: o catálogo aceita 60 pedidos por minuto por endereço, e a função chega sempre dos mesmos. Precisa de cache e de um limite próprio.
- [opcional] Nome da loja e do produto no endereço, em vez de só o identificador; o mesmo tratamento para `/mercado`.

##### 4.7 S5 — Medir

- [obrigatório] Submeter o mapa no Search Console e no Bing; ao fim de duas semanas, ver páginas indexadas e pesquisas. O Search Console tem um relatório próprio para as respostas de IA do Google.
- [obrigatório] Quinze perguntas fixas feitas uma vez por mês ao ChatGPT, ao Gemini, ao Perplexity e ao Claude, com registo de quem é citado. Primeira volta **antes** da S1, para haver comparação.
- [opcional] Estatística de visitas sem cookies, para contar quem chega dos assistentes.

#### 5. Ficheiros afectados

**Frontend, criar**: `src/seo/` (`paginas.ts`, `gerar.tsx`, `html.ts`, `metadados.ts`, `dadosEstruturados.ts`, `verificar.ts` e testes), `src/router/usePaginaActual.ts`, `src/features/landing/components/AvisoDeLingua.tsx`, `scripts/gerar-paginas.mjs`, `public/partilha/`, tipo de letra em `src/assets/fontes/`, e uma página por linha do §4.5 em `src/pages/`.
**Frontend, alterar**: `index.html`, `package.json`, `vercel.json`, `src/main.tsx`, `src/router/index.tsx`, `src/i18n/index.ts`, `src/shared/ui/SelectorIdioma.tsx`, `src/pages/PrecosPage.tsx`, `src/features/landing/components/{Cromo,LandingSections}.tsx`, `src/locales/{pt,en,zh}/site.json`.
**Backend (S4)**: `prisma/schema.prisma` e migração, `src/modules/commerce/catalogo-publico.controller.ts`, `src/modules/commerce/application/services/catalogo-publico.service.ts`, configuração de comércio em `src/modules/entrega/application/use-cases/configuracao-entrega.use-cases.ts`.
**Os dois**: este documento e o `TRD.md`.

#### 6. Assunções

- O sítio continua na Vercel e o domínio principal é o `www`.
- Os textos são escritos a partir do que o sistema faz e revistos pelo utilizador antes de publicar.
- `/landing` continua a existir para quem tem sessão, sem ser indexada.

#### 7. Perguntas em aberto

1. **As lojas e os produtos que hoje aparecem no Compra Fácil são reais ou de demonstração?** Bloqueia a S4. Se forem de demonstração, devem sair da vista do público antes da divulgação.
2. ~~**A quem se dirige o sítio?**~~ Respondida em 2026-12-30: supermercados, mercearias e lojas de retalho.
3. ~~**Indexar as três línguas já?**~~ Respondida em 2026-12-30: página inicial e preços nas três; páginas novas primeiro em português.
4. **Os robôs que treinam modelos são aceites?** Proposta: sim (D8).
5. **Quem revê os textos** e quem assina os guias?

#### 8. Ordem de execução e verificação

1. S0 e a primeira volta das quinze perguntas.
2. S1 num ramo do frontend. Verificar na pré-visualização, sem JavaScript: `/` e `/precos` trazem o texto; `/login` traz a `app.html` com `noindex`; recarregar uma página da aplicação continua a funcionar; ver a partilha no WhatsApp.
3. Merge da S1; confirmar em produção `robots.txt`, `sitemap.xml` e o redireccionamento; submeter o mapa.
4. S2, com a mesma verificação.
5. S3, em lotes pequenos de páginas.
6. S4, quando houver loja real. Tem migração: backend primeiro.
7. S5, todos os meses.

## 5. Convenção para novas entradas

Ao fechar um merge novo (feature, fix, refactor — qualquer um que altere
comportamento), acrescentar à Secção 2, na fase correspondente ou numa fase nova:

```
- **AAAA-MM-DD · [BE|FE] · <autor do commit de merge>** — `<branch ou #PR>`
  - <subject de cada commit trazido pelo merge>
```

Um merge sem commits associados listados (ex.: `git log <base>..<branch>` vazio)
não entra aqui — normalmente é um merge vazio ou já registado do lado do outro
repositório.
