/**
 * A forma de um documento legal, e das páginas de conteúdo (`features/conteudo`).
 *
 * O texto é escrito à mão em português e não passa pelos catálogos de tradução: é a versão
 * portuguesa que vale, e uma tradução que ninguém reviu juridicamente dizia outra coisa.
 *
 * Num texto, `[palavras](/caminho)` é uma ligação e `**palavras**` é destaque. A lei pede destaque
 * nas cláusulas que limitam direitos (Lei n.º 22/2009, artigo 27, n.º 5).
 */
export type Bloco =
  | string
  | { lista: string[] }
  | { pergunta: string; resposta: string }
  | { tabela: { cabecalho: string[]; linhas: string[][] } };

export interface Seccao {
  /** A âncora no endereço (`/termos#pagamento`). Não muda: há quem guarde a ligação. */
  id: string;
  titulo: string;
  blocos: Bloco[];
}

export interface DocumentoLegal {
  titulo: string;
  resumo: string;
  seccoes: Seccao[];
}
