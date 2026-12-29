/**
 * Se um erro é uma página (ou o seu CSS) que não se conseguiu descarregar, e não um erro do
 * código da página.
 *
 * Acontece em dois casos: sem ligação, e a seguir a uma publicação — os ficheiros têm hash no
 * nome, e quem deixou o sistema aberto pede os da versão anterior, que já não existem.
 *
 * Cada browser escreve a sua mensagem, e não há código de erro comum.
 */
const MENSAGENS = [
  /failed to fetch dynamically imported module/i, // Chrome, Edge, Android
  /error loading dynamically imported module/i, // Firefox
  /importing a module script failed/i, // Safari
  /unable to preload css/i, // o carregador do Vite
];

export function eFalhaDeCarregamento(erro: unknown): boolean {
  if (!(erro instanceof Error)) return false;
  return MENSAGENS.some((m) => m.test(erro.message));
}
