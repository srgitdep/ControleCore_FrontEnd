import { COMPLEMENTOS, ESCALOES_UTILIZADOR } from '@/features/landing/precos.dados';
import type { DocumentoLegal } from '@/features/legal/tipos';
import { CONTACTO, PRECO_MINIMO, emMeticais, plano } from './factos';

/**
 * `/software-para-supermercados-e-lojas`. Só diz o que o sistema faz, e também o que não faz: uma
 * funcionalidade que mude no código muda aqui no mesmo commit, com a data em `seo/paginas.ts`.
 */
const [loja, rede, enterprise] = (['loja', 'rede', 'enterprise'] as const).map(plano);
const lojaAdicional = COMPLEMENTOS.find((c) => c.codigo === 'loja_adicional')!;
const precosPorUtilizador = ESCALOES_UTILIZADOR.map((e) => e.preco);

export const SOFTWARE_PARA_LOJAS: DocumentoLegal = {
  titulo: 'Software para supermercados, mercearias e lojas em Moçambique',
  resumo: `Para gerir uma loja ou um supermercado precisa de um programa que junte a caixa, o stock, as compras e as contas no mesmo sítio. O ControlBusiness faz isso: abre no browser, está em português e custa desde ${PRECO_MINIMO} por mês, sem IVA. Nesta página está o que faz, para quem serve e o que não faz.`,
  seccoes: [
    {
      id: 'o-que-resolve',
      titulo: 'O que um programa de gestão de loja tem de resolver',
      blocos: [
        'Um bom programa responde às perguntas que se fazem todos os dias ao balcão, sem ninguém ter de juntar folhas de cálculo.',
        {
          tabela: {
            cabecalho: ['Pergunta', 'Onde está a resposta no ControlBusiness'],
            linhas: [
              ['A caixa bateu certo?', 'No fecho da sessão: valor esperado, valor contado e diferença, com o nome de quem contou.'],
              ['O que está a acabar?', 'No alerta de stock mínimo, por armazém.'],
              ['Quanto ganhei hoje?', 'No painel: vendas e margem, calculada com o custo médio dos produtos vendidos.'],
              ['O fornecedor entregou tudo?', 'Na recepção, conferida linha a linha contra a encomenda. O que falta fica pendente.'],
              ['Quanto me deve este cliente?', 'Na ficha do cliente: limite de crédito e saldo em dívida (a partir do plano Rede).'],
              ['Quem mudou este preço?', 'No histórico, com o autor, a hora e o valor anterior.'],
            ],
          },
        },
      ],
    },
    {
      id: 'um-dia-na-loja',
      titulo: 'Um dia na loja, do princípio ao fim',
      blocos: [
        {
          lista: [
            '**Abrir a caixa.** O operador indica o dinheiro que está na gaveta. Cada caixa tem uma só sessão aberta de cada vez, com um responsável.',
            '**Vender.** Procura-se o produto pelo nome ou lê-se o código de barras, com um leitor ligado ao computador ou com a câmara do telemóvel. O stock desce logo.',
            '**Receber.** Dinheiro, cartão, M-Pesa e e-Mola, e pode juntar vários na mesma venda. O recibo imprime-se ou segue por e-mail.',
            '**Tirar ou pôr dinheiro na gaveta.** Cada sangria e cada reforço ficam registados com o motivo.',
            '**Fechar.** Conta-se o dinheiro e o sistema mostra a diferença.',
            '**No dia seguinte.** O gestor da loja recebe por e-mail o resumo da véspera: vendas, margem, meios de pagamento, produtos mais vendidos e stock a repor.',
          ],
        },
      ],
    },
    {
      id: 'qual-o-plano',
      titulo: 'Que plano serve para cada negócio',
      blocos: [
        {
          tabela: {
            cabecalho: ['Negócio', 'Plano', 'Preço por mês, sem IVA', 'Inclui'],
            linhas: [
              ['Mercearia, boutique ou loja única', 'Loja', emMeticais(loja.mensal), `${loja.lojas} loja, 1 armazém e ${loja.utilizadores} utilizadores`],
              ['Supermercado ou grupo de lojas', 'Rede', emMeticais(rede.mensal), `${rede.lojas} lojas, armazéns sem limite e ${rede.utilizadores} utilizadores`],
              ['Rede grande, com contas e pessoal', 'Enterprise', emMeticais(enterprise.mensal), `Lojas e armazéns sem limite e ${enterprise.utilizadores} utilizadores`],
            ],
          },
        },
        `Uma loja a mais custa ${emMeticais(lojaAdicional.preco)} por mês. Um utilizador a mais custa entre ${emMeticais(Math.min(...precosPorUtilizador))} e ${emMeticais(Math.max(...precosPorUtilizador))}, conforme o número. Quem paga o ano inteiro tem dois meses grátis. A tabela completa, com o que cada plano não inclui, está na [página de preços](/precos).`,
      ],
    },
    {
      id: 'supermercados',
      titulo: 'O que interessa num supermercado',
      blocos: [
        'Um supermercado tem muitos artigos, várias caixas ao mesmo tempo e produtos que se estragam. Para isso, o sistema tem:',
        {
          lista: [
            '**Prazos de validade.** Regista o lote e a validade quando a mercadoria entra, e mostra o que já expirou e o que está a chegar ao fim.',
            '**Várias caixas em simultâneo**, cada uma com o seu operador e o seu fecho.',
            '**Promoções e preço de atacado**, que passa a valer a partir da quantidade que definir.',
            '**Inventário por prateleira.** Quem conta não vê a quantidade que o sistema espera, por isso conta mesmo.',
          ],
        },
        'As regras de cada uma estão na página sobre [controlo de stock](/controlo-de-stock).',
      ],
    },
    {
      id: 'o-que-nao-faz',
      titulo: 'O que o ControlBusiness não faz',
      blocos: [
        'É melhor saber antes de comprar:',
        {
          lista: [
            '**Não vende sem internet.** A caixa precisa de ligação para registar cada venda.',
            '**Não cobra o M-Pesa nem o cartão por si.** Regista com que meio o cliente pagou. A cobrança faz-se no telemóvel ou no terminal, como hoje.',
            '**Não desconta a venda de um lote.** A venda desce o stock do produto. O sistema recomenda de que lote tirar, mas quem repõe a prateleira é que segue essa ordem.',
            '**Não substitui o contabilista.** Organiza os registos e faz as contas, mas as declarações continuam a ser responsabilidade da empresa.',
          ],
        },
      ],
    },
    {
      id: 'como-escolher',
      titulo: 'Como escolher, seja qual for o programa',
      blocos: [
        'Faça estas cinco perguntas a qualquer fornecedor, incluindo a nós:',
        {
          lista: [
            '**Quanto custa por mês, com todas as lojas e pessoas que tenho?** Peça o valor por escrito.',
            '**O que acontece quando a internet falha?**',
            '**Posso levar os meus dados se sair?** Pergunte em que formato e se é pago.',
            '**Quem pode mudar um preço ou anular uma venda, e fica registado?**',
            '**Podemos fechar uma caixa agora, com números meus?** Uma demonstração com dados inventados mostra pouco.',
          ],
        },
        'As nossas respostas estão nas [perguntas frequentes](/perguntas-frequentes).',
      ],
    },
    {
      id: 'comecar',
      titulo: 'Como se começa',
      blocos: [
        'Começa-se por uma loja e uma caixa, ao lado do que já usa. Só se passa às outras quando o fecho do dia bater certo.',
        `O primeiro passo é uma conversa de meia hora, sem compromisso, para ver quantas lojas, armazéns e caixas tem e se o sistema serve. Marque por ${CONTACTO}.`,
      ],
    },
  ],
};
