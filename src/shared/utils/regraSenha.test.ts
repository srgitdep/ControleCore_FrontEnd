import { describe, expect, it } from 'vitest';
import { problemaDaSenha } from './regraSenha';

describe('problemaDaSenha', () => {
  it('aceita 8 caracteres com letra e número', () => {
    expect(problemaDaSenha('maputo2026')).toBeNull();
    expect(problemaDaSenha('Çá1bcdef')).toBeNull();
  });

  it('recusa como o servidor', () => {
    expect(problemaDaSenha('abc123')).toBe('curta');
    expect(problemaDaSenha('12345678')).toBe('sem_letra');
    expect(problemaDaSenha('abcdefgh')).toBe('sem_numero');
    expect(problemaDaSenha('Password123')).toBe('comum');
    expect(problemaDaSenha('a1'.repeat(37))).toBe('longa');
  });
});
