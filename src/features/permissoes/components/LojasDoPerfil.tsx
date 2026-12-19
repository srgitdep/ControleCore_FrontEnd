import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ChevronDown, ChevronUp, Store } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getLojas } from '@/features/lojas/api/lojas.api';
import { useDefinirLojasDoPerfil, useLojasDoPerfil } from '../hooks/useLojasDoPerfil';
import type { PerfilDeAcesso } from '../api/permissoes.api';

interface LojaResumo {
  id: string;
  nome: string;
  isActive?: boolean;
}

interface Props {
  perfil: PerfilDeAcesso;
  /** Num perfil de sistema, gravar cria a cópia da empresa: o ecrã passa a mostrá-la. */
  onPerfilMudou: (perfilId: string) => void;
}

/**
 * As lojas que um perfil vê no CRM comercial (procura, oportunidades…). Nenhuma marcada =
 * todas, por isso ligar a restrição é sempre uma escolha. O administrador da empresa vê
 * sempre todas, tenha o perfil que tiver.
 */
export function LojasDoPerfil({ perfil, onPerfilMudou }: Props) {
  const { t } = useTranslation('shell');
  const { data: lojas = [], isLoading: aCarregarLojas } = useQuery<LojaResumo[]>({
    queryKey: ['lojas'],
    queryFn: getLojas,
  });
  const { data: doPerfil, isLoading, isError } = useLojasDoPerfil(perfil.id);
  const definir = useDefinirLojasDoPerfil();
  const [aberto, setAberto] = useState(false);
  // `null` = sem alterações: mostra o que o servidor tem.
  const [editadas, setEditadas] = useState<Set<string> | null>(null);

  const gravadas = new Set(doPerfil?.lojaIds ?? []);
  const marcadas = editadas ?? gravadas;
  const alterado =
    editadas !== null &&
    (editadas.size !== gravadas.size || [...editadas].some((id) => !gravadas.has(id)));

  const alternar = (lojaId: string) => {
    const proximas = new Set(marcadas);
    if (proximas.has(lojaId)) proximas.delete(lojaId);
    else proximas.add(lojaId);
    setEditadas(proximas);
  };

  const guardar = () => {
    definir.mutate(
      { perfilId: perfil.id, lojaIds: [...marcadas] },
      {
        onSuccess: (gravado) => {
          setEditadas(null);
          if (gravado.perfilId !== perfil.id) onPerfilMudou(gravado.perfilId);
        },
      },
    );
  };

  const resumo =
    gravadas.size === 0
      ? t('permissoes.lojas.todas')
      : t('permissoes.lojas.n_lojas', { count: gravadas.size });

  return (
    <div className="border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
      <button
        type="button"
        onClick={() => setAberto((v) => !v)}
        aria-expanded={aberto}
        className="flex w-full items-center justify-between gap-3 text-left"
      >
        <span className="flex min-w-0 items-center gap-2 text-sm font-medium text-slate-700">
          <Store className="h-4 w-4 shrink-0 text-emerald-600" />
          {t('permissoes.lojas.titulo')}
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-normal text-slate-600">
            {isLoading ? t('permissoes.a_carregar') : isError ? '—' : resumo}
          </span>
        </span>
        {aberto ? (
          <ChevronUp className="h-4 w-4 shrink-0 text-slate-400" />
        ) : (
          <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
        )}
      </button>

      {aberto && (
        <div className="mt-3 space-y-3">
          <p className="text-xs text-slate-500">{t('permissoes.lojas.ajuda')}</p>
          {isError ? (
            <p className="text-xs text-red-600">{t('permissoes.lojas.erro_carregar')}</p>
          ) : aCarregarLojas || isLoading ? (
            <p className="text-xs text-slate-400">{t('permissoes.a_carregar')}</p>
          ) : lojas.length === 0 ? (
            <p className="text-xs text-slate-400">{t('permissoes.lojas.sem_lojas')}</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {lojas.map((loja) => (
                <label
                  key={loja.id}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-sm ${
                    marcadas.has(loja.id)
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={marcadas.has(loja.id)}
                    onChange={() => alternar(loja.id)}
                    className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  {loja.nome}
                  {loja.isActive === false && (
                    <span className="text-xs text-slate-400">({t('permissoes.lojas.inactiva')})</span>
                  )}
                </label>
              ))}
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={guardar}
              disabled={!alterado || definir.isPending}
              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {definir.isPending ? t('permissoes.a_guardar') : t('permissoes.lojas.guardar')}
            </button>
            {alterado && (
              <button
                type="button"
                onClick={() => setEditadas(null)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                {t('permissoes.lojas.descartar')}
              </button>
            )}
            {marcadas.size > 0 && (
              <button
                type="button"
                onClick={() => setEditadas(new Set())}
                className="text-xs font-medium text-slate-500 underline-offset-2 hover:underline"
              >
                {t('permissoes.lojas.limpar')}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
