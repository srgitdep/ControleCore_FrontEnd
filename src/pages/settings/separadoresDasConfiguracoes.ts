import { ACESSO_AS_CONFIGURACOES } from '@/router/permissaoDaPagina';

export type SeparadorDasConfiguracoes = 'geral' | 'permissoes';

/**
 * Os separadores das Configurações da Empresa que a pessoa vê, pela ordem da página.
 *
 * Cada um com a regra que tinha antes de ser separador: o **Geral** (fiscalidade e relatório
 * diário) a ADMIN e MANAGER pelo cargo, ou a quem tem `manage:empresa`; as **Permissões** a
 * quem tem `manage:users`, como quando eram uma entrada do menu (até 10/12/2026). Assim
 * ninguém ganha nem perde acesso com a mudança de sítio.
 *
 * Fora do componente para ter testes: o projecto corre os testes em `node`, sem DOM.
 */
export function separadoresVisiveis(
  temCargo: (roles: readonly string[]) => boolean,
  temPermissao: (permissao: string) => boolean,
): SeparadorDasConfiguracoes[] {
  const visiveis: SeparadorDasConfiguracoes[] = [];
  if (temCargo(ACESSO_AS_CONFIGURACOES.cargos) || temPermissao(ACESSO_AS_CONFIGURACOES.geral)) {
    visiveis.push('geral');
  }
  if (temPermissao(ACESSO_AS_CONFIGURACOES.permissoes)) visiveis.push('permissoes');
  return visiveis;
}

/** O separador aberto: o do endereço (`?tab=`) se a pessoa o vê; senão o primeiro que vê. */
export function separadorAberto(
  visiveis: readonly SeparadorDasConfiguracoes[],
  doUrl: string | null,
): SeparadorDasConfiguracoes | null {
  return visiveis.find((s) => s === doUrl) ?? visiveis[0] ?? null;
}
