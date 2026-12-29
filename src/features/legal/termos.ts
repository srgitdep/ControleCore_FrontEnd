import { EMPRESA } from '@/shared/config/empresa';
import { identificacao } from './identificacao';
import type { DocumentoLegal } from './tipos';

/**
 * Os termos e condições.
 *
 * Só dizem o que o sistema faz. Um prazo ou uma promessa que mude no código muda também aqui: o
 * que se anuncia faz parte do contrato (Lei n.º 22/2009, artigo 9, n.º 5).
 *
 * De onde vêm os prazos:
 * - aviso e tolerância de 7 dias: `regras-assinatura.ts` e `diasToleranciaPagamento` (API);
 * - até quando o cliente cancela: `clientePodeCancelar` (API);
 * - desistência, defeitos e entrega: Lei n.º 3/2017, artigos 33 e 46; Lei n.º 22/2009, artigos 6,
 *   14 e 21. Onde as duas dão prazos diferentes, fica o melhor para o consumidor.
 */
export const TERMOS: DocumentoLegal = {
  titulo: 'Termos e Condições',
  resumo:
    'As regras de uso do ControlBusiness, para as empresas que trabalham com o sistema, para quem compra no Compra Fácil, para os fornecedores e para os estafetas.',
  seccoes: [
    {
      id: 'quem-somos',
      titulo: 'Quem somos',
      blocos: [
        `O ControlBusiness é um serviço da ${EMPRESA.NOME_LEGAL}. Nestes termos, «nós» é essa empresa, e «sistema» é o ControlBusiness em todas as suas partes: a gestão da empresa, o Compra Fácil, o Mercado de Fornecedores, o portal do fornecedor e a aplicação do estafeta.`,
        { lista: identificacao() },
      ],
    },
    {
      id: 'a-quem-se-aplicam',
      titulo: 'A quem se aplicam',
      blocos: [
        'Ao criar uma conta, pedir a adesão de uma empresa ou confirmar uma compra, aceita estes termos. Quem o faz em nome de uma empresa declara que a pode representar.',
        {
          lista: [
            '**Empresas** que usam o sistema para gerir o negócio: aplicam-se sobretudo as secções «Preço e pagamento» a «A Mayra».',
            '**Pessoas que compram** numa loja do Compra Fácil: secção «Comprar no Compra Fácil».',
            '**Fornecedores** com portal próprio: secção «Fornecedores».',
            '**Estafetas**: secção «Estafetas».',
          ],
        },
        'As restantes secções aplicam-se a todos. Se uma empresa tiver um contrato assinado connosco que diga outra coisa, vale o contrato.',
      ],
    },
    {
      id: 'conta',
      titulo: 'A sua conta',
      blocos: [
        {
          lista: [
            'Os dados que nos dá têm de ser verdadeiros e estar actualizados.',
            'Cada pessoa usa a sua conta. Não partilhe a senha, e mude a senha inicial no primeiro acesso.',
            'A empresa decide quem entra, com que permissões, e retira o acesso a quem deixa de trabalhar nela.',
            'Se desconfiar que alguém usou a sua conta, mude a senha e avise-nos logo. Mudar a senha termina as outras sessões dos funcionários, dos fornecedores e dos estafetas.',
            'É preciso ter 18 anos ou mais para criar uma conta.',
          ],
        },
      ],
    },
    {
      id: 'pagamento',
      titulo: 'Preço e pagamento',
      blocos: [
        'Os planos, o que cada um inclui e os preços estão na [página de preços](/precos). São em meticais e a eles acresce o IVA à taxa legal.',
        {
          lista: [
            'O pagamento é feito no início de cada período contratado.',
            'Pode mudar de plano a meio do período. Ao subir, paga a diferença dos dias que faltam. Ao descer, a diferença fica como crédito para o período seguinte.',
            'Se mudarmos um preço, avisamos com pelo menos 30 dias. O preço novo só vale a partir do período seguinte, e até lá pode cancelar.',
          ],
        },
      ],
    },
    {
      id: 'falta-de-pagamento',
      titulo: 'Se faltar um pagamento',
      blocos: [
        {
          lista: [
            'Avisamos nos 7 dias antes do fim do período pago.',
            'Depois dessa data há 7 dias de tolerância, com o sistema a funcionar por inteiro, salvo se tivermos combinado outro prazo.',
            '**Passada a tolerância, o acesso da empresa fica suspenso até o pagamento ser regularizado.**',
            'A suspensão não apaga dados. Mesmo suspensa, a empresa pode pedir-nos uma cópia dos seus dados, sem custo.',
          ],
        },
      ],
    },
    {
      id: 'cancelar',
      titulo: 'Cancelar a subscrição',
      blocos: [
        `A empresa pode cancelar quando quiser, por escrito, para [${EMPRESA.EMAIL}](mailto:${EMPRESA.EMAIL}). O acesso continua até ao fim do período já pago. **Não devolvemos a parte do período que já começou**, excepto se o cancelamento se dever a uma falha nossa.`,
        'Nós podemos terminar o serviço:',
        {
          lista: [
            'se estes termos forem violados de forma grave e a situação não for corrigida nos 15 dias seguintes ao nosso aviso;',
            'se deixarmos de prestar o serviço, com um aviso de pelo menos 90 dias e a devolução do que tiver sido pago e não usado.',
          ],
        },
        'Depois do fim, guardamos os dados da empresa durante 90 dias para que os possa pedir. A seguir apagamo-los, excepto os que a lei nos obrigue a guardar.',
      ],
    },
    {
      id: 'dados-da-empresa',
      titulo: 'Os dados da empresa',
      blocos: [
        'Os dados que a empresa põe no sistema são dela. Usamo-los só para prestar o serviço.',
        {
          lista: [
            'Os dados de cada empresa estão separados dos das outras.',
            'Enquanto tiver acesso, pode exportar listas e relatórios em formatos abertos, sem custo.',
            'Fazemos uma cópia de segurança cifrada todos os dias.',
            'A nossa equipa só entra na conta de uma empresa para dar apoio: por uma hora de cada vez, com o motivo registado e, por regra, sem poder alterar nada.',
            'A empresa é responsável pelos dados pessoais que regista, como os de clientes e trabalhadores, e por os informar. A [Política de Privacidade](/privacidade) explica o que cabe a cada um.',
          ],
        },
      ],
    },
    {
      id: 'impostos',
      titulo: 'Facturação e impostos',
      blocos: [
        'O sistema ajuda a emitir documentos, a fazer contas e a organizar registos. A empresa continua responsável por confirmar os valores, cumprir as regras fiscais e laborais, entregar as declarações e ter as licenças da sua actividade. O sistema não substitui um contabilista.',
      ],
    },
    {
      id: 'mayra',
      titulo: 'A Mayra',
      blocos: [
        'A Mayra é uma assistente de inteligência artificial. Responde com base nos dados da empresa e dentro das permissões de quem pergunta, mas **pode enganar-se**.',
        {
          lista: [
            'Confirme os valores importantes antes de decidir com base neles.',
            'Antes de executar uma acção que altere dados, pede a sua confirmação. Quem confirma é responsável por ela.',
            'As respostas não são aconselhamento financeiro, fiscal ou jurídico.',
          ],
        },
      ],
    },
    {
      id: 'compra-facil',
      titulo: 'Comprar no Compra Fácil',
      blocos: [
        '**Quem vende é a loja, não nós.** O contrato de compra é entre si e a empresa dona da loja. Nós damos o sistema onde a compra acontece, e não recebemos o seu pagamento.',
        '**Preço e pagamento.** Os preços são em meticais, com IVA incluído. A taxa de entrega, quando existe, aparece antes de confirmar. Pode rever e corrigir o pedido até carregar em «Confirmar pedido». Paga só quando levanta ou recebe o pedido, em numerário, M-Pesa ou e-Mola, conforme escolher.',
        '**Confirmação.** Recebe a confirmação do pedido e pode vê-lo em «Os meus pedidos». A loja pode não conseguir satisfazê-lo, por exemplo por falta de stock. Nesse caso avisa e nada lhe é cobrado.',
        '**Cancelar.** Pode cancelar o pedido no sistema enquanto a loja não começar a prepará-lo. Depois disso, fale com a loja.',
        '**Desistir da compra.** Tem 7 dias úteis, a contar do dia em que recebe o produto, para desistir sem dar explicações. Devolve o produto e paga só o custo da devolução. A loja devolve-lhe o que pagou de imediato, e nunca depois de 30 dias. Isto não se aplica a produtos que se estragam depressa, como frescos e padaria, nem aos feitos por encomenda à sua medida.',
        '**Produto com defeito.** Pode pedir a reparação, a troca, uma redução do preço ou o dinheiro de volta. Avise a loja nos 30 dias seguintes a dar pelo defeito. Os produtos que não se gastam com o uso têm garantia de pelo menos um ano.',
        '**Entrega.** A loja entrega no prazo combinado. Se não houver prazo combinado, em 30 dias no máximo. Se falhar, pode terminar a compra por escrito, com 7 dias de aviso, e receber o que tiver pago.',
        `Se a loja não resolver, escreva-nos para [${EMPRESA.EMAIL}](mailto:${EMPRESA.EMAIL}). Pode também recorrer ao Instituto do Consumidor ou aos tribunais. Nada nestes termos reduz os direitos que a lei dá aos consumidores.`,
      ],
    },
    {
      id: 'lojas',
      titulo: 'Vender no Compra Fácil',
      blocos: [
        'A empresa que abre a sua loja ao público no Compra Fácil é a vendedora. Compromete-se a:',
        {
          lista: [
            'identificar-se com nome, NUIT, morada e contactos, e manter certos os preços, as descrições e o stock;',
            'cumprir os direitos de quem compra, descritos na secção anterior, e as regras de defesa do consumidor;',
            'usar os dados de quem compra só para tratar do pedido, e só enviar publicidade a quem a aceitou, com forma de a recusar em cada mensagem;',
            'não vender produtos proibidos, falsificados, fora do prazo ou para os quais não tenha licença.',
          ],
        },
      ],
    },
    {
      id: 'fornecedores',
      titulo: 'Fornecedores',
      blocos: [
        {
          lista: [
            'O fornecedor garante que os dados da empresa, os documentos, os artigos e os preços que publica são verdadeiros e estão actualizados.',
            'O que publica no Mercado de Fornecedores pode ser visto por qualquer pessoa.',
            'As encomendas e os pagamentos são acordados entre o comprador e o fornecedor. Não somos parte nesse contrato.',
            'Podemos recusar ou retirar uma conta ou um artigo com informação falsa, documentos caducados ou produtos proibidos, e explicamos porquê.',
          ],
        },
      ],
    },
    {
      id: 'estafetas',
      titulo: 'Estafetas',
      blocos: [
        {
          lista: [
            'O estafeta tem de ter 18 anos ou mais, carta de condução válida para o veículo que usa e os documentos em dia.',
            'Conduz com segurança e cumpre as regras de trânsito.',
            'Usa os dados do cliente só para fazer a entrega.',
            'Entrega à loja o dinheiro que recebe dos clientes, nos acertos registados na aplicação.',
            'A aplicação usa a localização enquanto estiver online ou a caminho de uma entrega, depois de o estafeta aceitar.',
          ],
        },
        'O pagamento e a relação de trabalho ou de prestação de serviços regem-se pelo que o estafeta combinar com a loja ou connosco, em acordo próprio.',
      ],
    },
    {
      id: 'uso',
      titulo: 'O que não é permitido',
      blocos: [
        {
          lista: [
            'Usar o sistema para actividades ilegais, fraude ou para enganar outras pessoas.',
            'Tentar entrar em contas ou dados de outros, contornar permissões ou perturbar o funcionamento do sistema.',
            'Enviar mensagens comerciais a quem não as aceitou.',
            'Copiar, revender ou recolher o conteúdo do sistema de forma automática sem a nossa autorização. Os motores de pesquisa podem ler as páginas públicas.',
          ],
        },
        'Podemos suspender uma conta que ponha em risco o sistema ou outras pessoas. Avisamos e explicamos o motivo, salvo se a lei o impedir.',
      ],
    },
    {
      id: 'disponibilidade',
      titulo: 'Funcionamento do serviço',
      blocos: [
        'O sistema funciona pela Internet e depende da sua ligação e de fornecedores externos. Trabalhamos para o manter sempre disponível, mas não garantimos que nunca haja interrupções. Quando uma manutenção puder parar o serviço, avisamos com antecedência sempre que possível.',
        'O sistema está em evolução: podemos melhorar ou substituir funções. Se retirarmos uma função importante do seu plano, avisamos antes e pode cancelar.',
      ],
    },
    {
      id: 'propriedade',
      titulo: 'Propriedade do sistema',
      blocos: [
        `O programa, a marca ControlBusiness, os textos e o desenho são da ${EMPRESA.NOME_LEGAL} ou de quem lhe deu licença. A subscrição dá o direito de usar o sistema enquanto estiver activa, e não a sua propriedade.`,
      ],
    },
    {
      id: 'responsabilidade',
      titulo: 'Responsabilidade',
      blocos: [
        'Respondemos pelos danos que causarmos por não cumprir estes termos ou a lei.',
        '**Perante empresas, a nossa responsabilidade tem um limite: o valor que a empresa nos pagou nos 12 meses anteriores ao dano. Não respondemos por lucros que deixou de ter, nem por danos causados por dados errados introduzidos por ela, por mau uso das contas ou por falhas da Internet ou da energia.**',
        'Este limite não se aplica se agirmos com intenção ou culpa grave, nem aos consumidores.',
      ],
    },
    {
      id: 'alteracoes',
      titulo: 'Alterações a estes termos',
      blocos: [
        'Quando mudarmos algo importante, avisamos por e-mail ou no próprio sistema com pelo menos 30 dias. Se não concordar, pode cancelar antes de a alteração valer. As compras já feitas seguem os termos do dia em que foram feitas.',
      ],
    },
    {
      id: 'lei',
      titulo: 'Lei e resolução de conflitos',
      blocos: [
        `Aplica-se a lei de Moçambique. Se houver um problema, escreva-nos primeiro para [${EMPRESA.EMAIL}](mailto:${EMPRESA.EMAIL}): respondemos em 15 dias úteis.`,
        'Com empresas, os conflitos que não se resolvam por acordo vão ao tribunal competente em Maputo. Um consumidor pode recorrer a qualquer tribunal ou entidade que a lei lhe permita.',
      ],
    },
  ],
};
