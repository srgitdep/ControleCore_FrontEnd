import { afterAll, describe, expect, it } from 'vitest';
import i18n, { idiomaActivo, mudarIdioma } from '@/i18n';

/**
 * O inglês deixou de estar no bundle inicial: chega quando alguém o usa, como o mandarim. O
 * que não pode acontecer é a língua mudar antes de o catálogo chegar.
 */
describe('inglês — carregamento sob pedido', () => {
  afterAll(async () => {
    await i18n.changeLanguage('pt');
  });

  it('o catálogo não está no i18next até alguém o pedir', () => {
    expect(i18n.hasResourceBundle('en', 'comum')).toBe(false);
  });

  it('`mudarIdioma` espera pelo catálogo e só depois muda a língua', async () => {
    await mudarIdioma('en');
    expect(idiomaActivo()).toBe('en');
    expect(i18n.t('rota.a_carregar', { ns: 'shell' })).toBe('Loading...');
  });
});
