import { X, Loader2, AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { usePreverFecho, useCloseCycle } from '@/features/stock';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { formatMoeda } from '@/shared/utils';
import type { PrevisaoDeFechoResponse } from '../../types/inventory.types';

interface Props {
  cycleId: string;
  onClose: () => void;
  onClosed: () => void;
}

/**
 * O fecho de um ciclo, com a prévia do que vai fazer.
 *
 * Serve os dois caminhos, que desde a Fase 127 são o mesmo fecho no servidor:
 * - o **directo**, com o ciclo em reconciliação — o atalho que salta a recontagem e a fila de
 *   exceções, ajustando com a contagem que existe;
 * - o **final**, com o ciclo em AJUSTE_APROVADO — depois de o gestor decidir as exceções.
 *
 * Em ambos, o que o gestor já decidiu fica como ele decidiu (o ajuste aprovado já foi feito, o
 * rejeitado não se faz) e cada produto é ajustado uma vez, por mais prateleiras que ocupe.
 *
 * ## Porque mostra a prévia antes de perguntar
 *
 * O resumo do fecho só era conhecido **depois** de fechar, quando a operação já é
 * irreversível: escreve movimentos de stock e lança uma despesa por cada falta. Mostrar a
 * prévia primeiro é a diferença entre decidir e descobrir.
 */
export function FecharCicloModal({ cycleId, onClose, onClosed }: Props) {
  const { t } = useTranslation('stock');
  const { data: previsao, isLoading } = usePreverFecho(cycleId, true);
  const fechar = useCloseCycle();
  const final = previsao?.status === 'AJUSTE_APROVADO';

  const confirmar = () => {
    fechar.mutate(cycleId, {
      onSuccess: () => {
        toast.success(t('fecho.encerrado'));
        onClosed();
      },
      onError: (err: any) =>
        toast.error(err?.response?.data?.message ?? t('fecho.erro')),
    });
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 p-6">
          <h2 className="text-lg font-bold text-slate-900">
            {final ? t('fecho.titulo_final') : t('fecho.titulo')}
          </h2>
          <button onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600">
            <X size={20} />
          </button>
        </div>

        <div className="max-h-[70vh] space-y-4 overflow-y-auto p-6">
          {isLoading ? (
            <div className="flex items-center justify-center gap-2 py-10 text-sm text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin" />
              {t('fecho.a_calcular')}
            </div>
          ) : !previsao ? (
            <p className="text-sm text-slate-500">{t('fecho.sem_previa')}</p>
          ) : !previsao.podeFechar ? (
            <Bloqueios previsao={previsao} />
          ) : (
            <>
              <p className="text-sm text-slate-600">
                {final ? t('fecho.explicacao_final') : t('fecho.explicacao')}
              </p>

              <Avisos previsao={previsao} />

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <Metrica rotulo={t('fecho.contados')} valor={String(previsao.resumo.totalContado)} />
                <Metrica rotulo={t('fecho.sem_divergencia')} valor={String(previsao.resumo.semDivergencia)} />
                <Metrica rotulo={t('fecho.faltas')} valor={String(previsao.resumo.faltas)} alerta />
                <Metrica rotulo={t('fecho.sobras')} valor={String(previsao.resumo.sobras)} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-rose-200 bg-rose-50 p-3">
                  <p className="text-xs text-rose-700">{t('fecho.valor_em_falta')}</p>
                  <p className="mt-0.5 text-lg font-semibold text-rose-900">
                    {formatMoeda(previsao.resumo.valorFaltas)}
                  </p>
                  <p className="mt-0.5 text-xs text-rose-700">{t('fecho.lancado_despesa')}</p>
                </div>
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3">
                  <p className="text-xs text-emerald-700">{t('fecho.valor_em_sobra')}</p>
                  <p className="mt-0.5 text-lg font-semibold text-emerald-900">
                    {formatMoeda(previsao.resumo.valorSobras)}
                  </p>
                </div>
              </div>

              {previsao.resumo.decididasPeloGestor > 0 && (
                <p className="flex items-start gap-2 text-xs text-slate-500">
                  <Info size={14} className="mt-0.5 shrink-0" />
                  {t('fecho.decididas_pelo_gestor', { n: previsao.resumo.decididasPeloGestor })}
                </p>
              )}

              {previsao.divergencias.length > 0 && (
                <div className="max-h-56 overflow-y-auto rounded-lg border border-slate-200">
                  <table className="w-full text-xs">
                    <thead className="bg-slate-50 text-left uppercase tracking-wide text-slate-500">
                      <tr>
                        <th className="px-3 py-2 font-medium">{t('fecho.produto')}</th>
                        <th className="px-3 py-2 text-right font-medium">{t('fecho.diferenca')}</th>
                        <th className="px-3 py-2 text-right font-medium">{t('fecho.valor')}</th>
                        <th className="px-3 py-2 font-medium">{t('fecho.no_fecho')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {previsao.divergencias.map((d) => {
                        const ajustaAgora = d.tratamento === 'AJUSTE_NO_FECHO';
                        return (
                          <tr key={d.stockId} className={ajustaAgora ? '' : 'text-slate-400'}>
                            <td className="px-3 py-2">
                              <span className={ajustaAgora ? 'text-slate-800' : ''}>{d.produto}</span>
                              {d.armazem && <span className="block text-[11px] text-slate-400">{d.armazem}</span>}
                            </td>
                            <td
                              className={`px-3 py-2 text-right font-medium ${
                                !ajustaAgora ? '' : d.diferenca < 0 ? 'text-rose-600' : 'text-emerald-600'
                              }`}
                            >
                              {d.diferenca > 0 ? '+' : ''}{d.diferenca}
                            </td>
                            <td className="px-3 py-2 text-right">{formatMoeda(d.valor)}</td>
                            <td className="px-3 py-2">
                              {t(`fecho.tratamento.${d.tratamento}`)}
                              {d.naFilaDoGestor && (
                                <span className="block text-[11px] text-amber-600">{t('fecho.na_fila_do_gestor')}</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-100 bg-slate-50 p-6">
          <button
            onClick={onClose}
            className="rounded-xl px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            {t('geral.cancelar')}
          </button>
          <button
            onClick={confirmar}
            disabled={fechar.isPending || !previsao?.podeFechar}
            className="flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-rose-700 disabled:opacity-50"
          >
            {fechar.isPending ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
            {t('fecho.confirmar')}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Porque não se pode fechar ainda — as mesmas razões que o servidor daria. */
function Bloqueios({ previsao }: { previsao: PrevisaoDeFechoResponse }) {
  const { t } = useTranslation('stock');
  return (
    <div className="space-y-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
      <p className="flex items-center gap-2 font-medium">
        <AlertTriangle size={16} className="shrink-0" />
        {t('fecho.nao_pode_fechar_ainda')}
      </p>
      <ul className="list-disc space-y-1 pl-8">
        {previsao.bloqueios.estado && (
          <li>{t('fecho.bloqueio_estado', { estado: t(`ciclo_estado.${previsao.status}`) })}</li>
        )}
        {previsao.bloqueios.porReconciliar > 0 && (
          <li>{t('fecho.bloqueio_por_reconciliar', { n: previsao.bloqueios.porReconciliar })}</li>
        )}
      </ul>
    </div>
  );
}

/** O que o fecho salta: não impede, mas quem confirma deve saber. */
function Avisos({ previsao }: { previsao: PrevisaoDeFechoResponse }) {
  const { t } = useTranslation('stock');
  const { recontagensPendentes, excecoesPorDecidir } = previsao.avisos;
  if (recontagensPendentes === 0 && excecoesPorDecidir === 0) return null;
  return (
    <ul className="space-y-1 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
      {recontagensPendentes > 0 && (
        <li className="flex items-start gap-2">
          <AlertTriangle size={14} className="mt-0.5 shrink-0" />
          {t('fecho.aviso_recontagens', { n: recontagensPendentes })}
        </li>
      )}
      {excecoesPorDecidir > 0 && (
        <li className="flex items-start gap-2">
          <AlertTriangle size={14} className="mt-0.5 shrink-0" />
          {t('fecho.aviso_fila_gestor', { n: excecoesPorDecidir })}
        </li>
      )}
    </ul>
  );
}

function Metrica({ rotulo, valor, alerta }: { rotulo: string; valor: string; alerta?: boolean }) {
  return (
    <div className="rounded-lg bg-slate-50 px-3 py-2">
      <p className="text-xs text-slate-500">{rotulo}</p>
      <p className={`mt-0.5 text-base font-semibold ${alerta ? 'text-amber-600' : 'text-slate-900'}`}>
        {valor}
      </p>
    </div>
  );
}
