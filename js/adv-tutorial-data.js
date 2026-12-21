const OBSTACLE_R = 1.05;
const TALL_NOSAUCER_R = 0.57;
const ESPRESSO_R = 0.76;
const CAN_R = 0.5;
const QUINTO_R = 0.34;
const TERCIO_R = 0.4;
const VERMUT_R = 0.54;
const TORTILLA_R = 1.15;

export const ADV_STEPS_STORAGE_KEY = "petanca3d_adv_tutorial_steps_v1";

export const ADV_TABLES = {
  girasol: {
    id: "girasol",
    size: 10.0,
    friction: 0.897,
    round: false,
    label: "🌻 El Girasol (10m · cuadrada)",
  },
  raco: {
    id: "raco",
    size: 9.2,
    friction: 0.895,
    round: false,
    label: "🍺 El Racó (9.2m · cuadrada)",
  },
  bendito: {
    id: "bendito",
    size: 9.75,
    friction: 0.905,
    round: false,
    label: "🍷 El Bendito (9.75m · muy deslizante)",
  },
  noupinet: {
    id: "noupinet",
    size: 10.6,
    friction: 0.858,
    round: true,
    label: "🐙 El Nou Pinet (10.6m · redonda mosaico)",
  },
};

export const ADV_DRINK_CATALOG = {
  solo: {
    id: "solo",
    label: "☕ Café solo",
    liquid: 0x2c1a10,
    foam: 0x8f5b38,
    radius: ESPRESSO_R,
  },
  cortado: {
    id: "cortado",
    label: "🥛 Cortado",
    liquid: 0x8b5a36,
    foam: 0xe8d4b8,
    radius: OBSTACLE_R,
  },
  tiempo: {
    id: "tiempo",
    label: "🧊 Café del tiempo",
    liquid: 0x3b2314,
    foam: 0xcfe7f0,
    radius: TALL_NOSAUCER_R,
  },
  leche: {
    id: "leche",
    label: "☕ Café con leche",
    liquid: 0xb68150,
    foam: 0xe8d4b8,
    radius: OBSTACLE_R,
  },
  lata: {
    id: "lata",
    label: "🥫 Lata de cerveza",
    liquid: 0xd99b26,
    foam: 0xf7f2e4,
    radius: CAN_R,
  },
  quinto: {
    id: "quinto",
    label: "🍺 Quinto",
    liquid: 0xd99b26,
    foam: 0xf7f2e4,
    radius: QUINTO_R,
  },
  tercio: {
    id: "tercio",
    label: "🍺 Tercio",
    liquid: 0xd99b26,
    foam: 0xf7f2e4,
    radius: TERCIO_R,
  },
  vermut: {
    id: "vermut",
    label: "🍷 Vermut",
    liquid: 0x7d2318,
    foam: 0xb8523b,
    radius: VERMUT_R,
  },
  tortilla: {
    id: "tortilla",
    label: "🥚 Pincho de tortilla",
    liquid: 0xe2b84b,
    foam: 0xf4dc8d,
    radius: TORTILLA_R,
  },
};

export const DEFAULT_ADV_STEPS = [
  {
    "id": "bebida",
    "title": "Jugar con lo que hay en la mesa",
    "html": "¡Bienvenido al nivel de terraza de verdad! Hay un secreto que no viene en el folleto básico: en la Petanca de Mesa <strong>todo lo que haya sobre la mesa forma parte del terreno de juego</strong>. Tazas, vasos, platos o latas valen como banda y <strong>rebotar en ellos está totalmente permitido</strong> sin penalización. Además, en partida real puedes <strong>arrastrar tu propia bebida</strong> por tu borde de saque para buscar mejores ángulos.<br><br>Aquí el muro negro te cierra el paso directo, así que desliza tu ficha a la izquierda y 👇 <strong>rebota en el cortado del fondo</strong> para colarte en la zona marcada.",
    "table": "girasol",
    "boliche": {
      "x": -1.55,
      "z": -2
    },
    "playerDiscs": [
      {
        "x": -0.26,
        "z": 0.55
      },
      {
        "x": 0.68,
        "z": -1.63
      }
    ],
    "aiDiscs": [
      {
        "x": -2.85,
        "z": 0.15
      },
      {
        "x": -2.07,
        "z": -0.14
      },
      {
        "x": -1.39,
        "z": 0.24
      },
      {
        "x": -3.26,
        "z": 0.95
      },
      {
        "x": -0.83,
        "z": -0.34
      },
      {
        "x": -0.25,
        "z": -1.06
      }
    ],
    "drinks": [
      {
        "itemId": "cortado",
        "x": -3.91,
        "z": -3.91
      },
      {
        "itemId": "cortado",
        "x": 3.91,
        "z": 3.91
      }
    ],
    "targetMarker": {
      "enabled": true,
      "x": -2.53,
      "z": -1.35,
      "r": 0.95
    },
    "rule": {
      "type": "bounce_drink_target",
      "minMove": 0.5,
      "successMsg": "¡TOCOTÓ! ¡Rebote de terraza impecable usando la consumición!",
      "retryMsg": "Desliza tu ficha a la izquierda, rebota en el cortado del fondo y ajusta la fuerza para entrar en el círculo."
    },
    "solution": {
      "enabled": true,
      "endRatio": -0.95,
      "midRatio": -0.43,
      "targetX": -4.12,
      "targetZ": 1.52,
      "speedScale": 1.83
    }
  },
  {
    "id": "vuelco",
    "title": "Mover el boliche (El vuelco)",
    "html": "¡Ojo al tablero! Vas perdiendo 0–3 porque el rival rodea el boliche, pero tienes dos fichas tuyas esperando al fondo. En esta mesa deslizante, ¡golpea fuerte el <strong>boliche</strong> recto hacia el fondo para llevártelo a tus fichas y darle la vuelta al marcador!<br><br>👇 <strong>Empuja el boliche hacia tus fichas del fondo</strong> (sin sacarlo de la mesa).",
    "table": "girasol",
    "boliche": {
      "x": 0,
      "z": 0.4
    },
    "playerDiscs": [
      {
        "x": 0,
        "z": -2.45
      },
      {
        "x": 0.55,
        "z": -2.75
      }
    ],
    "aiDiscs": [
      {
        "x": -0.78,
        "z": 0.35
      },
      {
        "x": 0.78,
        "z": 0.35
      },
      {
        "x": -0.68,
        "z": -0.25
      }
    ],
    "drinks": [],
    "targetMarker": {
      "enabled": false,
      "x": 0,
      "z": -1.5,
      "r": 0.95
    },
    "rule": {
      "type": "move_boliche",
      "minMove": 1,
      "successMsg": "¡TOCOTÓ! ¡Vuelco total al marcador moviendo el boliche!",
      "retryMsg": "¡Casi! Golpea el boliche recto y fuerte hacia tus fichas del fondo."
    },
    "solution": {
      "enabled": true,
      "endRatio": 0,
      "midRatio": 0,
      "targetX": 0,
      "targetZ": 1.5,
      "speedScale": 1.91
    }
  },
  {
    "id": "desvio",
    "title": "Romper el cerco con el boliche",
    "html": "¡Drama total en la mesa! Vas perdiendo <strong>0–6</strong>, el rival ha agotado todas sus fichas rodeando el boliche y a ti <strong>solo te queda tu última ficha</strong>. ¿Ronda perdida? ¡Ni hablar! Mira al fondo: tienes tus fichas blancas esperando detrás del muro negro. Si estampas un tiro potente directo al <strong>boliche</strong>, abrirás brecha apartando las negras y te llevarás el boliche hacia tus fichas del fondo.<br><br>👇 <strong>Golpea fuerte el boliche</strong> para espantar las negras, acercarlo a tus fichas del fondo y ganar la ronda.",
    "table": "girasol",
    "boliche": {
      "x": 0,
      "z": 0.2
    },
    "playerDiscs": [
      {
        "x": -0.04,
        "z": -2.71
      },
      {
        "x": -0.52,
        "z": -3.63
      },
      {
        "x": 1.61,
        "z": 2.11
      },
      {
        "x": -3.17,
        "z": 1.44
      },
      {
        "x": 0.59,
        "z": -3.38
      }
    ],
    "aiDiscs": [
      {
        "x": 0.43,
        "z": -0.25
      },
      {
        "x": -1.18,
        "z": 0.45
      },
      {
        "x": -0.43,
        "z": -0.25
      },
      {
        "x": 1.04,
        "z": 0.42
      },
      {
        "x": -1.26,
        "z": -0.24
      },
      {
        "x": 1.63,
        "z": 0.48
      }
    ],
    "drinks": [],
    "targetMarker": {
      "enabled": false,
      "x": -0.5,
      "z": 0.2,
      "r": 0.95
    },
    "rule": {
      "type": "move_boliche",
      "minMove": 0.9,
      "successMsg": "¡TOCOTÓ! ¡De perder 0–6 a llevarte la ronda con la última ficha!",
      "retryMsg": "¡Sin miedo! Golpea el boliche con fuerza hacia el fondo para abrir paso entre las negras y acercarlo a tus fichas más lejanas."
    },
    "solution": {
      "enabled": true,
      "endRatio": 0,
      "midRatio": 0,
      "targetX": 0.02,
      "targetZ": 1.5,
      "speedScale": 2.79
    }
  },
  {
    "id": "carambola",
    "title": "La carambola",
    "html": "La ficha negra está pegada justo detrás del boliche: si tiras de frente, ¡sacas el boliche y regalas 5 puntos! La única salida es <strong>golpear tu propia ficha de la derecha</strong> para lanzarla en carambola contra la negra y alejarla.<br><br>👇 <strong>Haz carambola</strong> usando tu ficha para apartar la del rival.",
    "table": "girasol",
    "boliche": {
      "x": 0,
      "z": 0
    },
    "playerDiscs": [
      {
        "x": 0.92,
        "z": -0.15
      },
      {
        "x": -3.61,
        "z": -1.68
      },
      {
        "x": -2.98,
        "z": 1.02
      },
      {
        "x": 1.2,
        "z": 1.82
      },
      {
        "x": -2.96,
        "z": -3.37
      }
    ],
    "aiDiscs": [
      {
        "x": -0.1,
        "z": -0.72,
        "isTarget": true
      },
      {
        "x": -1.31,
        "z": -0.17
      },
      {
        "x": -1,
        "z": 0.94
      },
      {
        "x": 0.55,
        "z": 1.21
      },
      {
        "x": -0.14,
        "z": 1.48
      },
      {
        "x": -0.79,
        "z": 1.75
      }
    ],
    "drinks": [],
    "targetMarker": {
      "enabled": false,
      "x": 0,
      "z": -0.5,
      "r": 0.95
    },
    "rule": {
      "type": "displace_ai",
      "minMove": 0.5,
      "successMsg": "¡TOCOTÓ! ¡Carambola de libro!",
      "retryMsg": "Golpea tu ficha de la derecha para empujar la ficha negra sin sacar el boliche."
    },
    "solution": {
      "enabled": true,
      "endRatio": 0.76,
      "midRatio": 0.35,
      "targetX": 2.21,
      "targetZ": 1.84,
      "speedScale": 1.74
    }
  },
  {
    "id": "carambola-doble",
    "title": "La carambola doble",
    "html": "¡El examen final de geometría de bar! Una cortina de fichas negras te tapa por completo la entrada directa, pero fíjate en la reacción en cadena que hay dibujada por la derecha: si golpeas a la <strong>ficha negra del extremo derecho</strong>, la estamparás contra <strong>tu blanca</strong> de detrás, y esta saldrá disparada contra la <strong>negra más cercana al boliche</strong>, apartándola a la vez que deja la tuya ganando el punto.<br><br>👇 <strong>Desata la carambola doble</strong> por la banda derecha con tu última ficha.",
    "table": "girasol",
    "boliche": {
      "x": -0.45,
      "z": 0.1
    },
    "playerDiscs": [
      {
        "x": 0.88,
        "z": -0.08
      },
      {
        "x": -1.83,
        "z": 2.2
      },
      {
        "x": -0.21,
        "z": 2.04
      },
      {
        "x": -2.54,
        "z": -0.74
      },
      {
        "x": 0.7,
        "z": 1.91
      }
    ],
    "aiDiscs": [
      {
        "x": -0.1,
        "z": -0.72,
        "isTarget": true
      },
      {
        "x": -0.08,
        "z": 1.01
      },
      {
        "x": 0.73,
        "z": 1.26
      },
      {
        "x": 1.72,
        "z": 0.85
      },
      {
        "x": -0.92,
        "z": 1.44
      },
      {
        "x": -1.74,
        "z": 0.83
      }
    ],
    "drinks": [],
    "targetMarker": {
      "enabled": false,
      "x": 0,
      "z": -0.5,
      "r": 0.95
    },
    "rule": {
      "type": "displace_ai",
      "minMove": 0.5,
      "successMsg": "¡TOCOTÓ SUPREMO! ¡Carambola doble a tres bandas para robar el punto!",
      "retryMsg": "Apunta desde el extremo derecho a la ficha negra de la derecha para que empuje a tu blanca contra la negra del boliche."
    },
    "solution": {
      "enabled": true,
      "endRatio": 0.92,
      "midRatio": 0.41,
      "targetX": 2.58,
      "targetZ": 2.07,
      "speedScale": 2.18
    }
  }
];

function round2(n, fallback = 0) {
  const v = Number(n);
  return Number.isFinite(v) ? Math.round(v * 100) / 100 : fallback;
}

export function normalizeAdvStep(raw, idx = 0) {
  const s = raw && typeof raw === "object" ? raw : {};
  const table = ADV_TABLES[s.table] ? s.table : "girasol";
  const boliche = {
    x: round2(s.boliche && s.boliche.x, 0),
    z: round2(s.boliche && s.boliche.z, 0),
  };
  const playerDiscs = Array.isArray(s.playerDiscs)
    ? s.playerDiscs
        .slice(0, 5)
        .map((d) => ({ x: round2(d && d.x, 0), z: round2(d && d.z, 0) }))
    : [];
  const aiDiscs = Array.isArray(s.aiDiscs)
    ? s.aiDiscs.slice(0, 6).map((d) => ({
        x: round2(d && d.x, 0),
        z: round2(d && d.z, 0),
        ...(d && d.isTarget ? { isTarget: true } : {}),
      }))
    : [];

  let drinks = [];
  if (Array.isArray(s.drinks)) {
    drinks = s.drinks
      .slice(0, 2)
      .filter((d) => d && ADV_DRINK_CATALOG[d.itemId])
      .map((d) => ({
        itemId: d.itemId,
        x: round2(d.x, -2.0),
        z: round2(d.z, 0),
      }));
  } else if (s.drink && s.drink.enabled && ADV_DRINK_CATALOG[s.drink.itemId]) {
    drinks = [
      {
        itemId: s.drink.itemId,
        x: round2(s.drink.x, -2.0),
        z: round2(s.drink.z, 0),
      },
    ];
  }

  const tm =
    s.targetMarker && typeof s.targetMarker === "object" ? s.targetMarker : {};
  const targetMarker = {
    enabled: Boolean(tm.enabled),
    x: round2(tm.x, 0),
    z: round2(tm.z, -0.5),
    r: Math.max(0.35, Math.min(2.5, round2(tm.r, 0.95))),
  };

  const allowedRules = [
    "closest",
    "move_boliche",
    "displace_ai",
    "target_marker",
    "bounce_drink_target",
  ];
  const rl = s.rule && typeof s.rule === "object" ? s.rule : {};
  const ruleType = allowedRules.includes(rl.type)
    ? rl.type
    : targetMarker.enabled
      ? drinks.length
        ? "bounce_drink_target"
        : "target_marker"
      : "closest";
  const rule = {
    type: ruleType,
    minMove: Math.max(0.1, round2(rl.minMove, 0.5)),
    successMsg:
      typeof rl.successMsg === "string" && rl.successMsg.trim()
        ? rl.successMsg.trim()
        : "¡TOCOTÓ! ¡Jugada superada!",
    retryMsg:
      typeof rl.retryMsg === "string" && rl.retryMsg.trim()
        ? rl.retryMsg.trim()
        : "¡Casi! Ajusta el ángulo o la fuerza y vuelve a intentarlo.",
  };

  const sol = s.solution && typeof s.solution === "object" ? s.solution : null;
  const solution = sol
    ? {
        enabled: sol.enabled !== false,
        endRatio: Math.max(-1, Math.min(1, round2(sol.endRatio, 0))),
        midRatio: Math.max(-1, Math.min(1, round2(sol.midRatio, 0))),
        targetX: round2(sol.targetX, 0),
        targetZ: round2(sol.targetZ, 0),
        speedScale: Math.max(0.2, Math.min(8.0, round2(sol.speedScale, 1.3))),
      }
    : {
        enabled: false,
        endRatio: 0,
        midRatio: 0,
        targetX: 0,
        targetZ: 0,
        speedScale: 1.3,
      };

  return {
    id:
      typeof s.id === "string" && s.id.trim() ? s.id.trim() : `paso-${idx + 1}`,
    title:
      typeof s.title === "string" && s.title.trim()
        ? s.title.trim()
        : `Paso avanzado ${idx + 1}`,
    html:
      typeof s.html === "string" && s.html.trim()
        ? s.html
        : "Observa la posición de las fichas y ejecuta el tiro para superar el reto.<br><br>👇 <strong>Lanza tu ficha</strong>.",
    table,
    boliche,
    playerDiscs,
    aiDiscs,
    drinks,
    targetMarker,
    rule,
    solution,
  };
}

export function cloneDefaultAdvSteps() {
  return JSON.parse(JSON.stringify(DEFAULT_ADV_STEPS)).map((s, i) =>
    normalizeAdvStep(s, i),
  );
}
