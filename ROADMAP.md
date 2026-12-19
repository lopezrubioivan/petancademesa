# Hoja de ruta y mejoras futuras — Petanca de Mesa

Ordenado por prioridad práctica y dependencias técnicas (primero física y controles base, luego ayudas/IA/progresión, después pulido visual, expansión de mapa/personajes y por último decisiones de arquitectura).

---

## Fase 1 — Ajustes rápidos de físicas y controles en mesa
*Cambios directos que mejoran la sensación de juego al instante y dejan la base lista para las ayudas de tiro.*

### 1. Guía visual y diálogo cuando hay empate de distancia al boliche
- **Problema actual**: Cuando dos fichas de jugadores contrarios quedan a prácticamente la misma distancia del boliche (`Math.abs(bestP - bestA) < 0.03` en `determineNextTurn` de `js/play3d.js`), el cambio de turno puede pasar desapercibido o resultar confuso.
- **Decisión cerrada**:
  - Mostrar **dos líneas punteadas desde el boliche** hacia ambas fichas empatadas + **anillos parpadeantes** sobre las 2 fichas.
  - Lanzar una **línea de diálogo clara del rival** (en modo bocadillo) explicando que, como hay dudas de cuál está más cerca, **se cambia el turno** al jugador contrario.

### 2. Ajuste de deslizamiento (`FRICTION`) y frenada realista (sin cola lenta)
- **Valores actuales** (en `BAR_CONFIGS` de `js/play3d.js` y `ADV_TABLES` de `js/adv-tutorial-data.js` — cuanto más cerca de `1.0`, más desliza):
  - `bendito`: `0.922` | `metal`: `0.914` | `girasol`: `0.904` | `raco`: `0.895` | `noupinet`: `0.858`
- **Ajuste de mesas**:
  - Bajar **El Bendito** al nivel actual de **El Girasol** (`0.904`, o ~`0.905` para seguir siendo la más deslizante de las mesas de bar).
  - Bajar **El Girasol** un poco por debajo de su valor actual (alrededor de `0.896–0.898`).
  - Actualizar tanto `js/play3d.js` como `js/adv-tutorial-data.js` y verificar que los tiros `"Resolver"` del tutorial avanzado en `girasol` siguen entrando bien.
- **Problema de física actual — "Cola lenta" poco realista**:
  - Ahora mismo la física usa rozamiento puramente exponencial (`d.vx *= Math.pow(FRICTION, dt)` con `MIN_SPEED = 0.006`). Eso provoca que, al final del recorrido, la ficha vaya perdiendo velocidad de forma asintótica y se quede arrastrándose muy despacio durante bastante tiempo, algo que **no ocurre en la realidad** (una ficha de madera sobre mesa seca desliza y se frena en seco, casi sin movimientos lentos).
- **Decisión cerrada (física)**:
  - Migrar a **rozamiento seco de Coulomb** (desaceleración constante `v = Math.max(0, v - dryDecel * dt)`) para que la ficha frene en seco sin la cola lenta asintótica.
  - **Recalibrar la IA y `"Resolver"`** (`predictSlide` / `v0`) y verificar que los pasos del tutorial avanzado en `girasol` siguen entrando tras ajustar `bendito` (~`0.904`) y `girasol` (~`0.896–0.898`).

### 3. Control de cámara ("mover la silla" manual) y vista 3D / Clásico
- **Problema actual**: Al mover la ficha lateralmente por la línea de saque (`camPanTarget = activeDisc.x * 0.9` en `js/play3d.js`), la cámara se desplaza sola y resulta incómodo.
- **Decisión cerrada**:
  - Quitar el seguimiento automático de la cámara al soltar la ficha (`camPanTarget = activeDisc.x * 0.9`).
  - Añadir un **botón «🪑» deslizable abajo al centro** del HUD para mover la silla (eje horizontal `camPanX`) manualmente.
  - Añadir un **toggle «🎥 3D / 🔝 Clásico»** en la esquina superior junto a Salir; en modo Clásico la cámara pasa a **vista cenital fija desde arriba** (sin órbita).

### 4. Movimiento de bebidas durante la partida
- **Decisión cerrada**:
  - La mecánica actual de arrastre del jugador por su borde de saque **se mantiene tal cual** (está correcta).
  - **Añadir explicación en el tutorial** para que el jugador descubra que puede recolocar su bebida para buscar mejores ángulos/rebotes.
  - **Permitir a la IA** recolocar ocasionalmente su propia bebida si le estorba en su línea de tiro.

---

## Fase 2 — Línea de proyección y ayudas de tiro
*Conviene hacerlo después del ajuste de `FRICTION` para calibrar bien la predicción de distancia.*

### 5. Mejora de la línea de proyección del tiro
- **Contraste**: Ajustar la paleta de `aimDashes` / `aimTip` en `js/play3d.js`, ya que el tono amarillo/ámbar pierde visibilidad en mesas claras (El Racó, El Bendito, Terraza Piedra). Valorar borde oscuro o doble trazo (oscuro + color).
- **Progresión suave sin saltos**: Hacer que el último segmento crezca de forma continua (escala/opacidad progresiva) en lugar de aparecer/desaparecer a saltos según `dist <= len`.
- **Indicador en la zona trasera de arrastre**: Añadir feedback visual en la parte posterior de la ficha (donde el dedo/ratón tira hacia atrás) para ver mejor dirección y fuerza sin que el dedo tape la vista.
- **Pistas de trayectoria según dificultad (decisión cerrada)**:
  - **Automático en Modo Historia** según la dificultad del bar: **El Girasol** muestra el **recorrido completo** (con `FRICTION` real, punto final aproximado y predicción de rebotes/carambolas); **El Racó** muestra guía media; **El Bendito** y **El Nou Pinet** mantienen la guía corta.
  - **Configurable en Modo Libre** para elegir nivel de asistencia/dificultad.

---

## Fase 3 — IA de Sercongo y desbloqueo de El Nou Pinet
*Cierra el arco de campaña actual y la experiencia contra el jefe final.*

### 6. Mejora de la IA de Sercongo (`noupinet`)
- **Problema detectado**: Tiende a intentar despejar fichas del rival incluso cuando **no están puntuando** o están lejos del boliche.
- **Comportamiento deseado**:
  - Priorizar **acercar** ficha propia cuando ya va ganando o cuando la ficha rival objetivo está alejada del boliche y despejarla no mejora la puntuación.
  - Solo elegir despeje (`knock`) cuando:
    1. La ficha rival esté puntuando (más cerca del boliche que nuestra mejor ficha), **o**
    2. Alejar esa ficha rival deje inmediatamente a una ficha propia como la siguiente más cercana (cambio real de marcador), **o**
    3. Permita una carambola/bloqueo que complique claramente el tiro del jugador.

### 7. Requisito del Tutorial Avanzado para jugar contra Sercongo
- **Acceso a El Nou Pinet**: Exigir haber completado entero el **Tutorial Avanzado** antes de enfrentarse a **Sercongo** en modo historia.
- **Diálogo de invitación emocionado**: Si se intenta retar sin haberlo completado, Sercongo lo pide entusiasmado (emoción `celebrar`/`alegre`):
  - Estilo: *«¡Este juego mola una montoná! Antes de echarnos la partida, déjame que te explique cómo puedes rebotar en las bebidas, mover el boliche y hacer carambolas… ¡ya verás qué pasada!»*, con botón directo al Tutorial Avanzado.
- **Navegación entre pasos y progreso guardado**:
  - Poder **cambiar libremente de paso** dentro del Tutorial Avanzado (selector o pestañas/indicadores `1..N`).
  - **Marcar visualmente qué pasos están completados** (`✓` verde en cada paso superado) y persistir el progreso en `localStorage`.

---

## Fase 4 — Pulido visual: sombras 3D, avatares y emociones
- **Revisar sombra de las fichas (`js/play3d.js`)**:
  - Se ve cortada/separada junto al borde de la ficha (probable efecto de `sun.shadow.normalBias = 0.015` sobre fichas finas de altura `0.12`, combinado con el `shadow.camera` ampliado para cubrir las patas de la mesa).
  - Ajustar `normalBias` / `bias` o usar una luz/shadow-caster dedicado o plano de sombra suave bajo las fichas para que la sombra nazca pegada al borde sin peter-panning.
- **Formas de boca por emoción**:
  - Sustituir/combinar la elipse actual de `.speaker-mouth` con trazos SVG dedicados por emoción (sonrisa curvada hacia arriba en `alegre`/`celebrar`/`guino`, comisuras hacia abajo en `triste`/`enfadado`, sonrisa asimétrica en `burlon`, boca en `o` en `sorprendido` y recta tensa/ondulada en `nervioso`), manteniendo la elipse animada para `hablar`.
- **Labios de Valeria («La Marquesa»)**:
  - Hacer que sus labios carmín cambien y se deformen junto con la boca según la emoción o al hablar.
- **Contraste de boca en Nico y Sercongo**:
  - Añadir un borde exterior color carne alrededor de la boca (o ampliar la zona de piel que la rodea) para que no pierda contraste sobre la barba oscura al cambiar de forma.
- **Retoque de Nico («Chicocalla»)**:
  - Añadir algo de canas en el pelo.
  - Hacer la barba un poco más canosa en la zona de la barbilla.

---

## Fase 5 — Mapa vivo y nuevos bares/rivales

### 8. Mejoras del mapa de San Gabriel (`play3d.html` / `js/play3d.js`)
- **Panel de detalles del bar como flotante cerrable**:
  - Quitar el panel lateral fijo (`story-map-sidebar` / `#sg-bar-detail`) para que el mapa ocupe casi toda la pantalla y mostrar los detalles como **tarjeta flotante con botón de cerrar (`×`)** al pulsar un pin.
  - **Actualizar el tour de Curtis (`WELCOME_TOUR_STEPS`)**: asegurar que al llegar a los pasos que señalan la ficha del bar / la carta (`#sg-bar-detail`, `#sg-bar-carta`), se abra automáticamente la tarjeta flotante para poder destacarla con el foco del tour (y cerrarla/limpiar estado al terminar o saltar el tour).
- **Pellizcar para hacer zoom (*pinch-to-zoom*)**:
  - Añadir soporte multitáctil de dos punteros en `#sg-map-wrap` además de la rueda y los botones `+` / `−`.
- **Dar vida al mapa**:
  - Añadir **personajes paseando por las calles** del mapa usando sus mini-avatares, soltando **frases aleatorias** en pequeños bocadillos (de forma ocasional o al tocarlos).
  - **Desplazamiento del jugador por el mapa**: al seleccionar un bar/destino, el icono/avatar del jugador **se desplaza por las calles** hasta llegar al lugar elegido.
  - **Encuentros callejeros**: al cruzarte con un vecino/rival por la calle durante el trayecto, puede saltar un breve diálogo interactivo (ver punto #11).
- **Descubrimiento progresivo de lugares en el mapa (decisión cerrada)**:
  - Al inicio **no aparecen todos los sitios visibles**, incluidos los **lugares de interés** (solo el punto de partida, El Girasol).
  - Los bares y lugares de interés se van **descubriendo al caminar** por el mapa o **por recomendación** de los rivales al ganar partidas (*"tendrías que pasarte por..."* / *"pregunta por..."*), apareciendo entonces en el mapa con marcador de "Nuevo".
- **Editor de mapa (`calibrar-mapa.html`)**:
  - Añadir un botón para **crear nuevos lugares** eligiendo el tipo (**bar/terraza**, **lugar de interés** o **zona/polígono**).
  - Al seleccionarlo en el mapa, permitir **editar sus características** (nombre, icono, descripción, dirección/horario, color o coordenadas/vértices) y exportar el JSON actualizado.

### 9. Sistema de horarios, paso del tiempo y botón de dormir
- **Reglas y horarios por bar/terraza**:
  - **El Girasol**: solo por la **mañana** (ej. `08:30–12:30`).
  - **El Nou Pinet**: solo a **mediodía** (ej. `12:30–16:30`).
  - **El Petanca** y **El Café del Alba**: solo por la **tarde/noche** (ej. `17:00–22:30`).
  - **El resto** (**El Racó**, **El Bendito**, **Dando Caña**): abiertos **todo el día** (ej. `08:30–22:30`).
  - **Cierre nocturno**: cuando se hace demasiado tarde (`> 22:30` / madrugada), **todas las terrazas cierran** y toca irse a dormir.
- **UI en el mapa**:
  - Mostrar la hora/franja actual en la barra superior junto al día y el saldo (`📅 Día 1 · 🕒 10:30 (Mañana) · 💶 15,00 €`).
  - En los pines/tarjetas del mapa, indicar si el bar está **Abierto** o **Cerrado (abre a las X)** según la hora.
  - Añadir un **botón en la esquina inferior del mapa** (`🌙 Irse a dormir / Pasar al día siguiente`) disponible en cualquier momento (y obligatorio si ya han cerrado todos los bares), manteniendo la animación de transición al amanecer.
- **Economía e ingresos diarios (decisión cerrada)**:
  - **Propina al ganar**: cuando paga el rival, el jugador se queda con una **propina/cambio** (permite ahorrar poco a poco para consumiciones caras, p. ej. de 20 €).
  - **Ingreso al dormir (`+3,00 €`)**: cobrar los `+3,00 €` diarios al pulsar dormir **si has jugado al menos 1 partida ese día** (o si estás sin saldo para ninguna consumición), evitando el spam infinito de dormir sin jugar pero sin impedir ahorrar.
- **Gestión del paso del tiempo (decisión cerrada)**:
  - Avance por **partida/práctica + botón manual de pasar horas (`⏩ Esperar`)** para llegar a la franja de bares concretos sin meter prisa en tiempo real mientras apuntas o lees diálogos.

### 10. Nuevos personajes rivales y mesas
- **Nueva rival (para El Café del Alba / Dando Caña / El Petanca)**:
  - **Perfil y personalidad**: mujer, algo obesa, rostro risueño y expresivo; verborreica, muy alegre y bromista.
  - **Aficiones**: fan del **true crime** y del **ganchillo** (mezclando referencias a ambos en sus diálogos: *"esto tiene más giro que un episodio de crímenes mientras remato un tapete de cadeneta"*).
  - **Integración**: retrato SVG animado en `js/portraits.js` + `preview-personajes.html`, con sus `RIVAL_QUIPS`, `RIVAL_CALLOUTS`, `FORFEIT_QUOTES` y `DAY_QUIPS`.
- **Mesa de playa + surfista en Playa San Gabriel (`🏖️ Playa San Gabriel`)**:
  - **Mesa / escenario**: mesa de chiringuito/playa (madera desgastada por el salitre o tabla de surf adaptada, con suelo de **arena** en lugar del suelo oscuro/césped) y posible física especial (algo de arena fina que frena más o brisa).
  - **Rival surfista**: personaje relajado y playero (pelo largo/mechón rubio por el sol, collar o neopreno/camiseta hawaiana), jerga de olas y marea (*"remando la ronda"*, *"menudo tubo"*), con bebida típica de chiringuito/playa.

### 11. Identidad del jugador y sistema de amistad con vecinos/rivales
- **Personalización en el Tour de Curtis (decisión cerrada)**:
  - En el paso 1 del tour, te pregunta por **tu nombre** (campo de texto editable) para que los personajes se dirijan a ti por él.
  - **Selector de aspecto SVG modular ligero**: elegir piel, peinado, color de pelo, gafas, barba/accesorio o pulsar **🎲 Aleatorio**; guardado en `localStorage` y usado como tu icono en el mapa.
- **Amistad por encuentros callejeros y ánimo en partida (decisión cerrada)**:
  - Al cruzarte con un vecino/rival mientras caminas por el mapa, **el paseo se pausa**, aparece un **diálogo con 2–4 respuestas** y al responder **sigues caminando hasta el bar**.
  - Las respuestas combinan opciones amigables/bordes y **preguntas tipo trivial sobre sus gustos** (ej. Sercongo preguntando por juegos de mesa / *Spiel des Jahres*, Curtis sobre libros, Valeria sobre etiqueta/vinos, etc.), subiendo o bajando la amistad con reacción de emoción en su retrato.
  - Cada personaje guarda su nivel de amistad en **3 estados**: **`Enemigo`**, **`Neutro`** y **`Amigo`**, modificando sus muletillas y expresiones (`enfadado`/`burlon`, normal, o `alegre`/`guino`) durante las partidas.

---

## Fase 6 — Arquitectura a medio plazo

### 12. Valoración técnica: ¿merece la pena migrar a React?
- **Contexto actual**: Web estática sin bundler (`play3d.html`, `js/play3d.js`, `js/portraits.js`, `js/drinks3d.js`, `js/adv-tutorial-data.js`, `css/portraits.css`) con Three.js + DOM directo, desplegable sin `npm build`.
- **Pros de migrar a React (con Vite)**: mejor organización de modales, cartas, HUD, mapa, modo libre y editor, con estado reactivo limpio.
- **Contras en este punto**:
  - El núcleo 3D/física/cámara (~6.500 líneas en `js/play3d.js`) seguiría siendo imperativo fuera del render de React (o exigiría reescribir a `@react-three/fiber`).
  - Añade `node_modules`, build step y riesgo de regresiones mientras quedan mecánicas clave por cerrar.
- **Recomendación**:
  - **No migrar a React todavía**: priorizar cerrar mecánicas, IA y nuevos bares haciendo **refactorización modular progresiva en ES Modules** (extraer `js/ai.js`, `js/story-ui.js`, `js/map-tour.js`, `js/tutorial.js` como ya se hizo con `js/portraits.js` y `js/drinks3d.js`).
  - Reevaluar React solo si en el futuro crece mucho la interfaz de gestión/tienda/multijugador o se empaqueta como app.
