// Shared animated rival portraits (used by play3d.js and preview-personajes.html)
function mouthSVG(cx, cy, { rx = 5.4, ry = 3.0, fill = '#231815', halo = '', lip = '' } = {}) {
  const w = rx * 1.15;
  const haloAttr = halo ? `stroke="${halo}" stroke-width="3.2" paint-order="stroke"` : '';
  const talkContent = lip
    ? `<g class="speaker-mouth">
         <path d="M${cx - w * 1.05} ${cy - 0.3} Q${cx - w * 0.45} ${cy - 2.6} ${cx} ${cy - 1.3} Q${cx + w * 0.45} ${cy - 2.6} ${cx + w * 1.05} ${cy - 0.3} Q${cx + w * 0.45} ${cy + 3.2} ${cx} ${cy + 3.2} Q${cx - w * 0.45} ${cy + 3.2} ${cx - w * 1.05} ${cy - 0.3} Z" fill="${lip}"/>
         <ellipse cx="${cx}" cy="${cy + 0.2}" rx="${rx}" ry="${ry}" fill="${fill}"/>
       </g>`
    : `<ellipse class="speaker-mouth" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" ${haloAttr}/>`;

  const lipStroke = (d, extraWidth = 0) =>
    lip ? `<path d="${d}" fill="none" stroke="${lip}" stroke-width="${4.2 + extraWidth}" stroke-linecap="round" stroke-linejoin="round"/>` : '';
  const haloStroke = (d) =>
    halo ? `<path d="${d}" fill="none" stroke="${halo}" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>` : '';

  const smilePath = `M${cx - w} ${cy - 0.6} Q${cx} ${cy + 5.0} ${cx + w} ${cy - 0.6}`;
  const frownPath = `M${cx - w * 0.9} ${cy + 2.2} Q${cx} ${cy - 2.8} ${cx + w * 0.9} ${cy + 2.2}`;
  const smirkPath = `M${cx - w * 0.85} ${cy + 0.8} Q${cx + 0.8} ${cy + 1.8} ${cx + w} ${cy - 2.0}`;
  const tensePath = `M${cx - w} ${cy} Q${cx - w * 0.5} ${cy - 1.4} ${cx} ${cy} Q${cx + w * 0.5} ${cy + 1.4} ${cx + w} ${cy}`;

  return `<g class="speaker-mouth-wrap">
    <g class="mouth-shape mouth-talk">${talkContent}</g>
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
      ${halo ? `<ellipse cx="${cx}" cy="${cy + 0.3}" rx="3.3" ry="4.1" fill="${halo}"/>` : ''}
      ${lip ? `<ellipse cx="${cx}" cy="${cy + 0.3}" rx="4.2" ry="4.8" fill="${lip}"/>` : ''}
      <ellipse cx="${cx}" cy="${cy + 0.3}" rx="2.6" ry="3.4" fill="${fill}"/>
    </g>
    <g class="mouth-shape mouth-tense">
      ${haloStroke(tensePath)}
      ${lipStroke(tensePath)}
      <path d="${tensePath}" fill="none" stroke="${fill}" stroke-width="1.9" stroke-linecap="round"/>
    </g>
  </g>`;
}

export function portraitSVG(size = 92, barId = 'girasol') {
  if (barId === 'noupinet') {
    // Sercongo: slightly more oval wider face, side-parted curly hair, bigger Wayfarer glasses, higher eyes, longer nose, full mustache+goatee ring
    return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
      <path d="M10 98 Q18 76 50 76 Q82 76 90 98 Z" fill="#1e2226"/>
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
        <ellipse cx="38.8" cy="44.5" rx="4.5" ry="3.4" fill="#ffffff"/>
        <ellipse cx="61.2" cy="44.5" rx="4.5" ry="3.4" fill="#ffffff"/>
        <circle cx="38.3" cy="44.5" r="2.0" fill="#25211e"/>
        <circle cx="61.7" cy="44.5" r="2.0" fill="#25211e"/>
      </g>
      <!-- Bigger thick Wayfarer glasses -->
      <path d="M26.5 39.5 Q37.5 37 48.2 40.5 L46 51.5 Q37 54 28.5 50.5 Z" fill="none" stroke="#111316" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M51.8 40.5 Q62.5 37 73.5 39.5 L71.5 50.5 Q63 54 54 51.5 Z" fill="none" stroke="#111316" stroke-width="3.2" stroke-linejoin="round"/>
      <line x1="47.5" y1="42" x2="52.5" y2="42" stroke="#111316" stroke-width="3.0"/>
      <!-- Shorter jawline beard + lower, longer goatee (perilla) extending past the beard -->
      <path d="M26 51 L26 59 C26 71.5 33 76 50 76 C67 76 74 71.5 74 59 L74 51 Q64 60 50 60 Q36 60 26 51 Z" fill="#3c3734"/>
      <path d="M36 58 Q43 56 50 57 Q57 56 64 58 Q66.5 71 61 81 Q55.5 85.5 50 85.5 Q44.5 85.5 39 81 Q33.5 71 36 58 Z" fill="#2d2926"/>
      <ellipse cx="50" cy="69.5" rx="8.6" ry="5.8" fill="#e5b38d"/>
      <path d="M39 76 Q50 85 61 76 Q56 83 50 84 Q44 83 39 76 Z" fill="#8b8681" opacity="0.72"/>
      <!-- Longer nose -->
      <path d="M50 43.5 L55.5 56 Q50 58.5 44.5 56 Z" fill="#d48d6d" stroke-linejoin="round"/>
      <!-- Animated mouth inside goatee circle -->
      ${mouthSVG(50, 68.5, { rx: 5.4, ry: 2.9, fill: '#221714', halo: '#e5b38d' })}
    </svg>`;
  }
  if (barId === 'bendito') {
    // Valeria "La Marquesa": sleek dark-chestnut asymmetrical bob, pearl-and-gold earrings, tailored blazer over burgundy silk V-neck, winged eyeliner, crimson lips
    return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
      <!-- Sleek bob hair back volume -->
      <path d="M23 36 C21 16 33 8 50 8 C68 8 79 17 78 39 C78 57 75 71 68 77 L31 77 C25 71 23 55 23 36 Z" fill="#231613"/>
      <!-- Graceful neck & silk blouse + tailored blazer lapels -->
      <path d="M43.5 69 L56.5 69 L58 84 L42 84 Z" fill="#e5b694"/>
      <path d="M14 98 Q22 78 43 77 L50 91 L57 77 Q78 78 86 98 Z" fill="#18151a"/>
      <path d="M42.5 77 L50 92 L57.5 77 Q50 80 42.5 77 Z" fill="#6e1b2e"/>
      <path d="M36 78 L47 94 L42.5 77 Z" fill="#28232b"/>
      <path d="M64 78 L53 94 L57.5 77 Z" fill="#28232b"/>
      <!-- Delicate gold pendant necklace -->
      <path d="M43.5 77.5 Q50 84.5 56.5 77.5" fill="none" stroke="#e5c16c" stroke-width="1.1"/>
      <circle cx="50" cy="83.2" r="1.5" fill="#f3d689"/>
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
        <ellipse cx="39.5" cy="42.5" rx="4.4" ry="3.2" fill="#ffffff"/>
        <ellipse cx="60.5" cy="42.5" rx="4.4" ry="3.2" fill="#ffffff"/>
        <circle cx="39.8" cy="42.5" r="2.1" fill="#2c1d16"/>
        <circle cx="60.2" cy="42.5" r="2.1" fill="#2c1d16"/>
        <circle cx="40.6" cy="41.7" r="0.7" fill="#ffffff"/>
        <circle cx="61.0" cy="41.7" r="0.7" fill="#ffffff"/>
        <path d="M33.2 41.2 Q39.5 37.8 44.5 41.8" fill="none" stroke="#16100e" stroke-width="1.9" stroke-linecap="round"/>
        <path d="M55.5 41.8 Q60.5 37.8 66.8 41.2" fill="none" stroke="#16100e" stroke-width="1.9" stroke-linecap="round"/>
      </g>
      <!-- Refined slender nose -->
      <path d="M50 42.5 L53 53.8 Q50 55.4 47 53.8 Z" fill="#daa07f" stroke-linejoin="round"/>
      <!-- Beauty mark & crimson-berry lipstick framing animated mouth -->
      <circle cx="60.5" cy="58.5" r="0.85" fill="#3a231d"/>
      ${mouthSVG(50, 63.0, { rx: 3.9, ry: 1.6, fill: '#2b0f15', lip: '#982235' })}
    </svg>`;
  }
  if (barId === 'raco') {
    // Curtis "El Cultureta": bald shaved head, big dark Ray-Ban Wayfarer glasses, long thick scruffy salt-and-pepper beard
    return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
      <path d="M16 98 Q24 78 50 78 Q76 78 84 98 Z" fill="#23272c"/>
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
        <ellipse cx="39" cy="41" rx="4.2" ry="3.5" fill="#ffffff"/>
        <ellipse cx="61" cy="41" rx="4.2" ry="3.5" fill="#ffffff"/>
        <circle cx="39" cy="41" r="2.1" fill="#1b1816"/>
        <circle cx="61" cy="41" r="2.1" fill="#1b1816"/>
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
    </svg>`;
  }
  // Default: Nico "Chicocalla"
  return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
    <path d="M18 98 Q24 76 50 76 Q76 76 82 98 Z" fill="#2d3237"/>
    <ellipse cx="29" cy="50" rx="3.8" ry="6.6" fill="#dba47e"/>
    <ellipse cx="71" cy="50" rx="3.8" ry="6.6" fill="#dba47e"/>
    <ellipse cx="29.3" cy="50.5" rx="1.8" ry="3.4" fill="#c78c68"/>
    <ellipse cx="70.7" cy="50.5" rx="1.8" ry="3.4" fill="#c78c68"/>
    <path d="M29.5 48 C29.5 28 33.5 21 50 21 C66.5 21 70.5 28 70.5 48 C70.5 67 62 77 50 77 C38 77 29.5 67 29.5 48 Z" fill="#e8bc96"/>
    <path d="M29 40 C27.5 23 32 13 42 12 C49 8 58 10 64 13 C71 17 72.5 26 71 40 C69 27 64 22 50 22 C36 22 31 27 29 40 Z" fill="#1d1a19"/>
    <path d="M36 15 Q48 7 63 14 Q55 12 45 14 Z" fill="#2b2725"/>
    <path d="M34 19 Q45 13 56 17" fill="none" stroke="#8e8984" stroke-width="1.6" stroke-linecap="round" opacity="0.85"/>
    <path d="M60 18 Q66.5 21.5 68.5 27.5" fill="none" stroke="#8e8984" stroke-width="1.5" stroke-linecap="round" opacity="0.8"/>
    <g class="speaker-brows">
      <path d="M30 36 Q39 30 47 32" fill="none" stroke="#241e1a" stroke-width="3.8" stroke-linecap="round"/>
      <path d="M53 32 Q61 30 70 36" fill="none" stroke="#241e1a" stroke-width="3.8" stroke-linecap="round"/>
    </g>
    <g class="speaker-eyes">
      <ellipse cx="39.5" cy="43" rx="4.4" ry="3.8" fill="#ffffff"/>
      <ellipse cx="60.5" cy="43" rx="4.4" ry="3.8" fill="#ffffff"/>
      <circle cx="39.5" cy="43" r="2.2" fill="#1b1816"/>
      <circle cx="60.5" cy="43" r="2.2" fill="#1b1816"/>
    </g>
    <rect x="32" y="38" width="15" height="10.5" rx="3" fill="none" stroke="#15171a" stroke-width="2.6"/>
    <rect x="53" y="38" width="15" height="10.5" rx="3" fill="none" stroke="#15171a" stroke-width="2.6"/>
    <line x1="47" y1="42.5" x2="53" y2="42.5" stroke="#15171a" stroke-width="2.4"/>
    <path d="M29.5 51 Q31.5 78 50 80 Q68.5 78 70.5 51 Q62 60 50 60 Q38 60 29.5 51 Z" fill="#48423e"/>
    <path d="M37.5 58 Q50 54.5 62.5 58 Q64.5 68.5 59.5 76 Q55 79.5 50 79.5 Q45 79.5 40.5 76 Q35.5 68.5 37.5 58 Z" fill="#35302d"/>
    <ellipse cx="50" cy="65.5" rx="7.8" ry="5.0" fill="#e8bc96"/>
    <path d="M40 71.5 Q50 80 60 71.5 Q55 78.5 50 79 Q45 78.5 40 71.5 Z" fill="#9c9792" opacity="0.92"/>
    <path d="M43 74.5 Q50 79.5 57 74.5" fill="none" stroke="#c3beb9" stroke-width="1.4" stroke-linecap="round" opacity="0.75"/>
    <path d="M50 42 L56.5 55 Q50 57.5 43.5 55 Z" fill="#d68b6c" stroke="#c3795b" stroke-width="0.6" stroke-linejoin="round"/>
    ${mouthSVG(50, 65, { rx: 5.4, ry: 3.1, fill: '#231815', halo: '#e8bc96' })}
  </svg>`;
}

export const PORTRAIT_IDS = [
  { id: 'girasol', name: 'Nico «Chicocalla»' },
  { id: 'raco', name: 'Curtis «El Cultureta»' },
  { id: 'bendito', name: 'Valeria «La Marquesa»' },
  { id: 'noupinet', name: 'Sercongo' },
];
