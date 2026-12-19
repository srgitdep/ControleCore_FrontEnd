import { useState } from 'react';
import { AlertTriangle, Check, Eye, EyeOff, ListChecks, Pencil, Plus, RotateCcw, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { usePermissions } from '@/features/auth';
import { cn } from '@/shared/utils';
import { TIPOS_MOTIVO, type MotivoCrm, type TipoMotivoCrm } from '../api/motivos.api';
import { useActualizarMotivo, useCriarMotivo, useMotivosCrm } from '../hooks/useMotivos';
import { nomeDoMotivo } from '../domain/motivos';

/**
 * O catálogo de motivos comerciais (plano §4.17, F0): porque se perde uma oportunidade,
 * porque fica em espera e porque a procura não foi atendida.
 *
 * Grava motivo a motivo, ao contrário do resto das definições: cada acção é uma decisão
 * por si, e misturá-la com o botão «Guardar» do painel deixava um motivo desactivado à
 * espera de um clique que ninguém se lembrava de dar.
 */
export function MotivosCrmSection() {
  const { t } = useTranslation('crm');
  const { hasPermission } = usePermissions();
  const podeVer = hasPermission('read', 'oportunidades');
  const podeGerir = hasPermission('manage', 'crm_regras');

  const [tipo, setTipo] = useState<TipoMotivoCrm>('PERDA');
  const [novo, setNovo] = useState('');
  const { data: motivos, isLoading, isError } = useMotivosCrm(
    { tipo, incluirInactivos: podeGerir },
    podeVer,
  );
  const criar = useCriarMotivo();

  if (!podeVer) return null;

  const acrescentar = () => {
    const nome = novo.trim();
    if (!nome) return;
    criar.mutate({ tipo, nome }, { onSuccess: () => setNovo('') });
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex items-start gap-2">
        <ListChecks size={16} className="mt-0.5 shrink-0 text-slate-400" />
        <div>
          <h3 className="text-sm font-semibold text-slate-800">{t('motivos.titulo')}</h3>
          <p className="mt-0.5 max-w-2xl text-xs text-slate-500">{t('motivos.explicacao')}</p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2" role="tablist">
        {TIPOS_MOTIVO.map((opcao) => (
          <button
            key={opcao}
            role="tab"
            aria-selected={tipo === opcao}
            onClick={() => setTipo(opcao)}
            className={cn(
              'rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors',
              tipo === opcao
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300',
            )}
          >
            {t(`motivos.tipos.${opcao}`)}
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs text-slate-400">{t(`motivos.tipos_explicacao.${tipo}`)}</p>

      {isLoading ? (
        <div className="flex justify-center py-6">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-900 border-t-transparent" />
        </div>
      ) : isError ? (
        <p className="mt-3 flex items-center gap-1.5 text-xs text-red-600">
          <AlertTriangle size={14} /> {t('motivos.erro_carregar')}
        </p>
      ) : !motivos || motivos.length === 0 ? (
        <p className="mt-3 text-xs text-slate-400">{t('motivos.vazio')}</p>
      ) : (
        <ul className="mt-3 divide-y divide-slate-100 rounded-lg border border-slate-100">
          {motivos.map((motivo) => (
            <LinhaMotivo key={motivo.id} motivo={motivo} podeGerir={podeGerir} />
          ))}
        </ul>
      )}

      {podeGerir ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <input
            value={novo}
            onChange={(e) => setNovo(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && acrescentar()}
            maxLength={80}
            placeholder={t('motivos.placeholder_novo')}
            aria-label={t('motivos.placeholder_novo')}
            className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
          <button
            onClick={acrescentar}
            disabled={!novo.trim() || criar.isPending}
            className="flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-40"
          >
            <Plus size={14} /> {t('motivos.acrescentar')}
          </button>
        </div>
      ) : (
        <p className="mt-3 text-xs text-slate-400">{t('motivos.so_leitura')}</p>
      )}
    </section>
  );
}

function LinhaMotivo({ motivo, podeGerir }: { motivo: MotivoCrm; podeGerir: boolean }) {
  const { t } = useTranslation('crm');
  const actualizar = useActualizarMotivo();
  const [aEditar, setAEditar] = useState(false);
  const [nome, setNome] = useState('');

  const nomeActual = nomeDoMotivo(motivo, t);

  const comecarEdicao = () => {
    setNome(nomeActual);
    setAEditar(true);
  };

  const guardarNome = () => {
    const limpo = nome.trim();
    if (!limpo || limpo === nomeActual) {
      setAEditar(false);
      return;
    }
    actualizar.mutate({ id: motivo.id, nome: limpo }, { onSuccess: () => setAEditar(false) });
  };

  return (
    <li className={cn('flex flex-wrap items-center gap-2 px-3 py-2', !motivo.activo && 'bg-slate-50')}>
      {aEditar ? (
        <>
          <input
            autoFocus
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') guardarNome();
              if (e.key === 'Escape') setAEditar(false);
            }}
            maxLength={80}
            aria-label={t('motivos.renomear')}
            className="min-w-0 flex-1 rounded-md border border-slate-300 px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
          <button
            onClick={guardarNome}
            disabled={actualizar.isPending}
            title={t('comum.guardar')}
            className="rounded-md p-1.5 text-emerald-700 hover:bg-emerald-50 disabled:opacity-40"
          >
            <Check size={14} />
          </button>
          <button
            onClick={() => setAEditar(false)}
            title={t('comum.cancelar')}
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100"
          >
            <X size={14} />
          </button>
        </>
      ) : (
        <>
          <span className={cn('flex-1 text-sm', motivo.activo ? 'text-slate-800' : 'text-slate-400 line-through')}>
            {nomeActual}
          </span>
          {motivo.sistema && (
            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
              {t('motivos.inicial')}
            </span>
          )}
          {!motivo.activo && (
            <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">
              {t('motivos.desactivado')}
            </span>
          )}
          {podeGerir && (
            <div className="flex items-center gap-1">
              <button
                onClick={comecarEdicao}
                title={t('motivos.renomear')}
                className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <Pencil size={14} />
              </button>
              {motivo.sistema && motivo.nome && (
                <button
                  onClick={() => actualizar.mutate({ id: motivo.id, nome: null })}
                  disabled={actualizar.isPending}
                  title={t('motivos.repor_nome')}
                  className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-40"
                >
                  <RotateCcw size={14} />
                </button>
              )}
              <button
                onClick={() => actualizar.mutate({ id: motivo.id, activo: !motivo.activo })}
                disabled={actualizar.isPending}
                title={motivo.activo ? t('motivos.desactivar') : t('motivos.reactivar')}
                className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-40"
              >
                {motivo.activo ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          )}
        </>
      )}
    </li>
  );
}
