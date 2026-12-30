interface ErroDaApi {
  response?: { status?: number; data?: { codigo?: string } };
}

/**
 * Se, depois deste erro, não se sabe se a venda ficou registada: não houve resposta, ou quem
 * respondeu foi um servidor em falha. Uma recusa (4xx) é certa: a venda não foi feita.
 */
export function respostaIncerta(erro: unknown): boolean {
  const status = (erro as ErroDaApi)?.response?.status;
  return status === undefined || status >= 500;
}

/** O servidor já tem esta venda, mas com outros artigos, cliente, desconto ou pagamento. */
export function jaRegistadaDiferente(erro: unknown): boolean {
  return (erro as ErroDaApi)?.response?.data?.codigo === 'venda.ja_registada_diferente';
}
