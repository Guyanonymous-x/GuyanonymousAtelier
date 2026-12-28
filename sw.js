// Guy's Atelier: opens the copy of the app that a person chose to keep on this device (src/js/install.js puts it there).
// Everything else goes to the internet as usual. A new release never replaces the copy by itself.
const STORE = 'guys-atelier-app';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const ask = event.request; if (ask.method !== 'GET' || ask.cache === 'reload' || new URL(ask.url).origin !== location.origin) return;
  event.respondWith(caches.open(STORE).then(store => store.match(ask, { ignoreSearch: true })).then(got => got || fetch(ask)));
});
