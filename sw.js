// Меняйте версию при выпуске нового набора файлов.
const base = self.registration.scope,
  prefix = "yasno:" + base + ":",
  cacheName = prefix + "5.0.0";
const assets = [
  "index.html",
  "admin.html",
  "admin.js",
  "app.js",
  "engine.js",
  "bank.js",
  "tasks.js",
  "share.js",
  "config.js",
  "pwa.js",
  "manifest.webmanifest",
  "style.css",
  "icon.png",
  "actors.js",
  "face1.webp",
  "face2.webp",
  "face3.webp",
  "fox192.png",
  "fox512.png",
  "n.ttf",
  ...Array.from({ length: 8 }, (_, i) => i + ".png"),
].map((f) => new URL(f, base).href);
self.addEventListener("install", (e) =>
  e.waitUntil(
    (async () => {
      const store = await caches.open(cacheName);
      await store.addAll(
        assets.map((url) => new Request(url, { cache: "reload" })),
      );
    })(),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    (async () => {
      for (let name of await caches.keys())
        if (name.startsWith(prefix) && name !== cacheName)
          await caches.delete(name);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  let url = new URL(e.request.url);
  url.search = "";
  url.hash = "";
  const key = url.href === base ? new URL("index.html", base).href : url.href;
  if (!assets.includes(key)) return;
  e.respondWith(
    (async () => {
      let c = await caches.open(cacheName),
        hit = await c.match(key);
      if (hit) return hit;
      let response = await fetch(key);
      if (response.ok) await c.put(key, response.clone());
      return response;
    })(),
  );
});
