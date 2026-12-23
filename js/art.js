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
  const live = {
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
    ring(p, col, R = 40, ms = 320) { return shape(ms, (c, k) => { c.strokeStyle = col; c.lineWidth = 5 * (1 - k) + 1; c.beginPath(); c.ellipse(p.x, p.y, R * k, R * k * .7, 0, 0, 7); c.stroke(); }); }
  };
})();
