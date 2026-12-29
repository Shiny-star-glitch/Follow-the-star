/* Récords, trofeos e imagen para compartir de los minijuegos.
   Se carga después de minijuegos.js y antes de bingo.js. Los juegos lo usan solos; la página no necesita llamar a nada.
   Los récords quedan guardados en el dispositivo de cada persona. No hay servidor: al jugar juntos en una sala del bingo,
   los dispositivos se pasan los récords entre ellos, y así cada uno ve también los de sus amigos. */
(() => {
'use strict';
const TXT = {
  es: {
    title: 'Récords', trees: 'Papá Noel', cats: 'Gatos', bingo: 'Bingo', close: 'Cerrar', back: 'Volver', none: 'Todavía no hay récords. ¡Jugá una partida!', you: 'Vos', nameL: 'Poné tu nombre en la tabla', nameB: 'Guardar',
    note: 'Se guardan en este dispositivo. Los de tus amigos aparecen cuando juegan juntos en una sala del bingo.',
    how: { trees: 'Gana el puntaje más alto', cats: 'Gana el tiempo más corto', bingo: 'Gana quien junta más empanadas' },
    w: 'Empanada de Oro', l: 'Mate de Plata', a: 'Alfajor de Bronce', wT: 'Primer cartón lleno', lT: 'Primera línea', aT: 'Más gatos espantados', best: 'Mejor tiempo',
    share: 'Compartir', save: 'Descargar imagen', saved: '¡Listo! Buscala en tus descargas.', no: 'Acá no se puede descargar. Mantené apretada la imagen, o hacé clic derecho, para guardarla.', alt: 'Imagen con tu puntaje', file: 'mi-puntaje', me: '¿Me ganás?', pts: 'puntos', time: 'tiempo'
  },
  en: {
    title: 'High scores', trees: 'Santa', cats: 'Cats', bingo: 'Bingo', close: 'Close', back: 'Go back', none: 'No scores yet. Play a game!', you: 'You', nameL: 'Add your name to the list', nameB: 'Save',
    note: "Scores are kept on this device. Your friends' scores show up when you play together in a bingo room.",
    how: { trees: 'Highest score wins', cats: 'Shortest time wins', bingo: 'Most empanadas wins' },
    w: 'Golden Empanada', l: 'Silver Mate', a: 'Bronze Alfajor', wT: 'First full card', lT: 'First line', aT: 'Most cats shooed', best: 'Best time',
    share: 'Share', save: 'Download image', saved: 'Done! Check your downloads.', no: 'Downloads are blocked here. Press and hold the image, or right-click it, to save it.', alt: 'Picture with your score', file: 'my-score', me: 'Can you beat me?', pts: 'points', time: 'time'
  }
};
const A = XmasGames.art, { on, canvas, outline, el, R, line, put, hash, rng, bigTree } = A, rr = Math.round, INK = '#0a0a16', KEY = 'xg-records', GAMES = ['trees', 'cats', 'bingo'];
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), clock = ms => { const s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') + '.' + Math.floor(ms % 1000 / 100); };

/* ---------- récords ----------
   Cada fila: n nombre, s puntaje o milisegundos, y en el bingo w, l, a: cuántas veces ganó cada trofeo */
const cleanName = s => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e]/g, '').trim().slice(0, 20), key = s => cleanName(s).toLowerCase(), int = (v, max) => Number.isFinite(+v) ? Math.max(0, Math.min(max, Math.floor(+v))) : 0;
const better = { trees: (a, b) => b.s - a.s, cats: (a, b) => a.s - b.s, bingo: (a, b) => b.w - a.w || b.l - a.l || b.a - a.a || (a.s || 1e12) - (b.s || 1e12) };
let mem = null;
function read() { if (mem) return mem; let d = {}; try { d = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {} mem = { trees: [], cats: [], bingo: [] }; merge(d, true); return mem; }
function write() { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) {} }
function row(game, r) { if (!r || typeof r != 'object') return null; const o = { n: cleanName(r.n), s: int(r.s, 1e7) }; if (game == 'bingo') for (const k of ['w', 'l', 'a']) o[k] = int(r[k], 9999); return o.s || o.w || o.l || o.a ? o : null; }
function put1(game, r) {
  const L = mem[game], old = L.find(x => key(x.n) == key(r.n)); if (!old) L.push(r);
  else if (game == 'bingo') { for (const k of ['w', 'l', 'a']) old[k] = Math.max(old[k], r[k]); old.s = old.s && r.s ? Math.min(old.s, r.s) : old.s || r.s; } else if (better[game](r, old) < 0) old.s = r.s;
  L.sort(better[game]); L.length = Math.min(L.length, 20);
}
/* junta los récords que mandan otros: queda lo mejor de cada persona. Nunca acepta filas sin nombre de afuera */
function merge(d, own) { if (!own) read(); if (d && typeof d == 'object') for (const g of GAMES) if (Array.isArray(d[g])) for (const x of d[g].slice(0, 20)) { const r = row(g, x); if (r && (own || r.n)) put1(g, r); } if (!own) write(); }
const share1 = () => { const m = read(), o = {}; for (const g of GAMES) o[g] = m[g].filter(r => r.n).slice(0, 10); return o; };
/* devuelve si es récord personal y en qué puesto quedó */
function add(game, name, s) { read(); const n = cleanName(name), old = mem[game].find(x => key(x.n) == key(n)), was = old && old.s, r = row(game, { n, s, w: 0, l: 0, a: 0 }); if (!r) return { best: 0, pos: 0, fresh: false }; put1(game, r); write(); const now = mem[game].find(x => key(x.n) == key(n)); return { best: now ? now.s : s, pos: now ? mem[game].indexOf(now) + 1 : 0, fresh: !was || (game == 'trees' ? s > was : s < was) }; }
function trophy(name, k) { read(); const n = cleanName(name); let r = mem.bingo.find(x => key(x.n) == key(n)); if (!r) mem.bingo.push(r = { n, s: 0, w: 0, l: 0, a: 0 }); r[k]++; mem.bingo.sort(better.bingo); write(); }

/* ---------- trofeos en pixel art ---------- */
const METAL = { w: ['#fff6c8', '#ffd84e', '#e8a92a', '#a8661a', '#6e3d12'], l: ['#ffffff', '#dfe7f4', '#aab6cc', '#6d7894', '#434c68'], a: ['#ffe0b8', '#e6a064', '#b8703a', '#7c4420', '#4e2812'] };
function base(m) {
  const M = METAL[m], bar = (x, y, w, h) => { for (let i = 0; i < w; i++) { const u = i / (w - 1); R(x + i, y, 1, h, u < .1 ? M[1] : u < .24 ? M[0] : u < .5 ? M[1] : u < .75 ? M[2] : M[3]); } R(x, y + h - 1, w, 1, M[4]); };
  bar(20, 47, 24, 3); bar(26, 50, 12, 4); bar(23, 54, 18, 2);
  for (let y = 56; y < 68; y++) for (let x = 12; x < 52; x++) { const n = hash(x >> 2, y); R(x, y, 1, 1, y == 56 ? '#c98a56' : y > 65 ? '#2e160e' : x > 46 ? '#4a2416' : n > .8 ? '#7e4428' : n < .2 ? '#592e1c' : '#6b3822'); }
  R(21, 58, 22, 7, M[3]); R(22, 59, 20, 5, M[1]); R(22, 59, 20, 1, M[0]); for (const [x, y, w] of [[31, 59, 2], [29, 61, 6], [30, 62, 4], [30, 63, 1], [33, 63, 1], [31, 60, 2]]) R(x, y, w, 1, M[4]);
}
const ray = c => { for (let k = 0; k < 12; k++) { const t = k / 12 * Math.PI * 2; for (let r = 27; r < 31; r++) if ((k + r) % 2) R(32 + Math.cos(t) * r, 25 + Math.sin(t) * r * .82, 1, 1, c); } };
/* alfajor de chocolate mordido, según la imagen elegida para el trofeo */
const ALF_PAL = 'fef7e8,faeec7,f9cd88,facc7d,f9b41a,f5920d,db8008,b07248,a24c0a,944509,774630,813503,712d03,6d2a01,5a2002,3b0d01,370d01,370d00,340d00,390b01,360c01,340c04,310c03,310a00,2c0803'.split(','), ALFAJOR = '...................xxssvuur/................ruuuuuurtpptpttt/...........trpptquuunniiiiiiiiiiiitp/.........rpqqrrrvmmmuqussmiiihhhhhiiop/.......prrrnnuummmmiiiiihhhinnjiiiiiiny/......nqrrrrummmsssvviiiiihhhhiniihhhhhp/.....ntrnnrrsqqrjjmmmrsviiiiihhiimnniiihn/....ntnnsqqqsrrrqqqsiimmutriiihhhhhiihhiho/...mrqrvrqqsrjjusuussqqiiinssiiiihhhhjjhiho/...mrqsnmuqmmssvjjmmnuqssuuiiiinnnnlihhihjnt/..mvunnrrqrutsuunnnujjnvuniiihhhhiiiiiimnnnv/..muqqsjjqqrjjjsttttuviiiiinuriiiiiiihhiiinnw/.mrqqusuuqqmmniiiiiiisvqtpniiiiiihhinniihijms/.mrrkkkkkkovvssmmmnvjjjuqiihinrrnihhhiiimnnms/mrqvsxssvkkkkknsssmnmnjjjvqqhhhiiiiiiihiiimmus/mrsfcfceesuxuskkkkrmnuusuurrsmiihhinnniihijmur/mrgcgcfcececgguutkkkkumiiiihhmmjjhhiiinnnnmmur/mvdgccegcfcecgcdesvwkkkusssvjjmnurjjiiiiimmqto/.mtvegcfccfedcefcceguukkkuuruviinmmmnniinmmquo/.mtabaegeeeccgccefccegsutkknvnvijjjjmmmnmnwqvo/.mtabaabaaaegegcfcgcfecegsvkkvsssssuniimnrqqo/mrtbbababbaabaaeefcecefccegxskkuummjjrqusqqvo/mvtaabaaaaaabaaabaegccgfgfcffwkkvrqqqrqqqqqoo/msgcffaabbbbaaabbaaaegcegcfcegukksqqqrqqqqqoo/mgdfcfgedgaabbbaaabaaaeecegecccvkkqqqqqqqroovo/mcgcfcedeeggeababbabbaaacgecgceevkqqqqqqsooqro/.kugcfeecgceccegaaaababaabaeeeccfukqrqquoovqum/..ksecdegcfcdggefeeabaabbbaaegcefukurvooosqqom/...nqqggfecfceeccfdgebababaabaeefwkoooousqrsm/......sruggcgcecfcedcfcbaaabaaaaukoooqqqqqsom/.........rrrsffecfecgcgefbababbavkuuurqqqsom/.............qrseedecdcfcfeaaabaaukrqqqqroou/................ttteegccfecfeaaaaukqqqqqooo/...................utvfgcceefefabtkquvoooou/......................uxfgdfcfdeftkoooooom/........................uugefefectkvoooom/..........................rscecefskooomm/............................tvfeukooom/..............................ttukom'.split('/');
const TROPHY = {
  w: outline(on(canvas(64, 70), () => {
    base('w');
    /* empanada horneada: media luna ancha, repulgue de gajos gruesos, brillo en diagonal y base bien tostada */
    const cx = 32, by = 45, rx = 25, ry = 25, N = 13, C = ['#fff0b0', '#ffd672', '#fcb84a', '#f09a34', '#dc7a26', '#b9541c', '#8e3a16'];
    for (let y = by - ry; y <= by + 1; y++) for (let x = cx - rx; x <= cx + rx; x++) {
      const a = (x - cx) / rx, b = (y - by) / ry; if (Math.hypot(a, Math.min(0, b)) > .97 || y > by && Math.abs(a) > .72) continue;
      const g = Math.hypot(a + .1, (y - by - 5) / 27), sh = Math.abs(g - .74) < .055 && a > -.72 && a < .12, h = by - y - 6 * a * a, k = h < 2.5 ? 6 : h < 6 ? 5 : h < 9 ? 4 : a > .55 ? 4 : a > .2 || h < 13 ? 3 : 2, n = hash(x, y + 9), e = (x + y) % 2;
      R(x, y, 1, 1, C[sh ? (a > -.5 && a < -.1 ? 0 : 1) : Math.max(1, Math.min(6, k + (n > .84 && e ? 1 : n < .12 ? -1 : 0)))]);
    }
    for (const [x, y] of [[27, 32], [38, 28], [43, 35], [33, 36], [22, 37], [36, 33]]) { R(x, y, 2, 1, '#b9541c'); R(x, y + 1, 1, 1, '#dc7a26'); }
    for (let q = 0; q < N; q++) {
      const t = Math.PI + (q + .1) / (N - .8) * Math.PI, x0 = cx + Math.cos(t) * 25, y0 = by - 1 + Math.sin(t) * 27, w = t + .42, c = Math.cos(w), z = Math.sin(w);
      for (const [L, W, o] of [[5.6, 4.3, 1], [4.7, 3.2, 0]]) for (let y = rr(y0 - 6); y <= y0 + 6; y++) for (let x = rr(x0 - 6); x <= x0 + 6; x++) {
        const dx = x - x0, dy = y - y0, u = (dx * c + dy * z) / L, v = (-dx * z + dy * c) / W; if (u * u + v * v > 1 || y > by + 1) continue; const l = dx * .5 + dy;
        R(x, y, 1, 1, o ? '#7a2c12' : l < -2.2 ? C[1] : l < -.2 ? C[2] : l < 1.6 ? C[3] : l < 3 ? C[4] : C[5]);
      }
      R(rr(x0 - 1), rr(y0 - 2), 2, 1, C[0]);
    }
  })),
  l: outline(on(canvas(64, 70), () => {
    const M = METAL.l; base('l');
    line([[37, 16], [47, 3]], 3, M[2]); line([[36.5, 16], [46.5, 3]], 1, M[0]); line([[47, 3], [54, 2]], 3, '#ffd84e'); R(47, 1, 6, 1, '#fff6c8');
    el(32, 32, 18, 16, (a, b, x, y) => { const v = a * .6 + b * .7 + (hash(x >> 1, y >> 1) - .5) * .2; return v < -.62 ? M[0] : v < -.2 ? M[1] : v < .3 ? M[2] : v < .68 ? M[3] : M[4]; });
    for (let i = -16; i <= 16; i++) { const y = 32 + Math.abs(((i + 18) % 8) - 4), c = i > 8 ? M[3] : '#ffd84e'; R(32 + i, y - 3, 1, 1, c); R(32 + i, y + 2, 1, 1, i > 8 ? M[4] : '#c98a2a'); } R(17, 38, 30, 1, M[3]); R(17, 27, 30, 1, M[0]);
    el(32, 18, 14, 5.4, M[3]); el(32, 17, 14, 5, (a, b) => a < -.3 ? M[0] : a > .4 ? M[2] : M[1]); el(32, 17, 11, 3.4, (a, b, x, y) => hash(x, y) > .7 ? '#b4e060' : hash(x, y) < .3 ? '#3f7a2a' : '#6aa63a'); R(20, 23, 2, 8, '#ffffff'); R(20, 32, 1, 3, '#ffffff');
  })),
  a: outline(on(canvas(64, 70), () => { base('a'); ALFAJOR.forEach((r, y) => [...r].forEach((c, x) => { if (c != '.') R(9 + x, 9 + y, 1, 1, '#' + ALF_PAL[c.charCodeAt(0) - 97]); })); }))
};
const trophyUrl = {}, tUrl = k => trophyUrl[k] || (trophyUrl[k] = TROPHY[k].toDataURL());

/* ---------- la imagen para compartir: 270x338 puntos, en grande ---------- */
const site = () => location.hostname.endsWith('.github.io') ? (location.host + location.pathname).replace(/index\.html$|\/$/g, '') : '';
function backdrop(o) {
  const W = 270, H = 338, P = (s, x, y, k = 1) => { const c = s; A.put(k == 1 ? c : big(c, k), x, y); }, big = (s, k) => { const c = canvas(s.width * k, s.height * k), g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(s, 0, 0, c.width, c.height); return c; };
  return on(canvas(W, H), () => {
    const sky = o.game == 'cats' ? ['#1a1446', '#2a1c5e', '#46287a', '#713a8c', '#a5538e', '#d87a8a'] : o.game == 'bingo' ? ['#0a1c2e', '#0e2c40', '#144052', '#1c5662', '#2a6e70', '#418a80'] : ['#050b29', '#08133d', '#0d1d55', '#142a6c', '#1f3d88', '#3560a8'];
    for (let y = 0; y < H; y++) { const u = y / (H * .78) * 5, i = Math.min(4, u | 0), f = u - i; for (let x = 0; x < W; x++) R(x, y, 1, 1, sky[(f > .72 && (x + y) % 2) || f > .93 ? i + 1 : i]); }
    const r = rng(o.game.length * 7 + 3); for (let i = 0; i < 150; i++) { const x = r() * W, y = r() * H * .7, b = r() > .9; R(x, y, 1, 1, r() > .7 ? '#ffe9a0' : '#cfe0ff'); if (b) { R(x - 1, y, 3, 1, '#fff6d6'); R(x, y - 1, 1, 3, '#fff6d6'); } }
    for (let x = 0; x < W; x++) { const m = 246 + Math.sin(x * .035) * 16 + Math.abs(((x * 1.3) % 60) - 30) * .7, q = 270 + Math.sin(x * .05 + 2) * 5; R(x, m, 1, 99, x % 2 ? '#3d5a94' : '#42609c'); R(x, m, 1, 5 + hash(x >> 2, 3) * 9, '#c9d9f4'); R(x, q, 1, 99, '#a9c0ec'); R(x, q, 1, 2, '#e4eeff'); }
    const G = ['#e9f4fb', '#9fc2d9', '#2d6570', '#21505a', '#163a40']; for (let i = 0; i < 13; i++) { const h = 34 + r() * 26, t = bigTree(rr(h), rr(h * .4), G, i); put(t, i * 22 - 12 + r() * 6, 288 - h); }
    for (let x = 0; x < W; x++) { const y = 296 + Math.sin(x * .03) * 4; R(x, y, 1, 60, '#dfe8ff'); R(x, y, 1, 2, '#ffffff'); if (hash(x, 4) > .8) R(x, y + 8 + hash(x, 5) * 28, 3, 1, '#b9caf0'); }
    for (const [x, h] of [[-6, 118], [W - 46, 104]]) { const t = bigTree(h, rr(h * .36), ['#ffffff', '#4cb455', '#2b7a45', '#1a5e3a', '#0c3a2b'], 5); put(t, x, 326 - h); for (let i = 0; i < 16; i++) { const v = .2 + hash(i, 3) * .7; R(x + t.width / 2 + (hash(i, 8) - .5) * h * .62 * v, 326 - h + v * h, 3, 3, ['#ff4d4d', '#ffd35e', '#5ee0ff', '#ff8fe0'][i % 4]); } put(A.STAR, x + t.width / 2 - 6, 320 - h - 4); }
    if (o.game == 'trees') { P(A.DEER[0], 170, 172, 2); P(A.DEER[1], 134, 180, 2); line([[104, 196], [190, 186]], 1, '#d9a54a'); P(A.SANTA, 62, 170, 2); for (const [k, x, y, f] of [[0, 66, 274, 2], [1, 110, 282, 2], [2, 154, 276, 2], [0, 198, 284, 2]]) P(A.FOES[k][f % 2], x, y, 2); }
    if (o.game == 'cats') { P(A.GORDO[0], 83, 208); P(A.KITTY[0].sit, 40, 262); P(A.KITTY[1].sit, 180, 262); [0, 1, 2, 4].forEach((k, i) => P(A.HANG[k], [22, 74, 160, 226][i], [296, 302, 302, 292][i])); }
    if (o.game == 'bingo') { const t = o.t || []; if (t.length == 1) P(TROPHY[t[0]], 71, 172, 2); else if (t.length) { const x0 = 135 - (t.length * 74 - 10) / 2; t.forEach((k, i) => P(TROPHY[k], x0 + i * 74, 216, 1)); } else { const I = window.XmasBingo ? XmasBingo.items : []; ['campana', 'estrella', 'bola', 'noel', 'mate', 'reno', 'media', 'arbol'].forEach((k, i) => { const it = I.find(q => q.k == k), x = 64 + i % 4 * 37, y = 214 + (i >> 2) * 37; R(x - 1, y - 1, 35, 35, INK); R(x, y, 33, 33, '#f4e6c4'); if (it) put(it.s, x + 16.5 - it.s.width / 2, y + 16.5 - it.s.height / 2); }); } P(A.KITTY[2].sit, 14, 272); }
    /* guirnalda y cartel */
    for (let x = 0; x < W; x++) { const y = 5 + Math.abs(Math.sin(x / 54 * Math.PI)) * 9; for (let k = 0; k < 6; k++) R(x, y + k, 1, 1, ['#2b7a45', '#1a5e3a', '#4cb455', '#0c3a2b'][hash(x, k) * 4 | 0]); if (x % 13 == 6) { R(x - 1, y + 5, 5, 6, INK); R(x, y + 6, 3, 4, ['#ff4d4d', '#ffd35e', '#5ee0ff', '#ff8fe0', '#8dff7a'][(x / 13 | 0) % 5]); R(x, y + 6, 1, 1, '#fff'); } }
    const by = 30, bh = 134; R(17, by - 3, 236, bh + 6, INK); R(19, by - 1, 232, bh + 2, '#ffd25e'); R(19, by + bh, 232, 1, '#c98a2a'); R(21, by + 1, 228, bh - 2, INK); for (let y = by + 2; y < by + bh - 2; y++) for (let x = 22; x < 248; x++) R(x, y, 1, 1, hash(x >> 1, y >> 1) > .93 ? '#1b2150' : '#141a42'); for (const x of [17, 245]) for (const y of [by - 3, by + bh - 5]) { R(x, y, 8, 8, INK); R(x + 1, y + 1, 6, 6, '#d8342c'); R(x + 1, y + 1, 6, 1, '#ff8a7a'); R(x + 3, y + 3, 2, 2, '#ffd25e'); }
    R(0, 326, W, 12, INK);
  });
}
async function picture(o) {
  try { await Promise.all([document.fonts.load('20px "Press Start 2P"'), document.fonts.load('40px "VT323"')]); } catch (e) {}
  const t = TXT[o.lang], c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 1080; c.height = 1408; g.fillStyle = '#0a0a16'; g.fillRect(0, 0, 1080, 1408); g.imageSmoothingEnabled = false; g.drawImage(backdrop(o), 0, 0, 1080, 1352); g.textAlign = 'center'; g.textBaseline = 'middle';
  const fit = (s, y, size, max, font, col) => { do g.font = `${size}px "${font}",monospace`; while (g.measureText(s).width > max && --size > 14); g.fillStyle = '#070a1f'; g.fillText(s, 544, y + 4); g.fillStyle = col; g.fillText(s, 540, y); };
  const P = 'Press Start 2P', V = 'VT323'; fit(o.head, 172, 34, 850, P, '#ffd25e'); if (o.name) fit(o.name, 240, 72, 840, V, '#f4efe2');
  fit(o.big, o.name ? 368 : 340, 104, 840, P, '#ffffff'); fit(o.unit, o.name ? 458 : 440, 54, 840, V, '#9fe8ff'); fit(o.sub, 526, 50, 850, V, '#cfd6ff'); fit(t.me, 598, 34, 840, P, '#8dff7a');
  const u = site(); fit('Follow the Star 2026', u ? 1335 : 1356, 32, 1000, P, '#ffd25e'); if (u) fit(u, 1382, 34, 1040, V, '#f4efe2');
  return new Promise(ok => c.toBlob(ok, 'image/jpeg', .92));
}

/* ---------- ventana que se abre encima del juego ---------- */
const CSS = `
#xp{position:fixed;inset:0;z-index:60;display:grid;place-items:safe center;overflow:auto;padding:12px;background:#070a1fe0;color:#f4efe2;font:22px/1.2 "VT323",monospace;outline:0}
#xp *{box-sizing:border-box;min-width:0}#xp img{image-rendering:pixelated;display:block}#xp [hidden]{display:none!important}
#xp .b{width:min(560px,100%);display:grid;gap:12px;background:#121638;border:3px solid #f4efe2;box-shadow:0 0 0 3px #070a1f,5px 5px 0 3px #000;padding:16px 18px}
#xp h2{margin:0;font:clamp(15px,4.4vw,21px)/1.4 "Press Start 2P",monospace;color:#ffd25e}#xp p{margin:0}#xp .d{color:#b9c1ea;font-size:19px;line-height:1.1}
#xp button{font:12px/1.35 "Press Start 2P",monospace;color:#fff;background:#d8443a;border:0;min-height:44px;min-width:44px;padding:6px 14px;cursor:pointer;box-shadow:inset -3px -3px 0 #8f2421,inset 3px 3px 0 #ef6b5f;touch-action:manipulation}
#xp button:active{transform:translateY(2px)}#xp button:focus-visible,#xp input:focus-visible{outline:3px solid #ffd25e;outline-offset:2px}#xp button.g{background:transparent;box-shadow:none;border:3px solid #f4efe2;padding:3px 10px}#xp button:disabled{opacity:.6}
#xp .r{display:flex;flex-wrap:wrap;gap:10px}#xp .r>*{flex:1 1 auto}
#xp .t{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}#xp .t button{background:#262c5e;box-shadow:none;border:3px solid #3d4590;padding:3px 4px;font-size:clamp(9px,2.7vw,12px)}#xp .t button[aria-selected=true]{border-color:#ffd25e;background:#3d4590}
#xp ol{margin:0;padding:0;list-style:none;display:grid;gap:4px;min-height:210px;align-content:start}#xp li{display:grid;grid-template-columns:34px minmax(0,1fr) auto;gap:10px;align-items:center;min-height:38px;padding:3px 10px;background:#1b2150;font-size:24px}#xp li.y{outline:2px solid #ffd25e}
#xp li b{font:13px/1 "Press Start 2P",monospace;color:#b9c1ea}#xp li:nth-child(1) b{color:#ffd84e}#xp li:nth-child(2) b{color:#dfe7f4}#xp li:nth-child(3) b{color:#e6a064}#xp li span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#xp li i{font-style:normal;display:flex;gap:9px;align-items:center;font-variant-numeric:tabular-nums}#xp li i u{text-decoration:none;display:flex;align-items:center;gap:3px}#xp li img{width:27px;height:30px}
#xp .k{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;text-align:center;font-size:18px;line-height:1}#xp .k img{width:64px;height:70px;margin:0 auto 4px}#xp .k small{display:block;font-size:16px;color:#b9c1ea;margin-top:2px}
#xp input{width:100%;min-height:44px;font:24px/1 "VT323",monospace;color:#121638;background:#f4efe2;border:3px solid #3d4590;padding:4px 10px;border-radius:0;color-scheme:light}#xp form{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:end}
#xp .p{image-rendering:auto!important;width:auto;max-width:100%;max-height:min(66dvh,640px);margin:0 auto;border:3px solid #0a0a16;aspect-ratio:1080/1408;background:#0d1440}
@media(max-height:480px){#xp .b{padding:10px 14px;gap:8px;width:min(720px,100%)}#xp ol{min-height:0;grid-template-columns:1fr 1fr}#xp li{min-height:32px;font-size:20px;gap:6px}#xp .k img{width:46px;height:50px}#xp .s{grid-template-columns:auto minmax(0,1fr);align-items:center}#xp .s .p{grid-row:1/9;max-height:calc(100dvh - 50px)}}
@media(max-width:360px){#xp .b{padding:10px 12px;gap:8px}#xp ol{min-height:0}#xp li{padding:2px 6px;gap:6px;font-size:21px}#xp li i{gap:6px}#xp li img{width:22px;height:24px}#xp .k small{display:none}}`;
let box = null, under = null, back = null, blob = null, onshut = null;
function shell(lang, title) {
  shut(); if (!document.getElementById('xp-css')) { const s = document.createElement('style'); s.id = 'xp-css'; s.textContent = CSS; document.head.append(s); }
  back = document.activeElement; under = document.getElementById('xg') || document.getElementById('xb'); if (under) under.inert = true;
  box = document.createElement('div'); box.id = 'xp'; box.tabIndex = -1; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', title); document.body.append(box);
  for (const n of ['keydown', 'keyup']) box.addEventListener(n, e => { e.stopPropagation(); if (n == 'keydown' && e.key == 'Escape') shut(); }); box.addEventListener('click', e => { if (e.target.closest('[data-x]')) shut(); }); box.addEventListener('contextmenu', e => e.stopPropagation());
}
function shut() { if (!box) return; box.remove(); box = null; blob = null; if (under) under.inert = false; under = null; if (back && back.isConnected) back.focus({ preventScroll: true }); back = null; }
const value = (g, r) => g == 'trees' ? String(r.s) : g == 'cats' ? clock(r.s) : ['w', 'l', 'a'].map(k => `<u><img alt="${k}" src="${tUrl(k)}">${r[k]}</u>`).join('');
function board({ lang = 'es', game = 'trees', name = '' } = {}) {
  lang = lang == 'en' ? 'en' : 'es'; const t = TXT[lang]; shell(lang, t.title); let cur = game;
  const paint = () => {
    const L = read()[cur].slice(0, 5), mine = cleanName(name), anon = read()[cur].some(r => !r.n);
    box.innerHTML = `<div class="b"><h2>${esc(t.title)}</h2><div class="t" role="tablist">${GAMES.map(g => `<button type="button" role="tab" data-g="${g}" aria-selected="${g == cur}">${esc(t[g])}</button>`).join('')}</div><p class="d">${esc(t.how[cur])}</p>
<ol>${L.map((r, i) => `<li${key(r.n) == key(mine) ? ' class="y"' : ''}><b>${i + 1}</b><span>${esc(r.n || t.you)}</span><i>${value(cur, r).replace(/alt="(\w)"/g, (_, k) => `alt="${esc(t[k])}"`)}</i></li>`).join('') || `<p>${esc(t.none)}</p>`}</ol>
${cur == 'bingo' ? `<div class="k">${['w', 'l', 'a'].map(k => `<div><img alt="" src="${tUrl(k)}">${esc(t[k])}<small>${esc(t[k + 'T'])}</small></div>`).join('')}</div>` : ''}${anon ? `<form><label>${esc(t.nameL)}<input maxlength="20" autocomplete="off"></label><button>${esc(t.nameB)}</button></form>` : ''}<p class="d">${esc(t.note)}</p><div class="r"><button type="button" class="g" data-x>${esc(t.back)}</button></div></div>`;
    const f = box.querySelector('form'); if (f) f.addEventListener('submit', e => { e.preventDefault(); const n = cleanName(f.querySelector('input').value); if (!n) return f.querySelector('input').focus(); for (const g of GAMES) { const i = mem[g].findIndex(r => !r.n); if (i >= 0) { const [r] = mem[g].splice(i, 1); put1(g, { ...r, n }); } } write(); name = n; paint(); box.querySelector('[data-x]').focus(); });
  };
  paint(); box.addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b) { cur = b.dataset.g; paint(); box.querySelector(`[data-g=${cur}]`).focus(); } }); box.querySelector('[aria-selected=true]').focus({ preventScroll: true });
}
/* o: {lang, game, name, head, big, unit, sub, t: trofeos ganados} */
async function share(o) {
  o = { ...o, lang: o.lang == 'en' ? 'en' : 'es', name: cleanName(o.name) }; const t = TXT[o.lang]; shell(o.lang, o.head); const me = box;
  box.innerHTML = `<div class="b s"><img class="p" alt="${esc(t.alt)}"><div class="r"><button type="button" data-s hidden>${esc(t.share)}</button><button type="button" data-d>${esc(t.save)}</button><button type="button" class="g" data-x>${esc(t.back)}</button></div><p class="d" role="status"></p></div>`;
  const q = s => me.querySelector(s), say = s => q('[role=status]').textContent = s, fname = t.file + '.jpg', d = q('[data-d]'), s = q('[data-s]'); d.disabled = true; me.focus({ preventScroll: true });
  let b = null; try { b = await picture(o); } catch (e) {} if (box != me || !b) return; blob = b; const r = new FileReader(); r.onload = () => { if (box == me) q('.p').src = r.result; }; r.readAsDataURL(b); d.disabled = false;
  const file = new File([b], fname, { type: 'image/jpeg' }); let can = false; try { can = !(window.claude && window.claude.use) && !!navigator.canShare && navigator.canShare({ files: [file] }); } catch (e) {}
  if (can) { s.hidden = false; d.className = 'g'; s.addEventListener('click', async () => { try { await navigator.share({ files: [file] }); } catch (e) { if (e.name != 'AbortError') say(t.no); } }); } (can ? s : d).focus({ preventScroll: true });
  d.addEventListener('click', async () => {
    d.disabled = true; say(''); try { const cl = window.claude && window.claude.use, dl = cl && await window.claude.use('downloads'); if (dl) await dl.save({ filename: fname, data: b }); else if (cl) { say(t.no); d.disabled = false; return; } else { const a = document.createElement('a'), u = URL.createObjectURL(b); a.href = u; a.download = fname; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 6e4); } if (box == me) say(t.saved); }
    catch (e) { if (box == me) say(/declin|cancel|denied|abort/i.test((e.code || '') + e.name + e.message) ? '' : t.no); } d.disabled = false;
  });
}
window.XmasPrizes = { add, trophy, merge, mine: share1, clean: cleanName, board, share, shut, picture, TROPHY, tUrl, clock, text: l => TXT[l == 'en' ? 'en' : 'es'], list: g => read()[g].map(r => ({ ...r })) };
})();
