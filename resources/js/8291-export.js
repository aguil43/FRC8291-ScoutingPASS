// Utilidades de exportacion (equipo 8291), compartidas por el historial y el
// lector de QR. Los datos llegan como {header: [...], rows: [{columna: valor}]}.
(function () {
  function text(value) {
    return value === undefined || value === null ? "" : String(value);
  }

  // Union de las columnas de todos los registros, en orden de aparicion
  function unionHeader(rows, initial) {
    var header = (initial || []).slice();
    rows.forEach(function (row) {
      Object.keys(row).forEach(function (name) {
        if (header.indexOf(name) === -1) header.push(name);
      });
    });
    return header;
  }

  // El contenido de un QR no es confiable: evitar que Excel/Sheets lo
  // interprete como formula. Los numeros (incluidos los negativos) no cambian.
  function neutralize(value) {
    var str = text(value);
    if (/^[=+\-@]/.test(str) && !/^[+-]?\d+(\.\d+)?$/.test(str)) {
      return "'" + str;
    }
    return str;
  }

  function csvCell(value) {
    var str = neutralize(value);
    return /[",\r\n]/.test(str) ? '"' + str.replace(/"/g, '""') + '"' : str;
  }

  function tsvCell(value) {
    return neutralize(value).replace(/[\t\r\n]+/g, " ");
  }

  function build(header, rows, cell, separator, includeHeader) {
    var lines = [];
    if (includeHeader !== false) {
      lines.push(header.map(cell).join(separator));
    }
    rows.forEach(function (row) {
      lines.push(header.map(function (name) {
        return cell(Object.prototype.hasOwnProperty.call(row, name) ? row[name] : "");
      }).join(separator));
    });
    return lines.join("\r\n");
  }

  function toCSV(header, rows, includeHeader) {
    return build(header, rows, csvCell, ",", includeHeader);
  }

  function toTSV(header, rows, includeHeader) {
    return build(header, rows, tsvCell, "\t", includeHeader);
  }

  // YYYYMMDD-HHmm en hora local
  function fileStamp(date) {
    function two(n) { return (n < 10 ? "0" : "") + n; }
    var d = date || new Date();
    return "" + d.getFullYear() + two(d.getMonth() + 1) + two(d.getDate()) +
      "-" + two(d.getHours()) + two(d.getMinutes());
  }

  // Descarga un archivo de texto. El BOM hace que Excel muestre los acentos.
  function download(filename, content, mimeType) {
    var blob = new Blob(["\uFEFF" + content], { type: mimeType + ";charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = filename.replace(/[^\w.\-]+/g, "_");
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function copyWithTextarea(content) {
    var area = document.createElement("textarea");
    area.value = content;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    var copied = false;
    try {
      copied = document.execCommand("copy");
    } catch (err) {
      copied = false;
    }
    area.remove();
    return copied;
  }

  // done(true) si se copio, done(false) si no
  function copyText(content, done) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(content).then(function () {
        done(true);
      }, function () {
        done(copyWithTextarea(content));
      });
    } else {
      done(copyWithTextarea(content));
    }
  }

  window.GYEExport = {
    unionHeader: unionHeader,
    toCSV: toCSV,
    toTSV: toTSV,
    fileStamp: fileStamp,
    download: download,
    copyText: copyText
  };
})();
