// Service worker: caches static app shell only; never caches /api or URLs with query strings.
const CACHE = "nybc-v16-redesign2";
const SHELL = ["./", "./brand-tokens.css", "./styles.css", "./app.js", "./visuals.js", "./dashboard-data.js", "./bible-data.js", "./bible-books.js", "./manifest.webmanifest", "./icons/icon-192.png"];

self.addEventListener("install", (e) =>
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()))
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  )
);
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (
    e.request.method !== "GET" ||
    u.pathname.startsWith("/api/") ||
    u.origin !== location.origin ||
    u.search.length > 0
  ) {
    return;
  }
  e.respondWith(
    fetch(e.request)
      .then((r) => {
        if (r && r.ok && r.type === "basic") {
          const copy = r.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return r;
      })
      .catch(() => caches.match(e.request))
  );
});
