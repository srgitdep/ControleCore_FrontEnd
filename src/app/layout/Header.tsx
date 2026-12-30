import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Menu } from 'lucide-react';
import { useUIStore } from '@/shared/hooks';
import { cn } from '@/shared/utils';
import { usePermissions } from '@/features/auth';
import { useCopilotStore } from '@/features/ai-copilot/store/copilotStore';
import { classeMargemDaMayra } from '@/features/ai-copilot/utils/margem-layout';
import { PesquisaGlobal } from '@/features/pesquisa';
import { useAlertas } from '@/features/necessidades';
import { useTranslation } from 'react-i18next';
import { SinoDeNotificacoes } from '@/shared/ui';
import { useFonteDaGestao } from '@/shared/notificacoes/useFonteDaGestao';

interface HeaderProps {
  isCollapsed?: boolean;
}

/**
 * O cabeçalho da gestão: a pesquisa global e o sino.
 *
 * Sem o nome da página nem a língua (30/12/2026): o menu já mostra onde se está, e a língua
 * vive no menu do utilizador (`Sidebar`). O PDV não o usa: tem a sua barra (`BarraDoPdv`).
 */
export function Header({ isCollapsed = false }: HeaderProps) {
  const { t } = useTranslation('shell');
  const navigate = useNavigate();
  const { toggleMobileMenu } = useUIStore();
  const cabecalhoOculto = useUIStore((s) => s.cabecalhoOculto);

  // DT01 §15.4: "na página principal mostrar apenas contador e Ver todos". O sino é
  // essa síntese em qualquer página, não só no painel de necessidades.
  const { data: alertas } = useAlertas();
  // A mesma permissão do `useAlertas` e da página que o «Ver todos» abre. Sem ela, a secção
  // vinha sempre vazia e o botão levava a uma página recusada: o caixa perdia o ecrã do PDV.
  const { hasPermission } = usePermissions();
  const veAlertas = hasPermission('read', 'necessidades');
  // As notificações de pedidos e entregas (plano §4.7). Os alertas de reposição entram no mesmo sino, numa segunda
  // secção do painel: dois sinos lado a lado confundiam (qual é qual?).
  const fonteDeNotificacoes = useFonteDaGestao();

  // O cabeçalho é `fixed`, pelo que não herda a margem do contentor de conteúdo. Sem
  // isto passava por baixo do painel da Mayra, e o sino de notificações ficava
  // inalcançável.
  const margemDaMayra = classeMargemDaMayra(useCopilotStore());

  if (cabecalhoOculto) return null;

  return (
    <header
      className={cn(
        'fixed top-0 right-0 z-30 flex h-16 items-center justify-between gap-3 px-4 sm:px-6',
        'bg-white/95 backdrop-blur-sm border-b border-slate-200 transition-all duration-300',
        // Desktop: desloca à direita do sidebar
        isCollapsed ? 'lg:left-20' : 'lg:left-64',
        // Mobile: ocupa toda a largura
        'left-0',
        // Encolhe à direita com a Mayra aberta. O cabeçalho é `fixed`, pelo que não
        // herda a margem do contentor de conteúdo — sem isto passava por baixo do
        // painel, e o sino de notificações ficava inalcançável.
        margemDaMayra,
      )}
    >
      {/* Botão hamburger: só visível em telas < lg */}
      <button
        onClick={toggleMobileMenu}
        className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors lg:hidden"
        aria-label={t('cabecalho.abrir_menu')}
      >
        <Menu size={22} />
      </button>

      {/* ── Pesquisa global (DT01 §7.1) ──────────────────────────── */}
      <div className="hidden min-w-0 flex-1 md:block">
        <PesquisaGlobal />
      </div>

      {/* ── Lado direito: o sino (notificações + alertas de reposição, DT01 §15.4) ───────── */}
      <div className="relative flex items-center gap-1">
        <SinoDeNotificacoes
          fonte={fonteDeNotificacoes}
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
      </div>
    </header>
  );
}
