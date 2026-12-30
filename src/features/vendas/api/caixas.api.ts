import { api } from '@/shared/config';
import type { VendaDaSessao } from './vendas.api';

/** Quem tem um caixa aberto: vem em cada caixa da lista do PDV e da gestão. */
export interface OcupacaoDoCaixa {
  sessaoId: string;
  operadorId: string;
  operadorNome: string;
  desde: string;
  saldoInicial: number;
}

/** O que o fecho apurou, em meticais arredondados ao cêntimo. */
export interface ApuramentoFecho {
  vendasNumerario: number;
  reforcos: number;
  sangrias: number;
  saldoFinalCalculado: number;
  diferenca: number;
}

export interface PaginaDeSessoes {
  itens: any[];
  total: number;
  pagina: number;
  limite: number;
}

export const obterCaixasDisponiveis = async () => {
  const { data } = await api.get('/caixas/disponiveis');
  return data;
};

/**
 * A sessão aberta do operador, ou `null` se não tem nenhuma (o backend responde 404).
 *
 * Só o 404 quer dizer «sem sessão». Uma falha de rede ou do servidor é lançada: tratá-la como
 * «sem sessão» fazia o PDV pedir para abrir caixa a quem já o tinha aberto, e a tentativa
 * acabava em «Já tem uma sessão aberta».
 */
export const obterMinhaSessao = async () => {
  try {
    const { data } = await api.get('/caixas/sessao/atual');
    return data;
  } catch (error: any) {
    if (error?.response?.status === 404) return null;
    throw error;
  }
};

export const obterHistoricoSessoes = async (pagina = 1, limite = 20): Promise<PaginaDeSessoes> => {
  const { data } = await api.get('/caixas/sessoes/historico', { params: { pagina, limite } });
  return data;
};

export const obterVendasDaSessao = async (sessaoId: string): Promise<VendaDaSessao[]> => {
  const { data } = await api.get(`/caixas/sessoes/${sessaoId}/vendas`);
  return data;
};

export const abrirSessao = async (caixaId: string, saldoInicial: number) => {
  const { data } = await api.post(`/caixas/${caixaId}/abrir`, { saldoInicial });
  return data;
};

export const fecharSessao = async (sessaoId: string, payload: { saldoDeclarado: number; observacoes?: string }) => {
  const { data } = await api.post(`/caixas/sessao/${sessaoId}/fechar`, payload);
  return data;
};

/** Um gestor fecha a sessão de outro operador (saiu sem fechar, ou foi desactivado). */
export const fecharSessaoPeloGestor = async (
  sessaoId: string,
  payload: { saldoDeclarado: number; observacoes: string },
) => {
  const { data } = await api.post(`/caixas/gestao/sessao/${sessaoId}/fechar`, payload);
  return data;
};

export const registrarSangria = async (sessaoId: string, payload: { valor: number; motivo: string }) => {
  const { data } = await api.post(`/caixas/sessao/${sessaoId}/sangria`, payload);
  return data;
};

export const registrarReforco = async (sessaoId: string, payload: { valor: number; motivo: string }) => {
  const { data } = await api.post(`/caixas/sessao/${sessaoId}/reforco`, payload);
  return data;
};

// ─── GESTÃO FÍSICA DOS CAIXAS ──────────────────────────────────────────
export const getAllCaixas = async () => {
  const { data } = await api.get('/caixas/gestao');
  return data;
};

export const criarCaixa = async (caixa: { lojaId: string; nome: string }) => {
  const { data } = await api.post(`/caixas/gestao/${caixa.lojaId}`, { nome: caixa.nome });
  return data;
};

export const atualizarCaixa = async (id: string, caixa: { nome?: string; isActive?: boolean }) => {
  const { data } = await api.patch(`/caixas/gestao/${id}`, caixa);
  return data;
};

export const removerCaixa = async (id: string) => {
  const { data } = await api.delete(`/caixas/gestao/${id}`);
  return data;
};
