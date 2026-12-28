import { useState } from 'react';
import { ArrowLeft, Image as ImageIcon, Loader2, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useArmazens } from '@/features/lojas/hooks/useArmazens';
import { localeIntl } from '@/i18n';
import { Button } from '@/shared/ui';
import { useDebounce } from '@/shared/hooks';
import { formatMoeda, mensagemDeErro } from '@/shared/utils';
import { quantidadeTotal } from '../domain/cadastros';
import { useProducts } from '../hooks/useCatalog';
import type { Category } from '../types';
import { urlImagemProduto } from '../utils/imagem';
import { ImprimirCadastros } from './ImprimirCadastros';

const POR_PAGINA = 20;

/**
 * O que existe dentro de uma categoria («AirPods» → AirPods iPhone, AirPods Samsung…), com
 * as quantidades: o total e onde está, ou só as de um armazém escolhido.
 */
export function ProdutosDaCategoria({
  categoria,
  onVoltar,
}: {
  categoria: Category;
  onVoltar: () => void;
}) {
  const { t } = useTranslation('produtos');
  const [pesquisa, setPesquisa] = useState('');
  const pesquisaAtrasada = useDebounce(pesquisa, 400);
  const [armazemId, setArmazemId] = useState('');
  const [pagina, setPagina] = useState(1);

  const { armazens } = useArmazens();
  const { data, isLoading, isError, error, isPlaceholderData } = useProducts({
    categoryId: categoria.id,
    search: pesquisaAtrasada.trim() || undefined,
    armazemId: armazemId || undefined,
    page: pagina,
    limit: POR_PAGINA,
  });

  const produtos = data?.data ?? [];
  const total = data?.total ?? 0;
  const paginas = data?.totalPages ?? 1;
  const numero = new Intl.NumberFormat(localeIntl(), { maximumFractionDigits: 3 });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Button variant="outline" size="icon" onClick={onVoltar} aria-label={t('categorias.voltar')} title={t('categorias.voltar')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="min-w-0">
            <h2 className="truncate text-lg font-semibold text-slate-900">{categoria.nome}</h2>
            {data && (
              <p className="text-xs text-slate-500">{t('categorias.n_produtos', { count: total })}</p>
            )}
          </div>
        </div>
        <ImprimirCadastros categoriaId={categoria.id} armazemId={armazemId || undefined} />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={pesquisa}
            onChange={(e) => {
              setPesquisa(e.target.value);
              setPagina(1);
            }}
            placeholder={t('lista.pesquisar')}
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-400"
          />
        </div>
        {armazens.length > 1 && (
          <select
            value={armazemId}
            aria-label={t('cadastros.armazem')}
            onChange={(e) => {
              setArmazemId(e.target.value);
              setPagina(1);
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-400"
          >
            <option value="">{t('cadastros.todos_armazens')}</option>
            {armazens.map((a) => (
              <option key={a.id} value={a.id}>
                {a.etiqueta}
              </option>
            ))}
          </select>
        )}
      </div>

      {isError ? (
        <p className="py-14 text-center text-sm text-rose-600">
          {mensagemDeErro(error, t('cadastros.erro_lista'))}
        </p>
      ) : isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 size={22} className="animate-spin text-slate-400" />
        </div>
      ) : produtos.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-300 py-14 text-center text-sm text-slate-500">
          {pesquisaAtrasada.trim()
            ? t('lista.vazio_pesquisa')
            : armazemId
              ? t('categorias.sem_produtos_armazem')
              : t('categorias.sem_produtos')}
        </p>
      ) : (
        <ul
          className={`divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white ${
            isPlaceholderData ? 'opacity-60' : ''
          }`}
        >
          {produtos.map((p) => {
            const foto = urlImagemProduto(p);
            const quantidade = quantidadeTotal(p.stocks);
            // Com um armazém escolhido, a quantidade já é a dele: repetir o nome não diz nada.
            const onde = armazemId
              ? []
              : (p.stocks ?? []).filter((s) => s.currentQuantity !== 0 && s.armazem?.nome);
            return (
              <li key={p.id} className="flex items-center gap-3 px-4 py-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-md border border-slate-200 bg-slate-50">
                  {foto ? (
                    <img src={foto} alt="" loading="lazy" className="h-full w-full object-cover" />
                  ) : (
                    <ImageIcon size={16} className="text-slate-300" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-900">
                    {p.nome}
                    {!p.isActive && (
                      <span className="ml-2 text-xs font-normal text-slate-400">{t('cadastros.inactivo')}</span>
                    )}
                  </p>
                  <p className="text-xs text-slate-500">
                    {[p.codigoBarras, formatMoeda(p.precoVenda || 0)].filter(Boolean).join(' · ')}
                  </p>
                  {onde.length > 0 && (
                    <p className="mt-0.5 text-xs text-slate-500">
                      {onde.map((s) => `${s.armazem?.nome}: ${numero.format(s.currentQuantity)}`).join(' · ')}
                    </p>
                  )}
                </div>
                <span
                  className={`shrink-0 rounded-full px-3 py-1 text-sm font-semibold tabular-nums ${
                    quantidade > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {numero.format(quantidade)} {p.unidadeMedida || 'UN'}
                </span>
              </li>
            );
          })}
        </ul>
      )}

      {paginas > 1 && !isError && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-500">{t('lista.pagina', { pagina, total: paginas })}</span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={pagina === 1} onClick={() => setPagina((p) => p - 1)}>
              {t('lista.anterior')}
            </Button>
            <Button variant="outline" size="sm" disabled={pagina >= paginas} onClick={() => setPagina((p) => p + 1)}>
              {t('lista.proxima')}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
