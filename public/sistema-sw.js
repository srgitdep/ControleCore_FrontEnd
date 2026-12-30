/*
 * O service worker do ControlBusiness (gestão e PDV), com o âmbito `/`. Faz duas coisas: recebe os
 * avisos push e, quando uma página não abre por falta de rede, mostra `sem-ligacao.html`.
 *
 * Não guarda mais nada, de propósito: páginas guardadas punham a correr uma versão antiga depois de
 * cada publicação, e a API guardada mostrava stock e preços velhos. As páginas `/estafeta` têm o seu
 * próprio worker (`/sw.js`), que manda nelas.
 */
importScripts('/push-handlers.js');

const CACHE = 'sistema-sem-ligacao-v1';
const SEM_LIGACAO = '/sem-ligacao.html';

self.addEventListener('install', (evento) => {
  // `reload`: ao mudar a página (e a versão acima), não se volta a guardar a cópia que o browser já tinha.
  evento.waitUntil(caches.open(CACHE).then((c) => c.add(new Request(SEM_LIGACAO, { cache: 'reload' }))));
  self.skipWaiting();
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches
      .keys()
      .then((nomes) => Promise.all(nomes.filter((n) => n.startsWith('sistema-') && n !== CACHE).map((n) => caches.delete(n)))),
  );
});

self.addEventListener('fetch', (evento) => {
  // Só a abertura de páginas. Os ficheiros e a API seguem para a rede como se não houvesse worker.
  if (evento.request.mode !== 'navigate') return;
  evento.respondWith(
    fetch(evento.request).catch(async () => (await caches.match(SEM_LIGACAO)) || Response.error()),
  );
});
