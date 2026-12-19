import { api } from '@/shared/config';

// ──â”€ Types ────────────────────────────────────────────────────────────────────

/** De onde vem o cliente (plano §4.13): da loja online, do balcão, ou dos dois. */
export type OrigemCliente = 'ONLINE' | 'BALCAO' | 'AMBOS';

/** A conta online. Nunca traz identificadores: só *se* o e-mail está verificado e se é do Google. */
export interface ContaOnline {
  emailVerificado: boolean;
  viaGoogle: boolean;
  ultimoAcessoEm: string | null;
  activa: boolean;
}

/** Pessoa ou empresa (plano §4.17, F1.2). */
export type TipoCliente = 'PESSOA' | 'EMPRESA';
export const TIPOS_CLIENTE: TipoCliente[] = ['PESSOA', 'EMPRESA'];

/** Por onde o cliente chegou. */
export type CanalComercial =
  | 'BALCAO'
  | 'TELEFONE'
  | 'WHATSAPP'
  | 'EMAIL'
  | 'ONLINE'
  | 'REDES_SOCIAIS'
  | 'INDICACAO'
  | 'CAMPANHA'
  | 'VISITA'
  | 'OUTRO';
export const CANAIS_COMERCIAIS: CanalComercial[] = [
  'BALCAO',
  'TELEFONE',
  'WHATSAPP',
  'EMAIL',
  'ONLINE',
  'REDES_SOCIAIS',
  'INDICACAO',
  'CAMPANHA',
  'VISITA',
  'OUTRO',
];

/** Uma loja ou um utilizador, com o nome para mostrar. */
export interface ReferenciaComNome {
  id: string;
  nome: string;
}

/** Os dados comerciais do cliente, todos opcionais (plano §4.17, F1.2). */
export interface DadosComerciaisCliente {
  tipo?: TipoCliente | null;
  zona?: string | null;
  cidade?: string | null;
  /** Código ISO de 2 letras (MZ). */
  pais?: string | null;
  canalOrigem?: CanalComercial | null;
  referenciaOrigem?: string | null;
  etiquetas?: string[];
  perfilComercial?: string | null;
}

export interface Cliente extends DadosComerciaisCliente {
  id: string;
  empresaId: string;
  /** Pode faltar: um cliente pode ser registado só com o telefone (plano §4.17). */
  nome: string | null;
  telefone?: string | null;
  email?: string | null;
  nuit?: string | null;
  lojaOrigemId?: string | null;
  responsavelId?: string | null;
  /** Só na lista; nas respostas de criar e editar vêm só os ids. */
  lojaOrigem?: ReferenciaComNome | null;
  responsavel?: ReferenciaComNome | null;
  /** Sobe a cada edição; enviá-la de volta evita gravar por cima de outra pessoa. */
  versao: number;
  pontos: number;
  consentimentoMarketing: boolean;
  totalGasto: number;
  dataUltimaCompra?: string;
  createdAt: string;
  updatedAt: string;
  /** Só na lista (`GET /clientes`); ausentes nas respostas de criar e editar. */
  origem?: OrigemCliente;
  conta?: ContaOnline | null;
  comprasOnline?: { pedidos: number; total: number; ultimoPedidoEm: string | null };
}

export interface ComprasOnlineDoCliente {
  conta: ContaOnline | null;
  resumo: { pedidos: number; total: number; primeiroPedidoEm: string | null; ultimoPedidoEm: string | null };
  pedidos: Array<{
    id: string;
    numeroPedido: string;
    estado: string;
    totalFinal: number;
    taxaEntrega: number;
    tipoEntrega: 'LEVANTAMENTO' | 'ENTREGA';
    metodoPagamento: string;
    createdAt: string;
    loja: { nome: string };
  }>;
  enderecos: Array<{
    id: string;
    rotulo: string | null;
    linha1: string;
    referencia: string | null;
    bairro: string | null;
    cidade: string;
    provincia: string;
    contactoNome: string | null;
    contactoTelefone: string | null;
    isPadrao: boolean;
  }>;
}

export interface ClienteDetalhe extends Cliente {
  vendas: VendaResumida[];
}

export interface VendaResumida {
  id: string;
  numeroFatura: string;
  totalFinal: number;
  estado: 'CONCLUIDA' | 'CANCELADA';
  createdAt: string;
  itens: Array<{
    quantidade: number;
    precoUnitario: number;
    subtotal: number;
    produto: { nome: string };
  }>;
  pagamentos: Array<{ metodo: string; valorPago: number }>;
}

export interface PaginatedClientes {
  data: Cliente[];
  total: number;
  page: number;
  lastPage: number;
}

// ──── Visão 360° ──────────────────────────────────────────────────────────────

export type EstadoRelacionamento =
  | 'NOVO'
  | 'ACTIVO'
  | 'EM_RISCO'
  | 'INACTIVO'
  | 'SEM_COMPRAS';

export type TipoIdentidade =
  | 'TELEFONE'
  | 'EMAIL'
  | 'NUIT'
  | 'CARTAO_FIDELIZACAO'
  | 'WHATSAPP'
  | 'ECOMMERCE';

export type CanalComunicacao = 'SMS' | 'EMAIL' | 'WHATSAPP' | 'CHAMADA' | 'PUSH';

export type FinalidadeConsentimento =
  | 'MARKETING'
  | 'TRANSACIONAL'
  | 'COBRANCA'
  | 'INQUERITO';

export interface EventoCliente {
  id: string;
  tipo: string;
  canal: string;
  ocorridoEm: string;
  valor?: number | null;
  produtoId?: string | null;
  vendaId?: string | null;
  /**
   * O detalhe do evento: num `CONSENTIMENTO_ALTERADO`, finalidade, canal, decisão e
   * contacto; num `NOTA_ADICIONADA`, o excerto e o autor; num `RESPONSAVEL_ALTERADO`,
   * de quem e para quem.
   */
  dados?: Record<string, unknown> | null;
}

// ──── Segmentação ─────────────────────────────────────────────────────────────

export type DimensaoSegmento =
  | 'RECORRENCIA'
  | 'VALOR'
  | 'CANAL'
  | 'PRODUTO'
  | 'LOCALIZACAO'
  | 'MANUAL';

export interface Segmento {
  id: string;
  nome: string;
  descricao?: string | null;
  dimensao: DimensaoSegmento;
  tipo: 'AUTOMATICO' | 'MANUAL';
  chave?: string | null;
  total: number;
  ultimoCalculo?: string | null;
}

export interface SegmentoDoCliente {
  segmentId: string;
  nome: string;
  dimensao: DimensaoSegmento;
  chave?: string | null;
  desde: string;
  justificacao?: Record<string, unknown> | null;
}

export interface MembroSegmento {
  id: string;
  nome: string | null;
  telefone?: string | null;
  email?: string | null;
  totalGasto: number;
  dataUltimaCompra?: string | null;
  desde: string;
  justificacao?: Record<string, unknown> | null;
}

export interface MembrosSegmento {
  segmento: { id: string; nome: string; dimensao: DimensaoSegmento };
  data: MembroSegmento[];
  total: number;
  page: number;
  lastPage: number;
}

export interface Audiencia {
  id: string;
  nome: string;
  total: number;
  createdAt: string;
  segment?: { nome: string; dimensao: DimensaoSegmento } | null;
}

// ──── Campanhas ───────────────────────────────────────────────────────────────

export type EstadoCampanha = 'RASCUNHO' | 'A_ENVIAR' | 'CONCLUIDA' | 'CANCELADA';

export type ResultadoEnvioCampanha =
  | 'ENVIADO'
  | 'FALHADO'
  | 'SUPRIMIDO_SEM_CONSENTIMENTO'
  | 'SUPRIMIDO_SEM_CONTACTO'
  | 'SUPRIMIDO_JA_COMPROU'
  | 'SUPRIMIDO_LIMITE_FREQUENCIA'
  | 'SUPRIMIDO_CANAL_INDISPONIVEL';

export interface Campanha {
  id: string;
  nome: string;
  texto: string;
  assunto?: string | null;
  canal: CanalComunicacao;
  estado: EstadoCampanha;
  segmentId?: string | null;
  audienceId?: string | null;
  suprimirSeComprouEmDias?: number | null;
  totalDestinatarios: number;
  totalEnviados: number;
  totalSuprimidos: number;
  totalFalhados: number;
  iniciadaEm?: string | null;
  concluidaEm?: string | null;
  createdAt: string;
  segment?: { nome: string } | null;
  audience?: { nome: string; total: number } | null;
  porResultado?: Partial<Record<ResultadoEnvioCampanha, number>>;
}

/** O que aconteceu à mensagem depois de sair daqui. */
export type EstadoEntrega = 'ACEITE' | 'ENVIADA' | 'ENTREGUE' | 'LIDA' | 'NAO_ENTREGUE';

export interface EnvioCampanha {
  cliente: { id: string; nome: string | null; telefone?: string | null; email?: string | null };
  resultado: ResultadoEnvioCampanha;
  erro?: string | null;
  enviadoEm: string;
  /** O que o fornecedor diz que aconteceu depois de a mensagem sair. */
  estadoEntrega?: EstadoEntrega | null;
  erroEntrega?: string | null;
  convertidoEm?: string | null;
  valorConvertido?: number | null;
}

export interface ResultadoCampanhaKpi {
  enviados: number;
  entregues: number;
  naoEntregues: number;
  porConfirmar: number;
  custo: number;
  convertidos: number;
  taxaConversao: number;
  receita: number;
}

// ──── MAYRA: próxima acção ────────────────────────────────────────────────────

export type UrgenciaAccao = 'URGENTE' | 'IMPORTANTE' | 'OPORTUNIDADE' | 'NENHUMA';

export interface ProximaAccao {
  urgencia: UrgenciaAccao;
  titulo: string;
  porque: string;
  sugestao: string;
  sinais: Record<string, unknown>;
}

export interface PrevisaoCompra {
  emDias: number;
  data: string;
  confianca: 'ALTA' | 'MEDIA' | 'BAIXA';
}

export interface ClienteAAgir {
  clienteId: string;
  nome: string | null;
  telefone?: string | null;
  valorTotal: number;
  diasDesdeUltimaCompra: number | null;
  accao: ProximaAccao;
}

export interface SaudeDaBase {
  clientes: number;
  comCompras: number;
  contactaveis: number;
  valorEmRisco: number;
  porUrgencia: Record<string, number>;
  obstaculos: string[];
}

export interface Visao360 {
  cliente: DadosComerciaisCliente & {
    id: string;
    nome: string | null;
    telefone?: string | null;
    email?: string | null;
    nuit?: string | null;
    pontos: number;
    clienteDesde: string;
    creditoBloqueado: boolean;
    creditLimit: number;
    fundidoEmId?: string | null;
    lojaOrigem: ReferenciaComNome | null;
    responsavel: ReferenciaComNome | null;
    versao: number;
  };
  identidades: Array<{
    id: string;
    tipo: TipoIdentidade;
    valor: string;
    principal: boolean;
    verificadoEm?: string | null;
  }>;
  consentimentos: Array<{
    finalidade: FinalidadeConsentimento;
    canal: CanalComunicacao;
    concedidoEm: string;
  }>;
  preferencias: Record<string, string>;
  comportamento: {
    totalCompras: number;
    ticketMedio: number;
    valorTotal: number;
    diasDesdeUltimaCompra: number | null;
    frequenciaMediaDias: number | null;
    primeiraCompra: string | null;
    ultimaCompra: string | null;
    canalPredominante: string | null;
    comprasPorCanal: Record<string, number>;
    lojaPreferida: string | null;
    lojaPreferidaNome: string | null;
    totalDevolucoes: number;
    taxaDevolucao: number;
    estado: EstadoRelacionamento;
  };
  proximaAccao: ProximaAccao;
  previsaoProximaCompra: PrevisaoCompra | null;
  segmentos: SegmentoDoCliente[];
  produtosRecorrentes: Array<{ produtoId: string; nome: string; vezes: number }>;
  financeiro: {
    valorEmAberto: number;
    titulosEmAberto: number;
    valorLiquidado: number;
  };
  ultimasVendas: VendaResumida[];
  eventosRecentes: EventoCliente[];
}

/** Um cliente novo: basta o nome **ou** o telefone (plano §4.17). `null` apaga um campo. */
export interface CriarClienteDto extends DadosComerciaisCliente {
  nome?: string | null;
  telefone?: string | null;
  email?: string | null;
  nuit?: string | null;
  lojaOrigemId?: string | null;
  responsavelId?: string | null;
  /** Criar mesmo havendo clientes com o mesmo telefone, e-mail ou NUIT (ver `ClienteCoincidente`). */
  confirmarDuplicado?: boolean;
  /** Porque é outro cliente; obrigatório com `confirmarDuplicado`. */
  motivoDuplicado?: string;
}

/** Uma edição leva a versão lida: se outra pessoa gravou entretanto, a API responde 409. */
export interface ActualizarClienteDto extends Omit<CriarClienteDto, 'confirmarDuplicado' | 'motivoDuplicado'> {
  versao?: number;
}

/** O que um cliente existente tem em comum com o cadastro novo. */
export type CampoCoincidente = 'TELEFONE' | 'EMAIL' | 'NUIT';

/**
 * Um cliente que já existe com o mesmo telefone, e-mail ou NUIT, como vem no 409
 * `crm.cliente.possivel_duplicado` (plano §4.17, F1.3): os contactos já vêm mascarados.
 */
export interface ClienteCoincidente {
  id: string;
  nome: string | null;
  telefone: string | null;
  email: string | null;
  nuit: string | null;
  coincide: CampoCoincidente[];
}

/** Os campos com sugestões ao escrever: os valores que a empresa já usa. */
export type CampoSugeridoCliente = 'zona' | 'cidade' | 'etiquetas' | 'perfilComercial';

// ──â”€ API Functions ────────────────────────────────────────────────────────────

export const listarClientes = async (params: {
  page?: number;
  limit?: number;
  search?: string;
  /** `ONLINE` = quem comprou na loja online (inclui quem também compra ao balcão). */
  origem?: OrigemCliente;
}): Promise<PaginatedClientes> => {
  const { data } = await api.get('/clientes', { params });
  return data;
};

export const obterComprasOnline = async (id: string): Promise<ComprasOnlineDoCliente> => {
  const { data } = await api.get(`/clientes/${id}/compras-online`);
  return data;
};

export const obterCliente = async (id: string): Promise<ClienteDetalhe> => {
  const { data } = await api.get(`/clientes/${id}`);
  return data;
};

export const criarCliente = async (payload: CriarClienteDto): Promise<Cliente> => {
  const { data } = await api.post('/clientes', payload);
  return data;
};

export const atualizarCliente = async (
  id: string,
  payload: ActualizarClienteDto,
): Promise<Cliente> => {
  const { data } = await api.patch(`/clientes/${id}`, payload);
  return data;
};

/** Os valores já usados num campo, dos mais usados para os menos (no máximo 20). */
export const listarSugestoesCliente = async (
  campo: CampoSugeridoCliente,
  q?: string,
): Promise<string[]> => {
  const { data } = await api.get('/clientes/sugestoes', {
    params: { campo, ...(q ? { q } : {}) },
  });
  return data;
};

export const apagarCliente = async (id: string): Promise<void> => {
  await api.delete(`/clientes/${id}`);
};

export const buscarClientesCRM = async (search: string): Promise<Cliente[]> => {
  // Utilizado no POS para identificar cliente rapidamente — retorna até 5 resultados
  const { data } = await api.get('/clientes', { params: { search, limit: 5 } });
  return data.data;
};

export const obterVisao360 = async (id: string): Promise<Visao360> => {
  const { data } = await api.get(`/crm/clientes/${id}/360`);
  return data;
};

export interface RegistarConsentimentoDto {
  finalidade: FinalidadeConsentimento;
  canal: CanalComunicacao;
  concedido: boolean;
  origem?: string;
  /** Uma das pessoas de contacto do cliente. Ausente: a decisão é do próprio cliente. */
  contactoId?: string;
  /** Como se sabe: «pediu por WhatsApp a 12/12». */
  evidencia?: string;
}

export const registarConsentimento = async (
  clienteId: string,
  payload: RegistarConsentimentoDto,
): Promise<void> => {
  await api.post(`/crm/identidade/clientes/${clienteId}/consentimentos`, payload);
};

// ──── Preferências de contacto (plano §4.17, F1.5) ─────────────────────────────

export const FINALIDADES_CONSENTIMENTO: FinalidadeConsentimento[] = [
  'MARKETING',
  'TRANSACIONAL',
  'COBRANCA',
  'INQUERITO',
];

/** Sem decisão gravada, o estado é «desconhecido»: não aparece na lista. */
export type EstadoPreferencia = 'AUTORIZADO' | 'BLOQUEADO';

export interface DecisaoDeContacto {
  /** `null` é o próprio cliente; é só essa que decide as campanhas e os avisos. */
  contactoId: string | null;
  finalidade: FinalidadeConsentimento;
  canal: CanalComunicacao;
  estado: EstadoPreferencia;
  origem: string | null;
  evidencia: string | null;
  /** Quando a decisão foi tomada. */
  desde: string;
}

export const listarPreferenciasDeContacto = async (
  clienteId: string,
): Promise<DecisaoDeContacto[]> => {
  const { data } = await api.get(`/crm/identidade/clientes/${clienteId}/preferencias-contacto`);
  return data;
};

export const adicionarIdentidade = async (
  clienteId: string,
  payload: { tipo: TipoIdentidade; valor: string; principal?: boolean; origem?: string },
): Promise<void> => {
  await api.post(`/crm/identidade/clientes/${clienteId}/identidades`, payload);
};

export const removerIdentidade = async (identidadeId: string): Promise<void> => {
  await api.delete(`/crm/identidade/identidades/${identidadeId}`);
};

export const guardarPreferencia = async (
  clienteId: string,
  payload: { chave: string; valor: string },
): Promise<void> => {
  await api.put(`/crm/identidade/clientes/${clienteId}/preferencias`, payload);
};

// ──── Contactos do cliente (plano §4.17, F1.4) ────────────────────────────────
// Numa empresa cliente, quem pede, quem decide e quem recebe são muitas vezes pessoas
// diferentes; a mesma pessoa pode ter vários destes papéis.

export type PapelContacto = 'SOLICITA' | 'DECIDE' | 'RECEBE';
export const PAPEIS_CONTACTO: PapelContacto[] = ['SOLICITA', 'DECIDE', 'RECEBE'];

/** Os canais por que se fala com uma pessoa. `PUSH` vai para a aplicação, não para uma pessoa. */
export const CANAIS_DE_CONTACTO: CanalComunicacao[] = ['WHATSAPP', 'CHAMADA', 'SMS', 'EMAIL'];

export interface DadosContacto {
  nome: string;
  cargo: string | null;
  papeis: PapelContacto[];
  telefone: string | null;
  email: string | null;
  canalPreferido: CanalComunicacao | null;
  /** Texto livre («manhãs», «depois das 15h»). */
  horarioPreferido: string | null;
  /** `pt`, `en` ou `zh`. */
  idioma: string | null;
}

export interface ClienteContacto extends DadosContacto {
  id: string;
  clienteId: string;
  /** Um contacto não se apaga: desactiva-se. */
  activo: boolean;
  createdAt: string;
  updatedAt: string;
}

export type CriarContactoDto = Partial<DadosContacto> & { nome: string };

/** `null` apaga o campo; um campo ausente fica como está. */
export type ActualizarContactoDto = Partial<DadosContacto> & { activo?: boolean };

export const listarContactosCliente = async (clienteId: string): Promise<ClienteContacto[]> => {
  const { data } = await api.get(`/crm/identidade/clientes/${clienteId}/contactos`);
  return data;
};

export const criarContactoCliente = async (
  clienteId: string,
  payload: CriarContactoDto,
): Promise<ClienteContacto> => {
  const { data } = await api.post(`/crm/identidade/clientes/${clienteId}/contactos`, payload);
  return data;
};

export const actualizarContactoCliente = async (
  id: string,
  payload: ActualizarContactoDto,
): Promise<ClienteContacto> => {
  const { data } = await api.patch(`/crm/identidade/contactos/${id}`, payload);
  return data;
};

// ──── Notas do cliente ────────────────────────────────────────────────────────

/** Uma nota da ficha do cliente (plano §4.17, F1.6). */
export interface NotaCliente {
  id: string;
  texto: string;
  createdAt: string;
  /** `null` quando o utilizador que a escreveu já foi removido. */
  autor: { id: string; nome: string } | null;
  /** Se quem pede é o autor: só esse a pode apagar. */
  minha: boolean;
}

export const listarNotasCliente = async (clienteId: string): Promise<NotaCliente[]> => {
  const { data } = await api.get(`/crm/clientes/${clienteId}/notas`);
  return data;
};

export const criarNotaCliente = async (clienteId: string, texto: string): Promise<NotaCliente> => {
  const { data } = await api.post(`/crm/clientes/${clienteId}/notas`, { texto });
  return data;
};

export const apagarNotaCliente = async (id: string): Promise<void> => {
  await api.delete(`/crm/notas/${id}`);
};

// ──── Fusão de clientes duplicados ────────────────────────────────────────────
//
// Um candidato nasce sozinho: ao ligar uma identidade (telefone, email, NUIT...) já
// pertencente a outro cliente, o backend não funde — regista o par como candidato e
// devolve 409 a quem tentou. Fundir directamente (sem passar por um candidato) também é
// possível, para o duplicado que o operador encontra sozinho.

export type EstadoCandidatoFusao = 'PENDENTE' | 'CONFIRMADO' | 'REJEITADO';

export interface ClienteResumoFusao extends Cliente {
  fundidoEmId?: string | null;
}

export interface CandidatoFusao {
  id: string;
  empresaId: string;
  clienteAId: string;
  clienteBId: string;
  motivo: string;
  /** 0 a 1. Hoje sempre 0.9 — o único critério é identidade partilhada exacta. */
  pontuacao: number;
  estado: EstadoCandidatoFusao;
  revistoPorId?: string | null;
  revistoEm?: string | null;
  createdAt: string;
  clienteA: ClienteResumoFusao;
  clienteB: ClienteResumoFusao;
}

export const listarCandidatosFusao = async (
  estado?: EstadoCandidatoFusao,
): Promise<CandidatoFusao[]> => {
  const { data } = await api.get('/crm/identidade/candidatos-fusao', {
    params: estado ? { estado } : {},
  });
  return data;
};

export const resolverCandidatoFusao = async (
  id: string,
  payload: { estado: 'CONFIRMADO' | 'REJEITADO'; principalId?: string },
): Promise<void> => {
  await api.post(`/crm/identidade/candidatos-fusao/${id}/resolver`, payload);
};

/**
 * Funde dois clientes directamente, sem passar por um candidato sugerido.
 *
 * Irreversível pela API actual: o absorvido fica marcado `fundidoEmId` e as suas vendas,
 * identidades, consentimentos e pontos migram para o principal.
 */
export const fundirClientes = async (payload: {
  principalId: string;
  absorvidoId: string;
  motivo?: string;
}): Promise<void> => {
  await api.post('/crm/identidade/fusoes', payload);
};

/**
 * Regista o cliente com identidades e consentimentos numa só chamada.
 *
 * Usado no balcão: em três chamadas separadas, uma falha a meio deixaria o
 * cliente sem consentimento e ninguém a saber.
 */
export const registarClienteNoBalcao = async (payload: {
  /** Opcional quando há telefone (plano §4.17). */
  nome?: string;
  telefone?: string;
  email?: string;
  nuit?: string;
  canaisConsentidos?: CanalComunicacao[];
  confirmarDuplicado?: boolean;
  motivoDuplicado?: string;
}): Promise<Cliente> => {
  const { data } = await api.post('/crm/identidade/clientes', payload);
  return data;
};

// ──── Segmentação ─────────────────────────────────────────────────────────────

export const listarSegmentos = async (dimensao?: DimensaoSegmento): Promise<Segmento[]> => {
  const { data } = await api.get('/crm/segmentos', { params: dimensao ? { dimensao } : {} });
  return data;
};

export const listarMembrosSegmento = async (
  segmentId: string,
  params: { page?: number; limit?: number } = {},
): Promise<MembrosSegmento> => {
  const { data } = await api.get(`/crm/segmentos/${segmentId}/membros`, { params });
  return data;
};

export const recalcularSegmentos = async (): Promise<{
  clientes: number;
  entradas: number;
  saidas: number;
  segmentos: number;
}> => {
  const { data } = await api.post('/crm/segmentos/recalcular');
  return data;
};

export const listarAudiencias = async (): Promise<Audiencia[]> => {
  const { data } = await api.get('/crm/segmentos/audiencias');
  return data;
};

export const criarAudiencia = async (payload: {
  segmentId: string;
  nome: string;
}): Promise<Audiencia> => {
  const { data } = await api.post('/crm/segmentos/audiencias', payload);
  return data;
};

// ──── Campanhas ───────────────────────────────────────────────────────────────

export const listarCampanhas = async (): Promise<Campanha[]> => {
  const { data } = await api.get('/crm/campanhas');
  return data;
};

export const obterCampanha = async (id: string): Promise<Campanha> => {
  const { data } = await api.get(`/crm/campanhas/${id}`);
  return data;
};

export const listarEnviosCampanha = async (
  id: string,
  params: { page?: number; limit?: number } = {},
): Promise<{ data: EnvioCampanha[]; total: number; page: number; lastPage: number }> => {
  const { data } = await api.get(`/crm/campanhas/${id}/envios`, { params });
  return data;
};

export const obterResultadoCampanha = async (id: string): Promise<ResultadoCampanhaKpi> => {
  const { data } = await api.get(`/crm/campanhas/${id}/resultado`);
  return data;
};

export const criarCampanha = async (payload: {
  nome: string;
  texto: string;
  assunto?: string;
  canal: CanalComunicacao;
  segmentId?: string;
  audienceId?: string;
  suprimirSeComprouEmDias?: number;
}): Promise<Campanha> => {
  const { data } = await api.post('/crm/campanhas', payload);
  return data;
};

export const enviarCampanha = async (
  id: string,
): Promise<{
  destinatarios: number;
  enviados: number;
  suprimidos: number;
  falhados: number;
  porMotivo: Record<string, number>;
}> => {
  const { data } = await api.post(`/crm/campanhas/${id}/enviar`);
  return data;
};

export const verificarEntregas = async (): Promise<{
  verificadas: number;
  entregues: number;
  naoEntregues: number;
  aindaEmTransito: number;
}> => {
  const { data } = await api.post('/crm/campanhas/verificar-entregas');
  return data;
};

export const cancelarCampanha = async (id: string): Promise<Campanha> => {
  const { data } = await api.post(`/crm/campanhas/${id}/cancelar`);
  return data;
};

// ──── MAYRA ───────────────────────────────────────────────────────────────────

export interface OportunidadeCampanha {
  segmentId: string;
  nome: string;
  clientes: number;
  contactaveis: number;
  canalSugerido: CanalComunicacao | null;
  valorEmJogo: number;
  prioridade: 'ALTA' | 'MEDIA' | 'BAIXA';
  porque: string;
  supressaoSugeridaDias?: number;
}

export interface SugestaoMensagem {
  tom: string;
  texto: string;
  assunto?: string;
  porque: string;
}

export const obterOportunidades = async (): Promise<{
  oportunidades: OportunidadeCampanha[];
  aviso?: string;
}> => {
  const { data } = await api.get('/crm/mayra/oportunidades');
  return data;
};

export interface AvisoContexto {
  tipo: 'SEM_HISTORICO' | 'SEM_PRODUTOS';
  mensagem: string;
}

export const obterAtencao = async (): Promise<{
  clientes: ClienteAAgir[];
  saude: SaudeDaBase;
}> => {
  const { data } = await api.get('/crm/mayra/atencao');
  return data;
};

export const sugerirMensagens = async (payload: {
  segmentId: string;
  canal: CanalComunicacao;
}): Promise<{
  sugestoes: SugestaoMensagem[];
  contexto: Record<string, unknown>;
  aviso?: AvisoContexto;
}> => {
  const { data } = await api.post('/crm/mayra/sugerir-mensagem', payload);
  return data;
};

// ──── Configuração do CRM ─────────────────────────────────────────────────────

export interface ConfiguracaoCrm {
  limiteMensagens: number;
  limiteJanelaDias: number;
  factorRisco: number;
  factorInactivo: number;
  intervaloMinimoDias: number;
  diasRiscoSemHabito: number;
  diasInactivoSemHabito: number;
  janelaConversaoDias: number;
  supressaoEmRiscoDias: number;
  supressaoInactivoDias: number;
  canaisPermitidos: CanalComunicacao[];
  pontosPorMetical: number;
  valorDoPonto: number;
  minimoResgate: number;
  fidelizacaoActiva: boolean;
}

export const obterConfiguracao = async (): Promise<ConfiguracaoCrm> => {
  const { data } = await api.get('/crm/configuracao');
  return data;
};

export const actualizarConfiguracao = async (
  payload: Partial<ConfiguracaoCrm>,
): Promise<ConfiguracaoCrm> => {
  const { data } = await api.put('/crm/configuracao', payload);
  return data;
};

// ──── Fidelização ─────────────────────────────────────────────────────────────

export interface SaldoDePontos {
  pontos: number;
  valorEmMeticais: number;
  podeResgatar: boolean;
  minimoResgate: number;
  fidelizacaoActiva: boolean;
}

export type TipoMovimentoPontos = 'GANHO' | 'RESGATE' | 'ESTORNO' | 'AJUSTE';

export interface MovimentoPontos {
  id: string;
  tipo: TipoMovimentoPontos;
  /** Positivo em ganhos e estornos, negativo em resgates. */
  pontos: number;
  saldoApos: number;
  valor: string | null;
  vendaId: string | null;
  motivo: string | null;
  createdAt: string;
  criadoPor: { name: string } | null;
}

export interface ResultadoResgate {
  pontosUsados: number;
  descontoEmMeticais: number;
  saldoRestante: number;
}

export const obterSaldoPontos = async (clienteId: string): Promise<SaldoDePontos> => {
  const { data } = await api.get(`/crm/fidelizacao/clientes/${clienteId}/saldo`);
  return data;
};

export const obterHistoricoPontos = async (
  clienteId: string,
): Promise<MovimentoPontos[]> => {
  const { data } = await api.get(`/crm/fidelizacao/clientes/${clienteId}/historico`);
  return data;
};

export const resgatarPontos = async (payload: {
  clienteId: string;
  pontos: number;
  vendaId?: string;
}): Promise<ResultadoResgate> => {
  const { clienteId, ...corpo } = payload;
  const { data } = await api.post(`/crm/fidelizacao/clientes/${clienteId}/resgatar`, corpo);
  return data;
};

export const ajustarPontos = async (payload: {
  clienteId: string;
  pontos: number;
  motivo: string;
}): Promise<{ saldoAnterior: number; saldoApos: number }> => {
  const { clienteId, ...corpo } = payload;
  const { data } = await api.post(`/crm/fidelizacao/clientes/${clienteId}/ajustar`, corpo);
  return data;
};
