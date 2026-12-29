import { describe, expect, it } from 'vitest';
import { eFalhaDeCarregamento } from './falhaDeCarregamento';

describe('eFalhaDeCarregamento', () => {
  it.each([
    'Failed to fetch dynamically imported module: https://exemplo.com/assets/POSPage-abc.js',
    'error loading dynamically imported module: https://exemplo.com/assets/POSPage-abc.js',
    'Importing a module script failed.',
    'Unable to preload CSS for /assets/POSPage-abc.css',
  ])('reconhece a mensagem de cada browser: %s', (mensagem) => {
    expect(eFalhaDeCarregamento(new TypeError(mensagem))).toBe(true);
  });

  it('não confunde com um erro da própria página', () => {
    expect(eFalhaDeCarregamento(new TypeError("Cannot read properties of undefined (reading 'x')"))).toBe(false);
    // Um pedido à API que falha não é uma página por descarregar.
    expect(eFalhaDeCarregamento(new TypeError('Failed to fetch'))).toBe(false);
  });

  it('aceita qualquer coisa lançada, sem rebentar', () => {
    expect(eFalhaDeCarregamento(undefined)).toBe(false);
    expect(eFalhaDeCarregamento({ status: 404 })).toBe(false);
  });
});
