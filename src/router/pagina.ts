import type { ComponentType } from 'react';

/**
 * Uma página descarregada só quando alguém a abre.
 *
 *   { path: '/login', ...pagina('LoginPage', () => import('@/features/auth/pages/LoginPage')) }
 *
 * ## Porquê
 *
 * Com `import` estático, as páginas todas iam num só ficheiro: quem abria a página pública ou
 * a loja descarregava também o POS, o CRM, os gráficos e o gerador de PDF.
 *
 * ## `route.lazy` e não `React.lazy`
 *
 * O router espera pela página antes de trocar o ecrã, por isso o anterior fica visível em vez
 * de um vazio — a barra no topo (`RaizDoRouter`) diz que há algo a caminho. Uma falha a
 * descarregar chega ao `ErroDaPagina`.
 *
 * ## Importar o ficheiro da página, e não o barrel da feature
 *
 * Um `import('@/features/crm')` traz tudo o que o `index.ts` exporta. A excepção é a
 * aplicação do estafeta — ver a nota nessas rotas.
 */
export function pagina<N extends string>(
  nome: N,
  carregar: () => Promise<Record<NoInfer<N>, ComponentType>>,
) {
  return {
    lazy: async () => ({ Component: (await carregar())[nome] }),
  };
}
