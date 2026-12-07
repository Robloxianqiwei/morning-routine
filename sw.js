/* Offline support. Network first (so edits to config.js show up next time
   you open the app online), falling back to the saved copy when offline. */
const CACHE = "morning-routine-v1";
const ASSETS = [
  "./",
  "index.html",
  "styles.css",
  "app.js",
  "config.js",
  "manifest.webmanifest",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  url.search = "";
  url.hash = "";
  event.respondWith(networkFirst(req, url.toString()));
});

async function networkFirst(req, key) {
  const cache = await caches.open(CACHE);
  const cached = (await cache.match(key)) || (req.mode === "navigate" ? await cache.match("index.html") : undefined);

  const network = fetch(key, { cache: "no-store" }).then((res) => {
    if (res.ok) cache.put(key, res.clone());
    return res;
  });

  if (!cached) return network;

  network.catch(() => {});
  try {
    const res = await Promise.race([
      network,
      new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), 3000)),
    ]);
    return res.ok ? res : cached;
  } catch {
    return cached;
  }
}
