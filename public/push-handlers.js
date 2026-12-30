/*
 * Os avisos push (plano §4.8, D7): mostrar o aviso e abrir o destino. Sem `fetch` e sem cache — nunca
 * guarda páginas nem toca na API. O worker do estafeta (`vite.config.ts`) e o
 * da gestão (`sistema-sw.js`) importam este ficheiro; a loja regista-o directamente, com o âmbito `/loja/`.
 */
self.addEventListener('push', (evento) => {
  let aviso = {};
  try {
    aviso = evento.data.json() || {};
  } catch {
    /* Corpo ilegível: mostra-se um aviso sem texto, porque o navegador exige mostrar sempre algum. */
  }
  evento.waitUntil(
    self.registration.showNotification(aviso.titulo || 'ControlBusiness', {
      body: aviso.corpo || '',
      tag: aviso.etiqueta,
      icon: '/favicon.svg',
      data: { url: aviso.url || '/' },
    }),
  );
});

self.addEventListener('notificationclick', (evento) => {
  evento.notification.close();
  evento.waitUntil(
    (async () => {
      const origem = self.location.origin;
      let destino = new URL((evento.notification.data && evento.notification.data.url) || '/', origem);
      if (destino.origin !== origem) destino = new URL('/', origem);

      const janelas = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      const aberta = janelas.find((j) => {
        const u = new URL(j.url);
        return u.pathname === destino.pathname && u.search === destino.search;
      });
      // Nunca se muda a página de uma janela aberta: podia perder-se uma venda ou um pedido a meio.
      return aberta ? aberta.focus() : self.clients.openWindow(destino.href);
    })(),
  );
});
