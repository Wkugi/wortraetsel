// Service Worker: hält die App für den Offline-Betrieb im Speicher.
const CACHE = "wortraetsel-f4b8edadc0";
const FILES = ["./", "index.html", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "tesseract/tesseract.min.js", "tesseract/worker.min.js", "tesseract/core/tesseract-core-lstm.wasm.js", "tesseract/core/tesseract-core-simd-lstm.wasm.js", "tesseract/core/tesseract-core-relaxedsimd-lstm.wasm.js", "tesseract/lang/deu.traineddata.gz"];
self.addEventListener("install", (e) => {
  // Grundgerüst sofort; die Texterkennung (ca. 13 MB) im Hintergrund dazu
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.slice(0, 6))
    .then(() => { c.addAll(FILES.slice(6)).catch(() => {}); }))
    .then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  // Zuerst Netz (für Updates), ohne Netz aus dem Speicher.
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match("index.html"))));
});
