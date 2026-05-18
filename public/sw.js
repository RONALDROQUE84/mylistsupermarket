self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(clients.claim());
});

self.addEventListener('fetch', (event) => {
  // Estratégia: Tenta a rede primeiro, se falhar (offline), busca no cache.
  // Isso evita o erro de "Página não encontrada" no Safari durante o desenvolvimento.
  event.respondWith(
    fetch(event.request).catch(() => {
      return caches.match(event.request);
    })
  );
});
