import { describe, expect, it } from 'vitest';
import { destinoDoResultado } from './destinoDoResultado';
import type { ResultadoPesquisa, TipoResultadoPesquisa } from '../types/pesquisa.types';

const resultado = (tipo: TipoResultadoPesquisa, titulo = 'Arroz 5kg'): ResultadoPesquisa => ({
  tipo,
  id: 'id-1',
  titulo,
  subtitulo: null,
});

const com = (...permissoes: string[]) => (p: string) => permissoes.includes(p);

/** As do perfil de sistema «Funcionário / Caixa» (`prisma/seed.ts`). */
const CAIXA = com('read:caixas', 'manage:caixas', 'read:produtos', 'read:categorias', 'read:pedidos_commerce');
const GESTOR = com('read:caixas', 'read:stock', 'read:compras', 'read:requisicoes');

describe('destinoDoResultado', () => {
  // O erro de 30/12/2026: o produto levava o caixa a `/stock`, que lhe era recusada, e ele
  // perdia o ecrã do PDV.
  it('o caixa no PDV: o produto procura-se no próprio PDV, nunca em /stock', () => {
    expect(destinoDoResultado(resultado('PRODUTO'), '/vendas', CAIXA)).toBe('/vendas?procurar=Arroz+5kg');
  });

  it('o caixa noutra página: o produto leva ao PDV', () => {
    expect(destinoDoResultado(resultado('PRODUTO'), '/historico', CAIXA)).toBe('/vendas?procurar=Arroz+5kg');
  });

  it('o gestor no PDV também fica no PDV: está a vender', () => {
    expect(destinoDoResultado(resultado('PRODUTO'), '/vendas', GESTOR)).toBe('/vendas?procurar=Arroz+5kg');
  });

  it('o gestor fora do PDV vai ao Stock, como antes', () => {
    expect(destinoDoResultado(resultado('PRODUTO'), '/dashboard', GESTOR)).toBe('/stock');
  });

  it('o nome do produto chega inteiro, com os caracteres que o endereço reserva', () => {
    const nome = 'Sumo Maçã & Pêra 100% + 1L #2';
    const destino = destinoDoResultado(resultado('PRODUTO', nome), '/vendas', CAIXA)!;
    expect(new URL(destino, 'https://exemplo.test').searchParams.get('procurar')).toBe(nome);
  });

  it.each(['FORNECEDOR', 'REQUISICAO', 'SOURCING', 'ORDEM_COMPRA'] as const)(
    'um resultado %s sem permissão para a página não tem destino',
    (tipo) => {
      expect(destinoDoResultado(resultado(tipo), '/vendas', CAIXA)).toBeNull();
    },
  );

  it('com permissão, cada tipo abre a sua secção', () => {
    expect(destinoDoResultado(resultado('FORNECEDOR'), '/vendas', GESTOR)).toBe('/compras?tab=fornecedores');
    expect(destinoDoResultado(resultado('REQUISICAO'), '/vendas', GESTOR)).toBe('/requisicoes');
    expect(destinoDoResultado(resultado('ORDEM_COMPRA'), '/vendas', GESTOR)).toBe('/compras');
  });

  it('quem não abre o Stock nem o PDV não tem para onde ir com um produto', () => {
    expect(destinoDoResultado(resultado('PRODUTO'), '/rh', com('read:rh'))).toBeNull();
  });
});
