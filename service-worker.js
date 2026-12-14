// EasyOp — enkel service worker för PWA-stöd.
//
// Syfte: göra appen installerbar (hemskärm, helskärm) och låta
// app-skalet (HTML/JS/CSS/ikoner) laddas snabbt och fungera även
// vid dålig täckning. Driftdata cachas ALDRIG: alla anrop som inte
// är statiska filer går alltid till nätverket, så kurva, logg och
// notiser alltid visar färska värden.
//
// Höj versionsnumret vid varje släpp som ändrar app-skalet, så
// gamla cachar rensas vid aktivering.

const CACHE_NAME = "easyop-v1";

// App-skalet som förhandsladdas vid installation. Sökvägarna är
// relativa till service workerns plats, så appen fungerar både i
// roten och under en underkatalog.
const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png",
];

// Filändelser som räknas som statiska tillgångar och får cachas.
const STATIC_EXTENSIONS = [
  ".js",
  ".css",
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".svg",
  ".woff",
  ".woff2",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;

  // Bara GET hanteras. POST (t.ex. sparande och dataanrop) går
  // alltid direkt till nätverket, orört.
  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Andra origin (t.ex. Supabase) lämnas helt i fred.
  if (url.origin !== self.location.origin) return;

  // Sidladdning: nätverket först så en ny version alltid slår
  // igenom, cachen som reserv vid offline.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches
            .open(CACHE_NAME)
            .then((cache) => cache.put("./index.html", copy));
          return response;
        })
        .catch(() =>
          caches
            .match("./index.html")
            .then((cached) => cached || caches.match("./")),
        ),
    );
    return;
  }

  // Statiska filer: cachen först (snabbt, funkar offline), fyll på
  // från nätverket vid första hämtningen.
  const isStatic = STATIC_EXTENSIONS.some((ext) =>
    url.pathname.endsWith(ext),
  );
  if (isStatic) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((response) => {
            if (response.ok) {
              const copy = response.clone();
              caches
                .open(CACHE_NAME)
                .then((cache) => cache.put(request, copy));
            }
            return response;
          }),
      ),
    );
    return;
  }

  // Allt annat (dataanrop m.m.): alltid nätverket, aldrig cachen.
});
