/**
 * Uma lista vazia que é sempre a mesma, para as tabelas «ainda sem dados».
 *
 * `data: lista ?? []` cria um array novo a cada render enquanto o pedido não chega (ou se falha), e o TanStack Table
 * trata uma `data` nova como mudança: repõe a página, o que volta a renderizar. Um ciclo sem fim que congela a página
 * inteira assim que alguma coisa a redesenha — abrir ou fechar o menu lateral, por exemplo.
 */
export const LISTA_VAZIA: never[] = [];
