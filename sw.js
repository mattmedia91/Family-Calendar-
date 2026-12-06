const CACHE_NAME = "family-reset-pwa-v5";
const ASSETS = [
  "./",
  "./index.html",
  "./recipes-data.js",
  "./app.js",
  "./manifest.json"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.url.includes("firebaseio.com") || event.request.url.includes("firebasedatabase.app")) {
    return;
  }

  if (event.request.url.includes("themealdb.com")) {
    event.respondWith(
      fetch(event.request).catch(() => new Response(JSON.stringify({ meals: [] }), {
        headers: { "Content-Type": "application/json" }
      }))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
