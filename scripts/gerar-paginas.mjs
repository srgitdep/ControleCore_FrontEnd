/**
 * O último passo de `npm run build`: põe o texto das páginas públicas no HTML publicado.
 *
 * O `vite build` já deixou `dist/index.html`, com os nomes finais dos ficheiros. Aqui
 * compila-se `src/seo/gerar.tsx` para Node, corre-se, e escreve-se o que ele devolve: uma
 * página completa por cada linha de `src/seo/paginas.ts`, a `app.html` (tudo o resto), o
 * `robots.txt` e o `sitemap.xml`.
 *
 * Falha — e com isso a publicação — se alguma página não estiver em condições
 * (`src/seo/verificar.ts`) ou pedir um ficheiro que não existe.
 */
import { access, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'vite';

const raiz = path.resolve(fileURLToPath(new URL('.', import.meta.url)), '..');
const dist = path.join(raiz, 'dist');
// Dentro de `node_modules`, para o código compilado encontrar o React e não ir parar ao git.
const temporaria = path.join(raiz, 'node_modules', '.tmp', 'seo');

await build({
  root: raiz,
  logLevel: 'warn',
  build: {
    ssr: path.join(raiz, 'src', 'seo', 'gerar.tsx'),
    outDir: temporaria,
    emptyOutDir: true,
    copyPublicDir: false,
    minify: false,
  },
});

const { gerarFicheiros } = await import(pathToFileURL(path.join(temporaria, 'gerar.js')).href);
const ficheiros = await gerarFicheiros(await readFile(path.join(dist, 'index.html'), 'utf8'));

for (const [nome, conteudo] of Object.entries(ficheiros)) {
  // As imagens têm o nome calculado em cada compilação: se as duas divergissem, a página
  // apontava para um ficheiro que não existe.
  for (const [, pedido] of conteudo.matchAll(/(?:src|href)="(\/(?:assets|partilha)\/[^"]+)"/g)) {
    await access(path.join(dist, pedido)).catch(() => {
      throw new Error(`${nome} pede ${pedido}, que não está em dist/.`);
    });
  }
  await mkdir(path.dirname(path.join(dist, nome)), { recursive: true });
  await writeFile(path.join(dist, nome), conteudo);
  console.log(`  ${nome.padEnd(20)} ${(Buffer.byteLength(conteudo) / 1024).toFixed(1)} KB`);
}

await rm(temporaria, { recursive: true, force: true });
