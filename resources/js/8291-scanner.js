// Lector de QR del lider de scouting (equipo 8291).
// Junta las capturas de todos los scouts con la camara (o pegando el texto) y
// las exporta a Excel/Sheets.

// ACTUALIZAR CADA TEMPORADA: deben ser las mismas configuraciones que cargan
// index.html y pit.html; de ellas salen los nombres de las columnas.
var SCANNER_CONFIGS = {
  match: '2026/rebuilt_config.js',
  pit: '2026/rebuilt_pit_scouting.js'
};

(function () {
  var STORAGE_KEY = "gye.scans.v1";
  var MODES = ["match", "pit"];
  var SECTIONS = ["prematch", "auton", "teleop", "endgame", "postmatch"];
  // Los tipos para los que addElement (scoutingPASS.js) crea un campo
  var FIELD_TYPES = ["counter", "scouter", "event", "text", "level", "radio",
    "robot", "match", "team", "number", "field_image", "clickable_image",
    "bool", "checkbox", "pass_fail", "timer", "cycle"];
  var ROBOTS = ["r1", "r2", "r3", "b1", "b2", "b3"];
  var LEVEL_ORDER = { qm: 0, sf: 1, f: 2 };
  var COVERAGE_MATCHES = 10;
  var REPEAT_MS = 3000;
  var FRAME_MAX = 800;

  // ---------- Logica (sin DOM) ----------

  function extractConfig(source) {
    var found = /var\s+config_data\s*=\s*`((?:\\[\s\S]|[^`\\])*)`/.exec(source);
    if (!found) throw new Error("no se encontró config_data");
    // Mismos escapes que resolveria el template literal
    return JSON.parse(found[1].replace(/\\([\\`$"'])/g, "$1"));
  }

  // {header, columns, format, checkboxAs}. header sigue el orden de getData();
  // columns traduce el codigo (e, m, t...) a su nombre de columna.
  function buildHeader(config) {
    var useGsCol = String(config.enable_google_sheets || "").toUpperCase() === "TRUE";
    var header = [];
    var columns = {};
    SECTIONS.forEach(function (section) {
      (config[section] || []).forEach(function (element) {
        if (!element.code || FIELD_TYPES.indexOf(element.type) === -1) return;
        var name = useGsCol && element.gsCol ? element.gsCol : element.code;
        columns[element.code] = name;
        if (header.indexOf(name) === -1) header.push(name);
      });
    });
    return {
      header: header,
      columns: columns,
      format: config.dataFormat,
      checkboxAs: ["YN", "TF", "10"].indexOf(config.checkboxAs) === -1 ? "YN" : config.checkboxAs
    };
  }

  // Quita el BOM (lo agrega el generador de QR si hay acentos) y el salto final
  function cleanRaw(text) {
    return String(text).replace(/^\uFEFF/, "").replace(/[\r\n]+$/, "");
  }

  function parseRow(text, spec) {
    var raw = cleanRaw(text);
    var values = {};
    var count = 0;

    if (spec.format === "kvs") {
      raw.split(";").forEach(function (pair) {
        var at = pair.indexOf("=");
        if (at > 0) {
          values[pair.slice(0, at)] = pair.slice(at + 1);
          count++;
        }
      });
    } else {
      var parts = raw.split("\t");
      count = parts.length;
      parts.forEach(function (part, i) {
        values[i < spec.header.length ? spec.header[i] : "extra_" + (i - spec.header.length + 1)] = part;
      });
    }

    var warning = count === spec.header.length ? "" :
      "⚠ " + count + " columnas, se esperaban " + spec.header.length;
    return { raw: raw, values: values, warning: warning };
  }

  function field(row, spec, code) {
    var name = spec.columns[code] || code;
    return Object.prototype.hasOwnProperty.call(row.values, name) ? row.values[name] : "";
  }

  function rowKey(row, spec, mode) {
    function get(code) { return field(row, spec, code); }
    if (mode === "pit") {
      if (get("t")) return get("t").toLowerCase();
    } else if (get("e") && get("l") && get("m") && get("r")) {
      return [get("e"), get("l"), get("m"), get("r")].join("|").toLowerCase();
    }
    // Sin los campos clave solo se detectan textos identicos
    return "raw:" + row.raw;
  }

  function makeRecord(text, spec, mode) {
    var row = parseRow(text, spec);
    return {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
      key: rowKey(row, spec, mode),
      raw: row.raw,
      values: row.values,
      scannedAt: new Date().toISOString(),
      warning: row.warning
    };
  }

  // "new", "duplicate" (mismo texto) o "conflict" (misma clave, otro texto)
  function classify(records, record) {
    var sameKey = records.filter(function (r) { return r.key === record.key; });
    if (!sameKey.length) return "new";
    var identical = sameKey.some(function (r) { return r.raw === record.raw; });
    return identical ? "duplicate" : "conflict";
  }

  // replace = true quita los registros con la misma clave
  function upsert(records, record, replace) {
    var kept = replace ?
      records.filter(function (r) { return r.key !== record.key; }) : records.slice();
    kept.push(record);
    return kept;
  }

  window.GYEScanner = {
    extractConfig: extractConfig,
    buildHeader: buildHeader,
    parseRow: parseRow,
    rowKey: rowKey,
    makeRecord: makeRecord,
    classify: classify,
    upsert: upsert,
    toCSV: function (header, rows, includeHeader) {
      return GYEExport.toCSV(header, rows, includeHeader);
    },
    toTSV: function (header, rows, includeHeader) {
      return GYEExport.toTSV(header, rows, includeHeader);
    }
  };

  // ---------- Pagina ----------

  var state = { match: [], pit: [] };
  var specs = {};
  var mode = "match";
  var conflicts = [];
  var lastText = "";
  var lastSeen = 0;
  var stream = null;
  var starting = false;
  var frameRequest = 0;
  var audio = null;
  var storageAlerted = false;

  function $(id) {
    return document.getElementById(id);
  }

  function element(tag, className, content) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (content !== undefined) node.textContent = content;
    return node;
  }

  function button(content, onClick) {
    var node = element("button", "", content);
    node.type = "button";
    node.addEventListener("click", onClick);
    return node;
  }

  function message(id, text, kind) {
    var node = $(id);
    node.textContent = text;
    node.className = "scan-message" + (kind ? " scan-" + kind : "");
  }

  function loadState() {
    var saved = null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        state = { match: [], pit: [] };
        return;
      }
      var data = JSON.parse(saved);
      MODES.forEach(function (name) {
        state[name] = Array.isArray(data[name]) ? data[name] : [];
      });
    } catch (err) {
      console.warn("Could not read the scans: " + err.message);
      if (saved) {
        // Respaldar antes de que se sobreescriban los datos dañados
        try {
          localStorage.setItem(STORAGE_KEY + ".bak", saved);
        } catch (backupError) {
          console.warn("Could not back up the scans: " + backupError.message);
        }
      }
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn("Could not save the scans: " + err.message);
      if (!storageAlerted) {
        storageAlerted = true;
        alert("No se pudo guardar en este dispositivo (almacenamiento lleno o " +
          "bloqueado). Exporta los datos antes de cerrar la página.");
      }
    }
  }

  function shortLabel(record, recordMode) {
    var spec = specs[recordMode];
    function get(code) { return field(record, spec, code) || "?"; }
    if (recordMode === "pit") return "Equipo " + get("t");
    return [get("e"), get("l") + get("m"), get("r"), get("t")].join(" · ");
  }

  function feedbackSignal() {
    if (navigator.vibrate) navigator.vibrate(100);
    var flash = $("flash");
    flash.classList.remove("on");
    void flash.offsetWidth; // reinicia la animacion
    flash.classList.add("on");
    if (!audio) return;
    try {
      var tone = audio.createOscillator();
      var gain = audio.createGain();
      gain.gain.value = 0.15;
      tone.frequency.value = 880;
      tone.connect(gain);
      gain.connect(audio.destination);
      tone.start();
      tone.stop(audio.currentTime + 0.12);
    } catch (err) {
      console.log("Could not beep: " + err.message);
    }
  }

  // Devuelve "new", "duplicate", "conflict" o "" (configuracion sin cargar)
  function addText(text) {
    if (!specs[mode]) {
      message("scan-status", "La configuración todavía no está cargada", "error");
      return "";
    }
    if (!cleanRaw(text).trim()) return "";
    var record = makeRecord(text, specs[mode], mode);
    var result = classify(state[mode], record);
    var name = shortLabel(record, mode);

    if (result === "duplicate") {
      message("scan-status", "Ya escaneado: " + name, "warn");
    } else if (result === "conflict") {
      var pending = conflicts.some(function (c) {
        return c.mode === mode && c.record.raw === record.raw;
      });
      if (!pending) {
        conflicts.push({ mode: mode, record: record });
        renderConflicts();
        feedbackSignal();
      }
      message("scan-status", "Ya hay datos distintos para " + name + ": elige abajo", "warn");
    } else {
      state[mode] = upsert(state[mode], record, false);
      saveState();
      render();
      feedbackSignal();
      message("scan-status", "✓ " + name + (record.warning ? " — " + record.warning : ""),
        record.warning ? "warn" : "ok");
    }
    return result;
  }

  function resolveConflict(conflict, replace) {
    conflicts.splice(conflicts.indexOf(conflict), 1);
    state[conflict.mode] = upsert(state[conflict.mode], conflict.record, replace);
    saveState();
    renderConflicts();
    render();
    message("scan-status", "✓ " + shortLabel(conflict.record, conflict.mode) +
      (replace ? " reemplazado" : " guardado (se conservan ambos)"), "ok");
  }

  function renderConflicts() {
    var holder = $("conflicts");
    holder.textContent = "";
    conflicts.forEach(function (conflict) {
      var banner = element("div", "scan-banner");
      banner.appendChild(element("p", "", "Datos distintos para " +
        shortLabel(conflict.record, conflict.mode)));
      banner.appendChild(button("Reemplazar", function () { resolveConflict(conflict, true); }));
      banner.appendChild(button("Conservar ambos", function () { resolveConflict(conflict, false); }));
      holder.appendChild(banner);
    });
  }

  function renderCoverage() {
    var holder = $("coverage");
    holder.textContent = "";
    if (mode !== "match" || !specs.match) return;

    var matches = {};
    state.match.forEach(function (record) {
      function get(code) { return field(record, specs.match, code).toLowerCase(); }
      if (!get("e") || !get("l") || !get("m")) return;
      var id = [get("e"), get("l"), get("m")].join("|");
      if (!matches[id]) {
        matches[id] = { event: get("e"), level: get("l"), match: get("m"), robots: {} };
      }
      matches[id].robots[get("r")] = true;
    });

    var list = Object.keys(matches).map(function (id) { return matches[id]; });
    if (!list.length) return;
    list.sort(function (a, b) {
      return a.event.localeCompare(b.event) ||
        (LEVEL_ORDER[a.level] || 0) - (LEVEL_ORDER[b.level] || 0) ||
        Number(a.match) - Number(b.match);
    });
    var severalEvents = list[0].event !== list[list.length - 1].event;

    holder.appendChild(element("h3", "", "Cobertura de los últimos partidos"));
    list.slice(-COVERAGE_MATCHES).reverse().forEach(function (item) {
      var row = element("div", "coverage-row");
      row.appendChild(element("span", "coverage-match",
        (severalEvents ? item.event + " " : "") + item.level + item.match));
      ROBOTS.forEach(function (robot) {
        var done = item.robots[robot] === true;
        var slot = element("span", "coverage-slot " + (done ? "done" : "missing"),
          (done ? "✓ " : "✗ ") + robot);
        slot.title = robot + (done ? " escaneado" : " falta");
        row.appendChild(slot);
      });
      holder.appendChild(row);
    });
  }

  function renderTable() {
    var body = $("scan-table").querySelector("tbody");
    body.textContent = "";
    var spec = specs[mode];
    if (!spec) return;
    var records = state[mode];
    for (var i = records.length - 1; i >= 0; i--) {
      body.appendChild(tableRow(records[i], i + 1, spec));
    }
  }

  function tableRow(record, number, spec) {
    function get(code) { return field(record, spec, code); }
    var row = element("tr", record.warning ? "has-warning" : "");
    var time = new Date(record.scannedAt);
    [number, get("e"), get("l") + get("m"), get("r"), get("t"), get("s"),
      isNaN(time.getTime()) ? "" : time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    ].forEach(function (value) {
      row.appendChild(element("td", "", value));
    });
    if (record.warning) {
      row.firstChild.appendChild(element("div", "scan-warning", record.warning));
    }
    var cell = element("td");
    var current = mode;
    cell.appendChild(button("Borrar", function () {
      if (!confirm("¿Borrar " + shortLabel(record, current) + "?")) return;
      state[current] = state[current].filter(function (r) { return r.id !== record.id; });
      saveState();
      render();
    }));
    row.appendChild(cell);
    return row;
  }

  function render() {
    $("counts").textContent = "Partidos: " + state.match.length + " · Pits: " + state.pit.length;
    renderCoverage();
    renderTable();
  }

  function setMode(next) {
    mode = next;
    MODES.forEach(function (name) {
      $("tab-" + name).setAttribute("aria-pressed", String(name === mode));
    });
    lastText = "";
    message("scan-status", "");
    message("export-status", "");
    render();
  }

  // ---------- Exportacion ----------

  function exportData() {
    var spec = specs[mode];
    if (!spec || !state[mode].length) {
      message("export-status", "No hay registros para exportar", "warn");
      return null;
    }
    var rows = state[mode].map(function (r) { return r.values; });
    return { header: GYEExport.unionHeader(rows, spec.header), rows: rows };
  }

  function fileName(extension) {
    var spec = specs[mode];
    var last = state[mode][state[mode].length - 1];
    var name = mode === "pit" ? "pit" : field(last, spec, "e") || "match";
    return "8291-scouting-" + name + "-" + GYEExport.fileStamp() + "." + extension;
  }

  function downloadCSV() {
    var data = exportData();
    if (data) GYEExport.download(fileName("csv"), GYEExport.toCSV(data.header, data.rows), "text/csv");
  }

  function downloadTSV() {
    var data = exportData();
    if (data) {
      GYEExport.download(fileName("tsv"), GYEExport.toTSV(data.header, data.rows),
        "text/tab-separated-values");
    }
  }

  function copyForSheets() {
    var data = exportData();
    if (!data) return;
    var content = GYEExport.toTSV(data.header, data.rows, $("include-header").checked);
    GYEExport.copyText(content, function (ok) {
      message("export-status",
        ok ? "✓ Copiadas " + data.rows.length + " filas" : "No se pudo copiar; descarga el CSV",
        ok ? "ok" : "error");
    });
  }

  function clearAll() {
    var total = state.match.length + state.pit.length;
    if (!total) return message("export-status", "No hay nada que borrar", "warn");
    if (!confirm("¿Borrar " + total + " registros (partidos y pits)?")) return;
    if (!confirm("Esta acción no se puede deshacer. ¿Borrar todo?")) return;
    state = { match: [], pit: [] };
    conflicts = [];
    lastText = "";
    saveState();
    renderConflicts();
    render();
    message("export-status", "Registros borrados");
  }

  // ---------- Camara ----------

  function cameraError(err) {
    var texts = {
      NotAllowedError: "Permiso de cámara denegado. Actívalo en los ajustes del navegador.",
      SecurityError: "Permiso de cámara denegado. Actívalo en los ajustes del navegador.",
      NotFoundError: "No se encontró ninguna cámara.",
      OverconstrainedError: "No se encontró ninguna cámara.",
      NotReadableError: "La cámara está en uso por otra aplicación."
    };
    return texts[err && err.name] || "No se pudo abrir la cámara: " + ((err && err.message) || err);
  }

  function showCamera(on) {
    $("camera-box").hidden = !on;
    $("camera-start").hidden = on;
    $("camera-stop").hidden = !on;
  }

  function startCamera() {
    if (stream || starting) return;
    if (window.isSecureContext === false) {
      return message("scan-status", "La cámara solo funciona con https o en localhost.", "error");
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return message("scan-status", "Este navegador no permite usar la cámara.", "error");
    }
    // El audio solo puede activarse desde un toque del usuario
    var Audio = window.AudioContext || window.webkitAudioContext;
    if (Audio && !audio) audio = new Audio();
    if (audio && audio.state === "suspended") audio.resume();

    starting = true;
    navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false })
      .then(function (media) {
        stream = media;
        var video = $("camera");
        video.srcObject = media;
        showCamera(true);
        return video.play().then(function () {
          starting = false;
          message("scan-status", "Apunta al código QR");
          scanLoop(document.createElement("canvas"));
        });
      })
      .catch(function (err) {
        starting = false;
        stopCamera();
        message("scan-status", cameraError(err), "error");
      });
  }

  function stopCamera() {
    cancelAnimationFrame(frameRequest);
    if (stream) {
      stream.getTracks().forEach(function (track) { track.stop(); });
      stream = null;
    }
    $("camera").srcObject = null;
    showCamera(false);
  }

  function scanLoop(canvas) {
    var context = canvas.getContext("2d", { willReadFrequently: true });
    var video = $("camera");

    function frame() {
      if (!stream) return;
      frameRequest = requestAnimationFrame(frame);
      if (video.readyState < 2 || !video.videoWidth) return;
      var scale = Math.min(1, FRAME_MAX / Math.max(video.videoWidth, video.videoHeight));
      canvas.width = Math.round(video.videoWidth * scale);
      canvas.height = Math.round(video.videoHeight * scale);
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      var image = context.getImageData(0, 0, canvas.width, canvas.height);
      var code = jsQR(image.data, image.width, image.height, { inversionAttempts: "dontInvert" });
      if (code && code.data) handleScan(code.data);
    }

    frame();
  }

  // Ignora el mismo texto mientras siga frente a la camara
  function handleScan(text) {
    var now = Date.now();
    var repeated = text === lastText && now - lastSeen < REPEAT_MS;
    lastText = text;
    lastSeen = now;
    if (!repeated) addText(text);
  }

  // ---------- Inicio ----------

  function addPasted() {
    var area = $("paste");
    // Sin trim por linea: un comentario vacio al final es una columna mas
    var lines = area.value.split(/\r?\n/).filter(function (line) { return line.trim() !== ""; });
    if (!lines.length) return;
    var count = { "new": 0, duplicate: 0, conflict: 0 };
    for (var i = 0; i < lines.length; i++) {
      var result = addText(lines[i]);
      if (!result) return;
      count[result]++;
    }
    area.value = "";
    if (lines.length > 1) {
      message("scan-status", "Agregados: " + count["new"] + " · repetidos: " + count.duplicate +
        " · por resolver: " + count.conflict, count.conflict ? "warn" : "ok");
    }
  }

  function loadConfig(name) {
    return fetch(SCANNER_CONFIGS[name], { cache: "no-cache" })
      .then(function (response) {
        if (!response.ok) throw new Error("HTTP " + response.status);
        return response.text();
      })
      .then(function (source) {
        specs[name] = buildHeader(extractConfig(source));
      })
      .catch(function (err) {
        throw new Error(SCANNER_CONFIGS[name] + " (" + err.message + ")");
      });
  }

  function init() {
    if (!$("scan-table")) return;
    loadState();
    MODES.forEach(function (name) {
      $("tab-" + name).addEventListener("click", function () { setMode(name); });
    });
    $("camera-start").addEventListener("click", startCamera);
    $("camera-stop").addEventListener("click", function () {
      stopCamera();
      message("scan-status", "Cámara detenida");
    });
    $("paste-add").addEventListener("click", addPasted);
    $("copy-sheets").addEventListener("click", copyForSheets);
    $("download-csv").addEventListener("click", downloadCSV);
    $("download-tsv").addEventListener("click", downloadTSV);
    $("clear-scans").addEventListener("click", clearAll);
    window.addEventListener("pagehide", stopCamera);
    // Otra pestaña del lector modifico los registros
    window.addEventListener("storage", function (event) {
      if (event.key === STORAGE_KEY || event.key === null) {
        loadState();
        render();
      }
    });

    render();
    message("config-status", "Cargando configuración…");
    window.GYEScanner.ready = Promise.all(MODES.map(loadConfig)).then(function () {
      message("config-status", "");
      render();
    }, function (err) {
      message("config-status", "No se pudo cargar la configuración: " + err.message, "error");
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
