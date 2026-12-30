import { describe, expect, it } from 'vitest';
import type { VendaDaSessao, VendaProcessada } from '../api/vendas.api';
import { lerTalao } from './talao';
import { nomeDoPdf, talaoEmPdf } from './talaoPdf';

const EMITENTE = {
  nome: 'Mercearia Exemplo, Lda',
  nuit: '400123456',
  morada: 'Av. Exemplo, 10, Maputo',
  telefone: '840000000',
  loja: { nome: 'Loja da Baixa', morada: null },
};
const CLIENTE = { nome: 'Ana Silva', nuit: '100200300' };
const LINHA = { quantidade: 2, precoUnitario: 100, desconto: 0, subtotal: 232, taxaIva: 16 };
const PAGAMENTOS = [{ metodo: 'NUMERARIO', valorPago: 300, troco: 68 }];
// 23:30 UTC é a 1:30 do dia seguinte em Maputo.
const DATA = '2026-12-30T23:30:00.000Z';

const nova: VendaProcessada = {
  vendaCriada: { id: 'v1', numeroFatura: 'FT-2026/0001', createdAt: DATA, taxaEntrega: 0 },
  itensPreparados: [{ ...LINHA, nomeProduto: 'Refrigerante' }],
  pagamentosPreparados: PAGAMENTOS,
  subtotalGlobal: 200,
  descontoGlobal: 0,
  ivaGlobal: 32,
  totalGlobal: 232,
  trocoGlobal: 68,
  caixeiro: { name: 'Caixa 1' },
  emitente: EMITENTE,
  cliente: CLIENTE,
};

const doHistorico: VendaDaSessao & { caixeiro: { name: string } } = {
  id: 'v1',
  numeroFatura: 'FT-2026/0001',
  estado: 'CONCLUIDA',
  createdAt: DATA,
  subtotal: 200,
  totalIva: 32,
  totalDesconto: 0,
  taxaEntrega: 0,
  totalFinal: 232,
  itens: [{ ...LINHA, produto: { nome: 'Refrigerante' } }],
  pagamentos: PAGAMENTOS,
  caixeiro: { name: 'Caixa 1' },
  emitente: EMITENTE,
  cliente: CLIENTE,
};

describe('lerTalao', () => {
  it('dá o mesmo talão logo após a venda e no histórico', () => {
    expect(lerTalao(doHistorico)).toEqual(lerTalao(nova));
  });

  it('traz quem vende, quem compra e a data da venda', () => {
    expect(lerTalao(nova)).toMatchObject({
      emitente: EMITENTE,
      cliente: CLIENTE,
      data: DATA,
      operador: 'Caixa 1',
    });
  });

  it('um servidor antigo, que não diz quem vende, não faz aparecer nome nenhum', () => {
    const talao = lerTalao({ ...nova, emitente: undefined, cliente: undefined });
    expect(talao.emitente).toBeNull();
    expect(talao.cliente).toBeNull();
  });

  it('mostra a taxa de IVA só quando se cobrou', () => {
    expect(lerTalao(nova).linhas[0].taxaIva).toBe(16);
    const semIva = { ...nova, itensPreparados: [{ ...LINHA, subtotal: 200 }] };
    expect(lerTalao(semIva).linhas[0].taxaIva).toBeNull();
  });

  it('uma venda sem troco nem desconto mostra zero, e não um espaço vazio', () => {
    const certa = { ...doHistorico, pagamentos: [{ metodo: 'MPESA', valorPago: 232, troco: 0 }] };
    expect(lerTalao(certa)).toMatchObject({ troco: 0, descontos: 0 });
  });
});

describe('talaoEmPdf', () => {
  const texto = (venda: VendaProcessada) => talaoEmPdf(lerTalao(venda)).output();

  it('leva o NUIT, a loja, o cliente e a hora de Maputo', () => {
    const pdf = texto(nova);
    for (const parte of [
      'Mercearia Exemplo, Lda',
      '400123456',
      'Av. Exemplo, 10, Maputo',
      'Loja da Baixa',
      'Ana Silva',
      '100200300',
      'Refrigerante',
      '16%',
      '01:30',
    ]) {
      expect(pdf).toContain(parte);
    }
  });

  it('sem quem vende, começa no título e não inventa ninguém', () => {
    const pdf = texto({ ...nova, emitente: undefined, cliente: null });
    expect(pdf).not.toContain('NUIT');
    expect(pdf).toContain('FT-2026/0001');
  });

  it('com muitos artigos, os totais passam para outra folha em vez de se perderem', () => {
    // O fim da tabela cai numa altura diferente da folha conforme os artigos.
    for (let n = 20; n < 40; n++) {
      const doc = talaoEmPdf(
        lerTalao({
          ...nova,
          itensPreparados: Array.from({ length: n }, () => ({ ...LINHA, nomeProduto: 'Artigo' })),
        }),
      );
      const alturas = [...doc.output().matchAll(/([\d.]+) Td/g)].map((m) => Number(m[1]));
      expect(alturas.length).toBeGreaterThan(n);
      expect(Math.min(...alturas)).toBeGreaterThan(20);
    }
  });
});

it('nomeDoPdf não leva as barras do número da factura', () => {
  expect(nomeDoPdf('FT-2026/0001')).toBe('Recibo_FT-2026-0001.pdf');
});
