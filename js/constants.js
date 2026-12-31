// Shared pure constants (zero Three.js or DOM dependencies so standalone
// tools like editor-tutorial.html can import them without an importmap).

export const OBSTACLE_R = 1.05;
export const TALL_NOSAUCER_R = 0.57;
export const ESPRESSO_R = 0.76;
export const CAN_R = 0.5;
export const QUINTO_R = 0.34;
export const TERCIO_R = 0.4;
export const VERMUT_R = 0.54;
export const TORTILLA_R = 1.15;

export const BAR_CONFIGS = {
  girasol: {
    size: 10.0,
    friction: 0.897,
    round: false,
    label: "🌻 El Girasol",
  },
  raco: { size: 9.2, friction: 0.895, round: false, label: "🍺 El Racó" },
  bendito: {
    size: 9.75,
    friction: 0.905,
    round: false,
    label: "🍷 El Bendito",
  },
  noupinet: {
    size: 10.6,
    friction: 0.858,
    round: true,
    label: "🐙 El Nou Pinet",
  },
  cafealba: {
    size: 9.8,
    friction: 0.892,
    round: false,
    label: "☕ El Café del Alba",
  },
  elllaut: {
    size: 9.8,
    friction: 0.902,
    round: false,
    label: "🪕 El Llaut",
  },
  poriol: {
    size: 9.8,
    friction: 0.901,
    round: true,
    label: "🥐 El Poriol",
  },
  playasangabriel: {
    size: 10.2,
    friction: 0.874,
    round: false,
    label: "🏖️ Playa San Gabriel",
  },
  stone: {
    size: 10.8,
    friction: 0.896,
    round: false,
    label: "🪨 Terraza Piedra",
  },
  metal: {
    size: 9.2,
    friction: 0.914,
    round: false,
    label: "🪩 Aluminio de Bar",
  },
  wood: {
    size: 12.0,
    friction: 0.882,
    round: false,
    label: "🪵 Madera Rústica",
  },
  mosaic: {
    size: 10.6,
    friction: 0.858,
    round: true,
    label: "🎨 Mosaico Redonda",
  },
};
