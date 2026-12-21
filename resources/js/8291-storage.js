// Historial local en el dispositivo del scout (equipo 8291).
// Envuelve qr_regenerate (sin modificar scoutingPASS.js) para guardar cada
// captura en localStorage, y agrega el historial al panel del QR.
(function () {
  var KEYS = { match: "gye.records.v1", pit: "gye.pit.v1" };
  var UNSAVED_MESSAGE = "No se pudo guardar el historial en este dispositivo " +
    "(almacenamiento lleno o bloqueado). Sigue mostrando el QR al líder de scouting.";

  // Registros en memoria cuando localStorage falla, para no perderlos
  var memory = {};
  var alerted = false;
  var ui = null;
  var listVisible = false;

  function currentMode() {
    return pitScouting ? "pit" : "match";
  }

  function warnOnce(err) {
    console.warn("History storage failed: " + (err && err.message));
    if (!alerted) {
      alerted = true;
      alert(UNSAVED_MESSAGE);
    }
  }

  function load(mode) {
    if (memory[mode]) return memory[mode].slice();
    var saved = null;
    try {
      saved = localStorage.getItem(KEYS[mode]);
      if (!saved) return [];
      var records = JSON.parse(saved);
      if (!Array.isArray(records)) throw new Error("unexpected format");
      return records;
    } catch (err) {
      console.warn("Could not read the history: " + err.message);
      if (saved) {
        // Respaldar antes de que se sobreescriban los datos dañados
        try {
          localStorage.setItem(KEYS[mode] + ".bak", saved);
        } catch (backupError) {
          console.warn("Could not back up the history: " + backupError.message);
        }
      }
      return [];
    }
  }

  function store(mode, records) {
    try {
      localStorage.setItem(KEYS[mode], JSON.stringify(records));
      delete memory[mode];
    } catch (err) {
      memory[mode] = records.slice();
      warnOnce(err);
    }
  }

  // "a=1;b=x=y" -> {a: "1", b: "x=y"}
  function parseKvs(kvs) {
    var values = {};
    kvs.split(";").forEach(function (pair) {
      var at = pair.indexOf("=");
      if (at > 0) values[pair.slice(0, at)] = pair.slice(at + 1);
    });
    return values;
  }

  function buildRecord() {
    var mode = currentMode();
    var kvs = getData("kvs");
    var v = parseKvs(kvs);
    var key;
    if (mode === "pit") {
      if (!v.t) return null;
      key = ("pit_" + v.t).toLowerCase();
    } else {
      if (!v.e || !v.l || !v.m || !v.r) return null;
      key = (v.e + "_" + v.l + v.m + "_" + v.r).toLowerCase();
    }
    return {
      key: key,
      savedAt: new Date().toISOString(),
      mode: mode,
      event: v.e || "",
      level: v.l || "",
      match: v.m || "",
      robot: v.r || "",
      team: v.t || "",
      scouter: v.s || "",
      format: dataFormat,
      data: getData(dataFormat),
      kvs: kvs
    };
  }

  function saveCurrent() {
    var record = buildRecord();
    if (!record) return;
    var records = load(record.mode).filter(function (r) { return r.key !== record.key; });
    records.push(record);
    store(record.mode, records);
    render();
  }

  function newestFirst(records) {
    return records.slice().sort(function (a, b) {
      return String(b.savedAt).localeCompare(String(a.savedAt));
    });
  }

  function label(record) {
    var time = new Date(record.savedAt);
    var hhmm = isNaN(time.getTime()) ? "" :
      ("0" + time.getHours()).slice(-2) + ":" + ("0" + time.getMinutes()).slice(-2);
    var parts = record.mode === "pit" ?
      ["Equipo " + record.team] :
      [record.event, record.level + record.match, record.robot, record.team];
    parts.push(hhmm);
    return parts.filter(Boolean).join(" · ");
  }

  function exportData() {
    var rows = load(currentMode()).map(function (r) { return parseKvs(r.kvs); });
    return { header: GYEExport.unionHeader(rows), rows: rows };
  }

  function exportName() {
    var mode = currentMode();
    var records = newestFirst(load(mode));
    var name = mode === "pit" ? "pit" : (records.length && records[0].event) || "match";
    return "8291-scouting-" + name + "-" + GYEExport.fileStamp() + ".csv";
  }

  function exportCSV() {
    var data = exportData();
    if (!data.rows.length) return feedback("No hay registros para exportar");
    GYEExport.download(exportName(), GYEExport.toCSV(data.header, data.rows), "text/csv");
    feedback("CSV generado");
  }

  function copyForSheets() {
    var data = exportData();
    if (!data.rows.length) return feedback("No hay registros para copiar");
    GYEExport.copyText(GYEExport.toTSV(data.header, data.rows), function (ok) {
      feedback(ok ? "✓ Copiado: pégalo en Sheets" : "No se pudo copiar; usa Exportar CSV");
    });
  }

  function clearAll() {
    var mode = currentMode();
    var count = load(mode).length;
    if (!count) return feedback("El historial ya está vacío");
    if (!confirm("¿Borrar los " + count + " registros de este dispositivo?")) return;
    if (!confirm("Esta acción no se puede deshacer. ¿Borrar todo?")) return;
    store(mode, []);
    render();
    feedback("Historial borrado");
  }

  function remove(record) {
    if (!confirm("¿Borrar " + label(record) + "?")) return;
    var mode = currentMode();
    store(mode, load(mode).filter(function (r) { return r.key !== record.key; }));
    render();
  }

  function feedback(message) {
    if (ui) ui.feedback.textContent = message;
  }

  function element(tag, className, content) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (content) node.textContent = content;
    return node;
  }

  function button(content, onClick) {
    var node = element("button", "", content);
    // Dentro del formulario: sin type="button" enviaria el formulario
    node.type = "button";
    node.addEventListener("click", onClick);
    return node;
  }

  // Evita que arrastrar el dedo sobre el historial o el modal cambie de pagina
  function blockSwipe(node) {
    ["touchstart", "touchend"].forEach(function (type) {
      node.addEventListener(type, function (event) { event.stopPropagation(); });
    });
  }

  // QR de un registro guardado, con su propia instancia (no toca el principal)
  function showQR(record) {
    var overlay = element("div", "gye-modal");
    var box = element("div", "gye-modal-box");
    var holder = element("div", "gye-modal-qr");
    var close = button("Cerrar", function () { overlay.remove(); });
    box.appendChild(element("p", "gye-modal-title", label(record)));
    box.appendChild(holder);
    box.appendChild(close);
    overlay.appendChild(box);
    blockSwipe(overlay);
    document.body.appendChild(overlay);
    new QRCode(holder, Object.assign({}, options)).makeCode(record.data);
  }

  function renderList(records) {
    ui.list.textContent = "";
    if (!records.length) {
      ui.list.appendChild(element("li", "", "Sin registros"));
      return;
    }
    newestFirst(records).forEach(function (record) {
      var item = element("li");
      item.appendChild(element("span", "gye-record-label", label(record)));
      var actions = element("span", "gye-record-actions");
      actions.appendChild(button("Ver QR", function () { showQR(record); }));
      actions.appendChild(button("Borrar", function () { remove(record); }));
      item.appendChild(actions);
      ui.list.appendChild(item);
    });
  }

  function render() {
    if (!ui) return;
    var records = load(currentMode());
    ui.title.textContent = "Historial en este dispositivo (" + records.length + ")";
    ui.list.hidden = !listVisible;
    ui.toggle.textContent = listVisible ? "Ocultar historial" : "Ver historial";
    if (listVisible) renderList(records);
  }

  function buildUI() {
    var panel = document.getElementById("qr-code");
    if (!panel) return;

    var section = element("div");
    section.id = "gye-history";
    var title = element("h3");
    var actions = element("div", "gye-actions");
    var toggle = button("Ver historial", function () {
      listVisible = !listVisible;
      render();
    });
    actions.appendChild(toggle);
    actions.appendChild(button("Exportar CSV", exportCSV));
    actions.appendChild(button("Copiar para Sheets", copyForSheets));
    actions.appendChild(button("Borrar todo", clearAll));

    var message = element("p", "gye-feedback");
    message.setAttribute("role", "status");
    var list = element("ul", "gye-records");
    var link = element("a", "", "Abrir lector de QR");
    link.href = "scanner.html";

    section.appendChild(title);
    section.appendChild(actions);
    section.appendChild(message);
    section.appendChild(list);
    section.appendChild(link);
    blockSwipe(section);
    panel.appendChild(section);

    ui = { title: title, toggle: toggle, list: list, feedback: message };
    render();
  }

  // swipePage llama a qr_regenerate por su nombre global, asi que basta con
  // reemplazar la funcion global.
  var originalRegenerate = window.qr_regenerate;
  window.qr_regenerate = function () {
    var ok = originalRegenerate.apply(this, arguments);
    if (ok === true) {
      // El historial nunca debe impedir cambiar de pagina
      try {
        saveCurrent();
      } catch (err) {
        warnOnce(err);
      }
    }
    return ok;
  };

  // Se registra despues de window.onload (scoutingPASS.js): el formulario ya
  // existe y pitScouting ya tiene su valor.
  window.addEventListener("load", buildUI);
})();
