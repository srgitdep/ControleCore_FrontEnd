import { describe, expect, it } from 'vitest';
import { competenciaDe, deslocarCompetencia, vencimentoSugerido } from './competencia';

describe('competência (AAAA-MM)', () => {
  it('formata o mês com dois dígitos', () => {
    expect(competenciaDe(new Date(2026, 2, 15))).toBe('2026-03');
  });

  it('desloca para trás e para a frente atravessando o ano', () => {
    expect(deslocarCompetencia('2026-01', -1)).toBe('2025-12');
    expect(deslocarCompetencia('2026-12', 1)).toBe('2027-01');
  });

  it('propõe hoje no mês corrente e o dia 1 noutro mês', () => {
    const hoje = new Date(2026, 11, 4);
    expect(vencimentoSugerido('2026-12', hoje)).toBe('2026-12-04');
    expect(vencimentoSugerido('2026-11', hoje)).toBe('2026-11-01');
  });
});
