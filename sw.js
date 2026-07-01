/* ============================================================
   Service Worker  –  Offline-Cache für die PWA
   ------------------------------------------------------------
   Speichert die App-Dateien beim ersten Laden, damit das Spiel
   danach auch ohne Internet startet (wichtig auf dem iPad).
   Cache-Version bei Änderungen erhöhen -> alte Dateien werden ersetzt.
   ============================================================ */

const CACHE = "peppa-rechnen-v1";

const ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./css/style.css",
  "./js/AudioController.js",
  "./js/UIController.js",
  "./js/levels.js",
  "./js/LevelManager.js",
  "./js/GameEngine.js",
  "./js/main.js",
  "./assets/images/background.svg",
  "./assets/images/piglet.svg",
  "./assets/images/teacher.svg",
  "./assets/images/dino.svg",
  "./assets/images/boot.svg",
  "./assets/images/puddle.svg",
  "./assets/images/apple.svg",
  "./assets/images/duck.svg",
  "./assets/images/star.svg",
  "./assets/images/ball.svg",
  "./assets/images/cake.svg",
  "./assets/images/flower.svg",
  "./assets/images/rabbit.svg",
  "./assets/images/dog.svg",
  "./assets/images/pony.svg",
  "./assets/images/sheep.svg",
  "./assets/images/cat.svg",
  "./assets/images/icon-180.png",
  "./assets/images/icon-512.png"
];

// Beim Installieren alle App-Dateien in den Cache legen.
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

// Alte Cache-Versionen aufräumen.
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// Cache-first: bekannte Dateien aus dem Cache, sonst aus dem Netz (und nachladen).
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((resp) => {
        // Neue GET-Antworten opportunistisch cachen.
        const copy = resp.clone();
        caches.open(CACHE).then((cache) => cache.put(event.request, copy)).catch(() => {});
        return resp;
      }).catch(() => cached);
    })
  );
});
