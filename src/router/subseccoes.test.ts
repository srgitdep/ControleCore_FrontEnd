import { describe, expect, it } from 'vitest';
import i18n from '@/i18n';
import {
  SUBSECCOES,
  enderecoDaSubseccao,
  subseccaoAberta,
  subseccoesVisiveis,
  type Subseccao,
} from './subseccoes';

/** Quem tem exactamente estas permissões. */
const com = (...permissoes: string[]) => (p: string) => permissoes.includes(p);
/** Como o `hasPermission` responde a um ADMIN: sim a tudo. */
const todas = () => true;
const nenhuma = () => false;
const cargo = (meu: string) => (roles: readonly string[]) => roles.includes(meu);
const ids = (s: readonly Subseccao[]) => s.map((x) => x.id);

describe('subseccoesVisiveis — Configurações da Empresa', () => {
  const ver = (c: string, p: (p: string) => boolean) =>
    ids(subseccoesVisiveis('/configuracoes-empresa', cargo(c), p));

  it('o administrador vê as duas', () => {
    expect(ver('ADMIN', todas)).toEqual(['geral', 'permissoes']);
  });

  it('um gestor sem manage:users vê só o Geral', () => {
    expect(ver('MANAGER', com('read:stock'))).toEqual(['geral']);
  });

  it('🔴 um perfil próprio só com manage:users vê as Permissões: não perde o acesso que tinha', () => {
    expect(ver('USER', com('manage:users'))).toEqual(['permissoes']);
  });

  it('manage:empresa abre o Geral a quem não é ADMIN nem MANAGER', () => {
    expect(ver('USER', com('manage:empresa'))).toEqual(['geral']);
  });

  it('sem o cargo nem as permissões, nenhuma', () => {
    expect(ver('USER', nenhuma)).toEqual([]);
  });
});

describe('subseccoesVisiveis — as outras páginas', () => {
  it('🔴 a Mayra do CRM é só do administrador, do gestor e do Super Admin', () => {
    expect(ids(subseccoesVisiveis('/crm', cargo('MANAGER'), nenhuma))).toContain('analise');
    expect(ids(subseccoesVisiveis('/crm', cargo('CASHIER'), todas))).not.toContain('analise');
  });

  it('CRM: a procura e os duplicados só com a sua permissão', () => {
    expect(ids(subseccoesVisiveis('/crm', cargo('USER'), com('read:clientes')))).toEqual([
      'clientes', 'segmentos', 'campanhas', 'definicoes',
    ]);
  });

  it('Compras: sem fornecedores nem vitrines ficam as três das ordens', () => {
    expect(ids(subseccoesVisiveis('/compras', cargo('MANAGER'), com('read:compras')))).toEqual([
      'pedidos', 'reposicao', 'expedicoes',
    ]);
  });

  it('RH: um gestor sem read:users não vê os colaboradores nem os contratos', () => {
    expect(ids(subseccoesVisiveis('/rh', cargo('MANAGER'), com('read:rh')))).toEqual([
      'turnos', 'escalas', 'salarios',
    ]);
    expect(ids(subseccoesVisiveis('/rh', cargo('MANAGER'), com('read:users')))[0]).toBe('colaboradores');
  });

  it('E-Commerce: o caixa vê os pedidos e as entregas; as da plataforma são do Super Admin', () => {
    expect(ids(subseccoesVisiveis('/e-commerce', cargo('CASHIER'), nenhuma))).toEqual(['pedidos', 'entregas']);
    const doAdmin = ids(subseccoesVisiveis('/e-commerce', cargo('ADMIN'), todas));
    expect(doAdmin).toEqual(['pedidos', 'entregas', 'estafetas', 'acertos', 'zonas', 'procura']);
  });

  it('uma página sem sub-secções não tem nenhuma', () => {
    expect(subseccoesVisiveis('/dashboard', cargo('ADMIN'), todas)).toEqual([]);
  });
});

describe('subseccaoAberta', () => {
  const doCaixa = subseccoesVisiveis('/e-commerce', cargo('CASHIER'), nenhuma);

  it('a do endereço, se a pessoa a vê', () => {
    expect(subseccaoAberta(doCaixa, 'entregas')?.id).toBe('entregas');
  });

  it('uma que não vê, uma inventada ou nenhuma: a primeira que vê', () => {
    expect(subseccaoAberta(doCaixa, 'acertos')?.id).toBe('pedidos');
    expect(subseccaoAberta(doCaixa, 'nao-existe')?.id).toBe('pedidos');
    expect(subseccaoAberta(doCaixa, null)?.id).toBe('pedidos');
  });

  it('sem nenhuma visível, undefined', () => {
    expect(subseccaoAberta([], 'geral')).toBeUndefined();
  });
});

describe('enderecoDaSubseccao', () => {
  it('a primeira visível é a própria página; as outras levam ?tab=', () => {
    const doGestor = subseccoesVisiveis('/rh', cargo('MANAGER'), com('read:rh'));
    expect(enderecoDaSubseccao('/rh', 'turnos', doGestor)).toBe('/rh');
    expect(enderecoDaSubseccao('/rh', 'salarios', doGestor)).toBe('/rh?tab=salarios');
  });
});

describe('a lista', () => {
  it.each(Object.entries(SUBSECCOES))('%s: ids únicos e rótulos que existem', (_pagina, lista) => {
    const todosOsIds = lista.map((s) => s.id);
    expect(new Set(todosOsIds).size).toBe(todosOsIds.length);
    for (const { rotulo } of lista) expect(i18n.exists(rotulo, { ns: 'shell' }), rotulo).toBe(true);
  });
});
