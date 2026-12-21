// Offline shell for the web/PWA build (the store apps bundle these files already).
// Caches static shell & versioned (?v=...) assets; never caches /api or sensitive query strings.
const V = "nybc-m2-9-20261221-s1";
const SHELL = [
  "./",
  "index.html",
  "privacy.html",
  "terms.html",
  "css/brand-tokens.css",
  "css/app.css",
  "js/app.js",
  "js/i18n.js",
  "js/content.js",
  "manifest.json",
  "img/ziegler.jpg",
  "fonts/fraunces-latin-wght-normal.woff2",
  "fonts/fraunces-latin-ext-wght-normal.woff2",
  "fonts/fraunces-latin-wght-italic.woff2",
  "fonts/fraunces-latin-ext-wght-italic.woff2",
  "fonts/plus-jakarta-sans-latin-wght-normal.woff2",
  "fonts/plus-jakarta-sans-latin-ext-wght-normal.woff2",
];

function isCacheableStatic(u) {
  if (u.origin !== location.origin) return false;
  if (u.pathname.startsWith("/api/") || u.pathname.includes("/api/")) return false;
  if (u.search.length > 0 && !/^\?v=[A-Za-z0-9._-]+$/.test(u.search)) return false;
  return true;
}

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((k) => Promise.all(k.filter((x) => x !== V).map((x) => caches.delete(x)))).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const u = new URL(e.request.url);
  if (!isCacheableStatic(u)) return;
  e.respondWith(
    fetch(e.request)
      .then((r) => {
        if (r && r.ok && r.type === "basic") {
          const c = r.clone();
          caches.open(V).then((x) => x.put(e.request, c));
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
