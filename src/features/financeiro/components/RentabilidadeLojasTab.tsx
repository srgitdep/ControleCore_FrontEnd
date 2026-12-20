import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  AlertTriangle,
  Building2,
  ChevronLeft,
  ChevronRight,
  Info,
  Package,
  PlusCircle,
  RefreshCw,
  Repeat,
  Store,
  TrendingUp,
  Trophy,
  Wallet,
} from 'lucide-react';
import { localeIntl } from '@/i18n';
import { CardCarousel, KpiCard, TableScroll } from '@/shared/ui';
import { MenuExportar } from '@/shared/exportacao';
import { formatMoeda } from '@/shared/utils';
import type {
  GrupoCusto,
  LinhaCusto,
  RentabilidadeDasLojas,
  RentabilidadeLoja,
} from '../api/rentabilidadeLojas.api';
import { useRentabilidadeLojas } from '../hooks/useRentabilidadeLojas';
import {
  competenciaDe,
  deslocarCompetencia,
  partesDaCompetencia,
  vencimentoSugerido,
} from '../domain/competencia';
import {
  categoriasDoGrupo,
  colunasDeCusto,
  intervaloDaVista,
  largurasRelativas,
  type VistaDoPeriodo,
} from '../domain/rentabilidade';
import { DespesaRecorrenteModal, NovaDespesaLojaModal } from './DespesaLojaModais';

const MESES = [
  'janeiro', 'fevereiro', 'marco', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
] as const;

const th = 'px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500';
const thNum = `${th} text-right`;
const tdNum = 'px-4 py-3 text-right tabular-nums';

/** Um custo é um custo: mostra-se sem sinal. Um resultado negativo vai entre parênteses. */
const comParenteses = (v: number) => (v < 0 ? `(${formatMoeda(-v)})` : formatMoeda(v));

/** `30,0%` em português, `30.0%` em inglês; `—` quando não há vendas para dividir. */
function percentagem(v: number | null) {
  if (v === null) return '—';
  return `${new Intl.NumberFormat(localeIntl(), {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(v)}%`;
}

/**
 * Rentabilidade das lojas — ver §4.18 do `Docs/plano_implementacao.md`.
 *
 * Quanto cada loja vendeu, quanto lhe custou (pessoal, renda, energia… e o custo das
 * mercadorias que vendeu) e quanto sobrou, num mês ou no acumulado do ano. Os custos sem
 * loja (escritório, administração) ficam à parte e só entram no resultado da empresa:
 * distribuí-los pelas lojas esconderia qual delas paga as suas contas.
 *
 * As compras de mercadoria não são custo do período — contam quando se vendem, no CMV. O
 * que a loja absorveu em stock aparece no bloco «Stock investido», ao lado.
 */
export function RentabilidadeLojasTab() {
  const { t } = useTranslation('financeiro');
  const [mes, setMes] = useState(() => competenciaDe(new Date()));
  const [vista, setVista] = useState<VistaDoPeriodo>('mes');
  const [lojaEscolhida, setLojaEscolhida] = useState<string>();
  const [aCriar, setACriar] = useState(false);
  const [aCriarFixo, setACriarFixo] = useState(false);

  const { de, ate } = intervaloDaVista(mes, vista);
  const query = useRentabilidadeLojas(de, ate);
  const dados = query.data;

  const [ano, numeroMes] = partesDaCompetencia(mes);
  const nomeDoMes = t(`meses.${MESES[numeroMes - 1]}`);
  const periodo =
    vista === 'mes' || numeroMes === 1
      ? `${nomeDoMes} ${ano}`
      : t('rentabilidade.periodo_ano', { mes: nomeDoMes, ano });

  // A loja do detalhe: a escolhida, se ainda está na lista; senão a mais rentável.
  const loja =
    dados?.lojas.find((l) => l.lojaId === lojaEscolhida) ??
    dados?.lojas.find((l) => l.lojaId === dados.melhorLojaId) ??
    dados?.lojas[0];

  return (
    <div className="space-y-6">
      {/* Período */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMes((m) => deslocarCompetencia(m, -1))}
            aria-label={t('despesas_loja.mes_anterior')}
            className="rounded-lg border border-slate-300 bg-white p-2 text-slate-500 transition hover:text-slate-900"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="min-w-[180px] text-center text-sm font-semibold text-slate-900">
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

        <div
          role="group"
          aria-label={t('rentabilidade.vista')}
          className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5"
        >
          {(['mes', 'ano'] as const).map((v) => (
            <button
              key={v}
              id={`rentabilidade-vista-${v}`}
              onClick={() => setVista(v)}
              aria-pressed={vista === v}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
                vista === v ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {v === 'mes' ? t('rentabilidade.mes') : t('rentabilidade.acumulado_ano')}
            </button>
          ))}
        </div>

        <button
          onClick={() => query.refetch()}
          aria-label={t('rentabilidade.actualizar')}
          title={t('rentabilidade.actualizar')}
          className="rounded-lg border border-slate-300 bg-white p-2 text-slate-500 transition hover:text-slate-900"
        >
          <RefreshCw className={`h-4 w-4 ${query.isFetching ? 'animate-spin' : ''}`} />
        </button>

        {/* O ficheiro sai do servidor com o mesmo período do ecrã: a conta de resultados de
            cada loja lado a lado, com cada custo na sua linha (lista `rentabilidade-lojas`). */}
        <MenuExportar
          lista="rentabilidade-lojas"
          titulo={t('rentabilidade.titulo_exportar', { periodo })}
          filtros={{ de, ate }}
          desactivado={!dados}
          className="ml-auto"
        />
      </div>

      {query.isLoading && (
        <div className="flex h-40 items-center justify-center">
          <RefreshCw className="h-8 w-8 animate-spin text-blue-600" />
        </div>
      )}

      {query.isError && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {t('rentabilidade.erro_carregar')}
        </div>
      )}

      {dados && dados.lojas.length === 0 && (
        <div className="flex h-40 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-300 text-slate-500">
          <Store className="h-8 w-8" />
          <p className="text-sm">{t('rentabilidade.sem_lojas')}</p>
        </div>
      )}

      {dados && dados.lojas.length > 0 && (
        <>
          <Indicadores dados={dados} />

          {dados.avisos.includes('recibos_sem_loja') && (
            <p className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              {t('rentabilidade.aviso_recibos_sem_loja', {
                count: dados.sede.recibosSemLoja.numero,
                valor: formatMoeda(dados.sede.recibosSemLoja.total),
              })}
            </p>
          )}

          <TabelaDasLojas
            dados={dados}
            seleccionada={loja?.lojaId}
            onSeleccionar={setLojaEscolhida}
          />

          {loja && (
            <DetalheDaLoja
              loja={loja}
              total={dados.lojas.length}
              melhor={loja.lojaId === dados.melhorLojaId}
              lojas={dados.lojas}
              onTrocar={setLojaEscolhida}
              onAdicionarCusto={() => setACriar(true)}
              onCustoFixo={() => setACriarFixo(true)}
            />
          )}

          {dados.sede.total > 0 && (
            <CustosSemLoja linhas={dados.sede.porCategoria} total={dados.sede.total} />
          )}

          <p className="flex items-start gap-2 text-xs leading-relaxed text-slate-500">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            {t('rentabilidade.como_se_calcula')}
          </p>
        </>
      )}

      {aCriar && loja && (
        <NovaDespesaLojaModal
          lojaId={loja.lojaId}
          vencimentoSugerido={vencimentoSugerido(ate)}
          onClose={() => setACriar(false)}
        />
      )}
      {aCriarFixo && loja && (
        <DespesaRecorrenteModal lojaId={loja.lojaId} onClose={() => setACriarFixo(false)} />
      )}
    </div>
  );
}

// ─── Indicadores ──────────────────────────────────────────────────────────────

function Indicadores({ dados }: { dados: RentabilidadeDasLojas }) {
  const { t } = useTranslation('financeiro');
  const { totais, empresa, sede } = dados;
  const melhor = dados.lojas.find((l) => l.lojaId === dados.melhorLojaId);

  return (
    <CardCarousel label={t('rentabilidade.indicadores')} colunas={5}>
      <KpiCard
        title={t('rentabilidade.kpi_vendas')}
        value={formatMoeda(totais.vendasLiquidas)}
        description={t('rentabilidade.kpi_vendas_sub')}
        icon={TrendingUp}
        accent="primary"
      />
      <KpiCard
        title={t('rentabilidade.kpi_custos')}
        value={formatMoeda(totais.custos)}
        description={t('rentabilidade.das_vendas', { pct: percentagem(pesoDe(totais.custos, totais.vendasLiquidas)) })}
        icon={Wallet}
        accent="neutral"
      />
      <KpiCard
        title={t('rentabilidade.kpi_resultado_lojas')}
        value={comParenteses(totais.resultado)}
        description={t('rentabilidade.das_vendas', { pct: percentagem(totais.resultadoPct) })}
        icon={Store}
        accent={totais.resultado >= 0 ? 'success' : 'danger'}
      />
      <KpiCard
        title={t('rentabilidade.kpi_resultado_empresa')}
        value={comParenteses(empresa.resultado)}
        description={t('rentabilidade.kpi_resultado_empresa_sub', { valor: formatMoeda(sede.total) })}
        icon={Building2}
        accent={empresa.resultado >= 0 ? 'success' : 'danger'}
      />
      <KpiCard
        title={t('rentabilidade.kpi_melhor')}
        value={melhor?.nome ?? '—'}
        description={
          melhor
            ? t('rentabilidade.kpi_melhor_sub', {
                valor: comParenteses(melhor.resultado),
                pct: percentagem(melhor.resultadoPct),
              })
            : t('rentabilidade.kpi_melhor_vazio')
        }
        icon={Trophy}
        accent="neutral"
      />
    </CardCarousel>
  );
}

/** O peso de um valor nas vendas, com uma casa decimal; `null` sem vendas. */
function pesoDe(valor: number, vendas: number) {
  return vendas > 0 ? Math.round((valor / vendas) * 1000) / 10 : null;
}

// ─── Tabela das lojas ─────────────────────────────────────────────────────────

/**
 * O selo da loja mais rentável: ícone e texto, nunca só a cor. Azul e não âmbar — o âmbar
 * é o dos avisos, na mesma linha.
 */
function SeloMaisRentavel() {
  const { t } = useTranslation('financeiro');
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-800 ring-1 ring-blue-200">
      <Trophy className="h-3 w-3" />
      {t('rentabilidade.mais_rentavel')}
    </span>
  );
}

function TabelaDasLojas({
  dados,
  seleccionada,
  onSeleccionar,
}: {
  dados: RentabilidadeDasLojas;
  seleccionada: string | undefined;
  onSeleccionar: (lojaId: string) => void;
}) {
  const { t } = useTranslation('financeiro');
  const { totais, sede, empresa } = dados;
  const totaisPorColuna = colunasDeCusto(totais.porGrupo);

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <h3 className="border-b border-slate-100 px-5 py-4 text-sm font-bold text-slate-900">
        {t('rentabilidade.tabela_titulo')}
      </h3>
      <TableScroll>
        <table className="w-full min-w-[900px] text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className={`${th} w-10 text-left`}>{t('rentabilidade.col_posicao')}</th>
              <th className={`${th} text-left`}>{t('rentabilidade.col_loja')}</th>
              <th className={thNum}>{t('rentabilidade.col_vendas')}</th>
              <th className={thNum}>{t('rentabilidade.col_margem')}</th>
              <th className={thNum}>{t('rentabilidade.col_pessoal')}</th>
              <th className={thNum}>{t('rentabilidade.col_ocupacao')}</th>
              <th className={thNum}>{t('rentabilidade.col_outros')}</th>
              <th className={thNum}>{t('rentabilidade.col_resultado')}</th>
              <th className={thNum}>{t('rentabilidade.col_resultado_pct')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {dados.lojas.map((l) => {
              const colunas = colunasDeCusto(l.custos.porGrupo);
              const activa = l.lojaId === seleccionada;
              return (
                <tr key={l.lojaId} className={activa ? 'bg-blue-50/60' : 'hover:bg-slate-50'}>
                  <td className="px-4 py-3 tabular-nums text-slate-500">{l.posicao}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => onSeleccionar(l.lojaId)}
                        aria-pressed={activa}
                        title={t('rentabilidade.ver_detalhe', { loja: l.nome })}
                        className="text-left font-semibold text-slate-900 underline-offset-2 hover:text-blue-700 hover:underline"
                      >
                        {l.nome}
                      </button>
                      {l.lojaId === dados.melhorLojaId && <SeloMaisRentavel />}
                      {!l.activa && (
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                          {t('rentabilidade.inactiva')}
                        </span>
                      )}
                      {l.avisos.length > 0 && (
                        <span
                          className="inline-flex"
                          title={l.avisos.map((a) => t(`rentabilidade.avisos.${a}`)).join(' ')}
                        >
                          <AlertTriangle className="h-3.5 w-3.5 text-amber-600" aria-hidden />
                          <span className="sr-only">
                            {l.avisos.map((a) => t(`rentabilidade.avisos.${a}`)).join(' ')}
                          </span>
                        </span>
                      )}
                    </div>
                  </td>
                  <td className={`${tdNum} text-slate-900`}>{formatMoeda(l.vendas.liquidas)}</td>
                  <td className={tdNum}>
                    <span className="block text-slate-900">{comParenteses(l.margemBruta)}</span>
                    <span className="block text-xs text-slate-500">{percentagem(l.margemBrutaPct)}</span>
                  </td>
                  <td className={`${tdNum} text-slate-700`}>{formatMoeda(colunas.pessoal)}</td>
                  <td className={`${tdNum} text-slate-700`}>{formatMoeda(colunas.ocupacao)}</td>
                  <td className={`${tdNum} text-slate-700`}>{formatMoeda(colunas.outros)}</td>
                  <td
                    className={`${tdNum} font-semibold ${l.resultado < 0 ? 'text-red-600' : 'text-slate-900'}`}
                  >
                    {comParenteses(l.resultado)}
                  </td>
                  <td className={`${tdNum} text-slate-600`}>{percentagem(l.resultadoPct)}</td>
                </tr>
              );
            })}
          </tbody>
          <tfoot className="border-t-2 border-slate-300 text-slate-900">
            <tr className="font-semibold">
              <td />
              <td className="px-4 py-3">{t('rentabilidade.total_lojas')}</td>
              <td className={tdNum}>{formatMoeda(totais.vendasLiquidas)}</td>
              <td className={tdNum}>
                <span className="block">{comParenteses(totais.margemBruta)}</span>
                <span className="block text-xs font-normal text-slate-500">
                  {percentagem(totais.margemBrutaPct)}
                </span>
              </td>
              <td className={tdNum}>{formatMoeda(totaisPorColuna.pessoal)}</td>
              <td className={tdNum}>{formatMoeda(totaisPorColuna.ocupacao)}</td>
              <td className={tdNum}>{formatMoeda(totaisPorColuna.outros)}</td>
              <td className={`${tdNum} ${totais.resultado < 0 ? 'text-red-600' : ''}`}>
                {comParenteses(totais.resultado)}
              </td>
              <td className={tdNum}>{percentagem(totais.resultadoPct)}</td>
            </tr>
            <tr className="text-slate-600">
              <td />
              <td className="px-4 py-2" colSpan={6}>
                {t('rentabilidade.custos_sem_loja')}
              </td>
              <td className={`${tdNum} py-2`}>{comParenteses(-sede.total)}</td>
              <td />
            </tr>
            <tr className="border-t border-slate-300 font-bold">
              <td />
              <td className="px-4 py-3" colSpan={6}>
                {t('rentabilidade.resultado_empresa')}
              </td>
              <td className={`${tdNum} ${empresa.resultado < 0 ? 'text-red-600' : ''}`}>
                {comParenteses(empresa.resultado)}
              </td>
              <td className={tdNum}>{percentagem(empresa.resultadoPct)}</td>
            </tr>
          </tfoot>
        </table>
      </TableScroll>
    </section>
  );
}

// ─── Detalhe de uma loja ──────────────────────────────────────────────────────

/** Uma linha da conta de resultados, no mesmo estilo da DRE. */
function Linha({
  rotulo,
  valor,
  detalhe,
  subtotal = false,
  total = false,
}: {
  rotulo: string;
  valor: number;
  detalhe?: string;
  subtotal?: boolean;
  total?: boolean;
}) {
  return (
    <div
      className={[
        'flex items-baseline justify-between gap-4 py-2',
        subtotal || total ? 'mt-1 border-t border-slate-300 pt-3' : '',
        total ? 'mt-2 border-t-2 border-slate-900' : '',
      ].join(' ')}
    >
      <dt className="min-w-0">
        <span
          className={
            total
              ? 'font-semibold text-slate-900'
              : subtotal
                ? 'font-medium text-slate-900'
                : 'text-slate-600'
          }
        >
          {rotulo}
        </span>
        {detalhe && <span className="ml-2 text-xs text-slate-400">{detalhe}</span>}
      </dt>
      <dd
        className={[
          'shrink-0 tabular-nums',
          total ? 'text-base font-bold' : subtotal ? 'font-semibold' : 'text-sm',
          total && valor < 0 ? 'text-red-600' : 'text-slate-900',
        ].join(' ')}
      >
        {comParenteses(valor)}
      </dd>
    </div>
  );
}

function DetalheDaLoja({
  loja,
  total,
  melhor,
  lojas,
  onTrocar,
  onAdicionarCusto,
  onCustoFixo,
}: {
  loja: RentabilidadeLoja;
  total: number;
  melhor: boolean;
  lojas: RentabilidadeLoja[];
  onTrocar: (lojaId: string) => void;
  onAdicionarCusto: () => void;
  onCustoFixo: () => void;
}) {
  const { t } = useTranslation('financeiro');
  const { vendas } = loja;

  return (
    <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm text-slate-600">
          <Store className="h-4 w-4 text-slate-400" />
          <span className="sr-only">{t('rentabilidade.loja')}</span>
          <select
            id="rentabilidade-loja-seletor"
            value={loja.lojaId}
            onChange={(e) => onTrocar(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900"
          >
            {lojas.map((l) => (
              <option key={l.lojaId} value={l.lojaId}>
                {l.nome}
              </option>
            ))}
          </select>
        </label>
        <span className="text-sm text-slate-500">
          {t('rentabilidade.detalhe_posicao', { posicao: loja.posicao, total })}
        </span>
        {melhor && <SeloMaisRentavel />}

        <div className="ml-auto flex flex-wrap gap-2">
          <button
            id="btn-rentabilidade-custo-fixo"
            onClick={onCustoFixo}
            className="flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Repeat className="h-4 w-4" />
            {t('rentabilidade.custo_fixo')}
          </button>
          <button
            id="btn-rentabilidade-adicionar-custo"
            onClick={onAdicionarCusto}
            className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <PlusCircle className="h-4 w-4" />
            {t('rentabilidade.adicionar_custo')}
          </button>
        </div>
      </div>

      {loja.avisos.length > 0 && (
        <ul className="space-y-2">
          {loja.avisos.map((a) => (
            <li
              key={a}
              className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              {t(`rentabilidade.avisos.${a}`)}
            </li>
          ))}
        </ul>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
            {t('rentabilidade.conta_resultados')}
          </h4>
          <dl>
            <Linha rotulo={t('rentabilidade.vendas_cobradas')} valor={vendas.brutas} />
            {vendas.iva > 0 && <Linha rotulo={t('rentabilidade.iva')} valor={-vendas.iva} />}
            {loja.outrasReceitas.taxasEntrega > 0 && (
              <Linha
                rotulo={t('rentabilidade.taxas_entrega')}
                valor={-loja.outrasReceitas.taxasEntrega}
              />
            )}
            <Linha
              rotulo={t('rentabilidade.vendas_liquidas')}
              detalhe={t('rentabilidade.n_vendas', {
                count: vendas.numero,
                ticket: formatMoeda(vendas.ticketMedio),
              })}
              valor={vendas.liquidas}
              subtotal
            />
            <Linha rotulo={t('rentabilidade.cmv')} valor={-loja.cmv} />
            <Linha
              rotulo={t('rentabilidade.margem_bruta')}
              detalhe={t('rentabilidade.das_vendas', { pct: percentagem(loja.margemBrutaPct) })}
              valor={loja.margemBruta}
              subtotal
            />
            {loja.outrasReceitas.total > 0 && (
              <Linha rotulo={t('rentabilidade.outras_receitas')} valor={loja.outrasReceitas.total} />
            )}
            <Linha rotulo={t('rentabilidade.custos_loja')} valor={-loja.custos.total} />
            <Linha
              rotulo={t('rentabilidade.resultado_loja')}
              detalhe={t('rentabilidade.das_vendas', { pct: percentagem(loja.resultadoPct) })}
              valor={loja.resultado}
              total
            />
          </dl>

          <StockInvestido loja={loja} />
        </div>

        <CustosPorGrupo
          grupos={loja.custos.porGrupo}
          linhas={loja.custos.porCategoria}
          recibos={loja.rh.recibos}
        />
      </div>
    </section>
  );
}

/**
 * Os custos da loja por grupo, cada um com a sua barra e as categorias por baixo.
 * Uma só cor: as barras medem quanto, não distinguem o quê — o nome está ao lado.
 */
function CustosPorGrupo({
  grupos,
  linhas,
  recibos,
}: {
  grupos: GrupoCusto[];
  linhas: LinhaCusto[];
  recibos: number;
}) {
  const { t } = useTranslation('financeiro');
  const larguras = largurasRelativas(grupos);

  return (
    <div>
      <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
        {t('rentabilidade.custos_por_grupo')}
      </h4>
      {grupos.length === 0 ? (
        <p className="text-sm text-slate-500">{t('rentabilidade.sem_custos_lancados')}</p>
      ) : (
        <ul className="space-y-4">
          {grupos.map((g, i) => (
            <li key={g.grupo}>
              <div
                className="flex items-baseline justify-between gap-2 text-sm"
                title={t('rentabilidade.das_vendas', { pct: percentagem(g.pesoNasVendas) })}
              >
                <span className="font-medium text-slate-800">
                  {t(`rentabilidade.grupos.${g.grupo}`)}
                </span>
                <span className="tabular-nums">
                  <span className="font-semibold text-slate-900">{formatMoeda(g.total)}</span>
                  <span className="ml-2 text-xs text-slate-500">{percentagem(g.pesoNasVendas)}</span>
                </span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-blue-500" style={{ width: `${larguras[i]}%` }} />
              </div>
              <ul className="mt-2 space-y-1 pl-3">
                {categoriasDoGrupo(linhas, g.grupo).map((l) => (
                  <li
                    key={`${l.categoria}-${l.origem}`}
                    className="flex items-baseline justify-between gap-2 text-xs text-slate-600"
                  >
                    <span>
                      {t(`despesas_loja.categorias.${l.categoria}`)}
                      {l.origem === 'RH' && (
                        <span
                          className="ml-1.5 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-600"
                          title={t('rentabilidade.do_rh_titulo', { count: recibos })}
                        >
                          {t('rentabilidade.do_rh')}
                        </span>
                      )}
                    </span>
                    <span className="tabular-nums text-slate-700">{formatMoeda(l.total)}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** O stock que a loja absorveu no período — investimento, não custo. */
function StockInvestido({ loja }: { loja: RentabilidadeLoja }) {
  const { t } = useTranslation('financeiro');
  const { stock } = loja;

  return (
    <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
      <h4 className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
        <Package className="h-3.5 w-3.5" />
        {t('rentabilidade.stock_titulo')}
      </h4>
      <dl className="text-sm">
        <Linha rotulo={t('rentabilidade.recepcoes')} valor={stock.recepcoes} />
        <Linha rotulo={t('rentabilidade.transf_recebidas')} valor={stock.transferenciasRecebidas} />
        <Linha rotulo={t('rentabilidade.transf_enviadas')} valor={-stock.transferenciasEnviadas} />
        <Linha rotulo={t('rentabilidade.investido')} valor={stock.investidoNoPeriodo} subtotal />
      </dl>
      <div className="mt-3 flex items-baseline justify-between gap-4 border-t border-slate-200 pt-3 text-sm">
        <span className="text-slate-600">
          {t('rentabilidade.valor_hoje')}
          <span className="block text-xs text-slate-400">{t('rentabilidade.valor_hoje_ajuda')}</span>
        </span>
        <span className="shrink-0 font-semibold tabular-nums text-slate-900">
          {formatMoeda(stock.valorActual)}
        </span>
      </div>
      <p className="mt-3 text-xs text-slate-500">{t('rentabilidade.stock_ajuda')}</p>
    </div>
  );
}

/** Os custos que não são de nenhuma loja — escritório, administração, quem não tem loja. */
function CustosSemLoja({ linhas, total }: { linhas: LinhaCusto[]; total: number }) {
  const { t } = useTranslation('financeiro');
  const ordenadas = [...linhas].sort((a, b) => b.total - a.total);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="mb-1 flex items-baseline justify-between gap-4">
        <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
          <Building2 className="h-4 w-4 text-slate-400" />
          {t('rentabilidade.sede_titulo')}
        </h3>
        <span className="font-semibold tabular-nums text-slate-900">{formatMoeda(total)}</span>
      </div>
      <p className="mb-3 text-xs text-slate-500">{t('rentabilidade.sede_ajuda')}</p>
      <ul className="grid gap-x-8 gap-y-1 sm:grid-cols-2">
        {ordenadas.map((l) => (
          <li
            key={`${l.categoria}-${l.origem}`}
            className="flex items-baseline justify-between gap-2 border-b border-slate-100 py-1.5 text-sm"
          >
            <span className="text-slate-700">
              {t(`despesas_loja.categorias.${l.categoria}`)}
              {l.origem === 'RH' && (
                <span className="ml-1.5 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-600">
                  {t('rentabilidade.do_rh')}
                </span>
              )}
            </span>
            <span className="tabular-nums text-slate-900">{formatMoeda(l.total)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
