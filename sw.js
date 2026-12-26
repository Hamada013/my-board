importScripts('./release.js');
const PREFIX = 'my-board-', CACHE = PREFIX + self.BOARD_RELEASE.version;
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(self.BOARD_RELEASE.files.map(u => new Request(u, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith(PREFIX) && k !== CACHE) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('message', e => { if (e.data === 'ACTIVATE') self.skipWaiting(); });
self.addEventListener('fetch', e => {
    const url = new URL(e.request.url); if (e.request.method !== 'GET' || url.origin !== location.origin || !url.href.startsWith(self.registration.scope)) return;
    e.respondWith((async () => { const c = await caches.open(CACHE); return (e.request.mode === 'navigate' ? await c.match('index.html') : await c.match(e.request, { ignoreSearch: true })) || fetch(e.request); })());
});
