import { Plus, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { EspecificacaoProduto } from '../types';

/** O limite do backend (`MAXIMO_ESPECIFICACOES`). */
const MAXIMO = 50;

/**
 * A tabela «característica → valor» da ficha técnica de um produto.
 *
 * Controlada: quem a usa guarda a lista. Linhas meio preenchidas são permitidas enquanto se
 * escreve — o backend descarta as vazias ao gravar, e recusá-las aqui obrigaria a apagar
 * uma linha só para poder guardar o resto do formulário.
 */
export function EspecificacoesEditor({
  value,
  onChange,
}: {
  value: EspecificacaoProduto[];
  onChange: (especificacoes: EspecificacaoProduto[]) => void;
}) {
  const { t } = useTranslation('produtos');

  const alterar = (indice: number, campo: keyof EspecificacaoProduto, texto: string) =>
    onChange(value.map((e, i) => (i === indice ? { ...e, [campo]: texto } : e)));

  return (
    <div>
      {value.length > 0 && (
        <div className="mb-2 space-y-2">
          {value.map((e, i) => (
            <div key={i} className="flex items-center gap-2">
              <input
                type="text"
                value={e.nome}
                maxLength={80}
                onChange={(ev) => alterar(i, 'nome', ev.target.value)}
                placeholder={t('form.espec_nome_exemplo')}
                aria-label={t('form.espec_nome')}
                className="w-2/5 rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <input
                type="text"
                value={e.valor}
                maxLength={300}
                onChange={(ev) => alterar(i, 'valor', ev.target.value)}
                placeholder={t('form.espec_valor_exemplo')}
                aria-label={t('form.espec_valor')}
                className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="button"
                onClick={() => onChange(value.filter((_, j) => j !== i))}
                title={t('form.espec_remover')}
                className="p-1.5 text-slate-400 hover:text-rose-500"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      )}

      {value.length < MAXIMO && (
        <button
          type="button"
          onClick={() => onChange([...value, { nome: '', valor: '' }])}
          className="flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
        >
          <Plus size={13} /> {t('form.espec_adicionar')}
        </button>
      )}
    </div>
  );
}
