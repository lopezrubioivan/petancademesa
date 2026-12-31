// Static campaign data for Ruta de Bares (extracted from js/play3d.js)

export const STORY_ORDER = [
  "elllaut",
  "girasol",
  "raco",
  "poriol",
  "cafealba",
  "bendito",
  "noupinet",
  "playasangabriel",
];

export const STORY_CHALLENGES = [
  {
    id: "c_elllaut_1v1",
    mode: "1v1",
    barId: "elllaut",
    assistLevel: "full",
    optional: true,
    title: "Partida en El Llaut (Opcional)",
    desc: "Nico te espera en El Llaut si quieres practicar o ficharlo antes para 2 vs 2.",
    requires: [],
    introDialog: {
      title: "¡Bienvenido a El Llaut!",
      emotion: "alegre",
      text: "«¡Buenas! Si quieres echar otra partida tranquila conmigo en El Llaut antes o después de retar a Curtis en El Girasol, aquí estoy.»",
    },
    outroWinDialog: {
      title: "¡Buen estreno!",
      emotion: "guiño",
      text: "«¡Oye, qué mano tienes! Aquí ya me has ganado. Pásate por <strong>Cafetería El Girasol</strong> si aún no has retado a <strong>Curtis</strong>.»",
    },
    outroLoseDialog: {
      title: "Por los pelos…",
      emotion: "sorprendido",
      text: "«¡Eh, que he ganado yo! Bueno, no te preocupes, pide otra consumición y echamos la revancha cuando quieras.»",
    },
  },
  {
    id: "c_girasol_1v1",
    mode: "1v1",
    barId: "girasol",
    assistLevel: "full",
    title: "Primera batalla en El Girasol",
    desc: "Curtis te espera en El Girasol para tu primera batalla de la historia.",
    requires: [],
    introDialog: {
      title: "¡Curtis te espera en El Girasol!",
      emotion: "alegre",
      text: "«¿Así que ya te ha enseñado Nico a tirar en El Llaut? Aquí en la mesa verde de El Girasol empieza la historia de verdad. ¡Veamos si tienes pulso de protagonista!»",
    },
    outroWinDialog: {
      title: "¡Menudo estreno, tronco!",
      emotion: "celebrar",
      text: "«¡Ostras, qué mano tienes! Me has ganado en mi propia mesa. Pásate por <strong>Bar El Racó</strong> para seguir subiendo el nivel… aunque allí ya no tendrás toda la guía.»",
    },
    outroLoseDialog: {
      title: "Victoria de fanzine",
      emotion: "alegre",
      text: "«¡Eso merece salir en un fanzine! Gracias por la ronda, pide otro café y echamos la revancha cuando quieras.»",
    },
  },
  {
    id: "c_raco_1v1",
    mode: "1v1",
    barId: "raco",
    assistLevel: "medium",
    title: "Mediodía en El Racó",
    desc: "Guille te reta en su mesa de madera.",
    requires: ["c_girasol_1v1"],
    introDialog: {
      title: "Guille te da la bienvenida",
      emotion: "hablar",
      text: "«Pasa, siéntate sin prisa. Curtis me ha dicho que vienes con buena mano de El Girasol. Aquí en la madera la guía es más corta, así que respira hondo y disfruta la partida.»",
    },
    outroWinDialog: {
      title: "¡Qué calma tienes!",
      emotion: "alegre",
      text: "«Me alegro mucho, de verdad; has leído la mesa con mucha cabeza. Pásate por <strong>El Poriol</strong> a conocer a <strong>Maribel</strong>; cuando la ganes, ya seremos bastantes para montar partidas <strong>2 vs 2</strong>. Y si quieres aire de mar, en <strong>Playa San Gabriel</strong> anda <strong>Kai</strong> (opcional).»",
    },
    outroLoseDialog: {
      title: "Buena partida igualmente",
      emotion: "pensativo",
      text: "«Has estado muy cerca, no te rayes por un par de milímetros. Tómate algo tranquilo y cuando te apetezca echamos otra.»",
    },
  },
  {
    id: "c_playa_1v1",
    mode: "1v1",
    barId: "playasangabriel",
    assistLevel: "short",
    optional: true,
    title: "Duelo en Playa San Gabriel (Opcional)",
    desc: "Kai te reta en su mesa plegable. Gánale para ficharlo como compañero en 2 vs 2.",
    requires: ["c_raco_1v1"],
    introDialog: {
      title: "Brisa y mesa plegable",
      emotion: "alegre",
      text: "«¡Ey, colega! Si me ganas aquí en la arena, me apunto contigo cuando montes alguna partida por parejas.»",
    },
    outroWinDialog: {
      title: "¡Fichado para el equipo!",
      emotion: "sorprendido",
      text: "«¡Qué jugadón! Cuenta conmigo como compañero cuando quieras montar un <strong>2 vs 2</strong> por el barrio.»",
    },
    outroLoseDialog: {
      title: "La ola fue mía",
      emotion: "celebrar",
      text: "«¡Buena remada, pero esta ronda la pagas tú! Vuelve cuando quieras.»",
    },
  },
  {
    id: "c_poriol_1v1",
    mode: "1v1",
    barId: "poriol",
    assistLevel: "medium",
    title: "Mañana en El Poriol",
    desc: "Gana a Maribel en su mesa de mármol antes de desbloquear los retos 2 vs 2.",
    requires: ["c_raco_1v1"],
    introDialog: {
      title: "Mesa de mármol y mucho salero",
      emotion: "hablar",
      text: "«¡Bienvenido, cielo! Aquí en El Poriol se desayuna fuerte y se echan buenas partidas, pero antes de montar quedadas <strong>2 vs 2</strong> tendrás que ganarme en esta mesa redonda de mármol.»",
    },
    outroWinDialog: {
      title: "¡Ya eres de los nuestros!",
      emotion: "celebrar",
      text: "«¡Olé tú! Ya nos conoces a Nico, a Curtis, a Guille y a mí, así que ya podemos montar retos <strong>2 vs 2</strong> aquí mismo. Además, pásate por <strong>El Café del Alba</strong> a ver si aguantas el carácter de <strong>Lorena</strong>.»",
    },
    outroLoseDialog: {
      title: "Esta ronda es mía",
      emotion: "guiño",
      text: "«¡Casi me pillas, cielo! Tómate otro cortado y vuelve a intentarlo.»",
    },
  },
  {
    id: "c_alba_1v1",
    mode: "1v1",
    barId: "cafealba",
    assistLevel: "short",
    title: "Noche en El Café del Alba",
    desc: "Lorena te reta entre jarras frías y música alta.",
    requires: ["c_poriol_1v1"],
    introDialog: {
      title: "A ver qué aguantas aquí",
      emotion: "burlon",
      text: "«¿Qué pasa, {player}? Si vienes buscando cafelitos suaves te has equivocado de garito. Aquí se tira con ganas… o con pulso, pero sin llorar. ¡Dale!»",
    },
    outroWinDialog: {
      title: "¡Ole ahí, con dos narices!",
      emotion: "alegre",
      text: "«Hostia, pues tienes buena mano y todo. Venga, si quieres más finura vete con <strong>Valeria</strong> a <strong>El Bendito</strong>, pero aquí ya tienes tu sitio en la barra.»",
    },
    outroLoseDialog: {
      title: "Te he barrido la mesa",
      emotion: "celebrar",
      text: "«¡Jajaja, te ha faltado chicha, guapo! Pide otro tercio y vuelve cuando te atrevas.»",
    },
  },
  {
    id: "c_bendito_1v1",
    mode: "1v1",
    barId: "bendito",
    assistLevel: "short",
    title: "Tarde en El Bendito",
    desc: "Valeria te espera en la mesa ultradeslizante.",
    requires: ["c_alba_1v1"],
    introDialog: {
      title: "Elegancia sobre la mesa",
      emotion: "guiño",
      text: "«Bienvenido a El Bendito, querido. Aquí la mesa es fenólica y no perdona un tirón de más: solo tendrás guía corta. Demuéstrame tu temple.»",
    },
    outroWinDialog: {
      title: "¡Brillante jugada!",
      emotion: "sorprendido",
      text: "«Has domado la mesa más rápida del barrio con una delicadeza exquisita. Ya estás listo para retar a <strong>Sercongo</strong> en <strong>El Nou Pinet</strong>… y además ya puedes contar conmigo para los retos <strong>2 vs 2</strong>.»",
    },
    outroLoseDialog: {
      title: "La sutileza gana",
      emotion: "alegre",
      text: "«Se te escapó por milímetros, cielo. Esta mesa exige mano de seda; vuelve cuando quieras.»",
    },
  },
  {
    id: "c_poriol_2v2",
    mode: "2v2",
    barId: "poriol",
    assistLevel: "medium",
    partnerBarId: "girasol",
    rival1BarId: "poriol",
    rival2BarId: "elllaut",
    fromMin: 8 * 60 + 30,
    toMin: 13 * 60,
    title: "Quedada 2 vs 2 en El Poriol",
    desc: "Primera partida por parejas: contra Maribel y Nico (08:30–13:00).",
    requires: ["c_poriol_1v1"],
    introDialog: {
      title: "Mañana de parejas en El Poriol",
      emotion: "alegre",
      text: "«¡Por fin montamos el primer <strong>2 vs 2</strong>! Elige a tu compañero y coordínate con él o cédele el turno cuando lo veas mejor colocado.»",
    },
    outroWinDialog: {
      title: "¡Menudo equipo!",
      emotion: "celebrar",
      text: "«¡Qué coordinación! Si ya habéis ganado a Valeria en El Bendito, os esperan nuevas quedadas <strong>2 vs 2</strong> en <strong>El Racó</strong> y en <strong>Playa San Gabriel</strong>.»",
    },
    outroLoseDialog: {
      title: "Nos llevamos la ronda",
      emotion: "guiño",
      text: "«¡Hoy el desayuno lo pagáis vosotros! Cuando queráis os damos la revancha.»",
    },
  },
  {
    id: "c_raco_2v2",
    mode: "2v2",
    barId: "raco",
    assistLevel: "medium",
    partnerBarId: "poriol",
    rival1BarId: "raco",
    rival2BarId: "bendito",
    fromMin: 12 * 60,
    toMin: 22 * 60 + 30,
    title: "Reto 2 vs 2 en Bar El Racó",
    desc: "Duelo en la plaza contra Guille y Valeria (12:00–22:30).",
    requires: ["c_bendito_1v1", "c_poriol_2v2"],
    introDialog: {
      title: "Duelo de parejas en la plaza",
      emotion: "hablar",
      text: "«Hoy jugamos con calma pero en serio: Valeria y yo hacemos pareja en la mesa de madera. ¡Disfrutemos una buena partida!»",
    },
    outroWinDialog: {
      title: "¡Qué compenetración!",
      emotion: "alegre",
      text: "«Da gusto veros jugar en equipo, enhorabuena. Ya solo os queda demostrarlo en la playa y contra los pesos pesados de El Nou Pinet.»",
    },
    outroLoseDialog: {
      title: "Buen intento en la plaza",
      emotion: "pensativo",
      text: "«Habéis peleado cada ficha con mucha clase. Tomad aire y volved cuando queráis revancha.»",
    },
  },
  {
    id: "c_playa_2v2",
    mode: "2v2",
    barId: "playasangabriel",
    assistLevel: "short",
    partnerBarId: "elllaut",
    rival1BarId: "playasangabriel",
    rival2BarId: "poriol",
    fromMin: 17 * 60,
    toMin: 22 * 60 + 30,
    title: "Torneo 2 vs 2 en Playa San Gabriel",
    desc: "Contra Kai y Maribel en la mesa plegable (17:00–22:30).",
    requires: ["c_bendito_1v1", "c_poriol_2v2"],
    introDialog: {
      title: "Duelo en la arena",
      emotion: "alegre",
      text: "«¡Bienvenidos a la playa! Hoy jugamos en la mesa plegable con borde metálico y <strong>guía corta</strong>. ¡Confía en tu pulso!»",
    },
    outroWinDialog: {
      title: "¡Reyes de la playa!",
      emotion: "sorprendido",
      text: "«¡Qué barbaridad, ganar con guía corta en la mesa de playa! Tenéis el respeto de todo San Gabriel.»",
    },
    outroLoseDialog: {
      title: "La brisa engaña",
      emotion: "celebrar",
      text: "«En la mesa de playa cualquier desvío pasa factura, ¿eh? ¡Volved cuando queráis revancha!»",
    },
  },
  {
    id: "c_noupinet_1v1",
    mode: "1v1",
    barId: "noupinet",
    assistLevel: "short",
    title: "Noche en El Nou Pinet",
    desc: "Sercongo te reta en la mesa redonda.",
    requires: ["c_bendito_1v1"],
    introDialog: {
      title: "¡A la mesa redonda!",
      emotion: "hablar",
      text: "«¡Hombre, ya era hora de verte por El Nou Pinet! Aquí la mesa es redonda y los rebotes en las bebidas mandan. ¡Vamos a ver qué tal apuntas!»",
    },
    outroWinDialog: {
      title: "¡Me has tumbado!",
      emotion: "enfadado",
      text: "«¡TOCOTÓ! ¡Me has ganado en mi propia mesa! Acabas de desbloquear el <strong>Modo Libre</strong>… pero ojo, que si ya ganaste el 2 vs 2 de El Poriol, <strong>Curtis y yo</strong> te esperamos aquí para el <strong>Gran Reto Final 2 vs 2</strong>.»",
    },
    outroLoseDialog: {
      title: "Aquí mando yo",
      emotion: "celebrar",
      text: "«¡Jajaja, ni con esas me tumbas en El Nou Pinet! Pide otra ronda y vuelve a intentarlo.»",
    },
  },
  {
    id: "c_final_noupinet_2v2",
    mode: "2v2",
    barId: "noupinet",
    assistLevel: "short",
    partnerBarId: "bendito",
    rival1BarId: "noupinet",
    rival2BarId: "girasol",
    fromMin: 18 * 60,
    toMin: 22 * 60 + 30,
    title: "Gran Final 2 vs 2: Sercongo y Curtis",
    desc: "El reto definitivo del barrio en El Nou Pinet contra Sercongo y Curtis (18:00–22:30).",
    requires: ["c_noupinet_1v1", "c_poriol_2v2"],
    introDialog: {
      title: "¡La Gran Final de San Gabriel!",
      emotion: "hablar",
      text: "«¡Hasta aquí habéis llegado! Curtis y yo nos juntamos en la mesa redonda de mosaico. Si nos ganáis a los dos, el barrio es vuestro (y desbloquearéis el modo <strong>Sin guía</strong> en las cartas).»",
    },
    outroWinDialog: {
      title: "🏆 ¡Leyendas de San Gabriel!",
      emotion: "sorprendido",
      text: "«¡No me lo creo… nos habéis barrido a Curtis y a mí en El Nou Pinet! Ya no queda nadie en el barrio que pueda toseros. ¡A disfrutar del Modo Libre y de la revancha cuando queráis!»",
    },
    outroLoseDialog: {
      title: "Veteranía al poder",
      emotion: "celebrar",
      text: "«¡Contra nosotros dos juntos hace falta algo más que puntería! Tomad aire y volved a retarnos.»",
    },
  },
];

export const STORY_BARS = {
  girasol: {
    icon: "🌻",
    name: "Cafetería El Girasol",
    address: "Barrio de San Gabriel, Alicante",
    lat: 38.3277736,
    lng: -0.515436,
    mapX: 25.7,
    mapY: 68.6,
    openFrom: 8 * 60 + 30,
    openTo: 12 * 60 + 30,
    scheduleLabel: "08:30–12:30 (Mañana)",
    characterId: "curtis",
    rival: "Curtis",
    rivalOrder: "tiempo",
    assistLevel: "full",
    stars: "★☆☆",
    quip: "«Esto tiene más tensión que un fanzine de ciencia ficción madrileño de los setenta.»",
    desc: "Sol, mesa verde y ritmo tranquilo. Curtis ya está hojeando un fanzine antes de que te sientes.",
    ai: {
      spread: 0.56,
      knockChance: 0.42,
      knockThreshold: 0.78,
      speedJitter: 0.11,
      prepScale: 1.15,
      wobbleAmp: 0.13,
    },
    menu: [
      {
        id: "solo",
        label: "☕ Café solo",
        price: 1.4,
        difficultyTier: 1,
        liquid: 0x2c1a10,
        foam: 0x8f5b38,
      },
      {
        id: "cortado",
        label: "🥛 Cortado",
        price: 1.5,
        difficultyTier: 2,
        liquid: 0x8b5a36,
        foam: 0xe8d4b8,
      },
      {
        id: "tiempo",
        label: "🧊 Café del tiempo",
        price: 1.8,
        difficultyTier: 3,
        liquid: 0x3b2314,
        foam: 0xcfe7f0,
      },
      {
        id: "vermut",
        label: "🍷 Vermut especial",
        price: 2.6,
        difficultyTier: 4,
        assistLevel: "expert",
        postStoryOnly: true,
        liquid: 0x7d2318,
        foam: 0xb8523b,
      },
    ],
  },
  raco: {
    icon: "🍺",
    name: "Bar El Racó",
    address: "C/ San Gabriel, 21 · 03008 Alicante",
    lat: 38.3272221,
    lng: -0.5119933,
    mapX: 60.9,
    mapY: 64.5,
    openFrom: 8 * 60 + 30,
    openTo: 22 * 60 + 30,
    scheduleLabel: "08:30–22:30 (Todo el día)",
    characterId: "guille",
    rival: "Guille",
    rivalOrder: "leche",
    assistLevel: "medium",
    stars: "★★☆",
    quip: "«Sin prisa. A veces el mejor tiro es el que se piensa respirando hondo.»",
    desc: "Mesa compacta de madera desgastada. Guille escucha más que habla, pero lee cada jugada con calma.",
    ai: {
      spread: 0.42,
      knockChance: 0.58,
      knockThreshold: 0.88,
      speedJitter: 0.085,
      prepScale: 0.92,
      wobbleAmp: 0.1,
    },
    menu: [
      {
        id: "solo",
        label: "☕ Café solo",
        price: 1.4,
        difficultyTier: 1,
        liquid: 0x2c1a10,
        foam: 0x8f5b38,
      },
      {
        id: "leche",
        label: "☕ Café con leche",
        price: 1.8,
        difficultyTier: 2,
        liquid: 0xb68150,
        foam: 0xe8d4b8,
      },
      {
        id: "lata",
        label: "🥫 Lata de cerveza",
        price: 2.2,
        difficultyTier: 3,
        liquid: 0xd99b26,
        foam: 0xf7f2e4,
      },
      {
        id: "vermut",
        label: "🍷 Vermut reserva",
        price: 2.6,
        difficultyTier: 4,
        assistLevel: "expert",
        postStoryOnly: true,
        liquid: 0x7d2318,
        foam: 0xb8523b,
      },
    ],
  },
  cafealba: {
    icon: "☕",
    name: "El Café del Alba",
    address: "C/ Armonía, 2 · 03008 Alicante",
    lat: 38.3298438,
    lng: -0.5155117,
    mapX: 26.0,
    mapY: 39.7,
    openFrom: 17 * 60,
    openTo: 22 * 60 + 30,
    scheduleLabel: "17:00–22:30 (Tarde/Noche)",
    characterId: "lorena",
    rival: "Lorena",
    rivalOrder: "tercio",
    assistLevel: "short",
    stars: "★★☆",
    quip: "«Pide algo frío y tira con ganas, que aquí no venimos a dormirnos.»",
    desc: "De alba solo le queda el nombre: música alta, jarras frías y Lorena repartiendo leña sobre la mesa de nogal.",
    ai: {
      spread: 0.36,
      knockChance: 0.66,
      knockThreshold: 0.92,
      speedJitter: 0.075,
      prepScale: 0.82,
      wobbleAmp: 0.08,
    },
    menu: [
      {
        id: "cortado",
        label: "🥛 Cortado",
        price: 1.5,
        difficultyTier: 1,
        liquid: 0x8b5a36,
        foam: 0xe8d4b8,
      },
      {
        id: "tercio",
        label: "🍺 Tercio frío",
        price: 2.4,
        difficultyTier: 2,
        liquid: 0xd99b26,
        foam: 0xf7f2e4,
      },
      {
        id: "vermut",
        label: "🍷 Vermut",
        price: 2.6,
        difficultyTier: 3,
        liquid: 0x7d2318,
        foam: 0xb8523b,
      },
      {
        id: "tortilla",
        label: "🥚 Pincho de tortilla",
        price: 2.4,
        difficultyTier: 4,
        assistLevel: "expert",
        postStoryOnly: true,
        liquid: 0xe2b84b,
        foam: 0xf4dc8d,
      },
    ],
  },
  dandocana: {
    icon: "🍻",
    name: "Dando Caña",
    address: "C/ de la Era, 11 · 03008 Alicante",
    lat: 38.3303742,
    lng: -0.5147849,
    mapX: 29.5,
    mapY: 30.3,
    openFrom: 8 * 60 + 30,
    openTo: 22 * 60 + 30,
    scheduleLabel: "08:30–22:30 (Todo el día)",
    comingSoon: true,
    stars: "★★★",
    desc: "Tostadas al amanecer y cenas entre estanterías de libros antiguos cuando cae la noche. Un rincón con mucho cuento.",
  },
  petanca: {
    icon: "🎯",
    name: "La Petanca",
    address: "Barrio de San Gabriel · 03008 Alicante",
    mapX: 64.7,
    mapY: 42.5,
    openFrom: 17 * 60,
    openTo: 22 * 60 + 30,
    scheduleLabel: "17:00–22:30 (Tarde/Noche)",
    comingSoon: true,
    stars: "★★★",
    desc: "Santuario de crápulas, viejas glorias y leyendas de barra. Si buscas una partida sin piedad, es aquí.",
  },
  lacafe: {
    icon: "☕",
    name: "La Cafe",
    address: "Urb. El Palmeral · 03008 Alicante",
    comingSoon: true,
    stars: "★★★",
    desc: "El coto privado de los señoritos del Palmeral… aunque medio barrio se cuela como si nada. Cambia de dueño cada dos por tres: quieren precios de saldo, servicio non-stop y cero forasteros.",
  },
  elllaut: {
    icon: "🪕",
    name: "El Llaut",
    address: "Barrio de San Gabriel · 03008 Alicante",
    openFrom: 8 * 60 + 30,
    openTo: 22 * 60 + 30,
    scheduleLabel: "08:30–22:30 (Todo el día)",
    characterId: "nico",
    rival: "Nico",
    rivalOrder: "solo",
    assistLevel: "full",
    stars: "★☆☆",
    quip: "«Tómate un café tranquilo, que aquí se viene a disfrutar.»",
    desc: "Elegancia discreta y manteles cuidados en pleno San Gabriel, con nombre de laúd y la mesa donde Nico da sus primeros pasos.",
    ai: {
      spread: 0.72,
      knockChance: 0.25,
      knockThreshold: 0.65,
      speedJitter: 0.14,
      prepScale: 1.68,
      wobbleAmp: 0.19,
    },
    menu: [
      {
        id: "solo",
        label: "☕ Café solo",
        price: 1.4,
        difficultyTier: 1,
        liquid: 0x2c1a10,
        foam: 0x8f5b38,
      },
      {
        id: "cortado",
        label: "🥛 Cortado",
        price: 1.5,
        difficultyTier: 2,
        liquid: 0x8b5a36,
        foam: 0xe8d4b8,
      },
      {
        id: "vermut",
        label: "🍸 Vermut",
        price: 2.2,
        difficultyTier: 3,
        liquid: 0x5c1812,
        foam: 0xc97b42,
      },
      {
        id: "agua",
        label: "💧 Botella de agua",
        price: 1.5,
        difficultyTier: 4,
        assistLevel: "expert",
        postStoryOnly: true,
        liquid: 0xbfe6f5,
        foam: 0xe6f7fc,
      },
    ],
  },
  tabernacastellana: {
    icon: "🍷",
    name: "La Taberna Castellana",
    address: "Barrio de San Gabriel · 03008 Alicante",
    comingSoon: true,
    stars: "★★★",
    desc: "Próximamente en San Gabriel: nueva mesa y rival por descubrir.",
  },
  poriol: {
    icon: "🥐",
    name: "El Poriol",
    address: "Barrio de San Gabriel · 03008 Alicante",
    openFrom: 8 * 60,
    openTo: 13 * 60,
    scheduleLabel: "08:00–13:00 (Mañana)",
    characterId: "maribel",
    rival: "Maribel",
    rivalOrder: "cortado",
    assistLevel: "medium",
    stars: "★★☆",
    quip: "«Siéntate, cielo, que mientras acabo este tapete te cuento un crimen real de los buenos.»",
    desc: "Olor a pan recién horneado desde primera hora y mesa circular de mármol blanco. El mejor sitio del barrio para desayunar fuerte.",
    ai: {
      spread: 0.4,
      knockChance: 0.62,
      knockThreshold: 0.9,
      speedJitter: 0.085,
      prepScale: 0.85,
      wobbleAmp: 0.09,
    },
    menu: [
      {
        id: "cortado",
        label: "🥛 Cortado",
        price: 1.5,
        difficultyTier: 1,
        liquid: 0x8b5a36,
        foam: 0xe8d4b8,
      },
      {
        id: "leche",
        label: "☕ Café con leche",
        price: 1.8,
        difficultyTier: 2,
        liquid: 0xb68150,
        foam: 0xe8d4b8,
      },
      {
        id: "tortilla",
        label: "🥚 Pincho de tortilla",
        price: 2.4,
        difficultyTier: 3,
        liquid: 0xe2b84b,
        foam: 0xf4dc8d,
      },
      {
        id: "vermut",
        label: "🍷 Vermut del alba",
        price: 2.6,
        difficultyTier: 4,
        assistLevel: "expert",
        postStoryOnly: true,
        liquid: 0x7d2318,
        foam: 0xb8523b,
      },
    ],
  },
  caero: {
    icon: "🎸",
    name: "Rincón Cañero",
    address: "Barrio de San Gabriel · 03008 Alicante",
    openFrom: 18 * 60,
    openTo: 23 * 60,
    scheduleLabel: "18:00–23:00 (Noche)",
    comingSoon: true,
    stars: "★★★",
    desc: "Vinilos en la pared, luces bajas y el cocinero afinando la guitarra entre comanda y comanda. Noche y rock de barrio.",
  },
  cheos: {
    icon: "🍔",
    name: "Cheos",
    address: "Barrio de San Gabriel · 03008 Alicante",
    comingSoon: true,
    stars: "★★★",
    desc: "Aguanta el tirón desde el primer café de la mañana hasta las hamburguesas y arroces del menú de mediodía.",
  },
  marinero: {
    icon: "⚓",
    name: "Mesón Marinero",
    address: "Barrio de San Gabriel · 03008 Alicante",
    comingSoon: true,
    stars: "★★★",
    desc: "Próximamente en San Gabriel: nueva mesa y rival por descubrir.",
  },
  delicious: {
    icon: "🍰",
    name: "Delancious",
    address: "Barrio de San Gabriel · 03008 Alicante",
    comingSoon: true,
    stars: "★★★",
    desc: "Próximamente en San Gabriel: nueva mesa y rival por descubrir.",
  },
  playasangabriel: {
    icon: "🏖️",
    name: "Playa San Gabriel",
    address: "Paseo Marítimo · 03008 Alicante",
    mapX: 86.2,
    mapY: 66.2,
    openFrom: 8 * 60 + 30,
    openTo: 22 * 60 + 30,
    scheduleLabel: "08:30–22:30 (Todo el día)",
    rival: "Kai",
    rivalOrder: "lata",
    assistLevel: "short",
    stars: "★★★",
    quip: "«Pasa, colega, rema esta ronda sobre la tabla que hoy hay buena marea.»",
    desc: "Chiringuito sobre arena de playa con tabla de surf adaptada y suave brisa marina.",
    ai: {
      spread: 0.28,
      knockChance: 0.72,
      knockThreshold: 0.95,
      speedJitter: 0.05,
      prepScale: 0.72,
      wobbleAmp: 0.07,
    },
    menu: [
      {
        id: "tiempo",
        label: "🧊 Café del tiempo",
        price: 1.9,
        difficultyTier: 1,
        liquid: 0x3b2314,
        foam: 0xcfe7f0,
      },
      {
        id: "lata",
        label: "🥫 Clara fresquita",
        price: 2.0,
        difficultyTier: 2,
        liquid: 0xe6c34c,
        foam: 0xfaf7eb,
      },
      {
        id: "tercio",
        label: "🍺 Tercio frío",
        price: 2.6,
        difficultyTier: 3,
        liquid: 0xd99b26,
        foam: 0xf7f2e4,
      },
      {
        id: "vermut",
        label: "🍷 Vermut marinero",
        price: 2.8,
        difficultyTier: 4,
        assistLevel: "expert",
        postStoryOnly: true,
        liquid: 0x7d2318,
        foam: 0xb8523b,
      },
    ],
  },
  noupinet: {
    icon: "🐙",
    name: "El Nou Pinet",
    address: "Barrio de San Gabriel · 03008 Alicante",
    mapX: 37.9,
    mapY: 72.4,
    openFrom: 12 * 60 + 30,
    openTo: 16 * 60 + 30,
    scheduleLabel: "12:30–16:30 (Mediodía)",
    rival: "Sercongo",
    rivalOrder: "tercio",
    assistLevel: "short",
    stars: "★★★",
    quip: "«¡Esto va a ser mejor que un Spiel des Jahres! ¡A ver quién domina el mosaico!»",
    ai: {
      spread: 0.24,
      knockChance: 0.78,
      knockThreshold: 1.0,
      speedJitter: 0.04,
      prepScale: 0.58,
      wobbleAmp: 0.05,
    },
    desc: "Mesa redonda de mosaico con relieve real de teselas. El reto contra el creador del juego.",
    menu: [
      {
        id: "quinto",
        label: "🍺 Quinto",
        price: 1.8,
        difficultyTier: 1,
        liquid: 0xd99b26,
        foam: 0xf7f2e4,
      },
      {
        id: "tercio",
        label: "🍺 Tercio",
        price: 2.4,
        difficultyTier: 2,
        liquid: 0xd99b26,
        foam: 0xf7f2e4,
      },
      {
        id: "tortilla",
        label: "🥚 Pincho de tortilla",
        price: 2.2,
        difficultyTier: 3,
        liquid: 0xe2b84b,
        foam: 0xf4dc8d,
      },
      {
        id: "vermut",
        label: "🍷 Vermut",
        price: 3.0,
        difficultyTier: 4,
        assistLevel: "expert",
        postStoryOnly: true,
        liquid: 0x7d2318,
        foam: 0xb8523b,
      },
    ],
  },
  bendito: {
    icon: "🍷",
    name: "El Bendito",
    address: "C/ Ramón Gómez Sempere, 7 · 03008 Alicante",
    lat: 38.3277235,
    lng: -0.5172091,
    mapX: 37.9,
    mapY: 24.7,
    openFrom: 8 * 60 + 30,
    openTo: 22 * 60 + 30,
    scheduleLabel: "08:30–22:30 (Todo el día)",
    characterId: "valeria",
    rival: "Valeria",
    rivalOrder: "vermut",
    assistLevel: "short",
    stars: "★★☆",
    quip: "«Querido, en esta mesa la fuerza bruta es una vulgaridad; aquí todo es cuestión de tacto y elegancia.»",
    desc: "Mesa fenólica fina de canto negro sobre césped artificial: la más deslizante de todo San Gabriel.",
    ai: {
      spread: 0.31,
      knockChance: 0.68,
      knockThreshold: 0.94,
      speedJitter: 0.055,
      prepScale: 0.75,
      wobbleAmp: 0.07,
    },
    menu: [
      {
        id: "solo",
        label: "☕ Café solo",
        price: 1.4,
        difficultyTier: 1,
        liquid: 0x2c1a10,
        foam: 0x8f5b38,
      },
      {
        id: "cortado",
        label: "🥛 Cortado",
        price: 1.5,
        difficultyTier: 2,
        liquid: 0x8b5a36,
        foam: 0xe8d4b8,
      },
      {
        id: "quinto",
        label: "🍺 Quinto",
        price: 1.8,
        difficultyTier: 3,
        liquid: 0xd99b26,
        foam: 0xf7f2e4,
      },
      {
        id: "vermut",
        label: "🍷 Vermut",
        price: 2.8,
        difficultyTier: 4,
        assistLevel: "expert",
        postStoryOnly: true,
        liquid: 0x7d2318,
        foam: 0xb8523b,
      },
    ],
  },
};

export const RIVAL_QUIPS = {
  girasol: {
    ai_good: [
      "¿Has visto? Qué bueno soy, es justo lo que quería hacer… Bueno, en realidad apuntaba al otro lado, pero la física a veces perdona.",
      "¡Toma ya! Un tiro magistral. Es irónico, lo digo porque ha sido pura suerte.",
    ],
    round_win_ai: [
      "¡He sumado! Perdón, no quería ponerme por delante, se me ha escapado la fuerza justa.",
      "Oye, pues he puntuado… seguro que en la siguiente ronda me remontas diez puntos seguidos.",
    ],
    round_win_player: [
      "Normal que sumes, ya estás mucho más preparado de lo que yo lo estaré nunca.",
      "Qué bien tiras… yo es que ni calculando el rozamiento acierto así.",
    ],
    round_tie: [
      "Empate a cero… o sea, que hemos tirado doce fichas para quedarnos exactamente igual. Técnicamente eficiente no es.",
    ],
    boliche_out: [
      "¡Uy, el boliche fuera! Son 5 puntos directos por reglamento, perdón si suena muy técnico.",
    ],
  },
  curtis: {
    ai_good: [
      "Un tiro digno de un relato pulp checoslovaco de 1954 que nadie tradujo, tronco.",
      "Pura balística retrofuturista, como en los tebeos de Bruguera que ya ni se encuentran.",
    ],
    round_win_ai: [
      "Me la apunto para mi próxima novela corta de ciencia ficción en Lavapiés.",
      "Como en las crónicas olvidadas de la Guerra de los Treinta Años, la posición manda.",
    ],
    round_win_player: [
      "Oye, qué pulso. Me recuerdas a un ilustrador underground de los ochenta que solo conocíamos cuatro.",
      "Chapeau. Te concedo la ronda como si firmaras un clásico de bolsillo.",
    ],
    round_tie: [
      "Tablas absolutas. Ni en un relato de Ray Bradbury habría un empate tan simétrico.",
    ],
    boliche_out: [
      "Sacar el boliche de la línea de saque son 5 puntos directos. Ley marcial de terraza.",
    ],
  },
  raco: {
    ai_good: [
      "A veces basta con soltar la mano sin pensarlo demasiado y dejar que la madera haga el resto.",
      "Qué bien ha corrido esa… la paciencia casi siempre acaba encontrando hueco.",
    ],
    round_win_ai: [
      "Esta ronda cae de mi lado, pero la has planteado muy bien.",
      "Poco a poco, sin ruido. Me gusta cómo se está quedando la partida.",
    ],
    round_win_player: [
      "Muy bien jugada, de verdad. Se nota cuando alguien lee la mesa con calma.",
      "Qué buen toque tienes. Merecida la ronda.",
    ],
    round_tie: [
      "Empate a cero. La mesa también sabe pedir una tregua de vez en cuando.",
    ],
    boliche_out: [
      "Se nos fue el boliche fuera… son 5 puntos directos por reglamento, qué le vamos a hacer.",
    ],
  },
  bendito: {
    ai_good: [
      "Sutileza pura, querido. En una superficie tan rápida basta con una caricia de seda.",
      "¿Lo ves? Sin esfuerzo ni estridencias. La clase también se nota deslizando madera.",
    ],
    round_win_ai: [
      "Una ronda impecable. En El Bendito siempre triunfa quien sabe contener el impulso.",
      "Delicado, preciso y definitivo. Brindemos por la geometría bien entendida.",
    ],
    round_win_player: [
      "Mmm… admito que ese toque ha tenido cierto encanto. Muy bien medido.",
      "Qué grata sorpresa. Pocos visitantes entienden tan pronto la delicadeza de esta mesa.",
    ],
    round_tie: [
      "Equilibrio absoluto. Una simetría casi estética, ¿no te parece?",
    ],
    boliche_out: [
      "El boliche al césped… qué falta de mesura. Son 5 puntos directos por reglamento.",
    ],
  },
  noupinet: {
    ai_good: [
      "¡TOCOTÓ! Toma ya, pura optimización matemática digna de Reiner Knizia.",
      "¡Brutal! Esto en un Spiel des Jahres se lleva el premio al mejor lanzamiento.",
    ],
    round_win_ai: [
      "¡Vamos!! ¡Eso es leer la mesa, qué subidón! ¡Tocotó!",
      "¡Suma y sigue! Como en los mejores eurogames de tablero, cada punto cuenta.",
    ],
    round_win_player: [
      "¡Aaargh, qué rabia! ¡Si había calculado el rebote perfecto, no me lo creo!",
      "¡Nooo! Me he precipitado por tirar tan rápido, ¡qué coraje me da!",
    ],
    round_tie: ["¡Empate a cero! ¡Qué tensión, esto parece la final de Essen!"],
    boliche_out: [
      "¡El boliche fuera! ¡5 puntazos directos de reglamento, esto es épico!",
    ],
  },
  maribel: {
    ai_good: [
      "¡Ay, qué puntería! Esto tiene más giro que un episodio de crímenes mientras remato un tapete de cadeneta.",
      "¡Uy, qué tiro más majo! Igual que cuando descubres al culpable en el minuto cuarenta del pódcast.",
    ],
    round_win_ai: [
      "¡Puntito para la menda! Voy a ir tejiendo otra vuelta mientras recoges tus fichas, cielo.",
      "¡Ay, perdona, pero es que la lana y el pulso hoy van solos!",
    ],
    round_win_player: [
      "¡Olé tú, {player}! Qué mano tienes, ni que hubieras visto mil documentales de estrategia.",
      "¡Madre mía, me has dejado con el ganchillo en el aire! Qué bien tirado.",
    ],
    round_tie: [
      "¡Empate a cero! Esto es más misterioso que una desaparición en un pueblo costero.",
    ],
    boliche_out: [
      "¡Hala, el boliche al suelo! Son 5 puntazos directos, vaya giro de guion.",
    ],
  },
  cafealba: {
    ai_good: [
      "¡Toma castañazo! Así se mete una ficha con fundamento, chaval.",
      "¡Joder qué fina me ha salido! Y eso que ni he apuntado dos veces.",
    ],
    round_win_ai: [
      "¡Pa' la saca! Hoy no me tose ni Dios en esta barra.",
      "¡Venga, a recoger! Que me se está calentando el tercio.",
    ],
    round_win_player: [
      "¡Hostia, qué tiro te has marcado, {player}! Me quito el sombrero.",
      "¡Cabrón, qué buena mano tienes! Venga, esta ronda te la compro.",
    ],
    round_tie: [
      "¡Empate a cero! Menuda pérdida de tiempo, tiramos otra vez y a correr.",
    ],
    boliche_out: [
      "¡A tomar viento el boliche! Son 5 puntos directos por bocazas.",
    ],
  },
  playasangabriel: {
    ai_good: [
      "¡Menudo tubo, colega! Eso ha entrado con la ola perfecta.",
      "Remando suave y a la cresta, {player}, así se juega en la orilla.",
    ],
    round_win_ai: [
      "¡Esta ola es mía! La marea viene a favor hoy en San Gabriel.",
      "Buen set, colega, pero la tabla manda en la playa.",
    ],
    round_win_player: [
      "¡Brutal, {player}! Has surfeado la tabla mejor que nadie hoy.",
      "¡Vaya wipeout me has metido! Respeto total a ese pulso.",
    ],
    round_tie: [
      "Mar en calma: empate a cero. Esperamos al siguiente set de olas.",
    ],
    boliche_out: [
      "¡Bomba! El boliche al agua: 5 puntos directos por reglamento de chiringuito.",
    ],
  },
};

export const RIVAL_CALLOUTS = {
  girasol: {
    turn_player_far:
      "Tu ficha quedó más lejos… <strong>te toca tirar</strong> (perdón por recordarlo).",
    turn_ai_far:
      "Me toca a mí porque estoy más lejos… aunque me da un poco de apuro.",
    draw_start:
      "<strong>Sorteo inicial:</strong> tira hacia el boliche a la vez que yo, sin presión.",
    player_start:
      "<strong>Tu turno:</strong> arrastra hacia atrás para lanzar cuando quieras.",
    ai_start: "Voy yo primero… a ver si no la mando al suelo.",
    tie: "¡Uy, están casi igual! Como hay dudas de cuál está más cerca, <strong>cambia el turno</strong>.",
    player_empty:
      "Te quedaste sin fichas… <strong>sigo tirando yo</strong>, a ver si no la lío.",
    ai_empty:
      "Me he quedado sin fichas ya… <strong>todo tuyo</strong>, seguro que sumas un montón.",
    ai_throw: "Allá va la mía… qué nervios.",
    ai_draw_cedes:
      "¡Uy, quedé más cerca! Pero me da apuro… <strong>te cedo el primer tiro</strong>. Recuperamos fichas.",
    ai_draw_starts:
      "Quedé más cerca… por una vez <strong>empiezo yo</strong>, perdón. Recuperamos fichas.",
    player_out_rival:
      "¡Uy, te la saqué de la mesa! Bueno, <strong>la recuperas en tu reserva</strong>. ",
    ai_out_rival:
      "¡Me la has sacado! Menos mal que por ataque rival <strong>la recupero</strong>. ",
    player_out_self:
      "¡Se te fue por el borde! <strong>Ficha eliminada</strong> por error propio. ",
    ai_out_self:
      "Me pasé de fuerza otra vez… <strong>ficha eliminada</strong> para mí. ",
    boliche_ai_out:
      "¡Ay no, saqué el boliche! Por reglamento <strong>te anotas 5 puntos</strong> directos.",
    boliche_player_out:
      "¡Sacaste el boliche! Perdón… creo que me anoto <strong>5 puntos directos</strong>.",
  },
  curtis: {
    turn_player_far:
      "Tu ficha queda más lejos: <strong>te toca lanzar</strong>, colega.",
    turn_ai_far:
      "Estoy más lejos del boliche; <strong>voy yo</strong>, a ver qué sale.",
    draw_start:
      "<strong>Sorteo inicial:</strong> tiremos a la vez, como en un duelo de tebeo antiguo.",
    player_start:
      "<strong>Tu turno:</strong> calcula bien la madera, que esto es más traicionero que un folletín pulp.",
    ai_start: "Abro yo la página. A ver cómo responde la mesa.",
    tie: "Ojo, están a la par… ante la duda de cuál queda más cerca, <strong>cambia el turno</strong>.",
    player_empty:
      "Te has quedado sin fichas, tronco… <strong>me toca rematar la ronda</strong>.",
    ai_empty:
      "Me he quedado sin fichas, tronco… <strong>todo tuyo</strong>, a ver cómo cierras el capítulo.",
    ai_throw: "Ahí va mi lanzamiento… ojo al efecto.",
    ai_draw_cedes:
      "Quedé más cerca, pero soy un caballero: <strong>te cedo el primer lanzamiento</strong>. Recogemos fichas.",
    ai_draw_starts:
      "Mi ficha quedó más cerca, así que <strong>abro yo la ronda</strong>. Recogemos fichas.",
    player_out_rival:
      "Te la expulsé de la mesa, colega: <strong>la recuperas en tu reserva</strong>. ",
    ai_out_rival:
      "Buen impacto, me la sacaste de la mesa… pero <strong>la recupero en mi reserva</strong>. ",
    player_out_self:
      "Te pasaste de fuerza, tronco: <strong>ficha eliminada</strong>. ",
    ai_out_self:
      "Mala lectura mía, se fue fuera: <strong>ficha eliminada</strong>. ",
    boliche_ai_out:
      "¡Desastre! Saqué el boliche de la línea de saque: <strong>5 puntos para ti</strong>.",
    boliche_player_out:
      "Sacaste el boliche, colega: ley de terraza, <strong>me anoto 5 puntos</strong>.",
  },
  raco: {
    turn_player_far:
      "Tu ficha queda un pelín más lejos: <strong>te toca a ti</strong>, sin prisa.",
    turn_ai_far: "Me toca a mí acercar… voy a intentar dejarla suave.",
    draw_start:
      "<strong>Sorteo inicial:</strong> lancemos a la vez y que decida la mesa.",
    player_start:
      "<strong>Tu turno:</strong> tómate tu tiempo para leer la madera.",
    ai_start: "Empiezo yo la ronda, a ver cómo está hoy el tablero.",
    tie: "Están prácticamente igual… por si acaso, <strong>cambiamos el turno</strong>.",
    player_empty:
      "Ya no te quedan fichas… <strong>intento cerrar yo la ronda</strong>.",
    ai_empty:
      "Me quedé sin fichas, <strong>todo tuyo</strong> para rematar tranquilo.",
    ai_throw: "Ahí va la mía, suavita…",
    ai_draw_cedes:
      "Quedé un poco más cerca, pero prefiero ver cómo abres tú: <strong>te cedo el primer tiro</strong>.",
    ai_draw_starts:
      "Quedé más cerca del boliche; <strong>abro yo la ronda</strong> si te parece bien.",
    player_out_rival:
      "Perdona, te la saqué de la mesa… pero por ataque rival <strong>la recuperas en tu reserva</strong>. ",
    ai_out_rival:
      "Buen golpe, la sacaste limpia… aunque <strong>la recupero en mi reserva</strong>. ",
    player_out_self:
      "Uy, se te escapó por el borde: <strong>ficha eliminada</strong>. ¡Ánimo con la siguiente! ",
    ai_out_self:
      "Calculé mal la fuerza y se me fue: <strong>ficha eliminada</strong> para mí. ",
    boliche_ai_out:
      "Vaya, saqué el boliche sin querer… <strong>5 puntos para ti</strong>.",
    boliche_player_out:
      "Se te fue el boliche fuera, qué pena… por norma son <strong>5 puntos para mí</strong>.",
  },
  bendito: {
    turn_player_far:
      "Tu ficha ha quedado más retirada: <strong>es tu turno</strong>, procura hacerlo con estilo.",
    turn_ai_far:
      "Me encuentro más lejos del boliche; <strong>permíteme este tiro</strong>.",
    draw_start:
      "<strong>Sorteo inicial:</strong> lancemos a la vez con suavidad; esta mesa no perdona las brusquedades.",
    player_start:
      "<strong>Tu turno:</strong> desliza con delicadeza, querido, que este tablero vuela.",
    ai_start: "Abro yo la ronda. Un gesto leve bastará.",
    tie: "Difícil decidir cuál está más próxima; ante la duda, <strong>alternamos el turno</strong>.",
    player_empty:
      "Te has quedado sin fichas… <strong>permíteme clausurar la ronda</strong>.",
    ai_empty:
      "He agotado mis fichas… <strong>la mesa es toda tuya</strong>, veamos tu compostura.",
    ai_throw: "Con suavidad y temple… allá va.",
    ai_draw_cedes:
      "He quedado más cerca, pero la cortesía obliga: <strong>te cedo el primer lanzamiento</strong>.",
    ai_draw_starts:
      "Mi ficha ha quedado más próxima; <strong>tendré el placer de abrir la ronda</strong>.",
    player_out_rival:
      "Oh, te he desplazado al césped… por fortuna para ti, <strong>recuperas la ficha en tu reserva</strong>. ",
    ai_out_rival:
      "Un despeje audaz, sí… aunque por reglamento <strong>la ficha regresa a mi reserva</strong>. ",
    player_out_self:
      "Demasiado ímpetu para una mesa tan fina: <strong>ficha eliminada</strong>. ",
    ai_out_self:
      "Imperdonable… calculé una pizca de más y aquí nada frena: <strong>ficha eliminada</strong>. ",
    boliche_ai_out:
      "Qué desliz tan poco elegante por mi parte… saqué el boliche: <strong>5 puntos para ti</strong>.",
    boliche_player_out:
      "Has enviado el boliche al césped, querido: <strong>5 puntos directos a mi favor</strong>.",
  },
  noupinet: {
    turn_player_far:
      "¡Venga, <strong>te toca tirar</strong>! Estás más lejos, ¡dale caña!",
    turn_ai_far: "¡Voy yo! Estoy más lejos, ¡mira qué jugada voy a hacer!",
    draw_start:
      "<strong>¡Sorteo inicial!</strong> ¡Tira ya hacia el boliche a la vez que yo, qué emoción!",
    player_start: "<strong>¡Tu turno!</strong> ¡Vamos a ver ese pulso!",
    ai_start: "¡Empiezo yo! ¡Sin pensar demasiado, puro instinto!",
    tie: "¡Están pegadas a la misma distancia! Como hay dudas, <strong>cambia el turno</strong>.",
    player_empty:
      "¡Sin fichas! <strong>Me toca rematar</strong>, ¡voy a por todas!",
    ai_empty: "¡Me quedé sin fichas! <strong>Todo tuyo</strong>, ¡qué nervios!",
    ai_throw: "¡Allá voy! ¡Fuerza justa y ángulo directo!",
    ai_draw_cedes:
      "¡Quedé más cerca! Pero oye, <strong>te cedo el primer tiro</strong>, ¡a jugar!",
    ai_draw_starts: "¡Más cerca! <strong>Abro yo la ronda</strong>, ¡Tocotó!",
    player_out_rival:
      "¡Te la saqué! Pero ojo, <strong>la recuperas en tu reserva</strong>. ",
    ai_out_rival:
      "¡Me la sacaste! ¡Qué golpe! Bueno, <strong>la recupero en mi reserva</strong>. ",
    player_out_self:
      "¡Te pasaste de fuerza! <strong>Ficha eliminada</strong>. ",
    ai_out_self:
      "¡Me cago en la leche, me pasé! <strong>Ficha eliminada</strong>, ¡qué rabia! ",
    boliche_ai_out:
      "¡NOOO, saqué el boliche! ¡Qué fallo! <strong>5 puntos para ti</strong>.",
    boliche_player_out:
      "¡Sacaste el boliche! ¡<strong>5 puntos directos</strong> para mí!",
  },
  maribel: {
    turn_player_far:
      "Estás más lejos, {player}: <strong>te toca lanzar</strong>, ¡suelta el punto!",
    turn_ai_far:
      "Uy, que estoy más lejos del boliche… <strong>voy yo</strong> mientras cuento puntos de cadeneta.",
    draw_start:
      "<strong>Sorteo inicial:</strong> lancemos a la vez, que esto promete más que un especial de crímenes.",
    player_start:
      "<strong>Tu turno, {player}:</strong> apunta con calma, que no hay prisa.",
    ai_start: "Empiezo yo la vuelta… ¡verás tú qué risa si me paso!",
    tie: "¡Están igualitas! Como hay dudas de cuál está más cerca, <strong>cambia el turno</strong>.",
    player_empty:
      "Te quedaste sin fichas, cielo… <strong>remato yo la ronda</strong>.",
    ai_empty:
      "¡Me quedé sin fichas! <strong>Toda la mesa para ti</strong>, ¡dale caña!",
    ai_throw: "Allá va… ¡como quien remata un ovillo!",
    ai_draw_cedes:
      "¡Uy, quedé más cerca! Pero soy muy apañada y <strong>te cedo el primer tiro</strong>.",
    ai_draw_starts:
      "Quedé más cerca, así que <strong>abro yo</strong> mientras sigo con la labor.",
    player_out_rival:
      "¡Ay, te la saqué sin querer! Bueno, <strong>la recuperas en tu reserva</strong>. ",
    ai_out_rival:
      "¡Me la sacaste! Qué golpe de efecto, pero <strong>la recupero</strong>. ",
    player_out_self:
      "¡Te pasaste de fuerza, cielo! <strong>Ficha eliminada</strong>. ",
    ai_out_self:
      "¡Ay, qué despiste, por mirar el ovillo! <strong>Ficha eliminada</strong> para mí. ",
    boliche_ai_out:
      "¡Madre mía, tiré el boliche! <strong>5 puntos para ti</strong> por reglamento.",
    boliche_player_out:
      "¡Tiraste el boliche! Menudo crimen de ronda: <strong>5 puntos para mí</strong>.",
  },
  cafealba: {
    turn_player_far:
      "Vas por detrás, {player}: <strong>te toca a ti</strong>, ¡dale caña!",
    turn_ai_far:
      "Estoy más lejos del boliche… <strong>apártate que voy</strong>.",
    draw_start:
      "<strong>Sorteo inicial:</strong> tiramos a la vez y a ver quién manda aquí.",
    player_start:
      "<strong>Tu turno, {player}:</strong> sin miedo, que la mesa no muerde.",
    ai_start: "Abro yo la ronda, ¡ojo al dato!",
    tie: "¡Están pegadas! Como no está claro, <strong>cambia el turno</strong>.",
    player_empty:
      "Te has quedado seco, guapo… <strong>remato yo la ronda</strong>.",
    ai_empty: "Me quedé sin fichas… <strong>haz lo que puedas</strong>.",
    ai_throw: "¡Ahí va esa, sin contemplaciones!",
    ai_draw_cedes:
      "He quedado más cerca, pero venga, <strong>te cedo el primer tiro</strong> para que no llores.",
    ai_draw_starts: "Más cerca yo: <strong>abro la ronda</strong> y punto.",
    player_out_rival:
      "¡Ala, a la calle! Menos mal que por golpe mío <strong>la recuperas</strong>. ",
    ai_out_rival:
      "¡Oye, qué bestia! Me la sacaste, pero <strong>la recupero</strong>. ",
    player_out_self:
      "¡Te pasaste tres pueblos! <strong>Ficha eliminada</strong>. ",
    ai_out_self:
      "¡Mierda, me pasé de rosca! <strong>Ficha eliminada</strong> para mí. ",
    boliche_ai_out:
      "¡Joder, saqué el boliche! <strong>5 puntos para ti</strong> por paquete.",
    boliche_player_out:
      "¡Sacaste el boliche! Gracias majo, <strong>5 puntos pa' mí</strong>.",
  },
  playasangabriel: {
    turn_player_far:
      "Tu ficha va detrás en la ola, {player}: <strong>te toca remar</strong>.",
    turn_ai_far:
      "Estoy más lejos del boliche; <strong>me toca remar esta</strong>.",
    draw_start:
      "<strong>Sorteo inicial:</strong> salimos juntos hacia el pico del boliche.",
    player_start:
      "<strong>Tu turno, {player}:</strong> siente la brisa y suelta suave.",
    ai_start: "Abro la serie yo, a ver cómo corre la tabla hoy.",
    tie: "Empate en la orilla: como hay dudas de cuál está más cerca, <strong>cambia el turno</strong>.",
    player_empty: "Sin fichas, colega… <strong>cierro yo el set</strong>.",
    ai_empty: "Me quedé sin fichas… <strong>toda la playa para ti</strong>.",
    ai_throw: "Remando suave… allá va.",
    ai_draw_cedes:
      "Quedé más cerca, pero buen rollo: <strong>te cedo la primera ola</strong>.",
    ai_draw_starts:
      "Quedé en el pico, así que <strong>abro yo el set</strong>.",
    player_out_rival:
      "¡Al agua con esa! Tranqui, <strong>la recuperas en tu reserva</strong>. ",
    ai_out_rival:
      "¡Buen golpe! Al agua la mía, pero <strong>vuelve a mi reserva</strong>. ",
    player_out_self:
      "¡Te pasaste de la tabla! <strong>Ficha eliminada</strong>. ",
    ai_out_self: "Me llevó la corriente… <strong>ficha eliminada</strong>. ",
    boliche_ai_out:
      "¡Wipeout total! Saqué el boliche: <strong>5 puntos para ti</strong>.",
    boliche_player_out:
      "Sacaste el boliche de la tabla: <strong>5 puntos para mí</strong>.",
  },
};

export const LEGACY_CHAR_TO_QUIP_KEY = {
  nico: "girasol",
  curtis: "curtis",
  guille: "raco",
  valeria: "bendito",
  sercongo: "noupinet",
  maribel: "maribel",
  lorena: "cafealba",
  kai: "playasangabriel",
};

export const DAY_QUIPS = [
  // Nico (El Llaut) — cliente habitual tranquilo
  {
    barId: "elllaut",
    text: "<strong>Nico:</strong> «¡Buenos días! Ya me he pedido un café solo en la terraza de El Llaut… por si te animas a echar una.»",
  },
  {
    barId: "elllaut",
    text: "<strong>Nico:</strong> «Qué bien sienta el solecito de la mañana. Hoy me toca practicar el arrime en El Llaut, sin presión.»",
  },
  {
    barId: "elllaut",
    text: "<strong>Nico:</strong> «Me he pasado pronto por El Llaut antes de que se llene la mesa. ¡A ver si hoy te doy algo más de guerra!»",
  },
  // Curtis (El Girasol) — lector de fanzines y ciencia ficción
  {
    barId: "girasol",
    text: "<strong>Curtis:</strong> «Otro día en San Gabriel, colega. Ya tengo mi mesa verde en El Girasol, un fanzine nuevo y ganas de tirar.»",
  },
  {
    barId: "girasol",
    text: "<strong>Curtis:</strong> «Buenos días. Hoy la mañana huele a café del tiempo y a relato pulp de los setenta. ¿Nos vemos en El Girasol?»",
  },
  {
    barId: "girasol",
    text: "<strong>Curtis:</strong> «Me he cogido sitio al sol en El Girasol antes de que apriete el mediodía. Tráete buen pulso, protagonista.»",
  },
  // Guille (El Racó) — tranquilo y reflexivo
  {
    barId: "raco",
    text: "<strong>Guille:</strong> «Buenos días. Hoy la plaza frente a El Racó está tranquilísima, ideal para pensar cada ficha con calma.»",
  },
  {
    barId: "raco",
    text: "<strong>Guille:</strong> «Ya estoy tomando mi café con leche en la mesa de madera de El Racó. Cuando quieras echamos una sin prisas.»",
  },
  {
    barId: "raco",
    text: "<strong>Guille:</strong> «Otro día más por el barrio. He dejado sitio en la barra de El Racó por si te apetece una partida serena.»",
  },
  // Maribel (El Poriol) — true crime, ganchillo y desayunos
  {
    barId: "poriol",
    text: "<strong>Maribel:</strong> «¡Buenos días, cielo! Ya estoy en El Poriol con ovillo nuevo y un pódcast de misterio buenísimo. ¡Pásate!»",
  },
  {
    barId: "poriol",
    text: "<strong>Maribel:</strong> «Qué olor a pan recién hecho hay hoy en El Poriol… me he pedido ya el cortado y te guardo silla frente al mármol.»",
  },
  {
    barId: "poriol",
    text: "<strong>Maribel:</strong> «¡Arriba ese ánimo! Hoy termino el tapete antes de comer, pero para una partida contigo siempre saco hueco.»",
  },
  // Lorena (El Café del Alba) — rock y carácter
  {
    barId: "cafealba",
    text: "<strong>Lorena:</strong> «¡Buenos días! En cuanto llegue la tarde me planto en El Café del Alba a pedir un tercio frío y repartir leña.»",
  },
  {
    barId: "cafealba",
    text: "<strong>Lorena:</strong> «¿Ya en pie? Hoy tengo el brazo fino y ganas de despejar fichas en la mesa de nogal. ¡Luego nos vemos!»",
  },
  {
    barId: "cafealba",
    text: "<strong>Lorena:</strong> «Otro día por San Gabriel. A las cinco en punto estoy en la barra de El Café del Alba esperando revancha.»",
  },
  // Valeria (El Bendito) — elegancia y precisión
  {
    barId: "bendito",
    text: "<strong>Valeria:</strong> «Un nuevo día en el barrio, querido. Ya me he acomodado en mi rincón favorito de El Bendito esperando buen juego.»",
  },
  {
    barId: "bendito",
    text: "<strong>Valeria:</strong> «Buenos días, cielo. Hoy hace una luz preciosa sobre el césped de El Bendito; procura traer muñeca de seda.»",
  },
  {
    barId: "bendito",
    text: "<strong>Valeria:</strong> «Voy camino de El Bendito a tomarme un café tranquilo. Si te atreves con la mesa rápida, allí estaré.»",
  },
  // Sercongo (El Nou Pinet) — juegos de mesa y estrategia
  {
    barId: "noupinet",
    text: "<strong>Sercongo:</strong> «¡Buenos días! Al mediodía me planto en El Nou Pinet a estudiar ángulos en el mosaico. ¡Tocotó!»",
  },
  {
    barId: "noupinet",
    text: "<strong>Sercongo:</strong> «¡Arriba! Hoy toca probar jugadas nuevas y carambolas imposibles sobre las teselas de El Nou Pinet.»",
  },
  {
    barId: "noupinet",
    text: "<strong>Sercongo:</strong> «Ya estoy repasando tácticas mientras espero a que abra El Nou Pinet. ¡Hoy no se escapa ni un punto!»",
  },
  // Kai (Playa San Gabriel) — surf y brisa marina
  {
    barId: "playasangabriel",
    text: "<strong>Kai:</strong> «¡Aloha por la mañana! He mirado la marea y hoy hay brisa limpia en Playa San Gabriel, me bajo ya con las fichas.»",
  },
  {
    barId: "playasangabriel",
    text: "<strong>Kai:</strong> «¡Buenos días, colega! Me voy al chiringuito de la arena a tomar algo fresquito y remar unas rondas sobre la tabla.»",
  },
  {
    barId: "playasangabriel",
    text: "<strong>Kai:</strong> «Sol, salitre y buen rollo hoy en el paseo marítimo. Si te pasas por Playa San Gabriel, echamos una.»",
  },
];

export const ENCOUNTER_DIALOGS = {
  nico: [
    {
      prompt:
        "¡Hola, {player}! Oye, tú que le vas cogiendo el truco… ¿qué crees que vale más para empezar en la petanca de mesa?",
      choices: [
        {
          label: "«Medir bien la fuerza y mantener el pulso tranquilo.»",
          delta: 2,
          emo: "alegre",
          reply: "¡Totalmente! Yo aún me pongo nervioso, pero practicando contigo se nota un montón.",
        },
        {
          label: "«Lanzar fuerte desde el principio para barrer el centro.»",
          delta: -2,
          emo: "burlon",
          reply: "¡Qué va! Si tiras a lo loco en El Llaut te pasas la mesa entera… no vayas de experto sin probar.",
        },
        {
          label: "«Cuéntame tú algún truco, que conoces bien El Llaut.»",
          delta: 1,
          emo: "guino",
          reply: "Mi truco es frenar suave antes del boliche para no pasarte de largo.",
        },
        {
          label: "«Con tu puntería hace falta un milagro.»",
          delta: -1,
          emo: "triste",
          reply: "Bueno… poco a poco mejoraré, tampoco hace falta decirlo así.",
        },
      ],
    },
    {
      prompt:
        "¡Buenas, {player}! Me han encargado mirar qué pasa cuando dos fichas quedan exactamente a la misma distancia del boliche. ¿Te acuerdas?",
      choices: [
        {
          label: "«Vuelve a tirar quien lanzó la última ficha para desempatar.»",
          delta: 2,
          emo: "celebrar",
          reply: "¡Exacto! Veo que te sabes el reglamento mejor que yo.",
        },
        {
          label: "«Se reparten un punto por equipo y se cierra la ronda.»",
          delta: -2,
          emo: "enfadado",
          reply: "¡No, hombre! No te inventes las reglas, que luego me lías a mí.",
        },
        {
          label: "«No me acuerdo bien del todo, ¡recuérdamelo!»",
          delta: 1,
          emo: "hablar",
          reply: "Si empatáis, vuelve a tirar quien lanzó último hasta que alguien rompa el empate.",
        },
        {
          label: "«Bah, qué más da, es un detalle aburrido.»",
          delta: -1,
          emo: "pensativo",
          reply: "Ya… bueno, en partidas ajustadas decide la ronda.",
        },
      ],
    },
    {
      prompt:
        "¡Ey, {player}! En El Llaut cuidamos mucho el café de la mañana. ¿Cómo crees que sale el mejor café solo?",
      choices: [
        {
          label: "«Con tueste natural recién molido y crema dorada arriba.»",
          delta: 2,
          emo: "celebrar",
          reply: "¡Eso es paladar fino! Te guardo una taza recién molida.",
        },
        {
          label: "«Con torrefacto bien quemado, cuanto más negro mejor.»",
          delta: -2,
          emo: "burlon",
          reply: "¿Torrefacto quemado? ¡Menudo sacrilegio! No finjas saber de café, anda.",
        },
        {
          label: "«Yo de tuestes no entiendo, mientras esté bueno me vale.»",
          delta: 1,
          emo: "alegre",
          reply: "Simple y sincero, como una buena partida de mañana.",
        },
        {
          label: "«El café de bar suele saber siempre igual.»",
          delta: -1,
          emo: "pensativo",
          reply: "Vaya… pues en El Llaut le ponemos mucho cariño.",
        },
      ],
    },
  ],
  curtis: [
    {
      prompt:
        "¡Hombre, {player}! Justo pensaba en la literatura pulp española. ¿Sabes qué colección mítica publicó ciencia ficción de bolsillo desde 1953?",
      choices: [
        {
          label: "«¡Luchadores del Espacio, de Editorial Valenciana!»",
          delta: 2,
          emo: "celebrar",
          reply: "¡BRUTAL! Un verdadero conocedor, colega. Nos vemos en El Girasol.",
        },
        {
          label: "«¡Galaxia Azul, de Editorial Bruguera!»",
          delta: -2,
          emo: "burlon",
          reply: "«Galaxia Azul» te lo acabas de inventar, tronco. Si no te la sabes, no vayas de erudito.",
        },
        {
          label: "«No la conocía, Curtis, ¡cuéntame de qué iba!»",
          delta: 1,
          emo: "guino",
          reply: "Aventuras espaciales semanales a cuatro pesetas con portadas alucinantes. Algún día te presto uno.",
        },
        {
          label: "«Menudo rollo sueltas siempre con los libros antiguos.»",
          delta: -1,
          emo: "enfadado",
          reply: "Pues sigue caminando, inculto de terraza.",
        },
      ],
    },
    {
      prompt:
        "¡Ey, {player}! Estaba releyendo un clásico de Philip K. Dick. ¿Recuerdas qué novela suya inspiró la película Blade Runner?",
      choices: [
        {
          label: "«¿Sueñan los androides con ovejas eléctricas?»",
          delta: 2,
          emo: "celebrar",
          reply: "¡Clavado! Me quito el sombrero, colega.",
        },
        {
          label: "«Yo, Robot, una de sus novelas más famosas.»",
          delta: -2,
          emo: "enfadado",
          reply: "¡«Yo, Robot» es de Isaac Asimov, colega! No me tires de farol con Dick.",
        },
        {
          label: "«Vi la peli, pero el título del libro siempre se me escapa.»",
          delta: 1,
          emo: "hablar",
          reply: "«¿Sueñan los androides con ovejas eléctricas?». Es una maravilla corta, léela cuando puedas.",
        },
        {
          label: "«La ciencia ficción me aburre bastante.»",
          delta: -1,
          emo: "burlon",
          reply: "Qué poca imaginación, tronco…",
        },
      ],
    },
    {
      prompt:
        "¡{player}! Duda existencial de librería: en Fahrenheit 451 de Ray Bradbury, ¿a qué se dedican los bomberos?",
      choices: [
        {
          label: "«A quemar los libros prohibidos.»",
          delta: 2,
          emo: "alegre",
          reply: "¡Exacto! Y por eso mismo hay que defender los fanzines y las bibliotecas.",
        },
        {
          label: "«A vigilar los relojes y censurar emisoras de radio.»",
          delta: -2,
          emo: "burlon",
          reply: "Eso suena a mezcla rara con 1984… si no lo has leído, dilo y punto, tronco.",
        },
        {
          label: "«Suena distópico, pero no he leído ese todavía.»",
          delta: 1,
          emo: "guino",
          reply: "Pues apúntatelo: en un mundo sin libros, la gente los memorizaba para salvarlos.",
        },
        {
          label: "«A lo mismo de siempre, ¿no? Tampoco es para tanto.»",
          delta: -1,
          emo: "pensativo",
          reply: "Uff, casi al revés… mejor pasamos a las fichas.",
        },
      ],
    },
  ],
  guille: [
    {
      prompt:
        "Hola, {player}. Qué gusto verte sin prisas. Cuando una ronda se complica en El Racó, ¿qué suele funcionar mejor?",
      choices: [
        {
          label: "«Respirar hondo y leer el hueco antes de soltar.»",
          delta: 2,
          emo: "alegre",
          reply: "Exacto. La prisa suele ser la peor consejera en la madera.",
        },
        {
          label: "«Cambiar de mano al lanzar para despistar al rival.»",
          delta: -2,
          emo: "burlon",
          reply: "¿Cambiar de mano? Suena a excusa de postureo, no hace falta inventar.",
        },
        {
          label: "«Intento mantener la calma, aunque a veces me cuesta.»",
          delta: 1,
          emo: "guino",
          reply: "Es normal, pero con calma hasta una ficha difícil encuentra hueco.",
        },
        {
          label: "«Tiro rápido y lo que salga, pensar tanto aburre.»",
          delta: -1,
          emo: "pensativo",
          reply: "Cada uno tiene su ritmo, supongo… cuídate.",
        },
      ],
    },
    {
      prompt:
        "Buenas, {player}. Hoy en El Racó sonaba jazz tranquilo de Miles Davis. ¿Te suena su disco más famoso de 1959?",
      choices: [
        {
          label: "«¡Kind of Blue! Puro oro para tomar un café.»",
          delta: 2,
          emo: "celebrar",
          reply: "¡Qué buen gusto tienes! Ese disco hace que hasta las derrotas duelan menos.",
        },
        {
          label: "«¡A Love Supreme! Una obra maestra suya.»",
          delta: -2,
          emo: "enfadado",
          reply: "«A Love Supreme» es de John Coltrane… no intentes quedar bien si no te suena.",
        },
        {
          label: "«Me suena el nombre, aunque no controlo mucho de jazz.»",
          delta: 1,
          emo: "hablar",
          reply: "Kind of Blue. Póntelo una tarde tranquila y verás cómo engancha.",
        },
        {
          label: "«El jazz es música de ascensor.»",
          delta: -1,
          emo: "pensativo",
          reply: "Vaya… pues en fin, mejor hablamos otro día.",
        },
      ],
    },
    {
      prompt:
        "¡Ey, {player}! Una duda táctica: si ya vas ganando el punto y te queda una ficha, ¿dónde conviene ponerla?",
      choices: [
        {
          label: "«Delante del boliche, haciendo de escudo al rival.»",
          delta: 2,
          emo: "celebrar",
          reply: "Tal cual. Cerrar el paso obliga al otro a jugársela.",
        },
        {
          label: "«Bien atrás del todo para asegurar distancia sin molestar.»",
          delta: -2,
          emo: "burlon",
          reply: "Si la dejas atrás dejas la puerta abierta de par en par. No me vendas la moto.",
        },
        {
          label: "«No lo tengo claro, ¿tú qué prefieres hacer?»",
          delta: 1,
          emo: "guino",
          reply: "Si pones escudo delante, muchas veces ganas dos cosas a la vez: punto y muro.",
        },
        {
          label: "«A darle fuerte a todo para hacer espectáculo.»",
          delta: -1,
          emo: "pensativo",
          reply: "Eso suele salir caro cuando ya ibas por delante.",
        },
      ],
    },
  ],
  maribel: [
    {
      prompt:
        "¡Cielo, {player}! Qué casualidad cruzarme contigo mientras compro lana. ¿A ti qué te engancha más de mis dos pasiones?",
      choices: [
        {
          label: "«Un buen pódcast de true crime mientras haces ganchillo.»",
          delta: 2,
          emo: "celebrar",
          reply: "¡Ay, me has calado al cien por cien! Pásate por El Poriol.",
        },
        {
          label: "«Las novelas románticas mientras pintas acuarelas.»",
          delta: -2,
          emo: "enfadado",
          reply: "¡¿Acuarelas?! ¡Pero si me ves con la lana en la mano! No me hagas la pelota sin fijarte.",
        },
        {
          label: "«No he probado el ganchillo, pero los misterios me intrigan.»",
          delta: 1,
          emo: "alegre",
          reply: "¡Pues ya verás! Entre punto y punto te resumo algún caso famoso.",
        },
        {
          label: "«El ganchillo es de abuelas, Maribel.»",
          delta: -1,
          emo: "burlon",
          reply: "¡Huy lo que ha dicho! Ya verás cuando te dé un repaso en la mesa.",
        },
      ],
    },
    {
      prompt:
        "¡Hola, {player}! Hablando de novelas de misterio… ¿recuerdas quién escribió «Asesinato en el Orient Express»?",
      choices: [
        {
          label: "«¡Agatha Christie, la reina del suspense!»",
          delta: 2,
          emo: "celebrar",
          reply: "¡Bravo! Con Poirot no se escapa ni una pista.",
        },
        {
          label: "«¡Arthur Conan Doyle, otro clásico de Poirot!»",
          delta: -2,
          emo: "enfadado",
          reply: "¡Conan Doyle es de Sherlock, cielo! No me tires un farol mezclando detectives.",
        },
        {
          label: "«He visto alguna adaptación, pero no recuerdo el autor.»",
          delta: 1,
          emo: "hablar",
          reply: "Agatha Christie, cielo. Sus finales siempre te dejan con la boca abierta.",
        },
        {
          label: "«Las novelas de detectives son todas iguales.»",
          delta: -1,
          emo: "burlon",
          reply: "Qué poco ojo tienes para las buenas tramas…",
        },
      ],
    },
    {
      prompt:
        "¡{player}! Una pregunta rápida de crochet mientras voy al Poriol: ¿cómo se llama la puntada base con la que se empieza casi cualquier tapete?",
      choices: [
        {
          label: "«¡La cadeneta!»",
          delta: 2,
          emo: "celebrar",
          reply: "¡Madre mía, pero si sabes hasta de ganchillo! Me tienes ganada.",
        },
        {
          label: "«¡El punto de cruz, un clásico!»",
          delta: -2,
          emo: "burlon",
          reply: "¡El punto de cruz es bordado, no ganchillo! Ay, por querer quedar bien…",
        },
        {
          label: "«Ni idea, ¿es difícil aprender?»",
          delta: 1,
          emo: "guino",
          reply: "Se empieza por una cadeneta sencillita; es más fácil que domar la mesa de mármol.",
        },
        {
          label: "«Paso de manualidades.»",
          delta: -1,
          emo: "pensativo",
          reply: "Bueno, pues nada… tú te lo pierdes.",
        },
      ],
    },
  ],
  lorena: [
    {
      prompt:
        "¡Ey, {player}! Voy a por unos hielos pal' bar. ¿Tú cómo crees que hay que jugar en El Café del Alba?",
      choices: [
        {
          label: "«A por todas y a despejar sin miedo, como tú.»",
          delta: 2,
          emo: "celebrar",
          reply: "¡Así me gusta, coño! Pásate por El Café del Alba.",
        },
        {
          label: "«Siempre suavecito y sin rozar ninguna ficha rival.»",
          delta: -2,
          emo: "burlon",
          reply: "¡Pero si sabes que me va la caña! No me sueltes discursos de biblioteca para quedar bien.",
        },
        {
          label: "«Aún le estoy pillando el punto a tu mesa de nogal.»",
          delta: 1,
          emo: "guino",
          reply: "En cuanto le des un par de leñazos te haces a ella.",
        },
        {
          label: "«Tu estilo es demasiado bruto para mí.»",
          delta: -1,
          emo: "enfadado",
          reply: "Pues quédate en la guardería, chaval.",
        },
      ],
    },
    {
      prompt:
        "¡{player}! Esta noche pongo rock del bueno en El Café del Alba. ¿Qué grupo mítico de Madrid cantaba «Maneras de vivir»?",
      choices: [
        {
          label: "«¡Leño, con Rosendo al frente!»",
          delta: 2,
          emo: "celebrar",
          reply: "¡Ole ahí! Himno absoluto de barra y guitarra.",
        },
        {
          label: "«¡Barón Rojo, puro clásico madrileño!»",
          delta: -2,
          emo: "enfadado",
          reply: "¡«Maneras de vivir» es de Leño, chaval! No te tires el pisto si no controlas.",
        },
        {
          label: "«Me suena el estribillo, pero no caigo en el grupo.»",
          delta: 1,
          emo: "hablar",
          reply: "¡Leño, hombre! Clásico imprescindible para calentar la garganta.",
        },
        {
          label: "«El rock nacional está pasadísimo de moda.»",
          delta: -1,
          emo: "enfadado",
          reply: "Anda y tira, que no tienes ni idea.",
        },
      ],
    },
    {
      prompt:
        "¡Ey, {player}! En el bar tenemos un vinilo de AC/DC de 1980 que suena todos los viernes. ¿Sabes cuál es?",
      choices: [
        {
          label: "«¡Back in Black!»",
          delta: 2,
          emo: "celebrar",
          reply: "¡Boom! Directo al grano, como un buen despeje.",
        },
        {
          label: "«¡The Dark Side of the Moon!»",
          delta: -2,
          emo: "burlon",
          reply: "¡Eso es Pink Floyd, tronco! Menudo patinazo por ir de listo.",
        },
        {
          label: "«De AC/DC me gustan todas, aunque no me sé los años.»",
          delta: 1,
          emo: "alegre",
          reply: "Back in Black, tron. Lo pongo en la próxima ronda.",
        },
        {
          label: "«Ponen la música demasiado alta en tu bar.»",
          delta: -1,
          emo: "enfadado",
          reply: "Si quieres silencio, vete a la biblioteca.",
        },
      ],
    },
  ],
  valeria: [
    {
      prompt:
        "Buenas, {player}. En El Bendito cuidamos el protocolo: ¿qué hay que hacer con tu bebida si te estorba en la línea de tiro?",
      choices: [
        {
          label: "«Deslizarla con estilo por mi propio borde de saque.»",
          delta: 2,
          emo: "guino",
          reply: "Exacto, querido. Veo que dominas las normas con clase.",
        },
        {
          label: "«Colocarla un momento en el centro para despejar la banda.»",
          delta: -2,
          emo: "enfadado",
          reply: "¿Al centro de la mesa? ¡Qué barbaridad! Si no sabes la norma, no improvises.",
        },
        {
          label: "«No lo tenía claro, gracias por el apunte.»",
          delta: 1,
          emo: "alegre",
          reply: "Solo por tu propio borde, querido, jamás en medio de la mesa.",
        },
        {
          label: "«Apartarla de un manotazo donde caiga.»",
          delta: -1,
          emo: "burlon",
          reply: "Qué vulgaridad… intenta cuidar las formas.",
        },
      ],
    },
    {
      prompt:
        "Hola, {player}. Hoy catábamos un vino histórico de Alicante con siglos de tradición. ¿Sabes cuál es nuestro tesoro enológico local?",
      choices: [
        {
          label: "«¡El Fondillón, orgullo de Alicante!»",
          delta: 2,
          emo: "celebrar",
          reply: "Impecable, querido. Elegancia pura en cada copa.",
        },
        {
          label: "«¡El Albariño de la costa alicantina!»",
          delta: -2,
          emo: "burlon",
          reply: "El Albariño es gallego, querido… qué poco acierto por intentar lucirte.",
        },
        {
          label: "«Aún no lo he probado, pero suena distinguido.»",
          delta: 1,
          emo: "hablar",
          reply: "El Fondillón alicantino. Algún día brindaremos con él en El Bendito.",
        },
        {
          label: "«Todo el vino tinto sabe igual.»",
          delta: -1,
          emo: "enfadado",
          reply: "Qué blasfemia… mejor cambiemos de tema.",
        },
      ],
    },
    {
      prompt:
        "Dime, {player}: de todas las mesas del barrio, ¿por qué crees que la de El Bendito es tan traicionera?",
      choices: [
        {
          label: "«Por su superficie fenólica ultradeslizante, que pide tacto.»",
          delta: 2,
          emo: "guino",
          reply: "Así es. Aquí la fuerza bruta sobra por completo.",
        },
        {
          label: "«Por las vetas rugosas de mármol natural que desvían la ficha.»",
          delta: -2,
          emo: "burlon",
          reply: "La de mármol es la de El Poriol, querido. Ni siquiera te has fijado en mi mesa.",
        },
        {
          label: "«Se nota que patina más, aún le estoy pillando el punto.»",
          delta: 1,
          emo: "alegre",
          reply: "Paciencia y muñeca suave, es todo el secreto.",
        },
        {
          label: "«Porque está mal calibrada.»",
          delta: -1,
          emo: "enfadado",
          reply: "El mal artesano siempre culpa a la mesa, querido.",
        },
      ],
    },
  ],
  noupinet: [
    {
      prompt:
        "¡{player}! ¡Pregunta rápida de juegos de mesa! ¿Cómo se llama el prestigioso premio alemán al Juego del Año?",
      choices: [
        {
          label: "«¡El Spiel des Jahres!»",
          delta: 2,
          emo: "celebrar",
          reply: "¡TOCOTÓ! ¡Premio gordo! Eres de los míos, ¡nos vemos en El Nou Pinet!",
        },
        {
          label: "«¡El Meeple d'Or!»",
          delta: -2,
          emo: "burlon",
          reply: "¡«Meeple d'Or» te lo acabas de sacar de la manga! Conmigo no cuela ese farol.",
        },
        {
          label: "«No me sé el nombre alemán, ¡pero seguro que suena épico!»",
          delta: 1,
          emo: "alegre",
          reply: "¡Spiel des Jahres! Algún día veremos algo parecido con Petanca de Mesa.",
        },
        {
          label: "«Los juegos de mesa me aburren bastante.»",
          delta: -1,
          emo: "enfadado",
          reply: "¡¿Cómo puedes decir eso?! ¡Nos vemos en el mosaico!",
        },
      ],
    },
    {
      prompt:
        "¡Ey, {player}! Clásico moderno: ¿recuerdas quién diseñó «Los Colonos de Catán» en 1995?",
      choices: [
        {
          label: "«¡Klaus Teuber!»",
          delta: 2,
          emo: "celebrar",
          reply: "¡Qué crack! Historia viva del eurogame.",
        },
        {
          label: "«¡Uwe Rosenberg!»",
          delta: -2,
          emo: "enfadado",
          reply: "¡Uwe Rosenberg hizo Agrícola, no Catán! No me tires de farol en juegos de mesa.",
        },
        {
          label: "«He jugado a Catán, pero el autor no me lo sé.»",
          delta: 1,
          emo: "hablar",
          reply: "Klaus Teuber. Cambió los juegos de mesa modernos para siempre.",
        },
        {
          label: "«Prefiero no hablar de dados y ovejas.»",
          delta: -1,
          emo: "burlon",
          reply: "Jajaja, bueno, aquí al menos no hay ladrones ni 7s.",
        },
      ],
    },
    {
      prompt:
        "¡{player}! Hablando de juegos de habilidad sobre tablero como este… ¿qué clásico canadiense de madera consiste en lanzar discos con los dedos al centro?",
      choices: [
        {
          label: "«¡El Crokinole!»",
          delta: 2,
          emo: "celebrar",
          reply: "¡EXACTO! Primo hermano de nuestra petanca de mesa, ¡qué nivel!",
        },
        {
          label: "«¡El Backgammon!»",
          delta: -2,
          emo: "burlon",
          reply: "¡El Backgammon es de dados y fichas, no de flicking! Qué patinazo por querer aparentar.",
        },
        {
          label: "«Ni idea, ¿es parecido a la petanca de mesa?»",
          delta: 1,
          emo: "guino",
          reply: "¡Se llama Crokinole! Puro vicio de flicking en tablero redondo.",
        },
        {
          label: "«Eso suena a juego de feria.»",
          delta: -1,
          emo: "enfadado",
          reply: "¡Qué atrevido! El Crokinole es arte puro.",
        },
      ],
    },
  ],
  playasangabriel: [
    {
      prompt:
        "¡Ey, {player}! La brisa del mar empuja hoy un poco hacia la derecha sobre la tabla. ¿Cómo la compensas?",
      choices: [
        {
          label: "«Apuntando ligeramente a la izquierda y midiendo el pulso.»",
          delta: 2,
          emo: "celebrar",
          reply: "¡Ese es el flow del surfista! Te espero en el chiringuito.",
        },
        {
          label: "«Tirando el doble de fuerte al centro para cortar el viento.»",
          delta: -2,
          emo: "burlon",
          reply: "Si tiras el doble de fuerte en la tabla te sales al agua, colega. No vayas de pro.",
        },
        {
          label: "«Aún estoy pillando el truco de la tabla, colega.»",
          delta: 1,
          emo: "alegre",
          reply: "¡Buen rollo! Con un par de rondas la dominas seguro.",
        },
        {
          label: "«El viento es solo una excusa barata.»",
          delta: -1,
          emo: "enfadado",
          reply: "Ya te lo dirá la marea cuando tires en mi tabla.",
        },
      ],
    },
    {
      prompt:
        "¡Aloha, {player}! Hoy entra un viento cálido del sur-sureste por la costa alicantina. ¿Cómo lo llamamos por aquí?",
      choices: [
        {
          label: "«¡Llebeig (o Lebeche)!»",
          delta: 2,
          emo: "celebrar",
          reply: "¡De manual marinero, colega! Se nota que pisas la arena.",
        },
        {
          label: "«¡Tramontana seca, inconfundible!»",
          delta: -2,
          emo: "burlon",
          reply: "¡La Tramontana viene del norte, colega! No me cueles un farol con los vientos.",
        },
        {
          label: "«¡Buff, con los nombres de vientos locales me pierdo!»",
          delta: 1,
          emo: "hablar",
          reply: "Llebeig por aquí, colega. Trae mar movidita y buen ambiente.",
        },
        {
          label: "«Todos los vientos molestan igual.»",
          delta: -1,
          emo: "pensativo",
          reply: "Bueno, en la playa hay que aprender a leerlos.",
        },
      ],
    },
    {
      prompt:
        "¡Ey, {player}! Si alguien empieza hoy a surfear desde cero, ¿qué tabla le recomiendas para tener más estabilidad?",
      choices: [
        {
          label: "«Un longboard o una tabla ancha tipo evolutiva.»",
          delta: 2,
          emo: "celebrar",
          reply: "¡Brutal! Volumen y calma para coger la primera ola.",
        },
        {
          label: "«Un shortboard estrecho y bien afilado.»",
          delta: -2,
          emo: "burlon",
          reply: "Un shortboard el primer día es comerte todas las olas, tío. No finjas surfear si no lo has probado.",
        },
        {
          label: "«¡Ni idea, la que flote más fácil!»",
          delta: 1,
          emo: "alegre",
          reply: "¡Exacto, un buen longboard! Cero prisas y a disfrutar.",
        },
        {
          label: "«El surf es demasiado postureo.»",
          delta: -1,
          emo: "enfadado",
          reply: "Pues quédate en el asfalto, colega.",
        },
      ],
    },
  ],
};

export const FORFEIT_QUOTES = {
  girasol:
    "¿Ya te vas? Bueno, no pasa nada, de verdad… aunque, perdona que lo diga, <strong>la ronda te toca pagarla igual</strong>. Lo siento mucho.",
  curtis:
    "Cococó… ¿eres un gallina, McFly? Tú verás, tronco, <strong>la ronda la vas a pagar igual</strong>.",
  raco: "Si tienes que irte, ningún problema, de verdad… aunque por norma de barra <strong>la ronda te toca pagarla igual</strong>.",
  bendito:
    "¿Una retirada a media partida? Qué poco elegante, querido. <strong>La ronda, naturalmente, corre de tu cuenta.</strong>",
  noupinet:
    "¡¿Abandonas?! ¡Pero si esto se estaba poniendo épico! Rendirse es perder, así que <strong>la ronda la pagas tú</strong>, ¡Tocotó!",
  maribel:
    "¡Ay, cielo, no te vayas a mitad del capítulo! Si abandonas ahora, <strong>la ronda te toca pagarla a ti</strong>.",
  cafealba:
    "¿Ya te rajas, guapo? Tú sabrás, pero aquí <strong>la ronda la pagas tú igual</strong>.",
  playasangabriel:
    "¿Te sales de la ola antes de acabar el set? Buen rollo igual, pero <strong>la ronda corre de tu cuenta</strong>.",
};
