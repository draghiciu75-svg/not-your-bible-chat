// Service worker: caches static site shell & versioned (?v=...) assets only;
// never caches /api, cloud-content.json, or URLs with sensitive/auth query strings.
const CACHE_NAME = "nybc-v36-20261224-pwa1-fix1";
const ASSETS = [
  "./",
  "./index.html",
  "./offers.html",
  "./blog/index.html",
  "./blog/article.html",
  "./articles/index.html",
  "./podcast/index.html",
  "./podcast/episode.html",
  "./brand-tokens.css",
  "./styles.css",
  "./landing.css",
  "./content.js",
  "./app.js",
  "./bible.js",
  "./bible.css",
  "./visuals.css",
  "./visuals.js",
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

function isCacheableStatic(url) {
  if (url.origin !== self.location.origin) return false;
  if (url.pathname.includes("/api/")) return false;
  if (url.pathname.endsWith("cloud-content.json")) return false;
  // Allow clean URLs, static cache-busting `?v=<ver>`, or PWA start_url (`?app=1` / `?lang=...`); reject auth/session queries.
  const isStaticVersion = /^\?v=[A-Za-z0-9._-]+$/.test(url.search);
  const isPwaStart = url.search === "?app=1" || /^\?lang=(ro|en|de)$/.test(url.search);
  if (url.search.length > 0 && !isStaticVersion && !isPwaStart) return false;
  return true;
}

function matchWithFallback(request, allowShellFallback) {
  return caches.match(request)
    .then((hit) => hit || caches.match(request, { ignoreSearch: true }))
    .then((hit) => hit || (allowShellFallback ? caches.match("./") : undefined));
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(ASSETS.map((u) => cache.add(u).catch(() => {})))
    )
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
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (!isCacheableStatic(url)) return;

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
        .catch(() => matchWithFallback(event.request, event.request.mode === "navigate"))
    );
    return;
  }

  event.respondWith(
    matchWithFallback(event.request, false).then((cached) => {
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
