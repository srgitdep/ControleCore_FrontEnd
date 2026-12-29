/**
 * O catálogo em inglês, num módulo à parte para o Vite o pôr num chunk próprio — como o do
 * mandarim (`./zh.ts`, que explica o porquê do `glob` com `eager` aqui dentro).
 */
const ficheiros = import.meta.glob<Record<string, unknown>>('../locales/en/*.json', {
  eager: true,
  import: 'default',
});

const catalogos: Record<string, Record<string, unknown>> = {};
for (const [caminho, conteudo] of Object.entries(ficheiros)) {
  const namespace = caminho.match(/\/([^/]+)\.json$/)![1];
  catalogos[namespace] = conteudo;
}

export default catalogos;
