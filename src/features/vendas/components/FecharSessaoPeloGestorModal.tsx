import { useState } from 'react';
import { AlertTriangle, Loader2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { formatDataHora, formatMoeda } from '@/shared/utils';
import { useFecharSessaoPeloGestor } from '../hooks/useCaixas';
import type { ApuramentoFecho } from '../api/caixas.api';

export interface SessaoAFechar {
  sessaoId: string;
  caixaNome: string;
  operadorNome: string;
  desde: string;
}

interface Props {
  sessao: SessaoAFechar;
  onClose: () => void;
  /** Depois de fechada, para a página recarregar a lista. */
  onFechada?: () => void;
}

/**
 * Um gestor fecha a sessão de outro operador — o caixeiro saiu sem fechar, ou foi desactivado,
 * e o caixa ficava preso. Conta-se o dinheiro da gaveta como num fecho normal (sem mostrar o
 * valor esperado, para a contagem não ser influenciada), e o motivo é obrigatório.
 */
export function FecharSessaoPeloGestorModal({ sessao, onClose, onFechada }: Props) {
  const { t } = useTranslation('pos');
  const fechar = useFecharSessaoPeloGestor();
  const [contado, setContado] = useState('');
  const [motivo, setMotivo] = useState('');

  const valorContado = Number.parseFloat(contado.replace(',', '.'));
  const valido = contado.trim() !== '' && Number.isFinite(valorContado) && valorContado >= 0 && motivo.trim().length >= 5;

  const submeter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!valido) return;
    if (valorContado === 0 && !confirm(t('fechar.confirmar_zero'))) return;
    fechar.mutate(
      { sessaoId: sessao.sessaoId, payload: { saldoDeclarado: valorContado, observacoes: motivo.trim() } },
      {
        onSuccess: (r: { quebra: number; apuramento: ApuramentoFecho }) => {
          toast(
            t('gestor.resultado', {
              calculado: formatMoeda(r.apuramento.saldoFinalCalculado),
              contado: formatMoeda(valorContado),
              diferenca: formatMoeda(r.quebra),
            }),
            { duration: 10000 },
          );
          onFechada?.();
          onClose();
        },
      },
    );
  };

  return (
    <div className="fixed inset-0 z-[70] bg-slate-900/50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden" role="dialog" aria-modal="true" aria-labelledby="fechar-gestor-titulo">
        <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-rose-50/50">
          <div>
            <h2 id="fechar-gestor-titulo" className="text-lg font-bold text-slate-900">{t('gestor.titulo')}</h2>
            <p className="text-xs text-slate-500">
              {t('gestor.subtitulo', { caixa: sessao.caixaNome, operador: sessao.operadorNome, desde: formatDataHora(sessao.desde) })}
            </p>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg" aria-label={t('anular.cancelar')}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={submeter} className="p-6 space-y-4">
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3">
            <AlertTriangle size={16} className="mt-0.5 shrink-0 text-amber-600" />
            <p className="text-xs text-amber-800">{t('gestor.aviso')}</p>
          </div>

          <div>
            <label htmlFor="fechar-gestor-contado" className="block text-sm font-medium text-slate-700 mb-1">
              {t('fechar.valor_fisico')} <span className="text-rose-500">*</span>
            </label>
            <input
              id="fechar-gestor-contado"
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              value={contado}
              onChange={(e) => setContado(e.target.value)}
              placeholder="0.00"
              autoFocus
              className="w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-rose-500"
            />
          </div>

          <div>
            <label htmlFor="fechar-gestor-motivo" className="block text-sm font-medium text-slate-700 mb-1">
              {t('gestor.motivo')} <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="fechar-gestor-motivo"
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              placeholder={t('gestor.motivo_placeholder')}
              maxLength={500}
              className="w-full px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-rose-500 resize-none h-24"
            />
          </div>

          <div className="flex justify-end gap-3 pt-1">
            <button type="button" onClick={onClose} className="px-5 py-2.5 text-slate-600 font-medium rounded-xl hover:bg-slate-100">
              {t('anular.cancelar')}
            </button>
            <button
              type="submit"
              disabled={!valido || fechar.isPending}
              className="px-5 py-2.5 bg-rose-600 text-white font-medium rounded-xl hover:bg-rose-700 disabled:opacity-50 flex items-center gap-2"
            >
              {fechar.isPending && <Loader2 size={16} className="animate-spin" />}
              {t('gestor.confirmar')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
