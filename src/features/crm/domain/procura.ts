/**
 * A procura (pedidos de artigos que a loja não tinha) no CRM — plano §4.17, F2. Como nas
 * notas, o detalhe do evento vem em `dados` (JSON livre): lê-se com cuidado e devolve-se
 * `null` quando não se reconhece, para a cronologia mostrar só o rótulo.
 */

export interface ResumoDaProcura {
  nomeProduto: string;
  quantidade: number | null;
  unidade: string | null;
  lojaNome: string | null;
  causa: { codigo: string; nome: string | null } | null;
}

/** «Omo 1kg · 2 UN · Loja Centro» e a causa, num `PROCURA_REGISTADA`. */
export function resumoDoEventoDeProcura(dados: unknown): ResumoDaProcura | null {
  if (!dados || typeof dados !== 'object') return null;
  const d = dados as Record<string, unknown>;
  if (typeof d.nomeProduto !== 'string' || !d.nomeProduto.trim()) return null;
  const texto = (v: unknown) => (typeof v === 'string' && v.trim() ? v : null);
  const codigo = texto(d.causaCodigo);
  return {
    nomeProduto: d.nomeProduto,
    quantidade: typeof d.quantidade === 'number' && Number.isFinite(d.quantidade) ? d.quantidade : null,
    unidade: texto(d.unidade),
    lojaNome: texto(d.lojaNome),
    causa: codigo ? { codigo, nome: texto(d.causaNome) } : null,
  };
}

/** 2 → «2»; 1.5 → «1,5» (na língua do browser); até três casas, como o servidor aceita. */
export function formatQuantidade(quantidade: number, locale?: string): string {
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 3 }).format(quantidade);
}
