import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { aplicarLinguaDaPagina } from '@/i18n';
import { textosDaPagina } from '@/seo/metadados';
import { paginaPublica } from '@/seo/paginas';

/**
 * O título do separador e a língua por omissão acompanham a página em que se está.
 *
 * O HTML publicado já traz os certos para a página que se abriu; isto trata de quem navega sem
 * recarregar. Fora das páginas públicas o título é só o nome do sistema.
 */
export function usePaginaActual() {
  const { pathname } = useLocation();
  const { t, i18n } = useTranslation('site');

  useEffect(() => {
    void aplicarLinguaDaPagina(pathname);
  }, [pathname]);

  useEffect(() => {
    const publica = paginaPublica(pathname);
    document.title = publica ? textosDaPagina(publica, i18n.t).titulo : t('MARCA.NOME');
  }, [pathname, t, i18n]);
}
