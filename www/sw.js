const CACHE_NAME = "nybc-v20-20261220-brand1";
const ASSETS = [
  "./",
  "./index.html",
  "./offers.html",
  "./blog/index.html",
  "./blog/article.html",
  "./articles/index.html",
  "./podcast/index.html",
  "./podcast/episode.html",
  "./styles.css",
  "./landing.css",
  "./content.js",
  "./app.js",
  "./bible.js",
  "./bible.css",
  "./visuals.css",
  "./visuals.js",
  "./bible-books.js",
  "./bible-data.js",
  "./landing-i18n.js",
  "./landing.js",
  "./editorial-data.js",
  "./editorial-render.js",
  "./privacy.html",
  "./terms.html",
  "./manifest.json",
  "./icon.svg",
  "./icon-192.png",
  "./icon-512.png",
  "./apple-touch-icon.png",
  "./constantin-ziegler.jpg",
  "./og-cover.jpg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => {})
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
  const url = new URL(event.request.url);
  if (
    event.request.method !== "GET" ||
    url.origin !== self.location.origin ||
    url.pathname.includes("/api/") ||
    url.pathname.endsWith("cloud-content.json") ||
    url.search.length > 0
  ) {
    return;
  }

  const isFreshAsset =
    event.request.mode === "navigate" ||
    url.pathname.endsWith("/") ||
    url.pathname.endsWith(".html") ||
    url.pathname.endsWith(".js") ||
    url.pathname.endsWith(".css") ||
    url.pathname.endsWith("manifest.json");

  if (isFreshAsset) {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          if (res && res.ok && res.type === "basic") {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return res;
        })
        .catch(() => caches.match(event.request).then((c) => c || caches.match("./")))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const fetchPromise = fetch(event.request)
        .then((res) => {
          if (res && res.ok && res.type === "basic") {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || fetchPromise;
    })
  );
});
