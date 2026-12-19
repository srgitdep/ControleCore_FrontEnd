import { useQuery } from '@tanstack/react-query';
import { getAuditLogs } from '@/features/history';
import { MenuExportar } from '@/shared/exportacao';
import type { AuditAction } from '@/features/history';
import { format } from 'date-fns';
import { useTranslation } from 'react-i18next';

interface AuditLogTableProps {
  userId?: string;
  empresaId?: string;
}

const ACTION_COLORS: Record<AuditAction, { bg: string; text: string; border: string }> = {
  CREATE: { bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-200' },
  UPDATE: { bg: 'bg-amber-50', text: 'text-amber-600', border: 'border-amber-200' },
  DELETE: { bg: 'bg-rose-50', text: 'text-rose-600', border: 'border-rose-200' },
  LOGIN: { bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-200' },
  LOGOUT: { bg: 'bg-slate-50', text: 'text-slate-600', border: 'border-slate-200' },
  SALE_COMPLETED: { bg: 'bg-emerald-100', text: 'text-emerald-700', border: 'border-emerald-300' },
  SALE_CANCELLED: { bg: 'bg-rose-100', text: 'text-rose-700', border: 'border-rose-300' },
};

export function AuditLogTable({ userId, empresaId }: AuditLogTableProps) {
  const { t } = useTranslation('historico');
  const { data: logs, isLoading } = useQuery({
    queryKey: ['auditLogs', userId, empresaId],
    queryFn: () => getAuditLogs({ userId, empresaId }),
  });

  const actionLabel = (action: AuditAction) => t(`acao.${action}`, { defaultValue: action });

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm flex flex-col">
      <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-4">
        <h2 className="text-lg font-semibold text-slate-900">
          {t('tabela.titulo')}
        </h2>
        <MenuExportar
          lista="auditoria"
          titulo={t('tabela.pdf_titulo')}
          filtros={{ userId, empresaId }}
        />
      </div>

      {/* ── Cartões, em telemóvel ──────────────────────────────────────────────
          Cinco colunas com duas linhas de texto cada — a tabela mais densa em
          conteúdo do sistema. Como é só leitura, sem botões, o formato de cartão
          encaixa naturalmente: o registo lê-se de uma vez, sem deslizar. */}
      {isLoading ? (
        <div className="space-y-2 p-3 sm:hidden">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white" />
          ))}
        </div>
      ) : (
        <div className="space-y-2 p-3 sm:hidden">
          {logs?.map((log) => {
            const color = ACTION_COLORS[log.action] || ACTION_COLORS.LOGOUT;
            const detalhe =
              log.newValues?.nome ||
              log.newValues?.name ||
              log.newValues?.numeroFatura ||
              log.newValues?.email ||
              log.newValues?.titulo ||
              log.entityId;

            return (
              <div key={log.id} className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${color.bg} ${color.text} ${color.border}`}
                  >
                    <div className="h-1.5 w-1.5 rounded-full bg-current opacity-75" />
                    {actionLabel(log.action)}
                  </span>
                  <span className="shrink-0 text-right text-xs text-slate-400">
                    {format(new Date(log.createdAt), 'dd MMM, HH:mm')}
                  </span>
                </div>

                {log.entityName && log.entityName !== 'Auth' && (
                  <p className="mt-2 text-sm text-slate-800">
                    <span className="font-semibold">{log.entityName}</span>
                    {detalhe && <span className="text-slate-500"> · {detalhe}</span>}
                  </p>
                )}

                <p className="mt-2 border-t border-slate-100 pt-2 text-xs text-slate-500">
                  {log.user ? (
                    <>
                      <span className="font-medium text-slate-700">{log.user.name}</span>
                      {' · '}
                      {log.user.perfil?.nome || log.user.role || 'USER'}
                    </>
                  ) : (
                    <span className="italic">{t('tabela.utilizador_desconhecido')}</span>
                  )}
                </p>
              </div>
            );
          })}

          {logs?.length === 0 && (
            <p className="py-12 text-center text-sm text-slate-500">{t('tabela.nenhum')}</p>
          )}
        </div>
      )}

      {/* ── Tabela, a partir de sm ────────────────────────────────────────── */}
      <div className="hidden min-h-[400px] overflow-x-auto custom-scrollbar sm:block">
        {isLoading ? (
          <div className="p-8 flex justify-center">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-medium text-xs">
              <tr>
                <th className="px-4 py-4">{t('tabela.col_utilizador')}</th>
                <th className="px-4 py-4">{t('tabela.col_acao')}</th>
                <th className="px-4 py-4">{t('tabela.col_detalhes')}</th>
                <th className="px-4 py-4">{t('tabela.col_data_hora')}</th>
                <th className="px-4 py-4">{t('tabela.col_perfil')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logs?.map((log) => {
                const color = ACTION_COLORS[log.action] || ACTION_COLORS.LOGOUT;
                return (
                  <tr key={log.id} className="hover:bg-slate-50/80 transition-colors group">
                    <td className="px-4 py-4">
                      {log.user ? (
                        <div>
                          <p className="text-slate-900 font-medium">{log.user.name}</p>
                          <p className="text-slate-500 text-xs">{log.user.email}</p>
                        </div>
                      ) : (
                        <p className="text-slate-500 italic">{t('tabela.desconhecido')}</p>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${color.bg} ${color.text} ${color.border}`}>
                        <div className={`w-1.5 h-1.5 rounded-full bg-current opacity-75`} />
                        {actionLabel(log.action)}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      {log.entityName && log.entityName !== 'Auth' ? (
                        <div>
                          <p className="text-slate-900 text-sm font-semibold">{log.entityName}</p>
                          <p className="text-slate-500 text-xs max-w-[200px] truncate" title={log.newValues?.nome || log.newValues?.name || log.newValues?.numeroFatura || log.newValues?.email || log.newValues?.titulo || log.entityId}>
                            {log.newValues?.nome || log.newValues?.name || log.newValues?.numeroFatura || log.newValues?.email || log.newValues?.titulo || log.entityId}
                          </p>
                        </div>
                      ) : (
                        <p className="text-slate-500 text-xs italic">-</p>
                      )}
                    </td>
                    <td className="px-4 py-4 text-slate-600">
                      <div>
                        <p className="font-medium text-slate-700">{format(new Date(log.createdAt), 'dd MMM, yyyy')}</p>
                        <p className="text-slate-500 text-xs">{format(new Date(log.createdAt), 'HH:mm:ss')}</p>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-slate-700">
                      {log.user ? (
                        <div>
                          <p className="font-medium text-slate-900">{log.user.perfil?.nome || t('tabela.perfil_padrao')}</p>
                          <p className="text-slate-500 text-xs font-semibold">{log.user.role || 'USER'}</p>
                        </div>
                      ) : (
                        <p className="text-slate-500 italic">-</p>
                      )}
                    </td>
                  </tr>
                );
              })}
              {logs?.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                    {t('tabela.nenhum')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
