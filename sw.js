// Bit a Bit — service worker: funciona offline depois da primeira visita
const VERSION = 'bitabit-v4';
const CORE = [
  './',
  './index.html',
  './css/estilo.css',
  './js/motor.js',
  './js/fases.js',
  './js/jogo.js',
  './js/instalar.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-512.png',
  './icons/apple-touch-icon.png',
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches
      .open(VERSION)
      .then(c => c.addAll(CORE))
      .then(() => self.skipWaiting()),
  );
});
self.addEventListener('activate', e => {
  e.waitUntil(
    caches
      .keys()
      .then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Fontes do Google: usa o cache e atualiza em segundo plano
  if (url.host === 'fonts.googleapis.com' || url.host === 'fonts.gstatic.com') {
    e.respondWith(
      caches.open(VERSION).then(async c => {
        const hit = await c.match(req);
        const net = fetch(req)
          .then(r => {
            c.put(req, r.clone());
            return r;
          })
          .catch(() => hit);
        return hit || net;
      }),
    );
    return;
  }
  if (url.origin !== location.origin) return;
  // Arquivos do jogo: rede primeiro (pega atualizações), cache se estiver offline
  e.respondWith(
    fetch(req)
      .then(r => {
        const copia = r.clone();
        caches
          .open(VERSION)
          .then(c => c.put(req.mode === 'navigate' ? './index.html' : req, copia));
        return r;
      })
      .catch(() =>
        caches
          .match(req)
          .then(hit => hit || (req.mode === 'navigate' ? caches.match('./index.html') : undefined)),
      ),
  );
});
