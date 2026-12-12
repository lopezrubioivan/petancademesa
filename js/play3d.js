import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';

const container = document.getElementById('scene-container');
const elTurn = document.getElementById('hud-turn');
const elScorePlayer = document.getElementById('score-player');
const elScoreAI = document.getElementById('score-ai');
const elPipsPlayer = document.getElementById('pips-player');
const elPipsAI = document.getElementById('pips-ai');
const elMsg = document.getElementById('hud-msg');
const btnRestartMatch = document.getElementById('btn-restart-match');
const btnObstacle = document.getElementById('btn-obstacle');
const elDrawChoice = document.getElementById('draw-choice');
const btnChooseAI = document.getElementById('btn-choose-ai');
const btnChoosePlayer = document.getElementById('btn-choose-player');
const btnBarMenu = document.getElementById('btn-bar-menu');
const barDropdown = document.getElementById('bar-dropdown');
const confirmBarModal = document.getElementById('confirm-bar-modal');
const btnBarCancel = document.getElementById('btn-bar-cancel');
const btnBarConfirm = document.getElementById('btn-bar-confirm');

/* =========================================================
   THREE.JS SCENE & LIGHTING
   ========================================================= */
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x16191d);
scene.fog = new THREE.Fog(0x16191d, 16, 36);

const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 100);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
container.appendChild(renderer.domElement);

const ambient = new THREE.HemisphereLight(0xfff4e2, 0x262930, 0.45);
scene.add(ambient);

const sun = new THREE.DirectionalLight(0xfff3dc, 2.1);
sun.position.set(5, 10, 8);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.bias = -0.0004;
sun.shadow.camera.near = 2;
sun.shadow.camera.far = 26;
sun.shadow.camera.left = -6.5;
sun.shadow.camera.right = 6.5;
sun.shadow.camera.top = 6.5;
sun.shadow.camera.bottom = -6.5;
scene.add(sun);

// Subtle cool shadow-side fill
const rimLight = new THREE.DirectionalLight(0xcfe0ff, 0.25);
rimLight.position.set(-7, 5, -6);
scene.add(rimLight);

// Sunny terrace environment map positioned in the forward reflection path so the varnished table gleams
const pmrem = new THREE.PMREMGenerator(renderer);
const envScene = new THREE.Scene();
envScene.background = new THREE.Color(0x6e85a3);
const sunDisc = new THREE.Mesh(
  new THREE.CircleGeometry(3.2, 32),
  new THREE.MeshBasicMaterial({ color: 0xfff8eb, side: THREE.DoubleSide })
);
sunDisc.position.set(5, 10, 8);
sunDisc.lookAt(0, 0, 0);
envScene.add(sunDisc);
const skyPanel = new THREE.Mesh(
  new THREE.PlaneGeometry(32, 16),
  new THREE.MeshBasicMaterial({ color: 0xffe4bd, side: THREE.DoubleSide })
);
skyPanel.position.set(4, 12, 10);
skyPanel.lookAt(0, 0, 0);
envScene.add(skyPanel);
scene.environment = pmrem.fromScene(envScene, 0.04).texture;
pmrem.dispose();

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
  ctx.strokeStyle = 'rgba(232, 168, 72, 0.94)';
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

  ctx.fillStyle = 'rgba(248, 250, 248, 0.92)';
  ctx.font = '800 23px Outfit, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ESTRELLA', 0, 5);
  ctx.font = '700 10px Outfit, sans-serif';
  ctx.fillText('DEL BAR', 0, 18);
  ctx.restore();
}

function makeGirasolTableTextures() {
  const size = 1024;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#30614b';
  ctx.fillRect(0, 0, size, size);
  paintTableOverlay(ctx, size, 'rgba(232, 244, 236, 0.28)');
  paintGirasolCornerStar(ctx, size);

  const map = new THREE.CanvasTexture(c);
  map.anisotropy = 8;
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.Texture();
  bumpMap.anisotropy = 4;

  const img = new Image();
  img.onload = () => {
    ctx.drawImage(img, 0, 0, size, size);
    paintTableOverlay(ctx, size, 'rgba(232, 244, 236, 0.28)');
    paintGirasolCornerStar(ctx, size);
    map.needsUpdate = true;
    bumpMap.image = img;
    bumpMap.needsUpdate = true;
  };
  img.src = 'assets/table3d-girasol.jpg';

  return { map, bumpMap };
}

function paintRacoTableGraphics(ctx, size) {
  const ink = document.createElement('canvas');
  ink.width = size;
  ink.height = size;
  const ictx = ink.getContext('2d');

  const inkColor = 'rgba(38, 27, 20, 0.82)';
  ictx.strokeStyle = inkColor;
  ictx.fillStyle = inkColor;
  ictx.lineJoin = 'round';
  ictx.lineCap = 'round';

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
  ictx.textAlign = 'center';
  ictx.textBaseline = 'middle';
  ictx.fillText('100% MADERA CERTIFICADA', 0, -sw * 0.18);
  ictx.fillText('BOSQUES SOSTENIBLES', 0, sw * 0.18);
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
  ictx.translate(size * 0.935, size * 0.50);
  ictx.rotate(-Math.PI / 2);
  ictx.font = `900 ${Math.round(size * 0.165)}px "Outfit", "Arial Black", sans-serif`;
  ictx.textAlign = 'center';
  ictx.textBaseline = 'middle';
  ictx.lineWidth = 2.8;
  ictx.strokeText('Heineken', 0, 0);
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
  ictx.textAlign = 'center';
  ictx.textBaseline = 'middle';
  ictx.fillText('R', 0, 0);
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
  ictx.textAlign = 'center';
  ictx.textBaseline = 'middle';
  ictx.lineWidth = 1.6;
  ictx.strokeText('EST.', 0, 0);
  ictx.restore();

  ictx.save();
  ictx.translate(size * 0.768, size * 0.39);
  ictx.rotate(-Math.PI / 2);
  ictx.font = `800 ${Math.round(size * 0.032)}px "Outfit", sans-serif`;
  ictx.textAlign = 'center';
  ictx.textBaseline = 'middle';
  ictx.lineWidth = 1.6;
  ictx.strokeText('1873', 0, 0);
  ictx.restore();

  // 6. Erode ink with deterministic scratches & corner wear so it looks genuinely weathered
  ictx.globalCompositeOperation = 'destination-out';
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
    const sx = size * (0.70 + rand() * 0.29);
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
  ctx.strokeStyle = 'rgba(248, 240, 226, 0.14)';
  for (let i = 0; i < 110; i++) {
    const sx = size * (0.55 + rand() * 0.43);
    const sy = size * (0.58 + rand() * 0.40);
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
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#b99c79';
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
  img.src = 'assets/table3d-raco.jpg';

  return { map, bumpMap };
}

function makeStoneTableTextures() {
  const size = 1024;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#dcd5c7';
  ctx.fillRect(0, 0, size, size);
  paintTableOverlay(ctx, size, 'rgba(110, 78, 36, 0.3)');

  const map = new THREE.CanvasTexture(c);
  map.anisotropy = 8;
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.Texture();
  bumpMap.anisotropy = 4;

  const img = new Image();
  img.onload = () => {
    ctx.drawImage(img, 0, 0, size, size);
    paintTableOverlay(ctx, size, 'rgba(110, 78, 36, 0.3)');
    map.needsUpdate = true;
    bumpMap.image = img;
    bumpMap.needsUpdate = true;
  };
  img.src = 'assets/table3d-albedo.jpg';

  return { map, bumpMap };
}

function makeMetalTableTextures() {
  const size = 1024;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');

  // Smooth brushed silver-aluminum terrace tabletop matching the reference photo
  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#d6dbe0');
  grad.addColorStop(0.5, '#cbd0d6');
  grad.addColorStop(1, '#d3d8de');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Fine horizontal brushed aluminum grain
  for (let y = 0; y < size; y += 2) {
    const bright = (y * 13) % 7 === 0;
    ctx.fillStyle = bright ? 'rgba(255,255,255,0.08)' : 'rgba(60,68,78,0.04)';
    ctx.fillRect(0, y, size, 1);
  }

  paintTableOverlay(ctx, size, 'rgba(30, 34, 40, 0.3)');
  const map = new THREE.CanvasTexture(c);
  map.anisotropy = 8;
  map.colorSpace = THREE.SRGBColorSpace;
  return { map, bumpMap: null };
}

function makeWoodPlanksTableTextures() {
  const size = 1024;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#a87849';
  ctx.fillRect(0, 0, size, size);
  paintTableOverlay(ctx, size, 'rgba(248, 236, 214, 0.34)');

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
    paintTableOverlay(ctx, size, 'rgba(248, 236, 214, 0.34)');
    map.needsUpdate = true;

    sideMap.image = img;
    sideMap.needsUpdate = true;

    bumpMap.image = img;
    bumpMap.needsUpdate = true;
  };
  img.src = 'assets/table3d-wood.jpg';

  return { map, sideMap, bumpMap };
}

function makeWoodTexture(baseColor, grainColor, alpha = 0.24) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = grainColor;
  for (let y = 0; y < 512; y += 5) {
    ctx.globalAlpha = alpha * (0.5 + Math.random() * 0.7);
    ctx.lineWidth = 1.2 + Math.random() * 2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    const wave = (Math.random() - 0.5) * 18;
    ctx.bezierCurveTo(170, y + wave, 340, y - wave, 512, y + (Math.random() - 0.5) * 10);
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
  girasol: { size: 10.0, friction: 0.904, round: false, label: '🌻 El Girasol' },
  raco: { size: 9.2, friction: 0.895, round: false, label: '🍺 El Racó' },
  stone: { size: 10.8, friction: 0.896, round: false, label: '🪨 Terraza Piedra' },
  metal: { size: 9.2, friction: 0.914, round: false, label: '🪩 Aluminio de Bar' },
  wood: { size: 12.0, friction: 0.882, round: false, label: '🪵 Madera Rústica' },
  mosaic: { size: 10.6, friction: 0.858, round: true, label: '🎨 Mosaico Redonda' },
};

const DISC_R = 0.25;
const DISC_H = 0.12;
const BOLICHE_R = 0.36;
const BOLICHE_H = 0.15;
const SAQUE = DISC_R * 2; // 0.50 ("a una ficha de distancia del borde de la mesa")
const FLOOR_Y = -9.6;     // Real bar-table height (~equal to table width)

let currentBar = 'girasol';
let isRoundTable = false;
let TABLE_SIZE = BAR_CONFIGS.girasol.size;
let HALF = TABLE_SIZE / 2;
let PLAY_HALF = HALF - SAQUE;

function createBeveledTableGeometry(size, thickness, cornerR = 0.28, bevel = 0.07, bevelSegments = 5) {
  const innerHalf = size / 2 - bevel;
  const r = Math.min(cornerR, innerHalf * 0.4);
  const shape = new THREE.Shape();
  shape.moveTo(-innerHalf + r, -innerHalf);
  shape.lineTo(innerHalf - r, -innerHalf);
  shape.quadraticCurveTo(innerHalf, -innerHalf, innerHalf, -innerHalf + r);
  shape.lineTo(innerHalf, innerHalf - r);
  shape.quadraticCurveTo(innerHalf, innerHalf, innerHalf - r, innerHalf);
  shape.lineTo(-innerHalf + r, innerHalf);
  shape.quadraticCurveTo(-innerHalf, innerHalf, -innerHalf, innerHalf - r);
  shape.lineTo(-innerHalf, -innerHalf + r);
  shape.quadraticCurveTo(-innerHalf, -innerHalf, -innerHalf + r, -innerHalf);

  const coreDepth = Math.max(0.05, thickness - bevel * 2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: coreDepth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments,
    curveSegments: 10,
  });

  // Rotate so extrusion is along +Y, then shift so top surface is at y = 0
  geo.rotateX(-Math.PI / 2);
  geo.computeBoundingBox();
  const maxY = geo.boundingBox.max.y;
  geo.translate(0, -maxY, 0);

  // Planar top-down UVs so the stone texture and línea de saque map 1:1 onto [-HALF, +HALF]
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    uv.setXY(i, x / size + 0.5, 1 - (z / size + 0.5));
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
      pos.setXYZ(writeIdx, sideVerts[j * 3], sideVerts[j * 3 + 1], sideVerts[j * 3 + 2]);
      norm.setXYZ(writeIdx, sideNorms[j * 3], sideNorms[j * 3 + 1], sideNorms[j * 3 + 2]);
      uv.setXY(writeIdx, sideUvs[j * 2], sideUvs[j * 2 + 1]);
    }
    for (let j = 0; j < totalBevel; j++, writeIdx++) {
      pos.setXYZ(writeIdx, bevelVerts[j * 3], bevelVerts[j * 3 + 1], bevelVerts[j * 3 + 2]);
      norm.setXYZ(writeIdx, bevelNorms[j * 3], bevelNorms[j * 3 + 1], bevelNorms[j * 3 + 2]);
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
    const c = document.createElement('canvas');
    c.width = MOSAIC_HM_SIZE;
    c.height = MOSAIC_HM_SIZE;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, MOSAIC_HM_SIZE, MOSAIC_HM_SIZE);
    const data = ctx.getImageData(0, 0, MOSAIC_HM_SIZE, MOSAIC_HM_SIZE).data;
    const hm = new Float32Array(MOSAIC_HM_SIZE * MOSAIC_HM_SIZE);
    for (let i = 0; i < hm.length; i++) {
      const idx = i * 4;
      hm[i] = (0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]) / 255;
    }
    mosaicHeightMap = hm;
  };
  img.src = 'assets/table3d-mosaic.jpg';

  return { map: tex, bumpMap: bump };
}

function sampleMosaicGradient(worldX, worldZ) {
  if (!mosaicHeightMap) return { gx: 0, gz: 0, seam: 0 };
  const u = Math.max(1, Math.min(MOSAIC_HM_SIZE - 2, Math.round((worldX / TABLE_SIZE + 0.5) * (MOSAIC_HM_SIZE - 1))));
  const v = Math.max(1, Math.min(MOSAIC_HM_SIZE - 2, Math.round((worldZ / TABLE_SIZE + 0.5) * (MOSAIC_HM_SIZE - 1))));
  const i = v * MOSAIC_HM_SIZE + u;
  const gx = mosaicHeightMap[i + 1] - mosaicHeightMap[i - 1];
  const gz = mosaicHeightMap[i + MOSAIC_HM_SIZE] - mosaicHeightMap[i - MOSAIC_HM_SIZE];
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
    uv.setXY(i, pos.getX(i) / diameter + 0.5, 1 - (pos.getZ(i) / diameter + 0.5));
  }
  uv.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

let racoTex = null;
let mosaicTex = null;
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
const tableMesh = new THREE.Mesh(tableGeo, [tableTopMat, tableSideMat, tableBevelMat]);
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
const tableReflector = new Reflector(mirrorGeo, {
  clipBias: 0.003,
  textureWidth: 512,
  textureHeight: 512,
  color: 0x3b6e56,
});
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
        new THREE.Vector3(sx * (edge - 0.12), FLOOR_Y + 0.08, sz * (edge - 0.12)),
      ],
      sx * (edge - 0.12),
      sz * (edge - 0.12)
    );

    addTubeWithFoot(
      [
        new THREE.Vector3(sx * (edge + 0.14), -0.18, sz * inner),
        new THREE.Vector3(sx * (edge + 0.14), -0.3, sz * (edge - 0.35)),
        new THREE.Vector3(sx * (edge + 0.14), -0.95, sz * (edge - 0.12)),
        new THREE.Vector3(sx * (edge + 0.14), FLOOR_Y + 0.08, sz * (edge - 0.12)),
      ],
      sx * (edge + 0.14),
      sz * (edge - 0.12)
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
      girasolLegMat
    );
    bar.rotation.x = Math.PI / 2;
    bar.position.set(sx * topX, -0.15, 0);
    girasolLegsGroup.add(bar);

    for (const sz of [-1, 1]) {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sx * topX, -0.15, sz * topZ),
        new THREE.Vector3(sx * (topX + 0.22), FLOOR_Y * 0.45, sz * (topZ + 0.22)),
        new THREE.Vector3(sx * botX, FLOOR_Y + 0.04, sz * botZ),
      ]);
      const leg = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.095, 12, false), girasolLegMat);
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
    mosaicIronMat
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
    const leg = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.09, 10, false), mosaicIronMat);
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
      new THREE.Vector3(sx * ((topInset + botInset) * 0.5), FLOOR_Y * 0.45, sz * ((topInset + botInset) * 0.5)),
      new THREE.Vector3(sx * botInset, FLOOR_Y + 0.05, sz * botInset),
    ]);
    const leg = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.085, 10, false), racoLegMat);
    racoLegsGroup.add(leg);

    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.1, 0.08, 12), racoLegMat);
    foot.position.set(sx * botInset, FLOOR_Y + 0.04, sz * botInset);
    racoLegsGroup.add(foot);
  }
}

function setBarStyle(style) {
  currentBar = style;
  const cfg = BAR_CONFIGS[style] || BAR_CONFIGS.girasol;
  btnBarMenu.textContent = `☰ ${cfg.label}`;
  isRoundTable = Boolean(cfg.round);
  TABLE_SIZE = cfg.size;
  HALF = TABLE_SIZE / 2;
  PLAY_HALF = HALF - SAQUE;
  FRICTION = cfg.friction;

  tableMesh.geometry.dispose();
  tableMesh.geometry = isRoundTable
    ? createRoundTableGeometry(TABLE_SIZE, 0.34, 0.055)
    : createBeveledTableGeometry(
        TABLE_SIZE,
        style === 'girasol' || style === 'raco' ? 0.16 : style === 'metal' ? 0.18 : 0.34,
        style === 'girasol' ? 0.1 : style === 'raco' ? 0.34 : 0.22,
        style === 'girasol' ? 0.032 : style === 'raco' ? 0.042 : 0.055,
        style === 'girasol' ? 1 : style === 'raco' ? 3 : 5
      );
  tableReflector.geometry.dispose();
  tableReflector.geometry = createRoundedPlaneGeometry(TABLE_SIZE - 0.1, style === 'girasol' ? 0.1 : 0.22);
  rebuildMetalLegs(TABLE_SIZE);
  rebuildGirasolLegs(TABLE_SIZE);
  rebuildMosaicLegs(TABLE_SIZE);
  rebuildRacoLegs(TABLE_SIZE);

  if (style === 'girasol') {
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
  } else if (style === 'raco') {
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
  } else if (style === 'mosaic') {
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
  } else if (style === 'metal') {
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
  } else if (style === 'wood') {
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

  if (isRoundTable) {
    const r = HALF - OBSTACLE_R - 0.32;
    obstaclePos.x = -r * 0.707;
    obstaclePos.z = -r * 0.707;
  } else {
    const cornerMargin = HALF - OBSTACLE_R - 0.25;
    obstaclePos.x = -cornerMargin;
    obstaclePos.z = -cornerMargin;
  }
  coffeeGroup.position.set(obstaclePos.x, 0, obstaclePos.z);
}

// Square table pedestal column + flat square base plate (for stone & wood tables)
const legMat = new THREE.MeshStandardMaterial({ color: 0x222428, roughness: 0.65, metalness: 0.15 });
const legGroup = new THREE.Group();
const colHeight = Math.abs(FLOOR_Y) - 0.25;
const legColumn = new THREE.Mesh(new THREE.BoxGeometry(0.75, colHeight, 0.75), legMat);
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
const girasolLegMat = new THREE.MeshStandardMaterial({ color: 0x1e2522, roughness: 0.55, metalness: 0.25 });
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
const rubberFootMat = new THREE.MeshStandardMaterial({ color: 0x1a1c1e, roughness: 0.85 });
const corners = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
];

function addTubeWithFoot(points, footX, footZ) {
  const curve = new THREE.CatmullRomCurve3(points);
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 22, 0.125, 14, false), chromeMat);
  metalLegsGroup.add(tube);

  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.1, 16), rubberFootMat);
  foot.position.set(footX, FLOOR_Y + 0.05, footZ);
  metalLegsGroup.add(foot);
}

rebuildMetalLegs(TABLE_SIZE);
metalLegsGroup.visible = false;
scene.add(metalLegsGroup);

const mosaicLegsGroup = new THREE.Group();
const mosaicIronMat = new THREE.MeshStandardMaterial({ color: 0x1b1d20, roughness: 0.55, metalness: 0.45 });
rebuildMosaicLegs(TABLE_SIZE);
mosaicLegsGroup.visible = false;
scene.add(mosaicLegsGroup);

const racoLegsGroup = new THREE.Group();
const racoLegMat = new THREE.MeshStandardMaterial({ color: 0x1d1f22, roughness: 0.58, metalness: 0.25 });
rebuildRacoLegs(TABLE_SIZE);
racoLegsGroup.visible = false;
scene.add(racoLegsGroup);

// Subtle ground floor
const floorMesh = new THREE.Mesh(
  new THREE.CircleGeometry(24, 48),
  new THREE.MeshStandardMaterial({ color: 0x1c1f24, roughness: 0.95 })
);
floorMesh.rotation.x = -Math.PI / 2;
floorMesh.position.y = FLOOR_Y;
scene.add(floorMesh);

// Realistic wood textures for discs (Nano Banana based on original photos)
const texLoader = new THREE.TextureLoader();
function loadDiscTexture(path) {
  const tex = texLoader.load(path);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

const texDiscLight = loadDiscTexture('assets/disc-light.jpg');
const texDiscDark = loadDiscTexture('assets/disc-dark.jpg');
const texDiscBoliche = loadDiscTexture('assets/disc-boliche.jpg');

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
    pts.push(new THREE.Vector2(innerR + Math.cos(a) * bevel, -halfH + bevel + Math.sin(a) * bevel));
  }
  for (let i = 0; i <= 4; i++) {
    const a = (i / 4) * (Math.PI / 2);
    pts.push(new THREE.Vector2(innerR + Math.cos(a) * bevel, halfH - bevel + Math.sin(a) * bevel));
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
});
const closestRingMesh = new THREE.Mesh(closestRingGeo, closestRingMat);
closestRingMesh.position.y = 0.008;
closestRingMesh.visible = false;
scene.add(closestRingMesh);

// 3D Coffee Glass + Saucer obstacle (bounce without penalty) in top-left corner
const OBSTACLE_R = 1.05;
let obstacleEnabled = true;
const obstaclePos = { x: -(HALF - OBSTACLE_R - 0.25), z: -(HALF - OBSTACLE_R - 0.25) };

const coffeeGroup = new THREE.Group();
// White porcelain saucer (~4.2x disc diameter, matching real terrace café saucer)
const saucerPts = [
  new THREE.Vector2(0, 0),
  new THREE.Vector2(0.54, 0),
  new THREE.Vector2(0.95, 0.08),
  new THREE.Vector2(OBSTACLE_R, 0.14),
  new THREE.Vector2(OBSTACLE_R - 0.05, 0.15),
  new THREE.Vector2(0.54, 0.05),
  new THREE.Vector2(0, 0.05),
];
const saucerMat = new THREE.MeshPhysicalMaterial({
  color: 0xf4f3ef,
  roughness: 0.18,
  clearcoat: 0.65,
  clearcoatRoughness: 0.15,
});
const saucerMesh = new THREE.Mesh(new THREE.LatheGeometry(saucerPts, 36), saucerMat);
saucerMesh.castShadow = true;
saucerMesh.receiveShadow = true;
coffeeGroup.add(saucerMesh);

// Café con leche liquid inside the glass
const coffeeLiquid = new THREE.Mesh(
  new THREE.CylinderGeometry(0.51, 0.37, 1.14, 24),
  new THREE.MeshStandardMaterial({ color: 0xb68150, roughness: 0.35 })
);
coffeeLiquid.position.y = 0.63;
coffeeGroup.add(coffeeLiquid);

// Milk foam top
const foamTop = new THREE.Mesh(
  new THREE.CylinderGeometry(0.512, 0.51, 0.06, 24),
  new THREE.MeshStandardMaterial({ color: 0xe8d4b8, roughness: 0.5 })
);
foamTop.position.y = 1.22;
coffeeGroup.add(foamTop);

// Clear glass exterior
const glassMesh = new THREE.Mesh(
  new THREE.CylinderGeometry(0.57, 0.42, 1.5, 28, 1, true),
  new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.34,
    roughness: 0.08,
    clearcoat: 1.0,
    side: THREE.DoubleSide,
  })
);
glassMesh.position.y = 0.8;
glassMesh.castShadow = true;
coffeeGroup.add(glassMesh);

// Little metal spoon sticking out
const spoonMesh = new THREE.Mesh(
  new THREE.CylinderGeometry(0.025, 0.025, 1.6, 8),
  new THREE.MeshStandardMaterial({ color: 0xd0d5dc, metalness: 0.9, roughness: 0.2 })
);
spoonMesh.position.set(-0.13, 1.06, 0);
spoonMesh.rotation.z = 0.32;
coffeeGroup.add(spoonMesh);

coffeeGroup.position.set(obstaclePos.x, 0, obstaclePos.z);
scene.add(coffeeGroup);

// Subtle flat dashed aim line that shifts color with power, fades toward the tip, and ends with a subtle flat arrowhead
const aimGroup = new THREE.Group();
const aimDashes = [];
const dashGeo = new THREE.PlaneGeometry(0.052, 0.22);
dashGeo.rotateX(-Math.PI / 2);
for (let i = 0; i < 12; i++) {
  const mat = new THREE.MeshBasicMaterial({
    color: 0x38a169,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  });
  const dash = new THREE.Mesh(dashGeo, mat);
  aimDashes.push({ mesh: dash, mat });
  aimGroup.add(dash);
}

const tipShape = new THREE.Shape();
tipShape.moveTo(0, 0.16);
tipShape.lineTo(-0.11, -0.04);
tipShape.lineTo(0.11, -0.04);
tipShape.closePath();
const tipGeo = new THREE.ShapeGeometry(tipShape);
tipGeo.rotateX(-Math.PI / 2);
const aimTipMat = new THREE.MeshBasicMaterial({
  color: 0x38a169,
  transparent: true,
  opacity: 0.3,
  depthWrite: false,
});
const aimTip = new THREE.Mesh(tipGeo, aimTipMat);
aimGroup.add(aimTip);

aimGroup.position.y = 0.02;
aimGroup.visible = false;
scene.add(aimGroup);

/* =========================================================
   GAME STATE & PHYSICS
   ========================================================= */
let FRICTION = 0.895;
const MIN_SPEED = 0.006;

let discs = [];
let reserve = { player: 6, ai: 6 };
let matchScore = { player: 0, ai: 0 };
let turn = 'player';
let lastShooter = 'player';
let activeDisc = null;
let isMoving = false;
let roundOver = false;
let isDrawPhase = false;
let waitingDrawChoice = false;
let aiTimeout = null;

// Camera orbit & zoom state
let camYaw = 0;       // radians around Y
let camPitch = 0.56;  // elevation angle
let camZoom = 1.0;    // 0.55 (zoom in) .. 1.6 (zoom out)
let camTravelTarget = null; // { yaw, pitch, zoom } when auto-traveling
let savedPlayerCam = null;
let discRatio = 0;    // -1..1
const keys = { left: false, right: false };

function createDiscMesh(type) {
  const h = type === 'boliche' ? BOLICHE_H : DISC_H;
  const mat = type === 'boliche' ? matBoliche : type === 'player' ? matLight : matDark;
  const geo = type === 'boliche' ? geoBolicheDisc : geoPlayerDisc;
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.position.y = h / 2;
  mesh.rotation.y = Math.random() * Math.PI * 2;
  scene.add(mesh);
  return mesh;
}

let revealMeshes = [];
let revealTimer = null;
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
  fallingDiscs.push({
    mesh: d.mesh,
    halfH: d.type === 'boliche' ? BOLICHE_H / 2 : DISC_H / 2,
    vx,
    vy,
    vz,
    rx,
    rz,
    trackCamera: speed >= 0.35,
    bounceCount: 0,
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

function clearDiscs() {
  clearReveal3D();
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

function getLaunchCoords(team, ratio) {
  if (isRoundTable) {
    const spread = 0.78;
    const angle = ratio * spread;
    const x = Math.sin(angle) * PLAY_HALF;
    const z = (team === 'player' ? 1 : -1) * Math.cos(angle) * PLAY_HALF;
    return { x, z };
  }
  const limit = PLAY_HALF - DISC_R - 0.25;
  return { x: ratio * limit, z: team === 'player' ? PLAY_HALF : -PLAY_HALF };
}

function startMatch() {
  matchScore = { player: 0, ai: 0 };
  startDraw();
}

function startDraw() {
  if (aiTimeout) {
    clearTimeout(aiTimeout);
    aiTimeout = null;
  }
  clearDiscs();
  closestRingMesh.visible = false;
  elDrawChoice.style.display = 'none';

  // Boliche in center
  const bMesh = createDiscMesh('boliche');
  discs.push({
    x: 0,
    z: 0,
    vx: 0,
    vz: 0,
    r: BOLICHE_R,
    mass: 1.8,
    type: 'boliche',
    hitBy: null,
    mesh: bMesh,
  });

  reserve = { player: 6, ai: 6 };
  turn = 'player';
  lastShooter = 'player';
  roundOver = false;
  isMoving = false;
  isDrawPhase = true;
  waitingDrawChoice = false;

  // Spawn player's draw disc AND AI's draw disc simultaneously on their líneas de saque
  const { x: px, z: pz } = getLaunchCoords('player', discRatio);
  const pMesh = createDiscMesh('player');
  pMesh.position.set(px, DISC_H / 2, pz);
  activeDisc = {
    x: px,
    z: pz,
    vx: 0,
    vz: 0,
    r: DISC_R,
    mass: 1,
    type: 'player',
    hitBy: 'player',
    mesh: pMesh,
  };

  const { x: aiStartX, z: aiStartZ } = getLaunchCoords('ai', (Math.random() - 0.5) * 1.1);
  const aMesh = createDiscMesh('ai');
  aMesh.position.set(aiStartX, DISC_H / 2, aiStartZ);
  discs.push({
    x: aiStartX,
    z: aiStartZ,
    vx: 0,
    vz: 0,
    r: DISC_R,
    mass: 1,
    type: 'ai',
    hitBy: 'ai',
    mesh: aMesh,
  });

  elTurn.textContent = 'Sorteo inicial';
  updateHUD('Sorteo: lanza tu ficha hacia el boliche a la vez que la IA para decidir quién empieza.');
}

function startRound(openingTeam = 'player') {
  if (aiTimeout) {
    clearTimeout(aiTimeout);
    aiTimeout = null;
  }
  clearDiscs();
  elDrawChoice.style.display = 'none';
  isDrawPhase = false;
  waitingDrawChoice = false;
  if (savedPlayerCam) {
    camTravelTarget = { ...savedPlayerCam };
    savedPlayerCam = null;
  }

  // Boliche in center
  const bMesh = createDiscMesh('boliche');
  discs.push({
    x: 0,
    z: 0,
    vx: 0,
    vz: 0,
    r: BOLICHE_R,
    mass: 1.8,
    type: 'boliche',
    hitBy: null,
    mesh: bMesh,
  });

  reserve = { player: 6, ai: 6 };
  turn = openingTeam;
  lastShooter = openingTeam;
  roundOver = false;
  isMoving = false;
  closestRingMesh.visible = false;

  spawnShooterDisc();
  updateHUD(
    turn === 'player'
      ? 'Tu turno: arrastra hacia atrás para apuntar y soltar el golpe.'
      : 'Turno de la IA...'
  );
}

function spawnShooterDisc() {
  if (roundOver) return;

  if (reserve[turn] <= 0) {
    const other = turn === 'player' ? 'ai' : 'player';
    if (reserve[other] <= 0) {
      finishRoundByScoring();
      return;
    }
    turn = other;
  }

  const { x, z } = turn === 'player' ? getLaunchCoords('player', discRatio) : getLaunchCoords('ai', 0);
  const mesh = createDiscMesh(turn);
  mesh.position.set(x, DISC_H / 2, z);

  activeDisc = {
    x,
    z,
    vx: 0,
    vz: 0,
    r: DISC_R,
    mass: 1,
    type: turn,
    hitBy: turn,
    mesh,
  };

  if (turn === 'ai') {
    aiTimeout = setTimeout(performAIShot, 750);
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
    d.x - d.r <= -PLAY_HALF ||
    d.x + d.r >= PLAY_HALF ||
    d.z - d.r <= -PLAY_HALF ||
    d.z + d.r >= PLAY_HALF
  );
}

function determineNextTurn() {
  if (reserve.player === 0 && reserve.ai === 0) {
    finishRoundByScoring();
    return;
  }
  if (reserve.player === 0) {
    turn = 'ai';
    spawnShooterDisc();
    updateHUD('Sin fichas: sigue lanzando la IA.');
    return;
  }
  if (reserve.ai === 0) {
    turn = 'player';
    spawnShooterDisc();
    updateHUD('La IA se quedó sin fichas: tu turno.');
    return;
  }

  const boliche = discs.find((d) => d.type === 'boliche');
  const pDiscs = discs.filter((d) => d.type === 'player');
  const aDiscs = discs.filter((d) => d.type === 'ai');

  const bestP = pDiscs.length ? Math.min(...pDiscs.map((d) => distToBoliche(d, boliche))) : Infinity;
  const bestA = aDiscs.length ? Math.min(...aDiscs.map((d) => distToBoliche(d, boliche))) : Infinity;

  if (Math.abs(bestP - bestA) < 0.03) {
    turn = lastShooter === 'player' ? 'ai' : 'player';
    spawnShooterDisc();
    updateHUD(`Empate de distancia: cambio de turno.`);
  } else if (bestP > bestA) {
    turn = 'player';
    spawnShooterDisc();
    updateHUD('Tu mejor ficha está más lejos: te toca lanzar.');
  } else {
    turn = 'ai';
    spawnShooterDisc();
    updateHUD('La IA está más lejos del boliche: lanza la IA.');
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

  const boliche = discs.find((d) => d.type === 'boliche');
  const pItems = discs
    .filter((d) => d.type === 'player')
    .map((disc) => ({ disc, dist: distToBoliche(disc, boliche) }))
    .sort((a, b) => a.dist - b.dist);
  const aItems = discs
    .filter((d) => d.type === 'ai')
    .map((disc) => ({ disc, dist: distToBoliche(disc, boliche) }))
    .sort((a, b) => a.dist - b.dist);

  const revealQueue = [];
  while (pItems.length && aItems.length && Math.abs(pItems[0].dist - aItems[0].dist) < 0.03) {
    const p = pItems.shift();
    const a = aItems.shift();
    revealQueue.push({ disc: p.disc, color: 0xff5b69, msg: 'Empate de distancia: ficha anulada.' });
    revealQueue.push({ disc: a.disc, color: 0xff5b69, msg: 'Empate de distancia: ficha anulada.' });
  }

  let finalMsg = 'Fin de ronda: empate (0 puntos).';
  let nextStarter = lastShooter;

  if (pItems.length && (!aItems.length || pItems[0].dist < aItems[0].dist)) {
    const rival = aItems.length ? aItems[0].dist : Infinity;
    const scoring = pItems.filter((item) => item.dist < rival);
    const pts = scoring.length;
    scoring.forEach((item, idx) => {
      revealQueue.push({
        disc: item.disc,
        color: 0x64d98a,
        msg: `${idx + 1}ª más cercana: Tú (+1) — Parcial: ${idx + 1}`,
      });
    });
    if (aItems.length) {
      revealQueue.push({
        disc: aItems[0].disc,
        color: 0xffd27d,
        msg: 'Ficha más cercana de la IA (límite de puntuación).',
      });
    }
    matchScore.player += pts;
    nextStarter = 'player';
    finalMsg = `¡Fin de ronda! Anotas ${pts} ${pts === 1 ? 'punto' : 'puntos'}.`;
  } else if (aItems.length && (!pItems.length || aItems[0].dist < pItems[0].dist)) {
    const rival = pItems.length ? pItems[0].dist : Infinity;
    const scoring = aItems.filter((item) => item.dist < rival);
    const pts = scoring.length;
    scoring.forEach((item, idx) => {
      revealQueue.push({
        disc: item.disc,
        color: 0x64d98a,
        msg: `${idx + 1}ª más cercana: IA (+1) — Parcial: ${idx + 1}`,
      });
    });
    if (pItems.length) {
      revealQueue.push({
        disc: pItems[0].disc,
        color: 0xffd27d,
        msg: 'Tu ficha más cercana (límite de puntuación).',
      });
    }
    matchScore.ai += pts;
    nextStarter = 'ai';
    finalMsg = `Fin de ronda: la IA anota ${pts} ${pts === 1 ? 'punto' : 'puntos'}.`;
  }

  if (matchScore.player >= 11 || matchScore.ai >= 11) {
    const winner = matchScore.player >= 11 ? '¡Has ganado la partida!' : 'La IA gana la partida.';
    finalMsg += ` ${winner}`;
  }

  elTurn.textContent = 'Recuento de puntos';
  elMsg.textContent = 'Midiendo distancias desde el boliche...';

  // Smooth camera traveling to an elevated, centered overview before revealing scoring discs
  savedPlayerCam = { yaw: camYaw, pitch: camPitch, zoom: camZoom };
  camTravelTarget = { yaw: 0, pitch: 1.24, zoom: 0.98 };

  function addHighlightRing(disc, color) {
    const ringGeo = new THREE.RingGeometry(DISC_R + 0.06, DISC_R + 0.13, 40);
    ringGeo.rotateX(-Math.PI / 2);
    const ring = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9 })
    );
    ring.position.set(disc.x, 0.015, disc.z);
    scene.add(ring);
    revealMeshes.push(ring);

    const rad = Math.hypot(disc.x - boliche.x, disc.z - boliche.z);
    const bRingGeo = new THREE.RingGeometry(Math.max(0.05, rad - 0.025), rad + 0.025, 64);
    bRingGeo.rotateX(-Math.PI / 2);
    const bRing = new THREE.Mesh(
      bRingGeo,
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.35 })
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
      elMsg.textContent = next.msg;
      revealTimer = setTimeout(stepReveal, 800);
    } else {
      elTurn.textContent = 'Ronda terminada';
      updateHUD(finalMsg);
      if (matchScore.player < 11 && matchScore.ai < 11) {
        aiTimeout = setTimeout(() => startRound(nextStarter), 2400);
      }
    }
  }

  revealTimer = setTimeout(stepReveal, 1000);
}

function performAIShot() {
  if (roundOver || turn !== 'ai' || !activeDisc) return;

  const boliche = discs.find((d) => d.type === 'boliche');
  const pDiscs = discs.filter((d) => d.type === 'player');
  const closestPlayer = pDiscs.length
    ? pDiscs.reduce((best, d) => (distToBoliche(d, boliche) < distToBoliche(best, boliche) ? d : best))
    : null;

  const { x: startX, z: startZ } = getLaunchCoords('ai', (Math.random() - 0.5) * 1.2);
  activeDisc.x = startX;
  activeDisc.z = startZ;
  activeDisc.mesh.position.x = startX;
  activeDisc.mesh.position.z = startZ;

  let targetX = boliche.x + (Math.random() - 0.5) * 0.55;
  let targetZ = boliche.z + (Math.random() - 0.5) * 0.55;
  let speedScale = 1.0;

  // If player has a disc very close, sometimes try a knock-out shot
  if (closestPlayer && distToBoliche(closestPlayer, boliche) < 0.7 && Math.random() < 0.45) {
    targetX = closestPlayer.x + (Math.random() - 0.5) * 0.28;
    targetZ = closestPlayer.z + (Math.random() - 0.5) * 0.28;
    speedScale = 1.18;
  }

  const dx = targetX - activeDisc.x;
  const dz = targetZ - activeDisc.z;
  const dist = Math.hypot(dx, dz);
  // Required initial speed to travel `dist` with FRICTION: v0 ≈ dist * (1 - FRICTION)
  const v0 = dist * (1 - FRICTION) * speedScale;

  activeDisc.vx = (dx / dist) * v0;
  activeDisc.vz = (dz / dist) * v0;
  reserve.ai -= 1;
  lastShooter = 'ai';
  discs.push(activeDisc);
  activeDisc = null;
  isMoving = true;
  updateHUD('La IA lanza...');
}

function resolveDraw() {
  const boliche = discs.find((d) => d.type === 'boliche');
  const pDisc = discs.find((d) => d.type === 'player');
  const aDisc = discs.find((d) => d.type === 'ai');

  const pOut = !pDisc || isOutsideSaque(pDisc);
  const aOut = !aDisc || isOutsideSaque(aDisc);
  const pDist = pOut ? Infinity : distToBoliche(pDisc, boliche);
  const aDist = aOut ? Infinity : distToBoliche(aDisc, boliche);

  if (Math.abs(pDist - aDist) < 0.04 || (pOut && aOut)) {
    updateHUD('Empate en el sorteo: ¡repetimos el lanzamiento!');
    aiTimeout = setTimeout(startDraw, 1500);
    return;
  }

  if (pDist < aDist) {
    waitingDrawChoice = true;
    elTurn.textContent = 'Ganaste el sorteo';
    elDrawChoice.style.display = 'flex';
    updateHUD('¡Quedaste más cerca! Elige quién realiza el primer lanzamiento (las fichas se recuperan).');
  } else {
    // AI won the draw and habitually cedes the first throw to the opponent
    const aiCedes = Math.random() < 0.85;
    const starter = aiCedes ? 'player' : 'ai';
    elTurn.textContent = 'Sorteo para la IA';
    updateHUD(
      aiCedes
        ? 'La IA quedó más cerca y te cede el primer lanzamiento. Recuperando fichas...'
        : 'La IA quedó más cerca y decide empezar lanzando. Recuperando fichas...'
    );
    aiTimeout = setTimeout(() => startRound(starter), 2000);
  }
}

function resolveOutOfBounds() {
  if (isDrawPhase) {
    isDrawPhase = false;
    shotFallenDiscs = [];
    resolveDraw();
    return;
  }
  const bolicheOnTable = discs.find((d) => d.type === 'boliche');
  const bolicheFell = shotFallenDiscs.find((d) => d.type === 'boliche');
  if (bolicheFell || (bolicheOnTable && isOutsideSaque(bolicheOnTable))) {
    roundOver = true;
    if (bolicheOnTable) {
      discs = discs.filter((d) => d !== bolicheOnTable);
      spawnFallingDisc(bolicheOnTable, false);
    }
    shotFallenDiscs = [];
    const winner = lastShooter === 'player' ? 'ai' : 'player';
    matchScore[winner] += 5;
    elTurn.textContent = 'Boliche fuera';
    updateHUD(
      winner === 'player'
        ? '¡La IA sacó el boliche! Te anotas 5 puntos.'
        : '¡Sacaste el boliche! La IA se anota 5 puntos.'
    );
    if (matchScore.player < 11 && matchScore.ai < 11) {
      aiTimeout = setTimeout(() => startRound(winner), 2800);
    }
    return;
  }

  const kept = [];
  let note = '';
  const allOut = [...shotFallenDiscs];
  shotFallenDiscs = [];

  for (const d of discs) {
    if (d.type !== 'boliche' && isOutsideSaque(d)) {
      spawnFallingDisc(d, false);
      allOut.push(d);
    } else {
      kept.push(d);
    }
  }
  discs = kept;

  for (const d of allOut) {
    if (d.type === 'boliche') continue;
    if (d.hitBy && d.hitBy !== d.type) {
      reserve[d.type] += 1;
      note =
        d.type === 'player'
          ? 'Tu ficha salió por impacto rival: ¡recuperada! '
          : 'Ficha de la IA expulsada: la recupera. ';
    } else {
      note =
        d.type === 'player'
          ? 'Tu ficha salió por error propio: eliminada. '
          : 'La IA se pasó de fuerza: ficha eliminada. ';
    }
  }

  determineNextTurn();
  if (note && !roundOver) {
    elMsg.textContent = note + elMsg.textContent;
  }
}

function stepPhysics() {
  if (!isMoving) return;
  const SUBSTEPS = 8;
  const dt = 1 / SUBSTEPS;
  const subFriction = Math.pow(FRICTION, dt);
  let anyMoving = false;

  for (let s = 0; s < SUBSTEPS; s++) {
    const stillOnTable = [];
    for (const d of discs) {
      d.x += d.vx * dt;
      d.z += d.vz * dt;
      d.vx *= subFriction;
      d.vz *= subFriction;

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

      // Immediately tumble off the table edge keeping actual velocity & direction
      const offEdge = isRoundTable
        ? Math.hypot(d.x, d.z) > HALF
        : Math.abs(d.x) > HALF || Math.abs(d.z) > HALF;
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
            a.hitBy = lastShooter;
            b.hitBy = lastShooter;
          }
        }
      }
    }

    // Bounce off the coffee glass + saucer obstacle (without penalty)
    if (obstacleEnabled) {
      for (const d of discs) {
        const dx = d.x - obstaclePos.x;
        const dz = d.z - obstaclePos.z;
        const dist = Math.hypot(dx, dz);
        const minDist = d.r + OBSTACLE_R;
        if (dist > 0 && dist < minDist) {
          const nx = dx / dist;
          const nz = dz / dist;
          d.x = obstaclePos.x + nx * minDist;
          d.z = obstaclePos.z + nz * minDist;
          const vn = d.vx * nx + d.vz * nz;
          if (vn < 0) {
            const restitution = 0.72;
            d.vx -= (1 + restitution) * vn * nx;
            d.vz -= (1 + restitution) * vn * nz;
          }
        }
      }
    }
  }

  for (const d of discs) {
    const baseY = d.type === 'boliche' ? BOLICHE_H / 2 : DISC_H / 2;
    if (Math.hypot(d.vx, d.vz) < MIN_SPEED) {
      d.vx = 0;
      d.vz = 0;
      d.mesh.position.y = baseY;
    } else {
      anyMoving = true;
      d.mesh.position.y = baseY + (d.hop || 0);
    }
    d.mesh.position.x = d.x;
    d.mesh.position.z = d.z;
  }

  if (!anyMoving && fallingDiscs.length === 0) {
    isMoving = false;
    resolveOutOfBounds();
  }
}

function updateClosestIndicator() {
  const boliche = discs.find((d) => d.type === 'boliche');
  const played = discs.filter((d) => d.type !== 'boliche');
  if (!boliche || !played.length || isMoving) {
    closestRingMesh.visible = false;
    return;
  }
  const best = played.reduce((minD, d) =>
    distToBoliche(d, boliche) < distToBoliche(minD, boliche) ? d : minD
  );
  closestRingMesh.position.x = best.x;
  closestRingMesh.position.z = best.z;
  closestRingMesh.visible = true;
}

function renderDiscPips(container, team) {
  const left = reserve[team];
  const activeCount = activeDisc && activeDisc.type === team && !isDrawPhase ? 1 : 0;
  const onTable = isDrawPhase ? 0 : discs.filter((d) => d.type === team).length + activeCount;
  const eliminated = isDrawPhase ? 0 : Math.max(0, 6 - left - onTable);

  const reserveCls = team === 'player' ? 'pip-reserve-player' : 'pip-reserve-ai';
  let html = '';
  for (let i = 0; i < left; i++) html += `<span class="pip ${reserveCls}" title="En reserva"></span>`;
  for (let i = 0; i < onTable; i++) html += '<span class="pip pip-table" title="En mesa"></span>';
  for (let i = 0; i < eliminated; i++) html += '<span class="pip pip-elim" title="Eliminada"></span>';
  container.innerHTML = html;
}

function updateHUD(msg) {
  elScorePlayer.textContent = matchScore.player;
  elScoreAI.textContent = matchScore.ai;
  renderDiscPips(elPipsPlayer, 'player');
  renderDiscPips(elPipsAI, 'ai');
  if (!roundOver && !isDrawPhase && !waitingDrawChoice) {
    elTurn.textContent = turn === 'player' ? 'Tu turno (Claras)' : 'Turno: IA (Oscuras)';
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
    -(clientY / window.innerHeight) * 2 + 1
  );
  raycaster.setFromCamera(ndc, camera);
  const hit = new THREE.Vector3();
  const ok = raycaster.ray.intersectPlane(groundPlane, hit);
  return ok ? hit : null;
}

const activePointers = new Map();
let dragMode = null; // 'disc-pending' | 'aim' | 'slide' | 'orbit' | 'pinch' | null
let dragStartPx = null;
let dragCurrPx = null;
let slideOffset = 0;
let holdTimer = null;
let orbitStart = null;
let pinchStartDist = 0;
let pinchStartZoom = 1;
let lastAimVec = { dx: 0, dz: 0, power: 0 };

function computeAimFromScreenDrag() {
  if (!dragStartPx || !dragCurrPx) return { dx: 0, dz: 0, power: 0 };
  const rawDx = dragStartPx.x - dragCurrPx.x;
  const rawDy = dragStartPx.y - dragCurrPx.y;
  const pullPx = Math.hypot(rawDx, rawDy);
  const maxPullPx = Math.min(200, window.innerHeight * 0.28);

  if (pullPx < 10) return { dx: 0, dz: 0, power: 0 };

  const cosA = Math.cos(camYaw);
  const sinA = Math.sin(camYaw);
  const worldDx = rawDx * cosA + rawDy * sinA;
  const worldDz = -rawDx * sinA + rawDy * cosA;
  const len = Math.hypot(worldDx, worldDz) || 1;
  const ratio = Math.min(1, pullPx / maxPullPx);

  const MAX_POWER = 1.48;

  return {
    dx: worldDx / len,
    dz: worldDz / len,
    power: ratio * MAX_POWER,
    ratio,
  };
}

function setDiscLateralX(worldX) {
  if (!activeDisc) return;
  const limit = isRoundTable ? Math.sin(0.78) * PLAY_HALF : PLAY_HALF - DISC_R - 0.25;
  const clamped = Math.max(-limit, Math.min(limit, worldX));
  discRatio = clamped / limit;
  const coords = getLaunchCoords('player', discRatio);
  activeDisc.x = coords.x;
  activeDisc.z = coords.z;
  activeDisc.mesh.position.x = coords.x;
  activeDisc.mesh.position.z = coords.z;
}

renderer.domElement.addEventListener('pointerdown', (e) => {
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
    dragMode = 'pinch';
    aimGroup.visible = false;
    return;
  }

  const canPlay = !roundOver && !isMoving && !waitingDrawChoice && turn === 'player' && activeDisc;

  if (canPlay) {
    const ndc = new THREE.Vector2(
      (e.clientX / window.innerWidth) * 2 - 1,
      -(e.clientY / window.innerHeight) * 2 + 1
    );
    raycaster.setFromCamera(ndc, camera);

    // Direct hit on the player's ready disc
    const discHits = raycaster.intersectObject(activeDisc.mesh, false);
    const hit = screenToTable(e.clientX, e.clientY);
    const discDist = hit ? Math.hypot(hit.x - activeDisc.x, hit.z - activeDisc.z) : Infinity;
    if (discHits.length > 0 || discDist <= DISC_R * 1.35) {
      dragMode = 'disc-pending';
      dragStartPx = { x: e.clientX, y: e.clientY };
      dragCurrPx = { x: e.clientX, y: e.clientY };
      slideOffset = hit ? activeDisc.x - hit.x : 0;
      lastAimVec = { dx: 0, dz: 0, power: 0 };
      if (holdTimer) clearTimeout(holdTimer);
      holdTimer = setTimeout(() => {
        holdTimer = null;
        if (dragMode === 'disc-pending' && activeDisc) {
          dragMode = 'slide';
          elMsg.textContent = 'Modo mover ficha: desliza lateralmente y suelta.';
        }
      }, 950);
      return;
    }
  }

  // Otherwise: orbit the 3D camera
  camTravelTarget = null;
  dragMode = 'orbit';
  orbitStart = { x: e.clientX, y: e.clientY, yaw: camYaw, pitch: camPitch };
});

renderer.domElement.addEventListener('pointermove', (e) => {
  if (!activePointers.has(e.pointerId)) return;
  activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

  if (dragMode === 'pinch' && activePointers.size >= 2) {
    const pts = Array.from(activePointers.values());
    const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    if (pinchStartDist > 10) {
      camZoom = Math.max(0.55, Math.min(1.6, pinchStartZoom * (pinchStartDist / dist)));
    }
    return;
  }

  if (dragMode === 'disc-pending' && activeDisc) {
    const dx = e.clientX - dragStartPx.x;
    const dy = e.clientY - dragStartPx.y;
    if (Math.hypot(dx, dy) >= 8) {
      if (holdTimer) {
        clearTimeout(holdTimer);
        holdTimer = null;
      }
      // Predominantly horizontal along the edge => slide position; pulling back => aim & shoot
      if (Math.abs(dx) > Math.abs(dy) * 1.4) {
        dragMode = 'slide';
      } else {
        dragMode = 'aim';
      }
    } else {
      return;
    }
  }

  if (dragMode === 'aim' && activeDisc) {
    dragCurrPx = { x: e.clientX, y: e.clientY };
    lastAimVec = computeAimFromScreenDrag();

    if (lastAimVec.power > 0.02) {
      const len = 0.65 + lastAimVec.ratio * 4.2;
      aimGroup.visible = true;
      aimGroup.position.set(activeDisc.x, 0.02, activeDisc.z);
      aimGroup.rotation.y = Math.atan2(-lastAimVec.dx, -lastAimVec.dz);

      // Hue shifts smoothly from green (0.30, soft) -> amber (0.12, medium) -> red (0.0, max power)
      const hue = 0.3 * (1 - lastAimVec.ratio);
      const step = 0.38;
      let lastVisibleDist = 0.45;
      const visibleDashes = [];

      aimDashes.forEach((item, i) => {
        const dist = 0.45 + i * step;
        const show = dist <= len;
        item.mesh.visible = show;
        if (show) {
          item.mesh.position.set(0, 0, -dist);
          item.mat.color.setHSL(hue, 0.82, 0.44);
          visibleDashes.push(item);
          lastVisibleDist = dist;
        }
      });

      const count = visibleDashes.length;
      visibleDashes.forEach((item, idx) => {
        // Fade out gently toward the tip so the exact end stays subtle
        const fade = count > 1 ? 1 - idx / (count + 0.6) : 0.85;
        item.mat.opacity = Math.max(0.16, fade * 0.88);
      });

      aimTip.position.set(0, 0, -(lastVisibleDist + 0.28));
      aimTipMat.color.setHSL(hue, 0.82, 0.44);
      aimTipMat.opacity = 0.28;
    } else {
      aimGroup.visible = false;
    }
  } else if (dragMode === 'slide' && activeDisc) {
    const hit = screenToTable(e.clientX, e.clientY);
    if (hit) setDiscLateralX(hit.x + slideOffset);
  } else if (dragMode === 'orbit' && orbitStart) {
    const dx = e.clientX - orbitStart.x;
    const dy = e.clientY - orbitStart.y;
    camYaw = Math.max(-0.95, Math.min(0.95, orbitStart.yaw - dx * 0.0065));
    camPitch = Math.max(0.26, Math.min(0.92, orbitStart.pitch + dy * 0.0055));
  }
});

function endPointer(e) {
  activePointers.delete(e.pointerId);
  if (holdTimer) {
    clearTimeout(holdTimer);
    holdTimer = null;
  }

  if (dragMode === 'aim' && activeDisc) {
    aimGroup.visible = false;
    if (lastAimVec.power > 0.05) {
      activeDisc.vx = lastAimVec.dx * lastAimVec.power;
      activeDisc.vz = lastAimVec.dz * lastAimVec.power;
      lastShooter = 'player';
      discs.push(activeDisc);
      activeDisc = null;

      if (isDrawPhase) {
        const aiDraw = discs.find((d) => d.type === 'ai');
        const boliche = discs.find((d) => d.type === 'boliche');
        if (aiDraw && boliche) {
          const tx = boliche.x + (Math.random() - 0.5) * 0.7;
          const tz = boliche.z + (Math.random() - 0.5) * 0.7;
          const dx = tx - aiDraw.x;
          const dz = tz - aiDraw.z;
          const dist = Math.hypot(dx, dz);
          const v0 = dist * (1 - FRICTION);
          aiDraw.vx = (dx / dist) * v0;
          aiDraw.vz = (dz / dist) * v0;
        }
        isMoving = true;
        updateHUD('¡Lanzamiento simultáneo del sorteo!');
      } else {
        reserve.player -= 1;
        isMoving = true;
        updateHUD('Lanzamiento...');
      }
    }
  }

  if (activePointers.size === 0) {
    dragMode = null;
    orbitStart = null;
  }
}

renderer.domElement.addEventListener('pointerup', endPointer);
renderer.domElement.addEventListener('pointercancel', endPointer);

renderer.domElement.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    camZoom = Math.max(0.55, Math.min(1.6, camZoom + e.deltaY * 0.0008));
  },
  { passive: false }
);

window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = true;
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = true;
});
window.addEventListener('keyup', (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
});

btnRestartMatch.addEventListener('click', startMatch);

btnObstacle.addEventListener('click', () => {
  obstacleEnabled = !obstacleEnabled;
  coffeeGroup.visible = obstacleEnabled;
  btnObstacle.textContent = obstacleEnabled ? '☕ Café: Sí' : '☕ Café: No';
});

btnBarMenu.addEventListener('click', (e) => {
  e.stopPropagation();
  const isOpen = barDropdown.classList.toggle('open');
  btnBarMenu.setAttribute('aria-expanded', String(isOpen));
});

let pendingBarStyle = null;

function isMatchInProgress() {
  if (matchScore.player > 0 || matchScore.ai > 0) return true;
  if (reserve.player < 6 || reserve.ai < 6) return true;
  if (!isDrawPhase && !roundOver) return true;
  // In draw phase, check if a throw is already moving or finished
  const pDraw = discs.find((d) => d.type === 'player');
  if (isDrawPhase && (isMoving || pDraw)) return true;
  return false;
}

function applyBarSelection(style) {
  document.querySelectorAll('[data-bar]').forEach((b) => {
    b.classList.toggle('active', b.dataset.bar === style);
  });
  setBarStyle(style);
  startMatch();
}

document.querySelectorAll('[data-bar]').forEach((opt) => {
  opt.addEventListener('click', () => {
    const nextStyle = opt.dataset.bar;
    barDropdown.classList.remove('open');
    btnBarMenu.setAttribute('aria-expanded', 'false');
    if (nextStyle === currentBar) return;

    if (isMatchInProgress()) {
      pendingBarStyle = nextStyle;
      confirmBarModal.classList.add('open');
    } else {
      applyBarSelection(nextStyle);
    }
  });
});

btnBarCancel.addEventListener('click', () => {
  pendingBarStyle = null;
  confirmBarModal.classList.remove('open');
});

btnBarConfirm.addEventListener('click', () => {
  const style = pendingBarStyle;
  pendingBarStyle = null;
  confirmBarModal.classList.remove('open');
  if (style) applyBarSelection(style);
});

window.addEventListener('pointerdown', (e) => {
  if (!e.target.closest('.bar-menu-wrap')) {
    barDropdown.classList.remove('open');
    btnBarMenu.setAttribute('aria-expanded', 'false');
  }
});

btnChooseAI.addEventListener('click', () => {
  if (!waitingDrawChoice) return;
  startRound('ai');
});

btnChoosePlayer.addEventListener('click', () => {
  if (!waitingDrawChoice) return;
  startRound('player');
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

/* =========================================================
   MAIN LOOP
   ========================================================= */
function animate() {
  requestAnimationFrame(animate);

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

  // Smoothly lift activeDisc while sliding laterally, and drop it back down when released
  if (activeDisc && !isMoving) {
    const targetY = dragMode === 'slide' ? DISC_H / 2 + 0.18 : DISC_H / 2;
    activeDisc.mesh.position.y += (targetY - activeDisc.mesh.position.y) * 0.25;
  }

  // Orbiting 3D camera with zoom & pitch, smoothly tracking falling discs when any fly off the table
  const sizeScale = TABLE_SIZE / 10;
  const aspectFactor = camera.aspect < 1 ? 1.12 / Math.max(0.5, camera.aspect) : 1.0;
  const baseDist = 11.6 * sizeScale * aspectFactor * camZoom;
  const horizDist = Math.cos(camPitch) * baseDist;
  const camY = Math.sin(camPitch) * baseDist;
  camera.position.set(Math.sin(camYaw) * horizDist, camY, Math.cos(camYaw) * horizDist);

  const activeFalling = fallingDiscs.filter((f) => !f.settled && f.trackCamera);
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
  camera.lookAt(camLookCurrent);

  stepPhysics();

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
  renderer.render(scene, camera);
}

startMatch();
animate();
