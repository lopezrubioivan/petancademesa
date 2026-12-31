const MUTE_STORAGE_KEY = "petanca3d_mute_v1";
const MIN_EVENT_GAP_MS = 45;
const MASTER_VOLUME = 0.85;

let audioCtx = null;
let masterGain = null;
let noiseBuffer = null;
let muted = loadInitialMute();
const lastPlayedByKey = new Map();

function loadInitialMute() {
  try {
    return localStorage.getItem(MUTE_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function saveMute(value) {
  try {
    localStorage.setItem(MUTE_STORAGE_KEY, value ? "1" : "0");
  } catch {}
}

function getAudioContext() {
  if (audioCtx) return audioCtx;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  try {
    audioCtx = new Ctx();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = muted ? 0 : MASTER_VOLUME;

    const compressor = audioCtx.createDynamicsCompressor();
    compressor.threshold.value = -12;
    compressor.knee.value = 18;
    compressor.ratio.value = 6;
    compressor.attack.value = 0.003;
    compressor.release.value = 0.09;

    masterGain.connect(compressor);
    compressor.connect(audioCtx.destination);
    noiseBuffer = createNoiseBuffer(audioCtx);
  } catch {
    audioCtx = null;
    masterGain = null;
  }
  return audioCtx;
}

function createNoiseBuffer(ctx) {
  const length = Math.floor(ctx.sampleRate * 0.2);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

function canPlay(key, cooldownMs = MIN_EVENT_GAP_MS) {
  const now = performance.now();
  const prev = lastPlayedByKey.get(key) || 0;
  if (now - prev < cooldownMs) return false;
  lastPlayedByKey.set(key, now);
  if (lastPlayedByKey.size > 64) {
    for (const [k, t] of lastPlayedByKey) {
      if (now - t > 1000) lastPlayedByKey.delete(k);
    }
  }
  return true;
}

function readyOutput() {
  if (muted) return null;
  const ctx = getAudioContext();
  if (!ctx || !masterGain) return null;
  if (ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }
  if (ctx.state !== "running") return null;
  return { ctx, out: masterGain, t: ctx.currentTime };
}

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function playToneBurst(ctx, out, t, opts) {
  const {
    freqStart,
    freqEnd,
    duration,
    gainPeak,
    type = "triangle",
    delay = 0,
  } = opts;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  const start = t + delay;
  osc.frequency.setValueAtTime(freqStart, start);
  if (freqEnd && freqEnd !== freqStart) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(20, freqEnd),
      start + duration,
    );
  }
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(gainPeak, start + 0.0025);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(out);
  osc.start(start);
  osc.stop(start + duration + 0.01);
}

function playNoiseTransient(ctx, out, t, opts) {
  if (!noiseBuffer) return;
  const {
    filterFreq,
    filterQ = 4,
    duration,
    gainPeak,
    filterType = "bandpass",
  } = opts;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  const filter = ctx.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.setValueAtTime(filterFreq, t);
  filter.Q.setValueAtTime(filterQ, t);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.linearRampToValueAtTime(gainPeak, t + 0.0018);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(out);
  src.start(t);
  src.stop(t + duration + 0.01);
}

export function unlockAudio() {
  const ctx = getAudioContext();
  if (ctx && ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }
}

export function isMuted() {
  return muted;
}

export function setMuted(nextMuted) {
  muted = Boolean(nextMuted);
  saveMute(muted);
  if (masterGain && audioCtx) {
    masterGain.gain.setTargetAtTime(
      muted ? 0 : MASTER_VOLUME,
      audioCtx.currentTime,
      0.015,
    );
  }
  return muted;
}

export function toggleMute() {
  const next = setMuted(!muted);
  if (!next) unlockAudio();
  return next;
}

export function playHitSound(intensity = 0.5, isRim = false) {
  const raw = clamp01(intensity);
  if (raw < 0.05) return;
  const lvl = Math.pow(raw, 1.45);
  if (!canPlay(isRim ? "rim" : "hit", isRim ? 60 : MIN_EVENT_GAP_MS)) return;
  const io = readyOutput();
  if (!io) return;
  const { ctx, out, t } = io;

  if (isRim) {
    // Raised metallic rim bounce (Playa San Gabriel)
    const jitter = 0.94 + Math.random() * 0.12;
    playToneBurst(ctx, out, t, {
      freqStart: (640 + 110 * raw) * jitter,
      freqEnd: (480 + 70 * raw) * jitter,
      duration: 0.065 + 0.04 * raw,
      gainPeak: 0.18 * lvl,
      type: "square",
    });
    playToneBurst(ctx, out, t, {
      freqStart: (1260 + 220 * raw) * jitter,
      freqEnd: (920 + 140 * raw) * jitter,
      duration: 0.05 + 0.04 * raw,
      gainPeak: 0.12 * lvl,
      type: "triangle",
    });
    playNoiseTransient(ctx, out, t, {
      filterFreq: (1500 + 1200 * raw) * jitter,
      filterQ: 5.5,
      duration: 0.03 + 0.025 * raw,
      gainPeak: 0.22 * lvl,
    });
    return;
  }

  playDiscCollisionSound(raw * 0.95, { pairKey: "hit" });
}

export function playDiscCollisionSound(relVel, optsOrIsBoliche = false) {
  const opts =
    typeof optsOrIsBoliche === "object" && optsOrIsBoliche !== null
      ? optsOrIsBoliche
      : { isBoliche: Boolean(optsOrIsBoliche) };

  const {
    isBoliche = false,
    tangentialVel = 0,
    massA = 1,
    massB = isBoliche ? 1.8 : 1,
    radiusA = 0.25,
    radiusB = isBoliche ? 0.36 : 0.25,
    pairKey = "disc",
  } = opts;

  // Real gameplay speeds: MAX_POWER=1.35, typical medium shot ~0.45-0.65.
  // Below MIN_REL_VEL a gentle kiss/brush produces no clack.
  const MIN_REL_VEL = 0.035;
  const MAX_REL_VEL = 1.05;
  const norm = clamp01((relVel - MIN_REL_VEL) / (MAX_REL_VEL - MIN_REL_VEL));
  if (norm <= 0.008) return;

  // Perceptual gain curve: soft taps stay very quiet, strong hits punch through.
  const vol = Math.pow(norm, 1.55);

  // Physical momentum factor from reduced mass (disc-disc=0.50, disc-boliche=0.643)
  const totalMass = Math.max(0.1, massA + massB);
  const reducedMass = (massA * massB) / totalMass;
  const massScale = Math.min(1.4, Math.max(0.75, reducedMass / 0.5));

  // Detect glancing graze vs direct head-on knock
  const totalSlip = relVel + Math.abs(tangentialVel);
  const grazeRatio = totalSlip > 0.001 ? clamp01(Math.abs(tangentialVel) / totalSlip) : 0;
  const bodyScale = 1 - 0.38 * grazeRatio;

  // Longer cooldown at very low speed avoids micro-rattle chatter
  const cooldownMs = norm < 0.15 ? 85 : 52;
  if (!canPlay(`disc:${pairKey}`, cooldownMs)) return;

  const io = readyOutput();
  if (!io) return;
  const { ctx, out, t } = io;

  // Derive resonant pitch from the actual larger & smaller body radii
  const largeR = Math.max(radiusA, radiusB);
  const smallR = Math.min(radiusA, radiusB);
  const pitchJitter = 0.94 + Math.random() * 0.12;
  const largePitchScale = 0.25 / Math.max(0.15, largeR); // 1.0 for disc, ~0.694 for boliche
  const smallPitchScale = 0.25 / Math.max(0.15, smallR); // 1.0 for standard disc

  // Brightness & snap grow with collision speed (soft taps sound warmer/duller)
  const brightness = 0.55 + 0.65 * norm;
  const durScale = 0.72 + 0.45 * norm;
  const finalVol = vol * massScale;

  if (isBoliche) {
    // Bigger, heavier boliche body resonance (lower pitch, slightly longer ring)
    playToneBurst(ctx, out, t, {
      freqStart: 420 * largePitchScale * pitchJitter,
      freqEnd: 195 * largePitchScale * pitchJitter,
      duration: 0.068 * durScale,
      gainPeak: 0.32 * finalVol * bodyScale,
      type: "triangle",
    });
    // Subtle secondary higher knock from the smaller disc striking the boliche
    playToneBurst(ctx, out, t, {
      freqStart: 640 * smallPitchScale * pitchJitter,
      freqEnd: 330 * smallPitchScale * pitchJitter,
      duration: 0.032 * durScale,
      gainPeak: 0.14 * finalVol * (0.6 + 0.4 * bodyScale),
      type: "triangle",
    });
    // Contact click scaled by impact speed
    playNoiseTransient(ctx, out, t, {
      filterFreq: 1180 * brightness * pitchJitter,
      filterQ: 3.6 + 1.2 * norm,
      duration: 0.026 * durScale,
      gainPeak: 0.28 * finalVol,
    });
  } else {
    // Two identical discs: crisp, tight, higher-pitched dry clack
    playToneBurst(ctx, out, t, {
      freqStart: 620 * largePitchScale * pitchJitter,
      freqEnd: 300 * largePitchScale * pitchJitter,
      duration: 0.038 * durScale,
      gainPeak: 0.24 * finalVol * bodyScale,
      type: "triangle",
    });
    // Crisp overtone that emerges primarily on medium/hard hits
    if (norm > 0.18) {
      playToneBurst(ctx, out, t, {
        freqStart: 1240 * smallPitchScale * pitchJitter,
        freqEnd: 820 * smallPitchScale * pitchJitter,
        duration: 0.022 * durScale,
        gainPeak: 0.11 * finalVol * norm * bodyScale,
        type: "sine",
      });
    }
    // Attack transient (warmer on soft taps, brighter snap on hard shots)
    playNoiseTransient(ctx, out, t, {
      filterFreq: 1650 * brightness * pitchJitter,
      filterQ: 4.0 + 1.8 * norm,
      duration: 0.02 * durScale,
      gainPeak: 0.34 * finalVol * (0.85 + 0.25 * grazeRatio),
    });
  }

  // Faint tangential scrape on glancing edge-to-edge grazes
  if (grazeRatio > 0.45 && totalSlip > 0.12) {
    const grazeVol = clamp01((totalSlip - 0.12) / 0.8) * grazeRatio;
    playNoiseTransient(ctx, out, t, {
      filterFreq: 2400 * brightness * pitchJitter,
      filterQ: 2.8,
      duration: 0.028 + 0.02 * grazeVol,
      gainPeak: 0.12 * grazeVol,
    });
  }
}

export function playDrinkCollisionSound(
  speed,
  drinkType = "tall",
  obsKey = "obs",
) {
  const MIN_DRINK_VEL = 0.035;
  const MAX_DRINK_VEL = 1.0;
  const norm = clamp01((speed - MIN_DRINK_VEL) / (MAX_DRINK_VEL - MIN_DRINK_VEL));
  if (norm <= 0.008) return;
  const lvl = Math.pow(norm, 1.5);
  const brightness = 0.65 + 0.55 * norm;
  const cooldownMs = norm < 0.15 ? 85 : 55;
  if (!canPlay(`drink:${obsKey}`, cooldownMs)) return;
  const io = readyOutput();
  if (!io) return;
  const { ctx, out, t } = io;

  const jitter = 0.95 + Math.random() * 0.1;
  if (drinkType === "can") {
    // Hollow aluminum can ping
    playToneBurst(ctx, out, t, {
      freqStart: 620 * jitter,
      freqEnd: 510 * jitter,
      duration: 0.08 + 0.04 * norm,
      gainPeak: 0.24 * lvl,
      type: "triangle",
    });
    playToneBurst(ctx, out, t, {
      freqStart: 1480 * jitter,
      freqEnd: 1210 * jitter,
      duration: 0.045 + 0.03 * norm,
      gainPeak: 0.13 * lvl,
      type: "sine",
    });
    playNoiseTransient(ctx, out, t, {
      filterFreq: 2100 * brightness * jitter,
      filterQ: 6,
      duration: 0.024 + 0.012 * norm,
      gainPeak: 0.22 * lvl,
    });
  } else if (drinkType === "bottle" || drinkType === "vermut") {
    // Bright glass clink
    playToneBurst(ctx, out, t, {
      freqStart: 1780 * jitter,
      freqEnd: 1690 * jitter,
      duration: 0.08 + 0.04 * norm,
      gainPeak: 0.18 * lvl,
      type: "sine",
    });
    playToneBurst(ctx, out, t, {
      freqStart: 2860 * jitter,
      freqEnd: 2740 * jitter,
      duration: 0.06 + 0.035 * norm,
      gainPeak: 0.1 * lvl,
      type: "sine",
    });
    playNoiseTransient(ctx, out, t, {
      filterFreq: 2900 * brightness * jitter,
      filterQ: 7,
      duration: 0.015 + 0.008 * norm,
      gainPeak: 0.14 * lvl,
    });
  } else if (drinkType === "tortilla") {
    // Dull heavy ceramic plate thud
    playToneBurst(ctx, out, t, {
      freqStart: 260 * jitter,
      freqEnd: 120 * jitter,
      duration: 0.065 + 0.03 * norm,
      gainPeak: 0.28 * lvl,
      type: "triangle",
    });
    playNoiseTransient(ctx, out, t, {
      filterFreq: 760 * brightness * jitter,
      filterQ: 2.5,
      duration: 0.032 + 0.016 * norm,
      gainPeak: 0.2 * lvl,
    });
  } else {
    // Porcelain cup / saucer clink (espresso, tall)
    playToneBurst(ctx, out, t, {
      freqStart: 1320 * jitter,
      freqEnd: 1240 * jitter,
      duration: 0.075 + 0.035 * norm,
      gainPeak: 0.18 * lvl,
      type: "sine",
    });
    playToneBurst(ctx, out, t, {
      freqStart: 2150 * jitter,
      freqEnd: 2020 * jitter,
      duration: 0.045 + 0.025 * norm,
      gainPeak: 0.09 * lvl,
      type: "triangle",
    });
    playNoiseTransient(ctx, out, t, {
      filterFreq: 2200 * brightness * jitter,
      filterQ: 5.5,
      duration: 0.016 + 0.01 * norm,
      gainPeak: 0.14 * lvl,
    });
  }
}

export function playDrinkPlaceSound(drinkType = "tall") {
  if (!canPlay("drink-place", 70)) return;
  const io = readyOutput();
  if (!io) return;
  const { ctx, out, t } = io;

  const jitter = 0.95 + Math.random() * 0.1;
  if (drinkType === "can") {
    playToneBurst(ctx, out, t, {
      freqStart: 420 * jitter,
      freqEnd: 260 * jitter,
      duration: 0.045,
      gainPeak: 0.09,
      type: "triangle",
    });
    playNoiseTransient(ctx, out, t, {
      filterFreq: 1800 * jitter,
      filterQ: 4.5,
      duration: 0.018,
      gainPeak: 0.08,
    });
    return;
  }
  if (drinkType === "bottle" || drinkType === "vermut") {
    playToneBurst(ctx, out, t, {
      freqStart: 360 * jitter,
      freqEnd: 180 * jitter,
      duration: 0.05,
      gainPeak: 0.11,
      type: "triangle",
    });
    playToneBurst(ctx, out, t, {
      freqStart: 1650 * jitter,
      freqEnd: 1580 * jitter,
      duration: 0.04,
      gainPeak: 0.045,
      type: "sine",
    });
    return;
  }
  if (drinkType === "tortilla") {
    playToneBurst(ctx, out, t, {
      freqStart: 200 * jitter,
      freqEnd: 95 * jitter,
      duration: 0.06,
      gainPeak: 0.14,
      type: "triangle",
    });
    return;
  }
  // Porcelain cup / saucer set down on table
  playToneBurst(ctx, out, t, {
    freqStart: 290 * jitter,
    freqEnd: 155 * jitter,
    duration: 0.048,
    gainPeak: 0.11,
    type: "triangle",
  });
  playToneBurst(ctx, out, t, {
    freqStart: 1180 * jitter,
    freqEnd: 1090 * jitter,
    duration: 0.032,
    gainPeak: 0.04,
    type: "sine",
  });
}

export function playTieGuideSound() {
  if (!canPlay("tie-guide", 220)) return;
  const io = readyOutput();
  if (!io) return;
  const { ctx, out, t } = io;

  playToneBurst(ctx, out, t, {
    freqStart: 392,
    freqEnd: 392,
    duration: 0.12,
    gainPeak: 0.095,
    type: "sine",
    delay: 0,
  });
  playToneBurst(ctx, out, t, {
    freqStart: 392,
    freqEnd: 369.99,
    duration: 0.16,
    gainPeak: 0.09,
    type: "sine",
    delay: 0.11,
  });
}

let audioListenersAttached = false;
export function attachAudioUnlockListeners() {
  if (audioListenersAttached) return;
  audioListenersAttached = true;
  const onGesture = () => {
    unlockAudio();
  };
  window.addEventListener("pointerdown", onGesture, { once: true, passive: true });
  window.addEventListener("keydown", onGesture, { once: true, passive: true });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopSlideSound();
  });
}

export function playDiscPlaceSound() {
  if (!canPlay("place", 55)) return;
  const io = readyOutput();
  if (!io) return;
  const { ctx, out, t } = io;

  // Soft wooden tabletop tap when setting the disc down on the launch line
  const jitter = 0.95 + Math.random() * 0.1;
  playToneBurst(ctx, out, t, {
    freqStart: 240 * jitter,
    freqEnd: 115 * jitter,
    duration: 0.048,
    gainPeak: 0.16,
    type: "triangle",
  });
  playNoiseTransient(ctx, out, t, {
    filterFreq: 980 * jitter,
    filterQ: 3.2,
    duration: 0.022,
    gainPeak: 0.14,
  });
}

export function playSuccessChime(isMajor = false) {
  if (!canPlay(isMajor ? "success-major" : "success", 180)) return;
  const io = readyOutput();
  if (!io) return;
  const { ctx, out, t } = io;

  if (isMajor) {
    // 3-note uplifting arpeggio (C5 -> E5 -> G5 -> C6) for challenge/tutorial completion
    const notes = [
      { freq: 523.25, delay: 0, dur: 0.16, gain: 0.13 },
      { freq: 659.25, delay: 0.075, dur: 0.18, gain: 0.14 },
      { freq: 783.99, delay: 0.15, dur: 0.22, gain: 0.15 },
      { freq: 1046.5, delay: 0.23, dur: 0.34, gain: 0.13 },
    ];
    for (const n of notes) {
      playToneBurst(ctx, out, t, {
        freqStart: n.freq,
        freqEnd: n.freq,
        duration: n.dur,
        gainPeak: n.gain,
        type: "triangle",
        delay: n.delay,
      });
    }
    return;
  }

  // Crisp 2-note chime (E5 -> A5) for tutorial step completion
  playToneBurst(ctx, out, t, {
    freqStart: 659.25,
    freqEnd: 659.25,
    duration: 0.13,
    gainPeak: 0.12,
    type: "triangle",
    delay: 0,
  });
  playToneBurst(ctx, out, t, {
    freqStart: 880,
    freqEnd: 880,
    duration: 0.22,
    gainPeak: 0.13,
    type: "sine",
    delay: 0.075,
  });
}

export function playDiscFallStartSound(isBoliche = false, speed = 0.2, key = "fall") {
  if (!canPlay(`fall-start:${key}`, 120)) return;
  const io = readyOutput();
  if (!io) return;
  const { ctx, out, t } = io;

  if (isBoliche) {
    // Distinct dramatic penalty cue for boliche off the table (descending minor triad: E4 -> C4 -> A3 -> low drop)
    const notes = [
      { f0: 329.63, f1: 318.0, delay: 0.0, dur: 0.14, gain: 0.17, type: "sawtooth" },
      { f0: 261.63, f1: 248.0, delay: 0.11, dur: 0.16, gain: 0.18, type: "triangle" },
      { f0: 196.0, f1: 110.0, delay: 0.22, dur: 0.36, gain: 0.22, type: "triangle" },
    ];
    for (const n of notes) {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = n.type;
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1100, t + n.delay);
      const start = t + n.delay;
      osc.frequency.setValueAtTime(n.f0, start);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, n.f1), start + n.dur);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(n.gain, start + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + n.dur);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      osc.start(start);
      osc.stop(start + n.dur + 0.02);
    }
    return;
  }

  // Stylized non-organic "disc out" cue (two smooth descending sine notes, clearly separate from dry clacks)
  const spdShift = 1 + clamp01(speed / 1.2) * 0.06;
  playToneBurst(ctx, out, t, {
    freqStart: 698.46 * spdShift, // F5
    freqEnd: 587.33 * spdShift,   // D5
    duration: 0.12,
    gainPeak: 0.13,
    type: "sine",
    delay: 0,
  });
  playToneBurst(ctx, out, t, {
    freqStart: 523.25 * spdShift, // C5
    freqEnd: 349.23 * spdShift,   // F4
    duration: 0.22,
    gainPeak: 0.14,
    type: "sine",
    delay: 0.09,
  });
}

export function playDiscFloorHitSound(impactVy, opts = {}) {
  const {
    isBoliche = false,
    surface = "hard", // "hard" | "sand" | "turf"
    isBounce = false,
    key = "floor",
  } = opts;

  const raw = clamp01(Math.abs(impactVy) / 0.65);
  if (raw < 0.04) return;
  const vol = Math.pow(raw, 1.35) * (isBounce ? 0.55 : 1.0);
  if (!canPlay(`floor:${key}:${isBounce ? "b" : "i"}`, 60)) return;
  const io = readyOutput();
  if (!io) return;
  const { ctx, out, t } = io;

  const jitter = 0.94 + Math.random() * 0.12;
  const pitchScale = isBoliche ? 0.72 : 1.0;

  if (surface === "sand") {
    // Muted soft thump on beach sand (Playa San Gabriel)
    playToneBurst(ctx, out, t, {
      freqStart: 165 * pitchScale * jitter,
      freqEnd: 75 * pitchScale * jitter,
      duration: 0.07,
      gainPeak: 0.2 * vol,
      type: "sine",
    });
    playNoiseTransient(ctx, out, t, {
      filterFreq: 680 * jitter,
      filterQ: 1.4,
      duration: 0.085,
      gainPeak: 0.18 * vol,
      filterType: "lowpass",
    });
    return;
  }

  if (surface === "turf") {
    // Cushioned thud on grass/turf (El Llaut)
    playToneBurst(ctx, out, t, {
      freqStart: 195 * pitchScale * jitter,
      freqEnd: 88 * pitchScale * jitter,
      duration: 0.065,
      gainPeak: 0.22 * vol,
      type: "triangle",
    });
    playNoiseTransient(ctx, out, t, {
      filterFreq: 920 * jitter,
      filterQ: 1.8,
      duration: 0.06,
      gainPeak: 0.13 * vol,
      filterType: "lowpass",
    });
    return;
  }

  // Hard terrace / tile / bar floor: crisp clatter
  playToneBurst(ctx, out, t, {
    freqStart: 360 * pitchScale * jitter,
    freqEnd: 150 * pitchScale * jitter,
    duration: 0.055,
    gainPeak: 0.24 * vol,
    type: "triangle",
  });
  playNoiseTransient(ctx, out, t, {
    filterFreq: (1550 + 500 * raw) * jitter,
    filterQ: 3.4,
    duration: 0.036,
    gainPeak: 0.28 * vol,
  });
}

const CHARACTER_VOICES = {
  nico: {
    baseFreq: 310,
    freqRange: 95,
    wave: "triangle",
    filterFreq: 1350,
    gain: 0.095,
    dur: 0.042,
  },
  curtis: {
    baseFreq: 215,
    freqRange: 65,
    wave: "triangle",
    filterFreq: 1050,
    gain: 0.1,
    dur: 0.046,
  },
  guille: {
    baseFreq: 185,
    freqRange: 52,
    wave: "sine",
    filterFreq: 900,
    gain: 0.11,
    dur: 0.048,
  },
  lorena: {
    baseFreq: 345,
    freqRange: 105,
    wave: "square",
    filterFreq: 1450,
    gain: 0.055,
    dur: 0.036,
  },
  maribel: {
    baseFreq: 365,
    freqRange: 90,
    wave: "triangle",
    filterFreq: 1450,
    gain: 0.09,
    dur: 0.044,
  },
  valeria: {
    baseFreq: 320,
    freqRange: 80,
    wave: "sawtooth",
    filterFreq: 1320,
    gain: 0.06,
    dur: 0.04,
  },
  kai: {
    baseFreq: 235,
    freqRange: 75,
    wave: "sine",
    filterFreq: 1180,
    gain: 0.105,
    dur: 0.048,
  },
  sercongo: {
    baseFreq: 275,
    freqRange: 120,
    wave: "square",
    filterFreq: 1620,
    gain: 0.058,
    dur: 0.035,
  },
  default: {
    baseFreq: 260,
    freqRange: 75,
    wave: "triangle",
    filterFreq: 1200,
    gain: 0.09,
    dur: 0.042,
  },
};

const VOICE_ALIASES = {
  noupinet: "sercongo",
  playasangabriel: "kai",
};

const EMOTION_VOICE_MOD = {
  alegre: { pitch: 1.12, filter: 1.18 },
  celebrar: { pitch: 1.16, filter: 1.24 },
  sorprendido: { pitch: 1.2, filter: 1.25, glide: 1.22 },
  enfadado: { pitch: 0.88, filter: 1.12 },
  triste: { pitch: 0.89, filter: 0.78, glide: 0.9 },
  pensativo: { pitch: 0.95, filter: 0.9 },
  burlon: { pitch: 1.06, filter: 1.1, glide: 1.08 },
};

const SPEAKABLE_RE = /[\p{L}\p{N}]/u;

export function playVoiceBlip(characterId, ch = "a", emotion = "hablar") {
  if (!ch || !SPEAKABLE_RE.test(ch)) return;
  if (!canPlay("voice", 32)) return;
  const io = readyOutput();
  if (!io) return;
  const { ctx, out, t } = io;

  const key = VOICE_ALIASES[characterId] || characterId;
  const voice = CHARACTER_VOICES[key] || CHARACTER_VOICES.default;
  const mod = EMOTION_VOICE_MOD[emotion] || {};

  // Deterministic character tint + small natural jitter so babble feels lively
  const code = ch.toLowerCase().charCodeAt(0) || 97;
  const charNorm = ((code * 37) % 100) / 100; // 0..0.99
  const jitter = 0.94 + Math.random() * 0.12;
  const freqStart =
    (voice.baseFreq + (charNorm - 0.5) * voice.freqRange) *
    (mod.pitch || 1) *
    jitter;
  const freqEnd = freqStart * (mod.glide || (charNorm > 0.55 ? 1.07 : 0.95));

  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = voice.wave;
  osc.frequency.setValueAtTime(Math.max(80, freqStart), t);
  osc.frequency.exponentialRampToValueAtTime(
    Math.max(70, freqEnd),
    t + voice.dur,
  );

  filter.type = "lowpass";
  filter.frequency.setValueAtTime(
    Math.max(350, voice.filterFreq * (mod.filter || 1)),
    t,
  );
  filter.Q.setValueAtTime(1.6, t);

  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.linearRampToValueAtTime(voice.gain, t + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + voice.dur);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(out);

  osc.start(t);
  osc.stop(t + voice.dur + 0.012);
}

const SLIDE_SURFACE_PROFILES = {
  wood: { freqMin: 380, freqMax: 860, q: 0.95, gainMax: 0.024 },
  smoothWood: { freqMin: 460, freqMax: 960, q: 1.2, gainMax: 0.018 },
  stone: { freqMin: 700, freqMax: 1480, q: 1.55, gainMax: 0.02 },
  mosaic: { freqMin: 600, freqMax: 1280, q: 1.3, gainMax: 0.022 },
  metal: { freqMin: 1050, freqMax: 2000, q: 1.85, gainMax: 0.016 },
  beach: { freqMin: 480, freqMax: 980, q: 0.8, gainMax: 0.02 },
};

const BAR_TO_SLIDE_SURFACE = {
  girasol: "wood",
  raco: "wood",
  cafealba: "wood",
  elllaut: "wood",
  wood: "wood",
  bendito: "smoothWood",
  poriol: "stone",
  stone: "stone",
  noupinet: "mosaic",
  mosaic: "mosaic",
  metal: "metal",
  playasangabriel: "beach",
};

let slideNodes = null;
let slideNoiseBuffer = null;

function createPinkNoiseBuffer(ctx) {
  // 2-second pink-filtered loop so continuous sliding never sounds cyclic
  const length = Math.floor(ctx.sampleRate * 2.0);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.997 * b0 + white * 0.029;
    b1 = 0.985 * b1 + white * 0.032;
    b2 = 0.95 * b2 + white * 0.048;
    data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.18) * 1.9));
  }
  return buffer;
}

function ensureSlideNodes() {
  if (slideNodes) return slideNodes;
  const ctx = getAudioContext();
  if (!ctx || !masterGain) return null;
  if (!slideNoiseBuffer) {
    slideNoiseBuffer = createPinkNoiseBuffer(ctx);
  }
  const src = ctx.createBufferSource();
  src.buffer = slideNoiseBuffer;
  src.loop = true;

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 700;
  filter.Q.value = 1.2;

  const lowpass = ctx.createBiquadFilter();
  lowpass.type = "lowpass";
  lowpass.frequency.value = 3200;

  const gain = ctx.createGain();
  gain.gain.value = 0;

  src.connect(filter);
  filter.connect(lowpass);
  lowpass.connect(gain);
  gain.connect(masterGain);
  src.start();

  slideNodes = { ctx, src, filter, lowpass, gain };
  return slideNodes;
}

function playMosaicSeamTick(speedNorm, hop) {
  if (!canPlay("mosaic-seam", 44)) return;
  const io = readyOutput();
  if (!io) return;
  const { ctx, out, t } = io;
  const lvl = clamp01(hop / 0.032) * (0.35 + 0.65 * speedNorm);
  if (lvl < 0.08) return;
  const jitter = 0.9 + Math.random() * 0.2;
  playNoiseTransient(ctx, out, t, {
    filterFreq: (1400 + 480 * speedNorm) * jitter,
    filterQ: 4.2,
    duration: 0.015,
    gainPeak: 0.02 * lvl,
  });
}

export function stopSlideSound() {
  if (!slideNodes) return;
  const { ctx, gain } = slideNodes;
  gain.gain.setTargetAtTime(0, ctx.currentTime, 0.02);
}

export function updateSlideSound(speed, opts = {}) {
  const { surface = "girasol", wetness = 0, hop = 0 } = opts;
  if (muted || speed < 0.03) {
    stopSlideSound();
    return;
  }
  const ctx = getAudioContext();
  if (!ctx || ctx.state !== "running") {
    stopSlideSound();
    return;
  }
  const nodes = ensureSlideNodes();
  if (!nodes) return;

  const family = BAR_TO_SLIDE_SURFACE[surface] || "wood";
  const prof = SLIDE_SURFACE_PROFILES[family] || SLIDE_SURFACE_PROFILES.wood;
  const wet = clamp01(wetness);
  const spdNorm = clamp01((speed - 0.03) / 0.97);
  const volNorm = Math.pow(spdNorm, 1.55);

  const freqBase = prof.freqMin + (prof.freqMax - prof.freqMin) * spdNorm;
  const targetFreq = freqBase * (1 - 0.4 * wet);
  const targetQ = prof.q + 0.9 * wet;
  const targetGain = prof.gainMax * volNorm * (1 - 0.18 * wet);
  const targetLowpass = 2300 - 1050 * wet;

  const now = ctx.currentTime;
  nodes.filter.frequency.setTargetAtTime(Math.max(180, targetFreq), now, 0.04);
  nodes.filter.Q.setTargetAtTime(targetQ, now, 0.05);
  nodes.lowpass.frequency.setTargetAtTime(Math.max(900, targetLowpass), now, 0.05);
  nodes.gain.gain.setTargetAtTime(targetGain, now, 0.03);

  // Subtle tile-seam ticks on the uneven mosaic table when discs hop across grout
  if (family === "mosaic" && hop > 0.008) {
    playMosaicSeamTick(spdNorm, hop);
  }
}

const PLAYER_COUNT_SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5]; // C5 D5 E5 G5 A5 C6
const AI_COUNT_SCALE = [392.0, 349.23, 329.63, 293.66, 261.63, 220.0]; // G4 F4 E4 D4 C4 A3

export function playScoreCountSound(kind, pointIndex = 0) {
  if (!canPlay(`score:${kind}`, 90)) return;
  const io = readyOutput();
  if (!io) return;
  const { ctx, out, t } = io;

  if (kind === "player_point") {
    const freq =
      PLAYER_COUNT_SCALE[Math.min(pointIndex, PLAYER_COUNT_SCALE.length - 1)];
    playToneBurst(ctx, out, t, {
      freqStart: freq,
      freqEnd: freq,
      duration: 0.16,
      gainPeak: 0.14,
      type: "triangle",
    });
    playToneBurst(ctx, out, t, {
      freqStart: freq * 2,
      freqEnd: freq * 2,
      duration: 0.09,
      gainPeak: 0.055,
      type: "sine",
    });
    return;
  }

  if (kind === "ai_point") {
    const freq =
      AI_COUNT_SCALE[Math.min(pointIndex, AI_COUNT_SCALE.length - 1)];
    playToneBurst(ctx, out, t, {
      freqStart: freq,
      freqEnd: freq * 0.96,
      duration: 0.17,
      gainPeak: 0.13,
      type: "triangle",
    });
    return;
  }

  if (kind === "limit") {
    // Soft neutral stop-tick marking the closest opposing cutoff disc
    playToneBurst(ctx, out, t, {
      freqStart: 440,
      freqEnd: 392,
      duration: 0.085,
      gainPeak: 0.095,
      type: "sine",
    });
    return;
  }

  if (kind === "tie") {
    // Cancelled tied disc
    playToneBurst(ctx, out, t, {
      freqStart: 330,
      freqEnd: 311.13,
      duration: 0.11,
      gainPeak: 0.09,
      type: "sine",
    });
    return;
  }

  if (kind === "round_win") {
    playToneBurst(ctx, out, t, {
      freqStart: 587.33,
      freqEnd: 587.33,
      duration: 0.13,
      gainPeak: 0.12,
      type: "triangle",
      delay: 0,
    });
    playToneBurst(ctx, out, t, {
      freqStart: 880,
      freqEnd: 880,
      duration: 0.24,
      gainPeak: 0.14,
      type: "sine",
      delay: 0.085,
    });
    return;
  }

  if (kind === "round_loss") {
    playToneBurst(ctx, out, t, {
      freqStart: 349.23,
      freqEnd: 329.63,
      duration: 0.14,
      gainPeak: 0.12,
      type: "triangle",
      delay: 0,
    });
    playToneBurst(ctx, out, t, {
      freqStart: 261.63,
      freqEnd: 246.94,
      duration: 0.25,
      gainPeak: 0.13,
      type: "sine",
      delay: 0.1,
    });
    return;
  }

  if (kind === "round_tie") {
    playToneBurst(ctx, out, t, {
      freqStart: 440,
      freqEnd: 440,
      duration: 0.14,
      gainPeak: 0.095,
      type: "sine",
      delay: 0,
    });
    playToneBurst(ctx, out, t, {
      freqStart: 440,
      freqEnd: 415.3,
      duration: 0.18,
      gainPeak: 0.09,
      type: "sine",
      delay: 0.12,
    });
  }
}

export function getShotPowerBand(ratio) {
  const r = clamp01(ratio);
  if (r < 0.32) return 0; // suave
  if (r < 0.58) return 1; // medio
  if (r < 0.82) return 2; // fuerte
  return 3;               // máximo
}

const AIM_ZONE_FREQS = [360, 480, 620, 790];

export function playAimZoneTick(zone) {
  const z = Math.max(0, Math.min(3, zone | 0));
  if (!canPlay("aim-zone", 55)) return;
  const io = readyOutput();
  if (!io) return;
  const { ctx, out, t } = io;

  const freq = AIM_ZONE_FREQS[z];
  playToneBurst(ctx, out, t, {
    freqStart: freq,
    freqEnd: freq * 1.04,
    duration: 0.036,
    gainPeak: 0.055 + z * 0.012,
    type: "triangle",
  });
}

const FLICK_BAND_PROFILES = [
  // Band 0: suave
  {
    bodyF0: 230,
    bodyF1: 140,
    bodyDur: 0.06,
    bodyGain: 0.17,
    snapFreq: 950,
    snapDur: 0.025,
    snapGain: 0.12,
    whoosh: false,
  },
  // Band 1: medio
  {
    bodyF0: 315,
    bodyF1: 165,
    bodyDur: 0.075,
    bodyGain: 0.24,
    snapFreq: 1450,
    snapDur: 0.032,
    snapGain: 0.22,
    whoosh: false,
  },
  // Band 2: fuerte
  {
    bodyF0: 420,
    bodyF1: 185,
    bodyDur: 0.09,
    bodyGain: 0.3,
    snapFreq: 2050,
    snapDur: 0.04,
    snapGain: 0.3,
    whoosh: true,
    whooshFreq: 1100,
    whooshGain: 0.13,
  },
  // Band 3: máximo
  {
    bodyF0: 540,
    bodyF1: 200,
    bodyDur: 0.11,
    bodyGain: 0.36,
    snapFreq: 2550,
    snapDur: 0.048,
    snapGain: 0.38,
    whoosh: true,
    whooshFreq: 1550,
    whooshGain: 0.19,
  },
];

export function playFlickShotSound(powerRatio = 0.5) {
  if (!canPlay("flick-shot", 70)) return;
  const io = readyOutput();
  if (!io) return;
  const { ctx, out, t } = io;

  const band = getShotPowerBand(powerRatio);
  const p = FLICK_BAND_PROFILES[band];
  const jitter = 0.96 + Math.random() * 0.08;

  // Crisp finger-flick body knock
  playToneBurst(ctx, out, t, {
    freqStart: p.bodyF0 * jitter,
    freqEnd: p.bodyF1 * jitter,
    duration: p.bodyDur,
    gainPeak: p.bodyGain,
    type: "triangle",
  });
  // Tactile flick snap transient
  playNoiseTransient(ctx, out, t, {
    filterFreq: p.snapFreq * jitter,
    filterQ: 2.8 + band * 0.5,
    duration: p.snapDur,
    gainPeak: p.snapGain,
  });
  // Air/power whoosh tail on strong and max shots
  if (p.whoosh) {
    playNoiseTransient(ctx, out, t, {
      filterFreq: p.whooshFreq * jitter,
      filterQ: 1.5,
      duration: 0.11 + band * 0.02,
      gainPeak: p.whooshGain,
      filterType: "bandpass",
    });
  }
}
