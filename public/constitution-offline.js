const tools = ['constitution', 'property-rates', 'document-scanner', 'duplicate-file-finder', 'pdf-redactor', 'pdf-version-compare', 'perpetual-calendar', 'angle-meter', 'morse-code'];
const scope = new URL(self.registration.scope);

self.addEventListener('install', (event) => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== scope.origin) return;
  if (url.pathname === '/api/internet-speed') return;

  if (request.mode === 'navigate') {
    const tool = url.searchParams.get('tool');
    if (url.pathname !== scope.pathname || !tools.includes(tool)) return;
    const entry = new URL(`?tool=${tool}`, scope);
    event.respondWith(fetch(request).catch(async () => (
      await caches.match(entry, { cacheName: `toolkit-${tool}` }) || Response.error()
    )));
  } else {
    event.respondWith((async () => {
      for (const tool of tools) {
        const cached = await caches.match(request, { cacheName: `toolkit-${tool}` });
        if (cached) return cached;
      }
      return fetch(request);
    })());
  }
});
