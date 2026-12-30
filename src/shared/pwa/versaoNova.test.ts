import { describe, expect, it } from 'vitest';
import { pedeFicheirosNovos } from './versaoNova';

const pagina = (js: string, css: string) => `<!doctype html><html><head>
  <link rel="manifest" href="/sistema.webmanifest">
  <script type="module" crossorigin src="/assets/${js}"></script>
  <link rel="modulepreload" crossorigin href="/assets/icones-1.js">
  <link rel="stylesheet" crossorigin href="/assets/${css}">
</head><body><div id="root"></div></body></html>`;

const naAba = new Set(['/assets/index-a.js', '/assets/icones-1.js', '/assets/index-a.css']);
const tem = (caminho: string) => naAba.has(caminho);

describe('pedeFicheirosNovos', () => {
  it('os mesmos ficheiros: é a mesma versão', () => {
    expect(pedeFicheirosNovos(pagina('index-a.js', 'index-a.css'), tem)).toBe(false);
  });

  it('outro código ou outro estilo: há versão nova', () => {
    expect(pedeFicheirosNovos(pagina('index-b.js', 'index-a.css'), tem)).toBe(true);
    expect(pedeFicheirosNovos(pagina('index-a.js', 'index-b.css'), tem)).toBe(true);
  });

  it('uma página que não é a nossa (rede Wi-Fi, erro) não é uma versão nova', () => {
    expect(pedeFicheirosNovos('<html><body>Entre na rede</body></html>', tem)).toBe(false);
    expect(pedeFicheirosNovos('<script src="/login/portal.js"></script>', tem)).toBe(false);
  });
});
