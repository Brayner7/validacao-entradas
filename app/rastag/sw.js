/* RASTAG Área: recebe os avisos dos pedidos de pacote, mesmo com a área fechada. Não guarda nada (a área precisa sempre de rede). */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', e => {
  let d = {};
  try { const j = e.data ? e.data.json() : {}; d = j.data || j.notification || j; } catch (x) { d = { corpo: e.data ? e.data.text() : '' }; }
  e.waitUntil(Promise.all([
    self.registration.showNotification(d.titulo || 'RASTAG', {
      body: d.corpo || '', icon: '../icone-192.png', tag: d.tag || 'rastag', renotify: true,
      requireInteraction: true, vibrate: [200, 100, 200, 100, 400], data: { url: d.url || './' },
    }),
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => cs.forEach(c => c.postMessage({ tipo: 'push', dados: d }))),
  ]));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    for (const c of cs) if (c.url.indexOf('/rastag/') !== -1 && 'focus' in c) return c.focus();
    return self.clients.openWindow((e.notification.data && e.notification.data.url) || './');
  }));
});
