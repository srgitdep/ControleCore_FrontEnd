import { api } from '@/shared/config/axios';

/**
 * As listas do sistema em ficheiro: `GET /exportacoes/:lista` devolve o PDF, o Excel ou o
 * CSV, e `POST /exportacoes/:lista/email` manda-o em anexo. Uma rota para todas as listas —
 * a chave diz qual, e os filtros são os mesmos da listagem que o ecrã mostra.
 */
export const FORMATOS_EXPORTACAO = ['pdf', 'xlsx', 'csv'] as const;
export type FormatoExportacao = (typeof FORMATOS_EXPORTACAO)[number];

/** Para listas inteiras que não se devem imprimir sem filtro: tudo menos o PDF. */
export const FOLHAS_DE_CALCULO: readonly FormatoExportacao[] = ['xlsx', 'csv'];

type ValorDeFiltro = string | number | boolean | null | undefined | ReadonlyArray<string | number>;
export type FiltrosExportacao = Readonly<Record<string, ValorDeFiltro>>;

/**
 * Os filtros como o servidor os lê: só texto, sem vazios. Um filtro vazio no ecrã («todas
 * as lojas») é um filtro que não se manda — mandado como `''` seria um filtro por nada.
 */
export function limparFiltros(filtros?: FiltrosExportacao): Record<string, string> {
  const limpos: Record<string, string> = {};
  for (const [chave, valor] of Object.entries(filtros ?? {})) {
    if (valor === undefined || valor === null) continue;
    const texto = Array.isArray(valor) ? valor.join(',') : String(valor).trim();
    if (texto !== '') limpos[chave] = texto;
  }
  return limpos;
}

/** O nome do ficheiro no `Content-Disposition` (`attachment; filename="stock-2026-12-18.pdf"`). */
export function nomeDoFicheiro(cabecalho: string | null | undefined, alternativa: string): string {
  if (!cabecalho) return alternativa;
  const codificado = /filename\*=UTF-8''([^;]+)/i.exec(cabecalho);
  if (codificado) {
    try {
      return decodeURIComponent(codificado[1].trim());
    } catch {
      // Mal codificado: segue para a forma simples.
    }
  }
  const simples = /filename="?([^";]+)"?/i.exec(cabecalho);
  return simples?.[1]?.trim() || alternativa;
}

export interface FicheiroExportado {
  blob: Blob;
  nome: string;
}

/**
 * Com `responseType: 'blob'` o erro também chega como `Blob`: sem o ler, o ecrã mostrava a
 * mensagem genérica em vez da do servidor («Sem permissão…», «Atingiu o limite…»).
 */
async function comErroLegivel(erro: unknown): Promise<never> {
  const resposta = (erro as { response?: { data?: unknown } })?.response;
  if (resposta && resposta.data instanceof Blob) {
    try {
      resposta.data = JSON.parse(await resposta.data.text());
    } catch {
      // Não era JSON: fica o erro como veio.
    }
  }
  throw erro;
}

export async function descarregarLista(
  lista: string,
  formato: FormatoExportacao,
  filtros?: FiltrosExportacao,
): Promise<FicheiroExportado> {
  try {
    const resposta = await api.get<Blob>(`/exportacoes/${encodeURIComponent(lista)}`, {
      params: { ...limparFiltros(filtros), formato },
      responseType: 'blob',
    });
    const cabecalho = resposta.headers['content-disposition'] as string | undefined;
    return { blob: resposta.data, nome: nomeDoFicheiro(cabecalho, `${lista}.${formato}`) };
  } catch (erro) {
    return comErroLegivel(erro);
  }
}

export interface EnvioPorEmail {
  para: string;
  formato: FormatoExportacao;
  filtros?: FiltrosExportacao;
  mensagem?: string;
}

export interface ResultadoEnvioPorEmail {
  enviado: true;
  para: string;
  ficheiro: string;
  linhas: number;
}

export async function enviarListaPorEmail(
  lista: string,
  envio: EnvioPorEmail,
): Promise<ResultadoEnvioPorEmail> {
  const { data } = await api.post<ResultadoEnvioPorEmail>(
    `/exportacoes/${encodeURIComponent(lista)}/email`,
    {
      para: envio.para.trim(),
      formato: envio.formato,
      filtros: limparFiltros(envio.filtros),
      mensagem: envio.mensagem?.trim() || undefined,
    },
  );
  return data;
}
