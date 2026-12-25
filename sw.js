/* Chœur Rose Badock Farr : service worker de la page d'installation.
   Il garde en mémoire la page et les icônes pour un démarrage rapide (et un message clair hors connexion).
   Les données restent toujours celles du serveur Google : rien n'est mis en cache côté application. */
const CACHE = "rbf-suivi-v6";
// « reload » : ignore la mémoire du navigateur, sinon une ancienne icône pourrait être gardée. Une icône modifiée doit aussi changer de nom.
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./icons/croix-192.png", "./icons/croix-512.png", "./icons/croix-apple.png", "./icons/croix-32.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const req = e.request; if (req.method !== "GET") return;
  const url = new URL(req.url); if (url.origin !== self.location.origin) return;
  if (req.mode === "navigate") {
    e.respondWith(fetch(url.href, { cache: "no-cache" }).then(r => { if (!r.ok) return r; const c = r.clone(); caches.open(CACHE).then(x => x.put("./index.html", c)); return r; }).catch(() => caches.match("./index.html")));
    return;
  }
  if (url.pathname.endsWith(".html") || url.pathname.endsWith(".webmanifest")) return; // toujours la version en ligne
  e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
});
