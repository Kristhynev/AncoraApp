const CACHE_NAME = "ancora-shell-v3";
const APP_SCOPE = new URL("./", self.registration.scope);
const OFFLINE_URL = new URL("offline.html", APP_SCOPE);
const ICON_URL = new URL("pwa-icon.svg", APP_SCOPE);
const ASSETS_PATH = new URL("assets/", APP_SCOPE).pathname;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll([OFFLINE_URL.href, ICON_URL.href]))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(names.filter((name) => name.startsWith("ancora-shell-") && name !== CACHE_NAME).map((name) => caches.delete(name))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return;

  if (request.mode === "navigate") {
    event.respondWith(fetch(request).catch(async () => {
      const cached = await caches.match(OFFLINE_URL.href);
      if (cached) return cached;
      return Response.error();
    }));
    return;
  }

  if (url.pathname.startsWith(ASSETS_PATH) || url.href === ICON_URL.href) {
    event.respondWith(caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          void caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      });
    }));
  }
});
