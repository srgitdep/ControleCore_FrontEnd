import { useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/utils';
import { origemFicaCom } from '../domain/aprovacao';
import type { PrevisaoAprovacao } from '../types/transferencia.types';

interface AprovarTransferenciaModalProps {
  produto: string;
  previsao: PrevisaoAprovacao;
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: (ignorarMinimo: boolean) => void;
}

/**
 * Aprovar quando a origem não tem tudo acima do seu mínimo. Antes a aprovação cortava a
 * quantidade sem dizer nada; aqui quem aprova vê o corte e escolhe: respeitar o mínimo
 * (por omissão) ou levar tudo o que está livre, deixando a origem abaixo dele.
 *
 * Só abre quando há corte — uma aprovação que dá o pedido inteiro continua a ser um clique.
 */
export function AprovarTransferenciaModal({
  produto,
  previsao,
  isSubmitting,
  onClose,
  onConfirm,
}: AprovarTransferenciaModalProps) {
  const { t } = useTranslation('transferencias');
  const podeRespeitar = previsao.cedivel > 0;
  const podeLevarMais = previsao.maximo > previsao.cedivel;
  const [ignorarMinimo, setIgnorarMinimo] = useState(!podeRespeitar);

  const semStock = previsao.maximo <= 0;

  const opcao = (
    valor: boolean,
    titulo: string,
    ajuda?: string,
    desactivada = false,
  ) => (
    <label
      className={cn(
        'flex gap-3 rounded-lg border p-3 text-sm',
        desactivada
          ? 'cursor-not-allowed border-slate-100 bg-slate-50 text-slate-400'
          : ignorarMinimo === valor
            ? 'cursor-pointer border-blue-300 bg-blue-50'
            : 'cursor-pointer border-slate-200 hover:bg-slate-50',
      )}
    >
      <input
        type="radio"
        name="aprovar-quanto"
        className="mt-0.5"
        disabled={desactivada}
        checked={!desactivada && ignorarMinimo === valor}
        onChange={() => setIgnorarMinimo(valor)}
      />
      <span>
        <span className="font-medium text-slate-800">{titulo}</span>
        {ajuda && <span className="mt-0.5 block text-xs text-slate-500">{ajuda}</span>}
      </span>
    </label>
  );

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100">
              <CheckCircle2 className="text-blue-600" size={20} />
            </div>
            <h3 className="text-base font-semibold text-slate-900">{t('aprovar.titulo')}</h3>
          </div>
          <button
            onClick={onClose}
            aria-label={t('aprovar.cancelar')}
            className="rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X size={18} />
          </button>
        </div>

        <p className="mt-3 text-sm text-slate-600">
          {t('aprovar.explicacao', {
            pedida: previsao.solicitada,
            produto,
            disponivel: previsao.disponivel,
            minimo: previsao.minimo,
          })}
        </p>

        {semStock ? (
          <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{t('aprovar.sem_stock')}</p>
        ) : (
          <div className="mt-4 space-y-2">
            {opcao(
              false,
              podeRespeitar
                ? t('aprovar.opcao_minimo', {
                    n: previsao.cedivel,
                    fica: origemFicaCom(previsao, previsao.cedivel),
                  })
                : t('aprovar.opcao_minimo_nada'),
              undefined,
              !podeRespeitar,
            )}
            {podeLevarMais &&
              opcao(
                true,
                t('aprovar.opcao_tudo', {
                  n: previsao.maximo,
                  fica: origemFicaCom(previsao, previsao.maximo),
                  minimo: previsao.minimo,
                }),
                t('aprovar.opcao_tudo_ajuda'),
              )}
          </div>
        )}

        <div className="mt-5 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            {t('aprovar.cancelar')}
          </button>
          <button
            disabled={semStock || isSubmitting}
            onClick={() => onConfirm(ignorarMinimo)}
            className={cn(
              'rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700',
              (semStock || isSubmitting) && 'cursor-not-allowed opacity-50',
            )}
          >
            {t('aprovar.confirmar')}
          </button>
        </div>
      </div>
    </div>
  );
}
