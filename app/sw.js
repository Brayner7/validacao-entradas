/* Guarda a app no telemóvel para abrir e funcionar sem rede.
   Mudar a VERSAO sempre que se publicar uma versão nova. */
const VERSAO = 'rastag-v45';
const APP = ['./', 'index.html', 'config.js', 'manifest.webmanifest', 'icone-180.png', 'icone-192.png', 'icone-512.png', 'lib/html5-qrcode.min.js', 'lib/jsQR.js', 'lib/qrcode.min.js', 'lib/comum.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(APP)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO && k.indexOf('rastag-painel') !== 0).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return; // pedidos ao sistema (POST) vão sempre à rede
  const url = new URL(req.url);
  if (/config\.js$/.test(url.pathname)) {
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(VERSAO).then(x => x.put(req, c)); return r; }).catch(() => caches.match(req)));
    return;
  }
  if (url.pathname.indexOf('/painel') !== -1) return; // o painel tem o seu próprio service worker
  if (/\/c\/?$|\/c\/index\.html$/.test(url.pathname)) return; // a página pública do convite vai sempre à rede
  if (url.hostname.indexOf('google') !== -1 && url.hostname.indexOf('fonts') === -1) return;

  // Página: tenta a rede (para receber versões novas) e, sem rede, usa a cópia guardada
  if (req.mode === 'navigate') {
    // Só o início da app fica guardado como index.html (as outras páginas vão à rede)
    if (!/\/(index\.html)?$/.test(url.pathname) || /\/(c|rastag|painel|registo|site)\/$/.test(url.pathname)) return;
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(VERSAO).then(x => x.put('index.html', c)); return r; })
      .catch(() => caches.match('index.html')));
    return;
  }
  // Resto (bibliotecas, ícones, letra): cópia guardada primeiro
  e.respondWith(caches.match(req).then(g => g || fetch(req).then(r => {
    if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(VERSAO).then(x => x.put(req, c)); }
    return r;
  })));
});
