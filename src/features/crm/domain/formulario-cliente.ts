import { telefoneValido } from '@/shared/utils';
import type {
  ActualizarClienteDto,
  CanalComercial,
  CriarClienteDto,
  DadosComerciaisCliente,
  ReferenciaComNome,
  TipoCliente,
} from '../api/clientes.api';

/**
 * O que o formulário de cliente edita, venha da lista (`Cliente`) ou da ficha
 * (`Visao360['cliente']`): as duas formas trazem estes campos.
 */
export type ClienteEditavel = DadosComerciaisCliente & {
  id: string;
  versao: number;
  nome: string | null;
  telefone?: string | null;
  email?: string | null;
  nuit?: string | null;
  lojaOrigemId?: string | null;
  responsavelId?: string | null;
  lojaOrigem?: ReferenciaComNome | null;
  responsavel?: ReferenciaComNome | null;
};

/** O formulário tal como está no ecrã: texto, com vazio em vez de nulo. */
export interface FormularioCliente {
  nome: string;
  telefone: string;
  email: string;
  nuit: string;
  tipo: TipoCliente | '';
  canalOrigem: CanalComercial | '';
  referenciaOrigem: string;
  zona: string;
  cidade: string;
  pais: string;
  lojaOrigemId: string;
  responsavelId: string;
  etiquetas: string[];
  perfilComercial: string;
}

export type CampoFormularioCliente = keyof FormularioCliente;

const CAMPOS: CampoFormularioCliente[] = [
  'nome',
  'telefone',
  'email',
  'nuit',
  'tipo',
  'canalOrigem',
  'referenciaOrigem',
  'zona',
  'cidade',
  'pais',
  'lojaOrigemId',
  'responsavelId',
  'etiquetas',
  'perfilComercial',
];

export const eCampoDoFormulario = (v: unknown): v is CampoFormularioCliente =>
  typeof v === 'string' && (CAMPOS as string[]).includes(v);

/** Os dados secundários (F1.2 + NUIT): ficam na secção recolhida «Mais dados». */
const COMERCIAIS: CampoFormularioCliente[] = CAMPOS.filter(
  (c) => !['nome', 'telefone', 'email'].includes(c),
);

export function formularioDoCliente(cliente?: ClienteEditavel | null): FormularioCliente {
  return {
    nome: cliente?.nome ?? '',
    telefone: cliente?.telefone ?? '',
    email: cliente?.email ?? '',
    nuit: cliente?.nuit ?? '',
    tipo: cliente?.tipo ?? '',
    canalOrigem: cliente?.canalOrigem ?? '',
    referenciaOrigem: cliente?.referenciaOrigem ?? '',
    zona: cliente?.zona ?? '',
    cidade: cliente?.cidade ?? '',
    pais: cliente?.pais ?? '',
    lojaOrigemId: cliente?.lojaOrigem?.id ?? cliente?.lojaOrigemId ?? '',
    responsavelId: cliente?.responsavel?.id ?? cliente?.responsavelId ?? '',
    etiquetas: cliente?.etiquetas ?? [],
    perfilComercial: cliente?.perfilComercial ?? '',
  };
}

/** Se há algum dado comercial preenchido: a secção «Mais dados» abre-se sozinha. */
export function temDadosComerciais(form: FormularioCliente): boolean {
  return COMERCIAIS.some((c) => {
    const valor = form[c];
    return Array.isArray(valor) ? valor.length > 0 : valor.trim() !== '';
  });
}

export type ChaveErroFormularioCliente =
  | 'nome_obrigatorio'
  | 'telefone_obrigatorio'
  | 'telefone_invalido';

export type ProblemasFormularioCliente = Partial<
  Record<'nome' | 'telefone', ChaveErroFormularioCliente>
>;

/**
 * Validação do formulário do CRM: nome e telefone são obrigatórios; o resto é opcional.
 * Um telefone antigo que não mudou não volta a ser bloqueado por formato, para permitir
 * corrigir o nome sem impedir a gravação.
 */
export function problemasDoFormulario(
  form: FormularioCliente,
  telefoneOriginal?: string | null,
): ProblemasFormularioCliente {
  const erros: ProblemasFormularioCliente = {};
  if (!form.nome.trim()) {
    erros.nome = 'nome_obrigatorio';
  }
  const telefone = form.telefone.trim();
  const telefoneMudou = telefone !== (telefoneOriginal ?? '').trim();
  if (!telefone) {
    erros.telefone = 'telefone_obrigatorio';
  } else if (telefoneMudou && !telefoneValido(telefone)) {
    erros.telefone = 'telefone_invalido';
  }
  return erros;
}

/** Etiquetas limpas, sem vazias e sem repetidas (sem olhar a maiúsculas). */
export function juntarEtiqueta(etiquetas: string[], nova: string): string[] {
  const limpa = nova.trim().replace(/\s+/g, ' ');
  if (!limpa) return etiquetas;
  const chave = limpa.toLocaleLowerCase('pt');
  if (etiquetas.some((e) => e.toLocaleLowerCase('pt') === chave)) return etiquetas;
  return [...etiquetas, limpa];
}

/**
 * O que se envia à API.
 *
 * - **Criar:** só o que foi preenchido.
 * - **Editar:** tudo, com `null` no que ficou vazio, para apagar um campo funcionar; e a
 *   `versao` lida, para não gravar por cima de outra pessoa (409 se mudou).
 */
export function payloadDoFormulario(form: FormularioCliente): CriarClienteDto;
export function payloadDoFormulario(
  form: FormularioCliente,
  versao: number,
): ActualizarClienteDto;
export function payloadDoFormulario(
  form: FormularioCliente,
  versao?: number,
): CriarClienteDto | ActualizarClienteDto {
  const editar = versao !== undefined;
  const payload: Record<string, unknown> = {};

  for (const campo of CAMPOS) {
    const valor = form[campo];
    if (Array.isArray(valor)) {
      if (editar || valor.length > 0) payload[campo] = valor;
      continue;
    }
    const limpo = campo === 'pais' ? valor.trim().toUpperCase() : valor.trim();
    if (limpo) payload[campo] = limpo;
    else if (editar) payload[campo] = null;
  }

  if (editar) payload.versao = versao;
  return payload as CriarClienteDto | ActualizarClienteDto;
}
