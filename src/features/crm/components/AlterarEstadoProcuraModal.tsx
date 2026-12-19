import { useState, type FormEvent } from 'react';
import { AlertTriangle, Check, Loader2, Search, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import type { EstadoProcura } from '@/features/pedidos-cliente/api/pedidosCliente.api';
import { useDebounce } from '@/shared/hooks';
import { cn, formatData, mensagemDeErro, nomeDeExibicao } from '@/shared/utils';
import type { PedidoProcura } from '../api/procura.api';
import {
  ESTADOS_PROCURA,
  detalheErroApi,
  eConflitoDeVersao,
  formatQuantidade,
  precisaDeCausaParaPerdido,
} from '../domain/procura';
import { nomeDoMotivo } from '../domain/motivos';
import { useMotivosCrm } from '../hooks/useMotivos';
import { useAlterarEstadoProcura, useListaProcura } from '../hooks/useProcura';

interface OriginalEscolhido {
  id: string;
  nomeProduto: string;
  createdAt: string;
  lojaNome?: string;
}

interface Props {
  pedido: PedidoProcura;
  onClose: () => void;
}

/**
 * Mudar o estado de um pedido de procura (`PATCH /crm/procura/:id`):
 * - `PERDIDO` exige causa (pré-preenchida com a actual do pedido, se houver);
 * - `DUPLICADO` exige o pedido original (exclui o próprio e duplicados);
 * - `ABERTO` reabre o pedido, limpando a resolução e o vínculo de duplicado;
 * - 409 `crm.conflito_versao` avisa e refresca a lista para não sobrescrever edições concorrentes.
 */
export function AlterarEstadoProcuraModal({ pedido, onClose }: Props) {
  const { t, i18n } = useTranslation('crm');
  const queryClient = useQueryClient();

  const [estado, setEstado] = useState<EstadoProcura>(pedido.estado);
  // Vazio mantém a causa actual do pedido (mesmo que tenha sido desactivada depois).
  const [causaId, setCausaId] = useState('');
  const [original, setOriginal] = useState<OriginalEscolhido | null>(
    pedido.duplicadoDe
      ? {
          id: pedido.duplicadoDe.id,
          nomeProduto: pedido.duplicadoDe.nomeProduto,
          createdAt: pedido.duplicadoDe.createdAt,
        }
      : null,
  );
  const [pesquisaOriginal, setPesquisaOriginal] = useState(pedido.nomeProduto);
  const [erroCausa, setErroCausa] = useState<string | null>(null);
  const [erroOriginal, setErroOriginal] = useState<string | null>(null);
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [conflitoVersao, setConflitoVersao] = useState(false);

  const { data: causas = [] } = useMotivosCrm({ tipo: 'PROCURA' });
  const alterar = useAlterarEstadoProcura({ avisarErros: false });

  const termoOriginal = useDebounce(pesquisaOriginal.trim(), 250);
  const { data: listaCandidatos, isFetching: aProcurarOriginais } = useListaProcura(
    { pesquisa: termoOriginal || undefined, limit: 15 },
    estado === 'DUPLICADO' && !original,
  );
  const candidatosOriginal = (listaCandidatos?.data ?? []).filter(
    (item) => item.id !== pedido.id && item.estado !== 'DUPLICADO',
  );

  const submeter = (e: FormEvent) => {
    e.preventDefault();
    setErroCausa(null);
    setErroOriginal(null);
    setErroGeral(null);

    if (precisaDeCausaParaPerdido(estado, pedido.causa?.id, causaId)) {
      setErroCausa(t('procura.estado_modal.causa_obrigatoria'));
      return;
    }
    if (estado === 'DUPLICADO' && !original) {
      setErroOriginal(t('procura.estado_modal.original_obrigatorio'));
      return;
    }

    alterar
      .mutateAsync({
        id: pedido.id,
        dto: {
          estado,
          versao: pedido.versao,
          // Só envia `causaId` quando a pessoa escolheu explicitamente uma causa activa.
          ...(causaId ? { causaId } : {}),
          ...(estado === 'DUPLICADO' && original ? { duplicadoDeId: original.id } : {}),
        },
      })
      .then(onClose)
      .catch((erro: unknown) => {
        if (eConflitoDeVersao(erro)) {
          setConflitoVersao(true);
          queryClient.invalidateQueries({ queryKey: ['crm-procura'] });
          return;
        }
        const msg = mensagemDeErro(erro, t('procura.erro_estado'));
        const { campo } = detalheErroApi(erro);
        if (campo === 'causaId') setErroCausa(msg);
        else if (campo === 'duplicadoDeId') setErroOriginal(msg);
        else setErroGeral(msg);
      });
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-black/60 p-4 pt-[6vh] backdrop-blur-sm">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
        <header className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="min-w-0">
            <h2 className="text-base font-bold text-slate-900">{t('procura.estado_modal.titulo')}</h2>
            <p className="truncate text-xs text-slate-500">
              {pedido.nomeProduto} · {formatQuantidade(pedido.quantidade, i18n.language)}{' '}
              {pedido.unidade} · {pedido.loja.nome}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
            aria-label={t('comum.cancelar')}
          >
            <X size={18} />
          </button>
        </header>

        <form onSubmit={submeter} className="space-y-4 p-5" noValidate>
          {conflitoVersao && (
            <div
              role="alert"
              className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900"
            >
              <p className="flex items-center gap-1.5 font-semibold">
                <AlertTriangle size={14} className="shrink-0" />
                {t('procura.conflito_titulo')}
              </p>
              <p className="mt-1 text-amber-800">{t('procura.conflito_texto')}</p>
            </div>
          )}

          <div>
            <p className="mb-2 text-sm font-medium text-slate-700">
              {t('procura.estado_modal.novo_estado')}
            </p>
            <div className="grid grid-cols-2 gap-2">
              {ESTADOS_PROCURA.map((opcao) => {
                const activo = estado === opcao;
                return (
                  <button
                    key={opcao}
                    type="button"
                    onClick={() => {
                      setEstado(opcao);
                      setErroCausa(null);
                      setErroOriginal(null);
                      setErroGeral(null);
                    }}
                    className={cn(
                      'flex items-center justify-between rounded-xl border px-3 py-2.5 text-left text-sm font-medium transition-colors',
                      activo
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50',
                    )}
                  >
                    <span>{t(`procura.estado.${opcao}`)}</span>
                    {activo && <Check size={15} />}
                  </button>
                );
              })}
            </div>
            {estado === 'ABERTO' && pedido.estado !== 'ABERTO' && (
              <p className="mt-2 text-xs text-slate-500">{t('procura.estado_modal.ajuda_reabrir')}</p>
            )}
          </div>

          {estado !== 'DUPLICADO' && (
            <div>
              <label
                htmlFor="procura-estado-causa"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                {estado === 'PERDIDO'
                  ? t('procura.estado_modal.causa_obrigatoria_rotulo')
                  : t('procura.form.causa')}
              </label>
              <select
                id="procura-estado-causa"
                value={causaId}
                onChange={(e) => {
                  setCausaId(e.target.value);
                  setErroCausa(null);
                }}
                className={cn(
                  'w-full rounded-lg border bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600',
                  erroCausa ? 'border-rose-400' : 'border-slate-300',
                )}
              >
                <option value="">
                  {pedido.causa
                    ? t('procura.estado_modal.manter_causa', {
                        causa: nomeDoMotivo(pedido.causa, t),
                      })
                    : t('procura.estado_modal.escolher_causa')}
                </option>
                {causas.map((c) => (
                  <option key={c.id} value={c.id}>
                    {nomeDoMotivo(c, t)}
                  </option>
                ))}
              </select>
              {erroCausa && <p className="mt-1 text-xs text-rose-600">{erroCausa}</p>}
            </div>
          )}

          {estado === 'DUPLICADO' && (
            <div>
              <label
                htmlFor="procura-original-pesquisa"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                {t('procura.estado_modal.original_rotulo')}
              </label>
              <p className="mb-2 text-xs text-slate-500">
                {t('procura.estado_modal.original_ajuda')}
              </p>

              {original ? (
                <div className="flex items-center justify-between gap-2 rounded-lg border border-blue-200 bg-blue-50/70 px-3 py-2 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-slate-900">{original.nomeProduto}</p>
                    <p className="text-xs text-slate-500">
                      {formatData(original.createdAt)}
                      {original.lojaNome ? ` · ${original.lojaNome}` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setOriginal(null);
                      setErroOriginal(null);
                    }}
                    className="shrink-0 text-xs font-medium text-blue-600 hover:underline"
                  >
                    {t('fusao.trocar')}
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="relative">
                    <Search
                      size={14}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      id="procura-original-pesquisa"
                      value={pesquisaOriginal}
                      onChange={(e) => setPesquisaOriginal(e.target.value)}
                      placeholder={t('procura.estado_modal.pesquisar_original')}
                      className={cn(
                        'w-full rounded-lg border py-2 pl-8 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600',
                        erroOriginal ? 'border-rose-400' : 'border-slate-300',
                      )}
                    />
                  </div>

                  <div className="max-h-48 overflow-y-auto rounded-lg border border-slate-200 divide-y divide-slate-100">
                    {aProcurarOriginais ? (
                      <div className="flex items-center justify-center gap-2 py-4 text-xs text-slate-400">
                        <Loader2 size={14} className="animate-spin" />
                        {t('procura.a_procurar')}
                      </div>
                    ) : candidatosOriginal.length === 0 ? (
                      <p className="px-3 py-4 text-center text-xs text-slate-400">
                        {t('procura.estado_modal.nenhum_original')}
                      </p>
                    ) : (
                      candidatosOriginal.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setOriginal({
                              id: item.id,
                              nomeProduto: item.nomeProduto,
                              createdAt: item.createdAt,
                              lojaNome: item.loja.nome,
                            });
                            setErroOriginal(null);
                          }}
                          className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-xs hover:bg-slate-50"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-medium text-slate-800">
                              {item.nomeProduto}
                            </p>
                            <p className="truncate text-slate-500">
                              {formatQuantidade(item.quantidade, i18n.language)} {item.unidade} ·{' '}
                              {item.loja.nome} ·{' '}
                              {item.cliente ? nomeDeExibicao(item.cliente) : t('procura.anonimo')}
                            </p>
                          </div>
                          <span className="shrink-0 text-[11px] text-slate-400">
                            {formatData(item.createdAt)}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
              {erroOriginal && <p className="mt-1 text-xs text-rose-600">{erroOriginal}</p>}
            </div>
          )}

          {erroGeral && (
            <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {erroGeral}
            </p>
          )}

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              {conflitoVersao ? t('procura.fechar_actualizar') : t('comum.cancelar')}
            </button>
            {!conflitoVersao && (
              <button
                type="submit"
                disabled={alterar.isPending}
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
              >
                {alterar.isPending && <Loader2 size={14} className="animate-spin" />}
                {alterar.isPending ? t('comum.a_guardar') : t('comum.guardar')}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
