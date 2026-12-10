/**
 * Grava o vídeo do login a partir de `video.html`, fotograma a fotograma, em dois ficheiros:
 *
 *   src/assets/videos/controlbusiness-lancamento.webm        fundo transparente (canal alfa)
 *   src/assets/videos/controlbusiness-lancamento-opaco.webm  o mesmo, sobre o fundo do painel
 *
 *   node scripts/video-login/gravar.cjs            # o vídeo inteiro, e codifica os dois
 *   node scripts/video-login/gravar.cjs amostra    # 16 momentos-chave em PNG, para rever
 *
 * Porquê dois: o painel do login tem o seu fundo (gradiente, pontos, manchas). Com o vídeo
 * transparente esse fundo vê-se por trás e o vídeo não parece uma caixa. O Chrome, o Edge e o
 * Firefox mostram a transparência do VP9; o Safari (e tudo o que usa WebKit, como os browsers
 * do iPad) não — mostraria preto onde há sombra. Para esses vai o opaco, com as bordas
 * esbatidas por CSS (ver `LoginPage.tsx`).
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
const pastaVideos = path.join(raiz, 'src/assets/videos');
const transparente = path.join(pastaVideos, 'controlbusiness-lancamento.webm');
const opaco = path.join(pastaVideos, 'controlbusiness-lancamento-opaco.webm');
const chrome = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const VP9 = ['-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '32', '-row-mt', '1', '-an'];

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

  if (modo === 'amostra') {
    // Para rever: sobre o fundo do painel, como se vê no login.
    await page.evaluate(() => document.body.classList.add('com-fundo'));
    const tempos = [0, 1.8, 2.6, 3.3, 4.5, 5.6, 6.7, 8.1, 9.3, 11.0, 11.5, 12.9, 13.6, 13.95, 14.4, 14.966];
    for (const [i, t] of tempos.entries()) {
      await page.evaluate((x) => window.render(x), t);
      await page.screenshot({ path: path.join(pasta, `a${String(i).padStart(2, '0')}_${t.toFixed(2)}.png`) });
    }
    await browser.close();
    console.log(`${tempos.length} fotogramas em ${pasta}`);
    return;
  }

  // Os fotogramas, com transparência.
  for (let i = 0; i < FPS * DUR; i++) {
    await page.evaluate((x) => window.render(x), i / FPS);
    await page.screenshot({ path: path.join(pasta, `f${String(i).padStart(4, '0')}.png`), omitBackground: true });
  }
  // O fundo do painel, sozinho, para a versão opaca.
  await page.evaluate(() => {
    document.body.classList.add('com-fundo');
    document.getElementById('stage').style.visibility = 'hidden';
  });
  await page.screenshot({ path: path.join(pasta, 'fundo.png') });
  await browser.close();

  const fotogramas = ['-framerate', String(FPS), '-i', path.join(pasta, 'f%04d.png')];
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...fotogramas, ...VP9, '-pix_fmt', 'yuva420p', transparente], { stdio: 'inherit' });
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-loop', '1', '-framerate', String(FPS), '-i', path.join(pasta, 'fundo.png'), ...fotogramas,
    '-filter_complex', '[0][1]overlay=shortest=1,format=yuv420p', ...VP9, opaco], { stdio: 'inherit' });
  fs.rmSync(pasta, { recursive: true, force: true });
  for (const f of [transparente, opaco]) {
    console.log(`Gravado: ${path.relative(raiz, f)} (${(fs.statSync(f).size / 1e6).toFixed(2)} MB)`);
  }
})();
