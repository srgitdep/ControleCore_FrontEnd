import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Search, Package, Truck, ClipboardList, FileText, Loader2, X } from 'lucide-react';
import { usePermissions } from '@/features/auth';
import { useFecharAoSair, useUIStore } from '@/shared/hooks';
import { usePesquisaGlobal } from '../hooks/usePesquisaGlobal';
import type { ResultadoPesquisa, TipoResultadoPesquisa } from '../types/pesquisa.types';
import { destinoDoResultado } from '../utils/destinoDoResultado';

const ICONE_POR_TIPO: Record<TipoResultadoPesquisa, React.ElementType> = {
  PRODUTO: Package,
  FORNECEDOR: Truck,
  REQUISICAO: ClipboardList,
  SOURCING: FileText,
  ORDEM_COMPRA: FileText,
};

/**
 * A pesquisa global — DT01 §7.1. Uma janela por cima de qualquer página, aberta pelo menu lateral
 * ou com Ctrl+K (`useUIStore.pesquisaAberta`).
 *
 * "Ao seleccionar um resultado, o sistema abre a entidade correspondente. Esta
 * pesquisa não altera os filtros da tabela de necessidades" — por isso vive no
 * `AppLayout`, fora de qualquer página com filtros próprios, e nunca escreve em nenhum
 * estado que não seja o seu.
 *
 * Só mostra o que a pessoa pode abrir: o destino, e se existe, vem de `destinoDoResultado`.
 */
export function PesquisaGlobal() {
  const aberta = useUIStore((s) => s.pesquisaAberta);
  const definirAberta = useUIStore((s) => s.definirPesquisaAberta);
  const fechar = useCallback(() => definirAberta(false), [definirAberta]);

  useEffect(() => {
    const atalho = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'k') return;
      // O browser usa o mesmo atalho para a sua barra de endereço.
      e.preventDefault();
      definirAberta(true);
    };
    document.addEventListener('keydown', atalho);
    return () => document.removeEventListener('keydown', atalho);
  }, [definirAberta]);

  // Montada só enquanto aberta: cada pesquisa começa vazia.
  return aberta ? <JanelaDePesquisa fechar={fechar} /> : null;
}

function JanelaDePesquisa({ fechar }: { fechar: () => void }) {
  const { t } = useTranslation('pesquisa');
  const [termo, setTermo] = useState('');
  const janela = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { hasPermission } = usePermissions();

  const { data: resultados, isFetching } = usePesquisaGlobal(termo);

  useFecharAoSair(janela, true, fechar);

  const destinoDe = (resultado: ResultadoPesquisa) =>
    destinoDoResultado(resultado, pathname, (p) => hasPermission(...(p.split(':') as [string, string])));

  const seleccionar = (resultado: ResultadoPesquisa) => {
    const destino = destinoDe(resultado);
    if (destino) navigate(destino);
    fechar();
  };

  const categorias: { tipo: TipoResultadoPesquisa; itens: ResultadoPesquisa[] }[] = resultados
    ? (
        [
          { tipo: 'PRODUTO', itens: resultados.produtos },
          { tipo: 'FORNECEDOR', itens: resultados.fornecedores },
          { tipo: 'REQUISICAO', itens: resultados.requisicoes },
          { tipo: 'SOURCING', itens: resultados.sourcing },
          { tipo: 'ORDEM_COMPRA', itens: resultados.ordensCompra },
        ] as const
      )
        .map(({ tipo, itens }) => ({ tipo, itens: itens.filter((i) => destinoDe(i) !== null) }))
        .filter((c) => c.itens.length > 0)
    : [];

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center bg-slate-900/40 p-4 backdrop-blur-sm sm:pt-[12vh]">
      <div
        ref={janela}
        role="dialog"
        aria-modal="true"
        aria-label={t('titulo')}
        className="flex max-h-[80vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl"
      >
        <div className="flex shrink-0 items-center gap-3 border-b border-slate-100 pl-4 pr-2">
          {isFetching ? (
            <Loader2 size={18} className="shrink-0 animate-spin text-slate-400" />
          ) : (
            <Search size={18} className="shrink-0 text-slate-400" />
          )}
          <input
            autoFocus
            value={termo}
            onChange={(e) => setTermo(e.target.value)}
            aria-label={t('titulo')}
            placeholder={t('placeholder')}
            className="h-14 min-w-0 flex-1 bg-transparent text-base text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={fechar}
            aria-label={t('fechar')}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X size={18} />
          </button>
        </div>

        <div className="custom-scrollbar overflow-y-auto">
          {termo.trim().length < 2 ? (
            <p className="px-4 py-6 text-center text-sm text-slate-400">{t('ajuda')}</p>
          ) : (
            resultados && categorias.length === 0 && !isFetching && (
              <p className="px-4 py-6 text-center text-sm text-slate-400">{t('sem_resultados', { termo })}</p>
            )
          )}

          {termo.trim().length >= 2 &&
            categorias.map(({ tipo, itens }) => {
              const Icone = ICONE_POR_TIPO[tipo];
              return (
                <div key={tipo} className="border-b border-slate-100 py-1.5 last:border-0">
                  <p className="px-4 py-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
                    {t(`tipo.${tipo}`)}
                  </p>
                  {itens.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => seleccionar(item)}
                      className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm hover:bg-slate-50 focus-visible:bg-slate-50 focus-visible:outline-none"
                    >
                      <Icone size={15} className="shrink-0 text-slate-400" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium text-slate-800">{item.titulo}</span>
                        {item.subtitulo && (
                          <span className="block truncate text-xs text-slate-400">{item.subtitulo}</span>
                        )}
                      </span>
                    </button>
                  ))}
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
