/* Сначала сеть (чтобы обновления приходили сразу), без интернета — сохранённая копия файлов приложения */
var CACHE = "aura-v11";

self.addEventListener("install", function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (cache) {
    return fetch("index.html", { cache: "no-cache" }).then(function (r) { return r.text(); }).then(function (html) {
      var files = ["./", "index.html", "manifest.json"];
      html.replace(/(?:src|href)="([^":]+\.(?:js|css|png|json)(?:\?[^"]*)?)"/g, function (m, f) { files.push(f); });
      return Promise.all(files.map(function (f) { return cache.add(f).catch(function () {}); }));
    });
  }).catch(function () {}));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE && k !== "aura-audio"; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET" || req.headers.has("range") || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(fetch(req).then(function (res) {
    if (res.status === 200) {
      var copy = res.clone();
      e.waitUntil(caches.open(CACHE).then(function (c) { return c.put(req, copy); }));
    }
    return res;
  }).catch(function () {
    return caches.match(req).then(function (hit) {
      return hit || caches.match(req, { ignoreSearch: true }).then(function (h) { return h || Response.error(); });
    });
  }));
});
