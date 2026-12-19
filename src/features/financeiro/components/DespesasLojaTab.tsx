import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import {
  ChevronLeft,
  ChevronRight,
  PlusCircle,
  RefreshCw,
  Repeat,
  Store,
  Wallet,
  CheckCircle,
  Clock,
  Pencil,
} from 'lucide-react';
import { getLojas } from '@/features/lojas/api/lojas.api';
import { CardCarousel, KpiCard, TableScroll } from '@/shared/ui';
import { formatData, formatMoeda } from '@/shared/utils';
import { MenuExportar } from '@/shared/exportacao';
import type { CategoriaDespesa, DespesaLoja, DespesaRecorrente } from '../api/despesasLoja.api';
import {
  useActualizarDespesaLoja,
  useDespesasDaLoja,
  useDespesasRecorrentes,
  useGerarDespesasDoMes,
  useGuardarDespesaRecorrente,
} from '../hooks/useDespesasLoja';
import { useProcessarPagamento } from '../hooks/useFinanceiro';
import {
  competenciaDe,
  deslocarCompetencia,
  partesDaCompetencia,
  vencimentoSugerido,
} from '../domain/competencia';
import { DespesaRecorrenteModal, NovaDespesaLojaModal } from './DespesaLojaModais';

const MESES = [
  'janeiro', 'fevereiro', 'marco', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
] as const;

const th = 'px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500';

/**
 * Despesas de uma loja num mês — ver `Docs/specs/2026-12-04-despesas-loja-design.md` no
 * backend. As recorrentes (renda, energia, salários…) são geradas no dia 1 com o valor
 * previsto; aqui confirma-se o valor real, paga-se, e regista-se o que é pontual.
 *
 * Os lançamentos são contas a pagar como as outras: pagar uma aqui é o mesmo que pagá-la
 * no separador «Contas a pagar», e entra no DRE e no fluxo de caixa.
 */
export function DespesasLojaTab() {
  const { t } = useTranslation('financeiro');
  const { data: lojas, isLoading: aCarregarLojas } = useQuery<{ id: string; nome: string }[]>({
    queryKey: ['lojas'],
    queryFn: getLojas,
  });
  const [lojaId, setLojaId] = useState<string>();
  const [mes, setMes] = useState(() => competenciaDe(new Date()));
  const [aCriar, setACriar] = useState(false);
  const [recorrenteAberta, setRecorrenteAberta] = useState<DespesaRecorrente | 'nova' | null>(
    null,
  );

  // A primeira loja por omissão: a maior parte das empresas tem uma ou duas.
  useEffect(() => {
    if (!lojaId && lojas?.length) setLojaId(lojas[0].id);
  }, [lojas, lojaId]);

  const mesQuery = useDespesasDaLoja(lojaId, mes);
  const recorrentesQuery = useDespesasRecorrentes(lojaId);
  const gerar = useGerarDespesasDoMes();

  const [ano, numeroMes] = partesDaCompetencia(mes);
  const periodo = `${t(`meses.${MESES[numeroMes - 1]}`)} ${ano}`;

  if (aCarregarLojas) {
    return (
      <div className="flex h-40 items-center justify-center">
        <RefreshCw className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!lojas?.length) {
    return (
      <div className="flex h-40 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-300 text-slate-500">
        <Store className="h-8 w-8" />
        <p className="text-sm">{t('despesas_loja.sem_lojas')}</p>
      </div>
    );
  }

  const dados = mesQuery.data;

  return (
    <div className="space-y-6">
      {/* Loja e mês */}
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm text-slate-600">
          <Store className="h-4 w-4 text-slate-400" />
          <span className="sr-only">{t('despesas_loja.loja')}</span>
          <select
            id="despesas-loja-seletor"
            value={lojaId ?? ''}
            onChange={(e) => setLojaId(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900"
          >
            {lojas.map((l) => (
              <option key={l.id} value={l.id}>
                {l.nome}
              </option>
            ))}
          </select>
        </label>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setMes((m) => deslocarCompetencia(m, -1))}
            aria-label={t('despesas_loja.mes_anterior')}
            className="rounded-lg border border-slate-300 bg-white p-2 text-slate-500 transition hover:text-slate-900"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="min-w-[140px] text-center text-sm font-semibold text-slate-900">
            {periodo}
          </span>
          <button
            onClick={() => setMes((m) => deslocarCompetencia(m, 1))}
            aria-label={t('despesas_loja.mes_seguinte')}
            className="rounded-lg border border-slate-300 bg-white p-2 text-slate-500 transition hover:text-slate-900"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="ml-auto flex flex-wrap gap-2">
          <MenuExportar
            lista="despesas-loja"
            titulo={t('despesas_loja.titulo_exportar')}
            filtros={{ lojaId, mes }}
            desactivado={!lojaId}
          />
          <button
            id="btn-gerar-despesas-mes"
            onClick={() => lojaId && gerar.mutate({ lojaId, mes })}
            disabled={!lojaId || gerar.isPending}
            className="flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${gerar.isPending ? 'animate-spin' : ''}`} />
            {t('despesas_loja.gerar')}
          </button>
          <button
            id="btn-nova-despesa-loja"
            onClick={() => setACriar(true)}
            disabled={!lojaId}
            className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
          >
            <PlusCircle className="h-4 w-4" />
            {t('despesas_loja.nova')}
          </button>
        </div>
      </div>

      {mesQuery.isLoading && (
        <div className="flex h-40 items-center justify-center">
          <RefreshCw className="h-8 w-8 animate-spin text-blue-600" />
        </div>
      )}

      {mesQuery.isError && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {t('despesas_loja.erro_carregar')}
        </div>
      )}

      {dados && (
        <>
          <CardCarousel label={t('despesas_loja.despesas_do_mes')} colunas={4}>
            <KpiCard
              title={t('despesas_loja.previsto')}
              value={formatMoeda(dados.resumo.previsto)}
              description={t('despesas_loja.previsto_sub')}
              icon={Repeat}
              accent="neutral"
            />
            <KpiCard
              title={t('despesas_loja.real')}
              value={formatMoeda(dados.resumo.total)}
              description={t('despesas_loja.real_sub')}
              icon={Wallet}
              accent="primary"
            />
            <KpiCard
              title={t('despesas_loja.pago')}
              value={formatMoeda(dados.resumo.pago)}
              icon={CheckCircle}
              accent="success"
            />
            <KpiCard
              title={t('despesas_loja.por_pagar')}
              value={formatMoeda(dados.resumo.porPagar)}
              icon={Clock}
              accent="warning"
            />
          </CardCarousel>

          <div className="grid gap-6 lg:grid-cols-3">
            <PorCategoria
              total={dados.resumo.total}
              categorias={dados.resumo.porCategoria}
            />
            <div className="lg:col-span-2">
              <TabelaDespesas despesas={dados.despesas} />
            </div>
          </div>
        </>
      )}

      {lojaId && (
        <Recorrentes
          query={recorrentesQuery}
          onNova={() => setRecorrenteAberta('nova')}
          onEditar={setRecorrenteAberta}
        />
      )}

      {aCriar && lojaId && (
        <NovaDespesaLojaModal
          lojaId={lojaId}
          vencimentoSugerido={vencimentoSugerido(mes)}
          onClose={() => setACriar(false)}
        />
      )}
      {recorrenteAberta && lojaId && (
        <DespesaRecorrenteModal
          lojaId={lojaId}
          recorrente={recorrenteAberta === 'nova' ? undefined : recorrenteAberta}
          onClose={() => setRecorrenteAberta(null)}
        />
      )}
    </div>
  );
}

// ─── Totais por categoria ─────────────────────────────────────────────────────

function PorCategoria({
  total,
  categorias,
}: {
  total: number;
  categorias: { categoria: CategoriaDespesa; total: number }[];
}) {
  const { t } = useTranslation('financeiro');
  const ordenadas = [...categorias].sort((a, b) => b.total - a.total);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5">
      <h3 className="mb-4 text-sm font-bold text-slate-900">{t('despesas_loja.por_categoria')}</h3>
      {ordenadas.length === 0 ? (
        <p className="text-sm text-slate-500">{t('despesas_loja.nenhuma')}</p>
      ) : (
        <ul className="space-y-3">
          {ordenadas.map((c) => {
            const parte = total > 0 ? (c.total / total) * 100 : 0;
            return (
              <li key={c.categoria}>
                <div className="flex items-baseline justify-between gap-2 text-sm">
                  <span className="text-slate-700">{t(`despesas_loja.categorias.${c.categoria}`)}</span>
                  <span className="font-mono font-semibold tabular-nums text-slate-900">
                    {formatMoeda(c.total)}
                  </span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-blue-500" style={{ width: `${parte}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

// ─── Lançamentos do mês ───────────────────────────────────────────────────────

function estadoVisivel(d: DespesaLoja) {
  return d.estado === 'PENDING' && new Date(d.dataVencimento) < new Date() ? 'OVERDUE' : d.estado;
}

const corDoEstado = {
  PENDING: 'bg-blue-100 text-blue-800',
  PAID: 'bg-green-100 text-green-800',
  OVERDUE: 'bg-red-100 text-red-800',
  CANCELLED: 'bg-slate-100 text-slate-600',
} as const;

function TabelaDespesas({ despesas }: { despesas: DespesaLoja[] }) {
  const { t } = useTranslation('financeiro');
  const pagar = useProcessarPagamento();
  const actualizar = useActualizarDespesaLoja();
  const [aConfirmar, setAConfirmar] = useState<{ id: string; valor: string } | null>(null);

  if (despesas.length === 0) {
    return (
      <div className="flex h-full min-h-40 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-300 text-slate-500">
        <Wallet className="h-8 w-8" />
        <p className="text-sm">{t('despesas_loja.nenhuma')}</p>
      </div>
    );
  }

  const confirmar = () => {
    if (!aConfirmar) return;
    const valor = Number(aConfirmar.valor);
    if (!(valor > 0)) return;
    actualizar.mutate({ id: aConfirmar.id, valor }, { onSuccess: () => setAConfirmar(null) });
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200">
      <TableScroll>
        <table className="w-full text-sm">
          <thead className="border-b border-slate-200 bg-slate-50">
            <tr>
              <th className={`${th} text-left`}>{t('despesas_loja.col_despesa')}</th>
              <th className={`${th} text-left`}>{t('despesas_loja.col_vencimento')}</th>
              <th className={`${th} text-right`}>{t('despesas_loja.col_valor')}</th>
              <th className={`${th} text-center`}>{t('despesas_loja.col_estado')}</th>
              <th className={`${th} text-center`}>{t('despesas_loja.col_acoes')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 bg-white">
            {despesas.map((d) => {
              const estado = estadoVisivel(d);
              const aberta = d.estado === 'PENDING' || d.estado === 'OVERDUE';
              const emEdicao = aConfirmar?.id === d.id;
              const diferente = d.valorPrevisto !== null && d.valorPrevisto !== d.valor;
              return (
                <tr key={d.id} className={estado === 'OVERDUE' ? 'bg-red-50' : ''}>
                  <td className="px-4 py-3">
                    <div className="flex flex-col gap-0.5">
                      <span className="font-medium text-slate-800">{d.descricao}</span>
                      <span className="text-xs text-slate-500">
                        {t(`despesas_loja.categorias.${d.categoria ?? 'OUTRAS'}`)}
                        {d.recorrente && ` · ${t('despesas_loja.recorrente')}`}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-slate-700">{formatData(d.dataVencimento)}</span>
                      {d.dataPagamento && (
                        <span className="text-xs text-emerald-600">
                          {t('despesas_loja.pago_em', { data: formatData(d.dataPagamento) })}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {emEdicao ? (
                      <input
                        type="number"
                        autoFocus
                        min={0}
                        step="0.01"
                        value={aConfirmar.valor}
                        onChange={(e) => setAConfirmar({ id: d.id, valor: e.target.value })}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') confirmar();
                          if (e.key === 'Escape') setAConfirmar(null);
                        }}
                        className="w-28 rounded-lg border px-2 py-1 text-right text-sm"
                      />
                    ) : (
                      <div className="flex flex-col items-end gap-0.5">
                        <span className="font-mono font-semibold tabular-nums text-slate-900">
                          {formatMoeda(d.valor)}
                        </span>
                        {/* O previsto só quando difere do real: é o que diz ao gestor que a
                            factura deste mês veio diferente do habitual. */}
                        {diferente && (
                          <span className="text-xs text-slate-500">
                            {t('despesas_loja.col_previsto')}: {formatMoeda(d.valorPrevisto!)}
                          </span>
                        )}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${corDoEstado[estado]}`}
                    >
                      {t(`estado.${estado}`)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {aberta && (
                      <div className="flex items-center justify-center gap-2">
                        {emEdicao ? (
                          <>
                            <button
                              onClick={confirmar}
                              disabled={actualizar.isPending}
                              className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                            >
                              {t('despesas_loja.guardar')}
                            </button>
                            <button
                              onClick={() => setAConfirmar(null)}
                              className="rounded-lg px-2 py-1.5 text-xs text-slate-500 hover:bg-slate-100"
                            >
                              {t('despesas_loja.cancelar')}
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => setAConfirmar({ id: d.id, valor: String(d.valor) })}
                              className="whitespace-nowrap rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              {t('despesas_loja.confirmar_valor')}
                            </button>
                            <button
                              onClick={() => pagar.mutate(d.id)}
                              disabled={pagar.isPending && pagar.variables === d.id}
                              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
                            >
                              {t('despesas_loja.pagar')}
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </TableScroll>
    </div>
  );
}

// ─── Recorrentes ──────────────────────────────────────────────────────────────

function Recorrentes({
  query,
  onNova,
  onEditar,
}: {
  query: ReturnType<typeof useDespesasRecorrentes>;
  onNova: () => void;
  onEditar: (r: DespesaRecorrente) => void;
}) {
  const { t } = useTranslation('financeiro');
  const guardar = useGuardarDespesaRecorrente();
  const recorrentes = query.data ?? [];

  return (
    <section className="rounded-2xl border border-slate-200 bg-white">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 p-5">
        <div>
          <h3 className="text-sm font-bold text-slate-900">{t('despesas_loja.recorrentes')}</h3>
          <p className="mt-1 max-w-xl text-xs text-slate-500">{t('despesas_loja.recorrentes_ajuda')}</p>
        </div>
        <button
          id="btn-nova-recorrente"
          onClick={onNova}
          className="flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
        >
          <Repeat className="h-4 w-4" />
          {t('despesas_loja.nova_recorrente')}
        </button>
      </div>

      {query.isLoading ? (
        <div className="flex h-24 items-center justify-center">
          <RefreshCw className="h-6 w-6 animate-spin text-blue-600" />
        </div>
      ) : recorrentes.length === 0 ? (
        <p className="p-5 text-sm text-slate-500">{t('despesas_loja.nenhuma_recorrente')}</p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {recorrentes.map((r) => (
            <li
              key={r.id}
              className={`flex flex-wrap items-center gap-3 px-5 py-3 ${r.activa ? '' : 'opacity-60'}`}
            >
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-slate-800">{r.descricao}</p>
                <p className="text-xs text-slate-500">
                  {t(`despesas_loja.categorias.${r.categoria}`)} ·{' '}
                  {t('despesas_loja.dia_n', { dia: r.diaVencimento })}
                </p>
              </div>
              <span className="font-mono font-semibold tabular-nums text-slate-900">
                {formatMoeda(r.valorPrevisto)}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  r.activa ? 'bg-green-100 text-green-800' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {r.activa ? t('despesas_loja.activa') : t('despesas_loja.inactiva')}
              </span>
              <div className="flex gap-1">
                <button
                  onClick={() => onEditar(r)}
                  aria-label={t('despesas_loja.editar')}
                  title={t('despesas_loja.editar')}
                  className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  onClick={() =>
                    guardar.mutate({ tipo: 'actualizar', id: r.id, dto: { activa: !r.activa } })
                  }
                  disabled={guardar.isPending}
                  className="rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-50"
                >
                  {r.activa ? t('despesas_loja.desactivar') : t('despesas_loja.activar')}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
