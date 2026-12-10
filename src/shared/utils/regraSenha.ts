import { z } from 'zod';
import i18n from '@/i18n';

/**
 * A regra de uma senha **nova** — a mesma do servidor (`shared/regra-senha.ts` no backend).
 *
 * 8 a 72 caracteres, com pelo menos uma letra e um número, e fora das senhas mais comuns
 * (decisão do utilizador, 2026-12-02). Só onde alguém escolhe uma senha: o login aceita as
 * senhas antigas. O servidor é quem decide; isto mostra o problema junto ao campo, antes de
 * enviar.
 */
export const SENHA_MINIMO = 8;
const SENHA_MAXIMO = 72;

const SENHAS_COMUNS = new Set([
  'password1', 'password123', 'passw0rd', 'qwerty123', 'qwerty12', 'abc12345', 'abcd1234',
  'a1234567', '1234567a', '12345678a', 'aa123456', 'iloveyou1', 'admin123', 'admin1234',
  'welcome1', 'welcome123', 'letmein1', 'senha123', 'senha1234', 'mudar123', 'teste123',
  'test1234', 'user1234', 'utilizador1', 'controlcore1', 'controlcore123', 'mocambique1',
  'maputo123', 'q1w2e3r4', '1q2w3e4r', '1qaz2wsx', 'zaq12wsx', 'asdf1234', 'qwer1234',
  'controlbusiness1', 'controlbusiness123',
]);

export type ProblemaSenha = 'curta' | 'longa' | 'sem_letra' | 'sem_numero' | 'comum';

export function problemaDaSenha(senha: string): ProblemaSenha | null {
  if (senha.length < SENHA_MINIMO) return 'curta';
  if (new TextEncoder().encode(senha).length > SENHA_MAXIMO) return 'longa';
  if (!/\p{L}/u.test(senha)) return 'sem_letra';
  if (!/\d/.test(senha)) return 'sem_numero';
  if (SENHAS_COMUNS.has(senha.toLowerCase())) return 'comum';
  return null;
}

/** A mensagem do problema, na língua actual (`comum:senha.*`). */
export const mensagemDaSenha = (problema: ProblemaSenha) => i18n.t(`comum:senha.${problema}`);

/** O campo de senha nova para um esquema zod, com a mensagem do problema encontrado. */
export const campoSenhaNova = () =>
  z.string().superRefine((senha, ctx) => {
    const problema = problemaDaSenha(senha);
    if (problema) ctx.addIssue({ code: 'custom', message: mensagemDaSenha(problema) });
  });
