/* A app passou de / para /app/ (22/12/2026). Este service worker antigo, registado na raiz,
   apaga-se a si próprio e às cópias guardadas, para a raiz voltar a mostrar a landing. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const ks = await caches.keys();
    await Promise.all(ks.filter(k => k.indexOf('rastag-v') === 0).map(k => caches.delete(k)));
    await self.registration.unregister();
    const cs = await self.clients.matchAll({ type: 'window' });
    cs.forEach(c => c.navigate(c.url));
  })());
});
