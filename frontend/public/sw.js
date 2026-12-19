/* GOA: BEYOND THE MONUMENTS — offline support.
Cached assets are refreshed each deploy via the version string.
Keep strategy simple and safe:
- Navigations (and deliberate offline-pack fetches sending Accept: text/html):
  network first, then cache, then /offline.
- Static assets (/_next/static, icons, fonts): cache first, refresh in background.
- Everything else: network only.
- A response is only cached when its content type matches what was asked for,
  so an HTML fallback can never poison the script/style cache after a rebuild.
*/
const CACHE_VERSION = "goa-atlas-v3";
const STATIC_CACHE = `${CACHE_VERSION}-static`;
const PAGE_CACHE = `${CACHE_VERSION}-pages`;
const OFFLINE_URL = "/offline";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(PAGE_CACHE)
      .then((cache) => cache.add(OFFLINE_URL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => !key.startsWith(CACHE_VERSION))
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Page navigations (and offline-pack fetches): network first, cache, /offline.
  const acceptsHtml = request.headers.get("accept")?.includes("text/html");
  if (request.mode === "navigate" || acceptsHtml) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(PAGE_CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          if (cached) return cached;
          const offline = await caches.match(OFFLINE_URL);
          if (offline) return offline;
          return Response.error();
        })
    );
    return;
  }

  // Static assets: cache-first with background refresh (type-checked writes).
  const isStatic =
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icon") ||
    url.pathname === "/apple-touch-icon.png" ||
    url.pathname.endsWith(".woff2");
  if (isStatic) {
    const expectedType = url.pathname.endsWith(".js")
      ? "javascript"
      : url.pathname.endsWith(".css")
        ? "css"
        : url.pathname.endsWith(".woff2")
          ? "font"
          : url.pathname.endsWith(".png") || url.pathname.endsWith(".svg")
            ? "image"
            : null;
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) {
          const servedType = cached.headers.get("content-type") || "";
          if (!expectedType || servedType.includes(expectedType)) {
            // Refresh in the background, then serve the good copy.
            fetch(request)
              .then((response) => {
                if (
                  response &&
                  response.status === 200 &&
                  (!expectedType ||
                    (response.headers.get("content-type") || "").includes(expectedType))
                ) {
                  const copy = response.clone();
                  caches.open(STATIC_CACHE).then((cache) => cache.put(request, copy));
                }
              })
              .catch(() => {});
            return cached;
          }
          // Poisoned entry (wrong type): drop it and refetch from network.
          caches.open(STATIC_CACHE).then((cache) => cache.delete(request));
        }
        return fetch(request).then((response) => {
          if (
            response &&
            response.status === 200 &&
            (!expectedType ||
              (response.headers.get("content-type") || "").includes(expectedType))
          ) {
            const copy = response.clone();
            caches.open(STATIC_CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        });
      })
    );
  }
});
