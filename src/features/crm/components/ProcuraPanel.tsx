import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Link2,
  PackageCheck,
  PackageX,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  UserPlus,
  HelpCircle,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { usePermissions } from '@/features/auth';
import {
  CANAIS_COMERCIAIS,
  type CanalComercial,
  type EstadoProcura,
} from '@/features/pedidos-cliente/api/pedidosCliente.api';
import { useDebounce } from '@/shared/hooks';
import { TableScroll } from '@/shared/ui';
import { cn, formatData, formatDataHora, nomeDeExibicao } from '@/shared/utils';
import type { DisponibilidadeEstado, PedidoProcura } from '../api/procura.api';
import { nomeDoMotivo } from '../domain/motivos';
import {
  ESTADOS_PROCURA,
  formatQuantidade,
  formatQuantidades,
  periodoInvalido,
} from '../domain/procura';
import { useMotivosCrm } from '../hooks/useMotivos';
import { useListaProcura, useLojasProcura, useResumoProcura } from '../hooks/useProcura';
import { AlterarEstadoProcuraModal } from './AlterarEstadoProcuraModal';
import { AssociarClienteProcuraModal } from './AssociarClienteProcuraModal';
import { RegistarProcuraModal } from './RegistarProcuraModal';

const POR_PAGINA = 25;

const ESTILO_ESTADO: Record<EstadoProcura, string> = {
  ABERTO: 'border-amber-200 bg-amber-50 text-amber-800',
  RECUPERADO: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  PERDIDO: 'border-rose-200 bg-rose-50 text-rose-700',
  DUPLICADO: 'border-slate-200 bg-slate-100 text-slate-600',
};

const ESTILO_DISPONIBILIDADE: Record<DisponibilidadeEstado, string> = {
  DISPONIVEL: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  SEM_STOCK: 'border-rose-200 bg-rose-50 text-rose-700',
  DESCONHECIDA: 'border-slate-200 bg-slate-50 text-slate-500',
};

interface Props {
  onVerCliente: (clienteId: string) => void;
}

/**
 * Aba «Procura» do CRM (plano §4.17, F2.4): pedidos de artigos que a loja não conseguiu
 * atender (do POS e do CRM), resumo da procura insatisfeita por causa e por artigo,
 * disponibilidade de agora na loja e trabalho sobre cada pedido (estado, duplicado, cliente).
 */
export function ProcuraPanel({ onVerCliente }: Props) {
  const { t, i18n } = useTranslation('crm');
  const { hasPermission } = usePermissions();
  const podeVer = hasPermission('read', 'oportunidades');
  const podeEditar = hasPermission('write', 'oportunidades');

  const [estado, setEstado] = useState<EstadoProcura | ''>('');
  const [lojaId, setLojaId] = useState('');
  const [causaId, setCausaId] = useState('');
  const [canal, setCanal] = useState<CanalComercial | ''>('');
  const [desde, setDesde] = useState('');
  const [ate, setAte] = useState('');
  const [pesquisa, setPesquisa] = useState('');
  const [page, setPage] = useState(1);

  const [mostrarRegistar, setMostrarRegistar] = useState(false);
  const [aAlterarEstado, setAAlterarEstado] = useState<PedidoProcura | null>(null);
  const [aAssociarCliente, setAAssociarCliente] = useState<PedidoProcura | null>(null);

  const pesquisaDebounced = useDebounce(pesquisa.trim(), 300);
  const datasInvalidas = periodoInvalido(desde, ate);

  useEffect(() => {
    setPage(1);
  }, [estado, lojaId, causaId, canal, desde, ate, pesquisaDebounced]);

  const { data: lojas = [] } = useLojasProcura(podeVer);
  const { data: causas = [] } = useMotivosCrm({ tipo: 'PROCURA', incluirInactivos: true }, podeVer);

  const filtrosResumo = {
    lojaId: lojaId || undefined,
    canal: canal || undefined,
    desde: desde || undefined,
    ate: ate || undefined,
  };

  const {
    data: resumo,
    isLoading: aCarregarResumo,
    isError: erroResumo,
  } = useResumoProcura(filtrosResumo, podeVer && !datasInvalidas);

  const {
    data: lista,
    isLoading: aCarregarLista,
    isError: erroLista,
    refetch: recarregarLista,
  } = useListaProcura(
    {
      ...filtrosResumo,
      estado: estado || undefined,
      causaId: causaId || undefined,
      pesquisa: pesquisaDebounced || undefined,
      page,
      limit: POR_PAGINA,
    },
    podeVer && !datasInvalidas,
  );

  const pedidos = lista?.data ?? [];
  const total = lista?.total ?? 0;
  const lastPage = lista?.lastPage ?? 1;

  const temFiltros = Boolean(estado || lojaId || causaId || canal || desde || ate || pesquisa);
  const limparFiltros = () => {
    setEstado('');
    setLojaId('');
    setCausaId('');
    setCanal('');
    setDesde('');
    setAte('');
    setPesquisa('');
    setPage(1);
  };

  if (!podeVer) return null;

  return (
    <div className="h-full overflow-y-auto p-5 space-y-5">
      {/* ── Cabeçalho ─────────────────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
            <ClipboardList size={18} className="text-blue-600" />
            {t('procura.titulo')}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">{t('procura.subtitulo')}</p>
        </div>

        {podeEditar && (
          <button
            type="button"
            onClick={() => setMostrarRegistar(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
          >
            <Plus size={16} />
            {t('procura.nova_procura')}
          </button>
        )}
      </div>

      {/* ── Resumo da procura ─────────────────────────────────────────────────── */}
      {!datasInvalidas && (
        <section className="space-y-3" aria-label={t('procura.resumo.titulo')}>
          {erroResumo ? (
            <p className="flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              <AlertTriangle size={14} /> {t('procura.resumo.erro')}
            </p>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <p className="text-xs font-medium text-slate-500">
                    {t('procura.resumo.insatisfeita')}
                  </p>
                  <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900">
                    {aCarregarResumo ? '—' : (resumo?.insatisfeita.pedidos ?? 0)}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {aCarregarResumo || !resumo
                      ? ' '
                      : t('procura.resumo.abertos_perdidos', {
                          abertos: resumo.insatisfeita.abertos,
                          perdidos: resumo.insatisfeita.perdidos,
                        })}
                  </p>
                  {resumo && resumo.insatisfeita.quantidades.length > 0 && (
                    <p className="mt-1 text-xs font-medium text-slate-600 tabular-nums">
                      {formatQuantidades(resumo.insatisfeita.quantidades, i18n.language)}
                    </p>
                  )}
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <p className="text-xs font-medium text-slate-500">
                    {t('procura.resumo.recuperada')}
                  </p>
                  <p className="mt-1 text-2xl font-bold tabular-nums text-emerald-700">
                    {aCarregarResumo ? '—' : (resumo?.recuperada.pedidos ?? 0)}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {resumo && resumo.recuperada.quantidades.length > 0
                      ? formatQuantidades(resumo.recuperada.quantidades, i18n.language)
                      : t('procura.resumo.recuperada_ajuda')}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <p className="text-xs font-medium text-slate-500">
                    {t('procura.resumo.duplicados')}
                  </p>
                  <p className="mt-1 text-2xl font-bold tabular-nums text-slate-600">
                    {aCarregarResumo ? '—' : (resumo?.duplicados ?? 0)}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    {t('procura.resumo.duplicados_ajuda')}
                  </p>
                </div>
              </div>

              {resumo && (resumo.porCausa.length > 0 || resumo.porArtigo.length > 0) && (
                <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                  {/* Por causa */}
                  <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      {t('procura.resumo.por_causa')}
                    </h3>
                    {resumo.porCausa.length === 0 ? (
                      <p className="mt-2 text-xs text-slate-400">{t('procura.resumo.sem_dados')}</p>
                    ) : (
                      <ul className="mt-2.5 divide-y divide-slate-100">
                        {resumo.porCausa.map((item) => {
                          const id = item.causa?.id ?? '';
                          const seleccionado = Boolean(id && causaId === id);
                          return (
                            <li key={id || 'sem-causa'} className="py-1.5">
                              <button
                                type="button"
                                disabled={!id}
                                onClick={() => setCausaId((actual) => (actual === id ? '' : id))}
                                className={cn(
                                  'flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1 text-left text-xs transition-colors',
                                  id && 'hover:bg-slate-50',
                                  seleccionado && 'bg-slate-900 text-white hover:bg-slate-800',
                                )}
                              >
                                <span className="min-w-0 truncate font-medium">
                                  {item.causa
                                    ? nomeDoMotivo(item.causa, t)
                                    : t('procura.sem_causa')}
                                </span>
                                <span className="shrink-0 tabular-nums">
                                  <span className="font-semibold">
                                    {t('procura.n_pedidos', { count: item.pedidos })}
                                  </span>
                                  <span
                                    className={cn(
                                      'ml-2',
                                      seleccionado ? 'text-slate-300' : 'text-slate-400',
                                    )}
                                  >
                                    {formatQuantidades(item.quantidades, i18n.language)}
                                  </span>
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>

                  {/* Por artigo */}
                  <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      {t('procura.resumo.por_artigo')}
                    </h3>
                    {resumo.porArtigo.length === 0 ? (
                      <p className="mt-2 text-xs text-slate-400">{t('procura.resumo.sem_dados')}</p>
                    ) : (
                      <ul className="mt-2.5 max-h-52 divide-y divide-slate-100 overflow-y-auto">
                        {resumo.porArtigo.map((item, idx) => (
                          <li key={item.produtoId ?? `${item.nome}-${idx}`} className="py-1.5">
                            <button
                              type="button"
                              onClick={() => setPesquisa(item.nome)}
                              className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1 text-left text-xs transition-colors hover:bg-slate-50"
                            >
                              <span className="flex min-w-0 items-center gap-1.5 truncate font-medium text-slate-800">
                                {item.produtoId && (
                                  <Link2 size={12} className="shrink-0 text-emerald-600" />
                                )}
                                <span className="truncate">{item.nome}</span>
                              </span>
                              <span className="shrink-0 tabular-nums text-slate-600">
                                <span className="font-semibold">
                                  {t('procura.n_pedidos', { count: item.pedidos })}
                                </span>
                                <span className="ml-2 text-slate-400">
                                  {formatQuantidades(item.quantidades, i18n.language)}
                                </span>
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      )}

      {/* ── Filtros ───────────────────────────────────────────────────────────── */}
      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('procura.filtros.estado')}>
            {(['', ...ESTADOS_PROCURA] as const).map((opcao) => (
              <button
                key={opcao || 'todos'}
                type="button"
                aria-pressed={estado === opcao}
                onClick={() => setEstado(opcao)}
                className={cn(
                  'rounded-full border px-3 py-1 text-xs font-semibold transition-colors',
                  estado === opcao
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50',
                )}
              >
                {opcao ? t(`procura.estado.${opcao}`) : t('procura.filtros.todos_estados')}
              </button>
            ))}
          </div>

          {temFiltros && (
            <button
              type="button"
              onClick={limparFiltros}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900"
            >
              <RotateCcw size={12} />
              {t('procura.filtros.limpar')}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative sm:col-span-2">
            <Search
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={pesquisa}
              onChange={(e) => setPesquisa(e.target.value)}
              placeholder={t('procura.filtros.pesquisar')}
              aria-label={t('procura.filtros.pesquisar')}
              className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>

          <select
            value={lojaId}
            onChange={(e) => setLojaId(e.target.value)}
            aria-label={t('procura.filtros.loja')}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-900"
          >
            <option value="">{t('procura.filtros.todas_lojas')}</option>
            {lojas.map((l) => (
              <option key={l.id} value={l.id}>
                {l.nome}
              </option>
            ))}
          </select>

          <select
            value={causaId}
            onChange={(e) => setCausaId(e.target.value)}
            aria-label={t('procura.filtros.causa')}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-900"
          >
            <option value="">{t('procura.filtros.todas_causas')}</option>
            {causas.map((c) => (
              <option key={c.id} value={c.id}>
                {nomeDoMotivo(c, t)}
                {!c.activo ? ` (${t('motivos.desactivado')})` : ''}
              </option>
            ))}
          </select>

          <select
            value={canal}
            onChange={(e) => setCanal(e.target.value as CanalComercial | '')}
            aria-label={t('procura.filtros.canal')}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-900"
          >
            <option value="">{t('procura.filtros.todos_canais')}</option>
            {CANAIS_COMERCIAIS.map((c) => (
              <option key={c} value={c}>
                {t(`clientes.canal_comercial.${c}`)}
              </option>
            ))}
          </select>

          <div className="grid grid-cols-2 gap-1.5">
            <input
              type="date"
              value={desde}
              onChange={(e) => setDesde(e.target.value)}
              aria-label={t('procura.filtros.desde')}
              title={t('procura.filtros.desde')}
              className={cn(
                'min-w-0 rounded-lg border bg-white px-2 py-2 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-900',
                datasInvalidas ? 'border-rose-400' : 'border-slate-200',
              )}
            />
            <input
              type="date"
              value={ate}
              onChange={(e) => setAte(e.target.value)}
              aria-label={t('procura.filtros.ate')}
              title={t('procura.filtros.ate')}
              className={cn(
                'min-w-0 rounded-lg border bg-white px-2 py-2 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-900',
                datasInvalidas ? 'border-rose-400' : 'border-slate-200',
              )}
            />
          </div>
        </div>

        {datasInvalidas && (
          <p role="alert" className="text-xs text-rose-600">
            {t('procura.filtros.periodo_invalido')}
          </p>
        )}
      </section>

      {/* ── Lista de pedidos ──────────────────────────────────────────────────── */}
      {datasInvalidas ? null : aCarregarLista ? (
        <div className="flex h-36 items-center justify-center">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-900 border-t-transparent" />
        </div>
      ) : erroLista ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-rose-200 bg-rose-50 py-10 text-center">
          <AlertTriangle size={24} className="text-rose-600" />
          <p className="text-sm text-rose-700">{t('procura.erro_carregar')}</p>
          <button
            type="button"
            onClick={() => recarregarLista()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50"
          >
            <RefreshCw size={13} />
            {t('compras_online.tentar_outra_vez')}
          </button>
        </div>
      ) : pedidos.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-white py-14 text-center">
          <ClipboardList size={34} strokeWidth={1.2} className="text-slate-300" />
          <p className="text-sm font-medium text-slate-600">
            {temFiltros ? t('procura.vazio_filtros') : t('procura.vazio')}
          </p>
          {!temFiltros && <p className="max-w-md text-xs text-slate-400">{t('procura.vazio_ajuda')}</p>}
        </div>
      ) : (
        <>
          {/* ── Cartões em telemóvel ───────────────────────────────────────── */}
          <div className="space-y-2.5 sm:hidden">
            {pedidos.map((p) => (
              <article
                key={p.id}
                className="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900">{p.nomeProduto}</p>
                    <p className="text-xs text-slate-500">
                      {formatQuantidade(p.quantidade, i18n.language)} {p.unidade} · {p.loja.nome} ·{' '}
                      {t(`clientes.canal_comercial.${p.canal}`)}
                    </p>
                  </div>
                  <BadgeEstado estado={p.estado} />
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <BadgeDisponibilidade
                    estado={p.disponibilidade.estado}
                    stock={p.disponibilidade.stock}
                    unidade={p.produto?.unidadeMedida ?? p.unidade}
                  />
                  {p.causa && (
                    <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] text-slate-600">
                      {nomeDoMotivo(p.causa, t)}
                    </span>
                  )}
                  {p.avisarQuandoDisponivel && (
                    <span className="inline-flex items-center gap-1 rounded border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700">
                      <Bell size={11} /> {t('procura.avisar_curto')}
                    </span>
                  )}
                </div>

                {p.observacao && <p className="text-xs text-slate-500">{p.observacao}</p>}

                {p.duplicadoDe && (
                  <p className="text-xs text-slate-500">
                    {t('procura.duplicado_de', {
                      artigo: p.duplicadoDe.nomeProduto,
                      data: formatData(p.duplicadoDe.createdAt),
                    })}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs">
                  <div className="min-w-0 text-slate-500">
                    {p.cliente ? (
                      <button
                        type="button"
                        onClick={() => onVerCliente(p.cliente!.id)}
                        className="font-medium text-blue-600 hover:underline"
                      >
                        {nomeDeExibicao(p.cliente)}
                      </button>
                    ) : (
                      <span className="text-slate-400">{t('procura.anonimo')}</span>
                    )}
                    <span className="block text-[11px] text-slate-400">
                      {formatDataHora(p.createdAt)}
                      {p.operador ? ` · ${p.operador.nome}` : ''}
                    </span>
                  </div>

                  {podeEditar && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setAAssociarCliente(p)}
                        className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        {p.cliente ? t('procura.trocar_cliente') : t('procura.associar_cliente')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setAAlterarEstado(p)}
                        className="rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
                      >
                        {t('procura.mudar_estado')}
                      </button>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>

          {/* ── Tabela em ecrãs sm+ ────────────────────────────────────────── */}
          <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white sm:block">
            <TableScroll>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50">
                    {[
                      t('procura.col_artigo'),
                      t('procura.col_qtd'),
                      t('procura.col_disponibilidade'),
                      t('procura.col_loja_canal'),
                      t('procura.col_causa'),
                      t('procura.col_estado'),
                      t('procura.col_cliente'),
                      t('procura.col_data'),
                      ...(podeEditar ? [''] : []),
                    ].map((h, i) => (
                      <th
                        key={i}
                        className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {pedidos.map((p) => (
                    <tr
                      key={p.id}
                      className="border-b border-slate-50 last:border-0 hover:bg-slate-50/70"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          {p.produto && (
                            <span title={t('procura.no_catalogo')}>
                              <Link2 size={13} className="shrink-0 text-emerald-600" />
                            </span>
                          )}
                          <span className="font-semibold text-slate-900">{p.nomeProduto}</span>
                        </div>
                        {p.observacao && (
                          <p className="mt-0.5 max-w-xs truncate text-xs text-slate-500">
                            {p.observacao}
                          </p>
                        )}
                        {p.duplicadoDe && (
                          <p className="mt-0.5 text-xs text-slate-400">
                            {t('procura.duplicado_de', {
                              artigo: p.duplicadoDe.nomeProduto,
                              data: formatData(p.duplicadoDe.createdAt),
                            })}
                          </p>
                        )}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 font-medium tabular-nums text-slate-800">
                        {formatQuantidade(p.quantidade, i18n.language)} {p.unidade}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3">
                        <BadgeDisponibilidade
                          estado={p.disponibilidade.estado}
                          stock={p.disponibilidade.stock}
                          unidade={p.produto?.unidadeMedida ?? p.unidade}
                        />
                        {p.stockObservado !== null && (
                          <span className="mt-0.5 block text-[11px] text-slate-400">
                            {t('procura.no_registo', {
                              stock: formatQuantidade(p.stockObservado, i18n.language),
                            })}
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3 text-xs text-slate-600">
                        <span className="font-medium text-slate-800">{p.loja.nome}</span>
                        <span className="block text-slate-400">
                          {t(`clientes.canal_comercial.${p.canal}`)}
                        </span>
                      </td>

                      <td className="px-4 py-3 text-xs text-slate-600">
                        {p.causa ? nomeDoMotivo(p.causa, t) : '—'}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3">
                        <BadgeEstado estado={p.estado} />
                        {p.resolvidoPor && p.resolvidoEm && (
                          <span className="mt-0.5 block text-[11px] text-slate-400">
                            {p.resolvidoPor.nome} · {formatData(p.resolvidoEm)}
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3 text-xs">
                        {p.cliente ? (
                          <div className="space-y-0.5">
                            <button
                              type="button"
                              onClick={() => onVerCliente(p.cliente!.id)}
                              className="font-medium text-blue-600 hover:underline"
                            >
                              {nomeDeExibicao(p.cliente)}
                            </button>
                            {p.avisarQuandoDisponivel && (
                              <span className="flex items-center gap-1 text-[11px] text-blue-700">
                                <Bell size={11} /> {t('procura.avisar_curto')}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-400">{t('procura.anonimo')}</span>
                        )}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-400">
                        <span>{formatDataHora(p.createdAt)}</span>
                        {p.operador && <span className="block">{p.operador.nome}</span>}
                      </td>

                      {podeEditar && (
                        <td className="whitespace-nowrap px-4 py-3">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => setAAssociarCliente(p)}
                              title={
                                p.cliente
                                  ? t('procura.trocar_cliente')
                                  : t('procura.associar_cliente')
                              }
                              aria-label={
                                p.cliente
                                  ? t('procura.trocar_cliente')
                                  : t('procura.associar_cliente')
                              }
                              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                            >
                              <UserPlus size={15} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setAAlterarEstado(p)}
                              className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                            >
                              {t('procura.mudar_estado')}
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableScroll>
          </div>

          {/* ── Paginação ──────────────────────────────────────────────────── */}
          {lastPage > 1 && (
            <div className="flex items-center justify-between border-t border-slate-200 pt-4">
              <p className="text-sm text-slate-500">
                {t('procura.paginacao', { page, lastPage, total })}
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                  aria-label={t('procura.pagina_anterior')}
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(lastPage, p + 1))}
                  disabled={page === lastPage}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                  aria-label={t('procura.pagina_seguinte')}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {mostrarRegistar && (
        <RegistarProcuraModal
          lojaInicialId={lojaId || undefined}
          onClose={() => setMostrarRegistar(false)}
        />
      )}

      {aAlterarEstado && (
        <AlterarEstadoProcuraModal
          pedido={aAlterarEstado}
          onClose={() => setAAlterarEstado(null)}
        />
      )}

      {aAssociarCliente && (
        <AssociarClienteProcuraModal
          pedido={aAssociarCliente}
          onClose={() => setAAssociarCliente(null)}
        />
      )}
    </div>
  );
}

function BadgeEstado({ estado }: { estado: EstadoProcura }) {
  const { t } = useTranslation('crm');
  return (
    <span
      className={cn(
        'inline-block rounded-full border px-2 py-0.5 text-[11px] font-semibold',
        ESTILO_ESTADO[estado],
      )}
    >
      {t(`procura.estado.${estado}`)}
    </span>
  );
}

function BadgeDisponibilidade({
  estado,
  stock,
  unidade,
}: {
  estado: DisponibilidadeEstado;
  stock: number | null;
  unidade: string;
}) {
  const { t, i18n } = useTranslation('crm');
  const Icon =
    estado === 'DISPONIVEL' ? PackageCheck : estado === 'SEM_STOCK' ? PackageX : HelpCircle;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-medium',
        ESTILO_DISPONIBILIDADE[estado],
      )}
    >
      <Icon size={12} />
      {t(`procura.disponibilidade.${estado}`)}
      {stock !== null && (
        <span className="tabular-nums opacity-80">
          ({formatQuantidade(stock, i18n.language)} {unidade})
        </span>
      )}
    </span>
  );
}
