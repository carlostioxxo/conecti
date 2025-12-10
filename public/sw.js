const CACHE_NAME = "pfs-mm-v1";
const APP_SHELL = ["/", "/index.html", "/manifest.json", "/img/icons/icon-192.png", "/img/icons/icon-512.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});
self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.map(k => (k !== CACHE_NAME) ? caches.delete(k) : null))));
  self.clients.claim();
});
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.mode === "navigate") {
    event.respondWith(fetch(req).catch(() => caches.match("/index.html")));
  } else {
    event.respondWith(
      caches.match(req).then(resp => resp || fetch(req).then(net => {
        const copy = net.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(req, copy));
        return net;
      }).catch(() => resp))
    );
  }
});
