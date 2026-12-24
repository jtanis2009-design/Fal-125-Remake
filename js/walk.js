/* FAL125 REMAKE: walking through a floor (js/maps.js) and FREEPLAY. */
const floorSteps = f => { const l = STEPS.map((s, i) => [s, i]).filter(([s]) => s.floor === f); return { first:l.find(([s]) => s.fight)[1], boss:l.find(([s]) => s.boss)?.[1] }; };

const Walk = (() => {
  let M, room, id, x = .1, dir = 1, goal = null, want = null, items = [], last = 0, live = false, talkNo = 0; const held = {};
  const el = s => $('#walk ' + s), quick = () => Q.has('fast'), P = () => S.map, done = k => P().done.includes(k), got = k => P().got.includes(k);
  const dims = () => { const w = $('#walk').clientWidth, h = $('#walk').clientHeight, W = Math.max(w, h * 16 / 9), u = Math.min(h * .33, W * .165, w * .42); return { w, h, W, u }; };

  function enter(st) {
    const f = st.floor; M = MAPS[f]; if (P() && P().f === f && P().v !== 8) S.map = { f, v:8, room:'a', x:.3, done:P().done.length ? ['a'] : [], got:[], seen:[], open:[], said:[], keys:0 };   /* a walk from before the short floors (R8) */
    if (!P() || P().f !== f) S.map = { f, v:8, room:M.start, x:.14, done:[], got:[], seen:[], open:[], said:[], keys:0 };
    if (st.fork && !P().done.length) P().done.push(Object.keys(M.rooms).find(k => M.rooms[k].foe?.main));   /* a save from before the maps: the first fight was already won */
    B = null; freshNow(f); app.classList.remove('dark', 'foeTurn'); mode('walk'); Rooms.on(null, 'cell'); Sound.music(f >= NOTHING ? 'void' : f >= HIVE ? f > 48 ? 'hive' : 'trail' : f >= ECHO ? 'glitch' : f >= STUDY ? 'cult' : f >= SMILE ? 'hollow' : f >= ORDERS ? 'order' : f >= HAVEN ? 'haven' : f >= LIGHT ? 'night' : f >= WET ? 'sewer' : 'deep'); $('#where').textContent = FLOOR_NAMES[f]; $('#dots').innerHTML = ''; ruleChip(f); bar();
    show_(P().room, P().x); if (!S.walked) { S.walked = 1; save(); hint('Tap where you want to go, or use the arrow keys. Walk into enemies to fight them.', 6000); }
  }
  function go(to, from) { const r = M.rooms[to], d = r.doors.find(q => q.to === from), px = !d ? .12 : d.side === 'L' ? .1 : d.side === 'R' ? .9 : d.x; Sound.play('page'); if (!calm && !quick()) $('#walk').animate([{ opacity:0 }, { opacity:1 }], { duration:260 }); show_(to, px); }
  function show_(k, px) {
    id = k; room = M.rooms[k]; x = px; goal = want = null; dir = px > .5 ? -1 : 1; P().room = k; const fresh = !P().seen.includes(k); if (fresh) P().seen.push(k); Rooms.on(null, Tape.bg(P().f, k, room.bg)); $('#walk').dataset.w = worldOf(S.step); glitchy(); build(); save(); mini(); live = true; frame(0, 1); el('#rname').textContent = room.n;
    if (room.secret && fresh) { S.secrets = [...new Set([...(S.secrets || []), P().f])]; save(); }
    if (fresh) k === M.start ? Tape.floor(P().f) : Tape.room(k); talkNo++; if (k === 'b' && fixedOne() && SERP_WALK[P().f] && !P().said.includes('serp') && (!room.foe || done(k))) { P().said.push('serp'); save(); talk([['serpentine', SERP_WALK[P().f]], ...(room.say || []).filter(l => souls().includes(l[0]))], talkNo); P().said.push(k); return; } if (room.say && !P().said.includes(k) && (!room.foe || done(k))) P().said.push(k), talk(room.say.filter(l => souls().includes(l[0])), talkNo);
  }
  /* everything in the room you can use: x, what the button says, what it does */
  function build() {
    if (P().f >= ECHO && P().f < HIVE) altsNow(P().f);
    items = []; const box = el('#stuff'); box.innerHTML = '';
    const add = (o, html, cls, bottom, z) => { const e = document.createElement('button'); e.className = 'thing ' + cls; e.innerHTML = html; e.style.left = o.x * 100 + '%'; e.style.bottom = bottom + '%'; e.style.zIndex = z; e.tabIndex = -1; e.dataset.i = items.length; o.el = e; items.push(o); box.append(e); };
    for (const d of room.doors) {
      const key = id + '>' + d.to, boss = d.to === 'boss', to = M.rooms[d.to], name = boss ? 'Boss' : P().seen.includes(d.to) || d.side === 'L' ? to.n : to.secret ? 'Hidden room' : to.foe && fightOf(to.foe).hard ? 'Hard fight' : d.side === 'D' ? 'Rest' : 'Go on', shut = d.need && P().keys < d.need, hid = d.hide && !P().open.includes(key);
      const o = { x:d.side === 'L' ? .03 : d.side === 'R' ? .97 : d.x, d, kind:'door', shut, boss, fresh:!boss && !P().seen.includes(d.to) };
      if (hid) { o.kind = 'crack'; o.x = d.side === 'D' ? d.x : .9; o.fresh = true; o.label = 'Look at the wall'; o.run = () => { P().open.push(key); Sound.play('broke'); hint('The wall moves. A hidden room!'); rebuild(); save(); }; add(o, `<img src="${Things('crack')}" alt="A crack in the wall">`, 'crack', 40, 2); continue; }
      o.label = shut ? 'Locked' : boss ? 'Go to the boss' : d.side === 'D' ? 'Go in' : 'Go on';
      o.run = () => { if (shut) { Sound.play('miss'); return hint(`Locked. You have ${P().keys} of ${d.need}: ${M.key}. Look around in the other rooms.`); } if (boss) return Tape.door(() => { S.step = floorSteps(P().f).boss - 1; P().x = x; live = false; save(); play(); }); go(d.to, id); };
      add(o, `<span class="lbl">${d.side === 'L' ? '&#9664; ' : ''}${shut ? `Locked ${P().keys}/${d.need}` : name}${d.side === 'R' ? ' &#9654;' : ''}</span>${d.side === 'D' ? '<i></i>' : ''}`, `door ${d.side}${shut ? ' shut' : ''}${boss ? ' boss' : ''}`, d.side === 'D' ? 30.5 : 34, 3);
    }
    (room.things || []).forEach((t, i) => {
      const key = id + i, used = got(key), isKey = t.k === 'key' || t.k === 'lever' || t.key; if (used && t.k === 'key') return;
      if (t.k === 'recruit') { if (roster().includes(t.hero)) return; const h = HEROES[t.hero], o = { x:t.x, kind:'thing', fresh:true, label:'Talk' };
        o.run = () => sheet(`<div class="find"><img src="${pic(t.hero)}" alt=""><div><p>${t.t}</p></div></div><h2>${h.name} wants to come along</h2><p>${chip(h.type)} <b>${h.role}.</b> ${h.how}</p><button class="btn main" id="ok">Welcome</button>`, { ok:() => { S.met = [...new Set([...(S.met || []), t.hero])]; P().x = x; save(); Sound.play('win'); teamSheet(`${h.name} joins you`, 'Four entities can go. To swap, tap someone to leave them behind, then tap who comes along.', () => { bar(); rebuild(); save(); }, t.hero); } });
        return add(o, `<span class="lbl">!</span><img class="who" src="${pic(t.hero)}" alt="${h.name}">`, 'person', 17, 4); }
      if (t.k === 'odd' || t.k === 'five') return oddThing(t, x, add, () => { rebuild(); bar(); });
      const o = { x:t.x, kind:'thing', fresh:!used, label:{ note:'Read', key:'Take', lever:used ? 'Look' : 'Pull', locker:used ? 'Look' : 'Open', bed:'Rest', pot:'Eat', tree:'Eat', person:'Talk' }[t.k] };
      o.run = () => {
        const g = t.gift, first = !got(key); if (first) { P().got.push(key); if (isKey) { P().keys++; Sound.play('win'); } else Sound.play(g ? 'heal' : 'page');
          if (g?.hp) for (const k of ORDER) { S.run.bonus[k] = (S.run.bonus[k] || 0) + g.hp; if (S.run.hp[k] != null) S.run.hp[k] += g.hp; } if (g?.rest) S.run.hp = {}; if (g?.breach) S.run.breach = 100; if (t.page) { S.owed = 1; S.offer = offer(); } P().x = x; save(); }
        const text = first || t.k === 'note' || t.k === 'person' ? t.t : 'Empty now.', after = () => { if (S.owed) return play(); rebuild(); bar(); };
        sheet(`<div class="find"><img src="${t.k === 'person' ? pic(t.sprite) : Things(t.k)}" alt=""><div><p>${text}</p>${first && isKey ? `<p><b>${M.key} ${P().keys} of ${Math.max(...Object.values(M.rooms).flatMap(r => r.doors.map(d => d.need || 0)))}</b></p>` : ''}</div></div><button class="btn main" id="ok">Go on</button>${first && t.k === 'pot' && !S.free && realHeroes().filter(heroMet).length > 3 ? '<button class="btn alt" id="game">Play "Whose shadow is this?"</button>' : ''}`, { ok:after, game:() => shadowGame(after) });
      };
      add(o, t.k === 'person' ? `<img class="who" src="${pic(t.sprite)}" alt="Somebody">` : `<img src="${Things(used && ['lever', 'locker'].includes(t.k) ? t.k + '_used' : t.k)}" alt="${o.label}">`, t.k + (used ? ' used' : ''), t.k === 'person' ? 17 : 25, 4);
    });
    if (room.foe && !done(id)) { const f = fightOf(room.foe), o = { x:room.foe.x, kind:'foe', fresh:true, label:'Fight', block:1 };
      /* walking into them starts the fight at once: no extra screen (the author wants the fights to come first) */
      o.run = () => { P().x = room.foe.x; save(); live = false; if (!calm && !quick()) flash('#fff', .8); Sound.play('ult'); startFight({ ...f, floor:P().f, map:id, bg:room.bg }); };
      add(o, `<span class="lbl red">${f.hard ? 'Hard fight' : f.rest ? 'Easy fight' : 'Fight'}</span><span class="mob">${f.fight.map((k, i) => `<img class="${FOES[k].alt ? 'altp' : ''}" src="${pic(k)}" alt="${FOES[k].name}" style="height:${FOES[k].size * 92}%;animation-delay:${-i * .7}s">`).join('')}</span>`, 'foes', 12, 6); }
    team().forEach((k, i) => { const e = document.createElement('div'); e.className = 'wk'; e.dataset.k = k; e.style.zIndex = 12 - i; e.innerHTML = `<img src="${pic(k)}" alt="${HEROES[k].name}" style="height:${HEROES[k].size * 100}%">`; box.append(e); });
  }
  const rebuild = () => { build(); mini(); frame(0, 1); };
  function fightOf(f) { const l = STEPS.filter(s => s.floor === P().f); if (f.main) return { ...l.find(s => s.fight), pages:1 }; if (f.way != null) { const w = l.find(s => s.fork).fork[f.way]; return { ...w, pages:f.way ? 0 : 1, hard:!f.way }; } return { ...f }; }
  function bar() { $('#walkbar').style.setProperty('--n', team().length); $('#walkbar').innerHTML = `${team().map(k => { const m = Battle.maxHp(k, S.run), h = Math.min(m, S.run.hp[k] ?? m); return `<button data-h="${k}" style="--c:${HEROES[k].color}"><span><img src="${pic(k)}" alt=""></span><b>${nick(k)}</b><i><u style="width:${h / m * 100}%"></u></i></button>`; }).join('')}<button class="btn" id="wteam">Team</button>`;
    $('#walkbar').querySelectorAll('[data-h]').forEach(b => b.onclick = () => heroFile(b.dataset.h)); $('#wteam').onclick = () => { Sound.play('page'); teamSheet('Change the team', '', () => { bar(); rebuild(); save(); }); }; }
  function mini() {
    const seen = P().seen, near = new Set(seen.flatMap(k => M.rooms[k].doors.filter(d => d.to !== 'boss' && (!d.hide || P().open.includes(k + '>' + d.to))).map(d => d.to))), all = Object.entries(M.rooms).filter(([k]) => seen.includes(k) || near.has(k)), cs = all.map(([, r]) => r.at[0]), rs = all.map(([, r]) => r.at[1]), c0 = Math.min(...cs), r0 = Math.min(...rs);
    el('#mini').innerHTML = all.map(([k, r]) => `<i class="${k === id ? 'me' : seen.includes(k) ? 'seen' : ''}${r.secret ? ' sec' : ''}" style="grid-column:${r.at[0] - c0 + 1};grid-row:${r.at[1] - r0 + 1}" title="${seen.includes(k) ? r.n : '?'}">${seen.includes(k) ? (r.foe && !done(k) ? '!' : '') : '?'}</i>`).join('') + (P().keys ? `<b>${M.key}: ${P().keys}</b>` : '');
  }
  let hintNo = 0; function hint(t, ms = 3600) { const h = el('#hint'), n = ++hintNo; h.textContent = t; h.className = 'on'; setTimeout(() => { if (n === hintNo) h.className = ''; }, ms); }
  const speaker = k => [...el('#stuff').querySelectorAll('.wk')].find(e => e.dataset.k === k || fxParts(e.dataset.k)?.includes(k));
  async function talk(l, n) { await wait(500); for (const [k, t] of l) { const e = speaker(k); if (n !== talkNo || !e) return; const b = document.createElement('div'); b.className = 'talk'; b.textContent = t; b.style.setProperty('--c', HEROES[k].color); el('#world').append(b); b.dataset.k = k; frame(0, 1); await wait(1500 + t.length * 48); b.remove(); await wait(150); } }

  const nearest = () => items.filter(o => Math.abs(o.x - x) < (o.block ? .13 : .06)).sort((a, b) => (b.block || 0) - (a.block || 0) || Math.abs(a.x - x) - Math.abs(b.x - x))[0];
  function use(o) { if (o) { goal = want = null; o.run(); } }
  function step(dx) { const foe = items.find(o => o.block); let nx = Math.max(.03, Math.min(.97, x + dx)); if (foe) { const side = x <= foe.x ? -1 : 1, lim = foe.x + side * .115; if (side < 0 ? nx > lim : nx < lim) { x = lim; use(foe); return; } } x = nx; }
  function frame(ms, still) {
    if (!still) { requestAnimationFrame(frame); if (!live || app.dataset.mode !== 'walk') { last = ms; return; } }
    const g = dims(), dt = Math.min(.05, (ms - last) / 1000 || 0); if (!still) last = ms; const busyNow = $('#sheet').classList.contains('on'); let mv = 0;
    if (!still && !busyNow) {
      const k = (held.r ? 1 : 0) - (held.l ? 1 : 0); if (k) { goal = want = null; mv = k; } else if (goal != null) mv = Math.abs(goal - x) < .008 ? 0 : Math.sign(goal - x);
      if (mv) { dir = mv; const v = g.u * 3.7 / g.W * dt * mv; step(goal != null && Math.abs(goal - x) < Math.abs(v) ? goal - x : v); if (app.dataset.mode !== 'walk') return; }
      if (goal != null && Math.abs(goal - x) < .009) { const w = want; goal = want = null; if (w) return use(w); }
      if (k && (x <= .031 || x >= .969)) { const o = items.find(o => o.kind === 'door' && o.d.side === (x < .5 ? 'L' : 'R')); if (o && !o.shut && !o.boss) return use(o); }
    }
    const w = el('#world'); w.style.width = g.W + 'px'; w.style.setProperty('--u', g.u + 'px'); const cam = Math.max(g.w - g.W, Math.min(0, g.w / 2 - x * g.W)); w.style.transform = `translate3d(${Math.round(cam)}px,0,0)`;
    /* the others walk behind the first one, each at a small distance from the one in front */
    const gap = g.u * .6 / g.W; let ahead = x;
    el('#stuff').querySelectorAll('.wk').forEach((e, i) => {
      let cur = e._x; if (!i) cur = x; else if (still || cur == null) cur = cur == null || Math.abs(cur - ahead) > gap * 1.5 ? ahead - dir * gap : cur;
      else { const far = cur - ahead, t = Math.abs(far) > gap ? ahead + Math.sign(far) * gap : cur; cur += (t - cur) * Math.min(1, dt * 14); }
      if (i && (cur < .02 || cur > .98)) cur = Math.max(.02, Math.min(.98, cur)); e.classList.toggle('go', !!mv || Math.abs(cur - (e._x ?? cur)) > .0008); e._x = ahead = cur; e.style.left = cur * 100 + '%'; e.firstChild.style.scale = `${dir < 0 ? -1 : 1} 1`;
    });
    w.querySelectorAll('.talk').forEach(b => { const e = speaker(b.dataset.k); if (!e) b.remove(); else { const half = Math.min(150, g.w / 2 - 16), px = Math.max(-cam + half + 10, Math.min(-cam + g.w - half - 10, e._x * g.W)); b.style.left = px + 'px'; } });
    if (!still) Tape.follow(x, dir, mv, dt); const n = nearest(), a = el('#act'); a.className = n && !busyNow ? 'on' : ''; if (n) a.textContent = n.label; items.forEach(o => o.el.classList.toggle('near', o === n)); act = n;
  }
  let act = null;
  function start() {
    requestAnimationFrame(frame); const w = $('#walk'); el('#act').onclick = e => { e.stopPropagation(); Sound.wake(); use(act); };
    w.onpointerdown = e => { if (e.target.closest('#act')) return; e.preventDefault(); document.activeElement?.blur(); Sound.wake(); const g = el('#world').getBoundingClientRect(), t = e.target.closest('.thing'); want = t ? items[+t.dataset.i] : null; goal = want ? want.x : Math.max(.04, Math.min(.96, (e.clientX - g.left) / g.width)); const foe = items.find(o => o.block); if (want && foe && want !== foe && (x < foe.x) !== (want.x < foe.x)) { want = foe; goal = foe.x;  } if (want && Math.abs(goal - x) < .01) { const q = want; use(q); } };
    const K = { ArrowLeft:'l', a:'l', A:'l', ArrowRight:'r', d:'r', D:'r' };
    addEventListener('keydown', e => { if (app.dataset.mode !== 'walk') return; if ($('#sheet').classList.contains('on')) return; if (K[e.key]) { held[K[e.key]] = 1; e.preventDefault(); } if (['ArrowUp', 'w', 'e', ' ', 'Enter'].includes(e.key) && !e.repeat && document.activeElement?.tagName !== 'BUTTON') { e.preventDefault(); use(act); } if (e.key === 'Escape') menu(); });
    addEventListener('keyup', e => { if (K[e.key]) held[K[e.key]] = 0; }); addEventListener('blur', () => { held.l = held.r = 0; }); addEventListener('resize', () => { if (app.dataset.mode === 'walk') frame(0, 1); });
  }
  /* used by tools/shots.js: does one sensible thing in the room */
  function bot() { const foe = items.find(o => o.block), l = items.filter(o => o.fresh && !o.shut && o !== foe && !o.boss), o = foe && Math.random() < .5 ? foe : l.length ? l[Math.random() * l.length | 0] : foe || items.find(o => o.boss && !o.shut) || (() => { const d = items.filter(o => o.kind === 'door' && !o.shut); return d[Math.random() * d.length | 0]; })(); if (o) { x = o.block ? o.x - .12 : o.x; use(o); } return o?.label; }
  return { enter, start, bot, stop() { live = false; }, get items() { return items; }, set x(v) { x = v; el('#stuff').querySelectorAll('.wk').forEach(e => { e._x = null; }); frame(0, 1); }, get id() { return id; } };
})();

/* ================= FREEPLAY: try anything. It has its own save, your story is never touched. ================= */
let MAIN = null;
function freeplay() {
  if (!S.free) { MAIN = S; let o = null; try { o = JSON.parse(localStorage.getItem(KEY + '_free')); } catch (e) {} S = { step:0, far:999, team:[...START], pick:['kennel', 'hound'], place:'cell', level:1, have:'some', god:false, full:false, tab:'fight', ...o, free:1, set:MAIN.set, run:newRun(), map:null, owed:0, gift:0 }; setPerk(S.perk || null); }
  free();
}
function leaveFree() { if (MAIN) { S = MAIN; MAIN = null; setPerk(S.perk || null); } }
const home = () => S.free ? free() : select();
const ROOMS = { vcell:'Empty cells', vstreet:'Empty street', vdining:'Empty hall', vcore:'Empty core', vnone:'Nowhere', vhole:'The hole', casino:'Casino', waiting:'Waiting room', picnic:'Picnic', oldtree:'Old tree', armchairs:'Warm caps', sewing:'Sewing room', knot:'The knot', tentin:'Inside the tent', pocket:'Quiet pocket', trail:'Hiking trail', meadow:'Glowing meadow', camp:'Lost camp', mycel:'Mycelium', heart:'Heart of the hive', loading:'Loading screen', missing:'Missing textures', bounds:'Out of bounds', debug:'Debug room', climax:'The climax', cell:'Cell block', dorm:'Dorm', canteen:'Canteen', lab:'Laboratory', archive:'Archive', vent:'Ventilation', boiler:'Boiler room', reactor:'Reactor', office:'Office', drain:'Storm drain', pipe:'Pipe', block:'Flooded cells', pump:'Pump station', spore:'Spore garden', church:'Cathedral', fence:'The fence', forest:'Dead forest', village:'Village', road:'Checkpoint', gate:'The gate', house:'Cabin', welcome:'Welcome street', dining:'Dining hall', sleep:'Sleeping house', garden:'Garden', stairs:'The last door', alarm:'Alarm hall', recovery:'Recovery wing', tower:'Broadcast tower', ledger:'Ledger hall', core:'The core', hollow:'Pleasant Hollow', openhouse:'Open house', yellow:'Yellow halls', dreamwing:'Dream wing', pews:'The congregation', party:'Birthday party', booth:'Confession booths', zero:'Hallway of door 0', rainbow:'Rainbow room', circle:'Dream circle', tiles:'No mirrors', tongue:'The tongue', vigil:'Candle vigil', schism:'Day and night', night:'The Open Eye', closet:'Hidden room', lake:'Dry lake' };
function freeRun(floor = S.level) { const run = { ...newRun(), god:S.god, full:S.full, breach:0 }; if (S.have !== 'none') { for (const k of ORDER) run.bonus[k] = 4 * (floor - 1); pagesFor(run, souls(), S.have === 'all' ? 1 - Math.ceil(floor * .6) - 2 : 1, floor); } return run; }
function free() {
  sceneNo++; B = null; Walk.stop(); closeSheet(); app.classList.remove('dark', 'foeTurn'); mode('select'); Rooms.on(null, 'office'); Sound.music('title'); S.map = null; S.owed = 0; S.gift = 0; if (S.rush) S.rush.on = 0; if (S.trial) S.trial.on = 0; save();
  const seg = (id, l, v) => `<div class="seg" data-g="${id}">${l.map(([k, n]) => `<button data-v="${k}" aria-pressed="${String(v) === String(k)}">${n}</button>`).join('')}</div>`, D = $('#desk'), T = team();
  const pal = (h, l) => `<h4>${h}</h4><div class="zoo">${l.map(k => `<button data-f="${k}" aria-label="${FOES[k].name}"><img src="${pic(k)}" alt=""><small>${FOES[k].name}</small>${chip(FOES[k].type)}</button>`).join('')}</div>`;
  D.innerHTML = `<header><button class="chip" id="back">Back</button><h2>Freeplay</h2><button class="chip" id="gear">Settings</button></header>
    <div class="tabs"><button data-t="fight" aria-pressed="${S.tab === 'fight'}">Make a fight</button><button data-t="walk" aria-pressed="${S.tab === 'walk'}">Go to any floor</button><button data-t="rush" aria-pressed="${S.tab === 'rush'}">Boss Rush</button><button data-t="trial" aria-pressed="${S.tab === 'trial'}">Challenges</button></div>
    <div class="freebox${['rush', 'trial'].includes(S.tab) ? ' solo' : ''}"><div class="opts">
      <div class="row"><b>Difficulty</b>${seg('diff', Object.keys(DIFF).map(k => [k, DIFF[k].n]), S.set.diff)}</div>
      ${['rush', 'trial'].includes(S.tab) ? '' : `<div class="row"><b>Notebook pages</b>${seg('have', [['none', 'None'], ['some', 'Normal'], ['all', 'A lot']], S.have)}</div>
      <div class="row"><b>Entities can fall</b>${seg('god', [[false, 'Yes'], [true, 'No']], S.god)}</div>
      <div class="row"><b>Breach bar</b>${seg('full', [[false, 'Normal'], [true, 'Always full']], S.full)}</div>
      <div class="row"><b>Bonds</b>${seg('pals', [['all', 'Everybody'], ['own', 'My own'], ['none', 'None']], S.pals || 'all')}</div>`}
      ${S.tab === 'fight' ? `<div class="row"><label for="lv"><b>Enemy strength: <span id="lvn">${S.level}</span></b></label><input type="range" id="lv" min="1" max="40" value="${S.level}"></div><div class="row"><label for="pl"><b>Place</b></label><select id="pl">${Object.keys(ROOMS).map(k => `<option value="${k}"${k === S.place ? ' selected' : ''}>${ROOMS[k]}</option>`).join('')}</select></div>` : ''}</div>
    ${S.tab === 'trial' ? trialTab() : S.tab === 'rush' ? rushTab() : S.tab === 'fight' ? `<div class="lineup"><h4>Enemies in this fight (up to 4). Tap to take one out.</h4><div class="line">${[0, 1, 2, 3].map(i => S.pick[i] ? `<button data-out="${i}"><img src="${pic(S.pick[i])}" alt=""><small>${FOES[S.pick[i]].name}</small></button>` : '<div>+</div>').join('')}</div><button class="btn main" id="enter" ${S.pick.length ? '' : 'disabled'}>Start the fight</button></div>` : `<div class="lineup"><h4>Walk through any floor, with its story and boss. Nothing here changes your own game.</h4><div class="floors">${CHAPTERS.map((c, i) => `<button class="btn" data-c="${i}">${c.n}</button>`).join('')}</div></div>`}</div>
    <div class="squad"><div class="team">${T.map(k => `<button data-h="${k}" style="--c:${HEROES[k].color}"><span><img src="${pic(k)}" alt=""></span><div><b>${nick(k)}</b><small>${HEROES[k].role}, ${typesOf(k).join(' and ')}</small></div></button>`).join('')}</div><button class="btn" id="crew">Choose your team <small>All ${ORDER.length} entities</small></button></div>
    ${['rush', 'trial'].includes(S.tab) ? '' : `<div class="lineup spec"><h4>Special rewards. Tap one to use it, tap it again to stop.</h4><div class="floors">${Object.keys(SPECIALS).map(k => `<button class="btn${hasPerk(k) ? ' lit' : ''}" data-sp="${k}">${SPECIALS[k].n}<small>${hasPerk(k) ? perkText(k) : ''}</small></button>`).join('')}</div></div>`}
    ${S.tab === 'fight' ? `<div class="zoobox">${WORLD_FOES.map((l, i) => pal(`World ${i + 1}`, l)).join('')}</div>` : ''}`;
  const on = (q, f) => D.querySelectorAll(q).forEach(b => b.onclick = () => { Sound.wake(); Sound.play('tap'); f(b); }), again = () => { const y = $('#select').scrollTop; free(); $('#select').scrollTop = y; };
  on('[data-t]', b => { S.tab = b.dataset.t; free(); }); on('[data-g] button', b => { const g = b.parentNode.dataset.g, v = b.dataset.v; if (g === 'diff') S.set.diff = v; else S[g] = v === 'true' ? true : v === 'false' ? false : v; again(); });
  on('[data-f]', b => { if (S.pick.length < 4) S.pick.push(b.dataset.f); again(); }); on('[data-out]', b => { S.pick.splice(+b.dataset.out, 1); again(); }); on('[data-h]', b => heroFile(b.dataset.h)); on('#crew', () => teamSheet('Choose your team', '', free)); on('[data-sp]', b => b.dataset.sp === 'fusion' ? fuseScreen(free) : hasPerk(b.dataset.sp) ? (dropPerk(b.dataset.sp), again()) : takeSpecial(b.dataset.sp, free)); on('#back', title); on('#gear', menu);
  on('[data-r]', b => S.rush ? sheet(`<h2>Stop the other rush?</h2><p>You are still in the middle of ${rushOf().n}. If you start a new one, that one is gone.</p><button class="btn main" id="yes">Start the new one</button><button class="btn alt" id="no">Back</button>`, { yes:() => rushStart(b.dataset.r), no:() => {} }) : rushStart(b.dataset.r)); on('#rgo', () => rushFight()); trialClicks(on, again);
  on('#enter', () => { S.run = freeRun(); startFight({ fight:[...S.pick], floor:S.level, bg:S.place, free:1, boss:S.pick.some(k => FOES[k].boss) }); }); on('[data-c]', b => { S.step = CHAPTERS[+b.dataset.c].at; S.run = freeRun(floorAt(S.step)); S.map = null; play(); });
  if ($('#lv')) { $('#lv').oninput = e => { S.level = +e.target.value; $('#lvn').textContent = S.level; }; $('#pl').onchange = e => { S.place = e.target.value; save(); }; }
}
function freeDone(how) { sheet(`<h2>${how === 'win' ? 'You won' : 'You lost'}</h2><p>${B.round} rounds. ${B.heroes.filter(h => h.up).length} of ${B.heroes.length} entities still standing.</p><button class="btn main" id="again">Same fight again</button><button class="btn alt" id="out">Change something</button>`, { again:() => { S.run = freeRun(); startFight(fight); }, out:free }); }

/* from the Yellow Halls on, Serpentine's picture flickers sometimes. She says it is nothing. */
const glitchy = () => { const st = STEPS[S.step], f = st?.floor || STEPS.slice(S.step).find(x => x.floor)?.floor || 0; f >= 28 && !calm ? app.dataset.glitch = 1 : delete app.dataset.glitch; };

/* ================= HELP: the rule of the world, and how to play ================= */
const ruleOf = (f, order) => B?.run.mirror ? ['The mirror', 'Only you can really beat yourself. An entity hits its own dark copy 60% harder, and all the other copies 20% softer. Every round, both sides hit 15% harder.'] : f >= NOTHING ? [GONE[Math.min(55, f)][0], FADETEXT + '</p><p>' + GONE[Math.min(55, f)][1]] : f >= HIVE ? ['The Hive', 'Every round a mushroom grows on somebody in your team. Each mushroom heals 4% per round. But with 3 of them, the Mother calls: that entity follows her for one round and hits a friend. A healing move takes them off. Enemies with "Taken" in their name hang on a thread. Below half health you can cut it, once per round, for 20 Breach. The healthier they still are, the better the chance that they live. Everybody you save helps against the Mother.'] : f >= ECHO ? ['Not them', 'Sometimes one of your own team is swapped for a copy. It faces the wrong way, it flickers, and its name on the card is a bit wrong. Press "That is not them!" and tap it, before it moves. If you are right, the real one comes back, heals 20%, and the Breach bar fills by 30%. If you are wrong, your friend is hurt. If you do not notice, the copy attacks your team. You can point once in every round.'] : f >= STUDY ? ['Studied', 'The Order learns how you fight. When an entity uses the same move twice in a row, it hits 40% weaker. When it uses a different move, it hits 20% harder. Healing does not change, and big moves are always new. SERPENTINE stays in your team here. Every round she gets sleepier, and when the count is full, she sleeps through a round. Waking Dream and Drop of Sand wake her up completely, her nap and healing moves from friends help a bit, and with armor she does not get sleepier.'] : f >= SMILE ? ['The Smile', 'Every round one enemy smiles, and you cannot see what it plans. Your first hit on it does 50% more and breaks the smile. If nobody hits it, it hits 30% harder. An enemy who is alone smiles every second round.'] : f >= ORDERS ? order ? [DIRECTIVES[order].n, 'Fal-125 gives an order: ' + DIRECTIVES[order].d] : ['Orders', 'Fal-125 gives one order in every fight. Every order is good for you and bad for you.'] : f >= HAVEN ? ['Tea', 'Every round there is tea: it heals your whole team a little. But an entity who does not attack gets Comfortable. At 3, they are too comfortable to move. THE PEOPLE HERE ARE NOT MONSTERS. When they are hurt, they give up, and you can leave them alone. The fight is over when nobody wants to fight any more.'] : f >= LIGHT ? ['Searchlight', 'Every round one entity stands in the light. Single attacks go there, but that entity hits 30% harder.'] : f >= WET ? ['Flood', 'Every 3rd round the water washes marks, tangles, spores and radiation off everybody. Electric attacks get stronger.'] : null;
function ruleChip(f) {
  const e = $('#rule'), r = ruleOf(f, B?.order); e.style.display = r ? '' : 'none'; if (!r) return;
  const wet = f >= WET && f < LIGHT && B, left = wet ? (3 - B.round % 3) % 3 : 0; e.textContent = wet ? left ? `Flood in ${left}` : 'Flood!' : r[0]; e.classList.toggle('hot', !!wet && !left); e.onclick = () => sheet(`<h2>${r[0]}</h2><p>${r[1]}</p><button class="btn main" id="ok">Close</button>`, { ok:() => {} });
}
function helpSheet(then) {
  const li = l => l.map(([a, b]) => `<li><b>${a}</b> ${b}</li>`).join('');
  sheet(`<h2>How to play</h2><div class="help"><div><h3>A fight</h3><ul>${li([['Your round.', 'Every entity moves once. You choose who goes first.'], ['The paper', 'above an enemy says what it will do, to whom, and how much it hurts.'], ['Red paper', 'is a big attack. Do enough damage to that enemy this round and it breaks.'], ['The white line', 'on an enemy is for Fuja: below it he can eat them.'], ['Green arrow', 'means your chosen entity is strong against this enemy, red means weak.'], ['Breach bar.', 'When it is full, one entity can use a big move.'], ['Bonds.', 'Entities who win many fights together become friends. Once per fight, two friends can attack together.'], ['Team builds.', 'Your four entities make a build, like The Wall or The Storm. Each build gives a small bonus. On the team page you find recommended teams for the next boss.'], ['If you lose,', 'enemies hit softer on the next try. You never lose your pages.']])}</ul><h3>Rewards</h3><ul>${li([['Pages', 'stay until the end of the story.'], ['Special rewards', 'like fusions and contracts last until the world ends.'], ['Lockers and hidden rooms', 'give more health for good. A hidden room is a crack of light behind the hard fight.']])}</ul></div><div><h3>Signs</h3><ul>${li(Object.values(SIGNS).map(([a, b]) => [a + ':', b]))}</ul></div></div><button class="btn main" id="ok">Close</button>`, { ok:then || (() => {}) }, 1);
}

/* ================= TYPES ================= */
const chips = k => `<span class="tys">${typesOf(k).map(t => chip(t)).join('')}</span>`;
function chip(t, m) { return `<span class="ty${m > 1 ? ' good' : m < 1 ? ' bad' : ''}" style="--t:${typeColor(t)}">${t}${m > 1 ? ' &#9650;' : m < 1 ? ' &#9660;' : ''}</span>`; }
function typeSheet(then) { sheet(`<h2>Types</h2><p>Every type beats the next one: <b>30% more damage</b>, and it takes 20% less back. The last one beats the first. In a fight you see &#9650; when your entity is strong against an enemy, and &#9660; when he is weak.</p><ol class="types">${TYPES.map((t, i) => `<li>${chip(t[0])} beats ${chip(TYPES[(i + 1) % TYPES.length][0])}<small>${t[2]}</small><em>${ORDER.filter(k => HEROES[k].type === t[0]).map(k => HEROES[k].name).join(', ')}</em></li>`).join('')}</ol><button class="btn main" id="ok">Close</button>`, { ok:then || (() => {}) }, 1); }
