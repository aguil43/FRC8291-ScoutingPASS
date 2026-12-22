# Guía de usuario: Scouting PASS 8291

**Golden Yellow Experience · FRC 8291 · Temporada 2026 REBUILT**

## Contenido

1. [Qué es y para qué sirve](#1-qué-es-y-para-qué-sirve)
2. [Antes del evento](#2-antes-del-evento)
3. [Flujo rápido de un partido](#3-flujo-rápido-de-un-partido)
4. [Guía campo por campo (partidos)](#4-guía-campo-por-campo-partidos)
5. [Pit scouting](#5-pit-scouting)
6. [Pantalla del QR e historial](#6-pantalla-del-qr-e-historial)
7. [Para el líder de scouting](#7-para-el-líder-de-scouting)
8. [Problemas comunes](#8-problemas-comunes)
9. [Buenas prácticas](#9-buenas-prácticas)
10. [Glosario](#10-glosario)
11. [Puntos por confirmar](#11-puntos-por-confirmar)

---

## 1. Qué es y para qué sirve

Es una página web para anotar lo que hace cada robot en los partidos y en los pits. Cada captura se convierte en un código QR que el líder de scouting escanea para juntar los datos, y con ellos armamos la estrategia y la selección de alianza.

| Rol | Qué hace | Página que usa |
|---|---|---|
| Scout de partidos | Observa **un solo robot** por partido (hay 6 posiciones: 3 rojas y 3 azules) | [Scouting de partidos](https://aguil43.github.io/FRC8291-ScoutingPASS/) |
| Scout de pits | Visita los pits y entrevista a los equipos | [Pit scouting](https://aguil43.github.io/FRC8291-ScoutingPASS/pit.html) |
| Líder de scouting | Escanea los QR, revisa que no falte nada y exporta los datos | [Lector de QR](https://aguil43.github.io/FRC8291-ScoutingPASS/scanner.html) |

---

## 2. Antes del evento

### Checklist

- [ ] Abre la página que te toca **con internet**.
- [ ] Agrégala a tu pantalla de inicio (ver abajo).
- [ ] Ábrela desde ese acceso **todavía con internet** y espera unos segundos. La primera vez aparece `Listo para usar sin internet ✓`.
- [ ] Antes de quedarte sin internet, escribe el **código del evento** (solo scouting de partidos): así se guardan sus equipos y partidos.
- [ ] Revisa que debajo del campo diga `✓ N equipos · M partidos`.
- [ ] Prueba: activa el modo avión, cierra la app y vuelve a abrirla. Debe abrir y decir `Sin conexión`.
- [ ] Carga tu batería al 100 % y lleva cargador o batería externa.
- [ ] Sube el brillo de la pantalla (ayuda a que el QR se lea).

### Agregar a la pantalla de inicio

| Teléfono | Pasos |
|---|---|
| iPhone / iPad (Safari) | Botón **Compartir** → **Agregar a inicio** |
| Android (Chrome) | Menú de tres puntos → **Agregar a la pantalla principal** (o **Instalar app**) |

**Usa siempre la misma entrada** (o siempre el ícono, o siempre el navegador). En algunos teléfonos, sobre todo iPhone, cada una guarda su propio historial y su propio código de evento.

### Internet: qué funciona sin conexión

Abre la app **una vez con internet**. Después funciona sin conexión, aunque la cierres o la recargues: scouting de partidos, pits, lector de QR, historial y generación de QR.

- Arriba a la derecha aparece `Sin conexión` cuando el teléfono no tiene red.
- El llenado automático del número de equipo usa los datos del evento. Cada vez que se descargan quedan guardados en el dispositivo; sin internet se usa esa copia y el mensaje dice de cuándo es.
- El calendario cambia durante el evento. Cuando tengas internet, recarga la página (entre partidos) para descargar lo nuevo.
- En un dispositivo que nunca abrió la app, o si se borraron los datos del navegador, sí se necesita internet.
- **iPhone / iPad:** Safari puede borrar los datos de un sitio que no se usa en varios días, a menos que esté agregado a la pantalla de inicio. Agrégalo y, de todos modos, **exporta tu historial** como respaldo.

### Actualizaciones de la app

Cuando hay una versión nueva aparece arriba `Hay una versión nueva de la app.` con el botón **Actualizar**. La página nunca se recarga sola.

- Toca **Actualizar** **entre partidos**: la página se recarga y se pierde lo que esté en el formulario (el historial se conserva).
- Si estás capturando, ignóralo o ciérralo con **✕**.

### Código del evento

Es el **año + el código del evento** en The Blue Alliance, todo junto. Ejemplo: `2026mxmo`.

Para encontrarlo, busca el evento en [thebluealliance.com](https://www.thebluealliance.com) y mira el final de la dirección:

```
https://www.thebluealliance.com/event/2026mxmo
                                      ^^^^^^^^ este es el código
```

Lo escribes una vez en el campo **Event** y el dispositivo lo recuerda. La app quita los espacios y lo pasa a minúsculas.

### Mensajes debajo del campo Event

| Mensaje | Qué significa | Qué hacer |
|---|---|---|
| `Cargando datos de …` | Está descargando equipos y partidos | Espera unos segundos |
| `✓ N equipos · M partidos` | Todo bien | Nada. Si dice `0 partidos`, probablemente aún no publican el calendario: vuelve a intentar más tarde |
| `✓ N equipos · M partidos · guardados el 21/12 14:32 (sin conexión)` | No se pudo descargar; se usa la copia guardada en esa fecha | Captura normal y revisa el **Team #** contra el robot. Con internet, recarga para actualizar |
| `Formato esperado: año + código, ej. 2026mxmo` | El código no tiene la forma correcta | Revísalo (puede aparecer junto con otro mensaje) |
| `Evento no encontrado en The Blue Alliance` | Ese código no existe | Búscalo otra vez en The Blue Alliance |
| `Sin conexión y sin datos guardados de este evento: escribe el número de equipo a mano.` | No hay internet y este dispositivo nunca descargó ese evento | Captura normal y escribe el **Team #** |
| `API key inválida` | Falla de configuración de la página | Avisa al líder; escribe el **Team #** a mano |
| `Sin API key: los equipos no se llenan automáticamente` | La página se publicó sin llave | Avisa al líder; escribe el **Team #** a mano |
| `Error de The Blue Alliance (número)` | The Blue Alliance respondió con un error | Intenta más tarde; mientras, a mano |

Para reintentar la descarga, borra el código, toca fuera del campo y escríbelo de nuevo.

---

## 3. Flujo rápido de un partido

Los botones para moverte entre pantallas son **Siguiente** (Next) y **Anterior** (Prev). También puedes deslizar el dedo hacia los lados.

1. **Pre-match:** iniciales, evento, nivel, número de partido y robot (en ese orden).
2. Revisa el **Team #** contra el número que ves en el robot.
3. Marca en el mapa la **posición de salida** (Auto Start Location).
4. Toca **Siguiente** (Next).
5. **Auton (primeros 20 s):** disparos, pases, escalada y de dónde recogió.
6. **Teleop:** disparos, pases y de dónde recogió.
7. **Endgame (últimos 30 s):** resultado de la escalada.
8. **Post-match:** evaluación, porcentaje de FUEL y comentarios.
9. Toca **Siguiente** (Next): aparece el **QR**.
10. Muéstralo al líder y **espera a que confirme** que se escaneó.
11. Toca **Nuevo partido** (Clear Form).

El botón **Nuevo partido** (Clear Form) regresa a la primera pantalla y:

| Se conserva | Cambia o se borra |
|---|---|
| Iniciales, evento y nivel del partido | El número de partido **sube en 1** |
| Los partidos guardados en el historial | El **robot queda sin elegir** y se borra todo lo demás del formulario |

No pide confirmación, así que úsalo solo cuando ya escanearon tu QR.

---

## 4. Guía campo por campo (partidos)

**Marcas:** **(obligatorio)** significa que la app no te deja cambiar de pantalla sin ese dato. La columna **QR** es el código de la columna en los datos exportados (útil para quien los analiza).

### Cómo usar los controles

**Contadores.** Se ven así: `-10  -5  -  0  +  +5  +10`. `+` y `-` cambian de 1 en 1; los otros de 5 en 5 o de 10 en 10. Nunca bajan de 0. No necesitas la cantidad exacta: una buena estimación basta para comparar robots. Usa `+5` y `+10` en las ráfagas.

**Casillas.** Marcada = Sí (en los datos `1`); vacía = No (`0`).

**Opciones de círculo.** Solo puedes elegir una. Varias ya vienen preseleccionadas: cámbiala si no corresponde.

**Mapas del campo.** Toca el lugar y aparece un punto rojo.

- **Deshacer** (Undo) quita el último punto.
- **Girar imagen** (Flip Image) gira el mapa 180° para que coincida con tu vista. El número de casilla que se guarda no cambia: tocas el mismo lugar del campo y obtienes el mismo código. El giro se queda así hasta que lo vuelvas a tocar.
- En el mapa sin girar, **la pared de tu alianza está a la izquierda** y la Neutral Zone (las pelotas amarillas) a la derecha.
- Solo responden algunas casillas. Si tocas otra, no pasa nada.

| Mapa que ves en la app | Cuadrícula de casillas (referencia) |
|---|---|
| ![Medio campo](../2026/half_field.png) | ![Casillas numeradas del 1 al 70](../2026/2026%20REBUILT%20Clickable%20Image%20Map.png) |

La cuadrícula tiene 7 columnas y 10 filas, numeradas del 1 al 70 de izquierda a derecha y de arriba hacia abajo. Los números no se ven en la app.

| Mapa | Casillas que responden | Puntos |
|---|---|---|
| Auto Start Location | Solo la columna de la línea de salida: 4, 11, 18, 25, 32, 39, 46, 53, 60, 67 | Uno (si tocas otra vez, se mueve) |
| Auto Shooting Location | Las 4 columnas de la izquierda (1–4, 8–11, 15–18, … 64–67) | Varios, incluso repetidos |
| Shooting Locations (Teleop) | Igual que la anterior | Varios, incluso repetidos |

### 4.1 Pre-match

| Campo | Qué es | Cómo llenarlo | Ejemplo / nota | QR |
|---|---|---|---|---|
| **Scouter Initials** (obligatorio) | Quién capturó | Tus iniciales, máximo 5 caracteres | `MGL`. Usa siempre las mismas | `s` |
| **Event** (obligatorio) | Código del evento | Escríbelo a mano (ver sección 2) | `2026mxmo` | `e` |
| **Match Level** (obligatorio) | Tipo de partido | `Quals` (`qm`), `Semifinals` (`sf`) o `Finals` (`f`) | Viene en Quals | `l` |
| **Match #** (obligatorio) | Número de partido | Del 1 al 150. En eliminatorias, ver abajo | `12`. Revísalo: sube solo con **Nuevo partido** | `m` |
| **Robot** (obligatorio) | Posición del robot que observas | `Red-1`, `Red-2`, `Red-3`, `Blue-1`, `Blue-2`, `Blue-3` | El líder te asigna la tuya | `r` (`r1`…`b3`) |
| **Team #** | Número del equipo observado | Se llena solo si el calendario cargó; si no, escríbelo (1 a 99999) | **No es obligatorio para la app, pero sí para nosotros** | `t` |
| **Auto Start Location** (obligatorio) | Dónde arranca el robot | Toca su posición sobre la línea de salida | Arriba 4, abajo 67 (mapa sin girar) | `as` |

**Match # en eliminatorias:**

| Match Level | Qué escribir en **Match #** |
|---|---|
| **Semifinals** | El número del partido de playoffs que muestran la pantalla de la cancha y The Blue Alliance (1 a 13) |
| **Finals** | `1`, `2` o `3` (primer, segundo o tercer juego de la final) |

Revisa el número: **Nuevo partido** lo sube en 1, pero al cambiar de nivel no se reinicia.

**Sobre el Team # automático:**

- Se llena solo cuando ya elegiste nivel, número de partido y robot, en cualquier orden. Si cambias alguno, se actualiza.
- Debajo aparece `Observando a nombre (número)`. Compáralo con el robot en la cancha.
- `⚠ … no juega en este partido. Revisa partido y robot.`: el equipo está en el evento, pero no en ese partido.
- `⚠ El equipo … no está en este evento. Revisa el número.`: probablemente escribiste mal el número.
- Si escribes el número a mano, el mensaje se actualiza al salir del campo.
- Si no se encuentra el partido, el **Team #** no cambia: revisa que no sea el de un partido anterior.
- Los partidos de eliminatorias se publican cuando ya se formaron las alianzas. Si no se llenan solos y tienes internet, recarga la app entre partidos para descargar el calendario nuevo; si no, escribe el número a mano.

### 4.2 Auton

Primeros 20 segundos: el robot se mueve solo, sin conductor.

| Campo | Qué es | Cómo llenarlo | Ejemplo / nota | QR |
|---|---|---|---|---|
| **Auto Shooting Location** | Desde dónde disparó | Un punto en cada lugar donde disparó | Si no disparó, déjalo vacío | `asl` |
| **Fuel Scored** | FUEL que **anotó** en el HUB | Contador; estima | 2 ráfagas de 8 → `+10 +5 +` = 16 | `afs` |
| **Pass from Neutral Zone** | FUEL que mandó o llevó desde la Neutral Zone hacia tu zona de alianza, sin anotarlo | Contador; estima cuántas pelotas | Ayuda a que un compañero las anote | `apn` |
| **Climb (L1)** | Escalada en Auton (solo Level 1) | `Climbed` (`c`) lo logró; `Attempted` (`a`) intentó sin lograr; `Not Attempted` (`x`) | Viene en Not Attempted | `ac` |
| **Pickup from Depot** | Recogió FUEL del DEPOT | Marca si lo viste | | `afd` |
| **Pickup from Outpost** | Recibió FUEL desde el OUTPOST (se lo da el jugador humano) | Marca si lo viste | | `afo` |
| **Pickup from Neutral Zone** | Recogió FUEL del suelo en la Neutral Zone | Marca si lo viste | | `aff` |

### 4.3 Teleop

Los conductores manejan (2 min 20 s en total, incluido el Endgame).

| Campo | Qué es | Cómo llenarlo | Ejemplo / nota | QR |
|---|---|---|---|---|
| **Shooting Locations** | Desde dónde disparó | Un punto por cada tanda de disparos, aunque repita lugar | Sirve para hacer mapas de calor | `tsl` |
| **Fuel Scored** | FUEL que anotó en el HUB | Contador; estima. Suma conforme ves | No cuentes lo que lanza el jugador humano | `tfs` |
| **Pass from Neutral Zone** | FUEL que mandó desde la Neutral Zone hacia tu zona de alianza | Contador; estima pelotas | Lanzarlas, empujarlas o llevarlas | `pnz` |
| **Pass from Opp Alliance Zone** | Lo mismo, pero desde la zona de la **alianza rival** | Contador; estima pelotas | | `poa` |
| **Pickup from Depot** | Recogió del DEPOT | Marca si lo viste | | `tfd` |
| **Pickup from Outpost** | Recibió desde el OUTPOST | Marca si lo viste | | `tfo` |
| **Pickup from Floor** | Recogió del suelo en cualquier parte del campo | Marca si lo viste | | `tff` |

### 4.4 Endgame

| Campo | Qué es | Cómo llenarlo | QR |
|---|---|---|---|
| **Climb** | Resultado final en la TOWER | Elige una opción (viene en Not Attempted) | `tc` |

| Opción | Se guarda | Significado | Puntos |
|---|---|---|---|
| Level 1 | `1` | El robot ya no toca la alfombra ni la base de la TOWER | 10 |
| Level 2 | `2` | Sus bumpers están completamente arriba del escalón bajo (LOW RUNG) | 20 |
| Level 3 | `3` | Sus bumpers están completamente arriba del escalón medio (MID RUNG) | 30 |
| Attempted | `a` | Intentó escalar y no lo logró | 0 |
| Not Attempted | `x` | No lo intentó | 0 |

Espera a que termine el partido y el robot quede en su posición final antes de decidir.

### 4.5 Post-match

Llénalo justo al terminar, mientras lo recuerdas.

| Campo | Qué es | Cómo llenarlo | Ejemplo / nota | QR |
|---|---|---|---|---|
| **Driver Skill** | Qué tan bien manejan | `Not Effective` (`n`), `Average` (`a`), `Very Effective` (`v`), `Not Observed` (`x`) | Viene en Not Observed. Ver rúbrica | `ds` |
| **Defense Rating** | Calidad de su defensa | `Below Average` (`b`), `Average` (`a`), `Good` (`g`), `Excellent` (`e`), `Did not play defense` (`x`) | Viene en Did not play defense. Ver rúbrica | `dr` |
| **Speed Rating** | Velocidad del robot | De `1 (slow)` a `5 (fast)` | Viene en 3. Ver rúbrica | `sr` |
| **Crossed Bump** | Pasó por encima de un BUMP | Marca si lo hizo | | `bmp` |
| **Crossed Trench** | Pasó por debajo de un TRENCH | Marca si lo hizo | | `tre` |
| **Died/Immobilized** | Se apagó o quedó inmóvil | Marca si pasó | Anota cuándo en comentarios | `die` |
| **Tippy (almost tipped over)** | Casi se voltea | Marca si pasó | | `tip` |
| **Make good alliance partner?** | ¿Lo quieres en tu alianza en eliminatorias? | Marca si tu respuesta es sí | Es tu opinión | `all` |
| **Was Defended** | Un rival le hizo defensa | Marca si pasó | | `def` |
| **Excessive Penalties** | Cometió demasiadas faltas | Marca si pasó | | `pen` |
| **Fuel Percentage** | Qué parte del FUEL de **su alianza** anotó este robot | Número de 0 a 100 | `60` (sin el signo %) | `pct` |
| **Comments** | Algo importante que no cabe arriba | Máximo **55 caracteres** | `Se trabó 20s en bump`. Las comillas se eliminan y `;` se cambia por `-` | `co` |

**Cómo acordar el Fuel Percentage.** Al terminar el partido, los 3 scouts de la misma alianza se juntan un momento y reparten el 100 %. Ejemplo: 60 + 30 + 10. Después se multiplica por el total oficial de The Blue Alliance.

#### Rúbricas propuestas

> **Por confirmar con el equipo.** La configuración no define estos niveles. Estas rúbricas son una propuesta.

**Driver Skill**

| Opción | Cuándo usarla |
|---|---|
| Not Effective | Choca seguido, se atora, tarda mucho en alinearse |
| Average | Cumple su tarea con algunos errores o pausas |
| Very Effective | Fluido y preciso, esquiva defensas, casi no pierde tiempo |
| Not Observed | No pudiste juzgarlo |

**Defense Rating**

| Opción | Cuándo usarla |
|---|---|
| Below Average | Intentó defender y casi no estorbó, o causó faltas |
| Average | Estorbó a ratos |
| Good | Retrasó claramente los ciclos del rival |
| Excellent | Anuló o casi anuló a un rival, sin faltas |
| Did not play defense | No defendió |

**Speed Rating** (comparado con los otros robots de la cancha)

| Valor | Cuándo usarlo |
|---|---|
| 1 | Muy lento, apenas se desplaza |
| 2 | Más lento que la mayoría |
| 3 | Velocidad promedio |
| 4 | Más rápido que la mayoría |
| 5 | De los más rápidos del evento |

**Casillas de juicio**

| Campo | Márcala cuando |
|---|---|
| Died/Immobilized | Quedó sin moverse por falla unos 10 segundos o más |
| Tippy | Levantó ruedas y estuvo cerca de volcarse, o se volcó |
| Excessive Penalties | Le marcaron 3 faltas o más, o una tarjeta |

---

## 5. Pit scouting

Página: [pit.html](https://aguil43.github.io/FRC8291-ScoutingPASS/pit.html). Tiene una sola pantalla de captura; **Siguiente** (Next) lleva al QR.

Lo que anotas aquí es **lo que el equipo dice** que hace su robot. Los partidos muestran lo que hace de verdad.

**Siempre escribe el número de equipo.** La app no te obliga, pero sin él la captura **no se guarda en el historial**.

| Campo | Qué es | Cómo llenarlo | Ejemplo / nota | QR |
|---|---|---|---|---|
| **Team Number** | Equipo entrevistado | Número | `8291` | `t` |
| **Width** | Ancho del robot | Número (viene en 0) | Pulgadas (ver nota) | `wid` |
| **Weight** | Peso del robot | Número (viene en 0) | Libras (ver nota) | `wei` |
| **Drivetrain** | Tipo de tren motriz | `Swerve` (`s`), `West Coast/Tank` (`w`), `Butterfly/Grashopper` (`b`), `Mechanum` (`m`), `Other` (`o`) | Viene en Other | `drv` |
| **Other Drivetrain** | Cuál, si elegiste Other | Texto, máx. 50 | `H-drive` | `odt` |
| **Swerve Ratio** | Relación del swerve | `L1 (8.14:1)` (`1`), `L2 (6.75:1)` (`2`), `L3 (6.12:1)` (`3`), `L4 (5.14:1)` (`4`), `Other ratio (put in comments)` (`o`), `Not Swerve` (`x`) | Viene en Not Swerve: cámbialo si es swerve | `sr` |
| **Drivetrain Motor** | Motor del tren motriz | `Neo` (`n`), `Falcon` (`f`), `CIM` (`c`), `Other` (`x`) | Viene en Other. Kraken u otros: anótalo en comentarios | `mot` |
| **# of Batteries** | Cuántas baterías llevan | Número | `6` | `nob` |
| **Floor pickup Fuel** | Recoge del suelo | Marca si pueden | | `fpu` |
| **Depot pickup Fuel** | Recoge del DEPOT | Marca si pueden | | `dpu` |
| **Outpost pickup Fuel** | Recibe del OUTPOST | Marca si pueden | | `opu` |
| **Autos** | Sus rutinas de Auton | Texto, máx. 250 | `Precarga + depot; escala L1` | `aut` |
| **Scouting Method / Program (ScoutingPASS?)** | Cómo hacen scouting ellos | Texto, máx. 250 | `Papel`, `ScoutingPASS` | `sct` |
| **Comments** | Lo demás que valga la pena | Texto, máx. 250 | Textos muy largos hacen el QR más difícil de leer | `co` |

> **Por confirmar con el equipo.** La configuración no indica las unidades de Width y Weight. Se propone pulgadas y libras, sin escribir la unidad en el campo.

En pit no hay campo de iniciales. Si quieres saber quién entrevistó, anótalo al final de **Comments**.

Después de escanear, **Nuevo equipo** (Clear Form) limpia el formulario para el siguiente equipo (Width y Weight quedan vacíos).

### Consejos para entrevistar

- Preséntate: nombre y equipo 8291. Pregunta si es buen momento.
- Si están reparando algo, regresa después.
- Haz preguntas concretas: "¿Recogen del suelo?", "¿Qué hacen en Auton?".
- Observa el robot mientras preguntan y anota si algo no coincide.
- Sé breve (2 o 3 minutos) y agradece.

---

## 6. Pantalla del QR e historial

### Mostrar el QR

Aparece solo al llegar a la última pantalla. Arriba dice el evento, partido, robot y equipo, por ejemplo `2026mxmo · qm12 · Rojo 1 · Equipo 8291` (en pits, `Pit scouting · Equipo 8291`): **revísalo antes de mostrarlo**.

- Brillo al máximo, pantalla limpia y sin reflejos.
- Mantén el teléfono quieto frente a la cámara del líder.

### Si no se puede escanear

1. Toca **Copiar datos** (Copy Data).
2. Pega el texto en un mensaje y mándaselo al líder, **sin modificarlo**.
3. El líder lo pega en el lector.

**Mostrar datos** (Display Data) muestra el texto en la pantalla. Todo esto, excepto enviar el mensaje, funciona sin internet.

### Historial

Cada captura se guarda en tu dispositivo, debajo del QR, en **Historial en este dispositivo**. Se guarda o actualiza cada vez que cambias de pantalla con los datos obligatorios completos.

| Botón | Qué hace |
|---|---|
| **Ver historial / Ocultar historial** | Muestra u oculta la lista |
| **Ver QR** | Vuelve a mostrar el QR de esa captura (**Cerrar** para salir) |
| **Borrar** | Borra esa captura |
| **Exportar CSV** | Descarga un archivo con todas tus capturas |
| **Copiar para Sheets** | Las copia para pegarlas en Google Sheets o Excel |
| **Borrar todo** | Borra el historial de esta página (partidos o pits). Pide confirmar dos veces |
| **Abrir lector de QR** | Abre la página del líder |

El historial no rellena el formulario de nuevo: sirve para mostrar el QR o exportar. Para verlo tienes que llegar a la pantalla del QR, así que antes completa los datos obligatorios.

### Capturas sobrantes

Hay una captura por evento, partido y robot. Si cambiaste de pantalla con el **partido o robot equivocado** y luego lo corregiste, queda una captura sobrante con el dato malo:

1. Termina y genera el QR correcto.
2. Toca **Ver historial**.
3. **Borrar** la que tiene el partido o robot equivocado.

Ojo: si el dato equivocado coincide con una captura anterior tuya, **la reemplaza**. Si pasa, avisa al líder (si ya la había escaneado, él la conserva).

---

## 7. Para el líder de scouting

Página: [scanner.html](https://aguil43.github.io/FRC8291-ScoutingPASS/scanner.html).

### Preparación

- [ ] Ábrela **con internet** al menos una vez y agrégala a la pantalla de inicio; después funciona sin conexión.
- [ ] Verifica que no aparezca `No se pudo cargar la configuración`.
- [ ] Usa siempre el mismo dispositivo y navegador: ahí se guardan los datos.
- [ ] No uses ventana privada.

### Escanear

1. Elige la pestaña **Partidos** o **Pits** según lo que vas a escanear. Si escaneas en la pestaña equivocada, sale el aviso de columnas y el registro se guarda igual: bórralo y repite en la correcta.
2. Toca **Iniciar cámara** y **permite** el acceso.
3. Apunta al QR. Cuando lee uno nuevo, la pantalla destella, suena y vibra (si el dispositivo lo permite).
4. Lee el mensaje antes de decirle al scout que ya quedó.
5. Al terminar, **Detener cámara**.

| Mensaje | Significa |
|---|---|
| `✓ evento · partido · robot · equipo` | Guardado |
| `Ya escaneado: …` | Ese mismo dato ya estaba; no se duplica |
| `Ya hay datos distintos para …: elige abajo` | Conflicto (ver abajo) |
| `⚠ N columnas, se esperaban M` | QR incompleto, de otra pestaña o de una versión distinta de la página. Revisa el registro |

**Sin cámara:** pega el texto en **Pegar dato(s), uno por línea** y toca **Agregar**.

### Conflictos

Ocurre cuando llega otra captura del mismo evento, partido y robot (o del mismo equipo en pits) con datos diferentes.

| Opción | Cuándo |
|---|---|
| **Reemplazar** | El scout corrigió su captura: la nueva es la buena |
| **Conservar ambos** | No sabes cuál es la buena, o dos scouts observaron el mismo robot. Revísalo después |

### Revisar que no falte nada

**Cobertura de los últimos partidos** muestra hasta 10 partidos con `r1 r2 r3 b1 b2 b3`: `✓` escaneado, `✗` falta. Revísala **antes de que empiece el siguiente partido**. Un partido del que no has escaneado nada no aparece.

La tabla de **Registros** tiene un botón **Borrar** por fila.

### Exportar y respaldar

Se exporta **solo la pestaña activa**: haz Partidos y Pits por separado.

| Botón | Uso |
|---|---|
| **Copiar para Sheets/Excel** | Selecciona una celda y pega. Desmarca **Incluir encabezados al copiar** si vas a agregar filas a una hoja que ya los tiene |
| **Descargar CSV** | Respaldo; se abre en Excel o Sheets |
| **Descargar TSV** | Igual, separado por tabuladores |

- Respalda **seguido**: al menos en cada pausa (comida, fin del día).
- Copiar o descargar exporta todo lo guardado, no solo lo nuevo: no pegues dos veces las mismas filas.

### Al terminar el evento

1. Exporta **Partidos** y **Pits**.
2. Abre los archivos y confirma que están completos.
3. Solo entonces toca **Borrar todo** (borra partidos **y** pits; pide confirmar dos veces).

---

## 8. Problemas comunes

| Problema | Solución |
|---|---|
| Sale `Enter all required values` y no avanza | Falta un dato obligatorio; el aviso dice cuál. Lo más común: **robot** (se borra en cada partido) o **posición de salida** |
| No aparece el número de equipo | Revisa el mensaje bajo **Event**, el nivel y el número de partido; y que haya un robot elegido. En eliminatorias, recarga la app con internet entre partidos para bajar el calendario nuevo. Si no carga, escríbelo |
| No tengo internet | Sigue capturando. Si ya habías descargado el evento, el **Team #** se sigue llenando; si no, escríbelo |
| La app no abre sin internet | Ese navegador o ícono nunca la abrió con internet, o se borraron sus datos. Conéctate y ábrela una vez |
| No aparece el aviso de versión nueva | Conéctate a internet y vuelve a abrir la app |
| Capturé el partido o robot equivocado | Regresa con **Anterior** (Prev), corrígelo, genera el QR y borra la captura sobrante del historial |
| Cambió de pantalla sin querer | Fue un deslizamiento lateral. Regresa; tus datos siguen ahí |
| Toco el mapa y no marca | Esa casilla no está permitida (ver la tabla de la sección 4) |
| Puse un punto de más | **Deshacer** |
| Toqué **Nuevo partido** antes de que escanearan | Llena los datos obligatorios del partido siguiente, avanza hasta la pantalla del QR y toca **Ver historial** → **Ver QR** en la captura anterior |
| Se cerró o recargó la página | Lo que estaba en el formulario se pierde, pero en el historial queda la captura hasta tu último cambio de pantalla. Vuelve a escribir tus iniciales y revisa partido y evento |
| La cámara no abre | Debe ser la dirección `https://`. Permite la cámara en los ajustes del navegador y cierra otras apps que la usen. Si no, pega el texto |
| El QR no se escanea | Más brillo, limpia la pantalla, evita reflejos, acerca o aleja despacio. Si no, **Copiar datos** (Copy Data) |
| `No se pudo guardar el historial…` | Almacenamiento lleno o bloqueado. **No cierres la página**: muestra el QR de inmediato |

---

## 9. Buenas prácticas

- Observa **un solo robot**. No mires el marcador ni los demás mientras juega.
- No adivines: si no lo viste, deja el valor por defecto o sin marcar.
- Estima con el mismo criterio en todos los partidos.
- Sé objetivo, también con equipos amigos.
- Comentarios cortos y útiles (máx. 55 caracteres): `Falla intake`, `Defiende fuerte en trench`. Evita `bien` o `malo`.
- Prepara el siguiente partido antes de que empiece: robot, número y posición de salida.
- Si te tienes que ir, avisa para que alguien cubra tu robot.

---

## 10. Glosario

| Término | Significado |
|---|---|
| **AUTO / Auton** | Primeros 20 s, el robot actúa solo |
| **TELEOP** | Periodo con conductores (2 min 20 s) |
| **ENDGAME** | Últimos 30 s; se escala la TOWER |
| **Alliance Shifts** | Cuatro turnos de 25 s en Teleop donde los HUB se alternan entre activos e inactivos |
| **FUEL** | Pelotas de espuma, el elemento que se anota |
| **HUB** | Estructura donde se anota el FUEL (1 punto por pelota si está activo) |
| **DEPOT** | Zona con FUEL colocado antes del partido |
| **OUTPOST** | Por donde el jugador humano entrega y recibe FUEL |
| **Neutral Zone** | Zona central del campo |
| **Alliance Zone** | Zona de una alianza; "Opp" es la del rival |
| **BUMP** | Obstáculo bajo que los robots cruzan por encima |
| **TRENCH** | Estructura que los robots cruzan por debajo |
| **TOWER / RUNG** | Estructura para escalar y sus escalones (bajo, medio, alto) |
| **Robot Starting Line** | Línea desde donde arrancan los robots |
| **Human Player** | Integrante del equipo que alimenta FUEL |
| **Quals** | Partidos de clasificación |

---

## 11. Puntos por confirmar

> **Por confirmar con el equipo**
>
> - Las rúbricas de Driver Skill, Defense Rating, Speed Rating y las casillas de juicio (sección 4.5).
> - Las unidades de Width y Weight (sección 5).
> - En **Shooting Locations**: un punto por cada tanda de disparos (propuesta) o uno por cada lugar distinto.
> - En los contadores de pases: se anotan pelotas estimadas (propuesta), no número de viajes.
> - Qué hacer si el robot no se presenta, ya que la posición de salida es obligatoria. Se propone marcarla en la casilla donde debía estar, marcar **Died/Immobilized** y escribir `No se presentó` en comentarios.
