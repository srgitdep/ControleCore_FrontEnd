import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const armazem = new Map<string, string>();
vi.stubGlobal('localStorage', {
  getItem: (k: string) => armazem.get(k) ?? null,
  setItem: (k: string, v: string) => void armazem.set(k, v),
  removeItem: (k: string) => void armazem.delete(k),
});

const { default: i18n, aplicarLinguaDaPagina, idiomaActivo, linguaSemEscolha, mudarIdioma, temIdiomaEscolhido } =
  await import('./index');

const browserEm = (...languages: string[]) => vi.stubGlobal('window', { navigator: { languages } });

beforeEach(async () => {
  armazem.clear();
  await i18n.changeLanguage('pt');
});
afterEach(() => vi.stubGlobal('window', undefined));

describe('a língua de quem nunca escolheu', () => {
  it('🔴 as páginas públicas são em português, mesmo com o browser em inglês — é assim que o Google as abre', () => {
    browserEm('en-US');
    expect(linguaSemEscolha('/')).toBe('pt');
    expect(linguaSemEscolha('/precos')).toBe('pt');
  });

  it('o resto segue o browser: a primeira língua que existe aqui, senão português', () => {
    browserEm('fr-FR', 'zh-CN', 'en');
    expect(linguaSemEscolha('/login')).toBe('zh');
    browserEm('fr-FR');
    expect(linguaSemEscolha('/login')).toBe('pt');
  });

  it('ao navegar, muda sem a guardar como escolha', async () => {
    browserEm('en-GB');
    await aplicarLinguaDaPagina('/login');
    expect(idiomaActivo()).toBe('en');
    expect(temIdiomaEscolhido()).toBe(false);
    await aplicarLinguaDaPagina('/');
    expect(idiomaActivo()).toBe('pt');
  });

  it('uma escolha guarda-se e manda em todas as páginas', async () => {
    browserEm('pt-PT');
    await mudarIdioma('en');
    expect(armazem.get('idioma')).toBe('en');
    await aplicarLinguaDaPagina('/');
    expect(idiomaActivo()).toBe('en');
  });
});
