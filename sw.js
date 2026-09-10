const CACHE = 'jurassic-outpost-v0.12.5';
const CORE = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/vendor/phaser-3.90.0.min.js',
  '/src/styles.css',
  '/src/game.js',
  '/src/menu.js',
  '/src/game-feel.js',
  '/src/settings-sound.js',
  '/src/endless-mode.js',
  '/src/visual-overhaul.js',
  '/src/campaign-readiness.js',
  '/src/expedition-systems.js',
  '/src/pwa.js',
  '/assets/sprites/dinosaurs/compy-v05.png',
  '/assets/sprites/dinosaurs/raptor-v05.png',
  '/assets/sprites/dinosaurs/triceratops-v05.png',
  '/assets/sprites/dinosaurs/dilophosaur-v05.png',
  '/assets/sprites/dinosaurs/rex-alpha-v05.png',
  '/assets/ui/icon-192.png',
  '/assets/ui/icon-512.png'
  ,'/assets/maps/jungle/background-v05.png'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(fetch(event.request).then(response => {
    const copy = response.clone();
    caches.open(CACHE).then(cache => cache.put(event.request, copy));
    return response;
  }).catch(() => caches.match(event.request).then(hit => hit || caches.match('/index.html'))));
});
