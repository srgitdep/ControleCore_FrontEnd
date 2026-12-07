import { describe, expect, it } from 'vitest';
import {
  HORAS_DISPONIVEIS,
  erroDaPreferencia,
  lojasQueEnviam,
  mudouDoGravado,
} from './preferenciaRelatorio';

const loja = (id: string, extra: Partial<{ activa: boolean; relatorioActivo: boolean }> = {}) => ({
  id,
  nome: id,
  activa: true,
  relatorioActivo: true,
  souGestor: false,
  ...extra,
});

const base = { receber: true, hora: '07:00', todasAsLojas: false, lojaIds: ['l1'] };

describe('preferência do relatório diário', () => {
  it('horas de meia em meia hora', () => {
    expect(HORAS_DISPONIVEIS).toHaveLength(48);
    expect(HORAS_DISPONIVEIS.slice(13, 16)).toEqual(['06:30', '07:00', '07:30']);
  });

  it('pede pelo menos uma loja quando recebe e não são todas', () => {
    expect(erroDaPreferencia(base)).toBeNull();
    expect(erroDaPreferencia({ ...base, lojaIds: [] })).toBe('sem_lojas');
    expect(erroDaPreferencia({ ...base, lojaIds: [], todasAsLojas: true })).toBeNull();
    expect(erroDaPreferencia({ ...base, lojaIds: [], receber: false })).toBeNull();
    expect(erroDaPreferencia({ ...base, hora: '07:15' })).toBe('hora_invalida');
  });

  it('só enviam as lojas activas com o relatório ligado', () => {
    const lojas = [loja('l1'), loja('l2', { relatorioActivo: false }), loja('l3', { activa: false })];
    expect(lojasQueEnviam({ ...base, todasAsLojas: true }, lojas).map((l) => l.id)).toEqual(['l1']);
    expect(lojasQueEnviam({ ...base, lojaIds: ['l2'] }, lojas)).toEqual([]);
    expect(lojasQueEnviam({ ...base, receber: false }, lojas)).toEqual([]);
  });

  it('compara com o gravado sem ligar à ordem das lojas', () => {
    const gravado = { ...base, lojaIds: ['l1', 'l2'], personalizada: true };
    expect(mudouDoGravado({ ...base, lojaIds: ['l2', 'l1'] }, gravado)).toBe(false);
    expect(mudouDoGravado({ ...base, lojaIds: ['l2', 'l1'], hora: '08:00' }, gravado)).toBe(true);
    expect(mudouDoGravado({ ...base, lojaIds: ['l1'] }, gravado)).toBe(true);
    // Nunca gravada: guardar fixa a escolha, mesmo sem mudanças.
    expect(mudouDoGravado(base, { ...base, personalizada: false })).toBe(true);
  });
});
