# TRD — Technical Reference Document — ControlBusiness

> Documento único, replicado tal e qual nos dois repositórios
> (`ControleCore_BackEnd/Docs/TRD.md` e `ControleCore_FrontEnd/Docs/TRD.md`).
> Descreve **tudo o que está a ser usado** para construir o sistema — linguagens,
> frameworks, bibliotecas, serviços de terceiros, pagos ou não — a uma data
> concreta. Não descreve o histórico de entregas nem o que falta fazer: isso está
> em [`plano_implementacao.md`](./plano_implementacao.md).
>
> Levantado a partir de `package.json`, `.env.example`, `fly.toml`, `vercel.json`
> e `prisma/schema.prisma` dos dois repositórios em 2026-09-21; revisto a 2026-12-30
> (até à Fase 158). Uma dependência
> nova — sobretudo um serviço de terceiros novo, pago ou não — actualiza este
> documento no mesmo commit que a introduz.

---

## 1. Visão geral

SaaS ERP/POS multi-empresa para Moçambique: catálogo, stock, POS, compras, CRM,
RH, financeiro, auditoria, portal B2B de fornecedor, loja online B2C ("Compra
Fácil") e a assistente de IA "Mayra".

| Camada | Stack | Alojamento | Repositório |
|---|---|---|---|
| Frontend | React 19 + Vite + TypeScript + Tailwind v4 + TanStack Query + Zustand + react-hook-form + Zod | Vercel | `ControleCore_FrontEnd` |
| Backend | NestJS 11 + Prisma 6 + TypeScript | Fly.io, região `fra` (Frankfurt) — app `srg-controlcore-api` | `ControleCore_BackEnd` |
| Base de dados | PostgreSQL 17 (Supabase, `eu-central-1`) + Redis | Supabase (gerido), projecto `ControlBusiness` | — |
| Armazenamento de ficheiros | Supabase Storage (S3-compatible), bucket privado `controlbusiness-storage` | Supabase | — |

Base de dados e ficheiros no Supabase desde **10/12/2026**; até aí no Neon. Ver
[`migracao_neon_supabase.md`](./migracao_neon_supabase.md).

Dois repositórios git separados, dois deploys independentes, backend sempre
primeiro (contrato de API muda no backend antes do frontend passar a chamá-lo).

**Nome do produto: ControlBusiness** (desde 2026-12-10). Chamou-se «SRG ControlCore»
até 2026-10-23, «CoreBusiness» de 2026-10-23 a 2026-11-21 e «ControlCore» de
2026-11-21 a 2026-12-10. «SRG» designa a empresa dona (© SRG Logistics, «Super Administrador
(SRG)», «Mercado SRG»), não o produto. Os identificadores técnicos passaram a
`controlbusiness`: audiências JWT `controlbusiness-*`, cabeçalhos
`X-ControlBusiness-*` dos webhooks (§8), eventos `controlbusiness:*` e chaves
`controlbusiness.*` do `localStorage` no frontend, `userAgent` da auditoria,
`ProdutoSaaS.CONTROLBUSINESS` e `sistemaOrigem = 'controlbusiness'`.

**Transição, a retirar depois:** a validação aceita também as audiências
`controlcore-*` (`src/shared/audiencias-jwt.ts`) até os tokens antigos expirarem (o
mais longo, o do cliente, 7 dias); os webhooks de saída levam também os cabeçalhos
`X-ControlCore-*` e o de entrada aceita `X-ControlCore-Assinatura`, enquanto houver
integradores com o nome antigo.

**Ficam com o nome antigo, de propósito:** os rótulos HKDF `corebusiness-mfa-*` em
`src/shared/mfa.ts` (mudá-los torna ilegíveis todos os segredos MFA gravados); a
infraestrutura — app Fly `srg-controlcore-api`, projecto Vercel
`controle-core-front-end`, repositórios `SRGControleCore` e `ControleCore_FrontEnd`,
secret `FLY_CONTROLCORE_ACESS_TOKE`, projectos do Infisical. A importação de catálogos aceita as colunas «Código
ControlBusiness», «Código ControlCore» e «Código CoreBusiness».

---

## 2. Frontend — `ControleCore_FrontEnd`

| Categoria | Tecnologia | Versão (package.json) | Notas |
|---|---|---|---|
| Framework UI | React | ^19.2.7 | com `react-dom` |
| Build tool | Vite | ^8.4.6 | `@vitejs/plugin-react`, `@vitejs/plugin-basic-ssl` (HTTPS local p/ câmara do leitor de código de barras) |
| Linguagem | TypeScript | ~6.0.2 | `tsc -b` faz parte do `npm run build` |
| Routing | react-router-dom | ^7.18.1 | |
| Estado do servidor | @tanstack/react-query | ^5.101.2 | cache/mutations; fonte de verdade para dados vindos da API |
| Tabelas | @tanstack/react-table | ^8.21.3 | |
| Estado de cliente | zustand | ^5.0.14 | só para estado genuinamente local (ex. carrinho do POS) |
| Formulários | react-hook-form + @hookform/resolvers + zod | ^7.81.0 / ^5.4.0 / ^4.4.3 | validação Zod |
| Estilo | tailwindcss + @tailwindcss/vite + @tailwindcss/typography | ^4.3.2 | Tailwind v4 |
| Animação | framer-motion | ^12.42.2 | |
| Ícones | lucide-react | ^1.23.0 | |
| Notificações | react-hot-toast | ^2.6.0 | mensagens de erro passam por `mensagemDeErro()` |
| HTTP client | axios | ^1.18.1 | endereço da API deduzido do anfitrião em dev |
| WebSocket client | socket.io-client | ^4.8.3 | eventos em tempo real + voz da Mayra |
| Gráficos | recharts | ^3.9.2 | |
| PWA | vite-plugin-pwa | ^2.0.0 | **só para a aplicação do estafeta** (`/estafeta`, desde a Fase 4B, 10/10/2026); a gestão tem a sua, sem este plugin (§2.u): *service worker* de âmbito `/estafeta/` sem *precache* e **sem guardar a API**; manifest em `public/estafeta.webmanifest`, ligado só nessas rotas (`features/estafeta-app/pwa.ts`) |
| PDF | jspdf + jspdf-autotable | ^4.2.1 / ^5.0.8 | geração de documentos no browser |
| Leitura de código de barras | @zxing/browser + @zxing/library | ^0.2.1 / 0.23.0 | usa a câmara do telemóvel (exige contexto seguro: `localhost` ou HTTPS) |
| Markdown | react-markdown + remark-gfm | ^10.1.0 / ^4.0.1 | respostas da Mayra |
| Login social | @react-oauth/google | ^0.13.5 | "Continuar com Google" no Compra Fácil (Google Identity Services) |
| Mapas | leaflet + react-leaflet + @types/leaflet | ^1.9.4 / ^5.0.0 | escolha de morada e localização da loja; só em `src/shared/ui/mapa/MapaEntrega.tsx`, carregado com `React.lazy` (chunk à parte, ~159 kB). Tiles do OpenStreetMap. **GPS** (`shared/utils/geolocalizacao.ts`, `obterMelhorPosicao`): ouve `watchPosition` até ~15 s e guarda a posição de menor erro (a primeira costuma vir do Wi-Fi/IP, com centenas de metros de erro); só existe em contexto seguro (HTTPS/`localhost`), fora dele o botão esconde-se. O mapa remede-se com `ResizeObserver` (`invalidateSize`) — dentro de modais os tiles ficavam deslocados. O enquadramento do círculo de precisão usa `limitesDoCirculo` (`shared/utils/geo.ts`), **não** `L.circle().getBounds()` (precisa do círculo num mapa e rebentava). `BarreiraDoMapa` contém uma falha do mapa sem derrubar a página. `NomeDoLocal` mostra o nome do sítio (Nominatim) e avisa se cair fora de Moçambique. `avaliarPrecisao` (`geolocalizacao.ts`): ≤ 100 m boa, ≤ 1 km fraca (usa-se com aviso), **> 1 km inutilizável (não se usa)**. `PesquisaDeLocal` procura por nome, só quando a pessoa pede (1 pedido/s) |
| Datas | date-fns | ^4.4.0 | |
| Tradução (i18n) | i18next + react-i18next + i18next-browser-languagedetector | ^26.4.2 / ^17.0.15 / ^8.2.1 | português, inglês e mandarim (`zh`); ver «Multilínguas» abaixo |
| Utilitários CSS | clsx + tailwind-merge + class-variance-authority | — | |
| Lint | oxlint | ^1.71.0 | `npm run lint` |
| Testes | vitest | ^4.1.10 | `npm test` |
| E2E (dependência presente) | playwright-core | ^1.62.0 | driver headless; confirmar se há suite e2e activa antes de assumir cobertura |

**Porta de desenvolvimento:** `5273` (fixa, `strictPort`; libertada por
`scripts/libertar-porto.mjs` antes de arrancar).

**Multilínguas (frontend):** configuração em `src/i18n/index.ts`; textos em
`src/locales/<língua>/<namespace>.json` (um namespace por feature; o `pt` vai no
bundle inicial, `en` e `zh` carregam-se sob pedido — ver abaixo). Chaves
tipadas contra o catálogo português (`src/i18n/tipos.d.ts`). Língua activa: a da sessão
(vem no login — a escolha da pessoa ou a da empresa) → a guardada no browser
(`localStorage.idioma`) → a do browser → português. Se a conta nunca gravou uma língua,
`adoptarIdiomaSeNuncaEscolhido()` grava-lhe no login a do browser (`useAuthStore`,
`useContaClienteStore`, `usePortalStore`) — sem isto, escolher inglês como visitante não
sobrevivia a outro aparelho ou sessão. Todas as instâncias do axios enviam
`Accept-Language` com a língua activa (`enviarLinguaActiva`). `formatMoeda`/`formatData`
seguem a língua (`pt-MZ` / `en-GB`; moeda sempre MZN). Selector: `SelectorIdioma`
(`src/shared/ui/`) no ERP, na loja (também na página inicial, que tem topo próprio), no
portal, no login e nas páginas públicas. Teste de paridade (`src/i18n/paridade.test.ts`)
falha se uma chave faltar numa das línguas, se uma `{{variável}}` não coincidir com a do
português, ou se o mandarim tiver formas de plural que não usa (só `_other`; `_zero` vale).

**Mandarim (`zh`, Fase 62, 20/10/2026).** Chinês simplificado; um `zh-TW` do browser lê-se
em simplificado. O catálogo (`src/locales/zh/`) **não está no bundle inicial**: `src/i18n/zh.ts`
junta-o num chunk próprio (~241 KB, 87 KB comprimido) que `carregarIdioma('zh')` descarrega
uma só vez e `mudarIdioma()` espera antes de mudar a língua — por aí passam o selector e
`aplicarIdiomaGuardado`; `carregarIdiomaActivo()` faz o mesmo para o browser já em chinês,
antes do primeiro render (`main.tsx`). O português, sempre carregado, é o recurso final.
Locale `zh-CN` (`1,234.50`; datas `2026/04/03`), moeda `MT 1,234.50` (tabela
`FORMATO_DA_MOEDA` em `formatMoeda.ts`, que obriga a decidir em cada língua nova),
`<html lang="zh-CN">`, e tipos de letra do sistema (`PingFang SC`, `Microsoft YaHei`,
`Noto Sans SC`) no fim de `--font-sans` — não se descarrega nenhum tipo de letra chinês. A
voz da Mayra no browser (`features/ai-copilot/utils/idioma.ts`): `detectarIdioma` devolve
`zh-CN` por caracteres Han, `expandirParaFala` escreve as siglas (`MZN`) por extenso em cada
língua, e o reconhecimento do primeiro turno parte da língua da interface. A Google recebe
`zh-CN` no botão de entrar (`LojaPublicaLayout`).

Namespaces existentes (41 a 2026-12-28; a lista completa é a pasta `src/locales/pt/`). Os principais: `comum`, `loja` (Compra Fácil), `auth` (login, recuperação e
redefinição de senha), `portal` e `mercado` (B2B), `site` (landing/login — substitui
`copywriting.ts`; lido com `useCopy()`, `src/shared/hooks/useCopy.ts`), `precos`
(`PrecosPage`/`TabelaDeCapacidades`; `precos.dados.ts` ficou só com números, booleanos e
códigos), `adesao` (pedido público e fila de gestão), e as áreas do ERP/POS: `pos`,
`stock`, `armazens`, `transferencias`, `compras`, `conferencia`, `catalogo`, `crm`, `rh`,
`financeiro`, `fornecedores`, `b2b`, `produtos`, `lojas`, `empresas`, `utilizadores`,
`modulos`, `painel`, `historico`, `pesquisa`, `lojaGestao` (gestão do Compra Fácil no
ERP), `entrega` (zonas e configuração da entrega), `copiloto` (UI da Mayra) e `shell` (layout, guards, componentes genéricos de
`shared/ui/`). **Em `pt`, todos vão no bundle inicial**, juntos por `import.meta.glob`:
carregá-los um a um deixava o ecrã com as chaves cruas enquanto o ficheiro descarregava. O
`en` (`src/i18n/en.ts`, desde a Fase 136) e o `zh` são um chunk cada, e a língua só muda
depois de ele chegar. Os schemas do Zod constroem-se dentro do componente, com
`useMemo(() => criarSchema(t), [t])`. O botão «Continuar com a Google» recebe o `locale`
no `GoogleOAuthProvider` e aplica-o à carga da página (o script lê-o uma só vez).
`formatInteiro`/`formatMoedaInteira` (`formatMoeda.ts`) servem valores sem casas decimais
(preçário, contadores) sem recorrer a concatenação manual de "MT". O aviso do NUIT no
browser (`shared/utils/nuit.ts`, `diagnosticoDoNuit`/`diagnosticoDoNuitAoEscrever`)
devolve código + parâmetros, traduzidos pelo namespace `comum` (`nuit.*`) — as mesmas
chaves que o backend usa em `erros.b2b.nuit.*`, por isso o aviso é idêntico ao escrever e
ao submeter.

---

### 2.s Sem barra no topo e aviso de versão nova (Fase 158, 30/12/2026)

- **Computador (`lg` ou mais).** Não há barra no topo: as páginas começam no cimo do ecrã. A pesquisa global e o sino estão no menu lateral. O PDV não mostra o sino.
- **Abaixo de `lg`.** Fica o `Header`, só com o botão do menu e o sino. O sino monta-se num sítio de cada vez (`useBreakpoint('lg')`): dois ligavam o canal das notificações a dobrar.
- **Pesquisa global.** `PesquisaGlobal` é uma janela montada no `AppLayout`; abre-se pelo menu ou com Ctrl+K (`useUIStore.pesquisaAberta`).
- **Títulos.** Uma página não repete o nome da secção, que o menu já mostra. Os títulos de blocos e de páginas de detalhe ficam.
- **Aviso de versão nova.** `useVersaoNova` (`shared/pwa/versaoNova.ts`) lê a `app.html` publicada, de 10 em 10 minutos e ao voltar à aplicação, e compara os ficheiros que ela pede com os desta aba. Uma publicação só de documentação não muda ficheiros e não avisa. `AvisoDeVersao` (`shared/ui`) mostra a faixa na gestão, no PDV e na aplicação do estafeta. No PDV não recarrega se a venda em curso se perdesse (`vendaSobreviveARecarga`). Só em produção.
- **Faixas no PDV.** O carrinho é `fixed` e ocupa a direita a toda a altura: o `AppLayout` dá margem às faixas (`role="status"`) para ele não lhes tapar os botões.

### 2.t Menu com sub-secções e barra do PDV (Fase 156, 30/12/2026)

- **Uma só lista.** `src/router/subseccoes.ts` diz, por página, que sub-secções existem, com o nome, o ícone e quem as vê. O menu desenha-as e a página lê a aberta com `useSubseccao('/pagina')`. Acrescentar uma sub-secção é acrescentar uma linha lá e o bloco na página: não há barras de separadores nas páginas.
- **No endereço.** A aberta está em `?tab=<id>`, por isso abre-se por ligação e o «voltar» funciona. Um `?tab=` desconhecido, ou que o cargo não vê, abre a primeira permitida. A ficha de um cliente é `/crm?cliente=<id>`.
- **Menu (`app/layout/MenuDeSeccoes.tsx`).** Carregar numa secção com sub-secções só a expande ou recolhe; abre uma de cada vez e a actual abre-se sozinha. Com uma só sub-secção visível, a entrada é uma ligação simples. Recolhido, as sub-secções abrem num painel ao lado. As entradas estão em `app/layout/menu.ts`.
- **Cabeçalho da aplicação.** Só existe abaixo de `lg` (§2.s). O nome da página é o menu que o diz, e a língua está no menu do utilizador, ao fundo do menu lateral.
- **PDV (`BarraDoPdv`).** O balcão esconde o cabeçalho (`useUIStore.cabecalhoOculto`) e usa uma só barra: menu, pesquisa de produtos, leitor de código e caixa. O ícone do caixa (`IconeDoCaixa`) abre e fecha o caixa: verde e com a gaveta aberta, vermelho e fechado, amarelo quando não se conseguiu saber o estado.
- **Mayra no menu.** `podeUsarMayra` (`features/ai-copilot/utils/acesso.ts`): administrador da empresa, gestor e Super Admin. O ecrã só esconde; quem decide é o servidor, com a mesma lista (Fase 157, §5).

### 2.u Gestão e PDV instaláveis (Fase 155, 30/12/2026)

- **Duas aplicações no mesmo domínio.** A do estafeta (`/estafeta.webmanifest`, `/sw.js`, âmbito `/estafeta/`) e a da gestão e do PDV (`/sistema.webmanifest`, `/sistema-sw.js`, âmbito `/`). Os âmbitos sobrepõem-se e ganha o mais específico: nas páginas `/estafeta` manda o *worker* do estafeta. A loja e o portal do fornecedor não se instalam.
- **Ligar.** `ligarPwa(app)` (`src/shared/pwa/ligarPwa.ts`) acrescenta o manifest e as etiquetas do iPhone, regista o *worker* (só em produção) e devolve a função que retira as etiquetas. A da gestão liga-se no `AppLayout`, ou seja, depois de entrar: o `index.html` e a `app.html` não têm manifest.
- **O que o *worker* da gestão faz.** Recebe os avisos *push* (importa `push-handlers.js`) e, quando uma página não abre por falta de rede, mostra `public/sem-ligacao.html`. **Não guarda mais nada**, nem páginas nem API (a razão da D6, plano §4.5). Depois de instalado, o seu âmbito inclui o site e a loja nesse browser. Ao mudar `sem-ligacao.html`, subir a versão de `CACHE` em `sistema-sw.js`.
- **Um só *worker* por âmbito.** `pushDaGestao` usa o mesmo `sistema-sw.js`: registar outro com o âmbito `/` substituía-o.
- **Sem rede.** A página pergunta ao servidor de 5 em 5 segundos e recarrega quando há resposta. Não depende só do evento `online`, que nem sempre dispara.
- **Convite.** `useInstalacao(manifest)` (`instalacao.ts`) guarda o `beforeinstallprompt`, que só vem uma vez, com o manifest que estava ligado. `AjudaDeInstalacao` (`shared/ui`) mostra o cartão: no menu lateral da gestão e na lista de entregas do estafeta. No iPhone não há botão, só instruções. Dispensado, a gestão continua com a opção no menu do utilizador.
- **Limites.** Precisa de internet para tudo. Os dados do utilizador vivem em `sessionStorage`: ao abrir a aplicação, pede-se a entrada (`start_url` é `/login`).

### 2.v Páginas públicas no HTML (Fase 141, 29/12/2026)

- **Uma lista.** `src/seo/paginas.ts` diz que páginas podem aparecer num motor de pesquisa: a inicial e a dos preços nas três línguas, `/termos`, `/privacidade` e as páginas de conteúdo só em português. Delas saem o HTML com texto, os metadados, o `sitemap.xml` e o `robots.txt`. **O resto recebe a `app.html`, com `noindex`**: uma rota nova nunca é indexada por esquecimento.
- **Geração.** `npm run build` = `tsc -b`, `vite build` e `scripts/gerar-paginas.mjs`, que compila `src/seo/gerar.tsx` para Node, desenha cada página com `renderToString` e troca o que está entre `<!--metadados-->` no `index.html`. Sem dependências novas. Falha se `src/seo/verificar.ts` encontrar um erro. O código das páginas públicas corre por isso também em Node: nada de `window` fora de efeitos.
- **No browser**, o React desenha por cima do HTML gerado (`createRoot`, não `hydrateRoot`), só depois de a rota estar pronta (`rotaPronta`). Com sessão aberta na página inicial, ou com outra língua escolhida num endereço português, um pequeno script esvazia a página antes de se ver.
- **Um endereço por língua (Fase 148):** `/en`, `/en/pricing`, `/zh` e `/zh/pricing`, ligados por `hreflang` nos dois sentidos, com `x-default` no português. O endereço traduzido manda sempre na língua (`linguaDaPagina`); num endereço português, quem já escolheu outra segue para o dela (`NaLinguaEscolhida`). Uma ligação para uma página pública passa por `caminhoNaLingua`, e quem muda a língua num ecrã usa `useMudarIdioma`, que também muda de endereço.
- **Página pública nova:** uma linha na lista (com um caminho por língua publicada), os textos em `site.json` → `METADADOS` nas três línguas, o componente em `gerar.tsx` e a regra em `vercel.json` (os testes exigem-na).
- **Documentos legais (Fases 144 e 147):** o texto está em `src/features/legal/`, só em português, e não passa pelos catálogos. **Descreve o que o código faz:** um prazo ou uma regra que mude actualiza `termos.ts` ou `privacidade.ts` no mesmo commit, e `revistaEm` em `paginas.ts`. Um serviço externo novo que receba dados pessoais, ou passar a chave do Gemini para gratuita, muda a política. A formatação está em `site.css`, a única folha que vem com o HTML gerado.
- **Páginas de conteúdo (Fase 149):** `/software-para-supermercados-e-lojas`, `/controlo-de-stock` e `/perguntas-frequentes`. O texto está em `src/features/conteudo/`, no formato dos documentos legais (`PaginaDeTexto` desenha os dois). Os preços vêm de `PLANOS`, e as perguntas repetidas na página de preços, do catálogo `precos`. **Descrevem o que o código faz e o que não faz** (vender sem internet, cobrar o M-Pesa, abater lotes na venda): quem mudar isso muda o texto no mesmo commit, e `revistaEm`. Uma secção tem sempre a âncora `comecar`, para onde aponta o botão do topo.
- **Dados da empresa** (nome legal, NUIT, e-mail, telefones, morada): só em `src/shared/config/empresa.ts`, e não nos catálogos. Alimenta o rodapé, a página de entrada, os documentos legais e os dados estruturados.
- **Aceitação dos termos:** `<AvisoLegal ao="…" />` junto do botão de qualquer formulário público que crie uma conta ou uma compra.
- **Língua sem escolha:** a do endereço nas públicas, a do browser no resto (`linguaSemEscolha`). O `localStorage` só guarda escolhas (`mudarIdioma`).
- **Imagem de partilha** em `public/partilha/` (1200×630). O nome não muda com o conteúdo: ao trocá-la, o WhatsApp e o Facebook podem mostrar a antiga durante dias.

### 2.w Páginas a pedido (Fase 136, 29/12/2026)

- **Uma página, um ficheiro.** As rotas (`src/router/index.tsx`) usam `pagina(nome, () => import(...))`, que é o `lazy` do React Router. Ficam no bundle inicial a página pública e as de entrada. Importa-se o ficheiro da página e não o `index.ts` da feature; a excepção é o estafeta, cujas páginas vão juntas para se mudar entre elas sem rede.
- **Os `index.ts` não executam nada.** O `vite.config.ts` declara-os sem efeitos (`treeshake.moduleSideEffects`); sem isso, importar um hook de uma feature arrastava as páginas todas dela. Código solto num `index.ts` de `features/` ou `shared/` **não corre em produção**.
- **Grupos.** `icones` (lucide) e `comum` (`src/shared`, menos o mapa) juntam o que ficaria em dezenas de ficheiros minúsculos.
- **Depois de uma publicação**, quem tem o sistema aberto pede ficheiros que já não existem. Desde a Fase 150, a página recarrega sozinha (`useRecarregarSozinho`). Se não puder, o `ErroDaPagina` explica e oferece «Voltar» e «Recarregar».
- **A venda em curso** (Fase 152) guarda-se na aba (`posStore`, `sessionStorage`) até acabar ou a pessoa sair da conta, por isso sobrevive à recarga. Ao mudar a forma do que se guarda, subir a `version` em `posStore.ts`.
- **Uma renovação de sessão que falhe por rede** não leva ao login (Fase 152): só um 401 ou 403 o faz.

### 2.x Compatibilidade entre browsers (Fase 48, 12/10/2026)

- **Alvo.** Safari iOS ≥ 16.4 sem ressalvas; iOS mais antigo abre a aplicação, mas a Mayra não formata respostas. Chrome/Android actual.
- **Regra de ouro:** nenhuma dependência pode pôr no *bundle* principal sintaxe que o Safari antigo não leia (o caso real: regex com *lookbehind* do `react-markdown`). O `MessageBubble` é `React.lazy`. Verificar depois de actualizar dependências: `grep -lF '(?<=' dist/assets/index-*.js` não deve devolver nada.
- **CSS só-iOS** em `src/app/index.css` sob `@supports (-webkit-touch-callout: none)` (campos a 16 px para evitar o zoom); `100dvh` sobre `min-h-screen`/`h-screen`.
- **PWA do estafeta** (`features/estafeta-app/pwa.ts`): `viewport-fit=cover` e `overscroll-behavior-y` só nas rotas `/estafeta`; instalação por `beforeinstallprompt` (Android) ou instruções (iOS, que não tem o evento). Ver §2.u.
- **Segundo plano.** O iOS suspende a página: `useCanalDeEntregas` religa o socket e `useEmitirPosicao` reinicia o `watchPosition` ao `visibilitychange`. Sem aplicação nativa, a posição pára com o ecrã bloqueado.
- **Fontes:** firt.dev (iOS PWA Compatibility), webkit.org (ITP: armazenamento limitado a 7 dias fora da PWA instalada), caniuse.com.

### 2.y Layout do POS e do menu (Fase 51, 13/10/2026)

- **Topos em ecrã estreito (Fase 142):** um topo que ponha o `SelectorIdioma` na mesma linha que botões usa `compacto` (só o ícone abaixo de 640px, com o `<select>` transparente por cima). O que não couber muda de sítio, não se esconde: no sítio público, «Entrar» vai para o menu até aos 480px. **Ao medir**, comparar com a largura do aparelho e não com `innerWidth`: num telemóvel a janela cresce com o conteúdo e o excesso não se nota.
- **POS:** em ≥ `lg` o carrinho é `fixed` de altura total à direita (420 px); a barra do PDV fica na coluna dos produtos (Fase 156). O carrinho, sendo `fixed`, não herda a margem do conteúdo: aplica-se-lhe `classeMargemDaMayra` só quando `useBreakpoint('lg')`.
- **Comparação de fornecedores (Fase 55):** `features/compras/components/ComparacaoFornecedores.tsx` dentro do `CriarPedidoModal`; os cursores de pesos recalculam (com *debounce*) sem gravar e `useQuery` usa a chave das linhas + pesos. O seletor do modal lista todos os fornecedores (desactiva os que `podeComprarAoEstado` recusa).
- **Sino do cabeçalho (Fase 53):** um só `SinoDeNotificacoes`; os alertas de reposição entram pela prop `secaoExtra` e somam-se ao número. **Tabelas:** o `data` e as `columns` passados ao `useReactTable` têm de ter referência estável (nunca `data ?? []`: usar `data ?? LISTA_VAZIA`, de `@/shared/utils`; nem dependências que mudem a cada render), senão o TanStack Table entra em ciclo de re-renders.
- **Menu lateral:** `app/layout/caminhoActivo.ts` escolhe o prefixo mais comprido, por segmentos, para acender uma só entrada.

### 2.z Vídeo no painel do login (Fase 59, 15/10/2026)

- **Asset:** dois ficheiros em `src/assets/videos/`, ambos WebM/VP9, 1280×720, 30 fps, 15 s, sem áudio: `controlbusiness-lancamento.webm` (**fundo transparente**, canal alfa, 1,26 MB) para o Chrome, o Edge e o Firefox, e `controlbusiness-lancamento-opaco.webm` (o mesmo sobre o fundo do painel, 0,96 MB) para o Safari e os browsers WebKit (iPad, iPhone), que não mostram a transparência do VP9. Escolhe `semVideoTransparente()` em `LoginPage.tsx`, e só um é descarregado. O `<video>` não tem sombra nem cantos e esbate as bordas com `mask-image` (4 % dos lados, 7 % em cima e em baixo), para o fundo do painel (gradiente, pontos, manchas) se ver por trás e o vídeo não parecer uma caixa. Desde 2026-12-10 é gerado a partir de `scripts/video-login/video.html` (uma função `render(t)` desenha cada instante, sem fundo próprio; `?fundo` pinta o do painel para rever no browser) com `node scripts/video-login/gravar.cjs`, que grava os 450 fotogramas com transparência no Chrome headless (`playwright-core`) e codifica com `ffmpeg -c:v libvpx-vp9 -b:v 0 -crf 32 -row-mt 1 -an` (`-pix_fmt yuva420p` no transparente; o opaco sobrepõe os fotogramas ao fundo do painel); `amostra` grava só 16 momentos-chave para rever. Conta uma venda a atravessar o sistema (caixa → stock → painel do dia → Mayra), com as cores do painel do login; o primeiro e o último fotograma são o cartão da marca, por isso o loop não salta e é esse o fotograma parado com `prefers-reduced-motion`. Importado em `LoginPage.tsx` como URL pelo Vite (asset com *hash*; nenhuma dependência nova).
- **Comportamento:** `PainelDaMarca` renderiza `<video autoPlay loop muted playsInline>` com `object-fit: contain` (o vídeo é 16:9, o painel quase quadrado — `cover` cortava-o). Só é montado com `(min-width: 961px)`, o mesmo limite a partir do qual `site.css` mostra o painel, para não descarregar o ficheiro onde o painel está escondido; com `prefers-reduced-motion: reduce` não arranca sozinho.
- **Browsers:** WebM/VP9 corre em Chrome, Firefox, Edge e Safari 14.1+ (macOS) / iOS 17.4+. Em Safari/iOS mais antigos o `<video>` fica vazio sobre o gradiente do painel (degrada sem erro); não há *fallback* MP4.

## 3. Backend — `ControleCore_BackEnd`

| Categoria | Tecnologia | Versão (package.json) | Notas |
|---|---|---|---|
| Framework | @nestjs/* (common, core, config, event-emitter, jwt, mapped-types, passport, platform-express, platform-socket.io, schedule, swagger, throttler, websockets) | ^11.x | Nest 11 |
| Linguagem | TypeScript | ^5.7.3 | `tsc` é gate de CI |
| ORM | @prisma/client + prisma | ^6.19.3 | migrações versionadas em `prisma/migrations/` |
| Validação | class-validator + class-transformer | ^0.15.1 / ^0.5.1 | `ValidationPipe` global: `whitelist`, `forbidNonWhitelisted`, `transform` |
| Auth | passport + passport-jwt + bcrypt | — | JWT em cookies HttpOnly (`accessToken`/`refreshToken`), nunca `localStorage` |
| Multi-tenancy | nestjs-cls | ^6.2.1 | `AsyncLocalStorage` para `empresaId` por pedido |
| Segurança HTTP | helmet + @nestjs/throttler | — | cabeçalhos de segurança + limite de pedidos (`LimiteDePedidosGuard`, `APP_GUARD` desde a Fase 69, ver §8) |
| MFA | otplib + qrcode | ^12.0.1 / ^1.5.4 | TOTP do segundo passo e o QR para a aplicação de autenticação — ver §8.3 |
| Agendamento | @nestjs/schedule | ^6.1.3 | crons (ex. limpeza de reservas expiradas) |
| Tempo real | socket.io + @nestjs/websockets + @nestjs/platform-socket.io + ws | ^4.8.3 / ^11.x / ^8.21.1 | eventos e voz da Mayra |
| Cache/filas | ioredis | ^5.11.1 | Redis |
| E-mail | nodemailer | ^10.6.11 | `MailerService`, SMTP (ver §6) |
| SMS/WhatsApp/E-mail de campanha | @zavudev/sdk | ^0.56.0 | ver §6 |
| IA | @google/genai | ^2.12.0 | Gemini (texto) + Gemini Live (voz) — ver §5 |
| OAuth Google | google-auth-library | ^11.1.0 | verificação do ID token do "Continuar com Google" |
| Object storage | @aws-sdk/client-s3 + @aws-sdk/s3-request-presigner | ^3.1136.0 | aponta ao Supabase Storage (S3-compatible), não à AWS — `forcePathStyle` |
| Processamento de imagem | sharp | ^0.35.4 | compressão/normalização de imagens de produto |
| Leitura de documentos | mammoth | ^1.12.2 | extracção de `.docx` |
| Folhas de cálculo | exceljs | ^4.4.0 | exportações; `unzipper` e `uuid` corrigidos por `overrides` |
| Documentação de API | @nestjs/swagger + swagger-ui-express | — | `/api/docs`, só fora de produção |
| Datas | date-fns | ^4.4.0 | |
| Tradução (i18n) | nestjs-i18n | ^10.8.5 | mensagens do servidor em português, inglês e mandarim (`zh`); ver «Multilínguas» abaixo |
| Identificadores | uuid | ^14.0.1 | |
| Testes | jest + ts-jest + jest-mock-extended + supertest | ^30.x | `*.spec.ts`, `npm test` / `test:e2e` |
| Lint | eslint + typescript-eslint + prettier | ^9.x | `npm run lint` |
| Análise estática de código (dev) | ts-morph | ^28.0.0 | scripts internos, não faz parte do runtime |

**Porta de desenvolvimento:** `3100` (fixa; `scripts/libertar-porto.mjs`).
**Prefixo global da API:** `/api/v1`. **Node:** 22 (`>=22 <23`, desde a Fase 146).

**Multilínguas (backend):** catálogo em `src/i18n/<língua>/*.json` (copiado para
`dist/src/i18n` pelo `nest-cli.json`), configuração em `src/shared/configuracao-i18n.ts`.
A língua de um pedido vem **só** do `Accept-Language` — o `nestjs-i18n` resolve-a num
middleware, antes do `JwtAuthGuard`. Sem pedido (e-mails, crons), `resolverIdioma`
(`src/shared/idiomas.ts`) sobre `User.idioma` / `ContaCliente.idioma` /
`UtilizadorFornecedor.idioma` (NULL = não escolheu) e `Empresa.idiomaPadrao`.
Mensagens do `ValidationPipe` traduzidas pela regra (`src/shared/traduzir-validacao.ts`;
as escritas à mão num DTO ficam). Erros com chave estável:
`throw new XException({ codigo, message, parametros })`, traduzido por
`TraduzirExcecaoFilter` (`erros.<codigo>`; sem `codigo`, o tratamento de sempre).
`traduzir(chave, textoPt)` para mensagens fora de excepções. Mensagens escritas à mão num
DTO traduzem-se com `mensagemTraduzida(chave, textoPt)` em `message` (o `class-validator`
chama a função ao validar, já dentro do pedido). Um teste (`codigos-de-erro.spec.ts`)
confirma que cada `codigo` e cada `mensagemTraduzida` usados no código existem nos dois
catálogos, e que todos os ficheiros de `src/i18n/` têm as mesmas chaves em `pt` e `en`.
**Notificações ao cliente** (`NotificarClientePedidoService`): recebem tipo + parâmetros
(`notificacoes.pedido.<tipo>`) e escrevem na língua do cliente — `ContaCliente.idioma`, depois
`Empresa.idiomaPadrao`, depois português —, porque quem as dispara é um funcionário. Rotas da preferência:
`PATCH /auth/eu/idioma`, `PATCH /commerce/conta/eu/idioma`, `idioma` no
`PATCH /portal-fornecedor/perfil`, `idiomaPadrao` no `PATCH /empresas/:id`; a língua
vem na resposta do login dos três tipos de conta. `PedidoAdesao.idioma` grava a língua do
browser no momento do pedido público (sem conta nem empresa, não há outra fonte); decide a
língua da confirmação, da recusa e das boas-vindas da empresa aprovada, mesmo que a
aprovação aconteça dias depois e por outra pessoa.

**`codigo` + catálogo cobre todos os módulos do backend** (não só `commerce`/`b2b`/`auth`
das fases iniciais): `compra`, `inventory`/`stock`, `armazem`, `crm`, `necessidade`
(incl. transferências entre lojas), `fornecedor`, `vendas`, `caixa`, `financeiro`,
`produto`, `users`, `hr`, `ponto`, `turno`, `perfil`, `modulo`, `empresa`, `contrato`,
`salario`, `categoria`, `cliente`, `loja`, e os guards/decorators partilhados (`jwt-auth`,
`permissoes`, `roles`, `modulo-access`, segregação de funções). `diagnosticoDoNuit()`
(`src/modules/fornecedor/domain/nuit.ts`) devolve `{ codigo, parametros }` em vez de uma
frase fixa, reaproveitado pelo registo do fornecedor e pelo pedido de adesão.

**Mayra multilíngue:** `idiomaDoUtilizadorPorId()` (`src/shared/idiomas.ts`) resolve a
língua de um utilizador autenticado pela mesma ordem de `resolverIdioma` — preferência →
empresa → língua do pedido em curso → português —, e é partilhada por quatro pontos:
o chat de texto e a voz da Mayra (`ai-copilot-prompt.service.ts`, que a acrescenta ao
prompt do sistema quando a língua não é o português — `PREFERENCIA_DE_IDIOMA` é um `Record<Idioma, …>` —, sem alterar o prompt em português), a recomendação
do painel de necessidades (`AnalisarNecessidadesMayraUseCase` — a língua entra na chave de
cache em memória, para duas pessoas da mesma loja em línguas diferentes não partilharem a
mesma análise) e a classificação de excepções de inventário
(`AnalisarExcecaoMayraUseCase`). A voz chega por WebSocket, sem `Accept-Language` da
aplicação — por isso lê sempre a preferência gravada na base de dados, nunca o cabeçalho.

### 3.1 Saúde do stock — diagnóstico partilhado (Fase 46, 11/10/2026)

`GET /stock/saude` e `/stock/saude/produtos` calculam o diagnóstico da empresa inteira em memória (catálogo com stocks, `GROUP BY` de todas as vendas e recepções, lotes). `GetSaudeStockUseCase` guarda esse diagnóstico
**60 s** por empresa e por conjunto de limiares, e pedidos simultâneos partilham a mesma promessa (um só voo); uma falha não se guarda; teto de 50 entradas. A cache é **em memória do processo**: exacta com uma máquina Fly
(hoje), e por máquina se houver mais. Os dados podem ter até 60 s de atraso. Limite conhecido: `venda_itens` só tem índice por `empresaId`; com histórico muito grande, considerar agregados ou um índice por `vendaId`.

### 3.2f Transferências entre armazéns — pedido em massa (Fase 57, 13/10/2026)

- **Modelo.** `TransferenciaLoja` continua a ser **uma por produto**; um pedido em massa cria N com o mesmo `grupoId` (nulo nas de um só produto). `StockMovement.transferenciaId` (nulo; FK `SET NULL`) liga a saída (expedição) e a entrada (recepção) à transferência. A referência `TRF-XXXXXXXX` deriva-se do `grupoId ?? id` (`referenciaDaTransferencia`): não há contador.
- **API** (`/transferencias-loja`): `POST em-massa` (`TRANSFERIR_STOCK`, 1–100 linhas, **tudo ou nada**; um 400 `linhas_invalidas` traz `erros` no topo do corpo), `GET armazens/:armazemId/disponivel` (`VER_STOCK`; físico, reservado, **disponível** = físico − reservado, **cedível** = `quantidadeCedivel`, stock e trânsito no destino; paginado, `?pesquisa=`), `GET grupos/:grupoId`, `POST grupos/:grupoId/decidir|expedir|receber|cancelar` (linha a linha; só as linhas no estado certo; as falhadas vêm no resultado; um erro que não é recusa de negócio sobe). `GET /transferencias-loja` ganha `armazemId`, `produtoId`, `grupoId`, `desde`, `ate` (inclusive) e `pesquisa` por referência; o detalhe traz os movimentos.
- **Regras.** A origem e o destino são **armazéns activos da empresa**, diferentes (podem ser da mesma loja). A aprovação respeita o armazém de origem escolhido (revalida o cedível, DT01 §12) e reserva; a expedição usa o destino escolhido (senão o «principal» da loja). `RegisterMovementUseCase.execute(…, tx, { transferenciaId })`: a ligação vem do servidor, nunca do DTO público.
- **Frontend.** `NovaTransferenciaEmMassa` (cesto `domain/cesto.ts`), `DetalheDoPedidoEmMassa`, `TransferenciasPage` com filtros (`?pesquisa=` abre filtrada); o separador Movimentos do stock mostra «Transferência TRF-… → destino / ← origem».

### 3.2g Clientes online e pedidos (Fase 58, 13/10/2026)

- **Cópia no pedido.** `Pedido` guarda `clienteNome/Telefone/Email/Nuit`, `enderecoSnapshot` (JSON, `MoradaCopiada`) e `snapshotAproximado` (verdadeiro nos anteriores à cópia, preenchidos pelo *backfill* da migração a partir do cliente de hoje). `CriarPedidoUseCase` copia o que o `Cliente` tem **depois** de `obterOuCriar` (o que a pessoa não aceitou partilhar fica nulo); a morada procura-se por `{ id, empresaId }`.
- **CRM.** `GET /clientes?origem=ONLINE|BALCAO|AMBOS` (`ONLINE` inclui quem também compra ao balcão): *online* = conta, ligação por conta ou algum pedido; *balcão* = vendas sem pedido (`Venda.pedido` nulo). Cada cliente traz `origem` (`classificarOrigem`), `conta` (`emailVerificado`, `viaGoogle`, `ultimoAcessoEm`, `activa` — **nunca** o `googleId` nem o hash) e `comprasOnline` (pedidos não cancelados, total, último). `GET /clientes/:id/compras-online`: conta, resumo, até 50 pedidos e as moradas activas. Consultas agrupadas por página (sem N+1), sempre por `empresaId`.
- **Pedidos.** `GET /commerce/gestao/pedidos` devolve o cliente actual (e-mail, NUIT, conta, compras online) e a cópia do pedido; o ecrã mostra os dados actuais e destaca o que ficou registado quando difere (`diferencasDaCopia`).

### 3.2e Utilizadores técnicos (Fase 56, 13/10/2026)

`Role.SYSTEM_COMMERCE` é uma conta técnica (uma por empresa) que assina os movimentos de stock do Compra Fácil quando não há funcionário. Não é uma pessoa: `shared/utilizadores-tecnicos.ts` define `ROLES_TECNICOS` e o filtro `SO_PESSOAS` (`role: { notIn: ROLES_TECNICOS }`), aplicado à lista do RH e ao número de activos do *turnover* (`HrService`), à lista de utilizadores (`PrismaUserRepository.findAll`, Super Admin incluído) e à lista de colaboradores que a Mayra lê. **Regra:** qualquer consulta que liste ou conte *pessoas* deve usar `SO_PESSOAS`.

### 3.2d Compras — comparação de fornecedores (Fase 55, 13/10/2026)

- **Cálculo** (`compra/domain/comparar-fornecedores.ts`, puro): cinco critérios — preço total do pedido, pontualidade, prazo real, cumprimento, dias de crédito — normalizados 0–100 **entre os candidatos** e combinados por média ponderada (pesos por omissão 40/20/15/15/10). Só se **classificam** os fornecedores que se podem comprar (`permiteComprar`: `ACTIVO`/`PREFERENCIAL`), cobrem **todas** as linhas e cotam em **MZN**; os outros aparecem com a razão, sem posição. Critério sem dado **não vale zero**: sai da média do fornecedor e os pesos reponderam-se (marca `DADOS_INSUFICIENTES`). O preço compara-se por **unidade base** (`custoCompra` por unidade do fornecedor ÷ `factorConversao`), com a quantidade ajustada ao MOQ/múltiplo (`ajustarQuantidade`). Crédito nulo = zero dias. Empate: preferencial, depois o mais barato.
- **Dados lidos:** `Fornecedor` (estado, `diasCredito`), `ProdutoFornecedor` com `estadoMapeamento = APROVADO` (preço vigente de `PrecoFornecedor`, senão a projecção `custoCompra`; MOQ, múltiplo) e o desempenho de `GetFornecedorAnaliseUseCase` (só para quem conta). Tudo escopado por `empresaId`; um produto de outra empresa dá 400.
- **API** (`GERIR_COMPRAS`): `POST /compras/comparacao-fornecedores` (`{ linhas, pesos? }`, 1–50 linhas), `GET/PUT /compras/comparacao-fornecedores/criterios` (padrão da empresa na tabela `compras_criterios_comparacao`; sem registo valem os por omissão). Só leitura, excepto o `PUT`. Códigos `compra.comparacao.*`.
- **Sem IA e sem serviço externo.** Sem variáveis novas. Limitação: sem câmbio, preços noutra moeda não se comparam.

### 3.2h Stock mínimo em massa e produto duplicado (Fases 94 e 98, 01/12/2026)

- `POST /stock/minimos/redefinir` (`GERIR_STOCK`; `{ lojaId, minimo, criterio, simular? }` → `{ posicoes, simulado }`): muda o `minQuantity` das posições de produtos activos da loja. `EM_ALERTA` usa `whereStockBaixo` (a regra do painel); `TODAS`, todas. Salta as que já têm o mínimo pedido; `simular` só conta; loja de outra empresa → 404. Não gera movimento. Frontend: `RedefinirMinimosModal`.
- **Produto duplicado.** A comparação de nomes usa `nomeCompacto` (`produto/domain/produto-duplicado.ts`): sem maiúsculas, acentos, espaços nem hífenes («PD-11» = «PD11»), mantendo o espaço entre dois números.

### 3.2i Produto — ficha técnica e preço de atacado (Fases 107 e 108, 04/12/2026)

- **Ficha técnica.** `Produto.especificacoes` (JSONB, pares característica/valor), no formulário de produto e no detalhe do produto do Compra Fácil.
- **Atacado.** `Produto.precoAtacado` e `quantidadeMinimaAtacado` (opcionais). Com a quantidade da linha ≥ mínimo, o preço é `min(base, atacado)`; com promoção, ganha o mais baixo. A regra está duas vezes, igual: `shared/preco-atacado.ts` (backend: PDV e pedido do Compra Fácil) e `shared/utils/precoAtacado.ts` (frontend: carrinhos). Validação `produto.atacado.*` (422).

### 3.2j Financeiro — despesas por loja (Fase 109, 04/12/2026)

- `RegistroFinanceiro` com `lojaId`, `categoriaDespesa` (enum `CategoriaDespesa`), `valorPrevisto`, `despesaRecorrenteId` e `competencia` (`AAAA-MM`); modelo `DespesaRecorrente`. `/finance/despesas-loja` (`VER_DASHBOARD` para ler, `GERIR_FINANCEIRO` para escrever): lançamentos do mês com resumo por categoria, despesas avulsas, recorrentes e `POST gerar`. Cron no dia 1 às 06:00 (Maputo) gera as recorrentes do mês. Frontend: separador «Despesas das lojas» no Financeiro.

### 3.2k Vendas — relatório diário por e-mail (Fases 110, 112 e 116, 04–07/12/2026)

- **Conteúdo** (o dia anterior, por loja): faturação, vendas, ticket médio, margem, descontos e anuladas; comparação com o mesmo dia da semana anterior; formas de pagamento; operadores; hora de maior movimento; top 10 produtos; stock a repor; despesas da loja a vencer. E-mail em pt/en/zh, na língua de quem recebe.
- **Quem recebe e quando.** Sem preferência gravada, o gestor de cada loja (`Loja.gestorId`, com e-mail) às 07:00. Com preferência (`PreferenciaRelatorioDiario`, uma por pessoa; só ADMIN e MANAGER a gravam, em `GET`/`PUT /vendas/relatorio-diario/preferencias` com `RolesGuard`): recebe ou não, a hora (de meia em meia hora, Maputo) e as lojas (todas ou as escolhidas). O interruptor da loja (`relatorioDiarioActivo`) manda sobre tudo. Regras em `vendas/domain/destinatarios-relatorio-diario.ts`.
- **Envio.** Cron de 15 em 15 min (Maputo) que envia tudo o que já devia ter saído hoje. `RelatorioDiarioEnvio.chaveAutomatica` única (`<lojaId>:<dia>:<userId>`) impede o envio repetido entre máquinas; a chave antiga (`<lojaId>:<dia>`) fica para o registo `SEM_GESTOR`. Falha de SMTP regista `FALHOU` e não repete. `POST /vendas/relatorio-diario/enviar` envia já ao gestor; `GET …/envios` lista os últimos. `RELATORIO_DIARIO_ACTIVO` (`true`/`false`; sem ela, só em produção).

### 3.2l RH — funcionários sem acesso e cargo (Fases 111 e 113, 04/12/2026)

- `User.acessoSistema` (falso: não entra — o login e o `JwtStrategy` recusam com `auth.sem_acesso_sistema`), e-mail opcional e `telefone`. `POST /hr/funcionarios` cria com ou sem acesso; `POST /hr/funcionarios/:id/acesso` dá-o depois. O ponto por biometria não depende do acesso. `GET /users` mostra só quem tem acesso; o RH mostra todos.
- `User.cargo` (texto livre, obrigatório ao adicionar), copiado do contrato activo e mantido em sincronia com ele; `PATCH /hr/funcionarios/:id`. A lista do RH mostra o cargo em vez do papel no sistema.

### 3.2m Listas — descarregar, imprimir e partilhar (Fase 125, 18/12/2026)

- **Uma rota para todas as listas.** `GET /exportacoes/:lista?formato=pdf|xlsx|csv&<filtros da listagem>` devolve o ficheiro (`Content-Disposition` exposto ao browser); `POST /exportacoes/:lista/email` (`{ para, formato, filtros?, mensagem? }`) manda-o em anexo, com resposta para o e-mail de quem enviou. Módulo `src/modules/exportacao/`: cada lista é um `ExportadorDeLista` (chave, `permissoes` — basta uma —, `roles` e `modulo` opcionais, `gerar(ctx)`) que vive no módulo da consulta que reutiliza e se inscreve no `RegistoDeExportacoes` ao arrancar. 52 listas (a 2026-12-28): produtos, produtos cadastrados (§3.2s), categorias, stock (actual, da loja, movimentos, reservas, saúde, validade), inventário (ciclos, folha de contagem), transferências (e a guia de um pedido em massa, `grupoId`), necessidades (fila, histórico, alertas), RH (funcionários, contratos, salários), utilizadores, perfis, histórico (auditoria), lojas, armazéns, empresas, clientes, fornecedores, compras (pedidos e um pedido), conferência (facturas, excepções, avisos de expedição), caixas, financeiro (a receber, a pagar, despesas da loja, rentabilidade das lojas — §3.2r), promoções, precificação (políticas, candidatos), CRM (campanhas, segmentos, membros de um segmento), entregas (entregas, acertos, zonas, estafetas), pedidos do Compra Fácil, pedidos de clientes, requisições, módulos e adesões. `app.module.spec.ts` confirma que cada uma se inscreve uma vez.
- **Autorização igual à da listagem.** `ExportarListaUseCase.autorizar`: perfil, permissões (ADMIN e SUPER_ADMIN passam, como no `PermissoesGuard`) e módulo contratado (`exigirModulo`). O âmbito (empresa, loja, só as próprias sessões de caixa, o inventário cego — quem conta não vê a quantidade do sistema) é o da consulta reutilizada. A regra do Histórico (quem pode ver o de outro utilizador ou de outra empresa) passou para `auditoria/application/alvo-do-historico.ts`, partilhada pela listagem e pela exportação. `catalogo-permissoes.spec.ts` cobre também as permissões dos exportadores.
- **Limites** (`exportacao/domain/limites-exportacao.ts`, constantes): 5 000 linhas por ficheiro (o PDF e o Excel dizem quando a lista foi cortada); 20 e-mails por pessoa e por hora (429 `exportacao.limite_emails`); nota do e-mail até 500 caracteres; até 20 filtros de 500 caracteres (`ids` e `excluir`, a escolha feita à mão, até 100 UUID).
- **Língua.** Títulos, colunas e valores em `src/i18n/{pt,en,zh}/exportacoes.json` (paridade em `catalogo-exportacoes.spec.ts`). O PDF de quem usa mandarim sai em inglês (as fontes padrão do PDF não têm caracteres chineses); o Excel e o CSV saem em mandarim.
- **Histórico.** Cada ficheiro descarregado ou enviado regista `SYSTEM_ACTION` com a lista, o formato, as linhas e, no e-mail, o destinatário.
- **Frontend.** `src/shared/exportacao/`: `MenuExportar` (PDF, Excel, CSV, Imprimir, Partilhar pela folha do sistema, WhatsApp, E-mail) recebe a chave da lista, os filtros do ecrã e, se for preciso, os `formatos` (`FOLHAS_DE_CALCULO` = só Excel e CSV, sem PDF, impressão nem WhatsApp); o menu abre num portal, para não ser cortado por tabelas com scroll, e fecha com scroll da página, redimensionamento, Escape ou clique fora. Imprimir: `iframe` escondido no computador, o visualizador de PDF num ecrã táctil. WhatsApp: com `navigator.share` (telemóveis) leva o PDF em anexo; no computador abre `wa.me` com o texto e o PDF fica descarregado para anexar. `ExportarStockDaLoja` (`features/lojas`): escolher a loja (e o armazém) e imprimir a lista de produtos que ela tem naquele momento, com folha de contagem opcional — no Inventário, nas Transferências, no Stock, nas Lojas e nos Armazéns. Os exports escritos à mão com jsPDF (produtos, empresas, utilizadores, histórico), o `BotaoExportarPDF` e o `exportarTabelaPDF` saíram; o recibo de venda continua em jsPDF.

### 3.2n Caixas — sessões consistentes e fecho pelo gestor (Fase 126, 18/12/2026)

- **Uma sessão aberta por caixa e por operador**, garantido na base de dados: índices únicos parciais `sessoes_caixa_uma_aberta_por_caixa_key` e `sessoes_caixa_uma_aberta_por_operador_key` (`WHERE estado = 'ABERTA'`, só em SQL — migração `20261218120000_caixas_sessoes_consistentes`). A migração só os cria se não houver duplicados (as migrações correm no arranque da API; uma que falhasse deixava-a em baixo) e deixa um `WARNING` no registo caso contrário. `AbrirSessaoCaixaUseCase` traduz o `P2002` de dois pedidos simultâneos na mesma mensagem que teria tido um segundo depois.
- **Quem tem o caixa.** `caixa.sessao.ocupado` diz o operador e a hora de abertura (Maputo). `GET /caixas/disponiveis` e `GET /caixas/gestao` trazem em cada caixa `sessaoAberta` (`sessaoId`, `operadorId`, `operadorNome`, `desde`, `saldoInicial`) ou `null`; o PDV mostra os ocupados sem os deixar escolher.
- **Fecho pelo gestor.** `POST /caixas/gestao/sessao/:id/fechar` (`GERIR_CAIXA`, mesma empresa): fecha a sessão de outro operador, com o valor contado e `observacoes` obrigatórias. `SessaoCaixa.fechadoPorId` regista quem fechou (o operador, ou o gestor). O fecho pelo PDV (`POST /caixas/sessao/:id/fechar`) continua só do operador (ou Super Admin). Desactivar ou apagar um utilizador com um caixa aberto é recusado (`users.utilizador.caixa_aberto`); desactivar um caixa aberto também (`caixa.desativar_com_sessao_aberta`).
- **Fecho atómico.** `PrismaCaixaRepository.fecharSessaoAtomic` muda o estado para `FECHADA` com `updateMany … WHERE estado = 'ABERTA'` (tranca a linha) e só depois soma vendas e movimentos, dentro da mesma transacção. Venda, anulação, sangria, reforço e acerto do estafeta actualizam o saldo da sessão primeiro, também com `WHERE estado = 'ABERTA'`: ou o fecho os espera e os conta, ou eles encontram a sessão fechada e são recusados (`venda.sessao_fechada_durante_venda`, `venda.anular.sessao_fechada`, `caixa.sessao.nao_aberta`, `entrega.acerto.sem_caixa`). Dois fechos simultâneos já não lançam a quebra duas vezes.
- **Conta do fecho em decimal** (`caixa/domain/apuramento-fecho.ts`): numerário líquido de troco + reforços − sangrias, somado em `Decimal` e arredondado ao cêntimo. Em `number`, metade das sessões com a contagem certa dava uma diferença de ~1e-12 e um lançamento «Quebra/Sobra de Caixa» no financeiro. O lançamento da quebra passa a levar a `lojaId` do caixa (despesas por loja). A resposta do fecho traz `apuramento` (`vendasNumerario`, `reforcos`, `sangrias`, `saldoFinalCalculado`, `diferenca`).
- **Empresa da sessão** gravada na abertura (antes só no fecho; a migração preenche as antigas). O assistente procura as sessões pela empresa do caixa (`get_open_registers`, `summarize_shift`).
- **Histórico paginado.** `GET /caixas/sessoes/historico?pagina&limite` (20 por omissão, 100 no máximo) devolve `{ itens, total, pagina, limite }`, cada sessão com `totalVendido` e `numeroVendas` (vendas concluídas, todos os métodos) e sem as vendas; `GET /caixas/sessoes/:id/vendas` dá-as quando se abre a sessão (com `estado`, para mostrar as anuladas). O âmbito é o de antes: um caixeiro vê só as suas. Sem `pagina` nem `limite` responde no formato antigo (lista das 50 sessões mais recentes, com as vendas), para um PDV de antes da Fase 126 — aberto durante o deploy ou guardado pelo service worker — não rebentar.
- **Nomes de caixa** sem espaços nas pontas, únicos por loja sem distinguir maiúsculas; reactivar um caixa verifica o nome outra vez.
- **Frontend.** PDV: caixas ocupados marcados, «Não foi possível verificar o caixa» com «Tentar de novo» em vez de pedir para abrir (só o 404 de `/caixas/sessao/atual` quer dizer «sem sessão»), confirmação ao fechar com 0,00, «Vendas em numerário» no resumo do fecho. Histórico: páginas, vendas pedidas ao abrir, «Fechada por», botão «Fechar sessão» para quem tem `manage:caixas`. Lojas › Caixas: «Aberto por … desde …», fechar sessão, mudar nome, reactivar. `FecharSessaoPeloGestorModal` em `features/vendas/components`.

### 3.2o Stock — transferências, reservas, custo, lotes e inventário consistentes (Fase 127, 18/12/2026)

- **Transferências entre lojas sem passos repetidos.** Cada transição de `TransferenciaLoja` (aprovar, recusar, expedir, receber, cancelar) muda o estado com `updateMany … WHERE estado = <o lido>` antes de mexer em stock; se outra pessoa (ou um segundo clique) já a mudou, recusa com `necessidade.transferencia.estado_mudou` sem reservar, abater ou dar entrada outra vez. Transacções com `timeout` de 30 s (`TEMPO_MAXIMO_TRANSACCAO_MS`). `solicitar` confirma que o produto é da empresa (`necessidade.transferencia.produto_nao_encontrado`).
- **As duas reservas vêem-se uma à outra.** `Stock.quantidadeReservada` (transferências aprovadas) e `ReservaStock` ACTIVA (pedidos online) passam a contar nos dois lados: aprovar, propor e listar transferências (individual, da necessidade e em massa) descontam as reservas online (`stock/infrastructure/database/reservas-online.ts`); o PDV não lista nem vende as unidades reservadas para uma transferência (`venda.stock_reservado_transferencia`, verificado dentro da transacção da venda); o catálogo público e a criação de pedidos online descontam a `quantidadeReservada`. Libertar reserva e baixar trânsito usam `GREATEST(x - q, 0)`.
- **O custo acompanha a mercadoria.** Ao expedir grava-se `TransferenciaLoja.custoUnitario` (o custo médio da origem, ou o preço de custo do produto — `custoUnitarioDeReferencia`); ao receber, o destino pondera o seu custo médio com ele (`MovimentoEntreArmazensService.ponderarCustoNoDestino`). Antes a posição criada no destino nascia com custo 0 e diluía o `produto.precoCusto` nas compras seguintes; `calcularCustoMedioGlobal` ignora agora posições sem custo, e a migração dá o preço de custo do produto às posições com existências e custo 0. A recepção de compra tranca a posição (`FOR UPDATE`) antes de calcular o custo médio.
- **Os lotes acompanham a mercadoria.** A expedição tira dos lotes da origem por FEFO (`repartirSaidaPorLotes`), grava de onde saiu em `TransferenciaLojaLote` e faz um movimento OUT por lote; a recepção recria os mesmos lotes (código, validade, produção, custo, fornecedor) no destino, tirando a falta do fim (`repartirRecepcaoPorLotes`). A transferência directa (`POST /stock/transferencia`) faz o mesmo, e recusa produtos diferentes (`stock.transferencia.produtos_diferentes`) ou acima do livre (`stock.transferencia.acima_do_livre`, físico − reservado para transferências − reservado online).
- **Perda em trânsito com registo financeiro.** Receber menos do que se expediu lança a diferença como despesa (`RegistroFinanceiro` DESPESA, PENDING, ao custo de expedição, ao nível da empresa, como as perdas de inventário) e regista-a no Histórico.
- **Eventos depois do commit.** `shared/eventos-apos-transacao.ts`: `RegisterMovementUseCase` aceita um `EventosAposTransacao` e adia a auditoria e as necessidades para depois do commit. Usado nas transferências, na recepção e anulação de compras, no fecho de inventário e na decisão do gestor — uma transacção desfeita já não deixa auditoria nem despesas de algo que não aconteceu.
- **Inventário: a divergência é do stock, não da prateleira** (`inventory/domain/divergencia-por-stock.ts`). A reconciliação compara a soma das prateleiras com o **teórico do momento da contagem** (saldo actual menos os movimentos posteriores à contagem mais recente do stock — `somarMovimentosDesde`), valoriza ao custo de referência e grava o resultado em todas as linhas do stock de uma vez; não volta a pedir uma recontagem já feita. A recontagem compara a soma das prateleiras (provisória enquanto faltarem recontar algumas) e mantém **uma** excepção por stock (actualiza os números de uma sem decisão final).
- **Decisão do gestor tudo-ou-nada.** `decidirExcecaoTransacao` tranca o ciclo (`FOR UPDATE`), recusa num ciclo encerrado ou cancelado (`inventario.divergencia.ciclo_fechado`), grava a decisão só se ainda estiver como foi lida (`inventario.divergencia.decidida_entretanto`) e faz o ajuste na mesma transacção. Aprovar e rejeitar são definitivos; pedir recontagem e investigar não (o gestor volta a decidir). «Pedir recontagem» põe as prateleiras do stock em RECONTAGEM_PENDENTE.
- **Um só fecho** (`CloseInventoryCycleUseCase`), a partir de EM_RECONCILIACAO (o fecho directo) ou de AJUSTE_APROVADO (`PATCH …/status` para ENCERRADO delega nele). Reserva o ciclo primeiro (`updateMany` para ENCERRADO; um segundo clique recebe `inventario.ciclo.fecho_ja_feito` sem ajustar nada), relê-o na transacção e planeia com `planearFecho`: um ajuste por stock; o que o gestor aprovou já foi ajustado e o que rejeitou não se ajusta. Só impedem o fecho o estado e as contagens por reconciliar; recontagens por fazer e divergências na fila do gestor sem decisão final são **avisos** (o fecho directo é, de propósito, o atalho que as salta, com a contagem que existe). `timeout` de 120 s (`TEMPO_MAXIMO_FECHO_MS`). As outras mudanças de estado e o cancelamento só mudam se o ciclo ainda estiver no estado lido (`inventario.ciclo.estado_mudou`). `GET …/previsao-fecho` devolve `bloqueios`, `avisos` e, por divergência, `tratamento` e `naFilaDoGestor`; a Mayra (`get_inventory_close_preview`) lê o ciclo com o mesmo `INCLUIR_PARA_FECHO`.
- **Migração** `20261218180000_stock_transferencias_inventario_consistentes`: coluna `transferencias_loja.custoUnitario`, tabela `transferencias_loja_lotes`, reservas e trânsito negativos a 0, custo médio das posições com existências e custo 0.
- **Frontend.** `FecharCicloModal` serve os dois caminhos (o botão «Encerrar ciclo» de AJUSTE_APROVADO abre-o): razões de bloqueio, avisos do que o fecho salta e a coluna «No fecho» com o tratamento de cada divergência.
- **Fora do âmbito:** as vendas continuam a não abater lotes (só o saldo da posição).

### 3.2p CRM comercial — cadastro progressivo e procura (Fases 128 e 129, 19/12/2026)

- **Cadastro mínimo.** `Cliente.nome` é opcional: basta o nome **ou** um telefone válido (7 a 15 algarismos). O que se mostra sai sempre de `nomeDeExibicao` (`shared/nome-de-exibicao.ts`, espelho em `shared/utils/nomeDeExibicao.ts`): nome → telefone → «Cliente sem nome». Campos comerciais, todos opcionais: `tipo`, zona, cidade, país, canal e loja de origem, responsável, etiquetas e perfil comercial (não decide preços). `GET /clientes/sugestoes` dá os valores já usados.
- **Edição concorrente.** `Cliente.versao` e `PedidoCliente.versao` sobem a cada gravação; quem grava uma versão antiga recebe 409 `crm.conflito_versao` (`shared/versao-concorrente.ts`).
- **Duplicados.** `RegistarClienteNoBalcaoUseCase` é o caminho único de criação (POS e CRM). Telefone, e-mail ou NUIT já existentes → 409 `crm.cliente.possivel_duplicado`, com a lista (contactos mascarados); criar mesmo assim exige `confirmarDuplicado` e um motivo, e o par fica na fila de fusão.
- **Contactos, preferências e notas.** `cliente_contactos` (papéis `SOLICITA`/`DECIDE`/`RECEBE`; desactivam-se, não se apagam), consentimentos por contacto (`contactoId`, `evidencia`; sem contacto = o próprio cliente, o único que decide os envios) e `cliente_notas` (só quem escreveu apaga). A cronologia ganha `NOTA_ADICIONADA`, `RESPONSAVEL_ALTERADO` e `PROCURA_REGISTADA`.
- **Motivos.** `crm_motivos` (`PERDA`, `ESPERA`, `PROCURA`), por empresa; os iniciais criam-se à primeira leitura. `GET /crm/motivos` (`VER_OPORTUNIDADE`), escrita com `GERIR_CRM_REGRAS`.
- **Procura não atendida.** `pedidos_cliente` guarda artigo (opcional), quantidade, unidade, canal, estado (`ABERTO`/`RECUPERADO`/`PERDIDO`/`DUPLICADO`), causa, pedido de aviso e o stock no momento. Regista-se no POS (`POST /pedidos-cliente`, `VENDER_CAIXA`) e no CRM (`/crm/procura`: listar, lojas, resumo, registar, mudar estado, associar cliente; `VER_OPORTUNIDADE`/`EDITAR_OPORTUNIDADE`). Um `DUPLICADO` sai das contagens, do ranking do Stock, da exportação e das ferramentas da Mayra. Não confundir com o módulo `procura` (§4), que regista a procura **online**.
- **Permissões.** Recursos `oportunidades` (`read`/`write`/`manage`) e `crm_regras` (`manage`). A migração copiou-os de quem já tinha `clientes`.
- **Lojas do perfil.** `lojasPermitidas` (`shared/lojas-permitidas.ts`) lê `perfil_lojas` do perfil efectivo; perfil sem lojas, ADMIN e SUPER_ADMIN vêem todas; fora delas, 403 `loja.nao_permitida`. Define-se em `GET`/`PUT /perfis/:id/lojas` (secção «Lojas no CRM comercial» das Permissões). **Hoje só restringe a procura no CRM**, não o resto do sistema.
- **Frontend.** Separador «Procura» em `ClientesPage` (`ProcuraPanel`), `FormularioProcura` (`features/pedidos-cliente`) partilhado com o POS e «Motivos» nas Definições do CRM.

### 3.2q Financeiro — margem sem IVA e DRE (Fase 131, 20/12/2026)

- **Margem gravada na venda.** `Venda.grossMargin = totalFinal − totalIva − taxaEntrega − totalCogs`. A migração `20261220120000_margem_bruta_sem_iva` recalculou as vendas antigas (o SQL para desfazer está no cabeçalho dela).
- **DRE** (`GET /finance/dre-summary`, regras puras em `financeiro/domain/dre.ts`, somas em cêntimos): facturação − IVA − taxas de entrega = vendas líquidas; − CMV = margem bruta (% sobre as vendas líquidas); + taxas de entrega − despesas pagas = lucro operacional estimado.
- **Compras a fornecedores não são despesa do período**: o custo já entra pelo CMV quando a mercadoria se vende. O critério (`createdBySystem` com `fornecedorId`) está só em `financeiro/domain/compras-fornecedor.ts`; o DRE mostra-as à parte (`comprasFornecedoresPagas`). As perdas em trânsito não têm fornecedor e contam. O relatório diário e a Mayra usam as mesmas regras.

### 3.2r Financeiro — rentabilidade das lojas (Fases 130 e 132, 20/12/2026)

- **API.** `GET /finance/rentabilidade-lojas?de=AAAA-MM&ate=AAAA-MM` (`VER_FINANCEIRO`, até 12 meses): por loja, vendas líquidas, CMV, margem, outras receitas, custos por categoria e grupo, resultado, ranking, stock investido e valor do stock hoje, com avisos; a sede (custos sem loja) e a empresa à parte. Regras puras em `financeiro/domain/rentabilidade-lojas.ts`. Exporta-se como `rentabilidade-lojas` (§3.2m).
- **Custos.** `CategoriaDespesa` tem mais 16 valores; os grupos derivam-se no código (`despesas-loja.ts`). Quebras de caixa, perdas de inventário e em trânsito são `QUEBRAS_PERDAS`.
- **Salários.** `User.lojaId` é a loja onde a pessoa trabalha (**não** é acesso a dados) e `ReciboVencimento.lojaId` grava-a em cada recibo, para mudar alguém de loja não reescrever os meses passados. Soma-se o INSS patronal de 4 % (`TAXA_INSS_PATRONAL`).
- **Frontend.** Separador «Rentabilidade das lojas» no Financeiro (`RentabilidadeLojasTab`).

### 3.2s Produtos — imprimir cadastros e produtos por categoria (Fases 133 e 134, 28/12/2026)

- **`GET /produtos`** (`VER_PRODUTO`) aceita `registadoDe` e `registadoAte` (`AAAA-MM-DD`, inclusive; iguais para um só dia) e `armazemId`. O dia conta-se sobre `createdAt` em **hora de Maputo** (`periodoDeCadastro`, `produto/domain/filtro-cadastro.ts`). Com `armazemId` vêm só os produtos com saldo ou mínimo definido nesse armazém, e `stocks` traz só o dele: um produto cadastrado sem entrada de stock não aparece. Período inválido → 400 `produto.periodo_invalido`.
- **Lista `produtos-cadastrados`** (§3.2m; `VER_PRODUTO`). **Exige um período ou uma categoria** (400 `exportacao.filtro_obrigatorio`); o armazém sozinho seria o inventário inteiro. `ids` ou `excluir` levam a escolha feita à mão. Sem preço de custo nem margem.
- **Frontend.** `ImprimirCadastros` (Produtos, Stock e página da categoria): hoje, intervalo ou qualquer data (esta só com categoria), categoria, armazém e produtos a desmarcar — até 200 (`LIMITE_DE_ESCOLHA`); acima disso imprimem-se todos, com aviso. O menu «Exportar» de Produtos e do Stock sem filtro fica só com Excel e CSV. «Imprimir stock da loja» continua a trazer tudo: é a folha de contagem.
- **Categorias.** Clicar numa abre `ProdutosDaCategoria` (`/stock?tab=categorias&categoria=<id>`): quantidade total e por armazém, pesquisa e filtro por armazém. Não há subcategorias.

### 3.2t Vendas — cobrança repetida e talão (Fases 153 e 154, 30/12/2026)

- **A mesma cobrança só se regista uma vez.** `POST /vendas/processar` aceita o cabeçalho `Idempotency-Key`, guardado em `Venda.chaveIdempotencia` e único por empresa. Repetido com o mesmo conteúdo, devolve a venda já registada com `repetida: true`; com outros artigos, cliente, desconto ou pagamento, responde 409 `venda.ja_registada_diferente` (`vendas/domain/venda-repetida.ts`). Anular a venda liberta a chave. O levantamento e o despacho do Compra Fácil usam `pedido:<id>`.
- **No PDV**, cada carrinho tem uma chave, a mesma em todas as tentativas e depois de recarregar. Sem resposta ou com um erro 5xx, avisa que não se sabe se a venda ficou registada (`utils/cobranca.ts`).
- **O talão tem uma só fonte.** `vendas/domain/talao.ts` monta `emitente` (empresa, NUIT, sede, telefone, loja), `cliente` (só se for da mesma empresa) e a taxa de IVA cobrada em cada linha. Vêm na resposta da venda e em `GET /caixas/sessoes/:id/vendas`, e o e-mail (`POST /vendas/:id/send-receipt`) usa os mesmos.
- **Frontend.** `lerTalao` (`features/vendas/utils/talao.ts`) alimenta o ecrã e o PDF (`talaoPdf.ts`), na venda e no histórico. Ao imprimir, só sai o elemento marcado `data-so-imprimir` (`src/app/index.css`).
- **Limites.** O talão mostra os dados que a empresa tem **hoje**, e não os da data da venda; o de uma venda anulada não o diz; não há notas de crédito. **O sistema não está certificado pela AT.**

### 3.2u Pesquisa do cabeçalho (Fases 150 e 151, 30/12/2026)

`GET /pesquisa` procura em produtos, fornecedores, requisições, RFQ e ordens de compra, e só devolve as categorias que o perfil pode ler: `PERMISSAO_DA_CATEGORIA` (`pesquisar-global.use-case.ts`), com as mesmas permissões das listagens. As outras nem se consultam e vêm vazias. No PDV, um produto escolhido procura-se na própria grelha.

### 3.2c Stock — reservas (Fase 53, 13/10/2026)

`GET /stock/reservas` (`VER_STOCK`): lista as `ReservaStock` da empresa (reservas dos pedidos do Compra Fácil), mais recentes primeiro, **tecto de 200**, com filtro `?estado=ACTIVA|CONSUMIDA|LIBERTADA|EXPIRADA` (400 `stock.reserva.estado_invalido` se outro). Só leitura. `LIBERTADA` é o nome do ecrã para `CANCELADA` no esquema (`domain/reservas-listagem.ts`). A rota está declarada **antes** de `@Get(':id')`, senão o Nest resolve-a como um id. Criar, libertar, caducar à mão, quarentena e bloqueio ainda não existem no servidor.

### 3.2b Lojas — criação (Fase 52, 13/10/2026)

`POST /lojas`: o gestor (`gestorId`, opcional) liga-se pela relação `gestor: { connect: { id, empresaId } }` e não pelo campo solto — o Prisma não aceita, no mesmo `create`, `empresa: { connect }` e uma chave estrangeira escalar. O `empresaId` no `connect` garante que só se liga um utilizador da própria empresa.

### 3.2a Caixas — criação (Fase 51, 13/10/2026)

`POST /caixas/gestao/:lojaId` recebe só `{ nome }`: a loja vem do caminho (validada como UUID e escopada por empresa no caso de uso). O `CreateCaixaDto` já não tem `lojaId`; como o `ValidationPipe` global usa `forbidNonWhitelisted`, um cliente que o envie no corpo passa a receber 400.

### 3.2 Estafetas da plataforma — onboarding e atribuição por proximidade (Fase 50, 12/10/2026)

- **Modelo.** `Estafeta.empresaId` é opcional: nulo = estafeta **da plataforma**; preenchido = frota própria (`ComercioConfiguracao.frotaEntrega` = `PROPRIA`|`PLATAFORMA`). Documentos em `EstafetaDocumento` (BI, carta, documento e foto do veículo, rosto) com as imagens em `EstafetaDocumentoImagem` (`onDelete: Restrict`; uma imagem substituída fica com `substituidaEm` — **nada se apaga**). Ofertas em `OfertaEntrega`. Índices únicos parciais (SQL na migração `20261012180000`) garantem uma oferta pendente por entrega e por estafeta e uma imagem vigente por documento/lado.
- **Multi-tenancy.** Excepção deliberada: o estafeta da plataforma não tem `empresaId`; a posse é o `estafetaId` e a empresa de cada entrega lê-se da própria entrega. Os documentos de um estafeta da plataforma só o Super Admin os vê (`/plataforma/estafetas`); a empresa vê os da sua frota.
- **Registo e onboarding.** `POST /estafeta/registo` (público, `@Throttle` 5/h, convite opcional → frota própria), `/estafeta/onboarding/*` (estado, imagens, ler, confirmar, concluir, contacto de emergência). `@Estafeta()` = porta aberta (conta, notificações, `socket-token`); `@EstafetaOperacional()` = só com onboarding completo (403 `entrega.estafeta.onboarding_incompleto`). Estafetas anteriores têm o onboarding dado como completo.
- **Imagens.** Carregadas uma vez (`multipart`, ≤ 8 MB), `sharp` → WebP com orientação EXIF (mín. 600 px nos documentos), chave `estafetas/<estafetaId>/<tipo>/<uuid>.webp` no armazenamento S3 existente. O frontend comprime antes (canvas, 1600 px, JPEG 0,8). Leitura de gestão por URL assinado de **5 min**; cada visualização é auditada **sem o conteúdo**; os documentos ficam fora do registo automático de auditoria.
- **IA.** `ExtrairDocumentoEstafetaService` lê a imagem **guardada** com o Gemini (modelo centralizado, `comRetryGemini`), uma chamada por face, juntando os resultados; **a IA só sugere** — o estafeta confirma e a validação (`validarConfirmacao`, todos os campos obrigatórios, documento não expirado) é do servidor. Limite de **10 leituras/hora** por estafeta (contador atómico em janela). Falha da IA nunca bloqueia: preenche-se à mão.
- **Procura.** `ProcurarEstafetaService.avancar` corre numa tarefa `@Interval(7000)` (`ProcuraDeEstafetaTask`, **só se `FROTA_PLATAFORMA_ACTIVA=true`**) e ao expedir (`ExpedirPedidoUseCase`) para empresas em `PLATAFORMA`. Raio `min(25 km, 2 km + 1 km × ⌊t/7 s⌋)`; candidato = online, activo, sem entrega, com posição; ordena por distância (Haversine) à **loja**, depois menos recusas recentes, depois id. Oferta de **30 s**, uma de cada vez; aceitar é atómico dentro de `OperarEntregaService.atribuirPorProcura` (autor `SISTEMA`). A procura não desiste; aos **10 min** a gestão recebe `entrega.sem_estafeta` uma vez. Eventos `oferta.nova`/`oferta.encerrada` no canal `/entregas`, sala `estafeta_<id>`.
- **Online.** `POST /estafeta/online|offline`; o estafeta da plataforma partilha a posição para ser escolhido (consentimento próprio), apagada ao sair se não estiver em rota. A posição mostrada ao cliente continua a ser só durante a rota.
- **Permissão.** `commerce.documento_estafeta.ler` (`documentos_estafeta`/`read`): só o ADMIN a tem por omissão (bypass). `/plataforma/estafetas` usa `@Roles(SUPER_ADMIN)`.
- **Variável de ambiente.** `FROTA_PLATAFORMA_ACTIVA` (`.env.example`; por omissão falso): abre a frota da plataforma às empresas e liga a tarefa. Sem ela, escolher `PLATAFORMA` dá 400 e a tarefa não corre. **Só deve ligar-se quando o pagamento online (plano §4.10) existir** — o B13 (taxa retida e carteira do estafeta) está adiado por não haver chave de API de um operador.
- **Sem serviço novo de terceiros:** usa Gemini (§5) e o armazenamento S3 já existentes. Limitação: as ofertas só chegam com a aplicação aberta (*push*, plano §4.8, por fazer).
- **Frontend.** `features/estafeta-app`: `RegistoEstafetaPage` (público, `/estafeta/registo`), `OnboardingPage` (assistente por passos, `/estafeta/onboarding`), `InterruptorOnline`, `OfertaDeEntrega`; um só *socket* para posição e ofertas (`useEmitirPosicao`/`useOfertas`). Gestão em `features/entrega-gestao` (`ConviteEstafetas`, `DocumentosDoEstafeta`, `SeletorDeFrota`, `EstafetasDaPlataformaPage` — separador só do Super Admin em `/e-commerce`).

---

## 4. Base de dados

- **Motor:** PostgreSQL 17, servido pelo **Supabase** (projecto `ControlBusiness`,
  região `eu-central-1`, Frankfurt) desde 10/12/2026; antes, Neon serverless na mesma
  região (guia: [`migracao_neon_supabase.md`](./migracao_neon_supabase.md)). Duas
  ligações, as duas pelo pooler do Supabase (Supavisor):
  - `DATABASE_URL`: a da app, pelo *Transaction pooler* (porta 6543), com
    `pgbouncer=true` (sem ele o Prisma falha com `prepared statement "s0" already
    exists`), `connection_limit=10`, `connect_timeout=15`, `pool_timeout=30`.
  - `DIRECT_URL` (`directUrl` no `schema.prisma`): a das migrações, pelo *Session
    pooler* (porta 5432). **Obrigatória:** sem ela, o `prisma migrate deploy` do
    arranque falha (P1012) e o contentor não sobe. A *Direct connection* do Supabase
    (`db.<ref>.supabase.co`) só responde em IPv6 e não se usa.
- **Segurança no Supabase:** Data API desligada; `anon` e `authenticated` sem nenhuma
  permissão no `public` (retiradas, incluindo as por omissão do `postgres`); RLS ligado
  em todas as tabelas pelo event trigger `ensure_rls`. A app liga como `postgres`, dono
  das tabelas, e o RLS não a bloqueia.
- **Plano:** gratuito, a 10/12/2026 — sem backups automáticos e com pausa ao fim de 7 dias
  sem uso. Decidir o Pro (backups diários) está no backlog do plano.
- **Cópias de segurança (Fase 138):** workflow `copia-de-seguranca.yml` do backend, todas as
  noites. Só guarda uma cópia depois de a repor numa base descartável e de a comparar com a
  original. Cifrada, fora do Supabase; 30 dias as diárias, 35 as de domingo, que levam também
  os ficheiros. Guia: `Docs/copias_de_seguranca.md`, no repositório do backend.
- **Cache/estruturas efémeras:** Redis via `ioredis`.
- **Schema:** `prisma/schema.prisma`, **140 modelos** (contados a 2026-12-28), tabelas em `snake_case` via
  `@@map`, campos em `camelCase`. Domínios principais:
  - **Identidade/Plataforma** — `User`, `Empresa`, `Modulo`, `Assinatura`,
    `AssinaturaModulo`, `Pagamento`, `Perfil`, `Permissao`, `AuditLog`.
  - **Catálogo/Stock** — `Produto`, `Categoria`, `Lote`, `Stock`,
    `StockMovement`, `Armazem`, `Localizacao`, `StockLocalizacao`,
    `InventoryCycle`, `InventoryCount`, `ToleranciaInventario`,
    `InventoryException`.
  - **Compras** — `PedidoCompra` (+ `Item`/`Versao`), `ConfirmacaoFornecedor`,
    `Rececao`, `AvisoExpedicao`, `FacturaFornecedor`, `ConferenciaFactura`,
    `PoliticaTolerancia`, `CasoExcepcao`, `SessaoConferenciaRececao`.
  - **B2B (portal do fornecedor)** — `FornecedorOrganizacao`,
    `FornecedorContaBancaria`, `ArtigoFornecedor`, `PrecoArtigo`,
    `SourcingRun`/`SourcingCandidato`, `RequisicaoCompra`, `PedidoAdesao`,
    `UtilizadorFornecedor`.
  - **CRM** — `Cliente`, `ClienteIdentidade`, `ClienteConsentimento`,
    `ClienteContacto`, `ClienteNota`, `CrmMotivo`, `PedidoCliente`, `ClienteEvento`, `Segment`, `Audience`, `Campaign`/`CampaignDelivery`,
    `MovimentoPontos`, `CrmConfiguracao`.
  - **POS/Financeiro** — `Venda`, `VendaItem`, `PagamentoVenda`, `Caixa`,
    `SessaoCaixa`, `MovimentoCaixa`, `RegistroFinanceiro`, `DespesaRecorrente`,
    `RelatorioDiarioEnvio`, `PreferenciaRelatorioDiario`.
  - **RH** — `Contrato`, `Turno`, `EscalaTurno`, `RegistoPonto`,
    `ReciboVencimento`, `DepartmentNode`.
  - **Necessidades de Compra (DT01)** — `NecessidadeCompra`,
    `NecessidadeHistorico`, `TransferenciaLoja`.
  - **Compra Fácil (Commerce)** — `ContaCliente`, `Pedido`, `PedidoItem`,
    `PedidoItemSubstituicao`, `ReservaStock`, `ProdutoImagem` (galeria, até 6 por
    produto — `GerirImagensProdutoUseCase`), `FavoritoCliente`,
    `ComercioConfiguracao`, `Promocao` (desconto por produto/categoria com
    período — módulo `promocao`, `PrecoPromocionalService` aplica o desconto
    tanto no catálogo público como no checkout).
  - **Conta única e registo da procura online** (plano §4.4; o esquema desde 09/10/2026 — a conta única é lida desde a Fase 1 e o registo da
    procura desde a Fase 3, 10/10/2026) — `ContaClienteEmpresa` (liga a conta de uma pessoa ao seu `Cliente` em cada
    empresa), `EnderecoCliente.contaClienteId` (a morada é da conta), `ProcuraOnlineEvento`
    (`procura_online_eventos`, enum `TipoProcuraOnline`): os factos da procura de toda a plataforma — pedido
    (`PEDIDO_CRIADO`) e produtos do pedido (`PEDIDO_ITEM`), mais os de navegação que a Fase 3 emite. É da
    plataforma e não do CRM de uma empresa (por isso não é `ClienteEvento`); **sem chaves estrangeiras** (é
    histórico); só guarda a célula de ~1 km (`latitude:longitude` a 2 casas) e bairro/cidade/província, nunca
    coordenadas exactas; `(chaveOrigem, tipo)` único para o *backfill* e a emissão serem idempotentes.
    **Módulo `procura`** (`src/modules/procura/`, desde a Fase 3): `RegistarProcuraService` ouve `procura.pedido_criado` (emitido por
    `CriarPedidoUseCase` depois da transacção) e grava `PEDIDO_CRIADO` + `PEDIDO_ITEM` com o destino copiado — não bloqueia nem desfaz o pedido;
    `SincronizarProcuraTask` (`@Cron` de 10 em 10 minutos, SQL idempotente sobre os últimos 7 dias) deriva do estado dos pedidos o
    desfecho (`PEDIDO_CONCLUIDO`/`PEDIDO_CANCELADO`) e regista o que o ouvinte não apanhou. `POST /commerce/telemetria` (`@Public()`, 204, 60/min
    por IP, lote ≤ 20, tipos de navegação em lista fechada) grava a navegação **anónima** (`sessaoId`, sem conta nem geografia), com a
    empresa e a categoria deduzidas da loja e do produto na base de dados. `ProcuraOnlineEvento` está em `ignoredModels` da auditoria.
    **Painéis (Fase 4, 10/10/2026):** `GET /procura-online` (`VER_PROCURA_ONLINE` + módulo `commerce`, **sempre** por `empresaId` do token) e
    `GET /relatorios/procura-online/sistema` (`SUPER_ADMIN_ONLY`, entre empresas, com quebra por empresa) — `ConsultarProcuraUseCase` agrega com
    `GROUP BY` parametrizado sobre `procura_online_eventos` (horas e dias na hora de Maputo); mostram bairro/cidade e contagens, nunca coordenadas.
    No frontend, `features/procura-online` (separadores `procura` e `procura_sistema` do ecrã `/e-commerce`; as rotas `/procura` e `/procura/sistema` redireccionam; gráficos `recharts`, namespace i18n `procura`).
    **Variáveis:** `TELEMETRIA_PROCURA_ACTIVA` (backend) e `VITE_TELEMETRIA_PROCURA` (frontend, no build) — só o valor `true` liga; **ambas desligadas por
    omissão** até haver validação legal da recolha; os pedidos são sempre registados.
  - **Entrega ao domicílio** (modelo desde a Fase 22; **a Fase 23 passou a escrever em
    `EnderecoCliente`, `ZonaEntregaLoja`, `Pedido.tipoEntrega/enderecoId/taxaEntrega` e
    `ComercioConfiguracao`** — as restantes tabelas esperam as Fases 2 a 6) — `EnderecoCliente`, `ZonaEntregaLoja` (faixas de distância à
    loja, por haversine), `Estafeta` (identidade própria, não é um `User`; liga-se a várias
    lojas), `EntregaPedido` (guarda o destino **copiado** da morada), `EventoEntrega`,
    `AcertoEstafeta`, `WebhookSubscricao` (também a identidade do operador externo),
    `WebhookEnvio` (*outbox*), `WebhookEventoRecebido` (idempotência por
    `(operadorId, eventoExternoId)`); `Pedido.tipoEntrega/enderecoId/taxaEntrega`,
    `Venda.taxaEntrega`, `Loja.latitude/longitude`, `ComercioConfiguracao.entregaActiva` e
    afins. O enum chama-se `EstadoEntregaPedido` — `EstadoEntrega` é o das mensagens do CRM.
  - **Entrega ao domicílio — Fase 1 (cliente escolhe entrega).** Módulo `src/modules/entrega/`:
    `domain/` puro (`distancia-haversine.ts`, `calcular-taxa.ts`, `validar-faixas.ts`),
    zonas `GET/POST/PATCH /entregas/zonas` e configuração `GET/PATCH /entregas/configuracao`
    (ambos `GERIR_ZONAS_ENTREGA` + `ModuloAccessGuard('commerce')`; zonas não se apagam, desactivam-se),
    `CotarEntregaUseCase` e `DisponibilidadeEntregaService` (exportados). No `CommerceModule`:
    `GET/POST/PATCH/DELETE /commerce/enderecos` e `POST /commerce/entrega/cotacao`
    (`@ContaCliente()`). A taxa é por **distância em linha recta** em faixas `[min,max)` por loja;
    `CriarPedidoUseCase` recota no servidor antes da transacção e recusa com
    `commerce.pedido.entrega_indisponivel`; `Pedido.totalFinal = subtotal + taxaEntrega`.
    `ConfirmarLevantamentoUseCase` recusa pedidos de entrega; `ConferirPedidoUseCase` preserva a taxa.
    `TransitarEstadoPedidoUseCase` (confirmar / iniciar preparação) avança o estado com `updateMany`
    condicional ao estado esperado e verifica `count`: com dois operadores em simultâneo só um
    vence, o outro recebe `commerce.pedido.estado_inesperado` e não notifica o cliente.
    `GET /commerce/lojas` devolve `entregaDisponivel`; `CreateLojaDto/UpdateLojaDto` aceitam
    `latitude`/`longitude` (juntas). Erros novos em `erros.json` (`entrega.*`, `commerce.endereco.*`).
  - **Entrega ao domicílio — Fase 2A (despachar).** `EstadoPedido` ganha `EXPEDIDO`, `EM_ROTA` e
    `FALHADA` (migração `20261007100000`, só acrescenta). `ExpedirPedidoUseCase`
    (`POST /commerce/gestao/pedidos/:id/expedir`, `GERIR_PEDIDOS_COMMERCE`, exige caixa aberto na
    loja do pedido): `updateMany` condicional `PRONTO → EXPEDIDO`, reservas → `CONSUMIDA`,
    `EntregaPedido` (`AGUARDA_RECOLHA`, destino copiado da morada) + `EventoEntrega`, venda
    (`ProcessarVendaUseCase`, canal `ECOMMERCE`) e `RegistroFinanceiro` `RECEITA`/`PENDING` sem
    cliente; se a venda falhar, o despacho é revertido e o pedido volta a `PRONTO`. Método de
    pagamento `A_COBRAR_NA_ENTREGA` (texto em `PagamentoVenda.metodo`; só `ECOMMERCE`, isolado, sem
    troco; **fora do saldo do caixa e do fecho**, que só somam `NUMERARIO` —
    `numerarioLiquidoDaGaveta`) e `Venda.taxaEntrega` (a taxa soma-se ao total, fora do COGS e da
    margem; `opcoes.taxaEntrega` só se passa por dentro, nunca no DTO do POS).
    `pedido-estado.ts`: `lojaPodeCancelar`, `ESTADOS_EM_ENTREGA`/`estaEmEntrega`, `FALHADA` em
    `ESTADOS_PENDENTES`. Com a mercadoria na rua, `CancelarPedidoGestaoUseCase` recusa (400) e
    `AnularVendaUseCase` recusa (409, `venda.anular.pedido_em_entrega`). `fecho-pedido.ts`
    (`calcularItensFinais`, `recusarLojaDiferenteDaDoCaixa`) é partilhado com o levantamento.
    Notificação `pedido.expedido` (pt/en). Frontend: botão «Despachar» na gaveta do pedido, estados
    novos na fila e no detalhe do cliente («A caminho»). **Preço (Fase 31):** o cliente paga **preço + IVA**, como no POS, com a promoção
    aplicada antes do IVA. O pedido guarda o preço acordado (`PedidoItem.precoUnitario`, sem IVA e com
    promoção) e o total com IVA (`Pedido.totalFinal`; `Pedido.subtotal` é a base sem IVA). `totaisDoPedido`
    (`commerce/domain/totais-pedido.ts`) calcula-o com a mesma aritmética da venda — a venda do Compra Fácil
    usa o **preço acordado** (`ProcessarVendaUseCase`, `opcoes.precosAcordados`, só canal `ECOMMERCE`) e
    tolera meio cêntimo de ruído no valor pago. A conferência refaz o total com o IVA do produto que sai — **nenhum, se a empresa não cobra IVA** (Fase 75; ver «Fiscalidade da empresa», §8).
    O catálogo e os favoritos devolvem `precoComIva` / `precoOriginalComIva` (sem IVA na empresa, o próprio preço); o carrinho soma-os.
  - **Entrega ao domicílio — Fase 2B (operar).** Estafetas: `GET/POST/PATCH /entregas/estafetas` e
    `POST /entregas/estafetas/:id/repor-senha` (`GERIR_ESTAFETAS`). O servidor gera o código `E####`
    (`gerarCodigo('E')`, único, com tratamento de colisões) e a senha inicial (`gerarSenhaInicial`);
    guarda só o hash `bcrypt` (`BCRYPT_ROUNDS`) e **envia o código e a senha por e-mail ao estafeta**
    (`MailerService.sendWelcomeEstafetaEmail` + `EmailTemplates.getWelcomeEstafetaTemplate`, pt/en pela língua
    da empresa; o SMTP é o que já envia os restantes e-mails, sem variáveis novas) — a senha **nunca** vai na
    resposta da API: esta traz `emailEnviado` (`false` se o SMTP falhar; o estafeta fica criado e «repor senha»
    reenvia). `email` é obrigatório no DTO; repor senha sem e-mail registado dá 400
    `entrega.estafeta.sem_email`. Nunca se devolve o hash (`select` explícito). Telefone único por empresa; desactivar com entregas em curso dá 409. Operação:
    `OperarEntregaService` (`atribuir`, `recolher`, `iniciarRota`, `entregar`, `falhar`) —
    `PATCH /entregas/:id/{atribuir,recolher,iniciar-rota,entregar,falhar}` (`GERIR_ENTREGAS`); cada uma é
    uma transacção com `updateMany` condicional ao estado da entrega **e** do pedido, `count` verificado
    e um `EventoEntrega` imutável (autor `FUNCIONARIO`/`ESTAFETA`); as transições estão em
    `entrega/domain/entrega-estado.ts` (`falhar` vale de qualquer estado antes de `ENTREGUE`; `EM_ROTA`
    pode ser saltado). `entregar` grava método (`NUMERARIO`/`MPESA`/`EMOLA`), referência (obrigatória fora
    do numerário) e `cobradoEm`; não mexe no caixa (acerto na Fase 3). Painel: `GET /entregas` (filtros por
    estado, loja, estafeta e data; por omissão só o que está por fazer) e `GET /entregas/:id` (com os
    eventos), `VER_ENTREGAS`. `POST /entregas/:id/devolver` (`DevolverEntregaUseCase`): anula a venda por
    `AnularVendaUseCase` e, numa transacção, `FALHADA → DEVOLVIDA` + conta a receber `CANCELLED`;
    repetível. `AnularVendaUseCase` aceita sessão de caixa fechada só para venda de entrega **sem
    numerário**; `anularVendaTransacional` reverte o pedido também em `FALHADA`. Notificação
    `pedido.entrega_falhada` (pt/en). Frontend: separadores `entregas` (painel por colunas, consulta de 30 s) e
    `estafetas` do ecrã `/e-commerce` (as rotas `/entregas` e `/entregas/estafetas` redireccionam; Fase 49).
  - **Entrega ao domicílio — Fase 3 (as contas batem).** `EntregaPedido.valorCobrado` (anulável;
    `NULL` = o previsto, `valorACobrar`). `entregar` aceita `valorCobrado` (≥ 0), regista a
    diferença no evento e **não bloqueia**; com M-Pesa/e-Mola a conta a receber da venda passa a
    `PAID` na mesma transacção. Acerto: `GET /entregas/acertos/pendentes` (por estafeta, maior valor
    primeiro), `GET /entregas/acertos` (histórico, 50) e `POST /entregas/acertos`
    (`GERIR_ACERTOS_ESTAFETA`) → `AcertarContasEstafetaUseCase`: numa transacção cria o
    `AcertoEstafeta`, **reclama** as entregas (`updateMany … acertoId: null`, `count` conferido — dois
    acertos em simultâneo dão 409), cria o `MovimentoCaixa(REFORCO)` com o valor **entregue** na sessão
    aberta de quem recebe (`caixa/domain/movimento-caixa.ts`: `deltaDoMovimento`, partilhado com o
    caixa) e passa as contas a receber a `PAID`. Só entram entregas `ENTREGUE`, `NUMERARIO` e sem
    acerto (`entrega/domain/acerto.ts`). Sem sessão aberta: 409. A diferença regista-se
    (`COM_DIFERENCA`) e não bloqueia. Segregação `ENTREGA_MARCAR_ACERTAR` (`EXCEPCAO_AUTORIZADA`):
    marca no evento de auditoria. Frontend: separador `acertos` do `/e-commerce`.
    **Audit Log:** `AuditoriaEntregaService` regista no Histórico, depois de a transacção confirmar,
    cada transição da entrega (`EntregaPedido`, com antes/depois), o despacho (`Pedido`), a devolução
    e as alterações à configuração (`ComercioConfiguracao`) — porque `updateMany` e `upsert` não passam
    pela auditoria automática do `PrismaService`. `EventoEntrega` está nos modelos ignorados dessa
    auditoria automática.
  - **IA/Copiloto** — `CopilotSession`, `CopilotMessage`.
- **Migrações:** versionadas em `prisma/migrations/<timestamp>_<nome>/`, aplicadas
  no arranque do contentor (`prisma migrate deploy`, via `Dockerfile`). Nunca à
  mão em produção. **O histórico não se reaplica do zero** (a
  `20260730125000_plano02_empresa_id_obrigatorio` falha numa base vazia): não há
  *shadow database* que sirva, `prisma migrate dev` e `migrate diff --from-migrations`
  não funcionam. O SQL de uma migração nova gera-se com `prisma migrate diff
  --from-schema-datamodel <schema do main> --to-schema-datamodel prisma/schema.prisma
  --script` (sem base de dados), e acrescentam-se à mão o que o Prisma não declara
  (índices únicos parciais, permissões). Até 10/12/2026 ensaiava-se num branch do Neon
  reposto a partir do principal. No Supabase (o plano gratuito não tem branches):
  `pg_dump` de produção antes do deploy e, para migrações arriscadas, ensaio do restore
  num projecto Supabase de ensaio. Uma base nova também só se monta a partir de uma
  cópia (`pg_dump`/`pg_restore`), nunca com `migrate deploy` numa base vazia.

---

## 5. IA — Assistente "Mayra"

- **SDK:** `@google/genai`, módulo `ai-copilot`.
- **Modelo de texto:** `GEMINI_MODEL` (configurável por variável de ambiente; em
  produção `gemini-3.8-flash` desde 28/09/2026, antes `gemini-3.1-flash-lite`), com
  *function calling* sobre tools internas (ex. `get_warehouse_stock`,
  `get_my_daily_sales`, `list_supplier_products`, `receive_goods`) — todas com
  escopo por `empresaId`. Centralizado em `src/shared/gemini-model.ts`
  (`modeloGeminiPadrao`); sem a variável, a aplicação **recusa-se a arrancar**
  (`validarModeloGeminiNoArranque()`, chamado em `main.ts` antes de `app.listen`) —
  troca um 404 tardio e sem relação óbvia com a causa por um erro claro no deploy.
  Já não recai sobre `gemini-2.0-flash` (retirado da API) em nenhum dos 8 pontos de
  chamada.
- **Resiliência:** as chamadas de texto passam por `comRetryGemini`
  (`src/shared/gemini-retry.ts`) — até duas repetições (500 ms, 2 s) quando o
  Gemini devolve 503 por sobrecarga. Outros erros (chave inválida, modelo
  inexistente) não se repetem.
- **Ciclo de ferramentas (chat de texto):** `AiCopilotService.chat` executa **todas**
  as ferramentas que o modelo pede numa resposta (o Gemini pede várias de uma vez
  em perguntas amplas) e volta a chamá-lo com os resultados, até ele responder em
  texto — no máximo 4 voltas (`MAXIMO_VOLTAS_FERRAMENTAS`); a última vai sem
  ferramentas, para obrigar a resposta. Cada resposta leva o `id` do pedido a que
  corresponde. Um erro de uma ferramenta vai ao modelo como `{ erro }`, sem cortar
  as outras; uma acção de escrita (HITL) pára o ciclo e pede confirmação ao
  utilizador. Uma resposta sem texto fica registada nos logs com o
  `finishReason` e mostra `PROMPTS.NO_DATA`. Desde 28/09/2026; antes só a primeira
  ferramenta era executada. **Desde 17/10/2026** as ferramentas pedidas na mesma volta
  correm em paralelo (`Promise.all`), o título da conversa nova é gerado em paralelo
  com a resposta (e não antes dela), idioma e histórico lêem-se em paralelo, e
  `MAYRA_THINKING_LEVEL` (`MINIMAL|LOW|MEDIUM|HIGH`, opcional) limita o raciocínio do
  modelo — `nivelDePensamentoGemini` em `gemini-model.ts`.
- **Progresso e resposta em stream (texto):** `POST /copilot/chat/stream` devolve
  Server-Sent Events — `progresso` `{fase, area?}`, `texto` `{pedaco}`,
  `texto_reiniciar` (o texto já enviado afinal precedia um pedido de ferramenta) e `fim`
  `{reply, sessionId}` (o mesmo corpo que `/copilot/chat`, incluindo o cartão HITL).
  `AiCopilotService.chat` recebe `OpcoesChat` (`onProgresso`, `onTexto`,
  `onTextoDescartado`); com `onTexto` usa `generateContentStream`. O servidor envia só
  **códigos** — fase e área (`domain/progresso.ts`: `areaDaFerramenta`, uma área por ferramenta —
  95 ferramentas registadas a 07/12/2026 →
  `stock`, `vendas`, `financas`, `clientes`, `equipa`, `compras`, `mercado`, `auditoria`,
  `empresa`) — nunca o nome da ferramenta, os argumentos ou os dados; as frases estão em
  `locales/*/copiloto.json` (`progresso.*`). O cliente vai **directo ao Fly**
  (`VITE_SOCKET_URL`) porque os *rewrites* da Vercel guardam a resposta toda: pede um
  token a `/copilot/voice-token` e envia-o em `Authorization: Bearer`, que o
  `JwtStrategy` aceita depois do cookie. Se o stream falhar antes de chegar um evento, o
  frontend recorre a `/copilot/chat`.
- **Voz em tempo real:** `GEMINI_LIVE_MODEL` (Live API, `bidiGenerateContent`),
  entregue ao frontend via WebSocket (`socket.io`). O browser envia o microfone em
  PCM 16 kHz de forma contínua (evento `audio_input`) e recebe a voz em PCM 24 kHz
  (`audio_chunk`), tocada pelo `PCMPlayer` (`src/shared/utils/pcm-player.ts`) num
  `AudioContext` próprio. A Mayra conta como "a falar" desde o primeiro bloco até o
  Gemini terminar o turno **e** o player esvaziar a fila; nesse intervalo, som
  contínuo no microfone (`escuta.ts`: RMS > 0,08 em 2 blocos seguidos) interrompe-a.
  Se o Chrome não deixar arrancar o `AudioContext` (som do site bloqueado), o áudio é
  descartado sem erro — o player deixa um aviso na consola. Cada turno de voz reenvia
  as instruções da Mayra: ~24 mil tokens por turno, ~21 mil deles de texto.
  **«A pensar» (Fase 102).** `inputAudioTranscription` na sessão Live, só para saber quando o
  utilizador acabou de falar (`domain/fim-da-fala.ts`: 700 ms sem transcrição → `progresso`;
  8 s sem resposta → retira). O texto não é guardado, registado nem enviado ao ecrã.
  `MAYRA_VOZ_A_PENSAR=false` desliga (vazio = ligado).
  **A fala é só o áudio.** Com `responseModalities: ['AUDIO']` as partes de texto que o
  Gemini envia são o seu raciocínio interno (citam personas e ferramentas): o cliente
  `GeminiLiveClientService` ignora-as, o gateway não emite `text_chunk` no modo nativo e o
  frontend só aceita `text_chunk` no modo de recurso (ElevenLabs / Web Speech). O prompt
  de voz não leva as tags `[PERSONA: X]` (`prepareVoiceContext` troca-as por «Conhecimento
  de domínio — X») e a persona de voz proíbe nomear personas, áreas internas e
  ferramentas. O gateway emite `progresso` `{fase, area}` (o mesmo vocabulário do chat)
  em vez de `tool_executing`/`tool_executed`; o ecrã de voz mostra-os com
  `MayraPensando` em formato de cartão.
- **Respostas faladas (Fase 115, 07/12/2026).** Uma ferramenta pode devolver `resumoFalado`
  (e, nas de escrita, `messageFalada`): a mesma resposta em frases sem dígitos nem símbolos,
  para a voz dizer os montantes e as quantidades por extenso. Frases em
  `domain/resumos-falados.ts`; números por extenso em `shared/numeros-falados`
  (`valorFalado`, `contagemFalada`, `periodoFalado`, …). Só nas ferramentas mais usadas; as
  outras devolvem os dados como antes. Os períodos pedidos às ferramentas contam em hora de
  Maputo (`domain/periodo-maputo.ts`).
- **Confirmação no ecrã em voz (Fase 115).** Uma acção de escrita pedida por voz não se
  executa com um «sim» dito: o gateway emite `hitl_action` com o cartão, o widget mostra-o
  e só o botão executa (`POST /copilot/action/execute`); o resultado volta à conversa por
  `hitl_resultado` (`domain/hitl-voz.ts`).
- **Persistência de sessão:** `CopilotSession` / `CopilotMessage` no Postgres.
  `CopilotMessage.toolCall` (JSON) guarda a **lista** das ferramentas chamadas numa
  resposta (`name`, `args`, `response`), usada para reconstruir o histórico enviado
  ao Gemini nos turnos seguintes; as mensagens anteriores a 28/09/2026 têm um só
  objecto e continuam a ser lidas. **Retenção de 90 dias (Fase 118):**
  `LimparConversasAntigasTask` (`@Cron` 03:45, hora de Maputo) apaga as mensagens com mais
  de `DIAS_DE_RETENCAO` (constante no ficheiro da tarefa) e depois as conversas que ficaram
  vazias e não são mexidas desde antes do prazo.

### 5.1 Segurança da Mayra — OWASP Top 10 para LLM 2026 (Fase 118, 08/12/2026)

- **Confirmação guardada no servidor (LLM06 — *Excessive Agency*).** Uma ferramenta de escrita
  devolve `HITL_ACTION`; o `AiCopilotToolExecutorService` guarda a acção e o `payload` em
  `AcoesPendentesService` (Redis, chave `copilot:accao-pendente:<uuid>`, 15 min) e envia ao
  cliente só o `acaoId` junto com o cartão. `POST /copilot/action/execute` recebe **só**
  `{ acaoId }`: a acção é lida e apagada de uma vez (`RedisService.consumir`, um uso), tem de
  ser do mesmo utilizador e da mesma empresa, e o utilizador tem de continuar a ter a
  ferramenta **e** a permissão da acção (`domain/permissao-das-accoes.ts`, ex. `ADJUST_STOCK`
  → `AJUSTAR_STOCK`). Erros: 410 `ai_copilot.accao.expirada`, 403
  `ai_copilot.accao.de_outro_utilizador` / `ai_copilot.accao.sem_permissao`. A auditoria regista
  a acção e o `payload` lidos do servidor. Antes, o cliente enviava `action` + `payload` e o
  servidor executava sem verificar a origem. `CREATE_USER` só cria `MANAGER`, `CASHIER`,
  `STOCK_KEEPER` ou `USER` (`PERFIS_QUE_A_MAYRA_PODE_CRIAR`), e `TRANSFER_STOCK` confirma que o
  armazém de destino é da empresa.
- **Quem usa a Mayra (Fase 157).** ADMIN, MANAGER e SUPER_ADMIN (`domain/cargos-da-mayra.ts`, a mesma
  lista de `features/ai-copilot/utils/acesso.ts` no frontend: mudam juntas). O `AiCopilotController`
  tem `RolesGuard` e `@Roles` na classe; o gateway de voz verifica o cargo da base de dados, porque
  não passa pelos guardas das rotas; `GET /crm/mayra/atencao` segue a mesma regra. Decide só o cargo:
  um perfil próprio não a dá a outro. **Ficam só pela permissão** as funções de IA dentro de outros
  ecrãs: `/crm/mayra/oportunidades` e `/crm/mayra/sugerir-mensagem` (Campanhas) e
  `/necessidades/mayra/analise`. A análise de excepções de inventário já exigia estes três cargos.
- **Ferramentas pelas mesmas permissões do ERP (LLM06).** Cada ferramenta exige uma permissão
  do catálogo (`domain/permissao-das-ferramentas.ts`, `PERMISSAO_DA_FERRAMENTA`), além dos
  `allowedRoles`; uma ferramenta que falte no mapa **não** é oferecida. O
  `ToolRegistryService.getAllowedTools(role, permissoes)` filtra a lista entregue ao Gemini (texto
  e voz) e o executor volta a verificar antes de correr. As permissões vêm de
  `carregarPermissoesDoUtilizador` com o `perfilId` (`application/services/permissoes-da-mayra.ts`);
  se não carregarem, nega. ADMIN e SUPER_ADMIN mantêm tudo. Com os perfis de sistema, os cargos
  perderam as ferramentas que o perfil não dá no ecrã (lista em `RETIRADAS_DECIDIDAS`, no
  spec): 9 de CRM e uma de auditoria ao `MANAGER`, `get_customer_360` ao `CASHIER`, 12 de compras
  e fornecedores ao `STOCK_KEEPER`. As ferramentas do Financeiro (incluindo
  `get_profit_margin_analysis`, o lucro bruto) pedem `VER_FINANCEIRO`, como o ERP desde a
  Fase 119.
- **Módulo actual validado (LLM01 — *Prompt Injection*).** O `currentModule` do cliente entra no
  prompt. `domain/modulo-actual.ts` (`moduloActual`) só aceita um dos nomes conhecidos ou
  `/<primeiro segmento>` de uma rota da aplicação (`ROTAS_DA_APLICACAO`); o resto passa a
  `Geral`. **Uma rota nova do frontend tem de entrar em `ROTAS_DA_APLICACAO`.**
- **Limites de uso (LLM10 — *Unbounded Consumption*).** `LimiteDaMayraService`, constantes no
  próprio ficheiro (`LIMITES_DA_MAYRA`): 20 pedidos/min e 400/dia por utilizador, 4000/dia por
  empresa, 15 min por sessão de voz; mensagem até 4000 caracteres
  (`MAXIMO_CARACTERES_DA_MENSAGEM`). Contado em Redis (`RedisService.incrementar`, chaves
  `mayra:uso:*`); o dia é o dia UTC (vira às 02:00 de Maputo). Aplicado em `/copilot/chat`,
  `/copilot/chat/stream` (antes de abrir o stream), em cada sessão de voz e no texto do modo de
  recurso. Erros: 429 `ai_copilot.limite.por_minuto|por_dia|empresa_por_dia`, 400
  `ai_copilot.mensagem.invalida|demasiado_longa`. Se o Redis falhar, deixa passar (regista
  aviso). Voz: uma sessão por utilizador (a nova fecha a antiga) e, ao fim de 15 min, o gateway
  fecha a sessão com `voice_error`. O frontend corta a caixa de texto em 4000 e mostra o 400/429
  do stream em vez de recorrer a `/copilot/chat`. **Desde a Fase 120** o mesmo orçamento (por
  pessoa e por empresa) cobre as outras chamadas ao Gemini feitas a pedido de alguém: ler um
  produto de fotografias (`POST /produtos/extrair-de-foto`), a mensagem sugerida do CRM
  (`POST /crm/mayra/sugerir-mensagem`), a análise de uma excepção de inventário e a análise das
  necessidades de compra (só quando não vem da cache). No portal do fornecedor, ler um artigo de
  fotografias e ler um catálogo de um documento contam por utilizador do portal e por
  organização (`registarPedidoDoFornecedor`), além do `@Throttle` por IP que já tinham. A
  leitura dos documentos do estafeta tem limite próprio (10/hora, na base de dados). As
  mensagens dos erros falam de «inteligência artificial», não só da Mayra. O spec
  `limite-da-mayra.rotas.spec.ts` prova, rota a rota, que o limite vem antes do serviço pago.
- **Transparência (LLM09).** A persona base e a de voz dizem que a Mayra é a assistente virtual
  (uma IA) do ControlBusiness e nunca se faz passar por pessoa.
- **Logs.** O erro de uma ferramenta regista só os nomes dos argumentos (`Object.keys(args)`),
  não os valores.
- **Dependências (LLM03 — *Supply Chain*, Fase 120).** `.github/workflows/auditoria-dependencias.yml`
  nos dois repositórios: `npm audit --omit=dev --audit-level=high` a cada push para a `main` e
  pull request que mude `package.json`/`package-lock.json`, e às segundas-feiras às 06:00 UTC.
  Não bloqueia o deploy (`deploy.yml` no backend, Vercel no frontend). Em 08/12/2026 corrigiu-se
  o que não pedia versão maior (`npm audit fix` sem `--force`); as outras ficaram resolvidas nas
  Fases 135 (frontend) e 145 (backend). Os `overrides` do `package.json` do backend forçam versões
  corrigidas dentro do `exceljs` e do `@prisma/config`: ao subir um destes dois, ver se ainda fazem
  falta.
- **Depende do Redis em produção.** Confirmações pendentes e contadores vivem no Redis; sem
  `REDIS_URL` o `RedisService` usa memória **por máquina** — com várias máquinas no Fly, uma
  confirmação criada numa pode dar 410 noutra e os limites contam à parte. A regra de uma
  sessão de voz por utilizador também é só por máquina (as sessões estão em memória do gateway).
- **Custo:** Google AI Studio / Gemini API — tem lote gratuito, cobrança por uso
  acima disso. Chave em `GEMINI_API_KEY`.

---

## 6. Integrações e serviços de terceiros

| Serviço | Uso | Pago / gratuito | Configuração |
|---|---|---|---|
| **Supabase** | PostgreSQL 17 + Storage (S3-compatible), projecto `ControlBusiness` (Frankfurt), desde 10/12/2026 | Gratuito a 10/12/2026 (500 MB de base, 1 GB de ficheiros, sem backups automáticos); Pro por decidir | `DATABASE_URL`, `DIRECT_URL`, `AWS_ENDPOINT_URL_S3`/`AWS_REGION`/`AWS_ACCESS_KEY_ID`/`AWS_SECRET_ACCESS_KEY`/`AWS_S3_BUCKET` |
| **Neon** | Antiga base de dados e object storage, até 10/12/2026 | Pago | Mantido intacto como rollback até ser desligado (Fase 4 do guia da migração) |
| **Fly.io** | Hosting do backend (`fra`, `shared-cpu-1x`, 1 GB) | Pago | `fly.toml`, `FLY_API_TOKEN`/`FLY_CONTROLCORE_ACESS_TOKE` nos GitHub Secrets |
| **Vercel** | Hosting do frontend (build estático + rewrites) | Gratuito ou pago, consoante o plano da conta | `vercel.json` |
| **Redis** | Cache de leituras estáveis; confirmações pendentes e limites de uso da Mayra (§5.1) | Depende de onde está alojado (self-hosted ou gerido, não documentado aqui) | `REDIS_URL` |
| **Google AI Studio (Gemini API)** | Motor da Mayra (texto + voz) | Tier gratuito com limites; pago acima disso | `GEMINI_API_KEY` |
| **Google Identity Services (OAuth)** | "Continuar com Google" no Compra Fácil | Gratuito | `GOOGLE_CLIENT_ID` (backend) / `VITE_GOOGLE_CLIENT_ID` (frontend) — sem client secret, só verificação de ID token |
| **Zavu** (`@zavudev/sdk`) | SMS, WhatsApp e (antigo) e-mail de campanhas do CRM | Pago | `ZAVU_API_KEY`, `ZAVU_SENDER_ID`. Se faltar, o backend arranca e os envios ficam registados como não enviados — não bloqueia o POS |
| **SMTP** (ex. Gmail) | E-mail transaccional e, desde a Fase 11 do CRM, e-mail de campanhas (via `MailerService`) | Gratuito com Gmail pessoal (limites de envio); pago se SMTP dedicado | `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` |
| **OpenStreetMap (tiles)** | Mapa das moradas e da localização da loja (Leaflet) | Gratuito, com política de uso (uso moderado, atribuição «© OpenStreetMap contributors» visível); tráfego sério pede servidor de tiles próprio ou pago | Sem chave. URL num só sítio: `URL_TILES` em `MapaEntrega.tsx`. Se falhar, o mapa fica cinzento e a morada não se consegue marcar |
| **OpenStreetMap — Nominatim (geocodificação inversa e pesquisa)** | O nome do local a partir das coordenadas (rua, bairro, cidade) e a pesquisa de um local por nome (`/search`, só `countrycodes=mz`), para conferir e escolher a localização da loja e das moradas | Gratuito, com política de uso: **no máximo 1 pedido por segundo**, uso moderado; tráfego sério pede servidor próprio ou pago | Sem chave. URL em `shared/utils/nomeDoLocal.ts`. As coordenadas marcadas são enviadas ao servidor do OSM. Debounce de 800 ms e cache por ponto; se falhar, o ecrã diz que não obteve o nome e não bloqueia nada. Na cidade de Maputo o serviço não devolve `state`: a província deduz-se do código `ISO3166-2-lvl4` (tabela em `nomeDoLocal.ts`). Comparado com Google Geocoding e OpenRouteService em 10 pontos de Maputo (11/10/2026): melhor cobertura de rua/bairro |
| **OpenRouteService** (Fase 43, 5C) | Rota por estrada e tempo estimado da entrega em rota, só para o cliente (`POST /v2/directions/driving-car/geojson`, chamado **só pelo backend**, com tempo-limite de 4 s). O resultado fica em Redis um minuto, por entrega e por célula de ~110 m. As coordenadas do estafeta e da morada são enviadas ao serviço | Plano gratuito com chave; **cota e termos por confirmar antes de produção** | `ORS_API_KEY` (**opcional**: sem ela não há tempo estimado, o rastreio funciona na mesma), `ORS_BASE_URL` (opcional, servidor próprio). Interface `ServicoRotas` — trocável |
| **GitHub Actions** | CI/CD do backend; lint, compilação e testes do frontend | Gratuito nos limites do plano da organização | `.github/workflows/deploy.yml` (backend), `.github/workflows/verificar.yml` (frontend) |

> Nenhuma chave paga fica no repositório — todas em `fly secrets` (runtime) ou
> GitHub Secrets (CI). Um valor exposto revoga-se e substitui-se, nunca se
> reaproveita.

---

## 7. Infra, deploy e ambiente

- **Backend:** push para `main` → `.github/workflows/deploy.yml` (`npm ci`,
  `prisma generate`, build, testes como gate) → `flyctl deploy --remote-only` →
  confirmação de `GET /api/v1/health`. Migrações correm no arranque do
  contentor, não no workflow.
- **Frontend:** Vercel, `npm run build` → `dist`, `vercel.json` faz *rewrite* de
  `/api/*` para `https://srg-controlcore-api.fly.dev/api/*` (cookies first-party,
  essencial para Safari/iOS) e SPA fallback para `app.html` (ver §2.v). O endereço antigo
  (`controle-core-front-end.vercel.app`) redirecciona para o domínio, menos em `/api/`. O `verificar.yml` corre lint,
  compilação e testes no GitHub, mas **não trava** a publicação da Vercel.
- **Região do backend:** Fly.io `fra` (Frankfurt), **não** Joanesburgo, apesar de
  Joanesburgo estar geograficamente mais perto de Maputo — decisão justificada
  por a base de dados estar em `eu-central-1` (o Neon na altura; o Supabase, desde
  10/12/2026, na mesma região): a latência ao browser paga-se uma vez por pedido, a
  latência à base de dados paga-se a cada consulta. Comentado em `fly.toml`.
- **WebSockets:** exigem endereço absoluto (`VITE_SOCKET_URL`) — os *rewrites* do
  Vercel não encaminham WebSockets. Deliberadamente diferente do REST, que sai
  por caminho relativo.
- **Canal `/entregas` (rastreio ao vivo, Fase 42, 11/10/2026):** namespace socket.io próprio (`EntregasGateway`; a raiz `EventsGateway` fica intacta). A ligação usa um token de socket de
  15 min pedido por REST (`GET /entregas/socket-token`, `GET /commerce/conta/socket-token`, `GET /estafeta/socket-token`), assinado com um segredo **derivado** de
  `JWT_ACCESS_SECRET` / `JWT_CLIENTE_SECRET` / `JWT_ESTAFETA_SECRET` (`HMAC(segredo, 'entregas-socket:<tipo>')`) e audience `controlbusiness-entregas-socket` (aceita também `controlcore-entregas-socket`); o cookie não é lido. Salas:
  `empresa_<id>` (funcionário), `estafeta_<id>`, `pedido_<id>` (cliente, só após `seguir` com verificação de posse). Eventos: `posicao` (estafeta→servidor), `seguir`
  (cliente), `entrega.posicao` e `entrega.estado` (servidor→salas; o cliente nunca recebe o id do estafeta). A posição só é aceite com uma entrega `EM_ROTA` e é validada no servidor
  (dentro de Moçambique, precisão ≤ 100 m, ≥ 2 s entre pontos, ≤ 150 km/h); guarda-se **só a última** (`Estafeta.ultima*`), apagada quando o estafeta deixa de ter entregas em rota.
  `GET /commerce/pedidos/:id/entrega` dá ao cliente o estado, a linha do tempo e, com menos de 2 min, a posição. **Limite:** as salas estão em memória — com mais de uma máquina Fly seria
  preciso o adaptador Redis do socket.io. Sem variável de ambiente nova na 5A.
  **Ecrãs (Fase 43):** `useCanalDeEntregas` (`shared/hooks`) liga a `<VITE_SOCKET_URL>/entregas` com o token pedido por REST **a cada reconexão** (o token vale 15 min); sem canal os ecrãs
  caem para a consulta da entrega de 2,5 em 2,5 s (o cliente) e dizem-no. O estafeta partilha a posição com `navigator.geolocation.watchPosition` (só com uma entrega `EM_ROTA` e depois de consentir; envio a cada ≥ 2,5 s **e** ≥ 5 m, ou
  10 s parado) e *Wake Lock*; **limitação de uma PWA:** com o ecrã bloqueado ou a aplicação em segundo plano o navegador pára o GPS. A geolocalização exige HTTPS ou `localhost`. O rasto do cliente vive
  só em memória (≤ 300 pontos). Regras puras em `shared/utils/rastreio.ts`.
- **Variáveis `VITE_*`:** substituídas no build, não lidas em runtime — alterá-las
  exige novo deploy.
- **Portas fixas:** `3100` (backend) e `5273` (frontend), por causa da lista
  explícita de CORS (`CORS_ORIGINS`, mais o domínio do site em produção:
  `src/shared/cors-origens.ts`). Em produção os `localhost` da variável não contam.
- **Origem dos pedidos (Fase 137):** o CORS só decide quem lê a resposta. Quem pode pedir
  alterações decide-o `src/shared/origem-do-pedido.ts`: `POST`/`PUT`/`PATCH`/`DELETE` com um
  `Origin` fora da lista respondem 403 (`auth.guard.origem_recusada`). Passam os pedidos sem
  `Origin` (webhooks) e os que o browser marca `Sec-Fetch-Site: same-origin` (pré-visualizações
  do Vercel). **Os cookies de sessão são sempre `SameSite=Lax`**, e os gateways de WebSocket
  usam todos `opcoesDoSocket()`; um teste recusa um cookie `None` ou um gateway sem elas.
- **Fuso horário:** `TZ = "Africa/Maputo"` no `[env]` do `fly.toml` (desde
  29/09/2026; antes a máquina corria em UTC). O código que usa a hora local do
  processo — o ponto monta o início do turno com `setHours` — e os `@Cron` diários
  seguem este fuso: inadimplência 00:00, segmentos do CRM 01:00, documentos B2B
  03:00, hora de Maputo. Desde 04/12/2026 também as despesas recorrentes (dia 1, 06:00) e o
  relatório diário de vendas (de 15 em 15 min, desde a Fase 116; `RELATORIO_DIARIO_ACTIVO`),
  estes com `timeZone: 'Africa/Maputo'` no próprio `@Cron`. Os testes do backend correm no mesmo fuso
  (`test/definir-fuso-horario.js`, `globalSetup` do Jest), porque o GitHub Actions
  corre em UTC. As datas `@db.Date` continuam guardadas à meia-noite UTC do dia
  local (`Date.UTC(ano, mês, dia)`). Um fuso por empresa ainda não existe.

---

## 8. Segurança e multi-tenancy

- Toda a consulta a dados de negócio filtra por `empresaId`, vindo do
  `AsyncLocalStorage` (`nestjs-cls`), nunca de um parâmetro do cliente.
- Autenticação por **cookies HttpOnly** (`accessToken`/`refreshToken`). Sem
  tokens em `localStorage`.
- **Sessão ligada à senha (Fase 140).** Os tokens de funcionário, estafeta e fornecedor levam
  `marcaSenha`, um resumo do hash da senha (`src/shared/marca-da-senha.ts`), que os guardas e a
  renovação comparam com a conta. Mudar a senha, por qualquer caminho, termina as outras
  sessões; um token sem a marca é recusado. `EVENTO_SENHA_MUDOU` (emitido no `PrismaService`)
  corta as ligações em tempo real de `/entregas` e da voz.
- **Três segredos JWT distintos, deliberadamente não intercambiáveis:**
  - `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` — utilizadores internos
    (back-office).
  - `JWT_FORNECEDOR_SECRET` (8h) — portal do fornecedor (B2B).
  - `JWT_CLIENTE_SECRET` (7 dias) — conta de cliente final (Compra Fácil). A conta é **da pessoa e vale em qualquer loja** (desde 09/10/2026,
    plano §4.4): o token leva só `sub` (a `ContaCliente`) e o e-mail — a empresa de cada pedido deduz-se da **loja**, nunca do
    token (os tokens antigos, com `empresaId`, continuam válidos e o campo é ignorado). O `Cliente` de CRM de cada empresa nasce na
    **primeira compra** nela, depois de a pessoa aceitar a partilha de nome, telefone e e-mail (`aceitaPartilhaDados` em
    `POST /commerce/pedidos`; 409 `commerce.partilha_dados_necessaria`; `GET /commerce/conta/partilha/:lojaId` diz se é preciso) —
    `ClienteDaEmpresaService`. Entrar procura o e-mail/telefone em **todas** as empresas (contas repetidas: vale a usada mais
    recentemente); registar recusa um e-mail com conta em qualquer empresa. Moradas, «os meus pedidos» e cancelar filtram pela
    **conta**; favoritos ficam no `Cliente` de origem e `GET /commerce/favoritos?lojaId=` filtra pela empresa da loja (a página de favoritos de uma loja mostra o que se compra nela). `ContaCliente.empresaId/clienteId` são a empresa e o `Cliente` **de origem**.
  - `JWT_ESTAFETA_SECRET` — estafeta (entrega ao domicílio, **lido desde a Fase 4A, 10/10/2026**): `estafeta-token.ts`, audience
    `controlbusiness-estafeta` (aceita também `controlcore-estafeta`), cookie `tokenEstafeta`, **12 h** (`JWT_ESTAFETA_EXPIRES_IN`, sem renovação). O `EstafetaGuard` confirma na base de dados, a cada pedido,
    que o estafeta existe e está activo; a empresa vem da BD. Entra-se no ecrã único (`POST /auth/entrar`, 3.º ramo) com o código `E####`. Sem o segredo (ou com
    menos de 16 caracteres) **entrar como estafeta falha** — o resto do sistema não. Pôr nos `fly secrets` antes do deploy.
  Se um destes segredos faltar, a autenticação correspondente **falha** — não há
  fallback para outro segredo.
- Guards por rota: `JwtAuthGuard`, `PermissoesGuard` (`@Permissao(...)`),
  `ModuloAccessGuard` (`@ModuloNecessario(...)`), `RolesGuard` (obrigatório nas rotas da plataforma, ver §8.3). Rota pública exige
  `@Public()` explícito.
- **Contas iniciais (Fase 139).** Numa instalação nova, o `prisma/seed.ts` cria `SA001` e `SA002`
  com uma senha aleatória, mostrada uma só vez no terminal e de mudança obrigatória na primeira
  entrada. Nenhum seed pode ter uma senha escrita (`src/shared/senhas-no-codigo.spec.ts`).
- **Permissões por perfil.** Tabela `permissoes` (`action` + `resource`, ex.
  `read`/`pedidos_commerce`) ligada a `perfis` por `perfil_permissoes`. O
  `PermissoesGuard` traduz o `@Permissao('VER_X')` do controller para
  `read`/`manage` sobre o recurso (comparação pela raiz de 5 letras); ADMIN e
  SUPER_ADMIN têm bypass. Os perfis de sistema (`Administrador`, `Gestor`,
  `Funcionário / Caixa`, `Armazenista`) são criados pelo `prisma/seed.ts`, que não
  corre em produção — uma permissão nova para eles liga-se **numa migração**, por
  nome, e também nas listas do seed (que apaga e recria as ligações dos perfis de
  sistema). Desde 29/09/2026, `Gestor` e `Funcionário / Caixa` têm `read` e
  `manage` sobre `pedidos_commerce` (fila de pedidos do Compra Fácil). Desde a
  Fase 22 há seis permissões da entrega (`commerce.entrega.ler/gerir`, `estafeta.gerir`,
  `acerto.gerir`, `zona_entrega.gerir`, `webhook.gerir`; e `commerce.procura.ler` — `VER_PROCURA_ONLINE`, `read` sobre
  `procura_online`, ligada ao `Gestor` pela migração `20261009100000`): `Gestor` tem `entregas`
  (ler e gerir), `estafetas` e `acertos_estafeta`; `Funcionário / Caixa` só `entregas` em
  leitura; `zonas_entrega` e `webhooks` só ADMIN. Desde a Fase 21, `promocao.ver/gerir`
  só para `Gestor`.
- **Financeiro (Fase 119, 08/12/2026).** Ler (`/finance/*`, despesas por loja incluídas) pede
  `VER_FINANCEIRO` (`read:financeiro`), a mesma linha que o menu e a rota do frontend
  verificam; escrever, `GERIR_FINANCEIRO`. Antes as leituras pediam `VER_DASHBOARD`: o Dashboard
  dava as contas da empresa e marcar «Financeiro» em leitura não dava nada. A migração
  `20261208120000_financeiro_ler_pede_financeiro` deu `read:financeiro` aos perfis das empresas
  criados antes de essa linha existir (`20261118150000`) que tinham o Dashboard e nenhuma linha
  do Financeiro; os criados depois ficam como a empresa os marcou. O spec
  `financeiro-permissoes.spec.ts` falha se uma rota do Financeiro pedir outra permissão. No
  frontend, a entrada do menu (`soPelaPermissao`, `app/layout/entradaVisivel.ts`) e a rota
  (`requiredPermission` sem `roles`) só se abrem com `read:financeiro` — o cargo de gestor não
  chega.
- **Menu só pela permissão (Fase 119).** Todas as entradas do menu com permissão levam
  `soPelaPermissao` (`Sidebar.tsx`, regra em `app/layout/entradaVisivel.ts`): aparecem só a quem
  tem a permissão (ADMIN e SUPER_ADMIN sempre), porque o servidor não aceita ninguém pelo cargo
  nessas páginas. Excepções, pelo cargo: Configurações da Empresa (o relatório diário do gestor
  usa `RolesGuard`) e as entradas da plataforma (só SUPER_ADMIN). As **rotas** dessas páginas
  exigem a mesma permissão: `router/permissaoDaPagina.ts` (`PERMISSAO_DA_PAGINA`) é a fonte única
  para o menu e para `soComPermissao` em `router/index.tsx` (`ProtectedRoute` com
  `requiredPermission`, uma ou várias — basta uma). A página inicial (`/`) é `destinoInicial`: a
  do cargo (`destinoDoCargo`) se o perfil a abre, senão a primeira do menu que abre, senão o
  Histórico (aberto a todos) — sem isso, uma rota recusada mandava para `/` e de volta. **Uma
  página nova da empresa entra em `PERMISSAO_DA_PAGINA`.**
- **O perfil de cada utilizador:** o `perfilId` dele; sem perfil próprio, o perfil do **cargo**
  (`src/shared/perfil-por-cargo.ts`: `CASHIER` → «Funcionário / Caixa», `MANAGER` → «Gestor»,
  `STOCK_KEEPER` → «Armazenista»; `USER` não tem, e já não se escolhe no formulário). Pelo cargo vale
  **primeiro a cópia da empresa** do perfil com esse nome e só depois o modelo de sistema
  (`carregarPermissoesDoUtilizador` recebe o `empresaId`). O formulário de utilizadores tem um só campo,
  «Perfil de acesso» (o cargo), e não envia `perfilId` — a API continua a aceitá-lo (de sistema ou da
  empresa), mas **os perfis criados pela empresa em Permissões não têm hoje ecrã para os atribuir**. As
  permissões carregam-se em `src/middlewares/permissoes-do-utilizador.ts`, usado pelo guard (autorizar)
  e pelo login (`user.permissions`, que o frontend usa para esconder o que o utilizador não pode fazer).
  O guard **não** dá acesso fixo a nenhum cargo: o POS do Caixa vem do perfil dele.
- **Perfis de sistema são modelos; cada empresa tem as suas permissões (Fase 74).** Gravar a matriz de um
  perfil de sistema não o altera: `perfilEditavelPelaEmpresa` (`src/shared/perfil-da-empresa.ts`) copia-o
  para um perfil da empresa (`isSystem: false`, mesmo nome, com as permissões actuais do modelo) e grava
  nessa cópia. Quem nunca edita continua no modelo da SRG, sem migração. O SUPER_ADMIN grava no próprio
  modelo; o ADMIN mantém o bypass (a matriz do «Administrador» é informativa). Renomear e apagar um
  perfil de sistema continua vedado (403 `perfil.sistema_so_srg`). `GET /perfis` mostra os da empresa e os
  modelos que ela ainda não personalizou.
- **Cache de permissões:** Redis, 24 h por utilizador, chave
  `permissions:v<N>:<userId>` (`src/utils/redis.service.ts`). A versão sobe quando
  uma migração muda permissões de perfis em uso — sem isso, quem já tinha sessão só
  veria a mudança um dia depois. Editar um perfil no ERP invalida a cache dos seus
  utilizadores — e, no caso da cópia de um perfil de sistema pertencente a uma empresa, também a de
  quem o usa pelo cargo (`perfilId` nulo, nessa empresa).
- **Limite de pedidos (Fase 69).** `LimiteDePedidosGuard` (o `ThrottlerGuard`) como `APP_GUARD`, contado pelo IP real do cliente (`src/shared/ip-do-cliente.ts`): o primeiro endereço do `X-Forwarded-For` — o REST chega pela Vercel, que o escreve —, senão `Fly-Client-IP`, senão `req.ip`. Por omissão 300 pedidos/min por cliente; `@Throttle` próprio no `/auth/login` e `/auth/entrar` (20/min), `/auth/mfa/*` (10/min), `/auth/forgot-password` (5/15 min), `/auth/reset-password` (10/15 min) e nas rotas públicas (adesão e registos 5/h, catálogo 60/min…); `@SkipThrottle` no `/health`. Contagem em memória, por máquina. O `X-Forwarded-For` é falsificável por quem fala directamente com o Fly — por isso o login tem também **bloqueio por conta**: 10 falhas seguidas (senha ou código do MFA, o mesmo contador `tentativasLoginFalhadas`) → `bloqueadoAte` +15 min, 429 `auth.conta_bloqueada`; volta a zero só quando a sessão sai (`emitirSessao`). O IP da auditoria (`cls ipAddress`) é o mesmo `ipDoCliente`.
- Erros de base de dados traduzidos pelo `PrismaExcecaoFilter` global — base
  inalcançável dá **503 + `Retry-After`**, não 500 (pensado para o Neon, que acordava em
  alguns segundos; continua a valer para uma falha passageira do Supabase ou do pooler).
- Segregação de funções (`src/shared/segregacao-funcoes.ts`) e auditoria
  (`AuditLog`) nos fluxos de dinheiro e stock.
- **Assistente Mayra:** confirmações guardadas no servidor, ferramentas filtradas pelas
  permissões do perfil, limites de uso e retenção de conversas — ver §5.1.

### 8.1 Webhooks da entrega (Fase 45, 11/10/2026)

- **Saída (*outbox*).** `EmitirWebhookService.registar(tx, …)` grava uma linha de `webhook_envios` por subscrição **activa** da empresa que escute o evento, **na transacção** de quem muda o estado
  (`OperarEntregaService`, `DevolverEntregaUseCase`, `CriarPedidoUseCase`, `ExpedirPedidoUseCase`). Eventos: `pedido.criado`, `pedido.expedido`, `entrega.atribuida`, `.recolhida`, `.em_rota`, `.entregue`,
  `.falhada`, `.devolvida`. Corpo: `{ id, evento, versao: 1, criadoEm, empresaId, dados }`, sem dados pessoais.
- **Envio.** `EnviarWebhooksTask` (`@Cron` a cada minuto) reserva cada linha por `updateMany` condicional (reserva de 2 min) e faz `POST` com `X-ControlBusiness-Evento`, `X-ControlBusiness-Id` (idempotência do receptor) e
  `X-ControlBusiness-Assinatura: t=<segundos>,v1=HMAC-SHA256(segredo, "<t>.<corpo cru>")`, e os mesmos três com o nome anterior `X-ControlCore-*`. Tempo-limite 10 s; **sem redirecções**; resposta guardada só até 500 caracteres. Recuo 1 min · 5 · 15 · 60 · 6 h · 24 h;
  à 7.ª falha `DESISTIDO`. Limpeza às 4 h: enviados > 30 dias, desistidos > 90.
- **SSRF.** URL https, sem credenciais, nome que não resolva para loopback/rede privada/*link-local*/CGNAT/multicast (incluindo `169.254.169.254` e IPv6 mapeado); verificado ao gravar, antes de enviar e **no `lookup` do
  socket** (contra *DNS rebinding*); IP literal privado recusado antes de ligar. `WEBHOOKS_PERMITIR_REDE_PRIVADA=true` (**só desenvolvimento**) levanta estas restrições.
- **Entrada.** `POST /webhooks/entrega/:operadorId` (`@Public()`, `@Throttle` 120/min): exige `rawBody` (ligado em `main.ts`), assinatura com `timingSafeEqual`, janela de ±5 min, idempotência por
  `WebhookEventoRecebido(operadorId, eventoExternoId)` único; `202` antes de aplicar. Eventos aceites: `entrega.recolhida`, `.em_rota`, `.entregue`, `.falhada`, aplicados por `OperarEntregaService` com autor
  `OPERADOR` (só entregas com `operadorId` igual ao dele). A empresa vem da subscrição. Desconhecido/desactivado/assinatura errada → o mesmo 401.
- **Gestão.** `/webhooks/subscricoes` e `/webhooks/envios` (`GERIR_WEBHOOKS`, só ADMIN); segredo (`whsec_` + 32 bytes) em claro na BD porque é preciso para assinar, devolvido **uma só vez**; máximo 20 por
  empresa. `PATCH /entregas/:id/delegar` e `GET /entregas/operadores` (`GERIR_ENTREGAS`).
- **Frontend.** O ecrã `/entregas/webhooks` e o «Delegar» do painel foram **retirados** (Fase 47): o servidor dos webhooks está **adormecido** — sem subscrições não grava nem envia nada, e as rotas `/webhooks/*` continuam protegidas (`GERIR_WEBHOOKS`, só ADMIN; a de entrada, por assinatura). Reactivá-lo é voltar a pôr um ecrã.
- **Limites conhecidos.** O limitador e a reserva são por máquina/BD (a reserva é atómica na BD, por isso duas máquinas são seguras); um receptor lento ocupa até 10 s de um dos 5 envios em simultâneo de um ciclo.

### 8.2 Notificações dentro da aplicação (Fase 47, 12/10/2026)

- **Dados.** Tabela `notificacoes` (`destinatarioTipo` `FUNCIONARIO`|`ESTAFETA`|`CLIENTE`, `destinatarioId`, `tipo`, `parametros` JSON, `pedidoId?`, `entregaId?`, `lojaId?`, `lidaEm?`); índice por `(destinatarioTipo, destinatarioId, lidaEm, createdAt)`; `entregas_pedido.chegouEm`. O destinatário **cliente** é a `ContaCliente` (a conta vale em qualquer empresa). Guarda o **tipo e os parâmetros, nunca a frase**: o frontend traduz (`locales/<língua>/notificacoes.json`, por destinatário).
- **Quem lê.** `GET /notificacoes` (funcionário), `GET /commerce/conta/notificacoes` (cliente), `GET /estafeta/notificacoes` (estafeta), cada um com `/contagem`, `PATCH /lidas` e `PATCH /:id/lida`. O destinatário sai **sempre** do token e está na condição de cada consulta (`updateMany` com destinatário): ninguém lê nem marca as de outro. Sem `@Permissao` no funcionário: cada pessoa lê as suas.
- **Quem cria.** `AvisosDaAplicacaoService` (a tabela «quem é avisado de quê»): o `NotificarClientePedidoService` (cliente, o mesmo caminho do e-mail, mais «em preparação»), um ouvinte do evento interno `entrega.estado_mudou` (passos da rota, gestão, estafeta), `entrega.chegou` e `procura.pedido_criado`. A gestão escolhe-se **por permissão** com `satisfazPermissao` + `carregarPermissoesDoUtilizador`. Melhor esforço: uma falha regista-se e **nunca** desfaz a transição.
- **Tempo real.** `NotificacaoService` anuncia `notificacao.criada`; o `EntregasGateway` empurra `notificacao.nova` para a sala pessoal do destinatário — `conta_<id>`, `utilizador_<id>`, `estafeta_<id>` — **deduzida do token**. O token de socket do funcionário tem a marca `entregas` só quando vem de `GET /entregas/socket-token` (`VER_ENTREGAS`); o pessoal (`GET /notificacoes/socket-token`) não a tem e só liga à sala pessoal.
- **«Cheguei».** `PATCH /estafeta/entregas/:id/cheguei` → `OperarEntregaService.chegar`: condicional (`EM_ROTA`, `chegouEm IS NULL`, posse do estafeta), idempotente, sem mudar o estado.
- **Retenção.** `LimparNotificacoesTask` às 5 h: lidas > 30 dias, não lidas > 90.
- **Limites.** Só com a aplicação aberta (PWA fechada não recebe): *push* do navegador: secção 8.2.1. A `Notificacao` está fora da auditoria automática (ruído).

#### 8.2.1 Avisos com a aplicação fechada (*Web Push*, Fases 104 e 105, 03/12/2026)

- **Dependência:** `web-push` (backend). **Tabela:** `subscricoes_push` (um aparelho por linha, `endpoint` único).
- **Variáveis:** `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` (nunca no repositório), `VAPID_SUBJECT` (`mailto:` ou `https:`). Sem as três, desligado; nada mais muda.
- **Rotas:** `GET …/push/chave`, `POST` e `DELETE …/push/subscrever`, em `/notificacoes`, `/commerce/conta/notificacoes` e `/estafeta/notificacoes`. O destinatário vem sempre do token.
- **Que avisos e por quanto tempo:** `modules/notificacao/domain/push.ts`. Textos em `i18n/<língua>/push.json`.
- **Dados do cliente:** só em `entrega.nova`, só para o estafeta da entrega, lidos no envio. Aparecem no ecrã bloqueado.
- **Falhas:** 404/410 apaga o aparelho; 400/413 apaga à 5.ª; chaves, limites e rede não apagam ninguém.
- **Frontend:** `public/push-handlers.js`, `shared/notificacoes/push.ts`, `shared/ui/AvisosPush.tsx`. Âmbitos `/estafeta/` (dentro do `sw.js`), `/loja/` (sem `fetch`) e `/` (dentro do `sistema-sw.js`, §2.u). Sair da conta anula a subscrição.
- **Limites:** no iPhone só com a aplicação instalada no ecrã inicial; a localização continua a parar com o telemóvel bloqueado.

### 8.3 Super Admins e autoridade da plataforma (Fases 64 a 68, 70 e 71, 26–31/10/2026)

- **Autoridade da plataforma (Fase 65).** Toda a rota cuja autoridade é da plataforma usa `RolesGuard` + `@Roles(SUPER_ADMIN)` — o `PermissoesGuard` dá bypass ao ADMIN e nunca é guarda suficiente para estas. Hoje: `/adesoes` (decisão), `/super-admins`, `/plataforma/estafetas`, `GET /empresas`, `GET /empresas/:id`, `PATCH /empresas/:id/status`, `DELETE /empresas/:id`, `POST /empresas/onboarding`, a escrita de `/modulos`, `/relatorios/dashboard/sistema` e `/relatorios/procura-online/sistema`. `src/middlewares/autoridade-da-plataforma.spec.ts` falha se uma delas perder o `@Roles` ou o `RolesGuard`.
- **Rotas de empresa partilhadas.** `PATCH /empresas/:id` e `/:id/branding`: Super Admin em qualquer empresa, ADMIN só na sua (`garantirAcessoAEmpresa`, `src/shared/acesso-empresa.ts`); `isActive` só pelo Super Admin.
- **Fiscalidade da empresa (Fase 75).** `Empresa.cobraIva` (Configurações da Empresa → «Cobrar IVA», `PATCH
  /empresas/:id`). Desligado, a taxa de cada produto **continua guardada** mas deixa de se aplicar: a venda
  (`ProcessarVendaUseCase`, via `sessao.caixa.loja` → empresa), o pedido do Compra Fácil, a conferência, o
  catálogo público e os favoritos cobram e mostram só o preço. `commerce/domain/iva-da-empresa.ts`
  (`comIvaDaEmpresa`) zera a taxa à saída; no mercado e nos favoritos é decidido **por empresa**, porque a
  lista mistura várias. `GET /empresas/fiscalidade` → `{ cobraIva }` está aberto a qualquer utilizador
  autenticado (sem `@Permissao`): o POS calcula os totais no ecrã e precisa do valor, e `GET /empresas/minha`
  exige `VER_EMPRESA`, que o Operador de Caixa não tem. Facturas de fornecedor e B2B não dependem dele.
- **Roles reservados.** `SUPER_ADMIN` e os roles técnicos só são atribuídos por um Super Admin, e só ele muda o `empresaId` de um utilizador (`garantirAlteracaoDeUtilizadorPermitida`, `src/shared/roles-reservados.ts`, em `CreateUserUseCase` e `UpdateUserUseCase`).
- **Rotas.** `GET /super-admins` (lista: `id`, `code`, `name`, `email`, `isActive`, `createdAt`) e `POST /super-admins` (`{ name, email }`). `SuperAdminsController` no módulo `users`, com `RolesGuard` + `@Roles(SUPER_ADMIN)`: o `PermissoesGuard` sozinho deixaria passar o ADMIN de qualquer empresa (bypass). `@Permissao('GERIR_SUPER_ADMINS')` fica declarada para um futuro role de operador.
- **Criação.** `CriarSuperAdminUseCase`: e-mail normalizado (minúsculas) e único; código `SA###` a continuar a série a partir de **todos** os códigos começados por `SA` (o `code` é único na tabela inteira); senha de 12 caracteres `base64url` (72 bits); `role: SUPER_ADMIN`, sem `empresaId`. Funções puras em `src/shared/super-admin.ts` (`proximoCodigoSuperAdmin`, `gerarSenhaSuperAdmin`). Duas criações simultâneas com o mesmo código: a segunda bate no `@unique` e dá 409.
- **Entrega das credenciais.** E-mail de boas-vindas (`sendWelcomeEmail`, empresa «ControlBusiness»). A resposta traz `senhaInicial` **uma vez** e `emailEnviado`; uma falha de SMTP regista-se e não desfaz a conta. O frontend (`features/dashboard`: `SuperAdminsCard`, `NovoSuperAdminDialog`) mostra-as num diálogo que só fecha por acção de quem criou.
- **MFA (Fase 66).** Obrigatório para o Super Admin; para os outros, só com `mfaActivo`. Interruptor geral `MFA_ACTIVO` (`false`/`0` desliga para todos; em falta, ligado). `MFA_CHAVE_CIFRA` (32 bytes base64) dá por HKDF a chave AES-256-GCM do segredo TOTP (`users.mfaSegredoEncriptado`, formato `v1:iv:tag:texto`) e a chave que assina o desafio. Fluxo: senha certa → `{ mfa: { etapa: CONFIGURAR | PEDIR_CODIGO, desafio } }` sem cookies (`/auth/login` e `/auth/entrar`) → `POST /auth/mfa/configurar` (QR + segredo; reaproveita um pendente) → `POST /auth/mfa/verificar` (emite a sessão; liga o MFA na primeira vez; o LOGIN só se audita aqui). O desafio (5 min, audiência `corebusiness-desafio-mfa`) não é aceite pelo `JwtStrategy` porque não conhece a chave. Janela TOTP ±30 s. 5 códigos errados → `bloqueadoAte` = +15 min (429). Ligado e sem chave → 503 `auth.mfa.indisponivel`. Trocar a chave invalida todos os segredos: repor com `npm run super-admin:repor-mfa -- --codigo SA### --aplicar`.
- **Gestão das contas (Fase 66).** `PATCH /super-admins/:id/estado` (`{ activo, motivo }`, no `UserStatusLog`), `POST /super-admins/:id/repor-senha` (senha nova por e-mail e uma vez na resposta) e `POST /super-admins/:id/repor-mfa`. Nunca sobre a própria conta (403); nunca deixa a plataforma sem Super Admin activo (409), com `SELECT … FOR UPDATE` sobre as linhas dos activos. `PATCH /users/:id/status` filtra pela empresa de quem pede e recusa Super Admins.
- **Assinaturas (Fase 67).** Módulo `assinatura`, `@Roles(SUPER_ADMIN)`. A assinatura «actual» de uma empresa é a mais recente não cancelada (ou, não havendo, a mais recente). `GET /plataforma/empresas/:id/assinatura` → `{ empresa, assinatura, fimDoAcesso, situacao }`; `PATCH` (motivo obrigatório; `modulos` substitui a lista; sem `valorTotal`, a soma dos `precoAcordado`; `SUSPENSA` grava `suspensaEm`/`motivoSuspensao`); `POST …/pagamentos` (`Pagamento` `PAGO` com `dataVencimento` = fim anterior; estende `dataFim` um ciclo a partir de `max(fim, hoje)` — `TRIAL` conta de `trialAte ?? dataFim` —, repõe `ATIVA` de `TRIAL`/`EM_ATRASO`/`EXPIRADA`/`EM_RENOVACAO`; cancelada → 409; data futura → 400). `GET /plataforma/assinaturas/relatorio-expiracao`: por empresa, a assinatura `ATIVA`/`TRIAL` que acaba mais tarde; `fimDoAcesso` = `TRIAL` → `trialAte ?? dataFim`, `ATIVA` → `dataFim` + `diasToleranciaPagamento`. O `ModuloAccessGuard` decide pelo estado (`ESTADOS_COM_ACESSO`); as datas mudam o estado pela expiração automática (Fase 68). Alterações e pagamentos com `SELECT … FOR UPDATE` e auditados por `audit.plataforma.event`, com o `empresaId` da empresa.
- **Expiração automática (Fase 68).** Interruptor `EXPIRACAO_ASSINATURAS_ACTIVA` — **desligado por omissão** (só `true`/`1`): desligado, a tarefa não transita nem avisa, o pedido não consulta assinaturas e os gateways não recusam ninguém. Estados com acesso (`src/shared/acesso-assinatura.ts`): `TRIAL`, `ATIVA`, `EM_ATRASO`, `EM_RENOVACAO`; uma empresa fica **bloqueada** quando nenhuma assinatura dá acesso e alguma está `EXPIRADA`, `SUSPENSA` ou `CANCELADA` (sem assinatura nenhuma, não). `ExpirarAssinaturasTask` (`@Cron` 02:30, `TZ` de Maputo): `TRIAL` com `trialAte ?? dataFim` + `diasToleranciaPagamento` passados → `EXPIRADA`; `ATIVA`/`EM_RENOVACAO` com `dataFim` passada → `EM_ATRASO`, e com a tolerância também passada → `SUSPENSA` (`motivoSuspensao` automático); `EM_ATRASO` → `SUSPENSA`. Cada transição é um `updateMany` condicionado ao estado lido — várias máquinas correm o mesmo cron sem repetir. Aviso por e-mail aos ADMIN activos 7 dias antes do fim do período, uma vez por fim (`assinaturas.avisoExpiracaoPara`, marcado antes do envio). **Bloqueio total:** o `JwtStrategy` põe `assinaturaBloqueada` no utilizador e o `JwtAuthGuard` responde 403 `auth.guard.assinatura_bloqueada` em todas as rotas autenticadas (POS incluído), salvo `@PermitidoComAssinaturaBloqueada()` — `GET /auth/eu`, `PATCH /auth/eu/idioma`, `POST /auth/logout`, `GET /assinatura/minha`. Os gateways `EventsGateway`, `EntregasGateway` (funcionários) e `AiCopilotVoiceGateway` recusam a ligação de uma empresa bloqueada e cortam as abertas no evento `assinatura.bloqueio_mudou`, emitido por `NotificarBloqueioService` só nas transições (que também envia «acesso suspenso» ou «acesso reactivado»). `GET /assinatura/minha` (qualquer funcionário): `aviso` `NENHUM`/`FIM_PROXIMO`/`TOLERANCIA`/`BLOQUEADA`, `dias`, `fimDoPeriodo` — o frontend mostra a faixa (`features/assinatura`) e, bloqueada, o ecrã «Acesso suspenso». Prazo de graça: `npm run assinaturas:periodo-graca -- --dias 30 [--aplicar]` (`trialAte` ou `dataFim` = hoje + dias para as vencidas, auditado, e-mail aos ADMIN). O relatório de expiração devolve `expiracaoActiva`.
- **Primeiro acesso (Fase 72).** `users.firstLogin` (`DateTime?`; vazio = ainda não mudou a senha provisória, preenchido = a data em que o fez). Não se preenche no login mas em `AlterarSenhaUseCase`, para quem abandonar a sessão a meio não ficar com a senha do e-mail válida. O `JwtStrategy` lê-o a cada pedido (`mudarSenha: !firstLogin`; o modo suporte não o leva) e o `JwtAuthGuard` responde 403 `auth.guard.mudar_senha` a tudo o que não tenha `@PermitidoComSenhaProvisoria()` — `GET /auth/eu`, `POST /auth/alterar-senha`, `POST /auth/logout` —, antes da verificação da assinatura. `POST /auth/alterar-senha` (`{ senhaActual, novaSenha }`, 10/min): 401 `auth.alterar_senha.senha_actual_incorrecta`, 400 `auth.alterar_senha.igual_a_actual`; audita sem senhas. O login devolve `user.mudarSenha` (`/auth/login`, `/auth/entrar`, fim do MFA). Voltam a pôr `firstLogin` a `null` o `reenviar-senha`, o `repor-senha` do Super Admin e o «esqueci-me» (`applySelfPasswordRecovery`); a redefinição por token preenche-o. A migração `20261114100000_primeiro_acesso_first_login` põe `firstLogin = createdAt` nos utilizadores existentes. Frontend: `/primeiro-acesso` (`PrimeiroAcessoPage`, fora do `ProtectedRoute`), que redirecciona quem tem `mudarSenha`; `useAuthStore.mudarSenha` persiste no `authUser` do `sessionStorage`, e o interceptor do axios dispara `EVENTO_MUDAR_SENHA` num 403 `auth.guard.mudar_senha` (senha reposta a meio da sessão). **Estafetas e fornecedores:** ver a Fase 101, abaixo. **Fora do fluxo:** clientes da loja (escolhem a própria senha).
- **Primeiro acesso de estafetas e fornecedores (Fase 101).** `firstLogin` em `estafetas` e `utilizadores_fornecedor` (migração `20261202100000`; os existentes ficam com `createdAt`). Vazio → `EstafetaGuard` e `PortalFornecedorGuard` respondem 403 `auth.guard.mudar_senha` fora de `eu`, `alterar-senha` e `sair` (`@PermitidoComSenhaProvisoria()`). `POST /estafeta/alterar-senha` e `POST /portal-fornecedor/alterar-senha` (10/min), por `shared/mudar-senha-propria.ts`. O login e `eu` devolvem `mudarSenha`. Vazio para o estafeta criado pelo gestor ou com «repor senha» e para o fornecedor recém-registado; preenchido no auto-registo do estafeta. Frontend: `MudarSenhaObrigatoria`, partilhado com a `PrimeiroAcessoPage`.
- **Regra de senha (Fase 100).** `shared/regra-senha.ts` (`@SenhaForte`): 8 caracteres a 72 bytes (limite do bcrypt), pelo menos uma letra e um número, fora de uma lista curta de senhas comuns. Só onde se **escolhe** uma senha (alterar, redefinir, criar utilizador com senha, registo de cliente e de estafeta); o login aceita as antigas e as geradas pelo servidor não passam por ela. Réplica no frontend: `shared/utils/regraSenha.ts` — as duas listas têm de mudar juntas.
- **Modo suporte (Fase 70).** Tabela `sessoes_suporte` (`superAdminId`, `empresaId`, `motivo`, `escrita` falso por omissão, `iniciadaEm`, `expiraEm` = +1 h, `terminadaEm`). `POST /plataforma/suporte/entrar` (`RolesGuard` + `SUPER_ADMIN`, `SUPORTE_EMPRESAS`; `{ empresaId, motivo, escrita? }`; 404 empresa inexistente, 409 inactiva; fecha as sessões anteriores do mesmo Super Admin) define o cookie HttpOnly `sessaoSuporte` (só o id; `src/shared/modo-suporte.ts`). O `JwtStrategy` (`passReqToCallback`) lê-o para um `SUPER_ADMIN` e, se a sessão é dele, está aberta, não expirou e a empresa está activa, devolve role **`ADMIN`** com o `empresaId` da sessão, `assinaturaBloqueada: false` e `suporte: { sessaoId, escrita }` — não `SUPER_ADMIN`, porque os ramos «SUPER_ADMIN não filtra por empresa» veriam todas as empresas. Sem sessão válida o cookie é ignorado. O `JwtAuthGuard` responde 403 `suporte.so_leitura` a qualquer método que não seja `GET`/`HEAD`/`OPTIONS` quando `escrita` é falso, salvo `@PermitidoEmSuporte()` (logout, `PATCH /auth/eu/idioma`, `POST` de registo da auditoria). O `AsyncLocalStorage` leva `sessaoSuporteId` ao `PrismaService`, e as três emissões de auditoria gravam `audit_logs.sessaoId` (o `userId` é o do Super Admin verdadeiro); entrar e sair auditam-se na empresa. `POST /suporte/sair` (apaga o cookie e fecha a sessão), `GET /suporte/actual` (`{ sessaoId, empresa, escrita, iniciadaEm, expiraEm }` ou nada) e `GET /suporte/sessoes` (`VER_AUDITORIA`; as da empresa de quem pede). `PATCH /users/:id/desbloquear` (`EDITAR_USER`) limpa `bloqueadoAte` e `tentativasLoginFalhadas`; `GET /users` devolve `bloqueadoAte`. Sem variáveis de ambiente novas. Frontend (`features/suporte`): `papelEfectivo(user, suporte)` faz o `useAuth()` devolver `ADMIN` em suporte; `useSincronizarSuporte` consulta `/suporte/actual` de 60 em 60 s; entrar e sair limpam a cache do TanStack Query; a Sidebar do Super Admin fora do modo mostra só `ROTAS_DA_PLATAFORMA`.
- **Painel da plataforma (Fase 71).** `GET /relatorios/dashboard/sistema` (`RolesGuard` + `SUPER_ADMIN`) devolve `kpis` — `totalEmpresas`, `totalUtilizadores`, `totalLojas`, `subscricoesAtivas` e os novos `trialsAExpirar` (TRIAL com `trialAte ?? dataFim` entre agora e +7 dias), `empresasEmAtraso` (empresas com alguma assinatura `EM_ATRASO`), `empresasSuspensas` (`assinaturaBloqueia` sobre os estados de cada empresa) e `receitaMensalRecorrente` — e `actividade`. Todos os números novos saem de uma só leitura de `assinaturas`. A receita (`src/shared/receita-recorrente.ts`) soma o `valorTotal` das assinaturas `ATIVA`, `EM_ATRASO` e `EM_RENOVACAO` dividido pelos meses do ciclo (1/3/6/12), arredondado aos centavos no fim; assume que `valorTotal` é o valor de um ciclo. A actividade são os últimos 15 eventos de `audit_logs` classificados por `actividadeDaPlataforma` (`modules/dashboard/domain`): `PedidoAdesao`, `Assinatura` e `SessaoSuporte` só com `operacao` (a mutação crua duplicaria o evento), `Empresa` criada, apagada ou com `isActive` alterado, e `User` criado sem empresa (Super Admin); lê 80 linhas candidatas e devolve `{ id, tipo, quando, empresaNome, actor, detalhe }`. `GET /auditoria/logs?empresaId=`: só o `SUPER_ADMIN` escolhe a empresa; sem o parâmetro vê todas; os outros, e o Super Admin em suporte (role `ADMIN`), ficam na empresa do token. Sem variáveis novas. Frontend: `ActividadeRecente`, indicadores comerciais e estado de erro em `SuperAdminDashboard`; filtro «Empresa» no Histórico.
- **Sem painel.** `npm run super-admin:criar -- --email <e-mail> --nome "<nome>" [--aplicar]` (`scripts/criar-super-admin.ts`) cria contra o `DATABASE_URL` e imprime as credenciais no terminal; simula sem `--aplicar` e recusa um e-mail que já exista (promover uma conta de empresa decide-se à mão).
---

## 9. Ferramentas de desenvolvimento

| Ferramenta | Uso |
|---|---|
| graphify (`graphifyy[sql]`, CLI local) | Grafo de conhecimento do código (AST via tree-sitter) e do SQL de migrações — ponto de partida para "o que já existe" antes de planear |
| ESLint + Prettier (backend) / oxlint (frontend) | Lint e formatação |
| Jest + ts-jest (backend) / Vitest (frontend) | Testes unitários e de integração |
| Playwright-core (frontend, dependência presente) | Testes de browser — confirmar existência de suite activa |
| Infisical (CLI, `.infisical.json`, ambos; Fase 106) | Segredos do desenvolvimento local partilhados pela equipa: `npm run start:dev:infisical` (backend) e `npm run dev:infisical` (frontend) correm `infisical run --env=dev -- …`. Produção não usa: continua em `fly secrets` e na Vercel |
| `scripts/libertar-porto.mjs` (ambos) | Liberta a porta fixa do projecto antes de arrancar; só mata processos do próprio projecto |
