interface IconeDoCaixaProps {
  aberto: boolean;
  className?: string;
}

/**
 * A caixa registadora, com a gaveta de fora (aberto) ou recolhida (fechado).
 *
 * Desenhada à mão porque o `lucide-react` não tem nenhuma. O mesmo traço dos outros ícones,
 * num quadro de 24×24. O estado lê-se pela forma e não só pela cor: verde e vermelho são as duas
 * cores que mais se confundem no daltonismo.
 */
export function IconeDoCaixa({ aberto, className }: IconeDoCaixaProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {aberto ? (
        <>
          <rect x="8" y="1.8" width="8" height="3.6" rx="1" />
          <path d="M12 5.4v1.8" />
          <path d="M6 7.2h12l1.2 5H4.8z" />
          {/* A gaveta de fora: o tabuleiro visto de cima e, mais abaixo, a frente. */}
          <path d="M4.8 12.2 1.8 17h20.4l-3-4.8" fill="currentColor" fillOpacity={0.3} />
          <rect x="1.8" y="17" width="20.4" height="5.2" rx="1" />
          <path d="M10.3 19.6h3.4" />
        </>
      ) : (
        <>
          <rect x="8" y="2.5" width="8" height="4" rx="1" />
          <path d="M12 6.5V9" />
          <path d="M5.5 9h13l2 7h-17z" />
          <path d="M9 12.5h.01M12 12.5h.01M15 12.5h.01" />
          <rect x="3" y="16" width="18" height="5.5" rx="1" />
          <path d="M10.5 18.7h3" />
        </>
      )}
    </svg>
  );
}
