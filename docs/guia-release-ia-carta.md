# Guía de Diseño y Plan de Actuación — Siguiente Release (IA Táctica, Guías en Carta y Textos)

Este documento recoge el diseño técnico y el plan por bloques para la siguiente release de **Petanca de Mesa 3D**, sirviendo como guía de implementación sobre `js/play3d.js` (y su futura modularización en `js/ai.js`).

---

## Objetivos de la Release

1. **IA con personalidad táctica, riesgo y progresión**: que cada rival juegue de forma reconocible según su estilo, valore el riesgo real de sus tiros y siga una curva de dificultad progresiva en la historia (dejando preparada la arquitectura para que los rivales mejoren con el tiempo o tras enfrentamientos repetidos).
2. **Niveles de guía integrados en la Carta**: vincular cada consumición de la carta a un `assistLevel`, mostrar checks de completado (`✓`), permitir mesas sin ayudas menores (ej. El Nou Pinet solo en `expert`) y deshabilitar temporalmente ítems cuando un reto exija un nivel concreto.
3. **Refinamiento de textos**: eliminar información irrelevante en la carta/ficha del local (dirección) y naturalizar los diálogos de misión/objetivo.

---

## Plan de Actuación por Bloques

### Bloque 1 — Refinamiento de textos y diálogos (rápido, bajo riesgo)

1. **Eliminar dirección en la ficha/carta del bar** (`selectMapBar` en `js/play3d.js`):
   - Retirar `📍 ${bar.address}` de `#sg-bar-detail`, dejando únicamente datos útiles para la partida (horario, descripción, estado del rival y carta).
2. **Naturalizar los textos de objetivo/misión** (`getCurrentMapObjective()` en `js/play3d.js`):
   - Quitar los paréntesis técnicos tipo `(${modeTag} · ${assist})` (ej. pasar de `"Guille me espera en Bar El Racó (1 vs 1 · guía media)"` a `"Guille me espera en Bar El Racó"`).
   - Mantener únicamente información útil cuando el local esté cerrado (ej. hora de apertura) o en invitaciones especiales.

---

### Bloque 2 — Guías en la Carta, checks y restricciones por mesa/reto

1. **Vincular cada ítem de `STORY_BARS[barId].menu` a un `assistLevel`**:
   - Añadir la propiedad `assistLevel` (`"full" | "medium" | "short" | "expert"`) a cada consumición del menú de cada local.
   - Mostrar una etiqueta discreta en el botón de la carta (`buildCartaButtons`) indicando el nivel de guía asociado.
   - Aclarar en `applyBarSelection` / inicio de partida que el `assistLevel` activo de la ronda proviene del ítem de carta seleccionado (salvo en tutoriales forzados).
2. **Persistencia y checks de completado (`✓`)**:
   - Añadir en `storyProgress` un registro por local, por ejemplo `completedMenuItems: { [barId]: string[] }` (con migración segura si no existe en partidas guardadas).
   - Al ganar una partida de historia con un ítem, guardar su `id` en `completedMenuItems[barId]` y renderizar el check `✓` tanto en `#sg-bar-detail` como en `#carta-modal`.
3. **Disponibilidad por mesa/local**:
   - Cada bar define libremente qué niveles ofrece en su `menu`.
   - Ejemplo de progresión en la ruta:
     - Locales iniciales (`elllaut`, `girasol`): ofrecen `full`, `medium`, `short`.
     - Locales intermedios (`raco`, `poriol`, `cafealba`, `bendito`): eliminan progresivamente `full` y abren `short` / `expert`.
     - **El Nou Pinet** (`noupinet`): solo ofrece ítems con `assistLevel: "expert"`.
4. **Restricción temporal por reto (`STORY_CHALLENGES`)**:
   - Si el `activeEvent` exige un `assistLevel` específico (o un nivel mínimo, p. ej. `minAssistLevel`), `buildCartaButtons` deshabilita temporalmente los ítems que no cumplan el requisito con un texto breve explicativo (ej. *"No disponible para este reto"*).

---

### Bloque 3 — Motor táctico de IA, riesgo y progresión

#### 3.1. Unificación del evaluador físico
* Sustituir la heurística ciega de `beginAIPrep` (`Math.random() < knockChance`) para que **todos los rivales** (y el compañero/rivales en 2 vs 2) usen un simulador táctico común basado en `simulateSercongoCandidate` + `chooseSercongoShot`.
* **Correcciones clave respecto al simulador actual**:
  1. **Incluir bebidas obstáculo** (`obstaclePos`, `playerObstaclePos`) como cuerpos estáticos en la simulación para evitar tiros que reboten contra un vaso.
  2. **Conteo real de puntos múltiples**: puntuar todas las fichas propias más cercanas que la mejor del rival, no solo `bestOpp - bestMy`.
  3. **Conciencia de reservas (`reserve.ai` / `reserve.player`)**: distinguir entre abrir ronda, responder con ventaja de fichas o jugar la última ficha.

#### 3.2. Perfiles estratégicos por `characterId`
Cada personaje tendrá un perfil táctico con pesos configurables en la evaluación de la jugada simulada:

| Parámetro | Qué valora en la simulación |
| :--- | :--- |
| `drawWeight` | Acercar al máximo una ficha al boliche y sumar punto múltiple. |
| `knockWeight` | Desplazar o sacar de la mesa las fichas rivales que puntúan. |
| `bolicheWeight` | Mover el boliche hacia zonas con mayor concentración de fichas propias (o alejarlo de agrupaciones rivales). |
| `shieldWeight` | Dejar la ficha entre la línea de tiro del jugador y el boliche (bloqueo). |
| `risk` (`0..1`) | Tolerancia a jugadas de alta varianza frente a jugadas seguras. |

#### 3.3. Modelo de riesgo en 2 fases (eficiente y realista)
Para evitar que el «riesgo» sea simplemente mala puntería, se evalúa **media vs. peor caso** usando la imprecisión real del personaje (`spread`, `speedJitter`):

1. **Fase 1 (determinista)**: se simulan los candidatos base sin ruido y se preseleccionan los **5–6 mejores**.
2. **Fase 2 (Monte Carlo ligero)**: sobre esos 5–6 candidatos se lanzan **3–4 simulaciones perturbadas** aplicando el `spread` y `speedJitter` del personaje.
   - Se obtiene `meanScore` (valor medio esperado) y `worstScore` (peor resultado entre las muestras, capturando caídas fuera de mesa o desvíos que regalan puntos).
   - Puntuación final:
     $$\text{Valor} = \text{risk} \cdot \text{meanScore} + (1 - \text{risk}) \cdot \text{worstScore}$$
3. **Riesgo contextual dinámico**:
   - Si el rival va perdiendo la ronda en su última ficha o el jugador está a punto de cerrar la partida, el `risk` efectivo sube temporalmente para evitar que un perfil conservador «regale» la partida sin intentar salvarla.

#### 3.4. Progresión de dificultad en `STORY_ORDER` y evolución futura
* **Curva progresiva en la historia**:
  * **Inicio** (`elllaut` Nico → `girasol` Curtis): `spread` más amplio, menor número de candidatos evaluados y perfil más predecible para facilitar el aprendizaje.
  * **Tramo medio** (`raco` Guille → `poriol` Maribel → `cafealba` Lorena): precisión media-alta y personalidades tácticas bien diferenciadas (Guille arrimador/conservador, Maribel juego de boliche/táctico, Lorena despejadora/arriesgada).
  * **Tramo final** (`bendito` Valeria → `noupinet` Sercongo → `playasangabriel` Kai): precisión alta, lectura de reservas y evaluación completa.
* **Puerta abierta a mejora dinámica de rivales (futuro)**:
  * Centralizar la lectura del perfil en un único punto: `getEffectiveAiProfile(characterId, context)`.
  * Por ahora devuelve el perfil base configurado para ese `characterId`, pero su firma ya recibirá `context` (`storyProgress`, número de partidas jugadas contra ese rival, día/capítulo) para poder escalar `spread`, `speedJitter` o `risk` en futuras actualizaciones sin tocar el motor de simulación.

---

### Bloque 4 — Verificación y ajuste fino

- [ ] **Compatibilidad de guardado**: verificar que partidas existentes sin `completedMenuItems` cargan sin errores y migran limpiamente.
- [ ] **Rendimiento en partida**: comprobar que la Fase 2 (Monte Carlo de 5–6 candidatos × 3–4 muestras) no introduce tirones en el turno de la IA ni en 2 vs 2.
- [ ] **Pruebas funcionales**:
  - Carta con checks `✓`, local solo-experto (`noupinet`) e ítems deshabilitados durante un reto con requisito de guía.
  - Simulación con bebidas en mesa (la IA esquiva o aprovecha rebotes sin suicidarse).
  - Diferencia perceptible entre un perfil conservador/arrimador, uno despejador y uno estratega de boliche.
  - Revisión visual de `#sg-bar-detail`, `#carta-modal` y objetivo del mapa sin direcciones ni paréntesis técnicos.
