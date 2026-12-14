// INDEMIN SSO · service worker: app shell offline, network-first for the HTML.
const CACHE = "indemin-sso-v10";
const SHELL = ["./", "./apple-touch-icon.png","./catalogo-ehs.json","./chart.js","./datalabels.js","./hark-cards.css","./hark-cards.js","./hark-charts.css","./hark-charts.js","./hark-hero.css","./hark-map.css","./hark-map.js","./hark-shop.css","./hark-trip.css","./hark.css","./hark.js","./icon-192.png","./icon-512.png","./indemin-logo.png","./index.html","./manifest.webmanifest"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // Apps Script sync and fonts go straight to network
  if (req.mode === "navigate" || url.pathname.endsWith(".html")) {
    e.respondWith(fetch(req).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); return r; }).catch(() => caches.match(req).then(r => r || caches.match("./"))));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); return r; })));
});
