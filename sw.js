// Service worker del modo sin conexion (equipo 8291).
// precache.js lo genera tools/generate_precache.py; sin el (desarrollo local)
// solo se guarda lo que se va visitando.
try {
  importScripts("precache.js");
} catch (e) {
  self.PRECACHE = { version: "dev", files: [] };
}

var CACHE = "gye-" + self.PRECACHE.version;
var RUNTIME = "gye-runtime";
var BASE = new URL("./", self.location).href;
var PRECACHED = {};
self.PRECACHE.files.forEach(function (file) {
  PRECACHED[new URL(file, BASE).href] = true;
});

self.addEventListener("install", function (event) {
  event.waitUntil(caches.keys().then(function (names) {
    // Si precache.js fallo al buscar una actualizacion, no reemplazar una
    // copia completa por una vacia
    var installed = names.some(function (name) {
      return name.indexOf("gye-") === 0 && name !== RUNTIME && name !== "gye-dev";
    });
    if (self.PRECACHE.version === "dev" && installed) {
      throw new Error("precache.js is not available");
    }
    return caches.open(CACHE).then(function (cache) {
      // cache: "reload" evita copias viejas de la cache HTTP
      return cache.addAll(self.PRECACHE.files.map(function (file) {
        return new Request(new URL(file, BASE).href, { cache: "reload" });
      }));
    });
  }));
});

// Sin skipWaiting automatico: solo cuando el usuario toca "Actualizar"
self.addEventListener("message", function (event) {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("activate", function (event) {
  event.waitUntil(caches.keys().then(function (names) {
    return Promise.all(names.filter(function (name) {
      return name.indexOf("gye-") === 0 && name !== CACHE && name !== RUNTIME;
    }).map(function (name) {
      return caches.delete(name);
    }));
  }).then(function () {
    return self.clients.claim();
  }));
});

function cacheFirst(request, key) {
  return caches.open(CACHE).then(function (cache) {
    return cache.match(key);
  }).then(function (cached) {
    return cached || fetch(request);
  });
}

function staleWhileRevalidate(event) {
  var request = event.request;
  return caches.open(RUNTIME).then(function (cache) {
    return cache.match(request).then(function (cached) {
      var network = fetch(request).then(function (response) {
        if (response.status === 200 && response.type === "basic") {
          event.waitUntil(cache.put(request, response.clone()));
        }
        return response;
      });
      if (!cached) return network;
      event.waitUntil(network.catch(function () {}));
      return cached;
    });
  });
}

self.addEventListener("fetch", function (event) {
  var request = event.request;
  var url = new URL(request.url);
  // Otros origenes (The Blue Alliance) pasan sin tocarse
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  url.hash = "";
  if (request.mode === "navigate") url.search = "";
  var key = url.href === BASE ? BASE + "index.html" : url.href;

  event.respondWith(PRECACHED[key] ?
    cacheFirst(request, key) : staleWhileRevalidate(event));
});
