import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, Loader2, Plus, CheckCircle2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { purchasesApi } from '../api/purchases.api';
import type { MotivoSugestao } from '../api/purchases.api';
import { linhaDaSugestao, type LinhaDePedido } from '../domain/reposicao';
import { cn } from '@/shared/utils';

const COR_MOTIVO: Record<MotivoSugestao, string> = {
  RUPTURA: 'bg-rose-100 text-rose-700',
  ABAIXO_MINIMO: 'bg-amber-100 text-amber-700',
  VELOCIDADE: 'bg-sky-100 text-sky-700',
};

/**
 * Os produtos em ruptura ou com stock baixo, à mão de quem está a montar um pedido de compra.
 *
 * Reaproveita `GET /compras/sugestoes` — o mesmo cálculo do separador «Produtos em falta» —
 * em vez de obrigar a abrir esse separador, decorar os nomes e procurá-los um a um no campo
 * de pesquisa do pedido.
 *
 * Mostra tudo por omissão. Com um fornecedor escolhido, oferece filtrar pelos produtos
 * associados a ele: não é o filtro por omissão porque um fornecedor ainda sem produtos
 * associados deixaria a lista vazia, e esconderia justamente o que falta comprar.
 */
export function ProdutosEmFaltaPainel({
  fornecedorId,
  idsNoPedido,
  aoAcrescentar,
}: {
  fornecedorId: string;
  idsNoPedido: Set<string>;
  aoAcrescentar: (linhas: LinhaDePedido[]) => void;
}) {
  const { t } = useTranslation('compras');
  const [aberto, setAberto] = useState(true);
  const [soDoFornecedor, setSoDoFornecedor] = useState(false);

  const filtrarPorFornecedor = soDoFornecedor && !!fornecedorId;

  const { data, isLoading, isError } = useQuery({
    queryKey: ['compras-sugestoes', 'pedido', filtrarPorFornecedor ? fornecedorId : null],
    queryFn: () =>
      purchasesApi.getSugestoes(filtrarPorFornecedor ? { fornecedorId } : undefined),
    enabled: aberto,
  });

  const sugestoes = useMemo(() => data?.sugestoes ?? [], [data]);
  const porAcrescentar = sugestoes.filter((s) => !idsNoPedido.has(s.produtoId));

  return (
    <section className="rounded-xl border border-amber-200 bg-amber-50/30">
      <button
        type="button"
        onClick={() => setAberto((a) => !a)}
        aria-expanded={aberto}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
      >
        <span className="flex items-center gap-2 text-sm font-semibold text-slate-800">
          <AlertTriangle size={16} className="text-amber-600" />
          {t('pedido.em_falta_titulo')}
          {data && (
            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700">
              {sugestoes.length}
            </span>
          )}
        </span>
        <span className="text-xs font-medium text-indigo-600">
          {aberto ? t('comparacao.esconder') : t('comparacao.mostrar')}
        </span>
      </button>

      {aberto && (
        <div className="space-y-3 border-t border-amber-100 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {fornecedorId ? (
              <label className="flex items-center gap-2 text-xs text-slate-600">
                <input
                  type="checkbox"
                  checked={soDoFornecedor}
                  onChange={(e) => setSoDoFornecedor(e.target.checked)}
                  className="rounded border-slate-300"
                />
                {t('pedido.em_falta_so_fornecedor')}
              </label>
            ) : (
              <span className="text-xs text-slate-500">{t('pedido.em_falta_ajuda')}</span>
            )}

            {porAcrescentar.length > 0 && (
              <button
                type="button"
                onClick={() => aoAcrescentar(porAcrescentar.map(linhaDaSugestao))}
                className="flex items-center gap-1 rounded-md bg-amber-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-amber-700"
              >
                <Plus size={13} />
                {t('pedido.em_falta_acrescentar_todos', { count: porAcrescentar.length })}
              </button>
            )}
          </div>

          {isLoading ? (
            <p className="flex items-center gap-2 text-sm text-slate-500">
              <Loader2 size={14} className="animate-spin" />
              {t('sugestoes.a_analisar')}
            </p>
          ) : isError ? (
            <p className="text-sm text-rose-600">{t('sugestoes.erro')}</p>
          ) : sugestoes.length === 0 ? (
            <p className="flex items-center gap-2 text-sm text-slate-500">
              <CheckCircle2 size={14} className="text-emerald-500" />
              {filtrarPorFornecedor ? t('pedido.em_falta_nada_fornecedor') : t('sugestoes.nada_a_repor')}
            </p>
          ) : (
            <ul className="max-h-56 divide-y divide-amber-100 overflow-y-auto rounded-lg border border-amber-100 bg-white">
              {sugestoes.map((s) => {
                const jaNoPedido = idsNoPedido.has(s.produtoId);
                return (
                  <li key={s.produtoId} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                    <div className="min-w-0">
                      <p className={cn('truncate font-medium', jaNoPedido ? 'text-slate-400' : 'text-slate-800')}>
                        {s.nome}
                      </p>
                      <p className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
                        <span
                          title={t(`sugestoes.explicacao_${s.motivo}`)}
                          className={cn('rounded px-1.5 py-0.5 font-semibold', COR_MOTIVO[s.motivo])}
                        >
                          {t(`sugestoes.motivo_${s.motivo}`)}
                        </span>
                        <span>{t('pedido.em_falta_stock', { actual: s.stockActual, minimo: s.stockMinimo })}</span>
                        <span>{t('pedido.em_falta_sugerido', { n: s.quantidadeSugerida })}</span>
                      </p>
                    </div>
                    {jaNoPedido ? (
                      <span className="shrink-0 text-xs text-slate-400">{t('pedido.ja_no_pedido')}</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => aoAcrescentar([linhaDaSugestao(s)])}
                        className="flex shrink-0 items-center gap-1 rounded-md border border-blue-200 px-2 py-1 text-xs font-medium text-blue-700 hover:bg-blue-50"
                      >
                        <Plus size={13} />
                        {t('pedido.em_falta_acrescentar')}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
