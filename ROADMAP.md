# Hoja de ruta y mejoras — Petanca de Mesa 3D

---

## Resumen del roadmap anterior (Fases 1–6)

### Fase 1 — Ajustes rápidos de físicas y controles en mesa

- [x] **1. Guía visual y diálogo cuando hay empate de distancia al boliche** (`showTieGuide3D` con dos líneas punteadas + anillos parpadeantes y diálogo explicando el cambio de turno).
- [x] **2. Ajuste de deslizamiento (`FRICTION`) y frenada realista (sin cola lenta)**: migrado a rozamiento seco de Coulomb (`getDryDecel`, `speedForDistance`, `predictSlideDistance`) y recalibrado `bendito` (`0.905`) y `girasol` (`0.897`) en `js/play3d.js` y `js/adv-tutorial-data.js`.
- [x] **3. Control de cámara ("mover la silla" manual) y vista 3D / Clásico**: eliminado el seguimiento automático al soltar, añadido deslizador `🪑` inferior (`chair-pan-wrap`) y toggle `🎥 3D / 🔝 Clásico`.
- [x] **4. Movimiento de bebidas durante la partida**: explicado en el paso 3 del tutorial básico y la IA ya recoloca ocasionalmente su bebida en `beginAIPrep` si estorba la línea de tiro.

### Fase 2 — Línea de proyección y ayudas de tiro

- [x] **5. Mejora de la línea de proyección del tiro**:
  - Puntos de trayectoria (`trajDots`) con borde oscuro de contraste y color según desvío, punto final (`trajEndRing`) y objetivo impactado (`trajHitRing`).
  - Indicador trasero de arrastre (`rearPullLine` / `rearPullCap` / `rearPullRim`) y anillo circular de fuerza en modo experto.
  - Niveles de asistencia (`full`, `medium`, `short`, `expert`) por reto en Modo Historia y configurables en Modo Libre.

### Fase 3 — IA de Sercongo y desbloqueo de El Nou Pinet

- [x] **6. Mejora de la IA de Sercongo (`noupinet`)**: implementada en `chooseSercongoShot` y `simulateSercongoCandidate` (prioriza acercar si va ganando y evalúa despejes reales).
- [x] **7. Requisito del Tutorial Avanzado para jugar contra Sercongo**: invitación emocionada (`showNouPinetTutorialInvite`), selector de pasos (`adv-step-nav`), checks verdes (`✓`) y guardado en `localStorage`.

### Fase 4 — Pulido visual: sombras 3D, avatares y emociones

- [x] **Sombra de las fichas**: ajustado `sun.shadow.normalBias = 0.003` y `bias = -0.0002` en `js/play3d.js`.
- [x] **Formas de boca por emoción, labios de Valeria, contraste en Nico/Sercongo y canas de Nico**: implementado en `js/portraits.js` (`mouthSVG`, halos color carne, `NICO_PROFILE`, `VALERIA`).

### Fase 5 — Mapa vivo y nuevos bares/rivales

- [x] **8. Mejoras del mapa de San Gabriel**:
  - [x] Tarjeta flotante cerrable (`#sg-bar-detail`), tour de Curtis actualizado (`WELCOME_TOUR_STEPS`) y soporte _pinch-to-zoom_ + mapa 3D OSM (`js/sg-map-3d.js`) con cambio 3D/Plano.
  - [x] NPCs paseando por las calles OSM en el mapa 3D (cubos 3D clicables con `openNpcMapDialog`). _(Nota: los paseantes 2D con desplazamiento animado del jugador por calles y `checkWalkDiscovery` quedaron desactivados bajo `ENABLE_LIVING_MAP_AVATARS = false` tras migrar al mapa 3D)._
  - [x] Editor de mapa (`calibrar-mapa.html`): permite asignar edificios o puntos de suelo, crear nuevos bares, editar metadatos (icono, nombre, color, horario, descripción, `comingSoon`) y exportar JSON.
  - [ ] _Pendiente si se retoma en bares_: definir polígonos de zona/lugares de interés en `calibrar-mapa.html` y reactivar encuentros callejeros / desplazamiento del avatar del jugador sobre el mapa 3D.
- [x] **9. Sistema de horarios, paso del tiempo y botón de dormir**: implementado (`openFrom`/`openTo`, `NIGHT_CLOSE_MIN`, `⏩ Esperar`, `🌙 Dormir` con transición animada noche → amanecer, `+3,00 €` diarios y propina al ganar).
- [x] **10. Nuevos personajes rivales y mesas**:
  - [x] **Maribel «La Tejedora»** (fan del _true crime_ y ganchillo) en _El Café del Alba_.
  - [x] **Kai «El Olas»** y mesa plegable sobre arena en _Playa San Gabriel_.
  - [x] Extra añadido: **Mateo «El Luthier»** en _El Llaut_ (mesa negro mate con patas tubulares curvas; `comingSoon: true` en historia).
  - [ ] _Opcional_: activar los bares marcados como `comingSoon` (_Dando Caña_, _La Petanca_, _El Llaut_, etc.) si se continúa ampliando la ruta de bares.
- [x] **11. Identidad del jugador y sistema de amistad**:
  - [x] Nombre + editor modular de avatar SVG en el tour de Curtis y desde la esquina del mapa.
  - [~] Sistema de amistad (`Amigo` / `Neutro` / `Enemigo` + `ENCOUNTER_DIALOGS` en `js/play3d.js`): implementado en código, aunque actualmente sin disparadores activos al estar `ENABLE_LIVING_MAP_AVATARS = false`.

### Fase 6 — Arquitectura a medio plazo (en curso)

- [ ] **12. Modularización progresiva en ES Modules (sin migrar a React todavía)**: `js/sg-map-3d.js` ya se extrajo con éxito; `js/play3d.js` supera las 13.000 líneas, por lo que sigue siendo recomendable extraer `js/ai.js`, `js/story-ui.js`, `js/tutorial.js` y separar los datos de historia de campaña.

---

# Siguiente Hoja de Ruta — Jugabilidad, Selector de Personaje, Fiestas de San Gabriel y Personajes 3D

Ordenado para cerrar primero ajustes rápidos de control/tutorial y entrada de personaje, validar después la dirección visual (personajes 3D) y el soporte de zonas en el mapa, y construir encima la campaña festiva.

---

## Fase 7 — Ajustes rápidos de jugabilidad y tutorial

- [x] **Atravesar la bebida al colocar la ficha**: al deslizar lateralmente la ficha por la línea de saque, permite traspasar tu propia bebida y ajusta a la posición libre más cercana si se suelta encima.
- [x] **Cambio de vista (`3D / Clásico`) en el tutorial inicial**: añadido en el paso 2 del tutorial básico de Nico (`Hacer zoom y cambiar vista`).
- [x] **Umbral mínimo de arrastre y cancelación de tiro**: ampliado el umbral mínimo (`minPullPx`) y potencia mínima (`MIN_AIM_RATIO`) para cancelar fácil cerca de la ficha y evitar tiros flojos accidentales.
- [x] **Detección radial de arrastre en mesa redonda**: `classifyDiscDragMode` usa el centro de la mesa `(0, 0)` para distinguir movimiento radial (apuntar/lanzar) vs tangencial (mover la ficha por el arco), y el deslizamiento en mesa redonda sigue el ángulo respecto al centro.

---

## Fase 8 — Mejoras del selector/editor de personaje y bienvenida

- [x] **Personajes precargados al iniciar**: añadidos 6 presets (`PLAYER_PRESETS`: Elena, Javi, Lucía, Mateo, Sofía, Rafa) accesibles tanto en el paso 1 de Curtis como en el editor completo (`renderPresetButtons`).
- [x] **Enlace específico con personaje de inicio**: botón `🔗 Enlace` (`encodeAvatarToUrl`) y carga automática desde `?avatar=...` o `?preset=...` en `loadAvatarFromUrlParams`.
- [x] **Aleatorio mejorado**:
  - Cambia también el **nombre de forma aleatoria** (`RANDOM_PLAYER_NAMES`).
  - Usa **probabilidades ponderadas** (`pickWeighted` en `randomizePlayerProfile`) para favorecer rasgos naturales (sin gorro, sin gafas, sin barba/accesorios recargados y color de cejas/vello coherente con el pelo).
- [x] **Presentación de Curtis más ligera**: el paso 1 del tour muestra el selector compacto (`#tour-player-compact`) con presets rápidos, nombre, `🎲 Aleatorio` y el botón **«🎨 Ajustar»** para abrir el editor completo solo si se desea.

---

## Fase 9 — Reorganización de la historia de bares, personajes y mesas

- [x] **Nico en El Llaut (tutorial + bar de Nico)**: movidos **Nico «Chicocalla»** y el tutorial inicial a **El Llaut** (`elllaut`, ya visible/desbloqueado desde el inicio), y añadida la capa de desacoplamiento `characterId` (`getCharacterIdForBar` / `getRivalQuipKey` en `js/play3d.js` y `LEGACY_BAR_TO_CHAR` en `js/portraits.js`).
- [x] **Curtis en El Girasol (primer reto de historia)**: movido **Curtis «El Cultureta»** a **El Girasol** (`characterId: "curtis"`, `c_girasol_1v1` como primer reto principal de historia y `c_elllaut_1v1` como partida opcional con Nico), actualizados los 2 vs 2 (`c_alba_2v2`, `c_playa_2v2`, `c_final_noupinet_2v2`).
- [x] **Nuevo personaje para El Racó**: creado **Guille** (`GUILLE_PROFILE` en `js/portraits.js` y `characterId: "guille"` en `STORY_BARS.raco`), con personalidad empática, tranquila y reflexiva (`RIVAL_QUIPS`, `RIVAL_CALLOUTS`, `FORFEIT_QUOTES`, `DAY_QUIPS`, `c_raco_1v1` y `c_raco_2v2`), conservando todas las líneas de Curtis bajo `curtis`.
- [x] **Maribel en El Poriol + nueva mesa de mármol**:
  - [x] **Nueva mesa circular de mármol blanco** para **El Poriol** (`poriol` en `BAR_CONFIGS` y `makeMarbleTableTextures()` en `js/play3d.js`: mármol blanco con vetas claras, borde negro de hierro, patas de `noupinet` y diámetro `9.8`, menor que `noupinet`).
  - [x] Movida **Maribel «La Tejedora»** a **El Poriol** (`STORY_BARS.poriol`, `STORY_CHALLENGES` `c_poriol_1v1` y `c_poriol_2v2`, `DAY_QUIPS`, retratos y desbloqueos en `js/portraits.js`, color en `js/sg-map-3d.js` y migración de partidas guardadas).
- [x] **Nuevo personaje para El Café del Alba**: creada **Lorena «La Brava»** (`LORENA_PROFILE` + peinado desbloqueable `lorena_blonde` en `js/portraits.js`, `characterId: "lorena"` en `STORY_BARS.cafealba` y reto `c_alba_1v1`), conservando todas las líneas de Maribel bajo `maribel`.
- [ ] **Revisar mesa de El Nou Pinet**: la mesa redonda de mosaico actual era temporal (funciona bien para jugar, pero no encaja con la estética real del bar); reasignarla a otro local/zona donde pegue o diseñar la mesa definitiva de **El Nou Pinet**.
- [x] **Revisión de guión, referencias cruzadas y compatibilidad**:
  - [x] **Desacoplar `characterId` de `barId`** (`getCharacterIdForBar` / `getRivalQuipKey`, `LEGACY_BAR_TO_CHAR`, `LEGACY_CHAR_TO_QUIP_KEY`, fallbacks de resultado/abandono/emociones).
  - [x] **Actualizar guiones y diálogos**: tour de Curtis, objetivo inicial, retos `STORY_CHALLENGES` (incluidos 2 vs 2), `ENCOUNTER_DIALOGS`, `FORFEIT_QUOTES` y `DAY_QUIPS`.
  - [x] **Migración y verificación de progresión**: `STORY_ORDER`, `discoveredPlaces`, `unlockedBars`, `beatenBars`, `basicTutorialDone`, desbloqueos `unlockBar` en `js/portraits.js` y selector de Modo Libre.

---

## Siguiente Release — Estrategia de Jugadores, Guías en la Carta y Refinamiento de Textos

### 1. Estrategia y estilo de juego propio por jugador (IA)

- [x] **Generalizar el evaluador táctico de IA**: extender el simulador de jugadas (`simulateTacticalCandidate` / `chooseTacticalShot` en `js/play3d.js`) para que todos los rivales (y compañeros en 2 vs 2) evalúen jugadas según un **perfil estratégico configurable** por `characterId`, en lugar de depender solo de parámetros de error (`spread`, `knockChance`).
- [x] **Perfiles / preferencias tácticas por personaje**:
  - **Arrimador / Preciso**: prioriza acercar al máximo su ficha al boliche y colocar escudos protectores.
  - **Despejador / Agresivo**: prioriza golpear y alejar (o sacar de la mesa) las fichas rivales cercanas al boliche.
  - **Estratega de boliche**: valora mover o arrastrar el boliche hacia zonas con mayor concentración de fichas propias (o alejarlo de agrupaciones rivales).
  - **Equilibrado / Adaptativo**: alterna entre arrime, despeje y juego de boliche según el marcador y las fichas restantes.
- [x] **Coherencia en 2 vs 2**: que `chooseBestDoublesAiSeat` y los turnos de pareja reflejen la estrategia individual de cada personaje en mesa.

### 2. Nivel de guías integrado en la Carta de cada local

- [x] **Asociar cada ítem de la carta a un `assistLevel`**: vincular cada consumición de `STORY_BARS[barId].menu` en `js/play3d.js` a un nivel de guía (`full`, `medium`, `short`, `expert`), mostrando de forma clara qué nivel de ayuda ofrece cada opción.
- [x] **Check de completado (`✓`) por ítem de la carta**: guardar en `storyProgress` qué ítems/niveles se han ganado en cada local y mostrar el indicador `✓` tanto en la tarjeta del mapa (`#sg-bar-detail`) como en el modal de carta (`#carta-modal`).
- [x] **Disponibilidad de niveles según la mesa/local**: permitir que cada bar defina qué niveles ofrece (sin obligar a tener todos los niveles menores; por ejemplo, locales avanzados sin guía completa y **El Nou Pinet** restringido únicamente a nivel `expert`).
- [x] **Restricción temporal por reto (`STORY_CHALLENGES`)**: cuando un reto activo exija un nivel de guía concreto (o un mínimo), deshabilitar temporalmente en la carta los ítems que no cumplan el requisito indicando brevemente el motivo.

### 3. Refinamiento menor de textos y diálogos

- [x] **Limpiar información irrelevante en la carta/ficha del local**: eliminar la dirección (`bar.address`) de la vista de detalle y carta del local en `selectMapBar` (`js/play3d.js`), dejando solo los datos útiles para jugar (horario, descripción, rival y carta).
- [x] **Naturalizar los textos de objetivo/misión**: revisar `getCurrentMapObjective()` en `js/play3d.js` para quitar paréntesis técnicos poco naturales (por ejemplo, pasar de `"Guille me espera en Bar El Racó (1 vs 1 · guía media)"` a `"Guille me espera en Bar El Racó"`), manteniendo únicamente la información útil como la hora de apertura si el local está cerrado.

---

## Fase 10 — Valoración: Personajes 3D (cubo cabeza + cubo cuerpo) por coherencia estilística

### Contexto actual en el proyecto

- El **mapa 3D** (`js/sg-map-3d.js`, función `rebuildNpcMeshes`) ya representa a los vecinos paseando por las calles con **geometría de dos cubos** (`BoxGeometry` para el cuerpo y `BoxGeometry` para la cabeza).
- La **partida** es 3D (`js/play3d.js`), pero los **retratos en diálogos, HUD, selector de equipos y editor de personaje** siguen siendo **SVG 2D** (`js/portraits.js`).

### Comparativa técnica y artística

| Aspecto                        | Mantener SVG 2D en UI + Cubos 3D en mapa                                                             | Cambiar todo a Personajes 3D (cubo cabeza + cubo cuerpo)                                                                                                                       |
| :----------------------------- | :--------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Coherencia visual**          | Media: estilo distinto entre el muñeco del mapa y su retrato en diálogos.                            | **Alta**: el mismo muñeco 3D del mapa protagoniza diálogos, HUD, cartas y editor.                                                                                              |
| **Expresividad emocional**     | Muy alta (`alegre`, `enfadado`, `burlon`, `sorprendido`, `pensativo`, `hablar`, labios y cejas SVG). | Baja si el cubo es de color liso; **alta si se proyecta una cara 2D (CanvasTexture)** en el frontal de la cabeza.                                                              |
| **Rendimiento en HUD**         | Ligero (SVG inline directo en el DOM).                                                               | Crear muchos `<canvas>` WebGL a la vez (4 en 2v2 + tarjetas + pins) satura contextos WebGL. Requiere **renderizado offscreen a imagen/sprite** o un único viewport compartido. |
| **Personalización y temática** | Ya implementada (`buildPlayerAvatarSVG`), pero no se ve reflejada en los muñecos 3D del mapa.        | Un único perfil (`pelo`, `piel`, `gafas`, `barba`, `camiseta/blusón de penya`, `pañuelo festivo`) alimenta mapa, mesa y diálogos.                                              |
| **Esfuerzo de migración**      | Nulo.                                                                                                | Medio: construir módulo `js/characters3d.js` + caché de retratos 3D para UI.                                                                                                   |

### Decisión recomendada: Cubos 3D con «cara pintada» (CanvasTexture) + caché de retratos

En lugar de cubos mudos sin rostro, la mejor vía si se apuesta por el estilo 3D es un **sistema unificado minimalista**:

1. **Geometría simple**:
   - **Cuerpo**: 1 cubo/prisma rectangular (`BoxGeometry`) con textura/color de camiseta, sudadera o **blusón/pañuelo de penya**.
   - **Cabeza**: 1 cubo ligeramente más ancho o cúbico (`BoxGeometry`) con material múltiple (color de pelo/piel en laterales y trasera, y **`CanvasTexture` expresiva en la cara frontal**).
   - **Accesorios opcionales mínimos** (1 caja extra como mucho): gorra, sombrero o moño, para reconocer siluetas desde lejos en el mapa.
2. **No perder las emociones de los diálogos**:
   - La `CanvasTexture` frontal dibuja ojos, cejas, gafas, barba y boca según la emoción (`reposo`, `alegre`, `enfadado`, `burlon`, `sorprendido`, `pensativo`, `hablar`) y gira ligeramente la cabeza en el retrato activo.
3. **Estrategia de rendimiento en DOM/HUD**:
   - Usar **un único `WebGLRenderer` offscreen pequeño** (p. ej. 160×160 px) para generar y cachear `dataURL` / `<img>` por `(personajeId, emoción)` para los avatares pequeños del HUD, tarjetas y pins, reservando el `<canvas>` 3D en vivo solo para el **editor de personaje** (y opcionalmente el diálogo principal si se quiere rotación en tiempo real).
4. **Paso intermedio de bajo riesgo (prototipo)**:
   - Empezar aplicándolo al **mapa 3D** (`sg-map-3d.js`) y a los **personajes de las Fiestas de San Gabriel** (o en un pequeño `preview-personajes-3d.html`), comprobando cómo leen las emociones antes de retirar `portraits.js`.

---

## Fase 11 — Mapa festivo y Penyas asignadas a zonas

### 1. Selector de historia / campaña: _Ruta de Bares_ vs _Fiestas de San Gabriel_

- Separar la definición de lugares, retos, diálogos y progresión por **capítulo/campaña** (`bars` vs `fiestas`) con guardado independiente en `localStorage` (compartiendo el perfil del jugador y el tutorial básico).
- Permitir cambiar de historia desde la pantalla de inicio o desde un selector en la barra superior del mapa.

### 2. Cambio del mapa al modo Fiestas de San Gabriel

- **De bares a Penyas**: en la historia de Fiestas, el mapa deja de mostrar pines de bares y muestra las **Penyas de San Gabriel** (con icono, color representativo de cada penya, blusón/pañuelo y estado de reto).
- **Ambiente festivo en `js/sg-map-3d.js`**:
  - Iluminación adaptada al ciclo festivo (tardeo, cena y verbena nocturna con farolillos/luces de colores sobre las zonas de las penyas).
  - Decoración ligera por zona de penya: carpa/toldo del color de la penya, mesas corridas, vallas o guirnaldas de banderines entre postes.

### 3. Penyas asignadas a zonas abiertas (parques, parkings, plazas)

- **Problema actual**: en `assets/san-gabriel-osm.json`, los bares apuntan mayoritariamente a un `buildingIndex` (edificio) o a un punto suelto `{ x, z }`. Una penya suele montarse en un **espacio abierto** (parque, parking, plaza o solar).
- **Soporte de zonas en datos y render 3D**:
  - Admitir un nuevo formato de asignación para lugares:
    - `zonePoly`: polígono `[[x1, z1], [x2, z2], ...]` (p. ej. un parque existente de `data.parks`, una plaza de `data.squares`, o un área custom dibujada sobre un parking/descampado).
    - Centroide automático para el pin, anclaje de NPCs y spawn de decoración festiva (carpa + suelo delimitado del color de la penya).
  - Resaltar visualmente toda la **zona/recinto** de la penya en el mapa 3D (borde luminoso o suelo tintado al pasar el ratón o al ser el objetivo actual), igual que hoy se resaltan los edificios de los bares.
- **Ampliación de `calibrar-mapa.html`**:
  - Añadir herramienta para **seleccionar directamente un parque/plaza existente** o **dibujar un polígono de zona** (clic a clic para delimitar parkings o solares) y asignarlo a una Penya.
  - Permitir alternar en el calibrador entre capa de **Bares** y capa de **Penyas (Fiestas)** para exportar sus datos sin mezclar campañas.

---

## Fase 12 — Nueva historia, personajes, mesas y objetivos de las Fiestas

### 1. Estructura narrativa y objetivos

- **Premisa**: llegan las **Fiestas de San Gabriel** y cada penya organiza su propio torneo de Petanca de Mesa en su recinto. El objetivo de la campaña es recorrer las penyas del barrio, superar sus pruebas (individuales, por parejas y rondas especiales) y ganar el **Trofeo / Pañuelo de Honor de las Fiestas**.
- **Claridad de objetivos**: mantener el sistema de objetivo activo en el bocadillo del jugador (esquina del mapa) + botón de enfoque al pin/zona correspondiente, combinando:
  - Retos principales por penya (1v1 y 2v2 entre peñistas).
  - Retos con **condiciones especiales de fiesta** (p. ej. partida nocturna con focos de verbena, mesa con más bebidas/tapas obstáculo en medio, o reto sin guía de trayectoria).
- **Reutilizar el sistema de franjas horarias** adaptado a fiestas:
  - _Mañana_ (almuerzo / despertà / parque), _Mediodía_ (paellas / tardeo), _Tarde-Noche_ (cena de sobaquillo / verbena).

### 2. Penyas, mesas y nuevos personajes (propuesta base para diseñar)

- **Zonas candidatas reales en el mapa de San Gabriel** (a calibrar en `calibrar-mapa.html`):
  - Parque / Plaza d'Enrique López Vidal.
  - Plaza de Menéndez Pelayo / Paco Botella.
  - Parkings y solares del barrio (junto al Barranco, zona de El Palmeral, entorno del colegio o paseo marítimo).
- **Mesas al aire libre de verbena**:
  - Tablón de madera con caballetes, mesa plegable de cátering/verbena con mantel de papel o hule festivo, o mesa de hormigón/ping-pong de parque (con físicas y fricción propias).
- **Personajes peñistas**:
  - 4–6 rivales nuevos (y cameos de personajes de la Ruta de Bares en modo peñista con su camiseta/pañuelo), cada uno con su personalidad, frases (`RIVAL_QUIPS`, `RIVAL_CALLOUTS`), consumición festiva (horchata, agua de Valencia, litrona, bocata/tapa, granizado) y diseño de cubos 3D (o retrato + cubo).

### 3. Pasos técnicos sugeridos para ejecutar esta hoja de ruta

1. **Refactor ligero previo**: extraer los datos de la campaña actual (`STORY_BARS`, `STORY_CHALLENGES`, `RIVAL_QUIPS`) a un módulo de datos (p. ej. `js/campaign-bars.js`) para que `js/play3d.js` no siga creciendo al añadir la campaña de Fiestas.
2. **Prototipo de personaje 3D de cubos**: crear el componente de personaje 3D (cuerpo + cabeza + `CanvasTexture` facial con emociones) y probarlo en `sg-map-3d.js` y en una vista de prueba.
3. **Soporte de zonas/polígonos en `calibrar-mapa.html` y `js/sg-map-3d.js`**: permitir dibujar/asignar parques y parkings como recintos de penya y renderizar su decoración festiva.
4. **Campaña de Fiestas de San Gabriel**: definir penyas, personajes, consumiciones, mesas de parque/verbena, objetivos y selector de historia.
