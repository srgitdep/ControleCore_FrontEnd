import { describe, expect, it } from 'vitest';

import { PAGINAS_PUBLICAS } from '@/seo/paginas';
import { EMPRESA } from '@/shared/config/empresa';
import { PRIVACIDADE } from './privacidade';
import { TERMOS } from './termos';
import { partesDoTexto } from './texto';
import type { DocumentoLegal } from './tipos';

const textos = (d: DocumentoLegal) =>
  d.seccoes.flatMap((s) =>
    s.blocos.flatMap((b) => (typeof b === 'string' ? [b] : 'lista' in b ? b.lista : [b.tabela.cabecalho, ...b.tabela.linhas].flat())),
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

  it('identifica a empresa', () => {
    const tudo = textos(documento).join('\n');
    for (const dado of [EMPRESA.NOME_LEGAL, EMPRESA.NUIT, EMPRESA.EMAIL, EMPRESA.TELEFONES[0].texto]) expect(tudo).toContain(dado);
  });

  it('cada linha de uma tabela tem todas as colunas', () => {
    for (const b of documento.seccoes.flatMap((s) => s.blocos)) {
      if (typeof b === 'string' || !('tabela' in b)) continue;
      for (const linha of b.tabela.linhas) expect(linha, linha[0]).toHaveLength(b.tabela.cabecalho.length);
    }
  });
});
