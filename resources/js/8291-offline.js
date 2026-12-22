// Modo sin conexion (equipo 8291): registra sw.js, avisa cuando hay una version
// nueva y muestra el estado de la red. Nunca recarga la pagina por su cuenta.
(function () {
  var READY_KEY = "gye.offline.ready";
  var TOAST_MS = 4000;

  var top = null;
  var pill = null;
  var banner = null;
  var registration = null;
  var updateRequested = false;

  function element(tag, className, content) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (content) node.textContent = content;
    return node;
  }

  function showConnection() {
    pill.hidden = navigator.onLine;
  }

  function applyUpdate() {
    updateRequested = true;
    if (registration && registration.waiting) {
      registration.waiting.postMessage({ type: "SKIP_WAITING" });
    } else {
      // Otra pestaña ya activo la version nueva
      window.location.reload();
    }
  }

  function showBanner() {
    if (banner) return;
    banner = element("div", "gye-update");
    banner.setAttribute("role", "status");

    var text = element("div", "gye-update-text");
    text.appendChild(element("strong", "", "Hay una versión nueva de la app."));
    text.appendChild(element("span", "", "Hazlo entre partidos"));
    banner.appendChild(text);

    var update = element("button", "gye-update-apply", "Actualizar");
    update.type = "button";
    update.addEventListener("click", applyUpdate);
    banner.appendChild(update);

    var close = element("button", "gye-update-close", "✕");
    close.type = "button";
    close.setAttribute("aria-label", "Cerrar aviso");
    close.addEventListener("click", function () {
      banner.remove();
      banner = null;
    });
    banner.appendChild(close);

    top.insertBefore(banner, top.firstChild);
  }

  // Solo la primera vez, y solo si de verdad quedo una copia completa
  function announceReady() {
    if (!window.caches) return;
    caches.keys().then(function (names) {
      var complete = names.some(function (name) {
        return name.indexOf("gye-") === 0 && name !== "gye-runtime" && name !== "gye-dev";
      });
      if (!complete) return;
      try {
        if (localStorage.getItem(READY_KEY)) return;
        localStorage.setItem(READY_KEY, "1");
      } catch (err) {
        console.warn("Could not save the offline flag: " + err.message);
      }
      var toast = element("div", "gye-toast", "Listo para usar sin internet ✓");
      toast.setAttribute("role", "status");
      document.body.appendChild(toast);
      setTimeout(function () { toast.remove(); }, TOAST_MS);
    });
  }

  function watch(worker) {
    if (!worker) return;
    function check() {
      // Sin controller es la primera instalacion, no una actualizacion
      if (worker.state === "installed" && navigator.serviceWorker.controller) {
        showBanner();
      }
    }
    worker.addEventListener("statechange", check);
    check();
  }

  function checkForUpdate() {
    // Sin conexion update() falla; no es un error
    if (registration) registration.update().catch(function () {});
  }

  function register() {
    if (!("serviceWorker" in navigator)) return;
    var controlled = !!navigator.serviceWorker.controller;

    navigator.serviceWorker.addEventListener("controllerchange", function () {
      if (updateRequested) {
        window.location.reload();
      } else if (controlled) {
        showBanner();
      }
      controlled = true;
    });

    // updateViaCache: "none" para que precache.js no salga de la cache HTTP
    navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then(function (result) {
      registration = result;
      registration.addEventListener("updatefound", function () {
        watch(registration.installing);
      });
      watch(registration.installing);
      watch(registration.waiting);
      checkForUpdate();
      document.addEventListener("visibilitychange", function () {
        if (document.visibilityState === "visible") checkForUpdate();
      });
      return navigator.serviceWorker.ready.then(announceReady);
    }).catch(function (err) {
      console.warn("Offline mode is not available: " + err.message);
    });
  }

  function start() {
    top = element("div", "gye-top");
    pill = element("div", "gye-offline", "Sin conexión");
    pill.setAttribute("role", "status");
    top.appendChild(pill);
    document.body.insertBefore(top, document.body.firstChild);

    window.addEventListener("online", showConnection);
    window.addEventListener("offline", showConnection);
    showConnection();
    register();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
