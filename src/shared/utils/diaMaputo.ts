import { localeIntl } from '@/i18n';

const FUSO = 'Africa/Maputo';

/**
 * O dia (`AAAA-MM-DD`) a que um instante pertence em Maputo — por omissão, hoje.
 *
 * `new Date().toISOString().slice(0, 10)` dá o dia em UTC: entre a meia-noite e as duas da
 * manhã ainda é «ontem». E o fuso do aparelho pode estar errado; o servidor conta os dias
 * sempre em hora de Maputo, por isso «hoje» tem de ser o mesmo dos dois lados.
 */
export function diaDeMaputo(instante: Date = new Date()): string {
  // `en-CA` escreve as datas em ISO (aaaa-mm-dd).
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: FUSO,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(instante);
}

/** Data e hora de Maputo, na língua activa — a mesma hora que sai no ficheiro impresso. */
export function formatDataHoraMaputo(instante: string | Date): string {
  return new Intl.DateTimeFormat(localeIntl(), {
    timeZone: FUSO,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(instante));
}
