/* Lojinha: guarda o app no aparelho para abrir sem internet.
   Suba a VERSAO a cada mudança publicada. */
const VERSAO = 'lojinha-v1';
const ARQUIVOS = [
    './', './index.html', './loja.html', './manifest.json', './privacidade.html',
    './css/style.css', './fonts/fontes.css',
    './fonts/poppins-178956-latin.woff2',
    './fonts/poppins-293d06-latin-ext.woff2',
    './fonts/poppins-4445c0-latin-ext.woff2',
    './fonts/poppins-4754f6-latin-ext.woff2',
    './fonts/poppins-5078a1-latin-ext.woff2',
    './fonts/poppins-5a6413-latin.woff2',
    './fonts/poppins-ddd022-latin.woff2',
    './fonts/poppins-fd1924-latin.woff2',
    './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png',
    './vendor/chart-4.4.1.umd.min.js', './vendor/jspdf-2.5.1.umd.min.js', './vendor/jspdf-autotable-3.8.2.min.js',
    './js/config.js', './js/utils.js', './js/store.js', './js/analytics.js', './js/ui.js', './js/demo.js',
    './js/loja.js', './js/app.js',
    './js/views/carteira.js',
    './js/views/clientes.js',
    './js/views/config.js',
    './js/views/dashboard.js',
    './js/views/home.js',
    './js/views/produtos.js',
    './js/views/relatorios.js',
    './js/views/vendas.js',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('lojinha-') && k !== VERSAO).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const r = e.request;
  // Só arquivos do próprio app. O Google Drive (Apps Script) vai sempre direto pela internet.
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  // Páginas: tenta a internet primeiro (pega a versão nova); sem rede, usa a cópia.
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(res => {
      const copia = res.clone(); caches.open(VERSAO).then(c => c.put(r, copia)); return res;
    }).catch(() => caches.match(r, { ignoreSearch: true }).then(x => x || caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(r).then(x => x || fetch(r)));
});
