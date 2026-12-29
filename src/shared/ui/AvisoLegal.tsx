import type { AnchorHTMLAttributes } from 'react';
import { Trans, useTranslation } from 'react-i18next';

/** Noutro separador: um formulário a meio não se perde por alguém ir ler os termos. */
function NoutroSeparador({ children, href }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a href={href} target="_blank" rel="noopener" className="font-medium text-blue-700 underline underline-offset-2">
      {children}
    </a>
  );
}

/**
 * «Ao criar a conta, aceita os Termos e a Política de Privacidade», junto ao botão que o faz.
 *
 * Sem caixa para marcar: carregar no botão é a aceitação, e a lei pede que os termos se possam ler
 * antes (Lei n.º 3/2017, artigo 44). O dia em que se aceitou é o da criação da conta ou do pedido.
 */
export function AvisoLegal({ ao, className = '' }: { ao: 'criar_conta' | 'usar_google' | 'pedir_adesao' | 'comprar'; className?: string }) {
  const { t } = useTranslation('comum');
  return (
    <p className={`text-xs leading-relaxed text-slate-500 ${className}`}>
      <Trans
        t={t}
        i18nKey={`legal.${ao}`}
        components={{
          termos: <NoutroSeparador href="/termos" />,
          privacidade: <NoutroSeparador href="/privacidade" />,
        }}
      />
    </p>
  );
}
