const path = require('path');
const { PAL, NAMES, STAGE_LABEL, drawPet, clamp, esc } = require('./art');

const W = 800;

function hourFrom(t) {
  const m = /^(\d{1,2})/.exec(String(t || ''));
  if (m) return clamp(parseInt(m[1], 10), 0, 23);
  return (new Date().getUTCHours() + 7) % 24; // WIB
}

function sky(h) {
  if (h >= 5 && h < 10) return { a: '#ffd9a0', b: '#8fd3ff', label: 'Pagi', sun: '#fff1b8', night: false };
  if (h >= 10 && h < 15) return { a: '#62bfff', b: '#c8ecff', label: 'Siang', sun: '#fff7c2', night: false };
  if (h >= 15 && h < 18) return { a: '#ff9a66', b: '#ffd58f', label: 'Sore', sun: '#fff0a0', night: false };
  return { a: '#0d1736', b: '#2d3f86', label: 'Malam', sun: '#f4f1d0', night: true };
}

function backdrop(h, width, height) {
  const s = sky(h);
  const stars = s.night
    ? Array.from({ length: 26 }, (_, i) => {
        const x = (i * 97 + 31) % width, y = (i * 53 + 17) % (height * 0.55);
        return `<circle cx="${x}" cy="${y}" r="${(i % 3) + 1}" fill="#fff" opacity="${0.45 + (i % 4) * 0.15}"/>`;
      }).join('')
    : `<ellipse cx="${width * 0.12}" cy="70" rx="34" ry="12" fill="#fff" opacity=".7"/><ellipse cx="${width * 0.12 + 22}" cy="62" rx="26" ry="12" fill="#fff" opacity=".7"/>`;
  const orb = s.night
    ? `<path d="M${width * 0.2 + 10} 48 A34 34 0 1 0 ${width * 0.2 + 10} 112 A26 26 0 1 1 ${width * 0.2 + 10} 48z" fill="${s.sun}"/>`
    : `<circle cx="${width * 0.2}" cy="85" r="38" fill="${s.sun}" opacity=".9"/>`;
  return `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s.a}"/><stop offset="1" stop-color="${s.b}"/></linearGradient></defs>
    <rect width="${width}" height="${height}" fill="url(#sky)"/>${stars}${orb}`;
}

function bar(x, y, w, pct, color, label, value) {
  pct = clamp(pct, 0, 100);
  return `<text x="${x}" y="${y - 7}" font-size="15" font-weight="700" fill="#e9eefc">${esc(label)}</text>
    <text x="${x + w}" y="${y - 7}" font-size="15" font-weight="700" fill="#e9eefc" text-anchor="end">${esc(value)}</text>
    <rect x="${x}" y="${y}" width="${w}" height="14" rx="7" fill="#ffffff" opacity=".18"/>
    <rect x="${x}" y="${y}" width="${Math.max(pct > 0 ? 14 : 0, (w * pct) / 100)}" height="14" rx="7" fill="${color}"/>`;
}

function wrap(body, width, height) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" font-family="Inter, sans-serif">${body}</svg>`;
}

/** Kartu status pet 800x500 */
function petCard(q) {
  const sp = PAL[q.sp] ? q.sp : 'api';
  const st = clamp(parseInt(q.st) || 1, 1, 3);
  const mood = ['happy', 'hungry', 'sleepy', 'sad'].includes(q.mood) ? q.mood : 'happy';
  const h = hourFrom(q.t);
  const full = clamp(parseInt(q.full) || 0, 0, 100);
  const joy = clamp(parseInt(q.joy) || 0, 0, 100);
  const en = clamp(parseInt(q.en) || 0, 0, 100);
  const xpin = clamp(parseInt(q.xpin) || 0, 0, 99);
  const lvl = clamp(parseInt(q.lvl) || 1, 1, 30);
  const name = esc(String(q.n || NAMES[sp][st - 1]).slice(0, 16));
  const H = 500;
  const s = sky(h);
  const ground = s.night ? '#1e2a52' : '#6fcf7f';
  const body = `${backdrop(h, W, H)}
    <rect y="360" width="800" height="140" fill="${ground}"/>
    <rect y="360" width="800" height="8" fill="#000" opacity=".08"/>
    ${drawPet({ sp, st, mood, cx: 250, cy: 250, scale: 1.05, fx: q.fx })}
    <rect x="510" y="24" width="266" height="452" rx="26" fill="#0b1226" opacity=".72"/>
    <text x="534" y="72" font-size="30" font-weight="700" fill="#fff">${name}</text>
    <text x="534" y="100" font-size="16" fill="#aebbe0">${esc(NAMES[sp][st - 1])} · ${STAGE_LABEL[st - 1]} · ${PAL[sp].name}</text>
    <rect x="534" y="116" width="76" height="28" rx="14" fill="${PAL[sp].glow}"/>
    <text x="572" y="136" font-size="16" font-weight="700" fill="#fff" text-anchor="middle">Lv ${lvl}</text>
    <text x="766" y="136" font-size="15" fill="#aebbe0" text-anchor="end">${s.label}</text>
    ${bar(534, 186, 218, full, '#ffb347', 'Kenyang', full + '%')}
    ${bar(534, 238, 218, joy, '#ff6f91', 'Senang', joy + '%')}
    ${bar(534, 290, 218, en, '#5ee0a0', 'Energi', en + '%')}
    ${bar(534, 342, 218, lvl >= 30 ? 100 : xpin, '#7aa2ff', 'XP', lvl >= 30 ? 'MAX' : xpin + '/100')}
    <line x1="534" y1="388" x2="752" y2="388" stroke="#fff" opacity=".12"/>
    <text x="534" y="424" font-size="18" font-weight="700" fill="#fff">Menang ${parseInt(q.w) || 0}</text>
    <text x="660" y="424" font-size="18" font-weight="700" fill="#fff">Kalah ${parseInt(q.l) || 0}</text>
    <text x="534" y="454" font-size="13" fill="#7e8bb5">Dzxly AI · Pet</text>`;
  return wrap(body, W, H);
}

/** Kartu battle 800x450. win = 'a' | 'b' */
function battleCard(q) {
  const H = 450;
  const A = { sp: PAL[q.asp] ? q.asp : 'api', st: clamp(parseInt(q.ast) || 1, 1, 3), n: esc(String(q.an || 'Pet A').slice(0, 14)), lvl: parseInt(q.alvl) || 1, hp: clamp(parseInt(q.ahp) || 0, 0, 100), owner: esc(String(q.ao || '').slice(0, 16)) };
  const B = { sp: PAL[q.bsp] ? q.bsp : 'air', st: clamp(parseInt(q.bst) || 1, 1, 3), n: esc(String(q.bn || 'Pet B').slice(0, 14)), lvl: parseInt(q.blvl) || 1, hp: clamp(parseInt(q.bhp) || 0, 0, 100), owner: esc(String(q.bo || '').slice(0, 16)) };
  const win = q.win === 'b' ? 'b' : 'a';
  const wName = win === 'a' ? A.n : B.n;
  const hpCol = (p) => (p > 50 ? '#5ee0a0' : p > 25 ? '#ffd24a' : '#ff6b6b');
  const body = `<defs><linearGradient id="arena" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1b5e"/><stop offset="1" stop-color="#6a3fb0"/></linearGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#arena)"/>
    <ellipse cx="400" cy="400" rx="380" ry="46" fill="#000" opacity=".25"/>
    <ellipse cx="400" cy="396" rx="360" ry="38" fill="#9a72e0" opacity=".5"/>
    ${drawPet({ sp: A.sp, st: A.st, mood: win === 'a' ? 'happy' : 'sad', cx: 190, cy: 255, scale: 0.82 })}
    ${drawPet({ sp: B.sp, st: B.st, mood: win === 'b' ? 'happy' : 'sad', cx: 610, cy: 255, scale: 0.82, flip: true })}
    <text x="400" y="250" font-size="64" font-weight="700" fill="#fff" text-anchor="middle" opacity=".95">VS</text>
    <rect x="24" y="22" width="330" height="62" rx="16" fill="#0b1226" opacity=".7"/>
    <text x="40" y="48" font-size="19" font-weight="700" fill="#fff">${A.n} <tspan font-size="14" fill="#aebbe0">Lv ${A.lvl}</tspan></text>
    <text x="338" y="48" font-size="13" fill="#aebbe0" text-anchor="end">${A.owner}</text>
    <rect x="40" y="58" width="298" height="12" rx="6" fill="#fff" opacity=".18"/>
    <rect x="40" y="58" width="${Math.max(A.hp ? 12 : 0, 298 * A.hp / 100)}" height="12" rx="6" fill="${hpCol(A.hp)}"/>
    <rect x="446" y="22" width="330" height="62" rx="16" fill="#0b1226" opacity=".7"/>
    <text x="462" y="48" font-size="19" font-weight="700" fill="#fff">${B.n} <tspan font-size="14" fill="#aebbe0">Lv ${B.lvl}</tspan></text>
    <text x="760" y="48" font-size="13" fill="#aebbe0" text-anchor="end">${B.owner}</text>
    <rect x="462" y="58" width="298" height="12" rx="6" fill="#fff" opacity=".18"/>
    <rect x="462" y="58" width="${Math.max(B.hp ? 12 : 0, 298 * B.hp / 100)}" height="12" rx="6" fill="${hpCol(B.hp)}"/>
    <rect x="230" y="372" width="340" height="52" rx="26" fill="#ffd54a"/>
    <text x="400" y="406" font-size="24" font-weight="700" fill="#3a2a00" text-anchor="middle">${wName} MENANG!</text>`;
  return wrap(body, W, H);
}

function toPng(svg) {
  const { Resvg } = require('@resvg/resvg-js');
  const r = new Resvg(svg, {
    fitTo: { mode: 'width', value: W },
    font: {
      fontFiles: [path.join(__dirname, '..', 'fonts', 'Inter-Bold.otf'), path.join(__dirname, '..', 'fonts', 'Inter-Regular.otf')],
      loadSystemFonts: false,
      defaultFontFamily: 'Inter',
    },
  });
  return r.render().asPng();
}

module.exports = { petCard, battleCard, toPng };
