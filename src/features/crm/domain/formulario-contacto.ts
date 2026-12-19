import { telefoneValido } from '@/shared/utils';
import {
  PAPEIS_CONTACTO,
  type ActualizarContactoDto,
  type CanalComunicacao,
  type ClienteContacto,
  type CriarContactoDto,
  type PapelContacto,
} from '../api/clientes.api';

/** O formulário do contacto tal como está no ecrã: texto, com vazio em vez de nulo. */
export interface FormularioContacto {
  nome: string;
  cargo: string;
  papeis: PapelContacto[];
  telefone: string;
  email: string;
  canalPreferido: CanalComunicacao | '';
  horarioPreferido: string;
  idioma: string;
}

export type CampoFormularioContacto = keyof FormularioContacto;

const CAMPOS: CampoFormularioContacto[] = [
  'nome',
  'cargo',
  'papeis',
  'telefone',
  'email',
  'canalPreferido',
  'horarioPreferido',
  'idioma',
];

export const eCampoDoContacto = (v: unknown): v is CampoFormularioContacto =>
  typeof v === 'string' && (CAMPOS as string[]).includes(v);

export function formularioDoContacto(contacto?: ClienteContacto | null): FormularioContacto {
  return {
    nome: contacto?.nome ?? '',
    cargo: contacto?.cargo ?? '',
    papeis: contacto?.papeis ?? [],
    telefone: contacto?.telefone ?? '',
    email: contacto?.email ?? '',
    canalPreferido: contacto?.canalPreferido ?? '',
    horarioPreferido: contacto?.horarioPreferido ?? '',
    idioma: contacto?.idioma ?? '',
  };
}

/** Liga ou desliga um papel, mantendo sempre a mesma ordem (pede, decide, recebe). */
export function alternarPapel(papeis: PapelContacto[], papel: PapelContacto): PapelContacto[] {
  const activos = new Set(papeis);
  if (activos.has(papel)) activos.delete(papel);
  else activos.add(papel);
  return PAPEIS_CONTACTO.filter((p) => activos.has(p));
}

export type ProblemaFormularioContacto = {
  campo: 'nome' | 'telefone' | 'canalPreferido';
  chave: 'nome_obrigatorio' | 'telefone_invalido' | 'canal_sem_telefone' | 'canal_sem_email';
};

/**
 * O que impede de gravar, ou `null`: as mesmas regras do servidor. O canal preferido tem de
 * ter por onde chegar, e um telefone que já estava gravado e não mudou não se volta a julgar.
 */
export function problemaDoContacto(
  form: FormularioContacto,
  telefoneOriginal?: string | null,
): ProblemaFormularioContacto | null {
  if (!form.nome.trim()) return { campo: 'nome', chave: 'nome_obrigatorio' };

  const telefone = form.telefone.trim();
  const telefoneMudou = telefone !== (telefoneOriginal ?? '').trim();
  if (telefone && telefoneMudou && !telefoneValido(telefone)) {
    return { campo: 'telefone', chave: 'telefone_invalido' };
  }

  if (form.canalPreferido === 'EMAIL' && !form.email.trim()) {
    return { campo: 'canalPreferido', chave: 'canal_sem_email' };
  }
  if (form.canalPreferido && form.canalPreferido !== 'EMAIL' && !telefone) {
    return { campo: 'canalPreferido', chave: 'canal_sem_telefone' };
  }
  return null;
}

/**
 * O que se envia à API.
 *
 * - **Criar:** só o que foi preenchido.
 * - **Editar:** tudo, com `null` no que ficou vazio, para apagar um campo funcionar.
 */
export function payloadDoContacto(form: FormularioContacto): CriarContactoDto;
export function payloadDoContacto(form: FormularioContacto, editar: true): ActualizarContactoDto;
export function payloadDoContacto(
  form: FormularioContacto,
  editar = false,
): CriarContactoDto | ActualizarContactoDto {
  const payload: Record<string, unknown> = {};

  for (const campo of CAMPOS) {
    const valor = form[campo];
    if (Array.isArray(valor)) {
      if (editar || valor.length > 0) payload[campo] = valor;
      continue;
    }
    const limpo = valor.trim();
    if (limpo) payload[campo] = limpo;
    else if (editar) payload[campo] = null;
  }

  return payload as CriarContactoDto | ActualizarContactoDto;
}
