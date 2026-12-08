import { describe, expect, it } from 'vitest';
import { entradaVisivel } from './entradaVisivel';

/** Quem tem exactamente estas permissões. */
const com = (...permissoes: string[]) => (p: string) => permissoes.includes(p);
const semPermissoes = () => false;
/** Como o `hasPermission` responde a um ADMIN: sim a tudo. */
const admin = () => true;
const cargo = (meu: string) => (roles: readonly string[]) => roles.includes(meu);

const FINANCEIRO = { permissao: 'read:financeiro', soPelaPermissao: true };
const CRM = { roles: ['SUPER_ADMIN', 'ADMIN', 'MANAGER'], permissao: 'read:clientes' };

describe('entradaVisivel', () => {
  describe('Financeiro — só pela permissão', () => {
    it('🔴 um gestor sem o Financeiro no perfil não vê a entrada', () => {
      expect(entradaVisivel(FINANCEIRO, cargo('MANAGER'), semPermissoes)).toBe(false);
    });

    it('um gestor com read:financeiro vê', () => {
      expect(entradaVisivel(FINANCEIRO, cargo('MANAGER'), com('read:financeiro'))).toBe(true);
    });

    it('manage:financeiro também chega (o hasPermission dá manage por read)', () => {
      const manageCobreRead = (p: string) => p === 'read:financeiro' || p === 'manage:financeiro';
      expect(entradaVisivel(FINANCEIRO, cargo('MANAGER'), manageCobreRead)).toBe(true);
    });

    it('um «Utilizador» com um perfil que inclui o Financeiro vê', () => {
      expect(entradaVisivel(FINANCEIRO, cargo('USER'), com('read:financeiro'))).toBe(true);
    });

    it('o ADMIN vê sempre', () => {
      expect(entradaVisivel(FINANCEIRO, cargo('ADMIN'), admin)).toBe(true);
    });
  });

  describe('as outras entradas — cargo ou permissão, como antes', () => {
    it('o cargo chega', () => {
      expect(entradaVisivel(CRM, cargo('MANAGER'), semPermissoes)).toBe(true);
    });

    it('a permissão chega sem o cargo', () => {
      expect(entradaVisivel(CRM, cargo('USER'), com('read:clientes'))).toBe(true);
    });

    it('sem cargo nem permissão, não aparece', () => {
      expect(entradaVisivel(CRM, cargo('CASHIER'), semPermissoes)).toBe(false);
    });

    it('basta uma das permissões', () => {
      const pos = { roles: ['MANAGER'], permissao: ['read:vendas', 'read:caixas'] };
      expect(entradaVisivel(pos, cargo('USER'), com('read:caixas'))).toBe(true);
    });

    it('sem cargos nem permissões, aparece a todos', () => {
      expect(entradaVisivel({}, cargo('CASHIER'), semPermissoes)).toBe(true);
    });
  });
});
