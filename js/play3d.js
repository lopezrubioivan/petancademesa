import * as THREE from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
import {
  attachAudioUnlockListeners,
  isMuted,
  toggleMute,
  playHitSound,
  playDiscCollisionSound,
  playDrinkCollisionSound,
  playDiscPlaceSound,
  playSuccessChime,
  playDiscFallStartSound,
  playDiscFloorHitSound,
  playVoiceBlip,
  updateSlideSound,
  stopSlideSound,
  playScoreCountSound,
  getShotPowerBand,
  playAimZoneTick,
  playFlickShotSound,
  playDrinkPlaceSound,
  playTieGuideSound,
} from "./audio.js?v=11";
import { initSanGabrielMap3D } from "./sg-map-3d.js?v=23";
import {
  OBSTACLE_R,
  TALL_NOSAUCER_R,
  ESPRESSO_R,
  CAN_R,
  QUINTO_R,
  TERCIO_R,
  VERMUT_R,
  TORTILLA_R,
  createDrinkObstacleGroup,
} from "./drinks3d.js";
import {
  ADV_DRINK_CATALOG,
  cloneDefaultAdvSteps,
  normalizeAdvStep,
} from "./adv-tutorial-data.js";
import {
  portraitSVG,
  buildPlayerAvatarSVG,
  PLAYER_AVATAR_CATALOG,
  loadAllRivalOverrides,
  getRivalOverrides,
  setRivalOverrides,
  resetRivalOverrides,
} from "./portraits.js?v=270";

const container = document.getElementById("scene-container");
const _elTurnDom = document.getElementById("hud-turn");
const elTurn = _elTurnDom || { textContent: "" };
const boxScorePlayer = document.getElementById("box-score-player");
const boxScoreAI = document.getElementById("box-score-ai");
const devHudControls = document.getElementById("dev-hud-controls");
const btnExitMatch = document.getElementById("btn-exit-match");
const btnAudioToggle = document.getElementById("btn-audio-toggle");
attachAudioUnlockListeners();
if (btnAudioToggle) {
  const syncAudioBtn = () => {
    const muted = isMuted();
    btnAudioToggle.textContent = muted ? "🔇" : "🔊";
    btnAudioToggle.setAttribute("aria-pressed", muted ? "true" : "false");
    btnAudioToggle.title = muted ? "Activar sonido" : "Silenciar sonido";
  };
  syncAudioBtn();
  btnAudioToggle.addEventListener("click", () => {
    toggleMute();
    syncAudioBtn();
  });
}
const confirmExitModal = document.getElementById("confirm-exit-modal");
const btnExitCancel = document.getElementById("btn-exit-cancel");
const btnExitConfirm = document.getElementById("btn-exit-confirm");
const elScorePlayer = document.getElementById("score-player");
const elScoreAI = document.getElementById("score-ai");
const elLabelAI = document.getElementById("label-ai");
const elPipsPlayer = document.getElementById("pips-player");
const elPipsAI = document.getElementById("pips-ai");
const elMsg = {
  get textContent() {
    return rivalToastMsg ? rivalToastMsg.textContent : "";
  },
  set textContent(val) {
    setRivalMessage(val);
  },
};
const btnRestartMatch = document.getElementById("btn-restart-match");
const selectWinScore = document.getElementById("select-win-score");
const btnDevOneDisc = document.getElementById("btn-dev-one-disc");
let devOneDiscMode = false;
const rivalChoiceRow = document.getElementById("rival-choice-row");
const btnBarMenu = document.getElementById("btn-bar-menu");
const barDropdown = document.getElementById("bar-dropdown");
const confirmBarModal = document.getElementById("confirm-bar-modal");
const btnBarCancel = document.getElementById("btn-bar-cancel");
const btnBarConfirm = document.getElementById("btn-bar-confirm");
const btnStoryMode = document.getElementById("btn-story-mode");
const hudWallet = document.getElementById("hud-wallet");
const storyMapModal = document.getElementById("story-map-modal");
const btnStoryClose = document.getElementById("btn-story-close");
const btnMapTutorial = document.getElementById("btn-map-tutorial");
const btnMapIntro = document.getElementById("btn-map-intro");
const btnStoryStats = document.getElementById("btn-story-stats");
let hasEnteredGame = false;
const storyStatsEl = document.getElementById("story-stats");
const sgBarDetailEl = document.getElementById("sg-bar-detail");
const cartaModal = document.getElementById("carta-modal");
const cartaTitle = document.getElementById("carta-title");
const cartaRivalInfo = document.getElementById("carta-rival-info");
const cartaItemsEl = document.getElementById("carta-items");
const btnCartaBack = document.getElementById("btn-carta-back");
const storyResultModal = document.getElementById("story-result-modal");
const storyResultTitle = document.getElementById("story-result-title");
const storyResultText = document.getElementById("story-result-text");
const btnResultMap = document.getElementById("btn-result-map");
const btnResultRematch = document.getElementById("btn-result-rematch");
const introModal = document.getElementById("intro-modal");
const btnOpenIntro = document.getElementById("btn-open-intro");
const btnIntroTutorial = document.getElementById("btn-intro-tutorial");
const btnIntroAdvanced = document.getElementById("btn-intro-advanced");
const btnIntroStory = document.getElementById("btn-intro-story");
const introProgressBox = document.getElementById("intro-progress-box");
const tutorialCard = document.getElementById("tutorial-card");
const tutorialTopWrap = document.getElementById("tutorial-top-wrap");
const tutorialBackdrop = document.getElementById("tutorial-backdrop");
const tutorialAckRow = document.getElementById("tutorial-ack-row");
const btnTutorialSolve = document.getElementById("btn-tutorial-solve");
const btnTutorialSolveTop = document.getElementById("btn-tutorial-solve-top");
const btnTutorialInfoTop = document.getElementById("btn-tutorial-info-top");
const btnTutorialRepeatAdv = document.getElementById("btn-tutorial-repeat-adv");
const tutorialSpeakerEl = document.getElementById("tutorial-speaker");
let isAdvDemoShot = false;
let tutorialBouncedDrink = false;
let inAdvancedTutorial = false;
let advSpeakTimer = null;
let advTutorialSteps = cloneDefaultAdvSteps();
let advSingleTestMode = false;
let advEmbedMode = false;
const ADV_COMPLETED_STORAGE_KEY = "petanca3d_adv_completed_v1";
const advStepNav = document.getElementById("adv-step-nav");

function loadAdvCompletedSteps() {
  try {
    const raw = localStorage.getItem(ADV_COMPLETED_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

let advCompletedSteps = loadAdvCompletedSteps();

function saveAdvCompletedStep(stepId) {
  if (!stepId || advCompletedSteps.includes(stepId)) return;
  advCompletedSteps.push(stepId);
  try {
    localStorage.setItem(
      ADV_COMPLETED_STORAGE_KEY,
      JSON.stringify(advCompletedSteps),
    );
  } catch (_) {}
}

function isAdvTutorialFullyCompleted() {
  const steps = cloneDefaultAdvSteps();
  return (
    steps.length > 0 && steps.every((s) => advCompletedSteps.includes(s.id))
  );
}

function renderAdvStepNav(activeIdx) {
  if (!advStepNav) return;
  if (!inAdvancedTutorial || advSingleTestMode) {
    advStepNav.style.display = "none";
    return;
  }
  advStepNav.style.display = "flex";
  advStepNav.innerHTML = "";
  advTutorialSteps.forEach((step, idx) => {
    const done = advCompletedSteps.includes(step.id);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `adv-step-btn${idx === activeIdx ? " active" : ""}${done ? " completed" : ""}`;
    btn.title = step.title || `Paso ${idx + 1}`;
    btn.innerHTML = `<span>${idx + 1}</span>${done ? '<span class="adv-step-check">✓</span>' : ""}`;
    btn.addEventListener("click", () => {
      if (isMoving || isAdvDemoShot) return;
      const wasDocked = Boolean(
        tutorialTopWrap && tutorialTopWrap.classList.contains("is-adv-docked"),
      );
      setupAdvStepByIndex(idx, false);
      if (wasDocked) dockTutorialCard();
    });
    advStepNav.appendChild(btn);
  });
}
let lastRecordedPlayerShot = null;
let editorStickyAim = null;
const btnTutorialAck = document.getElementById("btn-tutorial-ack");
const tutorialBadge = document.getElementById("tutorial-badge");
const tutorialTitle = document.getElementById("tutorial-title");
const tutorialText = document.getElementById("tutorial-text");
const tutorialActions = document.getElementById("tutorial-actions");
const btnTutorialExit = document.getElementById("btn-tutorial-exit");
const btnTutorialSkipBasic = document.getElementById("btn-tutorial-skip-basic");
const btnTutorialStory = document.getElementById("btn-tutorial-story");
const tutorialHand = document.getElementById("tutorial-hand");
const rivalToast = document.getElementById("rival-toast");
const rivalToastAvatar = document.getElementById("rival-toast-avatar");
const rivalToastName = document.getElementById("rival-toast-name");
const rivalToastMsg = document.getElementById("rival-toast-msg");
const btnRivalToggle = document.getElementById("btn-rival-toggle");
let tutorialStep = 0;
let rivalDialogOpen = false;
let tutorialAwaitingAck = false;
let tutorialOrbited = false;
let tutorialZoomed = false;
let tutorialHitRival = false;
let tutorialWheelTimer = null;
let tutorialStepTimer = null;
let tutorialMovedDisc = false;

const STORY_STORAGE_KEY = "petanca3d_story_v1";
const DEV_STORAGE_KEY = "petanca3d_dev";
const DEV_KEY_HASHES = [0x88fe6d23, 0x04ff3057, 0x399461c1]; // 'tocoto', 'tocotó', 'sercongo'

function fnv1a32(str) {
  let h = 0x811c9dc5;
  const clean = String(str || "")
    .trim()
    .toLowerCase();
  for (let i = 0; i < clean.length; i++) {
    h ^= clean.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
}

function isLocalDevHost() {
  const host = window.location.hostname;
  return (
    host === "localhost" ||
    host === "127.0.0.1" ||
    window.location.protocol === "file:"
  );
}

function isValidDevPass(str) {
  return DEV_KEY_HASHES.includes(fnv1a32(str));
}

// Bootstrap URL ?dev=... parameter if provided
{
  const devParam = new URLSearchParams(window.location.search).get("dev");
  if (devParam === "0") {
    try {
      localStorage.setItem(DEV_STORAGE_KEY, "0");
    } catch {}
  } else if (
    devParam &&
    ((devParam === "1" && isLocalDevHost()) || isValidDevPass(devParam))
  ) {
    try {
      localStorage.setItem(DEV_STORAGE_KEY, "1");
    } catch {}
  }
}

let devShowAllPlaces = false;
function isDevMode() {
  try {
    const saved = localStorage.getItem(DEV_STORAGE_KEY);
    if (saved === "1") return true;
    if (saved === "0") return false;
  } catch {}
  return isLocalDevHost();
}
const ENABLE_LIVING_MAP_AVATARS = false;

const DAILY_INCOME = 3.0;
const NIGHT_CLOSE_MIN = 22 * 60 + 30;
const STORY_ORDER = [
  "elllaut",
  "girasol",
  "raco",
  "poriol",
  "cafealba",
  "bendito",
  "noupinet",
  "playasangabriel",
];

const STORY_CHALLENGES = [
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

let activeStoryChallengeId = null;
const selected2v2Partner = {};

function get2v2PartnerCandidates(ev) {
  if (!ev) return [];
  const excluded = new Set([ev.rival1BarId, ev.rival2BarId]);
  const pool = STORY_ORDER.filter(
    (id) =>
      !excluded.has(id) &&
      (isDevMode() ||
        (storyProgress.beatenBars && storyProgress.beatenBars.includes(id))),
  );
  return pool.length ? pool : [ev.partnerBarId];
}

function getSelectedPartnerForEvent(ev) {
  if (!ev) return "girasol";
  const chosen = selected2v2Partner[ev.id];
  const candidates = get2v2PartnerCandidates(ev);
  if (chosen && candidates.includes(chosen)) return chosen;
  return candidates[0] || ev.partnerBarId;
}

function render2v2InvitationBox(ev) {
  const candidates = get2v2PartnerCandidates(ev);
  const chosenId = getSelectedPartnerForEvent(ev);
  const r1Id = ev.rival1BarId;
  const r2Id = ev.rival2BarId;
  const partnerBtns = candidates
    .map((pId) => {
      const b = STORY_BARS[pId];
      const shortName =
        b && b.rival ? b.rival.split(" ")[0].replace(/"/g, "") : pId;
      const isSel = pId === chosenId;
      const mastery = getBarMasteryLevel(pId);
      const masteryBadge =
        mastery >= 3
          ? `<span title="Maestría máxima en su mesa" style="color:#fde047;font-size:0.65rem;">★</span>`
          : mastery > 0
            ? `<span title="Nivel mejorado (+${mastery})" style="color:#7ee2a8;font-size:0.65rem;">⚡+${mastery}</span>`
            : "";
      return `<button type="button" data-partner-pick="${pId}" data-event-id="${ev.id}" title="Elegir a ${b ? b.rival : pId} como compañero${mastery > 0 ? ` (Nivel +${mastery})` : ""}" style="display:inline-flex;flex-direction:column;align-items:center;gap:2px;padding:4px 6px;border-radius:10px;cursor:pointer;border:2px solid ${isSel ? "#f4c542" : "rgba(255,255,255,0.16)"};background:${isSel ? "rgba(244,197,66,0.22)" : "rgba(255,255,255,0.05)"};color:#fff;">
        <span class="portrait-box emo-alegre" style="width:36px;height:36px;border-radius:50%;overflow:hidden;display:inline-flex;">${getRivalPortraitSVG(36, pId)}</span>
        <span style="font-size:0.68rem;font-weight:${isSel ? "800" : "600"};color:${isSel ? "#f4c542" : "#cfd8e3"};">${shortName} ${masteryBadge}</span>
      </button>`;
    })
    .join("");
  const r1Short =
    STORY_BARS[r1Id]?.rival?.split(" ")[0].replace(/"/g, "") || r1Id;
  const r2Short =
    STORY_BARS[r2Id]?.rival?.split(" ")[0].replace(/"/g, "") || r2Id;
  const playerShort = getPlayerDisplayName();
  return `<div style="padding:9px 11px; border-radius:10px; background:rgba(244,197,66,0.12); border:1px solid rgba(244,197,66,0.45); font-size:0.8rem; line-height:1.35; color:#fff5d6; display:flex; flex-direction:column; gap:8px;">
    <div style="font-weight:800; color:#f4c542;">📩 ${ev.title}</div>
    <div style="display:flex; flex-direction:column; gap:4px;">
      <span style="font-size:0.74rem; color:#d8e2ec;"><strong>Tu pareja</strong> (toca un avatar para elegir compañero):</span>
      <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
        <div style="display:inline-flex;flex-direction:column;align-items:center;gap:2px;padding:4px 6px;border-radius:10px;border:2px solid #7ee2a8;background:rgba(126,226,168,0.14);">
          <span style="width:36px;height:36px;border-radius:50%;overflow:hidden;display:inline-flex;">${buildPlayerAvatarSVG(playerProfile, 36)}</span>
          <span style="font-size:0.68rem;font-weight:800;color:#7ee2a8;">${playerShort}</span>
        </div>
        <span style="font-weight:900;color:#f4c542;">+</span>
        ${partnerBtns}
      </div>
    </div>
    <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
      <span style="font-size:0.74rem; color:#d8e2ec;"><strong>Rivales:</strong></span>
      <div style="display:inline-flex;align-items:center;gap:5px;">
        <span class="portrait-box emo-reposo" style="width:32px;height:32px;border-radius:50%;overflow:hidden;border:1.5px solid #e86e54;display:inline-flex;">${getRivalPortraitSVG(32, r1Id)}</span>
        <span style="font-size:0.74rem;font-weight:700;">${r1Short}</span>
      </div>
      <span style="color:#aeb7c2;">&amp;</span>
      <div style="display:inline-flex;align-items:center;gap:5px;">
        <span class="portrait-box emo-reposo" style="width:32px;height:32px;border-radius:50%;overflow:hidden;border:1.5px solid #e86e54;display:inline-flex;">${getRivalPortraitSVG(32, r2Id)}</span>
        <span style="font-size:0.74rem;font-weight:700;">${r2Short}</span>
      </div>
    </div>
  </div>`;
}

function isStoryCampaignCompleted() {
  const done = getCompletedChallenges();
  const mainChallenges = STORY_CHALLENGES.filter((c) => !c.optional);
  return (
    mainChallenges.length > 0 &&
    mainChallenges.every((c) => done.includes(c.id))
  );
}

function getCompletedChallenges() {
  if (!Array.isArray(storyProgress.completedChallenges)) {
    storyProgress.completedChallenges = [];
  }
  for (const bId of storyProgress.beatenBars || []) {
    const ch = STORY_CHALLENGES.find(
      (c) => c.mode === "1v1" && c.barId === bId,
    );
    if (ch && !storyProgress.completedChallenges.includes(ch.id)) {
      storyProgress.completedChallenges.push(ch.id);
    }
  }
  return storyProgress.completedChallenges;
}

function getActiveEventForBar(barId, timeMin = storyProgress.timeMin) {
  const done = getCompletedChallenges();
  const candidates = STORY_CHALLENGES.filter(
    (c) =>
      c.barId === barId &&
      !done.includes(c.id) &&
      c.requires.every((req) => done.includes(req)),
  );
  if (!candidates.length) return null;
  const ev2v2 = candidates.find((c) => c.mode === "2v2");
  const picked = ev2v2 || candidates[0];
  const inTimeWindow =
    typeof picked.fromMin === "number" && typeof picked.toMin === "number"
      ? timeMin >= picked.fromMin && timeMin <= picked.toMin
      : isBarOpenAt(barId, timeMin);
  return { ...picked, inTimeWindow };
}
const LANDMARK_COORDS = {
  barranco: { x: 68.2, y: 22.0, label: "🌊 Barranco de las Ovejas" },
  playa: { x: 88.8, y: 66.0, label: "🏖️ Playa San Gabriel" },
  colegio: { x: 55.8, y: 17.6, label: "🏫 CEIP El Palmeral" },
  iglesia: { x: 39.5, y: 49.0, label: "⛪ Iglesia · E. López Vidal" },
  plaza: { x: 67.5, y: 62.9, label: "🌳 Pza. Paco Botella" },
  cooperativa: { x: 54.2, y: 74.6, label: "🏠 Cooperativa" },
  unide: { x: 26.2, y: 70.1, label: "🛒 Maxcop (Unide)" },
  tunel: { x: 17.8, y: 62.6, label: "🚇 Vía subterránea" },
  palmeral: { x: 39.0, y: 94.9, label: "🌴 El Palmeral" },
};
const STORY_BARS = {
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

const PLAYER_PROFILE_KEY = "petanca3d_player_profile_v1";

const RANDOM_PLAYER_NAMES = [
  "Lucas",
  "Carmen",
  "Adrián",
  "Nerea",
  "Hugo",
  "Paula",
  "Marcos",
  "Marta",
  "Pablo",
  "Elena",
  "Diego",
  "Laura",
  "Sergio",
  "Alba",
  "Iker",
  "Clara",
  "Toni",
  "Bea",
];

const PLAYER_PRESETS = [
  {
    id: "elena",
    name: "Elena",
    faceShape: "oval",
    skin: "#e8bc96",
    hairStyle: "bob",
    hairColor: "#2c221e",
    shirtStyle: "striped",
    shirt: "#3a4b5c",
    bgColor: "#203a43",
    eyeType: "almond",
    eyeColor: "#5c3b28",
    browType: "arched",
    browColor: "#2c221e",
    noseType: "soft",
    earType: "earrings",
    mouthType: "rosy",
    lipColor: "#c85b5a",
    glasses: "none",
    hatType: "none",
    beardBase: "none",
    facialAccent: "none",
    detail: "none",
  },
  {
    id: "javi",
    name: "Javi",
    faceShape: "square",
    skin: "#dba077",
    hairStyle: "short",
    hairColor: "#141416",
    shirtStyle: "tshirt",
    shirt: "#2f7d5b",
    bgColor: "#171d1a",
    eyeType: "normal",
    eyeColor: "#1e1a18",
    browType: "thick",
    browColor: "#141416",
    noseType: "sharp",
    earType: "normal",
    mouthType: "dark",
    glasses: "none",
    hatType: "none",
    beardBase: "stubble",
    facialAccent: "none",
    facialHairColor: "#141416",
    detail: "none",
  },
  {
    id: "lucia",
    name: "Lucía",
    faceShape: "round",
    skin: "#f0cbb0",
    hairStyle: "bun",
    hairColor: "#9b4628",
    shirtStyle: "vneck",
    shirt: "#8c2f3f",
    bgColor: "#3d2434",
    eyeType: "round",
    eyeColor: "#2d6a4f",
    browType: "normal",
    browColor: "#9b4628",
    noseType: "button",
    earType: "small",
    mouthType: "double_arch",
    lipColor: "#d9828b",
    glasses: "round",
    hatType: "none",
    beardBase: "none",
    facialAccent: "none",
    detail: "freckles",
  },
  {
    id: "mateo",
    name: "Mateo",
    faceShape: "oval",
    skin: "#c5865a",
    hairStyle: "curly",
    hairColor: "#141416",
    shirtStyle: "hoodie",
    shirt: "#d4a24e",
    bgColor: "#4b3b24",
    eyeType: "sleepy",
    eyeColor: "#1e1a18",
    browType: "flat",
    browColor: "#141416",
    noseType: "wide",
    earType: "normal",
    mouthType: "dark_halo",
    glasses: "none",
    hatType: "cap",
    hatColor: "#23262b",
    beardBase: "none",
    facialAccent: "none",
    detail: "none",
  },
  {
    id: "sofia",
    name: "Sofía",
    faceShape: "oval",
    skin: "#8f5938",
    hairStyle: "long",
    hairColor: "#141416",
    shirtStyle: "polo",
    shirt: "#208b8f",
    bgColor: "#2a4228",
    eyeType: "almond",
    eyeColor: "#1e1a18",
    browType: "arched",
    browColor: "#141416",
    noseType: "soft",
    earType: "earrings",
    mouthType: "rosy",
    lipColor: "#7b2d3b",
    glasses: "none",
    hatType: "none",
    beardBase: "none",
    facialAccent: "none",
    detail: "blush",
  },
  {
    id: "rafa",
    name: "Rafa",
    faceShape: "chubby",
    skin: "#e8bc96",
    hairStyle: "half_bald",
    hairColor: "#9a9895",
    shirtStyle: "shirt",
    shirt: "#3a4b5c",
    bgColor: "#203a43",
    eyeType: "halfmoon",
    eyeColor: "#2b5c8f",
    browType: "thick",
    browColor: "#9a9895",
    noseType: "long",
    earType: "detailed",
    mouthType: "dark_halo",
    glasses: "square",
    hatType: "none",
    beardBase: "beard",
    facialAccent: "mustache",
    facialHairColor: "#9a9895",
    detail: "none",
  },
  {
    id: "philip_ollas",
    name: "Philip Ollas",
    faceShape: "nico_oval",
    skin: "#f2cfb3",
    hairStyle: "half_bald",
    hairColor: "#5d4037",
    hatType: "none",
    hatColor: "#d8cfc0",
    shirtStyle: "tshirt",
    shirt: "#3a4b5c",
    bgColor: "#2a4228",
    eyeType: "round",
    eyeColor: "#1e1a18",
    eyeScale: 1,
    eyeGap: 0,
    browType: "normal",
    browColor: "#141416",
    browScale: 1,
    browWidth: 2.6,
    browGap: 0,
    noseType: "nico_nose",
    noseScale: 1,
    noseY: 0,
    earType: "detailed",
    earScale: 1,
    earY: 0,
    mouthType: "dark_halo",
    mouthScale: 1,
    mouthY: 0,
    lipColor: "#2a1915",
    expression: "reposo",
    glasses: "round",
    glassesY: 0,
    beardBase: "stubble",
    facialAccent: "mustache",
    facialHairColor: "#5d4037",
    detail: "blush",
  },
  {
    id: "punkarra",
    name: "Punkarra",
    faceShape: "oval",
    skin: "#f2cfb3",
    hairStyle: "mohawk",
    hairColor: "#c62828",
    hatType: "none",
    shirtStyle: "tshirt",
    shirt: "#23262b",
    bgColor: "#3d2434",
    eyeType: "almond",
    eyeColor: "#2d6a4f",
    browType: "arched",
    browColor: "#141416",
    noseType: "sharp",
    earType: "earrings",
    mouthType: "dark",
    lipColor: "#2a1915",
    glasses: "none",
    beardBase: "none",
    facialAccent: "none",
    detail: "piercings",
  },
];

function pickWeighted(items, weightFn) {
  if (!items || !items.length) return null;
  const weights = items.map((it) => Math.max(0, Number(weightFn(it)) || 0));
  const total = weights.reduce((s, w) => s + w, 0);
  if (total <= 0) return items[Math.floor(Math.random() * items.length)];
  let r = Math.random() * total;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}

function randomizePlayerProfile({
  unlockedOnly = false,
  includeName = true,
  currentName = "",
} = {}) {
  const pool = (key) =>
    PLAYER_AVATAR_CATALOG[key].items.filter((it) =>
      unlockedOnly ? isAvatarOptionUnlocked(it) : !it.unlockBar,
    );
  const pick = (key, weightFn) => {
    const items = pool(key);
    return weightFn
      ? pickWeighted(items, weightFn).id
      : items[Math.floor(Math.random() * items.length)].id;
  };

  let nextName = currentName || "Jugador";
  if (includeName) {
    const candidates = RANDOM_PLAYER_NAMES.filter((n) => n !== currentName);
    const namePool = candidates.length ? candidates : RANDOM_PLAYER_NAMES;
    nextName = namePool[Math.floor(Math.random() * namePool.length)];
  }

  const hairColor = pick("hairColor", (it) => (it.id === "#9a9895" ? 0.35 : 1));
  const matchHairOrRandom = (key) =>
    Math.random() < 0.85
      ? hairColor
      : pick(key, (it) => (it.id === "#9a9895" ? 0.35 : 1));

  return {
    name: nextName,
    faceShape: pick("faceShape", (it) => (it.id === "chubby" ? 0.5 : 1)),
    skin: pick("skin"),
    hairStyle: pick("hairStyle", (it) =>
      it.id === "half_bald" || it.id === "mohawk"
        ? 0.25
        : it.unlockBar
          ? 0.5
          : 1,
    ),
    hairColor,
    shirtStyle: pick("shirtStyle"),
    shirt: pick("shirt"),
    bgColor: pick("bgColor"),
    eyeType: pick("eyeType", (it) => (it.id === "sleepy" ? 0.5 : 1)),
    eyeColor: pick("eyeColor"),
    eyeScale: 1,
    eyeGap: 0,
    browType: pick("browType", (it) =>
      it.id === "unibrow" ? 0.12 : it.id === "nico_brows" ? 0.45 : 1,
    ),
    browColor: matchHairOrRandom("browColor"),
    browScale: 1,
    browWidth: 2.6,
    browGap: 0,
    noseType: pick("noseType"),
    noseScale: 1,
    noseY: 0,
    earType: pick("earType", (it) => (it.id === "pointed" ? 0.25 : 1)),
    earScale: 1,
    earY: 0,
    mouthType: pick("mouthType"),
    mouthScale: 1,
    mouthY: 0,
    lipColor: pick("lipColor"),
    expression: "reposo",
    glasses: pick("glasses", (it) => (it.id === "none" ? 7.5 : 0.65)),
    glassesY: 0,
    hatType: pick("hatType", (it) => (it.id === "none" ? 9.0 : 0.5)),
    hatColor: pick("hatColor"),
    beardBase: pick("beardBase", (it) =>
      it.id === "none" ? 6.0 : it.id === "stubble" ? 1.8 : 0.65,
    ),
    facialAccent: pick("facialAccent", (it) => (it.id === "none" ? 8.0 : 0.55)),
    facialHairColor: matchHairOrRandom("facialHairColor"),
    detail: pick("detail", (it) =>
      it.id === "none" ? 6.0 : it.id === "piercings" ? 0.35 : 1.0,
    ),
  };
}

function createRandomPlayerProfile(name = "") {
  return randomizePlayerProfile({
    unlockedOnly: false,
    includeName: !name,
    currentName: name,
  });
}

function encodeAvatarToUrl(profile) {
  const payload = { ...profile };
  delete payload.expression;
  const json = JSON.stringify(payload);
  const b64 = btoa(unescape(encodeURIComponent(json)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
  const url = new URL(window.location.href);
  url.searchParams.delete("preset");
  url.searchParams.set("avatar", b64);
  return url.toString();
}

function normalizePlayerProfile(raw) {
  const legacyAcc = raw.accessory || "none";
  const legacyFH = raw.facialHair || "none";
  return {
    name:
      typeof raw.name === "string" && raw.name.trim()
        ? raw.name.trim().slice(0, 18)
        : "Jugador",
    faceShape: raw.faceShape || "oval",
    skin: raw.skin || "#e8bc96",
    hairStyle:
      raw.hairStyle === "curtis_bald"
        ? "half_bald"
        : raw.hairStyle === "cap"
          ? "short"
          : raw.hairStyle || "short",
    hairColor: raw.hairColor || "#2c221e",
    hatType: raw.hatType || (raw.hairStyle === "cap" ? "cap" : "none"),
    hatColor: raw.hatColor || "#2b598a",
    shirtStyle: raw.shirtStyle || "tshirt",
    shirt: raw.shirt || "#2f7d5b",
    bgColor: raw.bgColor || "#171d1a",
    eyeType: raw.eyeType || "normal",
    eyeColor: raw.eyeColor || "#1e1a18",
    eyeScale: Number(raw.eyeScale) || 1,
    eyeGap: Number(raw.eyeGap) || 0,
    browType: raw.browType || "normal",
    browColor: raw.browColor || raw.hairColor || "#2c221e",
    browScale: Number(raw.browScale) || 1,
    browWidth: Number(raw.browWidth) || 2.6,
    browGap: Number(raw.browGap) || 0,
    noseType: raw.noseType || "soft",
    noseScale: Number(raw.noseScale) || 1,
    noseY: Number(raw.noseY) || 0,
    earType: raw.earType || "normal",
    earScale: Number(raw.earScale) || 1,
    earY: Number(raw.earY) || 0,
    mouthType: ["dark_halo", "dark", "double_arch", "rosy"].includes(
      raw.mouthType,
    )
      ? raw.mouthType
      : "dark",
    mouthScale: Number(raw.mouthScale) || 1,
    mouthY: Number(raw.mouthY) || 0,
    lipColor: raw.lipColor || "#982235",
    expression: raw.expression || "reposo",
    glasses: raw.glasses || "none",
    glassesY: Number(raw.glassesY) || 0,
    beardBase:
      raw.beardBase ||
      (["stubble", "beard", "sercongo_beard"].includes(legacyFH)
        ? legacyFH
        : ["beard", "sercongo_beard"].includes(legacyAcc)
          ? legacyAcc
          : "none"),
    facialAccent:
      raw.facialAccent ||
      (["mustache", "nico_goatee"].includes(legacyFH)
        ? legacyFH
        : ["mustache", "nico_goatee"].includes(legacyAcc)
          ? legacyAcc
          : "none"),
    facialHairColor: raw.facialHairColor || raw.hairColor || "#2c221e",
    detail:
      raw.detail ||
      (["freckles", "blush"].includes(legacyAcc) ? legacyAcc : "none"),
  };
}

function loadAvatarFromUrlParams() {
  try {
    const params = new URLSearchParams(window.location.search);
    const presetParam = params.get("preset");
    if (presetParam) {
      const found = PLAYER_PRESETS.find(
        (p) => p.id.toLowerCase() === presetParam.toLowerCase(),
      );
      if (found) return normalizePlayerProfile(found);
    }
    const avatarParam = params.get("avatar");
    if (avatarParam) {
      const b64 = avatarParam.replace(/-/g, "+").replace(/_/g, "/");
      const json = decodeURIComponent(escape(atob(b64)));
      const parsed = JSON.parse(json);
      if (parsed && typeof parsed === "object") {
        return normalizePlayerProfile(parsed);
      }
    }
  } catch {}
  return null;
}

function loadPlayerProfile() {
  const fromUrl = loadAvatarFromUrlParams();
  if (fromUrl) {
    try {
      localStorage.setItem(PLAYER_PROFILE_KEY, JSON.stringify(fromUrl));
    } catch {}
    return fromUrl;
  }
  try {
    const rawStr = localStorage.getItem(PLAYER_PROFILE_KEY);
    if (!rawStr) return normalizePlayerProfile(PLAYER_PRESETS[0]);
    return normalizePlayerProfile(JSON.parse(rawStr));
  } catch {
    return normalizePlayerProfile(PLAYER_PRESETS[0]);
  }
}

let playerProfile = loadPlayerProfile();

function savePlayerProfile() {
  try {
    localStorage.setItem(PLAYER_PROFILE_KEY, JSON.stringify(playerProfile));
  } catch {}
}

function getPlayerDisplayName() {
  return (playerProfile && playerProfile.name) || "Jugador";
}

function formatGameTime(min) {
  const clamped = Math.max(0, Math.min(24 * 60 - 1, Math.round(min)));
  const hh = String(Math.floor(clamped / 60)).padStart(2, "0");
  const mm = String(clamped % 60).padStart(2, "0");
  return `${hh}:${mm}`;
}

function getTimeBandLabel(min) {
  if (min < 12 * 60 + 30) return "Mañana";
  if (min < 16 * 60 + 30) return "Mediodía";
  if (min <= NIGHT_CLOSE_MIN) return "Tarde/Noche";
  return "Madrugada";
}

function isNightClosed(min = storyProgress.timeMin) {
  return min > NIGHT_CLOSE_MIN;
}

function isBarComingSoonBlocked(bar) {
  return Boolean(
    bar &&
    bar.comingSoon &&
    !(
      isDevMode() &&
      devShowComingSoon &&
      Array.isArray(bar.menu) &&
      bar.menu.length > 0
    ),
  );
}

function isBarOpenAt(barId, min = storyProgress.timeMin) {
  const bar = STORY_BARS[barId];
  if (!bar || isBarComingSoonBlocked(bar)) return false;
  if (isNightClosed(min)) return false;
  const from = typeof bar.openFrom === "number" ? bar.openFrom : 8 * 60 + 30;
  const to = typeof bar.openTo === "number" ? bar.openTo : NIGHT_CLOSE_MIN;
  return min >= from && min <= to;
}

const STORY_SAVE_VERSION = 2;

function createDefaultStoryProgress() {
  return {
    version: STORY_SAVE_VERSION,
    unlockedBars: ["elllaut", "girasol"],
    beatenBars: [],
    day: 1,
    timeMin: 9 * 60 + 30,
    playedToday: false,
    wallet: 15.0,
    tabSaved: 0,
    tabPaid: 0,
    discoveredPlaces: ["elllaut", "girasol"],
    newPlaces: [],
    friendship: {},
    completedChallenges: [],
    completedMenuItems: {},
    stats: {
      wins: 0,
      losses: 0,
      partnerPicks: {},
      barPlays: {},
      drinks: {},
    },
    talkedToday: { day: 1, ids: [] },
    seenNpcTopics: {},
    seenIntros: [],
    seenFinaleCelebration: false,
    basicTutorialDone: false,
  };
}

function loadStoryProgress() {
  try {
    const rawStr = localStorage.getItem(STORY_STORAGE_KEY);
    if (!rawStr) return createDefaultStoryProgress();
    const raw = JSON.parse(rawStr);
    if (
      !raw ||
      typeof raw !== "object" ||
      Number(raw.version || 1) < STORY_SAVE_VERSION
    ) {
      const fresh = createDefaultStoryProgress();
      try {
        localStorage.setItem(STORY_STORAGE_KEY, JSON.stringify(fresh));
      } catch {}
      return fresh;
    }
    const unlocked =
      Array.isArray(raw.unlockedBars) && raw.unlockedBars.length
        ? [...raw.unlockedBars]
        : ["elllaut", "girasol"];
    if (!unlocked.includes("elllaut")) unlocked.unshift("elllaut");
    const beaten = Array.isArray(raw.beatenBars) ? raw.beatenBars : [];
    for (let i = 0; i < STORY_ORDER.length - 1; i++) {
      if (
        beaten.includes(STORY_ORDER[i]) &&
        !unlocked.includes(STORY_ORDER[i + 1])
      ) {
        unlocked.push(STORY_ORDER[i + 1]);
      }
    }
    const day = typeof raw.day === "number" && raw.day >= 1 ? raw.day : 1;
    const timeMin = typeof raw.timeMin === "number" ? raw.timeMin : 9 * 60 + 30;
    const playedToday = Boolean(raw.playedToday);
    const wallet = typeof raw.wallet === "number" ? raw.wallet : 15.0;
    const saved = typeof raw.tabSaved === "number" ? raw.tabSaved : 0;
    const paid = typeof raw.tabPaid === "number" ? raw.tabPaid : 0;
    const discoveredPlaces =
      Array.isArray(raw.discoveredPlaces) && raw.discoveredPlaces.length
        ? [...raw.discoveredPlaces]
        : ["elllaut", "girasol"];
    if (!discoveredPlaces.includes("elllaut"))
      discoveredPlaces.unshift("elllaut");
    const extraRecs = {
      girasol: "plaza",
      raco: "poriol",
      bendito: "playasangabriel",
      noupinet: "playa",
    };
    if (beaten.includes("cafealba") && !discoveredPlaces.includes("poriol")) {
      discoveredPlaces.push("poriol");
    }
    if (beaten.includes("cafealba") && !unlocked.includes("poriol")) {
      unlocked.push("poriol");
    }
    beaten.forEach((bId) => {
      if (!discoveredPlaces.includes(bId)) discoveredPlaces.push(bId);
      const ex = extraRecs[bId];
      if (ex) {
        if (!discoveredPlaces.includes(ex)) discoveredPlaces.push(ex);
        if (STORY_BARS[ex] && !unlocked.includes(ex)) unlocked.push(ex);
      }
    });
    unlocked.forEach((uId) => {
      if (!discoveredPlaces.includes(uId)) discoveredPlaces.push(uId);
    });
    if (beaten.includes("poriol") && !discoveredPlaces.includes("cafealba")) {
      discoveredPlaces.push("cafealba");
    }
    if (beaten.includes("poriol") && !unlocked.includes("cafealba")) {
      unlocked.push("cafealba");
    }
    if (beaten.includes("bendito") && !discoveredPlaces.includes("cafealba")) {
      discoveredPlaces.push("cafealba");
    }
    if (beaten.includes("bendito") && !unlocked.includes("cafealba")) {
      unlocked.push("cafealba");
    }
    const newPlaces = Array.isArray(raw.newPlaces) ? [...raw.newPlaces] : [];
    const friendship =
      raw.friendship && typeof raw.friendship === "object"
        ? { ...raw.friendship }
        : {};
    const completedChallenges = Array.isArray(raw.completedChallenges)
      ? [...raw.completedChallenges]
      : [];
    const completedMenuItems =
      raw.completedMenuItems && typeof raw.completedMenuItems === "object"
        ? Object.fromEntries(
            Object.entries(raw.completedMenuItems).map(([k, v]) => [
              k,
              Array.isArray(v) ? [...v] : [],
            ]),
          )
        : {};
    const rawStats =
      raw.stats && typeof raw.stats === "object" ? raw.stats : {};
    const stats = {
      wins: typeof rawStats.wins === "number" ? rawStats.wins : 0,
      losses: typeof rawStats.losses === "number" ? rawStats.losses : 0,
      partnerPicks:
        rawStats.partnerPicks && typeof rawStats.partnerPicks === "object"
          ? { ...rawStats.partnerPicks }
          : {},
      barPlays:
        rawStats.barPlays && typeof rawStats.barPlays === "object"
          ? { ...rawStats.barPlays }
          : {},
      drinks:
        rawStats.drinks && typeof rawStats.drinks === "object"
          ? { ...rawStats.drinks }
          : {},
    };
    const rawTalked =
      raw.talkedToday && typeof raw.talkedToday === "object"
        ? raw.talkedToday
        : {};
    const talkedToday = {
      day: typeof rawTalked.day === "number" ? rawTalked.day : day,
      ids: Array.isArray(rawTalked.ids) ? [...rawTalked.ids] : [],
    };
    const seenNpcTopics =
      raw.seenNpcTopics && typeof raw.seenNpcTopics === "object"
        ? Object.fromEntries(
            Object.entries(raw.seenNpcTopics).map(([k, v]) => [
              k,
              Array.isArray(v) ? [...v] : [],
            ]),
          )
        : {};
    const seenIntros = Array.isArray(raw.seenIntros) ? [...raw.seenIntros] : [];
    const seenFinaleCelebration = Boolean(raw.seenFinaleCelebration);
    const basicTutorialDone = Boolean(
      raw.basicTutorialDone ||
      beaten.includes("girasol") ||
      completedChallenges.includes("c_girasol_1v1"),
    );
    return {
      version: STORY_SAVE_VERSION,
      unlockedBars: unlocked,
      beatenBars: beaten,
      day,
      timeMin,
      playedToday,
      wallet,
      tabSaved: saved,
      tabPaid: paid,
      discoveredPlaces,
      newPlaces,
      friendship,
      completedChallenges,
      completedMenuItems,
      stats,
      talkedToday,
      seenNpcTopics,
      seenIntros,
      seenFinaleCelebration,
      basicTutorialDone,
    };
  } catch {
    return createDefaultStoryProgress();
  }
}

function markBasicTutorialDone() {
  let changed = false;
  if (!storyProgress.basicTutorialDone) {
    storyProgress.basicTutorialDone = true;
    changed = true;
  }
  if (!storyProgress.unlockedBars.includes("girasol")) {
    storyProgress.unlockedBars.push("girasol");
    changed = true;
  }
  if (discoverPlace("girasol")) changed = true;
  if (changed) saveStoryProgress();
}

function getFriendshipState(barId) {
  const score = Number(
    (storyProgress.friendship && storyProgress.friendship[barId]) || 0,
  );
  if (score >= 2) return { score, label: "Amigo", cls: "friend" };
  if (score <= -2) return { score, label: "Enemigo", cls: "enemy" };
  return { score, label: "Neutro", cls: "neutral" };
}

function getFriendshipBadgeHtml(barId) {
  const friend = getFriendshipState(barId);
  if (friend.cls === "friend") {
    return `<span class="friendship-pill friend">🤝 Amigo</span>`;
  }
  if (friend.cls === "enemy") {
    return `<span class="friendship-pill enemy">😤 Enemigo</span>`;
  }
  return "";
}

function hasTalkedTodayWith(barId) {
  if (!barId) return false;
  if (
    !storyProgress.talkedToday ||
    storyProgress.talkedToday.day !== storyProgress.day
  ) {
    return false;
  }
  return (
    Array.isArray(storyProgress.talkedToday.ids) &&
    storyProgress.talkedToday.ids.includes(barId)
  );
}

function markTalkedTodayWith(barId) {
  if (!barId) return;
  if (
    !storyProgress.talkedToday ||
    storyProgress.talkedToday.day !== storyProgress.day
  ) {
    storyProgress.talkedToday = { day: storyProgress.day, ids: [] };
  }
  if (!Array.isArray(storyProgress.talkedToday.ids)) {
    storyProgress.talkedToday.ids = [];
  }
  if (!storyProgress.talkedToday.ids.includes(barId)) {
    storyProgress.talkedToday.ids.push(barId);
  }
  saveStoryProgress();
}

function adjustFriendship(barId, delta) {
  if (!storyProgress.friendship) storyProgress.friendship = {};
  const prev = Number(storyProgress.friendship[barId] || 0);
  storyProgress.friendship[barId] = Math.max(-5, Math.min(5, prev + delta));
  saveStoryProgress();
  return getFriendshipState(barId);
}

function discoverPlace(placeId) {
  if (!placeId) return false;
  if (!Array.isArray(storyProgress.discoveredPlaces))
    storyProgress.discoveredPlaces = ["girasol"];
  if (!Array.isArray(storyProgress.newPlaces)) storyProgress.newPlaces = [];
  if (storyProgress.discoveredPlaces.includes(placeId)) return false;
  storyProgress.discoveredPlaces.push(placeId);
  if (!storyProgress.newPlaces.includes(placeId))
    storyProgress.newPlaces.push(placeId);
  saveStoryProgress();
  return true;
}

let storyProgress = loadStoryProgress();
let isStoryMode = false;
let activeStoryStake = null; // { barId, item, rivalItem }
let selectedMapBarId =
  storyProgress.unlockedBars.find((id) => Boolean(STORY_BARS[id])) || "girasol";
let WIN_SCORE = Number(selectWinScore && selectWinScore.value) || 11;
const SG_BOUNDS = {
  minLat: 38.3258,
  maxLat: 38.3318,
  minLng: -0.519,
  maxLng: -0.5105,
};

function saveStoryProgress() {
  try {
    storyProgress.version = STORY_SAVE_VERSION;
    localStorage.setItem(STORY_STORAGE_KEY, JSON.stringify(storyProgress));
  } catch {}
}

const RIVAL_QUIPS = {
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

const RIVAL_CALLOUTS = {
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

function setPortraitEmotion(
  el,
  emotion = "reposo",
  autoResetMs = 0,
  fallbackEmo = "reposo",
) {
  if (!el) return;
  if (!el.classList.contains("portrait-box")) el.classList.add("portrait-box");
  for (const cls of [...el.classList]) {
    if (cls.startsWith("emo-")) el.classList.remove(cls);
  }
  el.classList.add(`emo-${emotion}`);
  if (el._emoTimer) {
    clearTimeout(el._emoTimer);
    el._emoTimer = null;
  }
  if (autoResetMs > 0 && emotion !== fallbackEmo) {
    el._emoTimer = setTimeout(() => {
      el._emoTimer = null;
      setPortraitEmotion(el, fallbackEmo, 0);
    }, autoResetMs);
  }
}

function getCalloutEmotion(key, rId) {
  if (key === "ai_empty")
    return getCharacterIdForBar(rId) === "nico" ? "triste" : "nervioso";
  if (key === "ai_out_self") return rId === "noupinet" ? "enfadado" : "triste";
  if (
    key === "player_out_rival" ||
    key === "player_out_self" ||
    key === "boliche_player_out"
  )
    return "burlon";
  if (key === "ai_out_rival" || key === "boliche_ai_out") return "sorprendido";
  if (key === "ai_draw_cedes") return "guino";
  if (key === "ai_draw_starts") return "alegre";
  if (key === "tie") return "pensativo";
  if (key === "ai_throw") return "hablar";
  return "hablar";
}

function rivalCallout(key, fallback) {
  const rId = getRivalBarId();
  const dict = RIVAL_CALLOUTS[getRivalQuipKey(rId)];
  const friend = getFriendshipState(rId);
  if (rivalToastAvatar && !inAdvancedTutorial && !tutorialStep) {
    let emo = getCalloutEmotion(key, rId);
    let restEmo = "reposo";
    if (friend.cls === "friend") {
      restEmo = "alegre";
      if (key === "player_start" || key === "draw_start") emo = "guino";
    } else if (friend.cls === "enemy") {
      restEmo = "enfadado";
      if (key === "player_start" || key === "ai_start") emo = "burlon";
    }
    setPortraitEmotion(rivalToastAvatar, emo, 2400, restEmo);
  }
  let txt = (dict && dict[key]) || fallback;
  txt = String(txt).replace(/\{player\}/g, getPlayerDisplayName());
  if (
    (key === "player_start" || key === "draw_start") &&
    friend.cls === "friend"
  ) {
    txt = `💚 <em>¡Qué alegría verte, ${getPlayerDisplayName()}!</em> ${txt}`;
  } else if (
    (key === "player_start" || key === "draw_start") &&
    friend.cls === "enemy"
  ) {
    txt = `💢 <em>A ver qué haces hoy, ${getPlayerDisplayName()}…</em> ${txt}`;
  }
  return txt;
}

const LEGACY_CHAR_TO_QUIP_KEY = {
  nico: "girasol",
  curtis: "curtis",
  guille: "raco",
  valeria: "bendito",
  sercongo: "noupinet",
  maribel: "maribel",
  lorena: "cafealba",
  kai: "playasangabriel",
};

function getCharacterIdForBar(barId) {
  return (STORY_BARS[barId] && STORY_BARS[barId].characterId) || barId;
}

function getRivalQuipKey(barId) {
  const charId = getCharacterIdForBar(barId);
  return LEGACY_CHAR_TO_QUIP_KEY[charId] || barId;
}

function getRivalPortraitSVG(size = 92, barId = currentBar) {
  return portraitSVG(size, getCharacterIdForBar(barId));
}

function exitAdvancedTutorialState() {
  inAdvancedTutorial = false;
  isAdvDemoShot = false;
  if (advSpeakTimer) {
    clearTimeout(advSpeakTimer);
    advSpeakTimer = null;
  }
  if (advStepNav) advStepNav.style.display = "none";
  if (tutorialTopWrap)
    tutorialTopWrap.classList.remove("is-adv-docked", "is-speaking");
  if (btnTutorialInfoTop) btnTutorialInfoTop.style.display = "none";
  if (btnTutorialRepeatAdv) btnTutorialRepeatAdv.style.display = "none";
}

function getAdvShortPrompt(stepCfg) {
  if (!stepCfg || !stepCfg.html) return "👇 Ejecuta el tiro.";
  const idxHand = stepCfg.html.indexOf("👇");
  if (idxHand !== -1) {
    const rest = stepCfg.html
      .slice(idxHand)
      .replace(/^👇\s*/, "")
      .replace(
        /^((?:<[^>]+>)*)([a-záéíóúñ])/,
        (_, tags, ch) => tags + ch.toUpperCase(),
      );
    return `👇 ${rest}`;
  }
  const parts = stepCfg.html.split(/<br\s*\/?>\s*<br\s*\/?>/i);
  return parts[parts.length - 1].trim();
}

const _twTimers = new WeakMap();

function cancelDialogTypewriter(el) {
  if (!el) return;
  const prev = _twTimers.get(el);
  if (prev) {
    clearTimeout(prev);
    _twTimers.delete(el);
  }
}

function renderDialogTypewriter(
  el,
  html,
  { characterId, emotion = "hablar", charDelayMs = 22, startDelayMs = 0 } = {},
) {
  if (!el) return;
  const raw = String(html || "");
  cancelDialogTypewriter(el);
  el.innerHTML = raw;
  if (!raw.replace(/<[^>]+>/g, "").trim()) return;

  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const segments = [];
  let node;
  while ((node = walker.nextNode())) {
    const text = node.textContent || "";
    if (!text) continue;
    segments.push({ node, chars: Array.from(text) });
    node.textContent = "";
  }
  if (!segments.length) return;

  let segIdx = 0;
  let charIdx = 0;
  let spokenCount = 0;

  const step = () => {
    while (segIdx < segments.length && charIdx >= segments[segIdx].chars.length) {
      segIdx++;
      charIdx = 0;
    }
    if (segIdx >= segments.length) {
      _twTimers.delete(el);
      return;
    }
    const seg = segments[segIdx];
    const ch = seg.chars[charIdx++];
    seg.node.textContent += ch;

    if (/[\p{L}\p{N}]/u.test(ch)) {
      if (spokenCount % 2 === 0) {
        playVoiceBlip(characterId, ch, emotion);
      }
      spokenCount++;
    }

    const isPause = ch === "." || ch === "!" || ch === "?" || ch === "…";
    const isSoftPause = ch === "," || ch === ";" || ch === ":";
    const delay = isPause ? 70 : isSoftPause ? 44 : charDelayMs;
    const id = setTimeout(step, delay);
    _twTimers.set(el, id);
  };

  if (startDelayMs > 0) {
    _twTimers.set(el, setTimeout(step, startDelayMs));
  } else {
    step();
  }
}

function setAdvDockedBubbleText(html, emotion = "hablar") {
  if (!tutorialText) return;
  cancelDialogTypewriter(tutorialText);
  tutorialText.innerHTML = html;
  const speaker = document.getElementById("tutorial-speaker");
  if (tutorialTopWrap && tutorialTopWrap.classList.contains("is-adv-docked")) {
    tutorialTopWrap.classList.add("is-speaking");
    setPortraitEmotion(speaker, emotion, 1900, "reposo");
    if (advSpeakTimer) clearTimeout(advSpeakTimer);
    advSpeakTimer = setTimeout(() => {
      advSpeakTimer = null;
      if (tutorialTopWrap) tutorialTopWrap.classList.remove("is-speaking");
    }, 1850);
  }
}

function updateRivalPortraits() {
  const rId =
    inAdvancedTutorial || tutorialStep >= 101
      ? "sercongo"
      : tutorialStep >= 1
        ? "nico"
        : getRivalBarId();
  const speaker = document.getElementById("tutorial-speaker");
  if (speaker) speaker.innerHTML = getRivalPortraitSVG(92, rId);
  if (rivalToastAvatar) {
    const oldSvg = rivalToastAvatar.querySelector("svg");
    if (oldSvg) oldSvg.remove();
    rivalToastAvatar.insertAdjacentHTML(
      "beforeend",
      getRivalPortraitSVG(42, rId),
    );
  }
}

function ensureRivalAvatar() {
  if (!rivalToastAvatar || rivalToastAvatar.querySelector("svg")) return;
  rivalToastAvatar.insertAdjacentHTML(
    "beforeend",
    getRivalPortraitSVG(42, getRivalBarId()),
  );
}

function setRivalMessage(html, isImportant = false) {
  if (!rivalToast || !rivalToastMsg || !rivalToastName) return;
  if (inAdvancedTutorial) {
    rivalToast.classList.remove("visible");
    if (
      html &&
      !advEmbedMode &&
      tutorialTopWrap &&
      tutorialTopWrap.classList.contains("is-adv-docked") &&
      html !== "Lanzamiento..." &&
      html !== "Lanzamiento de precisión..." &&
      html !== "Tutorial avanzado con Sercongo."
    ) {
      setAdvDockedBubbleText(html);
    }
    return;
  }
  ensureRivalAvatar();
  rivalToastName.textContent = getRivalName();
  rivalToastMsg.innerHTML = html || "";
  // In 2v2 mode, omit superficial chatter toasts for cleanliness (keep confirmation dialogs)
  if (doublesMode || tutorialStep || tutorialAwaitingAck) {
    rivalToast.classList.remove("visible");
    return;
  }
  rivalToast.classList.add("visible");
  if (isImportant && rivalToast.classList.contains("minimized")) {
    rivalToast.classList.add("has-unread");
  }
}

function showRivalComment(eventKey) {
  if (!isStoryMode || !rivalToast || !rivalToastMsg || !rivalToastName) return;
  const barInfo = STORY_BARS[currentBar];
  const rId = getRivalBarId();
  const qKey = getRivalQuipKey(rId);
  const pool = RIVAL_QUIPS[qKey] && RIVAL_QUIPS[qKey][eventKey];
  if (!barInfo || !pool || !pool.length) return;
  const text = pool[Math.floor(Math.random() * pool.length)];
  const emo =
    eventKey === "round_win_ai"
      ? "celebrar"
      : eventKey === "ai_good"
        ? "alegre"
        : eventKey === "round_tie"
          ? "pensativo"
          : eventKey === "boliche_out"
            ? "sorprendido"
            : rId === "noupinet"
              ? "enfadado"
              : getCharacterIdForBar(rId) === "nico"
                ? "triste"
                : "sorprendido";
  setPortraitEmotion(
    rivalToastAvatar,
    emo,
    3000,
    getFriendshipState(rId).cls === "friend"
      ? "alegre"
      : getFriendshipState(rId).cls === "enemy"
        ? "enfadado"
        : "reposo",
  );
  setRivalMessage(
    String(text).replace(/\{player\}/g, getPlayerDisplayName()),
    true,
  );
}

if (btnRivalToggle && rivalToast) {
  btnRivalToggle.addEventListener("click", (e) => {
    e.stopPropagation();
    rivalToast.classList.add("minimized");
    rivalToast.classList.remove("has-unread");
  });
}
if (rivalToastAvatar && rivalToast) {
  rivalToastAvatar.addEventListener("click", () => {
    if (rivalToast.classList.contains("minimized")) {
      rivalToast.classList.remove("minimized", "has-unread");
    } else {
      rivalToast.classList.add("minimized");
    }
  });
}

let customMatchConfig = null;

function getRivalBarId() {
  return (customMatchConfig && customMatchConfig.rivalId) || currentBar;
}

function getDifficultyBarId() {
  return (customMatchConfig && customMatchConfig.difficultyId) || currentBar;
}

function getRivalName() {
  const bar = STORY_BARS[getRivalBarId()];
  return bar && bar.rival ? bar.rival : "el rival";
}

function getRivalShortName() {
  const full = getRivalName();
  return full.split(" ")[0] || full;
}

function formatEur(val) {
  return `${val.toFixed(2).replace(".", ",")} €`;
}

function setObstacleDrinkAppearance(playerItem, rivalItem) {
  if (!playerItem || doublesMode) {
    obstacleEnabled = false;
    coffeeGroup.visible = false;
    playerCoffeeGroup.visible = false;
    rivalObstacleR = OBSTACLE_R;
    playerObstacleR = OBSTACLE_R;
    return;
  }
  obstacleEnabled = true;
  const rItem = rivalItem || playerItem;
  const getDrinkType = (item) =>
    item.id === "solo"
      ? "espresso"
      : item.id === "lata"
        ? "can"
        : item.id === "quinto" || item.id === "tercio"
          ? "bottle"
          : item.id === "vermut"
            ? "vermut"
            : item.id === "tortilla"
              ? "tortilla"
              : "tall";
  const getDrinkRadius = (item, type) =>
    type === "espresso"
      ? ESPRESSO_R
      : type === "can"
        ? CAN_R
        : item.id === "quinto"
          ? QUINTO_R
          : item.id === "tercio"
            ? TERCIO_R
            : type === "vermut"
              ? VERMUT_R
              : type === "tortilla"
                ? TORTILLA_R
                : item.id === "tiempo" || item.id === "hielo"
                  ? TALL_NOSAUCER_R
                  : OBSTACLE_R;
  const rType = getDrinkType(rItem);
  const pType = getDrinkType(playerItem);
  rivalObstacleType = rType;
  playerObstacleType = pType;
  rivalDrink.setStyle(rType, rItem.liquid, rItem.foam, rItem.id);
  rivalObstacleR = getDrinkRadius(rItem, rType);
  playerDrink.setStyle(
    pType,
    playerItem.liquid,
    playerItem.foam,
    playerItem.id,
  );
  playerObstacleR = getDrinkRadius(playerItem, pType);
  coffeeGroup.visible = true;
  playerCoffeeGroup.visible = true;
  positionDrinkObstacles();
  clearWetRings();
  if (isColdDrink(rItem))
    spawnWetRing(
      obstaclePos.x,
      obstaclePos.z,
      rivalObstacleR,
      1.0,
      "growing",
      isCoffeeRingDrink(rItem) ? "coffee" : "water",
    );
  if (isColdDrink(playerItem))
    spawnWetRing(
      playerObstaclePos.x,
      playerObstaclePos.z,
      playerObstacleR,
      1.0,
      "growing",
      isCoffeeRingDrink(playerItem) ? "coffee" : "water",
    );
}

function formatAssistLabel(level) {
  if (level === "full") return "guía completa";
  if (level === "medium") return "guía media";
  if (level === "expert") return "solo arrastre";
  return "guía corta";
}

function getCurrentMapObjective() {
  if (!storyProgress.basicTutorialDone) {
    return {
      barId: "elllaut",
      text: "Habla con Nico en El Llaut para aprender a jugar",
    };
  }
  if (isNightClosed()) {
    return {
      barId: null,
      text: "🌙 Todo ha cerrado por hoy. Toca irse a dormir.",
    };
  }
  const done = getCompletedChallenges();
  const available = STORY_CHALLENGES.filter(
    (c) => !done.includes(c.id) && c.requires.every((r) => done.includes(r)),
  );
  // 1. Prioritize active-window 2v2 challenges
  for (const ch of available) {
    if (ch.mode !== "2v2") continue;
    const ev = getActiveEventForBar(ch.barId);
    if (ev && ev.id === ch.id && ev.inTimeWindow) {
      const partnerName =
        STORY_BARS[getSelectedPartnerForEvent(ev)]?.rival
          ?.split(" ")[0]
          .replace(/"/g, "") || "tu pareja";
      return {
        barId: ch.barId,
        text: `${ch.title} con ${partnerName}`,
      };
    }
  }
  // 2. Otherwise pick next main (non-optional) available challenge, or optional if only that remains
  const nextCh = available.find((c) => !c.optional) || available[0] || null;
  if (nextCh && STORY_BARS[nextCh.barId]) {
    const bar = STORY_BARS[nextCh.barId];
    const rivalShort = bar.rival
      ? bar.rival.split(" ")[0].replace(/"/g, "")
      : "";
    const ev = getActiveEventForBar(nextCh.barId);
    const isOpen =
      nextCh.mode === "2v2"
        ? Boolean(ev && ev.inTimeWindow)
        : isBarOpenAt(nextCh.barId);
    if (isOpen) {
      return {
        barId: nextCh.barId,
        text:
          nextCh.mode === "2v2"
            ? `${nextCh.title}`
            : rivalShort
              ? `${rivalShort} me espera en ${bar.name}`
              : `Me esperan en ${bar.name}`,
      };
    }
    const opensAt =
      typeof nextCh.fromMin === "number"
        ? formatGameTime(nextCh.fromMin)
        : typeof bar.openFrom === "number"
          ? formatGameTime(bar.openFrom)
          : "08:30";
    return {
      barId: nextCh.barId,
      text:
        nextCh.mode === "2v2"
          ? `${nextCh.title}, abre a las ${opensAt}`
          : rivalShort
            ? `${rivalShort} me espera en ${bar.name} a partir de las ${opensAt}`
            : `Próxima partida en ${bar.name} a partir de las ${opensAt}`,
    };
  }
  return {
    barId: null,
    text: "🏆 ¡Has superado todo San Gabriel! Modo Libre desbloqueado.",
  };
}

const APP_VERSION = "v1.0.0";
const appVersionBadge = document.getElementById("app-version-badge");
if (appVersionBadge) appVersionBadge.textContent = APP_VERSION;

let lastAutoFocusedStepKey = null;
let autoFocusMapTimer = null;

function maybeAutoFocusMapObjective() {
  if (!storyMapModal || !storyMapModal.classList.contains("open") || !sgMap3D) {
    return;
  }
  if (typeof welcomeTourIdx === "number" && welcomeTourIdx >= 0) return;
  const obj = getCurrentMapObjective();
  if (!obj || !obj.barId) return;
  const stepKey = `${obj.barId}|${storyProgress.basicTutorialDone ? 1 : 0}|${getCompletedChallenges().join(",")}`;
  if (stepKey !== lastAutoFocusedStepKey) {
    lastAutoFocusedStepKey = stepKey;
    sgMap3D.focusBar(obj.barId, 280, 620);
  }
}

function refreshStoryUI() {
  if (sgMap3D) sgMap3D.setTimeOfDay(storyProgress.timeMin);
  const timeStr = `${formatGameTime(storyProgress.timeMin)} (${getTimeBandLabel(storyProgress.timeMin)})`;
  const summaryText = `📅 Día ${storyProgress.day} · 🕒 ${timeStr} · 💶 ${formatEur(storyProgress.wallet)}`;
  if (hudWallet) hudWallet.textContent = summaryText;
  const btnFreeMode = document.getElementById("btn-free-mode");
  if (btnFreeMode) {
    const freeUnlocked =
      storyProgress.beatenBars.includes("noupinet") || isDevMode();
    btnFreeMode.style.display = freeUnlocked ? "" : "none";
  }
  const devMenuWrap = document.getElementById("dev-menu-wrap");
  if (devMenuWrap) {
    devMenuWrap.style.display = isDevMode() ? "inline-flex" : "none";
  }
  const devMapStoryControls = document.getElementById("dev-map-story-controls");
  if (devMapStoryControls) {
    devMapStoryControls.style.display = isDevMode() ? "flex" : "none";
  }
  if (devHudControls) {
    devHudControls.style.display = isDevMode() ? "inline-flex" : "none";
  }
  if (btnStoryStats) btnStoryStats.textContent = `${summaryText} ▾`;
  const masteryRosterHtml = STORY_ORDER.filter(
    (id) =>
      storyProgress.unlockedBars.includes(id) ||
      storyProgress.beatenBars.includes(id) ||
      getBarMasteryLevel(id) > 0,
  )
    .map((id) => {
      const b = STORY_BARS[id];
      const name = b && b.rival ? b.rival.split(" ")[0] : id;
      const m = getBarMasteryLevel(id);
      const tag = m >= 3 ? "★" : m > 0 ? `⚡+${m}` : "Base";
      const col = m >= 3 ? "#fde047" : m > 0 ? "#7ee2a8" : "#9aa6b5";
      return `<span style="display:inline-flex;align-items:center;gap:3px;padding:1px 6px;border-radius:999px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);font-size:0.72rem;color:${col};">${b ? b.icon : ""} ${name} <strong>${tag}</strong></span>`;
    })
    .join(" ");
  storyStatsEl.innerHTML = `
    <div><strong>Jugador:</strong> ${getPlayerDisplayName()}</div>
    <div><strong>Hora actual:</strong> 🕒 ${timeStr}${isNightClosed() ? " · 🌙 Todo cerrado" : ""}</div>
    <div><strong>Ingresos al dormir:</strong> +${formatEur(DAILY_INCOME)}/día ${storyProgress.playedToday || storyProgress.wallet < 1.4 ? "(✓ disponible)" : "(juega 1 partida hoy)"}</div>
    <div><strong>Bares superados:</strong> ${storyProgress.beatenBars.length}/${STORY_ORDER.length}</div>
    ${masteryRosterHtml ? `<div style="display:flex;flex-direction:column;gap:4px;margin-top:2px;"><strong>⚡ Nivel compañeros (2vs2):</strong><div style="display:flex;flex-wrap:wrap;gap:4px;">${masteryRosterHtml}</div></div>` : ""}
    <div><strong>🍻 Invitado:</strong> ${formatEur(storyProgress.tabSaved)} · <strong>🧾 Pagado:</strong> ${formatEur(storyProgress.tabPaid)}</div>
    <button type="button" class="hud-btn" id="btn-stats-reset-progress" style="margin-top:6px; width:100%; background:rgba(232,110,84,0.14); border-color:rgba(232,110,84,0.45); color:#ffb8aa; font-size:0.78rem;">🔄 Reiniciar progreso</button>
  `;
  const btnStatsReset = document.getElementById("btn-stats-reset-progress");
  if (btnStatsReset) {
    btnStatsReset.addEventListener("click", () => {
      if (storyStatsEl) storyStatsEl.classList.remove("open");
      resetStoryProgressForAll();
    });
  }

  const btnSleep = document.getElementById("btn-map-sleep");
  if (btnSleep) {
    const night = isNightClosed();
    btnSleep.textContent = night
      ? "🌙 ¡Todo cerrado! Irse a dormir"
      : "🌙 Irse a dormir";
    btnSleep.style.background = night
      ? "rgba(230, 80, 90, 0.55)"
      : "rgba(54, 72, 128, 0.45)";
  }
  const btnWait = document.getElementById("btn-map-wait");
  if (btnWait) {
    btnWait.disabled = isNightClosed();
    btnWait.style.opacity = isNightClosed() ? "0.45" : "1";
  }
  const goalBubble = document.getElementById("sg-map-goal-bubble");
  const goalText = document.getElementById("sg-map-goal-text");
  const btnFocusGoal = document.getElementById("btn-map-focus-goal");
  if (goalBubble && goalText && btnFocusGoal) {
    const obj = getCurrentMapObjective();
    goalText.textContent = obj.text;
    if (obj.barId) {
      btnFocusGoal.style.display = "";
      btnFocusGoal.dataset.barId = obj.barId;
    } else {
      btnFocusGoal.style.display = "none";
      btnFocusGoal.dataset.barId = "";
    }
  }

  const btnDevRivalsEditor = document.getElementById("btn-dev-rivals-editor");
  if (btnDevRivalsEditor) {
    btnDevRivalsEditor.addEventListener("click", () => {
      if (devMenuPopover) devMenuPopover.classList.remove("open");
      activeAvatarCategory = "shirtStyle";
      openPlayerProfileEditor("girasol");
    });
  }
  const btnDevTogglePlaces = document.getElementById("btn-dev-toggle-places");
  if (btnDevTogglePlaces) {
    btnDevTogglePlaces.textContent = devShowAllPlaces
      ? "🗺️ Mostrar todos los lugares: SÍ"
      : "🗺️ Mostrar todos los lugares: NO";
  }

  document
    .querySelectorAll(".sg-landmark-pill[data-landmark-id]")
    .forEach((el) => {
      const lmId = el.getAttribute("data-landmark-id");
      const vis =
        (isDevMode() && devShowAllPlaces) ||
        (storyProgress.discoveredPlaces &&
          storyProgress.discoveredPlaces.includes(lmId));
      el.classList.toggle("is-hidden", !vis);
    });

  document.querySelectorAll("[data-bar]").forEach((opt) => {
    const id = opt.dataset.bar;
    const unlocked = storyProgress.unlockedBars.includes(id) || isDevMode();
    const cfg = BAR_CONFIGS[id];
    opt.disabled = !unlocked;
    opt.classList.toggle("locked", !unlocked);
    opt.innerHTML = unlocked
      ? `<span>${cfg ? cfg.label : id}</span>`
      : `<span>${cfg ? cfg.label : id}</span><span>🔒</span>`;
    opt.title = unlocked
      ? ""
      : "Gana en el bar anterior (Modo Historia) para desbloquear";
  });

  renderSanGabrielMarkers();
  maybeAutoFocusMapObjective();
  if (
    selectedMapBarId &&
    sgBarDetailEl &&
    sgBarDetailEl.classList.contains("open")
  ) {
    selectMapBar(selectedMapBarId, true);
  }
}

function renderSanGabrielMarkers() {
  const layer = document.getElementById("sg-pins-layer");
  if (!layer) return;

  const goalObj = getCurrentMapObjective();
  const storyDone = isStoryCampaignCompleted();
  const pins = [];
  Object.entries(STORY_BARS).forEach(([id, bar]) => {
    if (bar.comingSoon && !storyDone && !(isDevMode() && devShowComingSoon))
      return;
    const discovered =
      (bar.comingSoon && storyDone) ||
      (isDevMode() &&
        (devShowAllPlaces || (bar.comingSoon && devShowComingSoon))) ||
      (storyProgress.discoveredPlaces &&
        storyProgress.discoveredPlaces.includes(id));
    if (!discovered) return;
    const unlocked =
      !isBarComingSoonBlocked(bar) &&
      (storyProgress.unlockedBars.includes(id) || isDevMode());
    const beaten = storyProgress.beatenBars.includes(id);
    const isSel = selectedMapBarId === id;
    const isNew =
      Array.isArray(storyProgress.newPlaces) &&
      storyProgress.newPlaces.includes(id);
    const isOpenNow = isBarOpenAt(id);
    const tutorialPending = !storyProgress.basicTutorialDone;
    const activeEvent = tutorialPending ? null : getActiveEventForBar(id);
    const hasEvent = tutorialPending
      ? id === "elllaut" && unlocked
      : Boolean(activeEvent && unlocked && activeEvent.inTimeWindow);
    const eventBadge = tutorialPending
      ? hasEvent
        ? "🎓 Tutorial"
        : ""
      : hasEvent
        ? activeEvent.mode === "2v2"
          ? "📩 2v2"
          : "⭐ Reto"
        : "";

    pins.push({
      id,
      icon: bar.icon,
      name: bar.name,
      title: `${bar.name}${bar.scheduleLabel ? ` (${bar.scheduleLabel})` : ""}${hasEvent ? ` · ${activeEvent ? activeEvent.title : "Tutorial básico"}` : ""}`,
      unlocked,
      beaten,
      isSel,
      isNew,
      isOpenNow,
      hasEvent,
      eventBadge,
      isGoal: Boolean(goalObj && goalObj.barId === id),
    });
  });

  if (sgMap3D) {
    sgMap3D.syncPins(pins);
  }
}

const dailyRivalOrders = {};

function getDailyRivalOrder(barId) {
  const bar = STORY_BARS[barId];
  if (!bar || !Array.isArray(bar.menu) || !bar.menu.length) return null;
  if (bar.rivalOrder) {
    const fixed = bar.menu.find((m) => m.id === bar.rivalOrder);
    if (fixed) return fixed;
  }
  const key = `${storyProgress.day}_${barId}`;
  if (!dailyRivalOrders[key]) {
    dailyRivalOrders[key] =
      bar.menu[Math.floor(Math.random() * bar.menu.length)];
  }
  return dailyRivalOrders[key];
}

function getCompletedMenuItemsForBar(barId) {
  if (
    !storyProgress.completedMenuItems ||
    typeof storyProgress.completedMenuItems !== "object"
  ) {
    storyProgress.completedMenuItems = {};
  }
  const list = storyProgress.completedMenuItems[barId];
  return Array.isArray(list) ? list : [];
}

function markMenuItemCompleted(barId, itemId) {
  if (!barId || !itemId) return;
  if (
    !storyProgress.completedMenuItems ||
    typeof storyProgress.completedMenuItems !== "object"
  ) {
    storyProgress.completedMenuItems = {};
  }
  if (!Array.isArray(storyProgress.completedMenuItems[barId])) {
    storyProgress.completedMenuItems[barId] = [];
  }
  if (!storyProgress.completedMenuItems[barId].includes(itemId)) {
    storyProgress.completedMenuItems[barId].push(itemId);
  }
}

const DIFFICULTY_TIER_LABELS = {
  1: "Suave",
  2: "Serio",
  3: "Maestro",
  4: "Sin guía · Extra",
};

function getMaxCompletedDifficultyTier(barId) {
  const bar = STORY_BARS[barId];
  if (!bar || !Array.isArray(bar.menu)) return 0;
  const completed = getCompletedMenuItemsForBar(barId);
  let maxTier = 0;
  for (const item of bar.menu) {
    if (!completed.includes(item.id)) continue;
    const tier = Number(item.difficultyTier || 1);
    if (tier > maxTier) maxTier = tier;
  }
  return maxTier;
}

const STORY_CARRYOVER_KEY = "petanca3d_carryover_v1";

function loadStoryCarryover() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORY_CARRYOVER_KEY) || "null");
    if (!raw || typeof raw !== "object") {
      return { keptCosmeticsBars: [], keptMastery: {} };
    }
    return {
      keptCosmeticsBars: Array.isArray(raw.keptCosmeticsBars)
        ? raw.keptCosmeticsBars
        : [],
      keptMastery:
        raw.keptMastery && typeof raw.keptMastery === "object"
          ? raw.keptMastery
          : {},
    };
  } catch {
    return { keptCosmeticsBars: [], keptMastery: {} };
  }
}

let storyCarryover = loadStoryCarryover();

function getBarMasteryLevel(barId) {
  const maxTier = getMaxCompletedDifficultyTier(barId);
  const current = maxTier > 1 ? maxTier - 1 : 0;
  const kept =
    storyCarryover &&
    storyCarryover.keptMastery &&
    typeof storyCarryover.keptMastery[barId] === "number"
      ? storyCarryover.keptMastery[barId]
      : 0;
  return Math.max(current, kept);
}

function getMasteryBadgeHtml(barId) {
  const mastery = getBarMasteryLevel(barId);
  if (mastery >= 3) {
    return `<span title="Maestría máxima desbloqueada para 2 vs 2" style="padding:1px 7px;border-radius:999px;font-size:0.7rem;font-weight:700;background:rgba(253,224,71,0.18);border:1px solid rgba(253,224,71,0.5);color:#fde047;">★ Maestría máx.</span>`;
  }
  if (mastery > 0) {
    return `<span title="Nivel mejorado como compañero en 2 vs 2" style="padding:1px 7px;border-radius:999px;font-size:0.7rem;font-weight:700;background:rgba(126,226,168,0.16);border:1px solid rgba(126,226,168,0.45);color:#7ee2a8;">⚡ Nivel +${mastery} (2vs2)</span>`;
  }
  return `<span title="Supera niveles altos de su carta para mejorarlo en 2 vs 2" style="padding:1px 7px;border-radius:999px;font-size:0.7rem;font-weight:600;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.16);color:#aeb7c2;">Nivel base</span>`;
}

function getCartaCompletionSummary(barId) {
  const bar = STORY_BARS[barId];
  if (!bar || !Array.isArray(bar.menu) || !bar.menu.length) {
    return { doneCount: 0, totalCount: 0 };
  }
  const completed = getCompletedMenuItemsForBar(barId);
  const maxTier = getMaxCompletedDifficultyTier(barId);
  let doneCount = 0;
  for (const item of bar.menu) {
    const tier = Number(item.difficultyTier || 1);
    if (completed.includes(item.id) || (maxTier > 0 && tier <= maxTier)) {
      doneCount += 1;
    }
  }
  return { doneCount, totalCount: bar.menu.length };
}

function getTacticalProfileMeta(barId) {
  const charId = getCharacterIdForBar(barId);
  const prof = AI_TACTICAL_PROFILES[charId] || AI_TACTICAL_PROFILES[barId];
  if (!prof) {
    return {
      label: "Equilibrado",
      tacticDesc: "Combina arrime y despeje según la situación de la mesa.",
    };
  }
  return {
    label: prof.label || prof.style || "Equilibrado",
    tacticDesc: prof.tacticDesc || "",
  };
}

function getCartaItemRestriction(item) {
  if (item && item.postStoryOnly && !isStoryCampaignCompleted() && !isDevMode()) {
    return "Completa la historia";
  }
  return null;
}

function buildCartaButtons(
  container,
  barId,
  rivalItem,
  onAfterSelect,
  activeEvent = getActiveEventForBar(barId),
) {
  const barInfo = STORY_BARS[barId];
  if (!container || !barInfo || !barInfo.menu) return;
  container.innerHTML = "";

  const is2v2Event = Boolean(
    activeEvent && activeEvent.mode === "2v2" && activeEvent.inTimeWindow,
  );
  const barOpenNow = is2v2Event || isBarOpenAt(barId);
  const completedItems = getCompletedMenuItemsForBar(barId);
  const maxCompletedTier = getMaxCompletedDifficultyTier(barId);
  let anyAffordable = false;
  barInfo.menu.forEach((item) => {
    const totalRound = Number((item.price + rivalItem.price).toFixed(2));
    const canAfford = storyProgress.wallet >= totalRound;
    if (canAfford) anyAffordable = true;
    const restriction = barOpenNow ? getCartaItemRestriction(item) : null;
    const itemTier = Number(item.difficultyTier || 1);
    const isDirectlyCompleted = completedItems.includes(item.id);
    const isCoveredByHigherTier =
      !isDirectlyCompleted && maxCompletedTier > 0 && itemTier <= maxCompletedTier;
    const isCompleted = isDirectlyCompleted || isCoveredByHigherTier;
    const tierTag =
      DIFFICULTY_TIER_LABELS[itemTier] || `Nivel ${itemTier}`;
    const isDisabled = !canAfford || !barOpenNow || Boolean(restriction);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "carta-item";
    btn.disabled = isDisabled;
    if (isDisabled) btn.style.opacity = "0.45";
    const rightText = !barOpenNow
      ? "Cerrado"
      : restriction
        ? `🔒 ${restriction}`
        : is2v2Event
          ? `📩 2vs2 · ${formatEur(totalRound)}`
          : `Ronda: ${formatEur(totalRound)}`;
    const checkHtml = isCompleted
      ? `<span style="color:${isDirectlyCompleted ? "#4ade80" : "#86efac"}; font-weight:700; margin-right:4px;" title="${isDirectlyCompleted ? "Completado" : "Superado en un nivel superior"}">✓</span>`
      : "";
    btn.innerHTML = `
      <span>${checkHtml}${item.label} <small style="color:#aeb7c2;">(${formatEur(item.price)} · ${tierTag})</small></span>
      <span class="carta-item-price">${rightText}</span>
    `;
    btn.addEventListener("click", () => {
      if (isDisabled) return;
      if (
        barId === "noupinet" &&
        !isAdvTutorialFullyCompleted() &&
        !storyProgress.beatenBars.includes("noupinet")
      ) {
        showNouPinetTutorialInvite(barInfo);
        return;
      }
      isStoryMode = true;
      customMatchConfig = null;
      activeStoryStake = { barId, item, rivalItem };
      activeStoryChallengeId = activeEvent ? activeEvent.id : null;
      if (is2v2Event) {
        doublesMode = true;
        doublesConfig = {
          partnerBarId: getSelectedPartnerForEvent(activeEvent),
          rival1BarId: activeEvent.rival1BarId,
          rival2BarId: activeEvent.rival2BarId,
          barId,
        };
      } else {
        doublesMode = false;
        doublesConfig = null;
      }
      hasEnteredGame = true;
      cartaModal.classList.remove("open");
      closeStoryMap();
      applyBarSelection(barId, is2v2Event, { force: true });
      setObstacleDrinkAppearance(item, rivalItem);
      updateHUD(
        is2v2Event
          ? `🤝 Invitación 2 vs 2 · ${barInfo.name} · Ronda: ${item.label} + ${rivalItem.label}`
          : `Día ${storyProgress.day} · ${barInfo.name} · Ronda: ${item.label} + ${rivalItem.label} (${formatEur(totalRound)})`,
      );
      if (!Array.isArray(storyProgress.seenIntros)) {
        storyProgress.seenIntros = [];
      }
      if (
        activeEvent &&
        activeEvent.introDialog &&
        !storyProgress.seenIntros.includes(activeEvent.id)
      ) {
        storyProgress.seenIntros.push(activeEvent.id);
        saveStoryProgress();
        setTimeout(() => {
          showRivalDialog({
            barId,
            badge: `💬 ${barInfo.rival}`,
            title: activeEvent.introDialog.title,
            html: activeEvent.introDialog.text,
            emotion: activeEvent.introDialog.emotion || "hablar",
            buttons: [{ label: "¡A jugar!", primary: true }],
          });
        }, 320);
      }
      if (onAfterSelect) onAfterSelect();
    });
    container.appendChild(btn);
  });

  const practiceBtn = document.createElement("button");
  practiceBtn.type = "button";
  practiceBtn.className = "carta-item";
  practiceBtn.style.borderStyle = "dashed";
  practiceBtn.innerHTML = `<span>🎲 Modo práctica <small style="color:#aeb7c2;">(sin pedir nada · no avanza el día)</small></span><span class="carta-item-price">Gratis</span>`;
  practiceBtn.addEventListener("click", () => {
    storyProgress.timeMin = Math.min(23 * 60 + 30, storyProgress.timeMin + 45);
    saveStoryProgress();
    isStoryMode = false;
    customMatchConfig = null;
    activeStoryStake = null;
    setObstacleDrinkAppearance(null);
    hasEnteredGame = true;
    cartaModal.classList.remove("open");
    closeStoryMap();
    applyBarSelection(barId, false, { force: true });
    updateHUD(`Modo práctica · ${barInfo.name}`);
    if (onAfterSelect) onAfterSelect();
  });
  container.appendChild(practiceBtn);

  if (!anyAffordable) {
    const restBtn = document.createElement("button");
    restBtn.type = "button";
    restBtn.className = "carta-item";
    restBtn.style.background = "rgba(74, 159, 184, 0.25)";
    restBtn.innerHTML = `<span>☀️ Pasar al día siguiente para cobrar ingresos</span><span class="carta-item-price">+${formatEur(DAILY_INCOME)}</span>`;
    restBtn.addEventListener("click", () => passToNextDay(barId));
    container.appendChild(restBtn);
  }
}

const DAY_QUIPS = [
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

let lastDayQuipText = "";
let dayTransitionActive = false;

function pickMorningDayQuip() {
  const unlockedSet = new Set(["elllaut", "girasol"]);
  (storyProgress.unlockedBars || []).forEach((id) => {
    if (STORY_ORDER.includes(id)) unlockedSet.add(id);
  });
  (storyProgress.beatenBars || []).forEach((id) => {
    if (STORY_ORDER.includes(id)) unlockedSet.add(id);
  });
  const pool = DAY_QUIPS.filter((q) => unlockedSet.has(q.barId));
  const filtered = pool.filter((q) => q.text !== lastDayQuipText);
  const candidates = filtered.length ? filtered : pool.length ? pool : DAY_QUIPS;
  const chosen = candidates[Math.floor(Math.random() * candidates.length)];
  lastDayQuipText = chosen ? chosen.text : "";
  return chosen;
}

function passToNextDay(barId = selectedMapBarId || "girasol") {
  if (dayTransitionActive) return;
  dayTransitionActive = true;
  const overlay = document.getElementById("day-transition-overlay");
  const titleEl = document.getElementById("day-transition-title");
  const subEl = document.getElementById("day-transition-sub");
  const avatarEl = document.getElementById("day-transition-avatar");
  const msgEl = document.getElementById("day-transition-msg");

  const getsIncome = storyProgress.playedToday || storyProgress.wallet < 1.4;
  const gained = getsIncome ? DAILY_INCOME : 0;
  storyProgress.day += 1;
  storyProgress.timeMin = 8 * 60 + 30;
  storyProgress.playedToday = false;
  storyProgress.wallet = Number((storyProgress.wallet + gained).toFixed(2));
  saveStoryProgress();

  const quip = pickMorningDayQuip();

  if (!overlay) {
    refreshStoryUI();
    selectMapBar(barId, false);
    if (cartaModal.classList.contains("open")) openCartaForBar(barId);
    dayTransitionActive = false;
    return;
  }

  if (titleEl)
    titleEl.textContent = `☀️ Día ${storyProgress.day} en San Gabriel (08:30)`;
  if (subEl) {
    subEl.textContent = getsIncome
      ? `+${formatEur(DAILY_INCOME)} en tu cartera (Saldo: ${formatEur(storyProgress.wallet)})`
      : `Nuevo día · Sin paga diaria al no jugar ayer (Saldo: ${formatEur(storyProgress.wallet)})`;
  }
  if (avatarEl) {
    avatarEl.innerHTML = getRivalPortraitSVG(84, quip.barId);
    const restEmo = quip.barId === "bendito" ? "guino" : "alegre";
    setPortraitEmotion(avatarEl, "hablar", 2200, restEmo);
  }
  if (msgEl) msgEl.innerHTML = quip.text;

  const btnContinue = document.getElementById("btn-day-continue");
  const finish = () => {
    if (btnContinue) btnContinue.removeEventListener("click", finish);
    overlay.classList.remove("open");
    if (sgMap3D) {
      sgMap3D.setTimeOfDay(360, { immediate: true, lightsTo: 1 });
    }
    refreshStoryUI();
    if (cartaModal.classList.contains("open")) openCartaForBar(barId);
    setTimeout(() => {
      dayTransitionActive = false;
    }, 460);
  };

  const showMorningCard = () => {
    overlay.classList.add("open");
    if (btnContinue) {
      btnContinue.addEventListener("click", finish);
      setTimeout(() => btnContinue.focus(), 50);
    } else {
      overlay.addEventListener("click", finish, { once: true });
    }
  };

  if (sgMap3D && storyMapModal && storyMapModal.classList.contains("open")) {
    sgMap3D.animateNightAndLightsOut(showMorningCard);
  } else {
    showMorningCard();
  }
}

function closeMapBarDetail() {
  if (sgBarDetailEl) sgBarDetailEl.classList.remove("open");
}

function selectMapBar(barId, openCard = true) {
  selectedMapBarId = barId;
  const bar = STORY_BARS[barId];
  if (!bar) return;

  if (
    openCard &&
    barId === "elllaut" &&
    !storyProgress.basicTutorialDone &&
    welcomeTourIdx < 0
  ) {
    startTutorialStep1();
    return;
  }

  if (
    Array.isArray(storyProgress.newPlaces) &&
    storyProgress.newPlaces.includes(barId)
  ) {
    storyProgress.newPlaces = storyProgress.newPlaces.filter(
      (x) => x !== barId,
    );
    saveStoryProgress();
  }
  renderSanGabrielMarkers();

  const unlocked =
    !isBarComingSoonBlocked(bar) &&
    (storyProgress.unlockedBars.includes(barId) || isDevMode());
  const beaten = storyProgress.beatenBars.includes(barId);
  const openNow = isBarOpenAt(barId);
  const opensAtStr =
    typeof bar.openFrom === "number" ? formatGameTime(bar.openFrom) : "08:30";
  const statusText = isBarComingSoonBlocked(bar)
    ? "🔒 Próximamente"
    : !unlocked
      ? "🔒 Bloqueado"
      : !openNow
        ? `🕒 Cerrado (abre ${opensAtStr})`
        : beaten
          ? "✓ Superado · Abierto"
          : "Abierto";
  const pillCls =
    unlocked && openNow ? "sg-status-pill" : "sg-status-pill locked";

  const idx = STORY_ORDER.indexOf(barId);
  const prevBar = idx > 0 ? STORY_BARS[STORY_ORDER[idx - 1]] : null;
  const unlockHint = prevBar
    ? `🔒 Gana en ${prevBar.name} para desbloquear`
    : "🔒 Bloqueado";
  const rivalItem = unlocked ? getDailyRivalOrder(barId) : null;
  const friend = getFriendshipState(barId);
  const tactic = getTacticalProfileMeta(barId);
  const cartaProgress = getCartaCompletionSummary(barId);

  const rivalBoxHtml = bar.rival
    ? `
      <div class="story-rival-box" style="display:flex; gap:10px; align-items:center; margin:4px 0;">
        <div class="portrait-box portrait-static emo-reposo" style="flex-shrink:0; width:54px; height:54px; border-radius:50%; overflow:hidden; background:rgba(255,255,255,0.08); border:1px solid rgba(255,255,255,0.18);">
          ${getRivalPortraitSVG(54, barId)}
        </div>
        <div style="min-width:0; flex:1; line-height:1.4;">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <strong>${bar.rival}</strong> <span style="color:#f4c542;">(${bar.stars})</span>
            ${getMasteryBadgeHtml(barId)}
            ${getFriendshipBadgeHtml(barId)}
          </div>
          <div style="font-size:0.78rem; color:#dbe6f2; margin-top:2px;">🎯 <strong>Táctica:</strong> ${tactic.label}${tactic.tacticDesc ? ` <span style="color:#aeb7c2;">— ${tactic.tacticDesc}</span>` : ""}</div>
          ${rivalItem ? `<div><strong>Hoy pide:</strong> ${rivalItem.label} (${formatEur(rivalItem.price)})</div>` : ""}
          ${bar.quip ? `<div style="color:#b8c2ce; font-style:italic; font-size:0.78rem; margin-top:2px;">${bar.quip}</div>` : ""}
        </div>
      </div>
    `
    : "";

  const activeEvent = getActiveEventForBar(barId);
  const targetOpenMin =
    activeEvent && typeof activeEvent.fromMin === "number"
      ? activeEvent.fromMin
      : typeof bar.openFrom === "number"
        ? bar.openFrom
        : 8 * 60 + 30;
  const targetOpenStr = formatGameTime(targetOpenMin);
  const canWaitToday =
    !isNightClosed() && (storyProgress.timeMin || 570) < targetOpenMin;

  const needsAdvTutorial =
    unlocked &&
    barId === "noupinet" &&
    !isAdvTutorialFullyCompleted() &&
    !storyProgress.beatenBars.includes("noupinet");

  const is2v2EventNow = Boolean(
    activeEvent && activeEvent.mode === "2v2" && activeEvent.inTimeWindow,
  );
  const eventBannerHtml = is2v2EventNow
    ? render2v2InvitationBox(activeEvent)
    : activeEvent && activeEvent.mode === "2v2"
      ? `<div style="padding:6px 10px; border-radius:8px; background:rgba(255,255,255,0.05); border:1px solid rgba(244,197,66,0.28); font-size:0.78rem; color:#f4c542;">
           ⏰ Invitación 2 vs 2 disponible de ${formatGameTime(activeEvent.fromMin)} a ${formatGameTime(activeEvent.toMin)}.
         </div>`
      : "";

  sgBarDetailEl.innerHTML = `
    <div class="sg-bar-detail-head">
      <h3>${bar.icon} ${bar.name}</h3>
      <div style="display:flex;align-items:center;gap:6px;">
        <span class="${pillCls}">${statusText}</span>
        <button type="button" class="sg-bar-close-btn" id="btn-close-bar-detail" title="Cerrar" aria-label="Cerrar tarjeta">×</button>
      </div>
    </div>
    <div class="sg-bar-meta">
      <div>${bar.scheduleLabel ? `🕒 ${bar.scheduleLabel} · ` : ""}🎯 Mesa con ${formatAssistLabel(bar.assistLevel || "short")}</div>
      <div>${bar.desc}</div>
    </div>
    ${rivalBoxHtml}
    ${eventBannerHtml}
    ${
      needsAdvTutorial
        ? `<div style="padding:10px 12px; border-radius:10px; background:rgba(244,197,66,0.12); border:1px solid rgba(244,197,66,0.4); font-size:0.84rem; line-height:1.45;">
             <strong>🐙 Sercongo:</strong> «¡Este juego mola una montoná! Antes de echarnos la partida en El Nou Pinet, completa el <strong>Tutorial Avanzado</strong>.»
           </div>
           <button type="button" class="hud-btn" id="btn-noupinet-start-tut" style="background:var(--boliche); font-weight:700;">🚀 Comenzar tutorial</button>`
        : unlocked && rivalItem
          ? `<div style="font-size:0.82rem; font-weight:700; color:#f6d57a; margin-top:2px;">${openNow || is2v2EventNow ? (is2v2EventNow ? `📩 La Carta (${cartaProgress.doneCount}/${cartaProgress.totalCount} · elige ronda para 2 vs 2)` : `📋 La Carta (${cartaProgress.doneCount}/${cartaProgress.totalCount} · elige nivel del rival)`) : `🌙 Cerrado ahora (abre a las ${targetOpenStr})`}</div>
           ${!openNow && !is2v2EventNow ? `<button type="button" class="hud-btn" id="btn-wait-until-open" style="margin-top:4px; background:${canWaitToday ? "rgba(244, 197, 66, 0.22)" : "rgba(54, 72, 128, 0.45)"}; border-color:${canWaitToday ? "rgba(244, 197, 66, 0.55)" : "rgba(145, 175, 255, 0.55)"}; color:${canWaitToday ? "#ffe799" : "#dbe8ff"}; font-weight:700;">${canWaitToday ? `⏩ Esperar hasta las ${targetOpenStr}` : `🌙 Dormir hasta mañana (${targetOpenStr})`}</button>` : ""}
           <div class="carta-list" id="sg-bar-carta" style="margin:2px 0 0;"></div>`
          : `<button type="button" class="hud-btn" disabled style="opacity: 0.55; cursor: not-allowed;">${
              bar.comingSoon ? "🚧 Próximamente en San Gabriel" : unlockHint
            }</button>`
    }
  `;

  const closeBtn = document.getElementById("btn-close-bar-detail");
  if (closeBtn) closeBtn.addEventListener("click", closeMapBarDetail);

  sgBarDetailEl.querySelectorAll("[data-partner-pick]").forEach((pBtn) => {
    pBtn.addEventListener("click", () => {
      const evId = pBtn.dataset.eventId;
      const pId = pBtn.dataset.partnerPick;
      if (evId && pId) {
        selected2v2Partner[evId] = pId;
        selectMapBar(barId, true);
      }
    });
  });

  if (needsAdvTutorial) {
    const tutBtn = document.getElementById("btn-noupinet-start-tut");
    if (tutBtn) {
      tutBtn.addEventListener("click", () => {
        cartaModal.classList.remove("open");
        closeStoryMap();
        startAdvancedTutorial(0, false);
      });
    }
    if (openCard) {
      showNouPinetTutorialInvite(bar);
    }
    return;
  }

  if (unlocked && rivalItem) {
    const waitOpenBtn = document.getElementById("btn-wait-until-open");
    if (waitOpenBtn) {
      waitOpenBtn.addEventListener("click", () => {
        closeMapBarDetail();
        if (canWaitToday) {
          storyProgress.timeMin = targetOpenMin;
          saveStoryProgress();
          refreshStoryUI();
        } else {
          passToNextDay(barId);
        }
      });
    }
    const cartaContainer = document.getElementById("sg-bar-carta");
    buildCartaButtons(cartaContainer, barId, rivalItem, null, activeEvent);
  }
  if (openCard) {
    sgBarDetailEl.classList.add("open");
  }
}

/* =========================================================
   THREE.JS SCENE & LIGHTING
   ========================================================= */
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x16191d);
scene.fog = new THREE.Fog(0x16191d, 16, 36);

const camera = new THREE.PerspectiveCamera(
  46,
  window.innerWidth / window.innerHeight,
  0.1,
  100,
);
let hasWebGL = true;
let renderer;
try {
  renderer = new THREE.WebGLRenderer({
    antialias: true,
    failIfMajorPerformanceCaveat: false,
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  container.appendChild(renderer.domElement);
} catch (err) {
  hasWebGL = false;
  console.warn(
    "WebGL no disponible en este visor; iniciando en modo mapa 2D:",
    err,
  );
  const fallbackCanvas = document.createElement("canvas");
  fallbackCanvas.style.width = "100%";
  fallbackCanvas.style.height = "100%";
  container.appendChild(fallbackCanvas);
  renderer = {
    domElement: fallbackCanvas,
    capabilities: { maxTextureSize: 1024 },
    shadowMap: {},
    setSize() {},
    setPixelRatio() {},
    render() {},
  };
}

const ambient = new THREE.HemisphereLight(0xfff4e2, 0x262930, 0.45);
scene.add(ambient);

const sun = new THREE.DirectionalLight(0xfff3dc, 2.1);
sun.position.set(5, 10, 8);
sun.castShadow = true;
const maxShadowSize = Math.min(
  4096,
  renderer.capabilities.maxTextureSize || 2048,
);
sun.shadow.mapSize.set(maxShadowSize, maxShadowSize);
sun.shadow.bias = -0.0002;
sun.shadow.normalBias = 0.003;
sun.shadow.camera.near = 2;
sun.shadow.camera.far = 36;
sun.shadow.camera.left = -8.5;
sun.shadow.camera.right = 8.5;
sun.shadow.camera.top = 7.5;
sun.shadow.camera.bottom = -13.5;
scene.add(sun);

// Subtle cool shadow-side fill
const rimLight = new THREE.DirectionalLight(0xcfe0ff, 0.25);
rimLight.position.set(-7, 5, -6);
scene.add(rimLight);

// Sunny terrace environment map positioned in the forward reflection path so the varnished table gleams
if (hasWebGL) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x6e85a3);
  const sunDisc = new THREE.Mesh(
    new THREE.CircleGeometry(3.2, 32),
    new THREE.MeshBasicMaterial({ color: 0xfff8eb, side: THREE.DoubleSide }),
  );
  sunDisc.position.set(5, 10, 8);
  sunDisc.lookAt(0, 0, 0);
  envScene.add(sunDisc);
  const skyPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(32, 16),
    new THREE.MeshBasicMaterial({ color: 0xffe4bd, side: THREE.DoubleSide }),
  );
  skyPanel.position.set(4, 12, 10);
  skyPanel.lookAt(0, 0, 0);
  envScene.add(skyPanel);
  scene.environment = pmrem.fromScene(envScene, 0.04).texture;
  pmrem.dispose();
}

/* =========================================================
   TABLE TEXTURE (NANO BANANA PHOTO-STONE + LÍNEA DE SAQUE)
   ========================================================= */
function paintTableOverlay() {
  // Clean table surface without artificial dashed lines
}

function paintGirasolCornerStar(ctx, size) {
  // Stamp parallel to the left edge of the table (90° CW), star pointing inward toward center
  ctx.save();
  ctx.translate(size * 0.055, size * 0.855);
  ctx.rotate(Math.PI / 2);

  // 5-pointed amber-gold star outline facing inward toward the table
  ctx.strokeStyle = "rgba(232, 168, 72, 0.94)";
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  const outerR = 18;
  const innerR = 7.6;
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r - 28;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.stroke();

  ctx.fillStyle = "rgba(248, 250, 248, 0.92)";
  ctx.font = "800 23px Outfit, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("ESTRELLA", 0, 5);
  ctx.font = "700 10px Outfit, sans-serif";
  ctx.fillText("DEL BAR", 0, 18);
  ctx.restore();
}

function makeGirasolTableTextures() {
  const size = 1024;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "#30614b";
  ctx.fillRect(0, 0, size, size);
  paintTableOverlay(ctx, size, "rgba(232, 244, 236, 0.28)");
  paintGirasolCornerStar(ctx, size);

  const map = new THREE.CanvasTexture(c);
  map.anisotropy = 8;
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.Texture();
  bumpMap.anisotropy = 4;

  const img = new Image();
  img.onload = () => {
    ctx.drawImage(img, 0, 0, size, size);
    paintTableOverlay(ctx, size, "rgba(232, 244, 236, 0.28)");
    paintGirasolCornerStar(ctx, size);
    map.needsUpdate = true;
    bumpMap.image = img;
    bumpMap.needsUpdate = true;
  };
  img.src = "assets/table3d-girasol.jpg";

  return { map, bumpMap };
}

function paintRacoTableGraphics(ctx, size) {
  const ink = document.createElement("canvas");
  ink.width = size;
  ink.height = size;
  const ictx = ink.getContext("2d");

  const inkColor = "rgba(38, 27, 20, 0.82)";
  ictx.strokeStyle = inkColor;
  ictx.fillStyle = inkColor;
  ictx.lineJoin = "round";
  ictx.lineCap = "round";

  // 1. Left-edge vertical eco/wood certification stamp
  ictx.save();
  ictx.translate(size * 0.088, size * 0.49);
  const sw = size * 0.034;
  const sh = size * 0.23;
  ictx.lineWidth = 1.6;
  ictx.strokeRect(-sw / 2, -sh / 2, sw, sh);
  for (let i = 1; i <= 3; i++) {
    const yy = -sh / 2 + sw * i;
    ictx.beginPath();
    ictx.moveTo(-sw / 2, yy);
    ictx.lineTo(sw / 2, yy);
    ictx.stroke();
  }
  // Tiny icon marks inside top 3 boxes
  ictx.beginPath();
  ictx.arc(0, -sh / 2 + sw * 0.5, sw * 0.22, 0, Math.PI * 2);
  ictx.stroke();
  ictx.beginPath();
  ictx.moveTo(-sw * 0.22, -sh / 2 + sw * 1.68);
  ictx.lineTo(0, -sh / 2 + sw * 1.28);
  ictx.lineTo(sw * 0.22, -sh / 2 + sw * 1.68);
  ictx.closePath();
  ictx.stroke();
  ictx.beginPath();
  ictx.arc(0, -sh / 2 + sw * 2.5, sw * 0.24, 0, Math.PI * 1.5);
  ictx.stroke();
  // Vertical micro-text in lower box
  ictx.save();
  ictx.translate(0, sh * 0.14);
  ictx.rotate(-Math.PI / 2);
  ictx.font = `600 ${Math.round(size * 0.0085)}px Outfit, sans-serif`;
  ictx.textAlign = "center";
  ictx.textBaseline = "middle";
  ictx.fillText("100% MADERA CERTIFICADA", 0, -sw * 0.18);
  ictx.fillText("BOSQUES SOSTENIBLES", 0, sw * 0.18);
  ictx.restore();
  ictx.restore();

  // 2. Right-side double border lines + bracketed ends
  const lineX1 = size * 0.842;
  const lineX2 = size * 0.854;
  ictx.lineWidth = 2.2;
  ictx.beginPath();
  ictx.moveTo(lineX1, size * 0.015);
  ictx.lineTo(lineX1, size * 0.985);
  ictx.moveTo(lineX2, size * 0.015);
  ictx.lineTo(lineX2, size * 0.985);
  ictx.stroke();

  // Bracketed inner framing lines top & bottom around the wordmark
  ictx.lineWidth = 2.4;
  ictx.beginPath();
  ictx.moveTo(size * 0.822, size * 0.018);
  ictx.lineTo(size * 0.822, size * 0.115);
  ictx.quadraticCurveTo(size * 0.822, size * 0.132, size * 0.842, size * 0.132);
  ictx.moveTo(size * 0.822, size * 0.982);
  ictx.lineTo(size * 0.822, size * 0.885);
  ictx.quadraticCurveTo(size * 0.822, size * 0.868, size * 0.842, size * 0.868);
  ictx.stroke();

  // 3. Giant outlined "Heineken" wordmark along right edge (reading bottom-to-top)
  ictx.save();
  ictx.translate(size * 0.935, size * 0.5);
  ictx.rotate(-Math.PI / 2);
  ictx.font = `900 ${Math.round(size * 0.165)}px "Outfit", "Arial Black", sans-serif`;
  ictx.textAlign = "center";
  ictx.textBaseline = "middle";
  ictx.lineWidth = 2.8;
  ictx.strokeText("Heineken", 0, 0);
  ictx.restore();

  // Tiny ® mark near top of wordmark
  ictx.save();
  ictx.translate(size * 0.868, size * 0.048);
  ictx.lineWidth = 1.4;
  ictx.beginPath();
  ictx.arc(0, 0, size * 0.011, 0, Math.PI * 2);
  ictx.stroke();
  ictx.rotate(-Math.PI / 2);
  ictx.font = `700 ${Math.round(size * 0.012)}px sans-serif`;
  ictx.textAlign = "center";
  ictx.textBaseline = "middle";
  ictx.fillText("R", 0, 0);
  ictx.restore();

  // 4. Center-right 5-pointed hollow-ribbon star pointing left
  ictx.save();
  ictx.translate(size * 0.682, size * 0.495);
  ictx.rotate(-Math.PI / 2);
  const outerR = size * 0.145;
  const innerR = size * 0.056;
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? outerR : innerR;
    const ang = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push({ x: Math.cos(ang) * rad, y: Math.sin(ang) * rad });
  }
  // Draw each of the 5 star points as a double-stroked chevron with small gaps at inner valleys
  ictx.lineWidth = 2.6;
  for (let k = 0; k < 5; k++) {
    const prev = pts[(k * 2 + 9) % 10];
    const tip = pts[k * 2];
    const next = pts[(k * 2 + 1) % 10];
    const p1x = prev.x + (tip.x - prev.x) * 0.12;
    const p1y = prev.y + (tip.y - prev.y) * 0.12;
    const p2x = next.x + (tip.x - next.x) * 0.12;
    const p2y = next.y + (tip.y - next.y) * 0.12;
    ictx.beginPath();
    ictx.moveTo(p1x, p1y);
    ictx.lineTo(tip.x, tip.y);
    ictx.lineTo(p2x, p2y);
    ictx.stroke();

    // Inner parallel line for hollow-ribbon look
    const scaleIn = 0.84;
    ictx.beginPath();
    ictx.moveTo(p1x * scaleIn, p1y * scaleIn);
    ictx.lineTo(tip.x * scaleIn, tip.y * scaleIn);
    ictx.lineTo(p2x * scaleIn, p2y * scaleIn);
    ictx.stroke();
  }
  ictx.restore();

  // 5. "EST." & "1873" flanking the star (reading bottom-to-top)
  ictx.save();
  ictx.translate(size * 0.785, size * 0.595);
  ictx.rotate(-Math.PI / 2);
  ictx.font = `800 ${Math.round(size * 0.032)}px "Outfit", sans-serif`;
  ictx.textAlign = "center";
  ictx.textBaseline = "middle";
  ictx.lineWidth = 1.6;
  ictx.strokeText("EST.", 0, 0);
  ictx.restore();

  ictx.save();
  ictx.translate(size * 0.768, size * 0.39);
  ictx.rotate(-Math.PI / 2);
  ictx.font = `800 ${Math.round(size * 0.032)}px "Outfit", sans-serif`;
  ictx.textAlign = "center";
  ictx.textBaseline = "middle";
  ictx.lineWidth = 1.6;
  ictx.strokeText("1873", 0, 0);
  ictx.restore();

  // 6. Erode ink with deterministic scratches & corner wear so it looks genuinely weathered
  ictx.globalCompositeOperation = "destination-out";
  let seed = 4217;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  // Fine vertical grain erosion + scratches across the printed lines
  for (let i = 0; i < 420; i++) {
    const sx = rand() * size;
    const sy = rand() * size;
    const len = 12 + rand() * 55;
    const ang = (rand() - 0.5) * 1.4;
    ictx.strokeStyle = `rgba(0,0,0,${0.18 + rand() * 0.45})`;
    ictx.lineWidth = 0.8 + rand() * 2.1;
    ictx.beginPath();
    ictx.moveTo(sx, sy);
    ictx.lineTo(sx + Math.cos(ang) * len, sy + Math.sin(ang) * len);
    ictx.stroke();
  }
  // Extra scuffing near bottom-right corner (matching photo 2)
  for (let i = 0; i < 95; i++) {
    const sx = size * (0.7 + rand() * 0.29);
    const sy = size * (0.72 + rand() * 0.27);
    const r = 4 + rand() * 16;
    ictx.fillStyle = `rgba(0,0,0,${0.14 + rand() * 0.32})`;
    ictx.beginPath();
    ictx.arc(sx, sy, r, 0, Math.PI * 2);
    ictx.fill();
  }

  ctx.save();
  ctx.drawImage(ink, 0, 0);
  // Subtle pale surface scuff scratches on the laminate itself (catches light)
  ctx.strokeStyle = "rgba(248, 240, 226, 0.14)";
  for (let i = 0; i < 110; i++) {
    const sx = size * (0.55 + rand() * 0.43);
    const sy = size * (0.58 + rand() * 0.4);
    const len = 18 + rand() * 65;
    const ang = -0.7 + (rand() - 0.5) * 1.1;
    ctx.lineWidth = 0.8 + rand() * 1.4;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + Math.cos(ang) * len, sy + Math.sin(ang) * len);
    ctx.stroke();
  }
  ctx.restore();
}

function makeRacoTableTextures() {
  const size = 1024;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "#b99c79";
  ctx.fillRect(0, 0, size, size);
  paintRacoTableGraphics(ctx, size);

  const map = new THREE.CanvasTexture(c);
  map.anisotropy = 8;
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.Texture();
  bumpMap.anisotropy = 4;

  const img = new Image();
  img.onload = () => {
    ctx.drawImage(img, 0, 0, size, size);
    paintRacoTableGraphics(ctx, size);
    map.needsUpdate = true;
    bumpMap.image = img;
    bumpMap.needsUpdate = true;
  };
  img.src = "assets/table3d-raco.jpg";

  return { map, bumpMap };
}

function makeBenditoTableTextures() {
  const size = 1024;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");

  // Warm light-oak / bleached ash HPL fallback before texture image loads
  ctx.fillStyle = "#bf9e7f";
  ctx.fillRect(0, 0, size, size);

  const map = new THREE.CanvasTexture(c);
  map.anisotropy = 8;
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.Texture();
  bumpMap.anisotropy = 4;

  const img = new Image();
  img.onload = () => {
    ctx.drawImage(img, 0, 0, size, size);
    map.needsUpdate = true;
    bumpMap.image = img;
    bumpMap.needsUpdate = true;
  };
  img.src = "assets/table3d-bendito.jpg";

  return { map, bumpMap };
}

function makeTurfFloorTextures() {
  const map = texLoader.load("assets/floor-turf.jpg");
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(9, 9);
  map.anisotropy = 8;
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = texLoader.load("assets/floor-turf.jpg");
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(9, 9);
  bumpMap.anisotropy = 4;

  return { map, bumpMap };
}

function makeGirasolFloorTextures() {
  const size = 512;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");

  const bc = document.createElement("canvas");
  bc.width = size;
  bc.height = size;
  const bctx = bc.getContext("2d");

  // Warm sage-olive outdoor terrace paint over coarse asphalt/concrete
  ctx.fillStyle = "#7a8f61";
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = "#b8b8b8";
  bctx.fillRect(0, 0, size, size);

  // Subtle sun-faded & scuffed patches
  for (let i = 0; i < 45; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 18 + Math.random() * 44;
    ctx.fillStyle =
      Math.random() > 0.5
        ? "rgba(155, 175, 128, 0.12)"
        : "rgba(92, 110, 72, 0.12)";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Coarse asphalt pores ("poros gordos") + aggregate bumps
  for (let i = 0; i < 2600; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 1.1 + Math.random() * 2.9;
    const isDeepPore = Math.random() < 0.62;
    ctx.fillStyle = isDeepPore
      ? `rgba(54, 66, 42, ${0.22 + Math.random() * 0.25})`
      : `rgba(158, 176, 134, ${0.14 + Math.random() * 0.16})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    bctx.fillStyle = isDeepPore
      ? `rgba(30, 30, 30, ${0.4 + Math.random() * 0.35})`
      : `rgba(235, 235, 235, ${0.25 + Math.random() * 0.25})`;
    bctx.beginPath();
    bctx.arc(x, y, r, 0, Math.PI * 2);
    bctx.fill();
  }

  const map = new THREE.CanvasTexture(c);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(7, 7);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bc);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(7, 7);

  return { map, bumpMap };
}

function makeSandFloorTextures() {
  const size = 512;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#e5cf9d";
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 6000; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    ctx.fillStyle =
      Math.random() > 0.5
        ? "rgba(255, 245, 220, 0.35)"
        : "rgba(176, 146, 92, 0.28)";
    ctx.fillRect(x, y, 2, 2);
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(8, 8);
  map.colorSpace = THREE.SRGBColorSpace;
  return { map, bumpMap: map };
}

function makeCafeAlbaTableTextures() {
  const size = 1024;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "#1f2226";
  ctx.fillRect(0, 0, size, size);
  paintTableOverlay(ctx, size, "rgba(235, 240, 245, 0.24)");

  const map = new THREE.CanvasTexture(c);
  map.anisotropy = 8;
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.Texture();
  bumpMap.anisotropy = 4;

  const img = new Image();
  img.onload = () => {
    ctx.drawImage(img, 0, 0, size, size);
    ctx.save();
    ctx.globalCompositeOperation = "saturation";
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, size, size);
    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = "#3a3e44";
    ctx.fillRect(0, 0, size, size);
    ctx.restore();
    paintTableOverlay(ctx, size, "rgba(235, 240, 245, 0.24)");
    map.needsUpdate = true;
    bumpMap.image = img;
    bumpMap.needsUpdate = true;
  };
  img.src = "assets/table3d-girasol.jpg";

  return { map, bumpMap };
}

function makeLlautTableTextures() {
  const size = 1024;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");

  const grad = ctx.createRadialGradient(
    size * 0.5,
    size * 0.48,
    size * 0.08,
    size * 0.5,
    size * 0.5,
    size * 0.72,
  );
  grad.addColorStop(0, "#24272b");
  grad.addColorStop(1, "#181a1d");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const bc = document.createElement("canvas");
  bc.width = 512;
  bc.height = 512;
  const bctx = bc.getContext("2d");
  const imgData = bctx.createImageData(512, 512);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = 108 + Math.floor(Math.random() * 40);
    d[i] = d[i + 1] = d[i + 2] = n;
    d[i + 3] = 255;
  }
  bctx.putImageData(imgData, 0, 0);

  ctx.save();
  ctx.globalAlpha = 0.14;
  ctx.drawImage(bc, 0, 0, size, size);
  ctx.restore();

  const map = new THREE.CanvasTexture(c);
  map.anisotropy = 8;
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bc);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(6, 6);
  bumpMap.anisotropy = 4;

  return { map, bumpMap };
}

function makeBeachTableTextures() {
  const size = 1024;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");

  // Mint-teal & off-white herringbone / chevron woven pattern (folding beach table)
  ctx.fillStyle = "#dce8e3";
  ctx.fillRect(0, 0, size, size);

  const cols = 12;
  const colW = size / cols;
  const stepY = 18;
  const barH = 10;
  for (let col = 0; col < cols; col++) {
    const x0 = col * colW;
    const dir = col % 2 === 0 ? 1 : -1;
    for (let y = -colW; y < size + colW; y += stepY) {
      ctx.fillStyle = "#76b8ad";
      ctx.beginPath();
      if (dir > 0) {
        ctx.moveTo(x0 + 2, y);
        ctx.lineTo(x0 + colW - 2, y + colW * 0.48);
        ctx.lineTo(x0 + colW - 2, y + colW * 0.48 + barH);
        ctx.lineTo(x0 + 2, y + barH);
      } else {
        ctx.moveTo(x0 + 2, y + colW * 0.48);
        ctx.lineTo(x0 + colW - 2, y);
        ctx.lineTo(x0 + colW - 2, y + barH);
        ctx.lineTo(x0 + 2, y + colW * 0.48 + barH);
      }
      ctx.closePath();
      ctx.fill();
    }
  }

  paintTableOverlay(ctx, size, "rgba(24, 68, 64, 0.28)");
  const map = new THREE.CanvasTexture(c);
  map.anisotropy = 8;
  map.colorSpace = THREE.SRGBColorSpace;

  const img = new Image();
  img.onload = () => {
    ctx.drawImage(img, 0, 0, size, size);
    paintTableOverlay(ctx, size, "rgba(24, 68, 64, 0.28)");
    map.needsUpdate = true;
  };
  img.src = "assets/beach-table-top.jpg";

  return { map, bumpMap: map };
}

function makeStoneTableTextures() {
  const size = 1024;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "#dcd5c7";
  ctx.fillRect(0, 0, size, size);
  paintTableOverlay(ctx, size, "rgba(110, 78, 36, 0.3)");

  const map = new THREE.CanvasTexture(c);
  map.anisotropy = 8;
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.Texture();
  bumpMap.anisotropy = 4;

  const img = new Image();
  img.onload = () => {
    ctx.drawImage(img, 0, 0, size, size);
    paintTableOverlay(ctx, size, "rgba(110, 78, 36, 0.3)");
    map.needsUpdate = true;
    bumpMap.image = img;
    bumpMap.needsUpdate = true;
  };
  img.src = "assets/table3d-albedo.jpg";

  return { map, bumpMap };
}

function makeMetalTableTextures() {
  const size = 1024;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");

  // Smooth brushed silver-aluminum terrace tabletop matching the reference photo
  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, "#d6dbe0");
  grad.addColorStop(0.5, "#cbd0d6");
  grad.addColorStop(1, "#d3d8de");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Fine horizontal brushed aluminum grain
  for (let y = 0; y < size; y += 2) {
    const bright = (y * 13) % 7 === 0;
    ctx.fillStyle = bright ? "rgba(255,255,255,0.08)" : "rgba(60,68,78,0.04)";
    ctx.fillRect(0, y, size, 1);
  }

  paintTableOverlay(ctx, size, "rgba(30, 34, 40, 0.3)");
  const map = new THREE.CanvasTexture(c);
  map.anisotropy = 8;
  map.colorSpace = THREE.SRGBColorSpace;
  return { map, bumpMap: null };
}

function makeWoodPlanksTableTextures() {
  const size = 1024;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "#a87849";
  ctx.fillRect(0, 0, size, size);
  paintTableOverlay(ctx, size, "rgba(248, 236, 214, 0.34)");

  const map = new THREE.CanvasTexture(c);
  map.anisotropy = 8;
  map.colorSpace = THREE.SRGBColorSpace;

  const sideMap = new THREE.Texture();
  sideMap.anisotropy = 4;
  sideMap.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.Texture();
  bumpMap.anisotropy = 4;

  const img = new Image();
  img.onload = () => {
    ctx.drawImage(img, 0, 0, size, size);
    paintTableOverlay(ctx, size, "rgba(248, 236, 214, 0.34)");
    map.needsUpdate = true;

    sideMap.image = img;
    sideMap.needsUpdate = true;

    bumpMap.image = img;
    bumpMap.needsUpdate = true;
  };
  img.src = "assets/table3d-wood.jpg";

  return { map, sideMap, bumpMap };
}

function makeWoodTexture(baseColor, grainColor, alpha = 0.24) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = grainColor;
  for (let y = 0; y < 512; y += 5) {
    ctx.globalAlpha = alpha * (0.5 + Math.random() * 0.7);
    ctx.lineWidth = 1.2 + Math.random() * 2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    const wave = (Math.random() - 0.5) * 18;
    ctx.bezierCurveTo(
      170,
      y + wave,
      340,
      y - wave,
      512,
      y + (Math.random() - 0.5) * 10,
    );
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  return tex;
}

/* =========================================================
   TABLE & ENVIRONMENT MESHES
   ========================================================= */
const BAR_CONFIGS = {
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

const DISC_R = 0.25;
const DISC_H = 0.12;
const BOLICHE_R = 0.36;
const BOLICHE_H = 0.15;
const SAQUE = DISC_R * 2; // 0.50 ("a una ficha de distancia del borde de la mesa")
const FLOOR_Y = -9.6; // Real bar-table height (~equal to table width)

let currentBar = "girasol";
let isRoundTable = false;
let TABLE_SIZE = BAR_CONFIGS.girasol.size;
let HALF = TABLE_SIZE / 2;
let HALF_X = HALF;
let HALF_Z = HALF;
let PLAY_HALF = HALF - SAQUE;
let PLAY_HALF_X = PLAY_HALF;
let PLAY_HALF_Z = PLAY_HALF;

function createBeveledTableGeometry(
  size,
  thickness,
  cornerR = 0.28,
  bevel = 0.07,
  bevelSegments = 5,
  sizeZ = size,
) {
  const innerHalfX = size / 2 - bevel;
  const innerHalfZ = sizeZ / 2 - bevel;
  const r = Math.min(cornerR, innerHalfX * 0.4, innerHalfZ * 0.4);
  const shape = new THREE.Shape();
  shape.moveTo(-innerHalfX + r, -innerHalfZ);
  shape.lineTo(innerHalfX - r, -innerHalfZ);
  shape.quadraticCurveTo(innerHalfX, -innerHalfZ, innerHalfX, -innerHalfZ + r);
  shape.lineTo(innerHalfX, innerHalfZ - r);
  shape.quadraticCurveTo(innerHalfX, innerHalfZ, innerHalfX - r, innerHalfZ);
  shape.lineTo(-innerHalfX + r, innerHalfZ);
  shape.quadraticCurveTo(-innerHalfX, innerHalfZ, -innerHalfX, innerHalfZ - r);
  shape.lineTo(-innerHalfX, -innerHalfZ + r);
  shape.quadraticCurveTo(
    -innerHalfX,
    -innerHalfZ,
    -innerHalfX + r,
    -innerHalfZ,
  );

  const coreDepth = Math.max(0.05, thickness - bevel * 2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: coreDepth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments,
    curveSegments: 12,
  });

  // Rotate so extrusion is along +Y, then shift so top surface is at y = 0
  geo.rotateX(-Math.PI / 2);
  geo.computeBoundingBox();
  const maxY = geo.boundingBox.max.y;
  geo.translate(0, -maxY, 0);

  // Planar top-down UVs so the stone texture and línea de saque map 1:1 onto [-HALF_X, +HALF_X] x [-HALF_Z, +HALF_Z]
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    uv.setXY(i, x / size + 0.5, 1 - (z / sizeZ + 0.5));
  }
  uv.needsUpdate = true;
  geo.computeVertexNormals();

  // Separate top angled bevel (group 2) from vertical sides (group 1) while keeping caps as group 0
  if (geo.groups.length >= 2) {
    const norm = geo.attributes.normal;
    const g0 = geo.groups[0];
    const g1 = geo.groups[1];
    const sideVerts = [];
    const sideNorms = [];
    const sideUvs = [];
    const bevelVerts = [];
    const bevelNorms = [];
    const bevelUvs = [];

    for (let i = g1.start; i < g1.start + g1.count; i += 3) {
      const avgY = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3;
      const avgNy = (norm.getY(i) + norm.getY(i + 1) + norm.getY(i + 2)) / 3;
      const isTopBevel = avgY > -bevel * 1.15 && avgNy > 0.22;
      const tPos = isTopBevel ? bevelVerts : sideVerts;
      const tNorm = isTopBevel ? bevelNorms : sideNorms;
      const tUv = isTopBevel ? bevelUvs : sideUvs;
      for (let k = 0; k < 3; k++) {
        tPos.push(pos.getX(i + k), pos.getY(i + k), pos.getZ(i + k));
        tNorm.push(norm.getX(i + k), norm.getY(i + k), norm.getZ(i + k));
        tUv.push(uv.getX(i + k), uv.getY(i + k));
      }
    }

    const totalSide = sideVerts.length / 3;
    const totalBevel = bevelVerts.length / 3;
    let writeIdx = g1.start;
    for (let j = 0; j < totalSide; j++, writeIdx++) {
      pos.setXYZ(
        writeIdx,
        sideVerts[j * 3],
        sideVerts[j * 3 + 1],
        sideVerts[j * 3 + 2],
      );
      norm.setXYZ(
        writeIdx,
        sideNorms[j * 3],
        sideNorms[j * 3 + 1],
        sideNorms[j * 3 + 2],
      );
      uv.setXY(writeIdx, sideUvs[j * 2], sideUvs[j * 2 + 1]);
    }
    for (let j = 0; j < totalBevel; j++, writeIdx++) {
      pos.setXYZ(
        writeIdx,
        bevelVerts[j * 3],
        bevelVerts[j * 3 + 1],
        bevelVerts[j * 3 + 2],
      );
      norm.setXYZ(
        writeIdx,
        bevelNorms[j * 3],
        bevelNorms[j * 3 + 1],
        bevelNorms[j * 3 + 2],
      );
      uv.setXY(writeIdx, bevelUvs[j * 2], bevelUvs[j * 2 + 1]);
    }
    pos.needsUpdate = true;
    norm.needsUpdate = true;
    uv.needsUpdate = true;

    geo.clearGroups();
    geo.addGroup(g0.start, g0.count, 0);
    geo.addGroup(g1.start, totalSide, 1);
    geo.addGroup(g1.start + totalSide, totalBevel, 2);
  }

  return geo;
}

const tableGeo = createBeveledTableGeometry(TABLE_SIZE, 0.16, 0.1, 0.032, 1);
const girasolTex = makeGirasolTableTextures();
const stoneTex = makeStoneTableTextures();
const tableSideMat = new THREE.MeshStandardMaterial({
  color: 0x1b1e21,
  roughness: 0.65,
  metalness: 0.1,
  envMapIntensity: 0.12,
});
const tableBevelMat = new THREE.MeshStandardMaterial({
  color: 0xd0d5dc,
  roughness: 0.32,
  metalness: 0.45,
  envMapIntensity: 0.35,
});
let mosaicHeightMap = null;
const MOSAIC_HM_SIZE = 256;

function makeMarbleTableTextures() {
  const tex = new THREE.Texture();
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;

  const bump = new THREE.Texture();
  bump.anisotropy = 4;

  const img = new Image();
  img.onload = () => {
    tex.image = img;
    tex.needsUpdate = true;
    bump.image = img;
    bump.needsUpdate = true;
  };
  img.src = "assets/table3d-poriol.jpg";

  return { map: tex, bumpMap: bump };
}

function makeMosaicTableTextures() {
  const tex = new THREE.Texture();
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;

  const bump = new THREE.Texture();
  bump.anisotropy = 4;

  const img = new Image();
  img.onload = () => {
    tex.image = img;
    tex.needsUpdate = true;
    bump.image = img;
    bump.needsUpdate = true;

    // Sample luminance heightmap once (256x256) for O(1) real-time joint/tile physics
    const c = document.createElement("canvas");
    c.width = MOSAIC_HM_SIZE;
    c.height = MOSAIC_HM_SIZE;
    const ctx = c.getContext("2d");
    ctx.drawImage(img, 0, 0, MOSAIC_HM_SIZE, MOSAIC_HM_SIZE);
    const data = ctx.getImageData(0, 0, MOSAIC_HM_SIZE, MOSAIC_HM_SIZE).data;
    const hm = new Float32Array(MOSAIC_HM_SIZE * MOSAIC_HM_SIZE);
    for (let i = 0; i < hm.length; i++) {
      const idx = i * 4;
      hm[i] =
        (0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]) /
        255;
    }
    mosaicHeightMap = hm;
  };
  img.src = "assets/table3d-mosaic.jpg";

  return { map: tex, bumpMap: bump };
}

function sampleMosaicGradient(worldX, worldZ) {
  if (!mosaicHeightMap) return { gx: 0, gz: 0, seam: 0 };
  const u = Math.max(
    1,
    Math.min(
      MOSAIC_HM_SIZE - 2,
      Math.round((worldX / TABLE_SIZE + 0.5) * (MOSAIC_HM_SIZE - 1)),
    ),
  );
  const v = Math.max(
    1,
    Math.min(
      MOSAIC_HM_SIZE - 2,
      Math.round((worldZ / TABLE_SIZE + 0.5) * (MOSAIC_HM_SIZE - 1)),
    ),
  );
  const i = v * MOSAIC_HM_SIZE + u;
  const gx = mosaicHeightMap[i + 1] - mosaicHeightMap[i - 1];
  const gz =
    mosaicHeightMap[i + MOSAIC_HM_SIZE] - mosaicHeightMap[i - MOSAIC_HM_SIZE];
  const seam = Math.min(1, Math.hypot(gx, gz) * 4.5);
  return { gx, gz, seam };
}

function createRoundTableGeometry(diameter, thickness = 0.34, bevel = 0.055) {
  const innerR = diameter / 2 - bevel;
  const shape = new THREE.Shape();
  shape.absarc(0, 0, innerR, 0, Math.PI * 2, false);

  const coreDepth = Math.max(0.05, thickness - bevel * 2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: coreDepth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 4,
    curveSegments: 64,
  });

  geo.rotateX(-Math.PI / 2);
  geo.computeBoundingBox();
  geo.translate(0, -geo.boundingBox.max.y, 0);

  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(
      i,
      pos.getX(i) / diameter + 0.5,
      1 - (pos.getZ(i) / diameter + 0.5),
    );
  }
  uv.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

let racoTex = null;
let benditoTex = null;
let turfFloorTex = null;
let sandFloorTex = null;
let girasolFloorTex = null;
let cafeAlbaTex = null;
let llautTex = null;
let beachTex = null;
let mosaicTex = null;
let marbleTex = null;
let metalTex = null;
let woodTableTex = null;

const tableTopMat = new THREE.MeshPhysicalMaterial({
  map: girasolTex.map,
  bumpMap: girasolTex.bumpMap,
  bumpScale: 0.005,
  roughness: 0.34,
  metalness: 0.06,
  clearcoat: 0.45,
  clearcoatRoughness: 0.22,
  envMapIntensity: 0.25,
  transparent: true,
  opacity: 0.85,
});
const tableMesh = new THREE.Mesh(tableGeo, [
  tableTopMat,
  tableSideMat,
  tableBevelMat,
]);
tableMesh.castShadow = true;
tableMesh.receiveShadow = true;
scene.add(tableMesh);

function createRoundedPlaneGeometry(size, cornerR = 0.28) {
  const half = size / 2;
  const r = Math.min(cornerR, half * 0.4);
  const s = new THREE.Shape();
  s.moveTo(-half + r, -half);
  s.lineTo(half - r, -half);
  s.quadraticCurveTo(half, -half, half, -half + r);
  s.lineTo(half, half - r);
  s.quadraticCurveTo(half, half, half - r, half);
  s.lineTo(-half + r, half);
  s.quadraticCurveTo(-half, half, -half, half - r);
  s.lineTo(-half, -half + r);
  s.quadraticCurveTo(-half, -half, -half + r, -half);
  return new THREE.ShapeGeometry(s, 10);
}

// Planar mirror just below the top surface for subtle real-time disc reflections on glossy tables (El Girasol)
const mirrorGeo = createRoundedPlaneGeometry(TABLE_SIZE - 0.1, 0.1);
const tableReflector = hasWebGL
  ? new Reflector(mirrorGeo, {
      clipBias: 0.003,
      textureWidth: 512,
      textureHeight: 512,
      color: 0x3b6e56,
    })
  : new THREE.Mesh(
      mirrorGeo,
      new THREE.MeshBasicMaterial({ color: 0x3b6e56, visible: false }),
    );
tableReflector.rotation.x = -Math.PI / 2;
tableReflector.position.y = -0.004;
scene.add(tableReflector);

function rebuildMetalLegs(tableSize) {
  while (metalLegsGroup.children.length > 0) {
    const child = metalLegsGroup.children.pop();
    if (child.geometry) child.geometry.dispose();
  }
  const edge = tableSize / 2 - 0.85;
  const inner = edge * 0.5;
  for (const [sx, sz] of corners) {
    addTubeWithFoot(
      [
        new THREE.Vector3(sx * inner, -0.18, sz * (edge - 0.12)),
        new THREE.Vector3(sx * (edge - 0.35), -0.3, sz * (edge - 0.12)),
        new THREE.Vector3(sx * (edge - 0.12), -0.95, sz * (edge - 0.12)),
        new THREE.Vector3(
          sx * (edge - 0.12),
          FLOOR_Y + 0.08,
          sz * (edge - 0.12),
        ),
      ],
      sx * (edge - 0.12),
      sz * (edge - 0.12),
    );

    addTubeWithFoot(
      [
        new THREE.Vector3(sx * (edge + 0.14), -0.18, sz * inner),
        new THREE.Vector3(sx * (edge + 0.14), -0.3, sz * (edge - 0.35)),
        new THREE.Vector3(sx * (edge + 0.14), -0.95, sz * (edge - 0.12)),
        new THREE.Vector3(
          sx * (edge + 0.14),
          FLOOR_Y + 0.08,
          sz * (edge - 0.12),
        ),
      ],
      sx * (edge + 0.14),
      sz * (edge - 0.12),
    );
  }
}

function rebuildGirasolLegs(tableSize) {
  while (girasolLegsGroup.children.length > 0) {
    const child = girasolLegsGroup.children.pop();
    if (child.geometry) child.geometry.dispose();
  }
  const half = tableSize / 2;
  const topX = half - 0.32;
  const botX = half + 0.18;
  const topZ = half - 0.18;
  const botZ = half + 0.32;

  for (const sx of [-1, 1]) {
    // Full-depth upper crossbar spanning nearly the entire tabletop depth
    const bar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.085, topZ * 2, 12),
      girasolLegMat,
    );
    bar.rotation.x = Math.PI / 2;
    bar.position.set(sx * topX, -0.15, 0);
    bar.castShadow = true;
    bar.receiveShadow = true;
    girasolLegsGroup.add(bar);

    for (const sz of [-1, 1]) {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sx * topX, -0.15, sz * topZ),
        new THREE.Vector3(
          sx * (topX + 0.22),
          FLOOR_Y * 0.45,
          sz * (topZ + 0.22),
        ),
        new THREE.Vector3(sx * botX, FLOOR_Y + 0.04, sz * botZ),
      ]);
      const leg = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 16, 0.095, 12, false),
        girasolLegMat,
      );
      leg.castShadow = true;
      leg.receiveShadow = true;
      girasolLegsGroup.add(leg);
    }
  }
}

function rebuildMosaicLegs(tableSize) {
  while (mosaicLegsGroup.children.length > 0) {
    const child = mosaicLegsGroup.children.pop();
    if (child.geometry) child.geometry.dispose();
  }
  const half = tableSize / 2;
  const topR = half * 0.68;
  const midR = half * 0.28;
  const botR = half * 0.62;

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(midR, 0.08, 10, 32),
    mosaicIronMat,
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = FLOOR_Y * 0.45;
  mosaicLegsGroup.add(ring);

  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + (i * Math.PI) / 2;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(ca * topR, -0.25, sa * topR),
      new THREE.Vector3(ca * midR, FLOOR_Y * 0.45, sa * midR),
      new THREE.Vector3(ca * botR, FLOOR_Y + 0.05, sa * botR),
    ]);
    const leg = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 20, 0.09, 10, false),
      mosaicIronMat,
    );
    mosaicLegsGroup.add(leg);
  }
}

function rebuildRacoLegs(tableSize) {
  while (racoLegsGroup.children.length > 0) {
    const child = racoLegsGroup.children.pop();
    if (child.geometry) child.geometry.dispose();
  }
  const topInset = tableSize / 2 - 0.58;
  const botInset = tableSize / 2 - 0.34;
  for (const [sx, sz] of corners) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx * topInset, -0.15, sz * topInset),
      new THREE.Vector3(
        sx * ((topInset + botInset) * 0.5),
        FLOOR_Y * 0.45,
        sz * ((topInset + botInset) * 0.5),
      ),
      new THREE.Vector3(sx * botInset, FLOOR_Y + 0.05, sz * botInset),
    ]);
    const leg = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 16, 0.085, 10, false),
      racoLegMat,
    );
    leg.castShadow = true;
    leg.receiveShadow = true;
    racoLegsGroup.add(leg);

    const foot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.095, 0.1, 0.08, 12),
      racoLegMat,
    );
    foot.position.set(sx * botInset, FLOOR_Y + 0.04, sz * botInset);
    foot.castShadow = true;
    foot.receiveShadow = true;
    racoLegsGroup.add(foot);
  }
}

function rebuildBenditoLegs(tableSize) {
  while (benditoLegsGroup.children.length > 0) {
    const child = benditoLegsGroup.children.pop();
    if (child.geometry) child.geometry.dispose();
  }
  // Thin phenolic board sits from y = 0 down to y = -0.12.
  // Underneath: recessed matte-black square-tube steel perimeter apron frame + 4 square-section corner legs.
  const slabBottomY = -0.12;
  const railW = 0.22;
  const railH = 0.3;
  const frameOuterHalf = tableSize / 2 - 0.22;
  const railCenterOffset = frameOuterHalf - railW / 2;
  const railSpanLong = frameOuterHalf * 2;
  const railSpanInner = Math.max(0.5, railSpanLong - railW * 2);
  const railY = slabBottomY - railH / 2;

  for (const sz of [-1, 1]) {
    const railX = new THREE.Mesh(
      new THREE.BoxGeometry(railSpanLong, railH, railW),
      benditoLegMat,
    );
    railX.position.set(0, railY, sz * railCenterOffset);
    railX.castShadow = true;
    benditoLegsGroup.add(railX);
  }
  for (const sx of [-1, 1]) {
    const railZ = new THREE.Mesh(
      new THREE.BoxGeometry(railW, railH, railSpanInner),
      benditoLegMat,
    );
    railZ.position.set(sx * railCenterOffset, railY, 0);
    railZ.castShadow = true;
    benditoLegsGroup.add(railZ);
  }

  const legW = 0.25;
  const topOff = railCenterOffset;
  const botOff = tableSize / 2 - 0.14;
  const upAxis = new THREE.Vector3(0, 1, 0);

  for (const [sx, sz] of corners) {
    const pTop = new THREE.Vector3(
      sx * topOff,
      slabBottomY - 0.04,
      sz * topOff,
    );
    const pBot = new THREE.Vector3(sx * botOff, FLOOR_Y + 0.06, sz * botOff);
    const dir = new THREE.Vector3().subVectors(pTop, pBot);
    const len = dir.length();
    const mid = new THREE.Vector3().addVectors(pTop, pBot).multiplyScalar(0.5);

    const leg = new THREE.Mesh(
      new THREE.BoxGeometry(legW, len, legW),
      benditoLegMat,
    );
    leg.position.copy(mid);
    leg.quaternion.setFromUnitVectors(upAxis, dir.normalize());
    leg.castShadow = true;
    benditoLegsGroup.add(leg);

    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(legW + 0.02, 0.08, legW + 0.02),
      rubberFootMat,
    );
    cap.position.set(sx * botOff, FLOOR_Y + 0.04, sz * botOff);
    benditoLegsGroup.add(cap);
  }
}

function setBarStyle(style) {
  currentBar = style;
  const cfg = BAR_CONFIGS[style] || BAR_CONFIGS.girasol;
  btnBarMenu.textContent = `☰ ${cfg.label}`;
  if (elLabelAI) elLabelAI.textContent = getRivalShortName();
  updateRivalPortraits();
  isRoundTable = Boolean(cfg.round);
  TABLE_SIZE = cfg.size;
  HALF = TABLE_SIZE / 2;
  if (style === "playasangabriel" && !isRoundTable) {
    HALF_X = HALF * 0.78;
    HALF_Z = HALF * 1.12;
  } else {
    HALF_X = HALF;
    HALF_Z = HALF;
  }
  PLAY_HALF = HALF - SAQUE;
  PLAY_HALF_X = HALF_X - SAQUE;
  PLAY_HALF_Z = HALF_Z - SAQUE;
  FRICTION = cfg.friction;

  tableMesh.geometry.dispose();
  tableMesh.geometry = isRoundTable
    ? createRoundTableGeometry(TABLE_SIZE, 0.34, 0.055)
    : createBeveledTableGeometry(
        HALF_X * 2,
        style === "bendito" ||
          style === "playasangabriel" ||
          style === "elllaut"
          ? 0.12
          : style === "girasol" || style === "raco" || style === "cafealba"
            ? 0.16
            : style === "metal"
              ? 0.18
              : 0.34,
        style === "bendito" || style === "elllaut"
          ? 0.055
          : style === "girasol" || style === "cafealba"
            ? 0.1
            : style === "playasangabriel"
              ? 0.42
              : style === "raco"
                ? 0.34
                : 0.22,
        style === "bendito" || style === "playasangabriel"
          ? 0.016
          : style === "girasol" || style === "cafealba"
            ? 0.032
            : style === "raco"
              ? 0.042
              : 0.055,
        style === "girasol" || style === "cafealba"
          ? 1
          : style === "bendito" || style === "playasangabriel"
            ? 2
            : style === "raco"
              ? 3
              : 5,
        HALF_Z * 2,
      );
  tableReflector.geometry.dispose();
  tableReflector.geometry = createRoundedPlaneGeometry(
    TABLE_SIZE - 0.1,
    style === "girasol" || style === "cafealba"
      ? 0.1
      : style === "bendito"
        ? 0.055
        : 0.22,
  );
  rebuildMetalLegs(TABLE_SIZE);
  rebuildGirasolLegs(TABLE_SIZE);
  rebuildMosaicLegs(TABLE_SIZE);
  rebuildRacoLegs(TABLE_SIZE);
  rebuildBenditoLegs(TABLE_SIZE);
  rebuildLlautLegs(TABLE_SIZE);
  rebuildBeachTableParts(HALF_X * 2, HALF_Z * 2);
  benditoLegsGroup.visible = style === "bendito";
  llautLegsGroup.visible = style === "elllaut";
  beachLegsGroup.visible = style === "playasangabriel";
  beachRimGroup.visible = style === "playasangabriel";

  if (style === "girasol") {
    tableTopMat.map = girasolTex.map;
    tableTopMat.bumpMap = girasolTex.bumpMap;
    tableTopMat.bumpScale = 0.005;
    tableTopMat.roughness = 0.34;
    tableTopMat.metalness = 0.06;
    tableTopMat.clearcoat = 0.45;
    tableTopMat.clearcoatRoughness = 0.22;
    tableTopMat.envMapIntensity = 0.25;
    tableTopMat.transparent = true;
    tableTopMat.opacity = 0.85;
    tableReflector.visible = true;
    tableSideMat.map = null;
    tableSideMat.color.setHex(0x1b1e21);
    tableSideMat.metalness = 0.1;
    tableSideMat.roughness = 0.65;
    tableSideMat.envMapIntensity = 0.12;
    tableBevelMat.map = null;
    tableBevelMat.color.setHex(0xd0d5dc);
    tableBevelMat.metalness = 0.45;
    tableBevelMat.roughness = 0.32;
    tableBevelMat.envMapIntensity = 0.35;
    legGroup.visible = false;
    metalLegsGroup.visible = false;
    girasolLegsGroup.visible = true;
    mosaicLegsGroup.visible = false;
    racoLegsGroup.visible = false;
  } else if (style === "raco") {
    if (!racoTex) racoTex = makeRacoTableTextures();
    tableTopMat.map = racoTex.map;
    tableTopMat.bumpMap = racoTex.bumpMap;
    tableTopMat.bumpScale = 0.007;
    tableTopMat.roughness = 0.42;
    tableTopMat.metalness = 0.04;
    tableTopMat.clearcoat = 0.34;
    tableTopMat.clearcoatRoughness = 0.28;
    tableTopMat.envMapIntensity = 0.32;
    tableTopMat.transparent = false;
    tableTopMat.opacity = 1.0;
    tableReflector.visible = false;
    tableSideMat.map = null;
    tableSideMat.color.setHex(0xb99b76);
    tableSideMat.metalness = 0.04;
    tableSideMat.roughness = 0.56;
    tableSideMat.envMapIntensity = 0.16;
    tableBevelMat.map = null;
    tableBevelMat.color.setHex(0xd8c3a5);
    tableBevelMat.metalness = 0.04;
    tableBevelMat.roughness = 0.48;
    tableBevelMat.envMapIntensity = 0.22;
    legGroup.visible = false;
    metalLegsGroup.visible = false;
    girasolLegsGroup.visible = false;
    mosaicLegsGroup.visible = false;
    racoLegsGroup.visible = true;
  } else if (style === "bendito") {
    if (!benditoTex) benditoTex = makeBenditoTableTextures();
    tableTopMat.map = benditoTex.map;
    tableTopMat.bumpMap = benditoTex.bumpMap;
    tableTopMat.bumpScale = 0.003;
    tableTopMat.roughness = 0.24;
    tableTopMat.metalness = 0.04;
    tableTopMat.clearcoat = 0.44;
    tableTopMat.clearcoatRoughness = 0.18;
    tableTopMat.envMapIntensity = 0.34;
    tableTopMat.transparent = false;
    tableTopMat.opacity = 1.0;
    tableReflector.visible = false;
    // Solid matte-black compact phenolic core edge matching reference photos
    tableSideMat.map = null;
    tableSideMat.color.setHex(0x16181b);
    tableSideMat.metalness = 0.08;
    tableSideMat.roughness = 0.62;
    tableSideMat.envMapIntensity = 0.14;
    tableBevelMat.map = null;
    tableBevelMat.color.setHex(0x1e2024);
    tableBevelMat.metalness = 0.08;
    tableBevelMat.roughness = 0.52;
    tableBevelMat.envMapIntensity = 0.18;
    legGroup.visible = false;
    metalLegsGroup.visible = false;
    girasolLegsGroup.visible = false;
    mosaicLegsGroup.visible = false;
    racoLegsGroup.visible = false;
  } else if (style === "cafealba") {
    if (!cafeAlbaTex) cafeAlbaTex = makeCafeAlbaTableTextures();
    tableTopMat.map = cafeAlbaTex.map;
    tableTopMat.bumpMap = cafeAlbaTex.bumpMap;
    tableTopMat.bumpScale = 0.005;
    tableTopMat.roughness = 0.34;
    tableTopMat.metalness = 0.06;
    tableTopMat.clearcoat = 0.45;
    tableTopMat.clearcoatRoughness = 0.22;
    tableTopMat.envMapIntensity = 0.25;
    tableTopMat.transparent = true;
    tableTopMat.opacity = 0.85;
    tableReflector.visible = true;
    tableSideMat.map = null;
    tableSideMat.color.setHex(0x1b1e21);
    tableSideMat.metalness = 0.1;
    tableSideMat.roughness = 0.65;
    tableSideMat.envMapIntensity = 0.12;
    tableBevelMat.map = null;
    tableBevelMat.color.setHex(0xd0d5dc);
    tableBevelMat.metalness = 0.45;
    tableBevelMat.roughness = 0.32;
    tableBevelMat.envMapIntensity = 0.35;
    legGroup.visible = false;
    metalLegsGroup.visible = false;
    girasolLegsGroup.visible = true;
    mosaicLegsGroup.visible = false;
    racoLegsGroup.visible = false;
  } else if (style === "elllaut") {
    if (!llautTex) llautTex = makeLlautTableTextures();
    tableTopMat.map = llautTex.map;
    tableTopMat.bumpMap = llautTex.bumpMap;
    tableTopMat.bumpScale = 0.012;
    tableTopMat.roughness = 0.26;
    tableTopMat.metalness = 0.12;
    tableTopMat.clearcoat = 0.58;
    tableTopMat.clearcoatRoughness = 0.24;
    tableTopMat.envMapIntensity = 0.55;
    tableTopMat.transparent = false;
    tableTopMat.opacity = 1.0;
    tableReflector.visible = false;
    tableSideMat.map = null;
    tableSideMat.color.setHex(0x16181b);
    tableSideMat.metalness = 0.08;
    tableSideMat.roughness = 0.55;
    tableSideMat.envMapIntensity = 0.16;
    tableBevelMat.map = null;
    tableBevelMat.color.setHex(0x1c1f23);
    tableBevelMat.metalness = 0.12;
    tableBevelMat.roughness = 0.46;
    tableBevelMat.envMapIntensity = 0.22;
    legGroup.visible = false;
    metalLegsGroup.visible = false;
    girasolLegsGroup.visible = false;
    mosaicLegsGroup.visible = false;
    racoLegsGroup.visible = false;
  } else if (style === "playasangabriel") {
    if (!beachTex) beachTex = makeBeachTableTextures();
    tableTopMat.map = beachTex.map;
    tableTopMat.bumpMap = beachTex.bumpMap;
    tableTopMat.bumpScale = 0.005;
    tableTopMat.roughness = 0.44;
    tableTopMat.metalness = 0.03;
    tableTopMat.clearcoat = 0.28;
    tableTopMat.clearcoatRoughness = 0.3;
    tableTopMat.envMapIntensity = 0.26;
    tableTopMat.transparent = false;
    tableTopMat.opacity = 1.0;
    tableReflector.visible = false;
    tableSideMat.map = null;
    tableSideMat.color.setHex(0xcfd5dc);
    tableSideMat.metalness = 0.78;
    tableSideMat.roughness = 0.28;
    tableBevelMat.map = null;
    tableBevelMat.color.setHex(0xd8dee4);
    tableBevelMat.metalness = 0.82;
    tableBevelMat.roughness = 0.25;
    legGroup.visible = false;
    metalLegsGroup.visible = false;
    girasolLegsGroup.visible = false;
    mosaicLegsGroup.visible = false;
    racoLegsGroup.visible = false;
  } else if (style === "poriol") {
    if (!marbleTex) marbleTex = makeMarbleTableTextures();
    tableTopMat.map = marbleTex.map;
    tableTopMat.bumpMap = marbleTex.bumpMap;
    tableTopMat.bumpScale = 0.0025;
    tableTopMat.roughness = 0.24;
    tableTopMat.metalness = 0.04;
    tableTopMat.clearcoat = 0.55;
    tableTopMat.clearcoatRoughness = 0.16;
    tableTopMat.envMapIntensity = 0.36;
    tableTopMat.transparent = false;
    tableTopMat.opacity = 1.0;
    tableReflector.visible = false;
    tableSideMat.map = null;
    tableSideMat.color.setHex(0x16181b);
    tableSideMat.metalness = 0.65;
    tableSideMat.roughness = 0.38;
    tableBevelMat.map = null;
    tableBevelMat.color.setHex(0x16181b);
    tableBevelMat.metalness = 0.65;
    tableBevelMat.roughness = 0.38;
    legGroup.visible = false;
    metalLegsGroup.visible = false;
    girasolLegsGroup.visible = false;
    mosaicLegsGroup.visible = true;
    racoLegsGroup.visible = false;
  } else if (style === "mosaic" || style === "noupinet") {
    if (!mosaicTex) mosaicTex = makeMosaicTableTextures();
    tableTopMat.map = mosaicTex.map;
    tableTopMat.bumpMap = mosaicTex.bumpMap;
    tableTopMat.bumpScale = 0.014;
    tableTopMat.roughness = 0.46;
    tableTopMat.metalness = 0.04;
    tableTopMat.clearcoat = 0.32;
    tableTopMat.clearcoatRoughness = 0.28;
    tableTopMat.envMapIntensity = 0.28;
    tableTopMat.transparent = false;
    tableTopMat.opacity = 1.0;
    tableReflector.visible = false;
    tableSideMat.map = null;
    tableSideMat.color.setHex(0x1f2124);
    tableSideMat.metalness = 0.35;
    tableSideMat.roughness = 0.45;
    tableBevelMat.map = null;
    tableBevelMat.color.setHex(0x1f2124);
    tableBevelMat.metalness = 0.35;
    tableBevelMat.roughness = 0.45;
    legGroup.visible = false;
    metalLegsGroup.visible = false;
    girasolLegsGroup.visible = false;
    mosaicLegsGroup.visible = true;
    racoLegsGroup.visible = false;
  } else if (style === "metal") {
    if (!metalTex) metalTex = makeMetalTableTextures();
    tableTopMat.map = metalTex.map;
    tableTopMat.bumpMap = null;
    tableTopMat.roughness = 0.28;
    tableTopMat.metalness = 0.72;
    tableTopMat.clearcoat = 0.35;
    tableTopMat.clearcoatRoughness = 0.22;
    tableTopMat.envMapIntensity = 0.65;
    tableTopMat.transparent = false;
    tableTopMat.opacity = 1.0;
    tableReflector.visible = false;
    tableSideMat.map = null;
    tableSideMat.color.setHex(0xd4d9df);
    tableSideMat.metalness = 0.85;
    tableSideMat.roughness = 0.22;
    tableBevelMat.map = null;
    tableBevelMat.color.setHex(0xd4d9df);
    tableBevelMat.metalness = 0.85;
    tableBevelMat.roughness = 0.22;
    legGroup.visible = false;
    metalLegsGroup.visible = true;
    girasolLegsGroup.visible = false;
    mosaicLegsGroup.visible = false;
    racoLegsGroup.visible = false;
  } else if (style === "wood") {
    if (!woodTableTex) woodTableTex = makeWoodPlanksTableTextures();
    tableTopMat.map = woodTableTex.map;
    tableTopMat.bumpMap = woodTableTex.bumpMap;
    tableTopMat.bumpScale = 0.008;
    tableTopMat.roughness = 0.56;
    tableTopMat.metalness = 0.02;
    tableTopMat.clearcoat = 0.24;
    tableTopMat.clearcoatRoughness = 0.36;
    tableTopMat.envMapIntensity = 0.25;
    tableTopMat.transparent = false;
    tableTopMat.opacity = 1.0;
    tableReflector.visible = false;
    tableSideMat.map = woodTableTex.sideMap;
    tableSideMat.color.setHex(0xffffff);
    tableSideMat.metalness = 0.02;
    tableSideMat.roughness = 0.56;
    tableBevelMat.map = woodTableTex.sideMap;
    tableBevelMat.color.setHex(0xffffff);
    tableBevelMat.metalness = 0.02;
    tableBevelMat.roughness = 0.56;
    legGroup.visible = true;
    metalLegsGroup.visible = false;
    girasolLegsGroup.visible = false;
    mosaicLegsGroup.visible = false;
    racoLegsGroup.visible = false;
    legMat.color.setHex(0x1c1e22);
    legMat.metalness = 0.15;
  } else {
    tableTopMat.map = stoneTex.map;
    tableTopMat.bumpMap = stoneTex.bumpMap;
    tableTopMat.bumpScale = 0.006;
    tableTopMat.roughness = 0.54;
    tableTopMat.metalness = 0.02;
    tableTopMat.clearcoat = 0.16;
    tableTopMat.clearcoatRoughness = 0.42;
    tableTopMat.envMapIntensity = 0.2;
    tableTopMat.transparent = false;
    tableTopMat.opacity = 1.0;
    tableReflector.visible = false;
    tableSideMat.map = null;
    tableSideMat.color.setHex(0xd2cabd);
    tableSideMat.metalness = 0.02;
    tableSideMat.roughness = 0.56;
    tableBevelMat.map = null;
    tableBevelMat.color.setHex(0xd2cabd);
    tableBevelMat.metalness = 0.02;
    tableBevelMat.roughness = 0.56;
    legGroup.visible = true;
    metalLegsGroup.visible = false;
    girasolLegsGroup.visible = false;
    mosaicLegsGroup.visible = false;
    racoLegsGroup.visible = false;
    legMat.color.setHex(0x222428);
    legMat.metalness = 0.15;
  }
  tableTopMat.needsUpdate = true;
  tableSideMat.needsUpdate = true;
  tableBevelMat.needsUpdate = true;

  // Switch ground floor between El Bendito / El Llaut grass, Playa San Gabriel's sand, El Girasol's painted asphalt, and dark bar floor
  if (style === "bendito" || style === "elllaut") {
    if (!turfFloorTex) turfFloorTex = makeTurfFloorTextures();
    floorMesh.material.map = turfFloorTex.map;
    floorMesh.material.bumpMap = turfFloorTex.bumpMap;
    floorMesh.material.bumpScale = 0.05;
    floorMesh.material.color.setHex(0xffffff);
    floorMesh.material.roughness = 0.9;
  } else if (style === "girasol") {
    if (!girasolFloorTex) girasolFloorTex = makeGirasolFloorTextures();
    floorMesh.material.map = girasolFloorTex.map;
    floorMesh.material.bumpMap = girasolFloorTex.bumpMap;
    floorMesh.material.bumpScale = 0.085;
    floorMesh.material.color.setHex(0xffffff);
    floorMesh.material.roughness = 0.92;
  } else if (style === "playasangabriel") {
    if (!sandFloorTex) sandFloorTex = makeSandFloorTextures();
    floorMesh.material.map = sandFloorTex.map;
    floorMesh.material.bumpMap = sandFloorTex.bumpMap;
    floorMesh.material.bumpScale = 0.06;
    floorMesh.material.color.setHex(0xf6e6c2);
    floorMesh.material.roughness = 0.96;
  } else {
    floorMesh.material.map = null;
    floorMesh.material.bumpMap = null;
    floorMesh.material.color.setHex(0x1c1f24);
    floorMesh.material.roughness = 0.95;
  }
  floorMesh.material.needsUpdate = true;

  positionDrinkObstacles();
  clearWetRings();
  if (obstacleEnabled && activeStoryStake) {
    const rItem = activeStoryStake.rivalItem || activeStoryStake.item;
    if (isColdDrink(rItem))
      spawnWetRing(
        obstaclePos.x,
        obstaclePos.z,
        rivalObstacleR,
        1.0,
        "growing",
        isCoffeeRingDrink(rItem) ? "coffee" : "water",
      );
    if (isColdDrink(activeStoryStake.item))
      spawnWetRing(
        playerObstaclePos.x,
        playerObstaclePos.z,
        playerObstacleR,
        1.0,
        "growing",
        isCoffeeRingDrink(activeStoryStake.item) ? "coffee" : "water",
      );
  }
}

function positionDrinkObstacles() {
  if (isRoundTable) {
    const margin = currentBar === "poriol" ? 0.12 : 0.14;
    const rr = Math.max(0.5, HALF - rivalObstacleR - margin);
    const pr = Math.max(0.5, HALF - playerObstacleR - margin);
    const ang = 0.57;
    obstaclePos.x = -Math.cos(ang) * rr;
    obstaclePos.z = -Math.sin(ang) * rr;
    playerObstaclePos.x = Math.cos(ang) * pr;
    playerObstaclePos.z = Math.sin(ang) * pr;
  } else {
    const rMarginX = HALF_X - rivalObstacleR - 0.18;
    const rMarginZ = HALF_Z - rivalObstacleR - 0.18;
    const pMarginX = HALF_X - playerObstacleR - 0.18;
    const pMarginZ = HALF_Z - playerObstacleR - 0.18;
    obstaclePos.x = -rMarginX;
    obstaclePos.z = -rMarginZ;
    playerObstaclePos.x = pMarginX;
    playerObstaclePos.z = pMarginZ;
  }
  coffeeGroup.position.set(obstaclePos.x, 0, obstaclePos.z);
  playerCoffeeGroup.position.set(playerObstaclePos.x, 0, playerObstaclePos.z);
}

// Square table pedestal column + flat square base plate (for stone & wood tables)
const legMat = new THREE.MeshStandardMaterial({
  color: 0x222428,
  roughness: 0.65,
  metalness: 0.15,
});
const legGroup = new THREE.Group();
const colHeight = Math.abs(FLOOR_Y) - 0.25;
const legColumn = new THREE.Mesh(
  new THREE.BoxGeometry(0.75, colHeight, 0.75),
  legMat,
);
legColumn.position.y = FLOOR_Y / 2 - 0.1;
legGroup.add(legColumn);

const legBase = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.16, 4.2), legMat);
legBase.position.y = FLOOR_Y + 0.08;
legBase.receiveShadow = true;
legGroup.add(legBase);
legGroup.visible = false;
scene.add(legGroup);

// 2 splayed double-leg side frames (for El Girasol)
const girasolLegsGroup = new THREE.Group();
const girasolLegMat = new THREE.MeshStandardMaterial({
  color: 0x1e2522,
  roughness: 0.55,
  metalness: 0.25,
});
rebuildGirasolLegs(TABLE_SIZE);
girasolLegsGroup.visible = true;
scene.add(girasolLegsGroup);

// 4 double tubular aluminum corner legs (one pair per corner curving under adjacent sides, matching reference photo)
const metalLegsGroup = new THREE.Group();
const chromeMat = new THREE.MeshStandardMaterial({
  color: 0xd4d9df,
  metalness: 0.88,
  roughness: 0.18,
});
const rubberFootMat = new THREE.MeshStandardMaterial({
  color: 0x1a1c1e,
  roughness: 0.85,
});
const corners = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
];

function addTubeWithFoot(points, footX, footZ) {
  const curve = new THREE.CatmullRomCurve3(points);
  const tube = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 22, 0.125, 14, false),
    chromeMat,
  );
  metalLegsGroup.add(tube);

  const foot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.135, 0.135, 0.1, 16),
    rubberFootMat,
  );
  foot.position.set(footX, FLOOR_Y + 0.05, footZ);
  metalLegsGroup.add(foot);
}

rebuildMetalLegs(TABLE_SIZE);
metalLegsGroup.visible = false;
scene.add(metalLegsGroup);

const mosaicLegsGroup = new THREE.Group();
const mosaicIronMat = new THREE.MeshStandardMaterial({
  color: 0x1b1d20,
  roughness: 0.55,
  metalness: 0.45,
});
rebuildMosaicLegs(TABLE_SIZE);
mosaicLegsGroup.visible = false;
scene.add(mosaicLegsGroup);

const racoLegsGroup = new THREE.Group();
const racoLegMat = new THREE.MeshStandardMaterial({
  color: 0x1d1f22,
  roughness: 0.58,
  metalness: 0.25,
});
rebuildRacoLegs(TABLE_SIZE);
racoLegsGroup.visible = false;
scene.add(racoLegsGroup);

// Subtle ground floor (switches to artificial grass in El Bendito)
const floorMesh = new THREE.Mesh(
  new THREE.CircleGeometry(24, 48),
  new THREE.MeshStandardMaterial({ color: 0x1c1f24, roughness: 0.95 }),
);
floorMesh.rotation.x = -Math.PI / 2;
floorMesh.position.y = FLOOR_Y;
floorMesh.receiveShadow = true;
scene.add(floorMesh);

// Realistic wood textures for discs (Nano Banana based on original photos)
const texLoader = new THREE.TextureLoader();

const benditoLegsGroup = new THREE.Group();
const benditoLegMat = new THREE.MeshStandardMaterial({
  color: 0x181a1d,
  roughness: 0.52,
  metalness: 0.32,
});
rebuildBenditoLegs(TABLE_SIZE);
benditoLegsGroup.visible = false;
scene.add(benditoLegsGroup);

const llautLegsGroup = new THREE.Group();
const llautLegMat = new THREE.MeshStandardMaterial({
  color: 0xb6bec4,
  roughness: 0.42,
  metalness: 0.55,
});
const llautFootMat = new THREE.MeshStandardMaterial({
  color: 0x2a2d32,
  roughness: 0.75,
  metalness: 0.08,
});
function rebuildLlautLegs(tableSize) {
  while (llautLegsGroup.children.length > 0) {
    const child = llautLegsGroup.children.pop();
    if (child.geometry) child.geometry.dispose();
  }
  const half = tableSize / 2;
  const tubeR = 0.095;
  const arcR = 0.24;
  const vertR = (half - 0.12) * Math.SQRT2;
  const footR = (half - 0.08) * Math.SQRT2;
  const horizR = vertR - arcR;
  const yFoot = FLOOR_Y + 0.045;
  const upVec = new THREE.Vector3(0, 1, 0);

  const diags = [
    { ux: Math.SQRT1_2, uz: Math.SQRT1_2, yTop: -0.22 },
    { ux: Math.SQRT1_2, uz: -Math.SQRT1_2, yTop: -0.26 },
  ];

  for (const { ux, uz, yTop } of diags) {
    const diagGroup = new THREE.Group();
    diagGroup.rotation.y = Math.atan2(-uz, ux);
    const yArcBot = yTop - arcR;

    // Straight horizontal bar under the table
    const bar = new THREE.Mesh(
      new THREE.CylinderGeometry(tubeR, tubeR, horizR * 2, 12),
      llautLegMat,
    );
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, yTop, 0);
    bar.castShadow = true;
    bar.receiveShadow = true;
    diagGroup.add(bar);

    for (const dir of [-1, 1]) {
      // Exact 1/4-circle curved elbow
      const elbow = new THREE.Mesh(
        new THREE.TorusGeometry(arcR, tubeR, 12, 20, Math.PI / 2),
        llautLegMat,
      );
      elbow.position.set(dir * horizR, yArcBot, 0);
      if (dir < 0) elbow.rotation.y = Math.PI;
      elbow.castShadow = true;
      elbow.receiveShadow = true;
      diagGroup.add(elbow);

      // Straight leg from bottom of 1/4-circle elbow to floor
      const pTop = new THREE.Vector3(dir * vertR, yArcBot, 0);
      const pBot = new THREE.Vector3(dir * footR, yFoot, 0);
      const legVec = new THREE.Vector3().subVectors(pBot, pTop);
      const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(tubeR, tubeR, legVec.length(), 12),
        llautLegMat,
      );
      leg.position.copy(pTop).addScaledVector(legVec, 0.5);
      leg.quaternion.setFromUnitVectors(upVec, legVec.clone().normalize());
      leg.castShadow = true;
      leg.receiveShadow = true;
      diagGroup.add(leg);

      // Foot cap
      const foot = new THREE.Mesh(
        new THREE.CylinderGeometry(tubeR + 0.005, tubeR + 0.015, 0.09, 12),
        llautFootMat,
      );
      foot.position.set(dir * footR, yFoot, 0);
      foot.castShadow = true;
      diagGroup.add(foot);
    }

    llautLegsGroup.add(diagGroup);
  }

  // Center cross-joint hub where both pieces meet under the table
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 0.16, 16),
    llautFootMat,
  );
  hub.position.set(0, -0.24, 0);
  hub.castShadow = true;
  llautLegsGroup.add(hub);
}
rebuildLlautLegs(TABLE_SIZE);
llautLegsGroup.visible = false;
scene.add(llautLegsGroup);

const beachLegsGroup = new THREE.Group();
const beachRimGroup = new THREE.Group();
const beachAlumMat = new THREE.MeshStandardMaterial({
  color: 0xd4dae0,
  roughness: 0.26,
  metalness: 0.82,
});
const beachFootMat = new THREE.MeshStandardMaterial({
  color: 0x8b9198,
  roughness: 0.68,
  metalness: 0.08,
});
function rebuildBeachTableParts(tableW, tableD = tableW) {
  for (const grp of [beachLegsGroup, beachRimGroup]) {
    while (grp.children.length > 0) {
      const child = grp.children.pop();
      if (child.geometry) child.geometry.dispose();
    }
  }
  const halfX = tableW / 2;
  const halfZ = tableD / 2;
  const rimW = 0.12;
  const rimH = 0.16; // low sleek aluminum lip (+0.035 above tabletop y = 0)
  const innerCornerR = 0.42;
  const outerCornerR = innerCornerR + rimW;

  const makeRoundedRectPath = (hx, hz, cr, cw = false) => {
    const r = Math.min(cr, hx * 0.45, hz * 0.45);
    const p = new THREE.Path();
    if (!cw) {
      p.moveTo(-hx + r, -hz);
      p.lineTo(hx - r, -hz);
      p.quadraticCurveTo(hx, -hz, hx, -hz + r);
      p.lineTo(hx, hz - r);
      p.quadraticCurveTo(hx, hz, hx - r, hz);
      p.lineTo(-hx + r, hz);
      p.quadraticCurveTo(-hx, hz, -hx, hz - r);
      p.lineTo(-hx, -hz + r);
      p.quadraticCurveTo(-hx, -hz, -hx + r, -hz);
    } else {
      p.moveTo(-hx + r, -hz);
      p.quadraticCurveTo(-hx, -hz, -hx, -hz + r);
      p.lineTo(-hx, hz - r);
      p.quadraticCurveTo(-hx, hz, -hx + r, hz);
      p.lineTo(hx - r, hz);
      p.quadraticCurveTo(hx, hz, hx, hz - r);
      p.lineTo(hx, -hz + r);
      p.quadraticCurveTo(hx, -hz, hx - r, -hz);
      p.lineTo(-hx + r, -hz);
    }
    return p;
  };

  // Continuous rounded-corner aluminum perimeter frame
  const outerShape = new THREE.Shape(
    makeRoundedRectPath(
      halfX + rimW,
      halfZ + rimW,
      outerCornerR,
      false,
    ).getPoints(16),
  );
  outerShape.holes.push(
    makeRoundedRectPath(halfX - 0.015, halfZ - 0.015, innerCornerR, true),
  );
  const rimGeo = new THREE.ExtrudeGeometry(outerShape, {
    depth: rimH,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 2,
    curveSegments: 14,
  });
  rimGeo.rotateX(-Math.PI / 2);
  const rimMesh = new THREE.Mesh(rimGeo, beachAlumMat);
  rimMesh.position.y = -0.125;
  rimMesh.castShadow = true;
  rimMesh.receiveShadow = true;
  beachRimGroup.add(rimMesh);

  // Rivets along front & back edges
  for (let i = -3; i <= 3; i++) {
    const pos = (i / 3.4) * (halfX - 0.5);
    for (const sz of [-1, 1]) {
      const riv = new THREE.Mesh(
        new THREE.SphereGeometry(0.024, 8, 6),
        beachAlumMat,
      );
      riv.position.set(pos, -0.03, sz * (halfZ + rimW + 0.005));
      beachRimGroup.add(riv);
    }
  }
  // Folding carry handle on player side (+Z)
  const handle = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.07, 0.07),
    beachFootMat,
  );
  handle.position.set(0, -0.04, halfZ + rimW + 0.025);
  beachRimGroup.add(handle);

  // 2 U-shaped tubular aluminum leg frames + diagonal folding braces
  const lx = halfX - 0.36;
  const lz = halfZ - 0.38;
  const botY = FLOOR_Y + 0.075;
  for (const sx of [-1, 1]) {
    const x = sx * lx;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x, -0.1, -lz),
      new THREE.Vector3(x, botY + 0.25, -lz),
      new THREE.Vector3(x, botY, -lz + 0.24),
      new THREE.Vector3(x, botY, lz - 0.24),
      new THREE.Vector3(x, botY + 0.25, lz),
      new THREE.Vector3(x, -0.1, lz),
    ]);
    const uLeg = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 36, 0.064, 10, false),
      beachAlumMat,
    );
    uLeg.castShadow = true;
    beachLegsGroup.add(uLeg);

    for (const sz of [-1, 1]) {
      const foot = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.13, 0.19),
        beachFootMat,
      );
      foot.position.set(x, botY, sz * (lz - 0.03));
      beachLegsGroup.add(foot);

      const brace = new THREE.Mesh(
        new THREE.BoxGeometry(0.038, 0.075, 1.32),
        beachAlumMat,
      );
      brace.position.set(x - sx * 0.05, -0.52, sz * (lz - 0.46));
      brace.rotation.x = sz * -0.78;
      beachLegsGroup.add(brace);
    }
  }
}
rebuildBeachTableParts(HALF_X * 2, HALF_Z * 2);
beachLegsGroup.visible = false;
beachRimGroup.visible = false;
scene.add(beachLegsGroup);
scene.add(beachRimGroup);
function loadDiscTexture(path) {
  const tex = texLoader.load(path);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

const texDiscLight = loadDiscTexture("assets/disc-light.jpg");
const texDiscDark = loadDiscTexture("assets/disc-dark.jpg");
const texDiscBoliche = loadDiscTexture("assets/disc-boliche.jpg");

const matLight = new THREE.MeshStandardMaterial({
  map: texDiscLight,
  bumpMap: texDiscLight,
  bumpScale: 0.004,
  roughness: 0.42,
  metalness: 0.02,
});
const matDark = new THREE.MeshStandardMaterial({
  map: texDiscDark,
  bumpMap: texDiscDark,
  bumpScale: 0.004,
  roughness: 0.52,
  metalness: 0.02,
});
const matBoliche = new THREE.MeshStandardMaterial({
  map: texDiscBoliche,
  bumpMap: texDiscBoliche,
  bumpScale: 0.004,
  roughness: 0.44,
  metalness: 0.02,
});

// Rounded-bevel wooden disc geometry (LatheGeometry) with planar UVs so wood grain runs straight across each disc
function createBeveledDiscGeometry(radius, height, bevel = 0.042) {
  const halfH = height / 2;
  const innerR = radius - bevel;
  const pts = [new THREE.Vector2(0, -halfH), new THREE.Vector2(innerR, -halfH)];
  for (let i = 1; i <= 4; i++) {
    const a = -Math.PI / 2 + (i / 4) * (Math.PI / 2);
    pts.push(
      new THREE.Vector2(
        innerR + Math.cos(a) * bevel,
        -halfH + bevel + Math.sin(a) * bevel,
      ),
    );
  }
  for (let i = 0; i <= 4; i++) {
    const a = (i / 4) * (Math.PI / 2);
    pts.push(
      new THREE.Vector2(
        innerR + Math.cos(a) * bevel,
        halfH - bevel + Math.sin(a) * bevel,
      ),
    );
  }
  pts.push(new THREE.Vector2(0, halfH));
  const geo = new THREE.LatheGeometry(pts, 44);

  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const d = radius * 2;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, pos.getX(i) / d + 0.5, 1 - (pos.getZ(i) / d + 0.5));
  }
  uv.needsUpdate = true;
  return geo;
}

const geoPlayerDisc = createBeveledDiscGeometry(DISC_R, DISC_H, 0.03);
const geoBolicheDisc = createBeveledDiscGeometry(BOLICHE_R, BOLICHE_H, 0.04);

// Closest-disc indicator ring on the table
const closestRingGeo = new THREE.RingGeometry(DISC_R + 0.06, DISC_R + 0.11, 48);
closestRingGeo.rotateX(-Math.PI / 2);
const closestRingMat = new THREE.MeshBasicMaterial({
  color: 0x64d98a,
  transparent: true,
  opacity: 0.55,
  depthWrite: false,
});
const closestRingMesh = new THREE.Mesh(closestRingGeo, closestRingMat);
closestRingMesh.position.y = 0.008;
closestRingMesh.renderOrder = 4;
closestRingMesh.visible = false;
scene.add(closestRingMesh);

// Tutorial Step 3 placement target ring on the línea de saque
const tutorialTargetGroup = new THREE.Group();
const tutorialTargetRingGeo = new THREE.RingGeometry(
  DISC_R + 0.08,
  DISC_R + 0.14,
  48,
);
tutorialTargetRingGeo.rotateX(-Math.PI / 2);
const tutorialTargetRingMat = new THREE.MeshBasicMaterial({
  color: 0xf8e294,
  transparent: true,
  opacity: 0.72,
  depthWrite: false,
});
const tutorialTargetRing = new THREE.Mesh(
  tutorialTargetRingGeo,
  tutorialTargetRingMat,
);
tutorialTargetRing.position.y = 0.012;
tutorialTargetRing.renderOrder = 4;
tutorialTargetGroup.add(tutorialTargetRing);

const tutorialTargetFillGeo = new THREE.CircleGeometry(DISC_R + 0.06, 36);
tutorialTargetFillGeo.rotateX(-Math.PI / 2);
const tutorialTargetFillMat = new THREE.MeshBasicMaterial({
  color: 0xf8e294,
  transparent: true,
  opacity: 0.07,
  depthWrite: false,
});
const tutorialTargetFill = new THREE.Mesh(
  tutorialTargetFillGeo,
  tutorialTargetFillMat,
);
tutorialTargetFill.position.y = 0.01;
tutorialTargetFill.renderOrder = 4;
tutorialTargetGroup.add(tutorialTargetFill);
tutorialTargetGroup.visible = false;
scene.add(tutorialTargetGroup);
let tutorialSlideTargetX = 2.2;

// Shot landing target zone on the table (subtle dashed ring without dark inner fill)
const TUTORIAL_SHOT_TARGET = { x: 0, z: 0.85, r: 0.95 };
const tutorialShotTargetGroup = new THREE.Group();
const tutorialShotRingMat = new THREE.MeshBasicMaterial({
  color: 0xf8e49c,
  transparent: true,
  opacity: 0.54,
  depthWrite: false,
});
{
  const dashCount = 20;
  const stepAngle = (Math.PI * 2) / dashCount;
  const dashAngle = stepAngle * 0.56;
  for (let i = 0; i < dashCount; i++) {
    const segGeo = new THREE.RingGeometry(
      TUTORIAL_SHOT_TARGET.r - 0.036,
      TUTORIAL_SHOT_TARGET.r,
      5,
      1,
      i * stepAngle,
      dashAngle,
    );
    segGeo.rotateX(-Math.PI / 2);
    const segMesh = new THREE.Mesh(segGeo, tutorialShotRingMat);
    segMesh.position.y = 0.012;
    segMesh.renderOrder = 4;
    tutorialShotTargetGroup.add(segMesh);
  }
}
tutorialShotTargetGroup.position.set(
  TUTORIAL_SHOT_TARGET.x,
  0,
  TUTORIAL_SHOT_TARGET.z,
);
tutorialShotTargetGroup.visible = false;
scene.add(tutorialShotTargetGroup);

// 3D Coffee Glass / Espresso Cup + Saucer / Can obstacles (imported from js/drinks3d.js)
let rivalObstacleR = OBSTACLE_R;
let playerObstacleR = OBSTACLE_R;
let rivalObstacleType = "tall";
let playerObstacleType = "tall";
let obstacleEnabled = false;
const obstaclePos = {
  x: -(HALF - OBSTACLE_R - 0.25),
  z: -(HALF - OBSTACLE_R - 0.25),
};
const playerObstaclePos = {
  x: HALF - OBSTACLE_R - 0.25,
  z: HALF - OBSTACLE_R - 0.25,
};

const rivalDrink = createDrinkObstacleGroup(texLoader);
const coffeeGroup = rivalDrink.group;
coffeeGroup.position.set(obstaclePos.x, 0, obstaclePos.z);
coffeeGroup.visible = false;
scene.add(coffeeGroup);

const playerDrink = createDrinkObstacleGroup(texLoader);
const playerCoffeeGroup = playerDrink.group;
playerCoffeeGroup.position.set(playerObstaclePos.x, 0, playerObstaclePos.z);
playerCoffeeGroup.visible = false;
scene.add(playerCoffeeGroup);

// Rear drag trail (+Z in aimGroup local space, disc-width capsule ending in a semicircle) + trajectory dot predictor
const aimGroup = new THREE.Group();

// Subtle rear drag body (full disc width, rounded semicircle cap at the tail)
const rearPullGeo = new THREE.PlaneGeometry(DISC_R * 2, 1.0);
rearPullGeo.rotateX(-Math.PI / 2);
const rearPullMat = new THREE.MeshBasicMaterial({
  color: 0xffffff,
  transparent: true,
  opacity: 0.16,
  depthWrite: false,
});
const rearPullLine = new THREE.Mesh(rearPullGeo, rearPullMat);
rearPullLine.renderOrder = 4;
aimGroup.add(rearPullLine);

const rearCapGeo = new THREE.CircleGeometry(DISC_R, 28, Math.PI, Math.PI);
rearCapGeo.rotateX(-Math.PI / 2);
const rearCapMat = new THREE.MeshBasicMaterial({
  color: 0xffffff,
  transparent: true,
  opacity: 0.16,
  depthWrite: false,
});
const rearPullCap = new THREE.Mesh(rearCapGeo, rearCapMat);
rearPullCap.renderOrder = 4;
aimGroup.add(rearPullCap);

const rearRimGeo = new THREE.RingGeometry(
  DISC_R - 0.028,
  DISC_R,
  28,
  1,
  Math.PI,
  Math.PI,
);
rearRimGeo.rotateX(-Math.PI / 2);
const rearRimMat = new THREE.MeshBasicMaterial({
  color: 0xffffff,
  transparent: true,
  opacity: 0.38,
  depthWrite: false,
});
const rearPullRim = new THREE.Mesh(rearRimGeo, rearRimMat);
rearPullRim.renderOrder = 5;
aimGroup.add(rearPullRim);

aimGroup.position.y = 0.02;
aimGroup.visible = false;
scene.add(aimGroup);

// Trajectory preview group (medium / full assist)
const trajGroup = new THREE.Group();
const TRAJ_DOT_COUNT = 44;
const trajDots = [];
const trajOutlineGeo = new THREE.CircleGeometry(0.056, 12);
trajOutlineGeo.rotateX(-Math.PI / 2);
const trajDotGeo = new THREE.CircleGeometry(0.036, 12);
trajDotGeo.rotateX(-Math.PI / 2);
for (let i = 0; i < TRAJ_DOT_COUNT; i++) {
  const oMat = new THREE.MeshBasicMaterial({
    color: 0x101216,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
  });
  const oMesh = new THREE.Mesh(trajOutlineGeo, oMat);
  oMesh.renderOrder = 5;
  const dMat = new THREE.MeshBasicMaterial({
    color: 0xffe27a,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
  });
  const dMesh = new THREE.Mesh(trajDotGeo, dMat);
  dMesh.renderOrder = 6;
  oMesh.visible = false;
  dMesh.visible = false;
  trajGroup.add(oMesh);
  trajGroup.add(dMesh);
  trajDots.push({ oMesh, oMat, dMesh, dMat });
}
const trajEndRingGeo = new THREE.RingGeometry(
  DISC_R - 0.025,
  DISC_R + 0.045,
  32,
);
trajEndRingGeo.rotateX(-Math.PI / 2);
const trajEndRingMat = new THREE.MeshBasicMaterial({
  color: 0xffe27a,
  transparent: true,
  opacity: 0.78,
  depthWrite: false,
});
const trajEndRing = new THREE.Mesh(trajEndRingGeo, trajEndRingMat);
trajEndRing.renderOrder = 6;
trajEndRing.visible = false;
trajGroup.add(trajEndRing);

const trajHitRingGeo = new THREE.RingGeometry(DISC_R + 0.04, DISC_R + 0.11, 32);
trajHitRingGeo.rotateX(-Math.PI / 2);
const trajHitRingMat = new THREE.MeshBasicMaterial({
  color: 0x5bc0ff,
  transparent: true,
  opacity: 0.85,
  depthWrite: false,
});
const trajHitRing = new THREE.Mesh(trajHitRingGeo, trajHitRingMat);
trajHitRing.renderOrder = 6;
trajHitRing.visible = false;
trajGroup.add(trajHitRing);

trajGroup.position.y = 0.018;
trajGroup.visible = false;
scene.add(trajGroup);

function getAimAssistLevel() {
  if (tutorialStep || inAdvancedTutorial) return "full";
  if (!isStoryMode && customMatchConfig && customMatchConfig.assistLevel) {
    return customMatchConfig.assistLevel;
  }
  if (
    isStoryMode &&
    activeStoryStake &&
    activeStoryStake.item &&
    activeStoryStake.item.assistLevel === "expert"
  ) {
    return "expert";
  }
  const diffId = getDifficultyBarId();
  if (STORY_BARS[diffId] && STORY_BARS[diffId].assistLevel) {
    return STORY_BARS[diffId].assistLevel;
  }
  if (isStoryMode && activeStoryChallengeId) {
    const ch = STORY_CHALLENGES.find((c) => c.id === activeStoryChallengeId);
    if (ch && ch.assistLevel) return ch.assistLevel;
  }
  return "short";
}

function updateAimDashesVisual(len, hue, pullRatio = 0, showRear = false) {
  const rearLen = showRear && pullRatio > 0.02 ? 0.12 + pullRatio * 1.15 : 0;
  if (rearLen > 0) {
    rearPullLine.visible = true;
    rearPullCap.visible = true;
    rearPullRim.visible = true;
    rearPullLine.position.set(0, 0, rearLen * 0.5);
    rearPullLine.scale.set(1, 1, rearLen);
    rearPullCap.position.set(0, 0, rearLen);
    rearPullRim.position.set(0, 0.001, rearLen);
    rearPullMat.color.setHSL(hue, 0.72, 0.62);
    rearCapMat.color.setHSL(hue, 0.72, 0.62);
    rearRimMat.color.setHSL(hue, 0.82, 0.68);
  } else {
    rearPullLine.visible = false;
    rearPullCap.visible = false;
    rearPullRim.visible = false;
  }
}

function updateTrajectoryPreview(sx, sz, dx, dz, power, assistLevel) {
  if (!assistLevel || assistLevel === "expert" || power <= 0.02) {
    trajGroup.visible = false;
    return;
  }
  const dryDecel = getDryDecel(FRICTION);
  if (dryDecel <= 0) {
    trajGroup.visible = false;
    return;
  }

  let x = sx;
  let z = sz;
  let vx = dx * power;
  let vz = dz * power;
  const obsList = obstacleEnabled
    ? [
        {
          x: obstaclePos.x,
          z: obstaclePos.z,
          r: rivalObstacleR,
          kind: "drink",
        },
        ...(playerCoffeeGroup.visible
          ? [
              {
                x: playerObstaclePos.x,
                z: playerObstaclePos.z,
                r: playerObstacleR,
                kind: "drink",
              },
            ]
          : []),
      ]
    : [];

  const points = [];
  let hitPoint = null;
  let offTable = false;
  const maxFrames =
    assistLevel === "short" ? 10 : assistLevel === "medium" ? 22 : 120;
  let sampleDistAccum = 0;
  let prevX = x;
  let prevZ = z;

  for (let frame = 0; frame < maxFrames; frame++) {
    for (let s = 0; s < 4; s++) {
      const dt = 0.25;
      x += vx * dt;
      z += vz * dt;
      const spd = Math.hypot(vx, vz);
      if (spd > 0) {
        const ns = Math.max(0, spd - dryDecel * dt);
        vx *= ns / spd;
        vz *= ns / spd;
      }
      const isOff = isRoundTable
        ? Math.hypot(x, z) > HALF
        : Math.abs(x) > HALF_X || Math.abs(z) > HALF_Z;
      if (isOff) {
        offTable = true;
        break;
      }
      // Preview bounce off raised metallic rim on Playa San Gabriel unless speed jumps over
      if (currentBar === "playasangabriel" && !isRoundTable) {
        const rimLimitX = HALF_X - DISC_R - 0.02;
        const rimLimitZ = HALF_Z - DISC_R - 0.02;
        if (Math.abs(x) > rimLimitX && Math.abs(vx) <= 0.36) {
          x = Math.sign(x) * rimLimitX;
          vx = -vx * 0.72;
        }
        if (Math.abs(z) > rimLimitZ && Math.abs(vz) <= 0.36) {
          z = Math.sign(z) * rimLimitZ;
          vz = -vz * 0.72;
        }
      }
      if (assistLevel === "full") {
        // Drink bounce prediction
        for (const o of obsList) {
          const odx = x - o.x;
          const odz = z - o.z;
          const od = Math.hypot(odx, odz);
          const md = DISC_R + o.r;
          if (od > 0 && od < md) {
            const nx = odx / od;
            const nz = odz / od;
            x = o.x + nx * md;
            z = o.z + nz * md;
            const vn = vx * nx + vz * nz;
            if (vn < 0) {
              vx -= 1.72 * vn * nx;
              vz -= 1.72 * vn * nz;
              if (!hitPoint)
                hitPoint = { x: o.x, z: o.z, r: o.r, color: 0x5bc0ff };
            }
          }
        }
        // First disc/boliche collision prediction
        for (const d of discs) {
          const cdx = d.x - x;
          const cdz = d.z - z;
          const cd = Math.hypot(cdx, cdz);
          const md = DISC_R + d.r;
          if (cd > 0 && cd < md) {
            const nx = cdx / cd;
            const nz = cdz / cd;
            const ov = md - cd;
            const tm = 1 + d.mass;
            x -= nx * ov * (d.mass / tm);
            z -= nz * ov * (d.mass / tm);
            const rv = vx * nx + vz * nz;
            if (rv > 0) {
              const imp = (1.68 * rv) / tm;
              vx -= imp * d.mass * nx;
              vz -= imp * d.mass * nz;
              if (!hitPoint) {
                hitPoint = {
                  x: d.x,
                  z: d.z,
                  r: d.r,
                  color: d.type === "boliche" ? 0xf4c542 : 0xff7b72,
                };
              }
            }
          }
        }
      }
    }
    const stepD = Math.hypot(x - prevX, z - prevZ);
    sampleDistAccum += stepD;
    prevX = x;
    prevZ = z;
    if (sampleDistAccum >= 0.34) {
      sampleDistAccum = 0;
      points.push({ x, z, deflected: Boolean(hitPoint) });
      if (points.length >= TRAJ_DOT_COUNT) break;
    }
    if (offTable || Math.hypot(vx, vz) < 0.002) break;
  }

  trajGroup.visible = true;
  for (let i = 0; i < TRAJ_DOT_COUNT; i++) {
    const slot = trajDots[i];
    if (i < points.length) {
      const p = points[i];
      slot.oMesh.visible = true;
      slot.dMesh.visible = true;
      slot.oMesh.position.set(p.x, 0, p.z);
      slot.dMesh.position.set(p.x, 0.001, p.z);
      const tFade =
        assistLevel === "full"
          ? 0.9
          : Math.max(0.18, 1 - i / Math.max(1, points.length));
      slot.dMat.color.setHex(p.deflected ? 0x7ce0ff : 0xffe27a);
      slot.dMat.opacity = tFade * 0.92;
      slot.oMat.opacity = tFade * 0.65;
    } else {
      slot.oMesh.visible = false;
      slot.dMesh.visible = false;
    }
  }

  if (assistLevel === "full" && !offTable) {
    trajEndRing.visible = true;
    trajEndRing.position.set(x, 0.002, z);
    trajEndRingMat.color.setHex(hitPoint ? 0x7ce0ff : 0xffe27a);
  } else {
    trajEndRing.visible = false;
  }

  if (assistLevel === "full" && hitPoint) {
    trajHitRing.visible = true;
    trajHitRing.position.set(hitPoint.x, 0.002, hitPoint.z);
    const s = (hitPoint.r + 0.08) / (DISC_R + 0.08);
    trajHitRing.scale.set(s, 1, s);
    trajHitRingMat.color.setHex(hitPoint.color);
  } else {
    trajHitRing.visible = false;
  }
}

/* =========================================================
   GAME STATE & PHYSICS
   ========================================================= */
let FRICTION = 0.895;
const MIN_SPEED = 0.0005;

function getDryDecel(friction = FRICTION) {
  return 0.25 * (1 - friction);
}

function speedForDistance(dist, friction = FRICTION, speedScale = 1) {
  const decel = getDryDecel(friction);
  return Math.sqrt(Math.max(0, 2 * decel * Math.max(0, dist))) * speedScale;
}

function predictSlideDistance(speed, friction = FRICTION) {
  const decel = getDryDecel(friction);
  if (decel <= 0) return 0;
  return (speed * speed) / (2 * decel);
}

let discs = [];
let reserve = { player: 6, ai: 6 };
let matchScore = { player: 0, ai: 0 };
let turn = "player";
let lastShooter = "player";
let doublesMode = false;
let doublesConfig = null;
let doublesReserves = { player: 3, partner: 3, ai1: 3, ai2: 3 };
let activeSeat = "player";
let doublesAiTurnIdx = 0;

function getSeatShortName(seat) {
  if (seat === "player") return getPlayerDisplayName();
  if (!doublesMode || !doublesConfig) return getRivalShortName();
  const barId =
    seat === "partner"
      ? doublesConfig.partnerBarId
      : seat === "ai1"
        ? doublesConfig.rival1BarId
        : doublesConfig.rival2BarId;
  const bar = STORY_BARS[barId];
  if (!bar || !bar.rival) return seat;
  return bar.rival.split(" ")[0].replace(/"/g, "");
}
let activeDisc = null;
let discSpawnAnim = null;
let isMoving = false;
let roundOver = false;
let isDrawPhase = false;
let waitingDrawChoice = false;
let aiTimeout = null;

// Camera orbit & zoom state
let camYaw = 0; // radians around Y
let camPitch = 0.56; // elevation angle
let camZoom = 1.0; // 0.55 (zoom in) .. 1.6 (zoom out)
let camTravelTarget = null; // { yaw, pitch, zoom } when auto-traveling
let savedPlayerCam = null;
let discRatio = 0; // -1..1
const keys = { left: false, right: false };

let discContactShadowTex = null;
function getDiscContactShadowTexture() {
  if (discContactShadowTex) return discContactShadowTex;
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(32, 32, 6, 32, 32, 31);
  g.addColorStop(0, "rgba(0, 0, 0, 0.42)");
  g.addColorStop(0.62, "rgba(0, 0, 0, 0.24)");
  g.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  discContactShadowTex = new THREE.CanvasTexture(c);
  discContactShadowTex.colorSpace = THREE.SRGBColorSpace;
  return discContactShadowTex;
}

function createDiscMesh(type) {
  const h = type === "boliche" ? BOLICHE_H : DISC_H;
  const r = type === "boliche" ? BOLICHE_R : DISC_R;
  const mat =
    type === "boliche" ? matBoliche : type === "player" ? matLight : matDark;
  const geo = type === "boliche" ? geoBolicheDisc : geoPlayerDisc;
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.position.y = h / 2;
  mesh.rotation.y = Math.random() * Math.PI * 2;

  const contactGeo = new THREE.PlaneGeometry(r * 2.45, r * 2.45);
  contactGeo.rotateX(-Math.PI / 2);
  const contactMat = new THREE.MeshBasicMaterial({
    map: getDiscContactShadowTexture(),
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
  });
  const contactShadow = new THREE.Mesh(contactGeo, contactMat);
  contactShadow.position.y = -h / 2 + 0.003;
  contactShadow.renderOrder = 1;
  mesh.add(contactShadow);

  scene.add(mesh);
  return mesh;
}

let revealMeshes = [];
let revealTimer = null;
let matchEndDialogTimer = null;
let fallingDiscs = [];
let fallenFloorMeshes = [];
let shotFallenDiscs = [];
const camLookCurrent = new THREE.Vector3(0, 0, 0.15);

function spawnFallingDisc(d, keepVelocity = false) {
  let vx, vy, vz, rx, rz;
  if (keepVelocity) {
    vx = d.vx;
    vz = d.vz;
    vy = -0.02;
    rx = d.vz * 0.25;
    rz = -d.vx * 0.25;
  } else {
    const absX = Math.abs(d.x);
    const absZ = Math.abs(d.z);
    const ox = absX >= absZ ? Math.sign(d.x || 1) * 0.09 : 0;
    const oz = absZ > absX ? Math.sign(d.z || 1) * 0.09 : 0;
    vx = ox;
    vz = oz;
    vy = 0.035;
    rx = oz * 1.4 || (Math.random() - 0.5) * 0.12;
    rz = -ox * 1.4 || (Math.random() - 0.5) * 0.12;
  }
  const speed = keepVelocity ? Math.hypot(d.vx, d.vz) : 0;
  const isBoliche = d.type === "boliche";
  playDiscFallStartSound(isBoliche, speed, d.mesh.uuid);
  fallingDiscs.push({
    mesh: d.mesh,
    halfH: isBoliche ? BOLICHE_H / 2 : DISC_H / 2,
    isBoliche,
    audioKey: d.mesh.uuid,
    vx,
    vy,
    vz,
    rx,
    rz,
    trackCamera: speed >= 0.35,
    bounceCount: 0,
    soundBounceCount: 0,
    settled: false,
  });
}

function clearReveal3D() {
  if (revealTimer) {
    clearTimeout(revealTimer);
    revealTimer = null;
  }
  for (const m of revealMeshes) scene.remove(m);
  revealMeshes = [];
}

let tieGuideMeshes = [];
let tieGuideRings = [];

function clearTieGuide3D() {
  for (const m of tieGuideMeshes) {
    scene.remove(m);
    if (m.geometry) m.geometry.dispose();
    if (m.material) m.material.dispose();
  }
  tieGuideMeshes = [];
  tieGuideRings = [];
}

function showTieGuide3D(boliche, pDisc, aDisc) {
  clearTieGuide3D();
  if (!boliche || !pDisc || !aDisc) return;
  playTieGuideSound();

  const pairs = [
    { disc: pDisc, color: 0xf4c542 },
    { disc: aDisc, color: 0x5bc0ff },
  ];

  for (const { disc, color } of pairs) {
    const ringGeo = new THREE.RingGeometry(DISC_R + 0.05, DISC_R + 0.13, 40);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.set(disc.x, 0.016, disc.z);
    ring.renderOrder = 6;
    scene.add(ring);
    tieGuideMeshes.push(ring);
    tieGuideRings.push(ring);

    const dx = disc.x - boliche.x;
    const dz = disc.z - boliche.z;
    const totalDist = Math.hypot(dx, dz);
    if (totalDist > 0.05) {
      const ux = dx / totalDist;
      const uz = dz / totalDist;
      const dashLen = 0.14;
      const gapLen = 0.11;
      const startOffset = BOLICHE_R + 0.04;
      const endOffset = Math.max(startOffset, totalDist - DISC_R - 0.04);
      for (let d = startOffset; d < endOffset; d += dashLen + gapLen) {
        const segLen = Math.min(dashLen, endOffset - d);
        if (segLen <= 0.02) break;
        const segGeo = new THREE.PlaneGeometry(0.045, segLen);
        segGeo.rotateX(-Math.PI / 2);
        const segMat = new THREE.MeshBasicMaterial({
          color,
          transparent: true,
          opacity: 0.85,
          depthWrite: false,
        });
        const seg = new THREE.Mesh(segGeo, segMat);
        const mid = d + segLen / 2;
        seg.position.set(boliche.x + ux * mid, 0.015, boliche.z + uz * mid);
        seg.rotation.y = Math.atan2(-ux, -uz);
        seg.renderOrder = 5;
        scene.add(seg);
        tieGuideMeshes.push(seg);
        tieGuideRings.push(seg);
      }
    }
  }
}

let wetRings = [];
const MAX_WET_RINGS = 6;
let wetRingTex = null;
let lastWetTick = performance.now();

function isColdDrink(item) {
  return Boolean(
    item && ["lata", "tiempo", "hielo", "quinto", "tercio"].includes(item.id),
  );
}

function isCoffeeRingDrink(item) {
  return Boolean(item && (item.id === "tiempo" || item.id === "hielo"));
}

function isHotDrink(item) {
  return Boolean(
    item && ["solo", "cortado", "leche", "carajillo"].includes(item.id),
  );
}

let steamTex = null;
let steamPuffs = [];
let nextSteamRivalAt = 0;
let nextSteamPlayerAt = 0;

function makeSteamTexture() {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, "rgba(255, 252, 246, 0.72)");
  g.addColorStop(0.45, "rgba(246, 244, 240, 0.28)");
  g.addColorStop(1, "rgba(246, 244, 240, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function clearSteamPuffs() {
  for (const p of steamPuffs) {
    scene.remove(p.sprite);
    p.mat.dispose();
  }
  steamPuffs = [];
}

function spawnSteamPuff(x, y, z) {
  if (!steamTex) steamTex = makeSteamTexture();
  const mat = new THREE.SpriteMaterial({
    map: steamTex,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.position.set(
    x + (Math.random() - 0.5) * 0.14,
    y,
    z + (Math.random() - 0.5) * 0.14,
  );
  const s0 = 0.22 + Math.random() * 0.08;
  sprite.scale.set(s0, s0, 1);
  scene.add(sprite);
  steamPuffs.push({
    sprite,
    mat,
    age: 0,
    life: 1.9 + Math.random() * 0.7,
    vy: 0.3 + Math.random() * 0.14,
    phase: Math.random() * Math.PI * 2,
    sway: 0.08 + Math.random() * 0.06,
    baseScale: s0,
  });
  if (steamPuffs.length > 18) {
    const oldest = steamPuffs.shift();
    scene.remove(oldest.sprite);
    oldest.mat.dispose();
  }
}

function stepDrinkSteam(dtSec) {
  const now = performance.now();
  if (obstacleEnabled && activeStoryStake) {
    const rItem = activeStoryStake.rivalItem || activeStoryStake.item;
    if (coffeeGroup.visible && isHotDrink(rItem) && now >= nextSteamRivalAt) {
      const sy = rItem.id === "solo" ? 0.62 : 1.5;
      spawnSteamPuff(coffeeGroup.position.x, sy, coffeeGroup.position.z);
      nextSteamRivalAt =
        now +
        (Math.random() < 0.35
          ? 380 + Math.random() * 320
          : 1200 + Math.random() * 1900);
    }
    if (
      playerCoffeeGroup.visible &&
      isHotDrink(activeStoryStake.item) &&
      now >= nextSteamPlayerAt
    ) {
      const sy = activeStoryStake.item.id === "solo" ? 0.62 : 1.5;
      spawnSteamPuff(
        playerCoffeeGroup.position.x,
        sy,
        playerCoffeeGroup.position.z,
      );
      nextSteamPlayerAt =
        now +
        (Math.random() < 0.35
          ? 380 + Math.random() * 320
          : 1200 + Math.random() * 1900);
    }
  }
  if (!steamPuffs.length) return;
  const kept = [];
  for (const p of steamPuffs) {
    p.age += dtSec;
    const t = p.age / p.life;
    if (t >= 1) {
      scene.remove(p.sprite);
      p.mat.dispose();
      continue;
    }
    p.sprite.position.y += p.vy * dtSec;
    p.sprite.position.x += Math.sin(p.age * 2.4 + p.phase) * p.sway * dtSec;
    const sc = p.baseScale * (1 + t * 1.45);
    p.sprite.scale.set(sc, sc * 1.15, 1);
    const fadeIn = Math.min(1, t / 0.22);
    const fadeOut = Math.max(0, 1 - (t - 0.25) / 0.75);
    p.mat.opacity = 0.24 * fadeIn * fadeOut;
    kept.push(p);
  }
  steamPuffs = kept;
}

function clearWetRings() {
  for (const w of wetRings) scene.remove(w.mesh);
  wetRings = [];
  clearSteamPuffs();
}

function spawnWetRing(
  x,
  z,
  r,
  initialStrength = 0,
  state = "growing",
  ringStyle = "water",
) {
  if (!wetRingTex) {
    wetRingTex = texLoader.load("assets/wet-ring.jpg");
    wetRingTex.colorSpace = THREE.SRGBColorSpace;
  }
  const ringR = Math.max(0.42, Math.min(0.62, r * 0.9));
  // Clamp ring center so the wet-ring plane never protrudes past the table edge
  if (isRoundTable) {
    const edgeLimit = HALF - ringR * 1.18;
    const d = Math.hypot(x, z);
    if (d > edgeLimit && d > 1e-4) {
      x = (x / d) * edgeLimit;
      z = (z / d) * edgeLimit;
    }
  } else {
    const edgeLimitX = HALF_X - ringR * 1.18;
    const edgeLimitZ = HALF_Z - ringR * 1.18;
    x = Math.max(-edgeLimitX, Math.min(edgeLimitX, x));
    z = Math.max(-edgeLimitZ, Math.min(edgeLimitZ, z));
  }
  const isCoffee = ringStyle === "coffee";
  const maxOpacity = isCoffee ? 0.85 : 0.72;
  const fadeSec = isCoffee ? 65.0 : 22.0;
  const existing = wetRings.find((w) => Math.hypot(w.x - x, w.z - z) < 0.25);
  if (existing) {
    existing.state = state;
    existing.strength = Math.max(existing.strength, initialStrength);
    existing.mat.opacity =
      (existing.maxOpacity || maxOpacity) * existing.strength;
    return;
  }
  const planeSize = ringR * 2.5 * (0.94 + Math.random() * 0.12);
  const mat = isCoffee
    ? new THREE.MeshBasicMaterial({
        color: 0x2c1306,
        alphaMap: wetRingTex,
        transparent: true,
        opacity: maxOpacity * initialStrength,
        blending: THREE.NormalBlending,
        depthWrite: false,
      })
    : new THREE.MeshBasicMaterial({
        map: wetRingTex,
        color: 0xdff2ff,
        transparent: true,
        opacity: maxOpacity * initialStrength,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(planeSize, planeSize),
    mat,
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.rotation.z = Math.random() * Math.PI * 2;
  mesh.position.set(x, 0.004, z);
  scene.add(mesh);

  wetRings.push({
    x,
    z,
    r: ringR,
    mesh,
    mat,
    strength: initialStrength,
    state,
    maxOpacity,
    fadeSec,
  });
  while (wetRings.length > MAX_WET_RINGS) {
    const oldest = wetRings.shift();
    scene.remove(oldest.mesh);
  }
}

function stepWetRings() {
  const now = performance.now();
  const dtSec = Math.min(0.1, (now - lastWetTick) / 1000);
  lastWetTick = now;
  if (!wetRings.length) return;
  const kept = [];
  for (const w of wetRings) {
    if (w.state === "growing") {
      w.strength = Math.min(1, w.strength + dtSec / 9.0);
    } else {
      w.strength = Math.max(0, w.strength - dtSec / (w.fadeSec || 22.0));
    }
    if (w.state === "fading" && w.strength <= 0.01) {
      scene.remove(w.mesh);
    } else {
      w.mat.opacity = (w.maxOpacity || 0.72) * w.strength;
      kept.push(w);
    }
  }
  wetRings = kept;
}

function clearDiscs() {
  stopSlideSound();
  aiPrep = null;
  discSpawnAnim = null;
  aimGroup.visible = false;
  clearReveal3D();
  clearTieGuide3D();
  for (const f of fallingDiscs) scene.remove(f.mesh);
  fallingDiscs = [];
  for (const m of fallenFloorMeshes) scene.remove(m);
  fallenFloorMeshes = [];
  shotFallenDiscs = [];
  for (const d of discs) scene.remove(d.mesh);
  if (activeDisc) scene.remove(activeDisc.mesh);
  discs = [];
  activeDisc = null;
}

const ROUND_LAUNCH_SPREAD = 1.42;

function getLaunchCoords(teamOrSeat, ratio) {
  if (isRoundTable) {
    const angle = ratio * ROUND_LAUNCH_SPREAD;
    if (teamOrSeat === "ai1") {
      return {
        x: -Math.cos(angle) * PLAY_HALF,
        z: Math.sin(angle) * PLAY_HALF,
      };
    }
    if (teamOrSeat === "ai2") {
      return { x: Math.cos(angle) * PLAY_HALF, z: Math.sin(angle) * PLAY_HALF };
    }
    const x = Math.sin(angle) * PLAY_HALF;
    const z = (teamOrSeat === "player" ? 1 : -1) * Math.cos(angle) * PLAY_HALF;
    return { x, z };
  }
  const limitX = HALF_X - DISC_R - 0.03;
  const limitZ = HALF_Z - DISC_R - 0.03;
  if (teamOrSeat === "ai1") {
    return { x: -PLAY_HALF_X, z: ratio * limitZ };
  }
  if (teamOrSeat === "ai2") {
    return { x: PLAY_HALF_X, z: ratio * limitZ };
  }
  return {
    x: ratio * limitX,
    z: teamOrSeat === "player" ? PLAY_HALF_Z : -PLAY_HALF_Z,
  };
}

function getActiveDrinkObstacles() {
  if (!obstacleEnabled) return [];
  const list = [];
  if (coffeeGroup.visible) {
    list.push({ x: obstaclePos.x, z: obstaclePos.z, r: rivalObstacleR });
  }
  if (playerCoffeeGroup.visible) {
    list.push({
      x: playerObstaclePos.x,
      z: playerObstaclePos.z,
      r: playerObstacleR,
    });
  }
  return list;
}

function isLaunchPosBlockedByDrinks(x, z, extraClearance = 0.04) {
  for (const obs of getActiveDrinkObstacles()) {
    if (Math.hypot(x - obs.x, z - obs.z) < DISC_R + obs.r + extraClearance) {
      return true;
    }
  }
  return false;
}

function findSafeLaunchRatio(team, preferredRatio = 0) {
  const pref = Math.max(-1, Math.min(1, preferredRatio));
  const prefCoords = getLaunchCoords(team, pref);
  if (!isLaunchPosBlockedByDrinks(prefCoords.x, prefCoords.z)) return pref;

  for (let offset = 0.025; offset <= 2.0; offset += 0.025) {
    for (const dir of [-1, 1]) {
      const r = pref + dir * offset;
      if (r < -1 || r > 1) continue;
      const c = getLaunchCoords(team, r);
      if (!isLaunchPosBlockedByDrinks(c.x, c.z)) return r;
    }
  }
  return pref;
}

function clampLaunchRatioStep(team, fromRatio, toRatio) {
  const clampedTarget = Math.max(-1, Math.min(1, toRatio));
  const clampedStart = Math.max(-1, Math.min(1, fromRatio));
  const drinks = getActiveDrinkObstacles();
  if (!drinks.length) return clampedTarget;

  const startCoords = getLaunchCoords(team, clampedStart);
  if (isLaunchPosBlockedByDrinks(startCoords.x, startCoords.z)) {
    return findSafeLaunchRatio(team, clampedTarget);
  }

  const diff = clampedTarget - clampedStart;
  const steps = Math.max(1, Math.ceil(Math.abs(diff) * 80));
  let lastFree = clampedStart;
  for (let i = 1; i <= steps; i++) {
    const r = clampedStart + (diff * i) / steps;
    const c = getLaunchCoords(team, r);
    if (isLaunchPosBlockedByDrinks(c.x, c.z)) {
      return lastFree;
    }
    lastFree = r;
  }
  return clampedTarget;
}

function finishDiscSpawnAnim() {
  if (!discSpawnAnim) return;
  if (activeDisc && activeDisc.mesh) {
    activeDisc.mesh.position.set(activeDisc.x, DISC_H / 2, activeDisc.z);
    activeDisc.mesh.rotation.x = 0;
    activeDisc.mesh.scale.setScalar(1);
  }
  discSpawnAnim = null;
  if (aiPrep) {
    aiPrep.startTime = performance.now();
  }
}

function startDiscSpawnAnim(seat, targetX, targetZ) {
  if (!activeDisc || !activeDisc.mesh) return;
  let startX = targetX * 0.35;
  let startZ = seat === "player" ? PLAY_HALF_Z + 2.1 : -(PLAY_HALF_Z + 2.1);
  let tiltStart = seat === "player" ? -0.34 : 0.34;
  if (seat === "ai1") {
    startX = -(PLAY_HALF_X + 2.1);
    startZ = targetZ * 0.35;
    tiltStart = 0;
  } else if (seat === "ai2") {
    startX = PLAY_HALF_X + 2.1;
    startZ = targetZ * 0.35;
    tiltStart = 0;
  }
  const startY = DISC_H / 2 + 1.05;
  activeDisc.mesh.position.set(startX, startY, startZ);
  activeDisc.mesh.rotation.x = tiltStart;
  activeDisc.mesh.scale.setScalar(0.8);
  discSpawnAnim = {
    startTime: performance.now(),
    duration: 420,
    startX,
    startY,
    startZ,
    endX: targetX,
    endZ: targetZ,
    tiltStart,
  };
}

function animateReserveTake(seatOrTeam) {
  requestAnimationFrame(() => {
    if (document.body.classList.contains("map-screen-open")) return;
    const isLight = seatOrTeam === "player" || seatOrTeam === "partner";
    const container = doublesMode
      ? seatOrTeam === "player"
        ? elPipsPlayer
        : seatOrTeam === "partner"
          ? elPipsAI
          : seatOrTeam === "ai1"
            ? elPipsLeft
            : elPipsRight
      : isLight
        ? elPipsPlayer
        : elPipsAI;
    if (!container) return;
    const barRect = container.getBoundingClientRect();
    if (!barRect.width && !barRect.height) return;

    const remainingPips = container.querySelectorAll(".pip:not(.pip-elim)");
    const lastPip = remainingPips.length
      ? remainingPips[remainingPips.length - 1]
      : null;
    const pipSize = window.innerWidth <= 640 ? 20 : 24;

    let leftPx = barRect.left + barRect.width / 2 - pipSize / 2;
    let topPx = barRect.top + barRect.height / 2 - pipSize / 2;
    if (lastPip) {
      const r = lastPip.getBoundingClientRect();
      leftPx = r.right + 2;
      topPx = r.top;
    }

    const ghost = document.createElement("span");
    ghost.className = `pip ${isLight ? "pip-reserve-player" : "pip-reserve-ai"} pip-leaving ${
      isLight ? "pip-leaving-player" : "pip-leaving-ai"
    }`;
    ghost.style.left = `${leftPx}px`;
    ghost.style.top = `${topPx}px`;
    ghost.style.width = `${pipSize}px`;
    ghost.style.height = `${pipSize}px`;
    document.body.appendChild(ghost);

    const cleanup = () => {
      if (ghost.parentNode) ghost.parentNode.removeChild(ghost);
    };
    ghost.addEventListener("animationend", cleanup, { once: true });
    setTimeout(cleanup, 420);
  });
}

function startMatch(keepDoubles = false) {
  if (matchEndDialogTimer) {
    clearTimeout(matchEndDialogTimer);
    matchEndDialogTimer = null;
  }
  if (aiTimeout) {
    clearTimeout(aiTimeout);
    aiTimeout = null;
  }
  if (revealTimer) {
    clearTimeout(revealTimer);
    revealTimer = null;
  }
  if (tutorialStepTimer) {
    clearTimeout(tutorialStepTimer);
    tutorialStepTimer = null;
  }
  tutorialStep = 0;
  tutorialAwaitingAck = false;
  isAdvDemoShot = false;
  dragMode = null;
  isMoving = false;
  roundOver = false;
  waitingDrawChoice = false;
  if (storyResultModal) storyResultModal.classList.remove("open");
  exitAdvancedTutorialState();
  restoreClassicAfterTutorial();
  clearDiscs();
  if (!keepDoubles) {
    doublesMode = false;
    doublesConfig = null;
  }
  savedPlayerCam = null;
  matchScore = { player: 0, ai: 0 };
  if (classicCameraMode) {
    camTravelTarget = getDefaultCamPose();
  }
  startDraw();
}

function startDraw() {
  if (aiTimeout) {
    clearTimeout(aiTimeout);
    aiTimeout = null;
  }
  closeRivalDialog();
  clearDiscs();
  closestRingMesh.visible = false;

  // Boliche in center
  const bMesh = createDiscMesh("boliche");
  discs.push({
    x: 0,
    z: 0,
    vx: 0,
    vz: 0,
    r: BOLICHE_R,
    mass: 1.8,
    type: "boliche",
    hitBy: null,
    mesh: bMesh,
  });

  reserve = devOneDiscMode ? { player: 1, ai: 1 } : { player: 6, ai: 6 };
  doublesReserves = devOneDiscMode
    ? { player: 1, partner: 1, ai1: 1, ai2: 1 }
    : { player: 3, partner: 3, ai1: 3, ai2: 3 };
  doublesAiTurnIdx = 0;
  turn = "player";
  activeSeat = "player";
  lastShooter = "player";
  roundOver = false;
  isMoving = false;
  isDrawPhase = true;
  waitingDrawChoice = false;

  // Spawn player's draw disc AND AI's draw disc simultaneously on their líneas de saque
  discRatio = findSafeLaunchRatio("player", discRatio);
  const { x: px, z: pz } = getLaunchCoords("player", discRatio);
  const pMesh = createDiscMesh("player");
  pMesh.position.set(px, DISC_H / 2, pz);
  activeDisc = {
    x: px,
    z: pz,
    vx: 0,
    vz: 0,
    r: DISC_R,
    mass: 1,
    type: "player",
    hitBy: "player",
    mesh: pMesh,
  };
  startDiscSpawnAnim("player", px, pz);

  const drawSeats = doublesMode ? ["partner", "ai1", "ai2"] : ["ai"];
  for (const s of drawSeats) {
    const sType = s === "partner" ? "player" : "ai";
    const aiDrawRatio = findSafeLaunchRatio(s, (Math.random() - 0.5) * 1.1);
    const { x: aiStartX, z: aiStartZ } = getLaunchCoords(s, aiDrawRatio);
    const aMesh = createDiscMesh(sType, s);
    aMesh.position.set(aiStartX, DISC_H / 2, aiStartZ);
    discs.push({
      x: aiStartX,
      z: aiStartZ,
      vx: 0,
      vz: 0,
      r: DISC_R,
      mass: 1,
      type: sType,
      seat: s,
      hitBy: sType,
      mesh: aMesh,
    });
  }

  elTurn.textContent = "Sorteo inicial";
  updateHUD(
    rivalCallout(
      "draw_start",
      `Sorteo: lanza tu ficha hacia el boliche a la vez que ${getRivalShortName()} para decidir quién empieza.`,
    ),
  );
}

function startRound(openingTeam = "player") {
  if (aiTimeout) {
    clearTimeout(aiTimeout);
    aiTimeout = null;
  }
  closeRivalDialog();
  clearDiscs();
  isDrawPhase = false;
  waitingDrawChoice = false;
  if (savedPlayerCam) {
    camTravelTarget = classicCameraMode
      ? getDefaultCamPose()
      : { ...savedPlayerCam };
    savedPlayerCam = null;
  } else if (classicCameraMode) {
    camTravelTarget = getDefaultCamPose();
  }

  // Boliche in center
  const bMesh = createDiscMesh("boliche");
  discs.push({
    x: 0,
    z: 0,
    vx: 0,
    vz: 0,
    r: BOLICHE_R,
    mass: 1.8,
    type: "boliche",
    hitBy: null,
    mesh: bMesh,
  });

  reserve = devOneDiscMode ? { player: 1, ai: 1 } : { player: 6, ai: 6 };
  doublesReserves = devOneDiscMode
    ? { player: 1, partner: 1, ai1: 1, ai2: 1 }
    : { player: 3, partner: 3, ai1: 3, ai2: 3 };
  doublesAiTurnIdx = 0;
  turn = openingTeam;
  activeSeat = openingTeam === "player" ? "player" : "ai1";
  lastShooter = openingTeam;
  roundOver = false;
  isMoving = false;
  closestRingMesh.visible = false;

  spawnShooterDisc();
  updateHUD(
    turn === "player"
      ? rivalCallout(
          "player_start",
          "Tu turno: arrastra hacia atrás para apuntar y soltar el golpe.",
        )
      : rivalCallout("ai_start", `Turno de ${getRivalShortName()}...`),
  );

  if (tutorialStep === 6) {
    setupTutorialStep6();
    return;
  }
  updateTutorialHand();
}

function spawnShooterDisc() {
  if (roundOver) return;

  if (reserve[turn] <= 0) {
    const other = turn === "player" ? "ai" : "player";
    if (reserve[other] <= 0) {
      finishRoundByScoring();
      return;
    }
    turn = other;
  }

  if (doublesMode) {
    if (turn === "player") {
      if (doublesReserves.player <= 0 && doublesReserves.partner > 0) {
        activeSeat = "partner";
      } else if (activeSeat !== "partner") {
        activeSeat = "player";
      }
    } else {
      activeSeat = chooseBestDoublesAiSeat();
    }
  } else {
    activeSeat = turn;
  }

  let launchRatio = 0;
  if (turn === "player" && activeSeat === "player") {
    discRatio = findSafeLaunchRatio("player", discRatio);
    launchRatio = discRatio;
  } else {
    launchRatio = findSafeLaunchRatio(activeSeat, 0);
  }

  const { x, z } = getLaunchCoords(activeSeat, launchRatio);
  const mesh = createDiscMesh(turn, activeSeat);
  mesh.position.set(x, DISC_H / 2, z);

  activeDisc = {
    x,
    z,
    vx: 0,
    vz: 0,
    r: DISC_R,
    mass: 1,
    type: turn,
    seat: activeSeat,
    hitBy: turn,
    mesh,
  };

  startDiscSpawnAnim(activeSeat, x, z);
  updateHUD();
  animateReserveTake(doublesMode ? activeSeat : turn);

  if (turn === "ai") {
    const aiBarId =
      doublesMode && doublesConfig
        ? activeSeat === "ai1"
          ? doublesConfig.rival1BarId
          : doublesConfig.rival2BarId
        : null;
    if (doublesMode && aiBarId && rivalToastAvatar) {
      rivalToastAvatar.innerHTML = getRivalPortraitSVG(42, aiBarId);
    }
    beginAIPrep(launchRatio, activeSeat, aiBarId);
  } else if (doublesMode && activeSeat === "partner") {
    if (rivalToastAvatar) {
      rivalToastAvatar.innerHTML = getRivalPortraitSVG(
        42,
        doublesConfig.partnerBarId,
      );
    }
    beginAIPrep(launchRatio, "partner", doublesConfig.partnerBarId);
  }
}

function distToBoliche(d, boliche) {
  return Math.hypot(d.x - boliche.x, d.z - boliche.z) - d.r - boliche.r;
}

function isOutsideSaque(d) {
  if (isRoundTable) {
    return Math.hypot(d.x, d.z) + d.r >= PLAY_HALF;
  }
  return (
    d.x - d.r <= -PLAY_HALF_X ||
    d.x + d.r >= PLAY_HALF_X ||
    d.z - d.r <= -PLAY_HALF_Z ||
    d.z + d.r >= PLAY_HALF_Z
  );
}

function determineNextTurn() {
  if (reserve.player === 0 && reserve.ai === 0) {
    finishRoundByScoring();
    return;
  }
  if (reserve.player === 0) {
    turn = "ai";
    spawnShooterDisc();
    updateHUD(
      rivalCallout(
        "player_empty",
        `Sin fichas: sigue lanzando ${getRivalShortName()}.`,
      ),
    );
    return;
  }
  if (reserve.ai === 0) {
    turn = "player";
    spawnShooterDisc();
    updateHUD(
      rivalCallout(
        "ai_empty",
        `${getRivalShortName()} se quedó sin fichas: tu turno.`,
      ),
    );
    return;
  }

  const boliche = discs.find((d) => d.type === "boliche");
  const pDiscs = discs.filter((d) => d.type === "player");
  const aDiscs = discs.filter((d) => d.type === "ai");

  let bestPDisc = null;
  let bestP = Infinity;
  for (const d of pDiscs) {
    const dist = distToBoliche(d, boliche);
    if (dist < bestP) {
      bestP = dist;
      bestPDisc = d;
    }
  }
  let bestADisc = null;
  let bestA = Infinity;
  for (const d of aDiscs) {
    const dist = distToBoliche(d, boliche);
    if (dist < bestA) {
      bestA = dist;
      bestADisc = d;
    }
  }

  clearTieGuide3D();
  if (Math.abs(bestP - bestA) < 0.03) {
    const nextTurn = lastShooter === "player" ? "ai" : "player";
    showTieGuide3D(boliche, bestPDisc, bestADisc);
    const tieMsg = rivalCallout(
      "tie",
      "Al no estar claro cuál está más cerca del boliche, <strong>se cambia el turno de jugador</strong>.",
    );
    if (!tutorialStep && !inAdvancedTutorial) {
      waitingDrawChoice = true;
      elTurn.textContent = "Empate";
      updateHUD(tieMsg);
      const nextLabel =
        nextTurn === "player" ? getPlayerDisplayName() : getRivalShortName();
      showRivalDialog({
        barId: getRivalBarId(),
        badge: `🤝 Empate · ${getRivalName()}`,
        title: "¡Empate de distancia!",
        emotion: "pensativo",
        html: `${tieMsg}<br><br>Al no estar claro cuál está más cerca del boliche, <strong>se cambia de jugador</strong>: le toca lanzar a <strong>${nextLabel}</strong>.`,
        buttons: [
          {
            label: "👍 Continuar",
            primary: true,
            onClick: () => {
              waitingDrawChoice = false;
              turn = nextTurn;
              spawnShooterDisc();
              updateHUD(
                nextTurn === "player"
                  ? "Tu turno tras el empate."
                  : `Turno de ${getRivalShortName()} tras el empate.`,
              );
            },
          },
        ],
      });
    } else {
      turn = nextTurn;
      spawnShooterDisc();
      updateHUD(tieMsg);
    }
  } else if (bestP > bestA) {
    turn = "player";
    spawnShooterDisc();
    updateHUD(
      rivalCallout(
        "turn_player_far",
        "Tu mejor ficha está más lejos: te toca lanzar.",
      ),
    );
  } else {
    turn = "ai";
    spawnShooterDisc();
    updateHUD(
      rivalCallout(
        "turn_ai_far",
        `${getRivalShortName()} está más lejos del boliche: le toca lanzar.`,
      ),
    );
  }
}

function finishRoundByScoring() {
  roundOver = true;
  if (activeDisc) {
    scene.remove(activeDisc.mesh);
    activeDisc = null;
  }
  closestRingMesh.visible = false;
  clearReveal3D();
  clearTieGuide3D();

  const boliche = discs.find((d) => d.type === "boliche");
  const pItems = discs
    .filter((d) => d.type === "player")
    .map((disc) => ({ disc, dist: distToBoliche(disc, boliche) }))
    .sort((a, b) => a.dist - b.dist);
  const aItems = discs
    .filter((d) => d.type === "ai")
    .map((disc) => ({ disc, dist: distToBoliche(disc, boliche) }))
    .sort((a, b) => a.dist - b.dist);

  const revealQueue = [];
  while (
    pItems.length &&
    aItems.length &&
    Math.abs(pItems[0].dist - aItems[0].dist) < 0.03
  ) {
    const p = pItems.shift();
    const a = aItems.shift();
    revealQueue.push({
      disc: p.disc,
      color: 0xff5b69,
      msg: "Empate de distancia: ficha anulada.",
      soundKind: "tie",
      soundIdx: 0,
    });
    revealQueue.push({
      disc: a.disc,
      color: 0xff5b69,
      msg: "Empate de distancia: ficha anulada.",
      soundKind: "tie",
      soundIdx: 0,
    });
  }

  let finalMsg = "Fin de ronda: empate (0 puntos).";
  let nextStarter = lastShooter;

  if (pItems.length && (!aItems.length || pItems[0].dist < aItems[0].dist)) {
    const rival = aItems.length ? aItems[0].dist : Infinity;
    const scoring = pItems.filter((item) => item.dist < rival);
    const pts = scoring.length;
    scoring.forEach((item, idx) => {
      revealQueue.push({
        disc: item.disc,
        color: 0x64d98a,
        msg: `${idx + 1}ª más cercana: es tuya (+1) — Llevas ${idx + 1}`,
        soundKind: "player_point",
        soundIdx: idx,
      });
    });
    if (aItems.length) {
      revealQueue.push({
        disc: aItems[0].disc,
        color: 0xffd27d,
        msg: "Mi ficha más cercana (marca el límite de puntuación).",
        soundKind: "limit",
        soundIdx: 0,
      });
    }
    matchScore.player += pts;
    nextStarter = "player";
    finalMsg = doublesMode
      ? `¡Fin de ronda! ¡Nos anotamos <strong>${pts} ${pts === 1 ? "punto" : "puntos"}</strong>!`
      : `¡Fin de ronda! Te anotas <strong>${pts} ${pts === 1 ? "punto" : "puntos"}</strong>.`;
  } else if (
    aItems.length &&
    (!pItems.length || aItems[0].dist < pItems[0].dist)
  ) {
    const rival = pItems.length ? pItems[0].dist : Infinity;
    const scoring = aItems.filter((item) => item.dist < rival);
    const pts = scoring.length;
    scoring.forEach((item, idx) => {
      revealQueue.push({
        disc: item.disc,
        color: 0x64d98a,
        msg: doublesMode
          ? `${idx + 1}ª más cercana: punto rival (+1) — Llevan ${idx + 1}`
          : `${idx + 1}ª más cercana: es mía (+1) — Llevo ${idx + 1}`,
        soundKind: "ai_point",
        soundIdx: idx,
      });
    });
    if (pItems.length) {
      revealQueue.push({
        disc: pItems[0].disc,
        color: 0xffd27d,
        msg: "Tu ficha más cercana (marca el límite de puntuación).",
        soundKind: "limit",
        soundIdx: 0,
      });
    }
    matchScore.ai += pts;
    nextStarter = "ai";
    finalMsg = doublesMode
      ? `Fin de ronda: los rivales se anotan <strong>${pts} ${pts === 1 ? "punto" : "puntos"}</strong>.`
      : `Fin de ronda: me anoto <strong>${pts} ${pts === 1 ? "punto" : "puntos"}</strong>.`;
  }

  if (matchScore.player >= WIN_SCORE || matchScore.ai >= WIN_SCORE) {
    const winner =
      matchScore.player >= WIN_SCORE
        ? doublesMode
          ? "¡Habéis ganado la partida!"
          : "¡Has ganado la partida!"
        : doublesMode
          ? "¡Los rivales ganan la partida!"
          : "¡He ganado la partida!";
    finalMsg += ` ${winner}`;
  }

  elTurn.textContent = "Recuento de puntos";
  elMsg.textContent = "Voy midiendo distancias desde el boliche...";

  // Smooth camera traveling to an elevated, centered overview before revealing scoring discs
  savedPlayerCam = { yaw: camYaw, pitch: camPitch, zoom: camZoom };
  camTravelTarget = classicCameraMode
    ? { yaw: 0, pitch: 1.54, zoom: Math.max(1.38, Math.min(1.65, camZoom)) }
    : { yaw: 0, pitch: 1.24, zoom: 0.98 };

  function addHighlightRing(disc, color) {
    const ringGeo = new THREE.RingGeometry(DISC_R + 0.06, DISC_R + 0.13, 40);
    ringGeo.rotateX(-Math.PI / 2);
    const ring = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9 }),
    );
    ring.position.set(disc.x, 0.015, disc.z);
    scene.add(ring);
    revealMeshes.push(ring);

    const rad = Math.hypot(disc.x - boliche.x, disc.z - boliche.z);
    const bRingGeo = new THREE.RingGeometry(
      Math.max(0.05, rad - 0.025),
      rad + 0.025,
      64,
    );
    bRingGeo.rotateX(-Math.PI / 2);
    const bRing = new THREE.Mesh(
      bRingGeo,
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.35 }),
    );
    bRing.position.set(boliche.x, 0.01, boliche.z);
    scene.add(bRing);
    revealMeshes.push(bRing);
  }

  function stepReveal() {
    if (!roundOver) return;
    if (revealQueue.length > 0) {
      const next = revealQueue.shift();
      addHighlightRing(next.disc, next.color);
      if (next.soundKind) {
        playScoreCountSound(next.soundKind, next.soundIdx || 0);
      }
      elMsg.textContent = next.msg;
      revealTimer = setTimeout(stepReveal, 800);
    } else {
      elTurn.textContent = "Ronda terminada";
      updateHUD(finalMsg);
      const isMatchOver =
        matchScore.player >= WIN_SCORE || matchScore.ai >= WIN_SCORE;
      if (!isMatchOver) {
        if (
          pItems.length &&
          (!aItems.length || pItems[0].dist < aItems[0].dist)
        ) {
          playScoreCountSound("round_win");
        } else if (
          aItems.length &&
          (!pItems.length || aItems[0].dist < pItems[0].dist)
        ) {
          playScoreCountSound("round_loss");
        } else {
          playScoreCountSound("round_tie");
        }
      }
      if (isStoryMode) {
        if (
          pItems.length &&
          (!aItems.length || pItems[0].dist < aItems[0].dist)
        ) {
          showRivalComment("round_win_player");
        } else if (
          aItems.length &&
          (!pItems.length || aItems[0].dist < pItems[0].dist)
        ) {
          showRivalComment("round_win_ai");
        } else {
          showRivalComment("round_tie");
        }
      }
      if (tutorialStep === 11) {
        tutorialStep = 0;
        markBasicTutorialDone();
        if (btnTutorialSkipBasic) btnTutorialSkipBasic.style.display = "none";
        if (tutorialBadge && tutorialTitle && tutorialText && tutorialActions) {
          tutorialBadge.textContent = "🎓 Nico · Fin del tutorial";
          tutorialTitle.textContent = "¡Ya me das mil vueltas!";
          tutorialText.innerHTML =
            "✅ Madre mía… <strong>ya estás mucho más preparado de lo que yo lo estaré nunca</strong>. Gana quien llegue a <strong>11 puntos</strong> (o <strong>5</strong> si el rival saca el boliche). Cuando quieras, nos vemos en <strong>El Llaut</strong>… aunque me vas a barrer.";
          tutorialActions.style.display = "flex";
        }
        return;
      }
      if (matchScore.player < WIN_SCORE && matchScore.ai < WIN_SCORE) {
        const rName = getRivalShortName();
        const roundSpeech =
          pItems.length && (!aItems.length || pItems[0].dist < aItems[0].dist)
            ? getCharacterIdForBar(currentBar) === "nico"
              ? `<strong>${finalMsg}</strong><br>Ya estás mucho más preparado de lo que yo lo estaré nunca…`
              : `<strong>${finalMsg}</strong><br>Buen pulso en esta ronda. Seguimos.`
            : aItems.length &&
                (!pItems.length || aItems[0].dist < pItems[0].dist)
              ? getCharacterIdForBar(currentBar) === "nico"
                ? `<strong>${finalMsg}</strong><br>¡Oye, pues he puntuado! Seguro que en la siguiente me remontas diez seguidos.`
                : `<strong>${finalMsg}</strong><br>La geometría de la mesa dicta sentencia.`
              : `<strong>${finalMsg}</strong><br>Tablas absolutas en esta ronda.`;
        const playerWonRound =
          pItems.length && (!aItems.length || pItems[0].dist < aItems[0].dist);
        const aiWonRound =
          aItems.length && (!pItems.length || aItems[0].dist < pItems[0].dist);
        const roundEmo = playerWonRound
          ? currentBar === "noupinet"
            ? "enfadado"
            : getCharacterIdForBar(currentBar) === "nico"
              ? "triste"
              : "sorprendido"
          : aiWonRound
            ? "celebrar"
            : "pensativo";
        showRivalDialog({
          badge: `💬 ${getRivalName()}`,
          title: "Fin de ronda",
          html: roundSpeech,
          emotion: roundEmo,
          voiceDelayMs: 360,
          buttons: [
            {
              label: "Siguiente ronda",
              primary: true,
              onClick: () => startRound(nextStarter),
            },
          ],
        });
      } else {
        handleMatchEnd(matchScore.player >= WIN_SCORE ? "player" : "ai");
      }
    }
  }

  revealTimer = setTimeout(stepReveal, 1000);
}

let aiPrep = null;

const AI_TACTICAL_PROFILES = {
  nico: {
    style: "arrimador_novato",
    label: "Arrimador novato",
    tacticDesc: "Intenta acercar fichas al boliche sin arriesgar, aunque aún comete despistes.",
    drawWeight: 1.0,
    knockWeight: 0.25,
    bolicheWeight: 0.1,
    shieldWeight: 0.2,
    risk: 0.2,
    angleJitter: 0.145,
    mistakeChance: 0.35,
    candidateBudget: 1,
  },
  curtis: {
    style: "tactico_boliche",
    label: "Táctico curioso",
    tacticDesc: "Alterna arrimes con golpes al boliche, con algo de margen de error.",
    drawWeight: 0.9,
    knockWeight: 0.45,
    bolicheWeight: 0.65,
    shieldWeight: 0.35,
    risk: 0.4,
    angleJitter: 0.125,
    mistakeChance: 0.25,
    candidateBudget: 1,
  },
  guille: {
    style: "arrimador_conservador",
    label: "Arrimador conservador",
    tacticDesc: "Prioriza acercar al máximo y colocar escudos protectores sin arriesgar.",
    drawWeight: 1.35,
    knockWeight: 0.4,
    bolicheWeight: 0.25,
    shieldWeight: 0.85,
    risk: 0.22,
    angleJitter: 0.09,
    mistakeChance: 0.14,
    candidateBudget: 2,
  },
  maribel: {
    style: "estratega_boliche",
    label: "Estratega de boliche",
    tacticDesc: "Busca mover el boliche hacia sus propias fichas para girar la ronda.",
    drawWeight: 0.95,
    knockWeight: 0.55,
    bolicheWeight: 1.25,
    shieldWeight: 0.45,
    risk: 0.52,
    angleJitter: 0.085,
    mistakeChance: 0.14,
    candidateBudget: 2,
  },
  lorena: {
    style: "despejadora_agresiva",
    label: "Despejadora agresiva",
    tacticDesc: "Tira fuerte a sacar tus fichas de la mesa y asume riesgos altos.",
    drawWeight: 0.75,
    knockWeight: 1.45,
    bolicheWeight: 0.5,
    shieldWeight: 0.2,
    risk: 0.78,
    angleJitter: 0.068,
    mistakeChance: 0.06,
    candidateBudget: 2,
  },
  valeria: {
    style: "precisa_escudo",
    label: "Precisa y defensiva",
    tacticDesc: "Coloca escudos milimétricos delante del boliche y protege su ventaja.",
    drawWeight: 1.25,
    knockWeight: 0.9,
    bolicheWeight: 0.6,
    shieldWeight: 0.95,
    risk: 0.38,
    angleJitter: 0.048,
    mistakeChance: 0,
    candidateBudget: 3,
  },
  noupinet: {
    style: "calculador_completo",
    label: "Calculador completo",
    tacticDesc: "Combina arrime, despejes quirúrgicos y juego de boliche según la jugada.",
    drawWeight: 1.15,
    knockWeight: 1.25,
    bolicheWeight: 1.05,
    shieldWeight: 0.75,
    risk: 0.62,
    angleJitter: 0.036,
    mistakeChance: 0,
    candidateBudget: 3,
  },
  playasangabriel: {
    style: "oportunista_boliche",
    label: "Oportunista de boliche",
    tacticDesc: "Arriesga para desplazar el boliche o castigar cualquier hueco en mesa.",
    drawWeight: 1.0,
    knockWeight: 1.1,
    bolicheWeight: 1.15,
    shieldWeight: 0.5,
    risk: 0.72,
    angleJitter: 0.044,
    mistakeChance: 0,
    candidateBudget: 3,
  },
};

function getEffectiveAiProfile(barId, context = {}) {
  const charId = getCharacterIdForBar(barId);
  const baseAi = (STORY_BARS[barId] && STORY_BARS[barId].ai) || {
    spread: 0.55,
    knockChance: 0.45,
    knockThreshold: 0.7,
    speedJitter: 0.08,
    prepScale: 1.0,
    wobbleAmp: 0.12,
  };
  const tactical = AI_TACTICAL_PROFILES[charId] ||
    AI_TACTICAL_PROFILES[barId] || {
      style: "equilibrado",
      drawWeight: 1.0,
      knockWeight: 0.8,
      bolicheWeight: 0.5,
      shieldWeight: 0.5,
      risk: 0.45,
      angleJitter: 0.075,
      mistakeChance: 0.1,
      candidateBudget: 2,
    };

  let scale = 1.0;
  let mistakeChance = tactical.mistakeChance ?? 0;
  let boostedBudget = tactical.candidateBudget || 2;
  let effectiveRisk = tactical.risk ?? 0.45;
  const friend =
    context && context.storyProgress ? getFriendshipState(barId) : null;

  if (context && context.isPartner) {
    const mastery = context.storyProgress ? getBarMasteryLevel(barId) : 0;
    scale = Math.max(0.58, 1 - mastery * 0.14);
    mistakeChance = Math.max(0, mistakeChance * (1 - mastery * 0.35));
    boostedBudget = Math.min(3, boostedBudget + (mastery >= 1 ? 1 : 0));
    if (friend && friend.cls === "friend") {
      scale *= 0.94;
      mistakeChance *= 0.7;
    }
  } else {
    const tier = Number((context && context.difficultyTier) || 2);
    if (tier <= 1) {
      scale = 1.38;
      mistakeChance = Math.min(0.45, mistakeChance + 0.18);
    } else if (tier === 3) {
      scale = 0.74;
      mistakeChance = mistakeChance * 0.25;
      boostedBudget = Math.min(3, boostedBudget + 1);
    } else if (tier >= 4) {
      scale = 0.62;
      mistakeChance = 0;
      boostedBudget = 3;
    }
    if (friend && friend.cls === "enemy") {
      effectiveRisk = Math.min(0.92, effectiveRisk + 0.14);
    }
  }

  return {
    ...baseAi,
    ...tactical,
    risk: effectiveRisk,
    spread: Math.max(0.18, Number((baseAi.spread * scale).toFixed(3))),
    speedJitter: Math.max(
      0.025,
      Number((baseAi.speedJitter * scale).toFixed(3)),
    ),
    angleJitter: Math.max(
      0.022,
      Number(((tactical.angleJitter || 0.075) * scale).toFixed(4)),
    ),
    mistakeChance: Number(mistakeChance.toFixed(3)),
    wobbleAmp: Math.max(
      0.04,
      Number(((baseAi.wobbleAmp || 0.12) * scale).toFixed(3)),
    ),
    candidateBudget: boostedBudget,
  };
}

function simulateTacticalCandidate(
  endRatio,
  targetX,
  targetZ,
  speedScale,
  seat = "ai",
  profile = null,
) {
  const side = seat === "player" || seat === "partner" ? "player" : "ai";
  const oppSide = side === "player" ? "ai" : "player";
  const prof = profile || {
    drawWeight: 1.0,
    knockWeight: 1.0,
    bolicheWeight: 0.6,
    shieldWeight: 0.5,
  };
  const start = getLaunchCoords(seat, endRatio);
  const dx = targetX - start.x;
  const dz = targetZ - start.z;
  const dist = Math.hypot(dx, dz) || 1;
  const v0 = speedForDistance(dist, FRICTION, speedScale);

  const origBol = discs.find((d) => d.type === "boliche");
  const origBolX = origBol ? origBol.x : 0;
  const origBolZ = origBol ? origBol.z : 0;
  const origOppCount = discs.filter((d) => d.type === oppSide).length;
  const origOppDists = origBol
    ? discs
        .filter((d) => d.type === oppSide)
        .map((d) => Math.hypot(d.x - origBolX, d.z - origBolZ))
    : [];
  const origBestOpp = origOppDists.length ? Math.min(...origOppDists) : 5.0;

  const sim = discs.map((d) => ({
    x: d.x,
    z: d.z,
    vx: 0,
    vz: 0,
    r: d.r,
    mass: d.mass,
    type: d.type,
    alive: true,
    isShooter: false,
  }));
  const shooter = {
    x: start.x,
    z: start.z,
    vx: (dx / dist) * v0,
    vz: (dz / dist) * v0,
    r: DISC_R,
    mass: 1,
    type: side,
    alive: true,
    isShooter: true,
  };
  sim.push(shooter);

  const staticObstacles = obstacleEnabled
    ? [
        { x: obstaclePos.x, z: obstaclePos.z, r: rivalObstacleR },
        { x: playerObstaclePos.x, z: playerObstaclePos.z, r: playerObstacleR },
      ]
    : [];

  const dryDecel = getDryDecel(FRICTION);
  for (let step = 0; step < 90; step++) {
    let moving = false;
    for (let s = 0; s < 2; s++) {
      for (const d of sim) {
        if (!d.alive) continue;
        d.x += d.vx * 0.5;
        d.z += d.vz * 0.5;
        const spd = Math.hypot(d.vx, d.vz);
        if (spd > 0) {
          const newSpd = Math.max(0, spd - dryDecel * 0.5);
          const sc = newSpd / spd;
          d.vx *= sc;
          d.vz *= sc;
          if (newSpd > 0.002) moving = true;
        }
        const off = isRoundTable
          ? Math.hypot(d.x, d.z) > HALF
          : Math.abs(d.x) > HALF_X || Math.abs(d.z) > HALF_Z;
        if (off) {
          d.alive = false;
          d.vx = 0;
          d.vz = 0;
        }
      }
      for (const obs of staticObstacles) {
        for (const d of sim) {
          if (!d.alive) continue;
          const odx = d.x - obs.x;
          const odz = d.z - obs.z;
          const odist = Math.hypot(odx, odz);
          const minObsD = d.r + obs.r;
          if (odist > 0 && odist < minObsD) {
            const nx = odx / odist;
            const nz = odz / odist;
            d.x = obs.x + nx * minObsD;
            d.z = obs.z + nz * minObsD;
            const vn = d.vx * nx + d.vz * nz;
            if (vn < 0) {
              d.vx -= 1.78 * vn * nx;
              d.vz -= 1.78 * vn * nz;
            }
          }
        }
      }
      for (let i = 0; i < sim.length; i++) {
        const a = sim[i];
        if (!a.alive) continue;
        for (let j = i + 1; j < sim.length; j++) {
          const b = sim[j];
          if (!b.alive) continue;
          const cdx = b.x - a.x;
          const cdz = b.z - a.z;
          const cdist = Math.hypot(cdx, cdz);
          const minD = a.r + b.r;
          if (cdist > 0 && cdist < minD) {
            const nx = cdx / cdist;
            const nz = cdz / cdist;
            const ov = minD - cdist;
            const tm = a.mass + b.mass;
            a.x -= nx * ov * (b.mass / tm);
            a.z -= nz * ov * (b.mass / tm);
            b.x += nx * ov * (a.mass / tm);
            b.z += nz * ov * (a.mass / tm);
            const rvx = a.vx - b.vx;
            const rvz = a.vz - b.vz;
            const rv = rvx * nx + rvz * nz;
            if (rv > 0) {
              const imp = (1.68 * rv) / tm;
              a.vx -= imp * b.mass * nx;
              a.vz -= imp * b.mass * nz;
              b.vx += imp * a.mass * nx;
              b.vz += imp * a.mass * nz;
            }
          }
        }
      }
    }
    if (!moving) break;
  }

  const bol = sim.find((d) => d.type === "boliche");
  if (!bol || !bol.alive || isOutsideSaque(bol)) return -100;

  const oppAlive = sim.filter(
    (d) => d.type === oppSide && d.alive && !isOutsideSaque(d),
  );
  const myAlive = sim.filter(
    (d) => d.type === side && d.alive && !isOutsideSaque(d),
  );
  const oppDists = oppAlive.map((d) => Math.hypot(d.x - bol.x, d.z - bol.z));
  const myDists = myAlive.map((d) => Math.hypot(d.x - bol.x, d.z - bol.z));
  const bestOpp = oppDists.length ? Math.min(...oppDists) : 5.0;
  const bestMy = myDists.length ? Math.min(...myDists) : 5.0;
  const myPoints = myDists.filter((d) => d < bestOpp).length;
  const oppPoints = oppDists.filter((d) => d < bestMy).length;
  const shooterAlive = shooter.alive && !isOutsideSaque(shooter);

  // 1. Draw & multi-point score
  let drawScore = (bestOpp - bestMy) * 2.2 + (myPoints - oppPoints) * 1.85;
  if (bestMy < bestOpp) drawScore += 1.4;

  // 2. Knock / displacement score
  const oppOut = origOppCount - oppAlive.length;
  const oppPushedAway = Math.max(0, bestOpp - origBestOpp);
  const knockScore = oppOut * 1.6 + oppPushedAway * 1.3;

  // 3. Boliche relocation score (moving boliche toward own cluster / away from opponent cluster)
  let bolicheScore = 0;
  const bolMoved = Math.hypot(bol.x - origBolX, bol.z - origBolZ);
  if (bolMoved > 0.12 && (myDists.length > 0 || oppDists.length > 0)) {
    const myCluster = myDists.reduce((acc, d) => acc + Math.max(0, 2.2 - d), 0);
    const oppCluster = oppDists.reduce(
      (acc, d) => acc + Math.max(0, 2.2 - d),
      0,
    );
    bolicheScore = (myCluster - oppCluster) * 0.85;
  }

  // 4. Shield score: shooter sits in front of boliche relative to opponent's throw side
  let shieldScore = 0;
  if (shooterAlive) {
    const inFront = side === "ai" ? shooter.z > bol.z : shooter.z < bol.z;
    const distFromBol = Math.hypot(shooter.x - bol.x, shooter.z - bol.z);
    if (inFront && distFromBol < 1.1 && Math.abs(shooter.x - bol.x) < 0.55) {
      shieldScore = 0.9;
    }
  }

  let total =
    drawScore * (prof.drawWeight ?? 1.0) +
    knockScore * (prof.knockWeight ?? 1.0) +
    bolicheScore * (prof.bolicheWeight ?? 0.6) +
    shieldScore * (prof.shieldWeight ?? 0.5);

  if (!shooterAlive) total -= 2.3;
  return total;
}

function chooseTacticalShot(boliche, oppDiscs, profile, seat = "ai") {
  const side = seat === "player" || seat === "partner" ? "player" : "ai";
  const oppSide = side === "player" ? "ai" : "player";
  const safeOrigin = findSafeLaunchRatio(seat, 0);
  const budget = profile.candidateBudget || 2;
  const rawRatios =
    budget <= 1 ? [-0.45, 0, 0.45] : [-0.78, -0.4, 0, 0.4, 0.78];
  const candidateRatios = rawRatios.filter(
    (r) => Math.abs(clampLaunchRatioStep(seat, safeOrigin, r) - r) <= 0.05,
  );
  if (!candidateRatios.length) candidateRatios.push(safeOrigin);

  const myDiscs = discs.filter((d) => d.type === side);
  const bestMy = myDiscs.length
    ? Math.min(...myDiscs.map((d) => distToBoliche(d, boliche)))
    : Infinity;
  const bestOpp = oppDiscs.length
    ? Math.min(...oppDiscs.map((d) => distToBoliche(d, boliche)))
    : Infinity;
  const aiCurrentlyWinning = bestMy + 0.03 < bestOpp;

  // Dynamic contextual risk: increase risk when trailing on last disc or opponent near win
  const remainingDiscs = doublesMode
    ? (doublesReserves[seat] ?? 1)
    : (reserve[side] ?? 1);
  let effectiveRisk = profile.risk ?? 0.45;
  if (remainingDiscs <= 1 && !aiCurrentlyWinning) {
    effectiveRisk = Math.min(0.95, effectiveRisk + 0.28);
  }
  if (
    matchScore[oppSide] >= WIN_SCORE - 2 &&
    matchScore[oppSide] > matchScore[side]
  ) {
    effectiveRisk = Math.min(0.95, effectiveRisk + 0.2);
  }

  const candidates = [];

  // A. Draw candidates around the boliche
  const frontSign = side === "ai" ? 1 : -1;
  const drawOffsets =
    budget <= 1
      ? [
          [0, 0],
          [0, 0.24 * frontSign],
        ]
      : [
          [0, 0],
          [-0.24, 0.14 * frontSign],
          [0.24, 0.14 * frontSign],
          [0, 0.34 * frontSign],
          [0, -0.24 * frontSign],
        ];
  const baseDrawRatios =
    budget <= 1 ? [safeOrigin] : candidateRatios.slice(0, 3);
  const drawRatios =
    myDiscs.length === 0 && oppDiscs.length === 0
      ? [...baseDrawRatios].sort(() => Math.random() - 0.5)
      : baseDrawRatios;
  for (const ratio of drawRatios) {
    for (const [ox, oz] of drawOffsets) {
      candidates.push({
        endRatio: ratio,
        targetX: boliche.x + ox,
        targetZ: boliche.z + oz,
        speedScale: 1.0,
      });
    }
  }

  // B. Knock / displacement candidates on threatening opponent discs
  if (oppDiscs.length && (profile.knockWeight ?? 0.5) >= 0.25) {
    const maxTargets = budget <= 1 ? 1 : 2;
    const sortedOpp = [...oppDiscs]
      .sort((a, b) => distToBoliche(a, boliche) - distToBoliche(b, boliche))
      .slice(0, maxTargets);
    const cutOffsets =
      budget <= 1
        ? [0]
        : budget === 2
          ? [0, -0.4 * DISC_R, 0.4 * DISC_R]
          : [0, -0.35 * DISC_R, 0.35 * DISC_R, -0.6 * DISC_R, 0.6 * DISC_R];
    const speeds = budget <= 1 ? [1.18] : [1.16, 1.28];

    for (const targetOpp of sortedOpp) {
      const oppDist = distToBoliche(targetOpp, boliche);
      if (oppDist > 2.4) continue;
      if (
        aiCurrentlyWinning &&
        oppDist > bestMy + 0.3 &&
        (profile.knockWeight ?? 0) < 1.1
      ) {
        continue;
      }
      for (const ratio of candidateRatios) {
        const launch = getLaunchCoords(seat, ratio);
        const bdx = targetOpp.x - launch.x;
        const bdz = targetOpp.z - launch.z;
        const blen = Math.hypot(bdx, bdz) || 1;
        const perpX = -bdz / blen;
        const perpZ = bdx / blen;
        for (const off of cutOffsets) {
          const tx = targetOpp.x + perpX * off;
          const tz = targetOpp.z + perpZ * off;
          for (const spd of speeds) {
            candidates.push({
              endRatio: ratio,
              targetX: tx,
              targetZ: tz,
              speedScale: spd,
            });
          }
        }
      }
    }
  }

  // C. Boliche-moving candidates (when bolicheWeight is meaningful and discs exist)
  if (
    (profile.bolicheWeight ?? 0) >= 0.55 &&
    (myDiscs.length > 0 || oppDiscs.length > 0)
  ) {
    const bolRatios = candidateRatios.slice(0, budget <= 1 ? 1 : 3);
    const bolSpeeds = budget <= 2 ? [1.14] : [1.12, 1.24];
    const bolCutSpan = 0.35 * (DISC_R + BOLICHE_R);
    const bolCuts = budget <= 1 ? [0] : [0, -bolCutSpan, bolCutSpan];
    for (const ratio of bolRatios) {
      const launch = getLaunchCoords(seat, ratio);
      const bdx = boliche.x - launch.x;
      const bdz = boliche.z - launch.z;
      const blen = Math.hypot(bdx, bdz) || 1;
      const perpX = -bdz / blen;
      const perpZ = bdx / blen;
      for (const cut of bolCuts) {
        for (const spd of bolSpeeds) {
          candidates.push({
            endRatio: ratio,
            targetX: boliche.x + perpX * cut,
            targetZ: boliche.z + perpZ * cut,
            speedScale: spd,
          });
        }
      }
    }
  }

  // Phase 1: deterministic scoring of all candidates
  for (const c of candidates) {
    c.detScore = simulateTacticalCandidate(
      c.endRatio,
      c.targetX,
      c.targetZ,
      c.speedScale,
      seat,
      profile,
    );
  }
  candidates.sort((a, b) => b.detScore - a.detScore);
  const topCandidates = candidates.slice(0, Math.min(5, candidates.length));

  // Phase 2: lightweight Monte Carlo risk evaluation on top candidates (perpendicular to shot)
  const latErr = (profile.spread || 0.4) * 0.45;
  const spdErr = (profile.speedJitter || 0.05) * 0.85;
  let bestPlan = topCandidates[0] || {
    endRatio: safeOrigin,
    targetX: boliche.x,
    targetZ: boliche.z,
    speedScale: 1.0,
    detScore: 0,
  };
  let bestRiskValue = -Infinity;

  const ranked = [];
  for (const c of topCandidates) {
    const launch = getLaunchCoords(seat, c.endRatio);
    const sdx = c.targetX - launch.x;
    const sdz = c.targetZ - launch.z;
    const slen = Math.hypot(sdx, sdz) || 1;
    const dirX = sdx / slen;
    const dirZ = sdz / slen;
    const perpX = -dirZ;
    const perpZ = dirX;
    const samples = [
      c.detScore,
      simulateTacticalCandidate(
        c.endRatio,
        c.targetX - perpX * latErr,
        c.targetZ - perpZ * latErr,
        c.speedScale - spdErr,
        seat,
        profile,
      ),
      simulateTacticalCandidate(
        c.endRatio,
        c.targetX + perpX * latErr,
        c.targetZ + perpZ * latErr,
        c.speedScale + spdErr,
        seat,
        profile,
      ),
      simulateTacticalCandidate(
        c.endRatio,
        c.targetX - dirX * latErr * 0.5,
        c.targetZ - dirZ * latErr * 0.5,
        c.speedScale - spdErr * 0.6,
        seat,
        profile,
      ),
    ];
    const meanScore = samples.reduce((sum, v) => sum + v, 0) / samples.length;
    const worstScore = Math.min(...samples);
    const riskValue =
      effectiveRisk * meanScore + (1 - effectiveRisk) * worstScore;
    ranked.push({ candidate: c, riskValue });
  }
  ranked.sort((a, b) => b.riskValue - a.riskValue);

  let chosenEntry = ranked[0] || {
    candidate: {
      endRatio: safeOrigin,
      targetX: boliche.x,
      targetZ: boliche.z,
      speedScale: 1.0,
      detScore: 0,
    },
    riskValue: 0,
  };

  // Layer 2: tactical imperfection in early/mid phases (pick a plausible #2/#3 option)
  const safeAlts = ranked.slice(1, 3).filter((r) => r.candidate.detScore > -10);
  if (safeAlts.length && Math.random() < (profile.mistakeChance || 0)) {
    chosenEntry = safeAlts[Math.floor(Math.random() * safeAlts.length)];
  }
  bestPlan = chosenEntry.candidate;
  bestRiskValue = chosenEntry.riskValue;

  // Layer 1: human polar execution error (angle + power with triangular distribution)
  const finalLaunch = getLaunchCoords(seat, bestPlan.endRatio);
  const fdx = bestPlan.targetX - finalLaunch.x;
  const fdz = bestPlan.targetZ - finalLaunch.z;
  const angDelta =
    (Math.random() - Math.random()) * (profile.angleJitter || 0.065);
  const cosA = Math.cos(angDelta);
  const sinA = Math.sin(angDelta);
  const rotX = fdx * cosA - fdz * sinA;
  const rotZ = fdx * sinA + fdz * cosA;
  const spdDelta =
    (Math.random() - Math.random()) * (profile.speedJitter || 0.07);

  return {
    score: bestRiskValue,
    endRatio: bestPlan.endRatio,
    targetX: finalLaunch.x + rotX,
    targetZ: finalLaunch.z + rotZ,
    speedScale: Math.max(0.72, bestPlan.speedScale + spdDelta),
  };
}

let pendingDoublesAiPlan = null;

function getActiveCartaDifficultyTier() {
  if (
    isStoryMode &&
    activeStoryStake &&
    activeStoryStake.item &&
    activeStoryStake.item.difficultyTier
  ) {
    return Number(activeStoryStake.item.difficultyTier);
  }
  return 2;
}

function chooseBestDoublesAiSeat() {
  pendingDoublesAiPlan = null;
  if (doublesReserves.ai1 <= 0) return "ai2";
  if (doublesReserves.ai2 <= 0) return "ai1";
  const boliche = discs.find((d) => d.type === "boliche");
  if (!boliche) return doublesAiTurnIdx++ % 2 === 0 ? "ai1" : "ai2";
  const oppDiscs = discs.filter((d) => d.type === "player");
  const activeTier = getActiveCartaDifficultyTier();
  let bestSeat = "ai1";
  let bestPlan = null;
  let bestScore = -Infinity;
  for (const seat of ["ai1", "ai2"]) {
    const barId =
      doublesConfig &&
      (seat === "ai1" ? doublesConfig.rival1BarId : doublesConfig.rival2BarId);
    const profile = getEffectiveAiProfile(barId || currentBar, {
      storyProgress,
      difficultyTier: activeTier,
    });
    const plan = chooseTacticalShot(boliche, oppDiscs, profile, seat);
    const totalScore = (plan.score || 0) + doublesReserves[seat] * 0.12;
    if (totalScore > bestScore) {
      bestScore = totalScore;
      bestSeat = seat;
      bestPlan = plan;
    }
  }
  pendingDoublesAiPlan = bestPlan ? { seat: bestSeat, plan: bestPlan } : null;
  return bestSeat;
}

function beginAIPrep(
  startRatio = findSafeLaunchRatio("ai", 0),
  seat = "ai",
  barDiffId = null,
) {
  const side = seat === "player" || seat === "partner" ? "player" : "ai";
  if (roundOver || turn !== side || !activeDisc) return;

  const oppSide = side === "player" ? "ai" : "player";
  const boliche = discs.find((d) => d.type === "boliche");
  const oppDiscs = discs.filter((d) => d.type === oppSide);

  const diffId = barDiffId || getDifficultyBarId();
  const aiCfg = getEffectiveAiProfile(diffId, {
    storyProgress,
    isPartner: seat === "partner",
    difficultyTier: getActiveCartaDifficultyTier(),
  });

  let endRatio = (Math.random() - 0.5) * 1.2;
  let targetX = boliche ? boliche.x + (Math.random() - 0.5) * aiCfg.spread : 0;
  let targetZ = boliche ? boliche.z + (Math.random() - 0.5) * aiCfg.spread : 0;
  let speedScale = 1 + (Math.random() - 0.5) * aiCfg.speedJitter;

  if (
    pendingDoublesAiPlan &&
    pendingDoublesAiPlan.seat === seat &&
    pendingDoublesAiPlan.plan
  ) {
    const cached = pendingDoublesAiPlan.plan;
    pendingDoublesAiPlan = null;
    endRatio = cached.endRatio;
    targetX = cached.targetX;
    targetZ = cached.targetZ;
    speedScale = cached.speedScale;
  } else if (boliche) {
    pendingDoublesAiPlan = null;
    const plan = chooseTacticalShot(boliche, oppDiscs, aiCfg, seat);
    endRatio = plan.endRatio;
    targetX = plan.targetX;
    targetZ = plan.targetZ;
    speedScale = plan.speedScale;
  }

  // Occasionally reposition AI's own drink along its throw edge if it blocks the shooting line
  if (
    obstacleEnabled &&
    side === "ai" &&
    !tutorialStep &&
    !inAdvancedTutorial
  ) {
    const launch = getLaunchCoords("ai", endRatio);
    const ldx = targetX - launch.x;
    const ldz = targetZ - launch.z;
    const lLenSq = ldx * ldx + ldz * ldz;
    if (lLenSq > 0.01) {
      const tProj = Math.max(
        0,
        Math.min(
          1,
          ((obstaclePos.x - launch.x) * ldx +
            (obstaclePos.z - launch.z) * ldz) /
            lLenSq,
        ),
      );
      const px = launch.x + tProj * ldx;
      const pz = launch.z + tProj * ldz;
      const distToLine = Math.hypot(obstaclePos.x - px, obstaclePos.z - pz);
      if (distToLine < rivalObstacleR + DISC_R * 1.4 && Math.random() < 0.72) {
        const edgeMax = HALF - rivalObstacleR - 0.18;
        const candidates = [-0.82, -0.55, 0.55, 0.82].sort(
          () => Math.random() - 0.5,
        );
        for (const c of candidates) {
          let nx = c * edgeMax;
          let nz = -edgeMax;
          if (isRoundTable) {
            const ang = -Math.PI / 2 + c * 1.15;
            nx = Math.cos(ang) * edgeMax;
            nz = Math.sin(ang) * edgeMax;
          }
          const clearLine =
            Math.hypot(nx - px, nz - pz) > rivalObstacleR + DISC_R * 1.7;
          const clearDiscs = !discs.some(
            (d) => Math.hypot(nx - d.x, nz - d.z) < rivalObstacleR + d.r + 0.12,
          );
          if (clearLine && clearDiscs) {
            wetRings = wetRings.filter((w) => {
              if (
                w.state === "growing" &&
                Math.hypot(w.x - obstaclePos.x, w.z - obstaclePos.z) < 0.35
              ) {
                w.state = "fading";
              }
              return true;
            });
            obstaclePos.x = nx;
            obstaclePos.z = nz;
            coffeeGroup.position.set(nx, 0, nz);
            const rItem =
              activeStoryStake &&
              (activeStoryStake.rivalItem || activeStoryStake.item);
            if (rItem && isColdDrink(rItem)) {
              spawnWetRing(
                nx,
                nz,
                rivalObstacleR,
                0,
                "growing",
                isCoffeeRingDrink(rItem) ? "coffee" : "water",
              );
            }
            break;
          }
        }
      }
    }
  }

  endRatio = clampLaunchRatioStep(seat, startRatio, endRatio);
  const nudge = (Math.random() > 0.5 ? 1 : -1) * (0.25 + Math.random() * 0.25);
  const midRatio = clampLaunchRatioStep(
    seat,
    startRatio,
    Math.max(-1.0, Math.min(1.0, endRatio + nudge)),
  );
  endRatio = clampLaunchRatioStep(seat, midRatio, endRatio);

  const prepScale = aiCfg.prepScale || 1.0;
  const wobbleAmp = aiCfg.wobbleAmp || 0.12;

  if (rivalToastAvatar && !inAdvancedTutorial && !tutorialStep) {
    setPortraitEmotion(rivalToastAvatar, "pensativo");
  }
  aiPrep = {
    side: seat,
    startTime:
      performance.now() + (discSpawnAnim ? discSpawnAnim.duration + 20 : 0),
    startRatio,
    midRatio,
    endRatio,
    targetX,
    targetZ,
    speedScale,
    t1: 0.48 * prepScale,
    t2: 0.92 * prepScale,
    t3: 1.75 * prepScale,
    wobbleAmp,
  };
}

function stepAIPrep() {
  const prepSeat = aiPrep ? aiPrep.side || "ai" : "ai";
  const prepTeam =
    prepSeat === "player" || prepSeat === "partner" ? "player" : "ai";
  if (!aiPrep || roundOver || (!aiPrep.side && turn !== "ai") || !activeDisc)
    return;
  const elapsed = (performance.now() - aiPrep.startTime) / 1000;
  if (elapsed < 0) return;
  const prepSide = prepSeat;

  if (elapsed < aiPrep.t1) {
    const t = elapsed / aiPrep.t1;
    const ease = 1 - Math.pow(1 - t, 2);
    const r0 = aiPrep.startRatio ?? 0;
    const { x, z } = getLaunchCoords(
      prepSide,
      r0 + (aiPrep.midRatio - r0) * ease,
    );
    activeDisc.x = x;
    activeDisc.z = z;
    activeDisc.mesh.position.x = x;
    activeDisc.mesh.position.z = z;
    activeDisc.mesh.position.y =
      DISC_H / 2 + 0.16 * Math.sin(t * Math.PI * 0.85);
    return;
  }

  if (elapsed < aiPrep.t2) {
    const t = (elapsed - aiPrep.t1) / (aiPrep.t2 - aiPrep.t1);
    const ease = t * t * (3 - 2 * t);
    const ratio = aiPrep.midRatio + (aiPrep.endRatio - aiPrep.midRatio) * ease;
    const { x, z } = getLaunchCoords(prepSide, ratio);
    activeDisc.x = x;
    activeDisc.z = z;
    activeDisc.mesh.position.x = x;
    activeDisc.mesh.position.z = z;
    activeDisc.mesh.position.y = DISC_H / 2 + 0.12 * (1 - ease);
    return;
  }

  if (elapsed < aiPrep.t3) {
    activeDisc.mesh.position.y = DISC_H / 2;
    const p = (elapsed - aiPrep.t2) / (aiPrep.t3 - aiPrep.t2);
    const dx = aiPrep.targetX - activeDisc.x;
    const dz = aiPrep.targetZ - activeDisc.z;
    const dist = Math.hypot(dx, dz);
    const baseAngle = Math.atan2(-dx, -dz);
    const wobble = Math.sin(p * Math.PI * 3.0) * aiPrep.wobbleAmp * (1 - p);
    const powerRatio = Math.min(
      1,
      Math.max(
        0.2,
        (dist / (TABLE_SIZE * 0.95)) *
          (0.75 + 0.25 * p + Math.sin(p * Math.PI * 2) * 0.08),
      ),
    );

    aimGroup.visible = true;
    aimGroup.position.set(activeDisc.x, 0.02, activeDisc.z);
    aimGroup.rotation.y = baseAngle + wobble;

    const len = 0.65 + powerRatio * 4.2;
    const hue = 0.3 * (1 - powerRatio);
    updateAimDashesVisual(len, hue, 0, false);
    const aimAngle = baseAngle + wobble;
    updateTrajectoryPreview(
      activeDisc.x,
      activeDisc.z,
      -Math.sin(aimAngle),
      -Math.cos(aimAngle),
      powerRatio * 1.15,
      "short",
    );
    return;
  }

  aimGroup.visible = false;
  trajGroup.visible = false;
  const plan = aiPrep;
  aiPrep = null;
  launchPreparedAIShot(plan);
}

function launchPreparedAIShot(plan) {
  if (roundOver || (!plan.side && turn !== "ai") || !activeDisc) return;
  const prepSide = plan.side || "ai";
  const prepTeam =
    prepSide === "player" || prepSide === "partner" ? "player" : "ai";
  const { x: startX, z: startZ } = getLaunchCoords(prepSide, plan.endRatio);
  activeDisc.x = startX;
  activeDisc.z = startZ;
  activeDisc.mesh.position.set(startX, DISC_H / 2, startZ);

  const dx = plan.targetX - activeDisc.x;
  const dz = plan.targetZ - activeDisc.z;
  const dist = Math.hypot(dx, dz) || 1;
  const v0 = speedForDistance(dist, FRICTION, plan.speedScale);

  clearTieGuide3D();

  activeDisc.vx = (dx / dist) * v0;
  activeDisc.vz = (dz / dist) * v0;
  playFlickShotSound(Math.min(1, v0 / 1.35));
  const shooterName = doublesMode
    ? getSeatShortName(activeSeat)
    : getRivalShortName();
  if (prepTeam === "player") {
    reserve.player = Math.max(0, reserve.player - 1);
    if (doublesMode) {
      doublesReserves.partner = Math.max(0, doublesReserves.partner - 1);
      activeSeat = "player";
    }
    lastShooter = "player";
  } else {
    reserve.ai -= 1;
    if (doublesMode) {
      doublesReserves[activeSeat] = Math.max(
        0,
        doublesReserves[activeSeat] - 1,
      );
    }
    lastShooter = "ai";
  }
  discs.push(activeDisc);
  activeDisc = null;
  isMoving = true;
  updateHUD(
    doublesMode
      ? `${shooterName} lanza...`
      : rivalCallout("ai_throw", `${shooterName} lanza...`),
  );
}

function resolveDraw() {
  const boliche = discs.find((d) => d.type === "boliche");
  const pDiscs = discs.filter((d) => d.type === "player");
  const aDiscs = discs.filter((d) => d.type === "ai");

  if (!boliche || isOutsideSaque(boliche)) {
    if (boliche) {
      discs = discs.filter((d) => d !== boliche);
      spawnFallingDisc(boliche, false);
    }
    const aiCedes = Math.random() < 0.85;
    const starter = aiCedes ? "player" : "ai";
    const rName = getRivalShortName();
    waitingDrawChoice = true;
    elTurn.textContent = `Sorteo para ${rName}`;
    showRivalDialog({
      barId: getRivalBarId(),
      badge: `🎯 Sorteo · ${getRivalName()}`,
      title: "¡El boliche fuera en el sorteo!",
      emotion: "burlon",
      html: aiCedes
        ? doublesMode
          ? "«¡Menudo cañonazo en el sorteo! Habéis sacado el <strong>boliche</strong> de la mesa, así que nos quedamos el derecho a elegir… y os cedemos el primer tiro. ¡Reponemos el boliche y empezamos!»"
          : "«¡Menudo cañonazo en el sorteo! Has sacado el <strong>boliche</strong> de la mesa, así que me quedo el derecho a elegir… y te cedo el primer tiro. ¡Reponemos el boliche y empezamos!»"
        : doublesMode
          ? "«¡Menudo cañonazo en el sorteo! Habéis sacado el <strong>boliche</strong> de la mesa, así que nos quedamos el derecho a elegir y abrimos nosotros la ronda. ¡Reponemos el boliche y allá vamos!»"
          : "«¡Menudo cañonazo en el sorteo! Has sacado el <strong>boliche</strong> de la mesa, así que me quedo el derecho a elegir y abro yo la ronda. ¡Reponemos el boliche y allá vamos!»",
      buttons: [
        {
          label: "👍 Continuar",
          primary: true,
          onClick: () => startRound(starter),
        },
      ],
    });
    return;
  }

  const pAlive = pDiscs.filter((d) => !isOutsideSaque(d));
  const aAlive = aDiscs.filter((d) => !isOutsideSaque(d));
  const pOut = pAlive.length === 0;
  const aOut = aAlive.length === 0;
  const pDist = pOut
    ? Infinity
    : Math.min(...pAlive.map((d) => distToBoliche(d, boliche)));
  const aDist = aOut
    ? Infinity
    : Math.min(...aAlive.map((d) => distToBoliche(d, boliche)));

  if (Math.abs(pDist - aDist) < 0.04 || (pOut && aOut)) {
    updateHUD("Empate en el sorteo: ¡repetimos el lanzamiento!");
    if (tutorialStep === 6 && tutorialText) {
      tutorialText.innerHTML =
        "🤝 <strong>¡Empate en el sorteo!</strong> Repetimos el lanzamiento simultáneo hacia el boliche.";
    }
    aiTimeout = setTimeout(startDraw, 1500);
    return;
  }

  if (pDist < aDist) {
    waitingDrawChoice = true;
    elTurn.textContent = "Ganaste el sorteo";
    const rName = getRivalShortName();
    const drawSpeech = doublesMode
      ? "Vuestra pareja ha quedado más cerca del boliche. <strong>¿Quién empieza lanzando?</strong> (Lo habitual es cederlo a los rivales)."
      : getCharacterIdForBar(currentBar) === "nico"
        ? "Vaya tiro… has quedado más cerca del boliche. <strong>¿Quién empieza lanzando?</strong> (Lo habitual es cedérmelo a mí, aunque seguro que me ganas igual)."
        : "Buen pulso, tu ficha está más cerca del boliche. <strong>Te toca decidir quién abre la ronda</strong> (lo habitual es ceder al rival).";
    if (tutorialStep === 6 && tutorialText) {
      tutorialText.innerHTML =
        "🎯 <strong>¡Quedaste más cerca del boliche!</strong> Ahora decides quién realiza el primer lanzamiento (habitualmente se cede el turno al rival).";
      if (rivalChoiceRow) {
        rivalChoiceRow.innerHTML = "";
        rivalChoiceRow.style.display = "flex";
        const b1 = document.createElement("button");
        b1.type = "button";
        b1.className = "hud-btn";
        b1.style.background = "var(--boliche)";
        b1.textContent = `Ceder a ${rName} (habitual)`;
        b1.addEventListener("click", () => startRound("ai"));
        const b2 = document.createElement("button");
        b2.type = "button";
        b2.className = "hud-btn";
        b2.textContent = "Empiezo yo";
        b2.addEventListener("click", () => startRound("player"));
        rivalChoiceRow.appendChild(b1);
        rivalChoiceRow.appendChild(b2);
      }
    } else {
      showRivalDialog({
        badge: doublesMode
          ? `🎯 Sorteo 2 vs 2 · ${getRivalName()}`
          : `🎯 Sorteo · ${getRivalName()}`,
        title: doublesMode
          ? "¡Vuestra pareja quedó más cerca!"
          : "¡Quedaste más cerca!",
        html: drawSpeech,
        buttons: [
          {
            label: doublesMode
              ? "Ceder a los rivales (habitual)"
              : `Ceder a ${rName} (habitual)`,
            primary: true,
            onClick: () => startRound("ai"),
          },
          {
            label: doublesMode ? "Empezamos nosotros" : "Empiezo yo",
            primary: false,
            onClick: () => startRound("player"),
          },
        ],
      });
    }
  } else {
    // AI won the draw and habitually cedes the first throw to the opponent
    const aiCedes = Math.random() < 0.85;
    const starter = aiCedes ? "player" : "ai";
    const rName = getRivalShortName();
    elTurn.textContent = `Sorteo para ${rName}`;
    updateHUD(
      aiCedes
        ? rivalCallout(
            "ai_draw_cedes",
            `${rName} quedó más cerca y te cede el primer lanzamiento. Recuperando fichas...`,
          )
        : rivalCallout(
            "ai_draw_starts",
            `${rName} quedó más cerca y decide empezar lanzando. Recuperando fichas...`,
          ),
    );
    if (tutorialStep === 6 && tutorialText) {
      tutorialText.innerHTML = aiCedes
        ? `${rName} quedó más cerca y, como es habitual, <strong>te cede el primer lanzamiento</strong>. Recuperando fichas para la ronda...`
        : `${rName} quedó más cerca y decide <strong>empezar lanzando</strong>. Recuperando fichas para la ronda...`;
    }
    aiTimeout = setTimeout(() => startRound(starter), 2000);
  }
}

function resolveOutOfBounds() {
  if (tutorialStep === 5) {
    shotFallenDiscs = [];
    const kept = [];
    for (const d of discs) {
      if (d.type !== "boliche" && isOutsideSaque(d)) {
        spawnFallingDisc(d, false);
      } else {
        kept.push(d);
      }
    }
    discs = kept;
    const pDisc = discs.find((d) => d.type === "player");
    const landedInTarget =
      pDisc &&
      Math.hypot(
        pDisc.x - TUTORIAL_SHOT_TARGET.x,
        pDisc.z - TUTORIAL_SHOT_TARGET.z,
      ) <= TUTORIAL_SHOT_TARGET.r;

    if (landedInTarget) {
      tutorialShotTargetGroup.visible = false;
      tutorialStep = 0; // Prevent duplicate triggers while waiting
      completeAndAdvanceTutorial(6, 950, startDraw);
    } else {
      // Remove missed disc and let the player retry cleanly from center
      if (pDisc) {
        scene.remove(pDisc.mesh);
        discs = discs.filter((d) => d !== pDisc);
      }
      reserve.player = 6;
      turn = "player";
      discRatio = 0;
      spawnShooterDisc();
      updateHUD("¡Casi! Intenta dejar tu ficha dentro del círculo amarillo.");
      setTimeout(updateTutorialHand, 60);
    }
    return;
  }
  if (tutorialStep === 7) {
    shotFallenDiscs = [];
    const boliche = discs.find((d) => d.type === "boliche");
    const kept = [];
    for (const d of discs) {
      if (d.type !== "boliche" && isOutsideSaque(d)) {
        spawnFallingDisc(d, false);
      } else {
        kept.push(d);
      }
    }
    discs = kept;
    const pDiscs = discs.filter((d) => d.type === "player");
    const aDiscs = discs.filter((d) => d.type === "ai");
    const bestP = pDiscs.length
      ? Math.min(...pDiscs.map((d) => distToBoliche(d, boliche)))
      : Infinity;
    const bestA = aDiscs.length
      ? Math.min(...aDiscs.map((d) => distToBoliche(d, boliche)))
      : Infinity;

    if (bestP < bestA) {
      elTurn.textContent = `Turno para ${getRivalShortName()}`;
      updateHUD(
        `¡Superaste a ${getRivalShortName()}! El turno pasa ahora al rival.`,
      );
      tutorialStep = 0;
      completeAndAdvanceTutorial(8, 1100, () => setupTutorialStep7Knock(false));
    } else if (reserve.player > 0) {
      turn = "player";
      spawnShooterDisc();
      updateHUD("Sigues más lejos del boliche: te vuelve a tocar.");
      if (tutorialText) {
        tutorialText.innerHTML =
          "La ficha negra sigue más cerca del boliche, así que <strong>te vuelve a tocar a ti</strong>. 👇 <strong>Lanza otra ficha más cerca</strong>.";
      }
    } else {
      updateHUD("Se acabaron las fichas: reiniciando escenario de turnos...");
      aiTimeout = setTimeout(setupTutorialStep6, 1400);
    }
    return;
  }
  if (tutorialStep === 8) {
    shotFallenDiscs = [];
    const bolicheOnTable = discs.find((d) => d.type === "boliche");
    const bolicheFell = !bolicheOnTable || isOutsideSaque(bolicheOnTable);
    const kept = [];
    for (const d of discs) {
      if (d.type !== "boliche" && isOutsideSaque(d)) {
        spawnFallingDisc(d, false);
      } else {
        kept.push(d);
      }
    }
    discs = kept;

    const pDiscs = discs.filter((d) => d.type === "player");
    const aDiscs = discs.filter((d) => d.type === "ai");
    const bestP =
      bolicheOnTable && pDiscs.length
        ? Math.min(...pDiscs.map((d) => distToBoliche(d, bolicheOnTable)))
        : Infinity;
    const bestA =
      bolicheOnTable && aDiscs.length
        ? Math.min(...aDiscs.map((d) => distToBoliche(d, bolicheOnTable)))
        : Infinity;

    if (!bolicheFell && tutorialHitRival && bestP < bestA) {
      tutorialHitRival = false;
      tutorialTargetGroup.visible = false;
      tutorialStep = 0;
      completeAndAdvanceTutorial(9, 1100, setupTutorialStep8SelfOut);
    } else {
      const reason = bolicheFell
        ? "¡Sacaste el boliche! Aparta la ficha negra sin sacar el boliche."
        : !tutorialHitRival
          ? "¡No golpeaste la ficha negra! Apunta hacia ella para desplazarla."
          : "La golpeaste, pero tu ficha no quedó más cerca del boliche. ¡Repite!";
      setupTutorialStep7Knock(true);
      updateHUD(reason);
    }
    return;
  }
  if (tutorialStep === 9) {
    const pFell = shotFallenDiscs.some((d) => d.type === "player");
    shotFallenDiscs = [];
    let pCrossedSaque = pFell;
    const kept = [];
    for (const d of discs) {
      if (d.type !== "boliche" && isOutsideSaque(d)) {
        if (d.type === "player") pCrossedSaque = true;
        spawnFallingDisc(d, false);
      } else {
        kept.push(d);
      }
    }
    discs = kept;
    if (pCrossedSaque) {
      tutorialTargetGroup.visible = false;
      tutorialStep = 0;
      updateHUD(
        "¡Ficha eliminada por error propio! Mira el punto rojo arriba.",
      );
      completeAndAdvanceTutorial(10, 1200, setupTutorialStep9RivalOut);
    } else {
      setupTutorialStep8SelfOut(true);
      updateHUD(
        "¡Te quedaste corto! Tira con más fuerza para cruzar la línea de saque.",
      );
    }
    return;
  }
  if (tutorialStep === 10) {
    const aFell = shotFallenDiscs.some((d) => d.type === "ai");
    shotFallenDiscs = [];
    let aCrossedSaque = aFell;
    const kept = [];
    for (const d of discs) {
      if (d.type !== "boliche" && isOutsideSaque(d)) {
        if (d.type === "ai") aCrossedSaque = true;
        spawnFallingDisc(d, false);
      } else {
        kept.push(d);
      }
    }
    discs = kept;
    if (aCrossedSaque) {
      reserve.ai += 1;
      tutorialTargetGroup.visible = false;
      tutorialStep = 0;
      updateHUD("¡Expulsada por ataque rival! La ficha vuelve a su reserva.");
      completeAndAdvanceTutorial(11, 1250, setupTutorialStep10);
    } else {
      setupTutorialStep9RivalOut(true);
      updateHUD(
        "¡Casi! Golpea la ficha negra con fuerza para sacarla de la mesa.",
      );
    }
    return;
  }
  if (isAdvDemoShot && tutorialStep >= 101) {
    const demoStep = tutorialStep;
    const idx = demoStep - 101;
    isAdvDemoShot = false;
    updateHUD("🎬 ¡Así lo resuelve Sercongo! Ahora inténtalo tú.");
    aiTimeout = setTimeout(() => {
      aiTimeout = null;
      if (tutorialStep !== demoStep) return;
      setupAdvStepByIndex(idx, true);
    }, 1800);
    return;
  }
  if (tutorialStep >= 101) {
    const idx = tutorialStep - 101;
    const stepCfg = advTutorialSteps[idx];
    if (!stepCfg) return;
    const outcome = evaluateAdvStepOutcome(stepCfg);
    isAdvDemoShot = false;

    if (advEmbedMode && window.parent && window.parent !== window) {
      window.parent.postMessage(
        {
          type: "adv-editor-shot-result",
          stepIndex: idx,
          passed: outcome.passed,
          message: outcome.message,
          shot: lastRecordedPlayerShot,
        },
        "*",
      );
    }

    if (advSingleTestMode) {
      updateHUD(
        outcome.passed
          ? `✅ ${outcome.message} (Modo prueba: preparando nuevo intento…)`
          : `❌ ${outcome.message}`,
      );
      aiTimeout = setTimeout(() => {
        aiTimeout = null;
        if (tutorialStep === 101 + idx) setupAdvStepByIndex(idx, true);
      }, 1500);
      return;
    }

    if (outcome.passed) {
      saveAdvCompletedStep(advTutorialSteps[idx].id);
      renderAdvStepNav(idx);
      updateHUD();
      setAdvDockedBubbleText(outcome.message, "celebrar");
      const nextIdx = idx + 1;
      if (nextIdx < advTutorialSteps.length) {
        tutorialStep = 0;
        completeAndAdvanceTutorial(101 + nextIdx, 1250, () =>
          setupAdvStepByIndex(nextIdx, false),
        );
      } else {
        tutorialStep = 0;
        playSuccessChime(true);
        if (tutorialCard && tutorialBadge) {
          tutorialBadge.textContent = "✓ ¡Tocotó!";
          tutorialCard.classList.add("is-done");
        }
        if (tutorialStepTimer) clearTimeout(tutorialStepTimer);
        tutorialStepTimer = setTimeout(() => {
          tutorialStepTimer = null;
          tutorialShotTargetGroup.visible = false;
          setObstacleDrinkAppearance(null);
          if (btnTutorialSolveTop) btnTutorialSolveTop.style.display = "none";
          if (btnTutorialInfoTop) btnTutorialInfoTop.style.display = "none";
          if (btnTutorialSolve) btnTutorialSolve.style.display = "none";
          if (rivalToast) rivalToast.classList.remove("visible");
          updateRivalPortraits();
          if (
            tutorialCard &&
            tutorialBadge &&
            tutorialTitle &&
            tutorialText &&
            tutorialActions
          ) {
            tutorialAwaitingAck = true;
            if (tutorialTopWrap) {
              tutorialTopWrap.classList.remove("is-adv-docked", "is-speaking");
              tutorialTopWrap.classList.add("is-centered");
            }
            if (tutorialBackdrop) tutorialBackdrop.classList.add("open");
            if (tutorialAckRow) tutorialAckRow.style.display = "none";
            tutorialBadge.textContent = "🐙 Sercongo · ¡Tocotó!";
            tutorialTitle.textContent = "¡Tutorial avanzado completado!";
            renderDialogTypewriter(
              tutorialText,
              "¡Brutal! Ya dominas todas las técnicas avanzadas del repertorio de Sercongo: jugar con los elementos de la mesa, mover el boliche, romper el cerco y encadenar carambolas. ¡Pura estrategia de terraza!",
              { characterId: "sercongo", emotion: "celebrar" },
            );
            tutorialCard.classList.remove("is-done", "is-leaving");
            if (btnTutorialRepeatAdv) btnTutorialRepeatAdv.style.display = "";
            tutorialActions.style.display = "flex";
            tutorialCard.style.display = "flex";
          }
        }, 1150);
      }
    } else {
      setupAdvStepByIndex(idx, true);
      setAdvDockedBubbleText(outcome.message, "celebrar");
    }
    return;
  }
  if (isDrawPhase) {
    isDrawPhase = false;
    shotFallenDiscs = [];
    resolveDraw();
    return;
  }
  const bolicheOnTable = discs.find((d) => d.type === "boliche");
  const bolicheFell = shotFallenDiscs.find((d) => d.type === "boliche");
  if (bolicheFell || (bolicheOnTable && isOutsideSaque(bolicheOnTable))) {
    roundOver = true;
    if (bolicheOnTable) {
      discs = discs.filter((d) => d !== bolicheOnTable);
      spawnFallingDisc(bolicheOnTable, false);
    }
    shotFallenDiscs = [];
    const shooterIsPlayerTeam =
      lastShooter === "player" || lastShooter === "partner";
    const winner = shooterIsPlayerTeam ? "ai" : "player";
    matchScore[winner] += 5;
    elTurn.textContent = "Boliche fuera";
    showRivalComment("boliche_out");
    const bMsg =
      winner === "player"
        ? rivalCallout(
            "boliche_ai_out",
            `¡${getRivalShortName()} sacó el boliche! <strong>Te anotas 5 puntos</strong> directos.`,
          )
        : rivalCallout(
            "boliche_player_out",
            `¡Sacaste el boliche! <strong>${getRivalShortName()} se anota 5 puntos</strong> directos.`,
          );
    updateHUD(bMsg);
    if (matchScore.player < WIN_SCORE && matchScore.ai < WIN_SCORE) {
      showRivalDialog({
        badge: `⚠️ Boliche fuera · ${getRivalName()}`,
        title: "¡5 puntos directos!",
        html: bMsg,
        buttons: [
          {
            label: "Siguiente ronda",
            primary: true,
            onClick: () => startRound(winner),
          },
        ],
      });
    } else {
      handleMatchEnd(winner);
    }
    return;
  }

  const kept = [];
  let note = "";
  const allOut = [...shotFallenDiscs];
  shotFallenDiscs = [];

  for (const d of discs) {
    if (d.type !== "boliche" && isOutsideSaque(d)) {
      spawnFallingDisc(d, false);
      allOut.push(d);
    } else {
      kept.push(d);
    }
  }
  discs = kept;

  let recoveredPlayerCount = 0;
  for (const d of allOut) {
    if (d.type === "boliche") continue;
    if (d.hitBy && d.hitBy !== d.type) {
      reserve[d.type] += 1;
      if (doublesMode) {
        if (d.type === "player") {
          recoveredPlayerCount += 1;
        } else if (d.type === "ai") {
          const aiSeat =
            d.seat === "ai1" || d.seat === "ai2"
              ? d.seat
              : doublesReserves.ai1 <= doublesReserves.ai2
                ? "ai1"
                : "ai2";
          doublesReserves[aiSeat] += 1;
        }
      }
      note =
        d.type === "player"
          ? rivalCallout(
              "player_out_rival",
              "Tu ficha salió por impacto rival: ¡recuperada! ",
            )
          : rivalCallout(
              "ai_out_rival",
              `Ficha de ${getRivalShortName()} expulsada: la recupera. `,
            );
    } else {
      note =
        d.type === "player"
          ? rivalCallout(
              "player_out_self",
              "Tu ficha salió por error propio: eliminada. ",
            )
          : rivalCallout(
              "ai_out_self",
              `${getRivalShortName()} se pasó de fuerza: ficha eliminada. `,
            );
    }
  }

  const continueAfterRecovery = () => {
    determineNextTurn();
    const boliche = discs.find((d) => d.type === "boliche");
    const aDisc = discs.find((d) => d.type === "ai" && d.hitBy === "ai");
    if (
      lastShooter === "ai" &&
      boliche &&
      aDisc &&
      distToBoliche(aDisc, boliche) < 0.32 &&
      Math.random() < 0.6
    ) {
      showRivalComment("ai_good");
    }
    if (note && !roundOver) {
      elMsg.textContent = note + elMsg.textContent;
    }
  };

  if (doublesMode && recoveredPlayerCount > 0 && doublesConfig && !roundOver) {
    const partnerBarId = doublesConfig.partnerBarId;
    const partnerName = getSeatShortName("partner");
    const askAssignNext = (remaining) => {
      if (remaining <= 0) {
        updateHUD();
        continueAfterRecovery();
        return;
      }
      const pluralNote =
        recoveredPlayerCount > 1
          ? ` (ficha ${recoveredPlayerCount - remaining + 1} de ${recoveredPlayerCount})`
          : "";
      showRivalDialog({
        barId: partnerBarId,
        badge: `🤝 2 vs 2 · ${partnerName}`,
        title: `¡Ficha recuperada!${pluralNote}`,
        emotion: "alegre",
        html: `«¡Nos han sacado una ficha, pero la recuperamos! <strong>¿Quién se queda con esta ficha</strong> para lo que queda de ronda?»`,
        buttons: [
          {
            label: `🙋 Me la quedo yo (${doublesReserves.player})`,
            primary: true,
            onClick: () => {
              doublesReserves.player += 1;
              askAssignNext(remaining - 1);
            },
          },
          {
            label: `🤝 Para ${partnerName} (${doublesReserves.partner})`,
            primary: false,
            onClick: () => {
              doublesReserves.partner += 1;
              askAssignNext(remaining - 1);
            },
          },
        ],
      });
    };
    askAssignNext(recoveredPlayerCount);
    return;
  }

  continueAfterRecovery();
}

function stepPhysics() {
  if (!isMoving) {
    updateSlideSound(0);
    for (const d of discs) {
      if (d.spin) {
        d.mesh.rotation.y += d.spin;
        d.spin *= 0.935;
        if (Math.abs(d.spin) < 0.002) d.spin = 0;
      }
    }
    return;
  }
  const SUBSTEPS = 8;
  const dt = 1 / SUBSTEPS;
  const dryDecel = getDryDecel(FRICTION);
  let anyMoving = false;

  for (let s = 0; s < SUBSTEPS; s++) {
    const stillOnTable = [];
    for (const d of discs) {
      d.x += d.vx * dt;
      d.z += d.vz * dt;
      const spdBefore = Math.hypot(d.vx, d.vz);
      if (spdBefore > 0) {
        const newSpd = Math.max(0, spdBefore - dryDecel * dt);
        const sc = newSpd / spdBefore;
        d.vx *= sc;
        d.vz *= sc;
      }

      // On the uneven mosaic table, crossing tile seams deflects & brakes slightly and adds a micro-hop
      if (isRoundTable && mosaicHeightMap) {
        const spd = Math.hypot(d.vx, d.vz);
        if (spd > 0.025) {
          const { gx, gz, seam } = sampleMosaicGradient(d.x, d.z);
          d.vx -= gx * 0.0055 * dt;
          d.vz -= gz * 0.0055 * dt;
          const seamBrake = 1 - seam * 0.055 * dt;
          d.vx *= seamBrake;
          d.vz *= seamBrake;
          d.hop = Math.min(0.038, seam * spd * 0.065);
        } else {
          d.hop = 0;
        }
      } else {
        d.hop = 0;
      }

      // Cold-drink condensation rings on the table add extra water drag proportional to wetness
      if (wetRings.length) {
        for (const w of wetRings) {
          if (
            w.strength > 0.12 &&
            Math.hypot(d.x - w.x, d.z - w.z) < w.r + d.r * 0.4
          ) {
            const wetBrake = Math.pow(1 - 0.045 * w.strength, dt);
            d.vx *= wetBrake;
            d.vz *= wetBrake;
          }
        }
      }

      // On Playa San Gabriel, a gentle coastal breeze slightly nudges fast-sliding discs
      if (currentBar === "playasangabriel" && spdBefore > 0.03) {
        d.vx += 0.00055 * dt;
      }

      // On Playa San Gabriel, discs bounce off the raised metallic rim unless moving fast enough to jump it
      if (currentBar === "playasangabriel" && !isRoundTable) {
        const rimLimitX = HALF_X - d.r - 0.02;
        const rimLimitZ = HALF_Z - d.r - 0.02;
        const rimJumpSpeed = 0.36;
        if (Math.abs(d.x) > rimLimitX && Math.abs(d.vx) <= rimJumpSpeed) {
          d.x = Math.sign(d.x) * rimLimitX;
          d.vx = -d.vx * 0.72;
          playHitSound(Math.min(0.8, Math.abs(d.vx) * 2.2), true);
        }
        if (Math.abs(d.z) > rimLimitZ && Math.abs(d.vz) <= rimJumpSpeed) {
          d.z = Math.sign(d.z) * rimLimitZ;
          d.vz = -d.vz * 0.72;
          playHitSound(Math.min(0.8, Math.abs(d.vz) * 2.2), true);
        }
      }

      // Immediately tumble off the table edge keeping actual velocity & direction
      const offEdge = isRoundTable
        ? Math.hypot(d.x, d.z) > HALF
        : Math.abs(d.x) > HALF_X || Math.abs(d.z) > HALF_Z;
      if (offEdge) {
        d.mesh.position.x = d.x;
        d.mesh.position.z = d.z;
        shotFallenDiscs.push(d);
        spawnFallingDisc(d, true);
      } else {
        stillOnTable.push(d);
      }
    }
    discs = stillOnTable;

    for (let i = 0; i < discs.length; i++) {
      for (let j = i + 1; j < discs.length; j++) {
        const a = discs[i];
        const b = discs[j];
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const dist = Math.hypot(dx, dz);
        const minDist = a.r + b.r;
        if (dist > 0 && dist < minDist) {
          const nx = dx / dist;
          const nz = dz / dist;
          const overlap = minDist - dist;
          const totalMass = a.mass + b.mass;
          a.x -= nx * overlap * (b.mass / totalMass);
          a.z -= nz * overlap * (b.mass / totalMass);
          b.x += nx * overlap * (a.mass / totalMass);
          b.z += nz * overlap * (a.mass / totalMass);

          const dvx = a.vx - b.vx;
          const dvz = a.vz - b.vz;
          const relVel = dvx * nx + dvz * nz;
          if (relVel > 0) {
            const restitution = 0.68;
            const impulse = ((1 + restitution) * relVel) / totalMass;
            a.vx -= impulse * b.mass * nx;
            a.vz -= impulse * b.mass * nz;
            b.vx += impulse * a.mass * nx;
            b.vz += impulse * a.mass * nz;
            const vt = -dvx * nz + dvz * nx;
            a.spin = (a.spin || 0) + (vt * 0.34) / a.mass;
            b.spin = (b.spin || 0) - (vt * 0.34) / b.mass;
            a.hitBy = lastShooter;
            b.hitBy = lastShooter;
            const pairKey =
              a.mesh.uuid < b.mesh.uuid
                ? `${a.mesh.uuid}|${b.mesh.uuid}`
                : `${b.mesh.uuid}|${a.mesh.uuid}`;
            playDiscCollisionSound(relVel, {
              isBoliche: a.type === "boliche" || b.type === "boliche",
              tangentialVel: vt,
              massA: a.mass,
              massB: b.mass,
              radiusA: a.r,
              radiusB: b.r,
              pairKey,
            });
            if (
              tutorialStep === 8 &&
              ((a.type === "player" && b.type === "ai") ||
                (a.type === "ai" && b.type === "player"))
            ) {
              tutorialHitRival = true;
            }
          }
        }
      }
    }

    // Bounce off active drink + saucer obstacles (without penalty)
    if (obstacleEnabled) {
      const obsList = [
        {
          x: obstaclePos.x,
          z: obstaclePos.z,
          r: rivalObstacleR,
          type: rivalObstacleType,
          key: "rival",
        },
        ...(playerCoffeeGroup.visible
          ? [
              {
                x: playerObstaclePos.x,
                z: playerObstaclePos.z,
                r: playerObstacleR,
                type: playerObstacleType,
                key: "player",
              },
            ]
          : []),
      ];
      for (const obs of obsList) {
        for (const d of discs) {
          const dx = d.x - obs.x;
          const dz = d.z - obs.z;
          const dist = Math.hypot(dx, dz);
          const minDist = d.r + obs.r;
          if (dist > 0 && dist < minDist) {
            const nx = dx / dist;
            const nz = dz / dist;
            d.x = obs.x + nx * minDist;
            d.z = obs.z + nz * minDist;
            const vn = d.vx * nx + d.vz * nz;
            if (vn < 0) {
              if (tutorialStep >= 101 && d.type === "player")
                tutorialBouncedDrink = true;
              const restitution = 0.72;
              d.vx -= (1 + restitution) * vn * nx;
              d.vz -= (1 + restitution) * vn * nz;
              const vt = -d.vx * nz + d.vz * nx;
              d.spin = (d.spin || 0) - vt * 0.3;
              playDrinkCollisionSound(Math.abs(vn), obs.type, obs.key);
            }
          }
        }
      }
    }
  }

  let slideSpeedSum = 0;
  let slideMaxSpeed = 0;
  let slideMaxHop = 0;
  let slideMaxWet = 0;
  for (const d of discs) {
    const baseY = d.type === "boliche" ? BOLICHE_H / 2 : DISC_H / 2;
    const spd = Math.hypot(d.vx, d.vz);
    if (spd < MIN_SPEED) {
      d.vx = 0;
      d.vz = 0;
      d.mesh.position.y = baseY;
    } else {
      anyMoving = true;
      slideSpeedSum += spd;
      if (spd > slideMaxSpeed) slideMaxSpeed = spd;
      if ((d.hop || 0) > slideMaxHop) slideMaxHop = d.hop;
      if (wetRings.length && spd > 0.015) {
        for (const w of wetRings) {
          if (
            w.strength > slideMaxWet &&
            w.strength > 0.12 &&
            Math.hypot(d.x - w.x, d.z - w.z) < w.r + d.r * 0.4
          ) {
            slideMaxWet = w.strength;
          }
        }
      }
      if (d.spin === undefined) {
        d.spin = (Math.random() - 0.5) * 0.14 * Math.min(1, spd * 1.4);
      }
      d.mesh.position.y = baseY + (d.hop || 0);
    }
    if (d.spin) {
      d.mesh.rotation.y += d.spin;
      d.spin *= 0.935;
      if (Math.abs(d.spin) < 0.002) d.spin = 0;
    }
    d.mesh.position.x = d.x;
    d.mesh.position.z = d.z;
  }

  // Blend max disc speed with a capped bonus when multiple discs slide at once
  const effectiveSlideSpeed = Math.min(
    1.1,
    slideMaxSpeed + Math.max(0, slideSpeedSum - slideMaxSpeed) * 0.25,
  );
  updateSlideSound(effectiveSlideSpeed, {
    surface: currentBar,
    wetness: slideMaxWet,
    hop: slideMaxHop,
  });

  if (!anyMoving && fallingDiscs.length === 0) {
    isMoving = false;
    stopSlideSound();
    resolveOutOfBounds();
  }
}

function updateClosestIndicator() {
  const boliche = discs.find((d) => d.type === "boliche");
  const played = discs.filter((d) => d.type !== "boliche");
  if (!boliche || !played.length || isMoving) {
    closestRingMesh.visible = false;
    return;
  }
  const best = played.reduce((minD, d) =>
    distToBoliche(d, boliche) < distToBoliche(minD, boliche) ? d : minD,
  );
  closestRingMesh.position.x = best.x;
  closestRingMesh.position.z = best.z;
  closestRingMesh.visible = true;
}

const elPipsLeft = document.getElementById("pips-left");
const elPipsRight = document.getElementById("pips-right");
const elPipsLeftBar = document.getElementById("pips-left-bar");
const elPipsRightBar = document.getElementById("pips-right-bar");
const pipAvatarTop = document.getElementById("pip-avatar-top");
const pipAvatarLeft = document.getElementById("pip-avatar-left");
const pipAvatarRight = document.getElementById("pip-avatar-right");

function renderSeatPips(container, seat, maxPerSeat = 3) {
  if (!container) return;
  const isLight = seat === "player" || seat === "partner";
  const activeCount =
    activeDisc && activeDisc.seat === seat && !isDrawPhase ? 1 : 0;
  const left = Math.max(0, (doublesReserves[seat] || 0) - activeCount);
  const onTable = isDrawPhase
    ? 0
    : discs.filter((d) => d.seat === seat).length + activeCount;
  const eliminated = isDrawPhase ? 0 : Math.max(0, maxPerSeat - left - onTable);

  const reserveCls = isLight ? "pip-reserve-player" : "pip-reserve-ai";
  let html = "";
  for (let i = 0; i < left; i++)
    html += `<span class="pip ${reserveCls}" title="En reserva"></span>`;
  for (let i = 0; i < eliminated; i++)
    html += `<span class="pip ${reserveCls} pip-elim" title="Eliminada"></span>`;
  container.innerHTML = html;
}

function renderDiscPips(container, team) {
  const activeCount =
    activeDisc && activeDisc.type === team && !isDrawPhase ? 1 : 0;
  const left = Math.max(0, reserve[team] - activeCount);
  const onTable = isDrawPhase
    ? 0
    : discs.filter((d) => d.type === team).length + activeCount;
  const eliminated = isDrawPhase ? 0 : Math.max(0, 6 - left - onTable);

  const reserveCls =
    team === "player" ? "pip-reserve-player" : "pip-reserve-ai";
  let html = "";
  for (let i = 0; i < left; i++)
    html += `<span class="pip ${reserveCls}" title="En reserva"></span>`;
  for (let i = 0; i < eliminated; i++)
    html += `<span class="pip ${reserveCls} pip-elim" title="Eliminada"></span>`;
  container.innerHTML = html;
}

const btnPassPartner = document.getElementById("btn-pass-partner");

function updateHUD(msg) {
  const activeTurn = !roundOver && !isDrawPhase && !waitingDrawChoice;
  elScorePlayer.textContent = matchScore.player;
  elScoreAI.textContent = matchScore.ai;
  if (elLabelAI) {
    elLabelAI.textContent = doublesMode
      ? `${getSeatShortName("ai1")} & ${getSeatShortName("ai2")}`
      : getRivalShortName();
  }
  if (doublesMode && doublesConfig) {
    renderSeatPips(elPipsPlayer, "player", 3);
    renderSeatPips(elPipsAI, "partner", 3);
    renderSeatPips(elPipsLeft, "ai1", 3);
    renderSeatPips(elPipsRight, "ai2", 3);
    if (elPipsLeftBar) elPipsLeftBar.style.display = "flex";
    if (elPipsRightBar) elPipsRightBar.style.display = "flex";
    if (pipAvatarTop) {
      pipAvatarTop.style.display = "inline-flex";
      pipAvatarTop.innerHTML = getRivalPortraitSVG(
        26,
        doublesConfig.partnerBarId,
      );
      pipAvatarTop.classList.toggle(
        "is-turn",
        activeTurn && activeSeat === "partner",
      );
    }
    if (pipAvatarLeft) {
      pipAvatarLeft.style.display = "inline-flex";
      pipAvatarLeft.innerHTML = getRivalPortraitSVG(
        26,
        doublesConfig.rival1BarId,
      );
      pipAvatarLeft.classList.toggle(
        "is-turn",
        activeTurn && activeSeat === "ai1",
      );
    }
    if (pipAvatarRight) {
      pipAvatarRight.style.display = "inline-flex";
      pipAvatarRight.innerHTML = getRivalPortraitSVG(
        26,
        doublesConfig.rival2BarId,
      );
      pipAvatarRight.classList.toggle(
        "is-turn",
        activeTurn && activeSeat === "ai2",
      );
    }
  } else {
    renderDiscPips(elPipsPlayer, "player");
    renderDiscPips(elPipsAI, "ai");
    if (elPipsLeftBar) elPipsLeftBar.style.display = "none";
    if (elPipsRightBar) elPipsRightBar.style.display = "none";
    if (pipAvatarTop) pipAvatarTop.style.display = "none";
    if (pipAvatarLeft) pipAvatarLeft.style.display = "none";
    if (pipAvatarRight) pipAvatarRight.style.display = "none";
  }
  if (boxScorePlayer)
    boxScorePlayer.classList.toggle("is-turn", activeTurn && turn === "player");
  if (boxScoreAI)
    boxScoreAI.classList.toggle("is-turn", activeTurn && turn === "ai");
  if (btnPassPartner) {
    const canPass =
      doublesMode &&
      activeTurn &&
      !isMoving &&
      turn === "player" &&
      activeSeat === "player" &&
      doublesReserves.partner > 0;
    btnPassPartner.style.display = canPass ? "inline-flex" : "none";
    if (canPass) {
      btnPassPartner.textContent = `🤝 Ceder (${getSeatShortName("partner")})`;
    }
  }
  if (activeTurn) {
    if (doublesMode) {
      elTurn.textContent =
        turn === "player"
          ? activeSeat === "partner"
            ? `Turno: ${getSeatShortName("partner")} (Claras)`
            : `Tu turno · ${doublesReserves.player} tuyas / ${doublesReserves.partner} comp.`
          : `Turno: ${getSeatShortName(activeSeat)} (Oscuras)`;
    } else {
      elTurn.textContent =
        turn === "player"
          ? "Tu turno (Claras)"
          : `Turno: ${getRivalShortName()} (Oscuras)`;
    }
  }
  if (msg) elMsg.textContent = msg;
}

/* =========================================================
   THREE-MODE POINTER CONTROLS:
   - Drag disc       -> Aim & shoot
   - Drag 3D handle  -> Slide launch position laterally
   - Drag table/bg   -> Orbit camera (plus wheel / pinch zoom)
   ========================================================= */
const raycaster = new THREE.Raycaster();
const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

function screenToTable(clientX, clientY) {
  const ndc = new THREE.Vector2(
    (clientX / window.innerWidth) * 2 - 1,
    -(clientY / window.innerHeight) * 2 + 1,
  );
  raycaster.setFromCamera(ndc, camera);
  const hit = new THREE.Vector3();
  const ok = raycaster.ray.intersectPlane(groundPlane, hit);
  return ok ? hit : null;
}

const activePointers = new Map();
let dragMode = null; // 'disc-pending' | 'aim' | 'slide' | 'obstacle' | 'orbit' | 'pinch' | null
let draggedObstacle = null;
let dragStartPx = null;
let dragCurrPx = null;
let slideOffset = 0;
let slideAngleOffset = 0;
let holdTimer = null;
let orbitStart = null;
let classicPanStart = null;
let pinchStartDist = 0;
let pinchStartZoom = 1;
// Horizontal "move your chair" camera shift: controlled manually via bottom chair slider
let camPanX = 0;
let camPanTarget = 0;
let camPanZ = 0;
let camPanZTarget = 0;
let classicCameraMode = false;
let restoreClassicAfterBasicTutorial = false;
let saved3DCam = { yaw: 0, pitch: 0.62, zoom: 1.0 };
const camPanLook = new THREE.Vector3();
let lastAimVec = { dx: 0, dz: 0, power: 0 };
let lastAimAudioZone = -1;

function getDefaultCamPose() {
  if (classicCameraMode) {
    return {
      yaw: 0,
      pitch: 1.54,
      zoom: Math.max(0.55, Math.min(1.85, camZoom || 1.38)),
    };
  }
  return { yaw: 0, pitch: 0.62, zoom: 1.0 };
}

const btnCamMode = document.getElementById("btn-cam-mode");
const chairPanTrack = document.getElementById("chair-pan-track");
const chairPanKnob = document.getElementById("chair-pan-knob");

function getChairPanMax() {
  return Math.max(2.5, HALF * 0.85);
}

function syncChairKnobUI() {
  if (!chairPanKnob || !chairPanTrack) return;
  const maxPan = getChairPanMax();
  const ratio = Math.max(-1, Math.min(1, camPanTarget / maxPan));
  chairPanKnob.style.left = `${50 + ratio * 38}%`;
  chairPanTrack.setAttribute("aria-valuenow", String(Math.round(ratio * 100)));
}

const CAM_MODE_STORAGE_KEY = "petanca3d_cam_mode_v1";

function setClassicCameraMode(enabled, { persist = true } = {}) {
  classicCameraMode = Boolean(enabled);
  if (persist) {
    try {
      localStorage.setItem(
        CAM_MODE_STORAGE_KEY,
        classicCameraMode ? "classic" : "3d",
      );
    } catch {}
  }
  document.body.classList.toggle("classic-cam-mode", classicCameraMode);
  if (btnCamMode) {
    btnCamMode.textContent = classicCameraMode ? "🔝 Clásico" : "🎥 3D";
  }
  if (classicCameraMode) {
    saved3DCam = { yaw: camYaw, pitch: camPitch, zoom: camZoom };
    camTravelTarget = {
      yaw: 0,
      pitch: 1.54,
      zoom: Math.max(1.38, Math.min(1.65, camZoom * 1.25)),
    };
    camPanTarget = 0;
    camPanZTarget = 0;
    syncChairKnobUI();
  } else {
    camTravelTarget = { ...saved3DCam };
    camPanZTarget = 0;
  }
}

try {
  if (localStorage.getItem(CAM_MODE_STORAGE_KEY) === "classic") {
    setClassicCameraMode(true);
  }
} catch {}

function restoreClassicAfterTutorial() {
  if (!restoreClassicAfterBasicTutorial) return;
  restoreClassicAfterBasicTutorial = false;
  setClassicCameraMode(true, { persist: false });
}

if (btnCamMode) {
  btnCamMode.addEventListener("click", () => {
    if (tutorialStep === 1 || tutorialStep === 2) {
      updateHUD("En este paso del tutorial la cámara se mantiene en modo 3D.");
      return;
    }
    setClassicCameraMode(!classicCameraMode);
    if (tutorialStep === 3) {
      restoreClassicAfterBasicTutorial = false;
      tutorialStep = 0;
      completeAndAdvanceTutorial(4, 900);
    }
  });
}

if (chairPanTrack) {
  let chairDragging = false;
  const updateChairFromClientX = (clientX) => {
    const rect = chairPanTrack.getBoundingClientRect();
    if (!rect.width) return;
    const norm = ((clientX - rect.left) / rect.width) * 2 - 1;
    const clamped = Math.max(-1, Math.min(1, norm));
    camPanTarget = clamped * getChairPanMax();
    syncChairKnobUI();
  };
  chairPanTrack.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    chairDragging = true;
    chairPanTrack.setPointerCapture(e.pointerId);
    updateChairFromClientX(e.clientX);
  });
  chairPanTrack.addEventListener("pointermove", (e) => {
    if (!chairDragging) return;
    e.stopPropagation();
    updateChairFromClientX(e.clientX);
  });
  const endChairDrag = (e) => {
    if (!chairDragging) return;
    chairDragging = false;
    try {
      chairPanTrack.releasePointerCapture(e.pointerId);
    } catch (_) {}
  };
  chairPanTrack.addEventListener("pointerup", endChairDrag);
  chairPanTrack.addEventListener("pointercancel", endChairDrag);
  chairPanTrack.addEventListener("dblclick", (e) => {
    e.stopPropagation();
    camPanTarget = 0;
    syncChairKnobUI();
  });
}

function computeAimFromScreenDrag() {
  if (!dragStartPx || !dragCurrPx) return { dx: 0, dz: 0, power: 0, ratio: 0 };
  const rawDx = dragStartPx.x - dragCurrPx.x;
  const rawDy = dragStartPx.y - dragCurrPx.y;
  const pullPx = Math.hypot(rawDx, rawDy);
  const minPullPx = Math.max(24, Math.min(34, window.innerHeight * 0.04));
  const maxPullPx = Math.max(
    minPullPx + 60,
    Math.min(210, window.innerHeight * 0.3),
  );
  const MIN_AIM_RATIO = 0.14;

  if (pullPx < minPullPx) return { dx: 0, dz: 0, power: 0, ratio: 0 };

  const cosA = Math.cos(camYaw);
  const sinA = Math.sin(camYaw);
  let worldDx = rawDx * cosA + rawDy * sinA;
  let worldDz = -rawDx * sinA + rawDy * cosA;
  // Double aim mode: dragging toward the table aims directly through the cursor on the table, never backward (+Z)
  const hit = activeDisc ? screenToTable(dragCurrPx.x, dragCurrPx.y) : null;
  const isForwardDrag =
    worldDz > 0 || Boolean(hit && activeDisc && hit.z < activeDisc.z - 0.15);

  let ratio;
  if (isForwardDrag && hit && activeDisc) {
    worldDx = hit.x - activeDisc.x;
    worldDz = hit.z - activeDisc.z;
    const hitLen = Math.hypot(worldDx, worldDz) || 1;
    if (worldDz > -0.05 * hitLen) {
      worldDz = -0.05 * hitLen;
    }
    const normHitLen = Math.hypot(worldDx, worldDz) || 1;
    const ux = worldDx / normHitLen;
    const uz = worldDz / normHitLen;
    let maxDist = TABLE_SIZE * 0.9;
    if (isRoundTable) {
      const b = activeDisc.x * ux + activeDisc.z * uz;
      const c =
        activeDisc.x * activeDisc.x + activeDisc.z * activeDisc.z - HALF * HALF;
      const disc = b * b - c;
      if (disc > 0) {
        maxDist = Math.min(TABLE_SIZE, Math.max(2, -b + Math.sqrt(disc)));
      }
    } else if (uz < -0.01) {
      const distToFar = (-HALF - activeDisc.z) / uz;
      const distToSide =
        Math.abs(ux) > 0.01
          ? ((ux > 0 ? HALF : -HALF) - activeDisc.x) / ux
          : Infinity;
      maxDist = Math.min(
        TABLE_SIZE * 1.1,
        Math.max(2, Math.min(distToFar, distToSide)),
      );
    }
    const t = Math.min(1, hitLen / maxDist);
    ratio = MIN_AIM_RATIO + (1 - MIN_AIM_RATIO) * Math.pow(t, 1.35);
  } else {
    if (isForwardDrag) {
      worldDx = -worldDx;
      worldDz = -worldDz;
    }
    const len = Math.hypot(worldDx, worldDz) || 1;
    if (worldDz > -0.05 * len) {
      worldDz = -0.05 * len;
    }
    if (isForwardDrag) {
      const farPt = new THREE.Vector3(
        activeDisc ? activeDisc.x : 0,
        0,
        -HALF,
      ).project(camera);
      const farY = Math.max(24, (-farPt.y * 0.5 + 0.5) * window.innerHeight);
      const forwardMaxPx = Math.max(maxPullPx * 1.75, dragStartPx.y - farY);
      const normPull = Math.max(
        0,
        (pullPx - minPullPx) / Math.max(1, forwardMaxPx - minPullPx),
      );
      const t = Math.min(1, normPull);
      ratio = MIN_AIM_RATIO + (1 - MIN_AIM_RATIO) * Math.pow(t, 1.35);
    } else {
      const normPull = Math.max(
        0,
        (pullPx - minPullPx) / Math.max(1, maxPullPx - minPullPx),
      );
      ratio = MIN_AIM_RATIO + (1 - MIN_AIM_RATIO) * Math.min(1, normPull);
    }
  }
  const normLen = Math.hypot(worldDx, worldDz) || 1;

  const MAX_POWER = 1.35;

  return {
    dx: worldDx / normLen,
    dz: worldDz / normLen,
    power: ratio * MAX_POWER,
    ratio,
  };
}

function classifyDiscDragMode(dx, dy) {
  if (!activeDisc) return Math.abs(dx) > Math.abs(dy) * 1.4 ? "slide" : "aim";
  let radX = 0;
  let radZ = 1;
  if (isRoundTable) {
    const rLen = Math.hypot(activeDisc.x, activeDisc.z);
    if (rLen > 0.05) {
      radX = activeDisc.x / rLen;
      radZ = activeDisc.z / rLen;
    }
  }
  const tanX = -radZ;
  const tanZ = radX;
  const p0 = new THREE.Vector3(activeDisc.x, 0, activeDisc.z).project(camera);
  const pOut = new THREE.Vector3(
    activeDisc.x + radX,
    0,
    activeDisc.z + radZ,
  ).project(camera);
  const pTan = new THREE.Vector3(
    activeDisc.x + tanX,
    0,
    activeDisc.z + tanZ,
  ).project(camera);
  const hw = window.innerWidth * 0.5;
  const hh = window.innerHeight * 0.5;
  const outSx = (pOut.x - p0.x) * hw;
  const outSy = -(pOut.y - p0.y) * hh;
  const tanSx = (pTan.x - p0.x) * hw;
  const tanSy = -(pTan.y - p0.y) * hh;
  const outLen = Math.hypot(outSx, outSy) || 1;
  const tanLen = Math.hypot(tanSx, tanSy) || 1;
  const radialComp = Math.abs((dx * outSx + dy * outSy) / outLen);
  const tangentComp = Math.abs((dx * tanSx + dy * tanSy) / tanLen);
  return tangentComp > radialComp * 1.35 ? "slide" : "aim";
}

function applyDiscLaunchRatio(targetRatio, { allowDrinkOverlap = false } = {}) {
  if (!activeDisc) return;
  finishDiscSpawnAnim();
  const clampedTarget = Math.max(-1, Math.min(1, targetRatio));
  discRatio = allowDrinkOverlap
    ? clampedTarget
    : clampLaunchRatioStep("player", discRatio, clampedTarget);
  const coords = getLaunchCoords("player", discRatio);
  activeDisc.x = coords.x;
  activeDisc.z = coords.z;
  activeDisc.mesh.position.x = coords.x;
  activeDisc.mesh.position.z = coords.z;
  if (advEmbedMode) {
    const pRatio = Math.round(discRatio * 100) / 100;
    if (editorStickyAim) {
      editorStickyAim.posRatio = pRatio;
    } else {
      editorStickyAim = { posRatio: pRatio, angleDeg: 0, powerPct: 65 };
    }
    if (aimGroup.visible) {
      aimGroup.position.set(activeDisc.x, 0.02, activeDisc.z);
    }
    if (window.parent && window.parent !== window) {
      window.parent.postMessage(
        { type: "adv-editor-disc-slid", posRatio: pRatio },
        "*",
      );
    }
  }
}

function setDiscLateralX(worldX, opts = {}) {
  if (!activeDisc) return;
  let targetRatio = 0;
  if (isRoundTable) {
    const limit = Math.sin(ROUND_LAUNCH_SPREAD) * PLAY_HALF;
    const clamped = Math.max(-limit, Math.min(limit, worldX));
    targetRatio =
      Math.asin(Math.max(-1, Math.min(1, clamped / PLAY_HALF))) /
      ROUND_LAUNCH_SPREAD;
  } else {
    const limit = HALF_X - DISC_R - 0.03;
    const clamped = Math.max(-limit, Math.min(limit, worldX));
    targetRatio = clamped / limit;
  }
  applyDiscLaunchRatio(targetRatio, opts);
}

renderer.domElement.addEventListener("pointerdown", (e) => {
  activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  renderer.domElement.setPointerCapture(e.pointerId);

  if (activePointers.size === 2) {
    if (holdTimer) {
      clearTimeout(holdTimer);
      holdTimer = null;
    }
    const pts = Array.from(activePointers.values());
    pinchStartDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    pinchStartZoom = camZoom;
    dragMode = "pinch";
    aimGroup.visible = false;
    return;
  }

  if (tutorialAwaitingAck || rivalDialogOpen) return;
  const canPlay =
    !roundOver &&
    !isMoving &&
    !waitingDrawChoice &&
    turn === "player" &&
    activeSeat === "player" &&
    activeDisc;

  if (canPlay) {
    const ndc = new THREE.Vector2(
      (e.clientX / window.innerWidth) * 2 - 1,
      -(e.clientY / window.innerHeight) * 2 + 1,
    );
    raycaster.setFromCamera(ndc, camera);

    // Direct hit on the player's ready disc
    const discHits = raycaster.intersectObject(activeDisc.mesh, false);
    const hit = screenToTable(e.clientX, e.clientY);
    const discDist = hit
      ? Math.hypot(hit.x - activeDisc.x, hit.z - activeDisc.z)
      : Infinity;
    if (discHits.length > 0 || discDist <= DISC_R * 1.35) {
      if (tutorialStep === 1) {
        activePointers.delete(e.pointerId);
        showTutorialReminder(
          "¡Aún no puedes tocar ni lanzar la ficha! Primero <strong>mueve la cámara</strong> arrastrando sobre la mesa o el fondo.",
        );
        return;
      }
      if (tutorialStep === 2) {
        activePointers.delete(e.pointerId);
        showTutorialReminder(
          "¡Aún no toca tocar la ficha! Primero prueba a <strong>hacer zoom</strong> con la rueda del ratón o pellizcando la pantalla.",
        );
        return;
      }
      if (tutorialStep === 3) {
        activePointers.delete(e.pointerId);
        showTutorialReminder(
          "¡Aún no toca tocar la ficha! Primero pulsa <strong>🎥 3D / 🔝 Clásico</strong> arriba para probar el cambio de vista.",
        );
        return;
      }
      if (tutorialHand) tutorialHand.style.display = "none";
      finishDiscSpawnAnim();
      if (tutorialStep === 4) {
        dragMode = "slide";
        dragStartPx = { x: e.clientX, y: e.clientY };
        slideOffset = hit ? activeDisc.x - hit.x : 0;
        elMsg.textContent = "Modo mover ficha: desliza lateralmente y suelta.";
        return;
      }
      dragMode = tutorialStep === 5 ? "aim" : "disc-pending";
      dragStartPx = { x: e.clientX, y: e.clientY };
      dragCurrPx = { x: e.clientX, y: e.clientY };
      slideOffset = hit ? activeDisc.x - hit.x : 0;
      slideAngleOffset =
        hit && isRoundTable
          ? Math.atan2(activeDisc.x, activeDisc.z) - Math.atan2(hit.x, hit.z)
          : 0;
      lastAimVec = { dx: 0, dz: 0, power: 0, ratio: 0 };
      if (holdTimer) clearTimeout(holdTimer);
      if (tutorialStep !== 5) {
        holdTimer = setTimeout(() => {
          holdTimer = null;
          if (dragMode === "disc-pending" && activeDisc) {
            dragMode = "slide";
            elMsg.textContent =
              "Modo mover ficha: desliza lateralmente y suelta.";
          }
        }, 380);
      }
      return;
    }

    // Dragging only the player's own drink along the player's edge during player's turn
    if (obstacleEnabled && !tutorialStep && hit && playerCoffeeGroup.visible) {
      if (
        Math.hypot(hit.x - playerObstaclePos.x, hit.z - playerObstaclePos.z) <=
        playerObstacleR * 1.15
      ) {
        dragMode = "obstacle";
        draggedObstacle = {
          key: "player",
          pos: playerObstaclePos,
          group: playerCoffeeGroup,
          r: playerObstacleR,
          startX: playerObstaclePos.x,
          startZ: playerObstaclePos.z,
        };
        playerCoffeeGroup.position.y = 0.08;
        // Any growing ring under the lifted drink starts evaporating (or disappears if barely formed)
        wetRings = wetRings.filter((w) => {
          if (
            w.state === "growing" &&
            Math.hypot(w.x - playerObstaclePos.x, w.z - playerObstaclePos.z) <
              0.35
          ) {
            if (w.strength < 0.1) {
              scene.remove(w.mesh);
              return false;
            }
            w.state = "fading";
          }
          return true;
        });
        elMsg.textContent =
          "Mueve tu consumición por el borde de tu línea de tiro y suelta.";
        return;
      }
    }
  }

  // Otherwise: orbit the 3D camera, or pan the table in classic top-down mode
  if (classicCameraMode) {
    camTravelTarget = null;
    dragMode = "classic-pan";
    classicPanStart = {
      x: e.clientX,
      y: e.clientY,
      panX: camPanTarget,
      panZ: camPanZTarget,
    };
    if (tutorialHand) tutorialHand.style.display = "none";
    return;
  }
  camTravelTarget = null;
  dragMode = "orbit";
  orbitStart = { x: e.clientX, y: e.clientY, yaw: camYaw, pitch: camPitch };
  if (tutorialHand) tutorialHand.style.display = "none";
});

renderer.domElement.addEventListener("pointermove", (e) => {
  if (!activePointers.has(e.pointerId)) return;
  activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

  if (dragMode === "pinch" && activePointers.size >= 2) {
    const pts = Array.from(activePointers.values());
    const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    if (pinchStartDist > 10) {
      const nextZoom = Math.max(
        0.55,
        Math.min(1.85, pinchStartZoom * (pinchStartDist / dist)),
      );
      if (tutorialStep === 2 && Math.abs(nextZoom - camZoom) > 0.01) {
        tutorialZoomed = true;
      }
      camZoom = nextZoom;
    }
    return;
  }

  if (dragMode === "disc-pending" && activeDisc) {
    const dx = e.clientX - dragStartPx.x;
    const dy = e.clientY - dragStartPx.y;
    if (Math.hypot(dx, dy) >= 12) {
      if (holdTimer) {
        clearTimeout(holdTimer);
        holdTimer = null;
      }
      dragMode = classifyDiscDragMode(dx, dy);
    } else {
      return;
    }
  }

  if (dragMode === "aim" && activeDisc) {
    dragCurrPx = { x: e.clientX, y: e.clientY };
    lastAimVec = computeAimFromScreenDrag();

    if (lastAimVec.power > 0.02) {
      const aimZone = getShotPowerBand(lastAimVec.ratio);
      if (aimZone !== lastAimAudioZone) {
        lastAimAudioZone = aimZone;
        playAimZoneTick(aimZone);
      }
      const assistLevel = getAimAssistLevel();
      const maxDashLen = assistLevel === "short" ? 3.0 : 4.2;
      const len = 0.65 + lastAimVec.ratio * maxDashLen;
      aimGroup.visible = true;
      aimGroup.position.set(activeDisc.x, 0.02, activeDisc.z);
      aimGroup.rotation.y = Math.atan2(-lastAimVec.dx, -lastAimVec.dz);

      // Hue shifts smoothly from green (0.30, soft) -> amber (0.12, medium) -> red (0.0, max power)
      const hue = 0.3 * (1 - lastAimVec.ratio);
      updateAimDashesVisual(len, hue, lastAimVec.ratio, true);
      updateTrajectoryPreview(
        activeDisc.x,
        activeDisc.z,
        lastAimVec.dx,
        lastAimVec.dz,
        lastAimVec.power,
        assistLevel,
      );
    } else {
      lastAimAudioZone = -1;
      aimGroup.visible = false;
      trajGroup.visible = false;
    }
  } else if (dragMode === "slide" && activeDisc) {
    if (tutorialStep === 4 && dragStartPx) {
      const dx = e.clientX - dragStartPx.x;
      const dy = e.clientY - dragStartPx.y;
      if (Math.abs(dy) > Math.abs(dx) * 1.5 && Math.hypot(dx, dy) > 22) {
        dragMode = null;
        activePointers.delete(e.pointerId);
        tutorialMovedDisc = false;
        setDiscLateralX(0);
        showTutorialReminder(
          "¡Todavía no toca lanzar! Primero <strong>desliza la ficha lateralmente</strong> por la línea de saque.",
        );
        return;
      }
    }
    const hit = screenToTable(e.clientX, e.clientY);
    if (hit) {
      if (isRoundTable) {
        const targetRatio =
          (Math.atan2(hit.x, hit.z) + slideAngleOffset) / ROUND_LAUNCH_SPREAD;
        applyDiscLaunchRatio(targetRatio, { allowDrinkOverlap: true });
      } else {
        setDiscLateralX(hit.x + slideOffset, { allowDrinkOverlap: true });
      }
      if (tutorialStep === 4 && activeDisc) {
        const inside =
          Math.abs(activeDisc.x - tutorialSlideTargetX) <= DISC_R * 1.15;
        tutorialMovedDisc = inside;
        const col = inside ? 0x64d98a : 0xf4c542;
        tutorialTargetRingMat.color.setHex(col);
        tutorialTargetFillMat.color.setHex(col);
      }
    }
  } else if (dragMode === "obstacle" && draggedObstacle) {
    const hit = screenToTable(e.clientX, e.clientY);
    if (hit) {
      const r = draggedObstacle.r;
      const edgeMaxX = HALF_X - r - 0.18;
      const edgeMaxZ = HALF_Z - r - 0.18;
      let nx = hit.x;
      let nz = edgeMaxZ;
      if (isRoundTable) {
        const margin = currentBar === "poriol" ? 0.05 : 0.08;
        const edgeMax = HALF - r - margin;
        const ang = Math.max(
          0.14,
          Math.min(Math.PI - 0.14, Math.atan2(Math.max(0.05, hit.z), hit.x)),
        );
        nx = Math.cos(ang) * edgeMax;
        nz = Math.sin(ang) * edgeMax;
      } else {
        nx = Math.max(-edgeMaxX, Math.min(edgeMaxX, hit.x));
        nz = edgeMaxZ;
      }
      const hitsDisc = discs.some(
        (d) => Math.hypot(nx - d.x, nz - d.z) < r + d.r + 0.08,
      );
      const hitsActive =
        activeDisc &&
        Math.hypot(nx - activeDisc.x, nz - activeDisc.z) <
          r + activeDisc.r + 0.08;
      if (!hitsDisc && !hitsActive) {
        draggedObstacle.pos.x = nx;
        draggedObstacle.pos.z = nz;
        draggedObstacle.group.position.set(nx, 0.08, nz);
      }
    }
  } else if (dragMode === "classic-pan" && classicPanStart) {
    const dx = e.clientX - classicPanStart.x;
    const dy = e.clientY - classicPanStart.y;
    const sizeScale = TABLE_SIZE / 10;
    const aspectFactor =
      camera.aspect < 1 ? 1.12 / Math.max(0.5, camera.aspect) : 1.0;
    const baseDist = 11.6 * sizeScale * aspectFactor * camZoom;
    const viewH = Math.max(
      300,
      renderer.domElement.clientHeight || window.innerHeight || 600,
    );
    const worldPerPx = (0.77 * baseDist) / viewH;
    const maxPanX = Math.max(2.5, HALF * 0.95);
    const maxPanZ = Math.max(2.5, HALF * 0.95);
    camPanTarget = Math.max(
      -maxPanX,
      Math.min(maxPanX, classicPanStart.panX - dx * worldPerPx),
    );
    camPanZTarget = Math.max(
      -maxPanZ,
      Math.min(maxPanZ, classicPanStart.panZ - dy * worldPerPx),
    );
  } else if (dragMode === "orbit" && orbitStart) {
    const dx = e.clientX - orbitStart.x;
    const dy = e.clientY - orbitStart.y;
    camYaw = Math.max(-0.95, Math.min(0.95, orbitStart.yaw - dx * 0.0065));
    camPitch = Math.max(0.26, Math.min(0.92, orbitStart.pitch + dy * 0.0055));
    if (tutorialStep === 1 && Math.hypot(dx, dy) > 20) {
      tutorialOrbited = true;
    }
  }
});

function endPointer(e) {
  activePointers.delete(e.pointerId);
  if (holdTimer) {
    clearTimeout(holdTimer);
    holdTimer = null;
  }

  if (dragMode === "slide" && activeDisc) {
    if (isLaunchPosBlockedByDrinks(activeDisc.x, activeDisc.z)) {
      const safeRatio = findSafeLaunchRatio("player", discRatio);
      applyDiscLaunchRatio(safeRatio, { allowDrinkOverlap: false });
      elMsg.textContent = "Ficha ajustada junto a la bebida.";
    } else {
      activeDisc.mesh.position.y = DISC_H / 2;
    }
    playDiscPlaceSound();
  }

  if (dragMode === "aim" && activeDisc) {
    aimGroup.visible = false;
    trajGroup.visible = false;
    lastAimAudioZone = -1;
    if (lastAimVec.power > 0.05) {
      activeDisc.vx = lastAimVec.dx * lastAimVec.power;
      activeDisc.vz = lastAimVec.dz * lastAimVec.power;
      playFlickShotSound(lastAimVec.ratio);
      clearTieGuide3D();
      const shotSpeed = Math.hypot(activeDisc.vx, activeDisc.vz) || 0.001;
      const shotDist = 3.0;
      lastRecordedPlayerShot = {
        enabled: true,
        endRatio: Math.round(discRatio * 100) / 100,
        midRatio: Math.round(discRatio * 0.45 * 100) / 100,
        targetX:
          Math.round(
            (activeDisc.x + (activeDisc.vx / shotSpeed) * shotDist) * 100,
          ) / 100,
        targetZ:
          Math.round(
            (activeDisc.z + (activeDisc.vz / shotSpeed) * shotDist) * 100,
          ) / 100,
        speedScale:
          Math.round(
            (shotSpeed / speedForDistance(shotDist, FRICTION, 1)) * 100,
          ) / 100,
      };
      lastShooter = "player";
      discs.push(activeDisc);
      activeDisc = null;

      if (isDrawPhase) {
        const boliche = discs.find((d) => d.type === "boliche");
        const aiDraws = discs.filter(
          (d) => d !== boliche && d.vx === 0 && d.vz === 0,
        );
        if (boliche) {
          for (const ad of aiDraws) {
            const tx = boliche.x + (Math.random() - 0.5) * 0.7;
            const tz = boliche.z + (Math.random() - 0.5) * 0.7;
            const dx = tx - ad.x;
            const dz = tz - ad.z;
            const dist = Math.hypot(dx, dz) || 1;
            const v0 = speedForDistance(dist, FRICTION, 1);
            ad.vx = (dx / dist) * v0;
            ad.vz = (dz / dist) * v0;
          }
        }
        isMoving = true;
        updateHUD("¡Lanzamiento simultáneo del sorteo!");
      } else {
        reserve.player -= 1;
        if (doublesMode) {
          doublesReserves.player = Math.max(0, doublesReserves.player - 1);
        }
        isMoving = true;
        updateHUD("Lanzamiento...");
      }
    }
  }

  if (dragMode === "orbit" && tutorialStep === 1 && tutorialOrbited) {
    tutorialOrbited = false;
    tutorialStep = 0;
    completeAndAdvanceTutorial(2, 850);
  }
  if (dragMode === "pinch" && tutorialStep === 2 && tutorialZoomed) {
    tutorialZoomed = false;
    tutorialStep = 0;
    completeAndAdvanceTutorial(3, 850);
  }
  if (dragMode === "slide" && tutorialStep === 4) {
    if (tutorialMovedDisc) {
      tutorialMovedDisc = false;
      tutorialStep = 0;
      tutorialTargetGroup.visible = false;
      completeAndAdvanceTutorial(5, 850);
    } else {
      elMsg.textContent =
        "¡Casi! Coloca la ficha justo dentro del círculo amarillo objetivo.";
    }
  }

  if (dragMode === "obstacle" && draggedObstacle) {
    draggedObstacle.group.position.y = 0;
    playDrinkPlaceSound(
      draggedObstacle.group === playerCoffeeGroup
        ? playerObstacleType
        : rivalObstacleType,
    );
    if (activeStoryStake && isColdDrink(activeStoryStake.item)) {
      spawnWetRing(
        draggedObstacle.pos.x,
        draggedObstacle.pos.z,
        draggedObstacle.r,
        0,
        "growing",
        isCoffeeRingDrink(activeStoryStake.item) ? "coffee" : "water",
      );
    }
    draggedObstacle = null;
  }

  if (activePointers.size === 0) {
    dragMode = null;
    orbitStart = null;
    updateTutorialHand();
  }
}

renderer.domElement.addEventListener("pointerup", endPointer);
renderer.domElement.addEventListener("pointercancel", endPointer);

renderer.domElement.addEventListener(
  "wheel",
  (e) => {
    e.preventDefault();
    if (tutorialAwaitingAck || rivalDialogOpen) return;
    camZoom = Math.max(0.55, Math.min(1.85, camZoom + e.deltaY * 0.0008));
    if (tutorialStep === 2 && Math.abs(e.deltaY) > 0) {
      if (tutorialWheelTimer) clearTimeout(tutorialWheelTimer);
      tutorialWheelTimer = setTimeout(() => {
        tutorialWheelTimer = null;
        if (tutorialStep === 2) {
          tutorialStep = 0;
          completeAndAdvanceTutorial(3, 850);
        }
      }, 420);
    }
  },
  { passive: false },
);

window.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = true;
  if (e.key === "ArrowRight" || e.key === "d" || e.key === "D")
    keys.right = true;
});
window.addEventListener("keyup", (e) => {
  if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A")
    keys.left = false;
  if (e.key === "ArrowRight" || e.key === "d" || e.key === "D")
    keys.right = false;
});

if (btnRestartMatch) btnRestartMatch.addEventListener("click", startMatch);

if (selectWinScore) {
  selectWinScore.addEventListener("change", () => {
    WIN_SCORE = Number(selectWinScore.value) || 11;
    elMsg.textContent = `Puntuación objetivo cambiada a ${WIN_SCORE} ${WIN_SCORE === 1 ? "punto" : "puntos"}.`;
  });
}
if (btnDevOneDisc) {
  btnDevOneDisc.addEventListener("click", () => {
    devOneDiscMode = !devOneDiscMode;
    btnDevOneDisc.textContent = devOneDiscMode ? "🟠 1 ficha" : "⚪ 6 fichas";
    btnDevOneDisc.style.background = devOneDiscMode
      ? "rgba(244, 197, 66, 0.25)"
      : "";
    btnDevOneDisc.style.borderColor = devOneDiscMode
      ? "rgba(244, 197, 66, 0.65)"
      : "";
    if (
      devOneDiscMode &&
      !isDrawPhase &&
      !roundOver &&
      !tutorialStep &&
      !inAdvancedTutorial
    ) {
      reserve.player = Math.min(reserve.player, 1);
      reserve.ai = Math.min(reserve.ai, 1);
      doublesReserves.player = Math.min(doublesReserves.player, 1);
      doublesReserves.partner = Math.min(doublesReserves.partner, 1);
      doublesReserves.ai1 = Math.min(doublesReserves.ai1, 1);
      doublesReserves.ai2 = Math.min(doublesReserves.ai2, 1);
    }
    updateHUD(
      devOneDiscMode
        ? "Modo Dev: rondas de 1 sola ficha activado."
        : "Modo Dev: rondas normales de 6 fichas.",
    );
  });
}

btnBarMenu.addEventListener("click", (e) => {
  e.stopPropagation();
  const isOpen = barDropdown.classList.toggle("open");
  btnBarMenu.setAttribute("aria-expanded", String(isOpen));
});

let pendingBarStyle = null;

function isMatchInProgress() {
  if (matchScore.player > 0 || matchScore.ai > 0) return true;
  if (reserve.player < 6 || reserve.ai < 6) return true;
  if (!isDrawPhase && !roundOver) return true;
  // In draw phase, check if a throw is already moving or finished
  const pDraw = discs.find((d) => d.type === "player");
  if (isDrawPhase && (isMoving || pDraw)) return true;
  return false;
}

function applyBarSelection(style, keepDoubles = false, options = {}) {
  const force = Boolean(options && options.force);
  const safeStyle = BAR_CONFIGS[style] ? style : "girasol";
  if (
    !force &&
    !storyProgress.unlockedBars.includes(safeStyle) &&
    !isDevMode()
  ) {
    return;
  }
  document.querySelectorAll("[data-bar]").forEach((b) => {
    b.classList.toggle("active", b.dataset.bar === safeStyle);
  });
  try {
    setBarStyle(safeStyle);
  } catch (err) {
    console.error("Error applying bar style:", safeStyle, err);
  }
  startMatch(keepDoubles);
}

function handleMatchEnd(winner) {
  if (!isStoryMode || !activeStoryStake) {
    const rId = getRivalBarId();
    const rName = getRivalName();
    const won = winner === "player";
    const emo = won
      ? rId === "noupinet"
        ? "enfadado"
        : getCharacterIdForBar(rId) === "nico"
          ? "triste"
          : "sorprendido"
      : "celebrar";
    if (matchEndDialogTimer) clearTimeout(matchEndDialogTimer);
    matchEndDialogTimer = setTimeout(() => {
      matchEndDialogTimer = null;
      showRivalDialog({
        barId: rId,
        badge: customMatchConfig
          ? `🎲 Modo Libre · ${rName}`
          : `🎲 Práctica · ${rName}`,
        title: won
          ? "🏆 ¡Has ganado la partida!"
          : `Partida para ${getRivalShortName()}`,
        html: won
          ? `Resultado final: <strong>${matchScore.player} – ${matchScore.ai}</strong>. ¡Buena partida!`
          : `Resultado final: <strong>${matchScore.player} – ${matchScore.ai}</strong>. ¿Echamos la revancha?`,
        emotion: emo,
        buttons: [
          {
            label: "🔄 Nueva partida",
            primary: true,
            onClick: () => resetMatch(),
          },
          {
            label: "🗺️ Volver al mapa",
            primary: false,
            onClick: () => openStoryMap(),
          },
        ],
      });
    }, 850);
    return;
  }
  const { barId, item, rivalItem } = activeStoryStake;
  const barInfo = STORY_BARS[barId];
  const totalRound = Number((item.price + rivalItem.price).toFixed(2));
  let unlockedNext = null;
  let recommendedNext = null;

  storyProgress.playedToday = true;
  storyProgress.timeMin = Math.min(
    23 * 60 + 30,
    (storyProgress.timeMin || 570) + 90,
  );
  if (!storyProgress.stats || typeof storyProgress.stats !== "object") {
    storyProgress.stats = {
      wins: 0,
      losses: 0,
      partnerPicks: {},
      barPlays: {},
      drinks: {},
    };
  }
  const st = storyProgress.stats;
  st.barPlays[barId] = (st.barPlays[barId] || 0) + 1;
  if (item && item.id) {
    st.drinks[item.id] = (st.drinks[item.id] || 0) + 1;
  }
  if (doublesMode && doublesConfig && doublesConfig.partnerBarId) {
    const pId = doublesConfig.partnerBarId;
    st.partnerPicks[pId] = (st.partnerPicks[pId] || 0) + 1;
  }
  if (winner === "player") {
    st.wins = (st.wins || 0) + 1;
  } else {
    st.losses = (st.losses || 0) + 1;
  }

  let rivalQuote = "";
  if (winner === "player") {
    playSuccessChime(true);
    const friendBonus = getFriendshipState(barId).cls === "friend" ? 0.3 : 0;
    const tip = Math.max(
      0.5,
      Number((totalRound * 0.25 + friendBonus).toFixed(2)),
    );
    storyProgress.tabSaved += totalRound;
    storyProgress.wallet = Number((storyProgress.wallet + tip).toFixed(2));
    const firstTimeBeatingBar = !storyProgress.beatenBars.includes(barId);
    if (firstTimeBeatingBar) {
      storyProgress.beatenBars.push(barId);
    }
    const unlockedCosmetics = firstTimeBeatingBar
      ? getUnlockedAvatarItemsForBar(barId)
      : [];
    if (activeStoryStake && activeStoryStake.item && activeStoryStake.item.id) {
      markMenuItemCompleted(barId, activeStoryStake.item.id);
    }
    const doneCh = getCompletedChallenges();
    if (activeStoryChallengeId && !doneCh.includes(activeStoryChallengeId)) {
      doneCh.push(activeStoryChallengeId);
    }
    if (!doublesMode) {
      const ch1v1 = STORY_CHALLENGES.find(
        (c) => c.mode === "1v1" && c.barId === barId,
      );
      if (ch1v1 && !doneCh.includes(ch1v1.id)) doneCh.push(ch1v1.id);
    }
    // Unlock bars for any newly unlocked challenges (1v1 or 2v2)
    for (const ch of STORY_CHALLENGES) {
      if (
        !doneCh.includes(ch.id) &&
        ch.requires.every((req) => doneCh.includes(req))
      ) {
        if (!storyProgress.unlockedBars.includes(ch.barId)) {
          storyProgress.unlockedBars.push(ch.barId);
        }
        discoverPlace(ch.barId);
      }
    }
    const idx = STORY_ORDER.indexOf(barId);
    if (idx >= 0 && idx + 1 < STORY_ORDER.length) {
      const nextId = STORY_ORDER[idx + 1];
      if (!storyProgress.unlockedBars.includes(nextId)) {
        storyProgress.unlockedBars.push(nextId);
        unlockedNext = nextId;
      }
      if (discoverPlace(nextId)) recommendedNext = nextId;
    }
    // Also recommend an undiscovered landmark or side bar on victory
    const extraRecs = {
      girasol: "plaza",
      raco: "poriol",
      bendito: "playasangabriel",
      noupinet: "playa",
    };
    const extraId = extraRecs[barId];
    let recommendedExtra = null;
    if (extraId) {
      if (
        STORY_BARS[extraId] &&
        !storyProgress.unlockedBars.includes(extraId)
      ) {
        storyProgress.unlockedBars.push(extraId);
      }
      if (discoverPlace(extraId)) {
        recommendedExtra = extraId;
      }
    }

    const recIds = [recommendedNext, recommendedExtra].filter(Boolean);
    const recNames = recIds
      .map((id) =>
        STORY_BARS[id] ? STORY_BARS[id].name : LANDMARK_COORDS[id]?.label,
      )
      .filter(Boolean);
    const recLine = recNames.length
      ? ` Por cierto, tendrías que pasarte por <strong>${recNames.join("</strong> y <strong>")}</strong>.`
      : "";

    const cosmeticLine = unlockedCosmetics.length
      ? ` Además, ya tienes disponible ${unlockedCosmetics.length === 1 ? "un nuevo detalle" : "nuevos detalles"} para tu avatar: <strong>${unlockedCosmetics.join("</strong>, <strong>")}</strong>.`
      : "";
    const cosmeticHtml = unlockedCosmetics.length
      ? `<br>🎨 <strong>¡Personalización desbloqueada!</strong> Ya disponible en tu avatar: <strong>${unlockedCosmetics.join(", ")}</strong>.`
      : "";

    if (barId === "noupinet") {
      rivalQuote =
        "¡TOCOTÓ! ¡Me has derrotado en mi propia mesa, qué partidaza! Si ya dominas el digital… <strong>el siguiente paso es conseguir el juego físico</strong> de Petanca de Mesa para echarlas en la terraza de verdad. ¡Y ojo, aún quedan locales por el barrio!" +
        recLine +
        cosmeticLine;
      storyResultTitle.textContent = "🏆 ¡Campeón de San Gabriel!";
      storyResultText.innerHTML =
        `¡Has derrotado a <strong>Sercongo</strong> en ${barInfo.name}! (${barInfo.rival} paga la ronda: <strong>${formatEur(totalRound)}</strong> + propina <strong>+${formatEur(tip)}</strong>).` +
        `<br><br>🪵 <strong>¿El siguiente paso?</strong> Hazte con el <strong>juego físico de Petanca de Mesa</strong> para jugar sobre mesas reales.` +
        `<br>🎨 <strong>¡Nuevo modo desbloqueado!</strong> Ya tienes disponible el <strong>Modo Libre</strong> en el mapa para elegir rival, mesa y dificultad.` +
        cosmeticHtml;
    } else {
      const charId = getCharacterIdForBar(barId);
      rivalQuote =
        (charId === "nico"
          ? "Madre mía… me has dado un repaso. Bueno, invito yo y quédate las vueltas."
          : charId === "valeria"
            ? "Bravo, querido… has domado la mesa más rápida del barrio con una delicadeza exquisita. Quédate el cambio."
            : charId === "maribel"
              ? "¡Olé tú, cielo! Ni en mis pódcasts de misterio hay un giro tan bueno. Toma una propinilla por la partida."
              : charId === "lorena"
                ? "¡Hostia, qué repaso me has metido! Toma la propina y págate algo frío."
                : charId === "guille"
                  ? "Qué buena partida, de verdad. Invito yo y quédate las vueltas, te las has ganado."
                  : charId === "kai"
                    ? "¡Menudo tubo me has colado, colega! Toma unas monedas del chiringuito, te las has ganado."
                    : "Me has dejado tieso, tronco. Eso merece aparecer en un fanzine madrileño. Invito yo y quédate las vueltas.") +
        recLine +
        cosmeticLine;
      storyResultTitle.textContent = `🏆 ¡Victoria en ${barInfo.name}!`;
      storyResultText.innerHTML =
        `${barInfo.rival} paga la ronda completa: tú (<strong>${item.label}</strong>) + él (<strong>${rivalItem.label}</strong>) = <strong>${formatEur(totalRound)}</strong>, y te deja <strong>+${formatEur(tip)} de propina</strong>.` +
        `<br><br>📅 <strong>Día ${storyProgress.day}</strong> · 🕒 ${formatGameTime(storyProgress.timeMin)} · Cartera: <strong>${formatEur(storyProgress.wallet)}</strong>.` +
        (unlockedNext
          ? `<br>🔓 <strong>¡Nuevo bar desbloqueado en San Gabriel: ${BAR_CONFIGS[unlockedNext].label}!</strong>`
          : "") +
        cosmeticHtml;
    }
  } else {
    storyProgress.wallet = Math.max(
      0,
      Number((storyProgress.wallet - totalRound).toFixed(2)),
    );
    storyProgress.tabPaid += totalRound;
    const charId = getCharacterIdForBar(barId);
    rivalQuote =
      charId === "nico"
        ? "¡¿He ganado?! Es decir… ¡claro que he ganado, todo calculado al milímetro! (Por favor no te enfades)."
        : charId === "valeria"
          ? "La sutileza siempre se impone sobre el césped de El Bendito, querido. Acepto tu invitación con mucho gusto."
          : charId === "maribel"
            ? "¡Ay, pues te gané mientras remataba el tapete! Gracias por la ronda, cielo."
            : charId === "lorena"
              ? "¡Jajaja, te ha faltado chicha, guapo! Gracias por el tercio."
              : charId === "guille"
                ? "Buena partida, estuviste ahí hasta el final. Gracias por la ronda."
                : charId === "kai"
                  ? "¡Buena remada, colega, pero esta ola era mía! Gracias por la ronda."
                  : "Victoria pura de manual pulp, chaval. Como en un relato olvidado de los años cincuenta. Gracias por la ronda.";
    storyResultTitle.textContent = `🧾 Derrota en ${barInfo.name}`;
    storyResultText.innerHTML =
      `Pagas la ronda completa: tú (<strong>${item.label}</strong>) + ${barInfo.rival} (<strong>${rivalItem.label}</strong>) = <strong>-${formatEur(totalRound)}</strong>.` +
      `<br><br>📅 <strong>Día ${storyProgress.day}</strong> · 🕒 ${formatGameTime(storyProgress.timeMin)} · Cartera: <strong>${formatEur(storyProgress.wallet)}</strong>.` +
      ` <span style="color:#aeb7c2;">(Si te quedas sin saldo para otra ronda, podrás pasar al día siguiente desde el mapa).</span>`;
  }

  if (btnResultMap && btnResultRematch) {
    const wonGoal = winner === "player";
    btnResultMap.style.background = wonGoal ? "var(--boliche)" : "";
    btnResultMap.style.order = wonGoal ? "2" : "1";
    btnResultRematch.style.background = wonGoal ? "" : "var(--boliche)";
    btnResultRematch.style.order = wonGoal ? "1" : "2";
  }

  if (
    winner === "player" &&
    isStoryCampaignCompleted() &&
    !storyProgress.seenFinaleCelebration
  ) {
    pendingStoryFinaleCelebration = true;
  }

  saveStoryProgress();
  refreshStoryUI();
  const activeCh =
    (activeStoryChallengeId &&
      STORY_CHALLENGES.find((c) => c.id === activeStoryChallengeId)) ||
    STORY_CHALLENGES.find(
      (c) => c.barId === barId && c.mode === (doublesMode ? "2v2" : "1v1"),
    );

  const outroDlg =
    winner === "player" ? activeCh?.outroWinDialog : activeCh?.outroLoseDialog;
  const dialogHtml = outroDlg ? outroDlg.text : rivalQuote;
  const dialogTitle = outroDlg
    ? outroDlg.title
    : winner === "player"
      ? "¡Has ganado la partida!"
      : `${getRivalShortName()} gana la partida`;
  const matchEmotion =
    outroDlg?.emotion ||
    (winner === "player"
      ? barId === "noupinet"
        ? "enfadado"
        : getCharacterIdForBar(barId) === "nico"
          ? "triste"
          : "sorprendido"
      : "celebrar");
  if (matchEndDialogTimer) clearTimeout(matchEndDialogTimer);
  matchEndDialogTimer = setTimeout(() => {
    matchEndDialogTimer = null;
    showRivalDialog({
      barId,
      badge: `💬 ${barInfo.rival}`,
      title: dialogTitle,
      html: dialogHtml,
      emotion: matchEmotion,
      buttons: [
        {
          label: "Ver resumen de partida",
          primary: true,
          onClick: () => storyResultModal.classList.add("open"),
        },
      ],
    });
  }, 900);
}

function openNpcMapDialog(barId) {
  const bar = STORY_BARS[barId];
  if (!bar) return;
  const unlocked =
    !isBarComingSoonBlocked(bar) &&
    (storyProgress.unlockedBars.includes(barId) || isDevMode());
  const tactic = getTacticalProfileMeta(barId);
  const cartaProg = getCartaCompletionSummary(barId);
  const talkedToday = hasTalkedTodayWith(barId);
  const friendBadge = getFriendshipBadgeHtml(barId);
  const greetings = {
    nico: "¡Ey, {player}! Qué alegría verte por el barrio.",
    curtis: "¡Hombre, {player}! Dando una vuelta para despejar la mente, ¿eh?",
    guille: "Buenas, {player}. Qué buen día hace hoy por San Gabriel.",
    maribel: "¡Hola, cielo! Qué casualidad encontrarnos por aquí.",
    lorena: "¡Qué pasa, {player}! Pilla sitio cuando quieras echar unas fichas.",
    valeria: "Qué agradable coincidencia, {player}. Siempre es un placer saludarte.",
    noupinet: "¡{player}! Te veo en forma, ¿listo para otra ronda?",
    playasangabriel: "¡Aloha, {player}! Buena brisa trae hoy el barrio.",
  };
  const charId = getCharacterIdForBar(barId);
  const charKey = getRivalQuipKey(barId);
  const greeting =
    greetings[charId] || greetings[charKey] || bar.quip || "¡Buenas, {player}!";
  const buttons = [];
  if (!talkedToday) {
    buttons.push({
      label: "💬 Charlar",
      primary: true,
      onClick: () => startNpcConversation(barId),
    });
  }
  if (unlocked) {
    buttons.push({
      label: `📍 Ir a ${bar.name}`,
      primary: talkedToday,
      onClick: () => selectMapBar(barId, true),
    });
  }
  buttons.push({ label: "Cerrar", primary: false });
  showRivalDialog({
    barId,
    badge: `${bar.icon} ${bar.rival}`,
    title: bar.rival,
    emotion: getFriendshipState(barId).cls === "friend" ? "alegre" : "reposo",
    html:
      `<div style="margin-bottom:6px;">«${greeting}»</div>` +
      `<div style="padding-top:8px; border-top:1px solid rgba(255,255,255,0.12); font-size:0.8rem; line-height:1.45;">` +
      `<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:4px;">${getMasteryBadgeHtml(barId)} ${friendBadge} <span style="color:#aeb7c2;">Carta: ${cartaProg.doneCount}/${cartaProg.totalCount}</span></div>` +
      `<div>🎯 <strong>Táctica:</strong> ${tactic.label}${tactic.tacticDesc ? ` — <span style="color:#c8d3df;">${tactic.tacticDesc}</span>` : ""}</div>` +
      (talkedToday
        ? `<div style="margin-top:4px; color:#94a3b8; font-size:0.75rem;">💬 Ya charlaste hoy con ${bar.rival}.</div>`
        : "") +
      `</div>`,
    buttons,
  });
}

function startNpcConversation(barId) {
  const bar = STORY_BARS[barId];
  const dlg = pickEncounterDialog(barId);
  if (!bar || !dlg) return;
  const unlocked =
    !isBarComingSoonBlocked(bar) &&
    (storyProgress.unlockedBars.includes(barId) || isDevMode());
  const shuffledChoices = [...dlg.choices].sort(() => Math.random() - 0.5);
  const buttons = shuffledChoices.map((ch) => ({
    label: ch.label,
    fullWidth: true,
    onClick: () => {
      markTalkedTodayWith(barId);
      const prevFriend = getFriendshipState(barId);
      const nextFriend = adjustFriendship(barId, ch.delta);
      refreshStoryUI();
      const statusShift =
        prevFriend.cls !== nextFriend.cls && nextFriend.cls !== "neutral"
          ? `<div style="margin-top:8px;">${getFriendshipBadgeHtml(barId)}</div>`
          : "";
      const afterBtns = [];
      if (unlocked) {
        afterBtns.push({
          label: `📍 Ir a ${bar.name}`,
          primary: true,
          onClick: () => selectMapBar(barId, true),
        });
      }
      afterBtns.push({ label: "Seguir por el barrio", primary: !unlocked });
      showRivalDialog({
        barId,
        badge: `${bar.icon} ${bar.rival}`,
        title: bar.rival,
        emotion: ch.emo || "hablar",
        html: `«${ch.reply}»${statusShift}`,
        buttons: afterBtns,
      });
    },
  }));
  showRivalDialog({
    barId,
    badge: `💬 Charla con ${bar.rival}`,
    title: bar.rival,
    emotion: "hablar",
    html: `«${dlg.prompt}»`,
    buttons,
  });
}

const NPC_COLORS = {
  girasol: { clothes: "#b93838", hair: "#2a2420" },
  curtis: { clothes: "#2a8b8f", hair: "#c4946c" },
  raco: { clothes: "#3a4b5c", hair: "#2c221e" },
  bendito: { clothes: "#8c354c", hair: "#2a1e1a" },
  noupinet: { clothes: "#23262b", hair: "#3a3634" },
  maribel: { clothes: "#3a3d42", hair: "#d8b26e" },
  cafealba: { clothes: "#8c2f3f", hair: "#e0b95b" },
  playasangabriel: { clothes: "#208b8f", hair: "#cfa053" },
};

function syncMap3DNpcs() {
  if (!sgMap3D) return;
  const list = STORY_ORDER.map((id) => {
    const bar = STORY_BARS[id];
    if (!bar) return null;
    const cols = NPC_COLORS[getRivalQuipKey(id)] || {
      clothes: "#557799",
      hair: "#333333",
    };
    return {
      id,
      barId: id,
      name: bar.rival || bar.name,
      icon: bar.icon,
      clothes: cols.clothes,
      hair: cols.hair,
      isAtBar: isBarOpenAt(id),
    };
  }).filter(Boolean);
  sgMap3D.setNpcs(list);
}

const MAP_VIEW_MODE_KEY = "petanca_sg_map_view_v1";
let sgMapViewMode = "3d";
try {
  const savedMapView = localStorage.getItem(MAP_VIEW_MODE_KEY);
  if (savedMapView === "flat" || savedMapView === "3d") {
    sgMapViewMode = savedMapView;
  }
} catch {}

function syncMapViewSwitchUI() {
  const btns = document.querySelectorAll(
    "#sg-map-view-switch .sg-map-view-btn",
  );
  btns.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === sgMapViewMode);
  });
}

let sgMap3D = null;
function ensureSgMap3D() {
  if (sgMap3D) return sgMap3D;
  const canvasWrap = document.getElementById("sg-map-3d-canvas");
  const pinsLayer = document.getElementById("sg-pins-layer");
  if (!canvasWrap || !pinsLayer) return null;
  sgMap3D = initSanGabrielMap3D({
    canvasWrap,
    pinsLayer,
    viewMode: sgMapViewMode,
    onSelectBar: (id) => {
      if (typeof walkPlayerToAndSelectBar === "function") {
        walkPlayerToAndSelectBar(id);
      } else {
        selectMapBar(id, true);
      }
    },
    onSelectNpc: (id) => openNpcMapDialog(id),
    onBackgroundTap: () => closeMapBarDetail(),
  });
  return sgMap3D;
}

function openStoryMap() {
  if (matchEndDialogTimer) {
    clearTimeout(matchEndDialogTimer);
    matchEndDialogTimer = null;
  }
  if (aiTimeout) {
    clearTimeout(aiTimeout);
    aiTimeout = null;
  }
  if (revealTimer) {
    clearTimeout(revealTimer);
    revealTimer = null;
  }
  if (tutorialStepTimer) {
    clearTimeout(tutorialStepTimer);
    tutorialStepTimer = null;
  }
  dragMode = null;
  isMoving = false;
  roundOver = false;
  waitingDrawChoice = false;
  isDrawPhase = false;
  aiPrep = null;
  discSpawnAnim = null;
  isStoryMode = false;
  activeStoryStake = null;
  activeStoryChallengeId = null;
  closeRivalDialog();
  clearDiscs();
  if (storyResultModal) storyResultModal.classList.remove("open");
  exitAdvancedTutorialState();
  restoreClassicAfterTutorial();
  try {
    ensureSgMap3D();
  } catch (err) {
    console.error("Error initializing 3D map:", err);
  }
  try {
    refreshStoryUI();
  } catch (err) {
    console.error("Error refreshing story UI:", err);
  }
  try {
    syncMap3DNpcs();
  } catch (err) {
    console.error("Error syncing map NPCs:", err);
  }
  document.body.classList.add("map-screen-open");
  if (btnStoryClose) btnStoryClose.style.display = hasEnteredGame ? "" : "none";
  storyMapModal.classList.add("open");
  if (sgMap3D) {
    try {
      sgMap3D.setActive(true);
      sgMap3D.setTimeOfDay(storyProgress.timeMin);
      sgMap3D.resize();
      sgMap3D.resetView();
    } catch (err) {
      console.error("Error activating 3D map:", err);
    }
  }
  resetSgMapView();
  if (autoFocusMapTimer) {
    clearTimeout(autoFocusMapTimer);
    autoFocusMapTimer = null;
  }
  requestAnimationFrame(() => {
    resetSgMapView();
    if (sgMap3D) {
      sgMap3D.resize();
      sgMap3D.resetView();
      autoFocusMapTimer = setTimeout(() => {
        autoFocusMapTimer = null;
        maybeAutoFocusMapObjective();
      }, 260);
    }
  });
  updatePlayerMapMarker();
  startMapWalkers();
  if (
    pendingStoryFinaleCelebration ||
    (isStoryCampaignCompleted() && !storyProgress.seenFinaleCelebration)
  ) {
    pendingStoryFinaleCelebration = false;
    storyProgress.seenFinaleCelebration = true;
    saveStoryProgress();
    setTimeout(() => openStoryFinaleCelebration(), 320);
  }
}

let pendingStoryFinaleCelebration = false;
let finaleConfettiRaf = null;

function stopFinaleConfetti() {
  if (finaleConfettiRaf) {
    cancelAnimationFrame(finaleConfettiRaf);
    finaleConfettiRaf = null;
  }
}

function startFinaleConfetti() {
  const canvas = document.getElementById("finale-confetti-canvas");
  if (!canvas) return;
  stopFinaleConfetti();
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const resize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };
  resize();
  const colors = [
    "#f4c542",
    "#ef5b4c",
    "#46b884",
    "#5bc0ff",
    "#ff9f43",
    "#ffffff",
  ];
  const pieces = Array.from({ length: 130 }, () => ({
    x: Math.random() * canvas.width,
    y: -Math.random() * canvas.height,
    w: 6 + Math.random() * 6,
    h: 4 + Math.random() * 5,
    vx: (Math.random() - 0.5) * 2.2,
    vy: 2.0 + Math.random() * 3.2,
    rot: Math.random() * Math.PI * 2,
    vRot: (Math.random() - 0.5) * 0.16,
    color: colors[Math.floor(Math.random() * colors.length)],
  }));
  const tick = () => {
    if (
      !document.getElementById("story-finale-modal")?.classList.contains("open")
    ) {
      stopFinaleConfetti();
      return;
    }
    if (
      canvas.width !== window.innerWidth ||
      canvas.height !== window.innerHeight
    ) {
      resize();
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of pieces) {
      p.x += p.vx + Math.sin(p.y * 0.02) * 0.5;
      p.y += p.vy;
      p.rot += p.vRot;
      if (p.y > canvas.height + 20) {
        p.y = -15;
        p.x = Math.random() * canvas.width;
      }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
    finaleConfettiRaf = requestAnimationFrame(tick);
  };
  finaleConfettiRaf = requestAnimationFrame(tick);
}

function getFinaleStatsSnapshot() {
  const st =
    storyProgress && storyProgress.stats && typeof storyProgress.stats === "object"
      ? storyProgress.stats
      : { wins: 0, losses: 0, partnerPicks: {}, barPlays: {}, drinks: {} };
  const days = Math.max(1, Number(storyProgress.day || 1));
  const wins = Number(st.wins || 0);
  const losses = Number(st.losses || 0);
  const totalMatches = wins + losses;
  const winRate =
    totalMatches > 0 ? Math.round((wins / totalMatches) * 100) : null;

  let menuDone = 0;
  let menuTotal = 0;
  STORY_ORDER.forEach((id) => {
    const s = getCartaCompletionSummary(id);
    menuDone += s.doneCount;
    menuTotal += s.totalCount;
  });

  let cosmUnlocked = 0;
  let cosmTotal = 0;
  if (PLAYER_AVATAR_CATALOG) {
    Object.values(PLAYER_AVATAR_CATALOG).forEach((cat) => {
      if (!cat || !Array.isArray(cat.items)) return;
      cat.items.forEach((it) => {
        if (it && it.unlockBar) {
          cosmTotal += 1;
          if (isAvatarOptionUnlocked(it)) cosmUnlocked += 1;
        }
      });
    });
  }

  // Favorite / most used drink
  const drinkLabels = {};
  Object.values(STORY_BARS).forEach((b) => {
    if (b && Array.isArray(b.menu)) {
      b.menu.forEach((m) => {
        if (m && m.id && !drinkLabels[m.id]) drinkLabels[m.id] = m.label;
      });
    }
  });
  let topDrink = null;
  Object.entries(st.drinks || {}).forEach(([id, count]) => {
    if (count > 0 && (!topDrink || count > topDrink.count)) {
      topDrink = { id, label: drinkLabels[id] || id, count };
    }
  });

  // Top allies / highest affinity players
  const allies = STORY_ORDER.map((id) => {
    const b = STORY_BARS[id];
    if (!b) return null;
    const picks = Number((st.partnerPicks && st.partnerPicks[id]) || 0);
    const plays = Number((st.barPlays && st.barPlays[id]) || 0);
    const mastery = getBarMasteryLevel(id);
    const friendScore = Number(
      (storyProgress.friendship && storyProgress.friendship[id]) || 0,
    );
    const beaten = storyProgress.beatenBars.includes(id) ? 1 : 0;
    const affinityScore =
      picks * 10 + mastery * 4 + friendScore * 3 + plays * 1.5 + beaten;
    return {
      id,
      name: (b.rival || b.name).split(" ")[0],
      barName: b.name,
      icon: b.icon,
      picks,
      plays,
      mastery,
      friend: getFriendshipState(id),
      affinityScore,
    };
  })
    .filter(Boolean)
    .sort((a, b) => b.affinityScore - a.affinityScore)
    .slice(0, 3);

  const tabSaved = Number(storyProgress.tabSaved || 0);
  const tabPaid = Number(storyProgress.tabPaid || 0);
  const netBalance = tabSaved - tabPaid;

  let titleBadge = "🏆 Leyenda de San Gabriel";
  if (totalMatches >= 5 && losses === 0) {
    titleBadge = "👑 Campeón Invicto";
  } else if (days <= 4 && storyProgress.beatenBars.length >= 6) {
    titleBadge = "⚡ Campeón Express";
  } else if (menuDone >= Math.max(12, Math.floor(menuTotal * 0.6))) {
    titleBadge = "⭐ Maestro de las Terrazas";
  } else if (netBalance > 10) {
    titleBadge = "💶 Rey de la Barra";
  }

  return {
    days,
    wins,
    losses,
    totalMatches,
    winRate,
    menuDone,
    menuTotal,
    cosmUnlocked,
    cosmTotal,
    topDrink,
    allies,
    tabSaved,
    tabPaid,
    netBalance,
    titleBadge,
  };
}

function openStoryFinaleCelebration() {
  const modal = document.getElementById("story-finale-modal");
  const titleEl = document.getElementById("story-finale-title");
  const avatarsEl = document.getElementById("story-finale-avatars");
  const textEl = document.getElementById("story-finale-text");
  if (!modal || !avatarsEl || !textEl) return;

  const snap = getFinaleStatsSnapshot();
  if (titleEl) titleEl.textContent = snap.titleBadge;

  const playerChip = `
    <div style="display:flex;flex-direction:column;align-items:center;gap:3px;">
      <div class="portrait-box emo-celebrar" style="width:54px;height:54px;border-radius:50%;overflow:hidden;border:2.5px solid #f4c542;background:#171d1a;display:flex;align-items:center;justify-content:center;">
        ${buildPlayerAvatarSVG({ ...playerProfile, expression: "celebrar" }, 52)}
      </div>
      <span style="font-size:0.7rem;font-weight:800;color:#f4c542;">${getPlayerDisplayName()}</span>
    </div>`;

  const rivalChips = STORY_ORDER.map((id) => {
    const b = STORY_BARS[id];
    if (!b) return "";
    const shortName = (b.rival || b.name).split(" ")[0];
    return `
      <div style="display:flex;flex-direction:column;align-items:center;gap:3px;">
        <div class="portrait-box emo-celebrar" style="width:48px;height:48px;border-radius:50%;overflow:hidden;border:2px solid rgba(255,255,255,0.28);background:#171d1a;display:flex;align-items:center;justify-content:center;">
          ${getRivalPortraitSVG(46, id)}
        </div>
        <span style="font-size:0.68rem;font-weight:700;color:#dbe4ee;">${shortName}</span>
      </div>`;
  }).join("");

  const statCard = (label, value, sub = "") => `
    <div style="background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.12);border-radius:10px;padding:8px 10px;text-align:left;">
      <div style="font-size:0.72rem;color:#aeb7c2;">${label}</div>
      <div style="font-size:0.98rem;font-weight:800;color:#f6f0e2;margin-top:1px;">${value}</div>
      ${sub ? `<div style="font-size:0.7rem;color:#93c5fd;margin-top:1px;">${sub}</div>` : ""}
    </div>`;

  const matchesVal =
    snap.totalMatches > 0
      ? `${snap.wins}V · ${snap.losses}D`
      : `${storyProgress.beatenBars.length}/${STORY_ORDER.length} bares`;
  const matchesSub =
    snap.winRate !== null
      ? `${snap.winRate}% de victorias`
      : `${getCompletedChallenges().length}/${STORY_CHALLENGES.length} retos`;

  const alliesHtml = snap.allies
    .map((al, idx) => {
      const medal = idx === 0 ? "🥇" : idx === 1 ? "🥈" : "🥉";
      const masteryTag =
        al.mastery >= 3
          ? "★ Máx."
          : al.mastery > 0
            ? `⚡+${al.mastery}`
            : "Base";
      const usageInfo =
        al.picks > 0
          ? `${al.picks} ${al.picks === 1 ? "vez" : "veces"} de pareja`
          : al.plays > 0
            ? `${al.plays} ${al.plays === 1 ? "partida" : "partidas"}`
            : al.friend.label;
      return `
        <div style="flex:1;min-width:135px;display:flex;align-items:center;gap:8px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.1);border-radius:10px;padding:6px 8px;text-align:left;">
          <div class="portrait-box emo-alegre" style="width:36px;height:36px;border-radius:50%;overflow:hidden;flex-shrink:0;border:1.5px solid rgba(244,197,66,0.45);">${getRivalPortraitSVG(36, al.id)}</div>
          <div style="min-width:0;line-height:1.25;">
            <div style="font-size:0.78rem;font-weight:800;color:#f6f0e2;">${medal} ${al.name}</div>
            <div style="font-size:0.68rem;color:#7ee2a8;">${masteryTag} · ${usageInfo}</div>
          </div>
        </div>`;
    })
    .join("");

  const extraTrivia = [
    snap.topDrink
      ? `🍹 <strong>Consumición estrella:</strong> ${snap.topDrink.label} (${snap.topDrink.count} ${snap.topDrink.count === 1 ? "vez" : "veces"})`
      : null,
    snap.netBalance > 0
      ? `🥂 <strong>Balance en barra:</strong> +${formatEur(snap.netBalance)} a tu favor a costa del barrio`
      : snap.tabPaid > 0
        ? `🧾 <strong>Rondas pagadas:</strong> ${formatEur(snap.tabPaid)} con honor de terraza`
        : null,
  ]
    .filter(Boolean)
    .join("<br>");

  avatarsEl.innerHTML = playerChip + rivalChips;
  textEl.innerHTML = `
    <div>¡Enhorabuena, <strong>${getPlayerDisplayName()}</strong>! Has completado el torneo de San Gabriel y todo el barrio brinda por ti.</div>
    <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:12px 0;">
      ${statCard("📅 Duración campaña", `${snap.days} ${snap.days === 1 ? "día" : "días"}`, `Finalizado a las ${formatGameTime(storyProgress.timeMin)}`)}
      ${statCard("🎯 Registro de juego", matchesVal, matchesSub)}
      ${statCard("💶 Economía de barra", `${formatEur(snap.tabSaved)} ahorrado`, `Cartera: ${formatEur(storyProgress.wallet)}`)}
      ${statCard("📋 Cartas y avatar", `${snap.menuDone}/${snap.menuTotal} ítems`, `${snap.cosmUnlocked}/${snap.cosmTotal} personalizaciones`)}
    </div>
    <div style="text-align:left;margin:8px 0 10px;">
      <div style="font-size:0.76rem;font-weight:700;color:#f6d57a;margin-bottom:5px;">🤝 Jugadores con mayor afinidad</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;">${alliesHtml}</div>
    </div>
    ${extraTrivia ? `<div style="font-size:0.78rem;color:#cbd5e1;background:rgba(255,255,255,0.04);border-radius:8px;padding:7px 10px;margin-bottom:10px;text-align:left;">${extraTrivia}</div>` : ""}
    <div style="font-size:0.8rem;color:#dbe4ee;">🔓 Desbloqueado: <strong>Modo Libre</strong>, los <strong>próximos bares</strong> en el mapa y el modo <strong>Sin guía (Extra)</strong> en todas las cartas.</div>
  `;
  modal.classList.add("open");
  startFinaleConfetti();
}

function closeStoryFinaleCelebration() {
  const modal = document.getElementById("story-finale-modal");
  if (modal) modal.classList.remove("open");
  stopFinaleConfetti();
}

const btnFinaleMap = document.getElementById("btn-finale-map");
if (btnFinaleMap) {
  btnFinaleMap.addEventListener("click", () => {
    closeStoryFinaleCelebration();
    refreshStoryUI();
  });
}
const btnFinaleFree = document.getElementById("btn-finale-free");
if (btnFinaleFree) {
  btnFinaleFree.addEventListener("click", () => {
    closeStoryFinaleCelebration();
    const btnFree = document.getElementById("btn-free-mode");
    if (btnFree) btnFree.click();
  });
}

function closeStoryMap() {
  if (sgMap3D) sgMap3D.setActive(false);
  stopMapWalkers();
  stopPlayerWalk();
  closeMapBarDetail();
  storyMapModal.classList.remove("open");
  document.body.classList.remove("map-screen-open");
}

const sgMapWrap = document.getElementById("sg-map-wrap");
const sgMapStage = document.getElementById("sg-map-stage");
let sgMapZoom = 1.28;
let sgMapPanX = 0;
let sgMapPanY = 0;
let sgDragStart = null;
const sgMapPointers = new Map();
let sgPinchStartDist = 0;
let sgPinchStartZoom = 1;

function getSgMapBaseSize() {
  const w = sgMapWrap ? sgMapWrap.clientWidth || 420 : 420;
  const h = sgMapWrap ? sgMapWrap.clientHeight || 260 : 260;
  const stageW = Math.max(w, h * (4 / 3));
  const stageH = stageW * 0.75;
  return { w, h, stageW, stageH };
}

function applySgMapTransform() {
  if (!sgMapWrap || !sgMapStage) return;
  const { w, h, stageW, stageH } = getSgMapBaseSize();
  sgMapStage.style.width = `${stageW.toFixed(1)}px`;
  sgMapStage.style.height = `${stageH.toFixed(1)}px`;
  const minX = Math.min(0, w - stageW * sgMapZoom);
  const minY = Math.min(0, h - stageH * sgMapZoom);
  sgMapPanX = Math.max(minX, Math.min(0, sgMapPanX));
  sgMapPanY = Math.max(minY, Math.min(0, sgMapPanY));
  sgMapStage.style.transform = `translate(${sgMapPanX}px, ${sgMapPanY}px) scale(${sgMapZoom})`;
  sgMapStage.style.setProperty("--pin-inv", (1 / sgMapZoom).toFixed(3));
}

function resetSgMapView() {
  if (!sgMapWrap) return;
  sgMapZoom = 1.0;
  const { w, h, stageW, stageH } = getSgMapBaseSize();
  const focusX = (playerMapPos && playerMapPos.x ? playerMapPos.x : 35) / 100;
  const focusY = (playerMapPos && playerMapPos.y ? playerMapPos.y : 60) / 100;
  sgMapPanX = w * 0.5 - stageW * focusX;
  sgMapPanY = h * 0.5 - stageH * focusY;
  applySgMapTransform();
}

function zoomSgMap(factor, anchorX, anchorY) {
  if (!sgMapWrap) return;
  const w = sgMapWrap.clientWidth || 420;
  const h = sgMapWrap.clientHeight || 260;
  const ax = anchorX ?? w * 0.5;
  const ay = anchorY ?? h * 0.5;
  const nextZoom = Math.max(1.0, Math.min(3.5, sgMapZoom * factor));
  const ratio = nextZoom / sgMapZoom;
  sgMapPanX = ax - (ax - sgMapPanX) * ratio;
  sgMapPanY = ay - (ay - sgMapPanY) * ratio;
  sgMapZoom = nextZoom;
  applySgMapTransform();
}

if (sgMapWrap && !document.getElementById("sg-map-3d-canvas")) {
  sgMapWrap.addEventListener("pointerdown", (e) => {
    if (
      e.target.closest(".sg-icon-pin") ||
      e.target.closest(".sg-map-controls") ||
      e.target.closest(".sg-map-bottom-bar") ||
      e.target.closest(".sg-walker") ||
      e.target.closest(".sg-player-marker")
    )
      return;
    sgMapPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    sgMapWrap.setPointerCapture(e.pointerId);
    if (sgMapPointers.size === 2) {
      const pts = Array.from(sgMapPointers.values());
      sgPinchStartDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      sgPinchStartZoom = sgMapZoom;
      sgDragStart = null;
    } else if (sgMapPointers.size === 1) {
      sgDragStart = {
        x: e.clientX,
        y: e.clientY,
        px: sgMapPanX,
        py: sgMapPanY,
        moved: false,
      };
    }
  });
  sgMapWrap.addEventListener("pointermove", (e) => {
    if (!sgMapPointers.has(e.pointerId)) return;
    sgMapPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (sgMapPointers.size >= 2 && sgPinchStartDist > 10) {
      const pts = Array.from(sgMapPointers.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const rect = sgMapWrap.getBoundingClientRect();
      const midX = (pts[0].x + pts[1].x) * 0.5 - rect.left;
      const midY = (pts[0].y + pts[1].y) * 0.5 - rect.top;
      const targetZoom = Math.max(
        1.0,
        Math.min(3.5, sgPinchStartZoom * (dist / sgPinchStartDist)),
      );
      zoomSgMap(targetZoom / sgMapZoom, midX, midY);
      return;
    }
    if (!sgDragStart) return;
    const dx = e.clientX - sgDragStart.x;
    const dy = e.clientY - sgDragStart.y;
    if (Math.hypot(dx, dy) > 6) sgDragStart.moved = true;
    sgMapPanX = sgDragStart.px + dx;
    sgMapPanY = sgDragStart.py + dy;
    applySgMapTransform();
  });
  const endSgDrag = (e) => {
    if (sgDragStart && !sgDragStart.moved && sgMapPointers.size <= 1) {
      closeMapBarDetail();
    }
    sgMapPointers.delete(e.pointerId);
    sgDragStart = null;
  };
  sgMapWrap.addEventListener("pointerup", endSgDrag);
  sgMapWrap.addEventListener("pointercancel", endSgDrag);
  sgMapWrap.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      const rect = sgMapWrap.getBoundingClientRect();
      zoomSgMap(
        e.deltaY < 0 ? 1.2 : 0.84,
        e.clientX - rect.left,
        e.clientY - rect.top,
      );
    },
    { passive: false },
  );
}

const btnMapWait = document.getElementById("btn-map-wait");
const btnMapSleep = document.getElementById("btn-map-sleep");
if (btnMapWait) {
  btnMapWait.addEventListener("click", () => {
    if (isNightClosed()) return;
    storyProgress.timeMin = Math.min(
      23 * 60,
      (storyProgress.timeMin || 570) + 120,
    );
    saveStoryProgress();
    refreshStoryUI();
  });
}
if (btnMapSleep) {
  btnMapSleep.addEventListener("click", () => {
    passToNextDay(selectedMapBarId || "girasol");
  });
}

// Living map: strolling neighborhood rivals, player avatar movement, progressive discovery & street encounters
const sgWalkersLayer = document.getElementById("sg-walkers-layer");
const sgPlayerMarker = document.getElementById("sg-player-marker");
const encounterModal = document.getElementById("encounter-modal");
const encounterAvatar = document.getElementById("encounter-avatar");
const encounterTitle = document.getElementById("encounter-title");
const encounterFriendPill = document.getElementById("encounter-friendship");
const encounterText = document.getElementById("encounter-text");
const encounterChoices = document.getElementById("encounter-choices");

const SG_STREET_NODES = {
  // Ramón Gómez Sempere
  rgs1: [5.8, 81.5],
  rgs2: [9.9, 68.6],
  rgs3: [12.9, 59.4],
  rgs4: [16.2, 55],
  rgs5: [19.6, 50.7],
  rgs6: [22.9, 46.8],
  rgs7: [26.2, 42.3],
  rgs8: [32.9, 33.6],
  rgs9: [36.2, 29.2],
  rgs10: [43.8, 19.2],
  rgs11: [51.2, 10.2],
  // Fernándo Díaz de Mendoza
  fdm1: [24.6, 66.9],
  fdm2: [27.9, 63.2],
  fdm3: [31.4, 58.8],
  fdm4: [35.1, 54.2],
  fdm5: [38.3, 50.1],
  fdm6: [41.7, 45.5],
  fdm7: [45, 41.8],
  // Rafael Escolano
  re1: [49.7, 38.8],
  re2: [54.7, 35.5],
  re3: [58.7, 32.1],
  re4: [62.7, 28.6],
  re5: [67, 25.6],
  // Buena Vista
  bv1: [36.2, 74.7],
  bv2: [39.4, 70.4],
  bv3: [42.8, 66.1],
  bv4: [46.2, 61.9],
  bv5: [49.5, 57.4],
  bv6: [53, 53.2],
  bv7: [56.4, 48.4],
  bv8: [60.3, 43.5],
  bv9: [63.4, 38.8],
  // Pedreguer
  p1: [43.5, 80.8],
  p2: [44.9, 77.6],
  p3: [47.5, 72.1],
  p4: [50.5, 67.8],
  p5: [54.1, 64],
  p6: [58.7, 61.4],
  p7: [61.7, 56],
  p8: [64.1, 48.4],
  p9: [66, 42.4],
  // San Gabriel
  sg1: [54.2, 80],
  sg2: [59.2, 78.2],
  sg3: [61, 76.2],
  sg4: [60.7, 69.8],
  sg5: [59.6, 63.7],
  // Atzubia & Portet Moraira
  atz1: [31.6, 49.2],
  atz2: [34.5, 45.3],
  atz3: [38.3, 40.8],
  pm1: [41.5, 36.5],
  pm2: [49.4, 26.4],
  pm3: [55.5, 19.6],
  pm4: [57.4, 15.9],
  // Villena, Vergel & Menéndez Pelayo
  vi1: [66.6, 51.8],
  vi2: [69.9, 47.6],
  vi3: [72.7, 43.6],
  vi4: [75.7, 39.4],
  vi5: [77.5, 36.9],
  vg1: [62.7, 20.1],
  vg2: [70.4, 31.6],
  mp1: [67.2, 34.8],
  // Av. de Elche & Playa
  el1: [63.7, 75.5],
  el2: [67.2, 66.2],
  el3: [71.3, 57.6],
  el4: [76.3, 48],
  el5: [78.7, 43.2],
  playa1: [80.2, 61.8],
  // Nodos adicionales del barrio
  n1: [57, 22],
  n2: [52.5, 28.5],
  n3: [69.1, 39],
  n4: [73.9, 53.1],
  n5: [18, 48.9],
  n6: [17.3, 40.1],
  n7: [15.7, 28.9],
  n8: [14.1, 19.7],
  n9: [16.1, 14.7],
  n10: [19.7, 10.4],
  n11: [30.4, 10.4],
  n12: [39.2, 11],
  n13: [42, 9.7],
  n14: [25.5, 29.5],
  n15: [28.3, 26.6],
  n16: [35.5, 17.3],
  n17: [20.8, 22.3],
  n18: [23.4, 19.4],
  n19: [21.2, 35.2],
  n20: [39.9, 24.3],
  n21: [48, 13.6],
  n22: [14.7, 87.3],
  n23: [24.5, 90.8],
  n24: [44.6, 99],
  n25: [46.8, 86.3],
  n26: [44.8, 85.2],
  n27: [35.7, 82.1],
  n28: [27.5, 76.6],
  n29: [23.7, 71.4],
  n30: [23, 68.6],
  n31: [45.4, 81.5],
  n32: [46.5, 90.8],
  n33: [51.1, 90.4],
  n34: [52.5, 88.4],
  n35: [68.7, 26.8],
  n36: [71.5, 21.4],
  n37: [77.7, 26.9],
  n38: [82.1, 23.9],
  n39: [85.1, 22],
  n40: [86.6, 18.5],
};

const SG_STREET_EDGES = [
  ["rgs1", "rgs2"],
  ["rgs2", "rgs3"],
  ["rgs3", "rgs4"],
  ["rgs4", "rgs5"],
  ["rgs5", "rgs6"],
  ["rgs6", "rgs7"],
  ["rgs7", "rgs8"],
  ["rgs8", "rgs9"],
  ["fdm1", "fdm2"],
  ["fdm2", "fdm3"],
  ["fdm3", "fdm4"],
  ["fdm4", "fdm5"],
  ["fdm5", "fdm6"],
  ["fdm6", "fdm7"],
  ["fdm7", "re1"],
  ["re1", "re2"],
  ["re2", "re3"],
  ["re3", "re4"],
  ["re4", "re5"],
  ["bv1", "bv2"],
  ["bv2", "bv3"],
  ["bv3", "bv4"],
  ["bv4", "bv5"],
  ["bv5", "bv6"],
  ["bv6", "bv7"],
  ["bv7", "bv8"],
  ["bv8", "bv9"],
  ["p1", "p2"],
  ["p2", "p3"],
  ["p3", "p4"],
  ["p4", "p5"],
  ["p5", "p6"],
  ["p6", "p7"],
  ["p7", "p8"],
  ["p8", "p9"],
  ["sg1", "sg2"],
  ["sg2", "sg3"],
  ["sg3", "sg4"],
  ["sg4", "sg5"],
  ["sg5", "p6"],
  ["atz1", "atz2"],
  ["atz2", "atz3"],
  ["atz3", "pm1"],
  ["pm1", "pm2"],
  ["pm2", "pm3"],
  ["pm3", "pm4"],
  ["p6", "vi1"],
  ["vi1", "vi2"],
  ["vi2", "vi3"],
  ["vi3", "vi4"],
  ["vi4", "vi5"],
  ["rgs4", "fdm1"],
  ["rgs5", "fdm2"],
  ["fdm2", "bv1"],
  ["bv1", "p1"],
  ["rgs6", "fdm3"],
  ["fdm3", "bv2"],
  ["bv2", "p2"],
  ["rgs7", "atz1"],
  ["atz1", "fdm4"],
  ["fdm4", "bv3"],
  ["bv3", "p3"],
  ["atz2", "fdm5"],
  ["fdm5", "bv4"],
  ["bv4", "p4"],
  ["rgs8", "atz3"],
  ["atz3", "fdm6"],
  ["fdm6", "bv5"],
  ["bv5", "p5"],
  ["rgs9", "pm1"],
  ["pm1", "fdm7"],
  ["fdm7", "bv6"],
  ["bv6", "p6"],
  ["re1", "bv7"],
  ["bv7", "p7"],
  ["rgs10", "pm2"],
  ["re2", "bv8"],
  ["bv8", "p8"],
  ["p8", "vi1"],
  ["re3", "bv9"],
  ["bv9", "p9"],
  ["p9", "vi2"],
  ["re4", "mp1"],
  ["rgs11", "pm4"],
  ["pm4", "vg1"],
  ["vg1", "re5"],
  ["re5", "vg2"],
  ["sg3", "el1"],
  ["el1", "el2"],
  ["el2", "el3"],
  ["el4", "el5"],
  ["vi1", "el3"],
  ["vi3", "el4"],
  ["el3", "playa1"],
  ["pm3", "n1"],
  ["n1", "n2"],
  ["n2", "re2"],
  ["n1", "re4"],
  ["p9", "n3"],
  ["n3", "mp1"],
  ["n3", "vi3"],
  ["vg2", "vi4"],
  ["mp1", "vg2"],
  ["vi4", "el5"],
  ["el3", "n4"],
  ["el4", "n4"],
  ["n4", "vi2"],
  ["rgs5", "n5"],
  ["n5", "n6"],
  ["n7", "n8"],
  ["n8", "n9"],
  ["n9", "n10"],
  ["n10", "n11"],
  ["n11", "n12"],
  ["n12", "n13"],
  ["n14", "n15"],
  ["n15", "n16"],
  ["n7", "n17"],
  ["n17", "n18"],
  ["n14", "n19"],
  ["n19", "rgs7"],
  ["n19", "n6"],
  ["n7", "n6"],
  ["n17", "n14"],
  ["n17", "n9"],
  ["n18", "n15"],
  ["n18", "n11"],
  ["n16", "n12"],
  ["n15", "rgs8"],
  ["rgs10", "n20"],
  ["rgs9", "n20"],
  ["n16", "n20"],
  ["rgs11", "n21"],
  ["n13", "n21"],
  ["rgs10", "n21"],
  ["rgs1", "n22"],
  ["n22", "n23"],
  ["n23", "n24"],
  ["n25", "n26"],
  ["n26", "n27"],
  ["n27", "n28"],
  ["n28", "n29"],
  ["n29", "n30"],
  ["n30", "fdm1"],
  ["n28", "n23"],
  ["sg1", "n31"],
  ["p1", "n31"],
  ["n26", "n31"],
  ["n24", "n32"],
  ["n32", "n33"],
  ["n33", "n34"],
  ["n32", "n25"],
  ["re5", "n35"],
  ["n35", "n36"],
  ["n36", "n37"],
  ["n37", "n38"],
  ["n38", "n39"],
  ["n39", "n40"],
];

const SG_STREET_ADJ = (() => {
  const adj = {};
  Object.keys(SG_STREET_NODES).forEach((k) => {
    adj[k] = [];
  });
  SG_STREET_EDGES.forEach(([u, v]) => {
    const nu = SG_STREET_NODES[u];
    const nv = SG_STREET_NODES[v];
    if (!nu || !nv) return;
    const w = Math.hypot(nu[0] - nv[0], nu[1] - nv[1]);
    adj[u].push({ id: v, w });
    adj[v].push({ id: u, w });
  });
  return adj;
})();

function nearestStreetNode(x, y) {
  let best = "fdm1";
  let bestD = Infinity;
  Object.entries(SG_STREET_NODES).forEach(([id, [nx, ny]]) => {
    const d = Math.hypot(x - nx, y - ny);
    if (d < bestD) {
      bestD = d;
      best = id;
    }
  });
  return best;
}

function findStreetPath(sx, sy, tx, ty) {
  const startId = nearestStreetNode(sx, sy);
  const endId = nearestStreetNode(tx, ty);
  const dist = {};
  const prev = {};
  const unvisited = new Set(Object.keys(SG_STREET_NODES));
  unvisited.forEach((id) => {
    dist[id] = Infinity;
  });
  dist[startId] = 0;

  while (unvisited.size > 0) {
    let u = null;
    let minD = Infinity;
    unvisited.forEach((id) => {
      if (dist[id] < minD) {
        minD = dist[id];
        u = id;
      }
    });
    if (!u || minD === Infinity || u === endId) break;
    unvisited.delete(u);
    for (const edge of SG_STREET_ADJ[u] || []) {
      if (!unvisited.has(edge.id)) continue;
      const alt = dist[u] + edge.w;
      if (alt < dist[edge.id]) {
        dist[edge.id] = alt;
        prev[edge.id] = u;
      }
    }
  }

  const nodeIds = [];
  let cur = endId;
  while (cur) {
    nodeIds.unshift(cur);
    if (cur === startId) break;
    cur = prev[cur];
  }
  const pts = nodeIds.map((id) => [...SG_STREET_NODES[id]]);
  if (
    Math.hypot(tx - SG_STREET_NODES[endId][0], ty - SG_STREET_NODES[endId][1]) >
    0.3
  ) {
    pts.push([tx, ty]);
  }
  return pts;
}

const STREET_WALKERS = [
  {
    id: "girasol",
    nodeRoute: [
      "fdm1",
      "fdm2",
      "bv1",
      "p1",
      "n31",
      "n26",
      "n27",
      "n28",
      "n29",
      "n30",
    ],
    quips: [
      "¿Alguien ha visto mi ficha?",
      "Qué buen día para un café solo…",
      "Espero no molestar en la acera.",
    ],
  },
  {
    id: "raco",
    nodeRoute: ["sg5", "p6", "vi1", "el3", "el2", "el1", "sg3", "sg4"],
    quips: [
      "Puro folletín de San Gabriel.",
      "En el Racó hoy hay nivelazo.",
      "¿Has leído algún fanzine hoy?",
    ],
  },
  {
    id: "bendito",
    nodeRoute: ["rgs9", "pm1", "fdm7", "fdm6", "atz3", "rgs8"],
    quips: [
      "La elegancia también pasea.",
      "Un vermut frío me espera.",
      "Cuidado con la mesa rápida…",
    ],
  },
  {
    id: "noupinet",
    nodeRoute: ["bv1", "bv2", "p2", "p3", "bv3", "bv4", "p4", "p3", "p2", "p1"],
    quips: [
      "¡Tocotó! ¡Qué ganas de mesa!",
      "¿Has probado las carambolas?",
      "Esto es mejor que Essen.",
    ],
  },
  {
    id: "cafealba",
    nodeRoute: ["rgs7", "atz1", "atz2", "fdm5", "fdm4", "fdm3", "rgs6"],
    quips: [
      "¡Qué giro tuvo el episodio de ayer!",
      "Se me cae el ovillo por la calle.",
      "Luego te cuento el caso, cielo.",
    ],
  },
  {
    id: "playasangabriel",
    nodeRoute: ["playa1", "el3", "n4", "el4", "n4", "el3"],
    quips: [
      "Huele a salitre y buena marea.",
      "Hoy la tabla corre que vuela.",
      "¡Aloha por San Gabriel!",
    ],
  },
];

const WALKER_STATE = STREET_WALKERS.map((w, idx) => {
  const route = w.nodeRoute.map((nid) => SG_STREET_NODES[nid]);
  const bar = STORY_BARS[w.id];
  const startOpen = bar && isBarOpenAt(w.id);
  const startX = startOpen ? Math.max(4, bar.mapX - 2.6) : route[0][0];
  const startY = startOpen ? Math.min(95, bar.mapY + 2.0) : route[0][1];
  return {
    id: w.id,
    route,
    quips: w.quips,
    wpIdx: idx % route.length,
    x: startX,
    y: startY,
    path: [],
    pathIdx: 0,
    idleUntil: 0,
    currentPauseMs: 14000,
    bubbleUntil: 0,
    bubbleText: "",
    el: null,
  };
});

const ENCOUNTER_DIALOGS = {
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

function pickEncounterDialog(barId) {
  const charId = getCharacterIdForBar(barId);
  const quipKey = getRivalQuipKey(barId);
  const list =
    ENCOUNTER_DIALOGS[charId] ||
    ENCOUNTER_DIALOGS[quipKey] ||
    ENCOUNTER_DIALOGS[barId];
  if (!list) return null;
  if (!Array.isArray(list)) return list;
  if (!list.length) return null;
  const topicKey = charId || quipKey || barId;
  if (
    !storyProgress.seenNpcTopics ||
    typeof storyProgress.seenNpcTopics !== "object"
  ) {
    storyProgress.seenNpcTopics = {};
  }
  const seen = Array.isArray(storyProgress.seenNpcTopics[topicKey])
    ? storyProgress.seenNpcTopics[topicKey]
    : [];
  let candidates = list.map((_, idx) => idx).filter((idx) => !seen.includes(idx));
  if (!candidates.length) {
    storyProgress.seenNpcTopics[topicKey] = [];
    candidates = list.map((_, idx) => idx);
  }
  const pickIdx = candidates[Math.floor(Math.random() * candidates.length)];
  if (!Array.isArray(storyProgress.seenNpcTopics[topicKey])) {
    storyProgress.seenNpcTopics[topicKey] = [];
  }
  storyProgress.seenNpcTopics[topicKey].push(pickIdx);
  saveStoryProgress();
  return list[pickIdx];
}

let mapWalkersTimer = null;
let playerWalkTimer = null;
let activeWalkTargetWalker = null;
let playerMapPos = {
  x: STORY_BARS.girasol.mapX + 2.8,
  y: STORY_BARS.girasol.mapY + 2.2,
};
const MET_WALKERS_KEY = "petanca3d_met_walkers_v1";
const metWalkers = new Set(
  (() => {
    try {
      const raw = JSON.parse(localStorage.getItem(MET_WALKERS_KEY) || "[]");
      return Array.isArray(raw) ? raw : [];
    } catch {
      return [];
    }
  })(),
);

function isWalkerKnown(id) {
  if (isDevMode() && devShowAllPlaces) return true;
  return (
    (storyProgress.discoveredPlaces &&
      storyProgress.discoveredPlaces.includes(id)) ||
    (storyProgress.beatenBars && storyProgress.beatenBars.includes(id)) ||
    metWalkers.has(id)
  );
}

function markWalkerMet(id) {
  if (!id || metWalkers.has(id)) return;
  metWalkers.add(id);
  try {
    localStorage.setItem(MET_WALKERS_KEY, JSON.stringify([...metWalkers]));
  } catch {}
}

const playerProfileModal = document.getElementById("player-profile-modal");
const playerProfileModalBody = document.getElementById(
  "player-profile-modal-body",
);
const btnPlayerProfileSave = document.getElementById("btn-player-profile-save");
const btnPlayerProfileCancel = document.getElementById(
  "btn-player-profile-cancel",
);
const devEditorTargetSel = document.getElementById("dev-editor-target-sel");
const btnDevRivalReset = document.getElementById("btn-dev-rival-reset");
const btnDevExportRivals = document.getElementById("btn-dev-export-rivals");
let editorTargetId = "player";
let editorProfileSnapshot = null;
let tourPlayerSetupHome = null;
let tourPlayerSetupNext = null;

function openPlayerProfileEditor(targetId = "player") {
  if (!playerProfileModal || !playerProfileModalBody || !tourPlayerSetup)
    return;
  editorTargetId = isDevMode() ? targetId : "player";
  editorProfileSnapshot = { ...playerProfile };
  if (devEditorTargetSel) {
    devEditorTargetSel.style.display = isDevMode() ? "" : "none";
    devEditorTargetSel.value = editorTargetId;
  }
  if (!tourPlayerSetupHome) {
    tourPlayerSetupHome = tourPlayerSetup.parentElement;
    tourPlayerSetupNext = tourPlayerSetup.nextElementSibling;
  }
  playerProfileModalBody.appendChild(tourPlayerSetup);
  tourPlayerSetup.style.display = "flex";
  syncTourPlayerSetupUI();
  playerProfileModal.classList.add("open");
}

function closePlayerProfileEditor(commitChanges = false) {
  if (!playerProfileModal) return;
  if (!commitChanges && editorProfileSnapshot) {
    Object.keys(playerProfile).forEach((k) => {
      delete playerProfile[k];
    });
    Object.assign(playerProfile, editorProfileSnapshot);
    savePlayerProfile();
  }
  editorProfileSnapshot = null;
  editorTargetId = "player";
  playerProfileModal.classList.remove("open");
  if (tourPlayerSetup && tourPlayerSetupHome) {
    tourPlayerSetupHome.insertBefore(tourPlayerSetup, tourPlayerSetupNext);
    tourPlayerSetup.style.display = "none";
  }
  syncTourCompactUI();
  if (ENABLE_LIVING_MAP_AVATARS) {
    WALKER_STATE.forEach((w) => {
      w._lastKnown = null;
    });
    renderWalkers();
  }
  updatePlayerMapMarker();
  updateRivalPortraits();
  refreshStoryUI();
}

if (devEditorTargetSel) {
  devEditorTargetSel.addEventListener("change", () => {
    editorTargetId = devEditorTargetSel.value || "player";
    if (
      editorTargetId !== "player" &&
      !["shirtStyle", "bgColor"].includes(activeAvatarCategory)
    ) {
      activeAvatarCategory = "shirtStyle";
    }
    syncTourPlayerSetupUI();
  });
}
if (btnDevRivalReset) {
  btnDevRivalReset.addEventListener("click", () => {
    if (editorTargetId === "player") return;
    resetRivalOverrides(editorTargetId);
    syncTourPlayerSetupUI();
  });
}
if (btnDevExportRivals) {
  btnDevExportRivals.addEventListener("click", async () => {
    const json = JSON.stringify(loadAllRivalOverrides(), null, 2);
    try {
      await navigator.clipboard.writeText(json);
      btnDevExportRivals.textContent = "✓ Copiado";
      setTimeout(() => {
        btnDevExportRivals.textContent = "📋 Copiar JSON";
      }, 1800);
    } catch {
      window.prompt("Copia este JSON y pégamelo en el chat:", json);
    }
  });
}

const btnMapPlayerAvatar = document.getElementById("btn-map-player-avatar");
if (btnMapPlayerAvatar) {
  btnMapPlayerAvatar.addEventListener("click", () => {
    openPlayerProfileEditor("player");
  });
}
if (sgPlayerMarker) {
  sgPlayerMarker.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
  });
  sgPlayerMarker.addEventListener("click", (e) => {
    e.stopPropagation();
    openPlayerProfileEditor();
  });
}
if (btnPlayerProfileSave) {
  btnPlayerProfileSave.addEventListener("click", () =>
    closePlayerProfileEditor(true),
  );
}
if (btnPlayerProfileCancel) {
  btnPlayerProfileCancel.addEventListener("click", () =>
    closePlayerProfileEditor(false),
  );
}
if (playerProfileModal) {
  playerProfileModal.addEventListener("click", (e) => {
    if (e.target === playerProfileModal) closePlayerProfileEditor(false);
  });
}

function updatePlayerMapMarker() {
  const pEmo = playerProfile.expression || "reposo";
  if (btnMapPlayerAvatar) {
    btnMapPlayerAvatar.classList.add("portrait-static");
    setPortraitEmotion(btnMapPlayerAvatar, pEmo, 0, pEmo);
    btnMapPlayerAvatar.innerHTML = buildPlayerAvatarSVG(playerProfile, 34);
    btnMapPlayerAvatar.title = `${getPlayerDisplayName()} · Editar personaje`;
  }
  if (!sgPlayerMarker) return;
  sgPlayerMarker.classList.add("portrait-static");
  setPortraitEmotion(sgPlayerMarker, pEmo, 0, pEmo);
  if (!ENABLE_LIVING_MAP_AVATARS) {
    sgPlayerMarker.style.display = "none";
    return;
  }
  sgPlayerMarker.style.display = "";
  sgPlayerMarker.innerHTML = buildPlayerAvatarSVG(playerProfile, 34);
  sgPlayerMarker.style.left = `${playerMapPos.x.toFixed(2)}%`;
  sgPlayerMarker.style.top = `${playerMapPos.y.toFixed(2)}%`;
}

function checkWalkDiscovery(px, py) {
  let newlyFound = false;
  Object.entries(LANDMARK_COORDS).forEach(([id, lm]) => {
    if (Math.hypot(px - lm.x, py - lm.y) <= 7.5) {
      if (discoverPlace(id)) newlyFound = true;
    }
  });
  if (newlyFound) refreshStoryUI();
}

function triggerStreetEncounter(walkerId, onDone) {
  const bar = STORY_BARS[walkerId];
  const dlg = pickEncounterDialog(walkerId);
  if (!bar || !dlg || !encounterModal) {
    if (onDone) onDone();
    return;
  }
  const friend = getFriendshipState(walkerId);
  if (encounterAvatar) {
    encounterAvatar.innerHTML = getRivalPortraitSVG(52, walkerId);
    setPortraitEmotion(encounterAvatar, "hablar", 1800, "reposo");
  }
  if (encounterTitle) encounterTitle.textContent = bar.rival;
  if (encounterFriendPill) {
    encounterFriendPill.textContent = friend.label;
    encounterFriendPill.className = `friendship-pill ${friend.cls}`;
    encounterFriendPill.style.display = friend.cls === "neutral" ? "none" : "";
  }
  if (encounterText) {
    encounterText.textContent = dlg.prompt.replace(
      /\{player\}/g,
      getPlayerDisplayName(),
    );
  }
  if (encounterChoices) {
    encounterChoices.innerHTML = "";
    [...dlg.choices].sort(() => Math.random() - 0.5).forEach((ch) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "hud-btn";
      btn.style.textAlign = "left";
      btn.textContent = ch.label;
      btn.addEventListener("click", () => {
        const nextFriend = adjustFriendship(walkerId, ch.delta);
        if (encounterAvatar)
          setPortraitEmotion(encounterAvatar, ch.emo, 0, ch.emo);
        if (encounterFriendPill) {
          encounterFriendPill.textContent = nextFriend.label;
          encounterFriendPill.className = `friendship-pill ${nextFriend.cls}`;
        }
        if (encounterText) encounterText.textContent = ch.reply;
        encounterChoices.innerHTML = "";
        const contBtn = document.createElement("button");
        contBtn.type = "button";
        contBtn.className = "hud-btn";
        contBtn.style.background = "var(--boliche)";
        contBtn.textContent = "Seguir caminando →";
        contBtn.addEventListener("click", () => {
          encounterModal.classList.remove("open");
          refreshStoryUI();
          if (onDone) onDone();
        });
        encounterChoices.appendChild(contBtn);
      });
      encounterChoices.appendChild(btn);
    });
  }
  encounterModal.classList.add("open");
}

function stopPlayerWalk() {
  if (playerWalkTimer) {
    clearInterval(playerWalkTimer);
    playerWalkTimer = null;
  }
  if (activeWalkTargetWalker) {
    activeWalkTargetWalker._waitingForChat = false;
    activeWalkTargetWalker = null;
  }
}

function getBarArrivalCoords(bar) {
  return {
    x: Math.min(95, bar.mapX + 2.8),
    y: Math.min(95, bar.mapY + 2.2),
  };
}

function walkPlayerToAndSelectBar(barId) {
  if (!ENABLE_LIVING_MAP_AVATARS) {
    selectMapBar(barId, true);
    return;
  }
  const bar = STORY_BARS[barId];
  if (!bar) return;
  stopPlayerWalk();
  const arrival = getBarArrivalCoords(bar);
  const tx = arrival.x;
  const ty = arrival.y;
  const dist = Math.hypot(tx - playerMapPos.x, ty - playerMapPos.y);
  if (dist < 2.5) {
    playerMapPos.x = tx;
    playerMapPos.y = ty;
    updatePlayerMapMarker();
    selectMapBar(barId, true);
    return;
  }

  const path = findStreetPath(
    playerMapPos.x,
    playerMapPos.y,
    bar.mapX,
    bar.mapY,
  );
  if (path.length) {
    path[path.length - 1] = [tx, ty];
  } else {
    path.push([tx, ty]);
  }
  let wpIdx = 0;
  const stepSpeed = 1.45;
  playerWalkTimer = setInterval(() => {
    const wp = path[wpIdx];
    if (!wp) {
      playerMapPos.x = tx;
      playerMapPos.y = ty;
      updatePlayerMapMarker();
      checkWalkDiscovery(playerMapPos.x, playerMapPos.y);
      stopPlayerWalk();
      selectMapBar(barId, true);
      return;
    }
    const dx = wp[0] - playerMapPos.x;
    const dy = wp[1] - playerMapPos.y;
    const rem = Math.hypot(dx, dy);
    if (rem <= stepSpeed) {
      playerMapPos.x = wp[0];
      playerMapPos.y = wp[1];
      wpIdx += 1;
      updatePlayerMapMarker();
      checkWalkDiscovery(playerMapPos.x, playerMapPos.y);
      if (wpIdx >= path.length) {
        stopPlayerWalk();
        selectMapBar(barId, true);
        return;
      }
    } else {
      playerMapPos.x += (dx / rem) * stepSpeed;
      playerMapPos.y += (dy / rem) * stepSpeed;
      updatePlayerMapMarker();
      checkWalkDiscovery(playerMapPos.x, playerMapPos.y);
    }
  }, 55);
}

function walkPlayerToWalker(walkerId) {
  const targetW = WALKER_STATE.find((item) => item.id === walkerId);
  if (!targetW) return;
  stopPlayerWalk();
  targetW._waitingForChat = true;
  activeWalkTargetWalker = targetW;

  const arriveAndChat = () => {
    stopPlayerWalk();
    targetW._waitingForChat = true;
    markWalkerMet(walkerId);
    renderWalkers();
    triggerStreetEncounter(walkerId, () => {
      targetW._waitingForChat = false;
    });
  };

  if (
    Math.hypot(targetW.x - playerMapPos.x, targetW.y - playerMapPos.y) < 3.0
  ) {
    arriveAndChat();
    return;
  }

  const path = findStreetPath(
    playerMapPos.x,
    playerMapPos.y,
    targetW.x,
    targetW.y,
  );
  let wpIdx = 0;
  const stepSpeed = 1.45;
  playerWalkTimer = setInterval(() => {
    if (
      Math.hypot(targetW.x - playerMapPos.x, targetW.y - playerMapPos.y) < 2.6
    ) {
      arriveAndChat();
      return;
    }
    const wp = path[wpIdx];
    if (!wp) {
      arriveAndChat();
      return;
    }
    const dx = wp[0] - playerMapPos.x;
    const dy = wp[1] - playerMapPos.y;
    const rem = Math.hypot(dx, dy);
    if (rem <= stepSpeed) {
      playerMapPos.x = wp[0];
      playerMapPos.y = wp[1];
      wpIdx += 1;
      updatePlayerMapMarker();
      checkWalkDiscovery(playerMapPos.x, playerMapPos.y);
      if (wpIdx >= path.length) {
        arriveAndChat();
        return;
      }
    } else {
      playerMapPos.x += (dx / rem) * stepSpeed;
      playerMapPos.y += (dy / rem) * stepSpeed;
      updatePlayerMapMarker();
      checkWalkDiscovery(playerMapPos.x, playerMapPos.y);
    }
  }, 55);
}

const WALKER_DOT_COLORS = {
  girasol: { clothes: "#d4a24e", hair: "#6b4c35" },
  raco: { clothes: "#4b647d", hair: "#3c2b22" },
  bendito: { clothes: "#8c2f3f", hair: "#2b2024" },
  noupinet: { clothes: "#23262b", hair: "#3a3634" },
  cafealba: { clothes: "#35383d", hair: "#dfb068" },
  playasangabriel: { clothes: "#208b8f", hair: "#cfa053" },
};

function renderWalkers() {
  if (!ENABLE_LIVING_MAP_AVATARS || !sgWalkersLayer) return;
  const now = performance.now();
  WALKER_STATE.forEach((w) => {
    const known = isWalkerKnown(w.id);
    if (!w.el) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sg-walker portrait-box emo-reposo";
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        walkPlayerToWalker(w.id);
      });
      sgWalkersLayer.appendChild(btn);
      w.el = btn;
    }
    if (w._lastKnown !== known) {
      w._lastKnown = known;
      w.el.classList.toggle("is-unknown", !known);
      const colors = WALKER_DOT_COLORS[w.id] || {
        clothes: "#4b525c",
        hair: "#2b2622",
      };
      w.el.style.background = !known ? colors.clothes : "";
      w.el.title = known
        ? `${STORY_BARS[w.id] ? STORY_BARS[w.id].rival : w.id} (pulsar para hablar)`
        : "Vecino de San Gabriel (pulsar para acercarse)";
      w.el.innerHTML = known
        ? `${getRivalPortraitSVG(34, w.id)}<span class="sg-walker-bubble" style="display:none;"></span>`
        : `<span class="sg-walker-head" style="background:${colors.hair};"></span><span class="sg-walker-bubble" style="display:none;"></span>`;
    }
    w.el.style.left = `${w.x.toFixed(2)}%`;
    w.el.style.top = `${w.y.toFixed(2)}%`;
    const bEl = w.el.querySelector(".sg-walker-bubble");
    if (bEl) {
      if (known && now < w.bubbleUntil && w.bubbleText) {
        bEl.textContent = w.bubbleText;
        bEl.style.display = "block";
      } else {
        bEl.style.display = "none";
      }
    }
  });
}

function pickWalkerDestination(w) {
  const bar = STORY_BARS[w.id];
  const barOpen = bar && isBarOpenAt(w.id);
  if (barOpen) {
    const bx = Math.max(4, bar.mapX - 2.6);
    const by = Math.min(95, bar.mapY + 2.0);
    const atBar = Math.hypot(w.x - bx, w.y - by) < 3.5;
    if (!atBar || Math.random() < 0.72) {
      return { x: bx, y: by, pauseMs: 24000 + Math.random() * 18000 };
    }
  }
  const landmarkKeys = Object.keys(LANDMARK_COORDS);
  if (landmarkKeys.length && Math.random() < 0.6) {
    const lmKey = landmarkKeys[Math.floor(Math.random() * landmarkKeys.length)];
    const lm = LANDMARK_COORDS[lmKey];
    return {
      x: Math.max(4, Math.min(96, lm.x + (Math.random() - 0.5) * 3)),
      y: Math.max(4, Math.min(96, lm.y + (Math.random() - 0.5) * 3)),
      pauseMs: 14000 + Math.random() * 14000,
    };
  }
  w.wpIdx = (w.wpIdx + 1 + Math.floor(Math.random() * 2)) % w.route.length;
  const pt = w.route[w.wpIdx];
  return { x: pt[0], y: pt[1], pauseMs: 9000 + Math.random() * 9000 };
}

function startMapWalkers() {
  stopMapWalkers();
  if (!ENABLE_LIVING_MAP_AVATARS) {
    if (sgWalkersLayer) sgWalkersLayer.innerHTML = "";
    return;
  }
  const startNow = performance.now();
  WALKER_STATE.forEach((w, idx) => {
    if (!w.idleUntil) {
      w.idleUntil = startNow + 2500 + idx * 1800;
    }
  });
  renderWalkers();
  mapWalkersTimer = setInterval(() => {
    const now = performance.now();
    WALKER_STATE.forEach((w) => {
      if (w._waitingForChat) return;
      if (now < w.idleUntil) return;

      if (!w.path || w.pathIdx >= w.path.length) {
        const dest = pickWalkerDestination(w);
        w.path = findStreetPath(w.x, w.y, dest.x, dest.y);
        w.pathIdx = 0;
        w.currentPauseMs = dest.pauseMs;
        if (!w.path.length) {
          w.idleUntil = now + dest.pauseMs;
          return;
        }
      }

      const wp = w.path[w.pathIdx];
      const dx = wp[0] - w.x;
      const dy = wp[1] - w.y;
      const d = Math.hypot(dx, dy);
      if (d < 0.85) {
        w.x = wp[0];
        w.y = wp[1];
        w.pathIdx += 1;
        if (w.pathIdx >= w.path.length) {
          w.path = [];
          w.pathIdx = 0;
          w.idleUntil = now + (w.currentPauseMs || 12000);
        }
      } else {
        w.x += (dx / d) * 0.45;
        w.y += (dy / d) * 0.45;
      }

      if (isWalkerKnown(w.id) && now > w.bubbleUntil && Math.random() < 0.012) {
        w.bubbleText = w.quips[Math.floor(Math.random() * w.quips.length)];
        w.bubbleUntil = now + 3200;
      }
    });
    renderWalkers();
  }, 550);
}

function stopMapWalkers() {
  if (mapWalkersTimer) {
    clearInterval(mapWalkersTimer);
    mapWalkersTimer = null;
  }
}

const btnMapZoomIn = document.getElementById("btn-map-zoom-in");
const btnMapZoomOut = document.getElementById("btn-map-zoom-out");
const btnMapReset = document.getElementById("btn-map-reset");
if (btnMapZoomIn)
  btnMapZoomIn.addEventListener("click", () => {
    if (sgMap3D) sgMap3D.zoomBy(1.3);
    else zoomSgMap(1.3);
  });
if (btnMapZoomOut)
  btnMapZoomOut.addEventListener("click", () => {
    if (sgMap3D) sgMap3D.zoomBy(0.77);
    else zoomSgMap(0.77);
  });
if (btnMapReset)
  btnMapReset.addEventListener("click", () => {
    if (sgMap3D) sgMap3D.resetView();
    else resetSgMapView();
  });
const btnFocusGoal = document.getElementById("btn-map-focus-goal");
if (btnFocusGoal) {
  btnFocusGoal.addEventListener("click", () => {
    const barId = btnFocusGoal.dataset.barId;
    if (barId && sgMap3D) {
      sgMap3D.focusBar(barId);
    }
  });
}
const sgMapViewSwitch = document.getElementById("sg-map-view-switch");
if (sgMapViewSwitch) {
  syncMapViewSwitchUI();
  sgMapViewSwitch.addEventListener("click", (e) => {
    const btn = e.target.closest(".sg-map-view-btn");
    if (!btn) return;
    const mode = btn.dataset.view === "flat" ? "flat" : "3d";
    sgMapViewMode = mode;
    try {
      localStorage.setItem(MAP_VIEW_MODE_KEY, mode);
    } catch {}
    syncMapViewSwitchUI();
    if (sgMap3D) sgMap3D.setViewMode(mode);
  });
}
window.addEventListener("resize", () => {
  if (storyMapModal && storyMapModal.classList.contains("open")) {
    applySgMapTransform();
    if (sgMap3D) sgMap3D.resize();
  }
});

function showNouPinetTutorialInvite(barInfo = STORY_BARS.noupinet) {
  showRivalDialog({
    barId: "noupinet",
    badge: `🐙 ${barInfo.rival} · ${barInfo.name}`,
    title: "¡Antes de echarnos la partida!",
    html: "«¡Este juego mola una montoná! Antes de poder jugar en El Nou Pinet, tienes que completar el <strong>Tutorial Avanzado</strong>: te enseñaré a <strong>rebotar en las bebidas</strong>, <strong>mover el boliche</strong> y <strong>hacer carambolas</strong>… ¡ya verás qué pasada!»",
    emotion: "celebrar",
    buttons: [
      {
        label: "🚀 Comenzar tutorial",
        primary: true,
        onClick: () => {
          cartaModal.classList.remove("open");
          closeStoryMap();
          startAdvancedTutorial(0, false);
        },
      },
      { label: "Luego", primary: false },
    ],
  });
}

function openCartaForBar(barId) {
  const barInfo = STORY_BARS[barId];
  if (!barInfo) return;
  if (
    barId === "noupinet" &&
    !isAdvTutorialFullyCompleted() &&
    !storyProgress.beatenBars.includes("noupinet")
  ) {
    showNouPinetTutorialInvite(barInfo);
    return;
  }
  const rivalItem = getDailyRivalOrder(barId);
  if (!rivalItem) return;
  const activeEvent = getActiveEventForBar(barId);
  const cartaProg = getCartaCompletionSummary(barId);
  const tactic = getTacticalProfileMeta(barId);
  cartaTitle.textContent =
    activeEvent && activeEvent.mode === "2v2" && activeEvent.inTimeWindow
      ? `📩 Invitación 2 vs 2 · ${barInfo.icon} ${barInfo.name} (${cartaProg.doneCount}/${cartaProg.totalCount})`
      : `📋 Carta · ${barInfo.icon} ${barInfo.name} (${cartaProg.doneCount}/${cartaProg.totalCount})`;
  if (activeEvent && activeEvent.mode === "2v2" && activeEvent.inTimeWindow) {
    cartaRivalInfo.innerHTML =
      render2v2InvitationBox(activeEvent) +
      `<div style="margin-top:6px;"><strong>Hoy piden:</strong> ${rivalItem.label} (${formatEur(rivalItem.price)})</div>`;
    cartaRivalInfo.querySelectorAll("[data-partner-pick]").forEach((pBtn) => {
      pBtn.addEventListener("click", () => {
        const evId = pBtn.dataset.eventId;
        const pId = pBtn.dataset.partnerPick;
        if (evId && pId) {
          selected2v2Partner[evId] = pId;
          openCartaForBar(barId);
        }
      });
    });
  } else {
    const upcoming2v2 =
      activeEvent && activeEvent.mode === "2v2" && !activeEvent.inTimeWindow
        ? `<br><span style="color:#f4c542;">⏰ Invitación 2 vs 2 disponible de ${formatGameTime(activeEvent.fromMin)} a ${formatGameTime(activeEvent.toMin)}.</span>`
        : "";
    cartaRivalInfo.innerHTML =
      `<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;"><strong>Rival:</strong> ${barInfo.rival} (${barInfo.stars}) ${getMasteryBadgeHtml(barId)}</div>` +
      `<div>🎯 <strong>Táctica:</strong> ${tactic.label}${tactic.tacticDesc ? ` — <span style="color:#b8c2ce;">${tactic.tacticDesc}</span>` : ""}</div>` +
      `<div><strong>Hoy pide:</strong> ${rivalItem.label} (${formatEur(rivalItem.price)})</div>` +
      `<em>${barInfo.quip}</em>` +
      upcoming2v2;
  }
  buildCartaButtons(cartaItemsEl, barId, rivalItem, null, activeEvent);
  storyMapModal.classList.remove("open");
  cartaModal.classList.add("open");
}

if (btnStoryMode) btnStoryMode.addEventListener("click", openStoryMap);
const FORFEIT_QUOTES = {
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

function getForfeitStake() {
  if (!isStoryMode || !activeStoryStake || inAdvancedTutorial || tutorialStep)
    return null;
  const matchFinished =
    matchScore.player >= WIN_SCORE || matchScore.ai >= WIN_SCORE;
  if (matchFinished) return null;
  const { barId, item, rivalItem } = activeStoryStake;
  const total = Number((item.price + rivalItem.price).toFixed(2));
  return { barId, item, rivalItem, total };
}

function prepareExitConfirmModal() {
  const textEl = document.getElementById("confirm-exit-text");
  const stake = getForfeitStake();
  if (!textEl) return;
  if (!stake) {
    textEl.textContent = "¿Salir de la partida y volver al mapa?";
    if (btnExitConfirm) btnExitConfirm.textContent = "Salir al mapa";
    return;
  }
  const bar = STORY_BARS[stake.barId];
  const quote =
    FORFEIT_QUOTES[getRivalQuipKey(stake.barId)] ||
    "Si te vas ahora, <strong>la ronda la pagas tú</strong>.";
  const forfeitEmo =
    stake.barId === "noupinet"
      ? "enfadado"
      : getCharacterIdForBar(stake.barId) === "nico"
        ? "triste"
        : "burlon";
  textEl.innerHTML = `
    <span style="display:flex; gap:12px; align-items:flex-start; text-align:left;">
      <span class="portrait-box emo-${forfeitEmo}" style="flex-shrink:0; width:64px; height:64px; border-radius:50%; background:rgba(255,255,255,0.08); border:2px solid #d8a96e;">${getRivalPortraitSVG(64, stake.barId)}</span>
      <span style="display:flex; flex-direction:column; gap:6px; line-height:1.45;">
        <strong style="color:#f6d57a;">${bar ? bar.rival : "El rival"}</strong>
        <span>«${quote}»</span>
        <span style="color:#aeb7c2; font-size:0.84rem;">Abandonar cuenta como derrota: pagas <strong>${stake.item.label}</strong> + <strong>${stake.rivalItem.label}</strong> = <strong style="color:#ff9b9b;">-${formatEur(stake.total)}</strong></span>
      </span>
    </span>`;
  if (btnExitConfirm)
    btnExitConfirm.textContent = `Pagar ${formatEur(stake.total)} y salir`;
}

function chargeRoundOnForfeit() {
  const stake = getForfeitStake();
  if (!stake) return;
  storyProgress.wallet = Math.max(
    0,
    Number((storyProgress.wallet - stake.total).toFixed(2)),
  );
  storyProgress.tabPaid += stake.total;
  saveStoryProgress();
  activeStoryStake = null;
  isStoryMode = false;
  setObstacleDrinkAppearance(null);
  refreshStoryUI();
}

if (btnExitMatch && confirmExitModal) {
  btnExitMatch.addEventListener("click", () => {
    prepareExitConfirmModal();
    confirmExitModal.classList.add("open");
  });
}
if (btnExitCancel && confirmExitModal) {
  btnExitCancel.addEventListener("click", () =>
    confirmExitModal.classList.remove("open"),
  );
}
if (btnExitConfirm && confirmExitModal) {
  btnExitConfirm.addEventListener("click", () => {
    confirmExitModal.classList.remove("open");
    chargeRoundOnForfeit();
    if (tutorialStep || inAdvancedTutorial) {
      tutorialStep = 0;
      tutorialAwaitingAck = false;
      isAdvDemoShot = false;
      setObstacleDrinkAppearance(null);
      tutorialTargetGroup.visible = false;
      tutorialShotTargetGroup.visible = false;
      if (tutorialTopWrap)
        tutorialTopWrap.classList.remove(
          "is-centered",
          "is-adv-docked",
          "is-speaking",
        );
      if (tutorialBackdrop) tutorialBackdrop.classList.remove("open");
      updateTutorialHand();
      if (tutorialCard) tutorialCard.style.display = "none";
    }
    openStoryMap();
  });
}
if (devHudControls) {
  devHudControls.style.display = isDevMode() ? "inline-flex" : "none";
}

// Developer menu dropdown + secret 5-tap logo activation
const btnDevMenu = document.getElementById("btn-dev-menu");
const devMenuPopover = document.getElementById("dev-menu-popover");
if (btnDevMenu && devMenuPopover) {
  btnDevMenu.addEventListener("click", (e) => {
    e.stopPropagation();
    devMenuPopover.classList.toggle("open");
  });
  document.addEventListener("click", (e) => {
    if (!e.target.closest("#dev-menu-wrap")) {
      devMenuPopover.classList.remove("open");
    }
  });
}
const btnDevAddCash = document.getElementById("btn-dev-add-cash");
if (btnDevAddCash) {
  btnDevAddCash.addEventListener("click", () => {
    storyProgress.wallet = Number((storyProgress.wallet + 10).toFixed(2));
    saveStoryProgress();
    refreshStoryUI();
  });
}
const btnDevRivalsEditor = document.getElementById("btn-dev-rivals-editor");
if (btnDevRivalsEditor) {
  btnDevRivalsEditor.addEventListener("click", () => {
    if (devMenuPopover) devMenuPopover.classList.remove("open");
    activeAvatarCategory = "shirtStyle";
    openPlayerProfileEditor("girasol");
  });
}
const btnDevTogglePlaces = document.getElementById("btn-dev-toggle-places");
if (btnDevTogglePlaces) {
  btnDevTogglePlaces.addEventListener("click", () => {
    devShowAllPlaces = !devShowAllPlaces;
    refreshStoryUI();
    if (devMenuPopover) devMenuPopover.classList.remove("open");
  });
}
let devShowComingSoon = false;
const btnDevToggleComingSoon = document.getElementById(
  "btn-dev-toggle-coming-soon",
);
if (btnDevToggleComingSoon) {
  btnDevToggleComingSoon.addEventListener("click", () => {
    devShowComingSoon = !devShowComingSoon;
    btnDevToggleComingSoon.textContent = `🚧 Ver próximos: ${devShowComingSoon ? "SÍ" : "NO"}`;
    refreshStoryUI();
    if (devMenuPopover) devMenuPopover.classList.remove("open");
  });
}
const btnDevWinScore = document.getElementById("btn-dev-win-score");
if (btnDevWinScore) {
  const WIN_SCORE_CYCLE = [11, 1, 3, 5];
  const syncDevWinScoreLabel = () => {
    btnDevWinScore.textContent = `🏆 Puntos partida: ${WIN_SCORE}`;
    if (selectWinScore) selectWinScore.value = String(WIN_SCORE);
  };
  syncDevWinScoreLabel();
  btnDevWinScore.addEventListener("click", () => {
    const idx = WIN_SCORE_CYCLE.indexOf(WIN_SCORE);
    WIN_SCORE = WIN_SCORE_CYCLE[(idx + 1) % WIN_SCORE_CYCLE.length];
    syncDevWinScoreLabel();
  });
}
const btnDevUnlockAll = document.getElementById("btn-dev-unlock-all");
if (btnDevUnlockAll) {
  btnDevUnlockAll.addEventListener("click", () => {
    const allPlayableBars = Object.keys(STORY_BARS).filter(
      (id) => !STORY_BARS[id].comingSoon,
    );
    storyProgress.unlockedBars = [...allPlayableBars];
    storyProgress.beatenBars = [...allPlayableBars];
    storyProgress.discoveredPlaces = [
      ...Object.keys(STORY_BARS),
      ...Object.keys(LANDMARK_COORDS),
    ];
    devShowAllPlaces = true;
    saveStoryProgress();
    refreshStoryUI();
    if (devMenuPopover) devMenuPopover.classList.remove("open");
  });
}
function stepStoryProgressDev(delta) {
  if (!Array.isArray(storyProgress.beatenBars)) storyProgress.beatenBars = [];
  if (!Array.isArray(storyProgress.unlockedBars))
    storyProgress.unlockedBars = ["girasol"];
  if (!Array.isArray(storyProgress.discoveredPlaces))
    storyProgress.discoveredPlaces = ["girasol"];
  const doneCh = getCompletedChallenges();

  if (delta > 0) {
    const nextCh = STORY_CHALLENGES.find(
      (c) =>
        !doneCh.includes(c.id) &&
        c.requires.every((req) => doneCh.includes(req)),
    );
    if (nextCh) {
      doneCh.push(nextCh.id);
      if (nextCh.mode === "1v1") {
        if (!storyProgress.beatenBars.includes(nextCh.barId))
          storyProgress.beatenBars.push(nextCh.barId);
      }
      if (!storyProgress.unlockedBars.includes(nextCh.barId))
        storyProgress.unlockedBars.push(nextCh.barId);
      if (!storyProgress.discoveredPlaces.includes(nextCh.barId))
        storyProgress.discoveredPlaces.push(nextCh.barId);
      for (const ch of STORY_CHALLENGES) {
        if (
          !doneCh.includes(ch.id) &&
          ch.requires.every((req) => doneCh.includes(req))
        ) {
          if (!storyProgress.unlockedBars.includes(ch.barId))
            storyProgress.unlockedBars.push(ch.barId);
          if (!storyProgress.discoveredPlaces.includes(ch.barId))
            storyProgress.discoveredPlaces.push(ch.barId);
        }
      }
    }
  } else if (delta < 0) {
    const lastDoneId = doneCh.pop();
    if (lastDoneId) {
      const ch = STORY_CHALLENGES.find((c) => c.id === lastDoneId);
      if (ch && ch.mode === "1v1") {
        storyProgress.beatenBars = storyProgress.beatenBars.filter(
          (id) => id !== ch.barId,
        );
      }
      const keepUnlocked = new Set(["girasol"]);
      for (const c of STORY_CHALLENGES) {
        if (
          doneCh.includes(c.id) ||
          c.requires.every((req) => doneCh.includes(req))
        ) {
          keepUnlocked.add(c.barId);
        }
      }
      storyProgress.unlockedBars = [...keepUnlocked];
    }
  }

  saveStoryProgress();
  refreshStoryUI();
  syncMap3DNpcs();
  if (selectedMapBarId) {
    selectMapBar(selectedMapBarId, false);
  }
}
const btnDevStoryPrev = document.getElementById("btn-dev-story-prev");
if (btnDevStoryPrev) {
  btnDevStoryPrev.addEventListener("click", () => stepStoryProgressDev(-1));
}
const btnDevStoryNext = document.getElementById("btn-dev-story-next");
if (btnDevStoryNext) {
  btnDevStoryNext.addEventListener("click", () => stepStoryProgressDev(1));
}
const btnDevFinale = document.getElementById("btn-dev-finale");
if (btnDevFinale) {
  btnDevFinale.addEventListener("click", () => {
    if (devMenuPopover) devMenuPopover.classList.remove("open");
    openStoryFinaleCelebration();
  });
}
const btnDevMenuFinale = document.getElementById("btn-dev-menu-finale");
if (btnDevMenuFinale) {
  btnDevMenuFinale.addEventListener("click", () => {
    if (devMenuPopover) devMenuPopover.classList.remove("open");
    openStoryFinaleCelebration();
  });
}
function sanitizePlayerProfileLockedItems() {
  if (!playerProfile || !PLAYER_AVATAR_CATALOG) return;
  let changed = false;
  Object.entries(PLAYER_AVATAR_CATALOG).forEach(([key, cat]) => {
    if (!cat || !Array.isArray(cat.items)) return;
    const currentId = playerProfile[key];
    const currentOpt = cat.items.find((it) => it && it.id === currentId);
    if (currentOpt && currentOpt.unlockBar) {
      const fallback = cat.items.find((it) => it && !it.unlockBar);
      if (fallback) {
        playerProfile[key] = fallback.id;
        changed = true;
      }
    }
  });
  if (changed) savePlayerProfile();
}

function executeStoryReset({ keepUpgrades = false } = {}) {
  try {
    if (keepUpgrades) {
      const keptCosmeticsBars = Array.from(
        new Set([
          ...(storyCarryover?.keptCosmeticsBars || []),
          ...(storyProgress?.beatenBars || []),
        ]),
      );
      const keptMastery = { ...(storyCarryover?.keptMastery || {}) };
      Object.keys(STORY_BARS).forEach((id) => {
        const lvl = getBarMasteryLevel(id);
        if (lvl > 0) keptMastery[id] = lvl;
      });
      localStorage.setItem(
        STORY_CARRYOVER_KEY,
        JSON.stringify({ keptCosmeticsBars, keptMastery }),
      );
    } else {
      localStorage.removeItem(STORY_CARRYOVER_KEY);
      sanitizePlayerProfileLockedItems();
    }
    localStorage.removeItem(STORY_STORAGE_KEY);
    localStorage.removeItem("petanca3d_welcome_tour_v1");
    localStorage.removeItem("petanca3d_intro_seen_v1");
    localStorage.removeItem(ADV_COMPLETED_STORAGE_KEY);
    localStorage.removeItem(MET_WALKERS_KEY);
  } catch {}
  window.location.reload();
}

function resetStoryProgressForAll() {
  let modal = document.getElementById("reset-choice-modal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "reset-choice-modal";
    modal.style.cssText =
      "position:fixed;inset:0;z-index:200;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(8,12,18,0.78);backdrop-filter:blur(4px);";
    modal.innerHTML = `
      <div style="width:min(420px,100%);background:#17212b;border:1px solid rgba(255,255,255,0.16);border-radius:14px;padding:18px;color:#eef3f8;box-shadow:0 18px 42px rgba(0,0,0,0.55);display:flex;flex-direction:column;gap:12px;">
        <div style="font-size:1.05rem;font-weight:800;">🔄 Reiniciar partida</div>
        <div style="font-size:0.86rem;line-height:1.45;color:#c7d2de;">
          Elige si quieres empezar completamente desde cero (restaurando niveles de personajes e ítems desbloqueados) o reiniciar la historia conservando tus mejoras.
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;margin-top:4px;">
          <button type="button" id="btn-reset-full" class="hud-btn" style="background:rgba(232,110,84,0.28);border-color:rgba(232,110,84,0.65);font-weight:700;">🔄 Restaurar todo (estado original)</button>
          <button type="button" id="btn-reset-keep" class="hud-btn" style="background:var(--boliche);font-weight:700;">⭐ Reiniciar manteniendo niveles e ítems</button>
          <button type="button" id="btn-reset-cancel" class="hud-btn" style="opacity:0.85;">Cancelar</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    modal
      .querySelector("#btn-reset-full")
      .addEventListener("click", () =>
        executeStoryReset({ keepUpgrades: false }),
      );
    modal
      .querySelector("#btn-reset-keep")
      .addEventListener("click", () =>
        executeStoryReset({ keepUpgrades: true }),
      );
    modal.querySelector("#btn-reset-cancel").addEventListener("click", () => {
      modal.style.display = "none";
    });
  }
  modal.style.display = "flex";
}

const btnIntroReset = document.getElementById("btn-intro-reset");
if (btnIntroReset) {
  btnIntroReset.addEventListener("click", resetStoryProgressForAll);
}

const btnDevResetSave = document.getElementById("btn-dev-reset-save");
if (btnDevResetSave) {
  btnDevResetSave.addEventListener("click", () => {
    if (
      !confirm(
        "¿Reiniciar saldo, bares desbloqueados y el tour inicial de Curtis?",
      )
    )
      return;
    try {
      localStorage.removeItem(STORY_STORAGE_KEY);
      localStorage.removeItem(STORY_CARRYOVER_KEY);
      localStorage.removeItem("petanca3d_welcome_tour_v1");
      localStorage.removeItem("petanca3d_intro_seen_v1");
      localStorage.removeItem(PLAYER_PROFILE_KEY);
      localStorage.removeItem(ADV_COMPLETED_STORAGE_KEY);
      localStorage.removeItem(MET_WALKERS_KEY);
    } catch {}
    window.location.reload();
  });
}
const btnDevHide = document.getElementById("btn-dev-hide");
if (btnDevHide) {
  btnDevHide.addEventListener("click", () => {
    try {
      localStorage.setItem(DEV_STORAGE_KEY, "0");
    } catch {}
    if (devMenuPopover) devMenuPopover.classList.remove("open");
    refreshStoryUI();
  });
}

{
  let logoTapCount = 0;
  let logoTapTimer = null;
  document.querySelectorAll(".story-map-logo").forEach((logoEl) => {
    logoEl.addEventListener("click", () => {
      logoTapCount += 1;
      clearTimeout(logoTapTimer);
      logoTapTimer = setTimeout(() => {
        logoTapCount = 0;
      }, 2200);
      if (logoTapCount < 5) return;
      logoTapCount = 0;

      if (isDevMode()) {
        try {
          localStorage.setItem(DEV_STORAGE_KEY, "0");
        } catch {}
        refreshStoryUI();
        return;
      }
      if (isLocalDevHost()) {
        try {
          localStorage.removeItem(DEV_STORAGE_KEY);
        } catch {}
        refreshStoryUI();
        return;
      }
      const key = window.prompt("🛠️ Modo desarrollador — Introduce la clave:");
      if (key && isValidDevPass(key)) {
        try {
          localStorage.setItem(DEV_STORAGE_KEY, "1");
        } catch {}
        refreshStoryUI();
      }
    });
  });
}
if (btnStoryClose) btnStoryClose.addEventListener("click", closeStoryMap);
if (btnMapTutorial)
  btnMapTutorial.addEventListener("click", startTutorialStep1);
if (btnMapIntro) btnMapIntro.addEventListener("click", openIntroModal);
if (btnStoryStats) {
  btnStoryStats.addEventListener("click", (e) => {
    e.stopPropagation();
    storyStatsEl.classList.toggle("open");
  });
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".story-stats-wrap")) {
      storyStatsEl.classList.remove("open");
    }
  });
}
btnCartaBack.addEventListener("click", () => {
  cartaModal.classList.remove("open");
  openStoryMap();
});
btnResultMap.addEventListener("click", () => {
  storyResultModal.classList.remove("open");
  openStoryMap();
});
btnResultRematch.addEventListener("click", () => {
  storyResultModal.classList.remove("open");
  if (activeStoryStake) {
    openCartaForBar(activeStoryStake.barId);
  } else {
    startMatch();
  }
});

document.querySelectorAll("[data-bar]").forEach((opt) => {
  opt.addEventListener("click", () => {
    const nextStyle = opt.dataset.bar;
    if (!storyProgress.unlockedBars.includes(nextStyle) && !isDevMode()) return;
    isStoryMode = false;
    customMatchConfig = null;
    activeStoryStake = null;
    setObstacleDrinkAppearance(null);
    barDropdown.classList.remove("open");
    btnBarMenu.setAttribute("aria-expanded", "false");
    if (nextStyle === currentBar) return;

    if (isMatchInProgress()) {
      pendingBarStyle = nextStyle;
      confirmBarModal.classList.add("open");
    } else {
      applyBarSelection(nextStyle);
    }
  });
});

btnBarCancel.addEventListener("click", () => {
  pendingBarStyle = null;
  confirmBarModal.classList.remove("open");
});

btnBarConfirm.addEventListener("click", () => {
  const style = pendingBarStyle;
  pendingBarStyle = null;
  confirmBarModal.classList.remove("open");
  if (style) applyBarSelection(style);
});

window.addEventListener("pointerdown", (e) => {
  if (!e.target.closest(".bar-menu-wrap")) {
    barDropdown.classList.remove("open");
    btnBarMenu.setAttribute("aria-expanded", "false");
  }
});

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

/* =========================================================
   MAIN LOOP
   ========================================================= */
let _animateErrorLogged = false;
function animate() {
  requestAnimationFrame(animate);
  try {
    if (keys.left) {
      camTravelTarget = null;
      camYaw = Math.max(-0.95, camYaw - 0.025);
    }
    if (keys.right) {
      camTravelTarget = null;
      camYaw = Math.min(0.95, camYaw + 0.025);
    }

    // Smooth camera traveling (e.g. elevated centered view for end-of-round scoring)
    if (camTravelTarget) {
      camYaw += (camTravelTarget.yaw - camYaw) * 0.085;
      camPitch += (camTravelTarget.pitch - camPitch) * 0.085;
      camZoom += (camTravelTarget.zoom - camZoom) * 0.085;
      if (
        Math.abs(camTravelTarget.yaw - camYaw) < 0.004 &&
        Math.abs(camTravelTarget.pitch - camPitch) < 0.004 &&
        Math.abs(camTravelTarget.zoom - camZoom) < 0.004
      ) {
        camYaw = camTravelTarget.yaw;
        camPitch = camTravelTarget.pitch;
        camZoom = camTravelTarget.zoom;
        camTravelTarget = null;
      }
    }

    // Smoothly animate reserve-to-table disc spawn, AI prep, or lateral sliding lift
    if (discSpawnAnim && activeDisc && !isMoving) {
      const elapsed = performance.now() - discSpawnAnim.startTime;
      const t = Math.min(1, Math.max(0, elapsed / discSpawnAnim.duration));
      const ease = 1 - Math.pow(1 - t, 3);
      const arc = Math.sin(t * Math.PI) * 0.42;
      const settle =
        t > 0.82 ? Math.sin(((t - 0.82) / 0.18) * Math.PI) * 0.045 : 0;
      activeDisc.mesh.position.x =
        discSpawnAnim.startX +
        (discSpawnAnim.endX - discSpawnAnim.startX) * ease;
      activeDisc.mesh.position.z =
        discSpawnAnim.startZ +
        (discSpawnAnim.endZ - discSpawnAnim.startZ) * ease;
      activeDisc.mesh.position.y =
        DISC_H / 2 +
        (discSpawnAnim.startY - DISC_H / 2) * (1 - ease) +
        arc +
        settle;
      activeDisc.mesh.rotation.x = discSpawnAnim.tiltStart * (1 - ease);
      activeDisc.mesh.scale.setScalar(0.8 + 0.2 * ease);
      if (t >= 1) {
        finishDiscSpawnAnim();
      }
    } else if (aiPrep) {
      stepAIPrep();
    } else if (activeDisc && !isMoving) {
      const targetY = dragMode === "slide" ? DISC_H / 2 + 0.18 : DISC_H / 2;
      activeDisc.mesh.position.y +=
        (targetY - activeDisc.mesh.position.y) * 0.25;
    }

    // Orbiting 3D camera with zoom & pitch, smoothly tracking falling discs when any fly off the table
    const sizeScale = TABLE_SIZE / 10;
    const aspectFactor =
      camera.aspect < 1 ? 1.12 / Math.max(0.5, camera.aspect) : 1.0;
    const baseDist = 11.6 * sizeScale * aspectFactor * camZoom;
    if (scene.fog) {
      scene.fog.near = Math.max(16, baseDist * 1.35);
      scene.fog.far = Math.max(36, baseDist * 2.6);
    }
    const horizDist = Math.cos(camPitch) * baseDist;
    const camY = Math.sin(camPitch) * baseDist;
    // Smoothly slide the chair; ease back to center during automatic camera travels or tutorials
    if (camTravelTarget || tutorialStep) {
      if (camPanTarget !== 0) {
        camPanTarget = 0;
        syncChairKnobUI();
      }
    }
    if (camTravelTarget || tutorialStep || !classicCameraMode) {
      if (camPanZTarget !== 0) {
        camPanZTarget = 0;
      }
    }
    camPanX += (camPanTarget - camPanX) * (classicCameraMode ? 0.18 : 0.07);
    camPanZ += (camPanZTarget - camPanZ) * 0.18;

    if (!aimGroup.visible && trajGroup.visible) {
      trajGroup.visible = false;
    }
    if (tieGuideRings.length) {
      const pulse =
        0.35 + 0.65 * (0.5 + 0.5 * Math.sin(performance.now() * 0.008));
      for (const m of tieGuideRings) {
        if (m.material) m.material.opacity = pulse;
      }
    }
    const panRightX = Math.cos(camYaw) * camPanX;
    const panRightZ = -Math.sin(camYaw) * camPanX + camPanZ;
    camera.position.set(
      Math.sin(camYaw) * horizDist + panRightX,
      camY,
      Math.cos(camYaw) * horizDist + panRightZ,
    );

    const activeFalling = fallingDiscs.filter(
      (f) => !f.settled && f.trackCamera,
    );
    let targetLookX = 0;
    let targetLookY = 0;
    let targetLookZ = 0.15;
    if (activeFalling.length > 0) {
      let sx = 0;
      let sy = 0;
      let sz = 0;
      for (const f of activeFalling) {
        sx += f.mesh.position.x;
        sy += f.mesh.position.y;
        sz += f.mesh.position.z;
      }
      const n = activeFalling.length;
      targetLookX = (sx / n) * 0.6;
      targetLookY = Math.max(FLOOR_Y * 0.45, (sy / n) * 0.55);
      targetLookZ = (sz / n) * 0.6;
    }
    camLookCurrent.x += (targetLookX - camLookCurrent.x) * 0.08;
    camLookCurrent.y += (targetLookY - camLookCurrent.y) * 0.08;
    camLookCurrent.z += (targetLookZ - camLookCurrent.z) * 0.08;
    camPanLook.set(
      camLookCurrent.x + panRightX,
      camLookCurrent.y,
      camLookCurrent.z + panRightZ,
    );
    camera.lookAt(camPanLook);

    stepPhysics();
    stepWetRings();
    stepDrinkSteam(0.016);

    // Animate falling discs with real velocity, gravity, single floor bounce, and keep them on the floor
    if (fallingDiscs.length) {
      const stillFalling = [];
      for (const f of fallingDiscs) {
        const floorLevel = FLOOR_Y + f.halfH;
        f.vy -= 0.016;
        f.mesh.position.x += f.vx;
        f.mesh.position.y += f.vy;
        f.mesh.position.z += f.vz;
        f.mesh.rotation.x += f.rx;
        f.mesh.rotation.z += f.rz;

        if (f.mesh.position.y <= floorLevel) {
          const impactVy = Math.abs(f.vy);
          const floorSurface =
            currentBar === "playasangabriel"
              ? "sand"
              : currentBar === "elllaut"
                ? "turf"
                : "hard";
          if (f.soundBounceCount === 0 && impactVy > 0.04) {
            playDiscFloorHitSound(impactVy, {
              isBoliche: f.isBoliche,
              surface: floorSurface,
              isBounce: false,
              key: f.audioKey,
            });
            f.soundBounceCount = 1;
          } else if (f.soundBounceCount === 1 && impactVy > 0.03) {
            playDiscFloorHitSound(impactVy, {
              isBoliche: f.isBoliche,
              surface: floorSurface,
              isBounce: true,
              key: f.audioKey,
            });
            f.soundBounceCount = 2;
          }
          f.mesh.position.y = floorLevel;
          if (f.bounceCount === 0 && Math.abs(f.vy) > 0.08) {
            f.vy = -f.vy * 0.24;
            f.vx *= 0.55;
            f.vz *= 0.55;
            f.rx *= 0.25;
            f.rz *= 0.25;
            f.bounceCount = 1;
            stillFalling.push(f);
          } else {
            f.vy = 0;
            f.vx *= 0.84;
            f.vz *= 0.84;
            f.rx = 0;
            f.rz = 0;
            f.mesh.rotation.x = 0;
            f.mesh.rotation.z = 0;
            if (Math.hypot(f.vx, f.vz) < 0.008) {
              f.settled = true;
              fallenFloorMeshes.push(f.mesh);
            } else {
              stillFalling.push(f);
            }
          }
        } else {
          stillFalling.push(f);
        }
      }
      fallingDiscs = stillFalling;
    }

    updateClosestIndicator();
    if (!storyMapModal || !storyMapModal.classList.contains("open")) {
      renderer.render(scene, camera);
    }
  } catch (err) {
    if (!_animateErrorLogged) {
      _animateErrorLogged = true;
      console.error("Error in render loop:", err);
    }
  }
}

try {
  refreshStoryUI();
} catch (err) {
  console.error("Error in initial refreshStoryUI:", err);
}
try {
  applyBarSelection(selectedMapBarId, false, { force: true });
} catch (err) {
  console.error("Error in initial applyBarSelection:", err);
}
animate();

function renderIntroProgress() {
  if (!introProgressBox) return;
  const beatenCount = storyProgress.beatenBars.length;
  const totalCount = STORY_ORDER.length;
  const nextBarId = STORY_ORDER.find(
    (id) => !storyProgress.beatenBars.includes(id),
  );
  const nextBarName = nextBarId
    ? `${STORY_BARS[nextBarId].icon} ${STORY_BARS[nextBarId].name}`
    : "🏆 ¡Barrio completado!";
  introProgressBox.innerHTML =
    `<strong>Tu progreso:</strong> 📅 Día ${storyProgress.day} · 💶 ${formatEur(storyProgress.wallet)} · Bares superados: <strong>${beatenCount}/${totalCount}</strong><br>` +
    `<strong>Siguiente reto:</strong> ${nextBarName}`;
  if (btnIntroStory) {
    const hasProgress = storyProgress.day > 1 || beatenCount > 0;
    btnIntroStory.textContent = hasProgress
      ? `🗺️ Continuar (Día ${storyProgress.day})`
      : "🗺️ Comenzar";
  }
}

function openIntroModal() {
  renderIntroProgress();
  introModal.classList.add("open");
}

function closeIntroModal() {
  introModal.classList.remove("open");
}
function updateTutorialHand() {
  if (!tutorialHand) return;
  if (
    !tutorialStep ||
    tutorialAwaitingAck ||
    dragMode ||
    isMoving ||
    waitingDrawChoice ||
    roundOver
  ) {
    tutorialHand.style.display = "none";
    return;
  }
  tutorialHand.classList.remove(
    "mode-orbit",
    "mode-slide",
    "mode-pull",
    "mode-zoom",
  );

  if (tutorialStep === 1 || tutorialStep === 2) {
    tutorialHand.style.left = `${Math.round(window.innerWidth * 0.65)}px`;
    tutorialHand.style.top = `${Math.round(window.innerHeight * 0.48)}px`;
    tutorialHand.classList.add(tutorialStep === 1 ? "mode-orbit" : "mode-zoom");
    tutorialHand.style.display = "block";
    return;
  }

  if (tutorialStep === 3) {
    tutorialHand.style.display = "none";
    return;
  }

  if (activeDisc) {
    const v = new THREE.Vector3(activeDisc.x, DISC_H * 0.8, activeDisc.z);
    v.project(camera);
    const sx = (v.x * 0.5 + 0.5) * window.innerWidth;
    const sy = (-v.y * 0.5 + 0.5) * window.innerHeight;
    tutorialHand.style.left = `${Math.round(sx)}px`;
    tutorialHand.style.top = `${Math.round(sy)}px`;
    tutorialHand.classList.add(tutorialStep === 4 ? "mode-slide" : "mode-pull");
    tutorialHand.style.display = "block";
  } else {
    tutorialHand.style.display = "none";
  }
}

function completeAndAdvanceTutorial(
  nextStep,
  totalDelayMs = 850,
  onBeforeShow = null,
) {
  if (tutorialStepTimer) clearTimeout(tutorialStepTimer);
  playSuccessChime(false);
  if (tutorialHand) tutorialHand.style.display = "none";
  if (tutorialCard && tutorialBadge) {
    tutorialBadge.textContent = "✓ ¡Hecho!";
    tutorialCard.classList.add("is-done");
    setTimeout(
      () => {
        if (tutorialCard) tutorialCard.classList.add("is-leaving");
      },
      Math.max(220, totalDelayMs - 320),
    );
  }
  tutorialStepTimer = setTimeout(() => {
    tutorialStepTimer = null;
    if (tutorialCard) tutorialCard.classList.remove("is-done", "is-leaving");
    if (onBeforeShow) onBeforeShow();
    setTutorialStep(nextStep);
  }, totalDelayMs);
}

function showRivalDialog({
  badge,
  title,
  html,
  buttons = [],
  emotion = "hablar",
  barId = null,
  voiceDelayMs = 0,
}) {
  if (
    !tutorialCard ||
    !tutorialBadge ||
    !tutorialTitle ||
    !tutorialText ||
    !rivalChoiceRow
  )
    return;
  updateRivalPortraits();
  const speaker = document.getElementById("tutorial-speaker");
  if (barId && speaker) {
    speaker.innerHTML = getRivalPortraitSVG(92, barId);
  }
  setPortraitEmotion(
    speaker,
    emotion,
    emotion === "hablar" ? 2400 : 0,
    "reposo",
  );
  rivalDialogOpen = true;
  if (rivalToast) rivalToast.classList.remove("visible");
  if (tutorialHand) tutorialHand.style.display = "none";
  if (btnTutorialExit) btnTutorialExit.style.display = "none";
  if (btnTutorialSkipBasic) btnTutorialSkipBasic.style.display = "none";
  if (tutorialAckRow) tutorialAckRow.style.display = "none";
  if (tutorialActions) tutorialActions.style.display = "none";
  tutorialCard.classList.remove("is-done", "is-leaving");
  const playerName = getPlayerDisplayName();
  tutorialBadge.textContent = String(badge || "").replace(
    /\{player\}/g,
    playerName,
  );
  tutorialTitle.textContent = String(title || "").replace(
    /\{player\}/g,
    playerName,
  );
  const resolvedDialogHtml = String(html || "").replace(
    /\{player\}/g,
    playerName,
  );
  const dialogCharId = getCharacterIdForBar(barId || getRivalBarId());
  renderDialogTypewriter(tutorialText, resolvedDialogHtml, {
    characterId: dialogCharId,
    emotion,
    startDelayMs: voiceDelayMs,
  });
  rivalChoiceRow.innerHTML = "";
  buttons.forEach((b) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "hud-btn";
    if (b.primary) btn.style.background = "var(--boliche)";
    if (b.fullWidth) {
      btn.style.width = "100%";
      btn.style.textAlign = "left";
    }
    btn.textContent = b.label;
    btn.addEventListener("click", () => {
      closeRivalDialog();
      if (b.onClick) b.onClick();
    });
    rivalChoiceRow.appendChild(btn);
  });
  rivalChoiceRow.style.display = buttons.length ? "flex" : "none";
  tutorialCard.style.display = "flex";
  if (tutorialTopWrap) {
    tutorialTopWrap.classList.add("is-centered");
    tutorialTopWrap.style.zIndex = "63";
  }
  if (tutorialBackdrop) {
    tutorialBackdrop.classList.add("open");
    tutorialBackdrop.style.zIndex = "62";
  }
}

function closeRivalDialog() {
  if (
    !rivalDialogOpen &&
    (!rivalChoiceRow || rivalChoiceRow.style.display === "none")
  )
    return;
  rivalDialogOpen = false;
  cancelDialogTypewriter(tutorialText);
  if (rivalChoiceRow) {
    rivalChoiceRow.style.display = "none";
    rivalChoiceRow.innerHTML = "";
  }
  if (btnTutorialExit) btnTutorialExit.style.display = "";
  if (btnTutorialSkipBasic) {
    btnTutorialSkipBasic.style.display =
      !inAdvancedTutorial && tutorialStep >= 1 && tutorialStep <= 11
        ? ""
        : "none";
  }
  if (tutorialTopWrap) tutorialTopWrap.style.zIndex = "";
  if (tutorialBackdrop) tutorialBackdrop.style.zIndex = "";
  if (!tutorialStep) {
    if (tutorialCard) tutorialCard.style.display = "none";
    if (tutorialTopWrap) tutorialTopWrap.classList.remove("is-centered");
    if (tutorialBackdrop) tutorialBackdrop.classList.remove("open");
  }
}

function showTutorialReminder(msg) {
  if (!tutorialCard || !tutorialText || !tutorialBadge) return;
  tutorialAwaitingAck = true;
  if (tutorialHand) tutorialHand.style.display = "none";
  if (tutorialTopWrap) tutorialTopWrap.classList.add("is-centered");
  if (tutorialBackdrop) tutorialBackdrop.classList.add("open");
  if (tutorialAckRow) tutorialAckRow.style.display = "flex";
  if (tutorialActions) tutorialActions.style.display = "none";
  tutorialBadge.textContent = "😅 Nico · Perdón…";
  renderDialogTypewriter(tutorialText, msg, {
    characterId: "nico",
    emotion: "sorprendido",
  });
  tutorialCard.style.display = "flex";
}

function dockTutorialCard() {
  cancelDialogTypewriter(tutorialText);
  tutorialAwaitingAck = false;
  if (tutorialTopWrap) tutorialTopWrap.classList.remove("is-centered");
  if (tutorialBackdrop) tutorialBackdrop.classList.remove("open");
  if (tutorialAckRow) tutorialAckRow.style.display = "none";
  if (tutorialStep === 11) {
    finishRoundByScoring();
  } else if (tutorialStep >= 101) {
    const idx = tutorialStep - 101;
    const stepCfg = advTutorialSteps[idx];
    const hasSol = Boolean(
      stepCfg && stepCfg.solution && stepCfg.solution.enabled,
    );
    if (tutorialTopWrap) tutorialTopWrap.classList.add("is-adv-docked");
    if (btnTutorialSolveTop)
      btnTutorialSolveTop.style.display = hasSol ? "" : "none";
    if (btnTutorialInfoTop) btnTutorialInfoTop.style.display = "";
    if (tutorialBadge)
      tutorialBadge.textContent = `🐙 Avanzado ${idx + 1} / ${advTutorialSteps.length}`;
    if (stepCfg) setAdvDockedBubbleText(getAdvShortPrompt(stepCfg));
  } else {
    if (tutorialStep) setTutorialStepCopy(tutorialStep);
    setTimeout(updateTutorialHand, 40);
  }
}

function setTutorialStepCopy(step) {
  if (!tutorialBadge || !tutorialTitle || !tutorialText) return;
  if (step === 1) {
    tutorialBadge.textContent = "😅 Nico · Paso 1 de 11";
    tutorialTitle.textContent = "Girar la cámara";
    tutorialText.innerHTML =
      "H-hola… soy Nico. No soy muy bueno explicando, pero… si arrastras fuera de la ficha puedes <strong>girar la cámara</strong>. Yo siempre me mareo un poco.<br><br>👇 <strong>Gira un poco la cámara</strong>, porfa.";
  } else if (step === 2) {
    tutorialZoomed = false;
    tutorialBadge.textContent = "😅 Nico · Paso 2 de 11";
    tutorialTitle.textContent = "Hacer zoom";
    tutorialText.innerHTML =
      "Perdón si molesto… con la <strong>rueda del ratón</strong> (o <strong>pellizcando con dos dedos</strong>) puedes acercar la mesa. Yo casi ni me atrevo a mirar tan de cerca.<br><br>👇 <strong>Haz un poco de zoom</strong> para seguir.";
  } else if (step === 3) {
    tutorialBadge.textContent = "😅 Nico · Paso 3 de 11";
    tutorialTitle.textContent = "Cambiar vista (3D / Clásico)";
    tutorialText.innerHTML =
      "Un truco que a mí me da la vida: arriba a la izquierda tienes el botón <strong>🎥 3D / 🔝 Clásico</strong> para ver la mesa desde arriba en vista cenital o volver a 3D.<br><br>👇 <strong>Pulsa «🎥 3D» arriba</strong> para probar la vista clásica y seguir.";
  } else if (step === 4) {
    tutorialMovedDisc = false;
    const { x: tx, z: tz } = getLaunchCoords("player", 0.55);
    tutorialSlideTargetX = tx;
    tutorialTargetGroup.position.set(tx, 0, tz);
    tutorialTargetRingMat.color.setHex(0xf4c542);
    tutorialTargetFillMat.color.setHex(0xf4c542);
    tutorialTargetGroup.visible = true;
    tutorialBadge.textContent = "😅 Nico · Paso 4 de 11";
    tutorialTitle.textContent = "Colocar la ficha";
    tutorialText.innerHTML =
      "Manteniendo pulsada tu ficha (o deslizándola lateralmente) la mueves por la <strong>línea de saque</strong>. Además, en partida puedes <strong>arrastrar tu bebida</strong> por tu borde para buscar mejores ángulos o rebotes.<br><br>👇 <strong>Llévala al círculo amarillo</strong> y suelta.";
  } else if (step === 5) {
    camTravelTarget = getDefaultCamPose();
    if (activeDisc) setDiscLateralX(0);
    tutorialShotTargetGroup.position.set(
      TUTORIAL_SHOT_TARGET.x,
      0,
      TUTORIAL_SHOT_TARGET.z,
    );
    tutorialShotTargetGroup.scale.set(1, 1, 1);
    tutorialShotTargetGroup.visible = true;
    tutorialBadge.textContent = "😅 Nico · Paso 5 de 11";
    tutorialTitle.textContent = "Apuntar y tirar";
    tutorialText.innerHTML =
      "Ahora arrastra hacia atrás como un tirachinas: el color y el largo marcan la fuerza. Yo siempre me paso o me quedo corto…<br><br>👇 <strong>Deja tu ficha dentro del círculo amarillo</strong>.";
  } else if (step === 6) {
    tutorialBadge.textContent = "😅 Nico · Paso 6 de 11";
    tutorialTitle.textContent = "Determinar quién empieza (El sorteo)";
    tutorialText.innerHTML =
      "Al principio lanzamos <strong>simultáneamente</strong> hacia el boliche. Quien quede más cerca decide quién empieza (yo siempre lo cedo, me da apuro) y luego se recuperan las fichas.<br><br>👇 <strong>Lanza para el sorteo</strong> (seguro que me ganas).";
  } else if (step === 7) {
    tutorialBadge.textContent = "😅 Nico · Paso 7 de 11";
    tutorialTitle.textContent = "Orden de turnos";
    tutorialText.innerHTML =
      "Siempre tira quien tenga su mejor ficha <strong>más lejos del boliche</strong>, hasta superarlo. A mí me toca tirar diez veces seguidas…<br><br>👇 <strong>Acerca una ficha más que la negra</strong> para pasar el turno.";
  } else if (step === 8) {
    tutorialBadge.textContent = "😅 Nico · Paso 8 de 11";
    tutorialTitle.textContent = "Golpear al contrario";
    tutorialText.innerHTML =
      "También puedes <strong>golpear la ficha del rival</strong> para apartarla y quedarte tú más cerca. A mí me da cosa chocarlas, pero funciona.<br><br>👇 <strong>Golpea la ficha negra</strong> y quédate más cerca del boliche.";
  } else if (step === 9) {
    tutorialBadge.textContent = "😅 Nico · Paso 9 de 11";
    tutorialTitle.textContent = "Fuera de la mesa: Error propio";
    tutorialText.innerHTML =
      "Si una ficha toca o cruza la <strong>línea de saque</strong> cuenta como «fuera de la mesa». Si sale <strong>por error propio</strong> (pasándote o golpeando una tuya), queda <strong>eliminada</strong>… como casi todas las mías.<br><br>👇 <strong>Saca una ficha tuya</strong> por el borde contrario (golpeando la del círculo o tirando fuerte).";
  } else if (step === 10) {
    tutorialBadge.textContent = "😅 Nico · Paso 10 de 11";
    tutorialTitle.textContent = "Fuera de la mesa: Ataque rival";
    tutorialText.innerHTML =
      "Si sacas una ficha <strong>por ataque rival</strong>, quien la sufre la <strong>recupera en su reserva</strong>. (Y cuidado con sacar el <strong>boliche</strong>: son <strong>5 puntos</strong> para el otro).<br><br>👇 <strong>Golpea la ficha negra</strong> para expulsarla.";
  } else if (step === 11) {
    tutorialBadge.textContent = "😅 Nico · Paso 11 de 11";
    tutorialTitle.textContent = "Sistema de puntuación";
    tutorialText.innerHTML =
      "Al acabar la ronda, solo puntúa quien tenga la ficha más cercana: <strong>1 punto por cada ficha</strong> más cerca que la mejor del rival. Yo nunca paso de uno…<br><br>👀 Mira el recuento: aquí te llevas <strong>2 puntos</strong>.";
  } else if (step >= 101) {
    const idx = step - 101;
    const stepCfg = advTutorialSteps[idx];
    if (stepCfg) {
      tutorialBadge.textContent = `🐙 Sercongo · Avanzado ${idx + 1} de ${advTutorialSteps.length}`;
      tutorialTitle.textContent = stepCfg.title;
      tutorialText.innerHTML = stepCfg.html;
    }
  }
}

function setTutorialStep(step) {
  if (rivalToast) rivalToast.classList.remove("visible");
  if (rivalChoiceRow) rivalChoiceRow.style.display = "none";
  tutorialStep = step;
  updateRivalPortraits();
  if (!tutorialCard || !tutorialText || !tutorialActions) return;
  tutorialCard.classList.remove("is-done", "is-leaving");
  tutorialActions.style.display = "none";
  if (btnTutorialRepeatAdv) btnTutorialRepeatAdv.style.display = "none";
  tutorialCard.style.display = "flex";
  tutorialAwaitingAck = true;
  if (tutorialTopWrap) {
    tutorialTopWrap.classList.remove("is-adv-docked", "is-speaking");
    tutorialTopWrap.classList.add("is-centered");
  }
  setPortraitEmotion(
    document.getElementById("tutorial-speaker"),
    "hablar",
    2400,
    "reposo",
  );
  if (tutorialBackdrop) tutorialBackdrop.classList.add("open");
  if (tutorialAckRow) tutorialAckRow.style.display = "flex";
  const isAdv = step >= 101;
  if (btnTutorialExit) btnTutorialExit.style.display = "";
  if (btnTutorialSkipBasic) {
    btnTutorialSkipBasic.style.display =
      !isAdv && step >= 1 && step <= 11 ? "" : "none";
  }
  const advCfg = isAdv ? advTutorialSteps[step - 101] : null;
  const hasSol = Boolean(
    isAdv && advCfg && advCfg.solution && advCfg.solution.enabled,
  );
  if (btnTutorialSolve) btnTutorialSolve.style.display = hasSol ? "" : "none";
  if (btnTutorialSolveTop) btnTutorialSolveTop.style.display = "none";
  if (btnTutorialInfoTop) btnTutorialInfoTop.style.display = "none";
  if (tutorialHand) tutorialHand.style.display = "none";
  setTutorialStepCopy(step);
  renderDialogTypewriter(tutorialText, tutorialText.innerHTML, {
    characterId: isAdv ? "sercongo" : "nico",
    emotion: "hablar",
  });
}

function setupTutorialStep7Knock(isRetry = false) {
  if (aiTimeout) {
    clearTimeout(aiTimeout);
    aiTimeout = null;
  }
  clearDiscs();
  closeRivalDialog();
  isDrawPhase = false;
  waitingDrawChoice = false;
  roundOver = false;
  isMoving = false;
  tutorialHitRival = false;
  reserve = { player: 6, ai: 5 };
  turn = "player";
  discRatio = 0;
  camTravelTarget = getDefaultCamPose();

  const bMesh = createDiscMesh("boliche");
  discs.push({
    x: 0,
    z: 0,
    vx: 0,
    vz: 0,
    r: BOLICHE_R,
    mass: 1.8,
    type: "boliche",
    hitBy: null,
    mesh: bMesh,
  });

  const aMesh = createDiscMesh("ai");
  const ax = 0.62;
  const az = -0.14;
  aMesh.position.set(ax, DISC_H / 2, az);
  discs.push({
    x: ax,
    z: az,
    vx: 0,
    vz: 0,
    r: DISC_R,
    mass: 1,
    type: "ai",
    hitBy: "ai",
    mesh: aMesh,
  });

  tutorialTargetGroup.position.set(ax, 0, az);
  tutorialTargetRingMat.color.setHex(0xf4c542);
  tutorialTargetFillMat.color.setHex(0xf4c542);
  tutorialTargetGroup.visible = true;

  spawnShooterDisc();
  elTurn.textContent = "Tu turno (Tutorial)";
  if (!isRetry) {
    updateHUD("Golpea la ficha negra para apartarla del boliche.");
  } else {
    setTimeout(updateTutorialHand, 60);
  }
}

function setupTutorialStep8SelfOut(isRetry = false) {
  if (aiTimeout) {
    clearTimeout(aiTimeout);
    aiTimeout = null;
  }
  clearDiscs();
  closeRivalDialog();
  isDrawPhase = false;
  waitingDrawChoice = false;
  roundOver = false;
  isMoving = false;
  reserve = { player: 3, ai: 6 };
  turn = "player";
  discRatio = 0;
  camTravelTarget = getDefaultCamPose();

  const bMesh = createDiscMesh("boliche");
  bMesh.position.set(-1.6, BOLICHE_H / 2, 0);
  discs.push({
    x: -1.6,
    z: 0,
    vx: 0,
    vz: 0,
    r: BOLICHE_R,
    mass: 1.8,
    type: "boliche",
    hitBy: null,
    mesh: bMesh,
  });

  const playerPreset = [
    { x: 0, z: -PLAY_HALF + 0.55 },
    { x: -1.15, z: 0.55 },
    { x: 0.95, z: -0.45 },
  ];
  playerPreset.forEach((p) => {
    const pm = createDiscMesh("player");
    pm.position.set(p.x, DISC_H / 2, p.z);
    discs.push({
      x: p.x,
      z: p.z,
      vx: 0,
      vz: 0,
      r: DISC_R,
      mass: 1,
      type: "player",
      hitBy: "player",
      mesh: pm,
    });
  });

  tutorialTargetGroup.position.set(0, 0, -PLAY_HALF + 0.55);
  tutorialTargetRingMat.color.setHex(0xf4c542);
  tutorialTargetFillMat.color.setHex(0xf4c542);
  tutorialTargetGroup.visible = true;

  spawnShooterDisc();
  elTurn.textContent = "Tu turno (Tutorial)";
  if (!isRetry) {
    updateHUD(
      "Golpea tu ficha del borde o lanza fuerte para cruzar la línea de saque.",
    );
  } else {
    setTimeout(updateTutorialHand, 60);
  }
}

function setupTutorialStep9RivalOut(isRetry = false) {
  if (aiTimeout) {
    clearTimeout(aiTimeout);
    aiTimeout = null;
  }
  clearDiscs();
  closeRivalDialog();
  isDrawPhase = false;
  waitingDrawChoice = false;
  roundOver = false;
  isMoving = false;
  reserve = { player: 6, ai: 3 };
  turn = "player";
  discRatio = 0;
  camTravelTarget = getDefaultCamPose();

  const bMesh = createDiscMesh("boliche");
  bMesh.position.set(-1.8, BOLICHE_H / 2, 0);
  discs.push({
    x: -1.8,
    z: 0,
    vx: 0,
    vz: 0,
    r: BOLICHE_R,
    mass: 1.8,
    type: "boliche",
    hitBy: null,
    mesh: bMesh,
  });

  const aiPreset = [
    { x: 0, z: -PLAY_HALF + 0.55 },
    { x: 0.9, z: -0.45 },
    { x: -1.05, z: -1.15 },
  ];
  aiPreset.forEach((p) => {
    const aMesh = createDiscMesh("ai");
    aMesh.position.set(p.x, DISC_H / 2, p.z);
    discs.push({
      x: p.x,
      z: p.z,
      vx: 0,
      vz: 0,
      r: DISC_R,
      mass: 1,
      type: "ai",
      hitBy: "ai",
      mesh: aMesh,
    });
  });

  tutorialTargetGroup.position.set(0, 0, -PLAY_HALF + 0.55);
  tutorialTargetRingMat.color.setHex(0xf4c542);
  tutorialTargetFillMat.color.setHex(0xf4c542);
  tutorialTargetGroup.visible = true;

  spawnShooterDisc();
  elTurn.textContent = "Tu turno (Tutorial)";
  if (!isRetry) {
    updateHUD("Golpea la ficha negra para expulsarla fuera de la mesa.");
  } else {
    setTimeout(updateTutorialHand, 60);
  }
}

function setupTutorialStep10() {
  if (aiTimeout) {
    clearTimeout(aiTimeout);
    aiTimeout = null;
  }
  clearDiscs();
  closeRivalDialog();
  isDrawPhase = false;
  waitingDrawChoice = false;
  matchScore = { player: 0, ai: 0 };
  reserve = { player: 0, ai: 0 };

  const bMesh = createDiscMesh("boliche");
  discs.push({
    x: 0,
    z: 0,
    vx: 0,
    vz: 0,
    r: BOLICHE_R,
    mass: 1.8,
    type: "boliche",
    hitBy: null,
    mesh: bMesh,
  });

  const preset = [
    { type: "player", x: 0.36, z: 0.52 },
    { type: "player", x: -0.64, z: 0.44 },
    { type: "ai", x: 0.96, z: -0.82 },
    { type: "player", x: -1.38, z: -1.12 },
  ];
  preset.forEach((p) => {
    const m = createDiscMesh(p.type);
    m.position.set(p.x, DISC_H / 2, p.z);
    discs.push({
      x: p.x,
      z: p.z,
      vx: 0,
      vz: 0,
      r: DISC_R,
      mass: 1,
      type: p.type,
      hitBy: p.type,
      mesh: m,
    });
  });

  setTutorialStep(11);
}

function setupTutorialStep6() {
  if (aiTimeout) {
    clearTimeout(aiTimeout);
    aiTimeout = null;
  }
  clearDiscs();
  closeRivalDialog();
  isDrawPhase = false;
  waitingDrawChoice = false;
  roundOver = false;
  isMoving = false;
  reserve = { player: 6, ai: 5 };
  turn = "player";

  const bMesh = createDiscMesh("boliche");
  discs.push({
    x: 0,
    z: 0,
    vx: 0,
    vz: 0,
    r: BOLICHE_R,
    mass: 1.8,
    type: "boliche",
    hitBy: null,
    mesh: bMesh,
  });

  // Pre-place an AI disc close to the boliche so the rival is currently winning
  const aMesh = createDiscMesh("ai");
  const ax = 0.42;
  const az = -0.62;
  aMesh.position.set(ax, DISC_H / 2, az);
  discs.push({
    x: ax,
    z: az,
    vx: 0,
    vz: 0,
    r: DISC_R,
    mass: 1,
    type: "ai",
    hitBy: "ai",
    mesh: aMesh,
  });

  spawnShooterDisc();
  elTurn.textContent = "Tu turno (Tutorial)";
  updateHUD(
    `${getRivalShortName()} va ganando: acerca una ficha más que la suya.`,
  );
  setTutorialStep(7);
}

function startTutorialStep1() {
  exitAdvancedTutorialState();
  if (classicCameraMode) {
    restoreClassicAfterBasicTutorial = true;
    setClassicCameraMode(false, { persist: false });
  }
  camTravelTarget = { yaw: 0, pitch: 0.62, zoom: 1.0 };
  closeIntroModal();
  closeStoryMap();
  hasEnteredGame = true;
  isStoryMode = false;
  customMatchConfig = null;
  activeStoryStake = null;
  setObstacleDrinkAppearance(null);
  setBarStyle("elllaut");
  clearDiscs();
  matchScore = { player: 0, ai: 0 };
  reserve = { player: 6, ai: 6 };
  turn = "player";
  roundOver = false;
  isMoving = false;
  isDrawPhase = false;
  waitingDrawChoice = false;
  const bMesh = createDiscMesh("boliche");
  discs.push({
    x: 0,
    z: 0,
    vx: 0,
    vz: 0,
    r: BOLICHE_R,
    mass: 1.8,
    type: "boliche",
    hitBy: null,
    mesh: bMesh,
  });
  spawnShooterDisc();
  updateHUD("Tutorial: sigue los pasos en la tarjeta inferior.");
  setTutorialStep(1);
}

function evaluateAdvStepOutcome(stepCfg) {
  const b = discs.find((d) => d.type === "boliche");
  const bFell = shotFallenDiscs.find((d) => d.type === "boliche");
  const bAlive = Boolean(b && !bFell && !isOutsideSaque(b));
  const pAlive = discs.filter((d) => d.type === "player" && !isOutsideSaque(d));
  const aAlive = discs.filter((d) => d.type === "ai" && !isOutsideSaque(d));
  const thrownP = pAlive.filter((d) => !d.isPresetPlayer);
  const bestP =
    b && pAlive.length
      ? Math.min(...pAlive.map((d) => Math.hypot(d.x - b.x, d.z - b.z)))
      : Infinity;
  const bestA =
    b && aAlive.length
      ? Math.min(...aAlive.map((d) => Math.hypot(d.x - b.x, d.z - b.z)))
      : Infinity;

  const tm = stepCfg.targetMarker || { enabled: false, x: 0, z: 0, r: 0.95 };
  const hitRadius = Math.max(0.25, (tm.r || 0.95) - 0.14);
  const candidateDiscs = thrownP.length ? thrownP : pAlive;
  const landedInMarker = tm.enabled
    ? candidateDiscs.some(
        (d) => Math.hypot(d.x - tm.x, d.z - tm.z) <= hitRadius,
      )
    : true;

  if (!bAlive) {
    return {
      passed: false,
      message: "¡Ojo, sacaste el boliche! Mantén el boliche dentro de la mesa.",
    };
  }

  const rule = stepCfg.rule || { type: "closest", minMove: 0.5 };
  const minMove = Number(rule.minMove) || 0.5;
  const successMsg = rule.successMsg || "¡TOCOTÓ! ¡Jugada superada!";
  const retryMsg =
    rule.retryMsg ||
    "¡Casi! Ajusta el ángulo o la fuerza y vuelve a intentarlo.";

  if (rule.type === "move_boliche") {
    const bMoved = Math.hypot(b.x - stepCfg.boliche.x, b.z - stepCfg.boliche.z);
    if (bMoved >= minMove && bestP < bestA && landedInMarker) {
      return { passed: true, message: successMsg };
    }
    if (tm.enabled && !landedInMarker) {
      return {
        passed: false,
        message: "Debes terminar también dentro del marcador amarillo.",
      };
    }
    return { passed: false, message: retryMsg };
  }

  if (rule.type === "displace_ai") {
    const hasExplicitTargets = stepCfg.aiDiscs.some((d) => d.isTarget);
    let displaced = false;
    if (hasExplicitTargets) {
      const remainingTargets = aAlive.filter((d) => d.isAdvTarget);
      displaced = remainingTargets.every(
        (d) => Math.hypot(d.x - d.initX, d.z - d.initZ) >= minMove,
      );
    } else {
      displaced =
        aAlive.length < stepCfg.aiDiscs.length ||
        aAlive.some((d) => Math.hypot(d.x - d.initX, d.z - d.initZ) >= minMove);
    }
    if (displaced && bestP < bestA && landedInMarker) {
      return { passed: true, message: successMsg };
    }
    return { passed: false, message: retryMsg };
  }

  if (rule.type === "target_marker") {
    if (tm.enabled ? landedInMarker : bestP < bestA) {
      return { passed: true, message: successMsg };
    }
    return { passed: false, message: retryMsg };
  }

  if (rule.type === "bounce_drink_target") {
    if (!tutorialBouncedDrink) {
      return {
        passed: false,
        message: "Tienes que rebotar primero en la bebida.",
      };
    }
    if (tm.enabled ? landedInMarker : bestP < bestA) {
      return { passed: true, message: successMsg };
    }
    return {
      passed: false,
      message: tm.enabled
        ? "¡Casi! Rebotaste bien, ajusta la fuerza para quedarte dentro del círculo amarillo."
        : retryMsg,
    };
  }

  // Default: 'closest'
  if (bestP < bestA && landedInMarker) {
    return { passed: true, message: successMsg };
  }
  if (tm.enabled && !landedInMarker) {
    return {
      passed: false,
      message: "Debes dejar tu ficha dentro del círculo amarillo.",
    };
  }
  return { passed: false, message: retryMsg };
}

function setupAdvStepByIndex(
  idx,
  isRetry = false,
  overrideStep = null,
  suppressStickyPreview = false,
) {
  if (aiTimeout) {
    clearTimeout(aiTimeout);
    aiTimeout = null;
  }
  if (overrideStep) {
    advTutorialSteps[idx] = normalizeAdvStep(overrideStep, idx);
  }
  const stepCfg = advTutorialSteps[idx];
  if (!stepCfg) return;

  if (currentBar !== stepCfg.table) {
    setBarStyle(stepCfg.table);
  }

  clearDiscs();
  clearWetRings();
  closeRivalDialog();
  roundOver = false;
  isMoving = false;
  isDrawPhase = false;
  waitingDrawChoice = false;
  tutorialBouncedDrink = false;
  reserve = {
    player: Math.max(1, 6 - stepCfg.playerDiscs.length),
    ai: Math.max(0, 6 - stepCfg.aiDiscs.length),
  };
  turn = "player";
  tutorialTargetGroup.visible = false;

  // Configure 0, 1, or 2 drinks on the table
  if (stepCfg.drinks && stepCfg.drinks.length > 0) {
    const d0 =
      ADV_DRINK_CATALOG[stepCfg.drinks[0].itemId] || ADV_DRINK_CATALOG.cortado;
    const d1 = stepCfg.drinks[1]
      ? ADV_DRINK_CATALOG[stepCfg.drinks[1].itemId]
      : null;
    setObstacleDrinkAppearance(d1 || d0, d0);
    clearWetRings();
    obstaclePos.x = stepCfg.drinks[0].x;
    obstaclePos.z = stepCfg.drinks[0].z;
    coffeeGroup.position.set(obstaclePos.x, 0, obstaclePos.z);
    coffeeGroup.visible = true;
    if (isColdDrink(d0)) {
      spawnWetRing(
        obstaclePos.x,
        obstaclePos.z,
        rivalObstacleR,
        1.0,
        "growing",
        isCoffeeRingDrink(d0) ? "coffee" : "water",
      );
    }
    if (d1) {
      playerObstaclePos.x = stepCfg.drinks[1].x;
      playerObstaclePos.z = stepCfg.drinks[1].z;
      playerCoffeeGroup.position.set(
        playerObstaclePos.x,
        0,
        playerObstaclePos.z,
      );
      playerCoffeeGroup.visible = true;
      if (isColdDrink(d1)) {
        spawnWetRing(
          playerObstaclePos.x,
          playerObstaclePos.z,
          playerObstacleR,
          1.0,
          "growing",
          isCoffeeRingDrink(d1) ? "coffee" : "water",
        );
      }
    } else {
      playerCoffeeGroup.visible = false;
    }
  } else {
    setObstacleDrinkAppearance(null);
  }

  // Boliche
  const bMesh = createDiscMesh("boliche");
  bMesh.position.set(stepCfg.boliche.x, BOLICHE_H / 2, stepCfg.boliche.z);
  discs.push({
    x: stepCfg.boliche.x,
    z: stepCfg.boliche.z,
    vx: 0,
    vz: 0,
    r: BOLICHE_R,
    mass: 1.8,
    type: "boliche",
    hitBy: null,
    mesh: bMesh,
  });

  // Rival discs
  stepCfg.aiDiscs.forEach((ad) => {
    const aMesh = createDiscMesh("ai");
    aMesh.position.set(ad.x, DISC_H / 2, ad.z);
    discs.push({
      x: ad.x,
      z: ad.z,
      initX: ad.x,
      initZ: ad.z,
      vx: 0,
      vz: 0,
      r: DISC_R,
      mass: 1,
      type: "ai",
      hitBy: "ai",
      isAdvTarget: Boolean(ad.isTarget),
      mesh: aMesh,
    });
  });

  // Preset player discs
  stepCfg.playerDiscs.forEach((pd) => {
    const pMesh = createDiscMesh("player");
    pMesh.position.set(pd.x, DISC_H / 2, pd.z);
    discs.push({
      x: pd.x,
      z: pd.z,
      vx: 0,
      vz: 0,
      r: DISC_R,
      mass: 1,
      type: "player",
      hitBy: "player",
      isPresetPlayer: true,
      mesh: pMesh,
    });
  });

  // Target marker
  if (stepCfg.targetMarker && stepCfg.targetMarker.enabled) {
    const scale = (stepCfg.targetMarker.r || 0.95) / TUTORIAL_SHOT_TARGET.r;
    tutorialShotTargetGroup.position.set(
      stepCfg.targetMarker.x,
      0,
      stepCfg.targetMarker.z,
    );
    tutorialShotTargetGroup.scale.set(scale, 1, scale);
    tutorialShotTargetGroup.visible = true;
  } else {
    tutorialShotTargetGroup.visible = false;
  }

  spawnShooterDisc();
  const stepCode = 101 + idx;
  if (!isRetry) {
    setTutorialStep(stepCode);
    if (advEmbedMode) {
      dockTutorialCard();
    }
  } else {
    tutorialStep = stepCode;
    const isDocked = Boolean(
      tutorialTopWrap && tutorialTopWrap.classList.contains("is-adv-docked"),
    );
    const hasSol = Boolean(stepCfg.solution && stepCfg.solution.enabled);
    if (btnTutorialSolve)
      btnTutorialSolve.style.display = !isDocked && hasSol ? "" : "none";
    if (btnTutorialSolveTop)
      btnTutorialSolveTop.style.display = isDocked && hasSol ? "" : "none";
  }
  renderAdvStepNav(idx);
  if (advEmbedMode && editorStickyAim && !suppressStickyPreview) {
    applyEditorAimPreview(editorStickyAim);
  }
}

function startAdvancedTutorial(startIdx = 0, singleStepOnly = false) {
  restoreClassicAfterTutorial();
  inAdvancedTutorial = true;
  if (rivalToast) rivalToast.classList.remove("visible");
  advTutorialSteps = cloneDefaultAdvSteps();
  advSingleTestMode = Boolean(singleStepOnly);
  const safeIdx = Math.max(
    0,
    Math.min(advTutorialSteps.length - 1, Number(startIdx) || 0),
  );
  closeIntroModal();
  closeStoryMap();
  hasEnteredGame = true;
  isStoryMode = false;
  customMatchConfig = { rivalId: "noupinet", difficultyId: "noupinet" };
  activeStoryStake = null;
  setObstacleDrinkAppearance(null);
  setBarStyle(advTutorialSteps[safeIdx].table || "girasol");
  matchScore = { player: 0, ai: 0 };
  camTravelTarget = getDefaultCamPose();
  updateHUD();
  setupAdvStepByIndex(safeIdx, false);
}

function playAdvDemoSolution() {
  if (isMoving || isAdvDemoShot || tutorialStep < 101) return;
  const idx = tutorialStep - 101;
  const stepCfg = advTutorialSteps[idx];
  const sol =
    stepCfg && stepCfg.solution && stepCfg.solution.enabled
      ? stepCfg.solution
      : null;
  if (!sol) return;
  if (tutorialAwaitingAck) dockTutorialCard();
  setupAdvStepByIndex(idx, true, null, true);

  if (!activeDisc) return;
  isAdvDemoShot = true;
  camTravelTarget = { yaw: 0.14, pitch: 0.58, zoom: 1.0 };
  updateHUD("🎬 Mira cómo resuelve Sercongo esta jugada…");
  if (rivalToastAvatar && !inAdvancedTutorial && !tutorialStep) {
    setPortraitEmotion(rivalToastAvatar, "pensativo");
  }
  aiPrep = {
    side: "player",
    startTime:
      performance.now() + (discSpawnAnim ? discSpawnAnim.duration + 20 : 0),
    startRatio: discRatio,
    midRatio: sol.midRatio,
    endRatio: sol.endRatio,
    targetX: sol.targetX,
    targetZ: sol.targetZ,
    speedScale: sol.speedScale,
    t1: 0.45,
    t2: 0.9,
    t3: 1.85,
    wobbleAmp: 0.04,
  };
}

if (btnTutorialSolve)
  btnTutorialSolve.addEventListener("click", playAdvDemoSolution);
if (btnTutorialSolveTop)
  btnTutorialSolveTop.addEventListener("click", playAdvDemoSolution);
if (btnTutorialInfoTop) {
  btnTutorialInfoTop.addEventListener("click", () => {
    if (!isMoving && !isAdvDemoShot && tutorialStep >= 101) {
      setTutorialStep(tutorialStep);
    }
  });
}
if (tutorialSpeakerEl) {
  tutorialSpeakerEl.addEventListener("click", () => {
    if (
      !isMoving &&
      !isAdvDemoShot &&
      tutorialStep >= 101 &&
      tutorialTopWrap &&
      tutorialTopWrap.classList.contains("is-adv-docked")
    ) {
      setTutorialStep(tutorialStep);
    }
  });
}
if (btnTutorialRepeatAdv) {
  btnTutorialRepeatAdv.addEventListener("click", () =>
    startAdvancedTutorial(0, false),
  );
}

if (btnOpenIntro) {
  btnOpenIntro.addEventListener("click", openIntroModal);
}
if (introModal) {
  introModal.addEventListener("click", (e) => {
    if (e.target === introModal) closeIntroModal();
  });
}
const freeModeModal = document.getElementById("free-mode-modal");
const btnFreeModeOpen = document.getElementById("btn-free-mode");
const btnFreeCancel = document.getElementById("btn-free-cancel");
const btnFreePlay = document.getElementById("btn-free-play");
const freeFormatSel = document.getElementById("free-format");
const freeWinScoreSel = document.getElementById("free-win-score");
const freeSlotPlayer = document.getElementById("free-slot-player");
const freeSlotPartner = document.getElementById("free-slot-partner");
const freeSlotRival1 = document.getElementById("free-slot-rival1");
const freeSlotRival2 = document.getElementById("free-slot-rival2");
const freeAvatarPicker = document.getElementById("free-avatar-picker");
const freePickerTitle = document.getElementById("free-picker-title");
const freePickerGrid = document.getElementById("free-picker-grid");
const freeSlotsHint = document.getElementById("free-slots-hint");
const freeTableSel = document.getElementById("free-table");
const freeDiffSel = document.getElementById("free-difficulty");
const freeAssistSel = document.getElementById("free-assist");

const freeSlots = {
  partner: "raco",
  rival1: "girasol",
  rival2: "bendito",
};
let activeFreeSlot = null; // "partner" | "rival1" | "rival2" | null

function getFreeShortName(barId) {
  const b = STORY_BARS[barId];
  return b && b.rival ? b.rival.split(" ")[0].replace(/"/g, "") : barId;
}

function renderFreeSlotBtn(btn, slotKey, placeholder) {
  if (!btn) return;
  const charId = freeSlots[slotKey];
  const isSel = activeFreeSlot === slotKey;
  btn.style.borderColor = isSel
    ? "#f4c542"
    : charId
      ? "rgba(255,255,255,0.24)"
      : "#ef5b4c";
  btn.style.borderStyle = charId ? "solid" : "dashed";
  btn.style.background = isSel
    ? "rgba(244, 197, 66, 0.2)"
    : "rgba(255,255,255,0.06)";
  if (charId) {
    btn.innerHTML = `
      <span class="portrait-box emo-reposo" style="width:40px;height:40px;border-radius:50%;overflow:hidden;display:inline-flex;">${getRivalPortraitSVG(40, charId)}</span>
      <span style="font-size:0.7rem;font-weight:700;">${getFreeShortName(charId)}</span>
    `;
  } else {
    btn.innerHTML = `
      <span style="width:40px;height:40px;border-radius:50%;border:2px dashed #ef5b4c;display:inline-flex;align-items:center;justify-content:center;font-weight:900;color:#ffb4a2;">?</span>
      <span style="font-size:0.68rem;font-weight:700;color:#ffb4a2;">${placeholder}</span>
    `;
  }
}

function renderFreeAvatarPicker() {
  if (!freeAvatarPicker || !freePickerGrid) return;
  if (!activeFreeSlot) {
    freeAvatarPicker.style.display = "none";
    return;
  }
  freeAvatarPicker.style.display = "flex";
  if (freePickerTitle) {
    freePickerTitle.textContent =
      activeFreeSlot === "partner"
        ? "Elige tu compañero (IA):"
        : activeFreeSlot === "rival1"
          ? "Elige Rival 1 (IA):"
          : "Elige Rival 2 (IA):";
  }
  const available = STORY_ORDER.filter(
    (id) =>
      isDevMode() ||
      id === "elllaut" ||
      id === "girasol" ||
      (storyProgress.unlockedBars && storyProgress.unlockedBars.includes(id)) ||
      (storyProgress.beatenBars && storyProgress.beatenBars.includes(id)),
  );
  freePickerGrid.innerHTML = "";
  available.forEach((charId) => {
    const isCurrent = freeSlots[activeFreeSlot] === charId;
    const usedElsewhere = Object.entries(freeSlots).some(
      ([k, v]) => k !== activeFreeSlot && v === charId,
    );
    const b = document.createElement("button");
    b.type = "button";
    b.style.cssText = `display:inline-flex;flex-direction:column;align-items:center;gap:2px;padding:4px 6px;border-radius:10px;cursor:pointer;border:2px solid ${isCurrent ? "#f4c542" : "rgba(255,255,255,0.16)"};background:${isCurrent ? "rgba(244,197,66,0.22)" : "rgba(255,255,255,0.05)"};color:#fff;opacity:${usedElsewhere ? "0.65" : "1"};`;
    b.innerHTML = `
      <span class="portrait-box emo-alegre" style="width:36px;height:36px;border-radius:50%;overflow:hidden;display:inline-flex;">${getRivalPortraitSVG(36, charId)}</span>
      <span style="font-size:0.66rem;font-weight:700;">${getFreeShortName(charId)}</span>
    `;
    b.addEventListener("click", () => {
      for (const k of ["partner", "rival1", "rival2"]) {
        if (k !== activeFreeSlot && freeSlots[k] === charId) {
          freeSlots[k] = null;
        }
      }
      freeSlots[activeFreeSlot] = charId;
      activeFreeSlot = null;
      syncFreeModeFormatUI();
    });
    freePickerGrid.appendChild(b);
  });
}

function syncFreeModeFormatUI() {
  const is2v2 = freeFormatSel && freeFormatSel.value === "2v2";
  if (freeSlotPlayer) {
    freeSlotPlayer.innerHTML = `
      <span style="width:40px;height:40px;border-radius:50%;overflow:hidden;display:inline-flex;">${buildPlayerAvatarSVG(playerProfile, 40)}</span>
      <span style="font-size:0.7rem;font-weight:800;color:#7ee2a8;">${getPlayerDisplayName()}</span>
    `;
  }
  if (freeSlotPartner)
    freeSlotPartner.style.display = is2v2 ? "inline-flex" : "none";
  if (freeSlotRival2)
    freeSlotRival2.style.display = is2v2 ? "inline-flex" : "none";

  renderFreeSlotBtn(freeSlotPartner, "partner", "Compañero");
  renderFreeSlotBtn(freeSlotRival1, "rival1", "Rival 1");
  renderFreeSlotBtn(freeSlotRival2, "rival2", "Rival 2");
  renderFreeAvatarPicker();

  const missing = is2v2
    ? !freeSlots.partner || !freeSlots.rival1 || !freeSlots.rival2
    : !freeSlots.rival1;
  if (btnFreePlay) {
    btnFreePlay.disabled = missing;
    btnFreePlay.style.opacity = missing ? "0.45" : "1";
  }
  if (freeSlotsHint) {
    freeSlotsHint.textContent = missing
      ? "⚠️ Rellena todos los huecos vacíos para empezar."
      : "Toca cualquier avatar para cambiarlo.";
    freeSlotsHint.style.color = missing ? "#ffb4a2" : "#aeb7c2";
  }
}

[
  [freeSlotPartner, "partner"],
  [freeSlotRival1, "rival1"],
  [freeSlotRival2, "rival2"],
].forEach(([btn, key]) => {
  if (!btn) return;
  btn.addEventListener("click", () => {
    activeFreeSlot = activeFreeSlot === key ? null : key;
    syncFreeModeFormatUI();
  });
});

if (freeFormatSel) {
  freeFormatSel.addEventListener("change", () => {
    activeFreeSlot = null;
    syncFreeModeFormatUI();
  });
}
if (btnFreeModeOpen && freeModeModal) {
  btnFreeModeOpen.addEventListener("click", () => {
    activeFreeSlot = null;
    syncFreeModeFormatUI();
    freeModeModal.classList.add("open");
  });
}
if (btnFreeCancel && freeModeModal) {
  btnFreeCancel.addEventListener("click", () =>
    freeModeModal.classList.remove("open"),
  );
}
if (btnFreePlay && freeModeModal) {
  btnFreePlay.addEventListener("click", () => {
    const is2v2 = freeFormatSel && freeFormatSel.value === "2v2";
    if (
      is2v2
        ? !freeSlots.partner || !freeSlots.rival1 || !freeSlots.rival2
        : !freeSlots.rival1
    ) {
      return;
    }
    const partnerBarId = freeSlots.partner;
    const rivalId = freeSlots.rival1;
    const rival2BarId = freeSlots.rival2;
    const tableId = (freeTableSel && freeTableSel.value) || "girasol";
    const difficultyId = (freeDiffSel && freeDiffSel.value) || "raco";
    const assistLevel = (freeAssistSel && freeAssistSel.value) || "full";
    WIN_SCORE = Number(freeWinScoreSel && freeWinScoreSel.value) || 11;
    isStoryMode = false;
    activeStoryStake = null;
    customMatchConfig = { rivalId, difficultyId, assistLevel };
    doublesMode = Boolean(is2v2);
    doublesConfig = is2v2
      ? { partnerBarId, rival1BarId: rivalId, rival2BarId, barId: tableId }
      : null;
    setObstacleDrinkAppearance(null);
    hasEnteredGame = true;
    freeModeModal.classList.remove("open");
    closeStoryMap();
    setBarStyle(tableId);
    startMatch(Boolean(is2v2));
  });
}
if (btnIntroTutorial) {
  btnIntroTutorial.addEventListener("click", startTutorialStep1);
}
if (btnIntroAdvanced) {
  btnIntroAdvanced.addEventListener("click", () =>
    startAdvancedTutorial(0, false),
  );
}
if (btnTutorialAck) {
  btnTutorialAck.addEventListener("click", dockTutorialCard);
}
if (btnTutorialSkipBasic) {
  btnTutorialSkipBasic.addEventListener("click", () => {
    markBasicTutorialDone();
    tutorialStep = 0;
    tutorialAwaitingAck = false;
    isAdvDemoShot = false;
    setObstacleDrinkAppearance(null);
    tutorialTargetGroup.visible = false;
    tutorialShotTargetGroup.visible = false;
    btnTutorialSkipBasic.style.display = "none";
    if (tutorialTopWrap) tutorialTopWrap.classList.remove("is-centered");
    if (tutorialBackdrop) tutorialBackdrop.classList.remove("open");
    updateTutorialHand();
    if (tutorialCard) tutorialCard.style.display = "none";
    openStoryMap();
  });
}
if (btnTutorialExit) {
  btnTutorialExit.addEventListener("click", () => {
    tutorialStep = 0;
    tutorialAwaitingAck = false;
    isAdvDemoShot = false;
    setObstacleDrinkAppearance(null);
    tutorialTargetGroup.visible = false;
    tutorialShotTargetGroup.visible = false;
    if (btnTutorialSkipBasic) btnTutorialSkipBasic.style.display = "none";
    if (tutorialTopWrap) tutorialTopWrap.classList.remove("is-centered");
    if (tutorialBackdrop) tutorialBackdrop.classList.remove("open");
    updateTutorialHand();
    if (tutorialCard) tutorialCard.style.display = "none";
    openStoryMap();
  });
}
if (btnTutorialStory) {
  btnTutorialStory.addEventListener("click", () => {
    tutorialStep = 0;
    tutorialAwaitingAck = false;
    setObstacleDrinkAppearance(null);
    tutorialTargetGroup.visible = false;
    tutorialShotTargetGroup.visible = false;
    if (tutorialTopWrap)
      tutorialTopWrap.classList.remove(
        "is-centered",
        "is-adv-docked",
        "is-speaking",
      );
    if (tutorialBackdrop) tutorialBackdrop.classList.remove("open");
    updateTutorialHand();
    if (tutorialCard) tutorialCard.style.display = "none";
    openStoryMap();
  });
}
if (btnIntroStory) {
  btnIntroStory.addEventListener("click", () => {
    try {
      localStorage.setItem(INTRO_SEEN_KEY, "1");
    } catch {}
    tutorialStep = 0;
    updateTutorialHand();
    if (tutorialCard) tutorialCard.style.display = "none";
    closeIntroModal();
    openStoryMap();
    try {
      if (!localStorage.getItem(WELCOME_TOUR_KEY)) {
        startWelcomeTour();
      }
    } catch {}
  });
}

const WELCOME_TOUR_KEY = "petanca3d_welcome_tour_v1";
const mapTourBackdrop = document.getElementById("map-tour-backdrop");
const mapTourSpotlight = document.getElementById("map-tour-spotlight");
const mapTourCard = document.getElementById("map-tour-card");
const mapTourAvatar = document.getElementById("map-tour-avatar");
const mapTourStepEl = document.getElementById("map-tour-step");
const mapTourTextEl = document.getElementById("map-tour-text");
const btnTourSkip = document.getElementById("btn-tour-skip");
const btnTourPrev = document.getElementById("btn-tour-prev");
const btnTourNico = document.getElementById("btn-tour-nico");
const btnTourNext = document.getElementById("btn-tour-next");
const btnIntroTour = document.getElementById("btn-intro-tour");
let welcomeTourIdx = -1;
let welcomeTourSyncTimer = null;

const tourPlayerCompact = document.getElementById("tour-player-compact");
const tourCompactPreview = document.getElementById("tour-compact-preview");
const tourCompactName = document.getElementById("tour-compact-name");
const btnTourCompactRandom = document.getElementById("btn-tour-compact-random");
const btnTourCompactEdit = document.getElementById("btn-tour-compact-edit");
const tourPresetsRow = document.getElementById("tour-presets-row");
const editorPresetsRow = document.getElementById("editor-presets-row");

const tourPlayerSetup = document.getElementById("tour-player-setup");
const tourPlayerPreview = document.getElementById("tour-player-preview");
const playerNameInput = document.getElementById("player-name-input");
const btnPlayerRandom = document.getElementById("btn-player-random");
const btnPlayerSaveSlot = document.getElementById("btn-player-save-slot");
const btnPlayerShareLink = document.getElementById("btn-player-share-link");
const btnPlayerCopyJson = document.getElementById("btn-player-copy-json");
const playerSavedBar = document.getElementById("player-saved-bar");
const playerSavedSel = document.getElementById("player-saved-sel");
const btnPlayerDelSlot = document.getElementById("btn-player-del-slot");
const avatarCatTabs = document.getElementById("avatar-cat-tabs");

const PLAYER_SAVED_AVATARS_KEY = "petanca3d_saved_avatars_v1";

function loadSavedAvatarsList() {
  try {
    const raw = JSON.parse(
      localStorage.getItem(PLAYER_SAVED_AVATARS_KEY) || "[]",
    );
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function saveSavedAvatarsList(list) {
  try {
    localStorage.setItem(PLAYER_SAVED_AVATARS_KEY, JSON.stringify(list));
  } catch {}
}

function renderSavedAvatarsSelect() {
  if (!playerSavedSel) return;
  const list = loadSavedAvatarsList();
  const prevVal = playerSavedSel.value;
  playerSavedSel.innerHTML = "";
  const defOpt = document.createElement("option");
  defOpt.value = "";
  defOpt.textContent = `— Avatares guardados (${list.length}) —`;
  playerSavedSel.appendChild(defOpt);
  list.forEach((av, idx) => {
    const op = document.createElement("option");
    op.value = String(idx);
    op.textContent = av.name || `Avatar ${idx + 1}`;
    playerSavedSel.appendChild(op);
  });
  if (prevVal !== "" && Number(prevVal) < list.length) {
    playerSavedSel.value = prevVal;
  }
  if (btnPlayerDelSlot) {
    btnPlayerDelSlot.disabled = !list.length || playerSavedSel.value === "";
  }
}
const avatarOptionGrid = document.getElementById("avatar-option-grid");
const avatarSubcontrols = document.getElementById("avatar-subcontrols");
let activeAvatarCategory = "hairStyle";

function isAvatarOptionUnlocked(opt) {
  if (!opt || !opt.unlockBar) return true;
  if (isDevMode()) return true;
  const beatenOk =
    Array.isArray(storyProgress.beatenBars) &&
    storyProgress.beatenBars.includes(opt.unlockBar);
  const keptOk =
    Array.isArray(storyCarryover?.keptCosmeticsBars) &&
    storyCarryover.keptCosmeticsBars.includes(opt.unlockBar);
  return beatenOk || keptOk;
}

function getUnlockedAvatarItemsForBar(barId) {
  const items = [];
  if (!barId || !PLAYER_AVATAR_CATALOG) return items;
  Object.values(PLAYER_AVATAR_CATALOG).forEach((cat) => {
    if (!cat || !Array.isArray(cat.items)) return;
    cat.items.forEach((it) => {
      if (it && it.unlockBar === barId) {
        items.push(it.label || it.id);
      }
    });
  });
  return items;
}

function getEditingAvatarProfile() {
  if (editorTargetId === "player") return playerProfile;
  return getRivalOverrides(editorTargetId);
}

function applyEditingAvatarPatch(patch) {
  if (editorTargetId === "player") {
    Object.assign(playerProfile, patch);
    savePlayerProfile();
  } else {
    setRivalOverrides(editorTargetId, patch);
  }
}

function renderAvatarSubcontrols(cat) {
  if (!avatarSubcontrols) return;
  const hasSub = Boolean(
    cat &&
    (cat.colorKey || cat.scaleKey || cat.widthKey || cat.gapKey || cat.yKey),
  );
  if (!hasSub) {
    avatarSubcontrols.style.display = "none";
    avatarSubcontrols.innerHTML = "";
    return;
  }
  avatarSubcontrols.style.display = "flex";
  avatarSubcontrols.innerHTML = "";
  const curProfile = getEditingAvatarProfile();

  if (cat.colorKey && PLAYER_AVATAR_CATALOG[cat.colorKey]) {
    const colorCat = PLAYER_AVATAR_CATALOG[cat.colorKey];
    const row = document.createElement("div");
    row.className = "avatar-swatch-row";
    const lbl = document.createElement("span");
    lbl.textContent = `${colorCat.label}:`;
    row.appendChild(lbl);
    colorCat.items.forEach((cOpt) => {
      const sw = document.createElement("button");
      sw.type = "button";
      sw.className = `avatar-swatch-btn${curProfile[cat.colorKey] === cOpt.id ? " active" : ""}`;
      sw.style.background = cOpt.id;
      sw.title = cOpt.label;
      sw.addEventListener("click", () => {
        applyEditingAvatarPatch({ [cat.colorKey]: cOpt.id });
        syncTourPlayerSetupUI();
      });
      row.appendChild(sw);
    });
    avatarSubcontrols.appendChild(row);
  }

  if (editorTargetId !== "player") return;

  const addSlider = (labelText, key, min, max, step, defVal) => {
    const row = document.createElement("div");
    row.className = "avatar-slider-row";
    const lbl = document.createElement("span");
    lbl.style.minWidth = "56px";
    lbl.textContent = labelText;
    const rng = document.createElement("input");
    rng.type = "range";
    rng.min = String(min);
    rng.max = String(max);
    rng.step = String(step);
    rng.value = String(playerProfile[key] ?? defVal);
    rng.addEventListener("input", () => {
      playerProfile[key] = Number(rng.value);
      savePlayerProfile();
      if (tourPlayerPreview) {
        tourPlayerPreview.innerHTML = buildPlayerAvatarSVG(playerProfile, 84);
      }
      updatePlayerMapMarker();
    });
    rng.addEventListener("change", () => {
      renderAvatarEditorGrid();
    });
    row.appendChild(lbl);
    row.appendChild(rng);
    avatarSubcontrols.appendChild(row);
  };

  if (cat.scaleKey) addSlider("Tamaño", cat.scaleKey, 0.75, 1.3, 0.05, 1);
  if (cat.widthKey) addSlider("Ancho", cat.widthKey, 1.5, 4.5, 0.2, 2.6);
  if (cat.gapKey) addSlider("Separación", cat.gapKey, -3, 4, 0.5, 0);
  if (cat.yKey) addSlider("Posición", cat.yKey, -4, 4, 0.5, 0);
}

function renderAvatarEditorGrid() {
  if (!avatarCatTabs || !avatarOptionGrid) return;
  const isRivalMode = editorTargetId !== "player";
  if (
    isRivalMode &&
    !["shirtStyle", "bgColor"].includes(activeAvatarCategory)
  ) {
    activeAvatarCategory = "shirtStyle";
  }
  avatarCatTabs.innerHTML = "";
  Object.entries(PLAYER_AVATAR_CATALOG).forEach(([catKey, cat]) => {
    if (cat.hiddenTab) return;
    if (isRivalMode && !["shirtStyle", "bgColor"].includes(catKey)) return;
    const tab = document.createElement("button");
    tab.type = "button";
    tab.className = `avatar-cat-tab${activeAvatarCategory === catKey ? " active" : ""}`;
    tab.textContent = cat.label;
    tab.addEventListener("click", () => {
      activeAvatarCategory = catKey;
      renderAvatarEditorGrid();
    });
    avatarCatTabs.appendChild(tab);
  });

  avatarOptionGrid.innerHTML = "";
  const cat =
    PLAYER_AVATAR_CATALOG[activeAvatarCategory] ||
    PLAYER_AVATAR_CATALOG.hairStyle;
  const curProfile = getEditingAvatarProfile();
  cat.items.forEach((opt) => {
    const unlocked = isAvatarOptionUnlocked(opt);
    const isActive = curProfile[activeAvatarCategory] === opt.id;
    const card = document.createElement("button");
    card.type = "button";
    const cardEmo = isRivalMode
      ? "reposo"
      : activeAvatarCategory === "expression"
        ? opt.id
        : playerProfile.expression || "reposo";
    card.className = `avatar-option-card portrait-box portrait-static emo-${cardEmo}${isActive ? " active" : ""}${unlocked ? "" : " locked"}`;
    card.title = unlocked
      ? opt.label
      : `${opt.label} · 🔒 ${opt.unlockLabel || "Desbloqueable"}`;
    let previewHtml = "";
    if (isRivalMode) {
      if (activeAvatarCategory === "bgColor") {
        previewHtml = `<div style="width:40px;height:40px;border-radius:50%;background:${opt.id};border:1px solid rgba(255,255,255,0.2);"></div>`;
      } else {
        previewHtml = `<svg viewBox="0 70 100 32" width="44" height="30" xmlns="http://www.w3.org/2000/svg">${buildPlayerAvatarSVG({ ...playerProfile, skin: "#e8bc96", shirtStyle: opt.id, shirt: curProfile.shirt || "#2f7d5b" }, 44).match(/<path d="M1[3-6][\s\S]*?(?=<g transform="translate\(0)/)?.[0] || ""}</svg>`;
      }
    } else {
      const previewProfile = {
        ...playerProfile,
        [activeAvatarCategory]: opt.id,
      };
      previewHtml = buildPlayerAvatarSVG(previewProfile, 44);
    }
    card.innerHTML = `
      ${unlocked ? "" : '<span class="avatar-option-lock">🔒</span>'}
      ${previewHtml}
      <span>${opt.label}</span>
    `;
    card.addEventListener("click", () => {
      if (!unlocked) return;
      applyEditingAvatarPatch({ [activeAvatarCategory]: opt.id });
      syncTourPlayerSetupUI();
    });
    avatarOptionGrid.appendChild(card);
  });
  renderAvatarSubcontrols(cat);
}

function renderPresetButtons(containerEl) {
  if (!containerEl) return;
  containerEl.innerHTML = "";
  const lbl = document.createElement("span");
  lbl.textContent = "Rápidos:";
  lbl.style.cssText = "font-size:0.72rem;color:#aeb7c2;font-weight:700;";
  containerEl.appendChild(lbl);
  PLAYER_PRESETS.forEach((preset) => {
    const btn = document.createElement("button");
    btn.type = "button";
    const isCurrent =
      playerProfile.name === preset.name &&
      playerProfile.hairStyle === preset.hairStyle &&
      playerProfile.skin === preset.skin;
    btn.title = `Elegir a ${preset.name}`;
    btn.style.cssText = `width:34px;height:34px;padding:0;border-radius:50%;overflow:hidden;cursor:pointer;border:2px solid ${isCurrent ? "#f4c542" : "rgba(255,255,255,0.2)"};background:#171d1a;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;`;
    btn.innerHTML = buildPlayerAvatarSVG(normalizePlayerProfile(preset), 30);
    btn.addEventListener("click", () => {
      const next = normalizePlayerProfile(preset);
      Object.keys(playerProfile).forEach((k) => delete playerProfile[k]);
      Object.assign(playerProfile, next);
      savePlayerProfile();
      syncTourPlayerSetupUI();
      syncTourCompactUI();
      updatePlayerMapMarker();
    });
    containerEl.appendChild(btn);
  });
}

function syncTourCompactUI() {
  if (tourCompactPreview) {
    const pEmo = playerProfile.expression || "reposo";
    setPortraitEmotion(tourCompactPreview, pEmo, 0, pEmo);
    tourCompactPreview.innerHTML = buildPlayerAvatarSVG(playerProfile, 64);
  }
  if (tourCompactName) {
    tourCompactName.value =
      playerProfile.name === "Jugador" ? "" : playerProfile.name;
  }
  renderPresetButtons(tourPresetsRow);
}

function syncTourPlayerSetupUI() {
  const isRivalMode = editorTargetId !== "player";
  if (editorPresetsRow) {
    editorPresetsRow.style.display = isRivalMode ? "none" : "flex";
    if (!isRivalMode) renderPresetButtons(editorPresetsRow);
  }
  if (playerNameInput) {
    playerNameInput.style.display = isRivalMode ? "none" : "";
    playerNameInput.value =
      playerProfile.name === "Jugador" ? "" : playerProfile.name;
  }
  if (btnPlayerRandom) {
    btnPlayerRandom.style.display = isRivalMode ? "none" : "";
  }
  if (btnPlayerSaveSlot) {
    btnPlayerSaveSlot.style.display = isRivalMode ? "none" : "";
  }
  if (btnPlayerShareLink) {
    btnPlayerShareLink.style.display = isRivalMode ? "none" : "";
  }
  if (btnPlayerCopyJson) {
    btnPlayerCopyJson.style.display = !isRivalMode && isDevMode() ? "" : "none";
  }
  if (playerSavedBar) {
    playerSavedBar.style.display = isRivalMode ? "none" : "flex";
    if (!isRivalMode) renderSavedAvatarsSelect();
  }
  if (btnDevRivalReset) {
    btnDevRivalReset.style.display = isRivalMode ? "" : "none";
  }
  if (btnDevExportRivals) {
    btnDevExportRivals.style.display = isRivalMode ? "" : "none";
  }
  if (tourPlayerPreview) {
    const previewEmo = isRivalMode
      ? "reposo"
      : playerProfile.expression || "reposo";
    setPortraitEmotion(tourPlayerPreview, previewEmo, 0, previewEmo);
    tourPlayerPreview.innerHTML = isRivalMode
      ? getRivalPortraitSVG(84, editorTargetId)
      : buildPlayerAvatarSVG(playerProfile, 84);
  }
  renderAvatarEditorGrid();
  syncTourCompactUI();
  updatePlayerMapMarker();
}

if (tourCompactName) {
  tourCompactName.addEventListener("input", () => {
    const val = tourCompactName.value.trim();
    playerProfile.name = val || "Jugador";
    savePlayerProfile();
    updatePlayerMapMarker();
  });
}

if (btnTourCompactRandom) {
  btnTourCompactRandom.addEventListener("click", () => {
    const next = randomizePlayerProfile({
      unlockedOnly: true,
      includeName: true,
      currentName: playerProfile.name,
    });
    Object.assign(playerProfile, next);
    savePlayerProfile();
    syncTourCompactUI();
    updatePlayerMapMarker();
  });
}

if (btnTourCompactEdit) {
  btnTourCompactEdit.addEventListener("click", () => {
    openPlayerProfileEditor("player");
  });
}

if (playerNameInput) {
  playerNameInput.addEventListener("input", () => {
    const val = playerNameInput.value.trim();
    playerProfile.name = val || "Jugador";
    savePlayerProfile();
    updatePlayerMapMarker();
  });
}

if (btnPlayerSaveSlot) {
  btnPlayerSaveSlot.addEventListener("click", () => {
    const list = loadSavedAvatarsList();
    const saveName = getPlayerDisplayName();
    const snapshot = { ...playerProfile, name: saveName };
    const existingIdx = list.findIndex(
      (a) => (a.name || "").toLowerCase() === saveName.toLowerCase(),
    );
    let selIdx;
    if (existingIdx >= 0) {
      if (
        !confirm(
          `Ya existe un avatar guardado llamado «${saveName}». ¿Sobreescribirlo?`,
        )
      ) {
        return;
      }
      list[existingIdx] = snapshot;
      selIdx = existingIdx;
    } else {
      list.push(snapshot);
      selIdx = list.length - 1;
    }
    saveSavedAvatarsList(list);
    renderSavedAvatarsSelect();
    if (playerSavedSel) playerSavedSel.value = String(selIdx);
    if (btnPlayerDelSlot) btnPlayerDelSlot.disabled = false;
    btnPlayerSaveSlot.textContent = "✓ En lista";
    setTimeout(() => {
      btnPlayerSaveSlot.textContent = "💾 A lista";
    }, 1200);
  });
}

if (playerSavedSel) {
  playerSavedSel.addEventListener("change", () => {
    const idx = playerSavedSel.value === "" ? -1 : Number(playerSavedSel.value);
    const list = loadSavedAvatarsList();
    if (btnPlayerDelSlot) {
      btnPlayerDelSlot.disabled = !(idx >= 0 && idx < list.length);
    }
    if (idx >= 0 && list[idx]) {
      Object.assign(playerProfile, list[idx]);
      savePlayerProfile();
      syncTourPlayerSetupUI();
    }
  });
}

if (btnPlayerDelSlot) {
  btnPlayerDelSlot.addEventListener("click", () => {
    const idx =
      playerSavedSel && playerSavedSel.value !== ""
        ? Number(playerSavedSel.value)
        : -1;
    const list = loadSavedAvatarsList();
    if (idx < 0 || idx >= list.length) return;
    list.splice(idx, 1);
    saveSavedAvatarsList(list);
    if (playerSavedSel) playerSavedSel.value = "";
    renderSavedAvatarsSelect();
  });
}

if (btnPlayerCopyJson) {
  btnPlayerCopyJson.addEventListener("click", async () => {
    const json = JSON.stringify(playerProfile, null, 2);
    try {
      await navigator.clipboard.writeText(json);
      btnPlayerCopyJson.textContent = "✓ Copiado";
      setTimeout(() => {
        btnPlayerCopyJson.textContent = "📋 JSON";
      }, 1500);
    } catch {
      window.prompt("Copia este JSON del personaje:", json);
    }
  });
}

if (btnPlayerShareLink) {
  btnPlayerShareLink.addEventListener("click", async () => {
    const shareUrl = encodeAvatarToUrl(playerProfile);
    try {
      await navigator.clipboard.writeText(shareUrl);
      btnPlayerShareLink.textContent = "✓ Enlace";
      setTimeout(() => {
        btnPlayerShareLink.textContent = "🔗 Enlace";
      }, 1500);
    } catch {
      window.prompt("Copia este enlace con tu personaje:", shareUrl);
    }
  });
}

if (btnPlayerRandom) {
  btnPlayerRandom.addEventListener("click", () => {
    const next = randomizePlayerProfile({
      unlockedOnly: true,
      includeName: true,
      currentName: playerProfile.name,
    });
    Object.assign(playerProfile, next);
    savePlayerProfile();
    syncTourPlayerSetupUI();
  });
}

const WELCOME_TOUR_STEPS = [
  {
    target: null,
    showProfile: true,
    text: "¡Ey, bienvenido a <strong>San Gabriel</strong>! Soy <strong>Curtis</strong>. Antes de empezar, ¿cómo te llamas y qué pinta llevas? Aquí las tardes se resuelven sobre las mesas: <strong>el que pierde, paga la ronda</strong>.",
  },
  {
    target: '.sg-icon-pin[data-bar-pin="elllaut"]',
    pad: 18,
    round: true,
    selectBar: "elllaut",
    openCard: false,
    text: "Este es el mapa del barrio. Empieza en <strong>🪕 El Llaut</strong> hablando con <strong>Nico</strong> —es un poco tímido, ideal para aprender a lanzar y cogerle el punto a la mesa—. Según vayas ganando partidas se irán descubriendo y desbloqueando sitios nuevos.",
  },
  {
    target: "#sg-bar-detail",
    pad: 8,
    selectBar: "elllaut",
    openCard: true,
    text: "Aquí ves el horario del bar, al rival, lo que pide hoy y <strong>La Carta</strong>. Elige qué tomar para jugar en serio —recuerda que <strong>el que pierde paga</strong>—, o dale a <strong>🎲 Modo práctica</strong> gratis para calentar.",
  },
  {
    target: "#btn-story-stats",
    pad: 8,
    openCard: false,
    text: "Aquí ves el día, la hora y tu saldo. Cada bar tiene su horario y por la noche toca dormir (con <strong>+3,00 €</strong> si jugaste ese día). Si es tu primera vez, <strong>habla con Nico</strong> para aprender a lanzar.",
  },
];

function positionTourSpotlight(step) {
  if (!mapTourSpotlight || !mapTourBackdrop) return;
  const el = step && step.target ? document.querySelector(step.target) : null;
  if (!el) {
    mapTourSpotlight.classList.remove("open");
    mapTourBackdrop.classList.remove("has-spotlight");
    return;
  }
  const rect = el.getBoundingClientRect();
  const pad = step.pad ?? 8;
  mapTourSpotlight.style.left = `${Math.max(2, rect.left - pad)}px`;
  mapTourSpotlight.style.top = `${Math.max(2, rect.top - pad)}px`;
  mapTourSpotlight.style.width = `${rect.width + pad * 2}px`;
  mapTourSpotlight.style.height = `${rect.height + pad * 2}px`;
  mapTourSpotlight.style.borderRadius = step.round ? "50%" : "14px";
  mapTourSpotlight.classList.add("open");
  mapTourBackdrop.classList.add("has-spotlight");
}

function endWelcomeTour() {
  welcomeTourIdx = -1;
  if (welcomeTourSyncTimer) {
    clearTimeout(welcomeTourSyncTimer);
    welcomeTourSyncTimer = null;
  }
  if (tourPlayerCompact) tourPlayerCompact.style.display = "none";
  if (tourPlayerSetup) tourPlayerSetup.style.display = "none";
  closeMapBarDetail();
  refreshStoryUI();
  if (mapTourSpotlight) mapTourSpotlight.classList.remove("open");
  if (mapTourBackdrop)
    mapTourBackdrop.classList.remove("open", "has-spotlight");
  if (mapTourCard) mapTourCard.classList.remove("open");
  try {
    localStorage.setItem(WELCOME_TOUR_KEY, "1");
  } catch {}
}

function showWelcomeTourStep(idx) {
  if (welcomeTourSyncTimer) {
    clearTimeout(welcomeTourSyncTimer);
    welcomeTourSyncTimer = null;
  }
  if (idx < 0 || idx >= WELCOME_TOUR_STEPS.length) {
    endWelcomeTour();
    return;
  }
  welcomeTourIdx = idx;
  const step = WELCOME_TOUR_STEPS[idx];
  if (step.openCard && step.selectBar) {
    selectMapBar(step.selectBar, true);
  } else if (step.openCard === false) {
    closeMapBarDetail();
  }
  if (tourPlayerSetup) {
    tourPlayerSetup.style.display = "none";
  }
  if (tourPlayerCompact) {
    tourPlayerCompact.style.display = step.showProfile ? "flex" : "none";
    if (step.showProfile) syncTourCompactUI();
  }
  if (mapTourAvatar && !mapTourAvatar.querySelector("svg")) {
    mapTourAvatar.innerHTML = getRivalPortraitSVG(92, "curtis");
  }
  const tourEmo =
    idx === 0
      ? "alegre"
      : idx === 2
        ? "guino"
        : idx === WELCOME_TOUR_STEPS.length - 1
          ? "celebrar"
          : "hablar";
  setPortraitEmotion(
    mapTourAvatar,
    tourEmo,
    tourEmo === "hablar" ? 2200 : 0,
    "reposo",
  );
  if (mapTourStepEl)
    mapTourStepEl.textContent = `${idx + 1} / ${WELCOME_TOUR_STEPS.length}`;
  if (mapTourTextEl) mapTourTextEl.innerHTML = step.text;
  const isLast = idx === WELCOME_TOUR_STEPS.length - 1;
  if (btnTourPrev) btnTourPrev.style.display = idx > 0 ? "" : "none";
  if (btnTourNico) btnTourNico.style.display = isLast ? "" : "none";
  if (btnTourNext)
    btnTourNext.textContent = isLast ? "¡Al lío!" : "Siguiente →";
  if (mapTourBackdrop) mapTourBackdrop.classList.add("open");
  if (mapTourCard) mapTourCard.classList.add("open");

  const el = step.target ? document.querySelector(step.target) : null;
  if (el) {
    el.scrollIntoView({
      behavior: "smooth",
      block: "center",
      inline: "nearest",
    });
  }
  positionTourSpotlight(step);
  welcomeTourSyncTimer = setTimeout(() => positionTourSpotlight(step), 280);
}

window.addEventListener("resize", () => {
  if (welcomeTourIdx >= 0 && WELCOME_TOUR_STEPS[welcomeTourIdx]) {
    positionTourSpotlight(WELCOME_TOUR_STEPS[welcomeTourIdx]);
  }
});

function startWelcomeTour() {
  closeIntroModal();
  if (!storyMapModal.classList.contains("open")) openStoryMap();
  showWelcomeTourStep(0);
}

if (btnTourPrev) {
  btnTourPrev.addEventListener("click", () =>
    showWelcomeTourStep(welcomeTourIdx - 1),
  );
}
if (btnTourNico) {
  btnTourNico.addEventListener("click", () => {
    endWelcomeTour();
    startTutorialStep1();
  });
}
if (btnTourNext) {
  btnTourNext.addEventListener("click", () =>
    showWelcomeTourStep(welcomeTourIdx + 1),
  );
}
if (btnTourSkip) {
  btnTourSkip.addEventListener("click", endWelcomeTour);
}
if (btnIntroTour) {
  btnIntroTour.addEventListener("click", startWelcomeTour);
}

const _initParams = new URLSearchParams(window.location.search);
if (_initParams.get("embed") === "1") {
  advEmbedMode = true;
  document.body.classList.add("adv-embed-mode");
}
function applyEditorAimPreview(spec) {
  if (!spec || !activeDisc || isMoving || isAdvDemoShot) return;
  finishDiscSpawnAnim();
  const wantedRatio = Math.max(-1, Math.min(1, Number(spec.posRatio) || 0));
  discRatio = clampLaunchRatioStep("player", discRatio, wantedRatio);
  const coords = getLaunchCoords("player", discRatio);
  activeDisc.x = coords.x;
  activeDisc.z = coords.z;
  activeDisc.mesh.position.set(coords.x, DISC_H / 2, coords.z);

  const rad = ((Number(spec.angleDeg) || 0) * Math.PI) / 180;
  const dx = Math.sin(rad);
  const dz = -Math.cos(rad);
  const powerRatio = Math.max(
    0.04,
    Math.min(1.1, (Number(spec.powerPct) || 50) / 100),
  );
  const clampedVisual = Math.min(1, powerRatio);
  const len = 0.65 + clampedVisual * 4.2;

  aimGroup.visible = true;
  aimGroup.position.set(activeDisc.x, 0.02, activeDisc.z);
  aimGroup.rotation.y = Math.atan2(-dx, -dz);

  const hue = 0.3 * (1 - clampedVisual);
  updateAimDashesVisual(len, hue, clampedVisual, false);
  const shotSpeed = Math.max(0.05, (Number(spec.powerPct) / 100) * 1.35);
  updateTrajectoryPreview(
    activeDisc.x,
    activeDisc.z,
    dx,
    dz,
    shotSpeed,
    "full",
  );
}

function fireEditorPrecisionShot(spec) {
  if (tutorialStep < 101) return;
  const idx = tutorialStep - 101;
  editorStickyAim = {
    posRatio: Math.max(-1, Math.min(1, Number(spec.posRatio) || 0)),
    angleDeg: Number(spec.angleDeg) || 0,
    powerPct: Math.max(5, Math.min(115, Number(spec.powerPct) || 50)),
  };
  if (isMoving || isAdvDemoShot || !activeDisc) {
    isAdvDemoShot = false;
    aimGroup.visible = false;
    setupAdvStepByIndex(idx, true, null, true);
  }
  if (!activeDisc) return;

  finishDiscSpawnAnim();
  discRatio = clampLaunchRatioStep(
    "player",
    discRatio,
    editorStickyAim.posRatio,
  );
  const coords = getLaunchCoords("player", discRatio);
  activeDisc.x = coords.x;
  activeDisc.z = coords.z;
  activeDisc.mesh.position.set(coords.x, DISC_H / 2, coords.z);
  aimGroup.visible = false;

  const rad = (editorStickyAim.angleDeg * Math.PI) / 180;
  const ux = Math.sin(rad);
  const uz = -Math.cos(rad);
  const MAX_POWER = 1.35;
  const shotSpeed = Math.max(
    0.05,
    (editorStickyAim.powerPct / 100) * MAX_POWER,
  );

  activeDisc.vx = ux * shotSpeed;
  activeDisc.vz = uz * shotSpeed;
  const shotDist = 3.0;
  lastRecordedPlayerShot = {
    enabled: true,
    endRatio: Math.round(discRatio * 100) / 100,
    midRatio: Math.round(discRatio * 0.45 * 100) / 100,
    targetX: Math.round((activeDisc.x + ux * shotDist) * 100) / 100,
    targetZ: Math.round((activeDisc.z + uz * shotDist) * 100) / 100,
    speedScale:
      Math.round((shotSpeed / speedForDistance(shotDist, FRICTION, 1)) * 100) /
      100,
  };
  lastShooter = "player";
  reserve.player = Math.max(0, reserve.player - 1);
  discs.push(activeDisc);
  activeDisc = null;
  isMoving = true;
  updateHUD("Lanzamiento de precisión...");
}

window.addEventListener("message", (ev) => {
  const data = ev && ev.data;
  if (!data || typeof data !== "object") return;
  if (data.type === "adv-editor-load-step") {
    inAdvancedTutorial = true;
    const idx = Math.max(0, Number(data.stepIndex) || 0);
    advSingleTestMode = data.singleStep !== false;
    if (data.stickyAim && typeof data.stickyAim === "object") {
      editorStickyAim = {
        posRatio: Number(data.stickyAim.posRatio) || 0,
        angleDeg: Number(data.stickyAim.angleDeg) || 0,
        powerPct: Number(data.stickyAim.powerPct) || 50,
      };
    }
    closeIntroModal();
    closeStoryMap();
    hasEnteredGame = true;
    isStoryMode = false;
    customMatchConfig = { rivalId: "noupinet", difficultyId: "noupinet" };
    activeStoryStake = null;
    if (Array.isArray(data.allSteps) && data.allSteps.length) {
      advTutorialSteps = data.allSteps.map((s, i) => normalizeAdvStep(s, i));
    } else {
      advTutorialSteps = cloneDefaultAdvSteps();
    }
    if (data.step) {
      advTutorialSteps[idx] = normalizeAdvStep(data.step, idx);
    }
    camTravelTarget = getDefaultCamPose();
    setupAdvStepByIndex(idx, false, data.step || null);
  } else if (data.type === "adv-editor-preview-shot") {
    editorStickyAim = {
      posRatio: Number(data.posRatio) || 0,
      angleDeg: Number(data.angleDeg) || 0,
      powerPct: Number(data.powerPct) || 50,
    };
    applyEditorAimPreview(editorStickyAim);
  } else if (data.type === "adv-editor-fire-shot") {
    fireEditorPrecisionShot(data);
  } else if (data.type === "adv-editor-retry") {
    if (tutorialStep >= 101) {
      setupAdvStepByIndex(tutorialStep - 101, true);
    }
  } else if (data.type === "adv-editor-solve") {
    playAdvDemoSolution();
  } else if (data.type === "adv-editor-show-dialog") {
    if (tutorialStep >= 101) {
      setTutorialStep(tutorialStep);
    }
  }
});

if (btnPassPartner) {
  btnPassPartner.addEventListener("click", () => {
    if (
      !doublesMode ||
      roundOver ||
      isMoving ||
      isDrawPhase ||
      waitingDrawChoice ||
      turn !== "player" ||
      activeSeat !== "player" ||
      doublesReserves.partner <= 0
    ) {
      return;
    }
    if (activeDisc && activeDisc.mesh) {
      scene.remove(activeDisc.mesh);
      activeDisc = null;
    }
    aimGroup.visible = false;
    trajGroup.visible = false;
    activeSeat = "partner";
    spawnShooterDisc();
    updateHUD(`🤝 Cedes el lanzamiento a ${getSeatShortName("partner")}…`);
  });
}

if (_initParams.has("testAdv")) {
  const testIdx = Math.max(0, parseInt(_initParams.get("testAdv"), 10) || 0);
  const fullRun = _initParams.get("full") === "1";
  startAdvancedTutorial(testIdx, !fullRun);
} else {
  openStoryMap();
  try {
    if (!localStorage.getItem(WELCOME_TOUR_KEY)) {
      startWelcomeTour();
    }
  } catch {}
}
