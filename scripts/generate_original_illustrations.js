const fs = require('fs');
const path = require('path');

const slidesPath = 'lib/teachingSlidesData.ts';
const raw = fs.readFileSync(slidesPath, 'utf8');
const match = raw.match(/(export const NAKDHAMMA_TRI_DECKS:\s*SlideDeck\[\]\s*=\s*)(\[[\s\S]*\])(;[\s]*)$/);
if (!match) {
  console.error('Failed to parse NAKDHAMMA_TRI_DECKS');
  process.exit(1);
}

const prefix = raw.slice(0, match.index) + match[1];
const decks = JSON.parse(match[2]);

const esc = (s) =>
  String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const toThaiNum = (n) => n.toString().replace(/\d/g, (d) => '๐๑๒๓๔๕๖๗๘๙'[Number(d)]);

// Truncate cleanly for SVG text layout
const clip = (s, max) => {
  const str = String(s || '').trim();
  return str.length > max ? str.slice(0, max - 1) + '…' : str;
};

// Palette presets per scene theme
const THEMES = {
  'dhamma-wheel': { bg1: '#FFFBEB', bg2: '#FEF3C7', accent: '#D97706', dark: '#78350F', soft: '#FDE68A', card: '#FFFFFF' },
  'dhamma-heart': { bg1: '#FEFCE8', bg2: '#FEF08A', accent: '#B45309', dark: '#713F12', soft: '#FDE047', card: '#FFFFFF' },
  'dhamma-society': { bg1: '#ECFDF5', bg2: '#D1FAE5', accent: '#059669', dark: '#064E3B', soft: '#A7F3D0', card: '#FFFFFF' },
  'buddha-birth': { bg1: '#FFF7ED', bg2: '#FFEDD5', accent: '#EA580C', dark: '#7C2D12', soft: '#FED7AA', card: '#FFFFFF' },
  'buddha-renounce': { bg1: '#EEF2FF', bg2: '#E0E7FF', accent: '#4338CA', dark: '#1E1B4B', soft: '#C7D2FE', card: '#FFFFFF' },
  'buddha-bodhi': { bg1: '#FFFBEB', bg2: '#ECFCCB', accent: '#CA8A04', dark: '#365314', soft: '#D9F99D', card: '#FFFFFF' },
  'buddha-sangha': { bg1: '#F0F9FF', bg2: '#E0F2FE', accent: '#0284C7', dark: '#0C4A6E', soft: '#BAE6FD', card: '#FFFFFF' },
  'buddha-stupa': { bg1: '#FDF4FF', bg2: '#FAE8FF', accent: '#9333EA', dark: '#581C87', soft: '#E9D5FF', card: '#FFFFFF' },
  'ceremony-altar': { bg1: '#FFFBEB', bg2: '#FEE2E2', accent: '#B45309', dark: '#7F1D1D', soft: '#FDE68A', card: '#FFFFFF' },
  'ceremony-festival': { bg1: '#FFF1F2', bg2: '#FFE4E6', accent: '#E11D48', dark: '#881337', soft: '#FECDD3', card: '#FFFFFF' },
  'vinaya-scroll': { bg1: '#F8FAFC', bg2: '#E2E8F0', accent: '#B45309', dark: '#1E293B', soft: '#CBD5E1', card: '#FFFFFF' },
  'vinaya-precepts': { bg1: '#ECFEFF', bg2: '#CFFAFE', accent: '#0891B2', dark: '#164E63', soft: '#A5F3FC', card: '#FFFFFF' },
  'kratu-brush': { bg1: '#F5F3FF', bg2: '#EDE9FE', accent: '#6D28D9', dark: '#4C1D95', soft: '#DDD6FE', card: '#FFFFFF' }
};

function pickSceneType(deck, slide) {
  const id = deck.id;
  const t = `${slide.title} ${slide.categoryTag} ${deck.title}`;
  if (deck.subjectId === 'dhamma') {
    if (id.includes('08') || t.includes('คิหิ') || t.includes('ทิศ ๖') || t.includes('มิตร') || t.includes('อบายมุข')) return 'dhamma-society';
    if (t.includes('รัตนตรัย') || t.includes('บุญ') || t.includes('ทาน') || t.includes('สัปปุริส') || t.includes('กตัญญู')) return 'dhamma-heart';
    return 'dhamma-wheel';
  }
  if (deck.subjectId === 'buddha') {
    if (id.includes('01') || id.includes('02') || id.includes('03')) return 'buddha-birth';
    if (id.includes('04') || t.includes('บรรพชา') || t.includes('ทุกรกิริยา')) return 'buddha-renounce';
    if (id.includes('05') || id.includes('06') || t.includes('ตรัสรู้') || t.includes('ปฐมเทศนา') || t.includes('วิมุตติสุข')) return 'buddha-bodhi';
    if (id.includes('12') || id.includes('13') || id.includes('14') || t.includes('ปรินิพพาน') || t.includes('สังคายนา') || t.includes('ไตรปิฎก')) return 'buddha-stupa';
    return 'buddha-sangha';
  }
  if (deck.subjectId === 'ceremony') {
    if (id.includes('01') || id.includes('02') || t.includes('โต๊ะหมู่') || t.includes('กราบ') || t.includes('อาราธนา')) return 'ceremony-altar';
    return 'ceremony-festival';
  }
  if (deck.subjectId === 'vinai') {
    if (id.includes('01') || id.includes('02')) return 'vinaya-precepts';
    return 'vinaya-scroll';
  }
  return 'kratu-brush';
}

// Crisp artistic vector scene motifs placed on the right canvas (cx around 930, cy around 290)
function renderSceneArtwork(scene, th) {
  const lotus = (cx, cy, scale = 1, fill = th.accent, opacity = 0.22) => `
    <g transform="translate(${cx},${cy}) scale(${scale})" opacity="${opacity}">
      <path d="M0,-48 C14,-28 18,-8 0,12 C-18,-8 -14,-28 0,-48 Z" fill="${fill}" />
      <path d="M-8,8 C-34,-26 -54,-18 -46,6 C-34,18 -18,16 -8,8 Z" fill="${fill}" />
      <path d="M8,8 C34,-26 54,-18 46,6 C34,18 18,16 8,8 Z" fill="${fill}" />
      <path d="M-14,14 C-54,-4 -68,14 -50,24 C-34,30 -20,24 -14,14 Z" fill="${fill}" opacity="0.75" />
      <path d="M14,14 C54,-4 68,14 50,24 C34,30 20,24 14,14 Z" fill="${fill}" opacity="0.75" />
    </g>`;

  const dharmachakra = (cx, cy, r = 115) => {
    let spokes = '';
    for (let i = 0; i < 8; i++) {
      const ang = (i * 45 * Math.PI) / 180;
      const x1 = cx + Math.cos(ang) * 24;
      const y1 = cy + Math.sin(ang) * 24;
      const x2 = cx + Math.cos(ang) * (r - 12);
      const y2 = cy + Math.sin(ang) * (r - 12);
      const tx = cx + Math.cos(ang) * (r + 12);
      const ty = cy + Math.sin(ang) * (r + 12);
      spokes += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${th.accent}" stroke-width="6" stroke-linecap="round" />`;
      spokes += `<circle cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" r="6" fill="${th.accent}" />`;
    }
    return `
      <circle cx="${cx}" cy="${cy}" r="${r + 38}" fill="${th.soft}" opacity="0.35" />
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${th.accent}" stroke-width="11" />
      <circle cx="${cx}" cy="${cy}" r="${r - 16}" fill="none" stroke="${th.accent}" stroke-width="2.5" opacity="0.65" />
      ${spokes}
      <circle cx="${cx}" cy="${cy}" r="24" fill="${th.bg1}" stroke="${th.accent}" stroke-width="6" />
      <circle cx="${cx}" cy="${cy}" r="10" fill="${th.dark}" />`;
  };

  switch (scene) {
    case 'dhamma-wheel':
      return `
        ${dharmachakra(930, 265, 110)}
        ${lotus(930, 445, 1.5, th.accent, 0.28)}
        <path d="M740,465 Q930,435 1120,465" fill="none" stroke="${th.accent}" stroke-width="2.5" opacity="0.4" />`;

    case 'dhamma-heart':
      return `
        <circle cx="930" cy="270" r="145" fill="${th.soft}" opacity="0.35" />
        <circle cx="930" cy="270" r="108" fill="none" stroke="${th.accent}" stroke-width="2" stroke-dasharray="8 6" />
        <!-- Three Radiant Gems -->
        <polygon points="930,155 975,215 930,275 885,215" fill="${th.accent}" opacity="0.88" />
        <polygon points="845,260 885,315 845,365 805,315" fill="${th.dark}" opacity="0.82" />
        <polygon points="1015,260 1055,315 1015,365 975,315" fill="${th.accent}" opacity="0.72" />
        ${lotus(930, 430, 1.6, th.accent, 0.35)}`;

    case 'dhamma-society':
      return `
        <circle cx="930" cy="270" r="135" fill="${th.soft}" opacity="0.35" />
        <!-- Six directions hexagram star -->
        <circle cx="930" cy="270" r="105" fill="none" stroke="${th.accent}" stroke-width="3" opacity="0.6" />
        ${[0, 60, 120, 180, 240, 300].map(deg => {
          const rad = (deg * Math.PI) / 180;
          const x = 930 + Math.cos(rad) * 105;
          const y = 270 + Math.sin(rad) * 105;
          return `<line x1="930" y1="270" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${th.accent}" stroke-width="2.5" opacity="0.5" />
                  <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="16" fill="${th.card}" stroke="${th.accent}" stroke-width="3" />`;
        }).join('')}
        ${lotus(930, 275, 0.9, th.dark, 0.85)}
        ${lotus(930, 445, 1.3, th.accent, 0.25)}`;

    case 'buddha-birth':
      return `
        <circle cx="930" cy="255" r="145" fill="${th.soft}" opacity="0.4" />
        <!-- Royal 7-tier Parasol (Chatra) silhouette -->
        <line x1="930" y1="115" x2="930" y2="380" stroke="${th.dark}" stroke-width="5" />
        ${[0,1,2,3,4].map(i => `<path d="M${845 + i*14},${235 - i*22} Q930,${210 - i*22} ${1015 - i*14},${235 - i*22} Z" fill="${th.accent}" opacity="${0.85 - i*0.08}" />`).join('')}
        <!-- Stepping 7 Lotuses -->
        ${[-120,-75,-35,0,35,75,120].map((dx, i) => lotus(930 + dx, 425 - (i%2)*14, 0.55, th.accent, 0.55)).join('')}`;

    case 'buddha-renounce':
      return `
        <circle cx="930" cy="250" r="145" fill="${th.soft}" opacity="0.35" />
        <!-- Crescent Moon & Starlit sky -->
        <circle cx="995" cy="175" r="38" fill="${th.accent}" opacity="0.85" />
        <circle cx="1010" cy="166" r="32" fill="${th.bg2}" />
        <!-- Chulamani Stupa Silhouette -->
        <path d="M875,380 L985,380 L970,335 L890,335 Z" fill="${th.dark}" opacity="0.8" />
        <path d="M895,335 C895,275 965,275 965,335 Z" fill="${th.accent}" opacity="0.9" />
        <polygon points="930,195 942,275 918,275" fill="${th.dark}" />
        <!-- River Anoma Waves -->
        <path d="M770,415 Q850,395 930,415 T1090,415" fill="none" stroke="${th.accent}" stroke-width="4" opacity="0.6" />
        <path d="M790,435 Q860,415 930,435 T1070,435" fill="none" stroke="${th.dark}" stroke-width="2.5" opacity="0.4" />`;

    case 'buddha-bodhi':
      return `
        <circle cx="930" cy="245" r="150" fill="${th.soft}" opacity="0.45" />
        <!-- Maha Bodhi Tree Canopy & Trunk -->
        <path d="M912,415 L918,295 L870,240 L890,232 L925,275 L935,275 L970,232 L990,240 L942,295 L948,415 Z" fill="${th.dark}" opacity="0.85" />
        <circle cx="930" cy="200" r="78" fill="${th.accent}" opacity="0.25" />
        <circle cx="870" cy="230" r="55" fill="${th.accent}" opacity="0.22" />
        <circle cx="990" cy="230" r="55" fill="${th.accent}" opacity="0.22" />
        <!-- Bodhi Leaves & Vajrasana Throne -->
        <rect x="850" y="395" width="160" height="22" rx="6" fill="${th.accent}" opacity="0.85" />
        ${lotus(930, 388, 0.85, th.dark, 0.85)}`;

    case 'buddha-sangha':
      return `
        <circle cx="930" cy="260" r="145" fill="${th.soft}" opacity="0.35" />
        <!-- Thai Temple Gable Roof Silhouette -->
        <polygon points="930,145 1045,255 815,255" fill="${th.accent}" opacity="0.85" />
        <polygon points="930,170 1015,255 845,255" fill="${th.bg1}" opacity="0.9" />
        <rect x="835" y="255" width="190" height="140" rx="6" fill="${th.card}" stroke="${th.accent}" stroke-width="3" />
        <rect x="905" y="310" width="50" height="85" rx="25" fill="${th.accent}" opacity="0.3" />
        ${dharmachakra(930, 222, 24)}
        ${lotus(800, 425, 0.8, th.accent, 0.35)}
        ${lotus(1060, 425, 0.8, th.accent, 0.35)}`;

    case 'buddha-stupa':
      return `
        <circle cx="930" cy="260" r="150" fill="${th.soft}" opacity="0.38" />
        <!-- Grand Stupa / Chedi -->
        <rect x="835" y="395" width="190" height="26" rx="6" fill="${th.dark}" opacity="0.85" />
        <rect x="860" y="365" width="140" height="30" rx="4" fill="${th.accent}" opacity="0.85" />
        <path d="M875,365 C875,275 985,275 985,365 Z" fill="${th.accent}" opacity="0.9" />
        <rect x="912" y="252" width="36" height="28" rx="4" fill="${th.dark}" />
        <polygon points="930,130 946,252 914,252" fill="${th.accent}" />
        <!-- Palm-leaf Tipitaka Tri-scrolls beside Stupa -->
        <rect x="770" y="340" width="60" height="18" rx="6" fill="${th.card}" stroke="${th.dark}" stroke-width="2.5" />
        <rect x="770" y="365" width="60" height="18" rx="6" fill="${th.card}" stroke="${th.dark}" stroke-width="2.5" />
        <rect x="770" y="390" width="60" height="18" rx="6" fill="${th.card}" stroke="${th.dark}" stroke-width="2.5" />`;

    case 'ceremony-altar':
      return `
        <circle cx="930" cy="265" r="145" fill="${th.soft}" opacity="0.38" />
        <!-- Toh Mu 5-tier Altar Silhouette -->
        <rect x="810" y="395" width="240" height="28" rx="4" fill="${th.dark}" opacity="0.85" />
        <rect x="845" y="355" width="170" height="40" rx="4" fill="${th.accent}" opacity="0.85" />
        <rect x="880" y="305" width="100" height="50" rx="4" fill="${th.dark}" opacity="0.9" />
        <!-- Radiant Halo & Meditating Buddha Silhouette -->
        <circle cx="930" cy="225" r="48" fill="${th.soft}" stroke="${th.accent}" stroke-width="3" />
        <path d="M930,192 C940,192 945,204 940,214 C956,222 965,248 968,282 L892,282 C895,248 904,222 920,214 C915,204 920,192 930,192 Z" fill="${th.accent}" />
        <!-- Twin Candles -->
        <rect x="828" y="355" width="10" height="40" rx="3" fill="${th.card}" stroke="${th.accent}" stroke-width="2" />
        <ellipse cx="833" cy="347" rx="5" ry="9" fill="#F59E0B" />
        <rect x="1022" y="355" width="10" height="40" rx="3" fill="${th.card}" stroke="${th.accent}" stroke-width="2" />
        <ellipse cx="1027" cy="347" rx="5" ry="9" fill="#F59E0B" />`;

    case 'ceremony-festival':
      return `
        <circle cx="930" cy="255" r="145" fill="${th.soft}" opacity="0.38" />
        <!-- Full Moon -->
        <circle cx="1015" cy="175" r="42" fill="#FDE047" opacity="0.85" />
        <!-- Temple Chedi + Three Glowing Lanterns/Candles -->
        <path d="M880,385 L980,385 L965,335 L895,335 Z" fill="${th.dark}" opacity="0.82" />
        <path d="M898,335 C898,275 962,275 962,335 Z" fill="${th.accent}" opacity="0.85" />
        <polygon points="930,195 942,275 918,275" fill="${th.dark}" />
        ${[-95, 0, 95].map(dx => `
          <rect x="${924 + dx}" y="388" width="12" height="42" rx="3" fill="${th.card}" stroke="${th.accent}" stroke-width="2" />
          <ellipse cx="${930 + dx}" cy="378" rx="6" ry="10" fill="#F59E0B" />
        `).join('')}`;

    case 'vinaya-scroll':
      return `
        <circle cx="930" cy="260" r="145" fill="${th.soft}" opacity="0.45" />
        <!-- Golden Balance Scales of Vinaya Law -->
        <line x1="930" y1="150" x2="930" y2="365" stroke="${th.dark}" stroke-width="7" stroke-linecap="round" />
        <line x1="825" y1="195" x2="1035" y2="195" stroke="${th.accent}" stroke-width="7" stroke-linecap="round" />
        <line x1="825" y1="195" x2="795" y2="290" stroke="${th.dark}" stroke-width="2.5" />
        <line x1="825" y1="195" x2="855" y2="290" stroke="${th.dark}" stroke-width="2.5" />
        <path d="M785,290 Q825,330 865,290 Z" fill="${th.accent}" opacity="0.85" />
        <line x1="1035" y1="195" x2="1005" y2="290" stroke="${th.dark}" stroke-width="2.5" />
        <line x1="1035" y1="195" x2="1065" y2="290" stroke="${th.dark}" stroke-width="2.5" />
        <path d="M995,290 Q1035,330 1075,290 Z" fill="${th.accent}" opacity="0.85" />
        <!-- Palm-Leaf Scroll Box -->
        <rect x="840" y="365" width="180" height="44" rx="10" fill="${th.card}" stroke="${th.accent}" stroke-width="4" />
        <line x1="840" y1="387" x2="1020" y2="387" stroke="${th.accent}" stroke-width="2" />
        <circle cx="930" cy="387" r="10" fill="${th.dark}" />`;

    case 'vinaya-precepts':
      return `
        <circle cx="930" cy="260" r="145" fill="${th.soft}" opacity="0.42" />
        <!-- Protective Shield -->
        <path d="M930,135 L1035,180 L1035,280 C1035,345 985,395 930,420 C875,395 825,345 825,280 L825,180 Z" fill="${th.card}" stroke="${th.accent}" stroke-width="6" />
        <path d="M930,158 L1012,195 L1012,276 C1012,328 972,370 930,392 C888,370 848,328 848,276 L848,195 Z" fill="${th.soft}" opacity="0.4" />
        <!-- 5 Radiating Precept Petals inside Shield -->
        ${lotus(930, 285, 1.35, th.accent, 0.85)}
        ${[-52,-26,0,26,52].map((dx, i) => `<circle cx="${930 + dx}" cy="${210 - (2-Math.abs(i-2))*12}" r="9" fill="${th.dark}" opacity="0.85" />`).join('')}`;

    case 'kratu-brush':
    default:
      return `
        <circle cx="930" cy="260" r="145" fill="${th.soft}" opacity="0.45" />
        <!-- Open Classical Manuscript / Essay Paper -->
        <rect x="815" y="175" width="230" height="240" rx="14" fill="${th.card}" stroke="${th.accent}" stroke-width="4" />
        <line x1="845" y1="220" x2="1015" y2="220" stroke="${th.accent}" stroke-width="5" stroke-linecap="round" />
        <line x1="845" y1="255" x2="995" y2="255" stroke="${th.dark}" stroke-width="3" opacity="0.35" stroke-linecap="round" />
        <line x1="845" y1="285" x2="1005" y2="285" stroke="${th.dark}" stroke-width="3" opacity="0.35" stroke-linecap="round" />
        <line x1="845" y1="315" x2="980" y2="315" stroke="${th.dark}" stroke-width="3" opacity="0.35" stroke-linecap="round" />
        <line x1="845" y1="345" x2="1000" y2="345" stroke="${th.dark}" stroke-width="3" opacity="0.35" stroke-linecap="round" />
        <!-- Calligraphy Pen & Lotus Seal -->
        <path d="M980,355 L1065,245 L1080,260 L995,370 L972,378 Z" fill="${th.dark}" />
        ${lotus(870, 385, 0.55, th.accent, 0.75)}`;
  }
}

function generateSvgPlate(deck, slide) {
  const scene = pickSceneType(deck, slide);
  const th = THEMES[scene];
  const cards = (slide.diagramItems || []).slice(0, 3);
  const pali = (slide.paliTerms || []).slice(0, 2);

  // Build up to 3 visual concept pills on the left side
  let cardsSvg = '';
  if (cards.length > 0) {
    cards.forEach((c, idx) => {
      const y = 265 + idx * 82;
      cardsSvg += `
        <g transform="translate(56, ${y})">
          <rect x="0" y="0" width="635" height="68" rx="14" fill="${th.card}" stroke="${th.accent}" stroke-opacity="0.35" stroke-width="1.5" />
          <rect x="12" y="14" width="38" height="38" rx="10" fill="${th.accent}" />
          <text x="31" y="39" text-anchor="middle" font-family="Sarabun, Kanit, sans-serif" font-size="18" font-weight="700" fill="#FFFFFF">${toThaiNum(idx + 1)}</text>
          <text x="64" y="29" font-family="Sarabun, Kanit, sans-serif" font-size="18" font-weight="700" fill="${th.dark}">${esc(clip(c.label, 38))}</text>
          <text x="64" y="53" font-family="Sarabun, Kanit, sans-serif" font-size="14.5" font-weight="500" fill="#475569">${esc(clip(c.desc, 56))}</text>
        </g>`;
    });
  } else {
    // Fallback to keyConcept card
    cardsSvg = `
      <g transform="translate(56, 275)">
        <rect x="0" y="0" width="635" height="165" rx="16" fill="${th.card}" stroke="${th.accent}" stroke-opacity="0.4" stroke-width="1.8" />
        <text x="24" y="42" font-family="Sarabun, Kanit, sans-serif" font-size="17" font-weight="700" fill="${th.accent}">ใจความสำคัญประจำหัวข้อ</text>
        <text x="24" y="82" font-family="Sarabun, Kanit, sans-serif" font-size="16" font-weight="600" fill="${th.dark}">${esc(clip(slide.keyConcept, 56))}</text>
        <text x="24" y="114" font-family="Sarabun, Kanit, sans-serif" font-size="15" font-weight="500" fill="#475569">${esc(clip(slide.keyConcept.slice(55), 58))}</text>
      </g>`;
  }

  // Pali pill badges under artwork
  let paliSvg = '';
  if (pali.length > 0) {
    paliSvg = `
      <g transform="translate(745, 480)">
        <rect x="0" y="0" width="390" height="46" rx="12" fill="${th.card}" stroke="${th.accent}" stroke-opacity="0.3" stroke-width="1.5" />
        <text x="195" y="29" text-anchor="middle" font-family="Sarabun, Kanit, sans-serif" font-size="15" font-weight="700" fill="${th.dark}">
          ศัพท์สำคัญ: ${esc(clip(pali.map(p => p.pali.split('(')[0].trim()).join(' • '), 36))}
        </text>
      </g>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 620" width="1200" height="620">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${th.bg1}" />
      <stop offset="100%" stop-color="${th.bg2}" />
    </linearGradient>
    <pattern id="thaiGrid" width="48" height="48" patternUnits="userSpaceOnUse">
      <circle cx="24" cy="24" r="1.3" fill="${th.accent}" opacity="0.14" />
    </pattern>
  </defs>

  <!-- Background & Outer Frame -->
  <rect width="1200" height="620" rx="28" fill="url(#bgGrad)" />
  <rect width="1200" height="620" rx="28" fill="url(#thaiGrid)" />
  <rect x="16" y="16" width="1168" height="588" rx="22" fill="none" stroke="${th.accent}" stroke-opacity="0.28" stroke-width="2" />

  <!-- Corner Thai Leaf Ornaments -->
  <path d="M26,56 Q26,26 56,26" fill="none" stroke="${th.accent}" stroke-width="4" stroke-linecap="round" />
  <path d="M1144,26 Q1174,26 1174,56" fill="none" stroke="${th.accent}" stroke-width="4" stroke-linecap="round" />
  <path d="M26,564 Q26,594 56,594" fill="none" stroke="${th.accent}" stroke-width="4" stroke-linecap="round" />
  <path d="M1144,594 Q1174,594 1174,564" fill="none" stroke="${th.accent}" stroke-width="4" stroke-linecap="round" />

  <!-- Top Category Badge & Slide Pill -->
  <rect x="56" y="44" width="320" height="36" rx="18" fill="${th.accent}" />
  <text x="216" y="67" text-anchor="middle" font-family="Sarabun, Kanit, sans-serif" font-size="15.5" font-weight="700" fill="#FFFFFF">${esc(clip(deck.subjectName + ' · ' + slide.categoryTag, 34))}</text>

  <rect x="980" y="44" width="164" height="36" rx="18" fill="${th.card}" stroke="${th.accent}" stroke-opacity="0.45" stroke-width="1.5" />
  <text x="1062" y="67" text-anchor="middle" font-family="Sarabun, Kanit, sans-serif" font-size="15" font-weight="700" fill="${th.dark}">สไลด์ที่ ${toThaiNum(slide.id)} / ${toThaiNum(deck.slides.length)}</text>

  <!-- Main Slide Title & Subtitle on Left -->
  <text x="56" y="128" font-family="Sarabun, Kanit, sans-serif" font-size="29" font-weight="800" fill="${th.dark}">${esc(clip(slide.title, 44))}</text>
  <text x="56" y="165" font-family="Sarabun, Kanit, sans-serif" font-size="18" font-weight="600" fill="${th.accent}">${esc(clip(slide.subtitle || deck.title, 62))}</text>
  <line x1="56" y1="190" x2="690" y2="190" stroke="${th.accent}" stroke-opacity="0.3" stroke-width="2" />
  <text x="56" y="232" font-family="Sarabun, Kanit, sans-serif" font-size="16" font-weight="700" fill="${th.dark}">ประเด็นสำคัญประจำบทเรียน:</text>

  <!-- Concept Cards -->
  ${cardsSvg}

  <!-- Right Original Thematic Vector Artwork -->
  ${renderSceneArtwork(scene, th)}
  ${paliSvg}

  <!-- Bottom Attribution & Source Bar -->
  <rect x="44" y="544" width="1112" height="40" rx="12" fill="${th.card}" fill-opacity="0.88" stroke="${th.accent}" stroke-opacity="0.25" stroke-width="1" />
  <text x="64" y="569" font-family="Sarabun, Kanit, sans-serif" font-size="14" font-weight="700" fill="${th.dark}">
    ที่มา: ภาพประกอบเวกเตอร์ต้นฉบับ · สื่อการสอนแอปเรียนนักธรรม (จัดทำใหม่โดยไม่อ้างอิงภาพจากแหล่งอื่น)
  </text>
  <text x="1136" y="569" text-anchor="end" font-family="Sarabun, Kanit, sans-serif" font-size="13.5" font-weight="600" fill="${th.accent}">
    อ้างอิงเนื้อหา: หลักสูตรนักธรรม-ธรรมศึกษา สำนักงานแม่กองธรรมสนามหลวง
  </text>
</svg>`;
}

const outDir = path.join('public', 'illustrations');
fs.mkdirSync(outDir, { recursive: true });

let count = 0;
decks.forEach((deck) => {
  deck.slides.forEach((slide, idx) => {
    slide.id = idx + 1;
    const filename = `${deck.id}-s${slide.id}.svg`;
    const filePath = path.join(outDir, filename);
    const svg = generateSvgPlate(deck, slide);
    fs.writeFileSync(filePath, svg, 'utf8');

    slide.imageUrl = `/illustrations/${filename}`;
    slide.imageCaption = `ภาพประกอบต้นฉบับ: ${slide.title} (จัดทำเฉพาะแอปเรียนนักธรรม · อ้างอิงหลักสูตรสำนักงานแม่กองธรรมสนามหลวง)`;
    count++;
  });
  deck.slidesCount = deck.slides.length;
});

// Remove old thunder.purivaro.com downloaded images folder completely
const oldDir = path.join('public', 'study-art');
if (fs.existsSync(oldDir)) {
  fs.rmSync(oldDir, { recursive: true, force: true });
  console.log('Removed old public/study-art folder completely.');
}

fs.writeFileSync(slidesPath, prefix + JSON.stringify(decks, null, 2) + ';\n', 'utf8');
console.log(`SUCCESS! Generated ${count} bespoke SVG illustrations in public/illustrations/ and updated lib/teachingSlidesData.ts (text content 100% preserved).`);
