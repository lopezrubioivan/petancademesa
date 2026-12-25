import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const BAR_COLORS = {
  girasol: 0xf4c542,
  elllaut: 0xd8a96e,
  raco: 0xeb8c34,
  bendito: 0xc94a5a,
  noupinet: 0x46b884,
  cafealba: 0x62b6e8,
  poriol: 0xe6959c,
  dandocana: 0xe66e45,
  playasangabriel: 0x38c4b4,
};

function makePolygonShape(pts) {
  const shape = new THREE.Shape();
  shape.moveTo(pts[0][0], -pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    shape.lineTo(pts[i][0], -pts[i][1]);
  }
  return shape;
}

function addPolylineRibbon(group, rawPts, width, y, mat) {
  if (rawPts.length < 2) return;
  const pts = [rawPts[0]];
  for (let i = 1; i < rawPts.length - 1; i++) {
    const prev = pts[pts.length - 1];
    if (Math.hypot(rawPts[i][0] - prev[0], rawPts[i][1] - prev[1]) >= 0.8) {
      pts.push(rawPts[i]);
    }
  }
  pts.push(rawPts[rawPts.length - 1]);

  const hw = width * 0.5;
  const positions = [];
  const indices = [];
  let vIdx = 0;

  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, z1] = pts[i];
    const [x2, z2] = pts[i + 1];
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    if (len < 0.05) continue;
    const nx = (-dz / len) * hw;
    const nz = (dx / len) * hw;
    positions.push(
      x1 + nx, y, z1 + nz,
      x1 - nx, y, z1 - nz,
      x2 + nx, y, z2 + nz,
      x2 - nx, y, z2 - nz,
    );
    indices.push(vIdx, vIdx + 2, vIdx + 1, vIdx + 1, vIdx + 2, vIdx + 3);
    vIdx += 4;
  }

  const capSegs = 8;
  for (let i = 0; i < pts.length; i++) {
    const [cx, cz] = pts[i];
    const centerIdx = vIdx++;
    positions.push(cx, y, cz);
    for (let s = 0; s < capSegs; s++) {
      const ang = (s / capSegs) * Math.PI * 2;
      positions.push(cx + Math.cos(ang) * hw, y, cz + Math.sin(ang) * hw);
      vIdx++;
    }
    for (let s = 0; s < capSegs; s++) {
      const a = centerIdx + 1 + s;
      const b = centerIdx + 1 + ((s + 1) % capSegs);
      indices.push(centerIdx, b, a);
    }
  }

  if (!positions.length) return;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  group.add(mesh);
}

function pointInPoly(px, pz, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i];
    const [xj, zj] = poly[j];
    const intersect =
      zi > pz !== zj > pz &&
      px < ((xj - xi) * (pz - zi)) / (zj - zi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function initSanGabrielMap3D({
  canvasWrap,
  pinsLayer,
  onSelectBar,
  onSelectNpc,
  onBackgroundTap,
  viewMode: initialViewMode = "3d",
}) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x9bc4e2);
  scene.fog = new THREE.Fog(0x9bc4e2, 950, 2400);

  const w0 = Math.max(300, canvasWrap.clientWidth || window.innerWidth);
  const h0 = Math.max(300, canvasWrap.clientHeight || window.innerHeight);
  const camera = new THREE.PerspectiveCamera(45, w0 / h0, 25, 2800);
  camera.position.set(-140, 420, 480);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      failIfMajorPerformanceCaveat: false,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w0, h0);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    canvasWrap.appendChild(renderer.domElement);
  } catch (err) {
    console.warn("WebGL no disponible en mapa 3D:", err);
    const fallbackCanvas = document.createElement("canvas");
    fallbackCanvas.style.width = "100%";
    fallbackCanvas.style.height = "100%";
    canvasWrap.appendChild(fallbackCanvas);
    renderer = {
      domElement: fallbackCanvas,
      setPixelRatio() {},
      setSize() {},
      render() {},
    };
  }

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.screenSpacePanning = false;
  controls.enableRotate = false;
  controls.minAzimuthAngle = -Infinity;
  controls.maxAzimuthAngle = Infinity;
  controls.minPolarAngle = 0.05;
  controls.maxPolarAngle = 1.25;
  controls.minDistance = 120;
  controls.maxDistance = 760;
  controls.mouseButtons = {
    LEFT: THREE.MOUSE.PAN,
    MIDDLE: THREE.MOUSE.DOLLY,
    RIGHT: THREE.MOUSE.PAN,
  };
  controls.touches = {
    ONE: THREE.TOUCH.PAN,
    TWO: THREE.TOUCH.DOLLY_PAN,
  };
  controls.target.set(-120, 0, 40);

  const BASE_PAN_MIN_X = -560;
  const BASE_PAN_MAX_X = 350;
  const BASE_PAN_MIN_Z = -260;
  const BASE_PAN_MAX_Z = 210;
  let panMinX = BASE_PAN_MIN_X;
  let panMaxX = BASE_PAN_MAX_X;
  let panMinZ = BASE_PAN_MIN_Z;
  let panMaxZ = BASE_PAN_MAX_Z;

  function updatePanBoundsFromPins() {
    panMinX = BASE_PAN_MIN_X;
    panMaxX = BASE_PAN_MAX_X;
    panMinZ = BASE_PAN_MIN_Z;
    panMaxZ = BASE_PAN_MAX_Z;
    for (const p of currentPins) {
      const a = getBarAnchor3D(p.id);
      if (!a) continue;
      if (a.x - 60 < panMinX) panMinX = a.x - 60;
      if (a.x + 60 > panMaxX) panMaxX = a.x + 60;
      if (a.z - 60 < panMinZ) panMinZ = a.z - 60;
      if (a.z + 60 > panMaxZ) panMaxZ = a.z + 60;
    }
  }

  function clampCameraPan() {
    const cx = Math.max(panMinX, Math.min(panMaxX, controls.target.x));
    const cz = Math.max(panMinZ, Math.min(panMaxZ, controls.target.z));
    const dx = cx - controls.target.x;
    const dz = cz - controls.target.z;
    if (dx !== 0 || dz !== 0 || controls.target.y !== 0) {
      controls.target.set(cx, 0, cz);
      camera.position.x += dx;
      camera.position.z += dz;
    }
  }

  const hemi = new THREE.HemisphereLight(0xf5fbff, 0x6f685c, 0.95);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff4dd, 1.35);
  sun.position.set(320, 520, 240);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -750;
  sun.shadow.camera.right = 750;
  sun.shadow.camera.top = 750;
  sun.shadow.camera.bottom = -750;
  sun.shadow.camera.near = 50;
  sun.shadow.camera.far = 1600;
  scene.add(sun);

  // Subtle warm artificial street/plaza lights for evening & night
  const nightLights = [];
  const nightLightCoords = [
    [-280, 34, 100],  // El Girasol
    [-155, 34, -65],  // Plaza Lopez Vidal
    [-255, 34, -145], // Cafe del Alba / Dando Cana
    [55, 34, 85],     // El Raco
    [145, 34, -110],  // Plaza Menendez Pelayo
    [290, 34, 35],    // Paseo / Playa
  ];
  for (const [lx, ly, lz] of nightLightCoords) {
    const pl = new THREE.PointLight(0xffb866, 0, 240, 0);
    pl.position.set(lx, ly, lz);
    scene.add(pl);
    nightLights.push(pl);
  }

  let currentNightFactor = 0;
  let displayedTimeMin = null;
  let timeAnim = null;
  let lastHighlightNight = -1;

  function applyTimeOfDayVisuals(timeMin, lightsMul = 1) {
    const m = Math.max(360, Math.min(1440, Number(timeMin) || 570));
    // Sun arc from 07:00 (420) in the East (+X) through South (+Z) to 20:30 (1230) in the West (-X)
    const t = Math.max(0, Math.min(1, (m - 420) / (1230 - 420)));
    const dawnNight = m < 450 ? Math.max(0, Math.min(1, (450 - m) / 65)) : 0;
    const eveningNight = Math.max(0, Math.min(1, (m - 1170) / 75));
    const nightFactor = Math.max(dawnNight, eveningNight);
    currentNightFactor = nightFactor;

    if (nightFactor < 1) {
      const sunX = Math.cos(t * Math.PI) * 580;
      const sunZ = 160 + Math.sin(t * Math.PI) * 240;
      const sunY = 85 + Math.sin(t * Math.PI) * 485;
      sun.position.set(sunX, sunY, sunZ);
    } else {
      // Soft moonlight from South-East
      sun.position.set(220, 460, 280);
    }

    const cMorningSky = new THREE.Color(0xb8d7eb);
    const cDaySky = new THREE.Color(0x9bc4e2);
    const cSunsetSky = new THREE.Color(0xd28a6c);
    const cNightSky = new THREE.Color(0x162033);

    const cMorningSun = new THREE.Color(0xffe1b5);
    const cDaySun = new THREE.Color(0xfff5e2);
    const cSunsetSun = new THREE.Color(0xff9b60);
    const cNightSun = new THREE.Color(0x88a8e6);

    const skyCol = new THREE.Color();
    const sunCol = new THREE.Color();
    let sunInt = 1.35;
    let hemiInt = 0.95;

    if (m < 420) {
      // 06:00 -> 07:00 (Night to Dawn)
      const k = Math.max(0, Math.min(1, (m - 360) / 60));
      skyCol.lerpColors(cNightSky, cSunsetSky, k);
      sunCol.lerpColors(cNightSun, cSunsetSun, k);
      sunInt = 0.23 + 0.62 * k;
      hemiInt = 0.5 + 0.25 * k;
    } else if (m < 490) {
      // 07:00 -> 08:10 (Dawn to Morning)
      const k = (m - 420) / 70;
      skyCol.lerpColors(cSunsetSky, cMorningSky, k);
      sunCol.lerpColors(cSunsetSun, cMorningSun, k);
      sunInt = 0.85 + 0.25 * k;
      hemiInt = 0.75 + 0.1 * k;
    } else if (m < 660) {
      // 08:10 -> 11:00 (Morning to Midday)
      const k = Math.max(0, Math.min(1, (m - 490) / 170));
      skyCol.lerpColors(cMorningSky, cDaySky, k);
      sunCol.lerpColors(cMorningSun, cDaySun, k);
      sunInt = 1.1 + 0.3 * k;
      hemiInt = 0.85 + 0.12 * k;
    } else if (m < 1050) {
      // 11:00 -> 17:30 (Bright Day)
      skyCol.copy(cDaySky);
      sunCol.copy(cDaySun);
      sunInt = 1.4;
      hemiInt = 0.97;
    } else if (m < 1200) {
      // 17:30 -> 20:00 (Golden Sunset)
      const k = (m - 1050) / 150;
      skyCol.lerpColors(cDaySky, cSunsetSky, k);
      sunCol.lerpColors(cDaySun, cSunsetSun, k);
      sunInt = 1.4 - 0.55 * k;
      hemiInt = 0.97 - 0.25 * k;
    } else {
      // 20:00 -> Night
      const k = Math.min(1, (m - 1200) / 60);
      skyCol.lerpColors(cSunsetSky, cNightSky, k);
      sunCol.lerpColors(cSunsetSun, cNightSun, k);
      sunInt = 0.85 - 0.62 * k;
      hemiInt = 0.72 - 0.22 * k;
    }

    scene.background.copy(skyCol);
    if (scene.fog) scene.fog.color.copy(skyCol);
    sun.color.copy(sunCol);
    sun.intensity = sunInt;
    hemi.intensity = hemiInt;
    hemi.color.setHex(nightFactor > 0.5 ? 0x354a6e : 0xf5fbff);
    hemi.groundColor.setHex(nightFactor > 0.5 ? 0x161c26 : 0x6f685c);

    for (const pl of nightLights) {
      pl.intensity = nightFactor * 0.68 * lightsMul;
    }
    if (Math.abs(nightFactor * lightsMul - lastHighlightNight) > 0.02) {
      lastHighlightNight = nightFactor * lightsMul;
      for (const pin of currentPins) {
        const val = barMap[pin.id];
        const mesh = typeof val === "number" ? buildingMeshes[val] : null;
        if (mesh && mesh.material && mesh.material !== mesh.userData.baseMat) {
          const col = BAR_COLORS[pin.id] || 0xf4c542;
          mesh.material.emissive.setHex(
            pin.isSel || nightFactor * lightsMul > 0.2 ? col : 0x000000,
          );
          mesh.material.emissiveIntensity = pin.isSel
            ? 0.28
            : nightFactor * lightsMul * 0.18;
        }
      }
    }
  }

  function setTimeOfDay(timeMin = 9 * 60 + 30, opts = {}) {
    const next = Math.max(360, Math.min(1440, Number(timeMin) || 570));
    const immediate = typeof opts === "boolean" ? opts : Boolean(opts.immediate);
    const durationMs = typeof opts === "object" && opts.durationMs ? opts.durationMs : 1100;
    const lightsFrom = typeof opts === "object" && typeof opts.lightsFrom === "number" ? opts.lightsFrom : 1;
    const lightsTo = typeof opts === "object" && typeof opts.lightsTo === "number" ? opts.lightsTo : 1;
    const onComplete = typeof opts === "object" ? opts.onComplete : null;

    if (immediate || displayedTimeMin === null) {
      timeAnim = null;
      displayedTimeMin = next;
      applyTimeOfDayVisuals(displayedTimeMin, lightsTo);
      if (onComplete) onComplete();
      return;
    }
    timeAnim = {
      startTime: performance.now(),
      durationMs,
      fromMin: displayedTimeMin,
      toMin: next,
      lightsFrom,
      lightsTo,
      onComplete,
    };
  }

  function animateNightAndLightsOut(onComplete) {
    const startMin = displayedTimeMin !== null ? displayedTimeMin : 9 * 60 + 30;
    setTimeOfDay(Math.max(startMin, 1340), {
      durationMs: 700,
      lightsFrom: 1,
      lightsTo: 1,
      onComplete: () => {
        setTimeOfDay(1420, {
          durationMs: 420,
          lightsFrom: 1,
          lightsTo: 0,
          onComplete,
        });
      },
    });
  }

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(2600, 2600),
    new THREE.MeshStandardMaterial({ color: 0xddd4c3, roughness: 0.95 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const groups = {
    buildings: new THREE.Group(),
    roads: new THREE.Group(),
    trees: new THREE.Group(),
    parks: new THREE.Group(),
    water: new THREE.Group(),
    rails: new THREE.Group(),
    npcs: new THREE.Group(),
  };
  Object.values(groups).forEach((g) => scene.add(g));

  let isLoaded = false;
  let isActive = false;
  let rafId = null;
  let barMap = {};
  const buildingMeshes = [];
  const buildingCenters = [];
  const buildingToBarId = new Map();
  let currentPins = [];
  const pinEls = new Map();
  const projVec = new THREE.Vector3();

  // OSM street graph & 3D NPC cube walkers
  const roadNodes = new Map();
  const roadAdj = new Map();
  let roadNodeKeys = [];
  let pendingNpcs = null;
  const npcEntities = [];
  let lastNpcTime = performance.now();
  let hoveredNpcId = null;

  function buildRoadGraph(roads) {
    roadNodes.clear();
    roadAdj.clear();
    const keyOf = (x, z) => `${Math.round(x / 4)},${Math.round(z / 4)}`;
    for (const r of roads || []) {
      if (r.k === "steps" || r.k === "cycleway") continue;
      for (let i = 0; i < r.p.length; i++) {
        const [x, z] = r.p[i];
        if (x < -420 || x > 380 || z < -380 || z > 380) continue;
        const k = keyOf(x, z);
        if (!roadNodes.has(k)) {
          roadNodes.set(k, [x, z]);
          roadAdj.set(k, []);
        }
        if (i > 0) {
          const [px, pz] = r.p[i - 1];
          if (px < -420 || px > 380 || pz < -380 || pz > 380) continue;
          const pk = keyOf(px, pz);
          if (pk !== k) {
            const w = Math.hypot(x - px, z - pz);
            roadAdj.get(k).push({ k: pk, w });
            roadAdj.get(pk).push({ k, w });
          }
        }
      }
    }
    roadNodeKeys = Array.from(roadNodes.keys());
  }

  function nearestRoadKey(tx, tz) {
    let best = roadNodeKeys[0] || null;
    let bestD = Infinity;
    for (const k of roadNodeKeys) {
      const [nx, nz] = roadNodes.get(k);
      const d = Math.hypot(nx - tx, nz - tz);
      if (d < bestD) {
        bestD = d;
        best = k;
      }
    }
    return best;
  }

  function findRoadPath(startKey, endKey) {
    if (!startKey || !endKey || startKey === endKey) return [];
    const dist = new Map([[startKey, 0]]);
    const prev = new Map();
    const queue = [startKey];
    let steps = 0;
    while (queue.length && steps < 900) {
      steps++;
      let bestIdx = 0;
      for (let i = 1; i < queue.length; i++) {
        if ((dist.get(queue[i]) ?? Infinity) < (dist.get(queue[bestIdx]) ?? Infinity)) {
          bestIdx = i;
        }
      }
      const u = queue.splice(bestIdx, 1)[0];
      if (u === endKey) break;
      const du = dist.get(u) ?? Infinity;
      for (const edge of roadAdj.get(u) || []) {
        const alt = du + edge.w;
        if (alt < (dist.get(edge.k) ?? Infinity)) {
          dist.set(edge.k, alt);
          prev.set(edge.k, u);
          if (!queue.includes(edge.k)) queue.push(edge.k);
        }
      }
    }
    const out = [];
    let curr = endKey;
    while (curr && prev.has(curr)) {
      out.unshift(roadNodes.get(curr));
      curr = prev.get(curr);
    }
    return out;
  }

  function rebuildNpcMeshes(list) {
    while (groups.npcs.children.length) {
      groups.npcs.remove(groups.npcs.children[0]);
    }
    npcEntities.length = 0;
    if (!isLoaded || !roadNodeKeys.length || !Array.isArray(list)) return;

    for (const npc of list) {
      const grp = new THREE.Group();
      const bodyMat = new THREE.MeshStandardMaterial({
        color: npc.clothes || "#557799",
        roughness: 0.65,
      });
      const headMat = new THREE.MeshStandardMaterial({
        color: npc.hair || "#333333",
        roughness: 0.7,
      });
      const body = new THREE.Mesh(new THREE.BoxGeometry(4.4, 5.2, 4.4), bodyMat);
      body.position.y = 3.2;
      body.castShadow = true;
      body.userData.npcId = npc.id;
      const head = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.5, 3.2), headMat);
      head.position.y = 7.0;
      head.castShadow = true;
      head.userData.npcId = npc.id;
      const hitMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(11, 11, 12, 8),
        new THREE.MeshBasicMaterial({
          transparent: true,
          opacity: 0,
          depthWrite: false,
        }),
      );
      hitMesh.position.y = 6;
      hitMesh.userData.npcId = npc.id;
      grp.add(body, head, hitMesh);
      grp.userData.npcId = npc.id;

      let startKey = roadNodeKeys[Math.floor(Math.random() * roadNodeKeys.length)];
      if (npc.isAtBar) {
        const anchor = getBarAnchor3D(npc.barId);
        if (anchor) startKey = nearestRoadKey(anchor.x, anchor.z);
      }
      const [sx, sz] = roadNodes.get(startKey) || [0, 0];
      grp.position.set(sx, 0, sz);
      groups.npcs.add(grp);

      npcEntities.push({
        id: npc.id,
        barId: npc.barId,
        isAtBar: Boolean(npc.isAtBar),
        grp,
        x: sx,
        z: sz,
        path: [],
        pauseUntil: performance.now() + Math.random() * 2500,
        speed: 8 + Math.random() * 4,
      });
    }
  }

  function stepNpcs(now) {
    const dt = Math.min(0.1, Math.max(0.001, (now - lastNpcTime) / 1000));
    lastNpcTime = now;
    if (!npcEntities.length || !roadNodeKeys.length) return;
    for (const n of npcEntities) {
      const isHovered = hoveredNpcId === n.id;
      const targetScale = isHovered ? 1.38 : 1.0;
      n.grp.scale.setScalar(
        n.grp.scale.x + (targetScale - n.grp.scale.x) * 0.25,
      );
      if (isHovered) continue;
      if (n.path.length === 0) {
        if (now < n.pauseUntil) continue;
        if (n.isAtBar) {
          const anchor = getBarAnchor3D(n.barId);
          if (anchor) {
            const curK = nearestRoadKey(n.x, n.z);
            const targetK = nearestRoadKey(anchor.x, anchor.z);
            if (curK !== targetK) {
              n.path = findRoadPath(curK, targetK);
              if (n.path.length) continue;
            }
          }
          n.pauseUntil = now + 4500 + Math.random() * 3500;
          continue;
        }
        const curK = nearestRoadKey(n.x, n.z);
        const targetK = roadNodeKeys[Math.floor(Math.random() * roadNodeKeys.length)];
        n.path = findRoadPath(curK, targetK);
        if (!n.path.length) {
          n.pauseUntil = now + 2000;
        }
        continue;
      }
      const [tx, tz] = n.path[0];
      const dx = tx - n.x;
      const dz = tz - n.z;
      const dist = Math.hypot(dx, dz);
      const step = n.speed * dt;
      if (dist <= step) {
        n.x = tx;
        n.z = tz;
        n.path.shift();
        if (!n.path.length) {
          n.pauseUntil = now + 2000 + Math.random() * 4000;
        }
      } else {
        n.x += (dx / dist) * step;
        n.z += (dz / dist) * step;
        n.grp.rotation.y = Math.atan2(dx, dz);
      }
      n.grp.position.set(n.x, 0, n.z);
    }
  }

  function getBarAnchor3D(barId) {
    const val = barMap[barId];
    if (typeof val === "number" && buildingMeshes[val]) {
      const m = buildingMeshes[val];
      const [cx, cz] = m.userData.center;
      return { x: cx, y: m.userData.height + 3.5, z: cz };
    }
    if (val && typeof val === "object" && typeof val.x === "number") {
      return { x: val.x, y: 3.5, z: val.z };
    }
    return null;
  }

  function refreshBuildingHighlights() {
    if (!isLoaded) return;
    buildingToBarId.clear();
    for (const m of buildingMeshes) {
      if (m) m.material = m.userData.baseMat;
    }
    for (const pin of currentPins) {
      const val = barMap[pin.id];
      if (typeof val === "number" && buildingMeshes[val]) {
        buildingToBarId.set(val, pin.id);
        const col = BAR_COLORS[pin.id] || 0xf4c542;
        buildingMeshes[val].material = new THREE.MeshStandardMaterial({
          color: col,
          roughness: 0.65,
          emissive:
            pin.isSel || pin.hasEvent || currentNightFactor > 0.2
              ? col
              : 0x000000,
          emissiveIntensity: pin.isSel
            ? 0.28
            : pin.hasEvent
              ? 0.24
              : currentNightFactor * 0.18,
        });
      }
    }
  }

  function rebuildPinDOM() {
    if (!pinsLayer) return;
    pinsLayer.innerHTML = "";
    pinEls.clear();
    for (const pin of currentPins) {
      const cls = [
        "sg-icon-pin",
        !pin.unlocked ? "locked" : "",
        pin.beaten ? "beaten" : "",
        pin.hasEvent ? "has-event" : "",
        pin.isGoal ? "is-goal" : "",
        pin.isSel ? "selected" : "",
      ]
        .filter(Boolean)
        .join(" ");
      const badge = !pin.unlocked
        ? '<span class="sg-icon-badge">🔒</span>'
        : pin.beaten
          ? '<span class="sg-icon-badge">✓</span>'
          : "";
      const topBadge = pin.eventBadge
        ? `<span class="sg-pin-event-badge">${pin.eventBadge}</span>`
        : pin.isGoal
          ? '<span class="sg-pin-goal-badge">🎯 Objetivo</span>'
          : pin.unlocked && !pin.isOpenNow
            ? '<span class="sg-pin-closed-badge">Cerrado</span>'
            : pin.isNew
              ? '<span class="sg-pin-new-badge">Nuevo</span>'
              : "";

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = cls;
      btn.dataset.barPin = pin.id;
      btn.style.pointerEvents = "auto";
      btn.title = pin.title || pin.name;
      btn.setAttribute("aria-label", pin.name);
      btn.innerHTML = `${pin.icon}${badge}${topBadge}`;
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (onSelectBar) onSelectBar(pin.id);
      });
      pinsLayer.appendChild(btn);
      pinEls.set(pin.id, btn);
    }
    updateProjectedPins();
  }

  function updateProjectedPins() {
    if (!isLoaded || !pinsLayer) return;
    const w = canvasWrap.clientWidth || renderer.domElement.clientWidth;
    const h = canvasWrap.clientHeight || renderer.domElement.clientHeight;
    if (!w || !h) return;

    for (const pin of currentPins) {
      const el = pinEls.get(pin.id);
      if (!el) continue;
      const anchor = getBarAnchor3D(pin.id);
      if (!anchor) {
        el.style.display = "none";
        continue;
      }
      projVec.set(anchor.x, anchor.y, anchor.z).project(camera);
      if (projVec.z > 1) {
        el.style.display = "none";
        continue;
      }
      const sx = (projVec.x * 0.5 + 0.5) * w;
      const sy = (-projVec.y * 0.5 + 0.5) * h;
      el.style.display = "";
      el.style.left = `${sx.toFixed(1)}px`;
      el.style.top = `${sy.toFixed(1)}px`;
    }
  }

  let viewMode = initialViewMode === "flat" ? "flat" : "3d";
  let viewAnim = null;

  function getModeOffset(mode, dist) {
    if (mode === "flat") {
      return new THREE.Vector3(0, dist, dist * 0.08);
    }
    // Diagonal pitched 3D bird's-eye view
    return new THREE.Vector3(-dist * 0.34, dist * 0.78, dist * 0.525);
  }

  function setViewMode(mode, { immediate = false } = {}) {
    const nextMode = mode === "flat" ? "flat" : "3d";
    viewMode = nextMode;
    const curOffset = camera.position.clone().sub(controls.target);
    const dist = Math.max(
      controls.minDistance,
      Math.min(controls.maxDistance, curOffset.length() || 480),
    );
    const toOffset = getModeOffset(nextMode, dist);
    if (immediate || !isActive) {
      viewAnim = null;
      camera.position.copy(controls.target).add(toOffset);
      controls.update();
      updateProjectedPins();
      return;
    }
    viewAnim = {
      startTime: performance.now(),
      durationMs: 340,
      fromTarget: controls.target.clone(),
      toTarget: controls.target.clone(),
      fromOffset: curOffset,
      toOffset,
    };
  }

  let pendingFocusBar = null;

  function focusBar(barId, dist = 280, durationMs = 550) {
    if (!isLoaded) {
      pendingFocusBar = { barId, dist, durationMs };
      return;
    }
    pendingFocusBar = null;
    const anchor = getBarAnchor3D(barId);
    if (!anchor) return;
    const toTarget = new THREE.Vector3(
      Math.max(panMinX, Math.min(panMaxX, anchor.x)),
      0,
      Math.max(panMinZ, Math.min(panMaxZ, anchor.z)),
    );
    const toOffset = getModeOffset(viewMode, dist);
    if (!isActive) {
      viewAnim = null;
      controls.target.copy(toTarget);
      camera.position.copy(toTarget).add(toOffset);
      controls.update();
      updateProjectedPins();
      return;
    }
    viewAnim = {
      startTime: performance.now(),
      durationMs,
      fromTarget: controls.target.clone(),
      toTarget,
      fromOffset: camera.position.clone().sub(controls.target),
      toOffset,
    };
  }

  function resetView() {
    if (!isLoaded) return;
    const anchors = currentPins
      .map((p) => getBarAnchor3D(p.id))
      .filter(Boolean);
    let tx = -120;
    let tz = 30;
    let dist = 480;
    if (anchors.length === 1) {
      tx = anchors[0].x;
      tz = anchors[0].z;
      dist = 240;
    } else if (anchors.length > 1) {
      let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
      for (const a of anchors) {
        if (a.x < minX) minX = a.x;
        if (a.x > maxX) maxX = a.x;
        if (a.z < minZ) minZ = a.z;
        if (a.z > maxZ) maxZ = a.z;
      }
      tx = (minX + maxX) * 0.5;
      tz = (minZ + maxZ) * 0.5;
      const span = Math.max(220, maxX - minX, maxZ - minZ);
      dist = Math.min(820, Math.max(300, span * 1.15));
    }
    controls.target.set(tx, 0, tz);
    clampCameraPan();
    viewAnim = null;
    camera.position.copy(controls.target).add(getModeOffset(viewMode, dist));
    controls.update();
    updateProjectedPins();
  }

  function zoomBy(factor) {
    const offset = camera.position.clone().sub(controls.target);
    const len = offset.length();
    const nextLen = Math.max(
      controls.minDistance,
      Math.min(controls.maxDistance, len / factor),
    );
    offset.setLength(nextLen);
    camera.position.copy(controls.target).add(offset);
    controls.update();
  }

  function resize() {
    const w = canvasWrap.clientWidth || window.innerWidth;
    const h = canvasWrap.clientHeight || window.innerHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    updateProjectedPins();
  }

  function frameLoop() {
    if (!isActive) {
      rafId = null;
      return;
    }
    rafId = requestAnimationFrame(frameLoop);
    if (timeAnim) {
      const p = Math.min(
        1,
        Math.max(0, (performance.now() - timeAnim.startTime) / timeAnim.durationMs),
      );
      const ease = p * p * (3 - 2 * p);
      displayedTimeMin =
        timeAnim.fromMin + (timeAnim.toMin - timeAnim.fromMin) * ease;
      const lm =
        timeAnim.lightsFrom + (timeAnim.lightsTo - timeAnim.lightsFrom) * ease;
      applyTimeOfDayVisuals(displayedTimeMin, lm);
      if (p >= 1) {
        const cb = timeAnim.onComplete;
        timeAnim = null;
        if (cb) cb();
      }
    }
    stepNpcs(performance.now());
    if (viewAnim) {
      const vp = Math.min(
        1,
        Math.max(0, (performance.now() - viewAnim.startTime) / viewAnim.durationMs),
      );
      const vease = 1 - Math.pow(1 - vp, 3);
      if (viewAnim.fromTarget && viewAnim.toTarget) {
        controls.target.copy(viewAnim.fromTarget).lerp(viewAnim.toTarget, vease);
      }
      const off = viewAnim.fromOffset.clone().lerp(viewAnim.toOffset, vease);
      camera.position.copy(controls.target).add(off);
      if (vp >= 1) viewAnim = null;
    }
    controls.update();
    clampCameraPan();
    renderer.render(scene, camera);
    updateProjectedPins();
  }

  function setActive(active) {
    isActive = Boolean(active);
    if (isActive && !rafId) {
      resize();
      frameLoop();
    } else if (!isActive && rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  // Click & hover on NPCs or assigned 3D buildings
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  let downPx = null;
  renderer.domElement.addEventListener("pointerdown", (e) => {
    downPx = { x: e.clientX, y: e.clientY };
  });
  renderer.domElement.addEventListener("pointermove", (e) => {
    if (!isActive || !isLoaded) return;
    const rect = renderer.domElement.getBoundingClientRect();
    pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);
    const npcHits = raycaster.intersectObjects(groups.npcs.children, true);
    if (npcHits.length) {
      hoveredNpcId = npcHits[0].object.userData.npcId || null;
      renderer.domElement.style.cursor = "pointer";
      return;
    }
    hoveredNpcId = null;
    const bHits = raycaster.intersectObjects(groups.buildings.children, false);
    if (bHits.length && buildingToBarId.has(bHits[0].object.userData.buildingIndex)) {
      renderer.domElement.style.cursor = "pointer";
      return;
    }
    renderer.domElement.style.cursor = "grab";
  });
  renderer.domElement.addEventListener("pointerup", (e) => {
    if (!downPx) return;
    if (Math.hypot(e.clientX - downPx.x, e.clientY - downPx.y) > 7) return;
    const rect = renderer.domElement.getBoundingClientRect();
    pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);
    const npcHits = raycaster.intersectObjects(groups.npcs.children, true);
    if (npcHits.length) {
      const npcId = npcHits[0].object.userData.npcId;
      if (npcId && onSelectNpc) {
        onSelectNpc(npcId);
        return;
      }
    }
    const hits = raycaster.intersectObjects(groups.buildings.children, false);
    if (hits.length) {
      const idx = hits[0].object.userData.buildingIndex;
      const barId = buildingToBarId.get(idx);
      if (barId && onSelectBar) {
        onSelectBar(barId);
        return;
      }
    }
    if (onBackgroundTap) onBackgroundTap();
  });

  // Load OSM static dataset
  fetch("assets/san-gabriel-osm.json?v=6")
    .then((r) => r.json())
    .then((data) => {
      barMap = data.bars || {};

      // Squares
      const squareMat = new THREE.MeshStandardMaterial({
        color: 0xc9bba4,
        roughness: 0.92,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      for (const sq of data.squares || []) {
        if (sq.p.length < 3) continue;
        const geo = new THREE.ShapeGeometry(makePolygonShape(sq.p));
        geo.rotateX(-Math.PI / 2);
        const m = new THREE.Mesh(geo, squareMat);
        m.position.y = 0.28;
        m.receiveShadow = true;
        groups.parks.add(m);
      }

      // Parks
      const parkMat = new THREE.MeshStandardMaterial({
        color: 0x76b865,
        roughness: 0.9,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      for (const pk of data.parks || []) {
        if (pk.p.length < 3) continue;
        const geo = new THREE.ShapeGeometry(makePolygonShape(pk.p));
        geo.rotateX(-Math.PI / 2);
        const m = new THREE.Mesh(geo, parkMat);
        m.position.y = 0.35;
        m.receiveShadow = true;
        groups.parks.add(m);
      }

      // Water (Barranco + Sea)
      const waterMat = new THREE.MeshStandardMaterial({
        color: 0x4aa3d8,
        roughness: 0.35,
        metalness: 0.1,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      });
      const coastPts = [];
      for (const w of data.water || []) {
        if (w.k === "water" && w.p.length >= 3) {
          const geo = new THREE.ShapeGeometry(makePolygonShape(w.p));
          geo.rotateX(-Math.PI / 2);
          const m = new THREE.Mesh(geo, waterMat);
          m.position.y = 0.45;
          groups.water.add(m);
        } else if (w.k === "coastline") {
          coastPts.push(...w.p);
        } else {
          addPolylineRibbon(
            groups.water,
            w.p,
            w.k === "river" || w.k === "stream" ? 36 : 12,
            0.45,
            waterMat,
          );
        }
      }
      if (coastPts.length >= 2) {
        const seaPoly = [
          ...coastPts,
          [2500, coastPts[coastPts.length - 1][1]],
          [2500, 6500],
          [coastPts[0][0], 6500],
        ];
        const seaGeo = new THREE.ShapeGeometry(makePolygonShape(seaPoly));
        seaGeo.rotateX(-Math.PI / 2);
        const seaMesh = new THREE.Mesh(seaGeo, waterMat);
        seaMesh.position.y = 0.42;
        groups.water.add(seaMesh);
      }

      // Roads
      const roadMatTrunk = new THREE.MeshStandardMaterial({
        color: 0x2f363d,
        roughness: 0.85,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -5,
        polygonOffsetUnits: -5,
      });
      const roadMatMain = new THREE.MeshStandardMaterial({
        color: 0x434b54,
        roughness: 0.88,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -4,
        polygonOffsetUnits: -4,
      });
      const roadMatSide = new THREE.MeshStandardMaterial({
        color: 0x5d6773,
        roughness: 0.9,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -3,
        polygonOffsetUnits: -3,
      });
      const roadMatPath = new THREE.MeshStandardMaterial({
        color: 0x9c9384,
        roughness: 0.95,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      });
      for (const r of data.roads || []) {
        let width = 7.5;
        let y = 0.8;
        let mat = roadMatSide;
        if (r.k === "motorway" || r.k === "trunk" || r.k === "trunk_link") {
          width = 15;
          y = 1.2;
          mat = roadMatTrunk;
        } else if (
          r.k === "primary" ||
          r.k === "primary_link" ||
          r.k === "secondary" ||
          r.k === "secondary_link"
        ) {
          width = 12.5;
          y = 1.05;
          mat = roadMatMain;
        } else if (r.k === "tertiary" || r.k === "tertiary_link") {
          width = 10;
          y = 0.95;
          mat = roadMatMain;
        } else if (
          r.k === "footway" ||
          r.k === "path" ||
          r.k === "pedestrian" ||
          r.k === "cycleway" ||
          r.k === "steps"
        ) {
          width = 3.2;
          y = 0.6;
          mat = roadMatPath;
        }
        addPolylineRibbon(groups.roads, r.p, width, y, mat);
      }

      // Rails
      const railMat = new THREE.MeshStandardMaterial({
        color: 0x7b828a,
        roughness: 0.85,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      const railBridgeMat = new THREE.MeshStandardMaterial({
        color: 0x7b828a,
        roughness: 0.85,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -6,
        polygonOffsetUnits: -6,
      });
      const railTunnelMat = new THREE.MeshStandardMaterial({
        color: 0x8f887f,
        roughness: 0.95,
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
      });
      for (const r of data.rails || []) {
        const pts = Array.isArray(r) ? r : r.p;
        if (r.t) {
          addPolylineRibbon(groups.rails, pts, 2.4, 0.08, railTunnelMat);
        } else if (r.b) {
          addPolylineRibbon(groups.rails, pts, 2.6, 1.45, railBridgeMat);
        } else {
          addPolylineRibbon(groups.rails, pts, 2.6, 0.5, railMat);
        }
      }

      // Buildings
      const bMats = [
        new THREE.MeshStandardMaterial({ color: 0xf1e5d1, roughness: 0.85 }),
        new THREE.MeshStandardMaterial({ color: 0xe7cfb2, roughness: 0.85 }),
        new THREE.MeshStandardMaterial({ color: 0xdfbfa0, roughness: 0.85 }),
        new THREE.MeshStandardMaterial({ color: 0xd9d2c5, roughness: 0.85 }),
      ];
      (data.buildings || []).forEach((b, idx) => {
        if (b.p.length < 3) return;
        const shape = makePolygonShape(b.p);
        const geo = new THREE.ExtrudeGeometry(shape, {
          depth: b.h,
          bevelEnabled: false,
        });
        geo.rotateX(-Math.PI / 2);
        const baseMat = bMats[idx % bMats.length];
        const mesh = new THREE.Mesh(geo, baseMat);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData.buildingIndex = idx;
        mesh.userData.baseMat = baseMat;
        mesh.userData.height = b.h;
        let sx = 0, sz = 0;
        for (const [px, pz] of b.p) {
          sx += px;
          sz += pz;
        }
        const cx = sx / b.p.length;
        const cz = sz / b.p.length;
        mesh.userData.center = [cx, cz];
        buildingMeshes[idx] = mesh;
        buildingCenters[idx] = [cx, cz];
        groups.buildings.add(mesh);
      });

      // Trees
      const allTrees = [...(data.trees || [])];
      for (let pIdx = 0; pIdx < (data.parks || []).length; pIdx++) {
        const pk = data.parks[pIdx];
        if (pk.p.length < 3) continue;
        let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
        for (const [x, z] of pk.p) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
        let addedInPark = 0;
        const step = 17;
        for (let gx = minX + 5; gx < maxX - 5; gx += step) {
          for (let gz = minZ + 5; gz < maxZ - 5; gz += step) {
            const seed = Math.sin(gx * 12.9898 + gz * 78.233 + pIdx) * 43758.5453;
            const r1 = seed - Math.floor(seed);
            const r2 = seed * 1.37 - Math.floor(seed * 1.37);
            const tx = gx + (r1 - 0.5) * step * 0.7;
            const tz = gz + (r2 - 0.5) * step * 0.7;
            if (!pointInPoly(tx, tz, pk.p)) continue;
            if (
              !pointInPoly(tx + 3.5, tz, pk.p) ||
              !pointInPoly(tx - 3.5, tz, pk.p) ||
              !pointInPoly(tx, tz + 3.5, pk.p) ||
              !pointInPoly(tx, tz - 3.5, pk.p)
            ) {
              continue;
            }
            if (!allTrees.some(([ex, ez]) => Math.hypot(ex - tx, ez - tz) < 10)) {
              allTrees.push([tx, tz]);
              addedInPark++;
            }
          }
        }
        if (addedInPark === 0 && maxX - minX >= 7 && maxZ - minZ >= 7) {
          const cx = (minX + maxX) * 0.5;
          const cz = (minZ + maxZ) * 0.5;
          if (
            pointInPoly(cx, cz, pk.p) &&
            !allTrees.some(([ex, ez]) => Math.hypot(ex - cx, ez - cz) < 8)
          ) {
            allTrees.push([cx, cz]);
          }
        }
      }

      if (allTrees.length) {
        const trunkGeo = new THREE.CylinderGeometry(0.65, 0.85, 3.5, 6);
        const trunkMat = new THREE.MeshStandardMaterial({
          color: 0x6b4c35,
          roughness: 0.9,
        });
        const crownGeo = new THREE.DodecahedronGeometry(3.2, 0);
        const crownMat = new THREE.MeshStandardMaterial({
          color: 0xffffff,
          roughness: 0.85,
        });
        const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, allTrees.length);
        const crowns = new THREE.InstancedMesh(crownGeo, crownMat, allTrees.length);
        crowns.castShadow = true;
        const treeGreens = [
          new THREE.Color(0x3e8948),
          new THREE.Color(0x4b9952),
          new THREE.Color(0x2f753d),
          new THREE.Color(0x5da657),
        ];
        const dummy = new THREE.Object3D();
        allTrees.forEach(([tx, tz], i) => {
          const s = 0.85 + ((i * 37) % 10) * 0.04;
          dummy.position.set(tx, 1.75 * s, tz);
          dummy.scale.set(s, s, s);
          dummy.updateMatrix();
          trunks.setMatrixAt(i, dummy.matrix);

          dummy.position.set(tx, 4.8 * s, tz);
          dummy.scale.set(s, s * 1.1, s);
          dummy.updateMatrix();
          crowns.setMatrixAt(i, dummy.matrix);
          crowns.setColorAt(i, treeGreens[i % treeGreens.length]);
        });
        if (crowns.instanceColor) crowns.instanceColor.needsUpdate = true;
        groups.trees.add(trunks, crowns);
      }

      isLoaded = true;
      updatePanBoundsFromPins();
      buildRoadGraph(data.roads);
      if (pendingNpcs) {
        rebuildNpcMeshes(pendingNpcs);
        pendingNpcs = null;
      }
      refreshBuildingHighlights();
      rebuildPinDOM();
      resetView();
      if (pendingFocusBar) {
        const pf = pendingFocusBar;
        pendingFocusBar = null;
        setTimeout(() => focusBar(pf.barId, pf.dist, pf.durationMs), 180);
      }
    })
    .catch((err) => {
      console.error("Error cargando mapa 3D OSM:", err);
    });

  return {
    setActive,
    resize,
    resetView,
    focusBar,
    zoomBy,
    setViewMode,
    getViewMode: () => viewMode,
    setTimeOfDay,
    animateNightAndLightsOut,
    syncPins(pins) {
      currentPins = pins || [];
      updatePanBoundsFromPins();
      refreshBuildingHighlights();
      rebuildPinDOM();
    },
    setNpcs(list) {
      if (!isLoaded) {
        pendingNpcs = list;
      } else {
        rebuildNpcMeshes(list);
      }
    },
  };
}
