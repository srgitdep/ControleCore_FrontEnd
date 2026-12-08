import { describe, expect, it } from 'vitest';
import { destinoInicial, paginaPermitida } from './permissaoDaPagina';

/** Quem tem exactamente estas permissões. */
const com = (...permissoes: string[]) => (p: string) => permissoes.includes(p);
const semPermissoes = () => false;
/** Como o `hasPermission` responde a um ADMIN: sim a tudo. */
const admin = () => true;

describe('paginaPermitida', () => {
  it('basta uma das permissões da página (o POS: vendas ou caixas)', () => {
    expect(paginaPermitida('/vendas', com('read:caixas'))).toBe(true);
    expect(paginaPermitida('/vendas', com('read:stock'))).toBe(false);
  });

  it('uma página fora do mapa não se decide aqui', () => {
    expect(paginaPermitida('/historico', semPermissoes)).toBe(true);
  });
});

describe('destinoInicial', () => {
  it('o cargo decide quando o perfil abre a página dele', () => {
    expect(destinoInicial('MANAGER', com('read:dashboard'))).toBe('/dashboard');
    expect(destinoInicial('CASHIER', com('read:caixas'))).toBe('/vendas');
    expect(destinoInicial('STOCK_KEEPER', com('read:stock'))).toBe('/produtos');
    expect(destinoInicial('ADMIN', admin)).toBe('/dashboard');
  });

  it('🔴 um gestor sem o Dashboard vai para a primeira página que abre, não em ciclo', () => {
    expect(destinoInicial('MANAGER', com('read:stock', 'read:compras'))).toBe('/stock');
  });

  it('um «Utilizador» com um perfil de vendas vai para o POS', () => {
    expect(destinoInicial('USER', com('read:vendas'))).toBe('/vendas');
  });

  it('sem nenhuma permissão, o Histórico (aberto a todos)', () => {
    expect(destinoInicial('USER', semPermissoes)).toBe('/historico');
  });
});
