import { useEffect, type RefObject } from 'react';

/** Fecha um painel aberto (menu, lista) ao carregar fora dele ou com Esc. */
export function useFecharAoSair(
  painel: RefObject<HTMLElement | null>,
  aberto: boolean,
  fechar: () => void,
) {
  useEffect(() => {
    if (!aberto) return;
    const fora = (e: MouseEvent) => {
      if (painel.current && !painel.current.contains(e.target as Node)) fechar();
    };
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') fechar();
    };
    document.addEventListener('mousedown', fora);
    document.addEventListener('keydown', tecla);
    return () => {
      document.removeEventListener('mousedown', fora);
      document.removeEventListener('keydown', tecla);
    };
  }, [painel, aberto, fechar]);
}
