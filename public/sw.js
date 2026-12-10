const CACHE = 'tomato-garden-__BUILD_VERSION__';
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const response = await fetch('./index.html', { cache: 'reload' });
    if (!response.ok) throw new Error('Unable to cache app');
    const html = await response.clone().text();
    await cache.put('./index.html', response);
    const assets = [...html.matchAll(/(?:src|href)="([^"]*assets\/[^\"]+)"/g)].map(match => match[1]);
    await cache.addAll(['./manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png', './notification.wav', './rest-complete.wav', './garden-chime.wav', ...assets]);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => event.waitUntil((async () => {
  await Promise.all((await caches.keys()).filter(key => key.startsWith('tomato-garden-') && key !== CACHE).map(key => caches.delete(key)));
  await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (event.request.mode === 'navigate') {
      try { const response = await fetch(event.request); if (response.ok) return response; } catch {}
      return (await cache.match('./index.html')) || Response.error();
    }
    return (await cache.match(event.request)) || fetch(event.request);
  })());
});
