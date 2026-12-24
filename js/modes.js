/* FAL125 REMAKE: THE CHALLENGES (R22). They live in Freeplay: the mirror fight, the Never Ending Battle, the borrowed team, the wheel, and the extra rules.
   Also here: the test fight of a friend, the shadow game in the resting rooms, the list of fusions, and the badges.
   S.trial = the challenge you are in (in the Freeplay save). own().best = your best scores (in the story save). */

/* rules that can lie on a fight (js/engine.js, rule()) */
const RULES = {
  thin:{ n:'Thin skin', d:'Your entities have 30% less health.' }, angry:{ n:'Angry', d:'Enemies hit 25% harder.' }, thick:{ n:'Thick skin', d:'Enemies have 40% more health.' }, quiet:{ n:'No big moves', d:'The Breach bar does nothing.' }, slow:{ n:'Out of breath', d:'Moves need one round more to be ready again.' },
  lucky:{ n:'Strong arms', d:'Your entities hit 30% harder.', good:1 }, soft:{ n:'Soft claws', d:'Enemies hit 25% softer.', good:1 }, small:{ n:'Small enemies', d:'Enemies have 25% less health.', good:1 }, charged:{ n:'Full bar', d:'You start with a full Breach bar.', good:1 }, coat:{ n:'Warm coats', d:'Everybody starts with 30 armor.', good:1 }
};
const HARD_RULES = Object.keys(RULES).filter(k => !RULES[k].good), GOOD_RULES = Object.keys(RULES).filter(k => RULES[k].good);
const TRIALS = {
  mirror:{ n:'Confronting Yourself', d:'Your own team, in the dark. Only you can really beat yourself: an entity hits its own dark copy 60% harder, and all the others 20% softer. Every round, both sides hit 15% harder.' },
  neb:{ n:'Never Ending Battle', d:'Wave after wave, and a boss in every 10th wave. You heal a bit after every wave, and completely after every 5th. How far can you go?' },
  lent:{ n:'Borrowed Team', d:'Eight entities, picked by chance. Choose four of them for every boss. After a win one of your four has to go home, and somebody new comes. Ten bosses, one of every world.' },
  wheel:{ n:'The Casino', d:'Eight fights. Before every fight you turn a wheel, and it decides the rule. The safe wheel gives 1 star for a win, the wild wheel gives 3. You see all chances. You never play for money.' }
};
const own2 = () => { const o = own(); return o.best = o.best || {}; }, bestAt = k => own2()[k] || null;
const rulesOn = () => (S.rules || []).filter(k => RULES[k]);
const scoreText = (k, b) => !b ? 'Not tried yet' : `Best: ${{ mirror:`won in ${b.v} rounds`, neb:`wave ${b.v}`, lent:`${b.v} of ${WORLD_END.length} bosses`, wheel:`${b.v} of 24 stars` }[k]}${b.r ? `, with ${b.r} extra rule${b.r > 1 ? 's' : ''}` : ''}`;
/* the best score. In the mirror fight fewer rounds are better. More extra rules win when the score is the same. */
function setBest(k, v) { const o = own2(), b = o[k], r = S.trial.rules.length, up = !b || (k === 'mirror' ? v < b.v : v > b.v) || v === b.v && r > b.r; own().most = own().most || {}; if (r > (own().most[k] || 0) && v > 0) own().most[k] = r; if (up && v > 0) { o[k] = { v, r }; return true; } return false; }

/* ---------- the tab in Freeplay ---------- */
function trialTab() {
  const go = S.trial;
  return `<div class="lineup rushes"><h4>Other ways to play. Your best scores stay in your own game.</h4>${go ? `<button class="btn main" id="tgo">Go on: ${TRIALS[go.k].n} <small>${trialWhere()}</small></button>` : ''}<div class="floors two">${Object.keys(TRIALS).map(k => `<button class="btn rush tri" data-tr="${k}"><b>${TRIALS[k].n}</b><small>${TRIALS[k].d}</small><small class="best">${scoreText(k, bestAt(k))}</small></button>`).join('')}</div>
    <h4>Extra rules, if you want it harder. They work here and in Boss Rush.</h4><div class="floors rulz">${HARD_RULES.map(k => `<button class="btn${rulesOn().includes(k) ? ' lit' : ''}" data-ru="${k}" aria-pressed="${rulesOn().includes(k)}">${RULES[k].n}<small>${RULES[k].d}</small></button>`).join('')}</div></div>`;
}
function trialClicks(on, again) {
  on('[data-ru]', b => { const k = b.dataset.ru, l = rulesOn(); S.rules = l.includes(k) ? l.filter(x => x !== k) : [...l, k]; again(); });
  on('[data-tr]', b => { const k = b.dataset.tr, go = () => trialStart(k); S.trial ? sheet(`<h2>Stop the other one?</h2><p>You are still in the middle of <b>${TRIALS[S.trial.k].n}</b>. If you start a new one, that one ends here.</p><button class="btn main" id="yes">Start the new one</button><button class="btn alt" id="no">Back</button>`, { yes:go, no:() => {} }) : go(); }); on('#tgo', () => trialNext());
}
const trialWhere = () => { const t = S.trial; return { mirror:'', neb:`wave ${t.i + 1}`, lent:`boss ${t.i + 1} of ${WORLD_END.length}`, wheel:`fight ${t.i + 1} of 8, ${t.stars} stars` }[t.k]; };
const freshRun = (who, floor) => { const r = newRun(); if (floor > 1) { for (const k of ORDER) r.bonus[k] = 5 * (floor - 1); pagesFor(r, who, 1, floor); } return r; };
function trialStart(k) {
  setPerk(null); const t = S.team = four(), go = S.trial = { k, i:0, stars:0, rounds:0, team:t, diff:S.set.diff, rules:rulesOn(), run:newRun(), seen:[] };
  if (k === 'lent') { go.pool = mixUp(ORDER.filter(x => !fxParts(x))).slice(0, 8); go.seen = [...go.pool]; }
  if (k === 'wheel') go.fights = [4, 9, 14, 19, 24, 29, 39, 44].map(f => { const l = floorFights(f); return { floor:f, fight:l[Math.random() * l.length | 0] }; });
  trialNext();
}
const mixUp = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
/* every normal fight of a floor */
const floorFights = f => [...STEPS.filter(s => s.floor === f && s.fight && !s.boss).map(s => s.fight), ...Object.values(MAPS[f]?.rooms || {}).map(r => r.foe?.fight).filter(Boolean)];
const bossOf = f => BOSSES.find(s => s.floor === f);
function trialNext() {
  const t = S.trial; t.on = 1; S.owed = 0; S.offer = null;
  if (t.k === 'mirror') { t.run = freshRun(t.team.flatMap(k => fxParts(k) || [k]), 43); t.run.rage = 1.4; return trialFight({ fight:['altA', 'altB', 'altC', 'altD'].slice(0, Math.max(1, t.team.flatMap(k => fxParts(k) || [k]).length)), floor:43, bg:'tiles', mirror:1 }); }
  if (t.k === 'neb') { const w = t.i + 1, f = Math.min(50, w), pool = w > 50 ? 41 + (w * 7) % 10 : f; rushBonus(t.run, { floor:f }); if (!t.next) { const l = floorFights(pool); t.next = w % 10 ? { fight:l[Math.random() * l.length | 0], floor:pool } : { fight:bossOf(w > 50 ? [45, 50][w / 10 % 2] : f).fight, floor:w > 50 ? [45, 50][w / 10 % 2] : f, boss:1 }; } t.run.rage = w > 50 ? 1 + .06 * (w - 50) : 1; return trialFight(t.next); }
  if (t.k === 'lent') return lentSheet(); return wheelSheet();
}
function trialFight(st) { const t = S.trial; closeSheet(); S.team = t.team; S.run = t.run; t.run.rules = [...t.rules, ...(st.rule ? [st.rule] : [])]; t.run.mirror = st.mirror || 0; save(); startFight({ ...st, free:1, trial:1, diff:t.diff, party:t.team }); }
/* eight borrowed entities: choose four */
function lentSheet() {
  const t = S.trial, b = bossOf(WORLD_END[t.i]), bk = b.fight.find(k => FOES[k].boss); let pick = (t.pick || []).filter(k => t.pool.includes(k)), look = null; mode('fork'); Rooms.on(null, 'waiting');
  const draw = () => {
    sheet(`<h2>Borrowed Team</h2><div class="find"><img src="${pic(bk)}" alt=""><div><p>Boss ${t.i + 1} of ${WORLD_END.length}: <b>${FOES[bk].name}</b> ${chip(FOES[bk].type)}</p><p>${t.left ? `${HEROES[t.left].name} went home. <b>${HEROES[t.came].name}</b> is new here. ` : ''}Choose four.</p></div></div><div class="pick lent">${t.pool.map(k => `<button data-k="${k}" class="${pick.includes(k) ? 'in' : ''}" style="--c:${HEROES[k].color}"><span class="por"><img src="${pic(k)}" alt=""></span><b>${nick(k)}</b>${chips(k)}${k === t.came ? '<i>new</i>' : b.fight.some(f => typeHit(k, f) > 1) ? '<i class="ok">good now</i>' : ''}<small>${HEROES[k].role}</small></button>`).join('')}</div>${look ? `<p><b>${HEROES[look].name}:</b> ${HEROES[look].how}</p>` : ''}<button class="btn main" id="ok">${pick.length === 4 ? 'Go' : `Choose ${4 - pick.length} more`}</button><button class="btn alt" id="out">Later</button>`, { ok:() => { t.pick = t.team = ORDER.filter(k => pick.includes(k)); t.run = freshRun(t.team, b.floor); trialFight(b); }, out:free }, 1);
    $('#paper #ok').disabled = pick.length !== 4; $('#paper').querySelectorAll('[data-k]').forEach(x => x.onclick = () => { const k = look = x.dataset.k; pick = pick.includes(k) ? pick.filter(q => q !== k) : pick.length < 4 ? [...pick, k] : pick; Sound.play('tap'); draw(); });
  };
  draw();
}
/* the wheel. The chances are written on it: every part is as big as its chance. */
const WHEELS = { safe:{ n:'Safe wheel', s:1, d:'4 of 6 parts help you.', l:() => [...mixUp(GOOD_RULES).slice(0, 4), ...mixUp(HARD_RULES).slice(0, 2)] }, wild:{ n:'Wild wheel', s:3, d:'5 of 6 parts are against you.', l:() => [...mixUp(HARD_RULES), mixUp(GOOD_RULES)[0]] } };
function wheelSheet() {
  const t = S.trial, f = t.fights[t.i]; mode('fork'); Rooms.on(null, 'casino'); if (!t.w) t.w = { safe:mixUp(WHEELS.safe.l()), wild:mixUp(WHEELS.wild.l()) }; save();
  const face = l => `<div class="wheel"><div class="disc">${l.map((k, i) => `<span class="${RULES[k].good ? 'g' : ''}" style="--i:${i}"><b>${RULES[k].n}</b></span>`).join('')}</div><i></i></div>`;
  if (t.rule) return sheet(`<h2>${RULES[t.rule].n}</h2><p>${RULES[t.rule].d}</p><p>Win this fight for <b>${WHEELS[t.bet].s} star${WHEELS[t.bet].s > 1 ? 's' : ''}</b>.</p><button class="btn main" id="ok">Fight</button>`, { ok:() => wheelFight() });
  sheet(`<h2>The Casino</h2><p>Fight ${t.i + 1} of 8. You have <b>${t.stars} stars</b>. Against: ${[...new Set(f.fight)].map(k => FOES[k].name).join(', ')}.</p><div class="wheels">${Object.keys(WHEELS).map(k => `<div>${face(t.w[k])}<button class="btn${k === 'safe' ? ' main' : ''}" data-w="${k}">${WHEELS[k].n} <small>${WHEELS[k].s} star${WHEELS[k].s > 1 ? 's' : ''}</small></button><p>${WHEELS[k].d}</p></div>`).join('')}</div><button class="btn alt" id="out">Later</button>`, { out:free }, 1);
  $('#paper').querySelectorAll('[data-w]').forEach((b, n) => b.onclick = async () => { if (t.rule) return; const k = b.dataset.w, i = Math.random() * 6 | 0; t.bet = k; t.rule = t.w[k][i]; save(); Sound.wake(); Sound.play('tap'); $('#paper').querySelectorAll('button').forEach(x => x.disabled = true); const D = $('#paper').querySelectorAll('.disc')[n]; const end = -(i * 60 + 30) - 360 * (calm ? 0 : 5) + (Math.random() * 36 - 18); D.style.transition = `transform ${calm || Q.has('fast') ? .1 : 2.6}s cubic-bezier(.15,.7,.1,1)`; D.style.transform = `rotate(${end}deg)`; await new Promise(r => setTimeout(r, calm || Q.has('fast') ? 200 : 2800)); if (S.trial !== t || app.dataset.mode !== 'fork') return; Sound.play(RULES[t.rule].good ? 'win' : 'down'); wheelSheet(); });
}
function wheelFight() { const t = S.trial, f = t.fights[t.i]; t.run = freshRun(t.team.flatMap(k => fxParts(k) || [k]), f.floor); trialFight({ ...f, rule:t.rule, bg:'casino' }); }
/* after a fight */
function trialDone(how) {
  const t = S.trial, win = how === 'win'; t.rounds += B.round; let over = !win, v = 0;
  if (win) {
    t.i++; if (t.k === 'mirror') over = 1;
    if (t.k === 'neb') { t.run = S.run = B.run; t.next = null; const five = t.i % 5 === 0; if (five) { t.run.hp = {}; t.run.breach = 100; } else rushRest(t.run); const who = t.team.flatMap(k => fxParts(k) || [k]); if (t.i < 50) for (let n = 0; n < 3; n++) takePage(t.run, offerPages(t.run, who)[Math.random() * 3 | 0], ORDER); setBest('neb', t.i); S.owed = 1; S.gold = five ? 1 : 0; S.offer = offer(); save(); return play(); }
    if (t.k === 'lent') { const four = mixUp(t.team), l = ORDER.filter(k => !fxParts(k) && !t.pool.includes(k)), nw = l.filter(k => !t.seen.includes(k)); t.left = four[0]; t.came = mixUp(nw.length ? nw : l)[0]; t.seen.push(t.came); t.pool = t.pool.map(k => k === t.left ? t.came : k); over = t.i >= WORLD_END.length; }
    if (t.k === 'wheel') { t.stars += WHEELS[t.bet].s; t.rule = t.w = null; over = t.i >= 8; }
  }
  if (!over) { save(); return trialNext(); }
  v = t.k === 'mirror' ? win ? B.round : 0 : t.k === 'wheel' ? t.stars : t.i; const rec = v > 0 && setBest(t.k, v), all = win; S.trial = null; save(); if (all) { Sound.play('win'); flash('#fff', .8); }
  const txt = { mirror:win ? `You beat yourself in <b>${v}</b> rounds.` : 'The dark ones are still standing. They look a little proud.', neb:`You beat <b>${v}</b> waves.`, lent:`You beat <b>${v} of ${WORLD_END.length}</b> bosses with borrowed entities.`, wheel:`You go home with <b>${v} of 24</b> stars.` }[t.k];
  sheet(`<h2>${all ? `${TRIALS[t.k].n}: done!` : 'It is over'}</h2><div class="credits">${t.team.map(k => `<img src="${pic(k)}" alt="">`).join('')}</div><p>${txt}${t.rules.length ? ` Extra rules: ${t.rules.map(k => RULES[k].n).join(', ')}.` : ''}</p><p>${rec ? '<b>A new best score!</b>' : scoreText(t.k, bestAt(t.k)) + '.'}</p><button class="btn main" id="again">Again</button><button class="btn alt" id="out">Back</button>`, { again:() => trialStart(t.k), out:free });
}

/* ================= A FRIEND WANTS A TEST. In the story, after a boss, when somebody fought with you for a long time. You cannot lose anything. ================= */
const TEST_AT = 6;
const askerNow = () => { const l = four().filter(k => !fxParts(k) && k !== fixedOne() && !(S.trust || []).includes(k) && ((S.used || {})[k] || 0) >= TEST_AT); return l.length && four().length === 4 ? l.sort((a, b) => S.used[b] - S.used[a])[0] : null; };
function testSheet() {
  const k = S.asker; mode('fork'); Rooms.on(null, 'dorm'); sheet(`<div class="find"><img src="${pic(k)}" alt=""><div><h2>${HEROES[k].name} wants a test</h2><p>You won ${S.used[k]} boss fights together. Now ${nick(k)} wants to know how strong you really are: <b>the other three against ${nick(k)}.</b></p></div></div><p>If you win, ${nick(k)} trusts you: 20 armor at the start of every fight, and 8% more damage and healing, for good. If you lose, nothing happens.</p><button class="btn main" id="ok">Let us go</button><button class="btn alt" id="no">Not now</button>`, { ok:() => { S.asker = null; save(); testFight(k); }, no:() => { S.asker = null; S.used[k] -= 2; save(); play(); } });
}
function testFight(k) { const f = floorAt(S.step), l = four().filter(x => x !== k); S.run.test = { k, hp:FOES[bossOf(f).fight.find(x => FOES[x].boss)].hp * .55 }; startFight({ fight:['altb1'], floor:f, bg:'dorm', test:k, party:l, rest:1 }); }
function testDone(how) { const k = fight.test; delete S.run.test; if (how === 'win') { S.trust = [...(S.trust || []), k]; Sound.play('win'); } save(); sheet(`<div class="find"><img src="${pic(k)}" alt=""><div><h2>${how === 'win' ? `${HEROES[k].name} trusts you` : 'Not yet'}</h2><p>${how === 'win' ? `From now on ${nick(k)} starts every fight with 20 armor, and is 8% stronger.` : `${nick(k)} helps everybody up again. "Not bad. One more time?"`}</p></div></div>${how === 'win' ? '' : '<button class="btn main" id="again">One more time</button>'}<button class="btn${how === 'win' ? ' main' : ' alt'}" id="ok">Go on</button>`, { again:() => testFight(k), ok:() => { if (how !== 'win') S.used[k] -= 2; save(); play(); } }); }

/* ================= WHOSE SHADOW IS THIS? A small game in the resting rooms. ================= */
function shadowGame(then, n = 0, right = 0) {
  const l = mixUp(realHeroes().filter(heroMet)).slice(0, 4), k = l[Math.random() * l.length | 0]; if (l.length < 4) return then();
  sheet(`<h2>Whose shadow is this?</h2><p>${n + 1} of 3. Everybody sits around the lamp and guesses.</p><div class="shadowg"><img src="${pic(k)}" alt="A shadow"></div><div class="twoh four2">${l.map(x => `<button class="btn alt" data-s="${x}">${nick(x)}</button>`).join('')}</div>`, {});
  let done_ = 0; $('#paper').querySelectorAll('[data-s]').forEach(b => b.onclick = () => { if (done_) return; done_ = 1; const ok = b.dataset.s === k; $('.shadowg').classList.add('lit'); b.classList.add(ok ? 'yes' : 'nope'); $('#paper').querySelector(`[data-s="${k}"]`).classList.add('yes'); Sound.play(ok ? 'win' : 'tap'); setTimeout(() => { if (!$('.shadowg')) return; right += ok; if (n < 2) return shadowGame(then, n + 1, right); if (S.run) S.run.breach = Math.min(100, (S.run.breach || 0) + right * 10); const M = own(); M.shadow = Math.max(M.shadow || 0, right); save(); sheet(`<h2>${right} of 3</h2><p>${right ? `Everybody is in a good mood: <b>the Breach bar is ${right * 10}% fuller.</b>` : 'Nobody wins anything, but everybody laughed.'}</p><button class="btn main" id="ok">Go on</button>`, { ok:then }); }, calm || Q.has('fast') ? 250 : 1100); });
}

/* ================= THE BOOK: fusions and badges ================= */
const fusLog = () => own().fuslog || [];
/* w = the world you have to finish */
const BADGES = [
  ...WORLD_NAMES.slice(0, WORLD_END.length).map((n, i) => ({ n, d:`Finish World ${i + 1}.`, ok:() => farOwn() > lastStep(WORLD_END[i]) })),
  { n:'Old friends', d:'Make 5 bonds.', ok:() => Object.keys(own().bonds || {}).filter(bonded).length >= 5 }, { n:'One big family', d:'Make 40 bonds.', ok:() => Object.keys(own().bonds || {}).filter(bonded).length >= 40 },
  { n:'Eavesdropper', d:'See 6 secret scenes.', ok:() => (own().moments || []).length >= 6 }, { n:'Reader', d:'Find 5 secret files.', ok:() => (own().stars || []).length >= 5 }, { n:'Archivist', d:'Find 30 secret files.', ok:() => (own().stars || []).length >= 30 },
  { n:'Trusted', d:'Win the test of a friend.', ok:() => (own().trust || []).length >= 1 }, { n:'Mad scientist', d:'Make 10 different fusions.', ok:() => fusLog().length >= 10 }, { n:'Everybody is here', d:'Meet every entity.', ok:() => realHeroes().every(heroMet) },
  { n:'Face to face', d:'Beat yourself in the mirror fight.', ok:() => !!bestAt('mirror') }, { n:'Ten waves', d:'Reach wave 10 in the Never Ending Battle.', ok:() => bestAt('neb')?.v >= 10 }, { n:'Never ending', d:'Reach wave 50 in the Never Ending Battle.', ok:() => bestAt('neb')?.v >= 50 }, { n:'Good host', d:'Beat all bosses with a borrowed team.', ok:() => bestAt('lent')?.v >= WORLD_END.length }, { n:'High roller', d:'Get 16 stars in the Casino.', ok:() => bestAt('wheel')?.v >= 16 }, { n:'The hard way', d:'Get a score with 3 extra rules or more.', ok:() => Object.values(own().most || {}).some(n => n >= 3) },
  { n:'In a hurry', d:'Finish a Boss Rush.', ok:() => RUSHES.some(r => Object.values((own().rush || {})[r.k] || {}).some(b => b.i >= r.l.length)) }, { n:'I know that shadow', d:'Guess 3 of 3 shadows.', ok:() => own().shadow >= 3 }, { n:'Rescuer', d:'Cut 5 people loose in the Mushroom World.', ok:() => (own().run?.saved || 0) >= 5 }, { n:'Strange things', d:'Find 5 strange things. They are in hidden rooms, one for every two worlds.', ok:() => (own().odd || []).length >= 5 }, { n:'Nine thousand days', d:'Win the secret fight. It is behind the last hidden room.', ok:() => !!own().held }, { n:'Three goodbyes', d:'See all three endings.', ok:() => (own().ends || []).length >= 3 }, { n:'Four, and no more', d:'Finish a world with the Fixed Four.', ok:() => !!own().fixedWin }
];
function extraShelf(kind) {
  if (kind === 'badges') { const n = BADGES.filter(b => b.ok()).length; return [`${n} of ${BADGES.length} badges.`, `<div class="badges">${BADGES.map(b => `<div class="${b.ok() ? 'hit' : ''}"><i>${b.ok() ? '&#9733;' : '&#9734;'}</i><b>${b.n}</b><small>${b.d}</small></div>`).join('')}</div>`]; }
  const l = fusLog(); return [`${l.length} different fusions made. The first one gives the head, the second one the body.`, l.length ? `<div class="zoo shelf">${l.map(([a, b]) => { const k = previewFx(a, b); return `<button data-b="${k}"><img src="${pic(k)}" alt=""><small>${HEROES[k].name}</small><small class="dimm">${nick(a)} + ${nick(b)}</small></button>`; }).join('')}</div>` : '<p>Nothing here yet. After a hard fight or a boss you can sometimes find a fusion cell.</p>'];
}
