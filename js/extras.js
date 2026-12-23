/* FAL125 REMAKE: BONDS between entities, THE BOOK, and BOSS RUSH. The words are in js/book.js, the rule of the shared attack is m_bond in js/engine.js. */

/* your own story save, also while you are in Freeplay */
const own = () => MAIN || S;

/* ================= BONDS ================= */
const needOf = p => DUOS[p] ? BOND_SOON : BOND_AT, winsOf = p => (own().bonds || {})[p] || 0, bonded = p => winsOf(p) >= needOf(p);
const allPairs = l => l.filter(k => !fxParts(k)).flatMap((a, i, L) => L.slice(i + 1).map(b => pairOf(a, b)));
/* which pairs may attack together in this fight. Freeplay: everybody, only your own, or nobody. */
const bondsFor = (l, st) => allPairs(l).filter(p => S.free && !st.rush ? S.pals === 'none' ? false : S.pals === 'own' ? bonded(p) : true : bonded(p));
const pairNames = p => p.split('|').map(k => HEROES[k].name).join(' and ');
/* after a fight in the story: everybody who is still standing grew a little closer */
function growBonds(b) {
  if (S.free) return; S.bonds = S.bonds || {}; S.newBonds = S.newBonds || [];
  for (const p of allPairs(b.heroes.filter(h => h.up).map(h => h.key))) { const was = bonded(p); S.bonds[p] = winsOf(p) + 1; if (!was && bonded(p)) S.newBonds.push(p); }
  S.beaten = S.beaten || {}; for (const k of new Set(b.met)) S.beaten[k] = (S.beaten[k] || 0) + 1;
}
const palTalk = p => (DUOS[p]?.say || p.split('|').map(k => [k, PALS[k]])).map(([k, t]) => `<p style="--c:${HEROES[k].color}"><b>${nick(k)}</b>${t}</p>`).join('');
function bondSheet() {
  const l = S.newBonds, face = p => p.split('|').map(k => `<img src="${pic(k)}" alt="">`).join('<em>&#9829;</em>'); Sound.play('win');
  const big = l.find(p => DUOS[p]) || l[0], rest = l.filter(p => p !== big);
  sheet(`<h2>A new bond</h2><div class="duo"><div class="faces">${face(big)}</div><div class="says">${palTalk(big)}</div></div><p><b>${pairNames(big)}</b> ${DUOS[big] ? `learned their own attack: <b>${DUOS[big].n}</b>.` : 'can now attack together.'}</p>${rest.length ? `<p>Also new: ${rest.map(p => `<b>${pairNames(p)}</b>`).join(', ')}.</p>` : ''}<p class="tip2">Once in every fight, two friends can use both of their turns for one big attack. Tap <b>Together</b> next to the big move.</p><button class="btn main" id="ok">Go on</button>`, { ok:() => { S.newBonds = []; save(); play(); } });
}
/* in an entity file: who are the friends */
function bondList(k) {
  const l = ORDER.filter(x => x !== k && !fxParts(x) && !fxParts(k)).map(x => [x, pairOf(k, x)]).filter(([, p]) => winsOf(p)).sort((a, b) => bonded(b[1]) - bonded(a[1]) || winsOf(b[1]) / needOf(b[1]) - winsOf(a[1]) / needOf(a[1])).slice(0, 8);
  return `<h3>Bonds</h3>${l.length ? `<div class="mates">${l.map(([x, p]) => `<div class="${bonded(p) ? 'on' : ''}"><span><img src="${pic(x)}" alt=""></span><b>${nick(x)}</b>${bonded(p) ? `<small>&#9829; ${DUOS[p]?.n || 'Together'}</small>` : `<small>${winsOf(p)} of ${needOf(p)} wins</small>`}</div>`).join('')}</div>` : `<p>None yet. Win ${BOND_AT} fights together, both still standing. Some special pairs need only ${BOND_SOON}.</p>`}`;
}

/* ================= THE BOOK ================= */
const WORLD_FOES = (() => { const f = Object.keys(FOES), at = ['drone', 'gutterrat', 'houndpup', 'neighbor', 'agent', 'parishioner'].map(k => f.indexOf(k)); return at.map((n, i) => f.slice(n, at[i + 1])); })();
/* the first floor where an enemy lives. Older saves did not write down who you met, so floors you finished count as met. */
const HOME = (() => { const h = {}, put = (l, f) => l.forEach(k => { h[k] = Math.min(h[k] ?? 99, f); FOES[k].moves.forEach(m => { if (m.call) h[m.call] = Math.min(h[m.call] ?? 99, f); }); }); STEPS.forEach(s => { put(s.fight || [], s.floor); (s.fork || []).forEach(w => put(w.fight, s.floor)); }); for (const f in MAPS) Object.values(MAPS[f].rooms).forEach(r => put(r.foe?.fight || [], +f)); return h; })();
const lastStep = f => STEPS.reduce((a, s, i) => s.floor === f && (s.fight || s.fork) ? i : a, 0);
const farOwn = () => Math.max(own().far || 0, own().run ? own().step : 0), foeMet = k => !!(own().beaten || {})[k] || farOwn() > lastStep(HOME[k]);
const heroMet = k => START.includes(k) || (own().met || []).includes(k) || joinAt(k) >= 0 && farOwn() >= joinAt(k);
const realHeroes = () => ORDER.filter(k => !fxParts(k)).concat((perk().fusion || []).filter(k => !ORDER.includes(k)));
const bookCount = () => [realHeroes().filter(heroMet).length + Object.keys(FOES).filter(foeMet).length, realHeroes().length + Object.keys(FOES).length];
let shelf = 0;
function book() {
  sceneNo++; B = null; Walk.stop(); closeSheet(); mode('select'); Rooms.on(null, 'office'); const [n, m] = bookCount(), D = $('#desk'), names = ['Entities', ...WORLD_FOES.map((_, i) => `World ${i + 1}`)], l = shelf ? WORLD_FOES[shelf - 1] : realHeroes().sort((a, b) => HEROES[a].id.localeCompare(HEROES[b].id)), met = shelf ? foeMet : heroMet;
  D.innerHTML = `<header><button class="chip" id="back">Back</button><h2>The Book</h2><span class="chip">${n} of ${m}</span></header><div class="tabs">${names.map((t, i) => `<button data-t="${i}" aria-pressed="${shelf === i}">${t}</button>`).join('')}</div>
    <div class="zoobox"><h4>${shelf ? WORLD_NAMES[shelf - 1] : 'Everybody on your side'}. ${l.filter(met).length} of ${l.length} met.</h4><div class="zoo shelf">${l.map(k => met(k) ? `<button data-b="${k}"><img src="${pic(k)}" alt=""><small>${(HEROES[k] || FOES[k]).name}</small>${chip((HEROES[k] || FOES[k]).type)}</button>` : `<button class="dark" disabled><img src="${pic(k)}" alt=""><small>Not met yet</small></button>`).join('')}</div></div>`;
  D.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { Sound.play('page'); shelf = +b.dataset.t; book(); }); D.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { Sound.wake(); Sound.play('page'); HEROES[b.dataset.b] ? heroFile(b.dataset.b) : foeFile(b.dataset.b); }); $('#back').onclick = title;
}
/* one enemy move in plain words */
function foeSays(m) {
  const o = [], who = { all:'everybody', two:'two entities', weak:'the most hurt entity' }[m.who] || 'one entity';
  if (m.hit) o.push(`${m.hit >= 1.5 ? 'Hits' + ' ' + who + ' very hard' : m.hit < .7 ? `Hits ${who} softly` : `Hits ${who}`}${m.put ? ` and leaves ${SIGNS[m.put][0]}` : ''}${m.drain ? ', and drinks health from it' : ''}`);
  if (m.heal) o.push('Heals the enemy who is hurt the most'); if (m.self) o.push(m.self === 'rage' ? 'Gets angry: the next hit is stronger' : 'Puts up a mirror: whoever hits it gets hurt too'); if (m.squad) o.push(m.squad === 'guard' ? 'Protects the other enemies with shields' : 'Makes the other enemies angry'); if (m.call) o.push(`Calls ${FOES[m.call].name}`); if (m.wait) o.push('Gets ready'); if (m.die) o.push('Then it is gone');
  return o.join('. ') + '.' + (m.charge ? ' <b>You can break this one.</b>' : '');
}
function foeFile(k) {
  const f = FOES[k], n = (own().beaten || {})[k] || 0, ty = TYPES.map(t => t[0]), good = ty.filter(t => beats(t, f.type)), bad = ty.filter(t => beats(f.type, t)), ms = [...f.moves, ...(f.half?.moves || []).filter(m => !f.moves.some(x => x.n === m.n))].filter((m, i, l) => l.findIndex(x => x.n === m.n) === i);
  sheet(`<div class="file" style="--c:${typeColor(f.type)}"><div class="mug"><img src="${pic(k)}" alt=""></div><div><h2>${f.name}</h2><p><b>${f.boss ? 'Boss. ' : ''}${FLOOR_NAMES[HOME[k]]}.</b> ${chip(f.type)}</p><p>${STORY[k]}</p><p>${good.map(t => chip(t)).join(' ')} entities are strong here. ${bad.map(t => chip(t)).join(' ')} entities should be careful.${n ? ` You beat it <b>${n} time${n > 1 ? 's' : ''}</b>.` : ''}</p></div></div><ul class="ms">${ms.map(m => `<li><b>${m.n}</b>${foeSays(m)}</li>`).join('')}</ul><button class="btn main" id="ok">Close</button>`, { ok:() => {} }, 1);
}

/* ================= BOSS RUSH: one boss after the other, with a best score. It lives in the Freeplay menu. ================= */
const BOSSES = STEPS.filter(s => s.boss && s.floor), RUSHES = [...WORLD_FOES.map((_, i) => ({ k:'w' + (i + 1), n:`World ${i + 1}`, d:WORLD_NAMES[i], l:BOSSES.filter(s => s.floor > i * 5 && s.floor <= i * 5 + 5) })), { k:'all', n:'Every boss', d:`All ${BOSSES.length}, from the Kennel Master to ${FOES[BOSSES.at(-1).fight.at(-1)].name}`, l:BOSSES }];
const RUSH_PAGES = 6;   /* you start with so many pages, plus one for every floor below you */
/* how strong the entities are at boss s: the lockers a player would have opened before that floor */
const rushBonus = (run, s) => { const was = run.at || 0, now = 5 * (s.floor - 1); for (const k of ORDER) { run.bonus[k] = (run.bonus[k] || 0) + now - was; if (run.hp[k] != null) run.hp[k] += now - was; } run.at = now; };
const rushRest = run => { for (const k of ORDER) if (run.hp[k] != null) { const m = Battle.maxHp(k, run); run.hp[k] = Math.round(Math.min(m, run.hp[k] + m * .6)); } };
const bestOf = k => ((own().rush || {})[k] || {})[S.set.diff], better = (a, b) => !b || a.i > b.i || a.i === b.i && a.rounds < b.rounds, rushOf = () => RUSHES.find(r => r.k === S.rush.k);
const rushText = (b, r) => !b ? 'Not tried yet' : b.i >= r.l.length ? `Best: all of them, in ${b.rounds} rounds` : `Best: ${b.i} of ${r.l.length} bosses`;
function rushTab() {
  const go = S.rush, r = go && rushOf();
  return `<div class="lineup rushes"><h4>One boss after the other. You heal a bit and choose a page after every win. If your team falls, it is over. Lose no time: fewer rounds is a better score.</h4>${r ? `<button class="btn main" id="rgo">Go on: ${r.n} <small>boss ${go.i + 1} of ${r.l.length}</small></button>` : ''}<div class="floors two">${RUSHES.map(r => { const b = bestOf(r.k); return `<button class="btn rush${b && b.i >= r.l.length ? ' won' : ''}" data-r="${r.k}"><span class="row3">${(r.k === 'all' ? r.l.filter((_, i) => i % 5 === 4) : r.l).map(s => `<img src="${pic(s.fight.find(k => FOES[k].boss))}" alt="">`).join('')}</span><b>${r.n}</b><small>${r.d}</small><small class="best">${rushText(b, r)}</small></button>`; }).join('')}</div><p>Your own bonds work here. Special rewards do not.</p></div>`;
}
function rushStart(k) {
  setPerk(null); const r = RUSHES.find(x => x.k === k), run = newRun(), t = S.team = four(), l = Object.keys(PAGES).filter(p => !PAGES[p].again && (!PAGES[p].who || t.includes(PAGES[p].who))).sort(() => Math.random() - .5); run.pages = l.slice(0, RUSH_PAGES + r.l[0].floor - 1);
  S.rush = { k, i:0, rounds:0, team:t, diff:S.set.diff, run }; rushFight();
}
function rushFight() {
  const go = S.rush, s = rushOf().l[go.i]; go.on = 1; S.team = go.team; S.owed = 0; S.offer = null; rushBonus(go.run, s); S.run = go.run; save(); startFight({ ...s, free:1, rush:1, diff:go.diff, party:go.team });
}
function rushDone(how) {
  const go = S.rush, r = rushOf(); go.rounds += B.round;
  if (how === 'win') { go.i++; go.run = S.run = B.run; rushRest(go.run); if (go.i < r.l.length) { S.owed = 1; S.offer = offer(); save(); return play(); } }
  const res = { i:go.i, rounds:go.rounds, team:go.team }, all = go.i >= r.l.length, M = own(); M.rush = M.rush || {}; const T = M.rush[r.k] = M.rush[r.k] || {}, old = T[go.diff], rec = go.i > 0 && better(res, old); if (rec) T[go.diff] = res; S.rush = null; save(); if (all) { Sound.play('win'); flash('#fff', .8); }
  sheet(`<h2>${all ? `${r.n}: cleared!` : 'The rush is over'}</h2><div class="credits">${go.team.map(k => `<img src="${pic(k)}" alt="">`).join('')}</div><p>You beat <b>${go.i} of ${r.l.length}</b> bosses in <b>${go.rounds}</b> rounds, on ${DIFF[go.diff].n}.${all ? '' : ` <b>${FOES[r.l[go.i].fight.find(k => FOES[k].boss)].name}</b> stopped you.`}</p><p>${rec ? '<b>A new best score!</b>' : old ? rushText(old, r) + '.' : ''}</p><button class="btn main" id="again">Again from the start</button><button class="btn alt" id="out">Back</button>`, { again:() => { S.set.diff = go.diff; rushStart(r.k); }, out:free });
}
