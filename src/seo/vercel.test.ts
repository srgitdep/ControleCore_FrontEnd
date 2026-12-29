import { describe, expect, it } from 'vitest';
import vercel from '../../vercel.json';
import { PAGINAS_PUBLICAS, SITIO, ficheiroDaPagina } from './paginas';

const regra = (source: string) => new RegExp(`^${source.replace('/:path*', '(?:/.*)?')}$`);
const destino = (caminho: string) => vercel.rewrites.find((r) => regra(r.source).test(caminho))?.destination;

describe('as regras da Vercel', () => {
  it('cada página pública serve o seu próprio ficheiro', () => {
    for (const p of PAGINAS_PUBLICAS.filter((x) => x.caminho !== '/')) {
      expect(destino(p.caminho), p.caminho).toBe(`/${ficheiroDaPagina(p.caminho)}`);
    }
  });

  it('🔴 o resto serve a app.html, que não é indexável — nunca a página inicial', () => {
    for (const c of ['/login', '/dashboard', '/loja/1/produtos/2', '/estafeta/entregas/3', '/nao-existe']) {
      expect(destino(c), c).toBe('/app.html');
    }
  });

  it('a API continua a ir para o servidor', () => {
    expect(destino('/api/v1/health')).toContain('fly.dev');
  });

  it('só o endereço antigo redirecciona, e sem tocar na API', () => {
    const [r, ...outras] = vercel.redirects;
    expect(outras).toEqual([]);
    expect(r.has).toEqual([{ type: 'host', value: 'controle-core-front-end.vercel.app' }]);
    expect('/precos'.replace(regra(r.source), r.destination)).toBe(`${SITIO}/precos`);
    expect('/'.replace(regra(r.source), r.destination)).toBe(`${SITIO}/`);
    expect(regra(r.source).test('/api/v1/auth/login')).toBe(false);
  });
});
