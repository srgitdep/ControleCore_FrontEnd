import type { EstadoProcura } from '@/features/pedidos-cliente/api/pedidosCliente.api';

/**
 * A procura (pedidos de artigos que a loja não tinha) no CRM — plano §4.17, F2. Como nas
 * notas, o detalhe do evento vem em `dados` (JSON livre): lê-se com cuidado e devolve-se
 * `null` quando não se reconhece, para a cronologia mostrar só o rótulo.
 */

export const ESTADOS_PROCURA: readonly EstadoProcura[] = [
  'ABERTO',
  'RECUPERADO',
  'PERDIDO',
  'DUPLICADO',
];

export interface QuantidadePorUnidade {
  unidade: string;
  quantidade: number;
}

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

/**
 * As quantidades de um agregado nunca se somam entre unidades diferentes: «5 UN · 2,5 KG».
 * Vazio devolve «—» para não deixar cartões e tabelas em branco.
 */
export function formatQuantidades(
  quantidades: readonly QuantidadePorUnidade[],
  locale?: string,
): string {
  if (quantidades.length === 0) return '—';
  return quantidades
    .map((q) => `${formatQuantidade(q.quantidade, locale)} ${q.unidade}`)
    .join(' · ');
}

/**
 * Remove strings vazias e nulos dos filtros antes de os enviar: no servidor, os DTOs usam
 * `@IsOptional() @IsNotEmpty()` e um parâmetro vazio devolvia 400.
 */
export function limparParamsProcura<T extends Record<string, unknown>>(filtro: T): Partial<T> {
  const limpo: Partial<T> = {};
  for (const [chave, valor] of Object.entries(filtro)) {
    if (valor === undefined || valor === null) continue;
    if (typeof valor === 'string' && !valor.trim()) continue;
    limpo[chave as keyof T] = (typeof valor === 'string' ? valor.trim() : valor) as T[keyof T];
  }
  return limpo;
}

export function periodoInvalido(desde: string, ate: string): boolean {
  return Boolean(desde && ate && desde > ate);
}

/**
 * Dar um pedido como perdido exige uma causa (a escolhida agora, ou a que o pedido já
 * tinha). Espelha a validação do servidor para o erro aparecer junto ao campo antes do envio.
 */
export function precisaDeCausaParaPerdido(
  estado: EstadoProcura,
  causaActualId: string | null | undefined,
  causaEscolhidaId: string,
): boolean {
  return estado === 'PERDIDO' && !causaEscolhidaId.trim() && !causaActualId;
}

export interface DetalheErroApi {
  status?: number;
  codigo?: string;
  campo?: string;
}

export function detalheErroApi(erro: unknown): DetalheErroApi {
  const resposta = (
    erro as {
      response?: { status?: number; data?: { codigo?: unknown; campo?: unknown } };
    }
  )?.response;
  return {
    status: resposta?.status,
    codigo: typeof resposta?.data?.codigo === 'string' ? resposta.data.codigo : undefined,
    campo: typeof resposta?.data?.campo === 'string' ? resposta.data.campo : undefined,
  };
}

export function eConflitoDeVersao(erro: unknown): boolean {
  const { status, codigo } = detalheErroApi(erro);
  return status === 409 && codigo === 'crm.conflito_versao';
}

export function eClienteJaAssociado(erro: unknown): boolean {
  const { status, codigo } = detalheErroApi(erro);
  return status === 409 && codigo === 'crm.procura.cliente_ja_associado';
}
