import { Outlet, useNavigation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { usePaginaActual } from './usePaginaActual';

/**
 * A raiz de todas as rotas: mostra que uma página vem a caminho.
 *
 * Enquanto a página se descarrega, o router mantém o ecrã anterior. Numa rede lenta, sem este
 * sinal, parecia que o clique não tinha feito nada. O atraso de 150 ms evita que a barra
 * pisque nas páginas que já cá estão.
 */
export function RaizDoRouter() {
  const { t } = useTranslation('shell');
  const aCarregar = useNavigation().state === 'loading';
  usePaginaActual();

  return (
    <>
      {aCarregar && (
        <div
          role="status"
          className="fixed inset-x-0 top-0 z-[100] h-1 overflow-hidden bg-blue-100 animate-in fade-in fill-mode-both delay-150"
        >
          <div className="h-full w-full animate-pulse bg-blue-600" />
          <span className="sr-only">{t('rota.a_carregar')}</span>
        </div>
      )}
      <Outlet />
    </>
  );
}
