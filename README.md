# ControlBusiness — Frontend

> SaaS de Gestão de Supermercados · MVP · Vite + React 19 + TypeScript

---

## 📋 Sobre o Projecto

Interface web responsiva que alimenta o sistema **ControlBusiness** (antes ControlCore, e CoreBusiness entre Out e Nov 2026) — solução SaaS multi-tenant para gestão de supermercados, minimarkets e pontos de venda.

**Contextos de uso suportados:**

| Contexto | Ecrã | Exemplo de Uso |
|---|---|---|
| **Desktop** | Monitor ≥ 1024px | Gestão de stock, relatórios, backoffice |
| **Tablet / Touch** | 768–1023px | PDV / Caixa com ecrã touch |
| **Mobile** | < 768px | Gestor de loja em mobilidade |

---

## 🛠️ Stack

| Camada | Tecnologia |
|---|---|
| **Bundler** | Vite 8 |
| **Framework** | React 19 |
| **Linguagem** | TypeScript 6 |
| **Routing** | react-router-dom v7 |
| **Estilo** | Tailwind CSS v4 · CVA · clsx · tailwind-merge |
| **Estado global** | Zustand 5 |
| **Data fetching** | TanStack Query v5 |
| **Gráficos** | Recharts |
| **Tabelas** | @tanstack/react-table v8 |
| **HTTP** | Axios 1 |
| **Formulários** | react-hook-form + Zod |
| **Realtime** | socket.io-client |
| **Tradução** | i18next (português, inglês, mandarim) |
| **Mapas** | Leaflet |
| **Testes** | Vitest |
| **Linter** | Oxlint |

---

## 📁 Estrutura do Projecto

```
src/
├── app/layout/               # AppLayout, Sidebar, Header
├── router/                   # Rotas, ProtectedRoute e a permissão de cada página
├── features/                 # Uma pasta por área (42): produtos, stock, vendas, crm,
│   └── produtos/             #   financeiro, compra-facil, estafeta-app, ai-copilot…
│       ├── api/              # Chamadas à API
│       ├── components/
│       ├── domain/           # Regras puras, com testes
│       ├── hooks/            # TanStack Query
│       ├── pages/
│       └── types/
├── shared/
│   ├── config/               # axios (cookies, refresh, língua) e endereços da API
│   ├── exportacao/           # MenuExportar: PDF, Excel, CSV, imprimir e partilhar
│   ├── pwa/                  # Instalar como aplicação: gestão e estafeta
│   ├── hooks/ · utils/       # useBreakpoint, formatMoeda, diaDeMaputo…
│   └── ui/                   # Button, ResponsiveTable, Tabs, ConfirmDialog, mapa…
├── i18n/                     # Configuração e teste de paridade das línguas
├── locales/{pt,en,zh}/       # Um ficheiro por área
├── seo/                      # Páginas públicas geradas em HTML, sitemap e metadados
└── pages/                    # Landing, preços e configurações
```

Nem todas as áreas têm todas as pastas.

---

## 🚀 Instalação e Execução

### Pré-requisitos
- Node.js v22
- Backend ControlBusiness API a correr em `http://localhost:3100`

### 1. Instalar dependências
```bash
npm install
```

### 2. Configurar variáveis de ambiente
```bash
cp .env.example .env
```

Em desenvolvimento não é preciso definir `VITE_API_URL`: sem ela, o endereço da API é
deduzido do anfitrião que serve a página (ver `resolverEnderecoDaApi` em
[src/shared/config/axios.ts](src/shared/config/axios.ts)). Defina-a em produção, ou para
apontar para outro servidor.

### 3. Iniciar servidor de desenvolvimento
```bash
npm run dev
```

Aplicação disponível em: **http://localhost:5273**

---

## 📱 Vender pelo telemóvel

### Em produção — o que o operador de caixa faz

1. Abre o endereço do sistema no navegador do telemóvel
2. Entra com o seu código de acesso
3. No POS, toca em **Ler código** e aponta a câmara ao produto
4. Confirma a quantidade e toca em **Adicionar**

É tudo. Não é preciso instalar nada, nem configurar, nem aceitar avisos.

Funciona porque produção é servida em **HTTPS** (Vercel no frontend, Fly.io na API), e o
HTTPS é a única condição que a câmara exige. Nada de especial é preciso fazer: já está
satisfeita.

### Instalar como aplicação (opcional)

A gestão e o PDV podem instalar-se, com ícone próprio e em ecrã inteiro. Depois de entrar:

- **Android e computador (Chrome ou Edge):** no menu lateral, **Instalar**. Se o cartão já foi fechado, a opção está
  no menu do utilizador, em baixo.
- **iPhone (Safari):** Partilhar → **Adicionar ao ecrã principal**.

Continua a precisar de internet: sem ela aparece um aviso, e o sistema volta a abrir quando a ligação regressa. Ao
abrir a aplicação, pede-se a entrada. O estafeta tem uma aplicação própria, em `/estafeta`. Como funciona:
[TRD](Docs/TRD.md) §2.u.

### Em desenvolvimento — porque é que aqui dá trabalho

Os navegadores só dão acesso à câmara em **contextos seguros**: HTTPS, ou `localhost`. O
servidor de desenvolvimento serve em `http://`, pelo que num endereço de rede como
`http://192.168.1.20:5273` o `navigator.mediaDevices` **nem existe** — não é uma permissão
recusada, é a API ausente. Nenhuma alteração ao código resolve isto.

Daí os passos abaixo existirem: são andaime para *testar* o leitor na máquina de
desenvolvimento. **Não** são o que o operador de caixa faz.

<details>
<summary>Passos para testar o leitor num telemóvel, em desenvolvimento</summary>

**1.** Em `.env.local` (que não é versionado):

```env
VITE_HTTPS=true
VITE_API_URL=/api/v1
```

O `VITE_API_URL=/api/v1` encaminha os pedidos pelo proxy do Vite
(ver `server.proxy` em [vite.config.ts](vite.config.ts)), para a página e a API
partilharem origem. Sem isso, uma página em HTTPS a chamar uma API em HTTP seria bloqueada
pelo navegador como conteúdo misto.

**2.** Arranque o backend (`npm run start:dev`) e o frontend (`npm run dev`).

**3.** O Vite anuncia o endereço de rede:

```
➜  Local:   https://localhost:5273/
➜  Network: https://192.168.18.17:5273/    ← este, no telemóvel
```

**4.** Abra-o no telemóvel, na mesma rede Wi-Fi. O certificado é auto-assinado, pelo que o
navegador avisa — aceite uma vez («Avançadas» → «Prosseguir»). Em produção isto não
acontece: o certificado é real.

</details>

### Notas

- Sem câmara, ou com a permissão recusada, o leitor oferece escrever o código à mão.
- O botão de leitura só aparece em dispositivos com câmara: num posto de caixa fixo, um
  botão que abre e falha é pior do que botão nenhum.
- O CORS do backend aceita endereços de rede privados, mas só nas portas de
  desenvolvimento e só fora de produção — ver
  `src/shared/cors-rede-local.ts`, no repositório do backend, com testes.

---

## 📐 Arquitetura de UI

### Layout Responsivo (Mobile-First)

O `AppLayout` comporta-se de forma distinta por breakpoint, gerido pelo **`useUIStore`** (Zustand):

```
Mobile / Tablet (< lg)         Desktop (lg+)
┌───────────────────────┐      ┌──────────┬──────────────────────┐
│ ☰  Header             │      │          │ Header               │
│ ─────────────────     │      │ Sidebar  │ ──────────────────── │
│ Conteúdo (full width) │      │ (fixo,   │ Conteúdo             │
│                       │      │ collapse)│                      │
└───────────────────────┘      └──────────┴──────────────────────┘
  Drawer slide-in-from-left
  com overlay/backdrop
```

### `ResponsiveTable` — Adaptive Data Grid

O componente base `<ResponsiveTable table={table} />` (TanStack Table) adapta o layout ao viewport:

- **`sm+` (≥ 640px):** `<table>` semântico com `<thead>/<tbody>/<tr>/<td>`
- **`max-sm` (< 640px):** `<thead>` oculto; cada linha vira um **Card** vertical com rótulo de coluna visível

### `Button` — Variante `touch` (WCAG 2.5.5)

```tsx
// Para PDV/POS com ecrã touch:
<Button variant="success" size="touch">Confirmar Venda</Button>
// → min-h-[44px] min-w-[44px] · Cumpre WCAG 2.5.5 Target Size
```

---

## 🔐 Autenticação e Segurança

A sessão vive em **cookies HttpOnly** (`accessToken` e `refreshToken`): o JavaScript nunca vê os tokens.
Em [`src/shared/config/axios.ts`](src/shared/config/axios.ts):

- **`withCredentials`:** o browser envia os cookies em cada pedido.
- **Renovação automática:** um `401` pede `/auth/refresh` e repete o pedido; os pedidos em paralelo esperam em fila.
- **Língua:** `Accept-Language` leva a língua activa, para as mensagens do servidor virem nela.
- **Assinatura bloqueada e senha provisória:** um `403` próprio leva ao ecrã certo.

No `sessionStorage` ficam os dados do utilizador (nome, cargo, permissões), para desenhar o menu, e a venda em
curso no PDV, até acabar ou a pessoa sair. Quem autoriza é sempre o servidor. Em produção a API sai por `/api/v1`, na origem da página: ver [DEPLOY.md](DEPLOY.md).

---

## 🗺️ Rotas

As páginas da empresa abrem-se **pela permissão do perfil**, não pelo cargo (ADMIN e SUPER_ADMIN passam
sempre). A fonte única, para o menu e para as rotas, é
[`src/router/permissaoDaPagina.ts`](src/router/permissaoDaPagina.ts).

| Rota | Página | Permissão |
|---|---|---|
| `/dashboard` | Painel | `read:dashboard` |
| `/vendas` | Ponto de venda e caixas | `read:vendas` ou `read:caixas` |
| `/crm` | Clientes, procura, segmentos e campanhas | `read:clientes` |
| `/promocoes` · `/precificacao` | Promoções · políticas de preço | `read:promocao` · `read:precificacao` |
| `/financeiro` | DRE, contas, despesas e rentabilidade das lojas | `read:financeiro` |
| `/stock` | Produtos, categorias, stock, reservas, validade, movimentos e inventário | `read:stock` |
| `/armazens` · `/transferencias` | Armazéns · transferências | `read:armazens` · `read:stock` |
| `/e-commerce` | Pedidos online, entregas, estafetas e zonas | `read:pedidos_commerce` |
| `/compras/necessidades` · `/requisicoes` · `/compras` | O que falta comprar · requisições · pedidos e fornecedores | `read:necessidades` · `read:requisicoes` · `read:compras` |
| `/conferencia` | Facturas de fornecedor | `read:facturas_fornecedor` |
| `/lojas` · `/rh` · `/utilizadores` | Lojas e caixas · recursos humanos · utilizadores | `read:lojas` · `read:rh` · `read:users` |
| `/configuracoes-empresa` | Configurações e permissões | cargo ADMIN ou MANAGER, `manage:empresa` ou `manage:users` |
| `/historico` | Histórico | todos |
| `/empresas` · `/modulos` · `/adesoes` | Gestão da plataforma | só SUPER_ADMIN |

Fora do ERP: o site (`/`, `/precos`, `/en`, `/zh`, páginas de conteúdo, `/termos` e `/privacidade`; a lista está em
[`src/seo/paginas.ts`](src/seo/paginas.ts)), `/login`, `/loja` (Compra Fácil), `/mercado`, `/fornecedor` (portal do
fornecedor) e `/estafeta` (aplicação do estafeta, instalável).

O separador vai no endereço: `/stock?tab=categorias&categoria=<id>` abre os produtos dessa categoria.

---

## 🖨️ Imprimir e exportar listas

- **`MenuExportar`** (`src/shared/exportacao/`) está em todas as listas: PDF, Excel, CSV, imprimir, WhatsApp e
  e-mail. O ficheiro é gerado no servidor, com os filtros do ecrã.
- **«Imprimir cadastros»** (`ImprimirCadastros`), em Produtos, Stock e na página de cada categoria, imprime só o
  que se escolher: os cadastros de hoje, um intervalo de datas, uma categoria ou um armazém, com a opção de
  desmarcar produtos. Exige um período ou uma categoria.
- Em Produtos e no Stock sem filtro, o menu «Exportar» só dá Excel e CSV, para não se imprimir o inventário
  inteiro por engano.

---

## 📜 Scripts

```bash
npm run dev        # Servidor de desenvolvimento (HMR)
npm run build      # Build de produção (tsc, vite build e páginas públicas em HTML)
npm run preview    # Preview do build
npm run lint       # Oxlint
npm test           # Vitest (70 ficheiros, 834 testes a 2026-12-30)
npm run dev:infisical   # Desenvolvimento com os segredos partilhados no Infisical
```

---

## 📚 Documentação

| Documento | Conteúdo |
|---|---|
| [Docs/plano_implementacao.md](Docs/plano_implementacao.md) | O que está em produção, fase a fase, e o que falta fazer. Igual nos dois repositórios |
| [Docs/TRD.md](Docs/TRD.md) | Referência técnica. Igual nos dois repositórios |
| [DEPLOY.md](DEPLOY.md) | Publicação na Vercel e porque a API passa por ela |

---

## 📄 Licença

MIT
