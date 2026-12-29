import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AvisoLegal } from '@/shared/ui/AvisoLegal';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { AlertTriangle, Banknote, Check, Loader2, ShieldCheck, Smartphone } from 'lucide-react';
import { cn, formatMoeda } from '@/shared/utils';
import { useCarrinhoStore, precoComIvaDoItem } from '../store/useCarrinhoStore';
import { useContaClienteStore } from '../store/useContaClienteStore';
import { useCriarPedido } from '../hooks/usePedidosCommerce';
import { useLojasCommerce } from '../hooks/useCatalogoCommerce';
import { useCotacaoEntrega, useEnderecos } from '../hooks/useEntrega';
import { usePartilhaDados } from '../hooks/usePartilhaDados';
import { registarProcura } from '../telemetria';
import { SeleccaoEntrega } from '../components/SeleccaoEntrega';
import { LojaTopo } from '../components/LojaTopo';
import { VoltarLink } from '../components/VoltarLink';
import { comoPrecoAlterado } from '../api/pedidos.api';
import type { MetodoPagamentoCommerce, PrecoAlteradoParametros, TipoEntregaPedido } from '../api/pedidos.api';

const METODOS: MetodoPagamentoCommerce[] = ['NUMERARIO', 'MPESA', 'EMOLA'];

const ICONE_METODO: Record<MetodoPagamentoCommerce, typeof Banknote> = {
  NUMERARIO: Banknote,
  MPESA: Smartphone,
  EMOLA: Smartphone,
};

/**
 * O checkout: confirma o método de pagamento e fecha o pedido.
 *
 * Paga-se sempre no levantamento (Docs/plano_compra_facil.md §4.1) — sem gateway na
 * v1. Este ecrã só regista a **intenção**; o funcionário cobra fisicamente quando o
 * cliente levanta.
 *
 * Mesmo esqueleto visual do carrinho (duas colunas, cartão de "Resumo do pedido"
 * fixo à direita) — é o passo seguinte do mesmo fluxo, e devia parecer o mesmo
 * ecrã a continuar, não outro produto. Método de pagamento como cartões
 * seleccionáveis (com ícone), em vez de uma lista de rádios em linha.
 */
export function CheckoutPage() {
  const { lojaId } = useParams<{ lojaId: string }>();
  const navegar = useNavigate();
  const { itens, lojaId: lojaDoCarrinho, getSubtotal, limpar } = useCarrinhoStore();
  const { autenticado, aCarregar } = useContaClienteStore();
  const criarPedido = useCriarPedido();
  const { t } = useTranslation('loja');

  const [metodoPagamento, setMetodoPagamento] = useState<MetodoPagamentoCommerce>('NUMERARIO');
  const [tipoEscolhido, setTipoEscolhido] = useState<TipoEntregaPedido>('LEVANTAMENTO');
  const [enderecoEscolhido, setEnderecoEscolhido] = useState<string | null>(null);
  // O preço mudou entre o carrinho e a confirmação (plano §4.16, D7-3): guarda o total novo
  // para o diálogo, e só se envia de novo com esse total como o `totalEsperado` aceite.
  const [precoAlterado, setPrecoAlterado] = useState<PrecoAlteradoParametros | null>(null);

  // «Entregar» só existe se a loja o oferece; uma loja sem entrega mostra o checkout de sempre.
  const lojas = useLojasCommerce();
  const entregaDisponivel = lojas.data?.find((l) => l.id === lojaId)?.entregaDisponivel ?? false;
  const tipo: TipoEntregaPedido = entregaDisponivel ? tipoEscolhido : 'LEVANTAMENTO';
  const aEntregar = tipo === 'ENTREGA';

  const enderecos = useEnderecos(autenticado && aEntregar);
  // A morada seleccionada, ou a padrão, ou a primeira — nunca uma que entretanto foi apagada.
  const listaEnderecos = enderecos.data ?? [];
  const enderecoId =
    listaEnderecos.find((e) => e.id === enderecoEscolhido)?.id ??
    listaEnderecos.find((e) => e.isPadrao)?.id ??
    listaEnderecos[0]?.id ??
    null;

  // Chegou ao checkout (uma vez por loja; autenticado, para não contar o redirecionamento para a entrada).
  useEffect(() => {
    if (lojaId && autenticado) registarProcura({ tipo: 'CHECKOUT_INICIADO', lojaId });
  }, [lojaId, autenticado]);

  const subtotal = getSubtotal();
  const cotacao = useCotacaoEntrega(lojaId, aEntregar ? enderecoId : null, subtotal);
  const taxa = aEntregar && cotacao.data?.disponivel ? cotacao.data.taxa : 0;

  // A conta é da pessoa e compra em qualquer loja. Na primeira compra numa empresa nova, a empresa
  // passa a receber o nome, telefone e e-mail dela — por isso o checkout pede que aceite. Se a
  // consulta falhar não bloqueia o botão: o servidor volta a exigir a aceitação e diz porquê.
  const partilha = usePartilhaDados(lojaId);
  const [aceitaPartilha, setAceitaPartilha] = useState(false);
  const precisaAceitar = partilha.data?.necessaria === true;
  const faltaAceitar = precisaAceitar && !aceitaPartilha;

  const podeConfirmar =
    (!aEntregar || (!!enderecoId && cotacao.data?.disponivel === true)) && !faltaAceitar && !partilha.isLoading;

  if (!lojaId) return null;

  if (aCarregar) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 size={22} className="animate-spin text-slate-400" />
      </div>
    );
  }

  if (!autenticado) {
    return <Navigate to={`/loja/${lojaId}/entrar`} state={{ de: `/loja/${lojaId}/checkout` }} replace />;
  }

  if (itens.length === 0 || lojaDoCarrinho !== lojaId) {
    return <Navigate to={`/loja/${lojaId}/carrinho`} replace />;
  }

  const totalDoCarrinho = subtotal + taxa;

  const confirmar = (totalAceite?: number) => {
    criarPedido.mutate(
      {
        lojaId,
        itens: itens.map((i) => ({ produtoId: i.produtoId, quantidade: i.quantidade })),
        metodoPagamento,
        ...(aEntregar && enderecoId ? { tipoEntrega: 'ENTREGA' as const, enderecoId } : {}),
        ...(precisaAceitar ? { aceitaPartilhaDados: true } : {}),
        totalEsperado: totalAceite ?? totalDoCarrinho,
      },
      {
        onSuccess: (pedido) => {
          limpar();
          navegar(`/loja/${lojaId}/pedidos/${pedido.id}`, { replace: true });
        },
        onError: (erro) => {
          const alterado = comoPrecoAlterado(erro);
          if (alterado) setPrecoAlterado(alterado);
        },
      },
    );
  };

  const totalItens = itens.reduce((acc, i) => acc + i.quantidade, 0);

  return (
    <div className="min-h-screen bg-slate-50">
      <LojaTopo lojaId={lojaId} />

      <div className="cc-caixa max-w-5xl py-8">
        <VoltarLink to={`/loja/${lojaId}/carrinho`}>{t('navegacao.voltar_carrinho')}</VoltarLink>

        <h1 className="mb-6 text-2xl font-extrabold text-slate-900">{t('checkout.titulo')}</h1>

        <div className="grid gap-6 lg:grid-cols-3 lg:items-start">
          <div className="space-y-6 lg:col-span-2">
            {/* Itens do pedido */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                {t('artigos', { count: totalItens })}
              </h2>
              <ul className="mt-3 divide-y divide-slate-100">
                {itens.map((item) => (
                  <li key={item.produtoId} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                    <span className="text-slate-700">
                      <span className="font-semibold text-slate-900">{item.quantidade}×</span> {item.nome}
                    </span>
                    <span className="shrink-0 font-medium text-slate-900">
                      {formatMoeda(precoComIvaDoItem(item) * item.quantidade)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {entregaDisponivel && (
              <SeleccaoEntrega
                lojaId={lojaId}
                tipo={tipo}
                aoMudarTipo={setTipoEscolhido}
                enderecos={listaEnderecos}
                aCarregarEnderecos={enderecos.isLoading}
                enderecoId={enderecoId}
                aoEscolherEndereco={setEnderecoEscolhido}
                cotacao={cotacao.data}
                aCotar={cotacao.isLoading}
                erroCotacao={cotacao.isError}
              />
            )}

            {/* Método de pagamento */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                {aEntregar ? t('checkout.pagamento_na_entrega') : t('checkout.pagamento_no_levantamento')}
              </h2>

              <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
                {METODOS.map((metodo) => {
                  const Icone = ICONE_METODO[metodo];
                  const seleccionado = metodoPagamento === metodo;
                  return (
                    <label
                      key={metodo}
                      className={cn(
                        'relative flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 px-3 py-4 text-center transition-colors',
                        seleccionado ? 'border-blue-600 bg-blue-50/60' : 'border-slate-200 hover:border-slate-300',
                      )}
                    >
                      <input
                        type="radio"
                        name="metodoPagamento"
                        value={metodo}
                        checked={seleccionado}
                        onChange={() => setMetodoPagamento(metodo)}
                        className="sr-only"
                      />
                      {seleccionado && (
                        <span className="absolute right-2 top-2 flex h-4 w-4 items-center justify-center rounded-full bg-blue-600 text-white">
                          <Check size={10} />
                        </span>
                      )}
                      <Icone size={20} className={seleccionado ? 'text-blue-700' : 'text-slate-400'} />
                      <span className={cn('text-xs font-semibold', seleccionado ? 'text-blue-700' : 'text-slate-600')}>
                        {aEntregar ? t(`metodoPagamentoEntrega.${metodo}`) : t(`metodoPagamento.${metodo}`)}
                      </span>
                    </label>
                  );
                })}
              </div>

              <p className="mt-4 text-xs text-slate-400">
                {aEntregar ? t('checkout.nao_cobrado_agora_entrega') : t('checkout.nao_cobrado_agora')}
              </p>
            </div>

            {/* Primeira compra nesta empresa: a loja passa a receber os dados da pessoa */}
            {precisaAceitar && (
              <div className="rounded-2xl border border-blue-200 bg-blue-50/50 p-5">
                <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <ShieldCheck size={16} className="text-blue-600" />
                  {t('checkout.partilha_titulo')}
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  {t('checkout.partilha_texto', { empresa: partilha.data?.empresaNome })}
                </p>
                <label className="mt-3 flex cursor-pointer items-start gap-2.5 text-sm font-medium text-slate-800">
                  <input
                    type="checkbox"
                    checked={aceitaPartilha}
                    onChange={(e) => setAceitaPartilha(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300"
                  />
                  {t('checkout.partilha_aceito')}
                </label>
              </div>
            )}
          </div>

          {/* Resumo do pedido — o mesmo cartão do carrinho, o passo seguinte do mesmo fluxo */}
          <div className="lg:col-span-1">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-4">
              <h2 className="text-xs font-bold uppercase tracking-wide text-slate-500">{t('resumo.titulo')}</h2>

              <div className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>{t('artigos', { count: totalItens })}</span>
                  <span>{formatMoeda(subtotal)}</span>
                </div>
                {aEntregar && (
                  <div className="flex justify-between text-slate-600">
                    <span>{t('checkout.taxa_entrega')}</span>
                    <span>{cotacao.data?.disponivel ? formatMoeda(taxa) : '—'}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-400">
                  <span>{t('resumo.pagamento')}</span>
                  <span>
                    {aEntregar ? t(`metodoPagamentoEntrega.${metodoPagamento}`) : t(`metodoPagamento.${metodoPagamento}`)}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex items-baseline justify-between border-t border-slate-100 pt-4">
                <span className="text-sm font-semibold text-slate-900">{t('resumo.total')}</span>
                <span className="text-2xl font-extrabold text-blue-700">{formatMoeda(subtotal + taxa)}</span>
              </div>
              <p className="mt-1 text-right text-[11px] text-slate-400">{t('iva_incluido')}</p>

              <button
                type="button"
                onClick={() => confirmar()}
                disabled={criarPedido.isPending || !podeConfirmar}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-blue-700 px-4 py-3 text-sm font-bold text-white shadow-sm shadow-blue-600/30 transition-transform hover:scale-[1.02] hover:shadow-md disabled:opacity-50 disabled:hover:scale-100"
              >
                {criarPedido.isPending && <Loader2 size={16} className="animate-spin" />}
                {t('checkout.confirmar')}
              </button>

              <p className="mt-3 text-center text-[11px] text-slate-400">
                {aEntregar ? t('checkout.nao_cobrado_agora_curto_entrega') : t('checkout.nao_cobrado_agora_curto')}
              </p>
              <AvisoLegal ao="comprar" className="mt-2 text-center" />
            </div>
          </div>
        </div>
      </div>

      {precoAlterado && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                <AlertTriangle size={18} />
              </span>
              <div>
                <h2 className="text-sm font-bold text-slate-900">{t('checkout.preco_mudou.titulo')}</h2>
                <p className="mt-1 text-sm text-slate-600">{t('checkout.preco_mudou.texto')}</p>
              </div>
            </div>

            <div className="mt-4 space-y-1.5 rounded-xl bg-slate-50 p-3 text-sm">
              <div className="flex justify-between text-slate-500">
                <span>{t('checkout.preco_mudou.total_anterior')}</span>
                <span className="line-through">{formatMoeda(precoAlterado.totalEsperado ?? totalDoCarrinho)}</span>
              </div>
              <div className="flex justify-between font-bold text-slate-900">
                <span>{t('checkout.preco_mudou.total_novo')}</span>
                <span>{formatMoeda(precoAlterado.totalAtual)}</span>
              </div>
            </div>

            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setPrecoAlterado(null)}
                className="flex-1 rounded-full border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                {t('checkout.preco_mudou.rever')}
              </button>
              <button
                type="button"
                onClick={() => {
                  const totalNovo = precoAlterado.totalAtual;
                  setPrecoAlterado(null);
                  confirmar(totalNovo);
                }}
                disabled={criarPedido.isPending}
                className="flex-1 rounded-full bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {t('checkout.preco_mudou.aceitar')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
