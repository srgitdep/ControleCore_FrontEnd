/**
 * O mês de uma despesa de loja, `AAAA-MM` — o mesmo formato que o backend usa na
 * `competencia`. Contas feitas no relógio local: quem escolhe o mês está em Maputo.
 */

export function competenciaDe(data: Date): string {
  return `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}`;
}

/** O mês `delta` meses depois (ou antes, se negativo). */
export function deslocarCompetencia(competencia: string, delta: number): string {
  const [ano, mes] = competencia.split('-').map(Number);
  return competenciaDe(new Date(ano, mes - 1 + delta, 1));
}

/** `[ano, mês 1–12]`. */
export function partesDaCompetencia(competencia: string): [number, number] {
  const [ano, mes] = competencia.split('-').map(Number);
  return [ano, mes];
}

/**
 * A data a propor para uma despesa nova (`AAAA-MM-DD`): hoje se o mês escolhido é o
 * corrente, senão o dia 1 desse mês — para a despesa cair no mês que se está a ver.
 */
export function vencimentoSugerido(competencia: string, hoje: Date = new Date()): string {
  if (competenciaDe(hoje) === competencia) {
    return `${competencia}-${String(hoje.getDate()).padStart(2, '0')}`;
  }
  return `${competencia}-01`;
}
