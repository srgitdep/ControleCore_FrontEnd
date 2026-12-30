import type { DocumentoLegal } from '@/features/legal/tipos';
import { CONTACTO, emMeticais } from './factos';

/**
 * `/controlo-de-stock`. As regras são as do código da API: custo médio em `compra/domain/custo-medio.ts`,
 * recomendações em `necessidade/domain`, divergências em `inventory/domain`. Mudam lá, mudam aqui.
 */

/** O exemplo do custo médio, feito com a mesma conta da API. */
const HAVIA = { quantidade: 20, custo: 400 };
const ENTRARAM = { quantidade: 30, custo: 450 };
const PRECO_DE_VENDA = 520;
const total = HAVIA.quantidade + ENTRARAM.quantidade;
const valor = HAVIA.quantidade * HAVIA.custo + ENTRARAM.quantidade * ENTRARAM.custo;
const medio = valor / total;

export const CONTROLO_DE_STOCK: DocumentoLegal = {
  titulo: 'Controlo de stock em várias lojas e armazéns',
  resumo:
    'Controlar o stock de várias lojas é saber três coisas de cada produto: quanto há em cada armazém, quanto já está prometido e quanto custou. No ControlBusiness, cada venda, compra, transferência e correcção mexe no armazém certo e deixa registo. Em baixo estão as regras, com um exemplo de custo médio em meticais.',
  seccoes: [
    {
      id: 'quatro-numeros',
      titulo: 'Os quatro números de cada produto',
      blocos: [
        'Dizer «há 40 sacos» não chega. Alguns podem já ter destino, e outros podem vir a caminho. O sistema separa os quatro números, em cada armazém:',
        {
          tabela: {
            cabecalho: ['Número', 'O que é', 'Exemplo: arroz de 5 kg'],
            linhas: [
              ['Físico', 'O que está no armazém', '40 sacos'],
              ['Reservado', 'O que já está prometido a outra loja ou a um pedido online', '12 sacos'],
              ['Disponível', 'O que ainda se pode vender: físico menos reservado', '28 sacos'],
              ['Em trânsito', 'O que saiu de outro armazém e ainda não chegou', '10 sacos'],
            ],
          },
        },
      ],
    },
    {
      id: 'movimentos',
      titulo: 'O que faz o stock mexer',
      blocos: [
        {
          lista: [
            '**Compra.** Entra o que se contou na recepção, e não o que diz a factura.',
            '**Venda.** Sai do armazém da loja no momento da venda. Se a venda for anulada, volta.',
            '**Transferência.** Sai de um armazém e entra no outro, em dois passos.',
            '**Correcção.** Quebra, furto ou engano. Pede um motivo, e a correcção fica no histórico em vez de apagar o número antigo.',
          ],
        },
        'Cada movimento guarda quem o fez e quando. É isso que permite responder a «porque é que faltam três?».',
      ],
    },
    {
      id: 'transferencias',
      titulo: 'Passar mercadoria de uma loja para outra',
      blocos: [
        'Uma transferência tem quatro passos, para a mercadoria nunca ficar sem dono:',
        {
          lista: [
            '**Pedida.** A loja que precisa diz o quê e quanto. Um pedido pode levar vários produtos.',
            '**Aprovada.** A quantidade fica reservada na origem, e a caixa já não a consegue vender.',
            '**Expedida.** Sai da origem e fica em trânsito.',
            '**Recebida.** O destino conta o que chegou. Se chegou menos, a diferença fica registada como perda, com o seu custo.',
          ],
        },
        'O custo do produto viaja com ele, por isso a margem na loja de destino continua certa. As transferências existem a partir do plano Rede ([ver planos](/precos)).',
      ],
    },
    {
      id: 'custo-medio',
      titulo: 'Quanto custou: o custo médio ponderado',
      blocos: [
        'Quando o preço de compra muda, a mesma prateleira tem produtos comprados a preços diferentes. O custo médio ponderado junta-os num só valor: divide-se o que tudo custou pelo número de unidades.',
        {
          tabela: {
            cabecalho: ['Sacos de arroz', 'Quantidade', 'Custo de cada um', 'Valor'],
            linhas: [
              ['Já havia', `${HAVIA.quantidade}`, emMeticais(HAVIA.custo), emMeticais(HAVIA.quantidade * HAVIA.custo)],
              ['Entraram', `${ENTRARAM.quantidade}`, emMeticais(ENTRARAM.custo), emMeticais(ENTRARAM.quantidade * ENTRARAM.custo)],
              ['Ficam', `${total}`, emMeticais(medio), emMeticais(valor)],
            ],
          },
        },
        `Vendido a ${emMeticais(PRECO_DE_VENDA)} sem IVA, cada saco deixa ${emMeticais(PRECO_DE_VENDA - medio)} de margem. Se usasse só o último preço de compra, pensava que ganhava ${emMeticais(PRECO_DE_VENDA - ENTRARAM.custo)}.`,
        'O sistema refaz esta conta sozinho em cada recepção, para cada armazém.',
      ],
    },
    {
      id: 'reposicao',
      titulo: 'Saber o que repor, antes de faltar',
      blocos: [
        'Em todos os planos define um mínimo por produto e por armazém. Quando o stock chega ao mínimo, o produto entra na lista de alertas.',
        'A partir do plano Rede há também um painel de necessidades, que compara o stock com as vendas de cada loja e recomenda uma destas acções:',
        {
          lista: [
            '**Transferir**, se outra loja tiver a mais. Vem antes de comprar.',
            '**Comprar**, se nenhuma tiver.',
            '**Aguardar**, se já vem mercadoria a caminho.',
            '**Não comprar**, se há stock parado ou em excesso.',
          ],
        },
      ],
    },
    {
      id: 'validades',
      titulo: 'Prazos de validade',
      blocos: [
        'Ao receber mercadoria pode registar o lote e a validade. O sistema mostra o que já expirou, o que está em risco e o que se aproxima do fim, e em que armazém está.',
        'Para tirar mercadoria, recomenda primeiro o lote que acaba mais cedo (a regra FEFO, do inglês «o primeiro a expirar é o primeiro a sair»). Os lotes expirados ou bloqueados nunca entram na recomendação.',
        '**Um limite a conhecer:** a venda na caixa desce o stock do produto, mas não o de um lote em particular. A ordem de saída é seguida por quem repõe a prateleira.',
      ],
    },
    {
      id: 'inventario',
      titulo: 'Contar o stock',
      blocos: [
        {
          lista: [
            '**A contagem é às cegas.** Quem conta não vê a quantidade que o sistema espera.',
            '**Conta-se por prateleira**, no telemóvel ou com a folha de contagem impressa. As prateleiras podem ser distribuídas por várias pessoas.',
            '**Só se volta a contar o que interessa.** Define uma tolerância em quantidade, em percentagem ou em meticais. O que passar dela pede uma segunda contagem.',
            '**O gestor decide** as diferenças que ficam, e o ajuste guarda o nome dele.',
          ],
        },
        'As vendas feitas durante a contagem são descontadas, por isso não é preciso fechar a loja.',
      ],
    },
    {
      id: 'erros',
      titulo: 'Cinco hábitos que estragam o stock',
      blocos: [
        'Nenhum programa resolve isto sozinho. São hábitos da equipa:',
        {
          lista: [
            'Arrumar a mercadoria antes de a conferir com a encomenda.',
            'Levar produtos de uma loja para outra sem registar.',
            'Corrigir quantidades sem escrever o motivo.',
            'Deitar fora o que se estragou sem dar baixa.',
            'Contar tudo uma vez por ano, em vez de contar um pouco todas as semanas.',
          ],
        },
      ],
    },
    {
      id: 'comecar',
      titulo: 'Ver com um produto seu',
      blocos: [
        `Traga a última contagem de stock. Em meia hora mostramos um produto a ser comprado, transferido, vendido e contado. Marque por ${CONTACTO}, ou veja primeiro [o que o sistema faz numa loja](/software-para-supermercados-e-lojas).`,
      ],
    },
  ],
};
