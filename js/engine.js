/* FAL125 REMAKE: the rules of a battle. No drawing in here: it tells the screen what happened with  await this.v(what, info).
   One round: every entity acts once, in any order you like. Then every enemy does what it planned. */
if (typeof module !== 'undefined') Object.assign(globalThis, require('./data.js'), require('./perks.js'));

/* A fused entity is ONE unit with two souls. A soul looks like a normal entity (own key, own meter), everything else is shared. RAW() gives back the real unit. */
const RAW = u => (u && u._raw) || u;

class Battle {
  /* run = { pages:[], hp:{}, bonus:{}, breach, diff } */
  constructor({ party, foes, floor, run, view, rng }) {
    this.view = view || (() => {}); this.rnd = rng || Math.random; this.run = run; this.floor = floor; this.round = 0; this.over = null; this.uid = 0;
    this.heroes = party.map(k => {
      const h = HEROES[k], max = Math.round(Battle.maxHp(k, run) * (this.rule('thin') ? .7 : 1));
      return { side:'hero', key:k, id:k, name:h.name, max, hp:Math.max(1, Math.min(max, run.hp[k] ?? max)), atk:h.atk, meter:0, cd:{}, s:{}, acted:false, up:true, regrow:['eyianix', 'toon', 'mothermushroom', 'iris'].some(x => k === x || h.souls?.includes(x)), souls:h.souls, m:h.souls && Object.fromEntries(h.souls.map(x => [x, 0])) };
    });
    this.perk = run.perk || {}; this.soulBox = {}; this.pairs = run.bonds || []; this.paired = false; this.together = run.build === 'friends' ? 2 : 1; this.build = run.build || ''; this.paint = 0; this.met = [...foes];
    const b = this.hero('bearer'); if (b && this.has('b1')) b.meter = 4;
    const r = this.hero('radiant'); if (r) r.meter = 20;
    const sn = this.hero('snavo'); if (sn) sn.meter = 4; if (this.has('n3') && this.hero('sna')) for (const h of this.heroes) h.s.armor = 15; this.spare = this.has('t8');
    for (const [k, n] of [['caspic', this.has('c1') ? 5 : 2], ['stitchheart', this.has('h2') ? 3 : 0], ['chaser', this.has('k1') ? 2 : 0], ['tulu', this.has('u1') ? 1 : 0]]) if (this.hero(k)) this.hero(k).meter = n;
    if (floor >= ECHO && floor < HIVE) setAlts([...party.flatMap(k => HEROES[k].souls || [k]), ...(run.friends || ORDER)], floor);   /* World 8: the copies are made after your own team */
    if (run.mirror) ALT_SLOTS.forEach(q => { FOES[q].name = 'Dark ' + (HEROES[FOES[q].alt].short || HEROES[FOES[q].alt].name); });
    if (run.test) { setAlt('altb1', run.test.k); Object.assign(FOES.altb1, { name:HEROES[run.test.k].name, half:null }); }   /* a friend wants to know how strong you are */
    const oldHp = FOES.altb1.hp; if (run.test) FOES.altb1.hp = run.test.hp; this.foes = foes.map(k => this.makeFoe(k)); FOES.altb1.hp = oldHp;
    if (sn && this.has('s3')) for (let i = 0; i < 2; i++) this.latch(this.foes[i % this.foes.length]);
    this.breach = Math.min(100, (run.breach || 0) + (this.has('t7') ? 25 : 0)); if (run.full || this.perk.battery) this.breach = 100; this.first = true; this.bit = new Set(); this.best = 0; if (this.hero('claire') && this.has('cl1')) this.hero('claire').meter = 3; if (this.hero('cloak') && this.has('ck1')) for (const f of this.foes) f.s.prime = 2; for (const [k, n] of [['gutter', this.has('gt1') ? 3 : 1], ['marrowline', this.has('ml1') ? 3 : 1], ['glitch', this.has('gl2') ? 3 : 0], ['serpentine', this.has('sp1') ? 3 : 1], ['eyeofsin', this.has('eo1') ? 3 : 0], ['xainbow', this.has('xa1') ? 3 : 0], ['rainbowripper', this.has('rr1') ? 5 : 2], ['envival', this.has('ev1') ? 2 : 0], ['smileywires', this.has('sw1') ? 3 : 0], ['seam', this.has('se1') ? 2 : 0], ['mothermushroom', this.has('mm1') ? 2 : 0], ['mushroom', this.has('mu1') ? 3 : 0], ['kasugu', this.has('ks1') ? 3 : 0]]) if (this.hero(k)) this.hero(k).meter = n;
    if (this.hero('dollion') && this.has('dl1')) for (const f of this.foes) f.s.doll = 1;
    this.saved = 0; this.order = this.floor >= ORDERS && this.floor < SMILE ? run.order && DIRECTIVES[run.order] ? run.order : this.pick(Object.keys(DIRECTIVES)) : '';
    if (this.has('g1')) for (const f of this.foes) f.s.sin = 2;
    if (this.hero('clownx2') && this.has('cw2')) this.hero('clownx2').s.double = 3; if (this.hero('ghost') && this.has('gh1')) [...this.heroes].sort((a, b) => a.hp - b.hp)[0].s.saved = 1;
    /* World 8: in most fights somebody in your team is swapped for a copy, in round 2 or 3 */
    this.fakeAt = this.floor >= ECHO && this.floor < HIVE && this.heroes.length > 1 && !run.mirror && (run.sureFake || this.rnd() < .7) ? 2 + (this.rnd() < .4) : 0; this.asked = 0; this.stat = {}; this.dz = 0; this.cutAt = 0; this.saves = 0; if (this.hero('tomb') && this.has('to1')) for (const f of this.foes) f.s.soak = 2;
    if (this.hero('nero') && this.has('ne2')) for (const f of this.foes) f.s.link = 3; this.up = 1; const vest = 12 * this.lv('t:vest'); if (vest) for (const h of this.heroes) h.s.armor = (h.s.armor || 0) + vest; if (this.has('g:flash')) for (const f of this.foes) f.s.mark = 1; if (this.has('g:stash')) for (const h of this.heroes) h.hp = Math.min(h.max, Math.round(h.hp + h.max * .25)); this.types = new Set(party.flatMap(k => typesOf(k))).size;
    if (this.rule('charged')) this.breach = 100; for (const h of this.heroes) { const n = (this.rule('coat') ? 30 : 0) + (this.trusts(h) ? 20 : 0); if (n) h.s.armor = (h.s.armor || 0) + n; } if (this.build === 'wall') for (const h of this.heroes) h.s.armor = (h.s.armor || 0) + 18; if (this.build === 'classic') this.breach = Math.min(100, this.breach + 25);
  }
  static maxHp(k, run) { return Math.round(HEROES[k].hp * (run.pages.includes('t1') ? 1.15 : 1)) + (run.bonus[k] || 0); }
  v(what, info) { info = info || {}; for (const k of ['u', 'a', 't']) if (info[k] && info[k]._raw) info[k] = info[k]._raw; return this.view(what, info, this); }
  has(p) { return this.run.pages.includes(p); }
  /* extra rules of the challenges (RULES in js/modes.js), and who won the test of trust */
  rule(k) { return !!this.run.rules?.includes(k) || k === 'quiet' && this.floor === 53; }
  trusts(h) { return !!this.run.trust && (h.souls || [h.key]).some(k => this.run.trust.includes(k)); }
  lv(id) { return (this.run.up || {})[id] || 0; }
  /* how much stronger a move is by its pages (js/pages.js) */
  better(k) { return (1 + .16 * this.lv('m:' + k)) * (MOVES[k]?.ult ? 1 + .2 * this.lv('t:button') : 1); }
  hero(k) {
    const h = this.heroes.find(h => h.key === k); if (h) return h; const f = this.heroes.find(h => h.souls?.includes(k)); if (!f) return;
    return this.soulBox[k] = this.soulBox[k] || new Proxy(f, { get:(t, p) => p === '_raw' ? t : p === 'key' ? k : p === 'meter' ? t.m[k] : t[p], set:(t, p, v) => { if (p === 'meter') t.m[k] = v; else t[p] = v; return true; } });
  }
  is(u, k) { return u.key === k || !!u.souls?.includes(k); }
  /* friends (bonds). mates: who can attack together with h right now */
  friends(h) { const so = x => x.souls || [x.key]; return h ? this.heroes.filter(x => x !== h && so(h).some(a => so(x).some(b => this.pairs.includes([a, b].sort().join('|'))))) : []; }
  mates(h) { return this.over || this.paired || !h || !h.up || h.acted ? [] : this.friends(h).filter(x => x.up && !x.acted); }
  aliveH() { return this.heroes.filter(h => h.up); }
  aliveF() { return this.foes.filter(f => f.up && !f.s.calm); }
  /* World 4: everybody who still stands there, also the ones who gave up */
  standF() { return this.foes.filter(f => f.up); }
  pick(l) { return l[Math.floor(this.rnd() * l.length)]; }
  makeFoe(k) {
    const f = FOES[k], hp = Math.round(f.hp * (k === 'noone' ? .1 : f.soft && !f.boss ? 1.4 : 1) * (f.boss ? BOSS_HP : FLOOR_HP[this.floor]) * (GROW_HP[this.floor] || 1) * (this.run.rage || 1) * (this.rule('thick') ? 1.4 : 1) * (this.rule('small') ? .75 : 1));
    /* same enemies start at different moves, so they do not all do the same thing */
    const same = (this.foes || []).filter(x => x.key === k).length + (this._made = this._made || {}, this._made[k] = (this._made[k] || 0) + 1) - 1;
    return { side:'foe', key:k, id:k + (++this.uid), name:f.name, alt:f.alt, boss:!!f.boss, max:hp, hp, atk:f.atk * FLOOR_ATK[this.floor] * (f.boss ? BOSS_ATK : 1) * (GROW_ATK[this.floor] || 1), s:{}, up:true, step:f.boss || k === 'bomber' ? 0 : same % f.moves.length, moves:f.moves };
  }
  biteLine() { const f = this.hero('fuja'); return f && f.up ? (this.has('f1') ? .42 : .3) + .1 * f.meter : 0; }
  seen() { const e = this.hero('eyianix'); return e ? e.up : !this.floor; }
  leakAt() { return this.has('r1') ? 40 : 60; }

  latch(t) { const h = this.hero('snavo'); if (h && h.meter > 0 && t && t.up) { h.meter--; t.s.snake = (t.s.snake || 0) + 1; return true; } }
  unlatch(f) { const h = this.hero('snavo'); if (h && f.s.snake) h.meter = Math.min(4, h.meter + f.s.snake); delete f.s.snake; }
  /* how hard an enemy move hits, before luck. The paper above its head uses this too. */
  power(f, m) { return f.atk * (m.hit || 0) * DIFF[this.run.diff || 'normal'].dmg * Math.max(.6, 1 - .1 * (this.run.help || 0)) * (this.anger || 1) * (this.run.rage || 1) * (this.rule('angry') ? 1.25 : 1) * (this.rule('soft') ? .75 : 1) * (this.run.mirror ? 1 + .15 * (this.round - 1) : 1) * (f.s.rage ? 1.35 : 1) * (this.flood && m.fx === 'zap' ? 1.4 : 1) * (f.s.grip ? .5 : 1) * (f.s.blur ? .5 : 1) * (f.s.smile ? 1.3 : 1) * (f.s.fore ? .65 : 1) * (f.s.oily === this.round ? .85 : 1) * (f.s.hacked ? this.has('sw2') ? .55 : .7 : 1) * (this.perk.curse ? 1.2 : 1) * (this.order === 'line' ? 1.3 : this.order === 'power' ? 1.15 : 1); }
  /* what makes an entity hit harder right now */
  /* the general bonuses are ADDED to each other (not multiplied), so a lot of pages stays fair */
  sum(h) { return (this.rule('lucky') ? .3 : 0) + (this.trusts(h) ? .08 : 0) + .04 * (this.run.pow || 0) + (h.hp < h.max / 2 ? .14 * this.lv('t:grudge') : 0) + (this.round === 1 ? .25 * this.lv('t:ambush') : 0) + (this.has('g:parade') ? .06 * this.types : 0) + (this.has('g:stand') ? .35 * this.heroes.filter(x => !x.up).length : 0) + (h.souls ? .1 * this.lv('t:glue') : 0); }
  might(h) { return (1 + this.sum(h)) * (h.s.lit ? 1.3 : 1) * (this.perk.curse ? 1.4 : 1) * (this.order === 'line' || this.order === 'form' ? 1.3 : 1) * (this.is(h, 'vor') ? 1 + .07 * this.hero('vor').meter : 1) * (this.is(h, 'redwalker') ? 1 + .25 * this.hero('redwalker').meter : 1) * (h.s.push ? 1.6 : 1) * (this.is(h, 'limit') ? 1 + .06 * this.hero('limit').meter : 1) * (h.s.mask ? 1.5 : 1) * (this.is(h, 'gloom') && this.calm() ? 1.15 : 1) * (this.is(h, 'ronin') ? 1 + .05 * this.hero('ronin').meter : 1) * (h.s.wheel ? 1.4 : 1) * (this.is(h, 'eyeofsin') ? 1 + .04 * this.hero('eyeofsin').meter : 1) * (this.is(h, 'nukasaurus') ? 1 + .05 * this.hero('nukasaurus').meter : 1) * (this.is(h, 'envival') ? 1 + .06 * this.hero('envival').meter : 1) * (this.build === 'storm' ? 1.15 : 1) * (h.s.fading ? .6 : 1) * (this.floor === 53 ? 1.15 : 1) * (this.is(h, 'void') ? 1 + .07 * this.hero('void').meter : 1) * (this.is(h, 'hounddog') ? 1 + .12 * this.hero('hounddog').meter : 1) * (this.is(h, 'kasugu') ? 1 + .06 * this.hero('kasugu').meter : 1) * (this.is(h, 'dethtech') ? 1 + .07 * this.hero('dethtech').meter : 1) * ((this.is(h, 'hounddog') || this.is(h, 'doghunter')) && this.hero('hounddog')?.up && this.hero('doghunter')?.up ? 1.1 : 1); }
  /* who an enemy can choose: nobody sees Flick */
  inSight() { const l = this.aliveH(), v = l.filter(h => (!this.is(h, 'flick') || h.s.dare) && !h.s.lvdead); return v.length ? v : l; }
  calm() { return this.has('gm1') || ['ano', 'lycion'].some(k => this.hero(k)?.up); }
  season() { const r = this.round - 1; return ['Spring', 'Summer', 'Autumn', 'Winter'][this.has('d1') ? [0, 1, 1, 2, 3][r % 5] : r % 4]; }
  /* the enemy loses its turn. A boss only hits half as hard. */
  async stun(t) { if (!t.up) return; if (t.boss) return this.put(t, 'blur'); t.plan.broken = true; await this.v('stunhit', { u:t }); }

  /* ---------- a round ---------- */
  async start() { await this.v('begin'); await this.newRound(); }
  async newRound() {
    this.round++; this.first = true;
    { const H = this.foes.find(f => f.up && FOES[f.key].hold); if (H) { H.hp = H.max; if (this.round > FOES[H.key].hold) { H.up = false; await this.v('held', { u:H }); return this.checkEnd(); } } }
    for (const h of this.heroes) { h.acted = h.woke = false; h.again = this.perk.over === h.key; for (const k of ['pull', 'dare', 'still', 'lit', 'fade', 'thin', 'flip']) delete h.s[k]; for (const m in h.cd) if (h.cd[m] > 0) h.cd[m]--; }
    this.flood = this.floor >= WET && this.floor < LIGHT && this.round % 3 === 0;
    if (this.flood) { for (const u of [...this.aliveH(), ...this.aliveF()]) for (const k of ['rad', 'spore', 'tangle', 'mark', 'rage', 'wall']) delete u.s[k]; }
    if (this.has('g:coffee')) { const x = this.pick(this.aliveH()); if (x) { x.again = true; x.lucky = this.round; } } if (this.has('g:clock') && this.round % 4 === 0) for (const h of this.heroes) h.cd = {}; if (this.has('g:flash') && this.round % 3 === 0) for (const f of this.aliveF()) f.s.mark = 1;
    if (this.has('g:rain') && this.round % 3 === 0) for (const h of this.aliveH()) { for (const k of ['rad', 'spore', 'tangle', 'mark', 'lock', 'comfy', 'blur']) delete h.s[k]; await this.heal(h, h.max * .06, 1); }
    this.best = 0; const cas = this.hero('caspic'), tul = this.hero('tulu'); if (cas) this.gain(cas, 1); if (tul && this.has('u1')) this.gain(tul, 1);
    if (this.floor >= LIGHT && this.floor < HAVEN) this.pick(this.aliveH()).s.lit = 1;
    if (this.order === 'calm') [...this.aliveH()].sort((a, b) => b.hp - a.hp)[0].s.dare = 1;
    for (const f of this.standF()) if (f.s.calm) { const c = f.s.calm; f.s = { calm:c }; } for (const f of this.aliveF()) { delete f.s.smile; delete f.s.grip; delete f.s.taken; delete f.s.forgot; delete f.s.guard; delete f.s.mirror; if (f.s.wall) { delete f.s.wall; f.s.guard = 1; } this.plan(f); }
    const dv = this.hero('devic'); if (dv && dv.up && dv.meter) await this.armor(dv, 3 * dv.meter); const cw = this.hero('clownx2'); if (cw) cw.dodged = 0;
    if (this.fakeAt && this.round >= this.fakeAt) { const l = this.aliveH().filter(h => !h.s.lock); if (l.length > 1) { this.fakeAt = 0; const h = this.pick(l); h.fake = 1; await this.v('imp', { u:h }); } }
    for (const h of [...this.aliveH()]) if (h.s.shroom >= 3 && this.aliveH().length > 1) await this.called(h);
    { const s = this.drowsy(); if (s && s.up && this.dz >= this.dzMax) { this.dz = 0; RAW(s).acted = true; this.gain(s, 2); await this.v('asleep', { u:s }); } }
    if (this.floor >= NOTHING && !this.allies) await this.fadeOut();
    if (this.allies) await this.assist();
    if (!this.over && this.aliveH().length && this.aliveH().every(h => h.acted)) return this.endTurn();
    if (this.over) return;
    if (this.floor >= SMILE && this.floor < SMILE + 5) { const l = this.aliveF(); if (l.length > 1 || this.round % 2 === 0) this.pick(l).s.smile = 1; }
    this.anger = this.foes.some(f => FOES[f.key].hold) ? 1 + .26 * (this.round - 1) : this.round > 9 ? 1 + .1 * (this.round - 9) : 1;
    await this.v('round', { round:this.round, anger:this.anger });
    for (const h of this.aliveH()) if (h.s.lock) { h.acted = true; delete h.s.lock; await this.v('locked', { u:h }); }
    const gl = this.hero('gloom'); if (gl && gl.up && RAW(gl).air) { RAW(gl).air = 0; const t = this.aliveF().sort((a, b) => a.hp / a.max - b.hp / b.max)[0]; this.boost = 1; if (t) { await this.v('land', { u:gl, t }); await this.hit(gl, t, 2 * (this.has('gm2') ? 1.6 : 1), { fx:'bash' }); await this.checkEnd(); if (this.over) return; } }
    /* shields and mirrors are up while YOU act */
    for (const f of this.aliveF()) { const m = f.plan.m; if (m.self === 'mirror') f.s.mirror = 1; }
    await this.v('refresh');
    if (this.aliveH().every(h => h.acted)) await this.endTurn();
  }
  plan(f) {
    const m = f.moves[f.step % f.moves.length];
    let t = null;
    if (m.hit && m.who !== 'all') t = m.who === 'weak' ? this.inSight().sort((a, b) => a.hp / a.max - b.hp / b.max)[0] : this.pick(this.inSight());
    if (m.borrow) { const w = this.pick(this.aliveH()) || this.heroes[0], k = w.souls ? w.souls[0] : w.key; f.plan = { m:{ ...m, face:k, n:wrongMove(MOVES[HEROES[k].ult].n, this.round) }, t:t && t.key, need:0, got:0, broken:false }; return; }
    f.plan = { m, t:t && t.key, need:m.charge ? Math.round(f.max * m.charge) : 0, got:0, broken:false };
  }
  canUse(h, k) {
    const m = MOVES[k];
    if (this.over || !h.up || h.acted) return 'Already moved';
    if (k === 'bond') return this.paired ? 'Used in this fight' : this.mates(h).length ? '' : 'No friend is free';
    if (m.ult && this.rule('quiet')) return 'No big moves here'; if (m.ult) return this.breach >= 100 ? '' : 'Breach bar not full';
    if (h.cd[k] > 0 && !(k === 'shriek' && this.wild(h))) return h.cd[k] === 1 ? 'Ready next round' : 'Ready in ' + h.cd[k] + ' rounds';
    if (m.parts) { const w = m.parts.map((p, i) => this.halfWhy(this.hero(h.souls[i]), p)); return w[0] && w[1] ? w[0] : ''; }
    return this.halfWhy(h, k);
  }
  /* what stops this move, apart from cooldowns */
  halfWhy(h, k) {
    const m = MOVES[k]; if (m.echo && !this.best) return 'Nobody has hit yet';
    if (m.saved && this.saved < 1) return 'Nothing saved yet';
    if (m.prime && !this.aliveF().some(f => f.s.prime)) return 'No Energy anywhere';
    if (['click', 'still'].includes(k) && this.wild(h)) return 'They are not listening';
    if (k === 'curse' && (h.meter >= 5 || h.hp <= h.max * .13)) return h.meter >= 5 ? 'No skin left to give' : 'Too hurt';
    if (k === 'maskoff' && h.s.mask) return 'The mask is off already'; if (k === 'maskoff' && this.has('ly1') && h.meter >= 1) return '';
    if (m.need && h.meter < m.need) return 'Needs ' + m.need + ' ' + HEROES[h.key].meter;
    return '';
  }
  wild(h) { return h.hp < h.max * (this.has('q2') ? .15 : .35); }
  targets(k) { const t = MOVES[k].target; if (k === 'cutit') return this.aliveF().filter(f => this.canCut(f)); return t === 'enemy' ? this.standF() : t === 'ally' ? this.aliveH() : []; }

  /* ---------- entity moves ---------- */
  async act(h, k, t, mate) {
    if (this.canUse(h, k)) return false; if (k === 'bond') { this.mate = this.mates(h).includes(mate) ? mate : this.mates(h)[0]; this.mate.acted = true; this.paired = --this.together < 1; }
    { const f = h.fake ? h : k === 'bond' && this.mate.fake ? this.mate : null; if (f) { h.acted = true; await this.betray(f); return this.turnOver(); } }
    this.actor = h; const m = MOVES[k], pushed = [h, this.mate].filter(x => x && x.s.push); h.acted = true; this.bit.clear();
    this.boost = (this.order === 'first' ? this.first ? 1.6 : this.aliveH().every(x => x.acted) ? .7 : 1 : 1) * (this.first && this.has('t2') ? 1.3 : 1) * (h.s.tangle ? .5 : 1) * (this.has('t5') ? 1.1 : 1) * this.studied(h, k); this.first = false; if (k !== 'bond' && !m.ult) RAW(h).lastm = k;
    const tangled = h.s.tangle; delete h.s.tangle;
    if (m.cd) { const c = m.parts ? Math.max(...m.parts.map(q => (MOVES[q].cd || 0) - (this.has('q:' + q) ? 1 : 0))) : m.cd - (this.has('q:' + k) ? 1 : 0); if (c > 0) h.cd[k] = c + (this.rule('slow') ? 1 : 0); }
    if (m.ult) this.count(h, 'ults'); if (m.ult) { this.breach = this.has('g:cell') ? 35 : 0; await this.v('ult', { u:h, k }); } else this.fill(5);
    await this.v('move', { u:h, k, t, tangled });
    if (t && t.side === 'foe' && k !== 'bond' && this.is(h, 'gloom') && !this.calm() && this.aliveF().length > 1 && this.rnd() < .25) { t = this.pick(this.aliveF().filter(x => x !== t)); await this.v('joke', { u:h, t:'He does not listen!' }); }
    const again = this.has('g:echoes') && this.moved1 !== this.round && k !== 'bond' && k !== 'curse' && !m.ult; this.moved1 = this.round; const b0 = this.boost;
    this.mine = 1;   /* healing that a move does removes mushrooms */
    if (m.parts) await this.fused(h, m, t); else { this.up = this.better(k); this.boost *= this.up; await this['m_' + k](h, t); }
    if (again && h.up && this.aliveF().length) { this.boost = b0 / 3; this.up = 1 / 3; const to = t && t.up ? t : MOVES[k].target === 'enemy' ? this.aliveF()[0] : MOVES[k].target === 'ally' ? this.hurt() : t; if (m.parts) await this.fused(h, m, to); else if (!m.need) await this['m_' + k](h, to); }
    this.up = 1; this.mine = 0;
    for (const x of pushed) if (x === h || k === 'bond') delete x.s.push;
    if (k === 'curse') h.acted = false; else if (h.again && h.up) { h.again = false; h.acted = false; await this.v('again', { u:h }); }
    if (this.run.full) this.breach = 100; this.boost = 1; await this.v('moved', { u:h, k });
    return this.turnOver();
  }
  async turnOver() { await this.checkEnd(); if (!this.over && this.aliveH().every(x => x.acted)) await this.endTurn(); return true; }
  /* ---------- World 7: the Order wants Serpentine asleep (like in the first game). Every round she gets sleepier. When the pips are full, she sleeps for a round. ---------- */
  drowsy() { return this.floor >= STUDY && this.floor < ECHO ? this.hero('serpentine') : null; }
  get dzMax() { return this.floor < 34 ? 5 : this.floor < 38 ? 4 : 3; }
  async wake(n = 9) { if (!this.drowsy() || !this.dz) return; const was = this.dz; this.dz = Math.max(0, this.dz - n); await this.v('awake', { u:this.drowsy(), was }); }
  /* counts what everybody did in this fight, for the personal goals (js/talk.js) */
  count(u, k, n = 1, max) { u = RAW(u); if (!u || u.side !== 'hero' || u.id === 'pet') return; for (const s of u.souls || [u.key]) { const o = this.stat[s] = this.stat[s] || {}; o[k] = max ? Math.max(o[k] || 0, n) : (o[k] || 0) + n; } }
  /* ---------- World 8: somebody in your team is not who they say they are ---------- */
  /* the copy moves: it attacks the most hurt of its "friends". It never makes anybody fall. Then the real one comes back. */
  async betray(f) {
    f = RAW(f); f.fake = 0; const t = this.aliveH().filter(h => RAW(h) !== f).sort((a, b) => a.hp / a.max - b.hp / b.max)[0]; await this.v('betray', { u:f, t }); if (t) { const n = Math.min(t.hp - 1, Math.round(t.max * .26)); if (n > 0) await this.lose(t, n, 'copy'); } await this.v('realone', { u:f });
  }
  /* you point at somebody: "That is not them!" Costs no move, once per round. */
  canAsk() { return !this.run.mirror && this.floor >= ECHO && this.floor < HIVE && !this.over && this.asked !== this.round && this.aliveH().length > 1; }
  async accuse(t) {
    t = RAW(t); if (!this.canAsk() || !t.up) return false; this.asked = this.round;
    if (t.fake) { t.fake = 0; this.caught = (this.caught || 0) + 1; await this.v('caught', { u:t }); await this.heal(t, t.max * .2, 1); this.fill(30); for (const f of this.aliveF()) if (f.s.mark == null) f.s.mark = 1; await this.v('sign', { u:this.aliveF()[0], k:'mark' }); return true; }
    this.breach = Math.max(0, this.breach - 15); await this.v('wrong', { u:t }); await this.lose(t, Math.min(t.hp - 1, t.max * .08), 'sad'); return true;
  }
  /* ---------- World 9: the hive ---------- */
  /* cut somebody loose. Only once per round, only below half health, costs 20 Breach. The healthier they are, the better the chance that they live (the author: most die when the link is cut). */
  canCut(f) { return this.floor >= HIVE && this.floor < NOTHING && !this.over && this.cutAt !== this.round && this.breach >= 20 && f && f.up && !f.boss && FOES[f.key].taken && f.hp <= f.max / 2; }
  chance(f) { return Math.min(90, Math.round(25 + f.hp / f.max * 120)); }
  async cut(f) {
    if (!this.canCut(f)) return false; this.cutAt = this.round; this.breach -= 20; const live = this.rnd() * 100 < this.chance(f); this.breach = Math.max(0, this.breach);
    await this.v('cut', { u:f, live }); f.hp = 0; if (live) { this.saves++; this.run.saved = (this.run.saved || 0) + 1; f.up = false; f.s = {}; await this.v('freed', { u:f }); for (const h of this.aliveH()) await this.heal(h, h.max * .06, 1); } else await this.fall(f, 'cut'); await this.checkEnd(); return true;
  }
  /* mushrooms on your own team: a small present every round. At 3, the Mother calls. */
  async grow(t, n = 1) { t = RAW(t); if (!t.up || t.side !== 'hero' || this.is(t, 'mushroom') || this.is(t, 'mothermushroom')) return; t.s.shroom = Math.min(3, (t.s.shroom || 0) + n); await this.v('sign', { u:t, k:'shroom' }); }
  async called(h) { delete h.s.shroom; h.acted = true; const t = this.aliveH().filter(x => x !== h).sort((a, b) => b.hp / b.max - a.hp / a.max)[0]; await this.v('called', { u:h, t }); if (t) { const n = Math.min(t.hp - 1, Math.round(t.max * .2)); if (n > 0) await this.lose(t, n, 'copy'); } }
  /* the Mother takes one of your own team as her new shell */
  async wear(u) {
    const l = this.aliveH(), h = this.pick(l); this.worn = h; h.up = false; h.s = {}; const d = HEROES[h.souls ? h.souls[0] : h.key], fx = 'claw', m = d.moves.map(q => MOVES[q].n);
    u.wears = h.key; u.name = 'Mother ' + (h.souls ? h.name : d.short || d.name); u.moves = [{ n:m[0] + ', with too many fingers', hit:1.35, fx }, { n:m[1], hit:.8, who:'two', put:'shroom', fx }, { n:MOVES[d.ult].n.toUpperCase(), charge:.1, hit:1.3, who:'all', fx:'burst' }]; await this.v('wear', { u, h });
  }
  /* the last part of the last fight: everybody you ever met comes to help */
  async assist() { const own = this.heroes.flatMap(h => h.souls || [h.key]), l = (this.run.friends || ORDER).filter(k => !own.includes(k) && HEROES[k] && !HEROES[k].souls); this.came = this.came || []; for (let i = 0; i < 3 && !this.over; i++) { const left = l.filter(k => !this.came.includes(k)), k = this.pick(left.length ? left : l), t = this.aliveF().find(f => f.boss) || this.aliveF()[0]; if (!k || !t) return; this.came.push(k); await this.v('assist', { k, t }); await this.hit({ side:'hero', key:k, id:'pet', name:HEROES[k].name, atk:t.max * .05, s:{}, up:true, hp:1, max:1 }, t, 1, { fx:'slash', flat:1 }); await this.checkEnd(); } if (!this.over) for (const h of this.aliveH()) await this.heal(h, h.max * .05, 1); }
  /* ---------- World 10: The Void. She pulls at everybody. After 2 rounds somebody is pulled away, until you hold on to them (once per round, costs no move). ---------- */
  lost() { return this.heroes.find(h => h.away) || this.aliveH().filter(h => h.s.fading).sort((a, b) => b.s.fading - a.s.fading)[0]; }
  canRemember() { return this.floor >= NOTHING && !this.over && this.minded !== this.round && !!this.lost(); }
  async remember() { if (!this.canRemember()) return false; const u = this.lost(); this.minded = this.round; const gone = u.away; if (gone) { u.away = 0; u.up = true; u.s = {}; u.acted = false; } else delete u.s.fading; this.minds = (this.minds || 0) + 1; await this.v('remember', { u, gone }); await this.heal(u, u.max * (gone ? .25 : .12), 1); await this.v('refresh', {}); return true; }
  async fadeOut() {
    for (const h of [...this.aliveH()]) if (h.s.fading && ++h.s.fading > 3 && this.aliveH().length > 1) { h.up = false; h.away = 1; h.s = {}; await this.v('vanish', { u:h }); }
    if (this.round % 2 === 0 || this.floor === 55 && this.round > 1) { const l = this.aliveH().filter(h => !h.s.fading); if (l.length) await this.put(this.pick(l), 'fading'); }
  }
  /* World 7: the Order has seen this move before */
  studied(h, k) { return this.floor < STUDY || this.floor >= ECHO || k === 'bond' || MOVES[k].ult || !RAW(h).lastm ? 1 : RAW(h).lastm === k ? .6 : 1.2; }
  /* two friends, one attack */
  async m_bond(h, t) {
    const l = [h, this.mate]; await this.v('bond', { u:h, m:this.mate, t }); delete this.mate.s.tangle;
    for (const x of l) if (HEROES[x.key].role.includes('Tank')) for (const y of l) await this.armor(y, 20);
    for (const x of l) { const to = t.up ? t : this.aliveF()[0]; if (to && x.up) await this.hit(x, to, (HEROES[x.key].role.includes('Damage') ? 2 : 1.6) * (1 + .3 * this.lv('t:band')), { fx:'slash' }); }
    for (const x of l) if (HEROES[x.key].role.includes('Healer')) for (const y of this.aliveH()) await this.heal(y, y.max * .15, 1);
  }
  async fused(h, m, t) {
    const base = this.boost;
    for (let i = 0; i < 2; i++) {
      const k = m.parts[i], s = this.hero(h.souls[i]), M = MOVES[k]; if (!h.up || !this.aliveF().length) break; if (this.halfWhy(s, k)) continue;
      const to = M.target === 'enemy' ? (t && t.side === 'foe' && t.up ? t : this.aliveF()[0]) : M.target === 'ally' ? (t && t.side === 'hero' && t.up ? t : this.hurt()) : undefined;
      const u = this.better(k); this.boost = base * HALF * u; this.up = u * (1 + .1 * this.lv('t:glue')); this.half = HALF; await this['m_' + k](s, to); this.half = 0;
    }
  }
  fill(n) { this.breach = Math.min(100, this.breach + n * (this.has('t3') ? 1.4 : 1) * (1 + .18 * this.lv('t:wire')) * (this.order === 'power' ? 2 : 1)); }
  gain(h, n) { if (!h || h.souls && !h._raw) return; h.meter = Math.max(0, Math.min(HEROES[h.key].max, h.meter + n)); }

  async m_gnaw(h, t) { const d = await this.hit(h, t, 1, { fx:'bite' }); await this.heal(h, d * (this.has('f2') ? 1 : .5)); }
  async m_horizon(h) { h.s.pull = 1; await this.v('sign', { u:h, k:'pull' }); }
  async m_devour(h, t) {
    if (!t.boss && t.hp <= t.max * this.biteLine()) {
      await this.v('eat', { u:h, t }); t.hp = 0; await this.fall(t, 'eaten');
      this.run.bonus[RAW(h).key] = (this.run.bonus[RAW(h).key] || 0) + 6; h.max += 6; h.meter = 0;
      await this.heal(h, h.max * .2); if (this.has('f3')) h.cd.devour = 1;
    } else { await this.hit(h, t, 1.7 + .25 * h.meter, { fx:'bite' }); h.meter = 0; }
  }
  async m_slash(h, t) { await this.hit(h, t, 1.1, { fx:'slash' }); this.gain(h, 20); if (this.has('r3')) await this.put(t, 'rad', 2); }
  async m_soak(h) { this.gain(h, 45); await this.put(h, 'brace'); if (this.has('r4')) for (const x of this.aliveH()) await this.heal(x, x.max * .1); }
  async m_beam(h, t) {
    const r = h.meter, p = .9 + .024 * r; h.meter = this.has('r2') ? Math.floor(r / 2) : 0;
    const others = r >= 80 ? this.aliveF().filter(x => x !== t) : [];
    await this.hit(h, t, p, { fx:'rad' }); await this.put(t, 'rad', 2);
    for (const x of others) { await this.hit(h, x, p * .5, { fx:'rad', quick:1 }); await this.put(x, 'rad', 2); }
  }
  async m_eyebolt(h, t) { await this.hit(h, t, .85, { fx:'eye' }); await this.put(t, 'mark', this.has('e3') ? 2 : 1); }
  async m_watchful(h, t) {
    await this.heal(t, t.max * .18); await this.put(t, 'eye');
    if (this.has('e1')) { const o = this.aliveH().filter(x => x !== t && !x.s.eye).sort((a, b) => a.hp / a.max - b.hp / b.max)[0]; if (o) await this.put(o, 'eye'); }
  }
  async m_infused(h) {
    if (this.has('e4')) h.cd.infused = 2;
    for (const x of this.aliveH()) { for (const s of ['rad', 'spore', 'tangle', 'mark', 'lock']) delete x.s[s]; await this.heal(x, x.max * .15, 1); }
    for (const f of this.aliveF()) await this.hit(h, f, .4, { fx:'eye', quick:1 });
  }
  async m_blade(h, t) { const marked = t.s.mark; await this.hit(h, t, 1.25, { fx:'blade' }); this.gain(h, marked ? 2 : 1); }
  async m_stretch(h, t) {
    const l = this.aliveF(), i = l.indexOf(t), o = l[i + 1] || l[i - 1];
    await this.hit(h, t, .95, { fx:'blade' }); if (o) await this.hit(h, o, .95, { fx:'blade', quick:1 }); this.gain(h, 2);
  }
  async demons(h, n, p, one) {
    for (let i = 0; i < n; i++) { const l = this.aliveF(); if (!l.length) break; await this.hit(h, this.pick(l), p * (this.has('b2') ? 1.3 : 1), { fx:'demon', quick:1, i }); }
  }
  async m_legion(h) { const n = h.meter; h.meter = 0; await this.demons(h, n, .55); }
  /* ----- the eight who joined in R9 ----- */
  near(t) { const l = this.aliveF(), i = l.indexOf(t); return l[i + 1] || l[i - 1]; }
  async leave(t) { await this.v('leave', { u:t }); t.hp = 0; await this.fall(t, 'left'); }
  byeAt() { return this.has('gb2') ? .55 : .4; }
  async m_stare(h, t) { await this.hit(h, t, 1.05, { fx:'eye' }); if (t.up) { t.s.forgot = 1; await this.v('sign', { u:t, k:'forgot' }); } }
  async m_smile(h) { h.s.dare = 1; h.s.fade = 1; await this.heal(h, h.max * .15); await this.v('sign', { u:h, k:'dare' }); }
  async m_saybye(h, t) { if (!t.boss && t.hp <= t.max * this.byeAt()) await this.leave(t); else await this.hit(h, t, 1.8, { fx:'claw' }); }
  async m_farewell(h) { for (const f of this.aliveF()) if (!f.boss && f.hp <= f.max * this.byeAt()) await this.leave(f); else { await this.hit(h, f, 1.9, { fx:'claw', quick:1 }); await this.stun(f); } }
  async m_feather(h, t) { await this.hit(h, t, 1.4, { fx:'claw' }); }
  async m_veil(h, t) { for (const x of this.heroes) delete x.s.veil; const o = t === RAW(h) ? this.hurt(RAW(h)) : t; if (o) { o.s.veil = 1; await this.heal(o, o.max * .08); await this.v('sign', { u:o, k:'veil' }); } }
  async m_dontlook(h) { const n = h.meter; h.meter = this.has('wa2') ? 2 : 0; for (const f of this.aliveF()) await this.hit(h, f, .3 + .3 * n, { fx:'eye', quick:1 }); }
  async m_vigil(h) { h.meter = 6; for (const x of this.aliveH()) { x.s.still = 1; await this.v('sign', { u:x, k:'still' }); } }
  metal(n) { return n * (this.has('an1') ? 1.4 : 1); }
  async m_rebar(h, t) { const o = this.has('an2') && this.near(t); await this.hit(h, t, 1.25, { fx:'bash' }); if (o) await this.hit(h, o, .8, { fx:'bash', quick:1 }); }
  async m_mbrace(h, t) { await this.heal(t, t.max * .18); await this.armor(t, this.metal(20)); }
  async m_mwall() { for (const x of this.aliveH()) { await this.heal(x, x.max * .08, 1); await this.armor(x, this.metal(18)); } }
  async m_bend(h) { for (const f of this.aliveF()) await this.hit(h, f, 2.2, { fx:'bash', quick:1 }); for (const x of this.aliveH()) await this.armor(x, this.metal(35)); }
  async m_doll(h, t) { await this.hit(h, t, 1, { fx:'claw' }); if (t.up) { t.s.doll = 1; await this.v('sign', { u:t, k:'doll' }); } }
  async m_pin(h, t) { await this.hit(h, t, 1.1, { fx:'blade' }); for (const f of this.aliveF()) if (f !== t && f.s.doll) await this.hit(h, f, .8, { fx:'blade', quick:1 }); }
  async m_decoy(h) { h.s.dare = 1; h.s.thin = 1; await this.v('sign', { u:h, k:'dare' }); }
  async m_everydoll(h) { for (const f of this.aliveF()) { f.s.doll = 1; await this.hit(h, f, 2.4, { fx:'blade', quick:1 }); } }
  async m_claim(h, t) { await this.hit(h, t, 1.1, { fx:'zap' }); for (const x of this.aliveH()) await this.heal(x, x.max * (this.has('cp2') ? .09 : .05), 1); }
  async m_copythat(h, t) { await this.heal(t, t.max * .24); for (const f of this.aliveF()) { const k = ['guard', 'mirror', 'rage'].find(k => f.s[k]); if (k) { delete f.s[k]; await this.armor(t, 25); break; } } }
  async m_fairuse(h) { const n = this.best * (this.has('cp1') ? .75 : .5); for (const x of this.aliveH()) await this.heal(x, Math.min(n, x.max * .45), 1); }
  async m_desist(h) { for (const f of this.aliveF()) { await this.hit(h, f, 1.2, { fx:'zap', quick:1 }); await this.stun(f); } for (const x of this.aliveH()) await this.heal(x, x.max * .25, 1); }
  async m_putin(h, t) { await this.hit(h, t, 1.3 * (t.hp < t.max * .5 ? 1.5 : 1), { fx:'claw' }); }
  async m_takeout(h, t) { this.gain(h, -1); await this.hit(h, t, 2.3 * (this.has('gt2') ? 1.3 : 1), { fx:'blade' }); }
  async m_swallow(h, t) { await this.stun(t); this.gain(h, 1); }
  async m_everything(h) { h.meter = 3; for (let i = 0; i < 6; i++) { const l = this.aliveF(); if (l.length) await this.hit(h, this.pick(l), 1.2, { fx:'blade', quick:1 }); } }
  async m_fuse(h) { this.gain(h, 2); await this.put(h, 'brace'); }
  async m_redx(h, t) { await this.hit(h, t, 1, { fx:'burst' }); this.gain(h, 1); if (t.up) { for (const f of this.foes) delete f.s.xmark; t.s.xmark = 1; await this.v('sign', { u:t, k:'xmark' }); } }
  async blast(h, p) { for (const f of this.aliveF()) await this.hit(h, f, p * (f.s.xmark ? 2 : 1), { fx:'burst', quick:1 }); }
  async m_cityblock(h) { const n = h.meter; h.meter = 0; await this.blast(h, .36 * n * (this.has('ml2') ? 1.3 : 1)); }
  async m_fullbarrel(h) { await this.blast(h, 2.5); h.meter = 5; }
  async m_cpulse(h) { for (const f of this.aliveF()) await this.hit(h, f, .5 + .06 * h.meter, { fx:'zap', quick:1 }); }
  async m_widening(h) { this.gain(h, 1); h.s.dare = 1; await this.v('sign', { u:h, k:'dare' }); }
  async m_ddeath(h, t) { const d = Math.max(h.atk * .6, this.saved * (this.has('gl1') ? 1.26 : .9)) * (this.half ? 1.5 : 1); this.saved = 0; await this.hit(h, t, d / h.atk, { fx:'zap', flat:1 }); await this.heal(h, h.max * .12, 1); }
  async m_exception(h) { const d = this.saved * .6 + h.atk * 2.4; this.saved = 0; for (const f of this.aliveF()) await this.hit(h, f, d / h.atk, { fx:'zap', flat:1, quick:1 }); }

  /* ----- the four who joined in R7 ----- */
  async m_kunai(h, t) { await this.hit(h, t, 1.25, { fx:'slash' }); }
  async m_transfuse(h, t) { if (!this.has('sv1')) await this.lose(h, Math.min(h.hp - 1, h.max * .08), 'curse'); await this.heal(t, t.max * .32 * (t.hp < t.max * .4 ? 1.4 : 1)); }
  async m_snare(h, t) { const l = this.aliveF(), i = l.indexOf(t), o = this.has('sv2') && (l[i + 1] || l[i - 1]); for (const f of [t, o]) if (f) { await this.hit(h, f, .7, { fx:'claw' }); await this.put(f, 'blur'); await this.put(f, 'mark'); } }
  async m_surgery(h) { for (const x of this.aliveH()) { for (const s of ['rad', 'spore', 'tangle', 'mark', 'comfy']) delete x.s[s]; if (x.hp < x.max * .75) await this.heal(x, x.max * .75 - x.hp, 1); } }
  async m_apple(h, t) { await this.hit(h, t, 1.1, { fx:'claw' }); await this.put(t, 'mark'); this.gain(h, 1); }
  async m_closet(h, t) { if (this.has('cl2')) h.cd.closet = 2; await this.hit(h, t, 1, { fx:'claw' }); await this.stun(t); this.gain(h, 1); }
  async m_loved(h) { const n = h.meter; h.meter = 0; for (const f of this.aliveF()) await this.hit(h, f, .4 + .27 * n, { fx:'burst', quick:1 }); }
  async m_duck(h) { for (const f of this.aliveF()) await this.hit(h, f, 2.7, { fx:'burst', quick:1 }); h.meter = 5; }
  async charge(f, n) { if (f.up) { f.s.prime = Math.min(9, (f.s.prime || 0) + n); await this.v('sign', { u:f, k:'prime' }); } }
  async m_touch(h, t) { await this.hit(h, t, .85, { fx:'burst' }); await this.charge(t, 2); }
  async m_palm(h) { for (const f of this.aliveF()) { await this.hit(h, f, .45, { fx:'burst', quick:1 }); await this.charge(f, 1); } }
  async m_kblast(h) { for (const f of this.aliveF()) if (f.s.prime) { const n = f.s.prime; delete f.s.prime; await this.hit(h, f, .5 * n * (this.has('ck2') ? 1.3 : 1), { fx:'burst', quick:1 }); } }
  async m_release(h) { for (const f of this.aliveF()) f.s.prime = Math.min(9, (f.s.prime || 0) + 4); await this.m_kblast(h); }
  finish(t) { return this.has('rk2') && t.hp < t.max * .5 ? 1.4 : 1; }
  async m_vslash(h, t) { const l = this.aliveF(), i = l.indexOf(t), o = l[i + 1] || l[i - 1]; await this.hit(h, t, 1.15 * this.finish(t), { fx:'slash', cut:1 }); if (o) await this.hit(h, o, 1.15 * (this.has('rk1') ? 1 : .5) * this.finish(o), { fx:'slash', cut:1, quick:1 }); for (const f of [t, o]) if (f && f.up && !f.s.calm) { f.s.rift = Math.min(4, (f.s.rift || 0) + 1); await this.v('sign', { u:f, k:'rift' }); } }
  async m_aircut(h) { for (const f of this.aliveF()) await this.hit(h, f, .85 * this.finish(f), { fx:'slash', cut:1, quick:1 }); }
  async m_sever(h, t) { await this.hit(h, t, 2.3 * this.finish(t), { fx:'slash', cut:1 }); await this.put(t, 'mark'); }
  async m_collapse(h) { for (const f of this.aliveF()) await this.hit(h, f, 2.9 * this.finish(f), { fx:'slash', cut:1, quick:1 }); }

  /* ----- the twelve who joined in R5 ----- */
  async m_bbite(h, t) { const d = await this.hit(h, t, 1.25, { fx:'bite' }); this.gain(h, 1); await this.heal(h, d * .5); }
  async m_rake(h) { h.s.dare = 1; for (const f of this.aliveF()) await this.hit(h, f, .8, { fx:'claw', quick:1 }); await this.v('sign', { u:h, k:'dare' }); }
  async m_feastb(h, t) { const n = h.meter; await this.hit(h, t, .55 * n, { fx:'bite' }); h.meter = this.has('v2') ? 2 : 0; await this.heal(h, h.max * .05 * n); }
  async m_moon(h) { for (const f of this.aliveF()) await this.hit(h, f, 2.4, { fx:'claw', quick:1 }); h.meter = 6; }
  async m_stitch(h, t) { await this.hit(h, t, 1.25, { fx:'claw' }); const x = this.aliveH().find(o => o.s.tie); if (x) await this.heal(x, x.max * .1); }
  async m_tether(h, t) { for (const x of this.heroes) delete x.s.tie; if (t === RAW(h)) t = this.aliveH().filter(x => x !== RAW(h)).sort((a, b) => a.hp / a.max - b.hp / b.max)[0] || RAW(h); if (t !== RAW(h)) { t.s.tie = 1; await this.v('sign', { u:t, k:'tie' }); await this.heal(t, t.max * .1); } }
  /* ---- World 7 ---- */
  async m_foresight(h, t) { await this.hit(h, t, 1.1, { fx:'eye' }); if (t.up) { t.s.fore = 1; await this.v('sign', { u:t, k:'fore' }); } this.gain(h, 1); }
  async m_eyeburst(h, t) { const o = this.aliveF().filter(x => x !== t); await this.hit(h, t, 1.2, { fx:'burst' }); for (const f of o) await this.hit(h, f, .5, { fx:'burst', quick:1 }); this.gain(h, 1); }
  async m_pastfuture(h) { const n = h.meter; for (const f of this.aliveF()) { await this.hit(h, f, .5 + .22 * n, { fx:'eye', quick:1 }); await this.put(f, 'blur'); } h.meter = 0; }
  async m_nothingnew(h) { for (const f of this.aliveF()) await this.hit(h, f, 2, { fx:'eye', quick:1 }); for (const x of this.aliveH()) await this.put(x, 'eye'); h.meter = 5; }
  async m_flipside(h) { h.s.dare = 1; h.s.flip = this.has('fl2') ? 1 : .6; await this.v('sign', { u:h, k:'dare' }); }
  async m_eyecontact(h, t) { await this.hit(h, t, .5, { fx:'eye' }); await this.stun(t); await this.lose(h, Math.min(h.hp - 1, h.max * .07), 'curse'); }
  async m_mouthful(h, t) { const d = await this.hit(h, t, 1.3, { fx:'bite', cut:1 }); await this.heal(h, d * (this.has('fl1') ? .6 : .35)); }
  async m_otherside(h) { for (const f of this.aliveF()) await this.hit(h, f, 1.7, { fx:'bite', quick:1 }); h.s.flip = 1; h.s.pull = 1; await this.v('sign', { u:h, k:'pull' }); }
  async m_confetti(h) { this.gain(h, 2); h.s.dare = 1; await this.v('sign', { u:h, k:'dare' }); for (const f of this.aliveF()) await this.put(f, 'blur'); }
  async m_beads(h, t) { await this.hit(h, t, 1.2, { fx:'slash' }); await this.armor(h, 12); }
  async m_cburst(h) { const n = h.meter; h.meter = 0; for (const f of this.aliveF()) await this.hit(h, f, .36 * n * (this.has('xa2') ? 1.35 : 1), { fx:'burst', quick:1 }); for (const x of this.aliveH()) await this.heal(x, x.max * .03 * n, 1); }
  async m_parade(h) { for (const f of this.aliveF()) { await this.hit(h, f, 2.3, { fx:'burst', quick:1 }); await this.put(f, 'blur'); } h.meter = 5; }
  async m_iaido(h, t) { const p = 1.15 * (typesOf(t.key).includes('Demon') ? 1.3 : 1) * (this.has('ro2') ? 1.25 : 1); await this.hit(h, t, p, { fx:'slash' }); if (h.s.wheel) { const to = t.up ? t : this.aliveF()[0]; if (to) await this.hit(h, to, p * .85, { fx:'slash', quick:1 }); } this.gain(h, 1); }
  async m_grenade(h, t) { const o = this.aliveF().filter(x => x !== t); await this.hit(h, t, 1.45, { fx:'burst' }); for (const f of o) await this.hit(h, f, .65, { fx:'burst', quick:1 }); this.gain(h, 1); }
  async m_wheel(h) { h.meter = 0; h.s.wheel = this.has('ro1') ? 4 : 3; await this.v('sign', { u:h, k:'wheel' }); await this.heal(h, h.max * .15); }
  async m_paidfull(h) { for (let i = 0; i < 7; i++) { const l = this.aliveF(); if (l.length) await this.hit(h, l.sort((a, b) => a.hp - b.hp)[0], .95, { fx:'slash', quick:1 }); } }
  async m_steal(h, t) { await this.hit(h, t, 1.1, { fx:'burst' }); await this.put(t, 'blur'); this.gain(h, 2); }
  async m_givec(h, t) { this.gain(h, -1); await this.heal(t, t.max * .28); if (this.has('rr2')) await this.armor(t, 14); }
  async m_machine(h) { const n = h.meter; h.meter = 0; for (const x of this.aliveH()) await this.heal(x, x.max * (.05 + .05 * n), 1); }
  async m_everycolour(h) { for (const x of this.aliveH()) await this.heal(x, x.max * .35, 1); for (const f of this.aliveF()) { await this.hit(h, f, 1.2, { fx:'burst', quick:1 }); await this.put(f, 'blur'); } h.meter = 5; }
  /* World 8 */
  /* World 9 */
  async thread(t) { if (t.up) { t.s.thread = 1; await this.v('sign', { u:t, k:'thread' }); } }
  async hiveHit(n) { for (const f of this.aliveF().filter(x => x.s.thread)) { if (!f.up) continue; const o = this.aliveF().filter(x => x !== f), t = o.length ? this.pick(o) : f, b = this.boost; await this.hit({ side:'hero', key:f.key, id:f.id, name:f.name, atk:Math.max(f.atk * .8, 1), s:{}, up:true, hp:1, max:1 }, t, (o.length ? 1.3 : .8) * n, { fx:'spore', flat:1, quick:1 }); await this.hit(this.hero('mothermushroom'), t.up ? t : this.pick(this.aliveF()), .75 * n, { fx:'spore', quick:1 }); this.boost = b; } }
  async m_mclaw(h, t) { await this.hit(h, t, 1.05, { fx:'claw' }); await this.thread(t); this.gain(h, 1); }
  async m_capwall(h) { h.s.dare = 1; RAW(h).cover = this.round; await this.v('sign', { u:h, k:'dare' }); await this.heal(h, h.max * (.08 + .03 * h.meter)); }
  async m_hivemind(h) { if (!this.aliveF().some(f => f.s.thread)) await this.thread(this.pick(this.aliveF())); await this.hiveHit(1); }
  async m_onemind(h) { for (const f of this.aliveF()) f.s.thread = 1; await this.v('refresh', {}); await this.hiveHit(1.1); if (this.aliveF().length) await this.hiveHit(1.1); for (const f of this.aliveF()) if (!f.boss) await this.stun(f); this.gain(h, 5); }
  async m_riposte(h, t) { const n = h.meter; h.meter = 0; await this.hit(h, t, .9 + .32 * n, { fx:'claw' }); }
  /* ---------- R23 ---------- */
  async m_boneswipe(h, t) { await this.hit(h, t, .95, { fx:'claw' }); this.gain(h, 1); await this.armor(h, 14); }
  async m_consume(h, t) { const w = await this.hit(h, t, 1.25, { fx:'bite' }); await this.heal(h, w * (this.has('ir1') ? 1.2 : .8)); this.gain(h, 2); }
  async m_weaponize(h) { const n = h.meter; h.meter = 0; h.s.dare = 1; await this.armor(h, (this.has('ir2') ? 20 : 14) * n); }
  async m_morphosis(h) { for (const f of this.aliveF()) await this.hit(h, f, 1.15, { fx:'claw' }); await this.heal(h, h.max * .4); h.meter = 5; }
  async m_thornclaw(h, t) { let w = await this.hit(h, t, .65, { fx:'claw' }); const x = this.pick(this.aliveF()); if (x) w += await this.hit(h, x, .5, { fx:'claw' }); this.gain(h, 1); if (w) await this.heal(h, w * .5, 1); }
  async m_bloodfreeze(h, t) { await this.hit(h, t, .85, { fx:'bite' }); if (t.up) await this.put(t, 'blur'); h.s.dare = 1; this.gain(h, 1); await this.v('sign', { u:h, k:'dare' }); }
  async m_timestop(h) { h.meter -= this.has('rf1') ? 2 : 3; for (const f of this.aliveF()) await this.stun(f); }
  async m_lasher(h) { let w = 0; for (const f of this.aliveF()) w += await this.hit(h, f, 1.5, { fx:'slash' }); await this.heal(h, w); }
  async m_kickflip(h, t) { await this.hit(h, t, .9, { fx:'bash' }); h.s.dare = 1; await this.v('sign', { u:h, k:'dare' }); }
  async m_whatever(h) { await this.armor(h, 14 + 7 * h.meter); }
  async m_skateover(h) { const n = h.meter; h.meter = 0; for (const f of this.aliveF()) await this.hit(h, f, .3 * n, { fx:'bash' }); if (this.has('sk2')) await this.heal(h, h.max * .03 * n); }
  async m_wastedyouth(h) { for (const f of this.aliveF()) await this.hit(h, f, 1.4, { fx:'bash' }); for (const x of this.aliveH()) await this.armor(x, 30); }
  async m_chainlash(h, t) { const l = this.aliveF(), n = l[l.indexOf(t) + 1] || l[l.indexOf(t) - 1]; await this.hit(h, t, 1, { fx:'slash' }); if (t.up) await this.put(t, 'link', 3); if (n && n.up) { await this.hit(h, n, .5, { fx:'slash', linked:1 }); if (n.up) await this.put(n, 'link', 3); } }
  async m_snarechain(h) { for (const f of this.aliveF()) { await this.hit(h, f, .5, { fx:'slash', linked:1 }); if (f.up) await this.put(f, 'link', 4); } const f = this.aliveF()[0]; if (f) await this.put(f, 'tangle'); }
  async m_fivemeters(h, t) { await this.hit(h, t, t.s.link ? 2 : 1.25, { fx:'blade' }); }
  async m_hotcore(h) { for (const f of this.aliveF()) await this.put(f, 'link', 3); for (const f of this.aliveF()) await this.hit(h, f, 1.5, { fx:'burst' }); }
  /* Hound Dog: the hunt. The prey is remembered by its number. */
  async hunt(h, t, p, o) { if (this.prey !== t.id) { h.meter = this.has('hd1') ? Math.floor(h.meter / 2) : 0; this.prey = t.id; } const w = await this.hit(h, t, p, o); this.gain(h, 1); if (!t.up) { this.prey = null; if (!this.has('hd1')) h.meter = Math.floor(h.meter / 2); const n = this.aliveF()[0]; if (n) this.prey = [...this.aliveF()].sort((a, b) => a.hp - b.hp)[0].id; } return w; }
  async m_protobite(h, t) { await this.hunt(h, t, 1.05, { fx:'bite' }); }
  async m_pounce(h, t) { await this.hunt(h, t, 1.35 * (t.hp < t.max / 2 ? 1.6 : 1) * (this.has('hd2') ? 1.35 : 1), { fx:'claw' }); if (!t.up) delete RAW(h).cd.pounce; }
  async m_humanproto(h, t) { await this.hunt(h, t, 1.3 + 1.5 * (1 - t.hp / t.max), { fx:'bite', cut:1 }); }
  async m_runrun(h) { const l = this.aliveF(), t = l.find(f => f.id === this.prey) || [...l].sort((a, b) => b.hp - a.hp)[0]; if (!t) return; h.meter = 4; this.prey = t.id; await this.hunt(h, t, 2.6, { fx:'bite' }); h.meter = 4; }
  async m_thunderspike(h, t) { await this.hit(h, t, 1.05, { fx:'zap' }); this.gain(h, 1); }
  async m_speeddash(h) { for (let i = 0; i < 5; i++) { const l = this.aliveF(); if (l.length) await this.hit(h, this.pick(l), .38, { fx:'slash', quick:i > 0 }); } this.gain(h, 1); }
  async m_darkbreath(h) { const n = h.meter; for (const f of this.aliveF()) { await this.hit(h, f, .26 * n, { fx:'zap' }); if (f.up) await this.put(f, 'blur'); } h.meter = this.has('ks2') ? Math.floor(n / 2) : 0; }
  async m_overanger(h) { h.meter = 5; for (const f of this.aliveF()) await this.hit(h, f, 1.6, { fx:'zap' }); h.meter = 5; }
  async m_handaxe(h, t) { const sick = h.meter >= 3; await this.hit(h, t, 1.15, { fx:'blade' }); if (sick && t.up) await this.put(t, 'rad', 2); }
  async m_stillsick(h) { let n = 2; for (const x of this.aliveH()) for (const s of ['rad', 'spore', 'tangle', 'mark', 'lock', 'comfy', 'blur']) if (x.s[s]) { delete x.s[s]; n++; } this.gain(h, n); if (!this.has('rp1')) await this.lose(h, Math.min(h.max * .08, h.hp - 1), 'skin'); await this.v('refresh', {}); }
  async m_pavement(h, t) { const n = h.meter; const w = await this.hit(h, t, .5 * n, { fx:'spore' }); if (t.up) await this.put(t, 'rad', 2); if (this.has('rp2')) for (const f of this.aliveF()) if (f !== t) await this.lose(f, w / 3, 'spore'); h.meter = 0; }
  async m_sidea(h) { for (const f of this.aliveF()) { await this.hit(h, f, 1.7, { fx:'sound' }); if (f.up) await this.put(f, 'blur'); } }
  async m_marktrail(h, t) { await this.hit(h, t, .85, { fx:'claw' }); if (t.up) await this.put(t, 'trail', 2); }
  async m_treat(h, t) { await this.heal(t, t.max * .26); await this.armor(t, 10); }
  async m_sitdown(h, t) { await this.stun(t); if (t.up) { await this.put(t, 'trail', 2); if (this.has('dh2')) await this.put(t, 'mark'); } }
  async m_goodhunt(h) { for (const x of this.aliveH()) await this.heal(x, x.max * .32, 1); for (const f of this.aliveF()) { await this.put(f, 'trail', 3); await this.put(f, 'mark'); } }
  async m_energypunch(h, t) { await this.hit(h, t, .95, { fx:'sound' }); this.gain(h, 1); }
  async m_soundbreath(h) { for (const x of this.aliveH()) { if (this.has('nn1')) for (const s of ['rad', 'spore', 'tangle', 'mark', 'lock', 'comfy', 'blur']) delete x.s[s]; await this.heal(x, x.max * (.09 + .01 * h.meter), 1); } }
  async m_soundblast(h, t) { const n = h.meter; h.meter = 0; await this.hit(h, t, .42 * n, { fx:'sound', cut:1 }); }
  async m_loudest(h) { for (const x of this.aliveH()) await this.heal(x, x.max * .32, 1); for (const f of this.aliveF()) { await this.hit(h, f, .8, { fx:'sound' }); if (f.up) await this.put(f, 'blur'); } h.meter = 5; }
  async m_emobite(h, t) { const dead = h.s.lvdead, w = await this.hit(h, t, dead ? .5 : 1, { fx:'bite' }), x = this.hurt(); if (w && x) await this.heal(x, w * (dead ? 2 : 1)); }
  async m_butterflies(h, t) { if (h.s.lvdead) for (const s of ['rad', 'spore', 'tangle', 'mark', 'lock', 'comfy', 'blur']) delete t.s[s]; await this.heal(t, t.max * (h.s.lvdead ? .34 : .2)); if (this.has('lv2')) await this.armor(t, 14); }
  async m_dyingluv(h) { for (const x of this.aliveH()) await this.heal(x, x.max * .08, 1); await this.put(h, 'lvdead', 2); }
  async m_deadalive(h) { const d = this.heroes.find(x => !x.up); if (d) { d.up = true; d.s = {}; d.hp = 1; await this.v('rise', { u:d }); await this.heal(d, d.max * .4); } for (const x of this.aliveH()) if (x !== d) await this.heal(x, x.max * .35, 1); }
  async m_hollowtouch(h, t) { await this.hit(h, t, 1.1, { fx:'void', cut:1 }); this.gain(h, 1); }
  async m_gravwell(h) { for (const f of this.aliveF()) { await this.hit(h, f, .55, { fx:'void' }); if (f.up) await this.put(f, 'blur'); } this.gain(h, 2); }
  async m_erase(h, t) { const n = h.meter; await this.hit(h, t, 1.2 + .42 * n, { fx:'void', cut:1 }); if (t.up && !t.boss && t.hp < t.max * .3) await this.fall(t, 'eaten'); h.meter = this.has('vd2') ? Math.floor(n / 2) : 0; }
  async m_letgo(h) { h.meter = 5; for (const f of this.aliveF()) await this.hit(h, f, 2.1, { fx:'void', cut:1 }); h.meter = 5; }
  async m_parry(h) { h.s.dare = 1; h.s.parry = 2; await this.v('sign', { u:h, k:'parry' }); }
  async m_coverparry(h, t) { t.s.parry = (t.s.parry || 0) + 1; await this.v('sign', { u:t, k:'parry' }); }
  async m_giveback(h) { const n = h.meter; h.meter = 0; for (const f of this.aliveF()) await this.hit(h, f, 1.5 + .25 * n, { fx:'claw', quick:1 }); h.s.parry = 5; h.s.dare = 1; }
  fresh(t) { return t.bitten === this.round ? 1 : this.has('su1') ? 1.7 : 1.35; }
  async sun(h, t, n, o) { const was = t.up; await this.hit(h, t, n * this.fresh(t), o); if (was && !t.up && this.has('su2') && h.sunny !== this.round) { h.sunny = this.round; RAW(h).again = true; } }
  async m_serrated(h, t) { await this.sun(h, t, 1.08, { fx:'bite' }); }
  async m_tailwhip(h, t) { const l = this.aliveF(), i = l.indexOf(t), o = l[i + 1] || l[i - 1]; await this.sun(h, t, .9, { fx:'claw' }); if (o && o.up) await this.sun(h, o, .75, { fx:'claw', quick:1 }); }
  async m_sunrise(h, t) { await this.sun(h, t, 1.65, { fx:'blade', cut:1 }); }
  async m_daybreak(h) { for (const f of this.aliveF()) { f.bitten = 0; await this.sun(h, f, 1.75, { fx:'blade', cut:1, quick:1 }); } }
  async irr(h, t, n) { if (!t.up) return; t.s.rad = Math.max(t.s.rad || 0, n + (this.has('nu1') ? 2 : 0)); this.gain(h, 1); await this.v('sign', { u:t, k:'rad' }); }
  async m_toxicmaw(h, t) { await this.hit(h, t, .95, { fx:'rad' }); await this.irr(h, t, 3); }
  async m_nuke(h, t) { const l = this.aliveF(), i = l.indexOf(t), o = l[i + 1] || l[i - 1]; await this.hit(h, t, 1.15, { fx:'rad' }); await this.irr(h, t, 3); if (o && o.up) { await this.hit(h, o, .7, { fx:'rad', quick:1 }); await this.irr(h, o, 3); } }
  async m_nukefield(h) { h.meter = Math.max(0, h.meter - 3); for (const f of this.aliveF()) if (f.s.rad) { const n = f.s.rad; delete f.s.rad; await this.hit(h, f, (.55 + .3 * Math.min(5, n)) * (this.has('nu2') ? 1.35 : 1), { fx:'burst', quick:1 }); } }
  async m_nukedomain(h) { for (const f of this.aliveF()) await this.irr(h, f, 3); for (const f of this.aliveF()) await this.hit(h, f, 2.1, { fx:'burst', quick:1 }); }
  async wet(t, n) { if (t.up) { t.s.soak = Math.min(5, (t.s.soak || 0) + n); await this.v('sign', { u:t, k:'soak' }); } }
  async m_splash(h, t) { await this.hit(h, t, .95, { fx:'claw' }); await this.wet(t, 2); }
  async m_pool(h) { for (const f of this.aliveF()) { await this.wet(f, 1); f.s.oily = this.round; await this.hit(h, f, .22, { fx:'spore', quick:1 }); } }
  async m_lightit(h) { for (const f of this.aliveF()) if (f.s.soak) { const n = f.s.soak; f.s.soak = this.has('to2') ? 2 : 0; if (!f.s.soak) delete f.s.soak; await this.hit(h, f, .3 + .36 * n, { fx:'burst', quick:1 }); } else await this.hit(h, f, .25, { fx:'burst', quick:1 }); }
  async m_allburns(h) { for (const f of this.aliveF()) await this.hit(h, f, 2.15, { fx:'burst', quick:1 }); }
  async m_cough(h, t) { await this.hit(h, t, .95, { fx:'spore' }); if (t.up) t.s.spore = 3; const y = this.hurt(); if (y) await this.heal(y, y.max * .04, 1); this.gain(h, 1); await this.v('refresh', {}); }
  async m_capbloom(h, t) { await this.heal(t, t.max * (.17 + .03 * h.meter)); this.gain(h, 1); }
  async m_fruiting(h) { const n = h.meter; h.meter = 0; for (const x of this.aliveH()) await this.heal(x, x.max * (.06 + .03 * n), 1); for (const f of this.aliveF()) f.s.spore = 3; await this.v('refresh', {}); }
  async m_takeover9(h) { for (const x of this.aliveH()) await this.heal(x, x.max * .35, 1); for (const f of this.aliveF()) { await this.hit(h, f, 1.4, { fx:'spore', quick:1 }); if (f.up) f.s.spore = 4; } this.gain(h, 3); }
  async m_mothrake(h, t) { const n = await this.hit(h, t, 1, { fx:'claw' }), x = this.hurt(); if (x) await this.heal(x, Math.min(x.max * .16, n * .6)); }
  async m_lullaby(h, t) { await this.heal(t, t.max * .24); await this.put(t, 'brace'); if (this.has('sl2')) for (const s of ['rad', 'spore', 'tangle', 'mark', 'lock', 'comfy', 'blur']) delete t.s[s]; }
  async m_sleeppowder(h, t) { if (this.has('sl1')) { RAW(h).cd.sleeppowder = 2; if (t.up) await this.put(t, 'mark'); } await this.stun(t); }
  async m_deepsleep(h) { for (const f of this.aliveF()) await this.stun(f); for (const x of this.aliveH()) await this.heal(x, x.max * .28, 1); }
  part(n = 1) { const e = this.hero('envival'); if (!e || !e.up) return; this.gain(e, n); return this.heal(e, e.max * (this.has('ev2') ? .18 : .1), 1); }
  async m_bclaws(h, t) { const low = t.hp < t.max / 2; await this.hit(h, t, 1.05, { fx:'claw' }); if (low) await this.part(); }
  async m_wmantle(h) { h.s.dare = 1; RAW(h).cover = this.round; await this.v('sign', { u:h, k:'dare' }); for (const x of this.aliveH()) if (RAW(x) !== RAW(h)) await this.armor(x, 12); }
  async m_takeit(h, t) { await this.hit(h, t, 1.55, { fx:'claw' }); if (t.up) await this.put(t, 'mark'); await this.heal(h, h.max * .14); this.gain(h, 1); }
  async m_alltheirs(h) { const n = h.meter; h.meter = 0; for (const f of this.aliveF()) await this.hit(h, f, 1.2 + .3 * n, { fx:'claw', quick:1 }); await this.heal(h, h.max * .3); }
  async m_fclaw(h, t) { const l = this.aliveF(), i = l.indexOf(t); await this.hit(h, t, .95, { fx:'claw' }); const o = l[i + 1] || l[i - 1]; if (o && o.up) await this.hit(h, o, .6, { fx:'claw', quick:1 }); this.gain(h, 1); }
  async m_weld(h, t) { const n = 22 + 3 * h.meter; for (const x of this.has('dv2') ? this.aliveH() : RAW(t) === RAW(h) ? [t] : [t, h]) await this.armor(x, n); }
  async m_sewup(h) { for (const f of this.aliveF()) { f.s.sewn = 2; await this.v('sign', { u:f, k:'sewn' }); } }
  async m_abomination(h) { for (const f of this.aliveF()) await this.hit(h, f, 1.9, { fx:'bash', quick:1 }); await this.m_sewup(h); for (const x of this.aliveH()) await this.armor(x, 20); }
  async twice(h, f) { await f(); const n = this.has('cw1') ? .75 : .5; if (h.s.double && h.up && this.aliveF().length) { const b = this.boost; this.boost *= n; await this.v('double', { u:h }); await f(); this.boost = b; } }
  async m_clawmark(h, t) { await this.twice(h, async () => { const x = t.up ? t : this.pick(this.aliveF()); if (x) await this.hit(h, x, 1, { fx:'claw' }); }); if (t.up) await this.put(t, 'mark'); }
  async m_duplicate(h, t) { await this.hit(h, t, .9, { fx:'claw' }); h.s.double = 3; await this.v('sign', { u:h, k:'double' }); }
  async m_finale(h) { await this.twice(h, async () => { for (const f of this.aliveF()) await this.hit(h, f, .62, { fx:'burst', quick:1 }); }); await this.heal(h, h.max * .08); }
  async m_curtain(h) { for (let i = 0; i < 9; i++) { const f = this.pick(this.aliveF()); if (f) await this.hit(h, f, .58, { fx:'claw', quick:1 }); } }
  async m_packet(h, t) { this.gain(h, 1); for (let i = 0; i < 3; i++) { const x = t.up ? t : this.pick(this.aliveF()); if (x) await this.hit(h, x, .34 + .025 * h.meter, { fx:'zap', quick:i < 2 }); } }
  async m_hack(h, t) { this.gain(h, 1); await this.hit(h, t, 1, { fx:'zap' }); if (t.up) { t.s.hacked = 2; await this.v('sign', { u:t, k:'hacked' }); } }
  async m_overload(h) { const n = h.meter; h.meter = 0; for (const f of this.aliveF()) await this.hit(h, f, .3 + .27 * n, { fx:'zap', quick:1 }); }
  async m_fatal(h) { for (const f of this.aliveF()) { await this.hit(h, f, 1.8, { fx:'zap', quick:1 }); if (f.up) { f.s.hacked = 2; if (!f.boss) await this.stun(f); } } this.gain(h, 5); }
  seamed(h) { return 1 + .07 * h.meter; }
  async m_checker(h, t) { await this.hit(h, t, 1, { fx:'burst' }); const x = this.hurt(); if (x) await this.heal(x, x.max * .06 * this.seamed(h), 1); this.gain(h, 1); }
  async m_rerender(h, t) { await this.heal(t, t.max * (.16 + .24 * (1 - t.hp / t.max)) * this.seamed(h)); if (this.has('se2')) await this.armor(t, 14); this.gain(h, 1); }
  async m_reload(h) { const n = h.meter; h.meter = 0; for (const x of this.aliveH()) await this.heal(x, x.max * (.07 + .04 * n), 1); }
  async m_loadall(h) { for (const x of this.aliveH()) { for (const s of ['rad', 'spore', 'tangle', 'mark', 'lock', 'comfy', 'blur']) delete x.s[s]; x.cd = {}; await this.heal(x, x.max * .4, 1); } }
  async m_deadair(h, t) { await this.hit(h, t, 1, { fx:'zap' }); if (t.up) await this.put(t, 'blur'); this.gain(h, 1); }
  async m_savefile(h, t) { await this.heal(t, t.max * .14); t.s.saved = 1; await this.v('sign', { u:t, k:'saved' }); this.gain(h, 1); }
  async m_rewind(h, t) { this.gain(h, -2); await this.heal(t, t.max * .1); if (RAW(t) !== RAW(h)) { RAW(t).acted = false; await this.v('again', { u:t }); } }
  async m_lastsave(h) { for (const x of this.heroes) { if (x === this.worn) continue; if (!x.up) { x.up = true; x.s = {}; x.hp = 1; await this.v('rise', { u:x }); } const n = x.max * .65 - x.hp; if (n > 0) await this.heal(x, n, 1); } this.gain(h, 3); }
  flock(h) { return 1 + .06 * (this.aliveH().length - 1); }
  async m_mosswhip(h, t) { await this.hit(h, t, .95, { fx:'leaf' }); const x = this.hurt(); if (x) await this.heal(x, x.max * (this.has('bb2') ? .15 : .09) * this.flock(h)); }
  async m_mossin(h, t) { await this.hit(h, t, .7, { fx:'leaf' }); if (t.up) { t.s.mossy = 3; await this.v('sign', { u:t, k:'mossy' }); } }
  async m_mossspray(h) { for (const x of this.aliveH()) { await this.heal(x, x.max * .08 * this.flock(h), 1); x.s.mossed = this.has('bb1') ? 4 : 2; } await this.v('refresh', {}); }
  async m_everyone(h) { for (const x of this.aliveH()) await this.heal(x, x.max * .32 * this.flock(h), 1); for (let i = 0; i < 2; i++) for (const f of this.aliveF()) await this.hit(h, f, .75, { fx:'leaf', quick:1 }); }
  async m_paintover(h, t) { for (const s of ['rad', 'spore', 'tangle', 'mark', 'lock', 'comfy', 'blur']) delete t.s[s]; await this.heal(t, t.max * (this.has('pt2') ? .32 : .24)); }
  async m_paintwall(h, t) { await this.armor(t, 30); }
  async m_pdream(h) { this.paint = Math.max(this.paint, this.has('pt1') ? 3 : 2); await this.v('painted', { u:h, n:this.paint }); for (const x of this.aliveH()) await this.heal(x, x.max * .06, 1); }
  async m_masterpiece(h) { this.paint = 5; await this.v('painted', { u:h, n:5 }); for (const x of this.aliveH()) await this.heal(x, x.max * .28, 1); }
  /* ---- World 6 ---- */
  async m_hfang(h, t) { await this.hit(h, t, 1.1, { fx:'claw' }); await this.put(t, 'mark'); this.gain(h, 1); }
  async m_nap(h) { await this.wake(2); this.gain(h, 3); await this.heal(h, h.max * .2); }
  async m_wdream(h, t) { await this.wake(); const n = h.meter; h.meter = 0; for (const s of ['rad', 'spore', 'tangle', 'mark', 'lock', 'comfy']) delete t.s[s]; await this.heal(t, t.max * (.12 + .08 * n)); if (this.has('sp2')) for (const x of this.aliveH()) if (x !== RAW(t)) await this.heal(x, x.max * .06, 1); }
  async m_dropsand(h) { await this.wake(); for (const x of this.aliveH()) await this.heal(x, x.max * .35, 1); for (const f of this.aliveF()) await this.put(f, 'blur'); h.meter = 5; }
  async m_mallet(h, t) { await this.hit(h, t, 1.1 * (this.has('tn1') ? 1.25 : 1), { fx:'bash' }); await this.put(t, 'blur'); }
  async m_anvil(h, t) { await this.hit(h, t, 1.75 * (this.has('tn1') ? 1.25 : 1), { fx:'bash' }); await this.put(t, 'mark'); }
  async m_gag(h, t) { const u = RAW(h), n = u.gag || 0; u.gag = (n + 1) % 4; await this.gags(h, t, n); }
  async gags(h, t, n) {
    if (n === 0) { await this.v('joke', { u:h, t:'Banana peel!' }); for (const f of this.aliveF()) { await this.hit(h, f, .6, { fx:'bash', quick:1 }); await this.put(f, 'blur'); } }
    else if (n === 1) { await this.v('joke', { u:h, t:'Round black bomb!' }); for (const f of this.aliveF()) await this.hit(h, f, 1.05, { fx:'burst', quick:1 }); }
    else if (n === 2) { await this.v('joke', { u:t, t:'Runs into a painted tunnel' }); await this.hit(h, t, 1, { fx:'bash' }); await this.stun(t); }
    else { await this.v('joke', { u:t, t:'Squashed like an accordion' }); await this.hit(h, t, 2.2, { fx:'bash' }); }
  }
  async m_cartoon(h) { for (const f of this.aliveF()) { await this.hit(h, f, 2.6, { fx:'burst', quick:1 }); await this.put(f, 'mark'); await this.stun(f); } }
  async m_rslam(h, t) { await this.hit(h, t, 1.15, { fx:'bash' }); h.s.dare = 1; await this.v('sign', { u:h, k:'dare' }); }
  async m_pushl(h, t) { this.gain(h, 1); t.s.push = 1; await this.v('sign', { u:t, k:'push' }); if (!this.has('lm1')) await this.lose(t, Math.min(t.hp - 1, t.max * .06), 'curse'); }
  async m_mixg(h, t) { for (const x of new Set([RAW(h), RAW(t)])) { await this.heal(x, x.max * (this.has('lm2') ? .26 : .16), 1); await this.armor(x, 14); } }
  async m_nolimits(h) { for (const f of this.aliveF()) await this.hit(h, f, 2, { fx:'bash', quick:1 }); h.meter = 5; for (const x of this.aliveH()) { x.s.push = 1; await this.v('sign', { u:x, k:'push' }); } }
  async m_qstrike(h, t) { for (let i = 0; i < 2; i++) if (t.up) await this.hit(h, t, .68, { fx:'claw', quick:1 }); }
  async m_hblow(h, t) { await this.hit(h, t, 1.6, { fx:'bash' }); if (t.up && !t.boss && t.hp < t.max * .25) { await this.v('joke', { u:t, t:'One was enough' }); t.hp = 0; await this.fall(t); } }
  async m_leap(h) { h.s.still = 1; RAW(h).air = 1; await this.v('sign', { u:h, k:'still' }); }
  async m_program(h) { for (let i = 0; i < 8; i++) { const l = this.aliveF(); if (l.length) await this.hit(h, l.sort((a, b) => a.hp - b.hp)[0], .85, { fx:'claw', quick:1 }); } }
  async m_lcover(h) { h.s.dare = 1; RAW(h).cover = this.round; await this.v('sign', { u:h, k:'dare' }); }
  async m_maul(h, t) { const d = await this.hit(h, t, 1.1, { fx:'claw' }); this.gain(h, 1); if (h.s.mask) await this.heal(h, d * .5); }
  async unmask(h) { h.s.mask = 1; await this.v('mask', { u:h, on:1 }); }
  async m_maskoff(h) { await this.unmask(h); for (const f of this.aliveF()) await this.hit(h, f, .7, { fx:'claw', quick:1 }); }
  async m_ragefull(h) { await this.unmask(h); h.meter = 6; for (const f of this.aliveF()) await this.hit(h, f, 1.8, { fx:'claw', quick:1 }); }
  async m_cardiac(h, t) { const n = h.meter; h.meter = 0; await this.hit(h, t, .7 + .65 * n, { fx:'claw' }); }
  async m_twohearts(h) { h.meter = 5; for (const x of this.aliveH()) await this.heal(x, x.max * .3, 1); }
  async m_ccut(h, t) { await this.hit(h, t, 1.55, { fx:'slash' }); }
  async m_comeon(h) { this.gain(h, 2); h.s.dare = 1; await this.v('sign', { u:h, k:'dare' }); }
  async m_hardcancel(h, t) { await this.stun(t); }
  async m_totalcancel(h) { h.meter = 6; for (const f of this.aliveF()) { await this.hit(h, f, 1.2, { fx:'slash', quick:1 }); await this.stun(f); } for (const x of this.aliveH()) for (const s of ['rad', 'spore', 'tangle', 'mark', 'lock']) delete x.s[s]; }
  async bounce(h, t, n, p) { for (let i = 0; i < n; i++) { const l = this.aliveF(); if (!l.length) break; if (!t || !t.up || i) { const o = l.filter(x => x !== t); t = o.length ? this.pick(o) : l[0]; } await this.hit(h, t, p, { fx:'shield', quick:1 }); } }
  async m_throw(h, t) { await this.bounce(h, t, this.has('w2') ? 5 : 3, .56); }
  async m_sbash(h, t) { await this.hit(h, t, 1.6, { fx:'bash' }); await this.put(h, 'brace'); }
  async m_curse(h) { this.gain(h, 1); await this.lose(h, Math.min(h.hp - 1, h.max * (this.has('w1') ? .06 : .12)), 'curse'); }
  async m_doom(h) { await this.bounce(h, null, 7, 1); }
  async m_cslash(h, t) { await this.hit(h, t, 1.05, { fx:'slash' }); this.gain(h, 1); }
  async m_through(h) { const p = .5 + .1 * h.meter; for (const f of this.aliveF()) await this.hit(h, f, p, { fx:'slash', quick:1 }); this.gain(h, 1); }
  async m_race(h, t) { await this.hit(h, t, 1.6, { fx:'slash' }); this.gain(h, 2); }
  async m_photo(h) { for (const f of this.aliveF()) await this.hit(h, f, 2.6, { fx:'slash', quick:1 }); h.meter = 5; }
  sinp(t) { return (t.s.sin || 0) * (this.has('g2') ? 1.4 : 1); }
  async m_sinfist(h, t) { await this.hit(h, t, 1 + .2 * this.sinp(t), { fx:'sin' }); }
  async m_spear(h) { for (const f of this.aliveF()) await this.hit(h, f, .5 + .14 * this.sinp(f), { fx:'sin', quick:1 }); }
  async m_lookat(h, t) { await this.hit(h, t, .6, { fx:'eye' }); if (t.up) { t.s.sin = Math.min(9, (t.s.sin || 0) + 2); await this.put(t, 'blur'); } }
  async m_domain(h) { for (const f of this.aliveF()) { f.s.sin = Math.min(9, (f.s.sin || 0) + 3); await this.hit(h, f, 1 + .24 * this.sinp(f), { fx:'sin', quick:1 }); } }
  async m_rend(h, t) { await this.hit(h, t, 1.1, { fx:'slash' }); this.gain(h, 1); }
  async m_cord(h, t) { const o = this.aliveF().filter(x => x !== t); await this.hit(h, t, .9, { fx:'zap' }); if (o.length) await this.hit(h, this.pick(o), .9, { fx:'zap', quick:1 }); this.gain(h, 1); await this.put(h, 'eye'); }
  async m_surge(h, t) { const n = h.meter; h.meter = 0; const o = this.aliveF().filter(x => x !== t); await this.hit(h, t, .3 + .8 * n, { fx:'zap' }); for (const f of o) await this.hit(h, f, (this.has('u2') ? .24 : .12) * n, { fx:'zap', quick:1 }); }
  async m_blackout(h) { for (const f of this.aliveF()) { await this.hit(h, f, 2, { fx:'zap', quick:1 }); await this.stun(f); } }
  async nat(h, t, p, all, quick) {
    const s = all ? 'Spring Summer Autumn Winter' : this.season(), l = this.aliveF(), i = l.indexOf(t), next = l[i + 1] || l[i - 1];
    const d = await this.hit(h, t, p * (s.includes('Summer') ? 1.4 : 1), { fx:'leaf', quick }); if (s.includes('Winter') && t.up) await this.put(t, 'blur');
    if (s.includes('Autumn') && next && !quick) await this.hit(h, next, p * .5, { fx:'leaf', quick:1 }); if (s.includes('Spring') || this.has('d2')) await this.heal(h, d * (s.includes('Spring') ? .5 : .15), 1);
  }
  async m_knife(h, t) { await this.nat(h, t, 1.25); }
  async m_nature(h) { for (const f of this.aliveF()) await this.nat(h, f, .75, false, 1); }
  async m_outseason(h, t) { await this.nat(h, t, 1.3, true); }
  async m_year(h) { for (const f of this.aliveF()) await this.nat(h, f, 1.8, true, 1); }
  async m_sburst(h, t) { await this.hit(h, t, 1.35, { fx:'sound' }); }
  async m_echo(h, t) { const d = this.best * (this.has('o1') ? 1.2 : .9), l = this.aliveF(), i = l.indexOf(t), o = this.has('o2') && (l[i + 1] || l[i - 1]); await this.hit(h, t, d / h.atk, { fx:'sound', flat:1 }); if (o) await this.hit(h, o, d / h.atk / 2, { fx:'sound', flat:1, quick:1 }); }
  async m_silence(h, t) { await this.hit(h, t, .6, { fx:'sound' }); await this.stun(t); }
  async m_volume(h) { for (const f of this.aliveF()) { await this.hit(h, f, 2.6, { fx:'sound', quick:1 }); await this.put(f, 'mark'); } }
  async funny(h) {
    const l = this.aliveF(); if (!l.length) return; const t = this.pick(l), o = this.pick(l.filter(x => x !== t)) || t, k = Math.floor(this.rnd() * 5);
    if (k === 0) { await this.v('joke', { u:t, t:'A pie, from nowhere' }); await this.hit(h, t, 1.7, { fx:'burst' }); }
    else if (k === 1) { await this.v('joke', { u:t, t:'Slips on a banana' }); await this.hit(h, t, .9, { fx:'bash' }); await this.stun(t); }
    else if (k === 2) { await this.v('joke', { u:t, t:'They bump heads' }); await this.hit(h, t, 1.1, { fx:'bash', quick:1 }); await this.hit(h, o, 1.1, { fx:'bash' }); }
    else if (k === 3) { await this.v('joke', { u:t, t:'A piano falls down' }); await this.hit(h, t, 2.5, { fx:'bash' }); }
    else { await this.v('joke', { u:t, t:'It has to laugh too' }); await this.hit(h, t, .8, { fx:'burst' }); await this.put(t, 'blur'); for (const x of this.aliveH()) await this.heal(x, x.max * .07, 1); }
  }
  roll(a, b) { return this.has('p2') ? b - (b - a) * .2 * this.rnd() : a + (b - a) * this.rnd(); }
  async m_joke(h) { await this.funny(h); if (this.has('p1')) await this.funny(h); }
  async m_goodone(h, t) { await this.heal(t, t.max * this.roll(.12, .32)); }
  async m_laugh(h) { for (const x of this.aliveH()) await this.heal(x, x.max * this.roll(.08, .2), 1); }
  async m_bigone(h) { for (let i = 0; i < 5; i++) await this.funny(h); for (const x of this.aliveH()) await this.heal(x, x.max * .2, 1); }
  hurt(not) { return this.aliveH().filter(x => x !== not).sort((a, b) => a.hp / a.max - b.hp / b.max)[0]; }
  async m_plash(h, t) { const d = await this.hit(h, t, .95, { fx:'claw' }), x = this.hurt(); if (x) await this.heal(x, d); }
  async m_hlight(h, t) { for (const s of ['rad', 'spore', 'tangle', 'mark']) delete t.s[s]; await this.heal(t, t.max * .26); const o = this.has('l2') && this.hurt(t); if (o) await this.heal(o, o.max * .12); }
  async m_takeover(h, t) { if (this.has('l1')) h.cd.takeover = 2; if (t.boss) return this.put(t, 'blur'); t.s.taken = 1; await this.v('sign', { u:t, k:'taken' }); }
  async m_choirup(h) { for (const x of this.heroes) if (!x.up) { x.up = true; x.acted = true; x.s = {}; x.hp = Math.round(x.max * .5); await this.v('rise', { u:x }); } else await this.heal(x, x.max * .3, 1); }
  async m_click(h, t) { await this.heal(t, t.max * .32); if (this.has('q1')) await this.armor(t, 12); }
  async m_still(h, t) { t.s.still = 1; await this.v('sign', { u:t, k:'still' }); }
  async m_shriek(h) { const p = .8 * (this.wild(h) ? 3 : 1) * (this.has('q2') ? 1.5 : 1); for (const f of this.aliveF()) await this.hit(h, f, p, { fx:'sound', quick:1 }); }
  async m_fullecho(h) { for (const x of this.aliveH()) { x.s.still = 1; await this.heal(x, x.max * .2, 1); await this.v('sign', { u:x, k:'still' }); } }

  async m_lash(h, t) { await this.hit(h, t, 1, { fx:'bite' }); if (this.latch(t)) await this.v('sign', { u:t, k:'snake' }); }
  async m_fang(h, t) {
    const out = this.aliveF().reduce((n, f) => n + (f.s.snake || 0), 0); for (const f of this.aliveF()) this.unlatch(f);
    await this.hit(h, t, .8 + .55 * out * (this.has('s1') ? 1.4 : 1), { fx:'bite' }); if (this.has('s4') && this.latch(t)) await this.v('sign', { u:t, k:'snake' });
  }
  async m_swarm(h) { for (const f of this.aliveF()) { await this.hit(h, f, .7, { fx:'bite', quick:1 }); if (this.latch(f)) await this.v('sign', { u:f, k:'snake' }); } }
  async m_feast(h) { for (const f of this.aliveF()) { await this.hit(h, f, 2.7, { fx:'bite', quick:1 }); if (this.latch(f)) await this.v('sign', { u:f, k:'snake' }); } }
  async armor(u, n) { if (!u.up) return; u.s.armor = Math.min(80, Math.round((u.s.armor || 0) + n * this.up * (this.has('n1') ? 1.4 : 1))); await this.v('sign', { u, k:'armor' }); }
  async m_claws(h, t) { await this.hit(h, t, 1.05, { fx:'claw' }); await this.armor(h, 20); }
  async m_constrict(h, t) {
    const l = this.aliveF(), i = l.indexOf(t), o = this.has('n4') && (l[i + 1] || l[i - 1]);
    for (const f of [t, o]) if (f) { await this.hit(h, f, f === t ? .8 : .4, { fx:'claw' }); if (f.up) { f.s.grip = 1; await this.v('sign', { u:f, k:'grip' }); } }
  }
  async m_skin() { for (const x of this.aliveH()) await this.armor(x, 24); }
  async m_shell() { for (const x of this.aliveH()) { await this.heal(x, x.max * .2, 1); await this.armor(x, 45); } }
  async m_hole(h) {
    h.s.pull = 1; const line = this.biteLine();
    for (const f of this.aliveF()) {
      if (!f.boss && f.hp <= f.max * line) { await this.v('eat', { u:h, t:f }); f.hp = 0; await this.fall(f, 'eaten'); await this.heal(h, h.max * .12); }
      else await this.hit(h, f, 2.6, { fx:'void', quick:1 });
    }
  }
  async m_meltdown(h) { for (const f of this.aliveF()) { await this.hit(h, f, 3, { fx:'rad', quick:1 }); await this.put(f, 'rad', 3); } h.meter = 100; }
  async m_thousand(h) { for (const x of this.aliveH()) { await this.heal(x, x.max * .35, 1); await this.put(x, 'eye'); } for (const f of this.aliveF()) await this.put(f, 'mark', this.has('e3') ? 2 : 1); }
  async m_hands(h) { await this.demons(h, 9, .85); h.meter = this.has('b4') ? 9 : 8; }

  /* ---------- damage and healing ---------- */
  async hit(a, t, p, o = {}) {
    a = RAW(a); t = RAW(t); if (!t || !t.up) return 0;
    let d = (a.side === 'foe' ? this.power(a, { hit:p, fx:o.fx }) : a.atk * p * (o.flat ? 1 : (this.boost || 1) * this.might(a))) * (.94 + this.rnd() * .12);
    if (t.s.eye && a.side === 'foe') {
      delete t.s.eye; await this.v('miss', { u:t, a });
      const e = this.hero('eyianix'); if (this.has('e2') && e && e.up && a.up) { this.boost = 1; await this.hit(e, a, .8, { fx:'eye', quick:1 }); }
      return 0;
    }
    if (a.side === 'foe' && t.side === 'hero') {
      if (this.hero('wugang') && a.up) a.s.sin = Math.min(9, (a.s.sin || 0) + 1);
      if (t.s.still) { await this.v('safe', { u:t }); return 0; }
      if (this.has('g:ball') && this.rnd() < .15) { await this.v('safe', { u:t, ball:1 }); return 0; }
      d *= (1 - (o.quick ? .09 * this.lv('t:brolly') : .08 * this.lv('t:helmet'))) * (this.has('g:stand') ? Math.pow(.85, this.heroes.filter(x => !x.up).length) : 1);
      if (this.paint > 0) { this.paint--; await this.v('safe', { u:t, paint:1 }); return 0; }
      if (this.is(t, 'goodbye') && this.rnd() < (t.s.fade || this.has('gb1') ? .5 : .33)) { await this.v('safe', { u:t, forgot:1 }); return 0; }
      const ang = this.hero('weepingangel'); if (t.s.veil && ang && ang.up && RAW(ang) !== t && !o.veiled) { delete t.s.veil; this.gain(ang, 1); const w = await this.hit(a, ang, p * (this.has('wa1') ? .5 : .8), { ...o, veiled:1 }); if (a.up) await this.hit(ang, a, w * .7 / ang.atk, { fx:'eye', quick:1, flat:1 }); return 0; }
      const cas = this.is(t, 'caspic') && this.hero('caspic');
      if (cas && cas.meter > 0) { cas.meter--; await this.v('safe', { u:t, cancel:1 }); if (this.has('c2') && a.up) await this.hit(t, a, .9, { fx:'slash', quick:1, flat:1 }); return 0; }
      if (this.is(t, 'tulu') && o.fx === 'zap') { d *= .5; this.gain(this.hero('tulu'), 1); } if (t.s.thin) d *= .5; if (this.is(t, 'glitch')) d *= 1 - .06 * this.hero('glitch').meter; if (this.is(t, 'vor')) d *= 1 - .05 * this.hero('vor').meter; if (this.is(t, 'limit')) d *= 1 - .05 * this.hero('limit').meter; if (RAW(t).cover === this.round) d *= this.is(t, 'lycion') ? .65 : .75; if (this.is(t, 'xainbow')) d *= 1 - .05 * this.hero('xainbow').meter; if (this.is(t, 'eyeofsin')) d *= 1 - .04 * this.hero('eyeofsin').meter; if (this.is(t, 'envival')) d *= 1 - .05 * this.hero('envival').meter;
      if ((t.s.parry || this.is(t, 'parda') && this.rnd() < (this.has('pa1') ? .3 : .1)) && !o.veiled) { if (t.s.parry && --t.s.parry <= 0) delete t.s.parry; const pd = this.hero('parda'); this.gain(pd, 1); await this.v('safe', { u:t, par:1 }); if (a.up) await this.lose(a, Math.min(d * .5, (pd ? pd.atk : 16) * 2.2) * (this.has('pa2') ? 1.6 : 1), 'mirror'); return 0; }
      if (this.is(t, 'void') && this.rnd() < (this.has('vd1') ? .4 : .25)) { await this.v('safe', { u:t, hole:1 }); return 0; }
      if (t.s.double && !t.dodged && !o.quick) { t.dodged = 1; await this.v('safe', { u:t, dbl:1 }); return 0; }
    }
    if (this.run.mirror && a.side === 'hero' && FOES[t.key]?.alt) d *= (this.is(a, FOES[t.key].alt) ? 1.6 : .8) * (1 + .15 * (this.round - 1));
    const ty = o.echoed ? 1 : o.fx?.startsWith('demon') ? typeHit('bearer', t.key) : typeHit(a.key, t.key); d *= ty > 1 && a.side === 'hero' && this.build === 'kind' ? 1.55 : ty; let lucky = 0;
    if (a.side === 'hero' && !o.flat) { const s = 1 + (a.max > 1 ? this.sum(a) : 0); d *= (s + (t.boss ? .09 * this.lv('t:hunter') : .12 * this.lv('t:broom')) + (ty > 1 ? .12 * this.lv('t:chart') : 0)) / s; if (this.lv('t:coin') && this.rnd() < .08 * this.lv('t:coin')) { d *= 2; lucky = 1; } }
    const chained = a.side === 'hero' && t.s.link ? this.aliveF().filter(f => f !== t && f.s.link) : []; if (a.side === 'hero' && t.s.link && !chained.length) d *= 1.2;
    if (a.side === 'foe') { if (this.is(t, 'iris')) d *= 1 - .07 * this.hero('iris').meter; if (this.is(t, 'anhero')) d *= 1 - (this.has('sk1') ? .06 : .04) * this.hero('anhero').meter; }
    if (this.is(a, 'ano') && a.side === 'hero' && typesOf(t.key).includes('Machine')) d *= 1.6;
    if (t.s.smile && a.side === 'hero') { d *= 1.5; delete t.s.smile; await this.v('unsmile', { u:t }); }
    if (a.side === 'hero' && t.s.hacked && this.is(a, 'smileywires')) d *= 1.25; if (a.side === 'hero' && t.s.sewn && this.aliveF().length < 2) d *= 1.25;
    if (a.side === 'hero' && t.s.soak) d *= 1 + .05 * t.s.soak;
    const marked = !!t.s.mark; if (marked) { d *= 1.5; if (--t.s.mark <= 0) delete t.s.mark; }
    if (a.side === 'hero') a.woke = true;
    if (t.s.guard && !o.cut) d *= .5; if (t.s.brace) { d *= .5; delete t.s.brace; } if (o.swallow) d *= .5;
    const heart = this.hero('stitchheart'), share = a.side === 'foe' && t.s.tie && heart && heart.up && RAW(heart) !== t; if (share) d *= .5;
    d = Math.max(1, Math.round(d)); let block = 0;
    if (t.s.armor) { block = Math.min(t.s.armor, d); d -= block; t.s.armor -= block; if (t.s.armor <= 0) delete t.s.armor; }
    const real = Math.min(d, t.hp - (t.side === 'hero' && this.run.god ? 1 : 0)); t.hp -= real;
    if (t.side === 'hero') this.fill(3);
    let broke = false;
    if (t.plan && t.plan.need && !t.plan.broken && a.side === 'hero') { t.plan.got += d * (o.cut ? 2 : 1) * (1 + .25 * this.lv('t:whistle')); broke = t.plan.got >= t.plan.need; if (broke) t.plan.broken = true; }
    if (a.side === 'hero') { t.bitten = this.round; this.count(a, 'dmg', d); this.count(a, 'one', d, 1); if (broke) this.count(a, 'broke'); if (t.hp <= 0) this.count(a, 'kills'); } else this.count(t, 'taken', real);
    await this.v('hit', { a, t, d, ty, block, marked, broke, lucky, ...o });
    if (a.side === 'hero' && a.id !== 'pet' && real > 0 && this.lv('t:straw') && a.up && a.max > 1) { const n = Math.min(a.max - a.hp, Math.round(real * .04 * this.lv('t:straw'))); if (n > 0) a.hp += n; }
    if (a.side === 'foe' && real > 0 && a.up && this.lv('t:glass')) await this.lose(a, real * .15 * this.lv('t:glass'), 'mirror');
    if (a.side === 'hero' && !t.boss && t.side === 'foe' && t.hp > 0 && t.hp < t.max * .15 && this.has('g:axe')) t.hp = 0;
    if (a.side === 'hero' && !o.flat && !this.is(a, 'soundemon')) this.best = Math.max(this.best, d);
    if (real > 0 && a.side === 'hero' && t.side === 'foe' && t.s.sewn && !o.sewn) for (const f of this.aliveF()) if (f !== t && f.s.sewn) await this.lose(f, Math.min(d, t.max) * (this.has('dv1') ? .6 : .4), 'tie');
    if (real > 0 && !o.linked) for (const f of chained) if (f.up) await this.lose(f, Math.min(d, t.max) * (this.has('ne1') ? .45 : .3), 'tie');
    if (real > 0 && a.side === 'hero' && t.s.trail && !o.quick && a.up && a.max > 1 && a.id !== 'pet') await this.heal(a, a.max * (this.has('dh1') ? .08 : .05), 1);
    if (real > 0 && a.side === 'foe') { if (this.is(t, 'kasugu')) this.gain(this.hero('kasugu'), 1); const sk = this.hero('anhero'); if (sk && sk.up) this.gain(sk, 1); }
    if (real > 0 && a.side === 'foe' && this.is(t, 'devic')) this.gain(this.hero('devic'), 1);
    if (real > 0 && a.side === 'foe' && a.s.mossy && a.up) { if (t.hp > 0) await this.heal(t, t.max * .09, 1); await this.lose(a, a.max * (a.boss ? .02 : .07), 'spore'); }
    if (real > 0 && a.side === 'foe' && this.is(t, 'weepingangel')) this.gain(this.hero('weepingangel'), 1);
    if (real > 0 && a.side === 'foe' && this.is(t, 'glitch')) { this.gain(this.hero('glitch'), 1); this.saved += real * 1.6; }
    if (real > 0 && t.side === 'hero' && this.is(t, 'dollion')) for (const f of this.aliveF()) if (f.s.doll) await this.lose(f, real * (t.s.thin ? 2 : 1) * (this.has('dl2') ? 1 : .6), 'doll');
    if (real > 0 && this.is(t, 'claire')) this.gain(this.hero('claire'), 2);
    if (real > 0 && a.side === 'foe' && this.is(t, 'xainbow')) { this.gain(this.hero('xainbow'), 1); if (this.hero('rainbowripper')?.up) this.gain(this.hero('rainbowripper'), 1); }
    if (real > 0 && a.side === 'foe' && t.s.flip && a.up) await this.lose(a, real * t.s.flip, 'mirror');
    if (real > 0 && a.side === 'foe' && this.is(t, 'lycion')) { this.gain(this.hero('lycion'), 1); if (t.s.mask && t.hp > 0 && a.up) await this.lose(a, t.atk * (this.has('ly2') ? 1.4 : .7), 'mirror'); }
    const vor = this.hero('vor'); if (vor && vor.up && real >= t.max * (this.has('v1') ? .05 : .16)) this.gain(vor, 1);
    if (share) { this.gain(heart, 1); await this.lose(heart, d * (this.has('h1') ? .35 : .58), 'tie'); }
    if (broke && t.hp > 0) { await this.v('broke', { u:t }); if (t.key === 'voidgirl') await this.tantrum(t); }
    if (block && this.has('n2') && a.side === 'foe' && a.up) await this.lose(a, block * .5, 'mirror');
    if (t.s.mirror && a.side === 'hero' && !o.cut && !o.flat && !o.fx?.startsWith('demon')) { const back = Math.max(1, Math.round(d * .3)); await this.lose(a, Math.min(back, a.hp - 1), 'mirror'); }
    if (t.hp <= 0) await this.fall(t); else await this.halfway(t);
    const sn = this.hero('snavo');
    if (a.side === 'hero' && !o.flat && a !== RAW(sn) && sn && sn.up && t.up && t.s.snake && !this.bit.has(t.id)) {
      this.bit.add(t.id); const w = await this.hit(sn, t, .32 * t.s.snake * (this.has('s1') ? 1.4 : 1) * (sn.hp < sn.max * .4 ? 2 : 1), { fx:'bite', quick:1, flat:1 });
      if (this.has('s2')) await this.heal(sn, w * .4, 1);
    }
    return real + (a.side === 'foe' ? block : 0);
  }
  /* the author: when you break one of her attacks, Void gets so angry that she kills everything that she called herself */
  async tantrum(u) { const l = this.aliveF().filter(f => f !== u); if (!l.length) return; await this.v('tantrum', { u }); for (const f of l) if (f.up) { f.hp = 0; await this.fall(f, 'eaten'); } }
  async lose(u, d, why) { u = RAW(u); if (!u.up || d < 1) return; d = Math.min(Math.round(d), u.hp - (u.side === 'hero' && this.run.god ? 1 : 0)); u.hp -= d; await this.v('lose', { u, d, why }); if (u.hp <= 0) await this.fall(u); else await this.halfway(u); }
  /* World 4: they are only people. They give up. A boss gives up when it has no health left, and then everybody stops. */
  async giveUp(u) {
    u.hp = Math.max(1, u.boss ? Math.round(u.max * .05) : Math.min(u.hp, Math.round(u.max * .33))); if (u.hp < 1) u.hp = 1; this.unlatch(u); u.s = { calm:1 }; u.plan = { m:{ n:'Gave up', wait:1 }, need:0, got:0, hold:1 }; this.run.kind = (this.run.kind || 0) + 1; await this.v('calm', { u }); this.spoils(u);
    if (u.boss) for (const f of this.aliveF()) if (FOES[f.key].soft) await this.giveUp(f); else { f.up = false; await this.v('fall', { u:f, how:'left' }); } await this.part();
  }
  /* what your entities get when an enemy is out of the fight */
  spoils(u) { const g = this.hero('gutter'); if (g && g.up) this.gain(g, 1); const mm = this.hero('mothermushroom'); if (mm && mm.up) this.gain(mm, 1); const rr = this.hero('rainbowripper'); if (rr && rr.up) this.gain(rr, 1); const b = this.hero('bearer'); if (b && b.up && this.has('b3')) this.gain(b, 2); this.fill(5); }
  async halfway(u) {
    if (u.side === 'foe' && u.up && FOES[u.key].soft && !u.boss && !u.s.calm && u.hp <= u.max * .33) return this.giveUp(u);
    const h = u.side === 'foe' && FOES[u.key].half; if (!h || u.second || u.hp > u.max / 2) return;
    u.second = true; u.moves = h.moves; u.step = 0; u.plan = { m:{ n:h.wait || 'Losing his temper', wait:1 }, need:0, hold:1 };
    const sk = u.s.snake; u.s = sk ? { snake:sk } : {}; if (u.key === 'mother') u.hp = Math.max(1, Math.round(u.hp - u.max * Math.min(24, this.run.saved || 0) / 100)); if (u.key === 'thehost') u.hp = Math.max(1, Math.round(u.hp - u.max * Math.min(20, this.run.kind || 0) / 100));   /* everybody you saved in World 9 pulls at her threads */
    await this.v('half', { u, say:h.say });
  }
  async heal(u, n, quick) { u = RAW(u); if (!u.up) return; if (this.mine && u.side === 'hero' && this.actor) { if (this.is(this.actor, 'serpentine') && this.foes.some(f => f.up && f.key === 'openeye') && this.rnd() < .2) { const o = this.aliveH().filter(x => x !== u); if (o.length) { u = this.pick(o); await this.v('misfire', { u }); } } else if (this.is(u, 'serpentine') && RAW(this.actor) !== u && this.dz) await this.wake(1); this.count(this.actor, 'healed', Math.round(Math.min(n, u.max - u.hp))); } if (this.half) n *= this.half; if (u.side === 'hero') n *= this.up; if (u.side === 'hero' && this.build === 'hospital') n *= 1.25; if (u.side === 'hero' && this.foes.some(f => f.up && f.key === 'thetongue')) n *= .75; if (this.order === 'form') n *= .5; if (u.side === 'hero') n *= 1 + .06 * (this.run.care || 0); const d = Math.min(Math.round(n), u.max - u.hp); u.hp += Math.max(0, d); if (u.s.shroom && quick !== 'grow' && this.mine) { if (quick) { if (--u.s.shroom <= 0) delete u.s.shroom; } else delete u.s.shroom; } await this.v('heal', { u, d:Math.max(0, d), quick }); }
  async put(u, k, n = 1) {
    u = RAW(u);
    if (k === 'shroom') return this.grow(u);
    if (!u.up || (k === 'tangle' && u.side === 'hero' && (this.has('t6') || this.is(u, 'tulu')))) return;
    if (k === 'tangle' && this.is(u, 'chaser') && this.hero('chaser').meter) { this.hero('chaser').meter = 0; await this.v('crash', { u }); }
    if (k === 'rad' && this.is(u, 'radiant')) { this.gain(this.hero('radiant'), 15); return this.v('charge', { u }); }
    u.s[k] = k === 'rad' || k === 'spore' ? Math.max(u.s[k] || 0, n, 2) : Math.max(u.s[k] || 0, n); await this.v('sign', { u, k });
  }
  async fall(u, how) {
    u = RAW(u);
    if (!u.up) return; const wasCalm = u.s.calm; if (u.side === 'foe' && FOES[u.key].soft && !wasCalm && how !== 'left') return this.giveUp(u); if (u.side === 'foe' && FOES[u.key].hold) { u.hp = 1; return; } u.hp = 0;
    if (u.regrow) { const tn = this.is(u, 'toon'); u.regrow = false; u.hp = Math.round(u.max * (tn ? this.has('tn2') ? .7 : .3 : this.is(u, 'iris') && !['eyianix', 'mothermushroom'].some(x => this.is(u, x)) ? .3 : this.is(u, 'mothermushroom') && this.has('mm2') ? .8 : .5)); u.s = u.s.mask ? { mask:1 } : {}; return this.v('regrow', { u, toon:tn }); }
    if (u.side === 'hero' && u.s.saved) { u.hp = Math.round(u.max * (this.has('gh2') ? .8 : .45)); u.s = {}; return this.v('regrow', { u, spare:1, saved:1 }); }
    if (u.side === 'foe' && FOES[u.key].last && !u.last) { const L = FOES[u.key].last; u.last = true; u.hp = Math.round(u.max * L.hp); u.s = {}; u.moves = L.moves; u.step = 0; this.foes = this.foes.filter(x => x.up); if (!L.wear) this.allies = true; if (L.nothing) for (const h of this.heroes) h.away = 0; await this.v(L.wear ? 'leaves' : L.nothing ? 'nothing' : 'notover', { u, say:L.say }); for (const h of this.heroes) { h.fake = 0; if (!h.up) { h.up = true; h.s = {}; h.hp = 1; await this.v('rise', { u:h }); } h.s = h.s.mask ? { mask:1 } : {}; await this.heal(h, h.max * .5, 1); } this.breach = 100; if (L.wear) await this.wear(u); u.plan = { m:{ n:L.wear ? 'Is getting used to it' : L.nothing ? 'Looks at you' : 'Is not responding', wait:1 }, need:0, hold:1 }; return this.v('refresh', {}); }
    if (u.side === 'hero' && this.has('g:badge') && !this.badge) { this.badge = 1; u.hp = 1; return this.v('regrow', { u, spare:1 }); }
    if (u.side === 'hero' && this.spare) { this.spare = false; u.hp = Math.round(u.max * .25); u.s = {}; return this.v('regrow', { u, spare:1 }); }
    if (u.side === 'foe') this.unlatch(u); if (this.is(u, 'snavo')) { for (const f of this.foes) this.unlatch(f); } if (this.is(u, 'stitchheart')) for (const x of this.heroes) delete x.s.tie;
    u.up = false; u.s = {}; await this.v('fall', { u, how });
    if (u.side === 'foe' && FOES[u.key].pop && how !== 'eaten' && how !== 'left') { await this.v('burst', { u }); for (const h of this.aliveH()) await this.hit(u, h, FOES[u.key].pop, { fx:'spore', quick:1 }); }
    if (u.side === 'foe' && this.has('g:domino') && how !== 'left') { const n = u.max * .25; for (const f of this.aliveF()) await this.lose(f, Math.min(n, f.boss ? f.max * .06 : n), 'mirror'); }
    if (u.side === 'foe' && wasCalm) this.run.killed = (this.run.killed || 0) + 1, this.run.kind = Math.max(0, (this.run.kind || 0) - 1); else if (u.side === 'foe') { if (FOES[u.key].alt && this.hero('blackbird')?.up) for (const h of this.aliveH()) await this.heal(h, h.max * .05, 1); this.spoils(u); }
    if (u.side === 'hero' || how !== 'left') await this.part();
  }

  /* ---------- the enemies' half of the round ---------- */
  async endTurn() {
    await this.checkEnd(); if (this.over || this.busyEnd) return; this.busyEnd = true;
    await this.v('foeTurn');
    for (const f of [...this.foes]) {
      if (this.over) break; if (!f.up || f.s.calm) continue;
      const p = f.plan; if (!p) continue; if (!p.hold) f.step++;
      if (p.broken) { await this.v('stunned', { u:f }); if (this.hero('sleepy')?.up) { const x = this.hurt(); if (x) await this.heal(x, x.max * .1, 1); } continue; }
      await this.foeMove(f, p); await this.checkEnd();
    }
    if (!this.over) await this.endRound();
    this.busyEnd = false;
    if (!this.over) await this.newRound();
  }
  async foeMove(f, p) {
    const m = p.m; await this.v('foeMove', { u:f, m, t:p.t && this.hero(p.t) });
    if (m.wait) return;
    if (m.heal) { const w = this.aliveF().sort((a, b) => a.hp / a.max - b.hp / b.max)[0]; if (w) await this.heal(w, w.max * m.heal * (w.boss ? .3 : 1)); }
    if (m.self === 'rage') { f.s.rage = 1; await this.v('sign', { u:f, k:'rage' }); }
    if (m.squad) for (const x of this.aliveF()) if (!(m.squad === 'rage' && x === f)) { /* a shield wall raised now protects them during your next turn */ x.s[m.squad === 'guard' ? 'wall' : m.squad] = 1; await this.v('sign', { u:x, k:m.squad }); }
    if (m.call) {
      if (this.aliveF().length < 4) { const n = this.makeFoe(m.call); this.foes = this.foes.filter(x => x.up); this.foes.push(n); this.met.push(m.call); await this.v('call', { u:n }); }
      else { const t = this.pick(this.aliveH()); if (t) await this.strike(f, t, { hit:1, fx:'claw' }); }
    }
    if (m.hit) {
      let l = m.who === 'all' ? this.aliveH() : m.who === 'two' ? [this.hero(p.t), this.pick(this.inSight())] : [this.hero(p.t)];
      if (f.s.taken) { delete f.s.taken; const o = this.aliveF().filter(x => x !== f); await this.v('sign', { u:f, k:'taken' }); if (o.length) { this.boost = 1; const t = this.pick(o); await this.hit({ side:'hero', key:'lovesick', id:f.id, name:f.name, atk:f.atk, s:{}, up:true, hp:1, max:1 }, t, m.hit * 1.4 * (this.has('l1') ? 2 : 1), { fx:m.fx, flat:1 }); } return; }
      const holder = f.s.grip && this.hero('sna'); if (holder && holder.up && m.who !== 'all') l = [holder];
      l = l.map(t => t && t.up ? t : this.pick(this.inSight())).filter(Boolean);
      const dare = m.who !== 'all' && (this.aliveH().find(h => h.s.dare) || this.aliveH().find(h => h.s.lit)); if (dare && !(holder && holder.up)) l = [dare]; const gb = f.s.forgot && this.hero('goodbye'); if (gb && gb.up && m.who !== 'all') l = [gb];
      const puller = this.aliveH().find(h => h.s.pull);
      if (puller) { this.gain(this.hero('fuja') || puller, 1); this.count(puller, 'swallow'); await this.v('swallow', { u:puller, a:f });
        await this.strike(f, puller, { ...m, hit:m.hit * (m.who === 'all' ? 2 : m.who === 'two' ? 1.5 : 1) }, true);
        if (this.has('f4') && f.up) { this.boost = 1; await this.hit(puller, f, 1.1, { fx:'void', quick:1 }); }
      } else for (const t of l) if (t.up) await this.strike(f, t, m, false, l.length > 1);
      if (f.s.fore) { delete f.s.fore; const e = this.hero('eyeofsin'); if (e && e.up && f.up) { this.boost = 1; await this.hit(e, f, .8 * (this.has('eo2') ? 2 : 1), { fx:'eye', quick:1 }); this.gain(e, 1); } }
      delete f.s.rage; delete f.s.blur;
      if (m.die && f.up) { f.hp = 0; await this.fall(f, 'burst'); }
    }
  }
  async strike(f, t, m, swallow, quick) { const d = await this.hit(f, t, m.hit, { fx:m.fx, swallow, quick }); if (d && m.drain && f.up) await this.heal(f, d * m.drain); if (d && t.up && m.put) await this.put(t, m.put, m.put === 'rad' || m.put === 'spore' ? 2 : 1); }

  async endRound() {
    await this.checkEnd(); if (this.over) return;
    /* no fight can go on forever (Caspic alone could cancel everything): from round 30 the alarm hurts your team, more every round */
    if (this.round >= 30) { for (const h of this.aliveH()) await this.lose(h, h.max * .1 * (this.round - 29), 'alarm'); await this.checkEnd(); if (this.over) return; }
    if (this.perk.pet) { const p = FOES[this.perk.pet], l = this.aliveF(); if (l.length) { const m = p.moves.find(x => x.hit) || { hit:1 }; await this.v('pet', {}); await this.hit({ side:'hero', key:this.perk.pet, id:'pet', name:p.name, atk:p.atk * FLOOR_ATK[this.floor] * .8, s:{}, up:true, hp:1, max:1 }, this.pick(l), m.hit, { fx:m.fx, flat:1, quick:1 }); await this.checkEnd(); if (this.over) return; } }
    const ch = this.hero('chaser'); if (ch && ch.up && ch.meter) { this.boost = 1; for (let i = 0; i < ch.meter; i++) { const l = this.aliveF(); if (l.length) await this.hit(ch, this.pick(l), .32 * (this.has('k2') ? 1.5 : 1), { fx:'slash', quick:1 }); } await this.checkEnd(); if (this.over) return; }
    { const rk = this.hero('renku'); if (rk) for (const f of this.aliveF()) if (f.s.rift) { const n = f.s.rift; delete f.s.rift; this.boost = 1; if (rk.up) await this.hit(rk, f, .32 * n, { fx:'slash', cut:1, quick:1 }); } }
    const r = this.hero('radiant');
    if (r && r.up && r.meter >= this.leakAt()) { await this.v('leak', { u:r }); for (const f of this.aliveF()) await this.lose(f, r.atk * (r.meter >= 90 ? .65 : .45), 'rad'); }
    for (const u of [...this.aliveH(), ...this.aliveF()]) for (const k of ['rad', 'spore']) if (u.up && u.s[k]) { const mus = k === 'spore' && u.side === 'foe' && this.hero('mushroom'); await this.lose(u, u.max * (u.boss ? .02 : .06), k); if (mus && mus.up) { const x = this.hurt(); if (x) await this.heal(x, x.max * (this.has('mu2') ? .09 : .05), 1); } if (u.up && u.s[k] && --u.s[k] <= 0) delete u.s[k]; }
    for (const h of [...this.aliveH()]) { if (h.fake) { await this.betray(h); } if (h.s.mossed) { await this.heal(h, h.max * .06, 1); if (--h.s.mossed <= 0) delete h.s.mossed; } if (h.s.double && --h.s.double <= 0) delete h.s.double; } for (const f of this.aliveF()) for (const k of ['sewn', 'hacked', 'mossy', 'link', 'trail']) if (f.s[k] && --f.s[k] <= 0) delete f.s[k];
    { const s = this.drowsy(); if (s && s.up && !RAW(s).s.armor) { this.dz++; if (this.dz === this.dzMax) await this.v('nod', { u:s }); } }
    if (this.floor >= HIVE && this.floor < NOTHING) { for (const h of this.aliveH()) if (h.s.shroom) await this.heal(h, h.max * .04 * h.s.shroom, 'grow'); const l = this.aliveH().filter(h => !this.is(h, 'mushroom') && !this.is(h, 'mothermushroom')); if (l.length) await this.grow(this.pick(l)); }
    const mom = this.hero('mothermushroom'); if (mom && mom.up && mom.meter) await this.heal(mom, mom.max * .02 * mom.meter, 1); const slp = this.hero('sleepy'); if (slp && slp.up) await this.heal(slp, slp.max * .03, 1);
    { const rf = this.hero('reflux'), nn = this.hero('nanenane'), lv = this.hero('izumi'); if (rf && rf.up) await this.heal(rf, rf.max * (.02 + .01 * rf.meter) * (this.has('rf2') ? 2 : 1), 1); if (nn && nn.up) this.gain(nn, this.has('nn2') ? 2 : 1); if (lv && lv.up && lv.s.lvdead) { for (const h of this.aliveH()) await this.heal(h, h.max * (this.has('lv1') ? .09 : .05), 1); if (--lv.s.lvdead <= 0) { delete lv.s.lvdead; await this.v('sign', { u:lv, k:'lvdead', off:1 }); } } }
    const mar = this.hero('marrowline'); if (mar && mar.up) this.gain(mar, 1); const ser = this.hero('serpentine'); if (ser && ser.up) this.gain(ser, 1);
    for (const h of this.aliveH()) if (h.s.wheel && --h.s.wheel <= 0) delete h.s.wheel;
    if (this.has('g:leak')) { for (const f of this.aliveF()) await this.lose(f, f.max * (f.boss ? .015 : .04), 'spore'); await this.checkEnd(); if (this.over) return; } if (this.lv('t:soup')) for (const h of this.aliveH()) await this.heal(h, h.max * .02 * this.lv('t:soup'), 1);
    const lyc = this.hero('lycion'); if (lyc && lyc.up && lyc.s.mask) { this.gain(lyc, -2); if (lyc.meter <= 0) { delete lyc.s.mask; await this.v('mask', { u:lyc }); } }
    if (this.hero('cloak')) for (const f of this.aliveF()) if (f.s.prime) f.s.prime = Math.min(9, f.s.prime + 1);
    if (this.floor >= HAVEN && this.floor < HAVEN + 5) {
      await this.v('tea', {}); for (const h of this.aliveH()) { await this.heal(h, h.max * .04, 1); if (h.woke) delete h.s.comfy; else { h.s.comfy = (h.s.comfy || 0) + 1; if (h.s.comfy >= 3) { delete h.s.comfy; h.s.lock = 1; await this.v('sleepy', { u:h }); } else await this.v('sign', { u:h, k:'comfy' }); } }
    }
    const sna = this.hero('sna'); if (sna && sna.up && sna.s.armor) { const n = Math.ceil(sna.s.armor / 3); if (sna.hp < sna.max) { sna.s.armor -= n; if (sna.s.armor <= 0) delete sna.s.armor; await this.heal(sna, n); } }
    await this.checkEnd(); if (this.over) return;
    const b = this.hero('bearer');
    if (b && b.up && b.meter >= 9 && !this.has('b4')) {
      await this.v('breakout', { u:b }); b.meter = 0; this.boost = 1;
      for (let i = 0; i < 9; i++) { const t = this.pick([...this.aliveF(), ...this.aliveF(), ...this.aliveH()]); if (t) { if (t.side === 'foe') await this.hit(b, t, .35, { fx:'demon', quick:1, i }); else await this.lose(t, b.atk * .5, 'demon'); } await this.checkEnd(); if (this.over) return; }
    }
  }
  async checkEnd() {
    if (this.over) return;
    if (!this.aliveF().length) { if (this.worn) { const h = this.worn; this.worn = null; h.up = true; h.hp = Math.round(h.max * .5); await this.v('unworn', { u:h }); } this.over = 'win'; } else if (!this.aliveH().length) { const h = this.heroes.find(x => x.away); if (h) { h.away = 0; h.up = true; h.s = {}; h.acted = true; await this.v('remember', { u:h, gone:1 }); return; } this.over = 'lose'; } else return;
    this.run.breach = this.breach; if (this.over === 'win') { const bs = this.met.some(k => FOES[k].boss); for (const h of this.aliveH()) { this.count(h, 'wins'); if (bs) { this.count(h, 'boss'); if (this.floor >= STUDY && this.floor < ECHO) this.count(h, 'cult'); } } }
    if (this.over === 'win') this.run.help = 0; if (this.over === 'win') for (const h of this.heroes) this.run.hp[h.key] = h.hp;
    await this.v('over', { how:this.over });
  }
}
if (typeof module !== 'undefined') module.exports = { Battle };
