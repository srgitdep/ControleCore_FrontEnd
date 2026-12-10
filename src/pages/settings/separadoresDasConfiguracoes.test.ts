import { describe, expect, it } from 'vitest';
import { separadorAberto, separadoresVisiveis } from './separadoresDasConfiguracoes';

/** Quem tem exactamente estas permissões. */
const com = (...permissoes: string[]) => (p: string) => permissoes.includes(p);
/** Quem tem este cargo. */
const cargo = (meu: string) => (roles: readonly string[]) => roles.includes(meu);

describe('separadoresVisiveis', () => {
  it('o administrador vê os dois (o hasPermission diz-lhe sempre que sim)', () => {
    expect(separadoresVisiveis(cargo('ADMIN'), () => true)).toEqual(['geral', 'permissoes']);
  });

  it('um gestor sem manage:users vê só o Geral — como antes, quando as Permissões eram do menu', () => {
    expect(separadoresVisiveis(cargo('MANAGER'), com('read:stock'))).toEqual(['geral']);
  });

  it('🔴 um perfil próprio só com manage:users vê as Permissões: não perde o acesso que tinha pelo menu', () => {
    expect(separadoresVisiveis(cargo('USER'), com('manage:users'))).toEqual(['permissoes']);
  });

  it('manage:empresa abre o Geral a quem não é ADMIN nem MANAGER', () => {
    expect(separadoresVisiveis(cargo('USER'), com('manage:empresa'))).toEqual(['geral']);
  });

  it('sem o cargo nem as permissões, nenhum', () => {
    expect(separadoresVisiveis(cargo('USER'), () => false)).toEqual([]);
  });
});

describe('separadorAberto', () => {
  it('o do endereço, se a pessoa o vê — é para onde o antigo /permissoes manda', () => {
    expect(separadorAberto(['geral', 'permissoes'], 'permissoes')).toBe('permissoes');
  });

  it('um que a pessoa não vê, um desconhecido ou nenhum: o primeiro que vê', () => {
    expect(separadorAberto(['geral'], 'permissoes')).toBe('geral');
    expect(separadorAberto(['geral', 'permissoes'], 'outro')).toBe('geral');
    expect(separadorAberto(['permissoes'], null)).toBe('permissoes');
  });

  it('sem separadores, null', () => {
    expect(separadorAberto([], 'geral')).toBeNull();
  });
});
