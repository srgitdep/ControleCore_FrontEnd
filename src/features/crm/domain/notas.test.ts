import { describe, expect, it } from 'vitest';
import { resumoDoEventoDeNota, resumoDoEventoDeResponsavel, textoDaNota } from './notas';

describe('textoDaNota', () => {
  it('tira os espaços à volta e mantém as quebras de linha do meio', () => {
    expect(textoDaNota('  Ligar amanhã.\nPrefere de manhã.  ')).toBe(
      'Ligar amanhã.\nPrefere de manhã.',
    );
  });

  it('só espaços não é nota', () => {
    expect(textoDaNota('  \n ')).toBeNull();
  });
});

describe('resumoDoEventoDeNota', () => {
  it('lê o excerto e o autor', () => {
    expect(resumoDoEventoDeNota({ notaId: 'n-1', excerto: 'Pediu orçamento…', autorNome: 'Ana' })).toEqual({
      excerto: 'Pediu orçamento…',
      autorNome: 'Ana',
    });
  });

  it('sem autor (utilizador removido) fica null', () => {
    expect(resumoDoEventoDeNota({ excerto: 'Olá', autorNome: null })).toEqual({
      excerto: 'Olá',
      autorNome: null,
    });
  });

  it('dados que não reconhece dão null', () => {
    expect(resumoDoEventoDeNota(null)).toBeNull();
    expect(resumoDoEventoDeNota('texto')).toBeNull();
    expect(resumoDoEventoDeNota({ excerto: '  ' })).toBeNull();
    expect(resumoDoEventoDeNota({ excerto: 42 })).toBeNull();
  });
});

describe('resumoDoEventoDeResponsavel', () => {
  it('de uma pessoa para outra', () => {
    expect(
      resumoDoEventoDeResponsavel({ deId: 'u-1', deNome: 'Rui', paraId: 'u-2', paraNome: 'Sara' }),
    ).toEqual({ de: { nome: 'Rui' }, para: { nome: 'Sara' } });
  });

  it('sem responsável antes, ou tirado: o lado vazio é null', () => {
    expect(resumoDoEventoDeResponsavel({ deId: null, paraId: 'u-2', paraNome: 'Sara' })).toEqual({
      de: null,
      para: { nome: 'Sara' },
    });
    expect(resumoDoEventoDeResponsavel({ deId: 'u-1', deNome: 'Rui', paraId: null })).toEqual({
      de: { nome: 'Rui' },
      para: null,
    });
  });

  it('alguém cujo nome já não se sabe fica com nome null, não «ninguém»', () => {
    expect(resumoDoEventoDeResponsavel({ deId: 'u-x', deNome: null, paraId: null })).toEqual({
      de: { nome: null },
      para: null,
    });
  });

  it('dados que não reconhece dão null', () => {
    expect(resumoDoEventoDeResponsavel(undefined)).toBeNull();
    expect(resumoDoEventoDeResponsavel({})).toBeNull();
    expect(resumoDoEventoDeResponsavel({ deId: 1, paraId: 'u-2' })).toBeNull();
  });
});
