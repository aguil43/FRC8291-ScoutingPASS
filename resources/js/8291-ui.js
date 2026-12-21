// Mejoras visuales del formulario (equipo 8291).
// Solo decora el DOM que genera scoutingPASS.js: agrega clases, etiquetas para
// las opciones y el indicador de pasos. No cambia ids, names ni valores.
(function () {
  var BUTTON_TEXT = { undoButton: "Deshacer", flipButton: "Girar imagen" };

  function element(tag, className, content) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (content) node.textContent = content;
    return node;
  }

  function addProgress() {
    var panels = document.querySelectorAll("#main-panel-holder > .main-panel");
    Array.prototype.forEach.call(panels, function (panel, index) {
      var title = panel.querySelector("h2");
      if (!title) return;
      var progress = element("div", "gye-progress");
      var track = element("span", "gye-progress-track");
      var fill = element("span", "gye-progress-fill");
      fill.style.width = ((index + 1) / panels.length * 100) + "%";
      track.appendChild(fill);
      progress.appendChild(element("span", "", (index + 1) + " / " + panels.length));
      progress.appendChild(track);
      title.insertAdjacentElement("afterend", progress);
    });
  }

  // <input radio> texto <br>  ->  <input radio><label>texto</label>
  // El input se queda en su celda: validateData() sube por parentElement.
  function makeChips(cell) {
    Array.prototype.forEach.call(cell.querySelectorAll('input[type="radio"]'), function (radio) {
      var label = element("label", "gye-chip");
      label.htmlFor = radio.id;
      var node = radio.nextSibling;
      while (node && node.nodeName !== "INPUT") {
        var next = node.nextSibling;
        if (node.nodeName === "BR") {
          node.remove();
        } else {
          label.appendChild(node);
        }
        node = next;
      }
      radio.classList.add("gye-chip-input");
      radio.insertAdjacentElement("afterend", label);
    });
  }

  function isRequired(row) {
    var inputs = row.querySelectorAll("input[name]");
    return Array.prototype.some.call(inputs, function (input) {
      return requiredFields.indexOf(input.name) !== -1;
    });
  }

  // Toda la fila de un si/no sirve como boton
  function toggleFromRow(row, checkbox) {
    row.addEventListener("click", function (event) {
      if (event.target !== checkbox) checkbox.click();
    });
  }

  function decorateRow(row) {
    var radio = row.querySelector('input[type="radio"]');
    var checkbox = row.querySelector('input[type="checkbox"]');
    var counter = row.querySelector("input.counter");

    if (row.querySelector("canvas")) {
      row.classList.add("gye-row-image", "gye-row-joined");
    } else if (row.querySelector(".undoButton, .flipButton")) {
      row.classList.add("gye-row-tools", "gye-row-joined");
    } else if (radio) {
      row.classList.add("gye-row-radio");
      row.setAttribute("data-code", radio.name);
      makeChips(radio.parentElement);
    } else if (checkbox) {
      row.classList.add("gye-row-bool");
      toggleFromRow(row, checkbox);
    } else if (counter) {
      row.classList.add("gye-row-counter");
      counter.parentElement.classList.add("gye-counter");
      // Signo menos tipografico, del mismo ancho que el "+"
      row.querySelector('input[id^="minus_"]').value = "\u2212";
    } else if (row.querySelector("#teamname-label")) {
      row.classList.add("gye-row-team", "gye-row-joined");
    } else if (row.querySelector('input[type="text"], input[type="number"]')) {
      row.classList.add("gye-row-field");
    } else {
      row.classList.add("gye-row-heading");
    }

    if (isRequired(row)) row.classList.add("gye-required");
  }

  // scoutingPASS.js dibuja la cancha dentro del tamano actual del canvas
  // (300x150 por defecto, muy chico en telefono). Se fija el mismo tamano al
  // canvas y a la imagen oculta: asi drawFields() usa escala 1 y el canvas ya
  // no se encoge un pixel en cada toque. Las casillas no dependen del tamano.
  function sizeCanvas(canvas, image) {
    // margen del panel (16) + relleno y borde de la tarjeta (13), por lado
    var maxWidth = Math.min(document.documentElement.clientWidth, 560) - 58;
    var maxHeight = Math.max(200, window.innerHeight * 0.55);
    var scale = Math.min(maxWidth / image.naturalWidth, maxHeight / image.naturalHeight);
    canvas.width = image.width = Math.floor(image.naturalWidth * scale);
    canvas.height = image.height = Math.floor(image.naturalHeight * scale);
    drawFields();
  }

  function sizeCanvases() {
    Array.prototype.forEach.call(document.querySelectorAll("canvas[id^='canvas_']"), function (canvas) {
      var image = document.getElementById("img_" + canvas.id.slice("canvas_".length));
      if (image.complete && image.naturalWidth) {
        sizeCanvas(canvas, image);
      } else {
        image.addEventListener("load", function () { sizeCanvas(canvas, image); });
      }
    });
  }

  function translateButtons() {
    Object.keys(BUTTON_TEXT).forEach(function (className) {
      Array.prototype.forEach.call(document.getElementsByClassName(className), function (button) {
        button.value = BUTTON_TEXT[className];
      });
    });
  }

  function setCopyText(text) {
    var button = document.getElementById("copyButton");
    if (button) button.value = text;
  }

  // swipePage y copyData escriben el texto del boton en ingles
  function wrapGlobal(name, after) {
    var original = window[name];
    window[name] = function () {
      var result = original.apply(this, arguments);
      after();
      return result;
    };
  }

  wrapGlobal("swipePage", function () { setCopyText("Copiar datos"); });
  wrapGlobal("copyData", function () { setCopyText("Copiado"); });

  // Se registra despues de window.onload (scoutingPASS.js): el formulario ya
  // fue construido.
  window.addEventListener("load", function () {
    Array.prototype.forEach.call(
      document.querySelectorAll(".main-panel:not(#qr-code) > table tr"), decorateRow);
    var back = document.querySelector("#qr-code > .match-label");
    if (back) back.classList.add("gye-back");
    translateButtons();
    addProgress();
    sizeCanvases();
  });
})();
