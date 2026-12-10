/**
 * Quem pode abrir uma rota protegida.
 *
 * Fora do componente para ter testes: o projecto corre os testes em `node`, sem DOM, e esta
 * é a regra que decide se alguém vê uma página ou é mandado para o painel.
 *
 * ## Cargo **ou** permissão
 *
 * Até aos perfis próprios por empresa (Permissões, Parte 2), uma rota era só por cargo. Com
 * perfis criados pela empresa, o servidor passou a aceitar um «Utilizador» com um perfil que
 * inclui, por exemplo, o Financeiro — e a página recusava-o na mesma. `permissaoAlternativa`
 * é a permissão que, por si só, abre a rota.
 *
 * `requiredPermission` continua a ser o contrário: uma exigência **além** do cargo (o ecrã de
 * Permissões aceita gestores, mas só com `manage:users`). Quem entra pela permissão
 * alternativa não volta a ser verificado: já provou ter a permissão.
 */

export interface EntradaDeAcesso {
  roles?: string[];
  /** Uma ou várias; basta uma. Sem `roles`, é só pela permissão (`permissaoDaPagina.ts`). */
  requiredPermission?: string | readonly string[];
  /** De várias, basta uma. */
  permissaoAlternativa?: string | readonly string[];
}

export type ResultadoDeAcesso = 'permitido' | 'sem_cargo' | 'sem_permissao';

export function decidirAcesso(
  { roles, requiredPermission, permissaoAlternativa }: EntradaDeAcesso,
  temCargo: (roles: string[]) => boolean,
  temPermissao: (permissao: string) => boolean,
): ResultadoDeAcesso {
  const peloCargo = !roles || temCargo(roles);
  const alternativas: readonly string[] =
    permissaoAlternativa === undefined
      ? []
      : typeof permissaoAlternativa === 'string'
        ? [permissaoAlternativa]
        : permissaoAlternativa;
  const pelaPermissao = alternativas.some(temPermissao);

  if (!peloCargo && !pelaPermissao) return 'sem_cargo';
  const exigidas: readonly string[] =
    requiredPermission === undefined
      ? []
      : typeof requiredPermission === 'string'
        ? [requiredPermission]
        : requiredPermission;
  if (exigidas.length > 0 && !pelaPermissao && !exigidas.some(temPermissao)) {
    return 'sem_permissao';
  }
  return 'permitido';
}
