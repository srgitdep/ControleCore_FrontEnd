/**
 * Se uma entrada do menu aparece a quem tem estes cargos e estas permissões.
 *
 * Fora do componente para ter testes: o projecto corre os testes em `node`, sem DOM.
 *
 * ## Cargo **ou** permissão, salvo `soPelaPermissao`
 *
 * Por omissão uma entrada aparece a quem tem um dos `roles` **ou** uma das `permissao`. Mas o
 * servidor não dá acesso fixo a nenhum cargo (só ADMIN e SUPER_ADMIN passam sempre): um
 * gestor cujo perfil não tem o Financeiro via a entrada e cada pedido da página dava 403.
 * Com `soPelaPermissao`, o cargo não chega — só a permissão mostra a entrada. ADMIN e
 * SUPER_ADMIN continuam a vê-la, porque `hasPermission` lhes diz sempre que sim.
 */

export interface RegraDaEntrada {
  roles?: readonly string[];
  /** `acção:recurso`; basta uma. */
  permissao?: string | readonly string[];
  /** O cargo não chega: só a permissão mostra a entrada. */
  soPelaPermissao?: boolean;
}

export function entradaVisivel(
  entrada: RegraDaEntrada,
  temCargo: (roles: readonly string[]) => boolean,
  temPermissao: (permissao: string) => boolean,
): boolean {
  const permissoes: readonly string[] =
    entrada.permissao === undefined
      ? []
      : typeof entrada.permissao === 'string'
        ? [entrada.permissao]
        : entrada.permissao;
  const porPermissao = permissoes.some(temPermissao);
  if (entrada.soPelaPermissao) return porPermissao;

  const porCargo = !entrada.roles || temCargo(entrada.roles);
  return porCargo || porPermissao;
}
