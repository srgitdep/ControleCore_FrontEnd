import { useLocation, useNavigate } from 'react-router-dom';

import { mudarIdioma, type Idioma } from '@/i18n';
import { caminhoNaLingua } from '@/seo/paginas';

/**
 * Muda a língua e, numa página pública traduzida, passa para o endereço dessa língua. No resto do
 * sistema o endereço não muda.
 *
 * `replace`: senão, «voltar» ia dar ao endereço da língua anterior, que manda outra vez para a
 * escolhida (`NaLinguaEscolhida`).
 */
export function useMudarIdioma() {
  const navegar = useNavigate();
  const { pathname, search, hash } = useLocation();

  return async (lingua: Idioma) => {
    await mudarIdioma(lingua);
    const destino = caminhoNaLingua(pathname, lingua);
    if (destino === pathname) return;
    await navegar({ pathname: destino, search, hash }, { replace: true, state: { mudouDeLingua: true } });
  };
}
