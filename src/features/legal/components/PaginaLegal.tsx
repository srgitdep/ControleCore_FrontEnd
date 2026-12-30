import { useTranslation } from 'react-i18next';

import type { DocumentoLegal } from '../tipos';
import { PaginaDeTexto } from './PaginaDeTexto';

/** Um documento legal: a versão portuguesa é a que vale, e diz-se a quem lê noutra língua. */
export function PaginaLegal({ caminho, documento }: { caminho: string; documento: DocumentoLegal }) {
  const { t } = useTranslation('site');
  return (
    <PaginaDeTexto
      caminho={caminho}
      documento={documento}
      aviso={t('LEGAL.SO_EM_PORTUGUES')}
      tituloDoIndice="Neste documento"
    />
  );
}
