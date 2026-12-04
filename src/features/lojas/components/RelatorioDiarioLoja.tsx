import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, Loader2, Mail, Send } from 'lucide-react';
import { formatData } from '@/shared/utils';
import type { EstadoEnvioRelatorio } from '../api/relatorioDiario.api';
import {
  useAlternarRelatorioDiario,
  useEnviarRelatorioDiario,
  useEnviosRelatorioDiario,
} from '../hooks/useRelatorioDiario';

const corDoEstado: Record<EstadoEnvioRelatorio, string> = {
  ENVIADO: 'bg-green-100 text-green-800',
  FALHOU: 'bg-red-100 text-red-800',
  SEM_GESTOR: 'bg-amber-100 text-amber-800',
};

/**
 * O relatório diário de vendas da loja: ligado ou desligado, para quem vai, «enviar já» e os
 * últimos envios. O e-mail sai às 07:00 com o dia anterior, para o gestor da loja.
 */
export function RelatorioDiarioLoja({
  lojaId,
  activo,
  gestor,
  onUpdate,
}: {
  lojaId: string;
  activo: boolean;
  /** O gestor **guardado** na loja (não o que está escolhido e por guardar). */
  gestor: { name: string; email: string } | null;
  onUpdate: () => void;
}) {
  const { t } = useTranslation('lojas');
  const [ligado, setLigado] = useState(activo);
  const envios = useEnviosRelatorioDiario(lojaId);
  const enviar = useEnviarRelatorioDiario(lojaId);
  const alternar = useAlternarRelatorioDiario(lojaId, onUpdate);

  const mudar = (valor: boolean) => {
    setLigado(valor);
    alternar.mutate(valor, { onError: () => setLigado(!valor) });
  };

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
            <Mail size={16} className="text-slate-500" /> {t('relatorio.titulo')}
          </h3>
          <p className="mt-1 text-xs text-slate-500">{t('relatorio.ajuda')}</p>
        </div>
        <label className="flex shrink-0 cursor-pointer items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            role="switch"
            checked={ligado}
            disabled={alternar.isPending}
            onChange={(e) => mudar(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
          />
          {ligado ? t('relatorio.ligado') : t('relatorio.desligado')}
        </label>
      </div>

      {gestor ? (
        <p className="text-sm text-slate-700">
          {t('relatorio.destinatario', { nome: gestor.name, email: gestor.email })}
        </p>
      ) : (
        <p className="flex items-center gap-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
          <AlertTriangle size={16} /> {t('relatorio.sem_gestor')}
        </p>
      )}

      <div className="flex justify-end">
        <button
          onClick={() => enviar.mutate()}
          disabled={!gestor || enviar.isPending}
          className="flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
        >
          {enviar.isPending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
          {t('relatorio.enviar_ontem')}
        </button>
      </div>

      <div>
        <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
          {t('relatorio.ultimos_envios')}
        </h4>
        {envios.isLoading ? (
          <Loader2 size={18} className="animate-spin text-slate-400" />
        ) : !envios.data?.length ? (
          <p className="text-sm text-slate-500">{t('relatorio.nenhum_envio')}</p>
        ) : (
          <ul className="divide-y divide-slate-100 text-sm">
            {envios.data.map((e) => (
              <li key={e.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2">
                {/* Meio-dia: `AAAA-MM-DD` sozinho é meia-noite UTC, que a oeste de Greenwich
                    já é a véspera. */}
                <span className="font-medium text-slate-800">
                  {formatData(`${e.dia}T12:00:00`)}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-semibold ${corDoEstado[e.estado]}`}
                >
                  {t(`relatorio.estado.${e.estado}`)}
                </span>
                <span className="text-xs text-slate-500">
                  {e.manual ? t('relatorio.manual') : t('relatorio.automatico')}
                  {e.destinatario ? ` · ${e.destinatario}` : ''}
                </span>
                {e.estado === 'FALHOU' && e.erro && (
                  <span className="w-full text-xs text-red-600">{e.erro}</span>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
