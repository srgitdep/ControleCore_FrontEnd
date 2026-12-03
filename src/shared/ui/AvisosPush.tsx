import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { BellRing, Loader2, X } from 'lucide-react';
import { cn } from '@/shared/utils';
import type { FonteDeNotificacoes } from '@/shared/notificacoes/tipos';
import { usePush } from '@/shared/notificacoes/usePush';

interface Props {
  fonte: FonteDeNotificacoes;
  /** `linha`: no painel do sino, sempre. `cartao`: o convite, só por activar e até se dizer «agora não». */
  variante: 'linha' | 'cartao';
  /** Montado sem se ver: renova a subscrição mesmo com o sino fechado. */
  oculto?: boolean;
  className?: string;
}

/**
 * Activar os avisos com a aplicação fechada (plano §4.8, D8): explica **antes** de o navegador pedir a
 * permissão, porque uma recusa só se desfaz nas definições. Sem suporte ou desligado no servidor, não aparece.
 */
export function AvisosPush({ fonte, variante, oculto, className }: Props) {
  const { t } = useTranslation('notificacoes');
  const { estado, activar, desactivar } = usePush(fonte);
  const adiadoEm = `push-adiado:${fonte.chave}`;
  const [adiado, setAdiado] = useState(() => {
    try {
      return localStorage.getItem(adiadoEm) === '1';
    } catch {
      return false;
    }
  });

  if (oculto || !estado || estado === 'sem_suporte' || estado === 'desligado') return null;
  const cartao = variante === 'cartao';
  if (cartao && (adiado || (estado !== 'por_pedir' && estado !== 'instalar'))) return null;

  const aTrabalhar = activar.isPending || desactivar.isPending;
  const aoFalhar = { onError: () => toast.error(t('push.erro')) };
  const adiar = () => {
    setAdiado(true);
    try {
      localStorage.setItem(adiadoEm, '1');
    } catch {
      /* Sem localStorage, o convite volta na próxima visita. */
    }
  };

  return (
    <div
      className={cn(
        'flex items-start gap-3 px-4 py-3 text-sm',
        cartao ? 'rounded-xl border border-blue-200 bg-blue-50' : 'border-t border-slate-100',
        className,
      )}
    >
      <BellRing size={18} className="mt-0.5 shrink-0 text-blue-600" />
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-slate-800">{t('push.titulo')}</p>
        <p className="mt-0.5 text-xs text-slate-600">{t(`push.${estado}`)}</p>
        {(estado === 'por_pedir' || estado === 'activo') && (
          <button
            type="button"
            disabled={aTrabalhar}
            onClick={() => (estado === 'activo' ? desactivar : activar).mutate(undefined, aoFalhar)}
            className={cn(
              'mt-2 inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold disabled:opacity-50',
              estado === 'activo'
                ? 'border border-slate-300 text-slate-700 hover:bg-slate-50'
                : 'bg-blue-600 text-white hover:bg-blue-700',
            )}
          >
            {aTrabalhar && <Loader2 size={13} className="animate-spin" />}
            {t(estado === 'activo' ? 'push.desactivar' : 'push.activar')}
          </button>
        )}
      </div>
      {cartao && (
        <button type="button" onClick={adiar} aria-label={t('push.agora_nao')} className="shrink-0 p-1 text-slate-400 hover:text-slate-700">
          <X size={16} />
        </button>
      )}
    </div>
  );
}
