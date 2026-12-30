import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';

import { idiomaEscolhido } from '@/i18n';
import { caminhoNaLingua, paginaPublica } from '@/seo/paginas';

/**
 * Leva quem já escolheu inglês ou mandarim do endereço português para o da sua língua.
 *
 * Só nesse sentido: quem abre `/en` recebeu ou escolheu uma ligação em inglês, e lê-a em inglês
 * mesmo que da última vez tenha escolhido português. Um robô nunca escolheu, por isso nunca é
 * redireccionado.
 */
export function NaLinguaEscolhida({ children }: { children: ReactNode }) {
  const { pathname, search, hash } = useLocation();
  const escolhida = idiomaEscolhido();

  if (escolhida && paginaPublica(pathname)?.lingua === 'pt') {
    const destino = caminhoNaLingua(pathname, escolhida);
    if (paginaPublica(destino)?.lingua !== 'pt') return <Navigate to={{ pathname: destino, search, hash }} replace />;
  }
  return children;
}
