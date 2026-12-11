(() => {
  'use strict';

  const canvas = document.getElementById('canvas-sandbox');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const elLightLeft = document.getElementById('sb-light-left');
  const elDarkLeft = document.getElementById('sb-dark-left');
  const elStatus = document.getElementById('sb-status');
  const elCaption = document.getElementById('caption-sandbox');
  const btnReset = document.getElementById('btn-sb-reset');

  // Centered symmetric table so 2 and 4 players have equal distance to the boliche
  const CX = canvas.width / 2;
  const CY = canvas.height / 2;
  const TABLE_SIZE = 380;
  const TABLE_R = 190;
  const SAQUE = 24;
  const DISC_R = 12;
  const BOLICHE_R = 17;
  const FRICTION = 0.885;
  const MIN_SPEED = 0.18;

  let playerCount = 2;
  let tableShape = 'square';
  let seats = [];
  let activeSeatIdx = 0;

  let discs = [];
  let turn = 'light';
  let lastShooter = 'light';
  let activeDisc = null;
  let roundOver = false;
  let isMoving = false;
  let dragStart = null;
  let dragCurr = null;
  let revealQueue = [];
  let revealedItems = [];
  let revealTimer = null;

  function clearReveal() {
    if (revealTimer) {
      clearTimeout(revealTimer);
      revealTimer = null;
    }
    revealQueue = [];
    revealedItems = [];
  }

  function buildSeats() {
    if (playerCount === 2) {
      return [
        { team: 'light', side: 'bottom', angle: Math.PI / 2, left: 6, offset: 0, label: 'Claras' },
        { team: 'dark', side: 'top', angle: -Math.PI / 2, left: 6, offset: 0, label: 'Oscuras' },
      ];
    }
    return [
      { team: 'light', side: 'bottom', angle: Math.PI / 2, left: 3, offset: 0, label: 'Claras (Abajo)' },
      { team: 'dark', side: 'right', angle: 0, left: 3, offset: 0, label: 'Oscuras (Der.)' },
      { team: 'light', side: 'top', angle: -Math.PI / 2, left: 3, offset: 0, label: 'Claras (Arriba)' },
      { team: 'dark', side: 'left', angle: Math.PI, left: 3, offset: 0, label: 'Oscuras (Izq.)' },
    ];
  }

  function teamLeft(team) {
    return seats.filter((s) => s.team === team).reduce((sum, s) => sum + s.left, 0);
  }

  function resetRound() {
    clearReveal();
    seats = buildSeats();
    discs = [
      {
        x: CX,
        y: CY,
        vx: 0,
        vy: 0,
        r: BOLICHE_R,
        mass: 1.8,
        type: 'boliche',
        hitBy: null,
      },
    ];
    turn = 'light';
    lastShooter = 'light';
    roundOver = false;
    isMoving = false;
    activeSeatIdx = 0;
    spawnShooterDisc();
    const hint =
      playerCount === 4
        ? '4 jugadores: puedes pulsar en la línea de saque de tu pareja para elegir quién lanza.'
        : 'Ronda iniciada. Arrastra desde tu ficha hacia atrás para lanzar.';
    updateUI(hint);
  }

  function getSeatLaunchPoint(seat, offsetRatio = 0) {
    if (tableShape === 'round') {
      const r = TABLE_R - SAQUE;
      const spread = playerCount === 4 ? 0.62 : 0.95;
      const a = seat.angle + offsetRatio * spread;
      return { x: CX + Math.cos(a) * r, y: CY + Math.sin(a) * r };
    }
    const half = TABLE_SIZE / 2 - SAQUE;
    const span = half - DISC_R - 6;
    const off = offsetRatio * span;
    if (seat.side === 'bottom') return { x: CX + off, y: CY + half };
    if (seat.side === 'top') return { x: CX + off, y: CY - half };
    if (seat.side === 'right') return { x: CX + half, y: CY + off };
    return { x: CX - half, y: CY + off };
  }

  function spawnShooterDisc() {
    if (roundOver) {
      activeDisc = null;
      return;
    }
    if (teamLeft(turn) <= 0) {
      const other = turn === 'light' ? 'dark' : 'light';
      if (teamLeft(other) <= 0) {
        finishRoundByScoring();
        return;
      }
      turn = other;
    }

    const available = seats
      .map((s, idx) => ({ s, idx }))
      .filter(({ s }) => s.team === turn && s.left > 0);
    activeSeatIdx = available[0].idx;
    placeDiscOnSeat(activeSeatIdx);
  }

  function placeDiscOnSeat(seatIdx) {
    activeSeatIdx = seatIdx;
    const seat = seats[seatIdx];
    const pt = getSeatLaunchPoint(seat, seat.offset || 0);
    activeDisc = {
      x: pt.x,
      y: pt.y,
      vx: 0,
      vy: 0,
      r: DISC_R,
      mass: 1,
      type: seat.team,
      seatIdx,
      isReady: true,
      hitBy: seat.team,
    };
  }

  function getReadyDiscsForTurn() {
    if (roundOver || isMoving) return [];
    const list = [];
    seats.forEach((seat, idx) => {
      if (seat.team === turn && seat.left > 0) {
        if (idx === activeSeatIdx && activeDisc) {
          list.push(activeDisc);
        } else {
          const pt = getSeatLaunchPoint(seat, seat.offset || 0);
          list.push({
            x: pt.x,
            y: pt.y,
            vx: 0,
            vy: 0,
            r: DISC_R,
            mass: 1,
            type: seat.team,
            seatIdx: idx,
            isReady: true,
            hitBy: seat.team,
          });
        }
      }
    });
    return list;
  }

  function isOutsideSaque(d) {
    if (tableShape === 'round') {
      return Math.hypot(d.x - CX, d.y - CY) + d.r >= TABLE_R - SAQUE;
    }
    const half = TABLE_SIZE / 2 - SAQUE;
    return (
      d.x - d.r <= CX - half ||
      d.x + d.r >= CX + half ||
      d.y - d.r <= CY - half ||
      d.y + d.r >= CY + half
    );
  }

  function distToBoliche(d, boliche) {
    return Math.hypot(d.x - boliche.x, d.y - boliche.y) - d.r - boliche.r;
  }

  function determineNextTurn() {
    const lightLeft = teamLeft('light');
    const darkLeft = teamLeft('dark');

    if (lightLeft === 0 && darkLeft === 0) {
      finishRoundByScoring();
      return;
    }
    if (lightLeft === 0) {
      turn = 'dark';
      spawnShooterDisc();
      updateUI('Claras sin fichas. Sigue jugando Oscuras.');
      return;
    }
    if (darkLeft === 0) {
      turn = 'light';
      spawnShooterDisc();
      updateUI('Oscuras sin fichas. Sigue jugando Claras.');
      return;
    }

    const boliche = discs.find((d) => d.type === 'boliche');
    const lights = discs.filter((d) => d.type === 'light');
    const darks = discs.filter((d) => d.type === 'dark');

    const bestLight = lights.length ? Math.min(...lights.map((d) => distToBoliche(d, boliche))) : Infinity;
    const bestDark = darks.length ? Math.min(...darks.map((d) => distToBoliche(d, boliche))) : Infinity;

    if (Math.abs(bestLight - bestDark) < 0.5) {
      turn = lastShooter === 'light' ? 'dark' : 'light';
      spawnShooterDisc();
      updateUI(`Empate de distancia: cambio de turno a ${turn === 'light' ? 'Claras' : 'Oscuras'}.`);
    } else if (bestLight > bestDark) {
      turn = 'light';
      spawnShooterDisc();
      updateUI('Claras está más lejos del boliche: juega Claras.');
    } else {
      turn = 'dark';
      spawnShooterDisc();
      updateUI('Oscuras está más lejos del boliche: juega Oscuras.');
    }
  }

  function finishRoundByScoring() {
    roundOver = true;
    activeDisc = null;
    clearReveal();

    const boliche = discs.find((d) => d.type === 'boliche');
    const lights = discs
      .filter((d) => d.type === 'light')
      .map((disc) => ({ disc, dist: distToBoliche(disc, boliche) }))
      .sort((a, b) => a.dist - b.dist);
    const darks = discs
      .filter((d) => d.type === 'dark')
      .map((disc) => ({ disc, dist: distToBoliche(disc, boliche) }))
      .sort((a, b) => a.dist - b.dist);

    while (lights.length && darks.length && Math.abs(lights[0].dist - darks[0].dist) < 0.5) {
      const l = lights.shift();
      const d = darks.shift();
      revealQueue.push({ disc: l.disc, status: 'tie', badge: '✕', msg: 'Empate de distancia: ficha anulada.' });
      revealQueue.push({ disc: d.disc, status: 'tie', badge: '✕', msg: 'Empate de distancia: ficha anulada.' });
    }

    let finalMsg = 'Fin de la ronda: 0 puntos (empate).';
    let pts = 0;

    if (lights.length && (!darks.length || lights[0].dist < darks[0].dist)) {
      const rivalBest = darks.length ? darks[0].dist : Infinity;
      const scoring = lights.filter((item) => item.dist < rivalBest);
      pts = scoring.length;
      scoring.forEach((item, idx) => {
        revealQueue.push({
          disc: item.disc,
          status: 'score',
          badge: '+1',
          msg: `${idx + 1}ª más cercana: Claras (+1) — Total parcial: ${idx + 1}`,
        });
      });
      if (darks.length) {
        revealQueue.push({
          disc: darks[0].disc,
          status: 'rival',
          badge: 'Tope',
          msg: 'Aquí está la ficha oscura más cercana (límite de puntuación).',
        });
      }
      finalMsg = `Fin de la ronda: ¡Claras anotan ${pts} ${pts === 1 ? 'punto' : 'puntos'}!`;
    } else if (darks.length && (!lights.length || darks[0].dist < lights[0].dist)) {
      const rivalBest = lights.length ? lights[0].dist : Infinity;
      const scoring = darks.filter((item) => item.dist < rivalBest);
      pts = scoring.length;
      scoring.forEach((item, idx) => {
        revealQueue.push({
          disc: item.disc,
          status: 'score',
          badge: '+1',
          msg: `${idx + 1}ª más cercana: Oscuras (+1) — Total parcial: ${idx + 1}`,
        });
      });
      if (lights.length) {
        revealQueue.push({
          disc: lights[0].disc,
          status: 'rival',
          badge: 'Tope',
          msg: 'Aquí está la ficha clara más cercana (límite de puntuación).',
        });
      }
      finalMsg = `Fin de la ronda: ¡Oscuras anotan ${pts} ${pts === 1 ? 'punto' : 'puntos'}!`;
    }

    elStatus.textContent = 'Recuento de puntos';
    updateUI('Midiendo distancias desde el boliche...');

    function stepReveal() {
      if (!roundOver) return;
      if (revealQueue.length > 0) {
        const next = revealQueue.shift();
        revealedItems.push(next);
        elCaption.textContent = next.msg;
        revealTimer = setTimeout(stepReveal, 800);
      } else {
        elStatus.textContent = `Ronda terminada (${pts} pts)`;
        elCaption.textContent = finalMsg;
      }
    }

    revealTimer = setTimeout(stepReveal, 500);
  }

  function updateUI(msg) {
    elLightLeft.textContent = teamLeft('light');
    elDarkLeft.textContent = teamLeft('dark');
    if (!roundOver && seats[activeSeatIdx]) {
      elStatus.textContent = `Turno: ${seats[activeSeatIdx].label}`;
    }
    if (msg) elCaption.textContent = msg;
  }

  function stepPhysics() {
    let anyMoving = false;

    for (const d of discs) {
      d.x += d.vx;
      d.y += d.vy;
      d.vx *= FRICTION;
      d.vy *= FRICTION;
      if (Math.hypot(d.vx, d.vy) < MIN_SPEED) {
        d.vx = 0;
        d.vy = 0;
      } else {
        anyMoving = true;
      }
    }

    for (let i = 0; i < discs.length; i++) {
      for (let j = i + 1; j < discs.length; j++) {
        const a = discs[i];
        const b = discs[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy);
        const minDist = a.r + b.r;
        if (dist > 0 && dist < minDist) {
          const nx = dx / dist;
          const ny = dy / dist;
          const overlap = minDist - dist;
          const totalMass = a.mass + b.mass;
          a.x -= nx * overlap * (b.mass / totalMass);
          a.y -= ny * overlap * (b.mass / totalMass);
          b.x += nx * overlap * (a.mass / totalMass);
          b.y += ny * overlap * (a.mass / totalMass);

          const dvx = a.vx - b.vx;
          const dvy = a.vy - b.vy;
          const relVel = dvx * nx + dvy * ny;
          if (relVel > 0) {
            const restitution = 0.68;
            const impulse = ((1 + restitution) * relVel) / totalMass;
            a.vx -= impulse * b.mass * nx;
            a.vy -= impulse * b.mass * ny;
            b.vx += impulse * a.mass * nx;
            b.vy += impulse * a.mass * ny;
            a.hitBy = lastShooter;
            b.hitBy = lastShooter;
          }
        }
      }
    }

    if (isMoving && !anyMoving) {
      isMoving = false;
      resolveOutOfBounds();
    }
  }

  function resolveOutOfBounds() {
    const boliche = discs.find((d) => d.type === 'boliche');
    if (boliche && isOutsideSaque(boliche)) {
      roundOver = true;
      activeDisc = null;
      const winner = lastShooter === 'light' ? 'Oscuras' : 'Claras';
      elStatus.textContent = 'Boliche fuera';
      updateUI(`¡El boliche tocó la línea de saque! ${winner} se anota 5 puntos.`);
      return;
    }

    const kept = [];
    let note = '';
    for (const d of discs) {
      if (d.type !== 'boliche' && isOutsideSaque(d)) {
        if (d.hitBy && d.hitBy !== d.type) {
          if (typeof d.seatIdx === 'number' && seats[d.seatIdx]) {
            seats[d.seatIdx].left += 1;
          }
          note = `Ficha ${d.type === 'light' ? 'clara' : 'oscura'} expulsada por ataque rival: ¡recuperada! `;
        } else {
          note = `Ficha ${d.type === 'light' ? 'clara' : 'oscura'} fuera por error propio: eliminada. `;
        }
      } else {
        kept.push(d);
      }
    }
    discs = kept;
    determineNextTurn();
    if (note && !roundOver) {
      elCaption.textContent = note + elCaption.textContent;
    }
  }

  function drawDisc(d) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(d.x + 2, d.y + 3, d.r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fill();

    const grad = ctx.createRadialGradient(d.x - d.r * 0.3, d.y - d.r * 0.3, d.r * 0.1, d.x, d.y, d.r);
    if (d.type === 'boliche') {
      grad.addColorStop(0, '#dc505c');
      grad.addColorStop(1, '#b8323e');
    } else if (d.type === 'light') {
      grad.addColorStop(0, '#ecc38d');
      grad.addColorStop(1, '#cf9753');
    } else {
      grad.addColorStop(0, '#454952');
      grad.addColorStop(1, '#222428');
    }

    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    // Subtle procedural wood grain on light & boliche discs
    if (d.type === 'light' || d.type === 'boliche') {
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = d.type === 'light' ? 'rgba(128, 78, 28, 0.22)' : 'rgba(90, 12, 20, 0.18)';
      ctx.lineWidth = 1;
      for (let g = -d.r + 3; g < d.r; g += 4.5) {
        ctx.beginPath();
        ctx.moveTo(d.x - d.r, d.y + g);
        ctx.quadraticCurveTo(d.x, d.y + g + 2, d.x + d.r, d.y + g - 1);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.lineWidth = d.isReady ? 2.5 : 1.2;
    ctx.strokeStyle = d.isReady
      ? '#b8323e'
      : d.type === 'dark'
        ? 'rgba(0,0,0,0.5)'
        : 'rgba(90,56,20,0.35)';
    ctx.stroke();
    ctx.restore();
  }

  let sbMarblePattern = null;
  function getSbMarblePattern() {
    if (sbMarblePattern) return sbMarblePattern;
    const mc = document.createElement('canvas');
    mc.width = 256;
    mc.height = 256;
    const mctx = mc.getContext('2d');
    mctx.fillStyle = '#e9e5dc';
    mctx.fillRect(0, 0, 256, 256);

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

    mctx.strokeStyle = 'rgba(135, 128, 118, 0.18)';
    mctx.lineWidth = 1.1;
    for (let v = 0; v < 5; v++) {
      mctx.beginPath();
      const y0 = 24 + v * 48;
      mctx.moveTo(0, y0);
      mctx.bezierCurveTo(75, y0 - 18, 165, y0 + 22, 256, y0 - 6);
      mctx.stroke();
    }

    sbMarblePattern = ctx.createPattern(mc, 'repeat');
    return sbMarblePattern;
  }

  function drawSeatSaqueLine(seat, isActive) {
    ctx.save();
    ctx.setLineDash([]);
    const color =
      seat.team === 'light'
        ? isActive
          ? 'rgba(168, 108, 36, 0.85)'
          : 'rgba(168, 108, 36, 0.32)'
        : isActive
          ? 'rgba(34, 36, 40, 0.78)'
          : 'rgba(34, 36, 40, 0.28)';
    ctx.strokeStyle = color;
    ctx.lineWidth = isActive ? 3 : 2;

    if (tableShape === 'round') {
      const r = TABLE_R - SAQUE;
      const spread = playerCount === 4 ? 0.62 : 0.95;
      ctx.beginPath();
      ctx.arc(CX, CY, r, seat.angle - spread, seat.angle + spread);
      ctx.stroke();
    } else {
      const p1 = getSeatLaunchPoint(seat, -1);
      const p2 = getSeatLaunchPoint(seat, 1);
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function render() {
    stepPhysics();

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Table surface (light marble bar table)
    ctx.save();
    ctx.fillStyle = getSbMarblePattern() || '#e9e5dc';
    ctx.strokeStyle = '#7c756a';
    ctx.lineWidth = 4;

    if (tableShape === 'round') {
      ctx.beginPath();
      ctx.arc(CX, CY, TABLE_R, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = 'rgba(120, 90, 48, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(CX, CY, TABLE_R - SAQUE, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      const x = CX - TABLE_SIZE / 2;
      const y = CY - TABLE_SIZE / 2;
      ctx.beginPath();
      ctx.roundRect(x, y, TABLE_SIZE, TABLE_SIZE, 12);
      ctx.fill();
      ctx.stroke();

      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = 'rgba(120, 90, 48, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + SAQUE, y + SAQUE, TABLE_SIZE - SAQUE * 2, TABLE_SIZE - SAQUE * 2);
    }
    ctx.restore();

    // Seat reserve discs outside the table edge
    seats.forEach((seat, idx) => {
      if (activeDisc && !isMoving && seat.team === turn && seat.left > 0) {
        drawSeatSaqueLine(seat, idx === activeSeatIdx);
      }
      // Draw remaining reserve discs neatly outside each player's edge
      const dist = (tableShape === 'round' ? TABLE_R : TABLE_SIZE / 2) + 18;
      const cxEdge = CX + Math.cos(seat.angle) * dist;
      const cyEdge = CY + Math.sin(seat.angle) * dist;
      const tx = -Math.sin(seat.angle);
      const ty = Math.cos(seat.angle);
      const maxShown = playerCount === 4 ? 3 : 6;
      for (let i = 0; i < maxShown; i++) {
        const off = (i - (maxShown - 1) / 2) * 15;
        const rx = cxEdge + tx * off;
        const ry = cyEdge + ty * off;
        ctx.save();
        ctx.beginPath();
        ctx.arc(rx, ry, 5.5, 0, Math.PI * 2);
        if (i < seat.left) {
          ctx.fillStyle = seat.team === 'light' ? '#d8a96e' : '#2d3035';
          ctx.fill();
          ctx.strokeStyle = seat.team === 'light' ? 'rgba(0,0,0,0.35)' : 'rgba(255,255,255,0.28)';
          ctx.lineWidth = 1;
          ctx.stroke();
        } else {
          ctx.strokeStyle = 'rgba(255,255,255,0.12)';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        ctx.restore();
      }
    });

    for (const d of discs) drawDisc(d);
    const readyList = getReadyDiscsForTurn();
    for (const rd of readyList) drawDisc(rd);

    // Subtle closest-disc indicator during play
    const boliche = discs.find((d) => d.type === 'boliche');
    const playedDiscs = discs.filter((d) => d.type !== 'boliche');
    if (boliche && playedDiscs.length && !roundOver && !isMoving) {
      const withDist = playedDiscs.map((d) => ({ disc: d, dist: distToBoliche(d, boliche) }));
      const minDist = Math.min(...withDist.map((item) => item.dist));
      const closestItems = withDist.filter((item) => Math.abs(item.dist - minDist) < 0.5);

      const ringR = Math.hypot(closestItems[0].disc.x - boliche.x, closestItems[0].disc.y - boliche.y);
      ctx.save();
      ctx.setLineDash([3, 5]);
      ctx.strokeStyle = 'rgba(34, 36, 40, 0.28)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(boliche.x, boliche.y, ringR, 0, Math.PI * 2);
      ctx.stroke();

      for (const { disc } of closestItems) {
        ctx.setLineDash([]);
        ctx.strokeStyle = 'rgba(30, 142, 70, 0.72)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(disc.x, disc.y, disc.r + 2.5, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Step-by-step end-of-round scoring reveal
    if (boliche && roundOver && revealedItems.length) {
      for (const item of revealedItems) {
        const d = item.disc;
        const color =
          item.status === 'score' ? '#1e8e46' : item.status === 'tie' ? '#d92b3a' : '#b87614';
        const ringR = Math.hypot(d.x - boliche.x, d.y - boliche.y);

        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.5;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(boliche.x, boliche.y, ringR, 0, Math.PI * 2);
        ctx.stroke();

        ctx.globalAlpha = 1;
        ctx.setLineDash([]);
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r + 3, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = color;
        ctx.font = '700 11px Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(item.badge, d.x, d.y - d.r - 8);
        ctx.restore();
      }
    }

    // Aim slingshot line
    if (dragStart && dragCurr && activeDisc) {
      const dx = activeDisc.x - dragCurr.x;
      const dy = activeDisc.y - dragCurr.y;
      const dist = Math.min(140, Math.hypot(dx, dy));
      const angle = Math.atan2(dy, dx);
      const tx = activeDisc.x + Math.cos(angle) * dist * 1.4;
      const ty = activeDisc.y + Math.sin(angle) * dist * 1.4;

      ctx.save();
      ctx.strokeStyle = '#ffd27d';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(activeDisc.x, activeDisc.y);
      ctx.lineTo(tx, ty);
      ctx.stroke();
      ctx.restore();
    }

    requestAnimationFrame(render);
  }

  function getPointerPos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (canvas.width / rect.width),
      y: (e.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  function normalizeAngleDiff(a, b) {
    let diff = a - b;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    return diff;
  }

  function tryMoveAlongSeat(pos) {
    for (let idx = 0; idx < seats.length; idx++) {
      const seat = seats[idx];
      if (seat.team !== turn || seat.left <= 0) continue;

      if (tableShape === 'round') {
        const r = TABLE_R - SAQUE;
        const d = Math.hypot(pos.x - CX, pos.y - CY);
        const angle = Math.atan2(pos.y - CY, pos.x - CX);
        const spread = playerCount === 4 ? 0.62 : 0.95;
        const diff = normalizeAngleDiff(angle, seat.angle);
        if (Math.abs(d - r) < 28 && Math.abs(diff) <= spread + 0.12) {
          const clampedRatio = Math.max(-1, Math.min(1, diff / spread));
          seat.offset = clampedRatio;
          if (idx !== activeSeatIdx) {
            placeDiscOnSeat(idx);
            updateUI(`Lanza ${seat.label}.`);
          }
          const pt = getSeatLaunchPoint(seat, clampedRatio);
          activeDisc.x = pt.x;
          activeDisc.y = pt.y;
          return true;
        }
      } else {
        const half = TABLE_SIZE / 2 - SAQUE;
        const span = half - DISC_R - 6;
        const p1 = getSeatLaunchPoint(seat, -1);
        const p2 = getSeatLaunchPoint(seat, 1);
        if (seat.side === 'top' || seat.side === 'bottom') {
          if (Math.abs(pos.y - p1.y) < 28 && pos.x >= p1.x - 16 && pos.x <= p2.x + 16) {
            const ratio = Math.max(-1, Math.min(1, (pos.x - CX) / span));
            seat.offset = ratio;
            if (idx !== activeSeatIdx) {
              placeDiscOnSeat(idx);
              updateUI(`Lanza ${seat.label}.`);
            }
            const pt = getSeatLaunchPoint(seat, ratio);
            activeDisc.x = pt.x;
            activeDisc.y = pt.y;
            return true;
          }
        } else {
          if (Math.abs(pos.x - p1.x) < 28 && pos.y >= p1.y - 16 && pos.y <= p2.y + 16) {
            const ratio = Math.max(-1, Math.min(1, (pos.y - CY) / span));
            seat.offset = ratio;
            if (idx !== activeSeatIdx) {
              placeDiscOnSeat(idx);
              updateUI(`Lanza ${seat.label}.`);
            }
            const pt = getSeatLaunchPoint(seat, ratio);
            activeDisc.x = pt.x;
            activeDisc.y = pt.y;
            return true;
          }
        }
      }
    }
    return false;
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (isMoving || roundOver || !activeDisc) return;
    const pos = getPointerPos(e);
    const hitRadius = e.pointerType === 'touch' ? DISC_R * 3.2 : DISC_R * 2.4;
    const readyList = getReadyDiscsForTurn();
    const hitReady = readyList.find((rd) => Math.hypot(pos.x - rd.x, pos.y - rd.y) <= hitRadius);
    if (hitReady) {
      if (hitReady.seatIdx !== activeSeatIdx) {
        placeDiscOnSeat(hitReady.seatIdx);
        updateUI(`Lanza ${seats[hitReady.seatIdx].label}.`);
      }
      dragStart = pos;
      dragCurr = pos;
      canvas.setPointerCapture(e.pointerId);
    } else {
      tryMoveAlongSeat(pos);
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!dragStart) return;
    dragCurr = getPointerPos(e);
  });

  canvas.addEventListener('pointerup', () => {
    if (!dragStart || !dragCurr || !activeDisc) {
      dragStart = null;
      dragCurr = null;
      return;
    }

    const dx = activeDisc.x - dragCurr.x;
    const dy = activeDisc.y - dragCurr.y;
    const pull = Math.hypot(dx, dy);

    if (pull > 10) {
      const power = Math.min(28, pull * 0.24);
      const angle = Math.atan2(dy, dx);
      activeDisc.vx = Math.cos(angle) * power;
      activeDisc.vy = Math.sin(angle) * power;
      activeDisc.isReady = false;
      seats[activeSeatIdx].left -= 1;
      lastShooter = turn;
      discs.push(activeDisc);
      activeDisc = null;
      isMoving = true;
      updateUI();
    }

    dragStart = null;
    dragCurr = null;
  });

  document.querySelectorAll('[data-sb-players]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-sb-players]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      playerCount = Number(btn.dataset.sbPlayers);
      resetRound();
    });
  });

  document.querySelectorAll('[data-sb-shape]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-sb-shape]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      tableShape = btn.dataset.sbShape;
      resetRound();
    });
  });

  btnReset.addEventListener('click', resetRound);
  resetRound();
  requestAnimationFrame(render);
})();
