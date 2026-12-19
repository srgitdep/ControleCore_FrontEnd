import { describe, expect, it } from 'vitest';
import { telefoneValido } from './telefone';

describe('telefoneValido', () => {
  it('aceita números nacionais, com indicativo e estrangeiros', () => {
    expect(telefoneValido('841234567')).toBe(true);
    expect(telefoneValido('+258 84 123 4567')).toBe(true);
    expect(telefoneValido('+351 912 345 678')).toBe(true);
    expect(telefoneValido('2123456')).toBe(true);
  });

  it('recusa menos de 7 ou mais de 15 algarismos', () => {
    expect(telefoneValido('841234')).toBe(false);
    expect(telefoneValido('1234567890123456')).toBe(false);
    expect(telefoneValido('sem número')).toBe(false);
  });
});
