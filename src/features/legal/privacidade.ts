import { EMPRESA } from '@/shared/config/empresa';
import { identificacao } from './identificacao';
import type { DocumentoLegal } from './tipos';

/**
 * A política de privacidade.
 *
 * Descreve o que o código faz hoje. Ao mudar uma destas coisas, muda-se aqui também:
 * - um serviço externo novo que receba dados pessoais (TRD §6);
 * - um campo pessoal novo num formulário;
 * - um prazo: `DIAS_DE_RETENCAO` (conversas), `DIAS_DE_RETENCAO_LIDAS` / `_NAO_LIDAS` (avisos),
 *   `DIAS_DIARIA` / `DIAS_SEMANAL` (cópias), os `maxAge` dos cookies;
 * - ligar a telemetria da procura (`VITE_TELEMETRIA_PROCURA`), que está desligada e que a secção
 *   «Cookies» diz não existir.
 *
 * Base legal: Lei n.º 3/2017, artigos 40 e 63 a 65. A lei geral de protecção de dados foi votada em
 * Dezembro de 2026 e ainda não está em vigor: rever quando sair no Boletim da República.
 */
export const PRIVACIDADE: DocumentoLegal = {
  titulo: 'Política de Privacidade',
  resumo:
    'Que dados pessoais o ControlBusiness guarda, para que servem, quem os vê, durante quanto tempo ficam e como pode pedir para os ver, corrigir ou apagar.',
  seccoes: [
    {
      id: 'responsavel',
      titulo: 'Quem é responsável pelos seus dados',
      blocos: [
        { lista: identificacao() },
        `As perguntas e os pedidos sobre dados pessoais vão para o responsável pela protecção de dados, no mesmo endereço: [${EMPRESA.EMAIL}](mailto:${EMPRESA.EMAIL}).`,
        'Há duas situações diferentes:',
        {
          lista: [
            '**Contas no nosso sistema** (compradores, fornecedores, estafetas e quem pede a adesão de uma empresa): somos nós que respondemos pelos dados.',
            '**Dados que uma empresa regista no sistema** (os seus clientes, trabalhadores e fornecedores): é essa empresa que decide o que guarda e para quê. Nós guardamo-los por conta dela. Se é o seu caso, fale primeiro com a empresa. Se nos escrever a nós, encaminhamos o pedido.',
          ],
        },
      ],
    },
    {
      id: 'que-dados',
      titulo: 'Que dados guardamos e para quê',
      blocos: [
        {
          tabela: {
            cabecalho: ['Quem', 'Que dados', 'Para quê'],
            linhas: [
              [
                'Visitante do sítio',
                'Endereço IP, nos registos técnicos dos servidores. A língua escolhida, guardada só no seu aparelho.',
                'Mostrar o sítio e protegê-lo de ataques.',
              ],
              [
                'Quem compra no Compra Fácil',
                'Nome, e-mail, telefone, senha, moradas de entrega e a sua localização no mapa, pedidos, favoritos e língua. Se entrar com a Google: o identificador da conta e a fotografia.',
                'Criar a conta, preparar e entregar os pedidos, e avisar do seu estado.',
              ],
              [
                'Quem usa o sistema numa empresa',
                'Nome, e-mail, telefone, cargo, loja, número do BI, NUIT, contrato, horários e assiduidade, conforme o que a empresa registar. O que cada pessoa altera no sistema, com data e endereço IP.',
                'Dar acesso, aplicar permissões, gerir o pessoal da empresa e poder verificar quem fez o quê.',
              ],
              [
                'Quem pede a adesão de uma empresa',
                'Nome, cargo, e-mail e telefone do gestor; nome, NUIT e contactos da empresa.',
                'Avaliar o pedido e abrir a conta.',
              ],
              [
                'Fornecedor',
                'Nome, cargo, e-mail, telefone e senha de cada utilizador; dados, documentos e zonas de entrega da empresa.',
                'Gerir o portal, verificar os documentos e mostrar o catálogo aos compradores.',
              ],
              [
                'Estafeta',
                'Nome, telefone, e-mail, senha, contacto de emergência, veículo e matrícula; fotografias do BI, da carta de condução, dos documentos do veículo, do veículo e do rosto; localização enquanto trabalha.',
                'Confirmar quem faz as entregas, proteger as lojas e os estafetas, oferecer as entregas mais próximas e mostrar o percurso ao cliente.',
              ],
              [
                'Clientes de uma loja que usa o sistema',
                'Nome, telefone, e-mail, NUIT, compras, saldo em dívida, pontos, notas e o que aceitou receber, conforme o que a loja registar.',
                'O que a loja decidir: facturar, vender a prazo, gerir pontos ou enviar campanhas.',
              ],
            ],
          },
        },
        'As senhas nunca são guardadas em texto: fica apenas um código que não permite recuperá-las. Não guardamos números de cartão, porque não recebemos pagamentos no sistema.',
      ],
    },
    {
      id: 'localizacao',
      titulo: 'A localização do estafeta',
      blocos: [
        {
          lista: [
            'Só é usada depois de o estafeta aceitar, e só enquanto está online ou a caminho de uma entrega.',
            'A loja e o cliente vêem-na apenas durante uma entrega a caminho. O cliente vê só o primeiro nome do estafeta.',
            'Guardamos apenas a última posição, e apagamo-la quando ele fica offline ou, se já estiver offline, quando a entrega acaba. Não guardamos o histórico dos trajectos.',
          ],
        },
      ],
    },
    {
      id: 'inteligencia-artificial',
      titulo: 'A Mayra e a inteligência artificial',
      blocos: [
        'Algumas funções usam o serviço Gemini, da Google. Quando as usa, enviamos-lhe o que é preciso para responder:',
        {
          lista: [
            'à Mayra: a pergunta escrita ou falada e os dados da empresa que respondem a ela, que podem incluir nomes de clientes ou de trabalhadores;',
            'na leitura de documentos: as fotografias do BI, da carta de condução ou dos documentos do veículo que o estafeta enviar para preencher o formulário. Os dados lidos são só uma sugestão, que ele confirma ou corrige;',
            'na leitura de produtos e catálogos: as fotografias e os ficheiros enviados.',
          ],
        },
        'Se a conversa por voz passar ao modo alternativo, o texto da resposta é convertido em som pelo serviço ElevenLabs.',
        'As conversas com a Mayra apagam-se ao fim de 90 dias. Não guardamos gravações de voz.',
        'Usamos a versão paga do Gemini: pelas condições da Google, o que enviamos não serve para melhorar os produtos dela, e fica guardado por tempo limitado (hoje, 55 dias) só para detectar abusos e cumprir a lei. A ElevenLabs trata o que recebe segundo as suas próprias condições.',
      ],
    },
    {
      id: 'partilha',
      titulo: 'Com quem partilhamos',
      blocos: [
        '**Não vendemos dados pessoais.** Partilhamos só o necessário:',
        {
          lista: [
            'com a loja onde compra: nome, telefone, e-mail e morada de entrega. Na primeira compra em cada empresa, pedimos-lhe que aceite;',
            'com o estafeta que faz a sua entrega: nome, telefone, morada e o que tem de entregar ou cobrar;',
            'com as autoridades, quando a lei ou um tribunal nos obrigar.',
          ],
        },
        'Para o sistema funcionar, usamos também estes serviços:',
        {
          tabela: {
            cabecalho: ['Serviço', 'O que faz', 'Onde'],
            linhas: [
              ['Supabase', 'Guarda a base de dados e os ficheiros', 'Alemanha'],
              ['Fly.io', 'Corre o servidor do sistema', 'Alemanha'],
              ['Vercel', 'Entrega as páginas do sítio', 'Rede mundial'],
              ['GitHub', 'Guarda as cópias de segurança, cifradas antes de lá chegarem', 'Estados Unidos'],
              ['Google', 'Gemini, entrada com a conta Google e envio de alguns avisos', 'Rede mundial'],
              ['ElevenLabs', 'Converte em som as respostas da Mayra, no modo alternativo de voz', 'Estados Unidos'],
              ['OpenStreetMap e OpenRouteService', 'Mapas, pesquisa de moradas e cálculo do percurso', 'Europa'],
              ['Zavu', 'Envia SMS e mensagens de WhatsApp das lojas', 'Fora de Moçambique'],
              ['Serviço de e-mail', 'Envia as mensagens do sistema', 'Fora de Moçambique'],
            ],
          },
        },
      ],
    },
    {
      id: 'fora-do-pais',
      titulo: 'Dados fora de Moçambique',
      blocos: [
        'Como mostra a tabela, os dados são guardados e tratados fora do país. Escolhemos serviços que protegem os dados com cifra na transmissão e com controlo de acesso, e continuamos responsáveis perante si pelo que lhes entregamos.',
      ],
    },
    {
      id: 'quanto-tempo',
      titulo: 'Durante quanto tempo',
      blocos: [
        {
          tabela: {
            cabecalho: ['O quê', 'Quanto tempo'],
            linhas: [
              ['Conta de comprador, fornecedor ou estafeta', 'Enquanto a conta existir, ou até nos pedir para a apagar'],
              ['Documentos e fotografias do estafeta', 'Sem prazo fixo, para a segurança das lojas e dos estafetas. Cada consulta fica registada, e pode pedir que os apaguemos quando deixar de fazer entregas'],
              ['Dados de uma empresa', 'Enquanto a subscrição durar e nos 90 dias seguintes'],
              ['Conversas com a Mayra', '90 dias'],
              ['Avisos dentro do sistema', '30 dias depois de criados se já foram lidos, 90 dias se não foram'],
              ['Localização do estafeta', 'Só a última posição, até ficar offline'],
              ['Cópias de segurança', 'Até 35 dias. O que apagar hoje desaparece delas nesse prazo'],
              ['Facturas, vendas e registos contabilísticos', 'O tempo que a lei fiscal e comercial obrigar'],
            ],
          },
        },
      ],
    },
    {
      id: 'cookies',
      titulo: 'Cookies e dados no seu aparelho',
      blocos: [
        '**Não usamos cookies de publicidade nem serviços que sigam a sua navegação.** Por isso não lhe mostramos um pedido de autorização de cookies. Usamos só o que é preciso para funcionar:',
        {
          tabela: {
            cabecalho: ['O quê', 'Para quê', 'Duração'],
            linhas: [
              ['Sessão de quem trabalha numa empresa', 'Manter a sessão aberta', '15 minutos, renovados até 7 dias'],
              ['Sessão de quem compra', 'Manter a sessão aberta', '7 dias'],
              ['Sessão do fornecedor', 'Manter a sessão aberta', '8 horas'],
              ['Sessão do estafeta', 'Manter a sessão aberta', '12 horas'],
              ['Preferências, como a língua', 'Lembrar as suas escolhas neste aparelho', 'Até as apagar no browser'],
            ],
          },
        },
        'O botão «Continuar com a Google» e os mapas vêm de outros serviços, que podem receber o endereço IP do seu aparelho.',
      ],
    },
    {
      id: 'seguranca',
      titulo: 'Como protegemos os dados',
      blocos: [
        {
          lista: [
            'A ligação ao sistema é sempre cifrada.',
            'Os dados de cada empresa estão separados dos das outras, e as permissões são verificadas no servidor.',
            'Uma empresa pode exigir uma segunda verificação na entrada aos perfis que escolher.',
            'As alterações ficam registadas, com autor e data.',
            'As cópias de segurança são cifradas.',
          ],
        },
        'Nenhum sistema é totalmente seguro. Se houver uma falha que ponha os seus dados em risco, avisamos as pessoas afectadas e as autoridades competentes sem demora, com o que aconteceu e o que deve fazer.',
      ],
    },
    {
      id: 'direitos',
      titulo: 'Os seus direitos',
      blocos: [
        'Pode pedir-nos, sem custo:',
        {
          lista: [
            'para saber se temos dados seus e receber uma cópia;',
            'para corrigir ou completar o que estiver errado;',
            'para apagar a sua conta e os seus dados, excepto os que a lei nos obrigue a guardar;',
            'para deixarmos de os usar para um certo fim.',
          ],
        },
        `Escreva para [${EMPRESA.EMAIL}](mailto:${EMPRESA.EMAIL}) a partir do e-mail da sua conta. Podemos pedir uma confirmação de que é mesmo o dono dos dados. Respondemos em 20 dias úteis no máximo e, se recusarmos, explicamos porquê.`,
        'Se não ficar satisfeito, pode queixar-se à entidade reguladora das tecnologias de informação e comunicação (INTIC) ou recorrer aos tribunais.',
      ],
    },
    {
      id: 'publicidade',
      titulo: 'Mensagens comerciais',
      blocos: [
        'As lojas só lhe podem enviar campanhas se tiver aceitado recebê-las. Pode mudar de ideias em qualquer altura: diga-o à loja, ou escreva-nos e nós tratamos disso. As mensagens sobre um pedido seu ou sobre a segurança da conta não são publicidade e continuam a chegar.',
      ],
    },
    {
      id: 'menores',
      titulo: 'Menores',
      blocos: [
        'As contas são para maiores de 18 anos. Se souber que um menor criou uma, avise-nos e apagamo-la.',
      ],
    },
    {
      id: 'alteracoes',
      titulo: 'Alterações a esta política',
      blocos: [
        'Quando mudarmos algo importante, avisamos por e-mail ou no próprio sistema antes de a mudança valer. A data no topo diz quando foi revista pela última vez.',
      ],
    },
  ],
};
