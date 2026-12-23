/* FAL125 REMAKE: the screens of the special rewards (rules: perks.js), and the team page. */
const perk = () => S.perk || {}, worldOf = n => CHAPTERS[chapterOf(n)].w || 1, WORLDS = { 1:'the facility', 2:'the sewers', 3:'the outside' };
const lastOfWorld = f => { const n = STEPS.findIndex(s => s.boss && s.floor === f); return worldOf(n) !== worldOf(Math.min(STEPS.length - 1, n + (STEPS[n + 1]?.join ? 3 : 2))) || STEPS.slice(n).every(s => !s.boss || s.floor === f); };

/* S.perk is the only place that knows what you have. This puts it into the game: the fused hero, his colours, the changed type. */
function setPerk(p) {
  dropFusions(); for (const k in SWAP) delete SWAP[k]; S.perk = p || {}; if (p?.fusion) { const [a, b] = p.fusion; if (makeFusion(a, b, p.name)) paintFusion(a, b); else delete p.fusion; } if (p?.type) SWAP[p.type.hero] = p.type.to;
}
function paintFusion(a, b) {
  const id = FX(a, b); if (document.getElementById(id)) return; const P = PALETTE[b], f = document.createElement('div');
  f.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="${id}" color-interpolation-filters="sRGB" x="0" y="0" width="1" height="1"><feColorMatrix type="matrix" values=".3 .59 .11 0 0 .3 .59 .11 0 0 .3 .59 .11 0 0 0 0 0 1 0"/><feComponentTransfer result="c">${['R', 'G', 'B'].map((c, i) => `<feFunc${c} type="table" tableValues="${P[i].join(' ')}"/>`).join('')}</feComponentTransfer><feComposite in="c" in2="SourceGraphic" operator="arithmetic" k1="0" k2=".88" k3=".12" k4="0"/></filter></svg><style>img[src$="#${id}"]{filter:url(#${id})}</style>`;
  document.body.append(...f.childNodes);
}
const hasPerk = k => k === 'curse' || k === 'battery' ? !!perk()[k] : !!perk()[k], perkText = k => { const p = perk()[k]; return !p ? '' : k === 'contract' || k === 'over' ? HEROES[p]?.name : k === 'fusion' ? HEROES[FX(...p)].name : k === 'pet' ? FOES[p].name : k === 'type' ? `${HEROES[p.hero]?.name}: ${p.to}` : 'On'; };
function givePerk(o) { const p = { ...perk(), w:worldOf(S.step), ...o }; if (o.fusion) { const [a, b] = o.fusion, k = FX(a, b), t = four().filter(x => x !== a && x !== b); for (const q of ['contract', 'over']) if ([a, b].includes(p[q])) q === 'over' ? p.over = k : delete p.contract; if ([a, b].includes(p.type?.hero)) delete p.type; const B = S.run?.bonus; if (B) B[k] = Math.round(((B[a] || 0) + (B[b] || 0)) / 2); setPerk(p); S.team = [k, ...t].slice(0, 4); } else setPerk(p); save(); }
function dropPerk(k) { const p = { ...perk() }; if (k === 'fusion') { const f = FX(...p.fusion); if (p.over === f) delete p.over; if (p.type?.hero === f) delete p.type; S.team = (S.team || START).flatMap(x => x === f ? p.fusion : [x]).slice(0, 4); delete p.name; } delete p[k]; setPerk(p); save(); }

/* another world began: everything special is over */
function worldEnds(st) {
  if (S.free || !st || st.end || perk().w == null || perk().w === worldOf(S.step)) return false;
  const l = Object.keys(SPECIALS).filter(hasPerk), txt = l.map(k => `<li><b>${SPECIALS[k].n}:</b> ${{ contract:`${perkText(k)} shakes everybody's hand and goes a different way.`, fusion:`${perk().fusion.map(x => HEROES[x].name).join(' and ')} are two again. Both feel a bit strange about it.`, pet:`${perkText(k)} is free. It looks back once.`, over:`${perkText(k)} hands in the badge and sleeps for a day.`, type:`The other blood is gone.`, battery:'The reactor cell is empty.', curse:'The page turns to ash.' }[k]}</li>`).join(''); if (perk().fusion) dropPerk('fusion'); setPerk(null); save(); if (!l.length) return false;
  mode('fork'); B = null; sheet(`<h2>A new world</h2><p>Your special rewards only lasted until here.</p><ul class="got one">${txt}</ul><button class="btn main" id="ok">Go on</button>`, { ok:play }); return true;
}

/* ---------- choosing a special reward ---------- */
const benched = () => ORDER.filter(k => !fxParts(k) && !team().includes(k) && !(perk().fusion || []).includes(k));
const canGet = k => !hasPerk(k) && (k === 'contract' ? benched().length > 0 : k === 'fusion' ? roster().filter(x => !fxParts(x)).length > 4 : k === 'pet' ? S.free || (S.last || []).length > 0 : true);
const ART = { contract:() => `<img src="${pic((S.giftWho || benched())[0] || 'snavo')}" alt="">`, fusion:() => { const l = roster().filter(k => !fxParts(k)), [a, b] = S.giftMix || [l[0], l[1]]; return `<img src="${pic(a)}" alt=""><b>+</b><img src="${pic(b)}" alt="">`; }, pet:() => `<img src="${pic((S.last || [])[0] || 'hound')}" alt="">`, over:() => `<img src="${pic(team()[0])}" alt=""><img src="${pic(team()[0])}" alt="">`, type:() => ['Angel', 'Cosmic', 'Machine'].map(t => chip(t)).join(' '), battery:() => `<img class="ic" src="${Things('battery')}" alt="">`, curse:() => `<img class="ic" src="${Things('seal')}" alt="">` };
function specials() {
  if (!S.giftOffer) { S.giftOffer = Object.keys(SPECIALS).filter(canGet).sort(() => Math.random() - .5).slice(0, 3); const mix = roster().filter(k => !fxParts(k)).sort(() => Math.random() - .5); S.giftMix = mix.slice(0, 2); const b = benched().sort(() => Math.random() - .5); S.giftWho = [...b.filter(k => !roster().includes(k)), ...b].filter((k, i, a) => a.indexOf(k) === i).slice(0, 3); save(); }
  const l = S.giftOffer.filter(k => SPECIALS[k] && !hasPerk(k)), end = () => { S.gift = 0; S.giftOffer = S.giftMix = S.giftWho = null; save(); play(); }; if (!l.length) return end();
  mode('fork'); B = null; sheet(`<h2>A special reward</h2><p>Choose one. It lasts until the end of <b>${WORLDS[worldOf(S.step)]}</b>.</p><div class="pages">${l.map(k => `<button class="page spc" id="${k}"><span class="pf">${ART[k]()}</span><small>Only in this world</small><b>${SPECIALS[k].n}</b><span>${SPECIALS[k].d}</span></button>`).join('')}</div><button class="btn alt" id="none">No, thank you</button>`,
    { ...Object.fromEntries(l.map(k => [k, () => takeSpecial(k, ok => ok === false ? specials() : end())])), none:end }, 1);
}
/* then(false) = the player went back without choosing */
function takeSpecial(k, then) {
  const card = (id, img, name, sub) => `<button class="page mini" id="${id}"><span class="pf">${img}</span><b>${name}</b><span>${sub}</span></button>`, back = '<button class="btn alt" id="back">Back</button>', face = q => `<img src="${pic(q)}" alt="">`, yes = o => () => { givePerk(o); Sound.play('win'); then(); };
  if (k === 'battery' || k === 'curse') return yes({ [k]:true })();
  if (k === 'fusion') return fuseScreen(then);
  let l, on;
  if (k === 'contract') { l = S.free ? benched() : (S.giftWho || benched().slice(0, 3)); on = l.map(q => [q, card(q, face(q), HEROES[q].name, `${chips(q)} ${HEROES[q].role}. ${HEROES[q].how}`), { contract:q }]); }
  if (k === 'over') { l = team(); on = l.map(q => [q, card(q, face(q), HEROES[q].name, `${chips(q)} ${HEROES[q].role}`), { over:q }]); }
  if (k === 'pet') { l = S.free ? Object.keys(FOES).filter(q => !FOES[q].boss) : [...new Set(S.last)]; on = l.map(q => [q, card(q, face(q), FOES[q].name, `${chip(FOES[q].type)} ${FOES[q].moves.find(m => m.hit)?.n || 'Hits'}`), { pet:q }]); }
  if (k === 'type') { l = team(); return sheet(`<h2>${SPECIALS.type.n}</h2><p>Who gets it?</p><div class="pages many">${l.map(q => card(q, face(q), HEROES[q].name, chips(q))).join('')}</div>${back}`, { ...Object.fromEntries(l.map(q => [q, () => sheet(`<h2>${HEROES[q].name}</h2><p>Which type?</p><div class="tlist">${TYPES.map((t, i) => `<button class="btn alt" id="t${i}">${chip(t[0])}<small>beats ${TYPES[(i + 1) % TYPES.length][0]}</small></button>`).join('')}</div>${back}`, { ...Object.fromEntries(TYPES.map((t, i) => ['t' + i, yes({ type:{ hero:q, to:t[0] } })])), back:() => takeSpecial(k, then) }, 1)])), back:() => then(false) }, 1); }
  sheet(`<h2>${SPECIALS[k].n}</h2><p>${SPECIALS[k].d}</p><div class="pages many">${on.map(x => x[1]).join('')}</div>${back}`, { ...Object.fromEntries(on.map(x => [x[0], yes(x[2])])), back:() => then(false) }, 1);
}
/* the fusion machine */
function fuseScreen(then) {
  const l = roster().filter(k => !fxParts(k)); let [a, b] = S.giftMix?.every(k => l.includes(k)) ? S.giftMix : [l[0], l[1]], turn = 0, name = null;
  const draw = () => {
    const k = makeFusion(a, b, name || undefined), h = HEROES[k]; if (k !== (perk().fusion && FX(...perk().fusion))) ORDER.splice(ORDER.indexOf(k), 1); paintFusion(a, b);
    const slot = (q, i, t) => `<button class="fslot${turn === i ? ' on' : ''}" data-s="${i}"><small>${t}</small><img src="${pic(q)}" alt=""><b>${HEROES[q].name}</b></button>`;
    sheet(`<h2>Fusion</h2><div class="fuse">${slot(a, 0, 'Head: gives the picture')}<em>+</em>${slot(b, 1, 'Body: gives the colours')}<em>=</em><div class="fres" style="--c:${h.color}"><img src="${pic(k)}" alt=""></div><div class="ftxt"><label for="fname"><small>Name (you can change it)</small></label><input id="fname" maxlength="16" value=""><p>${typesOf(k).map(t => chip(t)).join(' ')} <b>${h.hp} health</b></p><p>Has both passives. Uses the better one of both types.</p></div></div>
      <div class="fmoves">${h.moves.concat(h.ult).map((m, i) => `<div><b>${MOVES[m].n}${i === 3 ? ' (big move)' : ''}</b><small>${MOVES[m].parts.map(q => MOVES[q].n).join(' + ')}</small></div>`).join('')}</div><p class="ask">${turn ? 'Now choose the <b>body</b>:' : 'Choose the <b>head</b>:'}</p><div class="pick fpick">${l.map(q => `<button data-k="${q}" class="${q === a || q === b ? 'in' : ''}" style="--c:${HEROES[q].color}"><span class="por"><img src="${pic(q)}" alt=""></span><b>${HEROES[q].name}</b>${chips(q)}</button>`).join('')}</div><div class="two"><button class="btn main" id="ok">Fuse them</button><button class="btn alt" id="swap">Swap head and body</button><button class="btn alt" id="back">Back</button></div>`,
      { ok:() => { const n = name || h.name; flash('#fff', 1); shake(16); Sound.play('flash'); givePerk({ fusion:[a, b], name:n }); sheet(`<div class="born"><img src="${pic(FX(a, b))}" alt=""></div><h2></h2><p>${HEROES[a].name} and ${HEROES[b].name} are one now, until this world ends.</p><button class="btn main" id="ok">Go on</button>`, { ok:() => then() }); $('#paper h2').textContent = n + ' is born'; }, swap:() => { [a, b] = [b, a]; name = null; draw(); }, back:() => then(false) }, 1);
    const P = $('#paper'); $('#fname').value = h.name; $('#fname').oninput = e => { name = e.target.value.replace(/[<>&"]/g, '').trim() || null; };
    P.querySelectorAll('.fslot').forEach(x => x.onclick = () => { turn = +x.dataset.s; Sound.play('tap'); draw(); }); P.querySelectorAll('.fpick button').forEach(x => x.onclick = () => { const q = x.dataset.k; if (turn ? q === a : q === b) [a, b] = [b, a]; else turn ? b = q : a = q; turn = 1 - turn; name = null; Sound.play('tap'); draw(); });
  };
  draw();
}
/* the kept enemy stands behind the team */
function petUnit(k) { const e = document.createElement('div'); e.className = 'unit pet'; e.innerHTML = `<div class="pic"><div class="idle"><img src="${pic(k)}" alt="${FOES[k].name}"></div></div><div class="signs"><span class="sign">Yours</span></div>`; $('#units').append(e); els.pet = e; }

/* ================= THE TEAM PAGE ================= */
function teamSheet(head, text, then, fresh) {
  const all = () => roster().filter(k => k !== perk().contract || four().includes(k)), lead = () => ORDER.filter(k => t.includes(k)); let t = four(), look = fresh && roster().includes(fresh) ? fresh : t[0], show_ = 'All', slot = null; S.sets = S.sets || [];
  const next = nextFoes(), good = k => next.length ? next.reduce((n, f) => n + (typeHit(k, f) > 1 ? 1 : typeHit(k, f) < 1 ? -1 : 0), 0) : 0;
  const put = k => { if (t.includes(k)) { if (slot === k) { t = t.filter(x => x !== k); slot = null; } else slot = k; } else if (slot && t.includes(slot)) { t = t.map(x => x === slot ? k : x); slot = null; } else if (t.length < 4) t.push(k); look = k; Sound.play('tap'); draw(); };
  const draw = () => {
    const l = all(), h = HEROES[look], R = ['Tank', 'Damage', 'Healer'], roles = t.concat(perk().contract || []).map(k => HEROES[k].role).join(' '), miss = R.filter(x => !roles.includes(x)), cover = [...new Set(t.flatMap(k => TYPES.map(x => x[0]).filter(y => typesOf(k).some(z => beats(z, y)))))], y = $('#paper .pick')?.scrollTop || 0, sy = $('#sheet').scrollTop;
    const shown = l.filter(k => show_ === 'All' || HEROES[k].role.includes(show_)), hid = show_ === 'All' ? ORDER.filter(k => !fxParts(k) && !roster().includes(k) && !(perk().fusion || []).includes(k) && k !== perk().contract) : [];
    sheet(`<div class="crewtop"><h2>${head}</h2><div class="sets"><small>Saved teams</small>${[0, 1, 2].map(i => `<button data-set="${i}" class="${S.sets[i] ? 'full' : ''}" title="${S.sets[i] ? S.sets[i].map(k => HEROES[k]?.name || '?').join(', ') : 'Empty: tap to save this team'}">${i + 1}</button>`).join('')}<button data-clear="1">Save new</button></div></div>
      <div class="stand" style="background-image:url(${thumbs.dorm = thumbs.dorm || Rooms.thumb('dorm')})">${[0, 1, 2, 3].map(i => { const k = [...lead()].reverse()[i]; return k ? `<button data-k="${k}" class="${slot === k ? 'go2' : ''}" style="--c:${HEROES[k].color}"><img src="${pic(k)}" alt="" style="--z:${HEROES[k].size}"><b>${HEROES[k].name}</b>${chips(k)}</button>` : '<div class="gap">+</div>'; }).join('')}${perk().contract && !t.includes(perk().contract) ? `<div class="con" style="--c:${HEROES[perk().contract].color}"><img src="${pic(perk().contract)}" alt="" style="--z:${HEROES[perk().contract].size}"><b>${HEROES[perk().contract].name}</b><i>Contract</i></div>` : ''}</div>
      <p class="hints">${text ? text + ' ' : ''}${slot ? `<b>Who takes the place of ${HEROES[slot].name}?</b> Tap ${HEROES[slot].name} again to only send them away.` : t.length < 4 ? `<b>Choose ${4 - t.length} more.</b>` : miss.length ? `<b>You have no ${miss.join(' and no ')}.</b>` : 'You have a Tank, Damage and a Healer.'} Strong against: ${cover.map(x => chip(x)).join(' ') || 'nobody'}</p>
      <div class="crew"><div><div class="tabs2">${['All', ...R].map(x => `<button data-r="${x}" aria-pressed="${show_ === x}">${x}</button>`).join('')}</div><div class="pick">${shown.map(k => `<button data-k="${k}" class="${t.includes(k) ? 'in' : ''}${look === k ? ' look' : ''}" style="--c:${HEROES[k].color}"><span class="por"><img src="${pic(k)}" alt=""></span><b>${HEROES[k].name}</b>${chips(k)}${k === fresh ? '<i>new</i>' : fxParts(k) ? '<i>fusion</i>' : good(k) > 0 ? '<i class="ok">good now</i>' : ''}</button>`).join('')}${hid.map(k => `<div class="hid"><span class="por"><img src="${pic(k)}" alt=""></span><b>???</b><small>${WAITING[k] && WAITING[k] <= maxFloor() ? `Waits in: ${FLOOR_NAMES[WAITING[k]]}` : 'Not met yet'}</small></div>`).join('')}</div></div>
      <div class="who" style="--c:${h.color}"><div class="mug"><img src="${pic(look)}" alt=""></div><h3>${h.name}</h3><p>${chips(look)} <b>${h.role}</b>, ${Battle.maxHp(look, S.run || { pages:[], bonus:{} })} health</p><p>${h.how}</p><ul>${h.moves.concat(h.ult).map(m => `<li><b>${MOVES[m].n}</b> ${MOVES[m].parts ? MOVES[m].parts.map(q => MOVES[q].n).join(' + ') : MOVES[m].d}</li>`).join('')}</ul></div></div><button class="btn main go" id="ok"><span></span></button>`, { ok:() => { S.team = lead(); save(); then(); } }, 1);
    const P = $('#paper'); P.classList.add('crewp'); $('#sheet').scrollTop = sy; P.querySelector('.pick').scrollTop = y; const ok = P.querySelector('#ok'); ok.disabled = t.length !== 4; ok.firstChild.textContent = t.length === 4 ? 'This is my team' : `Choose ${4 - t.length} more`;
    P.querySelectorAll('[data-k]').forEach(b => b.onclick = () => put(b.dataset.k)); P.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { show_ = b.dataset.r; Sound.play('tap'); draw(); });
    P.querySelectorAll('[data-set]').forEach(b => b.onclick = () => { const i = +b.dataset.set, s = S.sets[i]; Sound.play('page'); if (s) { const m = s.filter(k => l.includes(k)); t = m; for (const k of [...START, ...l]) if (t.length < 4 && l.includes(k) && !t.includes(k)) t.push(k); slot = null; look = t[0]; } else if (t.length === 4) { S.sets[i] = lead(); save(); } draw(); }); P.querySelector('[data-clear]').onclick = () => { if (t.length !== 4) return; const i = [0, 1, 2].find(i => !S.sets[i]) ?? 2; S.sets[i] = lead(); save(); Sound.play('win'); draw(); };
  };
  draw();
}
/* who you will meet soon: the fights of the floor you are on */
function nextFoes() { if (S.free) return S.pick || []; const st = STEPS[S.step], f = st?.floor || STEPS.slice(S.step).find(s => s.floor)?.floor; if (!f) return []; return [...new Set(STEPS.filter(s => s.floor === f && s.boss).flatMap(s => s.fight))]; }
