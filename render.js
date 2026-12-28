/* =========================================================
   PITCH KINGS — Render: SVG crests, portraits, autographs,
   relic fabric swatches, full card & pack HTML
   ========================================================= */
(function (root) {
  'use strict';

  const D = root.GAME_DATA;
  const E = root.ENGINE;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function isLight(hex) {
    const h = hex.replace('#', '');
    const r = parseInt(h.substr(0, 2), 16) / 255;
    const g = parseInt(h.substr(2, 2), 16) / 255;
    const b = parseInt(h.substr(4, 2), 16) / 255;
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return lum > 0.62;
  }

  function fallbackClub(name) {
    const palette = [['#1e40af', '#ffffff'], ['#b91c1c', '#ffffff'], ['#065f46', '#fde047'], ['#4c1d95', '#fbbf24'], ['#0f172a', '#38bdf8']];
    const p = palette[E.hashStr(name) % palette.length];
    return { name, c1: p[0], c2: p[1], crest: p[0], short: name.replace(/[^A-Z]/g, '').slice(0, 3).padEnd(3, name.slice(0, 3).toUpperCase()), pattern: 'solid' };
  }

  function getClub(player) {
    return D.CLUBS[player.club] || fallbackClub(player.club);
  }

  const SURNAME_MAP = {
    messi: 'MESSI', ronaldo: 'RONALDO', mbappe: 'MBAPPÉ', haaland: 'HAALAND', neymar: 'NEYMAR JR',
    debruyne: 'DE BRUYNE', kdb: 'DE BRUYNE', vvd: 'VAN DIJK', vinicius: 'VINÍCIUS JR', vini: 'VINÍCIUS JR',
    lautaro: 'LAUTARO', julian: 'ÁLVAREZ', bellingham: 'BELLINGHAM', pedri: 'PEDRI', gavi: 'GAVI',
    rodri: 'RODRI', yamal: 'YAMAL', saka: 'SAKA', foden: 'FODEN', palmer: 'PALMER', kane: 'KANE',
    salah: 'SALAH', lewandowski: 'LEWANDOWSKI', modric: 'MODRIĆ', wirtz: 'WIRTZ', musiala: 'MUSIALA',
    son: 'SON', r9: 'RONALDO', pele: 'PELÉ', maradona: 'MARADONA', zidane: 'ZIDANE', cruyff: 'CRUYFF',
    beckenbauer: 'BECKENBAUER', ronaldinho: 'RONALDINHO', xavi: 'XAVI', iniesta: 'INIESTA',
    xavi_simons: 'XAVI SIMONS', santi: 'S. GIMÉNEZ', araujo: 'ARAÚJO', edson: 'ÁLVAREZ',
    macallister: 'MAC ALLISTER', tchouameni: 'TCHOUAMÉNI', depaul: 'DE PAUL', ruben: 'R. DIAS',
    bernardo: 'B. SILVA', bruno: 'B. FERNANDES', james: 'JAMES', kvara: 'KVARATSKHELIA',
    calhanoglu: 'ÇALHANOĞLU', mbeumo: 'MBEUMO', aldawsari: 'AL-DAWSARI', griezmann: 'GRIEZMANN',
    dembele: 'DEMBÉLÉ', gyokeres: 'GYÖKERES', sesko: 'ŠEŠKO', vlahovic: 'VLAHOVIĆ', gvardiol: 'GVARDIOL',
    hincapie: 'HINCAPIÉ', caicedo: 'CAICEDO', valverde: 'VALVERDE', luisdiaz: 'L. DÍAZ',
    pulisic: 'PULISIC', davies: 'DAVIES', sonheung: 'SON', mainoo: 'MAINOO', doue: 'DOUÉ',
    brunog: 'BRUNO G.', nico: 'N. WILLIAMS', cubarsi: 'CUBARSÍ', estevao: 'ESTÊVÃO'
  };

  function surnameOf(player) {
    if (SURNAME_MAP[player.id]) return SURNAME_MAP[player.id];
    const parts = player.name.split(' ');
    return (parts[parts.length - 1] || player.name).toUpperCase();
  }

  function motifSVG(motif, color) {
    const c = color || 'currentColor';
    const paths = {
      star: 'M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.2 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z',
      burst: 'M12 1l2.4 5.6L20 3l-2 6.5L24 12l-6 2.5L20 21l-5.6-3.6L12 23l-2.4-5.6L4 21l2-6.5L0 12l6-2.5L4 3l5.6 3.6z',
      bolt: 'M13 2L3 14h7l-1 8 12-14h-8z',
      crown: 'M3 7l4.5 4L12 4l4.5 7L21 7l-2 12H5L3 7zm2 14h14v2H5z',
      trophy: 'M6 3h12v3h4v4c0 3-2.5 5-5 5.6A6 6 0 0114 18v2h4v2H6v-2h4v-2a6 6 0 01-3-2.4C4.5 15 2 13 2 10V6h4V3zm0 5H4v2c0 1.4 1 2.6 2.3 2.9A10 10 0 016 8zm12 0a10 10 0 01-.3 4.9C19 12.6 20 11.4 20 10V8h-2z',
      flame: 'M12 2c1 4-3 5-3 9a3 3 0 006 0c0-2-1-3-1-3s4 1 4 6a6 6 0 01-12 0C6 9 10 7 12 2z',
      shield: 'M12 2l8 3v6c0 5.5-3.5 9.5-8 11-4.5-1.5-8-5.5-8-11V5l8-3z',
      diamond: 'M12 1l9 8-9 14L3 9l9-8z',
      ball: 'M12 2a10 10 0 110 20 10 10 0 010-20zm0 5l3.2 2.3-1.2 3.8h-4l-1.2-3.8L12 7z'
    };
    return `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="${c}" aria-hidden="true"><path d="${paths[motif] || paths.star}"/></svg>`;
  }

  function crestSVG(player, extraClass) {
    const club = getClub(player);
    const key = 'crest_' + player.id + (extraClass || '');
    const gid = key.replace(/[^a-zA-Z0-9_]/g, '');
    const txtColor = isLight(club.crest) ? '#111827' : '#ffffff';
    return `<svg class="crest-svg ${extraClass || ''}" viewBox="0 0 64 74" aria-hidden="true">
      <defs>
        <linearGradient id="${gid}g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fff6c2"/><stop offset="45%" stop-color="#d4af37"/><stop offset="100%" stop-color="#8a6514"/>
        </linearGradient>
      </defs>
      <path d="M32 3 L59 12 V36 C59 53 46 64 32 71 C18 64 5 53 5 36 V12 Z" fill="url(#${gid}g)" stroke="#2a1f05" stroke-width="1.5"/>
      <path d="M32 7 L55 14.5 V35.5 C55 50 44.5 59.5 32 66 C19.5 59.5 9 50 9 35.5 V14.5 Z" fill="${club.crest}"/>
      <path d="M9 22 H55 V28 H9 Z" fill="${club.c1 === club.crest ? club.c2 : club.c1}" opacity="0.95"/>
      <text x="32" y="50" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="16" fill="${txtColor}" letter-spacing="0.5">${esc(club.short)}</text>
      <path d="M22 56 H42" stroke="${club.c2}" stroke-width="2" stroke-linecap="round" opacity="0.85"/>
    </svg>`;
  }

  // ---- Procedural Player Portrait (illustrated vector style) ----
  const PORTRAIT_CACHE = {};
  function portraitSVG(player) {
    if (PORTRAIT_CACHE[player.id]) return PORTRAIT_CACHE[player.id];
    const club = getClub(player);
    const look = E.getPlayerLook(player);
    const isGK = player.pos === 'GK';
    const uid = 'p' + E.hashStr(player.id).toString(36);
    const gkKits = [['#22c55e', '#14532d'], ['#f97316', '#7c2d12'], ['#eab308', '#713f12'], ['#38bdf8', '#0c4a6e']];
    const gkKit = gkKits[E.hashStr(player.id) % gkKits.length];
    const jc1 = isGK ? gkKit[0] : club.c1;
    const jc2 = isGK ? gkKit[1] : club.c2;
    const numColor = isLight(jc1) ? (isLight(jc2) ? '#111827' : jc2) : (isLight(jc2) ? jc2 : '#ffffff');
    const outline = '#16121c';

    // Jersey stripes or halves clipped to torso
    let kitPattern = '';
    if (!isGK && club.pattern === 'stripes') {
      kitPattern = `<g clip-path="url(#${uid}kit)" fill="${jc2}" opacity="0.92">
        <rect x="48" y="95" width="11" height="80"/><rect x="70" y="95" width="11" height="80"/>
        <rect x="92" y="95" width="11" height="80"/><rect x="114" y="95" width="11" height="80"/>
        <rect x="136" y="95" width="11" height="80"/>
      </g>`;
    } else if (!isGK && club.pattern === 'halves') {
      kitPattern = `<path d="M100 96 L100 176 L46 176 L42 126 L54 102 Z" fill="${jc2}" opacity="0.95"/>`;
    }

    // Hair styles
    let hairBack = '';
    let hairFront = '';
    const hc = look.hair;
    if (look.style === 'afro') {
      hairFront = `<g fill="${hc}" stroke="${outline}" stroke-width="2">
        <circle cx="84" cy="36" r="12"/><circle cx="98" cy="31" r="13"/><circle cx="114" cy="35" r="12"/>
        <circle cx="79" cy="48" r="10"/><circle cx="120" cy="48" r="10"/><circle cx="88" cy="26" r="10"/><circle cx="109" cy="26" r="10"/>
      </g>`;
    } else if (look.style === 'curly') {
      hairFront = `<g fill="${hc}" stroke="${outline}" stroke-width="2">
        <circle cx="85" cy="37" r="10"/><circle cx="98" cy="33" r="11"/><circle cx="112" cy="36" r="10"/>
        <circle cx="80" cy="47" r="7"/><circle cx="119" cy="47" r="7"/><circle cx="91" cy="29" r="8"/><circle cx="106" cy="29" r="8"/>
      </g>`;
    } else if (look.style === 'long') {
      hairBack = `<path d="M76 44 C70 62 68 82 73 96 L84 90 L116 90 L127 96 C132 82 130 62 124 44 Z" fill="${hc}" stroke="${outline}" stroke-width="2"/>`;
      hairFront = `<path d="M78 52 C77 35 88 28 100 28 C113 28 123 35 122 52 C116 43 109 39 100 40 C90 39 83 44 78 52 Z" fill="${hc}" stroke="${outline}" stroke-width="2"/>`;
    } else if (look.style === 'bun') {
      hairBack = `<circle cx="100" cy="25" r="11" fill="${hc}" stroke="${outline}" stroke-width="2"/>`;
      hairFront = `<path d="M79 50 C79 33 89 29 100 29 C111 29 121 33 121 50 C114 42 106 39 100 40 C93 39 85 42 79 50 Z" fill="${hc}" stroke="${outline}" stroke-width="2"/>`;
    } else if (look.style === 'fade' || look.style === 'buzz') {
      hairFront = `<path d="M79 50 C79 32 89 29 100 29 C111 29 121 32 121 50 C117 41 110 38 100 38 C90 38 83 41 79 50 Z" fill="${hc}" stroke="${outline}" stroke-width="${look.style === 'buzz' ? 1.6 : 2}"/>`;
    } else if (look.style === 'slick') {
      hairFront = `<path d="M78 51 C76 31 90 26 103 27 C115 28 124 34 122 50 C115 40 101 37 90 40 C84 42 81 46 78 51 Z" fill="${hc}" stroke="${outline}" stroke-width="2"/>`;
    } else if (look.style === 'bald') {
      hairFront = '';
    } else {
      hairFront = `<path d="M79 50 C78 31 89 28 100 28 C112 28 122 31 121 50 C115 41 108 39 99 39 C90 39 84 42 79 50 Z" fill="${hc}" stroke="${outline}" stroke-width="2"/>`;
    }

    const beard = look.beard ? `<path d="M80 59 C81 74 90 83 100 83 C110 83 119 74 120 59 C117 68 112 72 108 70 L100 73 L92 70 C88 72 83 68 80 59 Z" fill="${hc}" opacity="0.88"/>` : '';

    // Arms behind jersey
    const skin = look.skin;
    const skinShade = 'rgba(0,0,0,0.13)';

    const svg = `<svg class="portrait-svg" viewBox="0 0 200 170" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <radialGradient id="${uid}bg" cx="50%" cy="35%" r="70%">
          <stop offset="0%" stop-color="${club.c1}" stop-opacity="0.55"/>
          <stop offset="60%" stop-color="${club.crest}" stop-opacity="0.25"/>
          <stop offset="100%" stop-color="#070b18" stop-opacity="0.85"/>
        </radialGradient>
        <clipPath id="${uid}kit"><path d="M54 102 L77 92 L100 100 L123 92 L146 102 L164 128 L146 140 L142 172 L58 172 L54 140 L36 128 Z"/></clipPath>
        <linearGradient id="${uid}shade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#000" stop-opacity="0.22"/><stop offset="35%" stop-color="#000" stop-opacity="0"/>
          <stop offset="70%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity="0.28"/>
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="200" height="170" fill="url(#${uid}bg)"/>
      <g opacity="0.2" stroke="#ffffff" stroke-width="1.2">
        <line x1="100" y1="-30" x2="20" y2="170"/><line x1="100" y1="-30" x2="65" y2="170"/>
        <line x1="100" y1="-30" x2="135" y2="170"/><line x1="100" y1="-30" x2="180" y2="170"/>
      </g>
      <g fill="#ffffff" opacity="0.22">
        <circle cx="26" cy="30" r="2"/><circle cx="174" cy="24" r="2.5"/><circle cx="40" cy="75" r="1.6"/>
        <circle cx="162" cy="68" r="1.8"/><circle cx="52" cy="20" r="1.4"/><circle cx="150" cy="46" r="1.3"/>
      </g>
      ${player.icon ? `<g fill="none" stroke="#f7d358" stroke-width="3" opacity="0.85">
        <path d="M58 146 C40 118 46 82 66 68" stroke-dasharray="5 4"/><path d="M142 146 C160 118 154 82 134 68" stroke-dasharray="5 4"/>
      </g>` : ''}
      ${hairBack}
      <!-- Arms -->
      <path d="M52 108 C40 118 34 136 32 158 L48 162 C50 144 54 132 60 124 Z" fill="${skin}" stroke="${outline}" stroke-width="2"/>
      <path d="M148 108 C160 118 166 136 168 158 L152 162 C150 144 146 132 140 124 Z" fill="${skin}" stroke="${outline}" stroke-width="2"/>
      <!-- Neck -->
      <path d="M89 76 L89 96 C89 103 111 103 111 96 L111 76 Z" fill="${skin}" stroke="${outline}" stroke-width="2"/>
      <path d="M89 78 C92 88 108 88 111 78 Z" fill="${skinShade}"/>
      <!-- Jersey -->
      <path d="M54 102 L77 92 L100 100 L123 92 L146 102 L164 128 L146 140 L142 172 L58 172 L54 140 L36 128 Z" fill="${jc1}" stroke="${outline}" stroke-width="2.4" stroke-linejoin="round"/>
      ${kitPattern}
      <!-- Sleeve cuffs -->
      <path d="M38 124 L56 134" stroke="${jc2}" stroke-width="4" stroke-linecap="round"/>
      <path d="M162 124 L144 134" stroke="${jc2}" stroke-width="4" stroke-linecap="round"/>
      <!-- Collar -->
      <path d="M80 92 L100 104 L120 92 L115 90 L100 98 L85 90 Z" fill="${jc2}" stroke="${outline}" stroke-width="1.6" stroke-linejoin="round"/>
      <!-- Jersey badge & sponsor mark -->
      <rect x="68" y="108" width="11" height="13" rx="2" fill="${club.crest}" stroke="${jc2}" stroke-width="1.4"/>
      <path d="M123 110 L129 116 L123 122 L117 116 Z" fill="${numColor}" opacity="0.85"/>
      <!-- Jersey number -->
      <text x="100" y="148" text-anchor="middle" font-family="Arial Black, Impact, sans-serif" font-weight="900" font-size="34" fill="${numColor}" opacity="0.92">${player.num}</text>
      <path d="M54 102 L77 92 L100 100 L123 92 L146 102 L164 128 L146 140 L142 172 L58 172 L54 140 L36 128 Z" fill="url(#${uid}shade)"/>
      <!-- Ears -->
      <ellipse cx="78" cy="57" rx="4.5" ry="7" fill="${skin}" stroke="${outline}" stroke-width="1.8"/>
      <ellipse cx="122" cy="57" rx="4.5" ry="7" fill="${skin}" stroke="${outline}" stroke-width="1.8"/>
      <!-- Head -->
      <ellipse cx="100" cy="55" rx="21" ry="25" fill="${skin}" stroke="${outline}" stroke-width="2.2"/>
      <path d="M104 32 C114 36 121 46 121 56 C121 69 112 78 102 79 C110 72 112 58 110 46 Z" fill="${skinShade}"/>
      ${beard}
      ${hairFront}
      <!-- Eyebrows & eyes & mouth -->
      <path d="M87 50 Q92 47 96 50" stroke="${outline}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <path d="M104 50 Q109 47 113 50" stroke="${outline}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <ellipse cx="92" cy="55" rx="2.4" ry="2.8" fill="${outline}"/>
      <ellipse cx="108" cy="55" rx="2.4" ry="2.8" fill="${outline}"/>
      <path d="M100 56 L98.5 63 L101.5 63.5" stroke="rgba(0,0,0,0.35)" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      <path d="M93 69 Q100 ${look.beard ? 71 : 73} 107 69" stroke="${outline}" stroke-width="2" fill="none" stroke-linecap="round"/>
    </svg>`;

    PORTRAIT_CACHE[player.id] = svg;
    return svg;
  }

  // ---- Procedural Cursive Autograph SVG ----
  const SIG_CACHE = {};
  function signatureSVG(player) {
    if (SIG_CACHE[player.id]) return SIG_CACHE[player.id];
    const rng = E.mulberry32(E.hashStr(player.id + '_signature'));
    let x = 12;
    let y = 42;
    let d = `M ${x} ${y} `;
    // Big initial loop
    d += `C ${x - 8} ${y - 34}, ${x + 22} ${y - 38}, ${x + 16} ${y - 6} S ${x + 6} ${y + 8}, ${x + 26} ${y - 10} `;
    x += 28;
    const strokes = 9 + Math.floor(rng() * 7);
    for (let i = 0; i < strokes; i++) {
      const w = 7 + rng() * 11;
      const up = 12 + rng() * 26;
      const drop = y - (rng() * 8);
      const cx1 = x + w * 0.3, cy1 = y - up;
      const cx2 = x + w * 0.7, cy2 = drop + up * (rng() * 0.4 - 0.2);
      const endX = x + w, endY = drop - 2 - rng() * 8;
      d += `C ${cx1.toFixed(1)} ${cy1.toFixed(1)}, ${cx2.toFixed(1)} ${cy2.toFixed(1)}, ${endX.toFixed(1)} ${endY.toFixed(1)} `;
      x = endX - 2.5;
      y = endY;
      if (x > 205) break;
    }
    // Flourish underline
    d += `M ${14 + rng() * 12} 54 C ${70 + rng() * 20} ${64 + rng() * 8}, ${140 + rng() * 20} ${58 - rng() * 8}, ${220 - rng() * 15} ${50 + rng() * 6} `;
    const ink = rng() < 0.72 ? '#14224a' : (rng() < 0.5 ? '#111111' : '#1e3a8a');
    const svg = `<svg viewBox="0 0 235 72" class="sig-svg" aria-hidden="true">
      <path d="${d}" fill="none" stroke="${ink}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" opacity="0.92"/>
      <circle cx="${225 + rng() * 5}" cy="${36 + rng() * 8}" r="1.7" fill="${ink}"/>
    </svg>`;
    SIG_CACHE[player.id] = svg;
    return svg;
  }

  function relicBackground(relic) {
    const [c1, c2, c3] = relic.colors;
    let bg;
    if (relic.pattern === 'stripes') {
      bg = `repeating-linear-gradient(90deg, ${c1} 0 13px, ${c2} 13px 26px)`;
    } else if (relic.pattern === 'halves') {
      bg = `linear-gradient(90deg, ${c1} 0 50%, ${c2} 50% 100%)`;
    } else if (relic.pattern === 'chevron') {
      bg = `repeating-linear-gradient(135deg, ${c1} 0 16px, ${c2} 16px 28px, ${c3 || '#ffffff'} 28px 35px, ${c2} 35px 48px)`;
    } else {
      bg = `linear-gradient(135deg, ${c1} 0%, ${c2} 170%)`;
    }
    return `background-image: ${bg};`;
  }

  const FRAME_STYLES = {
    base: { frame: 'linear-gradient(145deg, #e2e8f0 0%, #94a3b8 35%, #f8fafc 60%, #64748b 100%)', inner: 'linear-gradient(170deg, #1e293b 0%, #0f172a 100%)', text: '#f8fafc', sub: '#cbd5e1', bodyBg: 'rgba(10,16,30,0.88)' },
    rare: { frame: 'linear-gradient(145deg, #e0f2fe 0%, #38bdf8 30%, #1d4ed8 62%, #93c5fd 100%)', inner: 'linear-gradient(170deg, #0c2557 0%, #091632 100%)', text: '#f0f9ff', sub: '#bae6fd', bodyBg: 'linear-gradient(180deg, rgba(12,37,87,0.92), rgba(7,20,48,0.96))' },
    epic: { frame: 'linear-gradient(135deg, #fff7cc 0%, #facc15 25%, #b45309 50%, #fde047 75%, #fef08a 100%)', inner: 'linear-gradient(170deg, #422006 0%, #1c1305 100%)', text: '#fef9c3', sub: '#fde68a', bodyBg: 'linear-gradient(180deg, rgba(66,32,6,0.94), rgba(26,17,4,0.97))' },
    relic: { frame: 'linear-gradient(135deg, #f8fafc 0%, #94a3b8 30%, #475569 60%, #cbd5e1 100%)', inner: 'linear-gradient(170deg, #1c1917 0%, #0c0a09 100%)', text: '#fafaf9', sub: '#d6d3d1', bodyBg: 'rgba(20,18,16,0.95)' },
    autograph: { frame: 'linear-gradient(135deg, #fef9c3 0%, #eab308 22%, #78350f 48%, #fef08a 72%, #ffffff 100%)', inner: 'linear-gradient(170deg, #f8fafc 0%, #e2e8f0 100%)', text: '#0f172a', sub: '#334155', bodyBg: 'linear-gradient(180deg, #f8fafc, #e2e8f0)' },
    oneofone: { frame: 'linear-gradient(135deg, #f7d358 0%, #111111 20%, #f7d358 38%, #111111 58%, #fde047 80%, #111111 100%)', inner: 'radial-gradient(circle at 50% 20%, #27272a 0%, #09090b 70%)', text: '#fde047', sub: '#e4e4e7', bodyBg: 'linear-gradient(180deg, rgba(17,17,17,0.96), rgba(0,0,0,0.98))' }
  };

  function getFrameTheme(card) {
    if (card.maxSerial === 1 || card.baseTier === 'oneofone') {
      return { key: 'oneofone', ...FRAME_STYLES.oneofone };
    }
    // Numbered parallel overrides frame colors
    const p = D.PARALLELS[card.parallel] || D.PARALLELS.standard;
    if (card.parallel === 'gold99' || card.parallel === 'sapphire49' || card.parallel === 'ruby25' || card.parallel === 'emerald10' || card.parallel === 'amethyst5') {
      const dark = card.parallel === 'ruby25' ? '#2a0606' : card.parallel === 'sapphire49' ? '#081c42' : card.parallel === 'emerald10' ? '#04291d' : card.parallel === 'amethyst5' ? '#240b38' : '#3a2503';
      return {
        key: 'parallel-' + card.parallel,
        frame: `linear-gradient(135deg, #ffffff 0%, ${p.c1} 22%, ${p.c2} 52%, ${p.c1} 78%, #ffffff 100%)`,
        inner: `linear-gradient(170deg, ${p.c2} 0%, ${dark} 100%)`,
        text: '#ffffff',
        sub: p.c1,
        bodyBg: `linear-gradient(180deg, ${p.c2}ee, ${dark}fa)`
      };
    }
    if (card.relic) return { key: 'relic', ...FRAME_STYLES.relic };
    if (card.auto || card.baseTier === 'autograph') {
      // Numbered autos keep parallel frame? Handled above. Standard auto:
      return { key: 'autograph', ...FRAME_STYLES.autograph };
    }
    if (card.baseTier === 'special') {
      const ins = D.INSERTS.find(i => i.name === card.insert) || D.INSERTS[0];
      return {
        key: 'insert',
        frame: `linear-gradient(135deg, ${ins.colors[1]} 0%, ${ins.colors[2]} 30%, ${ins.colors[1]} 55%, ${ins.colors[0]} 85%, ${ins.colors[1]} 100%)`,
        inner: `linear-gradient(165deg, ${ins.colors[0]} 0%, #060913 100%)`,
        text: '#ffffff',
        sub: ins.colors[1],
        bodyBg: `linear-gradient(180deg, ${ins.colors[0]}ee, rgba(6,9,19,0.97))`,
        insert: ins
      };
    }
    if (card.baseTier === 'rare') return { key: 'rare', ...FRAME_STYLES.rare };
    if (card.baseTier === 'epic') return { key: 'epic', ...FRAME_STYLES.epic };
    return { key: 'base', ...FRAME_STYLES.base };
  }

  function cardHTML(card, opts) {
    opts = opts || {};
    const player = D.playerMap[card.playerId];
    if (!player) return '';
    const theme = getFrameTheme(card);
    const isLightBody = card.baseTier === 'autograph' && card.maxSerial == null && !card.relic && card.maxSerial !== 1;
    const stats = E.getPlayerStats(player);
    const serialTxt = E.formatSerial(card.serial, card.maxSerial);
    const ins = theme.insert || (card.insert ? D.INSERTS.find(i => i.name === card.insert) : null);

    // Top badges (right below crest / under rating)
    let topRibbon = '';
    if (card.maxSerial === 1) {
      topRibbon = `<div class="card-edition-tag tag-11">${motifSVG('diamond', '#111')} ONE OF ONE</div>`;
    } else if (ins) {
      topRibbon = `<div class="card-edition-tag tag-insert">${motifSVG(ins.motif, ins.colors[1])} ${esc(ins.name.toUpperCase())}</div>`;
    } else if (card.auto) {
      topRibbon = `<div class="card-edition-tag tag-auto">✍ SIGNED</div>`;
    } else if (card.relic) {
      topRibbon = `<div class="card-edition-tag tag-relic">◈ RELIC</div>`;
    } else if (card.baseTier === 'rare' || card.baseTier === 'epic') {
      topRibbon = `<div class="card-edition-tag tag-holo">${card.baseTier === 'epic' ? 'GOLD EPIC' : 'HOLO RARE'}</div>`;
    }

    // Relic swatch window
    let relicHTML = '';
    if (card.relic) {
      const label = card.relic.type === 'Match-Worn Jersey' ? 'MATCH-WORN JERSEY' : card.relic.type === 'Jumbo Patch' ? 'JUMBO PATCH RELIC' : '2-COLOR PATCH';
      relicHTML = `<div class="relic-box">
        <div class="relic-bezel">
          <div class="relic-fabric" style="${relicBackground(card.relic)}"></div>
          <span class="relic-holo-dot"></span>
        </div>
        <div class="relic-label">${label}</div>
      </div>`;
    }

    // Signature strip (on-card autograph look)
    let sigHTML = '';
    if (card.auto) {
      sigHTML = `<div class="sig-strip ${isLightBody ? 'sig-on-light' : ''}">
        ${signatureSVG(player)}
        <span class="sig-certified">ON-CARD AUTOGRAPH</span>
      </div>`;
    }

    // Footer content
    let footerHTML = '';
    const leftTag = card.baseTier === 'special' && ins ? 'SPECIAL INSERT' : card.auto && card.relic ? 'AUTO RELIC' : card.auto ? 'SIGNED CARD' : card.relic ? 'PLAYER RELIC' : player.icon ? 'LEGEND • ICON' : 'PITCH KINGS';
    footerHTML = `<div class="card-foot">
      <span class="foot-tag">${leftTag}</span>
      ${serialTxt ? `<span class="foot-serial ${card.maxSerial === 1 ? 'serial-11' : ''}">${serialTxt}</span>` : `<span class="foot-brand">${motifSVG('ball', 'currentColor')}</span>`}
    </div>`;

    // Badges for binder list (optional)
    let cornerQty = '';
    if (opts.qty && opts.qty > 1) cornerQty = `<div class="card-qty-badge">×${opts.qty}</div>`;
    let newBadge = '';
    if (opts.isNew) newBadge = `<div class="card-new-badge">NEW</div>`;

    const statsHTML = stats.map(s => `<div class="st-item"><b>${s.value}</b><span>${s.label}</span></div>`).join('');
    const club = getClub(player);

    return `<div class="tcg-card frame-${theme.key} glow-${E.glowClass(card)} ${isLightBody ? 'light-face' : ''} ${card.relic ? 'has-relic' : ''} ${card.auto ? 'has-auto' : ''}" style="--frame:${theme.frame};--inner:${theme.inner};--txt:${theme.text};--sub:${theme.sub};--bodybg:${theme.bodyBg};">
      <div class="card-inner">
        <div class="card-stage">
          ${portraitSVG(player)}
          <div class="stage-top">
            <div class="rat-block">
              <div class="rat-num">${player.rating}</div>
              <div class="rat-pos">${player.pos}</div>
              <div class="rat-flag">${player.flag}</div>
            </div>
            <div class="crest-wrap">${crestSVG(player)}</div>
          </div>
          ${topRibbon}
          ${relicHTML}
          ${sigHTML}
          ${!isLightBody ? '<div class="stage-fade"></div>' : ''}
        </div>
        <div class="card-body">
          <div class="card-name">${player.icon ? `<span class="name-crown">${motifSVG('crown', '#f7d358')}</span>` : ''}${esc(surnameOf(player))}</div>
          <div class="card-subline">${esc(club.short)} <span class="dot-sep">•</span> ${player.flag} ${esc(player.nation)}</div>
          <div class="card-stats">${statsHTML}</div>
          ${footerHTML}
        </div>
        <div class="card-holo-overlay"></div>
        <div class="card-glare"></div>
      </div>
      ${cornerQty}
      ${newBadge}
    </div>`;
  }

  function packWrapperHTML(pack) {
    const [a1, a2] = pack.accent;
    return `<div class="pack-foil" style="--pa1:${a1};--pa2:${a2};">
      <div class="pack-crimp pack-crimp-top"></div>
      <div class="pack-shine"></div>
      <div class="pack-pattern"></div>
      <div class="pack-logo">PITCH<span>KINGS</span></div>
      <div class="pack-series">${esc(pack.subtitle)}</div>
      <div class="pack-ball">
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <circle cx="60" cy="60" r="52" fill="rgba(255,255,255,0.13)" stroke="rgba(255,255,255,0.7)" stroke-width="2.5"/>
          <circle cx="60" cy="60" r="40" fill="rgba(0,0,0,0.28)" stroke="rgba(255,255,255,0.45)" stroke-width="1.5"/>
          <path d="M60 34 L75 45 L69 63 L51 63 L45 45 Z" fill="#ffffff" opacity="0.95"/>
          <path d="M60 34 L60 21 M75 45 L88 40 M69 63 L79 76 M51 63 L41 76 M45 45 L32 40" stroke="#ffffff" stroke-width="2.5" opacity="0.85"/>
        </svg>
      </div>
      <div class="pack-title">${esc(pack.name)}</div>
      <div class="pack-badge">${esc(pack.badge)}</div>
      <div class="pack-crimp pack-crimp-bottom"></div>
    </div>`;
  }

  function cardBackHTML() {
    return `<div class="card-back-face">
      <div class="back-inner">
        <div class="back-pattern"></div>
        <div class="back-crest">
          <svg viewBox="0 0 120 140" aria-hidden="true">
            <path d="M60 6 L110 22 V72 C110 105 86 124 60 134 C34 124 10 105 10 72 V22 Z" fill="none" stroke="#d4af37" stroke-width="4"/>
            <path d="M60 18 L98 30 V70 C98 96 79 112 60 120 C41 112 22 96 22 70 V30 Z" fill="rgba(212,175,55,0.12)" stroke="#d4af37" stroke-width="1.5"/>
          </svg>
          <div class="back-letters">PK</div>
        </div>
        <div class="back-title">PITCH KINGS</div>
        <div class="back-sub">PREMIUM TRADING CARDS</div>
      </div>
    </div>`;
  }

  root.RENDER = {
    esc,
    motifSVG,
    crestSVG,
    portraitSVG,
    signatureSVG,
    cardHTML,
    packWrapperHTML,
    cardBackHTML,
    getClub,
    surnameOf
  };
})(window);
