/* FAL125 REMAKE: the painted rooms (Rooms) and the battle effects (Fx). Everything is drawn in big pixels, like the sprites. */
const Rooms = (() => {
  const W = 384, H = 216, G = 150;   /* G = where the floor starts */
  const cache = {}; let ctx;
  const r = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x | 0, y | 0, w | 0, h | 0); };
  const seed = n => () => (n = (n * 16807) % 2147483647) / 2147483647;
  const fade = (x, y, w, h, list) => { const g = ctx.createLinearGradient(0, y, 0, y + h); list.forEach((c, i) => g.addColorStop(i / (list.length - 1), c)); ctx.fillStyle = g; ctx.fillRect(x, y, w, h); };
  const glow = (x, y, R, c, a) => { const g = ctx.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, c); g.addColorStop(1, 'transparent'); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - R, y - R, R * 2, R * 2); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; };
  const num = (s, x, y, c) => { ctx.fillStyle = c; ctx.font = 'bold 9px monospace'; ctx.fillText(s, x, y); };
  function floor(a, b, line) {
    fade(0, G, W, H - G, [a, b]);
    for (let i = 0, y = G; y < H; i++, y += 5 + i * 4) r(0, y, W, 1, line);
    ctx.strokeStyle = line; ctx.lineWidth = 1; for (let x = -10; x <= 10; x++) { ctx.beginPath(); ctx.moveTo(W / 2 + x * 26 + .5, G); ctx.lineTo(W / 2 + x * 78 + .5, H); ctx.stroke(); }
    fade(0, G, W, 14, ['rgba(0,0,0,.55)', 'rgba(0,0,0,0)']);
  }
  function wear(n, y0, y1, cs) { const q = seed(n); for (let i = 0; i < 260; i++) r(q() * W, y0 + q() * (y1 - y0), 1 + q() * 3, 1, cs[q() * cs.length | 0]); }
  function cables(y, cs) { cs.forEach((c, i) => { for (let x = 0; x < W; x++) r(x, y + i * 4 + Math.sin(x / 26 + i * 1.7) * 3 + Math.sin(x / 9) * .8, 1, 2, c); }); }

  const paint = {
    lake() {
      fade(0, 0, W, G, ['#1a1034', '#3a1b52', '#8a3a5c', '#e08a5a']);
      const q = seed(7); for (let i = 0; i < 70; i++) r(q() * W, q() * 70, 1, 1, q() > .6 ? '#fff' : '#b69ae0');
      ctx.fillStyle = '#4a2348'; ctx.beginPath(); ctx.moveTo(0, G); let x = 0; while (x < W) { x += 14 + q() * 20; ctx.lineTo(x, G - 10 - q() * 22); } ctx.lineTo(W, G); ctx.fill();
      fade(0, G, W, H - G, ['#d8c3bd', '#8f6f86']); for (let i = 0; i < 90; i++) { const y = G + q() * (H - G); r(q() * W, y, 6 + (y - G) * .5, 1, q() > .5 ? '#f2e4da' : '#7a5b74'); }
      r(34, 128, 62, 20, '#33526b'); r(34, 128, 62, 4, '#4d7691'); r(74, 114, 24, 16, '#33526b'); r(78, 117, 16, 11, '#e9b36a'); r(34, 145, 66, 4, '#1b2833');
      for (const w of [40, 80]) { r(w, 143, 14, 14, '#140f1a'); r(w + 4, 147, 6, 6, '#7d7280'); } r(30, 157, 74, 2, 'rgba(40,20,50,.5)');
    },
    cell() {
      fade(0, 0, W, G, ['#191421', '#352b41', '#413349']);
      for (let x = 0; x < W; x += 48) { r(x, 22, 1, G - 22, '#1d1726'); r(x + 1, 22, 1, G - 22, '#54445d'); }
      r(0, 60, W, 1, '#241d2f'); wear(3, 26, G, ['#2a2235', '#4a3c54', '#241c2c']);
      ['0005', '0006', '0007', '0008'].forEach((n, i) => {
        const x = 22 + i * 92, open = i !== 3;
        r(x - 4, 50, 60, 100, '#17121d'); r(x - 2, 52, 56, 98, '#5b5866'); r(x, 54, 52, 96, open ? '#0a070e' : '#77747f');
        if (open) { r(x + 40, 54, 12, 96, '#3d3a47'); r(x + 40, 54, 2, 96, '#8a8794'); }
        else { r(x + 4, 58, 44, 88, '#64616d'); r(x + 12, 72, 28, 12, '#120d17'); for (let k = 0; k < 5; k++) r(x + 14 + k * 6, 72, 1, 12, '#8a8794'); r(x + 38, 104, 6, 10, '#2c2833'); }
        r(x + 14, 39, 26, 10, '#e9dcc0'); num(n, x + 16, 47, '#a3202f');
      });
      for (let x = 0; x < W; x += 12) { ctx.fillStyle = (x / 12) % 2 ? '#1a151f' : '#c99a2e'; ctx.beginPath(); ctx.moveTo(x, G); ctx.lineTo(x + 12, G); ctx.lineTo(x + 17, G - 5); ctx.lineTo(x + 5, G - 5); ctx.fill(); }
      cables(10, ['#0d0a12', '#5a2430', '#20303c']); floor('#3a3044', '#17121e', 'rgba(10,6,14,.45)');
    },
    lab() {
      fade(0, 0, W, G, ['#101d24', '#1d3a40', '#2b524f']);
      for (let y = 20; y < G; y += 16) for (let x = (y / 16 % 2) * 12; x < W; x += 24) { r(x, y, 23, 15, 'rgba(190,240,225,.045)'); } wear(9, 20, G, ['#16292e', '#335c5a']);
      r(26, 34, 92, 48, '#0d1719'); r(29, 37, 86, 42, '#1c3a2f'); num('DAY 6', 36, 50, '#bfe8cf'); num('one more', 36, 62, '#8fc4a6'); num('dose', 36, 73, '#8fc4a6');
      r(262, 24, 96, 88, '#0b1416'); for (let s = 0; s < 3; s++) { r(262, 48 + s * 28, 96, 4, '#6d7f7c'); for (let i = 0; i < 6; i++) { const h = 12 + (i * 7 + s * 5) % 8; r(268 + i * 15, 48 + s * 28 - h, 9, h, ['#4f8d5e', '#7a5f8e', '#58d070', '#8b6f45'][(i + s) % 4]); r(269 + i * 15, 48 + s * 28 - h, 2, h, 'rgba(255,255,255,.35)'); } }
      r(138, 104, 112, 8, '#aab8b3'); r(138, 112, 112, 4, '#5d6e6b'); r(144, 116, 6, 34, '#47575a'); r(238, 116, 6, 34, '#47575a');
      r(156, 86, 12, 18, '#4be36c'); r(158, 86, 3, 18, '#c8ffd0'); r(178, 92, 18, 12, '#2a3a40'); r(181, 94, 12, 6, '#5dff74'); r(210, 96, 9, 8, '#e9dcc0'); r(219, 98, 3, 4, '#e9dcc0');
      cables(8, ['#0a1215', '#2b4a45']); floor('#3f5f5c', '#122024', 'rgba(5,14,16,.4)');
    },
    vent() {
      fade(0, 0, W, G, ['#12161f', '#26303f', '#36465a']);
      for (let x = 0; x < W; x += 64) { r(x, 0, 3, G, '#161c27'); r(x + 3, 0, 1, G, '#5a6f88'); for (let y = 8; y < G; y += 18) { r(x + 8, y, 2, 2, '#70869f'); r(x + 58, y, 2, 2, '#1a2230'); } }
      for (const x of [96, 288]) { ctx.fillStyle = '#0a0d13'; ctx.beginPath(); ctx.arc(x, 74, 46, 0, 7); ctx.fill(); ctx.strokeStyle = '#7288a0'; ctx.lineWidth = 4; ctx.stroke(); }
      r(160, 34, 64, 82, '#0b0f16'); for (let y = 38; y < 114; y += 8) { r(163, y, 58, 4, '#4a5d74'); r(163, y, 58, 1, '#8ba2ba'); } wear(5, 0, G, ['#1c2431', '#4d6078']);
      r(0, 126, W, 12, '#1b2330'); r(0, 126, W, 2, '#64799a'); floor('#3b4a5c', '#10151e', 'rgba(6,10,16,.45)');
    },
    reactor() {
      fade(0, 0, W, G, ['#07150f', '#123322', '#1f5334']);
      for (const x of [18, 58, 308, 348]) { r(x, 0, 18, G, '#1b2a26'); r(x + 3, 0, 4, G, '#55786a'); for (let y = 20; y < G; y += 38) { r(x - 3, y, 24, 6, '#3a5249'); r(x - 3, y, 24, 1, '#84a898'); } }
      r(142, 0, 100, G, '#0c1a14'); r(138, 14, 108, 12, '#4a6257'); r(138, 14, 108, 2, '#9cc2af'); r(138, 128, 108, 22, '#4a6257'); r(138, 128, 108, 2, '#9cc2af'); r(156, 26, 72, 102, '#1c8a43');
      for (let i = 0; i < 6; i++) { r(150, 136 + (i % 2) * 5, 84, 2, '#22332c'); } r(84, 92, 46, 34, '#26352f'); r(88, 96, 38, 16, '#06100b'); r(254, 92, 46, 34, '#26352f'); r(258, 96, 38, 16, '#06100b');
      cables(6, ['#050c08', '#7a3a24', '#20402f']); wear(11, 20, G, ['#0f241a', '#2f6a47']); floor('#2f5a42', '#08140e', 'rgba(3,12,7,.5)');
    },
    canteen() {
      fade(0, 0, W, G, ['#2a1f1a', '#5a4030', '#7d5a3c']); for (let y = 70; y < G; y += 12) for (let x = (y / 12 % 2) * 12; x < W; x += 24) { r(x, y, 23, 11, '#8f7350'); r(x, y, 23, 1, '#b79a6e'); } wear(13, 20, G, ['#4a3426', '#a3835a']);
      r(92, 20, 200, 52, '#1c1410'); r(96, 24, 192, 44, '#c98f4a'); r(96, 60, 192, 8, '#8d9a9c'); for (let i = 0; i < 6; i++) { const x = 108 + i * 30; r(x, 50 - (i % 3) * 4, 18, 10 + (i % 3) * 4, '#5d686c'); r(x, 50 - (i % 3) * 4, 18, 2, '#aab8bb'); r(x + 5, 28, 2, 12, '#3a2a1c'); r(x + 3, 38, 6, 4, '#5d686c'); }
      r(18, 28, 52, 38, '#20302a'); num('MONDAY', 23, 40, '#e9dcc0'); num('soup', 23, 51, '#d9b98a'); num('soup', 23, 61, '#d9b98a'); r(312, 24, 40, 50, '#e9dcc0'); r(316, 28, 32, 26, '#a3202f'); num('KEEP', 319, 38, '#fff'); num('CALM', 319, 49, '#fff');
      for (const x of [30, 160, 290]) { r(x, 122, 74, 6, '#c9b48c'); r(x, 122, 74, 2, '#f0e0bd'); r(x + 8, 128, 5, 22, '#4a3a2c'); r(x + 61, 128, 5, 22, '#4a3a2c'); r(x + 20, 116, 16, 6, '#8d9a9c'); r(x + 44, 114, 7, 8, '#e9dcc0'); } floor('#7a6248', '#241812', 'rgba(30,16,8,.45)');
    },
    archive() {
      fade(0, 0, W, G, ['#14121a', '#272233', '#3a3044']); const q = seed(21);
      for (let k = 0; k < 4; k++) { const x = 6 + k * 96; r(x, 10, 86, 140, '#1c130f'); for (let s = 0; s < 5; s++) { const y = 14 + s * 27; r(x + 3, y, 80, 24, '#0c080a'); let u = x + 4; while (u < x + 78) { const w = 3 + q() * 5, h = 14 + q() * 8; r(u, y + 24 - h, w, h, ['#d9c08e', '#b7862e', '#8a5a3a', '#6d3a3a', '#c9a86a'][q() * 5 | 0]); if (q() > .7) r(u + 1, y + 26 - h, w - 2, 3, '#a3202f'); u += w + 1; } r(x + 3, y + 24, 80, 3, '#5b3a28'); } }
      r(150, 128, 84, 5, '#7a5238'); r(156, 133, 5, 17, '#3d2519'); r(223, 133, 5, 17, '#3d2519'); r(170, 124, 26, 4, '#e9dcc0'); r(174, 121, 22, 3, '#fff3d6'); floor('#4a3a44', '#150f18', 'rgba(8,4,10,.45)');
    },
    /* World 3: a night that is a little too perfect. Every star field is the same one. */
    sky(a, b, c) { fade(0, 0, W, G, [a, b, c]); const q = seed(125); for (let k = 0; k < 3; k++) for (let i = 0; i < 26; i++) { const z = seed(125 + i * 7); z(); r(z() * 128 + k * 128, z() * 92, 1 + (i % 9 === 0), 1 + (i % 9 === 0), i % 4 ? '#dfe8ff' : '#ffe9b0'); } ctx.fillStyle = '#fff6dc'; ctx.beginPath(); ctx.arc(306, 34, 15, 0, 7); ctx.fill(); ctx.fillStyle = b; ctx.beginPath(); ctx.arc(312, 30, 12, 0, 7); ctx.fill(); },
    grass(a, b, c) { fade(0, G, W, H - G, [a, b]); const q = seed(88); for (let i = 0; i < 240; i++) { const x = q() * W, y = G + q() * 64, h = 2 + (y - G) * .1; r(x, y - h, 1, h, q() > .5 ? c : b); } },
    /* World 5: Fal-125 */
    alarm() {
      fade(0, 0, W, G, ['#1a0a10', '#4a1420', '#7a2430']); for (let x = 0; x < W; x += 64) { r(x, 0, 10, G, '#2a0e16'); r(x + 10, 0, 1, G, '#a84a50'); } wear(81, 0, G, ['#30101a', '#8a3a40']); for (const x of [24, 280]) { r(x, 30, 82, 46, '#0a0508'); r(x + 3, 33, 76, 40, '#16302a'); num(x < 100 ? 'LOST: 0' : 'BACK: 30', x + 14, 50, '#5dff74'); num(x < 100 ? 'DAY 1' : 'WELCOME', x + 14, 64, '#5dff74'); }
      r(132, 18, 120, 132, '#0e070b'); r(138, 24, 108, 126, '#5b5866'); r(138, 24, 108, 4, '#8a8794'); r(190, 28, 4, 122, '#17121d'); r(150, 44, 32, 40, '#77747f'); r(202, 44, 32, 40, '#77747f'); r(138, 104, 108, 14, '#ffc83c'); for (let x = 138; x < 246; x += 18) { ctx.fillStyle = '#17131c'; ctx.beginPath(); ctx.moveTo(x, 118); ctx.lineTo(x + 9, 104); ctx.lineTo(x + 18, 104); ctx.lineTo(x + 9, 118); ctx.fill(); } num('GATE 1', 176, 38, '#e9dcc0'); for (const x of [20, 44, 68, 300, 324, 348]) { r(x, 112, 6, 38, '#8a8794'); r(x - 6, 116, 18, 3, '#c9c6d0'); r(x - 6, 128, 18, 3, '#c9c6d0'); } floor('#5a2630', '#17080c', 'rgba(20,4,8,.5)');
    },
    recovery() {
      fade(0, 0, W, G, ['#b8ccd0', '#dce8e8', '#f0f4f0']); for (let x = 0; x < W; x += 32) for (let y = 0; y < G; y += 25) { r(x, y, 31, 24, 'rgba(255,255,255,.35)'); r(x, y + 24, 32, 1, '#a8bcc0'); } r(0, 118, W, 6, '#5ab0a8');
      for (let i = 0; i < 5; i++) { const x = 14 + i * 76, w = 50; r(x - 4, 26, w + 8, 10, '#4a5a64'); r(x - 4, 138, w + 8, 12, '#4a5a64'); r(x, 36, w, 102, ['#6ae0a0', '#8ad0ff', '#6ae0a0', '#b8a0ff', '#6ae0a0'][i]); r(x, 36, 5, 102, 'rgba(255,255,255,.6)'); r(x + w - 3, 36, 3, 102, 'rgba(0,0,0,.2)'); if (i !== 3) { const c = 'rgba(20,40,50,.55)'; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + 25, 74, 13, 0, 7); ctx.fill(); r(x + 17, 85, 17, 26, c); r(x + 12, 88, 4, 18, c); r(x + 35, 88, 4, 18, c); r(x + 18, 111, 6, 12, c); r(x + 27, 111, 6, 12, c); if (i === 1) for (const d of [-1, 1]) { r(x + 25 + d * 16, 66, 3, 14, c); r(x + 25 + d * 20, 60, 3, 12, c); } } r(x + 14, 141, 22, 6, '#e9dcc0'); num(String(i + 5), x + 21, 147, '#a3202f'); } floor('#b8c8c8', '#4a5a60', 'rgba(60,90,100,.3)');
    },
    tower() {
      fade(0, 0, W, G, ['#0e0a22', '#241a48', '#3f2e74']); wear(91, 0, G, ['#1a1236', '#5a48a0']); for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) { const x = 8 + i * 42, y = 12 + j * 32; if (i > 2 && i < 6) continue; r(x, y, 36, 26, '#0a0714'); r(x + 2, y + 2, 32, 20, '#1c2c4a'); r(x + 14, y + 26, 8, 3, '#0a0714'); }
      r(134, 0, 116, G, '#120c26'); for (let y = 0; y < G; y += 25) { ctx.strokeStyle = '#8a98b8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(152, y); ctx.lineTo(232, y + 25); ctx.moveTo(232, y); ctx.lineTo(152, y + 25); ctx.stroke(); r(152, y, 80, 2, '#8a98b8'); } r(150, 0, 4, G, '#b8c4dc'); r(230, 0, 4, G, '#b8c4dc'); r(160, 48, 64, 44, '#17131c'); r(163, 51, 58, 38, '#a3202f'); num('ON AIR', 176, 74, '#fff'); r(0, 112, 126, 8, '#5a4a7a'); r(258, 112, 126, 8, '#5a4a7a'); for (let i = 0; i < 14; i++) { r(6 + i * 9 + (i > 6 ? 200 : 0), 106, 5, 5, ['#ff5a5a', '#ffd23c', '#5dff74'][i % 3]); } floor('#4a3a78', '#0e0a1c', 'rgba(8,4,24,.5)');
    },
    ledger() {
      fade(0, 0, W, G, ['#1a120a', '#3a2814', '#5a3e1e']); const q = seed(33); for (let s = 0; s < 6; s++) { const y = 2 + s * 24; r(0, y + 21, W, 3, '#8a5a2a'); let x = 0; while (x < W) { const w = 4 + q() * 5, h = 14 + q() * 6; if (x < 140 || x > 238) { r(x, y + 21 - h, w, h, ['#7a2a2a', '#2a4a3a', '#8a6a3a', '#3a3a5a', '#5a2a4a'][q() * 5 | 0]); r(x + 1, y + 24 - h, Math.max(1, w - 2), 1, '#ffd98a'); } x += w + 1; } } for (const x of [44, 330]) { r(x, 0, 3, G, '#c79a5a'); r(x + 14, 0, 3, G, '#c79a5a'); for (let y = 6; y < G; y += 12) r(x, y, 17, 2, '#c79a5a'); }
      r(140, 0, 100, G, '#241608'); r(146, 8, 88, 74, '#e9dcc0'); r(148, 10, 84, 70, '#f8f0dc'); num('OWED', 176, 24, '#a3202f'); for (let i = 0; i < 6; i++) { r(154, 32 + i * 7, 44, 1, '#8a7a5a'); num(['1', '40', '212', '9', '125', '6'][i], 208, 36 + i * 7, '#17110f'); } r(130, 104, 124, 12, '#6b4022'); r(130, 104, 124, 3, '#c88a50'); r(138, 116, 108, 34, '#4a2a14'); r(150, 96, 22, 8, '#a3202f'); r(210, 86, 5, 18, '#2a5a3a'); r(202, 82, 22, 6, '#3a8a5a'); floor('#6a4a28', '#180e06', 'rgba(20,10,2,.5)');
    },
    core() {
      fade(0, 0, W, G, ['#05060c', '#101624', '#1e2a40']); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; ctx.strokeStyle = i % 2 ? '#a3202f' : '#3a4a66'; ctx.lineWidth = i % 2 ? 2 : 4; ctx.beginPath(); ctx.moveTo(192, 74); ctx.quadraticCurveTo(192 + Math.cos(a) * 120, 74 + Math.sin(a) * 60 + 20, 192 + Math.cos(a) * 260, 74 + Math.sin(a) * 180); ctx.stroke(); } const q = seed(125); for (let i = 0; i < 60; i++) { const x = q() * W, y = q() * 136; if (Math.abs(x - 192) < 60) continue; r(x, y, 7, 6, '#ffc83c'); r(x + 1, y - 4, 5, 4, '#17131c'); r(x + 2, y - 3, 3, 3, '#1e2a40'); r(x + 3, y + 2, 1, 3, '#17131c'); }
      for (const [R, c] of [[66, '#0a0c14'], [60, '#4a5668'], [52, '#17131c'], [44, '#2a3448']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(192, 74, R, 0, 7); ctx.fill(); } floor('#2a3850', '#06080e', 'rgba(2,4,10,.55)');
    },
    /* World 4: a day that is a little too nice */
    day() { fade(0, 0, W, G, ['#5ab8e8', '#a8e0f0', '#fff0c8']); ctx.fillStyle = '#fff6c0'; ctx.beginPath(); ctx.arc(318, 32, 20, 0, 7); ctx.fill(); r(296, 31, 44, 1, '#e8c86a'); for (const [x, y] of [[40, 24], [150, 40], [236, 20]]) for (const [a, b, w, h] of [[0, 6, 48, 8], [8, 0, 26, 8], [20, -4, 18, 8]]) r(x + a, y + b, w, h, '#ffffff'); },
    welcome() {
      paint.day(); [['#ff9a8a', 0], ['#8ad0b0', 74], ['#ffd27a', 236], ['#a8b8f0', 310]].forEach(([c, x], i) => { r(x, 74, 72, 76, c); r(x, 74, 4, 76, 'rgba(255,255,255,.4)'); ctx.fillStyle = '#c85a4a'; ctx.beginPath(); ctx.moveTo(x - 5, 76); ctx.lineTo(x + 36, 46); ctx.lineTo(x + 77, 76); ctx.fill(); for (const q of [10, 44]) { r(x + q, 86, 18, 18, '#fff'); r(x + q + 2, 88, 14, 14, '#fff3b8'); r(x + q + 5, 92, 2, 2, '#17110f'); r(x + q + 10, 92, 2, 2, '#17110f'); r(x + q + 5, 97, 7, 1, '#17110f'); r(x + q - 1, 104, 20, 5, '#5aa04a'); r(x + q + 2, 102, 3, 3, '#ff5a7a'); r(x + q + 11, 102, 3, 3, '#ffd23c'); } r(x + 29, 116, 15, 34, '#fff'); r(x + 31, 118, 11, 32, '#7a4a3a'); });
      r(150, 52, 5, 98, '#fff'); r(229, 52, 5, 98, '#fff'); r(146, 40, 92, 26, '#a3202f'); r(148, 42, 88, 22, '#fff3d8'); num('SURVIVORS', 166, 51, '#a3202f'); num('WELCOME', 172, 61, '#a3202f'); for (let i = 0; i < 24; i++) { ctx.fillStyle = ['#ff5a5a', '#ffd23c', '#5ac08a', '#5a9aff'][i % 4]; const y = 6 + Math.sin(i / 23 * 3.14) * 22; ctx.beginPath(); ctx.moveTo(i * 16, y); ctx.lineTo(i * 16 + 10, y); ctx.lineTo(i * 16 + 5, y + 8); ctx.fill(); }
      fade(0, G, W, H - G, ['#8ad06a', '#4a8a4a']); ctx.fillStyle = '#e8d8b8'; ctx.beginPath(); ctx.moveTo(140, G); ctx.lineTo(244, G); ctx.lineTo(320, H); ctx.lineTo(64, H); ctx.fill(); const q = seed(5); for (let i = 0; i < 70; i++) r(q() * W, G + q() * 64, 2, 1, 'rgba(0,0,0,.12)');
    },
    dining() {
      fade(0, 0, W, G, ['#7a3a2a', '#b8603a', '#e89a5a']); for (let x = 0; x < W; x += 24) r(x, 0, 12, G, 'rgba(255,230,180,.1)'); for (const x of [40, 192, 344]) { r(x - 1, 0, 2, 18, '#4a2418'); r(x - 22, 18, 44, 4, '#d9b04a'); for (let i = -2; i < 3; i++) { r(x + i * 10 - 1, 10, 3, 8, '#fff3d8'); r(x + i * 10, 6, 1, 4, '#ffd25a'); } } r(60, 34, 70, 44, '#4a2418'); r(63, 37, 64, 38, '#ffe9b8'); num('EAT', 86, 52, '#a3202f'); num('STAY', 83, 66, '#a3202f'); r(254, 34, 70, 44, '#4a2418'); r(257, 37, 64, 38, '#5ab8e8'); r(257, 62, 64, 13, '#5aa04a');
      for (let i = 0; i < 16; i++) { const x = 4 + i * 24; r(x, 92, 15, 14, ['#f2c9a0', '#e0b088', '#d8a078'][i % 3]); r(x, 88, 15, 6, ['#4a2a1a', '#e8c84a', '#17131c', '#8a3a2a'][i % 4]); r(x + 3, 97, 2, 2, '#17110f'); r(x + 10, 97, 2, 2, '#17110f'); r(x + 4, 102, 7, 1, '#17110f'); r(x - 2, 106, 19, 18, ['#ff9a8a', '#8ad0b0', '#ffd27a', '#a8b8f0'][i % 4]); } r(0, 118, W, 8, '#fff'); r(0, 126, W, 24, '#f0e6d8'); for (let x = 0; x < W; x += 16) r(x, 126, 8, 24, '#e0564a'); for (let i = 0; i < 16; i++) { r(6 + i * 24, 114, 13, 4, '#e8ecf4'); r(9 + i * 24, 110, 7, 4, ['#e0a040', '#a3202f', '#6ab04a'][i % 3]); }
      floor('#b87848', '#3a1a10', 'rgba(60,20,8,.35)');
    },
    sleep() {
      fade(0, 0, W, G, ['#141a3a', '#2a3462', '#4a5a94']); for (let i = 0; i < 40; i++) { const z = seed(300 + i * 11); z(); r(z() * W, z() * 78, 2, 2, '#ffe9a8'); } r(158, 14, 68, 60, '#0c1026'); r(162, 18, 60, 52, '#1c2650'); ctx.fillStyle = '#fff6dc'; ctx.beginPath(); ctx.arc(200, 38, 11, 0, 7); ctx.fill(); ctx.fillStyle = '#1c2650'; ctx.beginPath(); ctx.arc(205, 35, 9, 0, 7); ctx.fill(); r(190, 18, 3, 52, '#0c1026');
      for (let i = 0; i < 7; i++) { const x = 4 + i * 56; r(x, 96, 48, 46, '#0c1026'); r(x + 2, 98, 44, 40, '#e8ecfa'); r(x + 8, 100, 32, 12, '#fff'); r(x + 17, 101, 14, 10, '#f2c9a0'); r(x + 17, 99, 14, 4, ['#4a2a1a', '#e8c84a', '#17131c'][i % 3]); r(x + 20, 107, 3, 1, '#17110f'); r(x + 26, 107, 3, 1, '#17110f'); r(x + 2, 114, 44, 24, ['#5a6ab0', '#7a5ab0', '#5a9ab0'][i % 3]); r(x + 2, 114, 44, 3, '#c8d0f0'); r(x, 90, 4, 56, '#8a94c0'); r(x + 44, 90, 4, 56, '#8a94c0'); r(x + 17, 84, 14, 6, '#fff'); r(x + 19, 86, 10, 1, '#a3202f'); } floor('#46528a', '#0e1228', 'rgba(8,10,34,.4)');
    },
    garden() {
      paint.day(); ctx.fillStyle = '#8ad06a'; ctx.beginPath(); ctx.ellipse(90, 140, 150, 46, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#6ab85a'; ctx.beginPath(); ctx.ellipse(310, 146, 170, 58, 0, Math.PI, 0); ctx.fill(); for (let x = 0; x < W; x += 96) { r(x, 0, 1, 112, 'rgba(40,90,130,.35)'); r(x + 1, 0, 1, 112, 'rgba(255,255,255,.3)'); } r(236, 60, 1, 34, '#0a0a12'); r(237, 62, 1, 30, '#2a3a5a');
      for (const [x, k] of [[40, 0], [118, 1], [196, 2], [330, 1]]) { r(x - 9, 104, 18, 46, '#3a7a3a'); ctx.fillStyle = '#4a9a4a'; ctx.beginPath(); ctx.arc(x, 92, 13, 0, 7); ctx.fill(); if (k) r(x - 22, 108 - k * 6, 13, 6, '#4a9a4a'); r(x + 9, 108, 13, 6, '#4a9a4a'); r(x - 5, 90, 2, 2, '#1c4a2c'); r(x + 3, 90, 2, 2, '#1c4a2c'); r(x - 4, 96, 8, 1, '#1c4a2c'); } for (let x = 0; x < W; x += 9) { const c = ['#ff5a7a', '#ffd23c', '#ff8ad0', '#fff'][x / 9 % 4]; r(x + 3, 138, 1, 12, '#2a6a2a'); r(x + 1, 134, 5, 5, c); r(x + 3, 136, 1, 1, '#c79a3a'); } fade(0, G, W, H - G, ['#7ac85a', '#2f6a3a']); const q = seed(19); for (let i = 0; i < 160; i++) r(q() * W, G + q() * 64, 1, 3, q() > .5 ? '#a8e88a' : '#3f8a44');
    },
    stairs() {
      fade(0, 0, W, G, ['#6a5428', '#b8923e', '#e8c868']); for (let x = 0; x < W; x += 16) { r(x, 0, 1, G, '#a07c30'); for (let y = 8 + (x / 16 % 2) * 12; y < G; y += 24) { r(x + 7, y, 3, 3, '#a3603a'); r(x + 6, y + 1, 5, 1, '#a3603a'); } } r(0, 122, W, 28, '#7a4a2a'); r(0, 122, W, 3, '#c88a50');
      ctx.fillStyle = '#4a4152'; ctx.beginPath(); ctx.moveTo(300, 0); ctx.lineTo(W, 0); ctx.lineTo(W, G); ctx.lineTo(330, G); ctx.lineTo(318, 104); ctx.lineTo(336, 74); ctx.lineTo(312, 40); ctx.fill(); r(332, 122, 52, 5, '#c99a2e'); for (let i = 0; i < 5; i++) r(338 + i * 10, 122, 5, 5, '#1a151f'); num('0125', 346, 60, '#e9dcc0');
      r(150, 24, 84, 126, '#3a2214'); r(156, 30, 72, 120, '#050308'); for (let i = 0; i < 8; i++) { const w = 66 - i * 5; r(192 - w / 2, 146 - i * 9, w, 5, `rgba(${150 - i * 17},${130 - i * 15},${150 - i * 15},1)`); r(192 - w / 2, 151 - i * 9, w, 4, '#17121d'); } r(128, 30, 26, 120, '#8a5a34'); r(131, 36, 20, 46, '#6b4022'); r(131, 90, 20, 50, '#6b4022'); floor('#8a5a3a', '#1c0e08', 'rgba(30,12,4,.4)');
    },
    fence() {
      paint.sky('#070b1e', '#14203f', '#2c3f63'); ctx.fillStyle = '#0d1528'; ctx.beginPath(); ctx.moveTo(0, G); for (let x = 0; x <= W; x += 12) ctx.lineTo(x, 118 - Math.sin(x / 40) * 10 - (x % 24 ? 5 : 0)); ctx.lineTo(W, G); ctx.fill();
      ctx.strokeStyle = 'rgba(170,190,215,.45)'; ctx.lineWidth = 1; for (let x = -90; x < W; x += 9) { ctx.beginPath(); ctx.moveTo(x, 66); ctx.lineTo(x + 84, G); ctx.moveTo(x + 84, 66); ctx.lineTo(x, G); ctx.stroke(); } for (let x = 10; x < W; x += 60) { r(x, 54, 5, G - 54, '#8a98ac'); r(x, 54, 1, G - 54, '#dbe4f0'); r(x - 6, 50, 8, 3, '#8a98ac'); } r(0, 64, W, 2, '#8a98ac'); for (let i = 0; i < 3; i++) for (let x = 0; x < W; x += 2) r(x, 46 + i * 5 + Math.sin(x / 5 + i) * 2, 1, 1, '#c3cede');
      r(160, 84, 64, 34, '#e9dcc0'); r(162, 86, 60, 9, '#a3202f'); num('FAL-125', 172, 94, '#fff'); num('WE WILL', 170, 105, '#17110f'); num('FIND YOU', 168, 115, '#17110f'); paint.grass('#2f4a3a', '#0e1a18', '#5a8258');
    },
    forest() {
      paint.sky('#0a0d1a', '#1c2436', '#3a4656'); const row = (n, y, w, c, l) => { for (let i = 0; i <= n; i++) { const x = i * W / n; r(x - w / 2, 0, w, y, c); r(x - w / 2, 0, Math.max(1, w * .2), y, l); for (let k = 0; k < 5; k++) { const h = 14 + k * 20, d = (k + i) % 2 ? 1 : -1; ctx.strokeStyle = c; ctx.lineWidth = Math.max(1, w * .22); ctx.beginPath(); ctx.moveTo(x, h + w); ctx.lineTo(x + d * w * 2, h - w * .4); ctx.lineTo(x + d * w * 2.8, h - w * 1.4); ctx.stroke(); } } };
      row(16, 142, 6, '#2c3648', '#46536a'); fade(0, 96, W, 54, ['rgba(120,140,160,0)', 'rgba(130,150,170,.35)']); row(9, 148, 11, '#1a2130', '#36435a'); row(4, G + 4, 22, '#0c1019', '#28324a'); paint.grass('#2b3236', '#0b0e14', '#4a5358');
    },
    village() {
      paint.sky('#0c0f28', '#28284e', '#5a4a6a'); [[8, 74, '#8a5a4a'], [92, 62, '#5a7a8a'], [226, 66, '#7a6a9a'], [308, 76, '#8a7a4a']].forEach(([x, w, c], i) => { const y = 84 + (i % 2) * 8; r(x, y, w, G - y, c); r(x, y, 4, G - y, 'rgba(255,255,255,.18)'); ctx.fillStyle = '#3a2430'; ctx.beginPath(); ctx.moveTo(x - 8, y); ctx.lineTo(x + w / 2, y - 34); ctx.lineTo(x + w + 8, y); ctx.fill(); r(x + 8, y + 14, 17, 17, '#ffd98a'); r(x + 16, y + 14, 1, 17, c); r(x + 8, y + 22, 17, 1, c); r(x + w - 26, y + 14, 17, 17, '#ffd98a'); r(x + w - 18, y + 14, 1, 17, c); r(x + w / 2 - 7, G - 28, 14, 28, '#2a1a20'); r(x + w / 2 + 3, G - 15, 2, 2, '#ffd98a'); });
      for (const x of [84, 218, 300]) { r(x, 86, 3, 64, '#17131c'); r(x - 4, 80, 11, 9, '#ffe9b0'); } r(172, 128, 36, 22, '#8a8494'); r(172, 128, 36, 3, '#c0bac8'); r(174, 100, 3, 28, '#4a3428'); r(203, 100, 3, 28, '#4a3428'); r(168, 96, 44, 6, '#6b4030'); paint.grass('#4a5a4a', '#171d22', '#7a9068'); fade(120, G, 144, H - G, ['rgba(180,160,130,.35)', 'rgba(180,160,130,.12)']);
    },
    road() {
      paint.sky('#0a0c18', '#232a40', '#4c5468'); r(0, 100, W, 50, '#1c2230'); r(214, 48, 132, 102, '#5a626e'); r(214, 48, 132, 5, '#98a2b0'); r(226, 62, 108, 26, '#0c1016'); for (let i = 0; i < 4; i++) r(232 + i * 26, 67, 18, 16, '#ffe9a8'); r(214, 96, 132, 8, '#ffc83c'); for (let x = 214; x < 346; x += 16) r(x, 96, 8, 8, '#17131c'); r(262, 112, 36, 38, '#23282c'); r(120, 60, 8, 90, '#4a525a'); r(114, 52, 20, 10, '#ff3a4a'); for (let i = 0; i < 7; i++) r(20 + i * 14, 110, 14, 7, i % 2 ? '#fff' : '#a3202f');
      r(36, 58, 62, 34, '#e9dcc0'); r(39, 61, 56, 28, '#a3202f'); num('STOP', 55, 79, '#fff'); r(64, 92, 5, 58, '#4a525a'); fade(0, G, W, H - G, ['#3c404a', '#14161c']); wear(91, G, H, ['#4c505a', '#23262e']); for (let x = 8; x < W; x += 56) r(x, 184, 34, 4, '#d9d2b8'); r(0, G + 3, W, 2, '#8a8c90');
    },
    gate() {
      paint.sky('#0b0a1e', '#2a2248', '#6a4a6a'); fade(142, 30, 100, 120, ['#ffe9b0', '#ffc070']); for (const x of [128, 240]) { r(x, 18, 16, 132, '#2a2a3a'); r(x, 18, 3, 132, '#5a5a78'); r(x - 4, 12, 24, 8, '#3a3a50'); r(x + 3, 2, 10, 10, '#ffd98a'); } ctx.strokeStyle = '#2a2a3a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(192, 52, 50, Math.PI, 0); ctx.stroke(); for (let x = 150; x < 240; x += 12) r(x, 22 + Math.abs(x - 192) * .5, 3, 130 - Math.abs(x - 192) * .5, '#1c1c2a'); r(144, 84, 96, 3, '#1c1c2a'); r(144, 124, 96, 3, '#1c1c2a');
      r(150, 6, 84, 15, '#e9dcc0'); num('WELCOME', 174, 17, '#a3202f'); paint.grass('#4a4a4e', '#16141f', '#7a7a68'); ctx.fillStyle = 'rgba(255,210,140,.28)'; ctx.beginPath(); ctx.moveTo(146, G); ctx.lineTo(238, G); ctx.lineTo(300, H); ctx.lineTo(84, H); ctx.fill();
    },
    house() {
      fade(0, 0, W, G, ['#3a2418', '#6a4428', '#8a5c36']); for (let y = 0; y < G; y += 15) { r(0, y, W, 1, '#3a2214'); r(0, y + 1, W, 1, '#a87848'); } r(40, 30, 76, 54, '#2a180e'); r(44, 34, 68, 46, '#14203f'); r(77, 34, 3, 46, '#2a180e'); r(44, 56, 68, 3, '#2a180e'); for (let i = 0; i < 7; i++) r(49 + i * 9, 38 + (i * 13) % 34, 1, 1, '#fff');
      r(236, 52, 96, 98, '#6a6460'); for (let i = 0; i < 18; i++) r(238 + (i % 4) * 24 - (i / 4 | 0) % 2 * 8, 54 + (i / 4 | 0) * 20, 21, 17, i % 3 ? '#7d7670' : '#8f8780'); r(256, 94, 56, 56, '#150a08'); r(228, 46, 112, 8, '#4a2c1a'); r(250, 30, 10, 16, '#e9dcc0'); r(270, 26, 26, 20, '#d9b04a'); r(273, 29, 20, 14, '#3a4a5a'); r(142, 116, 72, 6, '#5a3820'); r(148, 122, 5, 28, '#3a2214'); r(203, 122, 5, 28, '#3a2214'); r(160, 108, 14, 8, '#e9dcc0'); r(184, 104, 8, 12, '#4a7a8a'); floor('#6a4a30', '#1e120a', 'rgba(20,10,4,.45)');
    },
    closet() {
      fade(0, 0, W, G, ['#0e0b10', '#241b22', '#362a2c']); wear(61, 0, G, ['#1a1318', '#4a3a3a']); for (let x = 0; x < W; x += 26) r(x, 0, 2, G, '#17110f'); r(0, 96, 120, 4, '#5b4030'); r(264, 80, 120, 4, '#5b4030');
      const q = seed(14); for (let i = 0; i < 9; i++) { const h = 8 + q() * 18; r(4 + i * 13, 96 - h, 10, h, ['#7a5a3a', '#4a5a4a', '#8a3a3a', '#c9b48c'][i % 4]); r(268 + i * 13, 80 - h, 10, h, ['#c9b48c', '#5a4a6a', '#7a5a3a', '#3a5a6a'][i % 4]); }
      r(168, 40, 48, 60, '#e9dcc0'); r(170, 42, 44, 56, '#d9c08e'); for (let i = 0; i < 4; i++) { r(176 + i * 9, 68, 5, 5, '#17110f'); r(178 + i * 9, 73, 1, 12, '#17110f'); r(175 + i * 9, 77, 7, 1, '#17110f'); } floor('#4a3a34', '#120d0c', 'rgba(8,4,3,.5)');
    },
    dorm() {
      fade(0, 0, W, G, ['#1a1c28', '#2f3346', '#474c60']); wear(23, 0, G, ['#262a3a', '#5c6278']); r(0, 92, W, 3, '#6b7088'); r(0, 95, W, 55, 'rgba(0,0,0,.18)');
      for (const x of [14, 270]) { for (const y of [58, 108]) { r(x, y, 100, 9, '#8a90a8'); r(x, y - 8, 100, 9, '#c9cbd6'); r(x + 4, y - 13, 24, 8, '#f0eee6'); r(x + 34, y - 9, 66, 10, '#5a6a8a'); } r(x, 34, 4, 116, '#3a3f52'); r(x + 96, 34, 4, 116, '#3a3f52'); }
      for (let i = 0; i < 4; i++) { const x = 146 + i * 24; r(x, 46, 22, 104, '#58607a'); r(x, 46, 2, 104, '#8a93ae'); for (let k = 0; k < 3; k++) r(x + 6, 54 + k * 4, 11, 1, '#262a3a'); r(x + 16, 98, 3, 8, '#d9b04a'); } r(150, 20, 84, 14, '#e9dcc0'); num('LIGHTS OUT: 9', 154, 30, '#a3202f'); floor('#4c5066', '#14151e', 'rgba(8,8,16,.45)');
    },
    boiler() {
      fade(0, 0, W, G, ['#160c0a', '#33180f', '#542816']); wear(71, 0, G, ['#240f0a', '#7a3c1e']); for (const x of [70, 314]) { r(x - 44, 30, 88, 120, '#3a2a28'); r(x - 44, 30, 8, 120, '#7a5a50'); ctx.fillStyle = '#3a2a28'; ctx.beginPath(); ctx.arc(x, 30, 44, Math.PI, 0); ctx.fill(); r(x - 24, 92, 48, 34, '#120806'); r(x - 28, 88, 56, 4, '#8a6a5c'); r(x - 28, 126, 56, 4, '#8a6a5c'); for (let i = 0; i < 6; i++) r(x - 38 + i * 15, 44, 3, 3, '#a8887a'); ctx.fillStyle = '#e9dcc0'; ctx.beginPath(); ctx.arc(x, 66, 10, 0, 7); ctx.fill(); r(x, 60, 1, 7, '#a3202f'); }
      for (const y of [12, 26]) { r(0, y, W, 8, '#6b3a28'); r(0, y, W, 2, '#b06a48'); for (let x = 20; x < W; x += 54) r(x, y - 2, 6, 12, '#8a4e34'); } r(160, 34, 8, 116, '#6b3a28'); r(216, 34, 8, 116, '#6b3a28'); floor('#5a3222', '#160a07', 'rgba(12,4,2,.5)');
    },
    drain() {
      fade(0, 0, W, G, ['#0c1517', '#1b2f2f', '#2c4a42']); for (let y = 0; y < G; y += 11) for (let x = (y / 11 % 2) * -14; x < W; x += 28) { r(x, y, 27, 10, 'rgba(150,200,170,.06)'); r(x, y, 27, 1, 'rgba(190,230,200,.09)'); } wear(31, 0, G, ['#14231f', '#3f6a58', '#24443a']);
      ctx.fillStyle = '#4c5f57'; ctx.beginPath(); ctx.arc(192, 92, 66, 0, 7); ctx.fill(); ctx.fillStyle = '#6f877b'; ctx.beginPath(); ctx.arc(190, 90, 63, 0, 7); ctx.fill(); ctx.fillStyle = '#3a4c45'; ctx.beginPath(); ctx.arc(192, 92, 58, 0, 7); ctx.fill(); ctx.fillStyle = '#050a0a'; ctx.beginPath(); ctx.arc(194, 94, 52, 0, 7); ctx.fill();
      for (let i = 0; i < 6; i++) r(152 + i * 16, 44, 4, 102, '#2b3a35'); for (const x of [40, 330]) { r(x - 14, 50, 32, 10, '#5c7268'); r(x - 10, 60, 24, 90, '#0a1211'); for (let y = 66; y < 146; y += 10) r(x - 8, y, 20, 3, '#6f877b'); }
      floor('#33524a', '#0a1413', 'rgba(3,10,9,.5)'); r(0, 166, W, 50, 'rgba(30,90,80,.35)');
    },
    pipe() {
      fade(0, 0, W, H, ['#120d0a', '#33231a', '#1c120d']); for (let i = 0; i < 7; i++) { const k = 1 - i / 7.6; ctx.strokeStyle = ['#8a5f3e', '#74502f', '#5f4128', '#4b3320', '#3a2718', '#2a1c11', '#1c120b'][i]; ctx.lineWidth = 16 * k + 3; ctx.beginPath(); ctx.ellipse(192, 88, 214 * k, 118 * k, 0, 0, 7); ctx.stroke(); ctx.strokeStyle = 'rgba(255,210,150,.16)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(192, 88, 206 * k, 112 * k, 0, 3.4, 5.9); ctx.stroke(); }
      ctx.fillStyle = '#050302'; ctx.beginPath(); ctx.ellipse(192, 88, 30, 18, 0, 0, 7); ctx.fill(); for (let i = 0; i < 40; i++) { const a = i / 40 * 6.28; r(192 + Math.cos(a) * 186, 88 + Math.sin(a) * 100, 3, 3, '#c08a58'); } fade(0, G, W, H - G, ['#4a3222', '#140c08']); wear(17, G, H, ['#6b4a30', '#24160e']); fade(0, G + 14, W, 52, ['rgba(60,110,90,.55)', 'rgba(20,50,44,.6)']); r(0, G + 14, W, 1, '#8fbfa4');
    },
    block() {
      paint.cell(); ctx.globalCompositeOperation = 'multiply'; r(0, 0, W, H, '#5fa8a0'); ctx.globalCompositeOperation = 'source-over'; ['0041', '0042', '0043', '0044'].forEach((n, i) => { const x = 22 + i * 92; r(x + 14, 39, 26, 10, '#b9cdb6'); num(n, x + 16, 47, '#1e4a4a'); });
      const q = seed(77); for (let i = 0; i < 46; i++) { const x = q() * W, h = 8 + q() * 40; r(x, 0, 2, h, '#2f6a4a'); r(x, h, 1, 5, '#54a070'); } for (let i = 0; i < 40; i++) r(q() * W, 120 + q() * 30, 6 + q() * 16, 2, '#2c5a4c'); fade(0, 144, W, 72, ['rgba(70,160,150,.55)', 'rgba(8,40,46,.75)']); r(0, 144, W, 1, '#a8efe0');
    },
    pump() {
      fade(0, 0, W, G, ['#0d1420', '#1a2b44', '#28466a']); wear(41, 0, G, ['#14203a', '#3c6490']); for (const x of [84, 300]) { ctx.fillStyle = '#1a2436'; ctx.beginPath(); ctx.arc(x, 88, 58, 0, 7); ctx.fill(); ctx.strokeStyle = '#8fa6c0'; ctx.lineWidth = 5; ctx.stroke(); for (let i = 0; i < 12; i++) r(x + Math.cos(i * .5236) * 50 - 1, 88 + Math.sin(i * .5236) * 50 - 1, 4, 4, '#d9b04a'); }
      r(160, 20, 64, 130, '#22314a'); r(160, 20, 4, 130, '#6f8cb0'); r(168, 30, 48, 34, '#0a101a'); r(172, 34, 40, 26, '#123a30'); for (let i = 0; i < 3; i++) { r(170 + i * 16, 76, 10, 10, '#0a101a'); } r(172, 98, 40, 6, '#d9b04a'); r(172, 110, 40, 40, '#141d2c');
      cables(8, ['#080c14', '#c79a3a', '#3a6a9a']); for (let x = 0; x < W; x += 16) r(x, 138, 8, 5, '#d9b04a'); floor('#36506e', '#0a111c', 'rgba(4,8,16,.5)');
    },
    spore() {
      fade(0, 0, W, G, ['#0d0a24', '#221a52', '#3a2f86']); const q = seed(9), cap = (x, y, R, c, l) => { r(x - R * .14, y, R * .28, G + 8 - y, '#6f66b8'); r(x - R * .14, y, R * .08, G + 8 - y, '#b3aaf0'); ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, R, R * .62, 0, Math.PI, 0); ctx.fill(); r(x - R, y, R * 2, 4, l); for (let i = 0; i < 6; i++) { ctx.fillStyle = '#e6ff8a'; ctx.beginPath(); ctx.arc(x - R * .7 + i * R * .28, y - R * (.12 + .3 * Math.sin((i + .5) / 6 * 3.14)), R * .06 + 1, 0, 7); ctx.fill(); } };
      for (let i = 0; i < 12; i++) cap(q() * W, 90 + q() * 30, 14 + q() * 14, '#2f2872', '#463c9a'); cap(60, 74, 58, '#5a4fd0', '#9d92ff'); cap(322, 60, 66, '#4a6ad8', '#9ac0ff'); cap(200, 104, 34, '#8a4fc0', '#d8a2ff');
      floor('#3b3a78', '#0e0c26', 'rgba(8,6,30,.3)'); for (let i = 0; i < 60; i++) { const x = q() * W, y = G + q() * 60; r(x, y, 2, 4, '#7f78d8'); r(x - 1, y - 2, 4, 2, '#e6ff8a'); }
    },
    church() {
      fade(0, 0, W, G, ['#081018', '#12263a', '#1e4258']); for (const x of [20, 86, 276, 342]) { r(x, 0, 22, G, '#27424f'); r(x, 0, 5, G, '#5b8796'); r(x - 4, 0, 30, 10, '#3a5e6c'); r(x - 4, G - 12, 30, 12, '#3a5e6c'); } for (const x of [64, 320]) { ctx.fillStyle = '#7ab8c0'; ctx.beginPath(); ctx.arc(x, 52, 12, Math.PI, 0); ctx.fill(); r(x - 12, 52, 24, 54, '#4f98a8'); r(x - 1, 40, 2, 66, '#0e2430'); r(x - 12, 70, 24, 2, '#0e2430'); }
      for (let i = 0; i < 5; i++) { const w = 112 - i * 16; r(192 - w / 2, 140 - i * 12, w, 12, i % 2 ? '#4a5a62' : '#5f717a'); r(192 - w / 2, 140 - i * 12, w, 2, '#9ab0b8'); num('00' + (41 + i * 7), 180, 150 - i * 12, '#152a34'); } r(182, 0, 3, 92, '#d9c08e'); r(199, 0, 3, 92, '#d9c08e'); for (let y = 4; y < 92; y += 9) r(182, y, 20, 2, '#d9c08e'); r(166, 0, 52, 5, '#fff6d8');
      wear(51, 0, G, ['#0e1e2a', '#3a6a7c']); floor('#2c4e5c', '#070f16', 'rgba(3,9,14,.5)'); fade(0, 154, W, 62, ['rgba(60,140,160,.35)', 'rgba(4,20,30,.65)']);
    },
    office() {
      fade(0, 0, W, G, ['#1d0b12', '#441420', '#5e1d28']);
      for (let x = 0; x < W; x += 32) { r(x, 0, 16, G, 'rgba(0,0,0,.13)'); } r(0, 112, W, 38, '#2a1218'); r(0, 112, W, 3, '#7a3a34'); for (let x = 8; x < W; x += 40) { r(x, 120, 30, 26, '#3a1a20'); r(x, 120, 30, 1, '#6b3334'); }
      r(132, 18, 120, 76, '#120609'); r(136, 22, 112, 68, '#a3202f'); r(190, 22, 4, 68, '#120609'); r(136, 54, 112, 3, '#120609');
      r(24, 30, 78, 58, '#22100f'); r(26, 32, 74, 54, '#5b3a28'); for (let i = 0; i < 24; i++) { const x = 31 + (i % 8) * 9, y = 38 + (i / 8 | 0) * 16; r(x, y, 2, 2, '#1a0c0a'); if (i % 5) { r(x - 1, y + 3, 4, 4, '#d9a94a'); r(x, y + 7, 2, 5, '#b7862e'); } }
      for (let i = 0; i < 6; i++) { const x = 276 + (i % 3) * 30, y = 28 + (i / 3 | 0) * 28; r(x, y, 28, 26, '#170a0d'); r(x + 2, y + 2, 24, 20, '#40202a'); }
      r(140, 116, 104, 10, '#6b3f2a'); r(140, 116, 104, 2, '#b0764a'); r(146, 126, 92, 24, '#3d2119'); r(158, 108, 22, 8, '#e9dcc0'); r(222, 98, 6, 18, '#2a1a14'); r(214, 94, 22, 6, '#c79a3a');
      floor('#4a1c24', '#16070b', 'rgba(10,2,5,.45)');
    }
  };
  /* moving lights, drawn over the painted room every few frames */
  const drip = (t, xs, c) => xs.forEach((x, i) => { const k = (t * .7 + i * .37) % 1; r(x, 10 + k * k * 134, 1, 4, c); if (k > .9) r(x - 3, 146, 7, 1, c); }), ripple = (t, y0, c) => { for (let i = 0; i < 16; i++) r((i * 61 + t * 14) % (W + 40) - 20, y0 + (i * 23) % (H - y0), 10 + i % 5 * 5, 1, c); };
  const live = {
    alarm(t) { const p = Math.max(0, Math.sin(t * 3.4)); glow(66, 10, 120, '#ff2a3a', .15 + .5 * p); glow(320, 10, 120, '#ff2a3a', .15 + .5 * (1 - p)); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(192, 6); ctx.rotate(t * 1.6); ctx.fillStyle = 'rgba(255,60,70,.16)'; for (const d of [0, 3.14]) { ctx.rotate(d); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(260, -40); ctx.lineTo(260, 40); ctx.fill(); } ctx.restore(); },
    recovery(t) { for (let i = 0; i < 5; i++) { const x = 14 + i * 76; for (let k = 0; k < 6; k++) { const z = (t * .22 + k * .17 + i * .3) % 1; r(x + 8 + (k * 13) % 36, 136 - z * 98, 2, 2, 'rgba(255,255,255,.7)'); } } glow(192, 10, 140, '#e0fff4', Math.sin(t * 15) > .96 ? .05 : .2); if (Math.sin(t * .8) > .93) { r(110, 73, 2, 2, '#ff3a4a'); r(118, 73, 2, 2, '#ff3a4a'); } },
    tower(t) { for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) { if (i > 2 && i < 6) continue; const x = 10 + i * 42, y = 14 + j * 32, m = (i * 3 + j + (t * .7 | 0)) % 4; if (m === 0) for (let k = 0; k < 14; k++) r(x + (k * 17 + t * 90) % 31, y + (k * 7 + t * 50) % 19, 2, 1, '#c8d8ff'); else if (m === 1) { r(x + 9, y + 3, 14, 13, '#f2c9a0'); r(x + 12, y + 8, 2, 2, '#17110f'); r(x + 18, y + 8, 2, 2, '#17110f'); r(x + 12, y + 12, 8, 2, '#a3202f'); } else if (m === 2) { r(x, y, 32, 20, '#a3202f'); r(x + 13, y + 3, 5, 9, '#fff'); r(x + 13, y + 14, 5, 3, '#fff'); } } const p = Math.sin(t * 3) > 0; glow(192, 70, 90, '#ff3a4a', p ? .4 : .12); },
    ledger(t) { glow(212, 90, 80, '#ffe9a8', .5); for (let i = 0; i < 5; i++) { const k = (t * .13 + i * .2) % 1; r((i * 83 + Math.sin(t + i) * 24 + 380) % W, k * 150, 7, 5, 'rgba(248,240,220,.7)'); } },
    core(t) { const p = .5 + .5 * Math.sin(t * 1.5); ctx.fillStyle = '#e0364a'; ctx.beginPath(); ctx.arc(192, 74, 22 + p * 7, 0, 7); ctx.fill(); ctx.fillStyle = '#ffd9b0'; ctx.beginPath(); ctx.arc(192, 74, 8 + p * 3, 0, 7); ctx.fill(); glow(192, 74, 170, '#ff3a4a', .3 + .35 * p); for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283, k = (t * .5 + i * .21) % 1; r(192 + Math.cos(a) * (50 + k * 200), 74 + Math.sin(a) * (30 + k * 140), 3, 3, '#ff8a8a'); } },
    welcome(t) { glow(318, 32, 60, '#fff0a0', .5); for (const x of [0, 74, 236, 310]) for (const q of [10, 44]) { const u = Math.sin(t * 6) > 0 ? 0 : 2; r(x + q + 13, 88 + u, 3, 5, '#f2c9a0'); } },
    dining(t) { for (const x of [40, 192, 344]) glow(x, 12, 70, '#ffc86a', .4 + .04 * Math.sin(t * 7 + x)); const up = Math.sin(t * 2.2) > 0; for (let i = 0; i < 16; i++) { r(17 + i * 24, up ? 104 : 110, 1, 7, '#e8ecf4'); } for (let i = 0; i < 8; i++) { const k = (t * .3 + i * .13) % 1; r(12 + i * 48, 110 - k * 20, 2, 3, `rgba(255,255,255,${.35 * (1 - k)})`); } },
    sleep(t) { glow(200, 38, 70, '#c8d8ff', .4); const b = Math.sin(t * 1.5); for (let i = 0; i < 7; i++) { r(6 + i * 56, 113 - Math.round(b + 1), 44, 2, '#dfe6ff'); const k = (t * .35 + .5) % 1; num('z', 36 + i * 56 + k * 6, 98 - k * 18, `rgba(255,255,255,${.7 * (1 - k)})`); } },
    garden(t) { glow(318, 32, 60, '#fff0a0', .5); for (let i = 0; i < 5; i++) { const a = t * .571 * 2 + i * 1.3, x = 50 + i * 70 + Math.cos(a) * 16, y = 122 + Math.sin(a * 2) * 6; r(x, y, 3, 2, '#ffd23c'); r(x + 1, y, 1, 2, '#17110f'); r(x + 1, y - 2, 2, 2, 'rgba(255,255,255,.8)'); } if (Math.sin(t * 1.1) > .6) r(236, 74, 2, 3, '#ff2a3a'); },
    stairs(t) { const p = Math.max(0, Math.sin(t * 1.2)); glow(192, 84, 60, '#ff2a3a', .2 + .4 * p); r(190, 70, 4, 3, p > .4 ? '#ff5a5a' : '#4a1018'); glow(60, 40, 90, '#ffe9a8', .3); },
    fence(t) { const a = Math.sin(t * .45) * .5; ctx.globalCompositeOperation = 'lighter'; ctx.save(); ctx.translate(330, -6); ctx.rotate(.55 + a); ctx.fillStyle = 'rgba(230,240,255,.17)'; ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(3, 0); ctx.lineTo(44, 270); ctx.lineTo(-44, 270); ctx.fill(); ctx.restore(); ctx.globalCompositeOperation = 'source-over'; glow(330, 0, 40, '#fff', .8); },
    forest(t) { for (let i = 0; i < 3; i++) { const x = (i * 170 + t * 9) % (W + 200) - 100; glow(x, 134, 70, '#a8c0d8', .22); } for (let i = 0; i < 4; i++) if (Math.sin(t * .6 + i * 2) > .2) { const x = 66 + i * 80; r(x, 104 + i * 5, 2, 2, '#c8ff6a'); r(x + 6, 104 + i * 5, 2, 2, '#c8ff6a'); } },
    village(t) { for (const x of [87, 221, 303]) glow(x, 84, 46, '#ffd98a', .5 + .04 * Math.sin(t * 20 + x)); for (let i = 0; i < 4; i++) { const k = (t * .16 + i * .25) % 1; r(56 + Math.sin(t + i) * 3, 52 - k * 40, 3 + k * 6, 3 + k * 4, 'rgba(220,220,235,.2)'); } if (Math.sin(t * .5) > .7) r(323, 114, 6, 11, '#17131c'); },
    road(t) { const p = Math.max(0, Math.sin(t * 4)); glow(124, 57, 70, '#ff3a4a', .2 + .5 * p); glow(280, 74, 100, '#ffe9a8', .35); r(18 + Math.round(p) * 0, 108, 2, 11, '#17131c'); },
    gate(t) { glow(192, 86, 120, '#ffcf7a', .5 + .08 * Math.sin(t * 1.4)); glow(136, 8, 26, '#ffd98a', .7); glow(248, 8, 26, '#ffd98a', .7); const w = Math.sin(t * 5) * 3; r(188, 108, 8, 22, '#7a4a30'); r(187, 100, 10, 9, '#7a4a30'); r(197, 102 + w, 7, 3, '#7a4a30'); },
    house(t) { for (let i = 0; i < 13; i++) { const h = 9 + 11 * Math.abs(Math.sin(t * 5 + i * 1.9)); r(262 + i * 3.6, 148 - h, 4, h, i % 3 ? '#ff8a3a' : '#ffd25a'); } glow(284, 132, 110, '#ff9a4a', .5 + .07 * Math.sin(t * 6)); glow(166, 106, 40, '#ffd98a', .3); },
    closet(t) { const s = Math.sin(t * 1.3) * 5; r(192 + s, 0, 1, 20, '#0a0708'); r(190 + s, 20, 5, 6, '#ffe9a8'); glow(192 + s, 26, 110, '#ffcf7a', .5); },
    dorm(t) { glow(192, 10, 130, '#b8c8ff', Math.sin(t * 17) > .96 ? .08 : .3); },
    boiler(t) { for (const x of [70, 314]) { for (let i = 0; i < 12; i++) { const h = 8 + 9 * Math.abs(Math.sin(t * 6 + i * 1.7 + x)); r(x - 22 + i * 3.7, 126 - h, 4, h, i % 3 ? '#ff8a3a' : '#ffd25a'); } glow(x, 110, 80, '#ff7a2a', .45 + .1 * Math.sin(t * 7 + x)); } for (let i = 0; i < 3; i++) { const k = (t * .5 + i * .33) % 1; r(120 + i * 70 + k * 8, 34 - k * 26, 3 + k * 5, 3 + k * 4, 'rgba(255,240,230,.18)'); } },
    canteen(t) { glow(192, 40, 120, '#ffc070', Math.sin(t * 11) > .95 ? .1 : .4); for (let i = 0; i < 4; i++) { const k = (t * .3 + i * .25) % 1; r(130 + i * 34 + Math.sin(t * 2 + i) * 3, 46 - k * 20, 2, 3, 'rgba(255,255,255,.35)'); } },
    archive(t) { glow(192, 112, 90, '#ffd98a', .42 + .05 * Math.sin(t * 5)); for (let i = 0; i < 16; i++) r((i * 53 + t * 5) % W, (i * 37 + t * 3) % G, 1, 1, 'rgba(255,240,200,.5)'); },
    drain(t) { r(160, 100, 68, 46, 'rgba(60,150,130,.35)'); for (let i = 0; i < 12; i++) r(162 + i * 5.5, 104 + (t * 46 + i * 13) % 42, 2, 9, 'rgba(190,240,225,.45)'); glow(40, 40, 60, '#ffd27a', .4); glow(334, 40, 60, '#ffd27a', .34 + .06 * Math.sin(t * 9)); drip(t, [110, 262, 300], '#a8e0d0'); ripple(t, 168, 'rgba(180,240,220,.35)'); },
    pipe(t) { glow(192, 88, 60, '#9affd0', .22 + .08 * Math.sin(t * 2)); drip(t, [96, 230, 300], '#c8a884'); ripple(t, 160, 'rgba(160,220,190,.25)'); const b = Math.sin(t * .7) > -.8; if (b) { r(182, 86, 4, 3, '#ffe25a'); r(196, 86, 4, 3, '#ffe25a'); } },
    block(t) { const p = Math.max(0, Math.sin(t * 1.6)); glow(192, 30, 130, '#6affe0', .16 + .16 * p); drip(t, [80, 170, 260, 350], '#c8fff0'); ripple(t, 148, 'rgba(200,255,240,.4)'); for (let i = 0; i < 2; i++) { const x = (i * 190 + t * 6) % (W + 40) - 20; r(x, 158 + i * 16 + Math.sin(t + i) * 2, 26, 6, '#8d6a3a'); r(x, 158 + i * 16 + Math.sin(t + i) * 2, 26, 1, '#d9b98a'); } },
    pump(t) { for (const x of [84, 300]) { ctx.save(); ctx.translate(x, 88); ctx.rotate(t * (x > 200 ? -.9 : .9)); for (let i = 0; i < 6; i++) { ctx.rotate(Math.PI / 3); ctx.fillStyle = '#5a7596'; ctx.fillRect(6, -6, 38, 11); ctx.fillStyle = '#a8c0da'; ctx.fillRect(6, -6, 38, 2); } ctx.restore(); r(x - 8, 80, 16, 16, '#d9b04a'); } for (let i = 0; i < 40; i++) r(172 + i, 47 - Math.sin(t * 8 + i * .5) * 8 * Math.sin(i / 40 * 3.14), 1, 2, '#5dffc0'); for (let i = 0; i < 3; i++) r(172 + i * 16, 78, 6, 6, Math.sin(t * 4 + i * 2) > 0 ? '#ff5a5a' : '#4a1a1a'); if (Math.sin(t * 3.1) > .9) glow(192, 60, 170, '#9ae0ff', .7); glow(192, 50, 60, '#5dffc0', .25); ripple(t, 172, 'rgba(150,210,255,.28)'); },
    spore(t) { glow(60, 70, 90, '#8f82ff', .4); glow(322, 58, 100, '#7ab0ff', .4 + .1 * Math.sin(t)); glow(200, 100, 60, '#e0a0ff', .35); for (let i = 0; i < 44; i++) { const k = (t * .05 * (1 + i % 3) + i * .137) % 1; r((i * 47 + Math.sin(t * .8 + i) * 12) % W, G + 40 - k * 190, 2, 2, i % 3 ? '#e6ff8a' : '#ffffff'); } },
    church(t) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,240,190,${.2 + .04 * Math.sin(t)})`; ctx.beginPath(); ctx.moveTo(168, 0); ctx.lineTo(216, 0); ctx.lineTo(268, 170); ctx.lineTo(116, 170); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; glow(192, 4, 70, '#fff0c0', .7); ripple(t, 158, 'rgba(190,240,250,.35)'); drip(t, [130, 250], '#c8f0ff'); for (const x of [126, 146, 238, 258]) { r(x, 132, 3, 8, '#e9dcc0'); r(x + 1, 128 + Math.sin(t * 9 + x), 2, 4, '#ffc85a'); glow(x, 130, 16, '#ffb04a', .5); } },
    lake(t) { const p = .7 + .3 * Math.sin(t * 3); glow(196, 74, 90, '#ff7a4a', .5 * p); glow(214, 74, 80, '#6ab8ff', .45); let x = 204, q = seed(5); for (let y = 14; y < 146; y++) { x += (q() - .5) * 4; const w = 1 + Math.sin((y - 14) / 132 * Math.PI) * 4 * p; r(x - w, y, w, 1, '#ffb08a'); r(x, y, w, 1, '#a8dcff'); r(x - 1, y, 2, 1, '#fff'); } },
    cell(t) { const p = Math.max(0, Math.sin(t * 2.4)); for (const x of [96, 280]) { r(x - 5, 26, 10, 5, p > .4 ? '#ff5a5a' : '#6b1a22'); glow(x, 30, 90, '#ff2a3a', .15 + .45 * p); } glow(238, 84, 26, '#5dff74', .5); },
    lab(t) { const f = Math.sin(t * 13) > .93 ? .1 : .42; glow(192, 20, 120, '#c8fff0', f); r(168, 14, 48, 3, f > .2 ? '#eafff8' : '#56706a'); glow(163, 94, 34, '#4bff70', .5 + .2 * Math.sin(t * 4)); },
    vent(t) { for (const x of [96, 288]) { ctx.save(); ctx.translate(x, 74); ctx.rotate(t * (x > 200 ? -2 : 2.4)); for (let i = 0; i < 5; i++) { ctx.rotate(Math.PI * 2 / 5); ctx.fillStyle = '#2f3d50'; ctx.fillRect(4, -9, 36, 15); ctx.fillStyle = '#54697f'; ctx.fillRect(4, -9, 36, 3); } ctx.restore(); r(x - 6, 68, 12, 12, '#7f96ae'); } glow(192, 74, 80, '#9ac8ff', .16 + .06 * Math.sin(t * 2)); },
    reactor(t) { const p = .5 + .5 * Math.sin(t * 2.2); for (let i = 0; i < 9; i++) { const y = 26 + ((i * 12 + t * 16) % 102); r(156, y, 72, 5, i % 2 ? '#57ff84' : '#2fbf5c'); } r(162, 26, 6, 102, 'rgba(255,255,255,.4)'); glow(192, 78, 150, '#4bff70', .35 + .25 * p); for (const x of [88, 258]) for (let i = 0; i < 9; i++) r(x + 2 + i * 4, 110 - (6 + 5 * Math.sin(t * 3 + i + x)), 2, 6 + 5 * Math.sin(t * 3 + i + x), '#5dff74'); },
    office(t) { glow(192, 56, 130, '#ff3a4a', .28 + .1 * Math.sin(t * 1.5)); for (let i = 0; i < 6; i++) { const x = 276 + (i % 3) * 30, y = 28 + (i / 3 | 0) * 28, l = Math.round(Math.sin(t * .8 + i) * 4); if (Math.sin(t * .9 + i * 2) > -.9) { r(x + 6, y + 7, 16, 9, '#f2d9c8'); r(x + 12 + l, y + 8, 5, 7, '#ff2a3a'); r(x + 14 + l, y + 9, 1, 5, '#120206'); } } }
  };
  const run = { cv:null, name:'cell', last:0 };
  function draw(ms) {
    requestAnimationFrame(draw); if (!run.cv || ms - run.last < 66 || document.hidden) return; run.last = ms;
    const c = run.cv.getContext('2d');
    if (!cache[run.name]) { const k = document.createElement('canvas'); k.width = W; k.height = H; ctx = k.getContext('2d'); paint[run.name](); cache[run.name] = k; }
    ctx = c; c.drawImage(cache[run.name], 0, 0); live[run.name](run.still ? 1 : ms / 1000);
  }
  function thumb(name) { const k = document.createElement('canvas'); k.width = W; k.height = H; const old = ctx; ctx = k.getContext('2d'); paint[name](); live[name](1); ctx = old; return k.toDataURL(); }
  return { thumb, on(cv, name) { if (cv) { cv.width = W; cv.height = H; run.cv = cv; } run.name = name; run.last = 0; }, start() { requestAnimationFrame(draw); }, run };
})();

/* small pixel things that stand in the rooms you walk through. Each one is a list of boxes: x, y, width, height, colour (on 24 x 24) */
const Things = (() => {
  const T = {
    note:[[5, 5, 14, 17, '#17110f'], [6, 6, 12, 15, '#f4e8c8'], [8, 9, 8, 1, '#8a7a5a'], [8, 12, 8, 1, '#8a7a5a'], [8, 15, 5, 1, '#8a7a5a'], [10, 3, 4, 4, '#a3202f']],
    key:[[3, 9, 18, 11, '#17110f'], [4, 10, 16, 9, '#ffd25a'], [4, 12, 16, 2, '#a3202f'], [6, 15, 4, 3, '#fff'], [12, 16, 6, 1, '#7a5a1a']],
    lever:[[4, 15, 16, 8, '#17110f'], [5, 16, 14, 6, '#6f7a90'], [6, 5, 4, 12, '#17110f'], [7, 6, 2, 11, '#c9cbd6'], [5, 2, 6, 6, '#17110f'], [6, 3, 4, 4, '#e0364a']], lever_used:[[4, 15, 16, 8, '#17110f'], [5, 16, 14, 6, '#6f7a90'], [14, 5, 4, 12, '#17110f'], [15, 6, 2, 11, '#c9cbd6'], [13, 2, 6, 6, '#17110f'], [14, 3, 4, 4, '#5dff74']],
    locker:[[3, 5, 18, 18, '#17110f'], [4, 6, 16, 16, '#a86a34'], [4, 6, 16, 3, '#d99a54'], [4, 12, 16, 2, '#6b3f1e'], [10, 11, 4, 5, '#ffd25a']], locker_used:[[3, 9, 18, 14, '#17110f'], [4, 14, 16, 8, '#8a5528'], [4, 10, 16, 4, '#2a170c'], [2, 3, 20, 7, '#17110f'], [3, 4, 18, 5, '#c08444']],
    bed:[[1, 11, 22, 12, '#17110f'], [2, 15, 20, 5, '#7a8ab0'], [2, 12, 7, 5, '#f4f0e6'], [2, 20, 2, 3, '#5b4030'], [20, 20, 2, 3, '#5b4030'], [9, 14, 13, 2, '#a8b8dc']],
    pot:[[3, 9, 18, 13, '#17110f'], [4, 11, 16, 10, '#7d8a94'], [4, 11, 3, 10, '#b8c4cc'], [3, 9, 18, 3, '#4a545c'], [6, 9, 12, 2, '#e0a040'], [8, 3, 1, 4, '#fff8'], [12, 1, 1, 5, '#fff8'], [16, 4, 1, 3, '#fff8']],
    tree:[[10, 12, 4, 11, '#5b4030'], [4, 3, 16, 11, '#1c4a2c'], [5, 4, 14, 9, '#3f9a52'], [7, 6, 3, 3, '#e0364a'], [14, 5, 3, 3, '#e0364a'], [12, 10, 3, 3, '#e0364a']],
    sign:[[2, 3, 20, 13, '#17110f'], [3, 4, 18, 11, '#e9dcc0'], [6, 7, 12, 1, '#a3202f'], [6, 10, 9, 1, '#17110f'], [11, 16, 2, 7, '#5b4030']],
    battery:[[8, 1, 8, 3, '#17110f'], [5, 3, 14, 20, '#17110f'], [6, 4, 12, 18, '#3a5249'], [8, 7, 8, 12, '#5dff74'], [9, 8, 2, 10, '#e9ffe9'], [6, 12, 12, 2, '#17110f']],
    seal:[[4, 1, 16, 22, '#17110f'], [5, 2, 14, 20, '#ead9b5'], [7, 5, 10, 1, '#8a7a5a'], [7, 8, 10, 1, '#8a7a5a'], [8, 11, 9, 9, '#17110f'], [9, 12, 7, 7, '#2a2028'], [11, 14, 3, 3, '#a3202f'], [10, 19, 2, 4, '#17110f'], [13, 19, 2, 4, '#17110f']],
    crack:[[11, 1, 2, 5, '#ffe9a8'], [9, 5, 3, 5, '#ffe9a8'], [11, 9, 3, 6, '#ffe9a8'], [9, 14, 3, 5, '#ffe9a8'], [11, 18, 2, 5, '#ffe9a8'], [7, 9, 3, 1, '#ffcf7a'], [13, 13, 4, 1, '#ffcf7a']]
  }, made = {};
  return k => made[k] = made[k] || (() => { const c = document.createElement('canvas'); c.width = c.height = 24; const x = c.getContext('2d'); for (const [a, b, w, h, f] of T[k] || T.note) { x.fillStyle = f; x.fillRect(a, b, w, h); } return c.toDataURL(); })();
})();

/* the little pictures for the signs on a fighter (12 x 12) */
const Icons = (() => {
  const w = '#fff', d = '#0b080e', T = {
    mark:[[5, 0, 2, 4, w], [5, 8, 2, 4, w], [0, 5, 4, 2, w], [8, 5, 4, 2, w], [5, 5, 2, 2, '#ffd23c']], eye:[[1, 4, 10, 4, w], [3, 3, 6, 6, w], [4, 3, 4, 6, '#0b4a54'], [5, 5, 2, 2, w]], rad:[[5, 5, 2, 2, w], [1, 1, 4, 3, w], [7, 1, 4, 3, w], [4, 8, 4, 3, w]],
    tangle:[[1, 1, 2, 2, w], [3, 3, 2, 2, w], [5, 5, 2, 2, w], [7, 7, 2, 2, w], [9, 9, 2, 2, w], [9, 1, 2, 2, w], [7, 3, 2, 2, w], [3, 7, 2, 2, w], [1, 9, 2, 2, w]], brace:[[2, 1, 8, 6, w], [3, 7, 6, 2, w], [5, 9, 2, 2, w], [6, 1, 4, 6, '#8aa4cc'], [6, 7, 3, 2, '#8aa4cc']], guard:[[1, 1, 10, 6, w], [2, 7, 8, 2, w], [4, 9, 4, 2, w], [5, 2, 2, 7, d]],
    pull:[[2, 1, 8, 2, w], [1, 3, 2, 6, w], [9, 3, 2, 4, w], [3, 9, 6, 2, w], [5, 4, 3, 2, w], [5, 6, 2, 2, w]], mirror:[[5, 0, 2, 12, w], [3, 2, 6, 8, w], [1, 4, 10, 4, w], [4, 3, 3, 3, '#5d7f95']], rage:[[5, 0, 2, 3, w], [3, 3, 6, 3, w], [2, 5, 8, 5, w], [3, 10, 6, 1, w], [5, 6, 2, 4, '#ff8a3a']],
    lock:[[3, 1, 6, 2, w], [3, 1, 2, 5, w], [7, 1, 2, 5, w], [1, 5, 10, 6, w], [5, 7, 2, 3, d]], spore:[[1, 2, 3, 3, w], [7, 1, 4, 4, w], [4, 6, 4, 4, w], [1, 8, 2, 2, w], [9, 8, 2, 2, w]], armor:[[1, 1, 10, 3, w], [2, 4, 8, 4, w], [3, 8, 6, 3, w], [5, 4, 2, 7, '#a83a22']],
    snake:[[2, 1, 8, 2, w], [2, 3, 2, 2, w], [2, 5, 8, 2, w], [8, 7, 2, 2, w], [2, 9, 8, 2, w], [9, 1, 2, 1, '#ff8a9a']], grip:[[1, 2, 2, 5, w], [4, 1, 2, 6, w], [7, 1, 2, 6, w], [10, 3, 1, 5, w], [1, 6, 9, 4, w], [3, 10, 6, 1, w]], blur:[[4, 1, 4, 6, w], [1, 6, 10, 2, w], [3, 8, 6, 2, w], [5, 10, 2, 1, w]],
    taken:[[1, 2, 4, 4, w], [7, 2, 4, 4, w], [2, 4, 8, 3, w], [3, 7, 6, 2, w], [5, 9, 2, 2, w]], sin:[[5, 0, 2, 12, w], [2, 3, 8, 2, w]], dare:[[2, 1, 2, 10, w], [4, 1, 7, 5, w], [6, 2, 2, 3, '#a3202f']], lit:[[4, 4, 4, 4, w], [5, 0, 2, 3, w], [5, 9, 2, 3, w], [0, 5, 3, 2, w], [9, 5, 3, 2, w], [2, 2, 1, 1, w], [9, 2, 1, 1, w], [2, 9, 1, 1, w], [9, 9, 1, 1, w]],
    still:[[1, 6, 2, 2, w], [3, 8, 2, 2, w], [5, 6, 2, 2, w], [7, 4, 2, 2, w], [9, 2, 2, 2, w]], tie:[[1, 2, 3, 3, w], [8, 2, 3, 3, w], [2, 4, 8, 2, w], [3, 6, 6, 2, w], [5, 8, 2, 4, w]], prime:[[6, 0, 3, 3, w], [4, 3, 4, 2, w], [2, 5, 8, 2, w], [5, 7, 3, 2, w], [3, 9, 3, 3, w]], comfy:[[1, 1, 5, 1, w], [4, 2, 1, 1, w], [3, 3, 1, 1, w], [1, 4, 5, 1, w], [6, 6, 5, 1, w], [9, 7, 1, 1, w], [8, 8, 1, 1, w], [6, 10, 5, 1, w]],
    veil:[[1, 2, 3, 8, w], [4, 1, 2, 7, w], [6, 1, 2, 5, w], [8, 1, 3, 3, w]], doll:[[4, 0, 4, 4, w], [2, 4, 8, 2, w], [4, 6, 4, 3, w], [3, 9, 2, 3, w], [7, 9, 2, 3, w]], xmark:[[1, 1, 3, 3, w], [8, 1, 3, 3, w], [4, 4, 4, 4, w], [1, 8, 3, 3, w], [8, 8, 3, 3, w]], forgot:[[3, 0, 6, 2, w], [8, 2, 2, 3, w], [5, 5, 4, 2, w], [5, 7, 2, 1, w], [5, 10, 2, 2, w]] }, made = {};
  return k => made[k] = made[k] || (() => { const c = document.createElement('canvas'); c.width = c.height = 12; const x = c.getContext('2d'); for (const [a, b, e, f, g] of T[k] || T.forgot) { x.fillStyle = g; x.fillRect(a, b, e, f); } return c.toDataURL(); })();
})();

const Fx = (() => {
  const P = 3; let cv, c, bits = [], shapes = [], calm = false, rate = 1;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  function size() { cv.width = Math.ceil(cv.clientWidth / P); cv.height = Math.ceil(cv.clientHeight / P); }
  function at(el, dy = .5) { const a = el.getBoundingClientRect(), b = cv.getBoundingClientRect(); return { x:(a.left + a.width / 2 - b.left) / P, y:(a.top + a.height * dy - b.top) / P, w:a.width / P, h:a.height / P }; }
  function burst(p, col, n = 18, o = {}) { if (calm) n = Math.ceil(n / 3); for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = (o.speed || 2.2) * (.3 + Math.random()); bits.push({ x:p.x + (o.spread || 0) * (Math.random() - .5), y:p.y + (o.spread || 0) * (Math.random() - .5), vx:Math.cos(a) * s, vy:Math.sin(a) * s - (o.up || 0), g:o.g ?? .07, life:o.life || 26, max:o.life || 26, s:1 + Math.random() * 2.4, c:Array.isArray(col) ? col[i % col.length] : col }); } }
  function suck(p, col, n = 26, R = 40) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, d = R * (.5 + Math.random()); bits.push({ x:p.x + Math.cos(a) * d, y:p.y + Math.sin(a) * d, vx:-Math.cos(a) * d / 22, vy:-Math.sin(a) * d / 22, g:0, life:22, max:22, s:2, c:col }); } }
  function shape(ms, draw) { return new Promise(res => shapes.push({ t0:performance.now(), ms:ms / rate, draw, res })); }
  function loop(ms) {
    requestAnimationFrame(loop); if (!cv || (!bits.length && !shapes.length && loop.clean)) return;
    c.clearRect(0, 0, cv.width, cv.height); loop.clean = !bits.length && !shapes.length;
    shapes = shapes.filter(s => { const k = Math.min(1, (ms - s.t0) / s.ms); if (k >= 0) s.draw(c, k); if (k >= 1) s.res(); return k < 1; });
    bits = bits.filter(b => { b.x += b.vx; b.y += b.vy; b.vy += b.g; b.life--; c.fillStyle = b.c; const s = Math.max(1, Math.round(b.s * (b.life / b.max + .3))); c.fillRect(b.x | 0, b.y | 0, s, s); return b.life > 0; });
  }
  const line = (c, a, b, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'butt'; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); };
  const eye = (c, x, y, s, open, col = '#fff') => { c.fillStyle = '#0a0a12'; c.beginPath(); c.ellipse(x, y, s + 1.5, s * .6 * open + 1.5, 0, 0, 7); c.fill(); if (open < .15) return; c.fillStyle = col; c.beginPath(); c.ellipse(x, y, s, s * .6 * open, 0, 0, 7); c.fill(); c.fillStyle = '#0a0a12'; c.fillRect(x - s * .22, y - s * .5 * open, Math.max(1, s * .44), s * open); };
  return {
    P, wait, at, burst, suck, set calm(v) { calm = v; }, set rate(v) { rate = v; },
    on(el) { cv = el; c = cv.getContext('2d'); size(); new ResizeObserver(size).observe(cv); requestAnimationFrame(loop); },
    slash(p, col, n = 3) { const R = p.h * .55; return shape(230, (c, k) => { for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 7, a = Math.min(1, k * 1.8), z = Math.max(0, k * 1.8 - .8); line(c, { x:p.x - R + 2 * R * z + o, y:p.y - R + 2 * R * z - o }, { x:p.x - R + 2 * R * a + o, y:p.y - R + 2 * R * a - o }, 4 * (1 - k) + 1, i % 2 ? '#fff' : col); } }); },
    beam(a, b, col, w, ms = 380) { return shape(ms, (c, k) => { const z = (k < .15 ? k / .15 : 1 - (k - .15) / .85) * w, j = Math.random() * 1.5; line(c, a, b, z * 1.8 + 2 + j, col); line(c, a, b, z + 1, '#e9ffe9'); c.fillStyle = col; c.beginPath(); c.arc(b.x, b.y, z * 1.5 + 2, 0, 7); c.fill(); }); },
    bolt(a, b, col) { const pts = [a]; for (let i = 1; i < 7; i++) pts.push({ x:a.x + (b.x - a.x) * i / 7 + (Math.random() - .5) * 16, y:a.y + (b.y - a.y) * i / 7 + (Math.random() - .5) * 16 }); pts.push(b); return shape(200, (c, k) => { if (k > .4 && k < .55) return; for (let i = 1; i < pts.length; i++) { line(c, pts[i - 1], pts[i], 4, col); line(c, pts[i - 1], pts[i], 1.5, '#fff'); } }); },
    eyeshot(a, b) { return shape(260, (c, k) => { const x = a.x + (b.x - a.x) * k, y = a.y + (b.y - a.y) * k - Math.sin(k * 3.14) * 14; for (let i = 1; i < 6; i++) { c.fillStyle = '#3fdcea'; c.fillRect(x - (b.x - a.x) * .025 * i, y - (b.y - a.y) * .025 * i, 5 - i * .7, 5 - i * .7); } eye(c, x, y, 7, 1); }); },
    eyeopen(p, ms = 620) { return shape(ms, (c, k) => { const o = k < .3 ? k / .3 : k > .8 ? (1 - k) / .2 : 1; eye(c, p.x, p.y - p.h * .1, p.w * .42, o, '#dffcff'); }); },
    eyering(p, n = 9) { return shape(800, (c, k) => { for (let i = 0; i < n; i++) { const a = i / n * 6.28 + k * 4, R = 12 + k * p.w * 1.5; eye(c, p.x + Math.cos(a) * R, p.y + Math.sin(a) * R * .7, 6, Math.min(1, (1 - k) * 3)); } }); },
    hole(p, R, ms = 700) { return shape(ms, (c, k) => { const o = Math.sin(Math.min(1, k * 1.2) * 1.57) * (k > .8 ? (1 - k) / .2 : 1) * R; for (let i = 5; i > 0; i--) { c.strokeStyle = ['#fff', '#b8ccff', '#7aa2ff', '#4a5fd8', '#5a2fa0'][i - 1]; c.lineWidth = 2; c.beginPath(); c.ellipse(p.x, p.y, o + i * 3, (o + i * 3) * .62, 0, k * 14 + i, k * 14 + i + 4); c.stroke(); } c.fillStyle = '#05030a'; c.beginPath(); c.ellipse(p.x, p.y, o, o * .62, 0, 0, 7); c.fill(); }); },
    jaws(p) { return shape(260, (c, k) => { const o = Math.abs(Math.cos(k * 3.14)) * p.h * .4, w = p.w * .5; for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const x = p.x - w + i * w * .4 + 1, y = p.y + s * o; c.fillStyle = '#05030a'; c.beginPath(); c.moveTo(x - 1, y); c.lineTo(x + w * .4 + 1, y); c.lineTo(x + w * .2, y - s * p.h * .3); c.fill(); c.fillStyle = '#e9e4f5'; c.beginPath(); c.moveTo(x + 1, y); c.lineTo(x + w * .4 - 1, y); c.lineTo(x + w * .2, y - s * p.h * .24); c.fill(); } }); },
    arm(a, b) { return shape(380, (c, k) => { const z = Math.sin(k * 3.14), e = { x:a.x + (b.x - a.x) * z, y:a.y + (b.y - a.y) * z }; for (let i = 0; i <= 12; i++) { const x = a.x + (e.x - a.x) * i / 12, y = a.y + (e.y - a.y) * i / 12 + Math.sin(i + k * 9) * 2; c.fillStyle = i % 2 ? '#e8e6ea' : '#2a2a30'; c.fillRect(x - 4, y - 4, 8, 8); } c.fillStyle = '#fff'; for (let i = -1; i < 2; i++) c.fillRect(e.x + 2, e.y + i * 5 - 1, 12, 3); }); },
    demon(a, b, i = 0) { const h = ['#f2ee3c', '#ff5a5a', '#c78bff', '#ff9a3c', '#7dff9a', '#7ad0ff', '#ff7ad0', '#ffffff', '#d8b04a'][i % 9], s = i % 2 ? 1 : -1; return shape(240, (c, k) => { const x = a.x + (b.x - a.x) * k, y = a.y + (b.y - a.y) * k - s * Math.sin(k * 3.14) * 26; for (let j = 4; j > 0; j--) { c.globalAlpha = .5 - j * .1; c.fillStyle = h; c.fillRect(x - (b.x - a.x) * .04 * j - 4, y - 4, 9, 9); } c.globalAlpha = 1; c.fillStyle = '#0c0a10'; c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill(); c.fillRect(x - 7, y - 10, 3, 6); c.fillRect(x + 4, y - 10, 3, 6); c.fillStyle = h; c.fillRect(x - 4, y - 2, 3, 3); c.fillRect(x + 1, y - 2, 3, 3); c.fillRect(x - 3, y + 3, 6, 1); }); },
    snake(a, b, w = 7, col = '#1a1626') { return shape(380, (c, k) => { const z = Math.sin(k * 3.14), n = 16; let hx = a.x, hy = a.y; for (let i = 0; i <= n; i++) { const q = i / n * z; hx = a.x + (b.x - a.x) * q; hy = a.y + (b.y - a.y) * q + Math.sin(i * .9 + k * 8) * 6 * (1 - q); c.fillStyle = '#07050a'; c.fillRect(hx - w / 2 - 1, hy - w / 2 - 1, w + 2, w + 2); c.fillStyle = i % 3 ? col : '#5a3a72'; c.fillRect(hx - w / 2, hy - w / 2, w, w); } const s = w * .9, d = b.x > a.x ? 1 : -1; c.fillStyle = '#07050a'; c.fillRect(hx - s, hy - s, s * 2, s * 2); c.fillStyle = '#e0364a'; c.fillRect(hx - s * .4 + d * s * .4, hy - s * .3, s, s * .8); c.fillStyle = '#fff'; c.fillRect(hx + d * s * .3, hy - s * .5, 2, 3); c.fillRect(hx + d * s * .7, hy + s * .3, 2, 3); }); },
    disc(a, b) { return shape(200, (c, k) => { const x = a.x + (b.x - a.x) * k, y = a.y + (b.y - a.y) * k; for (const [R, f] of [[11, '#0b080e'], [9, '#a3202f'], [6, '#2f8a4a'], [2, '#e9dcc0']]) { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, R, R * (.45 + .5 * Math.abs(Math.cos(k * 9))), 0, 0, 7); c.fill(); } }); },
    ring(p, col, R = 40, ms = 320) { return shape(ms, (c, k) => { c.strokeStyle = col; c.lineWidth = 5 * (1 - k) + 1; c.beginPath(); c.ellipse(p.x, p.y, R * k, R * k * .7, 0, 0, 7); c.stroke(); }); }
  };
})();
