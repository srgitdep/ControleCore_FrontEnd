import { Languages } from 'lucide-react';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { IDIOMAS, NOME_DA_LINGUA, idiomaActivo, type Idioma } from '@/i18n';
import { useMudarIdioma } from '@/shared/hooks/useMudarIdioma';
import { cn } from '@/shared/utils';

interface SelectorIdiomaProps {
  /**
   * Grava a escolha no servidor, quando há sessão — cada ecrã passa a rota do seu tipo de
   * conta (ERP, Compra Fácil, portal). Sem ela, a escolha fica só neste browser.
   */
  aoMudar?: (idioma: Idioma) => Promise<unknown>;
  className?: string;
  /**
   * Em ecrã estreito mostra só o ícone. Para os topos que partilham a linha com botões: os ~140px
   * do nome da língua empurravam «Entrar» e o menu para fora do telemóvel.
   */
  compacto?: boolean;
}

/**
 * Selector de língua, igual em todas as superfícies (ERP, loja, portal, páginas públicas).
 *
 * A língua muda logo, antes de o servidor responder: quem a escolheu quer ver a interface
 * nela. Se a gravação falhar, avisa-se e a escolha fica neste browser — que é o que
 * acontece de qualquer forma a quem não tem sessão.
 *
 * Nas páginas públicas com um endereço por língua, muda também de endereço (`useMudarIdioma`).
 */
export function SelectorIdioma({ aoMudar, className, compacto }: SelectorIdiomaProps) {
  const { t } = useTranslation();
  const actual = idiomaActivo();
  const mudarIdioma = useMudarIdioma();

  const mudar = async (novo: Idioma) => {
    if (novo === actual) return;
    // `mudarIdioma` espera pelo catálogo se a língua é carregada sob pedido (`zh`): sem isso
    // o ecrã ficava em português até o ficheiro chegar. Se não chegar, a língua não muda.
    try {
      await mudarIdioma(novo);
    } catch {
      toast.error(t('idioma.erro_ao_carregar'));
      return;
    }
    if (!aoMudar) return;
    try {
      await aoMudar(novo);
    } catch {
      toast.error(t('idioma.erro_ao_gravar'));
    }
  };

  return (
    <label
      className={cn(
        'inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm text-slate-600 hover:bg-slate-100',
        compacto &&
          'max-sm:relative max-sm:h-9 max-sm:w-9 max-sm:shrink-0 max-sm:justify-center max-sm:p-0 max-sm:has-[:focus-visible]:ring-2 max-sm:has-[:focus-visible]:ring-blue-500',
        className,
      )}
    >
      <Languages size={16} aria-hidden="true" />
      <select
        value={actual}
        onChange={(e) => void mudar(e.target.value as Idioma)}
        aria-label={t('idioma.rotulo')}
        className={cn(
          'cursor-pointer bg-transparent text-sm font-medium focus:outline-none',
          // Fica por cima do ícone, transparente: o toque abre a lista do próprio telemóvel, e o
          // leitor de ecrã continua a encontrar o selector. 16px para o iPhone não ampliar a página.
          compacto && 'max-sm:absolute max-sm:inset-0 max-sm:h-full max-sm:w-full max-sm:text-base max-sm:opacity-0',
        )}
      >
        {IDIOMAS.map((lingua) => (
          <option key={lingua} value={lingua} className="text-slate-900">
            {NOME_DA_LINGUA[lingua]}
          </option>
        ))}
      </select>
    </label>
  );
}
