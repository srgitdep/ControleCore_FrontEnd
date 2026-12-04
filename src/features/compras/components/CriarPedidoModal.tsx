import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { X, Loader2, Plus, Trash2, ShoppingBag, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { purchasesApi } from '../api/purchases.api';
import { suppliersApi } from '@/features/fornecedores';
import { catalogApi } from '@/features/produtos';
import { useDebounce } from '@/shared/hooks';
import { cn, formatMoeda, mensagemDeErro } from '@/shared/utils';
import { TableScroll } from '@/shared/ui';
import { ComparacaoFornecedores } from './ComparacaoFornecedores';
import { ProdutosEmFaltaPainel } from './ProdutosEmFaltaPainel';
import type { LinhaDePedido } from '../domain/reposicao';
import { podeComprarAoEstado } from '../domain/comparacao';

/**
 * Quantos produtos a lista mostra de uma vez.
 *
 * Alto o suficiente para que um catálogo pequeno apareça inteiro — que é o caso comum —
 * e baixo o suficiente para não trazer milhares de linhas para dentro de um dropdown.
 */
const LIMITE_CATALOGO = 50;

/** Uma linha em construção. `nome` é só para mostrar. */
type Linha = LinhaDePedido;

/**
 * Criação de um pedido de compra.
 *
 * ## Porque não existia
 *
 * O botão «Novo Pedido» estava no ecrã desde o início mas **não tinha `onClick`** — e
 * `purchasesApi.createOrder` nunca era chamado em nenhum ponto do frontend. Criar um
 * pedido só era possível pela Mayra (que o fazia sem validações) ou directamente pela
 * API.
 *
 * ## A data prevista tem aviso próprio
 *
 * É opcional no backend, mas sem ela não há forma de medir a pontualidade do
 * fornecedor — a comparação é `dataRececao` contra `dataPrevista`. Deixá-la vazia
 * significa aceitar não saber, e vale a pena dizê-lo em vez de a esconder.
 */
export function CriarPedidoModal({
  linhasIniciais,
  fornecedorIdInicial,
  onClose,
  onCreated,
}: {
  /** Linhas pré-preenchidas, tipicamente vindas da sugestão de compras. */
  linhasIniciais?: Linha[];
  fornecedorIdInicial?: string;
  onClose: () => void;
  onCreated: () => void;
}) {
  const { t } = useTranslation('compras');
  const [fornecedorId, setFornecedorId] = useState(fornecedorIdInicial ?? '');
  const [dataPrevista, setDataPrevista] = useState('');
  const [observacoes, setObservacoes] = useState('');
  const [linhas, setLinhas] = useState<Linha[]>(linhasIniciais ?? []);
  const [isSaving, setIsSaving] = useState(false);

  const [pesquisa, setPesquisa] = useState('');
  const [listaAberta, setListaAberta] = useState(false);
  // `useDebounce` devolve o valor, não um par: com destructuring de array sobre uma
  // string, isto ficava com o primeiro carácter — e `undefined` quando vazia, que era
  // o que rebentava em `.trim()` ao abrir o modal.
  const pesquisaAdiada = useDebounce(pesquisa, 350);

  const { data: fornecedores = [] } = useQuery({
    queryKey: ['fornecedores'],
    queryFn: () => suppliersApi.getSuppliers(),
  });

  const termo = pesquisaAdiada.trim();

  // ─── A lista abre com o catálogo, não à espera que se adivinhe ──────────────
  //
  // Antes só procurava a partir de dois caracteres, e sem termo não mostrava nada. Quem
  // abre o modal não sabe necessariamente o nome exacto do que quer comprar — e obrigar
  // a adivinhar torna impossível descobrir o que existe.
  //
  // Agora abre com os primeiros `LIMITE_CATALOGO` produtos da empresa e a escrita passa
  // a filtrar essa lista em vez de a fazer nascer. O limite existe porque um catálogo
  // grande não cabe num dropdown nem vale a pena trazer inteiro; quando é excedido, o
  // rodapé diz quantos ficaram de fora e que escrever os alcança.
  const { data: produtosEncontrados, isLoading: aCarregarProdutos } = useQuery({
    queryKey: ['products', { search: termo, page: 1, limit: LIMITE_CATALOGO }],
    queryFn: () => catalogApi.getProducts({ search: termo, page: 1, limit: LIMITE_CATALOGO }),
    // Sem isto a lista pisca a vazio entre teclas, porque cada termo é uma chave nova.
    placeholderData: (anterior) => anterior,
  });

  const produtos = produtosEncontrados?.data ?? [];
  const totalNoCatalogo = produtosEncontrados?.total ?? 0;
  const escondidos = Math.max(0, totalNoCatalogo - produtos.length);

  // **Todos** os fornecedores da empresa, e não só os activos (plano §4.11, D1): quem não aparece parece não existir.
  // Os que não se podem comprar (suspenso, bloqueado, em análise…) ficam desactivados e com o motivo — o backend
  // recusa a emissão na mesma. Preferenciais primeiro, depois os compráveis, por nome.
  const fornecedoresOrdenados = [...fornecedores].sort((a, b) => {
    const rank = (f: typeof a) => (f.estadoRelacao === 'PREFERENCIAL' ? 0 : podeComprarAoEstado(f.estadoRelacao, f.isActive) ? 1 : 2);
    return rank(a) - rank(b) || a.nome.localeCompare(b.nome);
  });
  const linhasParaComparar = linhas.map((l) => ({ produtoId: l.produtoId, quantidade: l.quantidade }));
  const nomesDosProdutos = Object.fromEntries(linhas.map((l) => [l.produtoId, l.nome]));

  const total = linhas.reduce((soma, l) => soma + l.quantidade * l.custoUnitario, 0);

  const acrescentar = (produto: { id: string; nome: string; precoCusto?: number }) => {
    if (linhas.some((l) => l.produtoId === produto.id)) {
      // O backend recusa o pedido inteiro com produtos repetidos; dizê-lo aqui evita a
      // ida ao servidor e identifica qual é.
      return toast.error(t('pedido.erro_ja_no_pedido', { nome: produto.nome }));
    }

    setLinhas((antes) => [
      ...antes,
      {
        produtoId: produto.id,
        nome: produto.nome,
        quantidade: 1,
        custoUnitario: produto.precoCusto ?? 0,
      },
    ]);
    setPesquisa('');
    // A lista fica aberta de propósito: quem acrescenta um produto costuma acrescentar
    // outro a seguir, e fechá-la obrigaria a clicar no campo outra vez a cada linha.
  };

  /**
   * Acrescenta as linhas vindas do painel de produtos em falta, saltando as que já estão no
   * pedido — com «acrescentar todos», recusar o lote inteiro por causa de uma repetida seria
   * pior do que ignorá-la.
   */
  const acrescentarDaReposicao = (novas: Linha[]) => {
    setLinhas((antes) => {
      const ids = new Set(antes.map((l) => l.produtoId));
      return [...antes, ...novas.filter((l) => !ids.has(l.produtoId))];
    });
  };

  const actualizar = (produtoId: string, campo: 'quantidade' | 'custoUnitario', valor: number) => {
    setLinhas((antes) =>
      antes.map((l) => (l.produtoId === produtoId ? { ...l, [campo]: valor } : l)),
    );
  };

  const guardar = async () => {
    if (!fornecedorId) return toast.error(t('pedido.erro_fornecedor'));
    if (linhas.length === 0) return toast.error(t('pedido.erro_sem_produtos'));

    const invalida = linhas.find((l) => !(l.quantidade > 0));
    if (invalida) return toast.error(t('pedido.erro_quantidade', { nome: invalida.nome }));

    setIsSaving(true);
    try {
      await purchasesApi.createOrder({
        fornecedorId,
        dataPrevista: dataPrevista || undefined,
        observacoes: observacoes.trim() || undefined,
        itens: linhas.map((l) => ({
          produtoId: l.produtoId,
          quantidade: l.quantidade,
          custoUnitario: l.custoUnitario,
          taxaIva: 0,
          desconto: 0,
        })),
      });

      toast.success(t('pedido.toast_criado'));
      onCreated();
      onClose();
    } catch (error: any) {
      toast.error(mensagemDeErro(error, t('pedido.erro_criar')));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-indigo-100 p-2">
              <ShoppingBag className="h-5 w-5 text-indigo-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800">{t('pedido.titulo')}</h2>
              <p className="text-sm text-slate-500">
                {t('pedido.subtitulo')}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label={t('pedido.fechar')}
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          {/* ── Fornecedor e data ────────────────────────────────────────── */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                {t('pedido.fornecedor')} <span className="text-rose-500">*</span>
              </label>
              <select
                value={fornecedorId}
                onChange={(e) => setFornecedorId(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
              >
                <option value="">{t('pedido.escolher')}</option>
                {fornecedoresOrdenados.map((f) => {
                  const compravel = podeComprarAoEstado(f.estadoRelacao, f.isActive);
                  return (
                    <option key={f.id} value={f.id} disabled={!compravel}>
                      {f.nome}
                      {f.estadoRelacao === 'PREFERENCIAL' ? ` ★ ${t('pedido.preferencial')}` : ''}
                      {!compravel && f.estadoRelacao ? ` — ${t(`comparacao.estado.${f.estadoRelacao as 'SUSPENSO'}`)}` : ''}
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                {t('pedido.data_entrega')}
              </label>
              <input
                type="date"
                value={dataPrevista}
                onChange={(e) => setDataPrevista(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
              />
              {!dataPrevista && (
                <p className="mt-1 text-xs text-amber-600">
                  {t('pedido.sem_data')}
                </p>
              )}
            </div>
          </div>

          {/* ── Produtos em falta / stock baixo ─────────────────────────── */}
          <ProdutosEmFaltaPainel
            fornecedorId={fornecedorId}
            idsNoPedido={new Set(linhas.map((l) => l.produtoId))}
            aoAcrescentar={acrescentarDaReposicao}
          />

          {/* ── Produtos ─────────────────────────────────────────────────── */}
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">{t('pedido.produtos')}</label>
            {/*
              O `onBlur` está no contentor e não no input: fecha a lista quando o foco sai
              para fora dela, e deixa-a aberta quando passa para um dos botões lá dentro —
              que é o que um `onBlur` no próprio input não distingue, fechando a lista
              antes de o clique chegar a registar.
            */}
            <div
              className="relative"
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setListaAberta(false);
              }}
            >
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={pesquisa}
                onChange={(e) => setPesquisa(e.target.value)}
                onFocus={() => setListaAberta(true)}
                placeholder={t('pedido.pesquisa_placeholder')}
                className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm focus:ring-2 focus:ring-blue-500"
              />

              {listaAberta && (
                <div className="absolute z-10 mt-1 w-full overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg">
                  {aCarregarProdutos && produtos.length === 0 ? (
                    <p className="flex items-center gap-2 px-3 py-3 text-sm text-slate-500">
                      <Loader2 size={14} className="animate-spin" />
                      {t('pedido.a_carregar_produtos')}
                    </p>
                  ) : produtos.length === 0 ? (
                    <p className="px-3 py-3 text-sm text-slate-500">
                      {termo
                        ? t('pedido.nenhum_encontrado', { termo })
                        : t('pedido.catalogo_vazio')}
                    </p>
                  ) : (
                    <>
                      <ul className="max-h-60 overflow-y-auto">
                        {produtos.map((p) => {
                          // Mostrar o que já está no pedido, em vez de o esconder: quem
                          // procura um produto que já acrescentou precisa de ver que ele
                          // está lá, senão parece ter desaparecido do catálogo.
                          const jaNoPedido = linhas.some((l) => l.produtoId === p.id);

                          return (
                            <li key={p.id}>
                              <button
                                type="button"
                                onClick={() => acrescentar(p)}
                                disabled={jaNoPedido}
                                className={cn(
                                  'flex w-full items-center justify-between px-3 py-2 text-left text-sm',
                                  jaNoPedido ? 'cursor-default bg-slate-50' : 'hover:bg-slate-50',
                                )}
                              >
                                <span className={jaNoPedido ? 'text-slate-400' : 'text-slate-800'}>
                                  {p.nome}
                                </span>
                                <span className="flex items-center gap-2 text-xs text-slate-500">
                                  {jaNoPedido ? (
                                    <span className="text-slate-400">{t('pedido.ja_no_pedido')}</span>
                                  ) : (
                                    <>
                                      {formatMoeda(p.precoCusto ?? 0)}
                                      <Plus size={13} className="text-blue-600" />
                                    </>
                                  )}
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>

                      {escondidos > 0 && (
                        <p className="border-t border-slate-100 bg-slate-50 px-3 py-2 text-xs text-slate-500">
                          {t('pedido.a_mostrar', {
                            mostrados: produtos.length,
                            total: totalNoCatalogo,
                            restantes: escondidos,
                          })}
                        </p>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>

            {linhas.length === 0 ? (
              <p className="mt-3 rounded-lg border border-dashed border-slate-200 px-4 py-8 text-center text-sm text-slate-500">
                {t('pedido.nenhum_no_pedido')}
              </p>
            ) : (
              <div className="mt-3 overflow-hidden rounded-lg border border-slate-200">
                <TableScroll>
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-3 py-2 font-medium">{t('pedido.col_produto')}</th>
                      <th className="w-28 px-3 py-2 font-medium">{t('pedido.col_quantidade')}</th>
                      <th className="w-32 px-3 py-2 font-medium">{t('pedido.col_custo_unit')}</th>
                      <th className="w-28 px-3 py-2 text-right font-medium">{t('pedido.col_total')}</th>
                      <th className="w-10 px-3 py-2" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {linhas.map((l) => (
                      <tr key={l.produtoId}>
                        <td className="px-3 py-2 font-medium text-slate-800">{l.nome}</td>
                        <td className="px-3 py-2">
                          <input
                            type="number"
                            min="0"
                            step="any"
                            value={l.quantidade}
                            onChange={(e) =>
                              actualizar(l.produtoId, 'quantidade', Number(e.target.value))
                            }
                            className={cn(
                              'w-full rounded border px-2 py-1 text-sm',
                              l.quantidade > 0 ? 'border-slate-200' : 'border-rose-300',
                            )}
                          />
                        </td>
                        <td className="px-3 py-2">
                          <input
                            type="number"
                            min="0"
                            step="any"
                            value={l.custoUnitario}
                            onChange={(e) =>
                              actualizar(l.produtoId, 'custoUnitario', Number(e.target.value))
                            }
                            className="w-full rounded border border-slate-200 px-2 py-1 text-sm"
                          />
                        </td>
                        <td className="px-3 py-2 text-right text-slate-700">
                          {formatMoeda(l.quantidade * l.custoUnitario)}
                        </td>
                        <td className="px-3 py-2">
                          <button
                            onClick={() =>
                              setLinhas((antes) => antes.filter((x) => x.produtoId !== l.produtoId))
                            }
                            className="p-1 text-slate-400 hover:text-rose-500"
                            title={t('pedido.remover_linha')}
                          >
                            <Trash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                </TableScroll>
              </div>
            )}
          </div>

          {/* ── Comparar fornecedores para estas linhas (plano §4.11) ──────── */}
          <ComparacaoFornecedores
            linhas={linhasParaComparar}
            nomes={nomesDosProdutos}
            fornecedorId={fornecedorId}
            aoUsar={setFornecedorId}
          />

          {/* ── Observações ──────────────────────────────────────────────── */}
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">{t('pedido.observacoes')}</label>
            <textarea
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
              rows={2}
              placeholder={t('pedido.observacoes_exemplo')}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50 px-6 py-3">
          <p className="text-sm text-slate-600">
            {t('pedido.n_linhas', { count: linhas.length })} ·{' '}
            <strong className="text-slate-900">{formatMoeda(total)}</strong>
          </p>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              {t('pedido.cancelar')}
            </button>
            <button
              onClick={guardar}
              disabled={isSaving || !fornecedorId || linhas.length === 0}
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {isSaving && <Loader2 size={16} className="animate-spin" />}
              {t('pedido.criar')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
