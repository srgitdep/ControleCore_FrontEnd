import { useState } from 'react';
import { Search, User, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useDebounce } from '@/shared/hooks';
import { cn, nomeDeExibicao } from '@/shared/utils';
import type { Cliente } from '../api/clientes.api';
import { useSearchClientes } from '../hooks/useClientes';

/** O mínimo que quem escolhe um cliente precisa mostrar e enviar ao servidor. */
export type ClienteEscolhido = Pick<Cliente, 'id' | 'nome' | 'telefone' | 'email' | 'nuit'>;

interface Props {
  id?: string;
  valor: ClienteEscolhido | null;
  onChange: (cliente: ClienteEscolhido | null) => void;
  placeholder?: string;
  invalido?: boolean;
  autoFocus?: boolean;
  /** Esconde da lista de sugestões (ex.: o cliente já associado ao pedido). */
  excluirId?: string;
}

const MIN_CARACTERES = 2;

/**
 * Pesquisa de clientes com debounce e lista de sugestões, reutilizável no registo de
 * procura, na associação de cliente a um pedido e noutros fluxos comerciais (plano §4.17).
 */
export function EscolherCliente({
  id,
  valor,
  onChange,
  placeholder,
  invalido,
  autoFocus,
  excluirId,
}: Props) {
  const { t } = useTranslation('crm');
  const [texto, setTexto] = useState('');
  const [aberto, setAberto] = useState(false);
  const pesquisa = useDebounce(texto.trim(), 250);
  const procurar = aberto && !valor && pesquisa.length >= MIN_CARACTERES;
  const { data: resultados = [], isFetching } = useSearchClientes(procurar ? pesquisa : '');
  const opcoes = excluirId ? resultados.filter((c) => c.id !== excluirId) : resultados;

  if (valor) {
    return (
      <div
        className={cn(
          'flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm',
          invalido ? 'border-rose-400 bg-rose-50/40' : 'border-blue-200 bg-blue-50/60',
        )}
      >
        <div className="flex min-w-0 items-center gap-2">
          <User size={15} className="shrink-0 text-blue-600" />
          <div className="min-w-0">
            <p className="truncate font-medium text-slate-900">{nomeDeExibicao(valor)}</p>
            {(valor.telefone || valor.email) && (
              <p className="truncate text-xs text-slate-500">
                {valor.telefone || valor.email}
              </p>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            onChange(null);
            setTexto('');
          }}
          className="shrink-0 rounded p-1 text-slate-400 hover:bg-blue-100 hover:text-slate-700"
          aria-label={t('procura.remover_cliente')}
          title={t('procura.remover_cliente')}
        >
          <X size={14} />
        </button>
      </div>
    );
  }

  return (
    <div className="relative">
      <Search
        size={15}
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
      />
      <input
        id={id}
        autoFocus={autoFocus}
        value={texto}
        onChange={(e) => {
          setTexto(e.target.value);
          setAberto(true);
        }}
        onFocus={() => setAberto(true)}
        onBlur={() => setTimeout(() => setAberto(false), 150)}
        placeholder={placeholder ?? t('fusao.pesquisar')}
        autoComplete="off"
        role="combobox"
        aria-expanded={procurar && (opcoes.length > 0 || isFetching)}
        aria-autocomplete="list"
        className={cn(
          'w-full rounded-lg border py-2.5 pl-9 pr-3 text-base focus:outline-none focus:ring-2 focus:ring-blue-600',
          invalido ? 'border-rose-400' : 'border-slate-300',
        )}
      />

      {procurar && (
        <ul
          role="listbox"
          className="absolute z-20 mt-1 max-h-56 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white py-1 shadow-lg"
        >
          {isFetching ? (
            <li className="px-3 py-2 text-sm text-slate-400">{t('procura.a_procurar')}</li>
          ) : opcoes.length === 0 ? (
            <li className="px-3 py-2 text-sm text-slate-400">{t('clientes.nenhum')}</li>
          ) : (
            opcoes.map((cliente) => (
              <li key={cliente.id} role="option" aria-selected={false}>
                <button
                  type="button"
                  // `onMouseDown` evita que o `blur` do campo feche a lista antes do clique.
                  onMouseDown={(e) => {
                    e.preventDefault();
                    onChange({
                      id: cliente.id,
                      nome: cliente.nome,
                      telefone: cliente.telefone,
                      email: cliente.email,
                      nuit: cliente.nuit,
                    });
                    setTexto('');
                    setAberto(false);
                  }}
                  className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm hover:bg-slate-50"
                >
                  <span className="min-w-0 truncate font-medium text-slate-800">
                    {nomeDeExibicao(cliente)}
                  </span>
                  <span className="shrink-0 text-xs text-slate-400">
                    {cliente.telefone || cliente.email || cliente.nuit || ''}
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
