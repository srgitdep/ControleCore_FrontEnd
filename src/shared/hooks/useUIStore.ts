import { create } from 'zustand';

interface UIState {
  // Estado do drawer de navegação em telas mobile (< lg)
  isMobileMenuOpen: boolean;
  toggleMobileMenu: () => void;
  closeMobileMenu: () => void;

  // Estado do sidebar colapsado em desktop (>= lg)
  isSidebarCollapsed: boolean;
  toggleSidebarCollapse: () => void;

  // A janela da pesquisa global (`PesquisaGlobal`), aberta pelo menu ou com Ctrl+K.
  pesquisaAberta: boolean;
  definirPesquisaAberta: (aberta: boolean) => void;

  // Um ecrã pode pedir para esconder o sino e, no telemóvel, a barra do topo. É o caso do PDV, que
  // tem a sua barra (`BarraDoPdv`) para o espaço ficar para os produtos.
  cabecalhoOculto: boolean;
  definirCabecalhoOculto: (oculto: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  isMobileMenuOpen: false,
  isSidebarCollapsed: false,
  pesquisaAberta: false,
  cabecalhoOculto: false,

  toggleMobileMenu: () =>
    set((state) => ({ isMobileMenuOpen: !state.isMobileMenuOpen })),

  closeMobileMenu: () => set({ isMobileMenuOpen: false }),

  definirPesquisaAberta: (aberta) => set({ pesquisaAberta: aberta }),

  definirCabecalhoOculto: (oculto) => set({ cabecalhoOculto: oculto }),

  toggleSidebarCollapse: () =>
    set((state) => ({ isSidebarCollapsed: !state.isSidebarCollapsed })),
}));
