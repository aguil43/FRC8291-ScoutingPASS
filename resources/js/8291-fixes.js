// Correcciones a scoutingPASS.js (equipo 8291).
// En vez de editar los archivos de upstream (PWNAGE), se reemplazan o envuelven
// sus funciones globales: asi se pueden seguir uniendo las versiones nuevas.
// Debe cargarse despues de scoutingPASS.js y de la configuracion. Las llamadas
// (incluidos los onchange/onclick en linea) buscan el nombre global al momento
// de ejecutarse, asi que usan las versiones de este archivo.
(function () {
  // Valor de un campo del formulario; "" si no existe (pit no tiene l, m ni r)
  function fieldValue(name) {
    var form = document.forms.scoutingForm;
    var field = form && form[name];
    return (field && field.value) || "";
  }

  function inputValue(id) {
    var input = document.getElementById(id);
    return input ? input.value : "";
  }

  // ---------- F1: partidos de eliminatorias ----------
  // Upstream arma la llave "<evento>_<nivel><numero>" (ej. 2026mxmo_sf3), pero
  // con doble eliminacion (desde 2023) The Blue Alliance usa "_sf<set>m1" y
  // "_f1m<numero>", asi que semifinales y finales nunca se encontraban.
  // Se busca en el calendario por nivel y numero. Devuelve alliances o "".
  window.getCurrentMatch = function () {
    if (!schedule) return "";
    var level = fieldValue("l");
    var number = Number(inputValue("input_m"));
    var found = [];

    if (number > 0) {
      found = Array.from(schedule).filter(function (match) {
        if (match.comp_level !== level) return false;
        // En semifinales el numero de partido de playoffs es el set
        return (level === "sf" ? match.set_number : match.match_number) === number;
      });
    }
    if (found.length) {
      // sf: el primer juego del set (no una repeticion). f: el set 1.
      found.sort(function (a, b) {
        return level === "f" ? a.set_number - b.set_number : a.match_number - b.match_number;
      });
      return found[0].alliances;
    }
    // Llave exacta de upstream (formatos anteriores)
    return getMatch(inputValue("input_e") + "_" + level + inputValue("input_m"));
  };

  // Numero del equipo en la posicion elegida, o "" si no se puede saber
  function teamNumberFromRobot() {
    var robot = fieldValue("r");
    var match = robot && getCurrentMatch();
    if (!match) return "";
    var alliance = match[robot.charAt(0) === "r" ? "red" : "blue"];
    var key = alliance && alliance.team_keys[Number(robot.charAt(1)) - 1];
    var number = String(key || "").replace("frc", "");
    // Un campo numerico no acepta equipos "B" de off-season (ej. 254B)
    return /^\d+$/.test(number) ? number : "";
  }

  // ---------- F2: llenado automatico del equipo ----------
  // Upstream ignora el cambio de nivel y el equipo escrito a mano, y truena
  // (.replace de undefined) si el partido no tiene equipo en esa posicion.
  // Si no se encuentra nada, se respeta lo que haya escrito el scout.
  window.updateMatchStart = function (event) {
    var id = (event && event.target && event.target.id) || "";
    if (/^input_(m$|l_|r_)/.test(id)) {
      var number = teamNumberFromRobot();
      if (number) {
        document.getElementById("input_t").value = number;
      }
    } else if (id !== "input_t") {
      return;
    }
    onTeamnameChange();
  };

  // ---------- F3: nombre del equipo observado ----------
  // Upstream muestra mensajes en ingles y dice "no juega este partido" cuando
  // en realidad el equipo no esta en el evento (nunca revisa el partido).
  window.onTeamnameChange = function () {
    var label = document.getElementById("teamname-label");
    if (!label) return;
    var text = "";
    var warning = false;
    var value = inputValue("input_t");

    if (value !== "" && teams) {
      var number = String(Number(value));
      var key = "frc" + number;
      var inEvent = Array.from(teams).some(function (team) { return team.key === key; });
      if (!inEvent) {
        warning = true;
        text = "\u26A0 El equipo " + number + " no está en este evento. Revisa el número.";
      } else {
        var name = getTeamName(number) || "equipo";
        var match = getCurrentMatch();
        if (match && match.red.team_keys.concat(match.blue.team_keys).indexOf(key) === -1) {
          warning = true;
          text = "\u26A0 " + name + " (" + number + ") no juega en este partido. Revisa partido y robot.";
        } else {
          text = "Observando a " + name + " (" + number + ")";
        }
      }
    }

    label.textContent = text;
    label.classList.toggle("teamname-warn", warning);
  };

  // ---------- F4: encabezado del QR ----------
  // Upstream lee #display_r, que nunca se llena ("Robot:" sale vacio), y no
  // incluye el nivel del partido.
  window.updateQRHeader = function () {
    var team = inputValue("input_t");
    var teamText = team && "Equipo " + team;
    var parts;

    if (pitScouting) {
      parts = ["Pit scouting", teamText];
    } else {
      var match = inputValue("input_m");
      var robot = fieldValue("r");
      var alliance = robot.charAt(0) === "r" ? "Rojo" : "Azul";
      parts = [
        inputValue("input_e"),
        match && fieldValue("l") + match,
        robot && alliance + " " + robot.charAt(1),
        teamText
      ];
    }

    document.getElementById("display_qr-info").textContent = parts.filter(Boolean).join(" · ");
  };

  // ---------- F5: nuevo partido ----------
  // Upstream compara "match == NaN" (siempre falso), por lo que sin numero de
  // partido intenta escribir NaN; ademas deja el nombre del equipo anterior.
  var originalClearForm = window.clearForm;
  window.clearForm = function () {
    var result = originalClearForm.apply(this, arguments);
    var match = document.getElementById("input_m");
    if (match && isNaN(Number(match.value))) {
      match.value = "";
    }
    var label = document.getElementById("teamname-label");
    if (label) {
      label.textContent = "";
      label.classList.remove("teamname-warn");
    }
    return result;
  };

  // ---------- F6: tabuladores y saltos de linea en campos de texto ----------
  // Upstream solo quita comillas y ";". Un tabulador o salto de linea pegado
  // en un comentario parte las columnas o filas de los datos TSV.
  // Se escucha en document porque el formulario aun no existe.
  document.addEventListener("input", function (event) {
    var field = event.target;
    if (field.type !== "text" && field.type !== "textarea") return;
    if (!field.closest("#scoutingForm") || !/[\t\r\n]/.test(field.value)) return;
    var cursor = field.selectionStart;
    // \r\n cuenta como un solo salto
    var clean = function (text) { return text.replace(/\r\n|[\t\r\n]/g, " "); };
    var position = clean(field.value.slice(0, cursor)).length;
    field.value = clean(field.value);
    field.setSelectionRange(position, position);
  });
})();
