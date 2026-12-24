/* AURA ONE — Service Worker */
const CACHE_NAME = "aura-one-v6";
const CORE_ASSETS = ["./", "./index.html", "./manifest.json"];
const NETWORK_TIMEOUT_MS = 10000;

function fetchWithTimeout(request, timeoutMs) {
  if (typeof AbortController === "undefined") {
    return fetch(request);
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  return fetch(request, { signal: controller.signal }).finally(() => clearTimeout(timer));
}

async function precacheCore(cache) {
  for (const url of CORE_ASSETS) {
    try {
      const res = await fetchWithTimeout(url, NETWORK_TIMEOUT_MS);
      if (res && res.ok) {
        await cache.put(url, res);
      }
    } catch (_) {
      // Не валим установку целиком из-за одного файла
    }
  }
}

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => precacheCore(cache))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;

  let reqUrl;
  try {
    reqUrl = new URL(e.request.url);
  } catch (_) {
    return;
  }

  if (reqUrl.origin !== self.location.origin) return;
  if (reqUrl.protocol !== "http:" && reqUrl.protocol !== "https:") return;

  if (e.request.cache === "only-if-cached" && e.request.mode !== "same-origin") {
    return;
  }

  e.respondWith(
    fetchWithTimeout(e.request, NETWORK_TIMEOUT_MS)
      .then((res) => {
        if (res && res.status === 200 && res.type === "basic") {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(e.request, copy)).catch(() => {});
        }
        return res;
      })
      .catch(async () => {
        const exact = await caches.match(e.request);
        if (exact) return exact;

        const byPath = await caches.match(e.request, { ignoreSearch: true });
        if (byPath) return byPath;

        if (e.request.mode === "navigate") {
          const shell = await caches.match("./index.html", { ignoreSearch: true });
          if (shell) return shell;
          return new Response("Offline", {
            status: 503,
            headers: { "Content-Type": "text/plain; charset=utf-8" }
          });
        }
        return Response.error();
      })
  );
});
