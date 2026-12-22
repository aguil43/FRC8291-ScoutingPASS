// Evento escrito a mano (equipo 8291).
// Recuerda el codigo del evento en el dispositivo, recarga los datos de
// The Blue Alliance cuando cambia y muestra el resultado bajo el campo.
(function () {
  var STORAGE_KEY = "gye.event";
  var EVENT_FORMAT = /^\d{4}[a-z0-9]+$/;
  var ERRORS = {
    notfound: ["error", "Evento no encontrado en The Blue Alliance"],
    network: ["warn", "Sin conexión y sin datos guardados de este evento: escribe el número de equipo a mano."],
    auth: ["error", "API key inválida"],
    nokey: ["warn", "Sin API key: los equipos no se llenan automáticamente"]
  };

  var requestId = 0;

  function normalize(code) {
    return code.replace(/\s+/g, "").toLowerCase();
  }

  // localStorage puede fallar (modo privado, datos bloqueados)
  function readSaved() {
    try {
      return localStorage.getItem(STORAGE_KEY) || "";
    } catch (err) {
      return "";
    }
  }

  function save(code) {
    try {
      localStorage.setItem(STORAGE_KEY, code);
    } catch (err) {
      console.warn("Could not save the event code: " + err.message);
    }
  }

  function showStatus(status, code, state, text) {
    status.textContent = "";
    if (code && !EVENT_FORMAT.test(code)) {
      addLine(status, "warn", "Formato esperado: año + código, ej. 2026mxmo");
    }
    if (text) {
      addLine(status, state, text);
    }
  }

  function addLine(status, state, text) {
    var line = document.createElement("div");
    line.className = "event-status-" + state;
    line.textContent = text;
    status.appendChild(line);
  }

  // "21/12 14:32"
  function shortDate(iso) {
    var date = new Date(iso);
    function two(n) { return (n < 10 ? "0" : "") + n; }
    return two(date.getDate()) + "/" + two(date.getMonth() + 1) + " " +
      two(date.getHours()) + ":" + two(date.getMinutes());
  }

  function autoFillTeam() {
    try {
      updateMatchStart({ target: document.getElementById("input_m") });
    } catch (err) {
      console.log("Could not fill the team number: " + err.message);
    }
  }

  function loadEvent(code, status) {
    var id = ++requestId;
    var teamsResult = null;
    var scheduleResult = null;

    function finish() {
      // Ignorar respuestas de un evento que ya se cambio
      if (id !== requestId || !teamsResult || !scheduleResult) return;

      if (teamsResult.ok && scheduleResult.ok) {
        var state = "ok";
        var text = "✓ " + teamsResult.count + " equipos · " + scheduleResult.count + " partidos";
        // Si alguna respuesta es la copia guardada, mostrar la fecha mas vieja
        var saved = [teamsResult.savedAt, scheduleResult.savedAt].filter(Boolean).sort()[0];
        if (saved) {
          state = "warn";
          text += " · guardados el " + shortDate(saved) + " (sin conexión)";
        }
        showStatus(status, code, state, text);
        autoFillTeam();
      } else {
        var failed = teamsResult.ok ? scheduleResult : teamsResult;
        var error = ERRORS[failed.reason] ||
          ["error", "Error de The Blue Alliance (" + failed.status + ")"];
        showStatus(status, code, error[0], error[1]);
      }
    }

    showStatus(status, code, "loading", "Cargando datos de " + code + "…");
    getTeams(code, function (result) {
      teamsResult = result;
      finish();
    });
    getSchedule(code, function (result) {
      scheduleResult = result;
      finish();
    });
  }

  // El listener se registra despues de window.onload (scoutingPASS.js), asi
  // que corre cuando el formulario ya fue construido.
  window.addEventListener("load", function () {
    var input = document.getElementById("input_e");
    if (!input) return;

    var status = document.createElement("div");
    status.id = "event-status";
    input.insertAdjacentElement("afterend", status);

    input.addEventListener("change", function () {
      var code = normalize(input.value);
      input.value = code;
      save(code);
      teams = null;
      schedule = null;
      if (code) {
        loadEvent(code, status);
      } else {
        requestId++;
        // Sin codigo no se hace peticion, pero se descartan las respuestas pendientes
        getTeams(code);
        getSchedule(code);
        showStatus(status, "", "", "");
      }
    });

    if (!input.value) {
      input.value = normalize(readSaved());
    }
    if (input.value) {
      loadEvent(input.value, status);
    }
  });
})();
