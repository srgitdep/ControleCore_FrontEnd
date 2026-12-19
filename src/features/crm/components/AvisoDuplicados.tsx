import { useState } from 'react';
import { AlertTriangle, Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn, nomeDeExibicao } from '@/shared/utils';
import type { ClienteCoincidente } from '../api/clientes.api';
import { MOTIVO_DUPLICADO_MINIMO } from '../domain/duplicados';

/**
 * «Este cliente pode já existir» (plano §4.17, F1.3): os clientes com o mesmo telefone,
 * e-mail ou NUIT do cadastro que se está a fazer, para usar o que existe em vez de criar
 * outro. Se for mesmo outra pessoa, cria-se com um motivo — e o par vai para a fila de
 * duplicados, para alguém confirmar.
 *
 * Serve o formulário do CRM («Ver ficha») e o registo no POS («Usar este cliente»): quem o
 * usa diz o que faz o botão de cada cliente.
 */
export function AvisoDuplicados({
  duplicados,
  rotuloAccao,
  onAccao,
  idEmCurso,
  onCriarMesmoAssim,
  aGravar,
  erroMotivo,
}: {
  duplicados: ClienteCoincidente[];
  /** O botão de cada cliente; sem `onAccao`, a lista só informa. */
  rotuloAccao?: string;
  onAccao?: (id: string) => void;
  /** O cliente cuja acção está a correr (ex.: a carregar para o usar na venda). */
  idEmCurso?: string | null;
  onCriarMesmoAssim: (motivo: string) => void;
  aGravar: boolean;
  /** O erro do servidor sobre o motivo, se o houver. */
  erroMotivo?: string;
}) {
  const { t } = useTranslation('crm');
  const [eOutro, setEOutro] = useState(false);
  const [motivo, setMotivo] = useState('');
  const motivoChega = motivo.trim().length >= MOTIVO_DUPLICADO_MINIMO;

  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm" role="alert">
      <p className="flex items-center gap-2 font-semibold text-amber-800">
        <AlertTriangle size={16} /> {t('clientes.duplicados.titulo')}
      </p>
      <p className="mt-0.5 text-amber-700">
        {t('clientes.duplicados.texto', { count: duplicados.length })}
      </p>

      <ul className="mt-3 space-y-2">
        {duplicados.map((d) => (
          <li
            key={d.id}
            className="flex items-center justify-between gap-3 rounded-lg border border-amber-200 bg-white p-2.5"
          >
            <div className="min-w-0">
              <p className="truncate font-semibold text-slate-900">{nomeDeExibicao(d)}</p>
              <p className="truncate text-xs text-slate-500">
                {[d.telefone, d.email, d.nuit].filter(Boolean).join(' · ')}
              </p>
              <div className="mt-1 flex flex-wrap gap-1">
                {d.coincide.map((campo) => (
                  <span
                    key={campo}
                    className="rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-medium text-amber-800"
                  >
                    {t(`clientes.duplicados.coincide.${campo}`)}
                  </span>
                ))}
              </div>
            </div>
            {onAccao && rotuloAccao && (
              <button
                type="button"
                onClick={() => onAccao(d.id)}
                disabled={!!idEmCurso}
                className="flex shrink-0 items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
              >
                {idEmCurso === d.id && <Loader2 size={12} className="animate-spin" />}
                {rotuloAccao}
              </button>
            )}
          </li>
        ))}
      </ul>

      {eOutro ? (
        <div className="mt-3 space-y-2">
          <label htmlFor="motivo-duplicado" className="block text-xs font-medium text-amber-900">
            {t('clientes.duplicados.motivo')}
          </label>
          <textarea
            id="motivo-duplicado"
            autoFocus
            rows={2}
            maxLength={300}
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
            placeholder={t('clientes.duplicados.motivo_exemplo')}
            aria-invalid={!!erroMotivo}
            className={cn(
              'w-full rounded-lg border bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500',
              erroMotivo ? 'border-rose-400' : 'border-amber-300',
            )}
          />
          <p className={cn('text-xs', erroMotivo ? 'text-rose-600' : 'text-amber-700')}>
            {erroMotivo ??
              (motivo.trim() && !motivoChega
                ? t('clientes.duplicados.motivo_curto')
                : t('clientes.duplicados.motivo_ajuda'))}
          </p>
          <button
            type="button"
            onClick={() => onCriarMesmoAssim(motivo.trim())}
            disabled={!motivoChega || aGravar}
            className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
          >
            {t('clientes.duplicados.criar_mesmo_assim')}
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setEOutro(true)}
          className="mt-3 text-xs font-semibold text-amber-800 underline hover:text-amber-900"
        >
          {t('clientes.duplicados.e_outro')}
        </button>
      )}
    </div>
  );
}
