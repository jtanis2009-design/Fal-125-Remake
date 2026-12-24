/* FAL125 REMAKE: BONDS between entities, THE BOOK, and BOSS RUSH. The words are in js/book.js, the rule of the shared attack is m_bond in js/engine.js. */

/* your own story save, also while you are in Freeplay */
const own = () => MAIN || S;

/* ================= BONDS ================= */
const needOf = p => DUOS[p] ? BOND_SOON : BOND_AT, winsOf = p => (own().bonds || {})[p] || 0, bonded = p => winsOf(p) >= needOf(p);
const allPairs = l => l.flatMap(k => fxParts(k) || [k]).flatMap((a, i, L) => L.slice(i + 1).map(b => pairOf(a, b)));
/* which pairs may attack together in this fight. Freeplay: everybody, only your own, or nobody. */
const bondsFor = (l, st) => allPairs(l).filter(p => S.free && !st.rush && !st.trial ? S.pals === 'none' ? false : S.pals === 'own' ? bonded(p) : true : bonded(p));
const pairNames = p => p.split('|').map(k => HEROES[k].name).join(' and ');
/* after a fight in the story: everybody who is still standing grew a little closer */
function growBonds(b) {
  if (S.free) return; S.bonds = S.bonds || {}; S.newBonds = S.newBonds || [];
  for (const p of allPairs(b.heroes.filter(h => h.up).map(h => h.key))) { const was = bonded(p); S.bonds[p] = winsOf(p) + 1; if (!was && bonded(p)) S.newBonds.push(p); }
  S.beaten = S.beaten || {}; for (const k of new Set(b.met)) S.beaten[k] = (S.beaten[k] || 0) + 1;
}
/* personal goals: what everybody did in the fights of the story */
function countGoals(b) { if (S.free) return; S.goal = S.goal || {}; S.stars = S.stars || []; S.newStars = S.newStars || []; for (const k in b.stat) { if (!HEROES[k] || S.stars.includes(k)) continue; const [what, n] = goalOf(k), v = b.stat[k][what]; if (!v) continue; S.goal[k] = what === 'one' ? Math.max(S.goal[k] || 0, v) : (S.goal[k] || 0) + v; if (S.goal[k] >= n) { S.stars.push(k); S.newStars.push(k); } } }
const starred = k => (own().stars || []).includes(k), fileOf = k => FILES[k] || 'Most of this page is black. You can only read the last line: "Remainder of entry expunged by order of Black Seal."';
function goalBox(k) { const [, n, t] = goalOf(k), v = Math.min(n, Math.round((own().goal || {})[k] || 0)), st = starred(k); return `<div class="goal${st ? ' done' : ''}"><b>${st ? '&#9733; Secret file' : '&#9734; Personal goal'}</b>${st ? `<p class="fileb">${fileOf(k).replace(/\n/g, '<br>')}</p>` : `<p>${t}. <span>${v} of ${n}</span></p><i style="--p:${v / n * 100}%"></i><small>The reward is their secret file.</small>`}</div>`; }
function starSheet() { const k = S.newStars.shift(); save(); Sound.play('win'); sheet(`<div class="find"><img src="${pic(k)}" alt=""><div><h2>&#9733; ${HEROES[k].name}</h2><p>${goalOf(k)[2]}: done! You found the <b>secret file</b>.</p></div></div><div class="goal done"><p class="fileb">${fileOf(k).replace(/\n/g, '<br>')}</p></div><p>You can read it again in the book. ${S.stars.length} of ${realHeroes().length} files found.</p><button class="btn main" id="ok">Go on</button>`, { ok:play }); }
/* a special pair, after a special boss */
function momentSheet() { const p = S.moment, m = MOMENTS[p]; S.moment = null; S.moments = [...(S.moments || []), p]; save(); Sound.play('page'); sheet(`<h2>A quiet moment</h2><div class="duo"><div class="faces">${p.split('|').map(k => `<img src="${pic(k)}" alt="">`).join('<em>&#9829;</em>')}</div><div class="says">${m.say.map(([k, t]) => `<p style="--c:${HEROES[k].color}"><b>${nick(k)}</b>${t}</p>`).join('')}</div></div><p class="tip2">Secret scene ${S.moments.length} of ${Object.keys(MOMENTS).length}. Special pairs have one after a certain boss.</p><button class="btn main" id="ok">Go on</button>`, { ok:play }); }
/* three fresh faces for every floor: bring one of them, and after the boss you can choose from four golden pages */
function freshNow(f) { if (S.free) return []; if (S.fresh?.f !== f) { const l = roster().filter(k => !fxParts(k) && k !== fixedOne()).map(k => [((S.used || {})[k] || 0) + Math.random() * 1.5 + (four().includes(k) ? 3 : 0), k]).sort((a, b) => a[0] - b[0]).map(x => x[1]); S.fresh = { f, l:l.length > 6 ? l.slice(0, 3) : [] }; } return S.fresh.l.filter(k => roster().includes(k) || fused().includes(k)); }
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
const WORLD_FOES = (() => { const f = Object.keys(FOES).filter(k => !FOES[k].secret), at = ['drone', 'gutterrat', 'houndpup', 'neighbor', 'agent', 'parishioner', 'scribe', 'tposer', 'carrier', 'nobody'].map(k => f.indexOf(k)); return at.map((n, i) => f.slice(n, at[i + 1])); })();
/* the first floor where an enemy lives. Older saves did not write down who you met, so floors you finished count as met. */
const HOME = (() => { const h = {}, put = (l, f) => l.forEach(k => { h[k] = Math.min(h[k] ?? 99, f); FOES[k].moves.forEach(m => { if (m.call) h[m.call] = Math.min(h[m.call] ?? 99, f); }); }); STEPS.forEach(s => { put(s.fight || [], s.floor); (s.fork || []).forEach(w => put(w.fight, s.floor)); }); for (const f in MAPS) Object.values(MAPS[f].rooms).forEach(r => put(r.foe?.fight || [], +f)); return h; })();
const lastStep = f => STEPS.reduce((a, s, i) => s.floor === f && (s.fight || s.fork) ? i : a, 0);
const farOwn = () => Math.max(own().far || 0, own().run ? own().step : 0), foeMet = k => !!(own().beaten || {})[k] || farOwn() > lastStep(HOME[k]);
const heroMet = k => START.includes(k) || (own().met || []).includes(k) || joinAt(k) >= 0 && farOwn() >= joinAt(k);
const realHeroes = () => ORDER.filter(k => !fxParts(k)).concat(fused().filter(k => !ORDER.includes(k)));
const bookCount = () => [realHeroes().filter(heroMet).length + Object.keys(FOES).filter(k => !FOES[k].secret && foeMet(k)).length, realHeroes().length + Object.keys(FOES).filter(k => !FOES[k].secret).length];
let shelf = 0;
function book() {
  sceneNo++; B = null; Walk.stop(); closeSheet(); mode('select'); Rooms.on(null, 'office'); const [n, m] = bookCount(), D = $('#desk'), names = ['Entities', ...WORLD_FOES.map((_, i) => `World ${i + 1}`), 'Fusions', 'Badges'], extra = shelf > WORLD_FOES.length ? extraShelf(shelf > WORLD_FOES.length + 1 ? 'badges' : 'fusions') : null, l = extra ? [] : shelf ? WORLD_FOES[shelf - 1] : realHeroes().sort((a, b) => HEROES[a].id.localeCompare(HEROES[b].id)), met = shelf ? foeMet : heroMet;
  D.innerHTML = `<header><button class="chip" id="back">Back</button><h2>The Book</h2><span class="chip">${n} of ${m}</span></header><div class="tabs booktabs">${names.map((t, i) => `<button data-t="${i}" aria-pressed="${shelf === i}">${t}</button>`).join('')}</div>
    <div class="zoobox">${extra ? `<h4>${extra[0]}</h4>${extra[1]}` : `<h4>${shelf ? WORLD_NAMES[shelf - 1] : 'Everybody on your side'}. ${l.filter(met).length} of ${l.length} met.${shelf ? '' : ` ${(own().stars || []).length} secret files, ${(own().moments || []).length} of ${Object.keys(MOMENTS).length} secret scenes.`}</h4><div class="zoo shelf">${l.map(k => met(k) ? `<button data-b="${k}"><img src="${pic(k)}" alt=""><small>${HEROES[k] && starred(k) ? '&#9733; ' : ''}${(HEROES[k] || FOES[k]).name}</small>${chip((HEROES[k] || FOES[k]).type)}</button>` : `<button class="dark" disabled><img src="${pic(k)}" alt=""><small>Not met yet</small></button>`).join('')}</div>`}</div>`;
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
const BOSSES = STEPS.filter(s => s.boss && s.floor), RUSHES = [...WORLD_FOES.map((_, i) => ({ k:'w' + (i + 1), n:`World ${i + 1}`, d:WORLD_NAMES[i], l:BOSSES.filter(s => s.floor > (WORLD_END[i - 1] || 0) && s.floor <= WORLD_END[i]) })), { k:'all', n:'Every boss', d:`All ${BOSSES.length}, from the Kennel Master to ${FOES[BOSSES.at(-1).fight.at(-1)].name}`, l:BOSSES }];
/* the pages somebody would have found before floor f: four normal ones and one golden one per floor */
function pagesFor(run, who, from, to) { for (let f = from; f < to; f++) { for (let i = 0; i < 4; i++) takePage(run, offerPages(run, who)[Math.random() * 3 | 0], ORDER); takePage(run, offerPages(run, who, { gold:1 })[Math.random() * 3 | 0], ORDER); } }
/* how strong the entities are at boss s: the lockers a player would have opened before that floor */
const rushBonus = (run, s) => { const was = run.at || 0, now = 5 * (s.floor - 1); for (const k of ORDER) { run.bonus[k] = (run.bonus[k] || 0) + now - was; if (run.hp[k] != null) run.hp[k] += now - was; } run.at = now; };
const rushRest = run => { for (const k of ORDER) if (run.hp[k] != null) { const m = Battle.maxHp(k, run); run.hp[k] = Math.round(Math.min(m, run.hp[k] + m * .35)); } };
const bestOf = k => ((own().rush || {})[k] || {})[S.set.diff], better = (a, b) => !b || a.i > b.i || a.i === b.i && a.rounds < b.rounds, rushOf = () => RUSHES.find(r => r.k === S.rush.k);
const rushText = (b, r) => !b ? 'Not tried yet' : b.i >= r.l.length ? `Best: all of them, in ${b.rounds} rounds` : `Best: ${b.i} of ${r.l.length} bosses`;
function rushTab() {
  const go = S.rush, r = go && rushOf();
  return `<div class="lineup rushes"><h4>One boss after the other. You heal a bit after every win, choose two pages, and find one more. If your team falls, it is over. Lose no time: fewer rounds is a better score.</h4>${r ? `<button class="btn main" id="rgo">Go on: ${r.n} <small>boss ${go.i + 1} of ${r.l.length}</small></button>` : ''}<div class="floors two">${RUSHES.map(r => { const b = bestOf(r.k); return `<button class="btn rush${b && b.i >= r.l.length ? ' won' : ''}" data-r="${r.k}"><span class="row3">${(r.k === 'all' ? r.l.filter(s => WORLD_END.includes(s.floor)) : r.l).map(s => `<img src="${pic(s.fight.find(k => FOES[k].boss))}" alt="">`).join('')}</span><b>${r.n}</b><small>${r.d}</small><small class="best">${rushText(b, r)}</small></button>`; }).join('')}</div><p>Your own bonds work here. Special rewards do not.</p></div>`;
}
function rushStart(k) {
  setPerk(null); const r = RUSHES.find(x => x.k === k), run = newRun(), t = S.team = four(); pagesFor(run, t, 1, r.l[0].floor);
  S.rush = { k, i:0, rounds:0, team:t, diff:S.set.diff, run, rules:rulesOn() }; rushFight();
}
function rushFight() {
  const go = S.rush, s = rushOf().l[go.i]; go.on = 1; S.team = go.team; S.owed = 0; S.offer = null; rushBonus(go.run, s); S.run = go.run; save(); startFight({ ...s, free:1, rush:1, diff:go.diff, party:go.team });
}
function rushDone(how) {
  const go = S.rush, r = rushOf(); go.rounds += B.round;
  if (how === 'win') { go.i++; go.run = S.run = B.run; rushRest(go.run); if (go.i < r.l.length) { takePage(go.run, offerPages(go.run, go.team)[Math.random() * 3 | 0], ORDER); S.owed = 2; S.gold = 1; S.offer = offer(); save(); return play(); } }
  const res = { i:go.i, rounds:go.rounds, team:go.team }, all = go.i >= r.l.length, M = own(); M.rush = M.rush || {}; const T = M.rush[r.k] = M.rush[r.k] || {}, old = T[go.diff], rec = go.i > 0 && better(res, old); if (rec) T[go.diff] = res; S.rush = null; save(); if (all) { Sound.play('win'); flash('#fff', .8); }
  sheet(`<h2>${all ? `${r.n}: cleared!` : 'The rush is over'}</h2><div class="credits">${go.team.map(k => `<img src="${pic(k)}" alt="">`).join('')}</div><p>You beat <b>${go.i} of ${r.l.length}</b> bosses in <b>${go.rounds}</b> rounds, on ${DIFF[go.diff].n}.${all ? '' : ` <b>${FOES[r.l[go.i].fight.find(k => FOES[k].boss)].name}</b> stopped you.`}</p><p>${rec ? '<b>A new best score!</b>' : old ? rushText(old, r) + '.' : ''}</p><button class="btn main" id="again">Again from the start</button><button class="btn alt" id="out">Back</button>`, { again:() => { S.set.diff = go.diff; rushStart(r.k); }, out:free });
}

/* ================= TEAM BUILDS and RECOMMENDED PARTIES (R13). The builds and their bonus are in js/data.js, the bonus itself works in js/engine.js. ================= */
const pairsIn = t => allPairs(t).filter(p => bonded(p) && !t.includes(FX(...p.split('|'))) && !t.includes(FX(...p.split('|').reverse()))).length, fitsOf = t => buildsOf(t, pairsIn(t));
/* the build of this team: what the player chose, or the first one that fits */
const buildOf = t => { const l = fitsOf(t); return l.includes(S.build) ? S.build : l[0] || ''; };
/* who is good at what, measured with tools/hero_audit.js (how fast a team wins with this entity). Small numbers: the enemy matters more. */
const POWER = { void:.6, iris:-0.2, reflux:0.0, anhero:-0.1, nero:0.18, hounddog:0.1, kasugu:0.16, dethtech:0.12, doghunter:-0.06, nanenane:0.03, izumi:0.03, mothermushroom:0.3, parda:-0.05, sunshine:0.3, nukasaurus:0.2, tomb:0.12, mushroom:0.06, sleepy:-0.1, envival:0.05, devic:0.15, clownx2:0.2, smileywires:0.15, seam:-0.1, ghost:0, blackbird:0.06, dollion:0.5, eyeofsin:0.18, xainbow:0.18, fuja:0.12, sna:-0.09, caspic:-0.5, vor:0.24, lycion:0.06, goodbye:0.0, glitch:0.0, limit:-0.09, stitchheart:-0.33, weepingangel:-0.21, flick:-0.03, chaser:0.27, redwalker:0.24, renku:0.24, bearer:0.18, radiant:0.09, snavo:0.0, ronin:-0.03, cloak:-0.09, toon:-0.09, tulu:-0.09, wugang:-0.09, demure:-0.15, soundemon:-0.21, marrowline:0.09, gloom:0.06, claire:-0.27, gutter:-0.18, punchline:0.3, eyianix:0.15, sevalio:0.09, ano:-0.0, rainbowripper:-0.03, serpentine:-0.03, copyright:-0.09, painter:-0.36, hush:0.03, lovesick:-0.03 };
/* how good is this team against these enemies? */
function teamScore(t, foes) {
  let n = 0; const boss = foes.find(k => FOES[k].boss) || foes[0], role = x => t.filter(k => HEROES[k].role.includes(x)).length;
  for (const k of t) { n += fxParts(k) ? .8 : POWER[k] || 0; for (const f of foes) { const w = f === boss ? 1 : .35, a = typeHit(k, f), b = typeHit(f, k); n += w * ((a > 1 ? 1 : a < 1 ? -.8 : 0) + (b > 1 ? -.7 : b < 1 ? .5 : 0)); } }
  n -= (role('Healer') ? 0 : 1.6) + (role('Tank') ? 0 : 1) + (role('Damage') ? 0 : 1.4) + (role('Healer') > 1 ? .4 : 0) + (role('Tank') > 2 ? 1 : 0); if (t.includes('gloom') && !t.includes('ano') && !t.includes('lycion')) n -= .8; if (t.includes('xainbow') && t.includes('rainbowripper')) n += .5;
  return n + pairsIn(t) * .4;
}
/* the best team you can make right now. build = it has to be this build. Looks at every combination of the most useful entities. */
function bestTeam(foes, build) {
  const all = roster().filter(k => k !== perk().contract), solo = k => teamScore([k], foes), top = r => all.filter(k => HEROES[k].role.includes(r)).sort((a, b) => solo(b) - solo(a)).slice(0, 5), fr = build === 'friends' ? [...new Set(allPairs(all).filter(bonded).flatMap(p => p.split('|')))] : [], ty = build === 'kind' ? TYPES.map(t => all.filter(k => typesOf(k).includes(t[0])).sort((a, b) => solo(b) - solo(a)).slice(0, 3)).filter(l => l.length > 2).flat() : [];
  const L = [...new Set([...(fixedOne() ? [fixedOne()] : []), ...['Tank', 'Damage', 'Healer'].flatMap(top), ...fr.slice(0, 6), ...ty])]; let best = null, n = -99;
  for (let a = 0; a < L.length; a++) for (let b = a + 1; b < L.length; b++) for (let c = b + 1; c < L.length; c++) for (let d = c + 1; d < L.length; d++) { const t = [L[a], L[b], L[c], L[d]]; if (fixedOne() && !t.includes(fixedOne())) continue; if (build && !fitsOf(t).includes(build)) continue; const x = teamScore(t, foes); if (x > n) { n = x; best = t; } }
  return best && ORDER.filter(k => best.includes(k));
}
/* why this team? In plain words. */
function whyTeam(t, foes) {
  const boss = foes.find(k => FOES[k].boss) || foes[0], good = t.filter(k => typeHit(k, boss) > 1), safe = t.filter(k => typeHit(boss, k) < 1 && !good.includes(k)), names = l => l.map(nick).join(' and '), o = [], pr = allPairs(t).filter(bonded);
  if (good.length) o.push(`${names(good)} ${good.length > 1 ? 'are' : 'is'} strong against ${FOES[boss].name}.`); if (safe.length) o.push(`${names(safe)} ${safe.length > 1 ? 'take' : 'takes'} less damage.`); if (pr.length) o.push(`${pr[0].split('|').map(nick).join(' and ')} can attack together.`); if (!o.length) o.push('A bit of everything: somebody to take hits, somebody to hit back, and somebody to heal.');
  return o.join(' ');
}
/* the page with all ideas. take = what to do after choosing one, back = close without choosing */
function ideasSheet(take, back) {
  const foes = nextFoes().length ? nextFoes() : ['kennel'], boss = foes.find(k => FOES[k].boss) || foes[0], met = S.free || foeMet(boss), now = four(), card = (key, head, t, sub, bonus) => `<div class="idea${t ? '' : ' no'}"><div class="ih"><h3>${head}</h3>${bonus ? `<b>${bonus}</b>` : ''}</div>${t ? `<div class="four">${[...t].reverse().map(k => `<span style="--c:${HEROES[k].color}"><img src="${pic(k)}" alt=""><small>${nick(k)}</small></span>`).join('')}</div>` : ''}<p>${sub}</p>${t ? `<button class="btn main" data-idea="${key}">${t.every(k => now.includes(k)) ? 'This is your team already' : 'Take this team'}</button>` : ''}</div>`;
  const plan = { best:bestTeam(foes) }; for (const b in BUILDS) plan[b] = bestTeam(foes, b);
  sheet(`<h2>Recommended teams</h2><p>For ${met || foes.length ? `<b>${met ? FOES[boss].name : 'whoever waits at the end of this floor'}</b>` : 'your next fight'}, from the entities you have. Every team has a <b>build</b>, and every build gives a small bonus.</p><div class="ideas">${card('best', 'Best for this boss', plan.best, whyTeam(plan.best, foes).replace(met ? '\0' : FOES[boss].name, 'the next boss'), BUILDS[fitsOf(plan.best)[0]]?.n)}${Object.keys(BUILDS).map(b => { const B_ = BUILDS[b], t = plan[b]; return card(b, B_.n, t, t ? `${B_.how} ${whyTeam(t, foes).replace(met ? '\0' : FOES[boss].name, 'the next boss')}` : `You need: ${B_.need}`, B_.d); }).join('')}</div><button class="btn alt" id="ok">Back</button>`, { ok:back }, 1);
  $('#paper').querySelectorAll('[data-idea]').forEach(b => b.onclick = () => { const k = b.dataset.idea; Sound.play('win'); S.team = plan[k]; S.build = k === 'best' ? fitsOf(plan.best)[0] : k; save(); closeSheet(); take(); });
}
