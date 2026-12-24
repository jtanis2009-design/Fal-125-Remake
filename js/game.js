/* FAL125 REMAKE: puts it all on the screen. engine.js decides what happens, this file shows it. */
const $ = s => document.querySelector(s), app = $('#app'), KEY = 'fal125_remake_v1', Q = new URLSearchParams(location.search);
const POSES = Object.fromEntries(ORDER.filter(k => !['fuja', 'gutter', 'eyeofsin', 'clownx2', 'smileywires', 'ghost', 'mushroom', 'sunshine', 'nukasaurus', 'sleepy'].includes(k)).map(k => [k, 1]));                       /* entities who have an attack and a knocked-out picture (img/<key>_atk.webp, img/<key>_ko.webp) */
/* a fusion has the picture of its head. The part after # tells css to use the colours of its body (see paintFusion in rewards.js) */
const pic = k => { if (k === 'mother') k = 'mothermushroom'; if (FOES[k]?.alt) return `img/${FOES[k].alt}.webp`; const f = fxParts(k); return f ? `img/${f[0]}${/_(atk|ko)$/.exec(k)?.[0] || ''}.webp#${FX(...f)}` : `img/${k}.webp`; }, colorOf = k => HEROES[k.replace('_h', '')]?.color;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let S = { step:0, run:null, set:{ sfx:.7, music:.45, fast:false, diff:'normal' } }, B = null, sel = null, aim = null, mate = null, busy = false, acting = null, els = {}, fight = null, info = '';

/* ---------- saving ---------- */
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o) S = { ...S, ...o, set:{ ...S.set, ...o.set } }; } catch (e) {}
const save = () => { try { localStorage.setItem(KEY + (S.free ? '_free' : ''), JSON.stringify(S)); if (MAIN) localStorage.setItem(KEY, JSON.stringify(MAIN)); } catch (e) {} };
const newRun = () => ({ v2:1, up:{}, pages:[], hp:{}, bonus:{}, breach:0 });
const speed = () => Q.has('fast') ? 30 : S.set.fast ? 2 : 1, wait = ms => Fx.wait(ms / speed());
const nick = k => HEROES[k].short || HEROES[k].name;
const mode = m => { if (app.dataset.mode !== m && !calm && !Q.has('fast')) { const v = $('#veil'); v.getAnimations().forEach(a => a.cancel()); v.animate([{ opacity:1 }, { opacity:0 }], { duration:380, easing:'ease-out' }); } app.dataset.mode = m; Rooms.run.cv = m === 'walk' ? $('#wcv') : $('#room'); };

/* ---------- where everybody stands (left %, bottom %) ---------- */
const tall = () => $('#stage').clientWidth < $('#stage').clientHeight * 1.05 || innerWidth <= 760;
const POS = { wide:{ hero:[[45, 9], [33, 23], [21, 9], [8, 23]], five:[[47, 9], [37, 24], [27, 9], [17, 24], [7, 9]], foe:[[], [[72, 14]], [[64, 10], [84, 22]], [[60, 25], [73, 8], [88, 23]], [[58, 26], [68, 8], [80, 28], [92, 10]]] },
  tall:{ hero:[[38, 11], [62, 11], [13, 14], [88, 14]], five:[[30, 11], [50, 11], [70, 11], [10, 14], [90, 14]], foe:[[], [[50, 40]], [[28, 40], [73, 40]], [[18, 39], [50, 43], [82, 39]], [[13, 39], [38, 43], [63, 39], [88, 43]]] } };
function place() {
  if (!B) return; const st = $('#stage'), t = tall(), p = POS[t ? 'tall' : 'wide'], n = B.aliveF().length;
  const base = t ? Math.min(st.clientHeight * .27, st.clientWidth * (n > 3 ? .2 : .25)) : Math.min(st.clientHeight * .4, st.clientWidth * .152);
  B.aliveF().forEach((f, i) => { const e = els[f.id], c = p.foe[Math.min(4, n)][i] || [50, 50]; if (e) pos(e, c, Math.min(base * FOES[f.key].size * (f.grown && !f.wears ? .98 : 1) * (t && n < 3 ? 1.2 : 1), st.clientHeight * (t ? .36 : .6), FOES[f.key].wide ? st.clientWidth * (t ? .42 : .225) * (n > 2 ? .55 : n > 1 ? .72 : 1) : 999), f.boss ? 2 : 1); });
  B.heroes.forEach((h, i) => { const e = els[h.id]; pos(e, B.heroes.length < 3 && !t ? [h.key === 'fuja' ? 38 : B.heroes.length < 2 ? 30 : 20, h.key === 'fuja' ? 12 : 18] : (B.heroes.length > 4 ? p.five : p.hero)[i], base * (B.heroes.length > 4 ? .88 : 1) * HEROES[h.key].size); });
}
function pos(e, [x, y], h, foe) { const st = $('#stage'), z = +getComputedStyle(app).getPropertyValue('--z') || 1; h = Math.max(44, Math.min(h, st.clientHeight * (1 - y / 100) - (foe ? tall() ? foe > 1 ? 138 : 92 : foe > 1 ? 92 : 58 : 16) * z)); e.style.left = x + '%'; e.style.bottom = y + '%'; e.style.setProperty('--h', Math.round(h) + 'px'); e.style.zIndex = 45 - Math.round(y * .6); }
new ResizeObserver(() => { if (B && app.dataset.mode === 'battle') place(); }).observe($('#stage'));   /* also when the cards below take more or less room */

function unit(u) {
  const e = document.createElement('div'), f = FOES[u.key]; e.className = `unit ${u.side}${f?.float ? ' float' : ''}${u.boss ? ' isboss' : ''}${f?.wide ? ' iswide' : ''}${f?.alt ? ' alt' : ''}`; e.style.setProperty('--c', colorOf(u.key) || '#fff'); e.style.setProperty('--d', -Math.random() * 2 + 's');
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
    e.classList.toggle('imp', !!u.fake); e.classList.toggle('dbl', !!u.s.double); { const n = u.side === 'hero' ? u.s.shroom || 0 : 0; if ((e._sh || 0) !== n) { e._sh = n; e.querySelectorAll('.shcap').forEach(x => x.remove()); for (let i = 0; i < n; i++) { const m = document.createElement('img'); m.src = 'img/cap.webp'; m.className = 'shcap s' + i; e.querySelector('.idle').append(m); } e.classList.toggle('hived', n > 1); } } e.classList.toggle('pull', !!u.s.pull); e.classList.toggle('lit', !!u.s.lit); if (B.is(u, 'vor')) e.querySelector('.idle').style.scale = 1 + .05 * B.hero('vor').meter;
    const me = B.heroes.find(h => h.id === sel); e.querySelector('.signs').innerHTML = (u.side === 'foe' && u.up ? chip(FOES[u.key].type, busy || !me ? 1 : typeHit(me.key, u.key)).replace('Animalistic', 'Animal') : '') + Object.keys(u.s).filter(k => SIGNS[k] && u.s[k]).map(k => `<span class="sign ${k}" title="${SIGNS[k][0]}: ${SIGNS[k][1]}"><img src="${Icons(k)}" alt="${SIGNS[k][0]}">${['rad', 'spore', 'armor', 'sin', 'prime', 'comfy'].includes(k) || (k === 'snake' && u.s[k] > 1) ? u.s[k] : ''}</span>`).join('');
    if (u.side === 'hero') { e.classList.toggle('acted', u.acted && u.up && acting !== u.id); e.classList.toggle('sel', sel === u.id && !busy); e.classList.toggle('aim', !!aim && u.up && (aim === 'ask' ? true : aim === 'bond' ? !mate && B.mates(me).includes(u) : MOVES[aim].target === 'ally')); continue; }
    e.classList.toggle('aim', !!aim && MOVES[aim].target === 'enemy' && u.up && (aim !== 'bond' || !!mate) && (aim !== 'cutit' || B.canCut(u)));
    const b = e.querySelector('.bite'); b.style.display = f && f.up && !u.boss ? '' : 'none'; b.style.left = line * 100 + '%'; e.classList.toggle('food', !u.boss && u.up && f && f.up && u.hp <= u.max * line);
    const p = u.plan, el = e.querySelector('.plan'); if (!u.up || !p) { el.style.display = 'none'; continue; } el.style.display = '';
    
    const m = p.m, dmg = m.hit ? Math.round(B.power(u, m) * (m.who === 'all' && !pull || m.who === 'two' && !pull ? 1 : typeHit(u.key, (pull || (u.s.grip && B.hero('sna')?.up && B.hero('sna')) || B.aliveH().find(h => h.s.dare) || B.aliveH().find(h => h.s.lit) || B.hero(p.t))?.key))) : 0, held = u.s.grip && B.hero('sna')?.up && m.who !== 'all' && B.hero('sna'), t = pull || held || B.aliveH().find(h => h.s.dare) || B.aliveH().find(h => h.s.lit) || B.hero(p.t);
    el.className = 'plan' + (p.need && !p.broken ? ' big' : dmg ? '' : ' calm'); el.style.setProperty('--tc', '#7a1626');
    if (u.s.smile) { el.className = 'plan smile'; el.innerHTML = '<b>Smiles at you</b><span class="t">???</span>'; continue; }
    if (aim === 'cutit' && B.canCut(u)) { el.className = 'plan cutp'; el.innerHTML = `<b>Cut</b><span class="t">Lives: ${B.chance(u)}%</span>`; continue; }
    el.innerHTML = u.s.taken ? '<b>Taken over</b><span class="t">Hits its own side</span>' : p.broken ? `<b>${p.need ? 'Broken!' : 'Loses its turn'}</b>` : `<b>${m.n}</b>${dmg && !seen && m.who !== 'all' && !B.aliveH().some(h => h.s.lit || h.s.dare || h.s.pull) ? `<span class="t">Someone ${dmg}</span>` : dmg ? `<span class="t">${m.who === 'all' && !pull ? 'Everyone' : m.who === 'two' && !pull && !held ? 'Two entities' : t ? nick(t.key) : ''} ${dmg}</span>` : ''}${p.need ? `<span class="brk"><i style="width:${Math.min(100, p.got / p.need * 100)}%"></i></span>` : ''}`;
  }
  { const q = $('#ask'), can = B.canAsk() && !busy; if (B.floor >= HIVE) { const l = B.targets('cutit'), any = B.aliveF().some(f => FOES[f.key].taken); q.className = any ? `on hive${aim === 'cutit' ? ' aim' : ''}` : ''; q.disabled = busy || !l.length; q.innerHTML = aim === 'cutit' ? 'Who?' : B.cutAt === B.round ? 'Cut one already' : B.breach < 20 ? 'Cut: 20 Breach' : 'Cut the thread'; } else q.className = B.floor >= ECHO ? `on${aim === 'ask' ? ' aim' : ''}` : ''; if (B.floor < HIVE) q.disabled = !can; if (B.floor < HIVE) q.innerHTML = B.asked === B.round ? 'You pointed already' : aim === 'ask' ? 'Who is it?' : 'That is not them!'; }
  ruleChip(B.floor); bossBar(); cards(); moves();
  $('#tip').innerHTML = aim === 'cutit' ? '<b>Cut the thread:</b> tap somebody who was taken. The number is the chance that they live. If not, it is over for them, too.' : aim === 'ask' ? '<b>That is not them!</b> Tap the one in your team who is a copy. Look at the direction, the flicker, and the names on the cards.' : aim === 'bond' ? mate ? `<b>${duoName(sel, mate.key)}, with ${mate.name}:</b> choose an enemy.` : '<b>Together:</b> choose a friend.' : aim ? `<b>${MOVES[aim].n}:</b> choose ${MOVES[aim].target === 'ally' ? 'a friend' : 'an enemy'}.` : info || (busy ? '' : redTip(1) || (fight?.tips || [])[Math.min(B.round - 1, (fight?.tips || []).length - 1)] || redTip() || (B.round >= 27 ? '<b>The alarm is unbearable.</b> From round 30 it hurts your whole team. Finish this fight!' : B.anger > 1 ? '<b>The alarm is getting louder.</b> Enemies hit harder every round.' : Dread.tip() || (B.floor >= HIVE && SIGNS9[Math.min(4, B.floor - HIVE)][B.round % 3]) || (B.floor >= ECHO && NOTICE[(B.round + B.floor) % NOTICE.length]) || 'Choose an entity and a move. You decide who goes first.'));
}
const SIGNS9 = [['TRAIL RULE 1: Stay on the path.', 'TRAIL RULE 2: Do not pick the mushrooms.', 'TRAIL RULE 3: If a mushroom looks at you, turn around.'], ['TRAIL RULE 4: Do not count the people in the meadow.', 'TRAIL RULE 5: If you hear a song, sing another one.', 'TRAIL RULE 6: Two mushrooms are nice. Three are too many.'], ['TRAIL RULE 7: Nobody is in the tent.', 'TRAIL RULE 8: She is not lost.', 'TRAIL RULE 9: Do not call out her name.'], ['RULE 10: hold hands', 'RULE 11: breathe in when we breathe in', 'RULE 12: you do not need the other rules any more'], ['we are so happy that you came', 'there is still a place free, in the middle', 'WE CAN FEEL YOU THINKING ABOUT IT']];
const NOTICE = ['NOTICE: If a friend looks the wrong way, they are not your friend.', 'NOTICE: Count your party. Then count it again.', 'NOTICE: If you see someone twice, neither of them is them.', 'NOTICE: Read the names. All of the letters.', 'NOTICE: It is allowed to be wrong. It is not allowed to be late.'];
const duoName = (a, b) => { const s = k => fxParts(k) || [k], p = s(a).flatMap(x => s(b).map(y => pairOf(x, y))).find(q => DUOS[q]); return DUOS[p]?.n || 'Together'; };
const under = h => h.souls ? h.souls.map(k => HEROES[k].meter ? `${HEROES[k].meter} ${Math.round(h.m[k])}` : '').filter(Boolean).join(', ') || 'Fusion' : h.key === 'sna' ? (h.s.armor ? `Armor ${h.s.armor}` : 'No armor') : h.key === 'eyianix' ? (h.regrow ? 'Gets up once' : 'Eyes are gone') : h.key === 'demure' ? B.season() : h.key === 'flick' ? (h.s.dare || h.s.pull ? 'You see him' : 'Invisible') : h.key === 'painter' ? (B.paint ? `${B.paint} painted out` : 'Paint is wet') : h.key === 'toon' ? 'Next: ' + ['Banana', 'Bomb', 'Tunnel', 'Accordion'][h.gag || 0] : h.key === 'gloom' ? (B.calm() ? 'Calm' : 'Not calm') : h.key === 'glitch' ? `Saved ${Math.round(B.saved)}` : h.key === 'soundemon' ? (B.best ? `Echo ${Math.round(B.best * (B.has('o1') ? 1.2 : .9))}` : 'Hears nothing') : h.key === 'hush' ? (B.wild(h) ? 'NOT LISTENING' : 'Listening') : HEROES[h.key].title;
/* a red attack is coming: say exactly what to do about it */
function redTip(first) {
  const f = B.aliveF().find(x => x.plan?.need && !x.plan.broken && !x.s.smile); if (!f) return ''; if (first && B.round < 2) return '';
  return `<b>${f.plan.m.n} is coming!</b> Do ${f.plan.need - f.plan.got} damage to ${f.name} this round to break it.${B.hero('fuja')?.up && !B.canUse(B.hero('fuja'), 'horizon') ? ' Or let Fuja swallow it with Event Horizon.' : ''}`;
}
/* the boss has one big health bar at the top */
function bossBar() {
  const e = $('#bossbar'), f = B && B.foes.find(x => x.boss && x.up); if (!f) { e.className = ''; return; }
  if (e.dataset.k !== f.id) { e.dataset.k = f.id; e.innerHTML = `<img src="${pic(f.wears || f.key)}" alt=""><b>${f.name}</b><div class="bar"><u class="lag"></u><u></u>${FOES[f.key].half ? '<i></i>' : ''}</div>`; } e.className = 'on'; bars(e, f);
}
function cards() {
  const box = $('#cards'); if (box.dataset.n !== B.heroes.map(h => h.key).join()) { box.dataset.n = B.heroes.map(h => h.key).join(); box.style.setProperty('--n', B.heroes.length); box.innerHTML = B.heroes.map(h => `<button class="card" data-k="${h.key}" style="--c:${HEROES[h.key].color}"><div class="face"><img src="${pic(h.key)}" alt="">${chips(h.key)}</div><div class="nm"><span>${nick(h.key)}</span><small></small></div><div class="bar"><u class="lag"></u><u></u></div><div class="meter"></div><small class="m"></small></button>`).join(''); box.querySelectorAll('.card').forEach(c => c.onclick = () => tapUnit(c.dataset.k)); }
  box.querySelectorAll('.card').forEach(c => {
    const h = B.hero(c.dataset.k), d = HEROES[h.key], row = (max, v) => Array.from({ length:max === 100 ? 10 : max }, (_, i) => `<i class="${i < (max === 100 ? Math.floor(v / 10) : v) ? 'on' : ''}"></i>`).join(''); bars(c, h);
    c.className = `card${h.up && h.hp < h.max * .28 ? ' low' : ''}${sel === h.id && !busy ? ' sel' : ''}${h.acted ? ' acted' : ''}${h.up ? '' : ' down'}${!busy && B.mates(B.heroes.find(x => x.id === sel)).includes(h) ? ' pal' : ''}`; c.querySelector('.nm small').textContent = h.hp; const nm = nick(h.key); c.querySelector('.nm span').textContent = (B.heroes.find(x => x.id === h.id) || {}).fake ? nm + nm.slice(-1) : nm;
    const m = c.querySelector('.meter'); m.className = 'meter' + (h.key === 'bearer' && h.meter === 9 || h.key === 'radiant' && h.meter >= 80 ? ' full' : ''); m.innerHTML = h.souls ? h.souls.map(k => HEROES[k].max ? row(HEROES[k].max, h.m[k]) : '').join('<s></s>') : row(d.max, h.meter);
    c.querySelector('small.m').textContent = B.drowsy() && RAW(B.drowsy()) === B.heroes.find(x => x.id === h.id) ? `Sleepy ${B.dz}/${B.dzMax}. Sand ${B.drowsy().meter}/5` : d.meter ? `${d.meter} ${Math.round(h.meter)}/${d.max}${h.key === 'glitch' ? `, saved ${Math.round(B.saved)}` : ''}` : under(h);
  });
}
function moves() {
  const h = B.heroes.find(x => x.id === sel) || B.heroes[0], d = HEROES[h.key], box = $('#moves'); box.style.setProperty('--c', d.color);
  const why = k => B.canUse(h, k), pals = B.friends(h).length, one = B.mates(h); box.classList.toggle('pals', !!pals);
  box.innerHTML = d.moves.map(k => { const w = why(k); return `<button class="move${aim === k ? ' on' : ''}" data-m="${k}" data-kind="${moveKind(k)}" ${w || busy ? 'disabled' : ''}>${kindIcon(k)}<b>${MOVES[k].n}${B.lv('m:' + k) ? `<i class="lv">${roman(B.lv('m:' + k))}</i>` : ''}${B.studied(h, k) < 1 ? '<span class="std">Studied: -40%</span>' : B.studied(h, k) > 1 && MOVES[k].target !== 'ally' && MOVES[k].target !== 'self' ? '<span class="std new">New: +20%</span>' : ''}</b>${MOVES[k].parts ? MOVES[k].parts.map(q => `<span class="half"><u>${MOVES[q].n}.</u> ${MOVES[q].d} </span>`).join('') : MOVES[k].d}${w && w !== 'Already moved' ? `<em>${w}</em>` : ''}</button>`; }).join('')
    + `<button id="ult" class="${B.breach >= 100 && !why(d.ult) && !busy ? 'ready' : ''}" data-m="${d.ult}" style="--p:${B.breach}%" ${why(d.ult) || busy ? 'disabled' : ''}><b>${MOVES[d.ult].n}${B.lv('m:' + d.ult) ? `<i class="lv">${roman(B.lv('m:' + d.ult))}</i>` : ''}</b><span>${B.breach >= 100 ? MOVES[d.ult].d : `Breach bar ${Math.floor(B.breach)}%.${pals ? '' : ' When it is full, one entity can use a big move.'}`}</span></button>`
    + (pals ? `<button id="bond" class="${aim === 'bond' ? 'on' : ''}" data-m="bond" title="${MOVES.bond.d}" ${why('bond') || busy ? 'disabled' : ''}><b>&#9829; ${one.length === 1 ? duoName(h.key, one[0].key) : 'Together'}</b><span>${why('bond') && !h.acted ? why('bond') : one.length === 1 ? 'with ' + nick(one[0].key) : 'Two friends, one big hit'}</span></button>` : '');
  box.querySelectorAll('[data-m]').forEach(b => b.onclick = () => tapMove(b.dataset.m));
}

/* ---------- the player's taps ---------- */
/* the safety net: if something goes wrong, say so and let the player go on, instead of a frozen screen */
function trouble(e) {
  console.error(e); if ($('#sheet').classList.contains('on') && $('#oops')) return;
  sheet(`<h2 id="oops">Something broke</h2><p>That is a mistake in the game, not yours. Your progress is saved.</p><p class="tiny"></p><button class="btn main" id="ok">${fight && B ? 'Start this fight again' : 'Go on'}</button><button class="btn alt" id="out">Back to the title</button>`, { ok:() => { busy = false; if (fight && B) startFight(fight); else home(); }, out:() => { busy = false; title(); } }); const p = $('#paper .tiny'); if (p) p.textContent = 'For Claude: ' + (e && e.message || e);
}
addEventListener('error', e => { if (e.error && !(Q.has('test') || window.TESTING)) trouble(e.error); }); addEventListener('unhandledrejection', e => { if (e.reason instanceof Error && !(Q.has('test') || window.TESTING)) trouble(e.reason); });
function nextHero() { const l = B.aliveH().filter(h => !h.acted); if (!l.find(h => h.id === sel)) sel = l[0]?.id || sel; }
function tapUnit(id) {
  if (!B || busy) return; Sound.wake(); const u = [...B.heroes, ...B.foes].find(x => x.id === id); if (!u || !u.up) return;
  if (aim === 'bond' && !mate) { const me = B.heroes.find(x => x.id === sel); if (B.mates(me).includes(u)) { mate = u; const l = B.aliveF(); if (l.length === 1) return go('bond', l[0]); Sound.play('tap'); return refresh(); } }
  else if (aim && B.targets(aim).includes(u)) return go(aim, u);
  Sound.play('tap'); aim = null;
  const signs = Object.keys(u.s).filter(k => SIGNS[k] && u.s[k]).map(k => `<span class="sign ${k}"><img src="${Icons(k)}" alt=""></span> <b>${SIGNS[k][0]}:</b> ${SIGNS[k][1]}`).join(' ');
  if (u.side === 'hero') { sel = u.id; info = `<b>${u.name}:</b> ${HEROES[u.key].souls ? 'He has both passives. ' + HEROES[u.key].souls.map(k => HEROES[k].how).join(' ') : HEROES[u.key].passive} ${signs}`; }
  else info = `<b>${u.name}</b>, ${FOES[u.key].type}. ${u.hp}/${u.max} health. ${u.plan?.need && !u.plan.broken && !u.s.smile ? `Do ${Math.max(0, u.plan.need - u.plan.got)} more damage this round to break ${u.plan.m.n}. ` : ''}${signs}`;
  refresh();
}
function tapMove(k) {
  if (!B || busy) return; Sound.wake(); const h = B.heroes.find(x => x.id === sel); if (!h || B.canUse(h, k)) return; info = '';
  mate = null; if (k === 'bond' && aim !== k) { const ms = B.mates(h), f = B.aliveF(); if (ms.length === 1) mate = ms[0]; if (mate && f.length === 1) return go(k, f[0]); Sound.play('tap'); aim = k; return refresh(); }
  if (aim === k) { aim = null; return refresh(); } const l = B.targets(k), t = MOVES[k].target;
  if (t === 'self' || t === 'all') return go(k); if (l.length === 1 && t === 'enemy') return go(k, l[0]);
  Sound.play('tap'); aim = k; refresh();
}
async function go(k, t) {
  if (k === 'cutit') { const b = B; aim = null; info = ''; busy = true; refresh(); try { await b.cut(t); } catch (e) { return trouble(e); } if (B !== b) return; busy = false; if (b.over) return done(b.over); nextHero(); return refresh(); }
  if (k === 'ask') { const b = B; aim = null; info = ''; busy = true; refresh(); try { await b.accuse(t); } catch (e) { return trouble(e); } if (B !== b) return; busy = false; if (b.over) return done(b.over); nextHero(); return refresh(); }
  const h = B.heroes.find(x => x.id === sel), b = B; aim = null; info = ''; busy = true; refresh();
  try { await b.act(h, k, t, mate); } catch (e) { return trouble(e); } if (B !== b) return; busy = false;
  if (b.over) return done(b.over); nextHero(); refresh();
}
addEventListener('keydown', e => {
  if (app.dataset.mode === 'battle' && !$('#sheet').classList.contains('on')) { const h = B && HEROES[sel]; if (h && '12345'.includes(e.key)) tapMove([...h.moves, h.ult, 'bond'][e.key - 1]); if (e.key === 'Escape') { aim ? (aim = null, refresh()) : menu(); } }
  if (app.dataset.mode === 'story' && (e.key === ' ' || e.key === 'Enter') && document.activeElement !== $('#skip')) { e.preventDefault(); $('#box').click(); }
});

/* ---------- showing what the engine says ---------- */
const mid = (u, dy) => Fx.at(els[u.id].querySelector('.pic'), dy);
function pop(u, text, cls = '') { const e = els[u.id]; if (!e) return; const a = e.getBoundingClientRect(), s = $('#stage').getBoundingClientRect(), p = document.createElement('div'); p.className = 'pop ' + cls; p.textContent = text; p.style.left = a.left - s.left + a.width / 2 + (Math.random() - .5) * a.width * .4 + 'px'; p.style.top = Math.max(50, a.top - s.top + a.height * .3) + 'px'; $('#stage').append(p); setTimeout(() => p.remove(), 950); }
/* a speech bubble over somebody in a fight */
function sayOver(u, t, ms) { const e = els[u?.id]; if (!e || Q.has('fast')) return; document.querySelectorAll('.bsay').forEach(x => x.remove()); const a = e.getBoundingClientRect(), s = $('#stage').getBoundingClientRect(), b = document.createElement('div'); b.className = 'bsay'; b.textContent = t; b.style.setProperty('--c', HEROES[u.key]?.color || '#e0364a'); $('#stage').append(b); const w = b.offsetWidth / 2 + 8; b.style.left = Math.max(w, Math.min(s.width - w, a.left - s.left + a.width / 2)) + 'px'; b.style.top = Math.max(b.offsetHeight + 46, a.top - s.top + a.height * .16) + 'px'; setTimeout(() => b.remove(), (ms || 1700 + t.length * 32) / speed()); }
const shake = n => { if (!calm) $('#shaker').animate([0, 1, 2, 3, 4, 5].map(i => ({ transform:`translate(${(i % 2 ? 1 : -1) * n * (1 - i / 5)}px,${(i % 3 - 1) * n * .6 * (1 - i / 5)}px)` })), { duration:300 }); };
const flash = (c = '#fff', a = .8) => { const f = $('#flash'); f.style.background = c; f.animate([{ opacity:calm ? .2 : a }, { opacity:0 }], { duration:450 }); };
const banner = async (t, c = '', ms = 800) => { $('#banner').innerHTML = `<span class="on ${c}"></span>`; $('#banner span').textContent = t; await wait(ms); };
/* an attack picture ALWAYS goes back by itself, and a fallen entity never stands up by accident */
const hasPose = k => POSES[fxParts(k)?.[0] || k];
const pose = (u, p) => { const e = els[u.id]; if (!e || !hasPose(u.key)) return; clearTimeout(e._pt); if (p !== '_ko' && u.up === false) p = '_ko'; e.querySelector('img').src = pic((u.s?.mask && u.key === 'lycion' ? 'lycion_rage' : u.key) + p); if (p === '_atk') e._pt = setTimeout(() => pose(u, ''), 900 / Math.min(speed(), 3)); };
async function lunge(u, t, far = .34) {
  const e = els[u.id]; if (!e) return; const a = mid(u), b = t ? mid(t) : a, dx = t ? (b.x - a.x) * Fx.P * far : 0, dy = t ? (b.y - a.y) * Fx.P * far : -14;
  pose(u, '_atk'); e.style.zIndex = 47; e.querySelector('.pic').animate([{ transform:'none' }, { transform:`translate(${-dx * .15}px,0) scale(1.05,.92)`, offset:.25 }, { transform:`translate(${dx}px,${dy}px) scale(1.08)`, offset:.5 }, { transform:`translate(${dx}px,${dy}px)`, offset:.65 }, { transform:'none' }], { duration:520 / speed(), easing:'ease-out' });
  await wait(230); setTimeout(() => { pose(u, ''); place(); }, 420 / speed());
}
const COL = { rad:'#5dff74', zap:'#7ad8ff', eye:'#3fdcea', claw:'#ff6a5a', spore:'#c6b0ff', bash:'#ffd27a', burst:'#ff8a3a', blade:'#ffffff', slash:'#5dff74', bite:'#7aa2ff', void:'#9a7aff', demon:'#f2ee3c', shield:'#5dc06a', sin:'#b070ff', leaf:'#8ad06a', sound:'#ff5a6a' };

const show = {
  begin:() => { refresh(); },
  refresh, sign:async ({ u, k }) => { refresh(); if (k === 'eye') { Sound.play('eye'); Fx.eyeopen(mid(u)); await wait(260); } else if (k === 'pull') { Sound.play('hole'); await Fx.hole(mid(u, .4), 30); } else if (k === 'lock') { Sound.play('broke'); pop(u, 'LOCKED UP', 'bad small'); await wait(260); } else if (k === 'prime') { Fx.burst(mid(u), ['#e05aff', '#fff'], 14); await wait(100); } else if (k === 'comfy') { return; } else if (k === 'dare' || k === 'veil' || k === 'doll' || k === 'xmark' || k === 'forgot' || k === 'taken' || k === 'still' || k === 'tie' || k === 'blur') { Fx.ring(mid(u), k === 'taken' ? '#ff8ab0' : '#fff', 30); pop(u, SIGNS[k][0], 'small'); await wait(220); } else if (k === 'snake') { Fx.burst(mid(u), ['#1a1420', '#c08bff', '#e0364a'], 12); pop(u, 'Snake', 'small'); await wait(150); } else if (k === 'armor') { Fx.ring(mid(u), '#ff6a4a', 26); Fx.burst(mid(u), ['#ff6a4a', '#1a0c10'], 10); await wait(110); } else if (k === 'grip') { pop(u, 'Held', 'small'); await wait(180); } else if (k === 'brace' || k === 'guard') { Fx.ring(mid(u), '#a8c4ff', 26); await wait(140); } else if (k === 'rage') { pop(u, 'ANGRY', 'bad small'); await wait(240); } },
  round:async ({ round, anger }) => { app.classList.remove('foeTurn'); water(); if (B.flood) { Sound.play('flash'); shake(8); await wait(500); } info = ''; const dem = B.hero('demure'); if (dem?.up) pop(dem, B.season(), 'small heal'); const lit = B.aliveH().find(h => h.s.lit); if (lit) { Fx.beam({ x:mid(lit).x + 40, y:0 }, mid(lit, .8), '#fff6d0', 16, 700); pop(lit, 'In the light', 'small'); } sel = B.aliveH().find(h => !h.s.lock)?.id; refresh(); if (anger > 1) Sound.play('warn'); if (round === 1 && B.order) { Sound.play('warn'); await banner('Order: ' + DIRECTIVES[B.order].n, 'red', 1100); info = `<b>${DIRECTIVES[B.order].n}.</b> ${DIRECTIVES[B.order].d}`; refresh(); } if (round === 1 && fight.boss) { const bk = fight.fight.find(k => FOES[k].boss), W = BOSS_SAY[bk]?.with || {}, wk = souls().find(k => W[k]) || ''; Looks.entrance(bk, FLOOR_NAMES[fight.floor]); await wait(1500); if (wk && B && B.heroes.some(h => h.key === wk || h.souls?.includes(wk))) { sayOver(B.foes.find(f => f.boss), W[wk], 3200); await wait(700); } return; } await banner(B.flood ? 'The water rises' : anger > 1 ? 'The alarm gets louder' : round === 1 ? (fight.boss ? FOES[fight.fight.find(k => FOES[k].boss)].name : 'Your move') : Dread.move() || 'Your move', anger > 1 || (round === 1 && fight.boss) ? 'red' : '', round === 1 ? 850 : 480); },
  foeTurn:async () => { info = ''; app.classList.add('foeTurn'); refresh(); await wait(320); },
  locked:async ({ u }) => { pop(u, 'Locked up', 'bad small'); await wait(300); },
  ult:async ({ u, k }) => { Looks.impact(1100); Sound.play('ult'); const c = $('#cut'); c.style.setProperty('--c', HEROES[u.key].color); c.innerHTML = `<div><img src="${pic(u.key + (hasPose(u.key) ? '_atk' : ''))}" alt=""><b>${MOVES[k].n}</b></div>`; c.className = 'on'; await wait(950); c.className = ''; },
  bond:async ({ u, m }) => { Sound.play('ult'); const c = $('#cut'), f = h => `<img src="${pic(h.key + (hasPose(h.key) ? '_atk' : ''))}" alt="">`; c.style.setProperty('--c', HEROES[u.key].color); c.style.setProperty('--c2', HEROES[m.key].color); c.innerHTML = `<div class="pair">${f(u)}${f(m)}<b>${duoName(u.key, m.key)}</b></div>`; c.className = 'on'; await wait(1050); c.className = ''; pose(u, '_atk'); pose(m, '_atk'); setTimeout(() => { for (const x of [u, m]) pose(x, x.up ? '' : '_ko'); }, 900); Fx.ring(mid(u), HEROES[u.key].color, 60, 420); Fx.ring(mid(m), HEROES[m.key].color, 60, 420); },
  move:async ({ u, k, t, tangled }) => {
    if (k === 'bond') { acting = u.id; if (tangled) pop(u, 'tangled: half', 'bad small'); return refresh(); }
    acting = u.id;
    if (tangled) pop(u, 'tangled: half', 'bad small'); refresh(); const a = mid(u, .45);
    if (k === 'gnaw' || k === 'slash' || k === 'blade' || k === 'lash' || k === 'claws' || k === 'constrict' || k === 'fang' || (k === 'devour' && t.hp > t.max * B.biteLine())) return lunge(u, t);
    if (k === 'stretch') { pose(u, '_atk'); Sound.play('slash'); Fx.arm(a, mid(t)); return wait(180); }
    if (k === 'beam') { pose(u, '_atk'); Sound.play('charge'); Fx.suck(a, '#5dff74', 30); await wait(330); const all = u.meter; for (const x of t && all >= 80 ? B.aliveF() : [t]) Fx.beam(a, mid(x), '#3dff5e', x === t ? 5 + all / 8 : 4, 420 / Math.min(speed(), 2)); Sound.play('beam'); if (all >= 80) shake(9); await wait(120); return void setTimeout(() => pose(u, ''), 500); }
    if (k === 'eyebolt') { pose(u, '_atk'); Sound.play('eye'); await Fx.eyeshot(a, mid(t)); return void setTimeout(() => pose(u, ''), 200); }
    if (k === 'soak') { Sound.play('charge'); Fx.suck(a, '#5dff74', 40, 60); return wait(420); }
    if (k === 'infused' || k === 'thousand') { Sound.play('eye'); for (const x of B.aliveH()) Fx.eyeopen(mid(x)); Fx.eyering(a, k === 'thousand' ? 16 : 9); return wait(480); }
    if (k === 'legion' || k === 'hands') { await lunge(u, null); Fx.burst(a, ['#f2ee3c', '#0c0a10', '#fff'], 30, { speed:3 }); Sound.play('big'); shake(7); return; }
    if (k === 'swarm' || k === 'feast') { pose(u, '_atk'); Sound.play('bite'); if (k === 'feast') { shake(14); flash('#c08bff', .5); } for (const f of B.aliveF()) Fx.snake(a, mid(f), k === 'feast' ? 15 : 7); await wait(300); return void setTimeout(() => pose(u, ''), 700); }
    if (k === 'skin' || k === 'shell') { pose(u, '_atk'); Sound.play('charge'); for (const x of B.aliveH()) Fx.snake(a, mid(x), k === 'shell' ? 10 : 6, '#ff4a3a'); await wait(320); return void setTimeout(() => pose(u, ''), 300); }
    if (MOVES[k].parts) { const [x, y] = u.souls.map(q => HEROES[q].color); Fx.burst(a, [x, y, '#fff'], 34, { speed:3 }); Fx.ring(a, x, 40, 300); Fx.ring(a, y, 64, 420); Sound.play('charge'); if (MOVES[k].ult) { shake(14); flash(y, .6); } if (t && t.side === 'foe') return lunge(u, t); pose(u, '_atk'); return wait(300); }
    if (k === 'hivemind' || k === 'onemind') { pose(u, '_atk'); Sound.play('flash'); for (const x of B.aliveF()) Fx.burst(mid(x, .9), ['#ff6a1a', '#ffd25a', '#c8280a'], 34, { up:3, g:-.04, speed:1.6, spread:30 }); Fx.burst(a, ['#ff6a1a', '#ffd25a'], 60, { up:2, speed:4 }); if (k === 'onemind') { shake(16); flash('#ff8a2a', .7); } await wait(420); return void setTimeout(() => pose(u, ''), 600); }
    const st = MOVES[k].a, c = HEROES[u.key].color;
    if (st === 'hit') return lunge(u, t, k === 'race' || k === 'cslash' ? .8 : .34);
    if (st) {
      pose(u, '_atk'); setTimeout(() => pose(u, u.up ? '' : '_ko'), 620); const big = MOVES[k].ult; if (big) { shake(12); flash(c, .5); }
      if (st === 'bolt') { Sound.play('zap'); for (const x of t ? [t] : B.aliveF()) Fx.bolt(a, mid(x), c); return wait(240); }
      if (st === 'sound') { Sound.play(k === 'click' ? 'eye' : 'beam'); for (let i = 0; i < 3; i++) setTimeout(() => Fx.ring(k === 'click' && t ? mid(t) : a, c, k === 'click' ? 40 : 130 + i * 20, 420), i * 90); return wait(320); }
      if (st === 'throw') { Sound.play('slash'); return wait(160); }
      if (st === 'wave') { Sound.play('slash'); Fx.ring(a, c, 200, 480); for (const x of B.aliveF()) Fx.burst(mid(x), c, 14, { up:1 }); return wait(280); }
      Sound.play(k === 'curse' ? 'bite' : 'charge'); for (const x of t ? [t] : k === 'joke' || MOVES[k].target === 'self' ? [u] : B.aliveH()) Fx.ring(mid(x), c, 46, 420); Fx.burst(a, [c, '#fff'], 22, { up:1.4 }); return wait(300);
    }
    if (k === 'hole') { Sound.play('hole'); shake(12); B.aliveF().forEach(f => els[f.id].querySelector('.pic').animate([{ transform:'none' }, { transform:`translate(${(a.x - mid(f).x) * Fx.P * .4}px,${(a.y - mid(f).y) * Fx.P * .4}px) scale(.8) rotate(-14deg)`, offset:.7 }, { transform:'none' }], { duration:900 / speed(), easing:'ease-in' })); await Fx.hole(a, 62, 900 / Math.min(speed(), 3)); return; }
    if (k === 'meltdown') { pose(u, '_atk'); Fx.suck(a, '#5dff74', 70, 90); Sound.play('charge'); await wait(450); flash('#9dffb0', .9); Sound.play('flash'); shake(16); Fx.ring(a, '#5dff74', 190, 600); return void setTimeout(() => pose(u, ''), 900); }
  },
  /* ---------- World 8 ---------- */
  imp:async ({ u }) => { const v = $('#veil'); Sound.play('zap'); if (!calm) v.animate([{ opacity:0 }, { opacity:1, offset:.2 }, { opacity:1, offset:.6 }, { opacity:0 }], { duration:420 }); await wait(260); refresh(); info = S.impSeen ? ['The lights flicker for one frame. Everyone is still here. Count again.', 'Somebody in your team blinks at the wrong time.', 'For a moment there are five of you. Then four. Nobody saw who left.', 'A voice that sounds like one of you says your name. Nobody in the team said it.'][Math.random() * 4 | 0] : '<b>One of your team is not who they say they are.</b> They face the wrong way and flicker, and their name is a bit wrong. Press THAT IS NOT THEM, and tap them.'; if (!S.free) S.impSeen = 1; refresh(); await wait(300); },
  betray:async ({ u, t }) => { info = ''; pop(u, 'IT WAS NOT THEM', 'crit'); Sound.play('demon'); shake(12); Looks.impact(500); const e = els[u.id]; e.classList.add('shownimp'); await wait(500); if (t) await lunge(u, t, .8); e.classList.remove('shownimp'); },
  realone:async ({ u }) => { const e = els[u.id]; Looks.shatter(u); e.classList.remove('imp'); e.querySelector('.pic').animate([{ opacity:0, transform:'translateX(-160px)' }, { opacity:1, transform:'none' }], { duration:480 / speed() }); pop(u, 'The real one is back', 'small'); refresh(); await wait(480); },
  caught:async ({ u }) => { Sound.play('broke'); Looks.impact(420); Looks.cam(u, 1.2, 700); Looks.shatter(u); shake(10); pop(u, 'CAUGHT!', 'crit'); els[u.id].classList.remove('imp'); els[u.id].querySelector('.pic').animate([{ opacity:0, transform:'translateX(-160px)' }, { opacity:1, transform:'none' }], { duration:520 / speed() }); await wait(720); info = `<b>You were right.</b> The real ${nick(u.key)} is back, and the copies are Marked.`; refresh(); },
  wrong:async ({ u }) => { Sound.play('miss'); pop(u, 'It IS me!', 'bad'); info = `It is the real ${nick(u.key)}. They look at you, and they are hurt.`; await wait(600); },
  double:async ({ u }) => { const e = els[u.id], i = e.querySelector('img').cloneNode(); i.className = 'echoimg'; e.querySelector('.idle').append(i); setTimeout(() => i.remove(), 700 / speed()); await wait(140); },
  assist:async ({ k, t }) => { const p = els[t.id], st = $('#stage').getBoundingClientRect(), g = p.getBoundingClientRect(), i = document.createElement('img'), h = Math.min(st.height * .42, 260), x = g.left - st.left + g.width * (.2 + Math.random() * .4), y = st.height - (g.bottom - st.top) + Math.random() * g.height * .3; i.src = pic(k + (hasPose(k) ? '_atk' : '')); i.className = 'helper'; i.style.cssText = `height:${h}px;left:${x}px;bottom:${y}px;--c:${HEROES[k].color}`; const n = document.createElement('b'); n.className = 'helpname'; n.textContent = HEROES[k].name + '!'; n.style.color = HEROES[k].color; $('#stage').append(i, n); document.querySelectorAll('.helpname').forEach(q => q !== n && q.remove()); Sound.play('charge'); i.animate([{ transform:`translate(${-st.width}px,40px) rotate(-14deg)` }, { transform:'translate(-50%,0) rotate(0)', offset:.42, easing:'ease-out' }, { transform:'translate(-50%,0) scale(1.12)', offset:.6 }, { transform:`translate(${-st.width}px,-80px) rotate(-24deg)`, opacity:.5 }], { duration:900 / speed(), fill:'forwards' }); setTimeout(() => { i.remove(); n.remove(); }, 900 / speed()); await wait(370); },
  /* ---------- World 9 ---------- */
  cut:async ({ u }) => { const p = mid(u, .1); Sound.play('slash'); Looks.impact(420); Looks.cam(u, 1.16, 900); Fx.slash({ ...p, y:p.y - p.h * .3 }, '#fff', 1); pop(u, 'SNIP', 'crit'); await wait(620); },
  freed:async ({ u }) => { const e = els[u.id]; Sound.play('win'); Fx.burst(mid(u), ['#ffe28a', '#fff', '#8affc0'], 60, { up:2, g:-.03 }); pop(u, 'THEY LIVE', 'heal'); e.classList.add('gone', 'free'); e.querySelector('.pic').animate([{ transform:'none', opacity:1 }, { transform:'translateY(-14px)', opacity:1, offset:.4 }, { transform:'translate(260px,0)', opacity:0 }], { duration:1000 / speed(), fill:'forwards' }); info = ['<b>Somebody opens their eyes.</b> "...Is it Monday?"', '<b>One more goes home.</b>', '<b>"I have a granddaughter,"</b> says somebody, very surprised.', '<b>They do not know who they are.</b> But they know that it was you.'][Math.random() * 4 | 0]; await wait(950); e.remove(); delete els[u.id]; place(); refresh(); },
  called:async ({ u, t }) => { Sound.play('hole'); info = `<b>The Mother calls ${nick(u.key)}.</b> Next time, heal them before the third mushroom.`; refresh(); pop(u, 'COME HOME', 'crit'); els[u.id].classList.add('mothers'); await wait(700); if (t) await lunge(u, t, .7); els[u.id].classList.remove('mothers'); refresh(); },
  leaves:async ({ u, say }) => { const e = els[u.id]; Sound.music(null); refresh(); shake(16); flash('#fff', .8); e.querySelector('img').src = 'img/mothermushroom_ko.webp'; Looks.shatter(u); await wait(700); await banner('The shell is empty', '', 1300); const c = document.createElement('img'); c.id = 'runner'; c.src = 'img/cap.webp'; const g = e.getBoundingClientRect(), st = $('#stage').getBoundingClientRect(); c.style.left = g.left - st.left + g.width / 2 + 'px'; c.style.bottom = st.bottom - g.bottom + 6 + 'px'; $('#stage').append(c); info = 'Something very small climbs out. It looks at all of you. One after the other.'; refresh(); Sound.play('eye'); await wait(1900); info = '<b>' + say + '</b>'; },
  wear:async ({ u, h }) => { const c = $('#runner'), a = els[h.id].getBoundingClientRect(), st = $('#stage').getBoundingClientRect(); if (c) { const x = parseFloat(c.style.left), y = parseFloat(c.style.bottom); c.animate([{ transform:'none' }, { transform:`translate(${(a.left - st.left + a.width / 2 - x) * .5}px,${-st.height * .5}px) rotate(400deg)`, offset:.5 }, { transform:`translate(${a.left - st.left + a.width / 2 - x}px,${-(st.bottom - a.top - y) + 20}px) rotate(720deg)` }], { duration:900 / speed(), easing:'ease-in-out', fill:'forwards' }); Sound.play('charge'); await wait(900); c.remove(); } Sound.play('demon'); Looks.impact(600); shake(20); flash('#ffb04a', .9); els[h.id].classList.add('worn'); const e = els[u.id]; e.querySelector('img').src = pic(h.key); e.classList.add('wearing'); const m = document.createElement('img'); m.className = 'capon'; m.src = 'img/cap_big.webp'; e.querySelector('.idle').append(m); $('#bossbar').dataset.k = ''; refresh(); Sound.music('shell'); await banner(u.name, 'red', 1500); refresh(); },
  unworn:async ({ u }) => { const e = els[u.id]; e.classList.remove('worn', 'down', 'nopose'); pose(u, ''); Sound.play('heal'); Fx.burst(mid(u), ['#ffe28a', '#fff'], 50, { up:2, g:-.03 }); pop(u, 'Back again', 'heal'); refresh(); await wait(700); },
  notover:async ({ u, say }) => crashScene(u, say),
  refresh:async () => refresh(),
  stunhit:async ({ u }) => { Sound.play('broke'); Fx.ring(mid(u), '#fff', 34); pop(u, 'Loses its turn', 'small'); refresh(); await wait(260); },
  /* World 7: Serpentine */
  nod:async ({ u }) => { info = '<b>Serpentine is nodding off.</b> Waking Dream, Drop of Sand or a healing move from a friend wakes her.'; sayOver(u, SERP_NOD[Math.random() * SERP_NOD.length | 0]); refresh(); await wait(500); },
  asleep:async ({ u }) => { Sound.play('hole'); els[u.id].classList.add('snooze'); setTimeout(() => els[u.id]?.classList.remove('snooze'), 2600 / speed()); pop(u, 'Asleep', 'bad'); info = `<b>${SERP_SLEEP[Math.random() * SERP_SLEEP.length | 0]}</b> She dreams 2 Sand.`; refresh(); await wait(800); },
  awake:async ({ u, was }) => { refresh(); if (was >= B.dzMax - 1) { sayOver(u, SERP_WAKE[Math.random() * SERP_WAKE.length | 0]); await wait(260); } },
  misfire:async ({ u }) => { pop(u, 'The Eye pulls', 'small bad'); await wait(160); },
  leave:async ({ u }) => { Sound.play('miss'); pop(u, 'Bye!', 'small'); els[u.id].classList.add('gone'); els[u.id].querySelector('.pic').animate([{ transform:'none', opacity:1 }, { transform:'translateX(180px)', opacity:0 }], { duration:600 / speed(), fill:'forwards' }); await wait(600); },
  safe:async ({ u, cancel, forgot, paint, ball, dbl, par }) => { Sound.play('miss'); Fx.ring(mid(u), cancel ? '#5a9aff' : paint ? '#ff7ac8' : '#dfffe8', 40); pop(u, cancel ? 'Cancelled' : forgot ? 'Forgot why' : paint ? 'Painted out' : ball ? 'Missed' : par ? 'PARRY' : dbl ? 'Wrong one!' : 'Safe', 'small heal'); refresh(); await wait(260); },
  rise:async ({ u }) => { Sound.play('heal'); els[u.id].classList.remove('down', 'nopose'); pose(u, ''); Fx.burst(mid(u), ['#ffe9a0', '#fff', '#ff8ab0'], 40, { up:2, g:-.03 }); pop(u, 'Back again', 'heal small'); refresh(); await wait(420); },
  tea:async () => { Sound.play('heal'); pop(B.aliveH()[0], 'Tea!', 'small heal'); await wait(200); },
  sleepy:async ({ u }) => { Sound.play('eye'); pop(u, 'Too comfortable', 'bad small'); refresh(); await wait(420); },
  joke:async ({ u, t }) => { Sound.play('tap'); pop(u, t, 'small'); await wait(520); },
  crash:async ({ u }) => { Sound.play('big'); shake(7); pop(u, 'Crash!', 'bad'); refresh(); await wait(320); },
  again:async ({ u }) => { Sound.play('charge'); pop(u, 'Once more!', 'small heal'); refresh(); await wait(260); },
  pet:async () => { const e = els.pet; if (e) { e.querySelector('.pic').animate([{ transform:'none' }, { transform:'translate(60px,-20px) scale(1.15)', offset:.4 }, { transform:'none' }], { duration:420 / speed() }); await wait(180); } },
  moved:async () => { await wait(180); acting = null; refresh(); },
  hit:async ({ a, t, d, ty, block, marked, flat, fx, quick, i, swallow }) => {
    const e = els[t.id], p = mid(t), c = (fx === 'slash' && HEROES[a.key]?.color) || COL[fx] || '#fff'; if (fx === 'demon' && els[a.id]) { Sound.play('demon'); await Fx.demon(mid(a, .4), p, i); }
    if (fx === 'slash' || fx === 'claw') { Fx.slash(p, c); Sound.play('slash'); } if (fx === 'blade') { Fx.slash(p, '#fff', 1); Sound.play('slash'); } if (flat && els[a.id]) { Sound.play('bite'); Fx.jaws(p); await Fx.snake(mid(a), p, 6); } else if (fx === 'shield') { Sound.play('slash'); Fx.disc(els[a.id] && !quick ? mid(a) : { x:p.x - 60 + Math.random() * 120, y:p.y - 30 }, p); await wait(110); } else if (fx === 'sin') { Fx.slash(p, c, 2); Sound.play('slash'); } else if (fx === 'leaf') { Fx.burst(p, { Spring:'#8ad06a', Summer:'#ffb03a', Autumn:'#d8703a', Winter:'#bfeaff' }[B.season()], 22, { speed:3 }); Sound.play('slash'); } else if (fx === 'sound') { Fx.ring(p, c, 44, 260); Sound.play('zap'); } else if (fx === 'bite') { Sound.play('bite'); await Fx.jaws(p); } if (fx === 'zap') { Sound.play('zap'); if (!quick) Fx.bolt(mid(a), p, c); }
    const big = d >= t.max * .22; if (big && !quick) { Looks.impact(); Looks.cam(t, 1.08, 340); } Sound.play(big ? 'big' : 'hit'); Fx.burst(p, [c, '#fff'], big ? 26 : 12, { speed:big ? 3.2 : 2.2 }); if (big) { Fx.ring(p, c, 46); shake(t.side === 'hero' || fight?.boss ? 9 : 6); }
    if (marked) Fx.ring(p, '#ff5a5a', 34); e.classList.add('hurt'); setTimeout(() => e.classList.remove('hurt'), 90);
    e.querySelector('.pic').animate([{ transform:'none' }, { transform:`translate(${t.side === 'foe' ? 12 : -12}px,0) rotate(${t.side === 'foe' ? 5 : -5}deg)` }, { transform:'none' }], { duration:220 });
    if (block) { pop(t, `Armor -${block}`, 'small'); Fx.ring(p, '#ff6a4a', 24); } if (d) pop(t, d, marked || big ? 'crit' : ''); if (ty > 1 && !quick) setTimeout(() => pop(t, 'Strong!', 'small heal'), 90); if (ty < 1 && !quick) setTimeout(() => pop(t, 'Weak', 'small bad'), 90); refresh(); await wait(quick ? 70 : big ? 330 : 210);
  },
  swallow:async ({ u, a }) => { Fx.suck(mid(u, .4), '#7aa2ff', 24, 40); Fx.hole(mid(u, .4), 20, 420); if (els[a.id]) Fx.beam(mid(a), mid(u, .4), '#5a4fd8', 2, 300); pop(u, 'Swallowed', 'small'); await wait(200); },
  miss:async ({ u }) => { Sound.play('miss'); Fx.eyeopen(mid(u), 420); els[u.id].querySelector('.pic').animate([{ transform:'none' }, { transform:'translateX(-34px) skewX(8deg)', opacity:.5 }, { transform:'none' }], { duration:380 }); pop(u, 'Miss', 'small heal'); await wait(300); },
  broke:async ({ u }) => { Sound.play('broke'); Fx.burst(mid(u), ['#fff', '#ff5a5a', '#ffe25a'], 40, { speed:4 }); Fx.ring(mid(u), '#fff', 70); shake(10); flash('#fff', .35); refresh(); if (u.boss && BOSS_SAY[u.key]?.broke) sayOver(u, BOSS_SAY[u.key].broke); await banner('Broken!', 'red', 620); },
  stunned:async ({ u }) => { pop(u, 'Loses its turn', 'small'); await wait(420); },
  lose:async ({ u, d, why }) => { Fx.burst(mid(u), why === 'rad' ? '#5dff74' : why === 'spore' ? '#c6b0ff' : why === 'curse' || why === 'tie' || why === 'doll' ? '#ff4a5a' : why === 'demon' ? '#f2ee3c' : '#cfe9ff', 9, { up:1 }); pop(u, d, 'small bad'); refresh(); await wait(110); },
  leak:async ({ u }) => { const p = mid(u); Sound.play('charge'); Fx.ring(p, '#5dff74', 150, 500); Fx.burst(p, '#5dff74', 30, { speed:4, g:0 }); pop(u, 'Leaking', 'small heal'); await wait(260); },
  charge:async ({ u }) => { Fx.suck(mid(u), '#5dff74', 18); pop(u, '+15 Rad', 'small heal'); refresh(); await wait(160); },
  heal:async ({ u, d, quick }) => { if (!d) return; Sound.play('heal'); Fx.burst(mid(u, .8), ['#7dffa0', '#fff'], 14, { up:1.6, g:-.03, speed:1.2, spread:26 }); pop(u, '+' + d, 'heal'); refresh(); await wait(quick ? 80 : 240); },
  eat:async ({ u, t }) => { const m = mid(u, .3), p = mid(t); Sound.play('hole'); Fx.hole(m, 26, 760); els[t.id].classList.add('gone'); const an = els[t.id].querySelector('.pic').animate([{ transform:'none' }, { transform:`translate(${(m.x - p.x) * Fx.P * .55}px,${(m.y - p.y) * Fx.P * .55 - 30}px) scale(.55) rotate(-200deg)`, offset:.6 }, { transform:`translate(${(m.x - p.x) * Fx.P}px,${(m.y - p.y) * Fx.P}px) scale(0) rotate(-520deg)` }], { duration:700 / speed(), easing:'ease-in', fill:'forwards' }); await wait(720); Sound.play('bite'); shake(6); pop(u, 'Eaten', 'crit'); },
  fall:async ({ u, how }) => {
    const e = els[u.id]; refresh();
    if (u.side === 'hero') { Sound.play('down'); shake(12); flash('#e0364a', .5); if (hasPose(u.key)) pose(u, '_ko'); e.classList.add('down'); if (!hasPose(u.key)) e.classList.add('nopose'); pop(u, 'Down', 'bad'); await wait(620);  return; }
    if (u.boss && BOSS_SAY[u.wears ? 'mother' : u.key]?.lose && !Q.has('fast')) { sayOver(u, BOSS_SAY[u.wears ? 'mother' : u.key].lose, 1500); Sound.music(null); await wait(1300); }
    e.classList.add('gone'); if (how !== 'eaten' && how !== 'left') { Looks.shatter(u); if (u.boss) { Looks.impact(500); Looks.cam(u, 1.18, 900); } } if (how !== 'eaten' && how !== 'left') { Sound.play(u.boss ? 'flash' : 'big'); Fx.burst(mid(u), ['#fff', '#ffb04a', '#2a1a2f'], u.boss ? 110 : 36, { speed:u.boss ? 6 : 3.4, life:u.boss ? 60 : 32 }); if (u.boss) { shake(20); flash('#fff', .55); }
      e.querySelector('.pic').animate([{ filter:'brightness(4) saturate(0)', transform:'none' }, { filter:'brightness(1)', opacity:0, transform:'translateY(16px) scale(1.15,.4)' }], { duration:u.boss ? 1100 : 380, fill:'forwards' }); await wait(u.boss ? 1150 : 330); }
    e.remove(); delete els[u.id]; place();
  },
  burst:async ({ u }) => { banner('It bursts', '', 10); Sound.play('flash'); shake(10); await wait(200); },
  painted:async ({ u, n }) => { Sound.play('charge'); for (const h of B.aliveH()) Fx.burst(mid(h), ['#ff5a7a', '#5a9aff', '#5ad06a', '#17110f'], 10, { up:1 }); pop(u, `${n} hits painted out`, 'small heal'); await wait(300); },
  mask:async ({ u, on }) => { pose(u, ''); if (on) { Sound.play('demon'); shake(10); flash('#ff5a9a', .4); Fx.ring(mid(u), '#ff5a9a', 90, 480); pop(u, 'MASK OFF', 'crit'); } else pop(u, 'Mask on', 'small'); refresh(); await wait(420); },
  unsmile:async ({ u }) => { const e = els[u.id]; Sound.play('broke'); Fx.burst(mid(u, .3), ['#fff', '#ffe28a'], 16); pop(u, 'Smile gone', 'small'); e.classList.add('shown'); setTimeout(() => e.classList.remove('shown'), 400); },
  land:async ({ u, t }) => { pose(u, '_atk'); Sound.play('down'); pop(t, 'From above!', 'small'); await wait(300); },
  regrow:async ({ u, spare, toon, saved }) => { if (saved) { Sound.play('heal'); Looks.shatter(u); pop(u, 'Save loaded', 'heal'); refresh(); return wait(600); } if (toon) { Sound.play('miss'); els[u.id].querySelector('.pic').animate([{ transform:'none' }, { transform:'scale(1.5,.12)', offset:.2 }, { transform:'scale(1.5,.12)', offset:.7 }, { transform:'scale(.8,1.25)', offset:.85 }, { transform:'none' }], { duration:900 / speed() }); pop(u, 'Only flat!', 'heal small'); refresh(); return wait(900); } if (spare) { Sound.play('heal'); pop(u, 'Not today', 'heal small'); refresh(); return wait(500); } Sound.play('eye'); flash('#3fdcea', .4); Fx.eyering(mid(u), 14); pop(u, 'Eyes grow back', 'heal small'); refresh(); await wait(700); },
  half:async ({ u, say }) => {
    if (u.key === 'openeye') {   /* Dreamland breaks: first the music stops, then the light goes out, and then it looks at you */
      refresh(); Sound.music(null); info = say; $('#tip').textContent = 'The birds have stopped.'; await wait(900); $('#veil').getAnimations().forEach(a => a.cancel()); const v = $('#veil').animate([{ opacity:0 }, { opacity:1 }], { duration:700 / speed(), fill:'forwards' }); Sound.play('hole'); await wait(1500);
      const img = els[u.id].querySelector('img'); img.src = pic('openeye_2'); Rooms.on(null, 'nightmare'); $('#tip').textContent = say; Sound.play('flash'); v.cancel(); $('#veil').animate([{ opacity:1 }, { opacity:0 }], { duration:1100 / speed() }); shake(20); els[u.id].querySelector('.pic').animate([{ transform:'scale(1.5)' }, { transform:'none' }], { duration:900 / speed(), easing:'ease-out' }); Sound.music('eye'); refresh(); return banner('You never left', 'red', 1700);
    } if (u.key === 'mother') { const e = els[u.id]; e.querySelector('img').src = pic('mother_2'); e.classList.add('grown'); u.grown = 1; Rooms.on(null, 'blaze'); Fx.burst(mid(u), ['#ff6a1a', '#ffd25a', '#c8280a'], 130, { speed:6, up:2, life:70 }); place(); const n = Math.min(24, B.run.saved || 0); if (n) { info = `<b>${n} people you saved pull at her threads.</b> She loses ${n}% of her health.`; } } if (u.key === 'amalgam') els[u.id].querySelector('img').src = pic('amalgam_2'); if (u.alt) els[u.id].classList.add('open'); Sound.play('flash'); shake(18); flash('#e0364a', .9); refresh(); if (u.key !== 'mother' || !B.run.saved) info = say; $('#tip').textContent = say; els[u.id].querySelector('.pic').animate([{ transform:'none' }, { transform:'scale(1.25)' }, { transform:'none' }], { duration:700 }); await banner(u.key === 'mother' ? 'The shell opens' : u.key === 'amalgam' ? 'It opens' : u.alt ? 'It stops pretending' : u.name + ' is furious', 'red', 1200); },
  foeMove:async ({ u, m, t }) => { const l = els[u.id]; if (!l) return; if (m.face) { const i = document.createElement('img'); i.className = 'facemask'; i.src = pic(m.face + (hasPose(m.face) ? '_atk' : '')); l.querySelector('.pic').append(i); Sound.play('demon'); Looks.impact(420); setTimeout(() => i.remove(), 1100 / speed()); await wait(520); } const p = B.aliveH().find(h => h.s.pull), T = p || t || B.aliveH()[0]; pop(u, m.n, 'small'); if (m.hit && ['claw', 'bash'].includes(m.fx)) await lunge(u, T, .5); else { await lunge(u, null); if (m.fx === 'eye') { await Fx.eyeshot(mid(u), mid(T)); } else if (m.fx === 'rad' || m.fx === 'burst' || m.fx === 'spore') { Fx.ring(mid(u), COL[m.fx], 120, 420); Fx.burst(mid(u), COL[m.fx], 34, { speed:4, g:.02 }); Sound.play('zap'); } } if (m.wait) await wait(260); },
  call:async ({ u }) => { unit(u); place(); els[u.id].querySelector('.pic').animate([{ transform:'translateY(-200px)', opacity:0 }, { transform:'none', opacity:1 }], { duration:300, easing:'ease-in' }); Sound.play('warn'); refresh(); await wait(420); },
  breakout:async ({ u }) => { Sound.play('ult'); shake(14); Fx.burst(mid(u), ['#f2ee3c', '#0c0a10'], 50, { speed:4 }); await banner('Nobody is steering', 'red', 900); },
  over:async ({ how }) => { app.classList.remove('foeTurn'); refresh(); Sound.play(how === 'win' ? 'win' : 'down'); await banner(how === 'win' ? 'Clear' : 'Contained', how === 'win' ? '' : 'red', 1000); }
};

/* the Amalgam is at zero. Everything looks finished. It is not. Then everybody comes. */
async function crashScene(u, say) {
  const e = els[u.id], quickly = Q.has('fast'); refresh(); Sound.music(null); info = ''; $('#tip').textContent = '';
  await banner('Clear', '', 900); $('#banner').innerHTML = ''; app.classList.add('frozen'); await wait(900);
  const w = document.createElement('div'); w.id = 'crash'; w.innerHTML = '<div class="win"><header>The Amalgam<i>x</i></header><p><b>The Amalgam is not responding.</b><br>If you close it, everybody inside will be lost.</p><div class="cbar"><i></i></div><div><button data-a="wait">Wait for them</button><button data-a="close">Close it</button></div></div>'; $('#stage').append(w); Sound.play('warn');
  await new Promise(ok => { let n = 0; w.onclick = b => { const a = b.target.dataset?.a; Sound.wake(); if (a === 'close' && !n++) { Sound.play('miss'); w.querySelector('p').innerHTML = '<b>We do not kill what we can keep.</b><br>You wrote that. Remember?'; b.target.textContent = '...'; b.target.disabled = true; } else if (a) ok(); }; setTimeout(ok, quickly ? 500 : 9000); });
  w.remove(); app.classList.remove('frozen'); if (B?.foes?.includes(u) !== true) return; Sound.play('flash'); flash('#fff', 1); shake(20); e.querySelector('img').src = pic('amalgam_3'); e.classList.add('last'); refresh(); await banner('IT GETS UP', 'red', 1100);
  /* everybody you met runs in */
  Sound.music('everyone'); const l = (B.run.friends || ORDER).filter(k => !fxParts(k)), p = document.createElement('div'); p.id = 'parade'; p.innerHTML = l.map((k, i) => `<img src="${pic(k)}" alt="" style="--i:${i};--n:${l.length};--y:${(i * 7) % 3}">`).join(''); $('#stage').append(p); $('#banner').innerHTML = '<span class="on gold"></span>'; $('#banner span').textContent = l.length > 12 ? 'EVERYONE IS HERE' : 'YOUR FRIENDS ARE HERE'; await wait(2600); p.remove(); info = '<b>' + say + '</b>'; refresh();
}

/* ---------- a fight, from start to end ---------- */
/* World 8: who can be copied. Your team first, then everybody else you know. */
const altsNow = f => setAlts([...souls(), ...roster().filter(k => !fxParts(k)), ...START], f);

async function startFight(st) {
  fight = st; mode('battle'); $('#crash')?.remove(); $('#runner')?.remove(); $('#parade')?.remove(); app.classList.remove('dark', 'foeTurn', 'frozen'); $('#units').innerHTML = ''; els = {}; sel = aim = acting = mate = null; info = ''; busy = true; $('#cards').dataset.n = '';
  Rooms.on(null, st.bg || FLOOR_BG[st.floor]); $('#water').style.height = 0; app.classList.toggle('hivew', st.floor >= HIVE); Sound.music(st.floor >= HIVE ? (st.fight.includes('mother') ? 'mother' : st.fight.includes('fairyring') ? 'ring' : st.boss || st.hard ? 'mother' : st.floor > 48 ? 'hive' : 'trail') : st.floor >= ECHO ? (st.fight.includes('amalgam') ? 'amalgam' : st.boss || st.hard ? 'copy' : 'glitch') : st.boss ? (st.floor >= STUDY ? (st.fight.includes('openeye') ? 'eye' : 'elder') : st.floor >= SMILE ? (st.fight.includes('shepherd') ? 'fal' : 'flock') : st.floor >= ORDERS ? (st.fight.includes('fal125') ? 'fal' : 'king') : st.floor >= HAVEN ? 'host' : st.floor >= LIGHT ? 'gate' : st.floor >= WET ? 'king' : 'boss') : st.floor >= STUDY ? 'cult' : st.floor >= SMILE ? 'hollow' : st.floor >= ORDERS ? 'order' : st.floor >= HAVEN ? 'haven' : st.floor >= LIGHT ? 'night' : st.floor >= WET ? 'sewer' : st.floor > 2 ? 'deep' : 'fight');
  S.run.diff = st.diff || S.set.diff; S.run.perk = !st.rush && (st.floor || st.free) ? perk() : {}; S.run.friends = [...roster().filter(k => !fxParts(k)), ...fused()]; S.run.bonds = bondsFor(st.party || team(), st); S.run.build = st.party && !st.rush ? '' : buildOf(four()); const run = JSON.parse(JSON.stringify(S.run)), b = B = new Battle({ party:st.party || team(), foes:st.fight, floor:st.floor, run, view:async (w, i, bt) => { if (B !== bt || !show[w]) return; try { await show[w](i); } catch (e) { if ((Q.has('test') || window.TESTING)) throw e; console.error('effect ' + w, e); } } });
  top_(); [...b.heroes, ...b.foes].forEach(unit); if (run.perk?.pet) petUnit(run.perk.pet); place(); await b.start(); if (B !== b) return; busy = false; nextHero(); refresh();
}
function top_() { glitchy(); const l = fight.map || fight.free ? [] : STEPS.filter(s => (s.fight || s.fork) && s.floor === fight.floor && (!s.floor || s.boss)); if (fight.rush) { $('#where').textContent = `Boss ${S.rush.i + 1} of ${rushOf().l.length}`; $('#dots').innerHTML = ''; return; } $('#where').innerHTML = (fight.free ? 'Freeplay' : FLOOR_NAMES[fight.floor]) + (B?.build ? `<small class="bld" title="${BUILDS[B.build].d}">${BUILDS[B.build].n}</small>` : ''); $('#dots').innerHTML = l.map(s => `<i class="${s.boss ? 'b ' : ''}${STEPS.indexOf(s) === S.step ? 'now' : STEPS.indexOf(s) < S.step ? 'on' : ''}"></i>`).join(''); }
function water() { const n = !B || B.floor < WET || B.floor >= LIGHT ? 0 : B.flood ? 32 : (B.round % 3) * 9 + 3, w = $('#water'); w.style.height = n + '%'; w.classList.toggle('high', n > 25); }
function done(how) {
  if (fight.rush) return rushDone(how); if (fight.free) return freeDone(how);
  if (how === 'lose') { S.run.help = Math.min(4, (S.run.help || 0) + 1); save(); return lost(); }
  return won();
}
function lost() {
  /* the waiting room */
  const wl = WAIT_SAY.filter(([k]) => heroMet(k)), [wk, wt] = wl[Math.random() * wl.length | 0] || WAIT_SAY[9]; mode('fork'); Rooms.on(null, 'waiting');
  sheet(`<div class="waitr" style="--c:${HEROES[wk].color}"><img src="${pic(wk)}" alt=""><p><b>${nick(wk)}</b>${wt}</p></div><h2>${Dread.lost() || 'Contained'}</h2><p>${Dread.lost() ? 'You wake up at the start of this room. Somebody has tucked you in. Serpentine is shaking you by the shoulder.' : 'The doors close again. But Radiant already knows how to open them.'}</p><p>You keep all your pages, and everyone starts again with full health. <b>You learned how they fight: enemies now hit ${S.run.help * 10}% softer here.</b></p>${B.breach >= 100 ? '<p>Tip: your Breach bar was full. Use the big move before it gets dangerous.</p>' : ''}<button class="btn main" id="again">Try again</button>${!fight.party && !lockOn() && roster().length > 5 ? '<button class="btn alt" id="ideas">Recommended teams</button>' : ''}${S.set.diff !== 'easy' ? '<button class="btn alt" id="easier">Try again on Easy</button>' : ''}${!fight.party && roster().length > 4 ? '<button class="btn alt" id="swap">Change the team</button>' : ''}${fight.floor ? '<button class="btn alt" id="way">Walk back</button>' : ''}<button class="btn alt" id="out">Leave</button>`, { again:() => { S.run.hp = {}; save(); startFight(fight); }, easier:() => { S.run.hp = {}; S.set.diff = 'easy'; save(); startFight(fight); }, ideas:() => ideasSheet(() => { S.run.hp = {}; save(); startFight(fight); }, lost), swap:() => teamSheet('Change the team', '', () => { S.run.hp = {}; save(); startFight(fight); }), way:() => { S.run.hp = {}; if (fight.boss) S.step = floorSteps(fight.floor).first; save(); play(); }, out:home });
}
function won() {
  growBonds(B); countGoals(B); if (fight.boss && !S.free) { const F = S.fresh?.f === fight.floor ? S.fresh.l : []; if (souls().some(k => F.includes(k))) S.extra = 1; S.used = S.used || {}; for (const k of souls()) S.used[k] = (S.used[k] || 0) + 1; const p = allPairs(team()).find(q => MOMENTS[q] && fight.fight.includes(MOMENTS[q].boss) && !(S.moments || []).includes(q)); if (p) S.moment = p; }
  S.run = B.run; for (const k of ORDER) if (S.run.hp[k] != null) { const m = Battle.maxHp(k, S.run); S.run.hp[k] = Math.round(Math.min(m, S.run.hp[k] + m * (fight.rest ? .8 : S.run.pages.includes('t4') ? .5 : .3))); }
  if (fight.map) S.map.done.push(fight.map); else { S.step++; if (fight.boss) S.map = null; } S.owed = fight.floor > 0 ? fight.pages ?? 1 : 0; S.last = fight.fight.filter(k => !FOES[k].boss && !FOES[k].alt); if (fight.hard || (fight.boss && !lastOfWorld(fight.floor))) S.gift = 1; S.gold = fight.boss ? 1 : 0; S.offer = S.owed ? offer() : null; save(); play();
}
const offer = (not = []) => offerPages(S.run, souls(), { gold:S.gold > 0, n:S.gold > 0 && S.extra ? 4 : 3, bonds:allPairs(team()).some(bonded), fusion:team().some(fxParts), not });
/* one page as a card */
const levelDots = i => i.lv && i.max < 99 ? `<span class="dots">${Array.from({ length:i.max }, (_, n) => `<i class="${n < i.lv ? 'on' : ''}"></i>`).join('')}</span>` : '';
function pageCard(id) {
  const i = pageInfo(id, S.run), kind = { m:'mv', M:'gold', q:'gold', g:'gold', t:'all', p:'own' }[i.kind], face = i.who ? `<img src="${pic(i.who + (hasPose(i.who) && i.kind !== 'p' ? '_atk' : ''))}" alt="">` : `<img class="pic12" src="${Icons(i.icon)}" alt="">`;
  return `<button class="page2 ${kind}" data-p="${id}" style="--c:${i.who ? HEROES[i.who].color : kind === 'gold' ? '#ffc83a' : '#6a7ab8'}"><span class="pf2">${face}</span><small>${i.who ? nick(i.who) + '. ' : ''}${i.tag === (i.who && HEROES[i.who].name) ? 'Special page' : i.tag}</small><b>${i.n}</b>${levelDots(i)}<span class="dd">${i.d}</span></button>`;
}
function pages() {
  const l = S.offer = (S.offer && !S.offer.some(p => /^z/.test(p))) ? S.offer : offer(), gold = S.gold > 0; save();
  sheet(`<h2>${gold ? 'A golden page' : 'A page from the notebook'}</h2><p>${gold ? 'Somebody left this one behind for you. Golden pages are strong, and you only find them after a boss.' : 'Radiant wrote everything down. Choose one page. Its help stays with you until the end.'}${+S.owed > 1 ? ` <b>${S.owed} to choose.</b>` : ''}</p><div class="pages2${l.length > 3 ? ' p4' : ''}">${l.map(pageCard).join('')}</div><button class="btn alt" id="turn" ${S.turned ? 'disabled' : ''}>${S.turned ? 'You already turned the page' : 'Turn the page: show me three others'}</button>`, { turn:() => { S.turned = 1; S.offer = offer(l); Sound.play('page'); save(); pages(); } }, 1);
  $('#paper').classList.toggle('goldp', gold); $('#paper').querySelectorAll('[data-p]').forEach(b => b.onclick = () => { Sound.wake(); Sound.play(gold ? 'win' : 'page'); takePage(S.run, b.dataset.p, ORDER); S.owed = +S.owed - 1; S.turned = 0; if (S.gold > 0) { S.gold--; S.extra = 0; } if (S.owed <= 0) S.gold = 0; S.offer = S.owed > 0 ? offer() : null; closeSheet(); save(); play(); });
}
/* a save from before R16: the pages ran out after World 2. Give back what was missed: most of it at once, the golden ones to choose by hand. */
function missedPages(run, floor, who) {
  run.v2 = 1; run.up = run.up || {}; const had = run.pages.length + (run.pow || 0) + (run.care || 0), n = Math.max(0, Math.round((floor - 1) * 4 - had)); for (let i = 0; i < n; i++) takePage(run, offerPages(run, who)[Math.random() * 3 | 0], ORDER); return { n, gold:Math.max(0, Math.min(8, floor - 1)) };
}
const floorAt = n => STEPS[n]?.floor || STEPS.slice(n).find(x => x.floor)?.floor || STEPS.slice(0, n + 1).reverse().find(x => x.floor)?.floor || 1;
function catchPages() {
  if (!S.run || S.run.v2) return false; const f = floorAt(S.step), m = missedPages(S.run, f, souls()); if (f < 2) { save(); return false; } S.owed = (+S.owed || 0) + m.gold; S.gold = m.gold; S.offer = null; save();
  mode('fork'); B = null; sheet(`<h2>The missing pages</h2><p>Radiant found a whole box of lost pages. There was a mistake in the game: after World 2, there was nothing good left to find. <b>That is repaired, and you get back what you missed.</b></p><ul class="got one"><li><b>${m.n} pages</b> are yours at once. Moves are stronger, and everybody got something. You can see all of it in the menu.</li><li><b>${m.gold} golden pages</b> you may choose yourself, right now.</li></ul><p>The enemies grow along with you from now on, so fights stay exciting.</p><button class="btn main" id="ok">Show me</button>`, { ok:play }); return true;
}

/* ---------- story scenes ---------- */
let sceneNo = 0;
async function scene(st) {
  const me = ++sceneNo; B = null; if (st.cast?.some(k => FOES[k]?.alt)) { altsNow(floorAt(S.step)); for (const k of ALT_SLOTS) NAMES[k] = FOES[k].name.replace(/^.*: /, ''); } mode('story'); glitchy(); app.classList.remove('dark'); Rooms.on(null, st.bg); Sound.music('story'); const c = $('#chapter'); c.className = ''; c.textContent = st.chapter || ''; if (st.chapter) { void c.offsetWidth; c.className = 'go'; }
  let cast = [], skip = false, tap = null; const box = $('#box'), who = $('#who'), text = $('#text');
  const stand = l => { cast = l; $('#cast').className = 'n' + l.length; $('#cast').innerHTML = l.map(k => `<div data-k="${k}" style="--s:${k === 'fuja' ? .8 : k.endsWith('_h') ? .84 : FOES[k]?.boss ? 1.15 : 1}"><img src="${pic(k)}" alt="${NAMES[k]}"></div>`).join(''); };
  stand(st.cast || []); $('#skip').onclick = () => { skip = true; tap && tap(); }; box.onclick = () => { Sound.wake(); tap && tap(); };
  for (const ln of st.lines) {
    if (skip || me !== sceneNo) break; if (ln.cast) { stand(ln.cast); continue; }
    const say = Array.isArray(ln), k = say ? ln[0] : null; let s = say ? ln[1] : ln; const tags = []; s = s.replace(/\{(\w+)\}/g, (_, x) => (tags.push(x), ''));
    who.textContent = say ? NAMES[k] : ''; box.className = say ? '' : 'tell'; box.style.setProperty('--c', k && colorOf(k) || '#ead9b5'); $('#more').className = ''; $('#cast').classList.toggle('all', !cast.includes(k)); $('#cast').querySelectorAll('div').forEach(d => d.classList.toggle('on', d.dataset.k === k));
    if (tags.includes('shake')) { shake(12); Sound.play('big'); }
    let full = false; tap = () => { full = true; }; const pitch = { fuja:110, radiant:210, eyianix:330, bearer:80, warden:70, kennel:130, matron:380, choir:260, foreman:95, snavo:240, stranger:240, sna:150, ratking:420, sludgemother:120, eelqueen:340, mothermold:300, drownedking:60, greeter:260, cook:120, nightnurse:310, gardener:160, thehost:180, recoverychief:110, protozero:60, announcer:280, accountant:230, fal125:200, serpentine:270, deaconhale:140, marigold:290, hallwalker:70, thedreamer:240, shepherd:130, welcomer:300, eldersill:110, hallwaything:60, thirdsleeper:320, eldermarrow:170, reflection:380, thetongue:85, eldercandle:210, theschism:145, openeye:50, mothermushroom:62, stag:92, fairyring:340, specimen:70, rootchoir:150, amalgam:44, altb1:190, altb2:215, altb3:205, altb4:200, ghost:300, seam:280, houndmaster:140, sharded:460, warden2:64, foreman2:120, gatekeeper:88, fuja_h:170, radiant_h:230 }[k] || 190;
    for (let i = 1; i <= s.length && !full && !skip; i += 1) { text.textContent = s.slice(0, i); if (say && i % 3 === 0 && s[i] !== ' ') Sound.play('talk', pitch * (.92 + Math.random() * .16)); await wait('.!?'.includes(s[i - 1]) ? 170 : s[i - 1] === ',' ? 80 : 21); }
    text.textContent = s; if (tags.includes('flash')) { flash('#fff', 1); shake(14); Sound.play('flash'); } if (tags.includes('dark')) app.classList.add('dark');
    if (skip) break; $('#more').className = 'on'; await new Promise(r => { tap = r; if (Q.has('fast')) setTimeout(r, 5); }); Sound.play('tap');
  }
  tap = null; if (me !== sceneNo) return; S.step++; save(); play();
}

/* ---------- moving through the game ---------- */
function play() {
  closeSheet(); const st = STEPS[S.step]; if (catchPages()) return; if (S.owed) { mode('story'); B = null; $('#cast').innerHTML = ''; $('#text').textContent = ''; $('#who').textContent = ''; return pages(); }
  if (S.free && S.rush?.on) return rushFight(); if (S.moment && !S.free) return momentSheet(); if (S.newBonds?.length && !S.free) return bondSheet(); if (S.newStars?.length && !S.free) return starSheet();
  if (S.gift) return specials();
  if (worldEnds(st)) return;
  const c = CHAPTERS.findIndex(x => x.at === S.step); if (c >= 0) { S.starts = S.starts || {}; S.starts[c] = JSON.parse(JSON.stringify(S.run)); } S.far = Math.max(S.far || 0, S.step); save(); if (!S.free) setTimeout(warm, 60);
  if (!st || st.end) return ending(); if (st.join) return join(st.join); if (st.floor && !st.boss) return Walk.enter(st); st.fight ? startFight(st) : scene(st);
}

/* ---------- the team: who comes along ---------- */
const roster = () => ORDER.filter(k => fxParts(k) ? fusList().some(f => FX(f.a, f.b) === k) : !fused().includes(k) && (S.free || START.includes(k) || (S.met || []).includes(k) || (joinAt(k) >= 0 && Math.max(S.far || 0, S.step) >= joinAt(k))));
/* the four you chose (places that became empty are filled up), and the team with the fifth one from a contract */
/* World 7: Serpentine is always in the team (the author, like in the first game) */
const fixedOne = () => !S.free && S.run && worldOf(S.step) === 7 && roster().includes('serpentine') ? 'serpentine' : null;
/* Fixed Four: the four you had when you switched it on stay your team (a fusion of one of them counts, too) */
const lockOn = () => S.lock && !S.free, lockedIn = () => lockOn() ? S.lock.map(k => { const f = fusList().find(f => f.a === k || f.b === k); return f ? FX(f.a, f.b) : k; }) : [];
const teamBase = () => { const t = S.team || START, L = lockedIn(); return lockOn() ? [...new Set([...t.filter(k => L.includes(k)), ...L, ...t])] : t; };
const four = () => { const l = roster(), fx = fixedOne(), t = teamBase().filter(k => l.includes(k) && k !== fx); if (fx) { t.length = Math.min(3, t.length); t.unshift(fx); } for (const k of [...START, ...l]) if (t.length < 4 && l.includes(k) && !t.includes(k) && k !== perk().contract) t.push(k); return ORDER.filter(k => t.slice(0, 4).includes(k)); };
const team = () => { const c = perk().contract, t = four(); return c && !t.includes(c) && !fused().includes(c) ? ORDER.filter(k => k === c || t.includes(k)) : t; };
const souls = () => team().flatMap(k => fxParts(k) || [k]);
/* the entities you meet while walking: { punchline:1, caspic:2, ... } = on which floor */
const WAITING = Object.fromEntries(Object.entries(MAPS).flatMap(([f, m]) => Object.values(m.rooms).flatMap(q => (q.things || []).filter(t => t.k === 'recruit').map(t => [t.hero, +f]))));
/* a save from before R5: everybody from the floors you already finished caught up with you */
function catchUp() { if (S.met || S.free) return []; S.met = ORDER.filter(k => WAITING[k] && floorSteps(WAITING[k]).boss < Math.max(S.far || 0, S.run ? S.step : 0)); save(); return S.met; }
function join(k) { S.far = Math.max(S.far || 0, S.step); mode('fork'); B = null; Rooms.on(null, ({ sna:'pump', serpentine:'hollow', mothermushroom:'heart' })[k] || 'office'); teamSheet(`${HEROES[k].name} joins you`, `${HEROES[k].how} Four can go. To swap, tap someone to leave them behind, then tap who comes along. You can change this later on the selection screen.`, () => { S.step++; save(); play(); }, k); }
const maxFloor = () => Math.max(0, ...STEPS.slice(0, Math.max(S.far || 0, S.step) + 1).map(s => s.floor || 0));
function ending() {
  save(); home(); const all = ORDER.filter(x => !fxParts(x)), mine = roster().filter(x => !fxParts(x));
  /* the roll of names, like in Story-Oc: in order, beginning at 0003. The first two lines are crossed out. */
  sheet(`<h2>Under the roots</h2><div class="roll"><div><p class="cut">0001 &#9608;&#9608;&#9608;&#9608;&#9608;&#9608;</p><p class="cut">0002 &#9608;&#9608;&#9608;&#9608;&#9608;&#9608;&#9608;</p>${[...all].sort((a, b) => HEROES[a].id.localeCompare(HEROES[b].id)).map(k => mine.includes(k) ? `<p><img src="${pic(k)}" alt=""><i>${HEROES[k].id}</i> <b>${HEROES[k].name}</b></p>` : `<p class="cut"><i>${HEROES[k].id}</i> <b>not met</b></p>`).join('')}<p>&nbsp;</p><p><b>and everybody who was left behind</b></p></div></div><p>The forest breathes again, everybody at a different time. ${S.run.saved ? `<b>${S.run.saved} ${S.run.saved === 1 ? 'person has' : 'people have'} opened their eyes, because of you.</b>` : 'Nobody has opened their eyes yet.'}</p><ul class="got"><li><b>${mine.length} of ${all.length}</b> entities are with you</li><li><b>${(S.secrets || []).length} of ${Object.keys(MAPS).length}</b> hidden rooms found</li><li><b>${pageList(S.run).reduce((n, p) => n + (p.lv || 1), 0)}</b> pages from the notebook</li><li>Fuja ate his way to <b>${Battle.maxHp('fuja', S.run)}</b> health</li></ul><p>And down there, in the nothing, somebody is sitting. World 10, The Void, is the last part of the remake.</p><button class="btn main" id="ok">Back to the building</button>`, { ok:home });
}
function sheet(html, on, wide) { const s = $('#sheet'), p = $('#paper'); p.className = wide ? 'wide' : ''; p.innerHTML = html; s.className = 'on'; s.scrollTop = 0; for (const k in on) { const b = p.querySelector('#' + k); if (b) b.onclick = () => { Sound.wake(); Sound.play('tap'); closeSheet(); on[k](); }; } }
const closeSheet = () => { $('#sheet').className = ''; };
function title() {
  leaveFree(); Walk.stop();
  sceneNo++; B = null; closeSheet(); app.classList.remove('dark', 'foeTurn'); mode('title'); const tf = S.run ? floorAt(S.step) : 0, end = S.run && STEPS[S.step]?.end; Rooms.on(null, S.run ? FLOOR_BG[Math.min(tf, FLOOR_BG.length - 1)] || 'office' : 'office'); $('#title').classList.toggle('all', !!end); Sound.music('title');
  const at = S.run && STEPS[S.step] && !STEPS[S.step].end ? CHAPTERS[chapterOf(S.step)] : null, crew = S.run ? four() : START;
  /* behind them: the dark shapes of everybody else */
  const back = ORDER.filter(k => !fxParts(k) && !crew.includes(k)).map(k => [Math.random(), k]).sort((a, b) => a[0] - b[0]).slice(0, end ? 30 : 13).map(x => x[1]), cut = end ? 16 : 7; document.querySelectorAll('.crowd').forEach(e => e.remove()); [['b', back.slice(0, cut)], ['', back.slice(cut)]].forEach(([c, l]) => { const e = document.createElement('div'); e.className = 'crowd ' + c; e.innerHTML = l.map(k => `<img src="${pic(k)}" alt="">`).join(''); $('#title').insertBefore(e, $('#gang')); });
  $('#gang').innerHTML = crew.map(k => `<img src="${pic(k)}" alt="${HEROES[k].name}">`).join('');
  $('#start').innerHTML = `${at ? `<button class="btn main" id="cont">Continue <small>${at.n}</small></button>` : ''}<button class="btn${at ? '' : ' main'}" id="go">${at ? 'Choose a floor' : 'Play'}</button><button class="btn" id="freego">Freeplay <small>try anything</small></button><div class="twoh"><button class="btn" id="book">Book</button><button class="btn" id="opt">Settings</button></div>`;
  $('#book').onclick = () => { Sound.wake(); Sound.play('page'); shelf = 0; book(); };
  if (at) $('#cont').onclick = () => { Sound.wake(); Sound.play('page'); const c = catchUp(); if (c.length) { S.met = null; return select(); } play(); };
  $('#go').onclick = () => { Sound.wake(); Sound.play('page'); select(); }; $('#freego').onclick = () => { Sound.wake(); Sound.play('page'); freeplay(); }; $('#opt').onclick = () => { Sound.wake(); menu(); };
}

/* ---------- the selection screen: which part of the building, and who your entities are ---------- */
const chapterOf = n => CHAPTERS.reduce((a, c, i) => c.at <= n ? i : a, 0), thumbs = {};
const openTo = () => Math.max(1, chapterOf(Math.max(S.far || 0, S.run ? S.step : 0)));
/* what the entities had with them when they first walked into chapter c (older saves: the first pages they picked) */
function runAt(c) { if (S.starts?.[c]) return JSON.parse(JSON.stringify(S.starts[c])); const r = newRun(), f = floorAt(CHAPTERS[c].at); for (const k of ORDER) r.bonus[k] = 4 * (f - 1); pagesFor(r, souls(), 1, f); return r; }
let picked = null, world = null;
function select() {
  Walk.stop();
  if (S.finished) { delete S.finished; S.far = Math.max(S.far || 0, joinAt('snavo')); }   /* saves from before the sewers existed */
  const caught = catchUp();
  sceneNo++; B = null; closeSheet(); app.classList.remove('dark', 'foeTurn'); mode('select'); Rooms.on(null, 'office'); Sound.music('title');
  const st = STEPS[S.step], on = !!(S.run && st && !st.end), now = on ? chapterOf(S.step) : -1, open = openTo(); if (picked == null || picked > open) picked = on ? now : S.far ? open : 0;
  const far = Math.max(S.far || 0, on ? S.step : 0);
  const fl = c => STEPS.slice(c.at).find(x => x.floor)?.floor, card = (c, i) => { const lock = i > open, beat = c.foe && STEPS.findIndex(x => x.boss && x.fight.includes(c.foe)) < far, l = i === 1 ? '3 fights' : i ? (S.secrets || []).includes(STEPS.slice(c.at).find(x => x.floor)?.floor) ? 'Secret found' : `${Object.values(MAPS[STEPS.slice(c.at).find(x => x.floor).floor].rooms).filter(q => q.foe).length + 1} fights` : 'Story';
    return `<button class="chap${lock ? ' lock' : ''}${i === picked ? ' on' : ''}" data-i="${i}" ${lock ? 'disabled' : ''} aria-pressed="${i === picked}"><span class="view" style="background-image:url(${thumbs[c.bg] = thumbs[c.bg] || Rooms.thumb(c.bg)})">${c.foe ? `<img class="${beat ? 'beat' : ''}" src="${pic(c.foe)}" alt="">` : i ? `<img src="${pic('radiant')}" alt="">` : `<img src="${pic('fuja_h')}" alt=""><img src="${pic('radiant_h')}" alt="">`}${!lock && ORDER.some(k => WAITING[k] && WAITING[k] === fl(c) && !roster().includes(k)) && beat ? '<em class="wait">Someone waits here</em>' : i === now ? '<em>You are here</em>' : beat ? '<em class="ok">Cleared</em>' : ''}</span><b>${c.n}</b><small>${lock ? 'Locked' : l}</small></button>`; };
  if (world == null) world = CHAPTERS[picked].w || 1; const topW = CHAPTERS[open].w || 1, T = team(), all = roster();
  const c = CHAPTERS[picked], here = picked === now, mid = here && S.step > c.at, boss = c.foe && STEPS.findIndex(x => x.boss && x.fight.includes(c.foe)) < far;
  $('#desk').innerHTML = `<header><button class="chip" id="back">Back</button><h2>Where do you want to go?</h2><button class="chip" id="gear">Settings</button></header>
    <div class="worlds">${WORLD_NAMES.map((n, i) => { const w = i + 1, made = CHAPTERS.some(c => (c.w || 1) === w); return `<button data-w="${w}" aria-pressed="${world === w}" class="${w > topW || !made ? 'lock' : ''}" ${made ? '' : 'disabled'}><small>World ${w}${!made ? ', not built yet' : w > topW ? ', locked' : ''}</small>${n}</button>`; }).join('')}</div>
    <div class="map${world > 1 ? ' five' : ''}${CHAPTERS.filter(c => c.w === world).length > 5 ? ' ten' : ''}">${CHAPTERS.map((c, i) => (c.w || 1) === world ? card(c, i) : '').join('')}</div>
    <div class="info"><div><h3>${c.n}</h3><p>${c.d || (boss ? `${FOES[c.foe].name} waits at the end. You have won here before.` : 'Someone waits at the end. You will see who.')}</p></div>
      <div class="diff"><span>Difficulty</span><div class="seg">${Object.keys(DIFF).map(k => `<button data-d="${k}" aria-pressed="${S.set.diff === k}">${DIFF[k].n}</button>`).join('')}</div></div>
      <div class="acts"><button class="btn main" id="enter">${mid ? 'Continue' : 'Start'}</button>${mid ? '<button class="btn alt" id="again">From the start</button>' : ''}</div></div>
    <div class="squad"><div class="team" style="--n:${T.length}">${T.map(k => `<button data-h="${k}" style="--c:${HEROES[k].color}"><span><img src="${pic(k)}" alt=""></span><div><b>${nick(k)}</b><small>${HEROES[k].role}, ${HEROES[k].title}</small></div></button>`).join('')}</div><button class="btn" id="crew">Choose your team <small>${all.length > 4 ? `${all.length} entities` : 'more join later'}</small></button></div>`;
  const D = $('#desk'), begin = () => { const run = picked === 0 || picked === 1 ? newRun() : runAt(picked); S.run = run; S.step = c.at; S.map = null; S.gift = 0; if ((c.w || 1) !== perk().w) setPerk(null); world = null; S.owed = false; S.offer = null; save(); play(); };
  D.querySelectorAll('.chap[data-i]').forEach(b => b.onclick = () => { Sound.wake(); Sound.play('tap'); picked = +b.dataset.i; const m = D.querySelector('.map').scrollLeft; select(); $('#desk .map').scrollLeft = m; });
  D.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { Sound.play('tap'); world = +b.dataset.w; const l = CHAPTERS.map((x, i) => i).filter(i => (CHAPTERS[i].w || 1) === world && i <= open); if (l.length) picked = l.includes(now) ? now : l[0]; select(); });
  $('#crew').onclick = () => { Sound.wake(); Sound.play('page'); teamSheet('Choose your team', '', select); };
  D.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { Sound.play('tap'); S.set.diff = b.dataset.d; save(); select(); });
  D.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { Sound.wake(); Sound.play('page'); heroFile(b.dataset.h); });
  $('#back').onclick = title; $('#gear').onclick = () => { Sound.wake(); menu(); };
  $('#enter').onclick = () => { Sound.wake(); Sound.play('page'); if (mid) return play(); if (on && !here && S.step > CHAPTERS[now].at) return leaving(begin, now); begin(); };
  if ($('#again')) $('#again').onclick = () => { Sound.wake(); leaving(begin, now); };
  if (caught.length) sheet(`<h2>They caught up with you</h2><p>These entities were waiting on floors you already finished. They heard the noise and followed you. From now on, you can meet new entities while you walk.</p><div class="enemies">${caught.map(k => `<div><img src="${pic(k)}" alt=""><b>${HEROES[k].name}</b>${chip(HEROES[k].type)}</div>`).join('')}</div><button class="btn main" id="ok">Choose the team</button><button class="btn alt" id="no">Later</button>`, { ok:() => teamSheet('Choose your team', '', select), no:() => {} });
  const cur = D.querySelector('.chap.on'), map = D.querySelector('.map'); if (cur && map.scrollWidth > map.clientWidth) map.scrollLeft = cur.offsetLeft - map.clientWidth / 2 + cur.offsetWidth / 2;
}
function leaving(f, now) { sheet(`<h2>Leave this fight behind?</h2><p>You are in the middle of ${CHAPTERS[now].n}. If you go on, that part starts again from its beginning. Everything you unlocked stays open.</p><button class="btn main" id="yes">Go</button><button class="btn alt" id="no">Stay</button>`, { yes:f, no:() => {} }); }
function heroFile(k) {
  const h = HEROES[k], ms = h.souls ? h.souls.flatMap(q => [...HEROES[q].moves, HEROES[q].ult]) : [...h.moves, h.ult];
  sheet(`<div class="file" style="--c:${h.color}"><div class="mug"><img src="${pic(k)}" alt=""></div><div><h2>${h.name}</h2><p><b>Subject ${h.id}. ${h.role}, ${h.title}.</b> ${chips(k)}</p>${STORY[k] ? `<p>${STORY[k]}</p>` : ''}</div></div>${STORY[k] ? '<h3>In a fight</h3>' : ''}<p>${h.how} ${h.passive}</p><ul class="ms">${ms.map(m => `<li><b>${MOVES[m].n}${MOVES[m].ult ? ' (big move)' : ''}</b>${MOVES[m].d}</li>`).join('')}</ul>${h.souls ? '' : goalBox(k) + fuseList(k) + bondList(k)}<button class="btn main" id="ok">Close</button>`, { ok:() => {} }, 1);
}
/* a save code: so nobody loses the game when the browser forgets it, or to go on with it on another device */
const codeOf = () => { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); return 'FAL125-' + btoa(unescape(encodeURIComponent(JSON.stringify(o)))); };
function saveCode() { save(); const c = codeOf(); sheet(`<h2>Your save code</h2><p>Keep this text somewhere safe, for example in a note. With it you can go on with your game in another browser or on another device.</p><textarea id="code" readonly rows="5"></textarea><button class="btn main" id="copy">Copy</button><button class="btn alt" id="ok">Close</button>`, { ok:menu }); $('#code').value = c; $('#copy').onclick = async () => { try { await navigator.clipboard.writeText(c); } catch (e) { $('#code').select(); document.execCommand('copy'); } $('#copy').textContent = 'Copied!'; Sound.play('win'); }; }
function loadCode(msg) {
  sheet(`<h2>Use a save code</h2><p>${msg || 'Paste your code here. <b>It replaces the game you have now.</b>'}</p><textarea id="code" rows="5"></textarea><button class="btn main" id="ok">Load this save</button><button class="btn alt" id="back">Back</button>`, { ok:() => { let o; try { o = JSON.parse(decodeURIComponent(escape(atob($('#code').value.trim().replace(/^FAL125-/, ''))))); if (typeof o.step !== 'number' || !o.set || (o.run && !Array.isArray(o.run.pages))) throw 0; } catch (e) { return loadCode('<b>That is not a save code.</b> Copy the whole text, it starts with FAL125-.'); } localStorage.setItem(KEY + '_before', localStorage.getItem(KEY) || ''); localStorage.setItem(KEY, JSON.stringify(o)); location.href = location.pathname; }, back:menu });
}
function menu() {
  const wk = app.dataset.mode === 'walk', g = (B && app.dataset.mode === 'battle') || wk, got = S.run ? pageList(S.run) : [], seg = (id, l, v) => `<div class="seg" id="${id}">${l.map(([k, n]) => `<button data-v="${k}" aria-pressed="${String(v) === k}">${n}</button>`).join('')}</div>`;
  sheet(`<h2>${g ? 'Menu' : 'Settings'}</h2><div class="row"><b>Difficulty</b>${seg('diff', Object.keys(DIFF).map(k => [k, DIFF[k].n]), S.set.diff)}</div>${g ? '<p>A new difficulty starts with the next fight.</p>' : ''}<div class="row"><b>Scary effects <small>(World 7)</small></b>${seg('scare', [['full', 'Full'], ['less', 'Less']], S.set.scare || 'full')}</div>${S.run && !S.free ? `<div class="row"><b>Fixed Four</b>${seg('lock', [['false', 'Off'], ['true', 'On']], !!S.lock)}</div><p>${S.lock ? `<b>${S.lock.map(nick).join(', ')}</b> stay your team, whatever happens.` : 'A challenge: the four you have now stay your team, and you cannot swap them. You can always switch it off again.'}</p>` : ''}<div class="row"><b>Battle speed</b>${seg('spd', [['false', 'Normal'], ['true', 'Fast']], S.set.fast)}</div>
    <div class="row"><label for="mv"><b>Music</b></label><input type="range" id="mv" min="0" max="1" step=".05" value="${S.set.music}"></div><div class="row"><label for="sv"><b>Sounds</b></label><input type="range" id="sv" min="0" max="1" step=".05" value="${S.set.sfx}"></div>
    ${!g ? '<div class="row"><b>Your save</b><span class="twoh"><button class="btn alt" id="keep">Copy save code</button><button class="btn alt" id="load">Use a save code</button></span></div>' : ''}${g && got.length ? `<details class="mine"><summary>Your pages (${got.length})</summary><ul class="got">${got.map(p => `<li class="k${p.kind}"><b>${p.n}</b> ${p.d}</li>`).join('')}</ul></details>` : ''}<button class="btn main" id="ok">${wk ? 'Go on' : g ? 'Back to the fight' : 'Done'}</button><div class="twoh"><button class="btn alt" id="help">How to play</button><button class="btn alt" id="types">Type list</button></div>${g && !wk && S.free && !fight.rush ? '<button class="btn alt" id="cheat">Win this fight now</button>' : ''}${g ? `<button class="btn alt" id="quit">${wk ? 'Leave to the selection screen' : 'Leave the fight'}</button><p style="margin:10px 0 0">Your game is saved after every fight and scene.</p>` : ''}`, { ok:() => { if (!g && app.dataset.mode === 'title') title(); }, quit:home, types:() => typeSheet(menu), help:() => helpSheet(menu), keep:() => saveCode(), load:() => loadCode(), cheat:() => { const b = B; if (!b || b.over || busy) return; busy = true; b.foes.forEach(f => { f.up = false; f.hp = 0; }); b.checkEnd().then(() => done('win')); } });
  const s = (id, f) => $('#' + id).querySelectorAll('button').forEach(b => b.onclick = () => { f(b.dataset.v); b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); save(); });
  s('diff', v => { S.set.diff = v; if (app.dataset.mode === 'select') $('#desk').querySelectorAll('[data-d]').forEach(x => x.setAttribute('aria-pressed', x.dataset.d === v)); }); s('scare', v => { S.set.scare = v; Dread.set(Rooms.run.name); }); s('lock', v => { S.lock = v === 'true' ? four().flatMap(k => fxParts(k) ? [fxParts(k)[0]] : [k]) : null; S.lockAt = S.lock ? worldOf(S.step) : 0; save(); menu(); }); s('spd', v => { S.set.fast = v === 'true'; fastBtn(); }); $('#mv').oninput = e => { S.set.music = +e.target.value; Sound.set('music', S.set.music); save(); }; $('#sv').oninput = e => { S.set.sfx = +e.target.value; Sound.set('sfx', S.set.sfx); save(); }; $('#sv').onchange = () => Sound.play('hit');
}
$('#menuBtn').onclick = menu;
const fastBtn = () => { $('#fast').textContent = S.set.fast ? '2x' : '1x'; $('#fast').classList.toggle('on', !!S.set.fast); };
$('#fast').onclick = () => { S.set.fast = !S.set.fast; save(); fastBtn(); Sound.play('tap'); };

