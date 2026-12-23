// Shared animated rival portraits (used by play3d.js and preview-personajes.html)
function mouthSVG(cx, cy, { rx = 5.4, ry = 3.0, fill = '#231815', halo = '', lip = '', restLine = true, underBeardSkin = '', soulPatchColor = '', soulPatchOpacity = 1 } = {}) {
  const w = rx * 1.15;
  const haloAttr = halo ? `stroke="${halo}" stroke-width="3.2" paint-order="stroke"` : '';
  const lipShapePath = lip
    ? `<path d="M${cx - w * 1.05} ${cy - 0.3} Q${cx - w * 0.45} ${cy - 2.6} ${cx} ${cy - 1.3} Q${cx + w * 0.45} ${cy - 2.6} ${cx + w * 1.05} ${cy - 0.3} Q${cx + w * 0.45} ${cy + 3.2} ${cx} ${cy + 3.2} Q${cx - w * 0.45} ${cy + 3.2} ${cx - w * 1.05} ${cy - 0.3} Z" fill="${lip}"/>`
    : '';
  const talkContent = lip
    ? `<g class="speaker-mouth">
         ${lipShapePath}
         <ellipse cx="${cx}" cy="${cy + 0.2}" rx="${rx}" ry="${ry}" fill="${fill}"/>
       </g>`
    : `<ellipse class="speaker-mouth" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" ${haloAttr}/>`;

  const lipStroke = (d, extraWidth = 0) =>
    lip ? `<path d="${d}" fill="none" stroke="${lip}" stroke-width="${4.2 + extraWidth}" stroke-linecap="round" stroke-linejoin="round"/>` : '';
  const haloStroke = (d) =>
    halo ? `<path d="${d}" fill="none" stroke="${halo}" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>` : '';

  const restPath = `M${cx - w * 0.9} ${cy} L${cx + w * 0.9} ${cy}`;
  const smilePath = `M${cx - w} ${cy - 0.6} Q${cx} ${cy + 5.0} ${cx + w} ${cy - 0.6}`;
  const frownPath = `M${cx - w * 0.9} ${cy + 2.2} Q${cx} ${cy - 2.8} ${cx + w * 0.9} ${cy + 2.2}`;
  const smirkPath = `M${cx - w * 0.85} ${cy + 0.8} Q${cx + 0.8} ${cy + 1.8} ${cx + w} ${cy - 2.0}`;
  const tensePath = `M${cx - w} ${cy} Q${cx - w * 0.5} ${cy - 1.4} ${cx} ${cy} Q${cx + w * 0.5} ${cy + 1.4} ${cx + w} ${cy}`;

  const uw = rx + 0.8;
  const uh = Number((uw * 0.62).toFixed(2));
  const underArcPath = `M${cx - uw} ${cy + 0.4} A${uw} ${uh} 0 0 0 ${cx + uw} ${cy + 0.4} Z`;
  const underClipId = `under-lip-${String(cx).replace('.', '_')}-${String(cy).replace('.', '_')}-${Math.round(uw * 10)}`;
  const underSkinArc = underBeardSkin
    ? `<defs><clipPath id="${underClipId}"><path class="mouth-under-skin" d="${underArcPath}"/></clipPath></defs><path class="mouth-under-skin" d="${underArcPath}" fill="${underBeardSkin}"/>`
    : '';
  const soulPatchSvg =
    underBeardSkin && soulPatchColor
      ? `<g clip-path="url(#${underClipId})"><polygon class="mouth-soul-patch" points="${cx - 3.8},${cy + 0.8} ${cx + 3.8},${cy + 0.8} ${cx},${(cy + 2.5 + uh * 1.4).toFixed(2)}" fill="${soulPatchColor}" opacity="${soulPatchOpacity}"/></g>`
      : '';

  return `<g class="speaker-mouth-wrap">
    ${underSkinArc}
    ${soulPatchSvg}
    <g class="mouth-shape mouth-talk">${talkContent}</g>
    ${restLine ? `<g class="mouth-shape mouth-rest">${haloStroke(restPath)}${lip ? lipShapePath : ''}<path d="${restPath}" fill="none" stroke="${fill}" stroke-width="${lip ? 1.7 : 2.1}" stroke-linecap="round"/></g>` : ''}
    <g class="mouth-shape mouth-smile">
      ${haloStroke(smilePath)}
      ${lipStroke(smilePath)}
      <path d="${smilePath}" fill="none" stroke="${fill}" stroke-width="2.1" stroke-linecap="round"/>
    </g>
    <g class="mouth-shape mouth-frown">
      ${haloStroke(frownPath)}
      ${lipStroke(frownPath)}
      <path d="${frownPath}" fill="none" stroke="${fill}" stroke-width="2.0" stroke-linecap="round"/>
    </g>
    <g class="mouth-shape mouth-smirk">
      ${haloStroke(smirkPath)}
      ${lipStroke(smirkPath)}
      <path d="${smirkPath}" fill="none" stroke="${fill}" stroke-width="2.0" stroke-linecap="round"/>
    </g>
    <g class="mouth-shape mouth-o">
      ${halo ? `<ellipse cx="${cx}" cy="${cy + 0.3}" rx="4.6" ry="5.3" fill="${halo}"/>` : ''}
      ${lip ? `<ellipse cx="${cx}" cy="${cy + 0.3}" rx="4.8" ry="5.5" fill="${lip}"/>` : ''}
      <ellipse cx="${cx}" cy="${cy + 0.3}" rx="2.6" ry="3.4" fill="${fill}"/>
    </g>
    <g class="mouth-shape mouth-tense">
      ${haloStroke(tensePath)}
      ${lipStroke(tensePath)}
      <path d="${tensePath}" fill="none" stroke="${fill}" stroke-width="1.9" stroke-linecap="round"/>
    </g>
  </g>`;
}

const RIVAL_OVERRIDES_KEY = 'petanca3d_rival_overrides_v1';

export function loadAllRivalOverrides() {
  try {
    const raw = JSON.parse(localStorage.getItem(RIVAL_OVERRIDES_KEY) || '{}');
    return raw && typeof raw === 'object' ? raw : {};
  } catch {
    return {};
  }
}

export function getRivalOverrides(barId) {
  const all = loadAllRivalOverrides();
  return all[barId] || {};
}

export function setRivalOverrides(barId, patch) {
  if (!barId) return;
  const all = loadAllRivalOverrides();
  all[barId] = { ...(all[barId] || {}), ...patch };
  try {
    localStorage.setItem(RIVAL_OVERRIDES_KEY, JSON.stringify(all));
  } catch {}
}

export function resetRivalOverrides(barId) {
  if (!barId) return;
  const all = loadAllRivalOverrides();
  delete all[barId];
  try {
    localStorage.setItem(RIVAL_OVERRIDES_KEY, JSON.stringify(all));
  } catch {}
}

export function renderShirtSVG(shirtStyle = 'tshirt', shirt = '#2f7d5b', skin = '#e8bc96') {
  if (shirtStyle === 'polo') {
    return `<path d="M14 98 Q22 76 50 76 Q78 76 86 98 Z" fill="${shirt}"/><path d="M37 76 L50 86 L63 76 L59 74 L50 81 L41 74 Z" fill="rgba(255,255,255,0.22)"/><line x1="50" y1="84" x2="50" y2="95" stroke="rgba(0,0,0,0.28)" stroke-width="1.6"/>`;
  }
  if (shirtStyle === 'shirt') {
    return `<path d="M14 98 Q22 76 50 76 Q78 76 86 98 Z" fill="${shirt}"/><path d="M40 76 L50 93 L60 76 Z" fill="${skin}"/><path d="M36 76 L46 88 L41 75 Z" fill="rgba(255,255,255,0.28)"/><path d="M64 76 L54 88 L59 75 Z" fill="rgba(255,255,255,0.28)"/>`;
  }
  if (shirtStyle === 'striped') {
    return `<path d="M14 98 Q22 76 50 76 Q78 76 86 98 Z" fill="${shirt}"/><path d="M23 84 H77 M19 90 H81 M17 96 H83" stroke="rgba(255,255,255,0.55)" stroke-width="2.4"/>`;
  }
  if (shirtStyle === 'hoodie') {
    return `<path d="M13 98 Q21 74 50 74 Q79 74 87 98 Z" fill="${shirt}"/><path d="M34 76 Q50 87 66 76 Q62 84 50 85 Q38 84 34 76 Z" fill="rgba(0,0,0,0.24)"/><line x1="45" y1="84" x2="44" y2="94" stroke="#f3efe6" stroke-width="1.5" stroke-linecap="round"/><line x1="55" y1="84" x2="56" y2="94" stroke="#f3efe6" stroke-width="1.5" stroke-linecap="round"/>`;
  }
  if (shirtStyle === 'vneck') {
    return `<path d="M14 98 Q22 76 50 76 Q78 76 86 98 Z" fill="${shirt}"/><path d="M40 76 L50 89 L60 76 Z" fill="${skin}"/>`;
  }
  return `<path d="M14 98 Q22 76 50 76 Q78 76 86 98 Z" fill="${shirt}"/>`;
}

const DEFAULT_RIVAL_BG = {
  girasol: '#2a4236',
  raco: '#203a43',
  bendito: '#3d2434',
  noupinet: '#4b3b24',
  cafealba: '#2f3542',
  playasangabriel: '#1c4b57',
};

function finalizeRivalPortraitSVG(svg, barId, skin = '#e8bc96') {
  const ov = getRivalOverrides(barId);
  let out = svg;
  const bg = ov.bgColor || DEFAULT_RIVAL_BG[barId];
  if (bg) {
    out = out.replace('<svg ', `<svg style="background:${bg};" `);
  }
  if (ov.shirt || ov.shirtStyle) {
    const customShirt = renderShirtSVG(
      ov.shirtStyle || 'tshirt',
      ov.shirt || '#2f7d5b',
      skin,
    );
    out = out.replace(
      /<!-- RIVAL_SHIRT_START -->[\s\S]*?<!-- RIVAL_SHIRT_END -->/,
      customShirt,
    );
  }
  return out;
}

const NICO_PROFILE = {
  faceShape: 'nico_oval',
  skin: '#e8bc96',
  hairStyle: 'nico_hair',
  hairColor: '#1d1a19',
  browType: 'nico_brows',
  browColor: '#241e1a',
  browWidth: 3.8,
  eyeType: 'normal',
  eyeColor: '#1b1816',
  eyeScale: 1.05,
  earType: 'detailed',
  noseType: 'nico_nose',
  mouthType: 'dark_halo',
  mouthY: 1,
  beardBase: 'nico_beard',
  facialAccent: 'nico_goatee',
  facialHairColor: '#35302d',
  glasses: 'square',
  shirtStyle: 'hoodie',
  shirt: '#a82c36',
  bgColor: '#2a4236',
};

const GUILLE_PROFILE = {
  faceShape: 'square',
  skin: '#e8bc96',
  hairStyle: 'half_bald',
  hairColor: '#2c221e',
  hatType: 'none',
  hatColor: '#2b598a',
  shirtStyle: 'striped',
  shirt: '#3a4b5c',
  bgColor: '#203a43',
  eyeType: 'normal',
  eyeColor: '#5c3b28',
  eyeScale: 1,
  eyeGap: 0,
  browType: 'thick',
  browColor: '#2c221e',
  browScale: 1,
  browWidth: 2.6,
  browGap: 0,
  noseType: 'soft',
  noseScale: 1,
  noseY: 0,
  earType: 'earrings',
  earScale: 1,
  earY: 0,
  mouthType: 'dark_halo',
  mouthScale: 1,
  mouthY: 0,
  lipColor: '#c85b5a',
  expression: 'pensativo',
  glasses: 'round',
  glassesY: 1,
  beardBase: 'stubble',
  facialAccent: 'mustache',
  facialHairColor: '#2c221e',
  detail: 'none',
};

const LORENA_PROFILE = {
  faceShape: 'oval',
  skin: '#ebb896',
  hairStyle: 'lorena_blonde',
  hairColor: '#e0b95b',
  hatType: 'none',
  shirtStyle: 'vneck',
  shirt: '#8c2f3f',
  bgColor: '#3d2434',
  eyeType: 'almond',
  eyeColor: '#2d6a4f',
  eyeScale: 1.08,
  eyeGap: 0,
  browType: 'arched',
  browColor: '#8c693a',
  browScale: 1,
  browWidth: 2.3,
  browGap: 0,
  noseType: 'soft',
  noseScale: 1,
  noseY: 0,
  earType: 'earrings',
  earScale: 1,
  earY: 0,
  mouthType: 'rosy',
  mouthScale: 1,
  mouthY: 0,
  lipColor: '#b8324a',
  expression: 'reposo',
  glasses: 'none',
  beardBase: 'none',
  facialAccent: 'none',
  detail: 'blush',
};

const LEGACY_BAR_TO_CHAR = {
  girasol: 'curtis',
  elllaut: 'nico',
  raco: 'guille',
  bendito: 'valeria',
  noupinet: 'sercongo',
  cafealba: 'lorena',
  poriol: 'maribel',
  playasangabriel: 'kai',
};

export function portraitSVG(size = 92, barId = 'nico') {
  const charId = LEGACY_BAR_TO_CHAR[barId] || barId;
  const legacyKey =
    Object.keys(LEGACY_BAR_TO_CHAR).find((k) => LEGACY_BAR_TO_CHAR[k] === charId) || barId;
  if (charId === 'maribel') {
    // Maribel "La Tejedora": wavy golden-blonde bob with silver roots, red cat-eye sunglasses, charcoal V-neck with crochet brooches
    return finalizeRivalPortraitSVG(`<svg viewBox="0 0 100 100" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
      <!-- Wavy bob hair back volume -->
      <path d="M22 36 C16 26 24 12 50 11 C76 12 85 26 80 41 C85 50 84 61 76 66 C72 69 67 68 65 64 L35 64 C32 69 25 69 21 64 C16 58 17 46 22 36 Z" fill="#c28e48"/>
      <!-- Neck & charcoal V-neck shirt -->
      <path d="M40 67 L60 67 L63 86 L37 86 Z" fill="#e6b695"/>
      <!-- RIVAL_SHIRT_START -->
      <path d="M8 98 Q18 75 39 74 L50 89 L61 74 Q82 75 92 98 Z" fill="#35383d"/>
      <path d="M39 74 L50 89 L61 74 L57 74 L50 84 L43 74 Z" fill="#282b30"/>
      <!-- Crochet brooches on shirt -->
      <g>
        <path d="M68 85 Q73 79 77 84 Q83 84 80 89 Q83 94 76 93 Q71 96 69 90 Z" fill="#2e7348"/>
        <circle cx="73" cy="88" r="2.2" fill="#e03030"/>
        <circle cx="76.5" cy="89.5" r="2.2" fill="#e03030"/>
        <circle cx="74.5" cy="85.8" r="2.0" fill="#ef4444"/>
        <circle cx="29" cy="91" r="3.1" fill="#e8be52"/>
        <circle cx="29" cy="91" r="1.8" fill="#f3e6d8"/>
        <circle cx="31.8" cy="87.5" r="2.1" fill="#d84b4b"/>
      </g>
      <!-- RIVAL_SHIRT_END -->
      <!-- Ears -->
      <ellipse cx="25" cy="50" rx="3.4" ry="5.2" fill="#e6b695"/>
      <ellipse cx="75" cy="50" rx="3.4" ry="5.2" fill="#e6b695"/>
      <circle cx="74.5" cy="56" r="1.9" fill="#52565c"/>
      <!-- Rounded warm face -->
      <path d="M25.5 47 C25.5 24 33.5 18.5 50 18.5 C66.5 18.5 74.5 24 74.5 47 C74.5 66 64.5 75.5 50 75.5 C35.5 75.5 25.5 66 25.5 47 Z" fill="#f0c4a6"/>
      <!-- Soft rosy cheeks -->
      <ellipse cx="34.5" cy="54" rx="5.4" ry="3.0" fill="#e67e7e" opacity="0.34"/>
      <ellipse cx="65.5" cy="54" rx="5.4" ry="3.0" fill="#e67e7e" opacity="0.34"/>
      <!-- Expressive eyebrows (visible above/behind frames) -->
      <g class="speaker-brows">
        <path d="M32 36 Q39 32.5 46 35" fill="none" stroke="#6f5338" stroke-width="2.3" stroke-linecap="round"/>
        <path d="M54 35 Q61 32.5 68 36" fill="none" stroke="#6f5338" stroke-width="2.3" stroke-linecap="round"/>
      </g>
      <!-- Eyes behind tinted sunglasses -->
      <g class="speaker-eyes">
        <g><ellipse class="eye-open" cx="39.5" cy="43" rx="4.2" ry="3.5" fill="#ffffff"/><circle class="eye-open" cx="39.8" cy="43" r="2.1" fill="#2d1e17"/><path class="eye-closed" d="M35.2 43 Q39.5 45.2 43.8 43" fill="none" stroke="#1b1816" stroke-width="2.1" stroke-linecap="round"/></g>
        <g><ellipse class="eye-open" cx="60.5" cy="43" rx="4.2" ry="3.5" fill="#ffffff"/><circle class="eye-open" cx="60.2" cy="43" r="2.1" fill="#2d1e17"/><path class="eye-closed" d="M56.2 43 Q60.5 45.2 64.8 43" fill="none" stroke="#1b1816" stroke-width="2.1" stroke-linecap="round"/></g>
      </g>
      <!-- Red translucent cat-eye sunglasses -->
      <g>
        <path d="M26.5 39.5 Q37.5 36.2 47.5 40.2 Q47.2 48.5 38.2 49.5 Q29.2 49.5 26.5 39.5 Z" fill="rgba(48, 18, 26, 0.68)" stroke="#b82332" stroke-width="2.7" stroke-linejoin="round"/>
        <path d="M73.5 39.5 Q62.5 36.2 52.5 40.2 Q52.8 48.5 61.8 49.5 Q70.8 49.5 73.5 39.5 Z" fill="rgba(48, 18, 26, 0.68)" stroke="#b82332" stroke-width="2.7" stroke-linejoin="round"/>
        <path d="M47.3 41 Q50 39.6 52.7 41" fill="none" stroke="#b82332" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="28.7" cy="40.5" r="0.8" fill="#f3d4d7"/>
        <circle cx="71.3" cy="40.5" r="0.8" fill="#f3d4d7"/>
      </g>
      <!-- Wavy golden-blonde bob front with silver-grey crown/parting -->
      <path d="M21 44 C19 24 31 12 52 12 C69 12 80 21 79 38 C76 28 69 22 59 22 C47 22 39 27 32 37 C27 44 25 53 27 62 C21 59 19 52 21 44 Z" fill="#dfb068"/>
      <path d="M68 23 C76 26 83 36 81 49 C80 57 76 63 70 65 C73 57 75 47 72 37 C71 31 69 27 68 23 Z" fill="#d4a056"/>
      <path d="M35 16 Q50 11 66 19" fill="none" stroke="#9d9994" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M42 18.5 Q56 15 69 23" fill="none" stroke="#c8c4be" stroke-width="2.0" stroke-linecap="round"/>
      <path d="M24 36 Q32 25 46 21" fill="none" stroke="#e9c47f" stroke-width="2.2" stroke-linecap="round"/>
      <!-- Soft nose & warm coral-pink smile -->
      <path d="M50 44 L53.5 53 Q50 55.2 46.5 53 Z" fill="#dc9e7f"/>
      ${mouthSVG(50, 62.5, { rx: 5.8, ry: 2.9, fill: '#c85b5a', restLine: false })}
    </svg>`, barId, '#f0c4a6');
  }
  if (charId === 'kai') {
    // Kai "El Olas": relaxed surfer, sun-bleached blonde hair, tanned skin, shell necklace, beach shirt
    return finalizeRivalPortraitSVG(`<svg viewBox="0 0 100 100" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
      <!-- Long sun-bleached surfer hair back -->
      <path d="M22 36 C20 16 32 9 50 9 C68 9 80 16 78 36 L80 68 C75 72 70 72 67 66 L33 66 C30 72 25 72 20 68 Z" fill="#b98a44"/>
      <!-- Neck & open beach shirt -->
      <path d="M43 68 L57 68 L59 84 L41 84 Z" fill="#d99f72"/>
      <!-- RIVAL_SHIRT_START -->
      <path d="M12 98 Q20 77 42 76 L50 90 L58 76 Q80 77 88 98 Z" fill="#208b8f"/>
      <path d="M41 76 L50 92 L59 76 Z" fill="#d99f72"/>
      <!-- Shell necklace -->
      <path d="M41.5 76.5 Q50 83 58.5 76.5" fill="none" stroke="#8d6e4c" stroke-width="1.3"/>
      <circle cx="50" cy="80.5" r="2.0" fill="#f7f1e3"/>
      <circle cx="45.5" cy="79.2" r="1.4" fill="#f7f1e3"/>
      <circle cx="54.5" cy="79.2" r="1.4" fill="#f7f1e3"/>
      <!-- RIVAL_SHIRT_END -->
      <!-- Ears -->
      <ellipse cx="28.5" cy="48.5" rx="3.4" ry="5.8" fill="#d99f72"/>
      <ellipse cx="71.5" cy="48.5" rx="3.4" ry="5.8" fill="#d99f72"/>
      <!-- Tanned oval face -->
      <path d="M29 45 C29 24 35 19 50 19 C65 19 71 24 71 45 C71 63 62 73 50 73 C38 73 29 63 29 45 Z" fill="#e1aa7d"/>
      <!-- Swept sun-bleached bangs -->
      <path d="M26.5 40 C26 19 36 11 51 11 C66 11 74.5 19 73.5 40 C69 27 61 23 50 24 C39 25 31 28 26.5 40 Z" fill="#cfa053"/>
      <path d="M35 17 Q50 12 65 20" fill="none" stroke="#f0d484" stroke-width="2.6" stroke-linecap="round"/>
      <!-- Eyebrows -->
      <g class="speaker-brows">
        <path d="M32 36 Q39 33 46 35.5" fill="none" stroke="#7f5b28" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M54 35.5 Q61 33 68 36" fill="none" stroke="#7f5b28" stroke-width="2.6" stroke-linecap="round"/>
      </g>
      <!-- Relaxed ocean-blue eyes -->
      <g class="speaker-eyes">
        <g><ellipse class="eye-open" cx="39.5" cy="43" rx="4.2" ry="3.3" fill="#ffffff"/><circle class="eye-open" cx="39.5" cy="43" r="2.0" fill="#1e6b78"/><path class="eye-closed" d="M35.2 43 Q39.5 45.2 43.8 43" fill="none" stroke="#1b1816" stroke-width="2.1" stroke-linecap="round"/></g>
        <g><ellipse class="eye-open" cx="60.5" cy="43" rx="4.2" ry="3.3" fill="#ffffff"/><circle class="eye-open" cx="60.5" cy="43" r="2.0" fill="#1e6b78"/><path class="eye-closed" d="M56.2 43 Q60.5 45.2 64.8 43" fill="none" stroke="#1b1816" stroke-width="2.1" stroke-linecap="round"/></g>
      </g>
      <!-- Nose -->
      <path d="M50 42.5 L54 54 Q50 56 46 54 Z" fill="#ce8d5d"/>
      ${mouthSVG(50, 62.5, { rx: 5.2, ry: 2.8, fill: '#281813' })}
    </svg>`, barId, '#e1aa7d');
  }
  if (charId === 'sercongo') {
    // Sercongo: slightly more oval wider face, side-parted curly hair, bigger Wayfarer glasses, higher eyes, longer nose, full mustache+goatee ring
    return finalizeRivalPortraitSVG(`<svg viewBox="0 0 100 100" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
      <!-- RIVAL_SHIRT_START -->${renderShirtSVG('hoodie', '#23262b', '#e5b38d')}<!-- RIVAL_SHIRT_END -->
      <ellipse cx="25" cy="49" rx="4" ry="6.4" fill="#dba27b"/>
      <ellipse cx="75" cy="49" rx="4" ry="6.4" fill="#dba27b"/>
      <!-- Hair back cap so no background gap appears between hair and forehead -->
      <path d="M25.5 40 C24.5 18 32 9 45 8 C56 6.5 67 9.5 73 16.5 C75.5 23 75.8 31 74.5 40 Z" fill="#2c2a29"/>
      <!-- Squarer face shape with straighter cheeks and broader jaw -->
      <path d="M26 37 C26 24 31 21 50 21 C69 21 74 24 74 37 L74 58 C74 71 67 76 50 76 C33 76 26 71 26 58 Z" fill="#e5b38d"/>
      <!-- Curly salt-and-pepper hair combed to one side (higher forehead) -->
      <path d="M25.5 39 C24.5 18 32 9 45 8 C56 6.5 67 9.5 73 16.5 C75.5 23 75.8 31 74.5 39 C72.5 28.5 66 23.5 50 23.5 C34 23.5 27.5 28.5 25.5 39 Z" fill="#2c2a29"/>
      <path d="M40 13.5 Q54 8.5 68 16.5" fill="none" stroke="#9b9895" stroke-width="2.6" stroke-linecap="round"/>
      <!-- Thick eyebrows -->
      <g class="speaker-brows">
        <path d="M30 37.5 Q39 33.5 47 36.5" fill="none" stroke="#221e1c" stroke-width="3.6" stroke-linecap="round"/>
        <path d="M53 36.5 Q61 33.5 70 37.5" fill="none" stroke="#221e1c" stroke-width="3.6" stroke-linecap="round"/>
      </g>
      <!-- Eyes slightly higher, subtle exotropia -->
      <g class="speaker-eyes">
        <g><ellipse class="eye-open" cx="38.8" cy="44.5" rx="4.5" ry="3.4" fill="#ffffff"/><circle class="eye-open" cx="38.3" cy="44.5" r="2.0" fill="#25211e"/><path class="eye-closed" d="M34.3 44.5 Q38.8 46.7 43.3 44.5" fill="none" stroke="#1b1816" stroke-width="2.1" stroke-linecap="round"/></g>
        <g><ellipse class="eye-open" cx="61.2" cy="44.5" rx="4.5" ry="3.4" fill="#ffffff"/><circle class="eye-open" cx="61.7" cy="44.5" r="2.0" fill="#25211e"/><path class="eye-closed" d="M56.7 44.5 Q61.2 46.7 65.7 44.5" fill="none" stroke="#1b1816" stroke-width="2.1" stroke-linecap="round"/></g>
      </g>
      <!-- Bigger thick Wayfarer glasses -->
      <path d="M26.5 39.5 Q37.5 37 48.2 40.5 L46 51.5 Q37 54 28.5 50.5 Z" fill="none" stroke="#111316" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M51.8 40.5 Q62.5 37 73.5 39.5 L71.5 50.5 Q63 54 54 51.5 Z" fill="none" stroke="#111316" stroke-width="3.2" stroke-linejoin="round"/>
      <line x1="47.5" y1="42" x2="52.5" y2="42" stroke="#111316" stroke-width="3.0"/>
      <!-- Shorter jawline beard + lower, longer goatee (perilla) extending past the beard -->
      <path d="M26 51 L26 59 C26 71.5 33 76 50 76 C67 76 74 71.5 74 59 L74 51 Q64 60 50 60 Q36 60 26 51 Z" fill="#3c3734"/>
      <path d="M36 58 Q43 56 50 57 Q57 56 64 58 Q66.5 71 61 81 Q55.5 85.5 50 85.5 Q44.5 85.5 39 81 Q33.5 71 36 58 Z" fill="#2d2926"/>
      <path d="M39 76 Q50 85 61 76 Q56 83 50 84 Q44 83 39 76 Z" fill="#8b8681" opacity="0.72"/>
      <!-- Longer nose -->
      <path d="M50 43.5 L55.5 56 Q50 58.5 44.5 56 Z" fill="#d48d6d" stroke-linejoin="round"/>
      <!-- Animated mouth inside goatee circle -->
      ${mouthSVG(50, 68.5, { rx: 5.4, ry: 2.9, fill: '#221714', halo: '#e5b38d' })}
    </svg>`, barId, '#e5b38d');
  }
  if (charId === 'valeria') {
    // Valeria "La Marquesa": sleek dark-chestnut asymmetrical bob, pearl-and-gold earrings, tailored blazer over burgundy silk V-neck, winged eyeliner, crimson lips
    return finalizeRivalPortraitSVG(`<svg viewBox="0 0 100 100" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
      <!-- Sleek bob hair back volume -->
      <path d="M23 36 C21 16 33 8 50 8 C68 8 79 17 78 39 C78 57 75 71 68 77 L31 77 C25 71 23 55 23 36 Z" fill="#231613"/>
      <!-- Graceful neck & silk blouse + tailored blazer lapels -->
      <path d="M43.5 69 L56.5 69 L58 84 L42 84 Z" fill="#e5b694"/>
      <!-- RIVAL_SHIRT_START -->
      <path d="M14 98 Q22 78 43 77 L50 91 L57 77 Q78 78 86 98 Z" fill="#18151a"/>
      <path d="M42.5 77 L50 92 L57.5 77 Q50 80 42.5 77 Z" fill="#6e1b2e"/>
      <path d="M36 78 L47 94 L42.5 77 Z" fill="#28232b"/>
      <path d="M64 78 L53 94 L57.5 77 Z" fill="#28232b"/>
      <!-- Delicate gold pendant necklace -->
      <path d="M43.5 77.5 Q50 84.5 56.5 77.5" fill="none" stroke="#e5c16c" stroke-width="1.1"/>
      <circle cx="50" cy="83.2" r="1.5" fill="#f3d689"/>
      <!-- RIVAL_SHIRT_END -->
      <!-- Ears & pearl-gold drop earrings -->
      <ellipse cx="29" cy="48.5" rx="3.2" ry="5.4" fill="#e2ae8a"/>
      <ellipse cx="71" cy="48.5" rx="3.2" ry="5.4" fill="#e2ae8a"/>
      <circle cx="28.6" cy="53.6" r="1.3" fill="#e5c16c"/>
      <circle cx="28.6" cy="57.2" r="2.2" fill="#f6f0e4"/>
      <circle cx="71.4" cy="53.6" r="1.3" fill="#e5c16c"/>
      <circle cx="71.4" cy="57.2" r="2.2" fill="#f6f0e4"/>
      <!-- Sculpted feminine oval face with tapered chin -->
      <path d="M30 42 C30 23 36 18 50 18 C64 18 70 23 70 42 C70 57.5 61 71.5 50 73.5 C39 71.5 30 57.5 30 42 Z" fill="#ecc09d"/>
      <!-- Subtle cheekbone blush -->
      <ellipse cx="36.5" cy="52.5" rx="4.6" ry="2.5" fill="#d98774" opacity="0.32"/>
      <ellipse cx="63.5" cy="52.5" rx="4.6" ry="2.5" fill="#d98774" opacity="0.32"/>
      <!-- Side-parted glossy sweeping bob hair -->
      <path d="M26.5 44 C25.5 20 35 10 52 10 C67 10 75.5 19 74 43 C71.5 28 65.5 21.5 57.5 19.5 C47.5 26 35.5 30.5 26.5 44 Z" fill="#2b1b17"/>
      <path d="M68 24 C73.5 36 74 55 68.5 72 C73.5 67 76.5 55 76 39 Z" fill="#1d120f"/>
      <path d="M35 18 Q48 11.5 61 16.5" fill="none" stroke="#593930" stroke-width="2.2" stroke-linecap="round"/>
      <!-- Poised finely arched eyebrows -->
      <g class="speaker-brows">
        <path d="M33 35.5 Q39.5 31.5 46 34.5" fill="none" stroke="#261714" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M54 34.5 Q60.5 31.5 67 35.5" fill="none" stroke="#261714" stroke-width="2.2" stroke-linecap="round"/>
      </g>
      <!-- Almond eyes with winged cat-eye liner -->
      <g class="speaker-eyes">
        <g><ellipse class="eye-open" cx="39.5" cy="42.5" rx="4.4" ry="3.2" fill="#ffffff"/><circle class="eye-open" cx="39.8" cy="42.5" r="2.1" fill="#2c1d16"/><circle class="eye-open" cx="40.6" cy="41.7" r="0.7" fill="#ffffff"/><path class="eye-open" d="M33.2 41.2 Q39.5 37.8 44.5 41.8" fill="none" stroke="#16100e" stroke-width="1.9" stroke-linecap="round"/><path class="eye-closed" d="M34.5 42.5 Q39.5 44.8 44.2 42.5" fill="none" stroke="#16100e" stroke-width="2.1" stroke-linecap="round"/></g>
        <g><ellipse class="eye-open" cx="60.5" cy="42.5" rx="4.4" ry="3.2" fill="#ffffff"/><circle class="eye-open" cx="60.2" cy="42.5" r="2.1" fill="#2c1d16"/><circle class="eye-open" cx="61.0" cy="41.7" r="0.7" fill="#ffffff"/><path class="eye-open" d="M55.5 41.8 Q60.5 37.8 66.8 41.2" fill="none" stroke="#16100e" stroke-width="1.9" stroke-linecap="round"/><path class="eye-closed" d="M55.8 42.5 Q60.5 44.8 65.5 42.5" fill="none" stroke="#16100e" stroke-width="2.1" stroke-linecap="round"/></g>
      </g>
      <!-- Refined slender nose -->
      <path d="M50 42.5 L53 53.8 Q50 55.4 47 53.8 Z" fill="#daa07f" stroke-linejoin="round"/>
      <!-- Beauty mark & crimson-berry lipstick framing animated mouth -->
      <circle cx="60.5" cy="58.5" r="0.85" fill="#3a231d"/>
      ${mouthSVG(50, 63.0, { rx: 3.9, ry: 1.6, fill: '#2b0f15', lip: '#982235' })}
    </svg>`, barId, '#ecc09d');
  }
  if (charId === 'curtis') {
    // Curtis "El Cultureta": bald shaved head, big dark Ray-Ban Wayfarer glasses, long thick scruffy salt-and-pepper beard
    return finalizeRivalPortraitSVG(`<svg viewBox="0 0 100 100" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
      <!-- RIVAL_SHIRT_START --><path d="M16 98 Q24 78 50 78 Q76 78 84 98 Z" fill="#23272c"/><!-- RIVAL_SHIRT_END -->
      <ellipse cx="28.5" cy="46" rx="3.8" ry="6.4" fill="#dba47e"/>
      <ellipse cx="71.5" cy="46" rx="3.8" ry="6.4" fill="#dba47e"/>
      <ellipse cx="28.8" cy="46.5" rx="1.8" ry="3.2" fill="#c78c68"/>
      <ellipse cx="71.2" cy="46.5" rx="1.8" ry="3.2" fill="#c78c68"/>
      <!-- Bald shaved head with clear sunny shine -->
      <path d="M29 44 C29 20 36 14 50 14 C64 14 71 20 71 44 C71 62 62 72 50 72 C38 72 29 62 29 44 Z" fill="#e6b690"/>
      <ellipse cx="42" cy="22" rx="9" ry="4.2" fill="#fff0e2" opacity="0.72" transform="rotate(-14 42 22)"/>
      <ellipse cx="40.5" cy="21" rx="4.2" ry="1.8" fill="#ffffff" opacity="0.6" transform="rotate(-14 40.5 21)"/>
      <!-- Eyebrows -->
      <g class="speaker-brows">
        <path d="M32 33 Q39 30 46 33" fill="none" stroke="#3a3532" stroke-width="2.8" stroke-linecap="round"/>
        <path d="M54 33 Q61 30 68 33" fill="none" stroke="#3a3532" stroke-width="2.8" stroke-linecap="round"/>
      </g>
      <!-- Eyes -->
      <g class="speaker-eyes">
        <g><ellipse class="eye-open" cx="39" cy="41" rx="4.2" ry="3.5" fill="#ffffff"/><circle class="eye-open" cx="39" cy="41" r="2.1" fill="#1b1816"/><path class="eye-closed" d="M34.8 41 Q39 43.2 43.2 41" fill="none" stroke="#1b1816" stroke-width="2.1" stroke-linecap="round"/></g>
        <g><ellipse class="eye-open" cx="61" cy="41" rx="4.2" ry="3.5" fill="#ffffff"/><circle class="eye-open" cx="61" cy="41" r="2.1" fill="#1b1816"/><path class="eye-closed" d="M56.8 41 Q61 43.2 65.2 41" fill="none" stroke="#1b1816" stroke-width="2.1" stroke-linecap="round"/></g>
      </g>
      <!-- Large thick Ray-Ban Wayfarer frames -->
      <path d="M29 36 Q39 34 48 37 L46 47 Q38 49 31 46 Z" fill="none" stroke="#111316" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M52 37 Q61 34 71 36 L69 46 Q62 49 54 47 Z" fill="none" stroke="#111316" stroke-width="3.2" stroke-linejoin="round"/>
      <line x1="47.5" y1="38.5" x2="52.5" y2="38.5" stroke="#111316" stroke-width="3.0"/>
      <!-- Nose -->
      <path d="M50 40 L54.5 52 Q50 54 45.5 52 Z" fill="#d99a74" stroke-linejoin="round"/>
      <!-- Thick, long, scruffy salt-and-pepper beard (natural grey-white) -->
      <path d="M27 47 L26 66 L29 84 L38 89 L50 88 L62 89 L71 84 L74 66 L73 47 Q64 56 50 56 Q36 56 27 47 Z" fill="#68645f"/>
      <path d="M29 52 L28 67 L31 83 L39 88 L50 87 L61 88 L69 83 L72 67 L71 52 Q62 59 50 59 Q38 59 29 52 Z" fill="#b4b1ac" opacity="0.82"/>
      <path d="M35 64 L38 82 L50 85 L62 82 L65 64 Q50 69 35 64 Z" fill="#d3d1cd" opacity="0.72"/>
      <!-- Darker mustache accent -->
      <path d="M36 55 Q43 52 50 55 Q57 52 64 55 Q57 59 50 57 Q43 59 36 55 Z" fill="#5e5a56" opacity="0.65"/>
      <!-- Animated mouth -->
      ${mouthSVG(50, 61, { rx: 5.5, ry: 3.3, fill: '#211715' })}
    </svg>`, barId, '#e6b690');
  }
  if (charId === 'lorena') {
    const lorenaOv = {
      ...getRivalOverrides('cafealba'),
      ...getRivalOverrides('lorena'),
    };
    return buildPlayerAvatarSVG({ ...LORENA_PROFILE, ...lorenaOv }, size);
  }
  if (charId === 'guille') {
    const guilleOv = {
      ...getRivalOverrides('raco'),
      ...getRivalOverrides('guille'),
    };
    return buildPlayerAvatarSVG({ ...GUILLE_PROFILE, ...guilleOv }, size);
  }
  // Default: Nico "Chicocalla"
  const nicoOv = {
    ...getRivalOverrides('girasol'),
    ...getRivalOverrides('elllaut'),
    ...getRivalOverrides('nico'),
  };
  return buildPlayerAvatarSVG({ ...NICO_PROFILE, ...nicoOv }, size);
}

export const PLAYER_AVATAR_CATALOG = {
  faceShape: {
    label: 'Cara',
    items: [
      { id: 'oval', label: 'Ovalada' },
      { id: 'nico_oval', label: 'Alargada' },
      { id: 'round', label: 'Redonda' },
      { id: 'square', label: 'Cuadrada' },
      { id: 'chubby', label: 'Ancha' },
    ],
  },
  skin: {
    label: 'Piel',
    items: [
      { id: '#f2cfb3', label: 'Clara' },
      { id: '#e8bc96', label: 'Media' },
      { id: '#d99f72', label: 'Morena' },
      { id: '#c2845a', label: 'Tostada' },
      { id: '#a8704c', label: 'Oscura' },
      { id: '#7c4f35', label: 'Ébano' },
    ],
  },
  hairStyle: {
    label: 'Pelo',
    colorKey: 'hairColor',
    items: [
      { id: 'short', label: 'Corto' },
      { id: 'curly', label: 'Rizado' },
      { id: 'long', label: 'Largo' },
      { id: 'bob', label: 'Media melena' },
      { id: 'spiky', label: 'Punta' },
      { id: 'mohawk', label: 'Cresta' },
      { id: 'bun', label: 'Moño' },
      { id: 'half_bald', label: 'Media calva' },
      {
        id: 'nico_hair',
        label: 'Tupé de Nico',
        unlockBar: 'elllaut',
        unlockLabel: 'Gana a Nico (El Llaut)',
      },
      {
        id: 'curtis_shaved',
        label: 'Rapado de Curtis',
        unlockBar: 'girasol',
        unlockLabel: 'Gana a Curtis (El Girasol)',
      },
      {
        id: 'maribel_bob',
        label: 'Melena de Maribel',
        unlockBar: 'poriol',
        unlockLabel: 'Gana a Maribel (El Poriol)',
      },
      {
        id: 'kai_surfer',
        label: 'Surfero de Kai',
        unlockBar: 'playasangabriel',
        unlockLabel: 'Gana a Kai (Playa San Gabriel)',
      },
      {
        id: 'lorena_blonde',
        label: 'Melena de Lorena',
        unlockBar: 'cafealba',
        unlockLabel: 'Gana a Lorena (El Café del Alba)',
      },
    ],
  },
  hairColor: {
    label: 'Color pelo',
    hiddenTab: true,
    items: [
      { id: '#2c221e', label: 'Castaño' },
      { id: '#141416', label: 'Negro' },
      { id: '#cfa053', label: 'Rubio' },
      { id: '#9b4628', label: 'Pelirrojo' },
      { id: '#c62828', label: 'Rojo punk' },
      { id: '#9a9895', label: 'Canoso' },
      { id: '#5d4037', label: 'Chocolate' },
    ],
  },
  shirtStyle: {
    label: 'Ropa',
    colorKey: 'shirt',
    items: [
      { id: 'tshirt', label: 'Camiseta' },
      { id: 'polo', label: 'Polo' },
      { id: 'shirt', label: 'Camisa' },
      { id: 'striped', label: 'Rayas' },
      { id: 'hoodie', label: 'Sudadera' },
      { id: 'vneck', label: 'Pico' },
    ],
  },
  shirt: {
    label: 'Color ropa',
    hiddenTab: true,
    items: [
      { id: '#2f7d5b', label: 'Verde' },
      { id: '#3a4b5c', label: 'Azul' },
      { id: '#8c2f3f', label: 'Burdeos' },
      { id: '#d4a24e', label: 'Mostaza' },
      { id: '#23262b', label: 'Negro' },
      { id: '#208b8f', label: 'Turquesa' },
      { id: '#6b4c7a', label: 'Ciruela' },
    ],
  },
  bgColor: {
    label: 'Fondo',
    items: [
      { id: '#171d1a', label: 'Oscuro' },
      { id: '#203a43', label: 'Noche' },
      { id: '#3d2434', label: 'Ciruela' },
      { id: '#2a4228', label: 'Bosque' },
      { id: '#4b3b24', label: 'Ocre' },
      { id: '#e7dac8', label: 'Crema' },
    ],
  },
  eyeType: {
    label: 'Ojos',
    colorKey: 'eyeColor',
    scaleKey: 'eyeScale',
    gapKey: 'eyeGap',
    items: [
      { id: 'normal', label: 'Normales' },
      { id: 'round', label: 'Redondos' },
      { id: 'almond', label: 'Pestañas' },
      { id: 'halfmoon', label: 'Media luna' },
      { id: 'sleepy', label: 'Tranquilos' },
    ],
  },
  eyeColor: {
    label: 'Color ojos',
    hiddenTab: true,
    items: [
      { id: '#1e1a18', label: 'Oscuros' },
      { id: '#5c3b28', label: 'Castaños' },
      { id: '#2b5c8f', label: 'Azules' },
      { id: '#2d6a4f', label: 'Verdes' },
      { id: '#7b5e3b', label: 'Avellana' },
    ],
  },
  browType: {
    label: 'Cejas',
    colorKey: 'browColor',
    widthKey: 'browWidth',
    gapKey: 'browGap',
    items: [
      { id: 'normal', label: 'Normales' },
      { id: 'thick', label: 'Pobladas' },
      { id: 'arched', label: 'Arqueadas' },
      { id: 'flat', label: 'Rectas' },
      { id: 'nico_brows', label: 'Gruesas Nico' },
      { id: 'unibrow', label: 'Uniceja' },
    ],
  },
  browColor: {
    label: 'Color cejas',
    hiddenTab: true,
    items: [
      { id: '#2c221e', label: 'Castaño' },
      { id: '#141416', label: 'Negro' },
      { id: '#cfa053', label: 'Rubio' },
      { id: '#9b4628', label: 'Pelirrojo' },
      { id: '#c62828', label: 'Rojo punk' },
      { id: '#9a9895', label: 'Canoso' },
      { id: '#5d4037', label: 'Chocolate' },
    ],
  },
  noseType: {
    label: 'Nariz',
    scaleKey: 'noseScale',
    yKey: 'noseY',
    items: [
      { id: 'soft', label: 'Suave' },
      { id: 'button', label: 'Botón' },
      { id: 'sharp', label: 'Afilada' },
      { id: 'wide', label: 'Ancha' },
      { id: 'long', label: 'Larga' },
      { id: 'nico_nose', label: 'Triangular' },
    ],
  },
  earType: {
    label: 'Orejas',
    scaleKey: 'earScale',
    yKey: 'earY',
    items: [
      { id: 'normal', label: 'Normales' },
      { id: 'detailed', label: 'Con relieve' },
      { id: 'small', label: 'Pequeñas' },
      { id: 'round', label: 'Redondas' },
      { id: 'pointed', label: 'Puntiagudas' },
      { id: 'earrings', label: 'Con aros' },
    ],
  },
  mouthType: {
    label: 'Boca',
    scaleKey: 'mouthScale',
    yKey: 'mouthY',
    colorKey: 'lipColor',
    items: [
      { id: 'dark_halo', label: 'Con contorno' },
      { id: 'dark', label: 'Oscura' },
      { id: 'double_arch', label: 'Doble arco' },
      { id: 'rosy', label: 'Rosada' },
    ],
  },
  expression: {
    label: 'Expresión',
    items: [
      { id: 'reposo', label: 'Reposo' },
      { id: 'alegre', label: 'Alegre' },
      { id: 'pensativo', label: 'Pensativo' },
      { id: 'guino', label: 'Guiño' },
      { id: 'burlon', label: 'Burlón' },
      { id: 'sorprendido', label: 'Sorprendido' },
      { id: 'enfadado', label: 'Enfadado' },
      { id: 'triste', label: 'Triste' },
      { id: 'nervioso', label: 'Nervioso' },
      { id: 'celebrar', label: 'Celebrar' },
    ],
  },
  lipColor: {
    label: 'Color labios',
    hiddenTab: true,
    items: [
      { id: '#982235', label: 'Carmín' },
      { id: '#c85b5a', label: 'Coral' },
      { id: '#d9828b', label: 'Rosa' },
      { id: '#7b2d3b', label: 'Vino' },
      { id: '#2a1915', label: 'Oscuro' },
    ],
  },
  glasses: {
    label: 'Gafas',
    yKey: 'glassesY',
    items: [
      { id: 'none', label: 'Sin gafas' },
      { id: 'round', label: 'Redondas' },
      { id: 'square', label: 'Cuadradas' },
      { id: 'sun', label: 'De sol' },
      {
        id: 'valeria_cateye',
        label: 'Cat-eye Valeria',
        unlockBar: 'bendito',
        unlockLabel: 'Gana a Valeria (El Bendito)',
      },
      {
        id: 'maribel_redsun',
        label: 'Rojas Maribel',
        unlockBar: 'poriol',
        unlockLabel: 'Gana a Maribel (El Poriol)',
      },
      {
        id: 'sercongo_wayfarer',
        label: 'Pasta Sercongo',
        unlockBar: 'noupinet',
        unlockLabel: 'Gana a Sercongo (El Nou Pinet)',
      },
    ],
  },
  hatType: {
    label: 'Gorros',
    colorKey: 'hatColor',
    items: [
      { id: 'none', label: 'Sin gorro' },
      { id: 'cap', label: 'Gorra' },
      { id: 'cap_side', label: 'Gorra de lado' },
      { id: 'cap_back', label: 'Gorra atrás' },
      { id: 'beanie', label: 'Gorro lana' },
      { id: 'fedora', label: 'Sombrero' },
      { id: 'bucket', label: 'Pescador' },
    ],
  },
  hatColor: {
    label: 'Color gorro',
    hiddenTab: true,
    items: [
      { id: '#2b598a', label: 'Azul' },
      { id: '#8c2f3f', label: 'Burdeos' },
      { id: '#23262b', label: 'Negro' },
      { id: '#2f7d5b', label: 'Verde' },
      { id: '#c89b54', label: 'Beige' },
      { id: '#d8cfc0', label: 'Crema' },
    ],
  },
  beardBase: {
    label: 'Barba',
    colorKey: 'facialHairColor',
    items: [
      { id: 'none', label: 'Sin barba' },
      { id: 'stubble', label: '2 días' },
      { id: 'beard', label: 'Completa' },
      { id: 'nico_beard', label: 'Barba Nico' },
      {
        id: 'sercongo_beard',
        label: 'Larga Sercongo',
        unlockBar: 'noupinet',
        unlockLabel: 'Gana a Sercongo (El Nou Pinet)',
      },
    ],
  },
  facialAccent: {
    label: 'Bigote / Perilla',
    colorKey: 'facialHairColor',
    items: [
      { id: 'none', label: 'Ninguno' },
      { id: 'mustache', label: 'Bigote' },
      { id: 'handlebar', label: 'Curvo' },
      { id: 'soul_patch', label: 'Mosca' },
      {
        id: 'nico_goatee',
        label: 'Perilla de Nico',
        unlockBar: 'elllaut',
        unlockLabel: 'Gana a Nico (El Llaut)',
      },
      { id: 'anchor', label: 'Candado' },
    ],
  },
  facialHairColor: {
    label: 'Color vello',
    hiddenTab: true,
    items: [
      { id: '#2c221e', label: 'Castaño' },
      { id: '#141416', label: 'Negro' },
      { id: '#cfa053', label: 'Rubio' },
      { id: '#9b4628', label: 'Pelirrojo' },
      { id: '#c62828', label: 'Rojo punk' },
      { id: '#9a9895', label: 'Canoso' },
      { id: '#5d4037', label: 'Chocolate' },
    ],
  },
  detail: {
    label: 'Detalles',
    items: [
      { id: 'none', label: 'Ninguno' },
      { id: 'freckles', label: 'Pecas' },
      { id: 'blush', label: 'Colorete' },
      { id: 'piercings', label: 'Piercings' },
    ],
  },
};

export function buildPlayerAvatarSVG(profile = {}, size = 48) {
  const faceShape = profile.faceShape || 'oval';
  const skin = profile.skin || '#e8bc96';
  const hairColor = profile.hairColor || '#2c221e';
  const hairStyle = profile.hairStyle || 'short';
  const glasses = profile.glasses || 'none';
  const glassesY = Number(profile.glassesY) || 0;
  const hatType =
    profile.hatType || (hairStyle === 'cap' ? 'cap' : 'none');
  const hatColor = profile.hatColor || '#2b598a';
  const noseType = profile.noseType || 'soft';
  const noseScale = Number(profile.noseScale) || 1;
  const noseY = Number(profile.noseY) || 0;
  const earType = profile.earType || 'normal';
  const earScale = Number(profile.earScale) || 1;
  const earY = Number(profile.earY) || 0;
  const mouthType = profile.mouthType || 'dark';
  const mouthScale = Number(profile.mouthScale) || 1;
  const mouthY = Number(profile.mouthY) || 0;
  const lipColor = profile.lipColor || '#982235';
  const browType = profile.browType || 'normal';
  const browColor = profile.browColor || hairColor;
  const browWidth = Number(profile.browWidth) || 2.6;
  const browGap = Number(profile.browGap) || 0;
  const eyeType = profile.eyeType || 'normal';
  const eyeColor = profile.eyeColor || '#1e1a18';
  const eyeScale = Number(profile.eyeScale) || 1;
  const eyeGap = Number(profile.eyeGap) || 0;
  const bgColor = profile.bgColor || '#171d1a';
  const legacyAcc = profile.accessory || 'none';
  const legacyFH = profile.facialHair || 'none';
  const beardBase =
    profile.beardBase ||
    (['stubble', 'beard', 'sercongo_beard'].includes(legacyFH)
      ? legacyFH
      : ['beard', 'sercongo_beard'].includes(legacyAcc)
        ? legacyAcc
        : 'none');
  const facialAccent =
    profile.facialAccent ||
    (['mustache', 'nico_goatee'].includes(legacyFH)
      ? legacyFH
      : ['mustache', 'nico_goatee'].includes(legacyAcc)
        ? legacyAcc
        : 'none');
  const facialHairColor = profile.facialHairColor || hairColor;
  const detail =
    profile.detail ||
    (['freckles', 'blush'].includes(legacyAcc) ? legacyAcc : 'none');
  const shirt = profile.shirt || '#2f7d5b';
  const shirtStyle = profile.shirtStyle || 'tshirt';

  let facePath =
    'M29.5 47 C29.5 26 35 19 50 19 C65 19 70.5 26 70.5 47 C70.5 65 62 75 50 75 C38 75 29.5 65 29.5 47 Z';
  let earOffset = 0;
  if (faceShape === 'nico_oval') {
    facePath =
      'M29.5 48 C29.5 28 33.5 21 50 21 C66.5 21 70.5 28 70.5 48 C70.5 67 62 77 50 77 C38 77 29.5 67 29.5 48 Z';
  } else if (faceShape === 'round') {
    facePath =
      'M26.5 48 C26.5 26 34 20 50 20 C66 20 73.5 26 73.5 48 C73.5 67 64 76 50 76 C36 76 26.5 67 26.5 48 Z';
    earOffset = 2.2;
  } else if (faceShape === 'square') {
    facePath =
      'M27.5 38 C27.5 24 33 20 50 20 C67 20 72.5 24 72.5 38 L72 58 C72 70 65 75 50 75 C35 75 28 70 28 58 Z';
    earOffset = 1.5;
  } else if (faceShape === 'chubby') {
    facePath =
      'M25.5 48 C25.5 25 33.5 19 50 19 C66.5 19 74.5 25 74.5 48 C74.5 68 65 77 50 77 C35 77 25.5 68 25.5 48 Z';
    earOffset = 3.2;
  }

  let hairBack = '';
  if (hairStyle === 'long' || hairStyle === 'kai_surfer') {
    hairBack = `<path d="M23 36 C21 16 33 9 50 9 C67 9 79 16 77 36 L79 68 C73 72 68 70 66 64 L34 64 C32 70 27 72 21 68 Z" fill="${hairColor}"/>`;
  } else if (hairStyle === 'lorena_blonde') {
    hairBack = `<path d="M20 38 C16 18 30 8 50 8 C70 8 84 18 80 38 C85 51 83 66 76 74 C70 77 65 73 64 66 L36 66 C35 73 30 77 24 74 C17 66 15 51 20 38 Z" fill="${hairColor}"/>`;
  } else if (hairStyle === 'bob' || hairStyle === 'maribel_bob') {
    hairBack = `<path d="M22 36 C17 26 24 12 50 11 C76 12 83 26 78 41 C83 50 82 60 74 65 L26 65 C18 60 17 50 22 36 Z" fill="${hairColor}"/>`;
  } else if (hairStyle === 'bun') {
    hairBack = `<circle cx="50" cy="12.5" r="9.5" fill="${hairColor}"/>`;
  }

  let hairFront = '';
  if (hairStyle === 'short') {
    hairFront = `<path d="M27.5 40 C26.5 21 35 12 50 12 C65 12 73.5 21 72.5 40 C68 27 61 23 50 23 C39 23 32 27 27.5 40 Z" fill="${hairColor}"/>`;
  } else if (hairStyle === 'curly') {
    hairFront = `<path d="M25.5 42 C24 20 34 11 50 11 C66 11 76 20 74.5 42 Q66 25 58 27 Q50 22 42 27 Q34 25 25.5 42 Z" fill="${hairColor}"/>`;
  } else if (hairStyle === 'long') {
    hairFront = `<path d="M27 40 C27 20 36 12 50 12 C64 12 73 20 73 40 C68 26 60 22 50 22 C40 22 32 26 27 40 Z" fill="${hairColor}"/>`;
  } else if (hairStyle === 'bob') {
    hairFront = `<path d="M24 42 C23 21 34 12 50 12 C66 12 77 21 76 42 C72 27 64 23 54 24 C43 24 33 27 24 42 Z" fill="${hairColor}"/>`;
  } else if (hairStyle === 'spiky') {
    hairFront = `<path d="M27 39 L26 22 L35 24 L41 11 L50 20 L58 10 L64 23 L73 19 L72 39 C66 27 59 24 50 24 C41 24 34 27 27 39 Z" fill="${hairColor}"/>`;
  } else if (hairStyle === 'mohawk') {
    hairFront = `<path d="M43 26 L41 9 L46 13 L50 5 L54 13 L59 9 L57 26 Q50 24 43 26 Z" fill="${hairColor}"/><path d="M45 25 L46 12 L50 7 L54 12 L55 25 Z" fill="rgba(255,255,255,0.14)"/>`;
  } else if (hairStyle === 'bun') {
    hairFront = `<path d="M27.5 41 C27 22 36 15 50 15 C64 15 73 22 72.5 41 C68 27 60 24 50 24 C40 24 32 27 27.5 41 Z" fill="${hairColor}"/>`;
  } else if (hairStyle === 'nico_hair') {
    hairFront = `<path d="M29 40 C27.5 23 32 13 42 12 C49 8 58 10 64 13 C71 17 72.5 26 71 40 C69 27 64 22 50 22 C36 22 31 27 29 40 Z" fill="${hairColor}"/><path d="M36 15 Q48 7 63 14 Q55 12 45 14 Z" fill="rgba(255,255,255,0.08)"/><path d="M34 19 Q45 13 56 17" fill="none" stroke="#8e8984" stroke-width="1.6" stroke-linecap="round" opacity="0.85"/><path d="M60 18 Q66.5 21.5 68.5 27.5" fill="none" stroke="#8e8984" stroke-width="1.5" stroke-linecap="round" opacity="0.8"/>`;
  } else if (hairStyle === 'half_bald') {
    hairFront = `<path d="M25.5 41 C24.5 31 26.5 27 30.5 27 C29.5 32 29 37 29.5 43 Z" fill="${hairColor}"/><path d="M74.5 41 C75.5 31 73.5 27 69.5 27 C70.5 32 71 37 70.5 43 Z" fill="${hairColor}"/><path d="M40 24 Q47 21 54 24" fill="none" stroke="#ffffff" stroke-width="1.6" opacity="0.45" stroke-linecap="round"/>`;
  } else if (hairStyle === 'curtis_shaved') {
    hairFront = `<path d="M41 24 Q48 21 55 24" fill="none" stroke="#ffffff" stroke-width="1.7" opacity="0.48" stroke-linecap="round"/>`;
  } else if (hairStyle === 'maribel_bob') {
    hairFront = `<path d="M21 44 C19 24 31 12 52 12 C69 12 80 21 79 38 C76 28 69 22 59 22 C47 22 39 27 32 37 C27 44 25 53 27 62 C21 59 19 52 21 44 Z" fill="${hairColor}"/><path d="M35 16 Q50 11 66 19" fill="none" stroke="#b9b5af" stroke-width="2.6" stroke-linecap="round"/>`;
  } else if (hairStyle === 'kai_surfer') {
    hairFront = `<path d="M26 40 C26 19 36 11 51 11 C66 11 74 19 73.5 40 C69 27 61 23 50 24 C39 25 31 28 26 40 Z" fill="${hairColor}"/><path d="M35 17 Q50 12 65 20" fill="none" stroke="#f0d484" stroke-width="2.4" stroke-linecap="round"/>`;
  } else if (hairStyle === 'lorena_blonde') {
    hairFront = `<path d="M23 42 C21 20 33 10 51 10 C69 10 79 20 77 41 C74 28 66 22 55 21 C43 20 33 25 27 36 C24 42 22 49 23 42 Z" fill="${hairColor}"/><path d="M33 17 Q49 12 66 20" fill="none" stroke="#fff3c4" stroke-width="2.2" stroke-linecap="round" opacity="0.72"/><path d="M26 30 Q35 22 46 21" fill="none" stroke="#9e7738" stroke-width="1.4" stroke-linecap="round" opacity="0.4"/>`;
  }

  let glassesSvg = '';
  if (glasses === 'round') {
    glassesSvg = `<circle cx="39.5" cy="43" r="6.5" fill="none" stroke="#181a1d" stroke-width="2.2"/><circle cx="60.5" cy="43" r="6.5" fill="none" stroke="#181a1d" stroke-width="2.2"/><line x1="46" y1="43" x2="54" y2="43" stroke="#181a1d" stroke-width="2.2"/>`;
  } else if (glasses === 'square') {
    glassesSvg = `<rect x="32" y="38" width="15" height="10" rx="2.5" fill="none" stroke="#181a1d" stroke-width="2.4"/><rect x="53" y="38" width="15" height="10" rx="2.5" fill="none" stroke="#181a1d" stroke-width="2.4"/><line x1="47" y1="42.5" x2="53" y2="42.5" stroke="#181a1d" stroke-width="2.2"/>`;
  } else if (glasses === 'sun') {
    glassesSvg = `<rect x="31.5" y="38" width="15.5" height="10" rx="3" fill="#15181c" stroke="#d4af37" stroke-width="1.6"/><rect x="53" y="38" width="15.5" height="10" rx="3" fill="#15181c" stroke="#d4af37" stroke-width="1.6"/><line x1="47" y1="42" x2="53" y2="42" stroke="#d4af37" stroke-width="1.8"/>`;
  } else if (glasses === 'valeria_cateye') {
    glassesSvg = `<path d="M29 40 L46 40.5 L45 48.5 Q37 50 30.5 47 Z" fill="none" stroke="#9e1c34" stroke-width="2.4" stroke-linejoin="round"/><path d="M71 40 L54 40.5 L55 48.5 Q63 50 69.5 47 Z" fill="none" stroke="#9e1c34" stroke-width="2.4" stroke-linejoin="round"/><line x1="46" y1="42" x2="54" y2="42" stroke="#9e1c34" stroke-width="2"/>`;
  } else if (glasses === 'maribel_redsun') {
    glassesSvg = `<path d="M27.5 39.5 Q37.5 36.5 47.5 40.2 Q47.2 48.2 38.2 49.2 Q29.5 49.2 27.5 39.5 Z" fill="rgba(48, 18, 26, 0.72)" stroke="#b82332" stroke-width="2.5" stroke-linejoin="round"/><path d="M72.5 39.5 Q62.5 36.5 52.5 40.2 Q52.8 48.2 61.8 49.2 Q70.5 49.2 72.5 39.5 Z" fill="rgba(48, 18, 26, 0.72)" stroke="#b82332" stroke-width="2.5" stroke-linejoin="round"/><path d="M47.3 41 Q50 39.6 52.7 41" fill="none" stroke="#b82332" stroke-width="2.3" stroke-linecap="round"/>`;
  } else if (glasses === 'sercongo_wayfarer') {
    glassesSvg = `<path d="M27.5 39.5 Q37.5 37 48 40.5 L46 50.5 Q37 53 29.5 49.5 Z" fill="none" stroke="#111316" stroke-width="3" stroke-linejoin="round"/><path d="M52 40.5 Q62.5 37 72.5 39.5 L70.5 49.5 Q63 53 54 50.5 Z" fill="none" stroke="#111316" stroke-width="3" stroke-linejoin="round"/><line x1="47.5" y1="42" x2="52.5" y2="42" stroke="#111316" stroke-width="2.8"/>`;
  }

  let bxL = 29.5;
  let bxR = 70.5;
  let by = 76.5;
  let beardCurve = `Q32 76 50 78 Q68 76 ${bxR} 53`;
  if (faceShape === 'nico_oval') {
    facePath =
      'M29.5 48 C29.5 28 33.5 21 50 21 C66.5 21 70.5 28 70.5 48 C70.5 67 62 77 50 77 C38 77 29.5 67 29.5 48 Z';
  } else if (faceShape === 'round') {
    bxL = 26.5;
    bxR = 73.5;
    by = 77.5;
    beardCurve = `Q29.5 76.5 50 78.5 Q70.5 76.5 ${bxR} 53`;
  } else if (faceShape === 'square') {
    bxL = 27.8;
    bxR = 72.2;
    by = 76.5;
    beardCurve = `L28.5 64 Q30 76 50 77.5 Q70 76 71.5 64 L${bxR} 53`;
  } else if (faceShape === 'chubby') {
    bxL = 25.5;
    bxR = 74.5;
    by = 78.5;
    beardCurve = `Q28.5 77.5 50 79.5 Q71.5 77.5 ${bxR} 53`;
  }

  let beardBaseSvg = '';
  const beardTop = `Q50 56.5 ${bxL} 53`;
  if (beardBase === 'beard') {
    beardBaseSvg = `<path d="M${bxL} 53 ${beardCurve} ${beardTop} Z" fill="${facialHairColor}" opacity="0.88"/>`;
  } else if (beardBase === 'stubble') {
    beardBaseSvg = `<path d="M${bxL} 53 ${beardCurve} ${beardTop} Z" fill="${facialHairColor}" opacity="0.32"/>`;
  } else if (beardBase === 'nico_beard') {
    const nicoCurve =
      faceShape === 'nico_oval' || faceShape === 'oval'
        ? `Q31.5 78 50 80 Q68.5 78 ${bxR} 51`
        : beardCurve;
    beardBaseSvg = `<path d="M${bxL} 51 ${nicoCurve} Q62 60 50 60 Q38 60 ${bxL} 51 Z" fill="${facialHairColor}" opacity="0.72"/><path d="M37.5 58 Q50 54.5 62.5 58 Q64.5 68.5 59.5 76 Q55 79.5 50 79.5 Q45 79.5 40.5 76 Q35.5 68.5 37.5 58 Z" fill="${facialHairColor}" opacity="0.9"/>`;
  } else if (beardBase === 'sercongo_beard') {
    beardBaseSvg = `<path d="M${bxL} 53 L${bxL} 59 C${bxL} 71 ${bxL + 6} ${by} 50 ${by} C${bxR - 6} ${by} ${bxR} 71 ${bxR} 59 L${bxR} 53 ${beardTop} Z" fill="${facialHairColor}" opacity="0.88"/><path d="M37 57.5 Q50 56 63 57.5 Q65 71 60 80 Q55 84 50 84 Q45 84 40 80 Q35 71 37 57.5 Z" fill="${facialHairColor}"/>`;
  }

  let facialAccentSvg = '';
  if (facialAccent === 'mustache') {
    facialAccentSvg = `<path d="M38 58 Q44 54 50 57 Q56 54 62 58 Q56 61 50 59 Q44 61 38 58 Z" fill="${facialHairColor}"/>`;
  } else if (facialAccent === 'handlebar') {
    facialAccentSvg = `<path d="M34 56 Q37 60 42 58 Q46 55.5 50 57.5 Q54 55.5 58 58 Q63 60 66 56 Q64 62 58 60 Q54 58.5 50 59.5 Q46 58.5 42 60 Q36 62 34 56 Z" fill="${facialHairColor}"/>`;
  } else if (facialAccent === 'nico_goatee') {
    facialAccentSvg = `<path d="M37.5 58 Q50 54.5 62.5 58 Q64.5 68.5 59.5 76 Q55 79.5 50 79.5 Q45 79.5 40.5 76 Q35.5 68.5 37.5 58 Z" fill="${facialHairColor}"/><polygon points="46,70.5 54,70.5 57,73.5 55.5,77.5 50,79 44.5,77.5 43,73.5" fill="#9c9792" opacity="0.88"/><polygon points="47.5,72 52.5,72 54.5,74.2 53,76.8 50,77.6 47,76.8 45.5,74.2" fill="#bfbab5" opacity="0.65"/>`;
  } else if (facialAccent === 'anchor') {
    facialAccentSvg = `<path d="M38 58 Q44 54 50 57 Q56 54 62 58 Q56 61 50 59 Q44 61 38 58 Z" fill="${facialHairColor}"/><path d="M41 68 Q50 75 59 68 Q56 76 50 ${by} Q44 76 41 68 Z" fill="${facialHairColor}"/>`;
  }
  const facialHairSvg = `${beardBaseSvg}${facialAccentSvg}`;

  const shirtSvg = renderShirtSVG(shirtStyle, shirt, skin);

  let detailSvg = '';
  if (detail === 'freckles') {
    detailSvg = `<circle cx="35" cy="52" r="0.9" fill="#b77756"/><circle cx="38" cy="54" r="0.9" fill="#b77756"/><circle cx="65" cy="52" r="0.9" fill="#b77756"/><circle cx="62" cy="54" r="0.9" fill="#b77756"/>`;
  } else if (detail === 'blush') {
    detailSvg = `<ellipse cx="34.5" cy="54" rx="5.2" ry="2.8" fill="#e67e7e" opacity="0.42"/><ellipse cx="65.5" cy="54" rx="5.2" ry="2.8" fill="#e67e7e" opacity="0.42"/>`;
  } else if (detail === 'piercings') {
    detailSvg = `<circle cx="34" cy="34.5" r="1.2" fill="#d8dee9"/><circle cx="36.2" cy="35.3" r="1.1" fill="#d8dee9"/><circle cx="52.6" cy="53" r="1.4" fill="none" stroke="#d8dee9" stroke-width="1.2"/><circle cx="55.2" cy="67.5" r="1.2" fill="#d8dee9"/>`;
  }

  let earLeft = '';
  let earRight = '';
  const lx = (29 - earOffset).toFixed(1);
  const rx = (71 + earOffset).toFixed(1);
  if (earType === 'small') {
    earLeft = `<ellipse cx="${lx}" cy="49" rx="2.6" ry="4.4" fill="${skin}"/>`;
    earRight = `<ellipse cx="${rx}" cy="49" rx="2.6" ry="4.4" fill="${skin}"/>`;
  } else if (earType === 'round') {
    earLeft = `<circle cx="${lx}" cy="49" r="4.5" fill="${skin}"/>`;
    earRight = `<circle cx="${rx}" cy="49" r="4.5" fill="${skin}"/>`;
  } else if (earType === 'pointed') {
    earLeft = `<path d="M${lx} 43 L${(Number(lx) - 5.5).toFixed(1)} 40 L${(Number(lx) - 1.5).toFixed(1)} 54 Z" fill="${skin}"/>`;
    earRight = `<path d="M${rx} 43 L${(Number(rx) + 5.5).toFixed(1)} 40 L${(Number(rx) + 1.5).toFixed(1)} 54 Z" fill="${skin}"/>`;
  } else if (earType === 'earrings') {
    earLeft = `<ellipse cx="${lx}" cy="49" rx="3.6" ry="6" fill="${skin}"/><circle cx="${(Number(lx) - 0.8).toFixed(1)}" cy="55.5" r="2.1" fill="none" stroke="#f4c542" stroke-width="1.3"/>`;
    earRight = `<ellipse cx="${rx}" cy="49" rx="3.6" ry="6" fill="${skin}"/><circle cx="${(Number(rx) + 0.8).toFixed(1)}" cy="55.5" r="2.1" fill="none" stroke="#f4c542" stroke-width="1.3"/>`;
  } else if (earType === 'detailed') {
    earLeft = `<ellipse cx="${lx}" cy="50" rx="3.8" ry="6.6" fill="${skin}"/><ellipse cx="${(Number(lx) + 0.3).toFixed(1)}" cy="50.5" rx="1.8" ry="3.4" fill="rgba(160,90,60,0.28)"/>`;
    earRight = `<ellipse cx="${rx}" cy="50" rx="3.8" ry="6.6" fill="${skin}"/><ellipse cx="${(Number(rx) - 0.3).toFixed(1)}" cy="50.5" rx="1.8" ry="3.4" fill="rgba(160,90,60,0.28)"/>`;
  } else {
    earLeft = `<ellipse cx="${lx}" cy="49" rx="3.6" ry="6" fill="${skin}"/>`;
    earRight = `<ellipse cx="${rx}" cy="49" rx="3.6" ry="6" fill="${skin}"/>`;
  }

  let noseSvg = '';
  if (noseType === 'button') {
    noseSvg = `<ellipse cx="50" cy="52" rx="3.4" ry="2.4" fill="rgba(160,90,60,0.32)"/>`;
  } else if (noseType === 'sharp') {
    noseSvg = `<path d="M50 40 L53.5 54 L48 54.5 Z" fill="rgba(160,90,60,0.3)"/>`;
  } else if (noseType === 'wide') {
    noseSvg = `<path d="M50 44 L56 54.5 Q50 57.5 44 54.5 Z" fill="rgba(160,90,60,0.3)"/>`;
  } else if (noseType === 'long') {
    noseSvg = `<path d="M50 40 L54 57 Q50 59.5 46 57 Z" fill="rgba(160,90,60,0.3)"/>`;
  } else if (noseType === 'nico_nose') {
    noseSvg = `<path d="M50 42 L56.5 55 Q50 57.5 43.5 55 Z" fill="#d68b6c" stroke="#c3795b" stroke-width="0.6" stroke-linejoin="round"/>`;
  } else {
    noseSvg = `<path d="M50 43 L54 54 Q50 56 46 54 Z" fill="rgba(160,90,60,0.28)"/>`;
  }

  const hasBeardBase = beardBase !== 'none' || facialAccent === 'nico_goatee';
  const showSoulPatch =
    facialAccent === 'soul_patch' ||
    facialAccent === 'nico_goatee' ||
    (hasBeardBase && facialAccent === 'none');
  const mouthOpts =
    hasBeardBase || facialAccent === 'soul_patch'
      ? {
          underBeardSkin: hasBeardBase ? skin : '',
          soulPatchColor: showSoulPatch ? facialHairColor : '',
          soulPatchOpacity:
            facialAccent === 'soul_patch'
              ? 1
              : beardBase === 'stubble'
                ? 0.32
                : 1,
        }
      : {};
  let mouthSvg = '';
  if (mouthType === 'dark_halo') {
    mouthSvg = mouthSVG(50, 64, { rx: 5.4, ry: 3.1, fill: '#231815', halo: skin, ...mouthOpts });
  } else if (mouthType === 'double_arch') {
    mouthSvg = mouthSVG(50, 64, { rx: 4.1, ry: 1.8, fill: '#2b0f15', lip: lipColor, ...mouthOpts });
  } else if (mouthType === 'rosy') {
    mouthSvg = mouthSVG(50, 64, { rx: 5.6, ry: 2.9, fill: lipColor === '#2a1915' ? '#c85b5a' : lipColor, restLine: false, ...mouthOpts });
  } else {
    mouthSvg = mouthSVG(50, 64, { rx: 5.4, ry: 3.0, fill: '#231815', ...mouthOpts });
  }

  let hatSvg = '';
  if (hatType === 'cap') {
    hatSvg = `<path d="M25.5 34 C26.5 15 36 10 50 10 C64 10 73.5 15 74.5 34 Z" fill="${hatColor}"/><path d="M23 34 Q50 28 80 36 Q62 40 23 34 Z" fill="rgba(0,0,0,0.28)"/><path d="M23 34 Q50 28 80 36 Q62 39 23 34 Z" fill="${hatColor}" opacity="0.85"/>`;
  } else if (hatType === 'cap_side') {
    hatSvg = `<path d="M25.5 34 C26.5 15 36 10 50 10 C64 10 73.5 15 74.5 34 Z" fill="${hatColor}"/><path d="M48 31 Q68 24 85 33 Q67 38 48 34 Z" fill="rgba(0,0,0,0.28)"/><path d="M48 31 Q68 24 85 33 Q67 36.5 48 33.5 Z" fill="${hatColor}" opacity="0.88"/>`;
  } else if (hatType === 'cap_back') {
    hatSvg = `<path d="M25.5 34 C26.5 15 36 10 50 10 C64 10 73.5 15 74.5 34 Z" fill="${hatColor}"/><path d="M39 29 Q50 24 61 29 L61 33 Q50 30 39 33 Z" fill="rgba(255,255,255,0.22)"/><path d="M22 33 Q33 36 42 34 L36 30 Z" fill="rgba(0,0,0,0.26)"/>`;
  } else if (hatType === 'beanie') {
    hatSvg = `<circle cx="50" cy="8.5" r="4.5" fill="${hatColor}"/><path d="M26 32 C26 14 36 9 50 9 C64 9 74 14 74 32 Z" fill="${hatColor}"/><rect x="25" y="27" width="50" height="7" rx="3.2" fill="rgba(0,0,0,0.22)"/><rect x="25" y="27" width="50" height="7" rx="3.2" fill="${hatColor}" opacity="0.85"/>`;
  } else if (hatType === 'fedora') {
    hatSvg = `<path d="M31 28 L35 12 Q50 8 65 12 L69 28 Z" fill="${hatColor}"/><rect x="31" y="23.5" width="38" height="3.8" fill="rgba(0,0,0,0.38)"/><ellipse cx="50" cy="28.5" rx="32" ry="4.5" fill="${hatColor}"/><ellipse cx="50" cy="28.5" rx="32" ry="4.5" fill="rgba(0,0,0,0.18)"/>`;
  } else if (hatType === 'bucket') {
    hatSvg = `<path d="M30 27 L34 12 Q50 9 66 12 L70 27 Z" fill="${hatColor}"/><path d="M20 33 Q50 24 80 33 L72 27 Q50 23 28 27 Z" fill="${hatColor}"/><path d="M20 33 Q50 24 80 33 L72 27 Q50 23 28 27 Z" fill="rgba(0,0,0,0.16)"/>`;
  }

  let browLeft = '';
  let browRight = '';
  let browCenter = '';
  const bw = browType === 'thick' ? browWidth + 1.1 : browWidth;
  if (browType === 'arched') {
    browLeft = `<path d="M33 36.5 Q39.5 31 46 34.5" fill="none" stroke="${browColor}" stroke-width="${bw}" stroke-linecap="round"/>`;
    browRight = `<path d="M54 34.5 Q60.5 31 67 36.5" fill="none" stroke="${browColor}" stroke-width="${bw}" stroke-linecap="round"/>`;
  } else if (browType === 'flat') {
    browLeft = `<path d="M32.5 35 L46 35" fill="none" stroke="${browColor}" stroke-width="${bw}" stroke-linecap="round"/>`;
    browRight = `<path d="M54 35 L67.5 35" fill="none" stroke="${browColor}" stroke-width="${bw}" stroke-linecap="round"/>`;
  } else if (browType === 'nico_brows') {
    browLeft = `<path d="M30 36 Q39 30 47 32" fill="none" stroke="${browColor}" stroke-width="${bw}" stroke-linecap="round"/>`;
    browRight = `<path d="M53 32 Q61 30 70 36" fill="none" stroke="${browColor}" stroke-width="${bw}" stroke-linecap="round"/>`;
  } else if (browType === 'unibrow') {
    browLeft = `<path d="M32.5 36 Q39.5 33 46.5 35" fill="none" stroke="${browColor}" stroke-width="${bw}" stroke-linecap="round"/>`;
    browRight = `<path d="M53.5 35 Q60.5 33 67.5 36" fill="none" stroke="${browColor}" stroke-width="${bw}" stroke-linecap="round"/>`;
    browCenter = `<path d="M46 35 Q50 35.8 54 35" fill="none" stroke="${browColor}" stroke-width="${Math.max(1.4, bw * 0.85)}" stroke-linecap="round"/>`;
  } else {
    browLeft = `<path d="M33 36 Q39.5 33 46 35" fill="none" stroke="${browColor}" stroke-width="${bw}" stroke-linecap="round"/>`;
    browRight = `<path d="M54 35 Q60.5 33 67 36" fill="none" stroke="${browColor}" stroke-width="${bw}" stroke-linecap="round"/>`;
  }

  let eyeLeft = '';
  let eyeRight = '';
  if (eyeType === 'round') {
    eyeLeft = `<circle cx="39.5" cy="43" r="4.3" fill="#ffffff"/><circle cx="39.5" cy="43" r="2.3" fill="${eyeColor}"/><circle cx="40.4" cy="42.1" r="0.8" fill="#ffffff"/>`;
    eyeRight = `<circle cx="60.5" cy="43" r="4.3" fill="#ffffff"/><circle cx="60.5" cy="43" r="2.3" fill="${eyeColor}"/><circle cx="61.4" cy="42.1" r="0.8" fill="#ffffff"/>`;
  } else if (eyeType === 'almond') {
    eyeLeft = `<ellipse cx="39.5" cy="43" rx="4.4" ry="3.2" fill="#ffffff"/><circle cx="39.8" cy="43" r="2.1" fill="${eyeColor}"/><circle cx="40.6" cy="42.2" r="0.7" fill="#ffffff"/><path d="M33.2 41.6 Q39.5 38.2 44.5 42.2" fill="none" stroke="#16100e" stroke-width="1.9" stroke-linecap="round"/>`;
    eyeRight = `<ellipse cx="60.5" cy="43" rx="4.4" ry="3.2" fill="#ffffff"/><circle cx="60.2" cy="43" r="2.1" fill="${eyeColor}"/><circle cx="61.0" cy="42.2" r="0.7" fill="#ffffff"/><path d="M55.5 42.2 Q60.5 38.2 66.8 41.6" fill="none" stroke="#16100e" stroke-width="1.9" stroke-linecap="round"/>`;
  } else if (eyeType === 'halfmoon') {
    eyeLeft = `<path d="M35 43.5 Q39.5 38.5 44 43.5" fill="none" stroke="#1e1a18" stroke-width="2.2" stroke-linecap="round"/>`;
    eyeRight = `<path d="M56 43.5 Q60.5 38.5 65 43.5" fill="none" stroke="#1e1a18" stroke-width="2.2" stroke-linecap="round"/>`;
  } else if (eyeType === 'sleepy') {
    eyeLeft = `<ellipse cx="39.5" cy="43.5" rx="4.2" ry="2.2" fill="#ffffff"/><circle cx="39.5" cy="43.5" r="1.7" fill="${eyeColor}"/><path d="M35 41.8 L44 41.8" stroke="#1e1a18" stroke-width="1.6" stroke-linecap="round"/>`;
    eyeRight = `<ellipse cx="60.5" cy="43.5" rx="4.2" ry="2.2" fill="#ffffff"/><circle cx="60.5" cy="43.5" r="1.7" fill="${eyeColor}"/><path d="M56 41.8 L65 41.8" stroke="#1e1a18" stroke-width="1.6" stroke-linecap="round"/>`;
  } else {
    eyeLeft = `<ellipse cx="39.5" cy="43" rx="4.2" ry="3.5" fill="#ffffff"/><circle cx="39.5" cy="43" r="2.1" fill="${eyeColor}"/>`;
    eyeRight = `<ellipse cx="60.5" cy="43" rx="4.2" ry="3.5" fill="#ffffff"/><circle cx="60.5" cy="43" r="2.1" fill="${eyeColor}"/>`;
  }

  return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg" style="background:${bgColor};">
    ${hairBack}
    ${shirtSvg}
    <g transform="translate(0, ${earY})">
      <g transform="translate(${lx}, 49) scale(${earScale}) translate(${-lx}, -49)">${earLeft}</g>
      <g transform="translate(${rx}, 49) scale(${earScale}) translate(${-rx}, -49)">${earRight}</g>
    </g>
    <path d="${facePath}" fill="${skin}"/>
    ${hairFront}
    ${hatSvg}
    <g class="speaker-brows">
      <g><g transform="translate(${(-browGap).toFixed(1)}, 0)">${browLeft}</g></g>
      <g><g transform="translate(${browGap.toFixed(1)}, 0)">${browRight}</g></g>
      ${browCenter}
    </g>
    <g class="speaker-eyes">
      <g><g transform="translate(${(39.5 - eyeGap).toFixed(1)}, 43) scale(${eyeScale}) translate(-39.5, -43)"><g class="eye-open">${eyeLeft}</g><path class="eye-closed" d="M35.2 43 Q39.5 45.2 43.8 43" fill="none" stroke="#1b1816" stroke-width="2.1" stroke-linecap="round"/></g></g>
      <g><g transform="translate(${(60.5 + eyeGap).toFixed(1)}, 43) scale(${eyeScale}) translate(-60.5, -43)"><g class="eye-open">${eyeRight}</g><path class="eye-closed" d="M56.2 43 Q60.5 45.2 64.8 43" fill="none" stroke="#1b1816" stroke-width="2.1" stroke-linecap="round"/></g></g>
    </g>
    ${detailSvg}
    <g transform="translate(0, ${glassesY})">${glassesSvg}</g>
    ${facialHairSvg}
    <g transform="translate(50, ${(50 + noseY).toFixed(1)}) scale(${noseScale}) translate(-50, -50)">${noseSvg}</g>
    <g transform="translate(50, ${(64 + mouthY).toFixed(1)}) scale(${mouthScale}) translate(-50, -64)">${mouthSvg}</g>
  </svg>`;
}

export const PORTRAIT_IDS = [
  { id: 'elllaut', name: 'Nico' },
  { id: 'girasol', name: 'Curtis' },
  { id: 'raco', name: 'Guille' },
  { id: 'bendito', name: 'Valeria' },
  { id: 'noupinet', name: 'Sercongo' },
  { id: 'poriol', name: 'Maribel' },
  { id: 'cafealba', name: 'Lorena' },
  { id: 'playasangabriel', name: 'Kai' },
];
