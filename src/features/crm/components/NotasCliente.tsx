import { useId, useState, type FormEvent } from 'react';
import { Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ConfirmDialog } from '@/shared/ui';
import { cn, formatDataHora } from '@/shared/utils';
import { useApagarNota, useCriarNota, useNotasCliente } from '../hooks/useClientes';
import type { NotaCliente } from '../api/clientes.api';
import { NOTA_MAX_CARACTERES, textoDaNota } from '../domain/notas';

/**
 * As notas da ficha do cliente (plano §4.17, F1.6): o que a equipa sabe da pessoa e
 * não cabe noutro campo, com quem escreveu e quando. As mais recentes primeiro.
 *
 * Cada nota entra também na cronologia. Só quem a escreveu a pode apagar; editar não
 * se edita: uma correcção é uma nota nova, e o histórico fica como foi.
 */
export function NotasCliente({
  clienteId,
  podeEscrever,
}: {
  clienteId: string;
  /** Sem a permissão de editar clientes, as notas só se lêem. */
  podeEscrever: boolean;
}) {
  const { t } = useTranslation('crm');
  const idDoCampo = useId();
  const { data: notas = [], isLoading, isError } = useNotasCliente(clienteId);
  const criar = useCriarNota(clienteId);
  const apagar = useApagarNota(clienteId);
  const [texto, setTexto] = useState('');
  const [aApagar, setAApagar] = useState<NotaCliente | null>(null);

  const limpo = textoDaNota(texto);
  const pertoDoLimite = texto.length > NOTA_MAX_CARACTERES - 100;

  const adicionar = (evento: FormEvent) => {
    evento.preventDefault();
    if (!limpo || criar.isPending) return;
    criar.mutate(limpo, { onSuccess: () => setTexto('') });
  };

  return (
    <div className="space-y-3">
      {podeEscrever && (
        <form onSubmit={adicionar} className="space-y-2">
          <label htmlFor={idDoCampo} className="sr-only">
            {t('visao.notas.campo')}
          </label>
          <textarea
            id={idDoCampo}
            rows={3}
            maxLength={NOTA_MAX_CARACTERES}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder={t('visao.notas.placeholder')}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
          <div className="flex items-center justify-between gap-3">
            <span
              className={cn('text-xs tabular-nums', pertoDoLimite ? 'text-amber-600' : 'text-slate-400')}
            >
              {t('visao.notas.contador', { usados: texto.length, max: NOTA_MAX_CARACTERES })}
            </span>
            <button
              type="submit"
              disabled={!limpo || criar.isPending}
              className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700 disabled:opacity-50"
            >
              {criar.isPending ? t('visao.notas.a_gravar') : t('visao.notas.adicionar')}
            </button>
          </div>
        </form>
      )}

      {isLoading ? (
        <div className="h-16 animate-pulse rounded-xl bg-slate-100" />
      ) : isError ? (
        <p className="text-sm text-rose-600">{t('visao.notas.erro_carregar')}</p>
      ) : notas.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-slate-50 py-6 text-center text-sm text-slate-400">
          {t('visao.notas.vazio')}
        </div>
      ) : (
        <ul className="space-y-2">
          {notas.map((nota) => (
            <li key={nota.id} className="rounded-xl border border-slate-200 bg-white p-3">
              <p className="whitespace-pre-wrap break-words text-sm text-slate-700">{nota.texto}</p>
              <div className="mt-2 flex items-center justify-between gap-3">
                <p className="text-xs text-slate-400">
                  {nota.autor?.nome ?? t('visao.notas.autor_removido')} ·{' '}
                  {formatDataHora(nota.createdAt)}
                </p>
                {podeEscrever && nota.minha && (
                  <button
                    type="button"
                    onClick={() => setAApagar(nota)}
                    aria-label={t('visao.notas.apagar')}
                    title={t('visao.notas.apagar')}
                    className="rounded-md p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        isOpen={aApagar !== null}
        title={t('visao.notas.apagar_titulo')}
        message={t('visao.notas.apagar_mensagem')}
        confirmText={t('visao.notas.apagar')}
        variant="danger"
        isLoading={apagar.isPending}
        onConfirm={() => {
          if (aApagar) apagar.mutate(aApagar.id, { onSettled: () => setAApagar(null) });
        }}
        onCancel={() => setAApagar(null)}
      />
    </div>
  );
}
