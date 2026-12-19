import { useState } from 'react';
import { Link2, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useDebounce } from '@/shared/hooks';
import { cn } from '@/shared/utils';
import { useProducts } from '../hooks/useCatalog';

/** O artigo do catálogo que a pessoa escolheu: só o que quem escolhe precisa. */
export interface ArtigoEscolhido {
  id: string;
  nome: string;
  unidadeMedida: string;
  sku?: string;
}

export interface ValorDoArtigo {
  /** O que está escrito: o nome do artigo escolhido ou o texto livre. */
  texto: string;
  /** O artigo do catálogo, quando foi escolhido da lista. */
  artigo: ArtigoEscolhido | null;
}

interface Props {
  id?: string;
  valor: ValorDoArtigo;
  onChange: (valor: ValorDoArtigo) => void;
  placeholder?: string;
  autoFocus?: boolean;
  invalido?: boolean;
  /** Só os preços e o stock desta loja (como no POS); sem ela, o catálogo da empresa. */
  lojaId?: string;
}

const MIN_CARACTERES = 2;

/**
 * Um campo de texto que sugere artigos do catálogo enquanto se escreve. Escolher uma
 * sugestão liga o artigo; escrever por cima desliga-o, e o texto fica como texto livre —
 * é o que permite registar o que a loja não tem no catálogo.
 */
export function EscolherArtigo({
  id,
  valor,
  onChange,
  placeholder,
  autoFocus,
  invalido,
  lojaId,
}: Props) {
  const { t } = useTranslation('produtos');
  const [aberto, setAberto] = useState(false);
  const pesquisa = useDebounce(valor.texto.trim(), 300);
  const procurar = aberto && !valor.artigo && pesquisa.length >= MIN_CARACTERES;
  const { data, isFetching } = useProducts(
    { search: pesquisa, limit: 8, activos: true, ...(lojaId ? { lojaId } : {}) },
    { enabled: procurar },
  );
  const sugestoes = procurar ? (data?.data ?? []) : [];

  return (
    <div className="relative">
      <div className="relative">
        <input
          id={id}
          autoFocus={autoFocus}
          value={valor.texto}
          onChange={(e) => {
            onChange({ texto: e.target.value, artigo: null });
            setAberto(true);
          }}
          onFocus={() => setAberto(true)}
          onBlur={() => setTimeout(() => setAberto(false), 150)}
          placeholder={placeholder}
          autoComplete="off"
          role="combobox"
          aria-expanded={sugestoes.length > 0}
          aria-autocomplete="list"
          className={cn(
            'w-full rounded-lg border px-3 py-2.5 pr-9 text-base focus:outline-none focus:ring-2 focus:ring-blue-600',
            invalido ? 'border-rose-400' : 'border-slate-300',
          )}
        />
        {valor.artigo && (
          <button
            type="button"
            onClick={() => onChange({ texto: valor.texto, artigo: null })}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label={t('escolherArtigo.desligar')}
            title={t('escolherArtigo.desligar')}
          >
            <X size={14} />
          </button>
        )}
      </div>

      {valor.artigo && (
        <p className="mt-1 flex items-center gap-1 text-xs text-emerald-700">
          <Link2 size={12} />
          {t('escolherArtigo.ligado', {
            unidade: valor.artigo.unidadeMedida,
            sku: valor.artigo.sku ?? '—',
          })}
        </p>
      )}

      {procurar && (sugestoes.length > 0 || isFetching) && (
        <ul
          role="listbox"
          className="absolute z-10 mt-1 max-h-64 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white py-1 shadow-lg"
        >
          {sugestoes.length === 0 ? (
            <li className="px-3 py-2 text-sm text-slate-400">{t('escolherArtigo.a_procurar')}</li>
          ) : (
            sugestoes.map((produto) => (
              <li key={produto.id} role="option" aria-selected={false}>
                <button
                  type="button"
                  // `onMouseDown` e não `onClick`: o `blur` do campo fecharia a lista antes.
                  onMouseDown={(e) => {
                    e.preventDefault();
                    onChange({
                      texto: produto.nome,
                      artigo: {
                        id: produto.id,
                        nome: produto.nome,
                        unidadeMedida: produto.unidadeMedida,
                        sku: produto.sku,
                      },
                    });
                    setAberto(false);
                  }}
                  className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm hover:bg-slate-50"
                >
                  <span className="min-w-0 truncate text-slate-800">{produto.nome}</span>
                  <span className="shrink-0 text-xs text-slate-400">
                    {produto.sku ? `${produto.sku} · ` : ''}
                    {produto.unidadeMedida}
                  </span>
                </button>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
