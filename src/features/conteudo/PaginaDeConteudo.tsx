import { useTranslation } from 'react-i18next';

import { Fecho } from '@/features/landing/components/LandingSections';
import { PaginaDeTexto } from '@/features/legal/components/PaginaDeTexto';
import type { DocumentoLegal } from '@/features/legal/tipos';
import { EMPRESA } from '@/shared/config/empresa';

/**
 * Uma página que responde a uma pergunta de quem procura um programa de gestão (plano §4.19, S3):
 * a resposta nas primeiras frases, quem a escreveu, quando foi revista, e o pedido de demonstração.
 */
export function PaginaDeConteudo({ caminho, documento }: { caminho: string; documento: DocumentoLegal }) {
  const { t } = useTranslation('site');
  return (
    <PaginaDeTexto
      caminho={caminho}
      documento={documento}
      aviso={t('CONTEUDO.SO_EM_PORTUGUES')}
      tituloDoIndice="Nesta página"
      autor={EMPRESA.NOME_LEGAL}
      fecho={<Fecho />}
    />
  );
}
