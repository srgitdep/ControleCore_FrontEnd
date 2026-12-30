import { useNavigate } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { usePermissions } from '@/features/auth';
import { useAlertas } from '@/features/necessidades';
import { SinoDeNotificacoes } from '@/shared/ui';
import { useFonteDaGestao } from '@/shared/notificacoes/useFonteDaGestao';

/**
 * O sino da gestão: as notificações de pedidos e entregas (plano §4.7) e, numa segunda secção do
 * mesmo painel, os alertas de reposição (DT01 §15.4). Dois sinos lado a lado confundiam.
 *
 * No computador vive ao fundo do menu lateral; no telemóvel, na barra do topo. Só um de cada vez.
 */
export function SinoDaGestao({ alinhamento }: { alinhamento?: 'direita' | 'lateral' }) {
  const { t } = useTranslation('shell');
  const navigate = useNavigate();
  const { data: alertas } = useAlertas();
  // A mesma permissão do `useAlertas` e da página que o «Ver todos» abre. Sem ela, a secção
  // vinha sempre vazia e o botão levava a uma página recusada: o caixa perdia o ecrã do PDV.
  const { hasPermission } = usePermissions();
  const veAlertas = hasPermission('read', 'necessidades');

  return (
    <SinoDeNotificacoes
      fonte={useFonteDaGestao()}
      alinhamento={alinhamento}
      secaoExtra={veAlertas ? {
        contagem: alertas?.total ?? 0,
        render: (fechar) => (
          <div>
            <div className="flex items-center justify-between px-4 py-2.5">
              <p className="text-sm font-semibold text-slate-800">{t('cabecalho.alertas')}</p>
              <span className="text-xs text-slate-400">{alertas?.total ?? 0}</span>
            </div>

            {!alertas?.total ? (
              <p className="px-4 pb-4 text-center text-sm text-slate-400">{t('cabecalho.sem_alertas')}</p>
            ) : (
              alertas.dados.slice(0, 8).map((alerta) => (
                <div key={`${alerta.tipo}-${alerta.entidadeId}`} className="flex items-start gap-2.5 border-t border-slate-50 px-4 py-2.5">
                  <AlertTriangle size={15} className="mt-0.5 shrink-0 text-amber-500" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-800">{alerta.titulo}</p>
                    <p className="truncate text-xs text-slate-400">
                      {t(`cabecalho.tipo.${alerta.tipo}`)} · {t('cabecalho.ha_dias', { count: alerta.diasEmAberto })}
                    </p>
                  </div>
                </div>
              ))
            )}

            <button
              type="button"
              onClick={() => {
                fechar();
                navigate('/compras/necessidades/alertas');
              }}
              className="w-full border-t border-slate-100 py-2.5 text-center text-sm font-medium text-blue-600 hover:bg-slate-50"
            >
              {t('cabecalho.ver_todos')}
            </button>
          </div>
        ),
      } : undefined}
    />
  );
}
