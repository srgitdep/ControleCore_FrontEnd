import { describe, expect, it } from 'vitest';
import i18n from '@/i18n';
import { nomeDeExibicao } from './nomeDeExibicao';

describe('nomeDeExibicao', () => {
  it('usa o nome quando existe', () => {
    expect(nomeDeExibicao({ nome: ' Ana Matsinhe ', telefone: '841234567' })).toBe('Ana Matsinhe');
  });

  it('sem nome, usa o telefone tal como foi escrito', () => {
    expect(nomeDeExibicao({ nome: null, telefone: '84 123 4567' })).toBe('84 123 4567');
    expect(nomeDeExibicao({ nome: '  ', telefone: '841234567' })).toBe('841234567');
  });

  it('sem nome nem telefone, diz que não tem nome, na língua do ecrã', () => {
    expect(nomeDeExibicao({ nome: null, telefone: null })).toBe(i18n.t('comum:cliente.sem_nome'));
    expect(nomeDeExibicao({})).not.toBe('');
  });
});
