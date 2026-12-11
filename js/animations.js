(() => {
  'use strict';

  const COLORS = {
    tableBg: '#e9e5dc',
    tableBorder: '#7c756a',
    saqueLine: 'rgba(130, 96, 48, 0.5)',
    boliche: '#b8323e',
    bolicheHi: '#dc505c',
    light: '#cf9753',
    lightHi: '#ecc38d',
    dark: '#222428',
    darkHi: '#454952',
    ring: 'rgba(35, 38, 42, 0.35)',
    winRing: 'rgba(184, 50, 62, 0.72)',
    danger: '#d92b3a',
    ok: '#1e8e46',
  };

  // Cached procedural marble bar-table pattern
  let marblePattern = null;
  function getMarblePattern(ctx) {
    if (marblePattern) return marblePattern;
    const mc = document.createElement('canvas');
    mc.width = 256;
    mc.height = 256;
    const mctx = mc.getContext('2d');
    mctx.fillStyle = COLORS.tableBg;
    mctx.fillRect(0, 0, 256, 256);

    // Soft mineral clouds
    for (let i = 0; i < 18; i++) {
      const x = (i * 73) % 256;
      const y = (i * 137) % 256;
      const r = 30 + (i % 4) * 18;
      const g = mctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, i % 2 === 0 ? 'rgba(160, 154, 142, 0.14)' : 'rgba(255, 255, 255, 0.25)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      mctx.fillStyle = g;
      mctx.beginPath();
      mctx.arc(x, y, r, 0, Math.PI * 2);
      mctx.fill();
    }

    // Delicate marble veins
    mctx.strokeStyle = 'rgba(135, 128, 118, 0.18)';
    mctx.lineWidth = 1.1;
    for (let v = 0; v < 5; v++) {
      mctx.beginPath();
      const y0 = 24 + v * 48;
      mctx.moveTo(0, y0);
      mctx.bezierCurveTo(75, y0 - 18, 165, y0 + 22, 256, y0 - 6);
      mctx.stroke();
    }

    marblePattern = ctx.createPattern(mc, 'repeat');
    return marblePattern;
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function drawDisc(ctx, x, y, r, type, alpha = 1, outline = null) {
    ctx.save();
    ctx.globalAlpha = alpha;

    // Shadow
    ctx.beginPath();
    ctx.arc(x + 1.5, y + 2.5, r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fill();

    // Body
    const grad = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
    if (type === 'boliche') {
      grad.addColorStop(0, COLORS.bolicheHi);
      grad.addColorStop(1, COLORS.boliche);
    } else if (type === 'light') {
      grad.addColorStop(0, COLORS.lightHi);
      grad.addColorStop(1, COLORS.light);
    } else {
      grad.addColorStop(0, COLORS.darkHi);
      grad.addColorStop(1, COLORS.dark);
    }

    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    // Subtle procedural wood grain on light & boliche discs
    if (type === 'light' || type === 'boliche') {
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = type === 'light' ? 'rgba(128, 78, 28, 0.22)' : 'rgba(90, 12, 20, 0.18)';
      ctx.lineWidth = 1;
      for (let g = -r + 3; g < r; g += 4.5) {
        ctx.beginPath();
        ctx.moveTo(x - r, y + g);
        ctx.quadraticCurveTo(x, y + g + 2, x + r, y + g - 1);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Subtle rim
    ctx.lineWidth = outline ? 2.5 : 1.2;
    ctx.strokeStyle = outline || (type === 'dark' ? 'rgba(0,0,0,0.5)' : 'rgba(90,56,20,0.35)');
    ctx.stroke();

    ctx.restore();
  }

  function drawSquareTable(ctx, x, y, w, h, saqueMargin = 18) {
    ctx.save();
    ctx.fillStyle = getMarblePattern(ctx) || COLORS.tableBg;
    ctx.strokeStyle = COLORS.tableBorder;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 10);
    ctx.fill();
    ctx.stroke();

    if (saqueMargin > 0) {
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = COLORS.saqueLine;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + saqueMargin, y + saqueMargin, w - saqueMargin * 2, h - saqueMargin * 2);
    }
    ctx.restore();
  }

  function drawRoundTable(ctx, cx, cy, r, saqueMargin = 18) {
    ctx.save();
    ctx.fillStyle = getMarblePattern(ctx) || COLORS.tableBg;
    ctx.strokeStyle = COLORS.tableBorder;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (saqueMargin > 0) {
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = COLORS.saqueLine;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, r - saqueMargin, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawLabel(ctx, text, x, y, color = '#e4e6eb', size = 12, align = 'center') {
    ctx.save();
    ctx.fillStyle = color;
    ctx.font = `600 ${size}px Outfit, sans-serif`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  /* =========================================================
     1. PREPARACIÓN (2 vs 4 jugadores, cuadrada vs redonda)
     ========================================================= */
  const prepCanvas = document.getElementById('canvas-prep');
  if (prepCanvas) {
    const ctx = prepCanvas.getContext('2d');
    const caption = document.getElementById('caption-prep');
    let players = 2;
    let shape = 'square';

    function renderPrep() {
      ctx.clearRect(0, 0, prepCanvas.width, prepCanvas.height);
      const cx = prepCanvas.width / 2;
      const cy = prepCanvas.height / 2;

      if (shape === 'square') {
        drawSquareTable(ctx, 60, 34, 260, 252, 18);
      } else {
        drawRoundTable(ctx, cx, cy, 128, 18);
      }

      // Boliche en el centro exacto
      drawDisc(ctx, cx, cy, 15, 'boliche');
      drawLabel(ctx, 'Boliche', cx, cy + 25, '#e89ca3', 11);

      const discR = 10;
      if (players === 2) {
        // Top (dark) & Bottom (light)
        for (let i = 0; i < 6; i++) {
          const offsetX = (i - 2.5) * 26;
          const topY = shape === 'square' ? 48 : cy - 108;
          const botY = shape === 'square' ? 272 : cy + 108;
          drawDisc(ctx, cx + offsetX, topY, discR, 'dark');
          drawDisc(ctx, cx + offsetX, botY, discR, 'light');
        }
        drawLabel(ctx, 'Equipo Oscuro (6)', cx, 16, '#a9aeb8', 11);
        drawLabel(ctx, 'Equipo Claro (6)', cx, 306, COLORS.light, 11);
        caption.textContent = '2 jugadores frente a frente con 6 fichas cada uno y el boliche en el centro.';
      } else {
        // 4 players alternating: Top/Bottom light, Left/Right dark
        for (let i = 0; i < 3; i++) {
          const off = (i - 1) * 26;
          const dist = shape === 'square' ? 112 : 108;
          drawDisc(ctx, cx + off, cy - dist, discR, 'light');
          drawDisc(ctx, cx + off, cy + dist, discR, 'light');
          drawDisc(ctx, cx - dist, cy + off, discR, 'dark');
          drawDisc(ctx, cx + dist, cy + off, discR, 'dark');
        }
        drawLabel(ctx, 'Pareja Clara (3)', cx, 16, COLORS.light, 11);
        drawLabel(ctx, 'Pareja Clara (3)', cx, 306, COLORS.light, 11);
        drawLabel(ctx, 'Oscuro', 28, cy, '#a9aeb8', 11);
        drawLabel(ctx, 'Oscuro', 352, cy, '#a9aeb8', 11);
        caption.textContent = '4 jugadores por equipos: parejas enfrentadas de forma alterna con 3 fichas cada persona.';
      }
    }

    document.querySelectorAll('[data-prep-players]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-prep-players]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        players = Number(btn.dataset.prepPlayers);
        renderPrep();
      });
    });

    document.querySelectorAll('[data-prep-shape]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-prep-shape]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        shape = btn.dataset.prepShape;
        renderPrep();
      });
    });

    renderPrep();
  }

  /* =========================================================
     2. DETERMINAR QUIÉN EMPIEZA (Lanzamiento simultáneo)
     ========================================================= */
  const startCanvas = document.getElementById('canvas-start');
  if (startCanvas) {
    const ctx = startCanvas.getContext('2d');
    const btn = document.getElementById('btn-replay-start');
    const caption = document.getElementById('caption-start');
    let rafId = null;

    function playStartAnim() {
      if (rafId) cancelAnimationFrame(rafId);
      const startTime = performance.now();
      const duration = 1800;

      function frame(now) {
        const elapsed = now - startTime;
        const p = Math.min(1, elapsed / duration);
        const e = easeOutCubic(p);

        ctx.clearRect(0, 0, startCanvas.width, startCanvas.height);
        drawSquareTable(ctx, 40, 24, 300, 252, 18);

        const cx = 190;
        const cy = 150;
        drawDisc(ctx, cx, cy, 15, 'boliche');

        // Light throws from bottom, Dark throws from top simultaneously
        const lightX = lerp(175, 174, e);
        const lightY = lerp(254, 178, e);
        const darkX = lerp(215, 224, e);
        const darkY = lerp(46, 108, e);

        drawDisc(ctx, lightX, lightY, 11, 'light', 1, p >= 1 ? COLORS.ok : null);
        drawDisc(ctx, darkX, darkY, 11, 'dark');

        if (p < 0.25) {
          drawLabel(ctx, '¡1, 2, 3!', cx, 56, '#ffd27d', 15);
          caption.textContent = 'A la cuenta de tres, lanzamiento simultáneo hacia el boliche...';
        } else if (p >= 1) {
          // Draw distance line
          ctx.save();
          ctx.setLineDash([4, 4]);
          ctx.strokeStyle = COLORS.ok;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(lightX, lightY);
          ctx.stroke();
          ctx.restore();
          drawLabel(ctx, 'Más cerca → decide quién empieza', cx, 290, COLORS.ok, 12);
          caption.textContent = 'El equipo claro queda más cerca y decide quién abre (luego se recuperan las fichas).';
        }

        if (p < 1) {
          rafId = requestAnimationFrame(frame);
        }
      }
      rafId = requestAnimationFrame(frame);
    }

    btn.addEventListener('click', playStartAnim);
    playStartAnim();
  }

  /* =========================================================
     3. CÓMO LANZAR (Golpe seco y línea de saque)
     ========================================================= */
  const flickCanvas = document.getElementById('canvas-flick');
  if (flickCanvas) {
    const ctx = flickCanvas.getContext('2d');
    const btn = document.getElementById('btn-replay-flick');
    let rafId = null;

    function playFlickAnim() {
      if (rafId) cancelAnimationFrame(rafId);
      const startTime = performance.now();
      const duration = 2000;

      function frame(now) {
        const p = Math.min(1, (now - startTime) / duration);
        ctx.clearRect(0, 0, flickCanvas.width, flickCanvas.height);

        drawSquareTable(ctx, 40, 24, 300, 252, 22);
        const cx = 190;
        const cy = 130;
        drawDisc(ctx, cx, cy, 15, 'boliche');

        // Highlight own edge & línea de saque
        ctx.save();
        ctx.strokeStyle = COLORS.light;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(62, 254);
        ctx.lineTo(318, 254);
        ctx.stroke();
        ctx.restore();
        drawLabel(ctx, 'Línea de saque (1 ficha del borde)', 190, 267, COLORS.light, 11);

        const startX = 140;
        const startY = 254;
        const endX = 185;
        const endY = 158;

        if (p < 0.35) {
          // Finger cocking back
          const pull = p / 0.35;
          drawDisc(ctx, startX, startY, 11, 'light');
          // Hand indicator
          ctx.save();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(startX - 4 * pull, startY + 18 + 8 * pull, 7, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
          drawLabel(ctx, 'Flexiona el dedo contra el pulgar...', 190, 44, '#cfd3da', 12);
        } else {
          const moveP = easeOutCubic((p - 0.35) / 0.65);
          const x = lerp(startX, endX, moveP);
          const y = lerp(startY, endY, moveP);

          // Trajectory trail
          ctx.save();
          ctx.setLineDash([3, 4]);
          ctx.strokeStyle = 'rgba(216,169,110,0.45)';
          ctx.beginPath();
          ctx.moveTo(startX, startY);
          ctx.lineTo(x, y);
          ctx.stroke();
          ctx.restore();

          drawDisc(ctx, x, y, 11, 'light');
          drawLabel(ctx, '¡Golpe seco y limpio!', 190, 44, COLORS.ok, 12);
        }

        if (p < 1) {
          rafId = requestAnimationFrame(frame);
        }
      }
      rafId = requestAnimationFrame(frame);
    }

    btn.addEventListener('click', playFlickAnim);
    playFlickAnim();
  }

  /* =========================================================
     4. DESARROLLO DE LA RONDA (Turnos por distancia)
     ========================================================= */
  const roundCanvas = document.getElementById('canvas-round');
  if (roundCanvas) {
    const ctx = roundCanvas.getContext('2d');
    const btnNext = document.getElementById('btn-next-turn');
    const btnReset = document.getElementById('btn-reset-turn');
    const caption = document.getElementById('caption-round');

    // Predefined sequence of throws showing "el que está más lejos lanza hasta acercarse más"
    // Minimum center distance from boliche (r=15) to disc (r=11) is 26px so discs never overlap it.
    const steps = [
      {
        discs: [{ x: 190, y: 206, sx: 190, sy: 256, type: 'light' }],
        msg: 'Paso 1: El equipo claro lanza primero y sitúa su ficha (a 56 px).',
        ringR: 56,
        ringColor: COLORS.light,
      },
      {
        discs: [
          { x: 190, y: 206, type: 'light' },
          { x: 258, y: 168, sx: 262, sy: 44, type: 'dark' },
        ],
        msg: 'Paso 2: Oscuro lanza, pero queda más lejos (70 px vs 56 px). ¡Sigue jugando Oscuro!',
        ringR: 56,
        ringColor: COLORS.light,
      },
      {
        discs: [
          { x: 190, y: 206, type: 'light' },
          { x: 258, y: 168, type: 'dark' },
          { x: 158, y: 134, sx: 136, sy: 44, type: 'dark' },
        ],
        msg: 'Paso 3: Oscuro vuelve a lanzar y se pone más cerca (36 px). Ahora le toca a Claro.',
        ringR: 36,
        ringColor: '#a9aeb8',
      },
      {
        discs: [
          { x: 190, y: 206, type: 'light' },
          { x: 258, y: 168, type: 'dark' },
          { x: 158, y: 134, type: 'dark' },
          { x: 214, y: 134, sx: 226, sy: 256, type: 'light' },
        ],
        msg: 'Paso 4: Claro lanza y supera a Oscuro (29 px). El turno vuelve a Oscuro.',
        ringR: 29,
        ringColor: COLORS.light,
      },
    ];

    let stepIdx = 0;
    let rafId = null;

    function renderRound(animate = true) {
      if (rafId) cancelAnimationFrame(rafId);
      const s = steps[stepIdx];
      const cx = 190;
      const cy = 150;
      const startTime = performance.now();
      const duration = animate ? 650 : 0;

      function frame(now) {
        const p = duration > 0 ? Math.min(1, (now - startTime) / duration) : 1;
        const e = easeOutCubic(p);

        ctx.clearRect(0, 0, roundCanvas.width, roundCanvas.height);
        drawSquareTable(ctx, 40, 24, 300, 252, 18);

        // Show best-distance ring once the thrown disc settles (or from previous step while moving)
        const prevRing = stepIdx > 0 && p < 1 ? steps[stepIdx - 1] : s;
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = prevRing.ringColor;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, cy, prevRing.ringR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        drawDisc(ctx, cx, cy, 15, 'boliche');

        s.discs.forEach((d, idx) => {
          const isLast = idx === s.discs.length - 1;
          if (isLast && d.sx !== undefined && p < 1) {
            const x = lerp(d.sx, d.x, e);
            const y = lerp(d.sy, d.y, e);
            drawDisc(ctx, x, y, 11, d.type);
          } else {
            drawDisc(ctx, d.x, d.y, 11, d.type);
          }
        });

        if (p < 1) {
          rafId = requestAnimationFrame(frame);
        }
      }

      caption.textContent = s.msg;
      btnNext.textContent = stepIdx < steps.length - 1 ? 'Siguiente lanzamiento →' : 'Volver al paso 1 ↺';
      rafId = requestAnimationFrame(frame);
    }

    btnNext.addEventListener('click', () => {
      stepIdx = (stepIdx + 1) % steps.length;
      renderRound(true);
    });

    btnReset.addEventListener('click', () => {
      stepIdx = 0;
      renderRound(true);
    });

    renderRound(true);
  }

  /* =========================================================
     5. FICHAS FUERA DE LA MESA (3 modos)
     ========================================================= */
  const outCanvas = document.getElementById('canvas-out');
  if (outCanvas) {
    const ctx = outCanvas.getContext('2d');
    const caption = document.getElementById('caption-out');
    let mode = 'self';
    let rafId = null;

    const captions = {
      self: 'Por error propio: cruza la línea de saque y queda eliminada para el resto de la ronda.',
      rival: 'Por ataque rival: ¡estás de suerte! Recuperas la ficha y vuelve a tu reserva.',
      boliche: 'El Boliche toca o cruza la línea de saque: la ronda termina al instante (+5 pts al rival).',
    };

    function playOutAnim() {
      if (rafId) cancelAnimationFrame(rafId);
      const startTime = performance.now();
      const duration = 1500;

      function frame(now) {
        const p = Math.min(1, (now - startTime) / duration);
        ctx.clearRect(0, 0, outCanvas.width, outCanvas.height);
        drawSquareTable(ctx, 40, 24, 300, 252, 22);

        const cx = 190;
        const cy = 140;

        if (mode === 'self') {
          drawDisc(ctx, cx, cy, 15, 'boliche');
          // Fast, overpowered throw that crosses the far línea de saque
          const e = p * (1.35 - 0.35 * p);
          const x = lerp(226, 256, e);
          const y = lerp(246, 32, e);
          const out = y <= 46;
          drawDisc(ctx, x, y, 11, 'light', out ? 0.45 : 1, out ? COLORS.danger : null);
          if (out) {
            drawLabel(ctx, '✕ Eliminada', x, 16, COLORS.danger, 12);
          }
        } else if (mode === 'rival') {
          drawDisc(ctx, cx, cy, 15, 'boliche');
          // Fast approach, crisp hit near the top edge (light disc pushed ~32px past línea de saque)
          const hitP = 0.42;
          if (p < hitP) {
            const t = p / hitP;
            const e = t * (1.25 - 0.25 * t);
            drawDisc(ctx, lerp(236, 248, e), lerp(244, 88, e), 11, 'dark');
            drawDisc(ctx, 249, 66, 11, 'light');
          } else {
            const post = (p - hitP) / (1 - hitP);
            const stopE = easeOutCubic(Math.min(1, post / 0.45));
            const knockE = easeOutCubic(post);
            drawDisc(ctx, lerp(248, 249, stopE), lerp(88, 76, stopE), 11, 'dark');
            const ly = lerp(66, 32, knockE);
            drawDisc(ctx, 250, ly, 11, 'light', 1, ly <= 46 ? COLORS.ok : null);
            if (ly <= 46) {
              drawLabel(ctx, '↺ Vuelve a tu reserva', 250, 14, COLORS.ok, 12);
            }
          }
        } else {
          // Boliche already near the upper línea de saque; light disc taps it over the line
          const hitP = 0.42;
          if (p < hitP) {
            const t = p / hitP;
            const e = t * (1.25 - 0.25 * t);
            drawDisc(ctx, cx, lerp(244, 96, e), 11, 'light');
            drawDisc(ctx, cx, 70, 15, 'boliche');
          } else {
            const post = (p - hitP) / (1 - hitP);
            const stopE = easeOutCubic(Math.min(1, post / 0.4));
            const knockE = easeOutCubic(post);
            drawDisc(ctx, cx, lerp(96, 86, stopE), 11, 'light');
            const by = lerp(70, 34, knockE);
            drawDisc(ctx, cx, by, 15, 'boliche', 1, by <= 46 ? COLORS.danger : null);
            if (by <= 46) {
              drawLabel(ctx, '¡Fin de ronda! +5 pts al rival', cx, 14, COLORS.danger, 12);
            }
          }
        }

        if (p < 1) {
          rafId = requestAnimationFrame(frame);
        }
      }
      rafId = requestAnimationFrame(frame);
    }

    document.querySelectorAll('[data-out-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-out-mode]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        mode = btn.dataset.outMode;
        caption.textContent = captions[mode];
        playOutAnim();
      });
    });

    caption.textContent = captions[mode];
    playOutAnim();
  }

  /* =========================================================
     6. PUNTUACIÓN Y VICTORIA (Diagrama del folleto + Empate)
     ========================================================= */
  const scoreCanvas = document.getElementById('canvas-score');
  if (scoreCanvas) {
    const ctx = scoreCanvas.getContext('2d');
    const caption = document.getElementById('caption-score');
    let scoreMode = 'example';

    function renderScore() {
      ctx.clearRect(0, 0, scoreCanvas.width, scoreCanvas.height);
      drawSquareTable(ctx, 40, 24, 300, 252, 18);

      const cx = 190;
      const cy = 150;

      if (scoreMode === 'example') {
        // Reproduces the exact leaflet diagram: 2 light discs inside rival's closest ring
        const rivalBestR = 54;
        ctx.save();
        ctx.setLineDash([5, 5]);
        ctx.strokeStyle = COLORS.winRing;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, rivalBestR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        drawDisc(ctx, cx, cy, 16, 'boliche');

        // 2 scoring light discs inside radius 54
        drawDisc(ctx, cx - 28, cy + 18, 11, 'light', 1, COLORS.ok);
        drawDisc(ctx, cx + 26, cy + 28, 11, 'light', 1, COLORS.ok);

        // Closest dark disc right on the dashed ring (r = 54)
        drawDisc(ctx, cx - 44, cy - 31, 11, 'dark');
        // Other discs further out
        drawDisc(ctx, cx + 52, cy - 38, 11, 'dark');
        drawDisc(ctx, cx + 68, cy + 20, 11, 'dark');
        drawDisc(ctx, cx - 18, cy - 72, 11, 'dark');
        drawDisc(ctx, cx - 72, cy + 16, 11, 'light');
        drawDisc(ctx, cx + 10, cy + 78, 11, 'light');

        drawLabel(ctx, '+1', cx - 28, cy + 18, '#16181a', 10);
        drawLabel(ctx, '+1', cx + 26, cy + 28, '#16181a', 10);
        caption.textContent = '(Blancas anotan 2 puntos)';
      } else {
        // Empate extremo: best light & best dark at exact same radius (36px), both cancelled!
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = COLORS.danger;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, cy, 36, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = COLORS.winRing;
        ctx.beginPath();
        ctx.arc(cx, cy, 68, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        drawDisc(ctx, cx, cy, 16, 'boliche');

        // Cancelled equidistant pair at r = 36
        drawDisc(ctx, cx - 36, cy, 11, 'light', 0.45, COLORS.danger);
        drawDisc(ctx, cx + 36, cy, 11, 'dark', 0.45, COLORS.danger);
        drawLabel(ctx, '✕', cx - 36, cy, COLORS.danger, 12);
        drawLabel(ctx, '✕', cx + 36, cy, COLORS.danger, 12);

        // Next closest: dark at r=52, light at r=68 -> Dark scores 1!
        drawDisc(ctx, cx, cy - 52, 11, 'dark', 1, COLORS.ok);
        drawDisc(ctx, cx + 48, cy + 48, 11, 'light');

        drawLabel(ctx, '+1', cx, cy - 52, '#ffffff', 10);
        caption.textContent = 'Empate extremo: se anulan las 2 más cercanas; decide la siguiente (Oscuras +1).';
      }
    }

    document.querySelectorAll('[data-score-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-score-mode]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        scoreMode = btn.dataset.scoreMode;
        renderScore();
      });
    });

    renderScore();
  }
})();
