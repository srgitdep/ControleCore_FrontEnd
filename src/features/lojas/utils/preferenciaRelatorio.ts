import type {
  LojaParaRelatorio,
  PreferenciaRelatorioDiarioInput,
} from '../api/relatorioDiario.api';

/**
 * A lógica do formulário de preferência do relatório diário, sem React — para se poder
 * testar no ambiente `node` do Vitest.
 *
 * As horas e a regra das lojas são as do backend
 * (`vendas/domain/destinatarios-relatorio-diario.ts`): mudando lá, muda aqui.
 */

/** De meia em meia hora, `00:00` a `23:30`. */
export const HORAS_DISPONIVEIS: string[] = Array.from({ length: 48 }, (_, i) => {
  const h = String(Math.floor(i / 2)).padStart(2, '0');
  return `${h}:${i % 2 ? '30' : '00'}`;
});

/** O motivo por que o formulário não se pode gravar, ou `null`. */
export function erroDaPreferencia(
  p: PreferenciaRelatorioDiarioInput,
): 'sem_lojas' | 'hora_invalida' | null {
  if (!HORAS_DISPONIVEIS.includes(p.hora)) return 'hora_invalida';
  if (p.receber && !p.todasAsLojas && p.lojaIds.length === 0) return 'sem_lojas';
  return null;
}

/**
 * As lojas de que vai mesmo chegar relatório: das escolhidas, só as activas e com o
 * relatório ligado na loja. As outras ficam escolhidas, mas não enviam nada até serem
 * ligadas — o ecrã avisa.
 */
export function lojasQueEnviam(
  p: PreferenciaRelatorioDiarioInput,
  lojas: LojaParaRelatorio[],
): LojaParaRelatorio[] {
  if (!p.receber) return [];
  return lojas.filter(
    (l) => l.activa && l.relatorioActivo && (p.todasAsLojas || p.lojaIds.includes(l.id)),
  );
}

/** Se o formulário difere do que está gravado (para ligar o botão de guardar). */
export function mudouDoGravado(
  p: PreferenciaRelatorioDiarioInput,
  gravado: PreferenciaRelatorioDiarioInput & { personalizada: boolean },
): boolean {
  // Nunca gravada: guardar já é uma escolha (fixa o que hoje vale por omissão).
  if (!gravado.personalizada) return true;
  const mesmas =
    p.lojaIds.length === gravado.lojaIds.length &&
    p.lojaIds.every((id) => gravado.lojaIds.includes(id));
  return (
    p.receber !== gravado.receber ||
    p.hora !== gravado.hora ||
    p.todasAsLojas !== gravado.todasAsLojas ||
    (!p.todasAsLojas && !mesmas)
  );
}
