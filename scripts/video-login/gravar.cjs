/**
 * Grava o vídeo do login (src/assets/videos/controlbusiness-lancamento.webm) a partir de
 * `video.html`, fotograma a fotograma.
 *
 *   node scripts/video-login/gravar.cjs            # o vídeo inteiro, e codifica-o
 *   node scripts/video-login/gravar.cjs amostra    # 16 momentos-chave em PNG, para rever
 *
 * Precisa do Chrome instalado (CHROME_PATH para outro caminho), do `ffmpeg` no PATH e de rede
 * (a página carrega a Plus Jakarta Sans do Google Fonts). Usa o `playwright-core` que já está
 * em node_modules.
 *
 * `video.html` desenha cada instante numa função `render(t)` — nada depende do relógio real —,
 * por isso a gravação sai igual em qualquer máquina. 15 s a 30 fps, 1280×720, VP9 sem áudio.
 * O primeiro e o último fotograma são o mesmo cartão da marca: o loop não salta, e é esse o
 * fotograma que fica parado com `prefers-reduced-motion`.
 */
const path = require('path');
const fs = require('fs');
const os = require('os');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright-core');

const FPS = 30, DUR = 15;
const modo = process.argv[2] === 'amostra' ? 'amostra' : 'tudo';
const raiz = path.resolve(__dirname, '../..');
const destino = path.join(raiz, 'src/assets/videos/controlbusiness-lancamento.webm');
const chrome = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';

(async () => {
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'video-login-'));
  const browser = await chromium.launch({ executablePath: chrome });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  await page.goto('file:///' + path.join(__dirname, 'video.html').replace(/\\/g, '/'));
  await page.evaluate(() => document.fonts.ready);
  const fonte = await page.evaluate(() => document.fonts.check('800 54px "Plus Jakarta Sans"'));
  const imagens = await page.evaluate(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0));
  if (!fonte || !imagens) {
    console.error(`Fonte carregada: ${fonte}; imagens carregadas: ${imagens}. Sem as duas o vídeo sai errado.`);
    process.exit(2);
  }

  const tempos = modo === 'tudo'
    ? Array.from({ length: FPS * DUR }, (_, i) => i / FPS)
    : [0, 1.8, 2.6, 3.3, 4.5, 5.6, 6.7, 8.1, 9.3, 11.0, 11.5, 12.9, 13.6, 13.95, 14.4, 14.966];
  for (const [i, t] of tempos.entries()) {
    await page.evaluate((x) => window.render(x), t);
    const nome = modo === 'tudo' ? `f${String(i).padStart(4, '0')}.png` : `a${String(i).padStart(2, '0')}_${t.toFixed(2)}.png`;
    await page.screenshot({ path: path.join(pasta, nome) });
  }
  await browser.close();

  if (modo === 'amostra') {
    console.log(`${tempos.length} fotogramas em ${pasta}`);
    return;
  }
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', String(FPS), '-i', path.join(pasta, 'f%04d.png'),
    '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '32', '-row-mt', '1', '-pix_fmt', 'yuv420p', '-an', destino], { stdio: 'inherit' });
  fs.rmSync(pasta, { recursive: true, force: true });
  console.log(`Gravado: ${path.relative(raiz, destino)} (${(fs.statSync(destino).size / 1e6).toFixed(2)} MB)`);
})();
