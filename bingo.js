/* Regalo "Bingo navideño": bingo con dibujos para jugar con amigos usando un código de sala.
   Uso:  XmasBingo.open({lang:'es'|'en', name:'...', mute:true|false, link:'https://...', code:'ABC-DEFG', onClose(){}})
   Necesita minijuegos.js y premios.js cargados antes. link y code son opcionales: link se agrega al mensaje para invitar
   y code abre directamente una sala. conexion.js tiene que estar en la misma carpeta: se carga solo al entrar a una sala.
   El código contiene la hora de inicio y un número al azar. Con eso cada dispositivo calcula por su cuenta los mismos dibujos
   en el mismo momento. Además, los dispositivos de la sala se conectan entre sí (PeerJS) y se mandan el nombre, el avance y los
   récords de cada jugador. El servicio de PeerJS solo los presenta: no se guarda nada en ningún servidor. Si la conexión no se
   logra, igual pueden jugar a la vez, porque la sala arranca sola a la hora del código. */
(() => {
'use strict';
const TXT = {
  es: {
    title: 'Bingo navideño', exit: 'Volver', close: 'Cerrar', sound: 'Sonido',
    story: 'Papá Noel saca dibujos de su bolsa. Marcá los que estén en tu cartón y completalo antes que tus amigos.',
    how: ['Tocá un dibujo de tu cartón cuando Papá Noel lo saque.', 'Si un gato se sienta en tu cartón, tocalo para espantarlo. El gris necesita dos toques.', 'Si no lo espantás antes del próximo dibujo, se lleva tu ficha.'],
    now: 'Jugar ahora', nowT: 'Mandales el código a tus amigos y empiecen cuando estén todos.', later: 'O elegí día y hora', records: 'Récords', pic: 'Compartir imagen',
    conn: 'Conectando la sala...', offl: 'No pude mostrar quién está en la sala. Igual pueden jugar: a todos les arranca solo a esta hora.', here: 'En la sala', host: 'maneja la sala', you: 'vos', anon: 'Alguien',
    alone: 'Esperando a tus amigos. Tienen que entrar con este código.', go: 'Empezar ya', waitH: 'Cuando estén todos, {n} toca "Empezar ya".', auto: 'Si no, arranca solo en', priv: 'Los que entran a la sala ven tu nombre, tu avance y tus récords.',
    rl: '¡{n} hizo línea!', rf: '¡{n} hizo BINGO!', still: 'Siguen jugando: {n}', more: 'Otra ronda ya', miss: 'faltan {n}', won: '¡Ganaste {t}!', wonBy: '{n} ganó {t}', the: { w: 'la Empanada de Oro', l: 'el Mate de Plata', a: 'el Alfajor de Bronce' }, fullT: 'Cartón lleno en {t}', withN: 'Con {n} dibujos',
    make: 'Crear una sala', join: 'Entrar con un código', solo: 'Jugar sin amigos', back: 'Atrás',
    create: 'Crear sala', past: 'Elegí una hora que todavía no haya pasado.', far: 'Elegí una fecha dentro del próximo año.',
    code: 'Código de sala', enter: 'Entrar', bad: 'Ese código no existe. Revisá las letras y los números.', over: 'Esa sala ya terminó. Creá una nueva para seguir jugando.',
    share: 'Copiar invitación', copied: '¡Copiado! Pegalo en el chat.', manual: 'Copiá este mensaje:',
    invite: '¡Juguemos al bingo navideño! Entrá con este código de sala: {c}',
    wait: 'Empieza en', next: 'Próxima ronda en', round: 'Ronda {n}', ready: '¡Atención!', left: 'Faltan {n}', left1: '¡Falta 1!', none: 'Todavía no salió ninguno',
    wrong: 'Ese todavía no salió', line: '¡LÍNEA!', lineT: '¡Ahora el cartón lleno!', cat: '¡Un gato en tu cartón!', stole: '¡El gato se llevó tu ficha! Marcala otra vez.', grr: '¡Otra vez!', shoo: ['¡Miau!', '¡Fsss!', '¡Mrrp!'],
    win: '¡BINGO{name}!', winT: 'Completaste el cartón en el dibujo {n}, en {t}.', cmp: 'No pude ver los resultados de los demás. Compartí tu imagen para comparar los tiempos.', soloT: 'Tu tiempo: {t}. ¿Lo hacés más rápido?',
    again: 'Otra ronda', end: 'Se terminaron los dibujos', endT: 'Te faltaron {n}. ¡La próxima sale!', last: 'Esta era la última ronda de la sala.'
  },
  en: {
    title: 'Christmas bingo', exit: 'Go back', close: 'Close', sound: 'Sound',
    story: 'Santa pulls pictures out of his sack. Mark the ones on your card and fill it before your friends do.',
    how: ['Tap a picture on your card once Santa has drawn it.', 'If a cat sits on your card, tap it to shoo it. The gray one takes two taps.', 'If you do not shoo it before the next picture, it takes your token.'],
    now: 'Play now', nowT: 'Send the code to your friends and start when everyone is in.', later: 'Or pick a day and time', records: 'High scores', pic: 'Share picture',
    conn: 'Connecting the room...', offl: "I could not show who is in the room. You can still play: it starts on its own at this time for everyone.", here: 'In the room', host: 'runs the room', you: 'you', anon: 'Someone',
    alone: 'Waiting for your friends. They need to join with this code.', go: 'Start now', waitH: 'When everyone is in, {n} taps "Start now".', auto: 'Otherwise it starts on its own in', priv: 'People in the room can see your name, your progress and your high scores.',
    rl: '{n} got a line!', rf: '{n} got BINGO!', still: 'Still playing: {n}', more: 'Next round now', miss: '{n} to go', won: 'You won {t}!', wonBy: '{n} won {t}', the: { w: 'the Golden Empanada', l: 'the Silver Mate', a: 'the Bronze Alfajor' }, fullT: 'Full card in {t}', withN: 'With {n} pictures',
    make: 'Create a room', join: 'Join with a code', solo: 'Play without friends', back: 'Back',
    create: 'Create room', past: 'Pick a time that has not passed yet.', far: 'Pick a date within the next year.',
    code: 'Room code', enter: 'Join', bad: 'That code does not exist. Check the letters and numbers.', over: 'That room has ended. Create a new one to keep playing.',
    share: 'Copy invitation', copied: 'Copied! Paste it in the chat.', manual: 'Copy this message:',
    invite: "Let's play Christmas bingo! Join with this room code: {c}",
    wait: 'Starts in', next: 'Next round in', round: 'Round {n}', ready: 'Get ready!', left: '{n} to go', left1: '1 to go!', none: 'Nothing drawn yet',
    wrong: 'That one has not come up yet', line: 'LINE!', lineT: 'Now fill the whole card!', cat: 'A cat on your card!', stole: 'The cat took your token! Mark it again.', grr: 'Again!', shoo: ['Meow!', 'Hiss!', 'Mrrp!'],
    win: 'BINGO{name}!', winT: 'You filled your card on picture {n}, in {t}.', cmp: 'I could not see how the others did. Share your picture to compare times.', soloT: 'Your time: {t}. Can you beat it?',
    again: 'Another round', end: 'No more pictures', endT: 'You had {n} left. Next time!', last: 'That was the last round in this room.'
  }
};
/* ---------- los 30 dibujos ---------- */
const A = XmasGames.art, { on, canvas, outline, el, R, line, wood, put, hash, sprite } = A, INK = '#0a0a16';
const sh = (c, d, l) => (a, b) => { const v = a * .6 + b * .8; return v < -.55 ? l : v > .5 ? d : c; };
const art = fn => outline(on(canvas(32, 32), fn)), rr = Math.round;
const PINE = ['#0f4a2e', '#1f7a44', '#4cb455'], tri = (x, y, h, k, f) => { for (let j = 0; j < h; j++) { const w = j * k; R(x - w, y + j, w * 2 + 1, 1, typeof f == 'function' ? f(j) : f); } };
const DRAW = {
  reno: () => { for (const d of [-1, 1]) { line([[16 + d * 4, 11], [16 + d * 8, 6], [16 + d * 9, 2]], 2, '#c89058'); line([[16 + d * 8, 7], [16 + d * 13, 4]], 2, '#a06a3e'); line([[16 + d * 6, 9], [16 + d * 12, 9]], 2, '#a06a3e'); el(16 + d * 9, 14, 4, 2.4, '#8a5230'); el(16 + d * 9, 14, 2, 1, '#e0a08a'); } el(16, 17, 7.5, 8, sh('#a8693c', '#7a4526', '#c98a56')); el(16, 24, 5.6, 5.4, sh('#d8a878', '#b07f52', '#f0cba0')); el(16, 22.5, 3.4, 2.8, sh('#e8302a', '#9c1822', '#ff8a7a')); R(15, 21, 1, 1, '#fff'); for (const d of [-1, 1]) { R(16 + d * 4 - 1, 14, 3, 4, '#160d1c'); R(16 + d * 4 - 1, 14, 1, 1, '#fff'); } R(14, 27, 5, 1, '#6a3a22'); },
  arbol: () => { R(14, 26, 5, 4, '#6b3a22'); R(17, 26, 2, 4, '#4a2614'); for (const [y, h, k] of [[4, 9, .75], [10, 10, .95], [17, 10, 1.15]]) for (let j = 0; j < h; j++) { const w = j * k + 1; for (let i = -Math.round(w); i <= w; i++) R(16 + i, y + j, 1, 1, j == h - 1 ? PINE[0] : i < -w * .3 && hash(i, y + j) > .4 ? PINE[2] : i > w * .45 ? PINE[0] : PINE[1]); } for (const [x, y, c] of [[13, 11, 0], [18, 14, 1], [11, 18, 2], [17, 20, 3], [22, 23, 0], [9, 24, 1], [14, 25, 4]]) { R(x, y, 2, 2, ['#ff4d4d', '#ffd35e', '#5ee0ff', '#ff8fe0', '#fff'][c]); } tri(16, 1, 3, 1, '#ffd25e'); R(14, 4, 5, 1, '#ffb42a'); },
  regalo: () => { R(4, 14, 24, 16, '#d8342c'); R(22, 14, 6, 16, '#a3202a'); R(4, 14, 24, 1, '#ff7a5e'); R(3, 9, 26, 6, '#e8483a'); R(3, 9, 26, 1, '#ff9a80'); R(23, 9, 6, 6, '#b3262c'); R(3, 15, 26, 1, '#7a1420'); R(13, 9, 6, 21, '#ffd25e'); R(17, 9, 2, 21, '#c98a2a'); for (const [x, y] of [[7, 19], [10, 25], [23, 21], [21, 27]]) { R(x, y, 2, 2, '#ffe9c0'); } for (const d of [-1, 1]) { el(16 + d * 5, 6, 5, 3.6, sh('#ffd25e', '#c98a2a', '#fff2b0')); el(16 + d * 5, 6.3, 2, 1.3, '#8a5a1c'); } el(16, 7, 2.6, 2.6, '#ffe07a'); },
  globo: () => { el(16, 13, 12, 12, (a, b) => { const r = a * a + b * b; return b > .42 ? '#f1f6ff' : r > .86 ? '#bfe6ff' : a + b < -.75 ? '#e4f6ff' : '#4a7fd0'; }); for (const [y, h] of [[6, 5], [9, 6], [12, 7]]) tri(15, y, h, .62, j => j == h - 1 ? PINE[0] : PINE[1]); R(19, 14, 6, 5, '#a8482c'); R(20, 15, 2, 2, '#ffd25e'); tri(22, 11, 4, 1.2, '#f1f6ff'); for (const [x, y] of [[8, 9], [11, 5], [20, 6], [23, 10], [9, 14], [18, 10]]) R(x, y, 1, 1, '#fff'); R(6, 24, 20, 3, '#c8783c'); R(6, 24, 20, 1, '#f0a868'); R(4, 27, 24, 4, '#8a4a28'); R(4, 27, 24, 1, '#c8783c'); R(13, 28, 6, 2, '#ffd25e'); },
  media: () => { for (let j = 0; j < 14; j++) R(11, 8 + j, 11, 1, '#d8342c'); el(13, 24, 8.5, 5.6, sh('#d8342c', '#97182a', '#ff7a5e')); R(12, 14, 10, 11, '#d8342c'); R(19, 9, 3, 14, '#a3202a'); R(12, 9, 2, 12, '#ff7a5e'); el(7, 25, 3.6, 4, sh('#f4efe2', '#c9bfae', '#fff')); el(20, 25, 3.4, 4, sh('#2f9a5a', '#1a5e36', '#6cc48a')); R(11, 15, 11, 2, '#2f9a5a'); R(11, 18, 11, 1, '#f4efe2'); el(16.5, 5.5, 8, 4, (a, b, x, y) => hash(x, y) > .75 ? '#dfe6f4' : b > .4 ? '#c9d2e6' : '#ffffff'); },
  vela: () => { el(16, 7, 3.4, 5.4, (a, b) => b > .2 ? '#fff6d6' : a * a + b * b > .5 ? '#ff8a2a' : '#ffd25e'); R(16, 10, 1, 4, '#3a2418'); R(11, 13, 11, 13, '#fbf0d8'); R(18, 13, 4, 13, '#d8c4a0'); R(11, 13, 11, 1, '#fff'); R(12, 14, 2, 6, '#fff'); R(12, 20, 1, 2, '#fff'); R(18, 14, 2, 4, '#fff6e6'); el(16, 27, 12, 3.6, sh('#d8a43c', '#8a5a1c', '#ffe07a')); for (const d of [-1, 1]) { el(16 + d * 7, 25, 4, 2.4, sh(PINE[1], PINE[0], PINE[2])); } el(12, 26, 1.7, 1.7, '#e8302a'); el(20, 26, 1.7, 1.7, '#e8302a'); },
  muneco: () => { const s = (a, b, x, y) => a * .6 + b * .8 > .45 ? '#a9bcdd' : hash(x, y) > .9 ? '#dfe9fb' : '#f6f9ff'; line([[8, 20], [3, 15]], 2, '#6b3a22'); line([[24, 20], [29, 14]], 2, '#6b3a22'); el(16, 24, 9, 7, s); el(16, 13, 6.6, 6.2, s); R(10, 7, 13, 2, '#1c1a2c'); R(12, 1, 9, 6, '#2c2a44'); R(12, 5, 9, 2, '#d8342c'); R(12, 1, 2, 4, '#4a4870'); R(13, 11, 2, 2, INK); R(18, 11, 2, 2, INK); R(16, 13, 6, 2, '#ff8a2a'); R(16, 14, 4, 1, '#c85a14'); for (const [x, y] of [[13, 16], [15, 17], [17, 17], [19, 16]]) R(x, y, 1, 1, INK); R(10, 18, 13, 3, '#d8342c'); R(10, 20, 13, 1, '#97182a'); R(19, 20, 4, 6, '#d8342c'); R(19, 25, 4, 1, '#ffd25e'); for (const y of [22, 25]) R(15, y, 2, 2, INK); },
  chocolate: () => { for (const x of [11, 16, 21]) line([[x, 8], [x + 1, 6], [x - 1, 4], [x, 1]], 1, '#dfe9fb'); el(25, 19, 5, 5, '#d8342c'); el(25, 19, 2.6, 2.6, 0 || '#121638'); R(5, 12, 20, 15, '#d8342c'); R(20, 12, 5, 15, '#a3202a'); R(6, 13, 2, 12, '#ff7a5e'); R(7, 27, 16, 2, '#8f1a26'); el(15, 12, 10, 3, '#fbf0d8'); el(15, 12, 8.4, 2, '#6a3a22'); for (const [x, y] of [[11, 10], [17, 11], [14, 12]]) { R(x, y, 4, 3, '#fff'); R(x + 3, y + 1, 1, 2, '#d8d0e0'); } for (let i = 0; i < 5; i++) { R(7 + i * 4, 19, 2, 1, '#fff'); R(8 + i * 4 - (i % 2 ? 0 : 1), 20, 1, 2, '#fff'); } R(5, 23, 20, 1, '#ffd25e'); },
  corona: () => { for (let a = 0; a < 40; a++) { const t = a / 40 * Math.PI * 2, x = 16 + Math.cos(t) * 10, y = 15 + Math.sin(t) * 10; el(x, y, 4.2, 4.2, (p, q, u, v) => { const n = hash(u, v); return n > .72 ? PINE[2] : n < .3 ? PINE[0] : PINE[1]; }); } for (const [x, y] of [[16, 5], [25, 10], [7, 10], [6, 18], [26, 18]]) el(x, y, 1.8, 1.8, sh('#e8302a', '#9c1822', '#ff8a7a')); for (const d of [-1, 1]) { el(16 + d * 5, 24, 4.6, 3.2, sh('#d8342c', '#97182a', '#ff7a5e')); line([[16 + d, 26], [16 + d * 4, 30]], 3, '#b3262c'); } el(16, 24.5, 2.4, 2.4, '#ffd25e'); },
  reloj: () => { wood(5, 10, 22, 20, ['#a06a3e', '#74482a', '#c89058'], 3); el(16, 13, 11, 11, (a, b, x, y) => hash(x >> 2, y) > .6 ? '#b87c4a' : '#a06a3e'); R(3, 28, 26, 3, '#74482a'); R(3, 28, 26, 1, '#c89058'); el(16, 14, 8.6, 8.6, '#ffd25e'); el(16, 14, 7.2, 7.2, '#fffbe8'); for (let i = 0; i < 12; i++) { const t = i / 12 * Math.PI * 2; R(16 + Math.cos(t) * 5.6, 14 + Math.sin(t) * 5.6, 1, 1, '#3a2418'); } line([[16, 14], [16, 9]], 1, INK); line([[16, 14], [19, 12]], 2, INK); R(15, 13, 2, 2, '#d8342c'); R(12, 25, 8, 2, '#ffd25e'); },
  farol: () => { line([[11, 6], [16, 1], [21, 6]], 1, '#8a93b0'); R(10, 5, 12, 3, '#3a3f5c'); R(10, 5, 12, 1, '#8a93b0'); R(7, 8, 18, 2, '#2a2e48'); R(8, 10, 16, 15, '#ffc84a'); el(16, 18, 6, 6, '#ffe9a0'); el(16, 19, 2.4, 4, '#fff'); R(15, 19, 2, 4, '#ff8a2a'); for (const x of [7, 15.4, 23]) R(x, 10, x == 15.4 ? 1 : 2, 15, '#2a2e48'); R(6, 25, 20, 4, '#3a3f5c'); R(6, 25, 20, 1, '#8a93b0'); R(6, 28, 20, 1, '#1a1c30'); el(9, 26, 3, 2, PINE[1]); el(23, 26, 3, 2, PINE[1]); R(15, 26, 2, 2, '#e8302a'); },
  guante: () => { el(17, 12, 8.6, 10.4, sh('#3a78d0', '#24508f', '#7ab0f4')); R(9, 12, 17, 10, '#3a78d0'); R(22, 12, 4, 10, '#24508f'); el(8, 16, 4.4, 4, sh('#3a78d0', '#24508f', '#7ab0f4')); R(9, 15, 3, 6, '#3a78d0'); for (const [x, y] of [[0, -4], [0, 4], [-4, 0], [4, 0], [-3, -3], [3, 3], [-3, 3], [3, -3]]) line([[17, 12], [17 + x, 12 + y]], 1, '#fff'); el(17, 25, 10, 4.6, (a, b, x, y) => x % 3 == 0 ? '#c9d2e6' : b > .4 ? '#dfe6f4' : '#fff'); },
  copo: () => { for (let i = 0; i < 6; i++) { const t = i / 6 * Math.PI * 2 + Math.PI / 6, c = Math.cos(t), s = Math.sin(t), p = (r, o) => [15.5 + c * r - s * o, 15.5 + s * r + c * o]; line([p(0, 0), p(13, 0)], 2, '#8fd4ff'); line([p(8, 0), p(11.5, 3.6)], 1.6, '#c4ebff'); line([p(8, 0), p(11.5, -3.6)], 1.6, '#c4ebff'); line([p(4, 0), p(6.5, 2.6)], 1.5, '#fff'); line([p(4, 0), p(6.5, -2.6)], 1.5, '#fff'); } el(15.5, 15.5, 2.6, 2.6, '#fff'); },
  acebo: () => { for (const [cx, cy, a] of [[9, 12, .5], [23, 12, 2.64], [16, 7, 1.57]]) for (let k = -10; k <= 10; k += .5) for (let w = -5; w <= 5; w += .5) { const m = (1 - (k / 10) ** 2) * 4.6 * (Math.abs(k) % 4 < 1.6 ? .7 : 1); if (Math.abs(w) <= m) R(cx + Math.cos(a) * k - Math.sin(a) * w, cy + Math.sin(a) * k + Math.cos(a) * w, 1, 1, Math.abs(w) < .6 ? '#8fdc5e' : w > 0 ? PINE[1] : '#2f9a5a'); } for (const [x, y] of [[12, 20], [20, 20], [16, 25]]) { el(x, y, 4.4, 4.4, sh('#e8302a', '#9c1822', '#ff7a6a')); R(x - 2, y - 2, 1, 1, '#fff'); } },
  luna: () => { for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const a = Math.hypot(x - 15, y - 16), b = Math.hypot(x - 21, y - 12); if (a < 13 && b > 10.4) R(x, y, 1, 1, a > 11.6 ? '#e0b85a' : hash(x >> 1, y >> 1) > .86 ? '#ecd9a6' : '#fff1c9'); } R(20, 1, 9, 5, '#0000'); el(24, 21, 2, 2, '#fff6d6'); for (const [x, y] of [[22, 9], [27, 14]]) { R(x - 2, y, 5, 1, '#ffd25e'); R(x, y - 2, 1, 5, '#ffd25e'); R(x, y, 1, 1, '#fff'); } line([[4, 24], [9, 19]], 0 || 1, '#fff6d6'); },
  cabana: () => { R(21, 4, 5, 9, '#8a93a8'); R(20, 3, 7, 2, '#fff'); wood(5, 16, 23, 14, ['#a8623a', '#74402a', '#cc8a56'], 5); for (let j = 0; j < 13; j++) { const w = 3 + j * 1.05; R(16 - w, 5 + j, w * 2 + 1, 1, j > 10 ? '#a9bcdd' : hash(j, 3) > .7 ? '#e4ecfa' : '#fff'); } R(14, 21, 6, 9, '#5a2e1c'); R(15, 22, 4, 8, '#c8342c'); R(18, 26, 1, 1, '#ffd25e'); for (const x of [7, 22]) { R(x, 20, 5, 5, '#3a2014'); R(x + 1, 21, 3, 3, '#ffd25e'); } R(3, 29, 27, 2, '#fff'); },
  trineo: () => { el(12, 13, 8, 8, sh('#8e5a34', '#5e3820', '#b98050')); R(9, 4, 6, 3, '#8e5a34'); R(8, 7, 8, 2, '#ffd25e'); R(16, 9, 6, 6, '#2f9a5a'); R(18, 9, 2, 6, '#ffd25e'); for (let j = 0; j < 9; j++) R(3 + j * .3, 14 + j, 25 - j * .5, 1, j == 0 ? '#ffd25e' : j > 6 ? '#8f1a26' : '#d8342c'); el(27, 13, 3.4, 3.4, sh('#d8342c', '#97182a', '#ff7a5e')); R(8, 18, 13, 1, '#ffd25e'); for (const x of [9, 22]) R(x, 23, 2, 4, '#8a93b0'); line([[3, 28], [26, 28], [30, 24]], 2, '#ffd25e'); },
  gorro: () => { for (let j = 0; j < 17; j++) { const w = 2 + j * .62, c = 20 - j * .22; for (let i = -Math.round(w); i <= w; i++) R(c + i, 6 + j, 1, 1, i < -w * .5 ? '#f0564a' : i > w * .45 ? '#97182a' : '#d8342c'); } line([[20, 7], [25, 6], [27, 11]], 5, '#c62a2a'); el(27, 14, 4, 4, sh('#fff', '#c9d2e6', '#fff')); el(16, 25, 13, 4.6, (a, b, x, y) => hash(x, y) > .8 ? '#dfe6f4' : b > .45 ? '#c0cade' : '#fff'); },
  mate: () => { line([[17, 13], [24, 3]], 2, '#aab3c8'); line([[17, 12], [23.5, 3]], 1, '#f1f6ff'); line([[24, 3], [28, 2]], 2, '#ffd25e'); R(27, 2, 2, 1, '#fff2b0'); el(15, 21, 11, 10, (a, b, x, y) => { const v = a * .6 + b * .7, n = hash(x >> 1, y); return v < -.55 ? '#d08a4e' : v > .55 ? '#4e2616' : n > .86 ? '#a8622f' : n < .1 ? '#6a341c' : '#8a4826'; }); for (let i = -9; i <= 9; i++) { const y = 21 + Math.abs(i % 6 - (i < 0 ? -3 : 3)) - 1; R(15 + i, y, 1, 1, '#f0c080'); R(15 + i, y + 3, 1, 1, '#d8a066'); } el(15, 13, 8.6, 3.6, '#7f8aa6'); el(15, 12.4, 8.6, 3.2, '#dfe6f4'); el(15, 12.4, 6.8, 2.2, (a, b, x, y) => hash(x, y) > .7 ? '#a8d45a' : hash(x, y) < .25 ? '#3f7a2a' : '#6aa63a'); R(8, 14, 3, 1, '#ffffff'); R(16, 11, 2, 2, '#c4ccdc'); R(11, 30, 9, 1, '#4e2616'); },
  hogar: () => { for (let y = 5; y < 30; y++) for (let x = 3; x < 29; x++) { const r = y >> 2, m = y % 4 == 0 || (x + (r % 2) * 3) % 7 == 0; R(x, y, 1, 1, m ? '#4a3a46' : hash((x + (r % 2) * 3) / 7 | 0, r) > .5 ? '#a8503c' : '#c0644a'); } wood(1, 3, 30, 4, ['#a06a3e', '#74482a', '#c89058'], 2); el(16, 19, 8.4, 8, '#1a0c10'); R(8, 19, 17, 11, '#1a0c10'); for (const [x, h, c] of [[11, 7, '#ff6a1e'], [16, 12, '#ff6a1e'], [20, 8, '#ff6a1e'], [13, 6, '#ffb42a'], [17, 8, '#ffb42a'], [16, 4, '#fff2b0']]) for (let j = 0; j < h; j++) { const w = Math.sin(j / h * 2.4) * 2.8; R(x - w, 27 - h + j, w * 2 + 1, 1, c); } line([[10, 27], [22, 28]], 2, '#6b3a22'); line([[10, 28], [22, 27]], 2, '#8a4a28'); R(2, 29, 28, 2, '#8a93a8'); el(9, 9, 2, 3, '#d8342c'); el(23, 9, 2, 3, '#2f9a5a'); }
};
const [GRIS, GRISMAD] = A.GORDO;
const ITEMS = [
  ['bola', A.HANG[0], 'La bolita roja', 'The red ornament'], ['bolad', A.HANG[1], 'La bolita dorada', 'The gold ornament'], ['baston', A.HANG[2], 'El bastón de caramelo', 'The candy cane'],
  ['galleta', A.HANG[3], 'La galleta de jengibre', 'The gingerbread cookie'], ['campana', A.HANG[4], 'La campana', 'The bell'], ['noel', A.HANG[5], 'Papá Noel', 'Santa Claus'],
  ['mate', 0, 'El mate', 'The mate'], ['negro', A.KITTY[0].head, 'El gato negro', 'The black cat'], ['naranja', A.KITTY[1].head, 'El gato naranja', 'The orange cat'], ['gris', A.KITTY[2].sit, 'El gato gris', 'The gray cat'],
  ['estrella', A.TOP, 'La estrella', 'The star'], ['reno', 0, 'El reno', 'The reindeer'], ['arbol', 0, 'El arbolito', 'The Christmas tree'], ['regalo', 0, 'El regalo', 'The present'], ['globo', 0, 'La bola de nieve', 'The snow globe'],
  ['media', 0, 'La media', 'The stocking'], ['vela', 0, 'La vela', 'The candle'], ['muneco', 0, 'El muñeco de nieve', 'The snowman'], ['chocolate', 0, 'El chocolate caliente', 'The hot chocolate'], ['corona', 0, 'La corona navideña', 'The wreath'],
  ['reloj', 0, 'El reloj', 'The clock'], ['farol', 0, 'El farol', 'The lantern'], ['guante', 0, 'El guante', 'The mitten'], ['copo', 0, 'El copo de nieve', 'The snowflake'], ['acebo', 0, 'El acebo', 'The holly'],
  ['luna', 0, 'La luna', 'The moon'], ['cabana', 0, 'La cabaña', 'The cabin'], ['trineo', 0, 'El trineo', 'The sleigh'], ['gorro', 0, 'El gorro', 'The Santa hat'], ['hogar', 0, 'La chimenea', 'The fireplace']
].map(([k, s, es, en]) => ({ k, s: s || art(DRAW[k]), es, en }));
/* recorta los bordes vacíos para que todos los dibujos llenen la casilla */
const trim = s => { const w = s.width, h = s.height, d = s.getContext('2d').getImageData(0, 0, w, h).data; let a = w, b = h, c = 0, e = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3]) { a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); e = Math.max(e, y); } return on(canvas(c - a + 1, e - b + 1), () => put(s, -a, -b)); };
for (const i of ITEMS) { i.s = trim(i.s); i.url = (i.k == 'gris' ? trim(GRIS) : i.s).toDataURL(); } /* en la escena, que es chica, va la versión simple del gato gris */
const CATS = A.KITTY.map((k, i) => ({ sit: trim(i == 2 ? GRIS : k.sit).toDataURL(), mad: trim(i == 2 ? GRISMAD : k.sit).toDataURL() }));
const TOKEN = on(canvas(32, 32), () => { for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const r = Math.hypot(x - 15.5, y - 15.5), v = (x - 15.5) * .6 + (y - 15.5) * .8; if (r < 16 && r > 11) R(x, y, 1, 1, r > 15 || r < 12 ? INK : v < -9 ? '#ff9a80' : v > 8 ? '#97182a' : '#e2382c'); } }).toDataURL();

/* ---------- salas: el código es la hora de inicio (en minutos) más un número al azar ---------- */
const ABC = '23456789ABCDEFGHJKMNPQRSTUVWXYZ', B = 31n, MOD = B ** 6n, MUL = 387420489n, EPOCH = Date.UTC(2026, 11, 1), N = ITEMS.length, ROUNDS = 10, GAP = 4 * 6e4;
const INV = (() => { let [a, b, x, y] = [MUL, MOD, 1n, 0n]; while (b) { const q = a / b; [a, b, x, y] = [b, a % b, y, x - q * y]; } return ((x % MOD) + MOD) % MOD; })();
const check = d => d.reduce((s, v, i) => s + v * (i + 2), 7) % 31;
function encode(start, salt) { let v = (BigInt(rr((start - EPOCH) / 6e4)) * 256n + BigInt(salt)) * MUL % MOD; const d = []; for (let i = 0; i < 6; i++) { d.unshift(Number(v % B)); v /= B; } d.push(check(d)); const s = d.map(i => ABC[i]).join(''); return s.slice(0, 3) + '-' + s.slice(3); }
function decode(text) {
  const s = String(text || '').toUpperCase().replace(/[^A-Z0-9]/g, ''), d = [...s].map(c => ABC.indexOf(c)); if (d.length != 7 || d.includes(-1) || check(d.slice(0, 6)) != d[6]) return null;
  const v = d.slice(0, 6).reduce((a, i) => a * B + BigInt(i), 0n) * INV % MOD; if (v >= 1n << 28n) return null;
  return { code: s.slice(0, 3) + '-' + s.slice(3), start: EPOCH + Number(v >> 8n) * 6e4, seed: Number(v % 2147483647n) };
}
const shuffle = (n, r) => { const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/* cada dibujo sale un poco más rápido que el anterior */
const TIMES = []; { let t = 2500; for (let i = 0; i < N; i++) { TIMES.push(t); t += 6500 - i * 75; } } const LENGTH = TIMES[N - 1] + 12000;
const CAT_AT = [4, 7, 10, 13, 16, 18, 20, 22, 24, 26, 28];
const LINES = []; for (let i = 0; i < 4; i++) { LINES.push([0, 1, 2, 3].map(j => i * 4 + j), [0, 1, 2, 3].map(j => j * 4 + i)); } LINES.push([0, 5, 10, 15], [3, 6, 9, 12]);
/* todo lo que comparten los jugadores de una ronda sale de aquí */
function plan(seed, k) { const r = A.rng(Math.imul(seed ^ 0x5bd1e995, 31) + k * 7919 | 0); return { order: shuffle(N, r), cats: CAT_AT.map(i => ({ i, v: Math.floor(r() * 3) })) }; }
const deal = (seed, k, id) => shuffle(N, A.rng(Math.imul(seed + k * 104729 | 0, 2654435761) ^ id)).slice(0, 16);

/* ---------- estado y sonido ---------- */
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
let root = null, opts = {}, inerted = [], prev = null, view = '', room = null, game = null, loop = 0, raf = 0, ro = null, skew = 0, muted = false, ac = null, noteT = 0;
const $ = i => root.querySelector('#xb-' + i), L = () => TXT[opts.lang] || TXT.es, now = () => Date.now() + skew;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]);
const clock = ms => { const s = Math.max(0, ms) / 1000, m = Math.floor(s / 60); return m + ':' + String(Math.floor(s % 60)).padStart(2, '0'); }, exact = ms => clock(ms) + '.' + Math.floor(ms % 1000 / 100);
const count = ms => { const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), d = Math.floor(h / 24), p = n => String(n).padStart(2, '0'); return d ? `${d} d ${h % 24} h` : h ? `${h}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}` : `${Math.floor(s / 60)}:${p(s % 60)}`; };
const load = () => { try { return JSON.parse(localStorage.getItem('xb-room')) || {}; } catch (e) { return {}; } }, save = o => { try { localStorage.setItem('xb-room', JSON.stringify(o)); } catch (e) {} };
function beep(f, f2, d, type = 'square', vol = .05, at = 0) { if (muted || !ac) return; const t = ac.currentTime + at, o = ac.createOscillator(), v = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + d); v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(v).connect(ac.destination); o.start(t); o.stop(t + d); }
const tune = (ns, st = .1) => ns.forEach((n, i) => beep(n, n, st * 1.5, 'square', .045, i * st));
const SFX = { draw: () => tune([659, 880], .09), mark: () => tune([1047, 1568], .05), wrong: () => beep(180, 120, .2, 'sawtooth', .05), cat: () => beep(520, 880, .25, 'sawtooth', .04), shoo: () => beep(880, 330, .18, 'triangle', .1), stole: () => beep(500, 180, .35), tick: () => beep(990, 990, .06, 'square', .03), line: () => tune([523, 659, 784, 1047], .09), win: () => tune([659, 659, 659, 30, 659, 659, 659, 30, 659, 784, 523, 587, 659, 30, 784, 1047], .12) };

/* ---------- música de la espera: tres villancicos tradicionales, de dominio público ----------
   Cada nota es "nombre + octava : tiempos". Un acorde por compás. */
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const tuneOf = (bpm, bar, text, chords) => ({ bpm, bar, chords: chords.split(' '), mel: text.trim().split(/[\s|]+/).map(n => { const [k, d] = n.split(':'), o = +k.slice(-1), a = k[0] == '-' ? 0 : 12 * (o + 1) + NOTE[k[0]] + (k[1] == '#' ? 1 : 0); return [a, +(d || 1)]; }) });
const SONGS = [
  tuneOf(168, 4, `E5 E5 E5:2 | E5 E5 E5:2 | E5 G5 C5:1.5 D5:.5 | E5:4 | F5 F5 F5:1.5 F5:.5 | F5 E5 E5 E5:.5 E5:.5 | E5 D5 D5 E5 | D5:2 G5:2 |
    E5 E5 E5:2 | E5 E5 E5:2 | E5 G5 C5:1.5 D5:.5 | E5:4 | F5 F5 F5:1.5 F5:.5 | F5 E5 E5 E5:.5 E5:.5 | G5 G5 F5 D5 | C5:4`, 'C C C C F C D G C C C C F C G C'),
  tuneOf(150, 4, `G5:1.5 F5:.5 E5 D5 | C5 D5 E5 C5 | D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 | C5 B4 C5:2 | G5:1.5 F5:.5 E5 D5 | C5 D5 E5 C5 | D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 | C5 B4 C5:2 |
    D5:1.5 E5:.5 F5 D5 | E5:1.5 F5:.5 G5 D5 | E5:.5 F#5:.5 G5 A5:.5 B5:.5 C6 | B5 A5 G5:2 | G5:1.5 F5:.5 E5 D5 | C5 D5 E5 C5 | A5:.5 A5:.5 A5:.5 A5:.5 G5:1.5 F5:.5 | E5 D5 C5:2`, 'C C G C C C G C G C C G C C F C'),
  tuneOf(156, 3, `-0:2 G4 | C5 C5:.5 D5:.5 C5:.5 B4:.5 | A4 A4 A4 | D5 D5:.5 E5:.5 D5:.5 C5:.5 | B4 G4 G4 | E5 E5:.5 F5:.5 E5:.5 D5:.5 | C5 A4 G4:.5 G4:.5 | A4 D5 B4 | C5:2 G4 |
    C5 C5 C5 | B4:2 B4 | C5 B4 A4 | G4:2 D5 | E5 D5 C5 | G5 G4 G4:.5 G4:.5 | A4 D5 B4 | C5:3`, 'C C F D G E a G C C G F G C C G C')];
const CHORD = { C: [48, 64, 67], D: [50, 66, 69], E: [52, 64, 68], F: [53, 65, 69], G: [43, 62, 67], a: [45, 60, 64] };
let out = null, song = null, hiss = null;
function voice(m, at, d, type, vol) { const o = ac.createOscillator(), v = ac.createGain(); o.type = type; o.frequency.value = 440 * 2 ** ((m - 69) / 12); v.gain.setValueAtTime(.0001, at); v.gain.linearRampToValueAtTime(vol, at + .012); v.gain.exponentialRampToValueAtTime(vol * .35, at + d * .6); v.gain.linearRampToValueAtTime(.0001, at + d); o.connect(v).connect(out); o.start(at); o.stop(at + d + .02); }
function jingle(at, vol) { if (!hiss) { hiss = ac.createBuffer(1, ac.sampleRate * .08, ac.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2; } const n = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain(); n.buffer = hiss; f.type = 'highpass'; f.frequency.value = 7000; v.gain.value = vol; n.connect(f).connect(v).connect(out); n.start(at); }
/* programa las notas un rato antes; así no se corta si la persona pasa al chat a pegar el código */
function music() {
  const want = root && !muted && ac && ac.state == 'running' && (view != 'play' || (game && (game.done && !$('e').hidden)));
  if (!want) { if (out) { const g = out.gain; g.cancelScheduledValues(ac.currentTime); g.setTargetAtTime(0, ac.currentTime, .12); const o = out; setTimeout(() => o.disconnect(), 900); out = null; song = null; } return; }
  if (!out) { out = ac.createGain(); out.gain.value = 1.3; out.connect(ac.destination); song = { k: song0++ % SONGS.length, i: 0, b: 0, next: ac.currentTime + .15 + (view == 'play' ? 2.6 : 0), beat: 0 }; song.start = song.next; }
  const now = ac.currentTime; if (song.start + song.b * 60 / SONGS[song.k].bpm < now - 1) { const s = 60 / SONGS[song.k].bpm; song.start = now + .1 - song.b * s; }
  for (let guard = 0; guard < 60; guard++) {
    const S = SONGS[song.k], s = 60 / S.bpm, at = song.start + song.b * s; if (at > now + 1.6) break;
    if (song.i >= S.mel.length) { song.k = song0++ % SONGS.length; song.i = 0; song.start = at + s; song.b = 0; song.beat = 0; continue; }
    const [m, d] = S.mel[song.i++]; if (m) { voice(m, at, d * s * .92, 'square', .032); voice(m + 12, at, d * s * .6, 'triangle', .022); }
    while (song.beat < song.b + d) { const t = song.start + song.beat * s, q = song.beat % S.bar, c = CHORD[S.chords[song.beat / S.bar | 0]]; if (q == 0 || (S.bar == 4 && q == 2)) voice(c[0], t, s * .9, 'triangle', .1); else for (const n of c.slice(1)) voice(n, t, s * .4, 'triangle', .03); jingle(t, q == 0 ? .05 : .025); song.beat++; }
    song.b += d;
  }
}
let song0 = 0, player = 0;
const audio = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state == 'suspended') ac.resume().then(() => root && music()); else if (root) music(); } catch (e) {} };

/* ---------- la sala en vivo ----------
   Quien entra primero "maneja" la sala: los demás se conectan a su dispositivo, y él les reenvía a todos el estado.
   Si se va, otro ocupa su lugar solo. Cada jugador manda: id, nombre n, ronda k, fichas m, gatos espantados g, tiempos de línea l y de cartón f. */
const P = () => window.XmasPrizes, HERE = document.currentScript ? document.currentScript.src : '', num = (v, max) => Number.isFinite(v) ? Math.max(0, Math.min(max, v)) : 0;
let net = null, libP = null;
const lib = () => libP || (libP = window.Peer ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = new URL('conexion.js?v=fcac816a', HERE || location.href).href; s.onload = ok; s.onerror = () => { libP = null; s.remove(); no(new Error('lib')); }; document.head.append(s); }));
const who = p => p.n || L().anon, me = () => ({ id: room.id, n: P().clean(opts.name), k: game.k, m: game.marks.size, g: game.shooed, l: game.line ? game.line.t : 0, f: game.full ? game.full.t : 0 });
const tidy = p => p && Number.isInteger(p.id) ? { id: p.id, n: P().clean(p.n), k: num(p.k, ROUNDS) | 0, m: num(p.m, 16) | 0, g: num(p.g, 99) | 0, l: num(p.l, LENGTH), f: num(p.f, LENGTH), on: p.on !== false } : null;
const live = () => !!net && (net.role == 'host' || net.role == 'guest'), others = () => net ? [...net.ps.values()].filter(p => p.id != room.id) : [], players = () => [{ ...me(), on: true }, ...others()], inRound = () => players().filter(p => p.k == game.k && now() >= game.t0 && (p.on || p.m));
function connect() {
  const N = net = { role: 'conn', ps: new Map(), links: new Map(), peer: null, up: null, tries: 0, rtt: 1e9, seen: 0, timers: new Set(), dead: false }, id = 'seguilaestrella-bingo-' + room.code;
  const later = (f, ms) => { const h = setTimeout(() => { N.timers.delete(h); if (net == N) f(); }, ms); N.timers.add(h); }, drop = () => { const p = N.peer; N.peer = null; N.up = null; N.links.clear(); if (p) try { p.destroy(); } catch (e) {} };
  const again = () => { if (net != N || N.wait) return; N.wait = true; drop(); N.tries++; if (N.role != 'conn' && N.role != 'off') N.role = 'conn'; if (N.tries > 3) N.role = 'off'; for (const p of N.ps.values()) p.on = false; paint(); later(() => { N.wait = false; claim(); }, N.tries < 4 ? 500 + Math.random() * 2000 : 12000 + Math.random() * 5000); };
  const make = (i, f) => { const p = N.peer = i ? new window.Peer(i, { debug: 0, ...window.XB_PEER }) : new window.Peer({ debug: 0, ...window.XB_PEER }); let open = false; p.on('open', () => { if (N.peer != p) return; if (!open) { open = true; f(p); } }); later(() => { if (N.peer == p && !open) again(); }, 12000); return p; };
  /* intenta quedarse con el nombre de la sala; si ya está ocupado, se conecta a quien lo tiene */
  function claim() {
    const p = make(id, () => { N.role = 'host'; N.tries = 0; N.ps.clear(); paint(); });
    p.on('error', e => { if (N.peer != p) return; if (e.type == 'unavailable-id') { drop(); visit(); } else if (N.role != 'host') again(); });
    p.on('disconnected', () => { if (N.peer == p && N.role == 'host') later(() => { if (N.peer == p && p.disconnected && !p.destroyed) try { p.reconnect(); } catch (e) {} }, 3000); });
    p.on('connection', c => { if (N.links.size > 24) return c.close(); const k = { c, t: Date.now(), id: null }; c.on('open', () => N.links.set(c, k)); c.on('data', d => { if (N.peer == p) heard(k, d); }); const bye = () => { if (N.links.delete(c) && k.id != null) { const q = N.ps.get(k.id); if (q && ![...N.links.values()].some(o => o.id == k.id)) q.on = false; if (net == N) { cast(); paint(); } } }; c.on('close', bye); c.on('error', bye); });
  }
  function visit() { const p = make(null, () => { const c = p.connect(id, { reliable: true, serialization: 'json' }); let ok = false; c.on('open', () => { if (N.peer != p) return; ok = true; N.up = c; N.seen = Date.now(); N.rtt = 1e9; c.send({ t: 'hi', p: me(), start: room.start, rev: room.rev || 0, rec: P().mine() }); for (const w of [0, 400, 900]) later(() => { if (N.up == c) c.send({ t: 'pg', a: Date.now() }); }, w); }); c.on('data', d => { if (N.peer == p) told(d); }); c.on('close', () => { if (N.peer == p) again(); }); c.on('error', () => { if (N.peer == p) again(); }); later(() => { if (N.peer == p && !ok) again(); }, 14000); }); p.on('error', () => { if (N.peer == p && !N.up) again(); }); }
  /* lo que recibe quien maneja la sala */
  function heard(k, d) {
    if (!d || typeof d != 'object') return; k.t = Date.now(); if (d.t == 'pg') return k.c.send({ t: 'po', a: d.a, b: now() });
    if (d.t == 'hi') { P().merge(d.rec); if (num(d.rev, 9e15) > (room.rev || 0) && Math.abs(d.start - room.start) < 7 * 864e5) move(d.start, d.rev); recs(); }
    if (d.t == 'rec') { P().merge(d.rec); recs(); }
    if (d.t == 'hi' || d.t == 'me') { const p = tidy(d.p); if (!p || p.id == room.id) return; k.id = p.id; update(p); cast(); }
  }
  /* lo que reciben los demás */
  function told(d) {
    if (!d || typeof d != 'object') return; N.seen = Date.now(); if (d.t == 'po') { const b = Date.now(), t = b - d.a; if (t >= 0 && t < N.rtt && Number.isFinite(d.b)) { N.rtt = t; skew = d.b - (d.a + b) / 2; } return; } if (d.t == 'rec') return P().merge(d.rec);
    if (d.t == 'st' && Array.isArray(d.ps)) { N.role = 'guest'; N.tries = 0; N.host = d.h; const ids = new Set(); for (const q of d.ps.slice(0, 26)) { const p = tidy(q); if (p && p.id != room.id) { ids.add(p.id); update(p); } } for (const i of N.ps.keys()) if (!ids.has(i)) N.ps.delete(i); if (num(d.rev, 9e15) > (room.rev || 0) && Number.isFinite(d.start)) move(d.start, d.rev); paint(); }
  }
  function update(p) { const o = N.ps.get(p.id), l = L(); N.ps.set(p.id, p); if (!o || !o.on) { if (p.on) SFX.tick(); } if (o && p.k == game.k && o.k == p.k && view == 'play' && !game.full) { if (p.f && !o.f) { SFX.line(); say(fill(l.rf, { n: who(p) }), 'w', 2600); } else if (p.l && !o.l) { SFX.tick(); say(fill(l.rl, { n: who(p) }), 'w', 1800); } } paint(); }
  function cast() { if (N.role != 'host') return; const m = { t: 'st', h: room.id, start: room.start, rev: room.rev || 0, ps: [{ ...me(), on: true }, ...N.ps.values()] }; for (const c of N.links.keys()) try { c.send(m); } catch (e) {} }
  /* los récords viajan a quien maneja la sala, y de ahí a todos */
  function recs() { const m = { t: 'rec', rec: P().mine() }; for (const c of N.role == 'host' ? N.links.keys() : N.up ? [N.up] : []) try { c.send(m); } catch (e) {} }
  N.recs = recs; N.cast = cast; N.tell = () => { if (N.role == 'host') cast(); else if (N.up) try { N.up.send({ t: 'me', p: me() }); } catch (e) {} };
  /* un latido cada tanto: así se nota si alguien perdió la conexión */
  const beat = () => { const t = Date.now(); if (N.role == 'host') { for (const k of [...N.links.values()]) if (t - k.t > 45000) { try { k.c.close(); } catch (e) {} } } else if (N.up && t - N.seen > 30000 && !document.hidden) { again(); } N.tell(); later(beat, 3000); };
  later(beat, 3000); lib().then(() => { if (net == N) claim(); }, () => { if (net == N) { N.role = 'off'; paint(); } });
}
function hangup() { const N = net; net = null; if (!N) return; N.timers.forEach(clearTimeout); if (N.peer) try { N.peer.destroy(); } catch (e) {} }
/* cambia la hora de la sala: así "Empezar ya" vale para todos, también para los que lleguen después */
function move(start, rev) { room.start = start; room.rev = rev; if (!game) return; const k = roundAt(now()); if (k < ROUNDS) { const same = game.k == k && game.marks.size; if (same) game.t0 = start + k * GAP; else begin(k); } keep(); }
function startNow() { if (!net || net.role != 'host') return; const k = view == 'lobby' ? game.k : game.k + 1; if (k >= ROUNDS) return; move(now() + 5000 - k * GAP, Math.max(Date.now(), (room.rev || 0) + 1)); net.cast(); }
/* ganadores de la ronda: hacen falta al menos dos jugadores. Los gatos se cuentan recién cuando terminan todos */
const allDone = () => now() - game.t0 > LENGTH || inRound().every(p => p.f || !p.on);
function winners() { const ps = inRound(), o = {}; if (ps.length < 2) return o; const first = q => ps.filter(p => p[q]).sort((a, b) => a[q] - b[q] || a.id - b.id)[0]; o.l = first('l'); o.w = first('f'); if (allDone()) o.a = ps.filter(p => p.g).sort((a, b) => b.g - a.g || (a.f || 1e9) - (b.f || 1e9) || a.id - b.id)[0]; return o; }
/* anota mis trofeos un momento después, por si el aviso de otro jugador venía en camino */
function award(leaving) { if (!live() || !game || now() < game.t0) return; const W = winners(), e = now() - game.t0; for (const [k, q] of [['l', 'l'], ['w', 'f'], ['a', 0]]) { const p = W[k]; if (!p || p.id != room.id || game.got[k]) continue; if (q && !leaving && e - p[q] < 2500) continue; if (!q && !leaving && (game.doneAt = game.doneAt || Date.now()) > Date.now() - 2500) continue; game.got[k] = 1; P().trophy(opts.name, k); keep(); net.recs(); paint(); } }
/* actualiza en pantalla solo lo que depende de los demás */
const face = p => ITEMS[[13, 14, 5, 6, 0, 2, 21, 9][Math.abs(p.id) % 8]].url;
function paint() {
  if (!root || !game || !room || room.solo) return; const l = L(), on = players().filter(p => p.on), host = net && (net.role == 'host' ? room.id : net.host), put = (e, h) => { if (e && e._h != h) { e._h = h; e.innerHTML = h; } };
  if (view == 'lobby') {
    const h = net && net.role == 'host', off = !net || net.role == 'off', boss = on.find(p => p.id == host);
    put($('who'), live() ? `<p class="dim">${esc(l.here)} (${on.length})</p><ul class="who">${on.map(p => `<li><img alt="" src="${face(p)}"><span>${esc(p.n || (p.id == room.id ? '' : l.anon))}${p.id == room.id ? ` <i>(${esc(l.you)})</i>` : ''}${p.id == host ? ` <i>· ${esc(l.host)}</i>` : ''}</span></li>`).join('')}</ul>${on.length < 2 ? `<p class="dim">${esc(l.alone)}</p>` : !h && boss && game.t0 - now() > 6500 ? `<p>${esc(fill(l.waitH, { n: who(boss) }))}</p>` : ''}` : `<p class="dim">${esc(off ? l.offl : l.conn)}</p>`);
    const b = $('go'); b.hidden = !h || game.t0 - now() < 6500; b.disabled = on.length < 2; $('au').textContent = live() ? l.auto : game.k ? l.next : l.wait;
  }
  if (view == 'play') { const ps = live() ? inRound().filter(p => p.id != room.id).sort((a, b) => b.m - a.m || a.id - b.id).slice(0, 5) : []; put($('ri'), game.done ? '' : ps.map(p => `<span${p.f ? ' class="f"' : ''}><em>${esc(who(p))}</em> ${p.m}/16</span>`).join('')); if (!$('e').hidden) results(put); }
}
function results(put) {
  const l = L(), W = winners(), ps = live() ? inRound() : [], h = net && net.role == 'host', last = game.k + 1 >= ROUNDS;
  if (ps.length < 2) { put($('rs'), !live() && game.full ? `<p class="dim">${esc(l.cmp)}</p>` : ''); }
  else {
    const T = ['w', 'l', 'a'].filter(k => W[k]), t = P().tUrl;
    put($('rs'), `${T.length ? `<div class="tr">${T.map(k => `<div><img alt="" src="${t(k)}">${esc(W[k].id == room.id ? fill(l.won, { t: l.the[k] }) : fill(l.wonBy, { n: who(W[k]), t: l.the[k] }))}</div>`).join('')}</div>` : ''}<ol>${ps.sort((a, b) => (a.f || 1e9) - (b.f || 1e9) || b.m - a.m || a.id - b.id).slice(0, 8).map((p, i) => `<li${p.id == room.id ? ' class="y"' : ''}><b>${i + 1}</b><span>${esc(p.n || (p.id == room.id ? l.you : l.anon))}</span><i>${p.f ? exact(p.f) : esc(fill(l.miss, { n: 16 - p.m }))}</i></li>`).join('')}</ol>${allDone() ? '' : `<p class="dim">${esc(fill(l.still, { n: ps.filter(p => p.on && !p.f).map(who).join(', ') }))}</p>`}`);
  }
  const b = $('mo'); if (b) { b.hidden = !h || last || players().filter(p => p.on).length < 2; b.disabled = !allDone(); }
}
function shareCard() { const l = L(), f = game.full, W = live() ? winners() : {}, t = ['w', 'l', 'a'].filter(k => W[k] && W[k].id == room.id), X = P().text(opts.lang); P().share({ lang: opts.lang, game: 'bingo', name: opts.name, t, head: l.title, big: f ? (opts.lang == 'en' ? 'BINGO!' : '¡BINGO!') : `${game.marks.size}/16`, unit: t.length ? t.map(k => X[k]).join(' + ') : f ? fill(l.withN, { n: f.n }) : l.title, sub: f ? fill(l.fullT, { t: exact(f.t) }) : fill(l.miss, { n: 16 - game.marks.size }) }); }

/* ---------- escena: Papá Noel y su bolsa ---------- */
let cv, W = 200, H = 96, bg = null, frameT = 0, parts = [];
function backdrop() {
  bg = on(canvas(W, H), () => {
    const fl = H - 17, cx = W >> 1;
    for (let y = 0, k = 0; y < fl; y += 11, k++) for (let j = 0; j < 11 && y + j < fl; j++) for (let x = 0; x < W; x++) { const n = hash(Math.floor((x + j * 7 + k * 23) / 7), j + k * 13); R(x, y + j, 1, 1, j == 10 ? '#1c0d0a' : j == 9 ? '#3c1f16' : j == 0 ? '#8a5034' : n > .8 ? '#7a4129' : n < .2 ? '#55291c' : '#673524'); }
    for (const s of [-1, 1]) { const x = cx + s * Math.min(W * .36, 118) - 17, y = 17; if (W < 150) break; R(x - 3, y - 3, 41, 41, INK); wood(x - 2, y - 2, 39, 39, ['#a06a3e', '#74482a', '#c89058'], 4); R(x + 1, y + 1, 33, 33, INK); ['#1a1f5a', '#262a70', '#3a3486', '#5a3f94', '#8a4f98'].forEach((c, i) => R(x + 2, y + 2 + i * 6, 31, 7, c)); for (let i = 0; i < 14; i++) R(x + 3 + hash(i, s + 5) * 29, y + 3 + hash(i, 9) * 18, 1, 1, '#fff'); if (s > 0) { el(x + 25, y + 10, 4, 4, '#fff1c9'); } for (let i = 0; i < 31; i++) { const h = 6 + Math.sin(i * .5 + s) * 1.6; R(x + 2 + i, y + 33 - h, 1, h, '#e4ecfa'); } for (let k = 0; k < 4; k++) { const px = x + 6 + k * 8; for (let j = 0; j < 9; j++) R(px - j * .35, y + 20 + j, j * .7 + 1, 1, j % 3 ? '#1f5a44' : '#cfe0ff'); } wood(x + 16, y + 1, 2, 33, ['#a06a3e', '#74482a', '#c89058'], 6); wood(x + 1, y + 16, 33, 2, ['#a06a3e', '#74482a', '#c89058'], 7); R(x - 4, y + 36, 43, 4, INK); R(x - 3, y + 36, 41, 3, '#f1f6ff'); }
    for (let x = 0; x < W; x++) { const y = 4 + Math.abs(Math.sin(x / 46 * Math.PI)) * 6; for (let k = 0; k < 4; k++) R(x, y + k, 1, 1, ['#2b7a45', '#1a5e3a', '#4cb455', '#0c3a2b'][hash(x, k) * 4 | 0]); }
    for (let y = fl; y < H; y++) for (let x = 0; x < W; x++) { const p = (y - fl) / 6 | 0, n = hash((x + p * 19) >> 3, y); R(x, y, 1, 1, y == fl ? INK : (y - fl) % 6 == 5 || (x + p * 37) % 61 == 0 ? '#5e3420' : n > .8 ? '#b87c4a' : n < .2 ? '#8a5230' : '#a0653a'); }
    el(cx, H - 6, Math.min(W * .46, 74), 7.5, INK); el(cx, H - 6, Math.min(W * .46, 74) - 1.5, 6.4, (a, b, x, y) => { const e = Math.sqrt(a * a + b * b); return e > .93 ? '#f4e6c4' : e > .84 ? (x >> 1) % 2 ? '#d8a43c' : '#1f5a4a' : hash(x >> 1, y) > .5 ? '#a3282c' : '#8f1c24'; });
  });
}
const SACK = outline(on(canvas(44, 46), () => { el(22, 28, 18, 16, (a, b, x, y) => { const v = a * .6 + b * .75; return v > .55 ? '#7a4a26' : v < -.5 ? '#d8a066' : hash(x >> 1, y) > .85 ? '#a86c38' : '#b87c46'; }); R(6, 34, 32, 8, '#a86c38'); R(8, 41, 28, 2, '#7a4a26'); for (let j = 0; j < 7; j++) R(12 - j * .4, 7 + j, 20 + j * .8, 1, j < 2 ? '#e8bc84' : '#c88c50'); el(22, 8, 10, 3, '#2a1610'); R(11, 13, 22, 3, '#d8342c'); R(11, 15, 22, 1, '#97182a'); el(22, 27, 6, 6, '#e8bc84'); el(22, 27, 4, 4, '#d8342c'); R(21, 24, 2, 7, '#ffd25e'); R(19, 26, 6, 2, '#ffd25e'); }));
const NOEL = A.HANG[5];
function scene(ts) {
  raf = requestAnimationFrame(scene); if (!cv || view != 'play' || ts - frameT < 32) return; const dt = Math.min(.06, (ts - frameT) / 1000), t = ts / 1000; frameT = ts;
  const c = cv.getContext('2d'); c.imageSmoothingEnabled = false; if (!bg) backdrop(); c.drawImage(bg, 0, 0);
  const P = (s, x, y, w, h) => c.drawImage(s, rr(x), rr(y), w || s.width, h || s.height), cx = W >> 1, fl = H - 7, e = now() - game.t0, i = game.drawn - 1, age = i < 0 ? 1e9 : e - TIMES[i], hop = age < 500 && !RM ? Math.abs(Math.sin(age / 500 * Math.PI * 2)) * 4 : 0;
  for (let x = 6, k = 0; x < W; x += 11, k++) { const y = 4 + Math.abs(Math.sin(x / 46 * Math.PI)) * 6 + 4, on = RM || Math.sin(t * 3 + k * 2.1) > -.3; c.fillStyle = INK; c.fillRect(x - 1, rr(y), 4, 5); c.fillStyle = ['#ff4d4d', '#ffd35e', '#5ee0ff', '#ff8fe0', '#8dff7a'][k % 5]; c.globalAlpha = on ? 1 : .45; c.fillRect(x, rr(y) + 1, 2, 3); c.globalAlpha = 1; }
  P(SACK, cx - 2, fl - 44 + (age < 400 && !RM ? Math.sin(age / 30) : 0)); c.save(); const nx = cx - 44, ny = fl - 50 - hop; c.beginPath(); c.rect(0, ny + 3, W, 99); c.clip(); P(NOEL, nx, ny, 34, 51); c.restore();
  if (i >= 0 && age < 1e6 && !game.done) {
    const it = ITEMS[game.plan.order[i]].s, k = RM ? 1 : Math.min(1, age / 550), q = 1 - (1 - k) ** 3, tx = cx + 20, y0 = fl - 34, z = Math.min(30, H * .36), y = y0 + (Math.max(5 + z / 2, H * .3) - y0) * q + (k == 1 && !RM ? Math.sin(t * 2.4) * 1.2 : 0), r = z * .72;
    if (k > .3) for (let j = -r; j <= r; j++) { const w = Math.sqrt(r * r - j * j); c.globalAlpha = .92; c.fillStyle = Math.abs(j) > r - 1.5 ? '#ffd25e' : '#fff4d0'; c.fillRect(rr(tx - w), rr(y + j), rr(w * 2), 1); c.fillStyle = '#ffd25e'; c.fillRect(rr(tx - w), rr(y + j), 2, 1); c.fillRect(rr(tx + w) - 2, rr(y + j), 2, 1); c.globalAlpha = 1; }
    const s = Math.min(z / it.width, z / it.height, 1.2), w = rr(it.width * s), h = rr(it.height * s); P(it, tx - w / 2, y - h / 2, w, h);
    if (age < 120 && !RM) for (let n = 0; n < 3; n++) parts.push({ x: tx, y: y0, a: (Math.random() - .5) * 90, b: -40 - Math.random() * 60, l: .8, c: ['#ffd25e', '#fff', '#ff8a7a'][n] });
  }
  if (game.party && !RM && Math.random() < .5) parts.push({ x: Math.random() * W, y: -2, a: (Math.random() - .5) * 20, b: 20 + Math.random() * 25, l: 3, g: 0, c: ['#ff4d4d', '#ffd35e', '#5ee0ff', '#ff8fe0', '#8dff7a'][Math.random() * 5 | 0] });
  for (const p of parts) { p.x += p.a * dt; p.y += p.b * dt; if (p.g !== 0) p.b += 140 * dt; p.l -= dt; c.fillStyle = p.c; c.fillRect(rr(p.x), rr(p.y), 2, 2); } parts = parts.filter(p => p.l > 0 && p.y < H);
  const nxT = i + 1 < N ? TIMES[i + 1] : 0, from = i < 0 ? 0 : TIMES[i]; if (e >= 0 && nxT && !game.done) { const k = Math.max(0, Math.min(1, (nxT - e) / (nxT - from))); c.fillStyle = INK; c.fillRect(0, H - 4, W, 4); c.fillStyle = k < .25 ? '#ff6a5a' : '#ffd25e'; c.fillRect(0, H - 3, rr(W * k), 2); }
}
function sizeScene() { cv = root && $('cv'); if (!cv) return; const b = cv.parentElement.getBoundingClientRect(); if (b.width < 10 || b.height < 10) return; const h = 96, w = Math.max(110, rr(h * b.width / b.height)); if (cv.width != w || cv.height != h) { W = cv.width = Math.min(w, 420); H = cv.height = h; bg = null; } }

/* ---------- pantallas ---------- */
const CSS = `
#xb{position:fixed;inset:0;z-index:50;display:grid;grid-template-rows:auto minmax(0,1fr);background:#070a1f;color:#f4efe2;font:22px/1.2 "VT323",monospace;outline:0;user-select:none;-webkit-user-select:none;overscroll-behavior:none}
#xb *{box-sizing:border-box;min-width:0}#xb [hidden]{display:none!important}#xb img,#xb canvas{image-rendering:pixelated;display:block}
#xb header{display:flex;align-items:center;gap:10px;padding:max(6px,env(safe-area-inset-top)) 10px 6px 14px;background:#121638;border-bottom:3px solid #1c2250;font:12px/1.3 "Press Start 2P",monospace}
#xb h2{margin:0;font:clamp(12px,3.6vw,18px)/1.4 "Press Start 2P",monospace;color:#ffd25e;text-wrap:balance}#xb header h2{flex:1}
#xb button{font:12px/1.35 "Press Start 2P",monospace;color:#fff;background:#d8443a;border:0;min-height:44px;min-width:44px;padding:6px 14px;cursor:pointer;box-shadow:inset -3px -3px 0 #8f2421,inset 3px 3px 0 #ef6b5f;touch-action:manipulation}
#xb button:active{transform:translateY(2px)}#xb button:focus-visible,#xb input:focus-visible,#xb textarea:focus-visible{outline:3px solid #ffd25e;outline-offset:2px}
#xb button.g{background:transparent;box-shadow:none;border:3px solid #f4efe2;padding:3px 10px}#xb-snd[aria-pressed=false]{opacity:.55;text-decoration:line-through}
#xb-b{position:relative;overflow:auto;padding:14px max(12px,env(safe-area-inset-right)) max(14px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));display:grid;align-content:safe center;justify-items:center;background:#0d1440 radial-gradient(#ffffff26 1px,transparent 1.5px) 0 0/34px 34px}
#xb .box{width:min(540px,100%);display:grid;gap:12px;background:#121638;border:3px solid #f4efe2;box-shadow:0 0 0 3px #070a1f,5px 5px 0 3px #000;padding:16px 18px}
#xb p{margin:0}#xb ul{margin:0;padding:0;list-style:none;display:grid;gap:8px}#xb li{display:grid;grid-template-columns:36px minmax(0,1fr);gap:12px;align-items:center;font-size:20px;line-height:1.1}#xb li img{width:36px;height:36px;object-fit:contain;background:#f4e6c4;padding:3px}
#xb .col{display:grid;gap:10px}#xb .row{display:flex;flex-wrap:wrap;gap:10px}#xb .row>*{flex:1 1 auto}#xb .err{color:#ff9a8a}#xb .dim{color:#b9c1ea;font-size:19px}
#xb input,#xb textarea{width:100%;min-height:48px;font:26px/1.2 "VT323",monospace;color:#121638;background:#f4efe2;border:3px solid #3d4590;padding:6px 10px;border-radius:0;color-scheme:light;user-select:text;-webkit-user-select:text}#xb input.c{font:20px/1.2 "Press Start 2P",monospace;text-transform:uppercase;letter-spacing:2px;text-align:center}#xb textarea{font-size:19px;resize:none;height:88px}
#xb .code{font:clamp(20px,7vw,32px)/1.3 "Press Start 2P",monospace;color:#ffd25e;letter-spacing:2px;text-align:center;user-select:all;-webkit-user-select:all}#xb .big{font:clamp(20px,6vw,30px)/1.3 "Press Start 2P",monospace;text-align:center;font-variant-numeric:tabular-nums}
#xb-b.p{--s:min(100vw - 20px,100dvh - 292px,560px);padding:0;overflow:hidden;align-content:stretch;justify-items:stretch;grid-template:minmax(84px,1fr) auto auto auto/minmax(0,1fr);background:#0d1440}
#xb-s{position:relative;overflow:hidden;background:#673524}#xb-s canvas{position:absolute;inset:0;width:100%;height:100%}
#xb-say{padding:6px 10px;min-height:38px;display:grid;place-items:center;text-align:center;background:#121638;border-block:3px solid #1c2250;font:clamp(11px,3.2vw,15px)/1.4 "Press Start 2P",monospace;color:#ffd25e}#xb-say.w{color:#ff9a8a}#xb-say.ok{color:#8dff7a}
#xb-h{display:flex;gap:6px;align-items:center;height:48px;padding:4px 10px;overflow-x:auto;overflow-y:hidden;scrollbar-width:thin;touch-action:pan-x}#xb-h img{flex:0 0 36px;height:36px;object-fit:contain;background:#c9bfa6;padding:3px}#xb-h img:first-child{background:#ffe9a0;outline:2px solid #ffd25e}#xb-h span{color:#b9c1ea;font-size:19px}
#xb-g{width:var(--s);height:var(--s);margin:4px auto max(10px,env(safe-area-inset-bottom));display:grid;grid-template:repeat(4,minmax(0,1fr))/repeat(4,minmax(0,1fr));gap:clamp(4px,1.2vmin,7px);padding:clamp(5px,1.4vmin,9px);background:#8f1c24;border:3px solid #ffd25e;box-shadow:0 0 0 3px #0a0a16}
#xb-g.idle{pointer-events:none}#xb-g button{position:relative;min-height:0;min-width:0;padding:0;display:grid;place-items:center;overflow:visible;background:#f4e6c4;box-shadow:inset -3px -3px 0 #d0b98a,inset 3px 3px 0 #fffbe8;touch-action:manipulation}
#xb-g button>img{width:74%;height:74%;object-fit:contain;pointer-events:none}#xb-g button.m{background:#3a9a62;box-shadow:inset -3px -3px 0 #1f6a3e,inset 3px 3px 0 #6cc48a}#xb-g button.m::after{content:"";position:absolute;inset:3%;background:var(--t) center/100% 100% no-repeat;image-rendering:pixelated;pointer-events:none}
#xb-g button.l{background:#ffd25e;box-shadow:inset -3px -3px 0 #c98a2a,inset 3px 3px 0 #fff2b0}#xb-g button.x{animation:xbn .3s}@keyframes xbn{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
#xb-g button.c{z-index:2}#xb-g button>img.k{position:absolute;left:-7%;bottom:-2%;width:114%;height:116%;object-position:bottom;z-index:3;animation:xbc .28s steps(5)}#xb-g button>img.k.h{animation:xbn .15s 2}@keyframes xbc{0%{transform:translateY(-60%) scale(.8)}}
#xb-g button.c.hot{outline:4px solid #ff4d4d;outline-offset:1px}
#xb .who{grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:5px;margin-top:6px;max-height:168px;overflow:auto}#xb .who li{grid-template-columns:26px minmax(0,1fr);gap:8px;background:#1b2150;padding:4px 8px;font-size:21px}#xb .who li img{width:26px;height:26px;padding:2px}#xb .who i{font-style:normal;color:#b9c1ea;font-size:18px}#xb-who{display:grid;gap:4px}#xb button:disabled{opacity:.5;cursor:default}
#xb-ri{position:absolute;left:8px;top:8px;z-index:2;display:grid;gap:3px;justify-items:start;pointer-events:none;max-width:46%}#xb-ri span{display:flex;gap:7px;background:#070a1fd0;padding:1px 8px;font-size:19px;line-height:1.1;max-width:100%;white-space:nowrap}#xb-ri em{font-style:normal;color:#ffd25e;overflow:hidden;text-overflow:ellipsis}#xb-ri .f{background:#1f6a3e}
#xb-rs{display:grid;gap:8px}#xb-rs:empty{display:none}#xb .tr{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;text-align:center;font-size:19px;line-height:1}#xb .tr img{width:64px;height:70px;margin:0 auto 4px}#xb .tr div:only-child{grid-column:1/4}#xb .tr div:only-child img{width:96px;height:105px}
#xb ol{margin:0;padding:0;list-style:none;display:grid;gap:3px}#xb ol li{grid-template-columns:22px minmax(0,1fr) auto;background:#1b2150;padding:3px 9px;font-size:21px}#xb ol li.y{outline:2px solid #ffd25e}#xb ol span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#xb ol i{font-style:normal;color:#b9c1ea}#xb ol b{color:#ffd25e}
#xb-e{position:absolute;inset:0;z-index:5;display:grid;place-items:safe center;padding:12px;background:#070a1fb0;overflow:auto}
@media(orientation:landscape) and (min-width:560px){#xb-b.p{--s:min(100dvh - 82px,56vw);grid-template:minmax(0,1fr) auto auto/minmax(0,1fr) auto}#xb-g{grid-area:1/2/4/3;margin:10px 12px;align-self:center}#xb-h{height:auto;max-height:134px;flex-wrap:wrap;overflow:auto;align-content:flex-start}}
@media(max-height:480px){#xb .tr img{width:40px;height:44px}#xb .tr{font-size:17px}#xb ol li{font-size:18px;padding:1px 8px}#xb .box{padding:10px 14px;gap:8px;width:min(700px,100%)}#xb li{font-size:18px;line-height:1}#xb ul{gap:4px}#xb p{font-size:19px;line-height:1.05}#xb-h{max-height:50px!important}#xb .col.r3{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:360px){#xb li{font-size:18px;line-height:1}#xb p{font-size:20px;line-height:1.05}#xb-b.p{--s:min(100vw - 14px,100dvh - 252px)}}
@media(max-width:360px) and (max-height:640px){#xb .box{padding:8px 12px;gap:6px}#xb ul{gap:4px}#xb li{font-size:17px;grid-template-columns:28px minmax(0,1fr)}#xb li img{width:28px;height:28px}#xb p{font-size:18px}#xb .col{gap:7px}}
@media(prefers-reduced-motion:reduce){#xb *{animation:none!important}}`;
const btn = (a, t, g) => `<button type="button" data-a="${a}"${g ? ' class="g"' : ''}>${esc(t)}</button>`;
function page(v, html) { view = v; const b = $('b'); b.className = v == 'play' ? 'p' : ''; b.innerHTML = html; b.scrollTop = 0; if (v != 'play') { cv = null; const f = b.querySelector('input,button'); if (f) f.focus({ preventScroll: true }); } }
function home(err) { stop(); const l = L(), ic = [ITEMS[3].url, CATS[2].sit, TOKEN]; page('home', `<div class="box"><p>${esc(l.story)}</p><ul>${l.how.map((h, i) => `<li><img alt="" src="${ic[i]}"><span>${esc(h)}</span></li>`).join('')}</ul>${err ? `<p class="err" role="alert">${esc(err)}</p>` : ''}<div class="col r3">${btn('make', l.make)}${btn('join', l.join, 1)}${btn('solo', l.solo, 1)}${btn('records', l.records, 1)}</div></div>`); }
function make(err) { const l = L(); page('make', `<div class="box"><p>${esc(l.nowT)}</p>${btn('now', l.now)}<form class="col"><label for="xb-d">${esc(l.later)}</label><input id="xb-d" type="datetime-local">${err ? `<p class="err" role="alert">${esc(err)}</p>` : ''}<div class="row"><button class="g">${esc(l.create)}</button>${btn('home', l.back, 1)}</div></form></div>`); $('b').querySelector('button').focus({ preventScroll: true }); }
function join(err, val = '') { const l = L(); page('join', `<div class="box"><form class="col"><label for="xb-c">${esc(l.code)}</label><input id="xb-c" class="c" maxlength="9" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABC-DEFG" value="${esc(val)}">${err ? `<p class="err" role="alert">${esc(err)}</p>` : ''}<div class="row"><button>${esc(l.enter)}</button>${btn('home', l.back, 1)}</div></form></div>`); }
function create(start) { const s = new Uint8Array(1); crypto.getRandomValues(s); enter(encode(start, s[0])); }
const roundAt = t => Math.max(0, Math.min(ROUNDS, Math.ceil((t - room.start - LENGTH) / GAP)));
function enter(code) {
  const r = decode(code); if (!r) return join(L().bad, code); room = r; const was = load(); if (was.code == r.code && was.rev) { r.start = was.start; r.rev = was.rev; } if (roundAt(now()) >= ROUNDS) { room = null; return join(L().over, code); }
  const old = load(); room.id = old.code == r.code ? old.id : Math.floor(Math.random() * 2 ** 31); room.saved = old.code == r.code ? old : null; sync(); begin(roundAt(now())); connect();
}
function begin(k) { P().shut(); if (game) award(true); const s = room.saved && room.saved.k == k ? room.saved : {}; game = { k, t0: room.start + k * GAP, plan: plan(room.seed, k), card: deal(room.seed, k, room.id), marks: new Set(s.marks || []), line: s.line || null, full: s.full || null, drawn: 0, cat: null, lock: 0, done: !!s.full, party: !!s.full, shooed: s.shooed || 0, got: s.got || {} }; clearInterval(loop); if (now() < game.t0) lobby(); else play(); loop = setInterval(tick, 100); tick(); }
const keep = () => { if (room && !room.solo) { room.saved = { code: room.code, id: room.id, k: game.k, marks: [...game.marks], line: game.line, full: game.full, shooed: game.shooed, got: game.got, start: room.start, rev: room.rev || 0 }; save(room.saved); } };
function lobby() {
  const l = L(), d = new Date(game.t0 - skew), day = d.toDateString() != new Date().toDateString(), when = d.toLocaleString(opts.lang == 'en' ? 'en-US' : 'es-AR', { hour: 'numeric', minute: '2-digit', hour12: opts.lang == 'en', ...(day ? { weekday: 'long', day: 'numeric', month: 'long' } : {}) });
  if (room.solo) { return play(); }
  page('lobby', `<div class="box"><p style="text-align:center">${esc(l.code)}</p><div class="code">${room.code}</div><div id="xb-who" aria-live="polite"></div><button type="button" data-a="go" id="xb-go" hidden>${esc(l.go)}</button><p style="text-align:center" class="dim"><span id="xb-au"></span> <b id="xb-t">0:00</b> · ${esc(when)}</p><p class="dim" style="text-align:center">${esc(l.priv)}</p><div class="row">${btn('share', l.share)}${btn('home', l.exit, 1)}</div><p class="dim" id="xb-n" role="status"></p></div>`); paint();
}
const cell = (c, i) => { const it = ITEMS[c], m = game.marks.has(i), k = game.cat && game.cat.i == i ? game.cat : null; return [(m ? 'm' : '') + (game.lit && game.lit.includes(i) ? ' l' : '') + (k ? ' c' : ''), it[opts.lang == 'en' ? 'en' : 'es'] + (m ? ' ✓' : ''), k]; };
function play() {
  page('play', `<div id="xb-s"><canvas id="xb-cv" width="200" height="96" role="img" aria-label=""></canvas><div id="xb-ri"></div></div><div id="xb-say" role="status"></div><div id="xb-h"></div><div id="xb-g" style="--t:url(${TOKEN})">${game.card.map((c, i) => `<button type="button" data-i="${i}"><img alt="" src="${ITEMS[c].url}"></button>`).join('')}</div><div id="xb-e" hidden></div>`);
  $('cv').setAttribute('aria-label', L().title); game.said = ''; parts = []; sizeScene(); ro.disconnect(); ro.observe($('s')); game.shown = -1; game.drawn = 0; bump(true); cells(); $('g').querySelector('button').focus({ preventScroll: true }); if (game.done) ending(); paint(); if (net) net.tell();
}
function cells() { if (view != 'play') return; $('g').querySelectorAll('button').forEach((b, i) => { const [cl, lab, k] = cell(game.card[i], i); b.className = cl.trim(); b.setAttribute('aria-label', lab + (k ? ' · ' + L().cat : '')); b.setAttribute('aria-pressed', game.marks.has(i)); let g = b.querySelector('.k'); if (k && !g) { g = new Image(); g.className = 'k'; g.alt = ''; g.src = CATS[k.v].sit; b.append(g); } else if (!k && g) g.remove(); }); left(); }
function left() { const n = 16 - game.marks.size, m = root && $('mid'); if (m) m.textContent = view == 'play' ? (n == 1 ? L().left1 : n ? fill(L().left, { n }) : '') : ''; }
function say(t, cl = '', ms = 0) { const s = view == 'play' && $('say'); if (!s) return; if (!ms && now() < noteT) return; noteT = ms ? now() + ms : 0; if (s.textContent != t) s.textContent = t; s.className = cl; }
/* avanza la bolsa hasta el momento actual */
function bump(first) {
  if (game.full && !first) return; /* con el cartón lleno ya no salen más dibujos */
  const e = game.full ? game.full.t : now() - game.t0; let n = 0; while (n < N && TIMES[n] <= e) n++; if (n == game.drawn && !first) return; const jump = first || n - game.drawn > 1; game.drawn = n; const l = L(), h = $('h');
  h.innerHTML = n ? game.plan.order.slice(0, n).reverse().map(i => `<img alt="${esc(ITEMS[i][opts.lang == 'en' ? 'en' : 'es'])}" src="${ITEMS[i].url}">`).join('') : `<span>${esc(l.none)}</span>`; h.scrollLeft = 0;
  if (n && !jump) SFX.draw(); if (game.cat && n > game.cat.at) steal();
}
function steal() { const c = game.cat; game.cat = null; if (game.marks.delete(c.i)) { SFX.stole(); say(L().stole, 'w', 2200); keep(); if (net) net.tell(); } cells(); }
function tick() {
  if (!root || !game) return; const t = now(), e = t - game.t0, l = L();
  if (view == 'lobby') { $('t').textContent = count(-e); if (e >= 0) play(); return; }
  if (view != 'play') return; award();
  if (e < 0) { const s = Math.ceil(-e / 1000); say(`${game.k ? l.next : l.wait} ${count(-e)}`); if (s <= 3 && s != game.beep) { game.beep = s; SFX.tick(); } return; }
  bump(); const n = game.drawn, it = n ? ITEMS[game.plan.order[n - 1]] : null; if (game.done) { say(game.full ? l.win.replace('{name}', '') : l.end, 'ok'); $('h').hidden = true; } else say(it ? `¡${it.es}!`.replace(/^.*$/, m => opts.lang == 'en' ? it.en + '!' : m) : l.ready);
  /* los gatos llegan en los mismos momentos para todos; la casilla depende de cada cartón */
  const c = n && !game.done && game.plan.cats.find(c => c.i == n - 1); if (c && game.catDone != c.i && e > TIMES[c.i] + 900 && e < (TIMES[c.i + 1] || 1e9) - 2600) { game.catDone = c.i; const m = [...game.marks], free = [...Array(16).keys()].filter(i => !game.marks.has(i)), src = m.length && Math.random() < .75 ? m : free.length ? free : m; game.cat = { i: src[Math.random() * src.length | 0], v: c.v, hp: c.v == 2 ? 2 : 1, at: n }; SFX.cat(); say(l.cat, 'w', 1300); cells(); }
  if (game.cat) $('g').children[game.cat.i].classList.toggle('hot', (TIMES[n] || 1e9) - e < 1800);
  if (e > LENGTH && !game.done) { game.done = true; ending(); }
  if ($('n2')) $('n2').textContent = game.k + 1 < ROUNDS && !room.solo ? `${l.next} ${count(room.start + (game.k + 1) * GAP - t)}` : ''; if (!room.solo && game.k + 1 < ROUNDS && t > room.start + (game.k + 1) * GAP - 15000) begin(game.k + 1);
}
function tap(i) {
  const l = L(), t = now(), b = $('g').children[i], e = t - game.t0; if (e < 0 || game.full) return;
  if (game.cat && game.cat.i == i) { const c = game.cat, k = b.querySelector('.k'); if (--c.hp > 0) { k.src = CATS[c.v].mad; k.classList.remove('h'); void k.offsetWidth; k.classList.add('h'); SFX.wrong(); say(l.grr, 'w', 900); return; } game.cat = null; game.shooed++; keep(); if (net) net.tell(); b.classList.remove('hot'); SFX.shoo(); say(l.shoo[Math.random() * 3 | 0], 'ok', 900); cells(); return; }
  if (game.marks.has(i)) return; const at = game.plan.order.indexOf(game.card[i]);
  if (at < 0 || at >= game.drawn) { if (t < game.lock) return; game.lock = t + 700; b.classList.remove('x'); void b.offsetWidth; b.classList.add('x'); SFX.wrong(); say(l.wrong, 'w', 1100); return; }
  game.marks.add(i); SFX.mark();
  if (!game.line) { const q = LINES.find(q => q.every(j => game.marks.has(j) && !(game.cat && game.cat.i == j))); if (q) { game.line = { t: e, n: game.drawn }; game.lit = q; SFX.line(); say(l.line + ' ' + l.lineT, 'ok', 2600); const G = game; setTimeout(() => { if (root && game == G) { game.lit = null; cells(); } }, 2600); } }
  if (game.marks.size == 16) { game.full = { t: e, n: game.drawn }; game.cat = null; game.done = true; game.party = true; $('h').hidden = true; SFX.win(); const G = game; setTimeout(() => { if (root && game == G && view == 'play') ending(); }, 900); }
  if (game.full && !game.rec) { game.rec = P().add('bingo', opts.name, game.full.t); if (net) net.recs(); }
  keep(); cells(); if (net) net.tell();
}
function ending() {
  const l = L(), f = game.full, nm = opts.name ? ', ' + opts.name : '', el0 = $('e'), last = !room.solo && game.k + 1 >= ROUNDS;
  el0.innerHTML = `<div class="box"><h2>${esc(f ? fill(l.win, { name: nm }) : l.end)}</h2><p>${esc(f ? fill(l.winT, { n: f.n, t: exact(f.t) }) : fill(l.endT, { n: 16 - game.marks.size }))}</p><div id="xb-rs"></div>${last ? `<p>${esc(l.last)}</p>` : ''}<p id="xb-n2"></p><div class="row">${room.solo ? btn('solo', l.again) : `<button type="button" data-a="more" id="xb-mo" hidden>${esc(l.more)}</button>`}${btn('pic', l.pic, !!room.solo)}${btn('records', l.records, 1)}${btn('home', l.exit, 1)}</div><p class="dim" id="xb-n" role="status"></p></div>`;
  el0.hidden = false; paint(); el0.querySelector('button:not([hidden]):not(:disabled)').focus({ preventScroll: true });
}
function solo() { room = { solo: true, code: '', start: now() + 3500, seed: Math.floor(Math.random() * 2 ** 31), id: Math.floor(Math.random() * 2 ** 31) }; begin(0); }
function stop() { if (game && room && !room.solo) award(true); hangup(); clearInterval(loop); loop = 0; game = null; room = null; noteT = 0; if (root) $('mid').textContent = ''; }
async function copy(text) {
  const n = $('n'), l = L(), v = view; let ok = false; try { await navigator.clipboard.writeText(text); ok = true; } catch (e) { const a = document.createElement('textarea'); a.value = text; a.style.cssText = 'position:fixed;opacity:0'; root.append(a); a.select(); try { ok = document.execCommand('copy'); } catch (_) {} a.remove(); }
  if (!root || view != v || !n.isConnected) return; if (ok) n.textContent = l.copied; else { n.innerHTML = `<label>${esc(l.manual)}<textarea readonly></textarea></label>`; const a = n.querySelector('textarea'); a.value = text; a.focus(); a.select(); }
}
function act(a) {
  const l = L(); if (a == 'home') return home(); if (a == 'make') return make(); if (a == 'join') return join(); if (a == 'solo') return solo();
  if (a == 'now') return create(Math.ceil((now() + 6e5) / 6e4) * 6e4); if (a == 'go' || a == 'more') return startNow(); if (a == 'pic') return shareCard(); if (a == 'records') return P().board({ lang: opts.lang, game: 'bingo', name: opts.name });
  if (a == 'share') return copy(fill(l.invite, { c: room.code }) + (opts.link ? ' ' + opts.link : ''));
}
/* corrige relojes muy desajustados con la hora que informa el propio servidor de la página */
let synced = false;
async function sync() { if (synced || !/^https?:$/.test(location.protocol)) return; synced = true; try { const a = Date.now(), r = await fetch(location.pathname + '?t=' + a, { method: 'HEAD', cache: 'no-store' }), b = Date.now(), d = Date.parse(r.headers.get('date')); if (!d || +r.headers.get('age') || b - a > 3000) return; const s = d + 500 - (a + b) / 2; if (Math.abs(s) > 2500 && !(net && net.role == 'guest')) skew = s; } catch (e) {} }

/* ---------- abrir y cerrar ---------- */
function labels() { const l = L(); root.setAttribute('aria-label', l.title); $('ti').textContent = l.title; $('x').setAttribute('aria-label', l.close); $('snd').setAttribute('aria-label', l.sound); }
function open(o = {}) {
  close(true); opts = { lang: 'es', name: '', ...o }; prev = document.activeElement; try { muted = localStorage.getItem('xg-mute') == '1'; } catch (e) {} if (o.mute != null) muted = !!o.mute;
  if (!document.getElementById('xb-css')) { const s = document.createElement('style'); s.id = 'xb-css'; s.textContent = CSS; document.head.append(s); }
  root = document.createElement('div'); root.id = 'xb'; root.tabIndex = -1; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true');
  root.innerHTML = `<header><h2 id="xb-ti"></h2><span id="xb-mid"></span><button class="g" id="xb-snd" type="button" aria-pressed="${!muted}">♪</button><button class="g" id="xb-x" type="button">X</button></header><div id="xb-b"></div>`;
  inerted = [...document.body.children].filter(e => !e.inert && !/^(SCRIPT|STYLE)$/.test(e.tagName)); inerted.forEach(e => e.inert = true); document.body.append(root); labels(); ro = new ResizeObserver(sizeScene);
  root.addEventListener('pointerdown', audio, true); $('x').addEventListener('click', () => close());
  $('snd').addEventListener('click', () => { muted = !muted; try { localStorage.setItem('xg-mute', muted ? '1' : '0'); } catch (e) {} $('snd').setAttribute('aria-pressed', !muted); music(); });
  /* las casillas responden al apoyar el dedo, sin esperar a que se levante */
  $('b').addEventListener('pointerdown', e => { const b = e.target.closest('#xb-g button'); if (b) { e.preventDefault(); b.focus({ preventScroll: true }); tap(+b.dataset.i); } });
  $('b').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.a) act(b.dataset.a); else if (b.dataset.i && e.detail == 0) tap(+b.dataset.i); });
  $('b').addEventListener('submit', e => { e.preventDefault(); if (view == 'join') return enter($('c').value); const t = new Date($('d').value).getTime(); if (!(t > now())) return make(L().past); if (t > now() + 366 * 864e5) return make(L().far); create(t); });
  root.addEventListener('keydown', e => { e.stopPropagation(); audio(); if (e.key == 'Escape') return close(); const b = e.target.closest('#xb-g button'), d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -4, ArrowDown: 4 }[e.key]; if (b && d) { e.preventDefault(); const n = +b.dataset.i + d; if (n >= 0 && n < 16) $('g').children[n].focus(); } }); root.addEventListener('keyup', e => e.stopPropagation());
  raf = requestAnimationFrame(scene); audio(); player = setInterval(music, 250); if (opts.code) enter(opts.code); else home();
}
function close(quiet) { if (!root) return; P().shut(); stop(); cancelAnimationFrame(raf); clearInterval(player); ro.disconnect(); root.remove(); root = null; music(); cv = null; view = ''; inerted.forEach(e => e.inert = false); if (prev && prev.focus) prev.focus({ preventScroll: true }); if (quiet !== true && opts.onClose) opts.onClose(); }
function setLang(l) { opts.lang = l; if (!root) return; labels(); if (view == 'home') home(); else if (view == 'make') make(); else if (view == 'join') join('', $('c').value); else if (view == 'lobby') { lobby(); tick(); } else if (view == 'play') { const d = !$('e').hidden; game.drawn = -1; bump(true); cells(); if (d) ending(); $('ri')._h = null; paint(); } }
addEventListener('pagehide', hangup); addEventListener('pageshow', e => { if (e.persisted && root && room && !room.solo) connect(); });
window.XmasBingo = { open, close, setLang, title: l => (TXT[l] || TXT.es).title, items: ITEMS, encode, decode, plan, deal, TIMES, LENGTH, GAP, ROUNDS, SONGS, get state() { return { view, room, game, net }; } };
})();
