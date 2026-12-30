import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/main', () => ({ queryClient: { clear: vi.fn() } }));
vi.mock('../api/auth.api', () => ({
  loginApi: vi.fn(),
  logoutApi: vi.fn(),
  definirIdiomaApi: vi.fn().mockResolvedValue(undefined),
}));

const armazem = new Map<string, string>();
const deChaves = {
  getItem: (k: string) => armazem.get(k) ?? null,
  setItem: (k: string, v: string) => void armazem.set(k, v),
  removeItem: (k: string) => void armazem.delete(k),
};
vi.stubGlobal('sessionStorage', deChaves);
vi.stubGlobal('localStorage', deChaves);
vi.stubGlobal(
  'window',
  Object.assign(new EventTarget(), {
    location: { protocol: 'http:', hostname: 'localhost', origin: 'http://localhost', pathname: '/' },
  }),
);

const { useAuthStore } = await import('./useAuthStore');
const { usePosStore } = await import('@/features/vendas/store/posStore');

const pessoa = (id: string) => ({ id, name: id, code: id, email: `${id}@exemplo.co.mz`, role: 'CASHIER' as const });
const itens = () => usePosStore.getState().cartItems.length;

describe('a venda por terminar é de quem a começou', () => {
  beforeEach(() => {
    useAuthStore.setState({ user: pessoa('ana'), isAuthenticated: true });
    usePosStore.getState().clearCart();
    usePosStore.getState().addItem({ id: 'p1', nome: 'Arroz', precoVenda: 100, taxaIva: 0 } as never);
  });

  it('a sessão expirou e a mesma pessoa voltou a entrar: a venda continua', () => {
    useAuthStore.getState().entrarComSessao(pessoa('ana'));
    expect(itens()).toBe(1);
  });

  it('entrou outra pessoa na mesma aba: não herda a venda', () => {
    useAuthStore.getState().entrarComSessao(pessoa('rui'));
    expect(itens()).toBe(0);
  });

  it('sair da conta apaga a venda, também da aba', async () => {
    await useAuthStore.getState().logout();
    expect(itens()).toBe(0);
    expect(armazem.get('controlbusiness:venda')).not.toContain('p1');
  });
});
