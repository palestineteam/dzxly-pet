// Gambar pet prosedural (SVG). Tidak butuh aset gambar, semua digambar dari bentuk.
const PAL = {
  api:  { body: '#ff8a4c', dark: '#d9531e', belly: '#ffd9a8', accent: '#ffcf33', glow: '#ff6a3d', name: 'Api' },
  air:  { body: '#4db3ff', dark: '#1f78d1', belly: '#d6efff', accent: '#9be7ff', glow: '#3aa0ff', name: 'Air' },
  daun: { body: '#62d26f', dark: '#2f9a45', belly: '#e6fad0', accent: '#b6f06a', glow: '#54c25f', name: 'Daun' },
};

const NAMES = {
  api:  ['Embra', 'Flamera', 'Pyrodrake'],
  air:  ['Aquo', 'Tidalon', 'Leviatora'],
  daun: ['Leafi', 'Florix', 'Sylvanor'],
};
const STAGE_LABEL = ['Bayi', 'Remaja', 'Dewasa'];

const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));

function eyes(mood, ex, ey, r) {
  const L = -ex, R = ex;
  if (mood === 'sleepy') {
    return `<path d="M${L - r} ${ey} q${r} ${r * 0.9} ${r * 2} 0" fill="none" stroke="#2b1a14" stroke-width="5" stroke-linecap="round"/>
            <path d="M${R - r} ${ey} q${r} ${r * 0.9} ${r * 2} 0" fill="none" stroke="#2b1a14" stroke-width="5" stroke-linecap="round"/>`;
  }
  const lid = mood === 'sad'
    ? `<path d="M${L - r - 4} ${ey - r - 6} L${L + r + 4} ${ey - r + 4}" stroke="#2b1a14" stroke-width="5" stroke-linecap="round"/>
       <path d="M${R + r + 4} ${ey - r - 6} L${R - r - 4} ${ey - r + 4}" stroke="#2b1a14" stroke-width="5" stroke-linecap="round"/>` : '';
  const rr = mood === 'hungry' ? r * 0.8 : r;
  const tear = mood === 'sad' ? `<path d="M${R + 6} ${ey + rr} q8 14 0 22 q-8 -8 0 -22z" fill="#7cc8ff"/>` : '';
  return `<ellipse cx="${L}" cy="${ey}" rx="${rr}" ry="${rr * 1.2}" fill="#2b1a14"/>
          <ellipse cx="${R}" cy="${ey}" rx="${rr}" ry="${rr * 1.2}" fill="#2b1a14"/>
          <circle cx="${L + rr * 0.3}" cy="${ey - rr * 0.4}" r="${rr * 0.38}" fill="#fff"/>
          <circle cx="${R + rr * 0.3}" cy="${ey - rr * 0.4}" r="${rr * 0.38}" fill="#fff"/>${lid}${tear}`;
}

function mouth(mood, my) {
  if (mood === 'happy') return `<path d="M-16 ${my} q16 20 32 0" fill="#7a2a22" stroke="#2b1a14" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (mood === 'hungry') return `<ellipse cx="0" cy="${my + 4}" rx="10" ry="12" fill="#7a2a22" stroke="#2b1a14" stroke-width="4"/>`;
  if (mood === 'sad') return `<path d="M-14 ${my + 10} q14 -16 28 0" fill="none" stroke="#2b1a14" stroke-width="5" stroke-linecap="round"/>`;
  return `<path d="M-8 ${my + 2} q8 6 16 0" fill="none" stroke="#2b1a14" stroke-width="4" stroke-linecap="round"/>`;
}

// Ciri khas tiap elemen (di atas kepala)
function crest(sp, st, P, bh) {
  const k = 0.8 + st * 0.25;
  const y = -bh - 6 - (st >= 3 ? 22 : 0);
  if (sp === 'api') {
    return `<g transform="translate(0,${y}) scale(${k})">
      <path d="M0 -44 C22 -20 26 -2 0 12 C-26 -2 -22 -20 0 -44z" fill="${P.glow}"/>
      <path d="M0 -26 C12 -12 14 -2 0 8 C-14 -2 -12 -12 0 -26z" fill="${P.accent}"/></g>`;
  }
  if (sp === 'air') {
    return `<g transform="translate(0,${y}) scale(${k})">
      <path d="M0 -46 C26 -14 28 6 0 14 C-28 6 -26 -14 0 -46z" fill="${P.glow}"/>
      <ellipse cx="-7" cy="-14" rx="5" ry="9" fill="#fff" opacity=".55"/></g>`;
  }
  return `<g transform="translate(0,${y + 4}) scale(${k})">
    <path d="M0 10 C-6 -20 -34 -34 -50 -24 C-44 -2 -20 10 0 10z" fill="${P.dark}"/>
    <path d="M0 10 C6 -26 30 -42 52 -30 C48 -6 22 10 0 10z" fill="${P.body}" stroke="${P.dark}" stroke-width="3"/></g>`;
}

function extras(st, P, bw, bh) {
  let g = '';
  if (st >= 2) { // tanduk/telinga
    g += `<path d="M${-bw * 0.62} ${-bh * 0.55} L${-bw * 0.9} ${-bh * 1.05} L${-bw * 0.3} ${-bh * 0.85}z" fill="${P.dark}"/>
          <path d="M${bw * 0.62} ${-bh * 0.55} L${bw * 0.9} ${-bh * 1.05} L${bw * 0.3} ${-bh * 0.85}z" fill="${P.dark}"/>`;
  }
  if (st >= 3) { // sayap
    g = `<path d="M${-bw * 0.8} ${-bh * 0.1} C${-bw * 1.9} ${-bh * 1.3} ${-bw * 1.9} ${bh * 0.2} ${-bw * 0.75} ${bh * 0.35}z" fill="${P.accent}" opacity=".9"/>
         <path d="M${bw * 0.8} ${-bh * 0.1} C${bw * 1.9} ${-bh * 1.3} ${bw * 1.9} ${bh * 0.2} ${bw * 0.75} ${bh * 0.35}z" fill="${P.accent}" opacity=".9"/>` + g;
  }
  return g;
}

function crown(st, bh) {
  if (st < 3) return '';
  const y = -bh + 16;
  return `<path d="M-34 ${y} l8 -24 l13 15 l13 -22 l13 22 l13 -15 l8 24z" fill="#ffd54a" stroke="#c99a12" stroke-width="3" stroke-linejoin="round"/>`;
}

/** Gambar pet. cx,cy = titik tengah badan. scale = ukuran. */
function drawPet({ sp = 'api', st = 1, mood = 'happy', cx = 0, cy = 0, scale = 1, flip = false, fx = '' }) {
  const P = PAL[sp] || PAL.api;
  st = clamp(parseInt(st) || 1, 1, 3);
  const bw = 78 + st * 10, bh = 70 + st * 9;
  const sx = flip ? -scale : scale;
  const aura = (fx === 'evo' || st === 3)
    ? `<defs><radialGradient id="aura${sp}"><stop offset="0.45" stop-color="${P.glow}" stop-opacity="${fx === 'evo' ? 0.5 : 0.3}"/><stop offset="1" stop-color="${P.glow}" stop-opacity="0"/></radialGradient></defs>
       <circle r="${bw * 1.9}" fill="url(#aura${sp})"/>` : '';
  const sparkle = fx === 'evo'
    ? [[-150, -120], [140, -140], [-170, 20], [165, -10], [0, -210], [-90, 110], [100, 120]].map(([x, y], i) =>
      `<path d="M${x} ${y - 14} L${x + 4} ${y - 4} L${x + 14} ${y} L${x + 4} ${y + 4} L${x} ${y + 14} L${x - 4} ${y + 4} L${x - 14} ${y} L${x - 4} ${y - 4}z" fill="#fff6a8" opacity="${(0.95 - i * 0.07).toFixed(2)}"/>`).join('') : '';
  // teks (Z / gelembung) tidak ikut di-flip supaya tidak terbalik
  const zz = mood === 'sleepy'
    ? `<g font-family="Inter" font-weight="700" fill="#cfe3ff"><text x="${bw * 0.7}" y="${-bh * 1.0}" font-size="40">Z</text><text x="${bw * 0.95}" y="${-bh * 1.25}" font-size="30">z</text><text x="${bw * 1.1}" y="${-bh * 1.45}" font-size="22">z</text></g>` : '';
  const hunger = mood === 'hungry'
    ? `<g transform="translate(${-bw * 1.05},${-bh * 1.05})"><ellipse cx="0" cy="0" rx="40" ry="32" fill="#fff" stroke="#e5e5e5" stroke-width="3"/>
       <circle cx="22" cy="34" r="6" fill="#fff"/><circle cx="34" cy="46" r="3.5" fill="#fff"/>
       <g transform="rotate(-25)"><ellipse cx="-4" cy="0" rx="16" ry="12" fill="#c8693a"/><rect x="8" y="-4" width="18" height="7" rx="3" fill="#f3e3c3"/></g></g>` : '';
  return `<g transform="translate(${cx},${cy}) scale(${sx},${scale})">
    ${aura}
    <ellipse cx="0" cy="${bh + 8}" rx="${bw * 0.95}" ry="14" fill="#000" opacity=".22"/>
    ${extras(st, P, bw, bh)}
    <path d="M${bw * 0.8} ${bh * 0.35} q${bw * 0.9} ${bh * 0.1} ${bw * 0.7} ${-bh * 0.55}" fill="none" stroke="${P.dark}" stroke-width="${10 + st * 2}" stroke-linecap="round"/>
    <ellipse cx="0" cy="0" rx="${bw}" ry="${bh}" fill="${P.body}" stroke="${P.dark}" stroke-width="5"/>
    <ellipse cx="0" cy="${bh * 0.28}" rx="${bw * 0.62}" ry="${bh * 0.56}" fill="${P.belly}"/>
    <ellipse cx="${-bw * 0.4}" cy="${-bh * 0.45}" rx="${bw * 0.22}" ry="${bh * 0.12}" fill="#fff" opacity=".35" transform="rotate(-25 ${-bw * 0.4} ${-bh * 0.45})"/>
    <ellipse cx="${-bw * 0.55}" cy="${bh * 0.12}" rx="13" ry="8" fill="#ff8aa0" opacity=".55"/>
    <ellipse cx="${bw * 0.55}" cy="${bh * 0.12}" rx="13" ry="8" fill="#ff8aa0" opacity=".55"/>
    <ellipse cx="${-bw * 0.62}" cy="${bh * 0.9}" rx="22" ry="13" fill="${P.dark}"/>
    <ellipse cx="${bw * 0.62}" cy="${bh * 0.9}" rx="22" ry="13" fill="${P.dark}"/>
    ${crest(sp, st, P, bh)}
    ${crown(st, bh)}
    ${eyes(mood, bw * 0.34, -bh * 0.12, 10 + st)}
    ${mouth(mood, bh * 0.16)}
    ${sparkle}
  </g>${(zz || hunger) ? `<g transform="translate(${cx},${cy}) scale(${scale})">${zz}${hunger}</g>` : ''}`;
}

module.exports = { PAL, NAMES, STAGE_LABEL, drawPet, clamp, esc };
