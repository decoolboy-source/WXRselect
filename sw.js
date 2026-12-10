// Cache Storage dùng chung cả origin decoolboy-source.github.io: chỉ xóa cache của chính app này.
const CACHE_PREFIX = "WXRselect-";
const CACHE_NAME = CACHE_PREFIX + "v5";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./nasa-ui.css",
  "./nasa-ui.js",
  "./fonts/bvp-vi-400.woff2",
  "./fonts/bvp-vi-600.woff2",
  "./fonts/bvp-vi-700.woff2",
  "./fonts/bvp-latin-400.woff2",
  "./fonts/bvp-latin-600.woff2",
  "./fonts/bvp-latin-700.woff2",
  "./style.css",
  "./app.js",
  "./icons.js",
  "./data-io.js",
  "./data.js",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return Promise.all(
        CORE_ASSETS.map(url =>
          cache.add(url).catch(err => console.warn("Failed to cache", url, err))
        )
      );
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k.startsWith(CACHE_PREFIX) && k !== CACHE_NAME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

const NETWORK_FIRST = ["index.html", "app.js", "data.js", "style.css", "nasa-ui.css", "icons.js", "manifest.json"];

function isNetworkFirst(url) {
  return NETWORK_FIRST.some(name => url.pathname.endsWith(name)) || url.pathname.endsWith("/");
}

self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET") return;

  if (isNetworkFirst(url)) {
    event.respondWith(
      fetch(event.request).then(resp => {
        const clone = resp.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        return resp;
      }).catch(() => caches.match(event.request))
    );
  } else {
    event.respondWith(
      caches.match(event.request).then(cached => cached || fetch(event.request))
    );
  }
});
