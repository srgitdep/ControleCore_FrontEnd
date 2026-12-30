import { useState } from 'react';
import { RefreshCw, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { useVersaoNova } from '@/shared/pwa/versaoNova';

interface Props {
  /** Se recarregar agora não perde nada que a aplicação saiba (no PDV, a venda em curso). */
  podeRecarregar?: () => boolean;
}

/**
 * A faixa «há uma versão nova», com o botão que a abre. Quem tem a aplicação aberta o dia todo, ou
 * instalada, não sabe que saiu uma. Quem decide quando é a pessoa: pode estar a meio de um
 * formulário. Dispensada, não volta até a página ser recarregada.
 */
export function AvisoDeVersao({ podeRecarregar = () => true }: Props) {
  const { t } = useTranslation('comum');
  const [dispensado, setDispensado] = useState(false);
  const versaoNova = useVersaoNova();
  if (!versaoNova || dispensado) return null;

  return (
    <div role="status" className="flex shrink-0 items-center gap-3 bg-blue-50 py-1.5 pl-4 pr-2 text-sm text-blue-900">
      <span className="min-w-0 flex-1">{t('versao_nova.texto')}</span>
      <button
        type="button"
        onClick={() => {
          if (podeRecarregar()) window.location.reload();
          else toast.error(t('versao_nova.venda_em_curso'));
        }}
        className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg bg-blue-600 px-3 font-semibold text-white transition-colors hover:bg-blue-700"
      >
        <RefreshCw size={14} />
        {t('versao_nova.actualizar')}
      </button>
      <button
        type="button"
        onClick={() => setDispensado(true)}
        aria-label={t('versao_nova.mais_tarde')}
        title={t('versao_nova.mais_tarde')}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-blue-700 transition-colors hover:bg-blue-100"
      >
        <X size={16} />
      </button>
    </div>
  );
}
