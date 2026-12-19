import i18n from '@/i18n';

/**
 * O nome de um cliente para mostrar: o nome, senão o telefone, senão «Cliente sem nome».
 *
 * O nome deixou de ser obrigatório (plano §4.17): ao balcão, muitas vezes a pessoa só diz
 * o número. Sem isto, a lista, a ficha e o POS mostravam uma linha em branco — e um
 * cliente sem nome à vista não se distingue de um erro.
 *
 * É a mesma regra do backend (`shared/nome-de-exibicao.ts`). Usar só para mostrar: para
 * enviar à API, ou para preencher o campo «Nome» de um formulário, usar `cliente.nome`.
 */
export function nomeDeExibicao(cliente: {
  nome?: string | null;
  telefone?: string | null;
}): string {
  const nome = cliente.nome?.trim();
  if (nome) return nome;
  const telefone = cliente.telefone?.trim();
  if (telefone) return telefone;
  return i18n.t('comum:cliente.sem_nome');
}
