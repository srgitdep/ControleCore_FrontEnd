import { ESCALOES_UTILIZADOR } from '@/features/landing/precos.dados';
import type { DocumentoLegal } from '@/features/legal/tipos';
import precos from '@/locales/pt/precos.json';
import { CONTACTO, emMeticais, plano } from './factos';

/**
 * `/perguntas-frequentes`. As que também estão na página de preços vêm do mesmo catálogo, para as
 * duas páginas nunca responderem coisas diferentes. Os prazos são os dos termos.
 */
const daPaginaDePrecos = (codigo: keyof typeof precos.pergunta) => ({
  pergunta: precos.pergunta[codigo].p,
  resposta: precos.pergunta[codigo].r,
});

const [loja, rede, enterprise] = (['loja', 'rede', 'enterprise'] as const).map(plano);
const precosPorUtilizador = ESCALOES_UTILIZADOR.map((e) => e.preco);

export const PERGUNTAS_FREQUENTES: DocumentoLegal = {
  titulo: 'Perguntas frequentes',
  resumo:
    'As perguntas que nos fazem antes de começar, com respostas curtas: preço, internet, telemóvel, instalação, formação e dados.',
  seccoes: [
    {
      id: 'preco',
      titulo: 'Preço',
      blocos: [
        {
          pergunta: 'Quanto custa o ControlBusiness?',
          resposta: `Há três planos: Loja, a ${emMeticais(loja.mensal)} por mês; Rede, a ${emMeticais(rede.mensal)}; e Enterprise, a ${emMeticais(enterprise.mensal)}. Pagando o ano inteiro, dois meses são grátis. O que cada um inclui está na [página de preços](/precos).`,
        },
        daPaginaDePrecos('iva'),
        {
          pergunta: 'Quantas pessoas podem usar?',
          resposta: `O plano Loja inclui ${loja.utilizadores} utilizadores, o Rede ${rede.utilizadores} e o Enterprise ${enterprise.utilizadores}. Cada pessoa a mais custa entre ${emMeticais(Math.min(...precosPorUtilizador))} e ${emMeticais(Math.max(...precosPorUtilizador))} por mês, conforme o número.`,
        },
        daPaginaDePrecos('mudar_plano'),
        daPaginaDePrecos('passar_limite'),
        daPaginaDePrecos('deixar_pagar'),
        {
          pergunta: 'Como cancelo?',
          resposta: 'Por escrito, quando quiser. O acesso continua até ao fim do período já pago. As regras completas estão nos [termos](/termos).',
        },
      ],
    },
    {
      id: 'internet-e-equipamento',
      titulo: 'Internet e equipamento',
      blocos: [
        {
          pergunta: 'Funciona sem internet?',
          resposta: 'Não. A caixa precisa de ligação para registar cada venda. Se a internet da loja falhar, pode usar os dados móveis de um telemóvel até ela voltar.',
        },
        daPaginaDePrecos('servidores'),
        {
          pergunta: 'De que equipamento preciso?',
          resposta: 'De um computador, tablet ou telemóvel com um browser actualizado. Um leitor de código de barras ligado ao computador funciona na caixa, e o recibo sai pela impressora que esse computador já usa.',
        },
        {
          pergunta: 'Que meios de pagamento posso registar?',
          resposta: 'Dinheiro, cartão, M-Pesa e e-Mola, e vários na mesma venda. O sistema regista o pagamento, mas não faz a cobrança: essa continua no telemóvel ou no terminal.',
        },
      ],
    },
    {
      id: 'telemovel',
      titulo: 'Telemóvel',
      blocos: [
        {
          pergunta: 'Posso usar no telemóvel?',
          resposta: 'Sim, pelo browser, em Android e em iPhone. Não é preciso descarregar nada de uma loja de aplicações.',
        },
        {
          pergunta: 'O telemóvel lê códigos de barras?',
          resposta: 'Sim. A câmara serve de leitor, tanto na caixa como na contagem de stock.',
        },
      ],
    },
    {
      id: 'comecar',
      titulo: 'Começar',
      blocos: [
        {
          pergunta: 'Posso ver o sistema antes de pagar?',
          resposta: `Sim. Marcamos uma demonstração de meia hora, sem compromisso e sem pedir cartão, com um produto seu. Contacte-nos por ${CONTACTO}.`,
        },
        {
          pergunta: 'Como passo os meus produtos para o sistema?',
          resposta: 'A instalação é assistida: envia-nos os ficheiros que já tem, com produtos, preços e stock, e nós ajudamos a carregá-los. Depois cria e altera os produtos no próprio sistema.',
        },
        {
          pergunta: 'Tenho de parar a loja para mudar de sistema?',
          resposta: 'Não. Começa-se por uma loja e uma caixa, ao lado do que já usa. Só se passa às outras quando o fecho do dia bater certo.',
        },
        {
          pergunta: 'Há formação para a equipa?',
          resposta: 'Sim. Acompanhamos a primeira loja a arrancar, e a equipa dela ajuda depois a formar as seguintes.',
        },
        {
          pergunta: 'Em que línguas está o sistema?',
          resposta: 'Em português, inglês e mandarim. Cada pessoa escolhe a sua, e a escolha não muda a dos outros.',
        },
      ],
    },
    {
      id: 'dados',
      titulo: 'Os seus dados',
      blocos: [
        {
          pergunta: 'De quem são os dados que ponho no sistema?',
          resposta: 'Da sua empresa. Usamo-los só para prestar o serviço, e os dados de cada empresa estão separados dos das outras.',
        },
        {
          pergunta: 'Onde ficam guardados?',
          resposta: 'Em servidores na Alemanha, com uma cópia de segurança cifrada todos os dias. A lista dos serviços que usamos está na [política de privacidade](/privacidade).',
        },
        {
          pergunta: 'Posso levar os meus dados se sair?',
          resposta: 'Sim, sem custo. Enquanto tem acesso, exporta as listas para Excel, CSV ou PDF. Depois de cancelar, guardamos os dados durante 90 dias para que os possa pedir.',
        },
        {
          pergunta: 'Um empregado vê tudo?',
          resposta: 'Não. Cada pessoa tem um perfil, e só vê e faz o que esse perfil permite. O que altera fica registado com o nome, a hora e o valor anterior.',
        },
      ],
    },
    {
      id: 'mayra-e-impostos',
      titulo: 'A Mayra e os impostos',
      blocos: [
        {
          pergunta: 'O que é a Mayra?',
          resposta: 'É a assistente de inteligência artificial do sistema. Responde a perguntas como «quanto vendemos hoje?» com os dados da sua empresa e dentro das permissões de quem pergunta. Pode enganar-se, por isso confirme os valores importantes.',
        },
        {
          pergunta: 'A Mayra altera dados sozinha?',
          resposta: 'Não. Antes de alterar alguma coisa mostra o que vai fazer e espera pela sua confirmação. No plano Loja só responde a perguntas.',
        },
        {
          pergunta: 'Substitui o meu contabilista?',
          resposta: 'Não. O sistema faz contas e organiza os registos. A empresa continua responsável por confirmar os valores e entregar as declarações.',
        },
      ],
    },
  ],
};
