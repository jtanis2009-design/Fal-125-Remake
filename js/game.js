/* FAL125 REMAKE: puts it all on the screen. engine.js decides what happens, this file shows it. */
const $ = s => document.querySelector(s), app = $('#app'), KEY = 'fal125_remake_v1', Q = new URLSearchParams(location.search);
const POSES = { radiant:1, eyianix:1, bearer:1 };                       /* heroes who have an attack and a knocked-out picture (img/<key>_atk.webp, img/<key>_ko.webp) */
const pic = k => `img/${k}.webp`, colorOf = k => HEROES[k.replace('_h', '')]?.color;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let S = { step:0, run:null, set:{ sfx:.7, music:.45, fast:false, diff:'normal' } }, B = null, sel = null, aim = null, busy = false, acting = null, els = {}, fight = null, info = '';

/* ---------- saving ---------- */
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o) S = { ...S, ...o, set:{ ...S.set, ...o.set } }; } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const newRun = () => ({ pages:[], hp:{}, bonus:{}, breach:0 });
const speed = () => Q.has('fast') ? 30 : S.set.fast ? 1.7 : 1, wait = ms => Fx.wait(ms / speed());
const mode = m => { app.dataset.mode = m; };

/* ---------- where everybody stands (left %, bottom %) ---------- */
const tall = () => $('#stage').clientWidth < $('#stage').clientHeight * 1.05 || innerWidth <= 760;
const POS = { wide:{ hero:{ fuja:[45, 7], bearer:[33, 22], radiant:[21, 7], eyianix:[8, 22] }, foe:[[], [[72, 14]], [[64, 10], [84, 22]], [[60, 25], [73, 8], [88, 23]], [[58, 26], [68, 8], [80, 28], [92, 10]]] },
  tall:{ hero:{ fuja:[38, 7], bearer:[62, 7], radiant:[13, 10], eyianix:[88, 10] }, foe:[[], [[50, 40]], [[28, 40], [73, 40]], [[18, 39], [50, 43], [82, 39]], [[13, 39], [38, 43], [63, 39], [88, 43]]] } };
function place() {
  if (!B) return; const st = $('#stage'), t = tall(), p = POS[t ? 'tall' : 'wide'], n = B.aliveF().length;
  const base = t ? Math.min(st.clientHeight * .27, st.clientWidth * (n > 3 ? .2 : .25)) : Math.min(st.clientHeight * .4, st.clientWidth * .152);
  B.aliveF().forEach((f, i) => { const e = els[f.id], c = p.foe[Math.min(4, n)][i] || [50, 50]; if (e) pos(e, c, Math.min(base * FOES[f.key].size * (t && n < 3 ? 1.2 : 1), st.clientHeight * (t ? .36 : .6))); });
  B.heroes.forEach(h => { const e = els[h.id]; pos(e, B.heroes.length < 3 && !t ? [h.key === 'fuja' ? 38 : B.heroes.length < 2 ? 30 : 20, h.key === 'fuja' ? 12 : 18] : p.hero[h.key], base * HEROES[h.key].size); });
}
function pos(e, [x, y], h) { e.style.left = x + '%'; e.style.bottom = y + '%'; e.style.setProperty('--h', Math.round(h) + 'px'); e.style.zIndex = 45 - Math.round(y * .6); }
addEventListener('resize', place);

function unit(u) {
  const e = document.createElement('div'), f = FOES[u.key]; e.className = `unit ${u.side}${f?.float ? ' float' : ''}`; e.style.setProperty('--c', colorOf(u.key) || '#fff'); e.style.setProperty('--d', -Math.random() * 2 + 's');
  e.innerHTML = `<div class="pic"><div class="idle"><img src="${pic(u.key)}" alt="${u.name}"></div></div>${u.side === 'foe' ? '<div class="plan"></div>' : ''}<div class="bar"><u class="lag"></u><u></u>${u.side === 'foe' ? '<span class="bite"></span>' : ''}</div><div class="signs"></div>`;
  e.onclick = () => tapUnit(u.id); e.tabIndex = 0; e.onkeydown = v => { if (v.key === 'Enter') tapUnit(u.id); };
  $('#units').append(e); return els[u.id] = e;
}

/* ---------- drawing the state ---------- */
const bars = (e, u) => e.querySelectorAll('.bar u').forEach(b => b.style.transform = `scaleX(${u.hp / u.max})`);
function refresh() {
  if (!B) return; const line = B.biteLine(), seen = B.seen(), f = B.hero('fuja'), pull = B.aliveH().find(h => h.s.pull);
  for (const u of [...B.heroes, ...B.foes]) {
    const e = els[u.id]; if (!e) continue; bars(e, u);
    e.classList.toggle('pull', !!u.s.pull);
    e.querySelector('.signs').innerHTML = Object.keys(u.s).filter(k => SIGNS[k] && u.s[k]).map(k => `<span class="sign ${k}">${SIGNS[k][0]}${k === 'rad' ? ' ' + u.s[k] : ''}</span>`).join('');
    if (u.side === 'hero') { e.classList.toggle('acted', u.acted && u.up && acting !== u.id); e.classList.toggle('sel', sel === u.id && !busy); e.classList.toggle('aim', aim && MOVES[aim].target === 'ally' && u.up); continue; }
    e.classList.toggle('aim', aim && MOVES[aim].target === 'enemy' && u.up);
    const b = e.querySelector('.bite'); b.style.display = f && f.up && !u.boss ? '' : 'none'; b.style.left = line * 100 + '%'; e.classList.toggle('food', !u.boss && u.up && f && f.up && u.hp <= u.max * line);
    const p = u.plan, el = e.querySelector('.plan'); if (!u.up || !p) { el.style.display = 'none'; continue; } el.style.display = '';
    if (!seen) { el.className = 'plan calm'; el.innerHTML = '<b>?</b>'; continue; }
    const m = p.m, dmg = m.hit ? Math.round(u.atk * m.hit * DIFF[B.run.diff || 'normal'].dmg * B.anger * (u.s.rage ? 1.35 : 1)) : 0, t = pull || B.hero(p.t);
    el.className = 'plan' + (p.need && !p.broken ? ' big' : dmg ? '' : ' calm'); el.style.setProperty('--tc', '#7a1626');
    el.innerHTML = p.broken ? '<b>Broken!</b>' : `<b>${m.n}</b>${dmg ? `<span class="t">${m.who === 'all' && !pull ? 'Everyone' : m.who === 'two' && !pull ? 'Two heroes' : t ? t.name : ''} ${dmg}</span>` : ''}${p.need ? `<span class="brk"><i style="width:${Math.min(100, p.got / p.need * 100)}%"></i></span>` : ''}`;
  }
  cards(); moves();
  $('#tip').innerHTML = aim ? `<b>${MOVES[aim].n}:</b> choose ${MOVES[aim].target === 'ally' ? 'a friend' : 'an enemy'}.` : info || (busy ? '' : (fight?.tips || [])[Math.min(B.round - 1, (fight?.tips || []).length - 1)] || (B.anger > 1 ? '<b>The alarm is getting louder.</b> Enemies hit harder every round.' : 'Choose a hero and a move. You decide who goes first.'));
}
function cards() {
  const box = $('#cards'); if (box.dataset.n !== B.heroes.map(h => h.key).join()) { box.dataset.n = B.heroes.map(h => h.key).join(); box.innerHTML = B.heroes.map(h => `<button class="card" data-k="${h.key}" style="--c:${HEROES[h.key].color}"><div class="face"><img src="${pic(h.key)}" alt=""></div><div class="nm"><span>${h.name}</span><small></small></div><div class="bar"><u class="lag"></u><u></u></div><div class="meter"></div><small class="m"></small></button>`).join(''); box.querySelectorAll('.card').forEach(c => c.onclick = () => tapUnit(c.dataset.k)); }
  box.querySelectorAll('.card').forEach(c => {
    const h = B.hero(c.dataset.k), d = HEROES[h.key], cells = d.max === 100 ? 10 : d.max, on = d.max === 100 ? Math.floor(h.meter / 10) : h.meter; bars(c, h);
    c.className = `card${sel === h.id && !busy ? ' sel' : ''}${h.acted ? ' acted' : ''}${h.up ? '' : ' down'}`; c.querySelector('.nm small').textContent = h.hp;
    const m = c.querySelector('.meter'); m.className = 'meter' + (h.key === 'bearer' && h.meter === 9 || h.key === 'radiant' && h.meter >= 80 ? ' full' : ''); m.innerHTML = Array.from({ length:cells }, (_, i) => `<i class="${i < on ? 'on' : ''}"></i>`).join('');
    c.querySelector('small.m').textContent = d.meter ? `${d.meter} ${Math.round(h.meter)}/${d.max}` : h.regrow ? 'Gets up once' : 'No second chance';
  });
}
function moves() {
  const h = B.heroes.find(x => x.id === sel) || B.heroes[0], d = HEROES[h.key], box = $('#moves'); box.style.setProperty('--c', d.color);
  const why = k => B.canUse(h, k);
  box.innerHTML = d.moves.map(k => { const w = why(k); return `<button class="move${aim === k ? ' on' : ''}" data-m="${k}" ${w || busy ? 'disabled' : ''}><b>${MOVES[k].n}</b>${MOVES[k].d}${w && w !== 'Already moved' ? `<em>${w}</em>` : ''}</button>`; }).join('')
    + `<button id="ult" class="${B.breach >= 100 && !why(d.ult) && !busy ? 'ready' : ''}" data-m="${d.ult}" style="--p:${B.breach}%" ${why(d.ult) || busy ? 'disabled' : ''}><b>${MOVES[d.ult].n}</b><span>${B.breach >= 100 ? MOVES[d.ult].d : `Breach bar ${Math.floor(B.breach)}%. When it is full, one hero can use a big move.`}</span></button>`;
  box.querySelectorAll('[data-m]').forEach(b => b.onclick = () => tapMove(b.dataset.m));
}

/* ---------- the player's taps ---------- */
function nextHero() { const l = B.aliveH().filter(h => !h.acted); if (!l.find(h => h.id === sel)) sel = l[0]?.id || sel; }
function tapUnit(id) {
  if (!B || busy) return; Sound.wake(); const u = [...B.heroes, ...B.foes].find(x => x.id === id); if (!u || !u.up) return;
  if (aim && B.targets(aim).includes(u)) return go(aim, u);
  Sound.play('tap'); aim = null;
  const signs = Object.keys(u.s).filter(k => SIGNS[k] && u.s[k]).map(k => `<b>${SIGNS[k][0]}:</b> ${SIGNS[k][1]}`).join(' ');
  if (u.side === 'hero') { sel = u.id; info = `<b>${u.name}:</b> ${HEROES[u.key].passive} ${signs}`; }
  else info = `<b>${u.name}</b> ${u.hp}/${u.max} health. ${u.plan?.need && !u.plan.broken ? `Do ${Math.max(0, u.plan.need - u.plan.got)} more damage this round to break ${u.plan.m.n}. ` : ''}${signs}`;
  refresh();
}
function tapMove(k) {
  if (!B || busy) return; Sound.wake(); const h = B.heroes.find(x => x.id === sel); if (!h || B.canUse(h, k)) return; info = '';
  if (aim === k) { aim = null; return refresh(); } const l = B.targets(k), t = MOVES[k].target;
  if (t === 'self' || t === 'all') return go(k); if (l.length === 1 && t === 'enemy') return go(k, l[0]);
  Sound.play('tap'); aim = k; refresh();
}
async function go(k, t) {
  const h = B.heroes.find(x => x.id === sel), b = B; aim = null; info = ''; busy = true; refresh();
  await b.act(h, k, t); if (B !== b) return; busy = false;
  if (b.over) return done(b.over); nextHero(); refresh();
}
addEventListener('keydown', e => {
  if (app.dataset.mode === 'battle' && !$('#sheet').classList.contains('on')) { const h = B && HEROES[sel]; if (h && '1234'.includes(e.key)) tapMove([...h.moves, h.ult][e.key - 1]); if (e.key === 'Escape') { aim ? (aim = null, refresh()) : menu(); } }
  if (app.dataset.mode === 'story' && (e.key === ' ' || e.key === 'Enter') && document.activeElement !== $('#skip')) { e.preventDefault(); $('#box').click(); }
});

/* ---------- showing what the engine says ---------- */
const mid = (u, dy) => Fx.at(els[u.id].querySelector('.pic'), dy);
function pop(u, text, cls = '') { const e = els[u.id]; if (!e) return; const a = e.getBoundingClientRect(), s = $('#stage').getBoundingClientRect(), p = document.createElement('div'); p.className = 'pop ' + cls; p.textContent = text; p.style.left = a.left - s.left + a.width / 2 + (Math.random() - .5) * a.width * .4 + 'px'; p.style.top = Math.max(50, a.top - s.top + a.height * .3) + 'px'; $('#stage').append(p); setTimeout(() => p.remove(), 950); }
const shake = n => { if (!calm) $('#shaker').animate([0, 1, 2, 3, 4, 5].map(i => ({ transform:`translate(${(i % 2 ? 1 : -1) * n * (1 - i / 5)}px,${(i % 3 - 1) * n * .6 * (1 - i / 5)}px)` })), { duration:300 }); };
const flash = (c = '#fff', a = .8) => { const f = $('#flash'); f.style.background = c; f.animate([{ opacity:calm ? .2 : a }, { opacity:0 }], { duration:450 }); };
const banner = async (t, c = '', ms = 800) => { $('#banner').innerHTML = `<span class="on ${c}"></span>`; $('#banner span').textContent = t; await wait(ms); };
const pose = (u, p) => { const e = els[u.id]; if (e && POSES[u.key]) e.querySelector('img').src = pic(u.key + p); };
async function lunge(u, t, far = .34) {
  const e = els[u.id]; if (!e) return; const a = mid(u), b = t ? mid(t) : a, dx = t ? (b.x - a.x) * Fx.P * far : 0, dy = t ? (b.y - a.y) * Fx.P * far : -14;
  pose(u, '_atk'); e.style.zIndex = 47; e.querySelector('.pic').animate([{ transform:'none' }, { transform:`translate(${-dx * .15}px,0) scale(1.05,.92)`, offset:.25 }, { transform:`translate(${dx}px,${dy}px) scale(1.08)`, offset:.5 }, { transform:`translate(${dx}px,${dy}px)`, offset:.65 }, { transform:'none' }], { duration:520 / speed(), easing:'ease-out' });
  await wait(230); setTimeout(() => { pose(u, ''); place(); }, 420 / speed());
}
const COL = { rad:'#5dff74', zap:'#7ad8ff', eye:'#3fdcea', claw:'#ff6a5a', bash:'#ffd27a', burst:'#ff8a3a', blade:'#ffffff', slash:'#5dff74', bite:'#7aa2ff', void:'#9a7aff', demon:'#f2ee3c' };

const show = {
  begin:() => { refresh(); },
  refresh, sign:async ({ u, k }) => { refresh(); if (k === 'eye') { Sound.play('eye'); Fx.eyeopen(mid(u)); await wait(260); } else if (k === 'pull') { Sound.play('hole'); await Fx.hole(mid(u, .4), 30); } else if (k === 'lock') { Sound.play('broke'); pop(u, 'LOCKED UP', 'bad small'); await wait(260); } else if (k === 'brace' || k === 'guard') { Fx.ring(mid(u), '#a8c4ff', 26); await wait(140); } else if (k === 'rage') { pop(u, 'ANGRY', 'bad small'); await wait(240); } },
  round:async ({ round, anger }) => { app.classList.remove('foeTurn'); info = ''; sel = B.aliveH().find(h => !h.s.lock)?.id; refresh(); if (anger > 1) Sound.play('warn'); await banner(anger > 1 ? 'The alarm gets louder' : round === 1 ? (fight.boss ? FOES[fight.fight.find(k => FOES[k].boss)].name : 'Your move') : 'Your move', anger > 1 || (round === 1 && fight.boss) ? 'red' : '', round === 1 ? 850 : 480); },
  foeTurn:async () => { info = ''; app.classList.add('foeTurn'); refresh(); await wait(320); },
  locked:async ({ u }) => { pop(u, 'Locked up', 'bad small'); await wait(300); },
  ult:async ({ u, k }) => { Sound.play('ult'); const c = $('#cut'); c.style.setProperty('--c', HEROES[u.key].color); c.innerHTML = `<div><img src="${pic(u.key + (POSES[u.key] ? '_atk' : ''))}" alt=""><b>${MOVES[k].n}</b></div>`; c.className = 'on'; await wait(950); c.className = ''; },
  move:async ({ u, k, t, tangled }) => {
    acting = u.id;
    if (tangled) pop(u, 'tangled: half', 'bad small'); refresh(); const a = mid(u, .45);
    if (k === 'gnaw' || k === 'slash' || k === 'blade' || (k === 'devour' && t.hp > t.max * B.biteLine())) return lunge(u, t);
    if (k === 'stretch') { pose(u, '_atk'); Sound.play('slash'); Fx.arm(a, mid(t)); return wait(180); }
    if (k === 'beam') { pose(u, '_atk'); Sound.play('charge'); Fx.suck(a, '#5dff74', 30); await wait(330); const all = u.meter; for (const x of t && all >= 80 ? B.aliveF() : [t]) Fx.beam(a, mid(x), '#3dff5e', x === t ? 5 + all / 8 : 4, 420 / Math.min(speed(), 2)); Sound.play('beam'); if (all >= 80) shake(9); await wait(120); return void setTimeout(() => pose(u, ''), 500); }
    if (k === 'eyebolt') { pose(u, '_atk'); Sound.play('eye'); await Fx.eyeshot(a, mid(t)); return void setTimeout(() => pose(u, ''), 200); }
    if (k === 'soak') { Sound.play('charge'); Fx.suck(a, '#5dff74', 40, 60); return wait(420); }
    if (k === 'infused' || k === 'thousand') { Sound.play('eye'); for (const x of B.aliveH()) Fx.eyeopen(mid(x)); Fx.eyering(a, k === 'thousand' ? 16 : 9); return wait(480); }
    if (k === 'legion' || k === 'hands') { await lunge(u, null); Fx.burst(a, ['#f2ee3c', '#0c0a10', '#fff'], 30, { speed:3 }); Sound.play('big'); shake(7); return; }
    if (k === 'hole') { Sound.play('hole'); shake(12); B.aliveF().forEach(f => els[f.id].querySelector('.pic').animate([{ transform:'none' }, { transform:`translate(${(a.x - mid(f).x) * Fx.P * .4}px,${(a.y - mid(f).y) * Fx.P * .4}px) scale(.8) rotate(-14deg)`, offset:.7 }, { transform:'none' }], { duration:900 / speed(), easing:'ease-in' })); await Fx.hole(a, 62, 900 / Math.min(speed(), 3)); return; }
    if (k === 'meltdown') { pose(u, '_atk'); Fx.suck(a, '#5dff74', 70, 90); Sound.play('charge'); await wait(450); flash('#9dffb0', .9); Sound.play('flash'); shake(16); Fx.ring(a, '#5dff74', 190, 600); return void setTimeout(() => pose(u, ''), 900); }
  },
  moved:async () => { await wait(180); acting = null; refresh(); },
  hit:async ({ a, t, d, marked, fx, quick, i, swallow }) => {
    const e = els[t.id], p = mid(t), c = COL[fx] || '#fff'; if (fx === 'demon' && els[a.id]) { Sound.play('demon'); await Fx.demon(mid(a, .4), p, i); }
    if (fx === 'slash' || fx === 'claw') { Fx.slash(p, c); Sound.play('slash'); } if (fx === 'blade') { Fx.slash(p, '#fff', 1); Sound.play('slash'); } if (fx === 'bite') { Sound.play('bite'); await Fx.jaws(p); } if (fx === 'zap') { Sound.play('zap'); if (!quick) Fx.bolt(mid(a), p, c); }
    const big = d >= t.max * .22; Sound.play(big ? 'big' : 'hit'); Fx.burst(p, [c, '#fff'], big ? 26 : 12, { speed:big ? 3.2 : 2.2 }); if (big) { Fx.ring(p, c, 46); shake(t.side === 'hero' || fight?.boss ? 9 : 6); }
    if (marked) Fx.ring(p, '#ff5a5a', 34); e.classList.add('hurt'); setTimeout(() => e.classList.remove('hurt'), 90);
    e.querySelector('.pic').animate([{ transform:'none' }, { transform:`translate(${t.side === 'foe' ? 12 : -12}px,0) rotate(${t.side === 'foe' ? 5 : -5}deg)` }, { transform:'none' }], { duration:220 });
    pop(t, d, marked || big ? 'crit' : ''); refresh(); await wait(quick ? 70 : big ? 330 : 210);
  },
  swallow:async ({ u, a }) => { Fx.suck(mid(u, .4), '#7aa2ff', 24, 40); Fx.hole(mid(u, .4), 20, 420); if (els[a.id]) Fx.beam(mid(a), mid(u, .4), '#5a4fd8', 2, 300); pop(u, 'Swallowed', 'small'); await wait(200); },
  miss:async ({ u }) => { Sound.play('miss'); Fx.eyeopen(mid(u), 420); els[u.id].querySelector('.pic').animate([{ transform:'none' }, { transform:'translateX(-34px) skewX(8deg)', opacity:.5 }, { transform:'none' }], { duration:380 }); pop(u, 'Miss', 'small heal'); await wait(300); },
  broke:async ({ u }) => { Sound.play('broke'); Fx.burst(mid(u), ['#fff', '#ff5a5a', '#ffe25a'], 40, { speed:4 }); Fx.ring(mid(u), '#fff', 70); shake(10); flash('#fff', .35); refresh(); await banner('Broken!', 'red', 620); },
  stunned:async ({ u }) => { pop(u, 'Loses its turn', 'small'); await wait(420); },
  lose:async ({ u, d, why }) => { Fx.burst(mid(u), why === 'rad' ? '#5dff74' : why === 'demon' ? '#f2ee3c' : '#cfe9ff', 9, { up:1 }); pop(u, d, 'small bad'); refresh(); await wait(110); },
  leak:async ({ u }) => { const p = mid(u); Sound.play('charge'); Fx.ring(p, '#5dff74', 150, 500); Fx.burst(p, '#5dff74', 30, { speed:4, g:0 }); pop(u, 'Leaking', 'small heal'); await wait(260); },
  charge:async ({ u }) => { Fx.suck(mid(u), '#5dff74', 18); pop(u, '+15 Rad', 'small heal'); refresh(); await wait(160); },
  heal:async ({ u, d, quick }) => { if (!d) return; Sound.play('heal'); Fx.burst(mid(u, .8), ['#7dffa0', '#fff'], 14, { up:1.6, g:-.03, speed:1.2, spread:26 }); pop(u, '+' + d, 'heal'); refresh(); await wait(quick ? 80 : 240); },
  eat:async ({ u, t }) => { const m = mid(u, .3), p = mid(t); Sound.play('hole'); Fx.hole(m, 26, 760); els[t.id].classList.add('gone'); const an = els[t.id].querySelector('.pic').animate([{ transform:'none' }, { transform:`translate(${(m.x - p.x) * Fx.P * .55}px,${(m.y - p.y) * Fx.P * .55 - 30}px) scale(.55) rotate(-200deg)`, offset:.6 }, { transform:`translate(${(m.x - p.x) * Fx.P}px,${(m.y - p.y) * Fx.P}px) scale(0) rotate(-520deg)` }], { duration:700 / speed(), easing:'ease-in', fill:'forwards' }); await wait(720); Sound.play('bite'); shake(6); pop(u, 'Eaten', 'crit'); },
  fall:async ({ u, how }) => {
    const e = els[u.id]; refresh();
    if (u.side === 'hero') { Sound.play('down'); shake(12); flash('#e0364a', .5); if (POSES[u.key]) pose(u, '_ko'); e.classList.add('down'); if (!POSES[u.key]) e.classList.add('nopose'); pop(u, 'Down', 'bad'); await wait(620); if (POSES[u.key]) setTimeout(() => u.up || pose(u, '_ko'), 400); return; }
    e.classList.add('gone'); if (how !== 'eaten') { Sound.play(u.boss ? 'flash' : 'big'); Fx.burst(mid(u), ['#fff', '#ffb04a', '#2a1a2f'], u.boss ? 110 : 36, { speed:u.boss ? 6 : 3.4, life:u.boss ? 60 : 32 }); if (u.boss) { shake(20); flash('#fff', 1); }
      e.querySelector('.pic').animate([{ filter:'brightness(4) saturate(0)', transform:'none' }, { filter:'brightness(1)', opacity:0, transform:'translateY(16px) scale(1.15,.4)' }], { duration:u.boss ? 1100 : 380, fill:'forwards' }); await wait(u.boss ? 1150 : 330); }
    e.remove(); delete els[u.id]; place();
  },
  regrow:async ({ u }) => { Sound.play('eye'); flash('#3fdcea', .4); Fx.eyering(mid(u), 14); pop(u, 'Eyes grow back', 'heal small'); refresh(); await wait(700); },
  half:async ({ u, say }) => { Sound.play('flash'); shake(18); flash('#e0364a', .9); refresh(); info = say; $('#tip').textContent = say; els[u.id].querySelector('.pic').animate([{ transform:'none' }, { transform:'scale(1.25)' }, { transform:'none' }], { duration:700 }); await banner(u.name + ' is furious', 'red', 1200); },
  foeMove:async ({ u, m, t }) => { const l = els[u.id]; if (!l) return; const p = B.aliveH().find(h => h.s.pull), T = p || t || B.aliveH()[0]; pop(u, m.n, 'small'); if (m.hit && ['claw', 'bash'].includes(m.fx)) await lunge(u, T, .5); else { await lunge(u, null); if (m.fx === 'eye') { await Fx.eyeshot(mid(u), mid(T)); } else if (m.fx === 'rad' || m.fx === 'burst') { Fx.ring(mid(u), COL[m.fx], 120, 420); Fx.burst(mid(u), COL[m.fx], 34, { speed:4, g:.02 }); Sound.play('zap'); } } if (m.wait) await wait(260); },
  call:async ({ u }) => { unit(u); place(); els[u.id].querySelector('.pic').animate([{ transform:'translateY(-200px)', opacity:0 }, { transform:'none', opacity:1 }], { duration:300, easing:'ease-in' }); Sound.play('warn'); refresh(); await wait(420); },
  breakout:async ({ u }) => { Sound.play('ult'); shake(14); Fx.burst(mid(u), ['#f2ee3c', '#0c0a10'], 50, { speed:4 }); await banner('Nobody is steering', 'red', 900); },
  over:async ({ how }) => { app.classList.remove('foeTurn'); refresh(); Sound.play(how === 'win' ? 'win' : 'down'); await banner(how === 'win' ? 'Clear' : 'Contained', how === 'win' ? '' : 'red', 1000); }
};

/* ---------- a fight, from start to end ---------- */
async function startFight(st) {
  fight = st; mode('battle'); app.classList.remove('dark', 'foeTurn'); $('#units').innerHTML = ''; els = {}; sel = aim = acting = null; info = ''; busy = true; $('#cards').dataset.n = '';
  Rooms.on(null, st.fight.includes('warden') ? 'office' : FLOOR_BG[st.floor]); Sound.music(st.boss ? 'boss' : st.floor > 2 ? 'deep' : 'fight'); top_();
  S.run.diff = S.set.diff; const run = JSON.parse(JSON.stringify(S.run)), b = B = new Battle({ party:st.party || ORDER, foes:st.fight, floor:st.floor, run, view:async (w, i, bt) => { if (B === bt && show[w]) await show[w](i); } });
  [...b.heroes, ...b.foes].forEach(unit); place(); await b.start(); if (B !== b) return; busy = false; nextHero(); refresh();
}
function top_() { const l = STEPS.filter(s => s.fight && s.floor === fight.floor); $('#where').textContent = FLOOR_NAMES[fight.floor]; $('#dots').innerHTML = l.map(s => `<i class="${s.boss ? 'b ' : ''}${s === fight ? 'now' : STEPS.indexOf(s) < S.step ? 'on' : ''}"></i>`).join(''); }
function done(how) {
  if (how === 'lose') return sheet(`<h2>Contained</h2><p>The doors close again. But Radiant already knows how to open them.</p><p>You keep all your pages. The heroes start again with full health.</p><button class="btn main" id="again">Try again</button>${S.set.diff !== 'easy' ? '<button class="btn alt" id="easier">Try again on Easy</button>' : ''}<button class="btn alt" id="out">Leave</button>`, { again:() => { S.run.hp = {}; save(); startFight(fight); }, easier:() => { S.run.hp = {}; S.set.diff = 'easy'; save(); startFight(fight); }, out:select });
  S.run = B.run; for (const k of ORDER) if (S.run.hp[k] != null) { const m = Battle.maxHp(k, S.run); S.run.hp[k] = Math.round(Math.min(m, S.run.hp[k] + m * (S.run.pages.includes('t4') ? .5 : .3))); }
  S.step++; S.owed = fight.floor > 0; if (S.owed) S.offer = offer(); save(); if (S.owed) pages(); else play();
}
function offer() { const l = Object.keys(PAGES).filter(p => !S.run.pages.includes(p)).map(p => [Math.random(), p]).sort((a, b) => a[0] - b[0]).map(x => x[1]), out = []; for (const p of l) if (out.length < 3 && !out.some(o => PAGES[o].who === PAGES[p].who)) out.push(p); return out; }
function pages() {
  const l = S.offer || offer(), faces = k => (k ? [k] : ORDER).map(x => `<img src="${pic(x)}" alt="">`).join('');
  sheet(`<h2>A page from the notebook</h2><p>Radiant wrote everything down. Choose one page. Its help stays with you until the end.</p><div class="pages">${l.map(p => `<button class="page" id="${p}" style="--c:${PAGES[p].who ? HEROES[PAGES[p].who].color : '#ead9b5'}"><span class="pf">${faces(PAGES[p].who)}</span><small>${PAGES[p].who ? HEROES[PAGES[p].who].name : 'Everyone'}</small><b>${PAGES[p].n}</b><span>${PAGES[p].d}</span></button>`).join('')}</div>`,
    Object.fromEntries(l.map(p => [p, () => { Sound.play('page'); S.run.pages.push(p); if (p === 't1') for (const k in S.run.hp) S.run.hp[k] = Math.round(S.run.hp[k] * 1.15); S.owed = false; S.offer = null; save(); play(); }])), 1);
}

/* ---------- story scenes ---------- */
let sceneNo = 0;
async function scene(st) {
  const me = ++sceneNo; B = null; mode('story'); app.classList.remove('dark'); Rooms.on(null, st.bg); Sound.music('story'); const c = $('#chapter'); c.className = ''; c.textContent = st.chapter || ''; if (st.chapter) { void c.offsetWidth; c.className = 'go'; }
  let cast = [], skip = false, tap = null; const box = $('#box'), who = $('#who'), text = $('#text');
  const stand = l => { cast = l; $('#cast').className = 'n' + l.length; $('#cast').innerHTML = l.map(k => `<div data-k="${k}" style="--z:${k === 'fuja' ? .8 : k.endsWith('_h') ? .84 : FOES[k]?.boss ? 1.15 : 1}"><img src="${pic(k)}" alt="${NAMES[k]}"></div>`).join(''); };
  stand(st.cast || []); $('#skip').onclick = () => { skip = true; tap && tap(); }; box.onclick = () => { Sound.wake(); tap && tap(); };
  for (const ln of st.lines) {
    if (skip || me !== sceneNo) break; if (ln.cast) { stand(ln.cast); continue; }
    const say = Array.isArray(ln), k = say ? ln[0] : null; let s = say ? ln[1] : ln; const tags = []; s = s.replace(/\{(\w+)\}/g, (_, x) => (tags.push(x), ''));
    who.textContent = say ? NAMES[k] : ''; box.className = say ? '' : 'tell'; box.style.setProperty('--c', k && colorOf(k) || '#ead9b5'); $('#more').className = ''; $('#cast').classList.toggle('all', !cast.includes(k)); $('#cast').querySelectorAll('div').forEach(d => d.classList.toggle('on', d.dataset.k === k));
    if (tags.includes('shake')) { shake(12); Sound.play('big'); }
    let full = false; tap = () => { full = true; }; const pitch = { fuja:110, radiant:210, eyianix:330, bearer:80, warden:70, kennel:130, matron:380, choir:260, foreman:95, snavo:240, fuja_h:170, radiant_h:230 }[k] || 190;
    for (let i = 1; i <= s.length && !full && !skip; i += 1) { text.textContent = s.slice(0, i); if (say && i % 3 === 0 && s[i] !== ' ') Sound.play('talk', pitch * (.92 + Math.random() * .16)); await wait('.!?'.includes(s[i - 1]) ? 170 : s[i - 1] === ',' ? 80 : 21); }
    text.textContent = s; if (tags.includes('flash')) { flash('#fff', 1); shake(14); Sound.play('flash'); } if (tags.includes('dark')) app.classList.add('dark');
    if (skip) break; $('#more').className = 'on'; await new Promise(r => { tap = r; if (Q.has('fast')) setTimeout(r, 5); }); Sound.play('tap');
  }
  tap = null; if (me !== sceneNo) return; S.step++; save(); play();
}

/* ---------- moving through the game ---------- */
function play() {
  closeSheet(); const st = STEPS[S.step]; if (S.owed) { mode('story'); B = null; $('#cast').innerHTML = ''; $('#text').textContent = ''; $('#who').textContent = ''; return pages(); }
  const c = CHAPTERS.findIndex(x => x.at === S.step); if (c >= 0) { S.starts = S.starts || {}; S.starts[c] = JSON.parse(JSON.stringify(S.run)); } S.far = Math.max(S.far || 0, S.step); save();
  if (!st || st.end) return ending(); st.fight ? startFight(st) : scene(st);
}
function ending() {
  S.finished = true; save(); select(); sheet(`<h2>World 1 is over</h2><p>The four are out of their cells, and there is a fifth one waiting on the stairs.</p><p>The way down goes to the sewers. That is the next part of the remake.</p><p><b>Fuja ate his way to ${Battle.maxHp('fuja', S.run)} health. You used ${S.run.pages.length} pages from the notebook.</b></p><button class="btn main" id="ok">Back to the building</button>`, { ok:select });
}
function sheet(html, on, wide) { const s = $('#sheet'), p = $('#paper'); p.className = wide ? 'wide' : ''; p.innerHTML = html; s.className = 'on'; s.scrollTop = 0; for (const k in on) { const b = p.querySelector('#' + k); if (b) b.onclick = () => { Sound.wake(); Sound.play('tap'); closeSheet(); on[k](); }; } }
const closeSheet = () => { $('#sheet').className = ''; };
function title() {
  sceneNo++; B = null; closeSheet(); app.classList.remove('dark', 'foeTurn'); mode('title'); Rooms.on(null, 'office'); Sound.music('title');
  $('#gang').innerHTML = ['radiant', 'eyianix', 'bearer', 'fuja'].reverse().map(k => `<img src="${pic(k)}" alt="${HEROES[k].name}">`).join('');
  $('#start').innerHTML = `<button class="btn main" id="go">Play</button><button class="btn" id="opt">Settings</button>`;
  $('#go').onclick = () => { Sound.wake(); Sound.play('page'); select(); }; $('#opt').onclick = () => { Sound.wake(); menu(); };
}

/* ---------- the selection screen: which part of the building, and who your heroes are ---------- */
const chapterOf = n => CHAPTERS.reduce((a, c, i) => c.at <= n ? i : a, 0), thumbs = {};
const openTo = () => S.finished ? CHAPTERS.length - 1 : Math.max(1, chapterOf(Math.max(S.far || 0, S.run ? S.step : 0)));
/* what the heroes had with them when they first walked into chapter c (older saves: the first pages they picked) */
function runAt(c) { if (S.starts?.[c]) return JSON.parse(JSON.stringify(S.starts[c])); const n = STEPS.slice(0, CHAPTERS[c].at).filter(x => x.fight && x.floor).length; return { ...newRun(), pages:(S.run?.pages || []).slice(0, n) }; }
let picked = null;
function select() {
  sceneNo++; B = null; closeSheet(); app.classList.remove('dark', 'foeTurn'); mode('select'); Rooms.on(null, 'office'); Sound.music('title');
  const st = STEPS[S.step], on = !!(S.run && st && !st.end), now = on ? chapterOf(S.step) : -1, open = openTo(); if (picked == null || picked > open) picked = on ? now : S.finished ? 2 : 0;
  const far = S.finished ? 999 : Math.max(S.far || 0, on ? S.step : 0);
  const card = (c, i) => { const lock = i > open, beat = c.foe && STEPS.findIndex(x => x.boss && x.fight.includes(c.foe)) < far, l = STEPS.slice(c.at, CHAPTERS[i + 1]?.at).filter(x => x.fight).length;
    return `<button class="chap${lock ? ' lock' : ''}${i === picked ? ' on' : ''}" data-i="${i}" ${lock ? 'disabled' : ''} aria-pressed="${i === picked}"><span class="view" style="background-image:url(${thumbs[c.bg] = thumbs[c.bg] || Rooms.thumb(c.bg)})">${c.foe ? `<img class="${beat ? 'beat' : ''}" src="${pic(c.foe)}" alt="">` : i ? `<img src="${pic('radiant')}" alt="">` : `<img src="${pic('fuja_h')}" alt=""><img src="${pic('radiant_h')}" alt="">`}${i === now ? '<em>You are here</em>' : beat ? '<em class="ok">Cleared</em>' : ''}</span><b>${c.n}</b><small>${lock ? 'Locked' : l ? `${l} fights` : 'Story'}</small></button>`; };
  const c = CHAPTERS[picked], here = picked === now, mid = here && S.step > c.at, boss = c.foe && STEPS.findIndex(x => x.boss && x.fight.includes(c.foe)) < far;
  $('#desk').innerHTML = `<header><button class="chip" id="back">Back</button><h2>Where do you want to go?</h2><button class="chip" id="gear">Settings</button></header>
    <div class="map">${CHAPTERS.map(card).join('')}<div class="chap lock soon"><span class="view"></span><b>The Sewers</b><small>Not built yet</small></div></div>
    <div class="info"><div><h3>${c.n}</h3><p>${c.d || (boss ? `${FOES[c.foe].name} waits at the end. You have won here before.` : 'Someone waits at the end. You will see who.')}</p></div>
      <div class="diff"><span>Difficulty</span><div class="seg">${Object.keys(DIFF).map(k => `<button data-d="${k}" aria-pressed="${S.set.diff === k}">${DIFF[k].n}</button>`).join('')}</div></div>
      <div class="acts"><button class="btn main" id="enter">${mid ? 'Continue' : 'Start'}</button>${mid ? '<button class="btn alt" id="again">From the start</button>' : ''}</div></div>
    <div class="team">${ORDER.map(k => `<button data-h="${k}" style="--c:${HEROES[k].color}"><span><img src="${pic(k)}" alt=""></span><div><b>${HEROES[k].name}</b><small>${HEROES[k].role}, ${HEROES[k].title}</small></div></button>`).join('')}</div>`;
  const D = $('#desk'), begin = () => { const run = picked === 0 || picked === 1 ? newRun() : runAt(picked); S.run = run; S.step = c.at; S.owed = false; S.offer = null; save(); play(); };
  D.querySelectorAll('.chap[data-i]').forEach(b => b.onclick = () => { Sound.wake(); Sound.play('tap'); picked = +b.dataset.i; const m = D.querySelector('.map').scrollLeft; select(); $('#desk .map').scrollLeft = m; });
  D.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { Sound.play('tap'); S.set.diff = b.dataset.d; save(); select(); });
  D.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { Sound.wake(); Sound.play('page'); heroFile(b.dataset.h); });
  $('#back').onclick = title; $('#gear').onclick = () => { Sound.wake(); menu(); };
  $('#enter').onclick = () => { Sound.wake(); Sound.play('page'); if (mid) return play(); if (on && !here && S.step > CHAPTERS[now].at) return leaving(begin, now); begin(); };
  if ($('#again')) $('#again').onclick = () => { Sound.wake(); leaving(begin, now); };
  const cur = D.querySelector('.chap.on'), map = D.querySelector('.map'); if (cur && map.scrollWidth > map.clientWidth) map.scrollLeft = cur.offsetLeft - map.clientWidth / 2 + cur.offsetWidth / 2;
}
function leaving(f, now) { sheet(`<h2>Leave this fight behind?</h2><p>You are in the middle of ${CHAPTERS[now].n}. If you go on, that part starts again from its beginning. Everything you unlocked stays open.</p><button class="btn main" id="yes">Go</button><button class="btn alt" id="no">Stay</button>`, { yes:f, no:() => {} }); }
function heroFile(k) {
  const h = HEROES[k], ms = [...h.moves, h.ult];
  sheet(`<div class="file" style="--c:${h.color}"><div class="mug"><img src="${pic(k)}" alt=""></div><div><h2>${h.name}</h2><p><b>Subject ${h.id}. ${h.role}, ${h.title}.</b></p><p>${h.how}</p><p>${h.passive}</p></div></div><ul class="ms">${ms.map(m => `<li><b>${MOVES[m].n}${MOVES[m].ult ? ' (big move)' : ''}</b>${MOVES[m].d}</li>`).join('')}</ul><button class="btn main" id="ok">Close</button>`, { ok:() => {} }, 1);
}
function menu() {
  const g = B && app.dataset.mode === 'battle', got = S.run?.pages || [], seg = (id, l, v) => `<div class="seg" id="${id}">${l.map(([k, n]) => `<button data-v="${k}" aria-pressed="${String(v) === k}">${n}</button>`).join('')}</div>`;
  sheet(`<h2>${g ? 'Menu' : 'Settings'}</h2><div class="row"><b>Difficulty</b>${seg('diff', Object.keys(DIFF).map(k => [k, DIFF[k].n]), S.set.diff)}</div>${g ? '<p>A new difficulty starts with the next fight.</p>' : ''}<div class="row"><b>Battle speed</b>${seg('spd', [['false', 'Normal'], ['true', 'Fast']], S.set.fast)}</div>
    <div class="row"><label for="mv"><b>Music</b></label><input type="range" id="mv" min="0" max="1" step=".05" value="${S.set.music}"></div><div class="row"><label for="sv"><b>Sounds</b></label><input type="range" id="sv" min="0" max="1" step=".05" value="${S.set.sfx}"></div>
    ${g && got.length ? `<p><b>Your pages</b></p><ul class="got">${got.map(p => `<li><b>${PAGES[p].n}:</b> ${PAGES[p].d}</li>`).join('')}</ul>` : ''}<button class="btn main" id="ok">${g ? 'Back to the fight' : 'Done'}</button>${g ? '<button class="btn alt" id="quit">Leave the fight</button><p style="margin:10px 0 0">Your game is saved after every fight and scene.</p>' : ''}`, { ok:() => { if (!g && app.dataset.mode === 'title') title(); }, quit:select });
  const s = (id, f) => $('#' + id).querySelectorAll('button').forEach(b => b.onclick = () => { f(b.dataset.v); b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); save(); });
  s('diff', v => { S.set.diff = v; if (app.dataset.mode === 'select') $('#desk').querySelectorAll('[data-d]').forEach(x => x.setAttribute('aria-pressed', x.dataset.d === v)); }); s('spd', v => S.set.fast = v === 'true'); $('#mv').oninput = e => { S.set.music = +e.target.value; Sound.set('music', S.set.music); save(); }; $('#sv').oninput = e => { S.set.sfx = +e.target.value; Sound.set('sfx', S.set.sfx); save(); }; $('#sv').onchange = () => Sound.play('hit');
}
$('#menuBtn').onclick = menu;

Sound.vol.sfx = S.set.sfx; Sound.vol.music = S.set.music; Fx.calm = calm; if (Q.has('fast')) Fx.rate = 20; if (calm) { app.classList.add('calm'); Rooms.run.still = true; }
Rooms.on($('#room'), 'office'); Rooms.start(); Fx.on($('#fx'));
[...ORDER, 'fuja_h', 'radiant_h', 'bearer_atk', 'bearer_ko', 'radiant_atk', 'radiant_ko', 'eyianix_atk', 'eyianix_ko', 'snavo', ...Object.keys(FOES)].forEach(k => { new Image().src = pic(k); });
title(); if (Q.has('step')) { S.run = S.run || newRun(); S.step = +Q.get('step'); S.owed = false; play(); }
