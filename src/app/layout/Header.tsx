import { Menu } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useUIStore } from '@/shared/hooks';
import { cn } from '@/shared/utils';
import { useCopilotStore } from '@/features/ai-copilot/store/copilotStore';
import { classeMargemDaMayra } from '@/features/ai-copilot/utils/margem-layout';
import { SinoDaGestao } from './SinoDaGestao';

/**
 * A barra do topo, só abaixo de `lg`: o botão que abre o menu e o sino.
 *
 * No computador não há barra (30/12/2026): o menu está sempre à vista e tem a pesquisa, o sino e a
 * língua. O PDV também não a usa: tem a sua (`BarraDoPdv`).
 */
export function Header() {
  const { t } = useTranslation('shell');
  const { toggleMobileMenu } = useUIStore();
  // É `fixed`, por isso não herda a margem do conteúdo: sem isto passava por baixo do painel da
  // Mayra, que a partir de `md` é uma coluna à direita, e o sino ficava inalcançável.
  const margemDaMayra = classeMargemDaMayra(useCopilotStore());

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-30 flex h-16 items-center justify-between gap-3 px-4 sm:px-6',
        'border-b border-slate-200 bg-white/95 backdrop-blur-sm transition-all duration-300',
        margemDaMayra,
      )}
    >
      <button
        type="button"
        onClick={toggleMobileMenu}
        className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
        aria-label={t('cabecalho.abrir_menu')}
      >
        <Menu size={22} />
      </button>
      <SinoDaGestao />
    </header>
  );
}
