/* RASTAG Painel: recebe os avisos (push) mesmo com a app fechada e guarda a app para abrir depressa.
   Mudar a VERSAO sempre que se publicar uma versão nova. */
const VERSAO = 'rastag-painel-v12';
const APP = ['./', 'index.html', 'manifest.webmanifest', 'icone-180.png', 'icone-192.png', 'icone-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(APP)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.indexOf('rastag-painel') === 0 && k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname.indexOf('google') !== -1 && url.hostname.indexOf('fonts') === -1 && url.hostname.indexOf('gstatic') === -1) return;
  if (/config\.js$/.test(url.pathname)) {
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(VERSAO).then(x => x.put(req, c)); return r; }).catch(() => caches.match(req)));
    return;
  }
  if (req.mode === 'navigate') {
    // Só a página do painel fica guardada como index.html (o convite.html, usado para o PDF, tem a sua própria cópia)
    const painel = /\/painel\/(index\.html)?$/.test(url.pathname);
    const chave = painel ? 'index.html' : req;
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(VERSAO).then(x => x.put(chave, c)); return r; })
      .catch(() => caches.match(chave)));
    return;
  }
  e.respondWith(caches.match(req).then(g => g || fetch(req).then(r => {
    if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(VERSAO).then(x => x.put(req, c)); }
    return r;
  })));
});

/* Aviso que chega do Firebase. Mostra-se sempre (o iPhone exige-o) e, se o painel estiver aberto, actualiza-o logo. */
self.addEventListener('push', e => {
  let d = {};
  try { const j = e.data ? e.data.json() : {}; d = j.data || j.notification || j; } catch (x) { d = { corpo: e.data ? e.data.text() : '' }; }
  const nivel = String(d.nivel || '');
  const opcoes = {
    body: d.corpo || '',
    icon: 'icone-192.png',
    tag: d.tag || 'rastag',
    renotify: true,
    requireInteraction: nivel === '1',
    vibrate: nivel === '1' ? [200, 100, 200, 100, 400] : [200, 100, 200],
    data: { url: d.url || './' },
  };
  e.waitUntil(Promise.all([
    self.registration.showNotification(d.titulo || 'RASTAG', opcoes),
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => cs.forEach(c => c.postMessage({ tipo: 'push', dados: d }))),
  ]));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const destino = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    for (const c of cs) if (c.url.indexOf('/painel') !== -1 && 'focus' in c) return c.focus();
    return self.clients.openWindow(destino);
  }));
});
