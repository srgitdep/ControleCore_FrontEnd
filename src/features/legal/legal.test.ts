import { describe, expect, it } from 'vitest';

import { PAGINAS_PUBLICAS } from '@/seo/paginas';
import { EMPRESA } from '@/shared/config/empresa';
import { CONTROLO_DE_STOCK } from '@/features/conteudo/controloDeStock';
import { PERGUNTAS_FREQUENTES } from '@/features/conteudo/perguntasFrequentes';
import { SOFTWARE_PARA_LOJAS } from '@/features/conteudo/softwareParaLojas';
import { PLANOS } from '@/features/landing/precos.dados';
import { PRIVACIDADE } from './privacidade';
import { TERMOS } from './termos';
import { partesDoTexto } from './texto';
import type { DocumentoLegal } from './tipos';

const textos = (d: DocumentoLegal) =>
  d.seccoes.flatMap((s) =>
    s.blocos.flatMap((b) => {
      if (typeof b === 'string') return [b];
      if ('lista' in b) return b.lista;
      if ('pergunta' in b) return [b.pergunta, b.resposta];
      return [b.tabela.cabecalho, ...b.tabela.linhas].flat();
    }),
  );

describe('partesDoTexto', () => {
  it('separa ligações e destaques, e deixa o resto como está', () => {
    expect(partesDoTexto('**Quem vende** é a loja: [preços](/precos).')).toEqual([
      { tipo: 'destaque', texto: 'Quem vende' },
      { tipo: 'texto', texto: ' é a loja: ' },
      { tipo: 'ligacao', texto: 'preços', para: '/precos' },
      { tipo: 'texto', texto: '.' },
    ]);
  });
});

describe.each([
  ['Termos', TERMOS],
  ['Privacidade', PRIVACIDADE],
  ['Software para lojas', SOFTWARE_PARA_LOJAS],
  ['Controlo de stock', CONTROLO_DE_STOCK],
  ['Perguntas frequentes', PERGUNTAS_FREQUENTES],
])('%s', (_, documento) => {
  const partes = textos(documento).flatMap(partesDoTexto);

  it('cada secção tem a sua âncora', () => {
    const ids = documento.seccoes.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('as ligações vão para páginas públicas que existem, ou para o contacto', () => {
    const caminhos = PAGINAS_PUBLICAS.map((p) => p.caminho);
    for (const p of partes) {
      if (p.tipo !== 'ligacao') continue;
      if (p.para.startsWith('/')) expect(caminhos).toContain(p.para);
      else expect(p.para).toMatch(/^(mailto:|tel:\+258)/);
    }
  });

  it('não sobra marcação nem um dado por preencher à vista de quem lê', () => {
    for (const p of partes) expect(p.texto).not.toMatch(/\*\*|\]\(|undefined|null|a confirmar/);
  });

  it('cada linha de uma tabela tem todas as colunas', () => {
    for (const b of documento.seccoes.flatMap((s) => s.blocos)) {
      if (typeof b === 'string' || !('tabela' in b)) continue;
      for (const linha of b.tabela.linhas) expect(linha, linha[0]).toHaveLength(b.tabela.cabecalho.length);
    }
  });
});

it.each([['Termos', TERMOS], ['Privacidade', PRIVACIDADE]])('%s identifica a empresa', (_, documento) => {
  const tudo = textos(documento).join('\n');
  for (const dado of [EMPRESA.NOME_LEGAL, EMPRESA.NUIT, EMPRESA.EMAIL, EMPRESA.TELEFONES[0].texto]) expect(tudo).toContain(dado);
});

describe('as páginas de conteúdo', () => {
  it('dizem o preço de todos os planos, tal como está na tabela', () => {
    for (const d of [SOFTWARE_PARA_LOJAS, PERGUNTAS_FREQUENTES]) {
      const numeros = textos(d).join(' ').replace(/\D+/g, '');
      for (const p of PLANOS) expect(numeros).toContain(String(p.mensal));
    }
  });

  it('o «Pedir demonstração» do topo (`#comecar`) tem para onde ir', () => {
    for (const d of [SOFTWARE_PARA_LOJAS, CONTROLO_DE_STOCK, PERGUNTAS_FREQUENTES]) {
      expect(d.seccoes.map((s) => s.id)).toContain('comecar');
    }
  });

  it('o exemplo do custo médio bate certo: 20 a 400 e 30 a 450 dão 430', () => {
    const tudo = textos(CONTROLO_DE_STOCK).join('\n');
    expect(tudo).toContain('430 MT');
    expect(tudo).toContain('deixa 90 MT de margem');
    expect(tudo).toContain('pensava que ganhava 70 MT');
  });

  it('🔴 não prometem o que o sistema não faz: vender sem internet, cobrar o M-Pesa, abater lotes na venda', () => {
    const tudo = textos(SOFTWARE_PARA_LOJAS).join('\n');
    for (const limite of ['Não vende sem internet', 'Não cobra o M-Pesa', 'Não desconta a venda de um lote']) expect(tudo).toContain(limite);
  });
});
