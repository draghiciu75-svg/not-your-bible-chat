// Service worker: caches static app shell & versioned (?v=...) assets only;
// never caches /api or URLs with sensitive/auth query strings.
const CACHE = "nybc-v17-20261220-r3";
const SHELL = ["./", "./brand-tokens.css", "./styles.css", "./app.js", "./visuals.js", "./dashboard-data.js", "./bible-data.js", "./bible-books.js", "./manifest.webmanifest", "./icons/icon-192.png"];

function isCacheableStatic(u) {
  if (u.origin !== location.origin) return false;
  if (u.pathname.startsWith("/api/") || u.pathname.includes("/api/")) return false;
  if (u.pathname.endsWith("cloud-content.json")) return false;
  // Allow clean paths or strictly static cache-busting `?v=<ver>`; reject auth/login/session queries.
  if (u.search.length > 0 && !/^\?v=[A-Za-z0-9._-]+$/.test(u.search)) return false;
  return true;
}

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
  if (e.request.method !== "GET") return;
  const u = new URL(e.request.url);
  if (!isCacheableStatic(u)) return;
  e.respondWith(
    fetch(e.request)
      .then((r) => {
        if (r && r.ok && r.type === "basic") {
          const copy = r.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return r;
      })
      .catch(() =>
        caches.match(e.request)
          .then((hit) => hit || caches.match(e.request, { ignoreSearch: true }))
          .then((hit) => hit || (e.request.mode === "navigate" ? caches.match("./") : undefined))
      )
  );
});
