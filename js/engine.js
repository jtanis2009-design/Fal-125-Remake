/* FAL125 REMAKE: the rules of a battle. No drawing in here: it tells the screen what happened with  await this.v(what, info).
   One round: every hero acts once, in any order you like. Then every enemy does what it planned. */
if (typeof module !== 'undefined') Object.assign(globalThis, require('./data.js'));

class Battle {
  /* run = { pages:[], hp:{}, bonus:{}, breach, diff } */
  constructor({ party, foes, floor, run, view, rng }) {
    this.view = view || (() => {}); this.rnd = rng || Math.random; this.run = run; this.floor = floor; this.round = 0; this.over = null; this.uid = 0;
    this.heroes = party.map(k => {
      const h = HEROES[k], max = Battle.maxHp(k, run);
      return { side:'hero', key:k, id:k, name:h.name, max, hp:Math.max(1, Math.min(max, run.hp[k] ?? max)), atk:h.atk, meter:0, cd:{}, s:{}, acted:false, up:true, regrow:k === 'eyianix' };
    });
    const b = this.hero('bearer'); if (b && this.has('b1')) b.meter = 4;
    const r = this.hero('radiant'); if (r) r.meter = 20;
    const sn = this.hero('snavo'); if (sn) sn.meter = 4; if (this.has('n3') && this.hero('sna')) for (const h of this.heroes) h.s.armor = 15; this.spare = this.has('t8');
    this.foes = foes.map(k => this.makeFoe(k));
    if (sn && this.has('s3')) for (let i = 0; i < 2; i++) this.latch(this.foes[i % this.foes.length]);
    this.breach = Math.min(100, (run.breach || 0) + (this.has('t7') ? 25 : 0)); if (run.full) this.breach = 100; this.first = true; this.bit = new Set();
  }
  static maxHp(k, run) { return Math.round(HEROES[k].hp * (run.pages.includes('t1') ? 1.15 : 1)) + (run.bonus[k] || 0); }
  v(what, info) { return this.view(what, info || {}, this); }
  has(p) { return this.run.pages.includes(p); }
  hero(k) { return this.heroes.find(h => h.key === k); }
  aliveH() { return this.heroes.filter(h => h.up); }
  aliveF() { return this.foes.filter(f => f.up); }
  pick(l) { return l[Math.floor(this.rnd() * l.length)]; }
  makeFoe(k) {
    const f = FOES[k], hp = Math.round(f.hp * (f.boss ? BOSS_HP : FLOOR_HP[this.floor]));
    /* same enemies start at different moves, so they do not all do the same thing */
    const same = (this.foes || []).filter(x => x.key === k).length + (this._made = this._made || {}, this._made[k] = (this._made[k] || 0) + 1) - 1;
    return { side:'foe', key:k, id:k + (++this.uid), name:f.name, boss:!!f.boss, max:hp, hp, atk:f.atk * FLOOR_ATK[this.floor] * (f.boss ? BOSS_ATK : 1), s:{}, up:true, step:f.boss || k === 'bomber' ? 0 : same % f.moves.length, moves:f.moves };
  }
  biteLine() { const f = this.hero('fuja'); return f && f.up ? (this.has('f1') ? .42 : .3) + .1 * f.meter : 0; }
  seen() { const e = this.hero('eyianix'); return e ? e.up : !this.floor; }
  leakAt() { return this.has('r1') ? 40 : 60; }

  latch(t) { const h = this.hero('snavo'); if (h && h.meter > 0 && t && t.up) { h.meter--; t.s.snake = (t.s.snake || 0) + 1; return true; } }
  unlatch(f) { const h = this.hero('snavo'); if (h && f.s.snake) h.meter = Math.min(4, h.meter + f.s.snake); delete f.s.snake; }
  /* how hard an enemy move hits, before luck. The paper above its head uses this too. */
  power(f, m) { return f.atk * (m.hit || 0) * DIFF[this.run.diff || 'normal'].dmg * Math.max(.6, 1 - .1 * (this.run.help || 0)) * (this.anger || 1) * (f.s.rage ? 1.35 : 1) * (this.flood && m.fx === 'zap' ? 1.4 : 1) * (f.s.grip ? .5 : 1); }

  /* ---------- a round ---------- */
  async start() { await this.v('begin'); await this.newRound(); }
  async newRound() {
    this.round++; this.first = true;
    for (const h of this.heroes) { h.acted = false; delete h.s.pull; for (const m in h.cd) if (h.cd[m] > 0) h.cd[m]--; }
    this.flood = this.floor >= WET && this.round % 3 === 0;
    if (this.flood) { for (const u of [...this.aliveH(), ...this.aliveF()]) for (const k of ['rad', 'spore', 'tangle', 'mark', 'rage', 'wall']) delete u.s[k]; }
    for (const f of this.aliveF()) { delete f.s.grip; delete f.s.guard; delete f.s.mirror; if (f.s.wall) { delete f.s.wall; f.s.guard = 1; } this.plan(f); }
    this.anger = this.round > 9 ? 1 + .1 * (this.round - 9) : 1;
    await this.v('round', { round:this.round, anger:this.anger });
    for (const h of this.aliveH()) if (h.s.lock) { h.acted = true; delete h.s.lock; await this.v('locked', { u:h }); }
    /* shields and mirrors are up while YOU act */
    for (const f of this.aliveF()) { const m = f.plan.m; if (m.self === 'mirror') f.s.mirror = 1; }
    await this.v('refresh');
    if (this.aliveH().every(h => h.acted)) await this.endTurn();
  }
  plan(f) {
    const m = f.moves[f.step % f.moves.length];
    let t = null;
    if (m.hit && m.who !== 'all') t = m.who === 'weak' ? [...this.aliveH()].sort((a, b) => a.hp / a.max - b.hp / b.max)[0] : this.pick(this.aliveH());
    f.plan = { m, t:t && t.key, need:m.charge ? Math.round(f.max * m.charge) : 0, got:0, broken:false };
  }
  canUse(h, k) {
    const m = MOVES[k];
    if (this.over || !h.up || h.acted) return 'Already moved';
    if (m.ult) return this.breach >= 100 ? '' : 'Breach bar not full';
    if (h.cd[k] > 0) return h.cd[k] === 1 ? 'Ready next round' : 'Ready in ' + h.cd[k] + ' rounds';
    if (m.need && h.meter < m.need) return 'Needs ' + m.need + ' ' + HEROES[h.key].meter;
    return '';
  }
  targets(k) { const t = MOVES[k].target; return t === 'enemy' ? this.aliveF() : t === 'ally' ? this.aliveH() : []; }

  /* ---------- hero moves ---------- */
  async act(h, k, t) {
    if (this.canUse(h, k)) return false;
    const m = MOVES[k]; h.acted = true; this.bit.clear();
    this.boost = (this.first && this.has('t2') ? 1.3 : 1) * (h.s.tangle ? .5 : 1) * (this.has('t5') ? 1.1 : 1); this.first = false;
    const tangled = h.s.tangle; delete h.s.tangle;
    if (m.cd) h.cd[k] = m.cd;
    if (m.ult) { this.breach = 0; await this.v('ult', { u:h, k }); } else this.fill(5);
    await this.v('move', { u:h, k, t, tangled });
    await this['m_' + k](h, t);
    if (this.run.full) this.breach = 100; this.boost = 1; await this.v('moved', { u:h, k });
    await this.checkEnd();
    if (!this.over && this.aliveH().every(x => x.acted)) await this.endTurn();
    return true;
  }
  fill(n) { this.breach = Math.min(100, this.breach + n * (this.has('t3') ? 1.4 : 1)); }
  gain(h, n) { h.meter = Math.max(0, Math.min(HEROES[h.key].max, h.meter + n)); }

  async m_gnaw(h, t) { const d = await this.hit(h, t, 1, { fx:'bite' }); await this.heal(h, d * (this.has('f2') ? 1 : .5)); }
  async m_horizon(h) { h.s.pull = 1; await this.v('sign', { u:h, k:'pull' }); }
  async m_devour(h, t) {
    if (!t.boss && t.hp <= t.max * this.biteLine()) {
      await this.v('eat', { u:h, t }); t.hp = 0; await this.fall(t, 'eaten');
      this.run.bonus[h.key] = (this.run.bonus[h.key] || 0) + 6; h.max += 6; h.meter = 0;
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
  async m_lash(h, t) { await this.hit(h, t, 1, { fx:'bite' }); if (this.latch(t)) await this.v('sign', { u:t, k:'snake' }); }
  async m_fang(h, t) {
    const out = this.aliveF().reduce((n, f) => n + (f.s.snake || 0), 0); for (const f of this.aliveF()) this.unlatch(f);
    await this.hit(h, t, .8 + .55 * out * (this.has('s1') ? 1.4 : 1), { fx:'bite' }); if (this.has('s4') && this.latch(t)) await this.v('sign', { u:t, k:'snake' });
  }
  async m_swarm(h) { for (const f of this.aliveF()) { await this.hit(h, f, .7, { fx:'bite', quick:1 }); if (this.latch(f)) await this.v('sign', { u:f, k:'snake' }); } }
  async m_feast(h) { for (const f of this.aliveF()) { await this.hit(h, f, 2.7, { fx:'bite', quick:1 }); if (this.latch(f)) await this.v('sign', { u:f, k:'snake' }); } }
  async armor(u, n) { if (!u.up) return; u.s.armor = Math.min(80, Math.round((u.s.armor || 0) + n * (this.has('n1') ? 1.4 : 1))); await this.v('sign', { u, k:'armor' }); }
  async m_claws(h, t) { await this.hit(h, t, 1.05, { fx:'claw' }); await this.armor(h, 14); }
  async m_constrict(h, t) {
    const l = this.aliveF(), i = l.indexOf(t), o = this.has('n4') && (l[i + 1] || l[i - 1]);
    for (const f of [t, o]) if (f) { await this.hit(h, f, f === t ? .8 : .4, { fx:'claw' }); if (f.up) { f.s.grip = 1; await this.v('sign', { u:f, k:'grip' }); } }
  }
  async m_skin() { for (const x of this.aliveH()) await this.armor(x, 20); }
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
    if (!t || !t.up) return 0;
    let d = (a.side === 'foe' ? this.power(a, { hit:p, fx:o.fx }) : a.atk * p * (o.flat ? 1 : this.boost || 1)) * (.94 + this.rnd() * .12);
    if (t.s.eye && a.side === 'foe') {
      delete t.s.eye; await this.v('miss', { u:t, a });
      const e = this.hero('eyianix'); if (this.has('e2') && e && e.up && a.up) { this.boost = 1; await this.hit(e, a, .8, { fx:'eye', quick:1 }); }
      return 0;
    }
    const ty = o.fx?.startsWith('demon') ? typeHit('bearer', t.key) : typeHit(a.key, t.key); d *= ty;
    const marked = !!t.s.mark; if (marked) { d *= 1.5; if (--t.s.mark <= 0) delete t.s.mark; }
    if (t.s.guard) d *= .5; if (t.s.brace) { d *= .5; delete t.s.brace; } if (o.swallow) d *= .5;
    d = Math.max(1, Math.round(d)); let block = 0;
    if (t.s.armor) { block = Math.min(t.s.armor, d); d -= block; t.s.armor -= block; if (t.s.armor <= 0) delete t.s.armor; }
    const real = Math.min(d, t.hp - (t.side === 'hero' && this.run.god ? 1 : 0)); t.hp -= real;
    if (t.side === 'hero') this.fill(3);
    let broke = false;
    if (t.plan && t.plan.need && !t.plan.broken && a.side === 'hero') { t.plan.got += d; broke = t.plan.got >= t.plan.need; if (broke) t.plan.broken = true; }
    await this.v('hit', { a, t, d, ty, block, marked, broke, ...o });
    if (broke && t.hp > 0) await this.v('broke', { u:t });
    if (block && this.has('n2') && a.side === 'foe' && a.up) await this.lose(a, block * .5, 'mirror');
    if (t.s.mirror && a.side === 'hero' && !o.flat && !o.fx?.startsWith('demon')) { const back = Math.max(1, Math.round(d * .3)); await this.lose(a, Math.min(back, a.hp - 1), 'mirror'); }
    if (t.hp <= 0) await this.fall(t); else await this.halfway(t);
    const sn = this.hero('snavo');
    if (a.side === 'hero' && !o.flat && a !== sn && sn && sn.up && t.up && t.s.snake && !this.bit.has(t.id)) {
      this.bit.add(t.id); const w = await this.hit(sn, t, .32 * t.s.snake * (this.has('s1') ? 1.4 : 1) * (sn.hp < sn.max * .4 ? 2 : 1), { fx:'bite', quick:1, flat:1 });
      if (this.has('s2')) await this.heal(sn, w * .4, 1);
    }
    return real + (a.side === 'foe' ? block : 0);
  }
  async lose(u, d, why) { if (!u.up || d < 1) return; d = Math.min(Math.round(d), u.hp - (u.side === 'hero' && this.run.god ? 1 : 0)); u.hp -= d; await this.v('lose', { u, d, why }); if (u.hp <= 0) await this.fall(u); else await this.halfway(u); }
  async halfway(u) {
    const h = u.side === 'foe' && FOES[u.key].half; if (!h || u.second || u.hp > u.max / 2) return;
    u.second = true; u.moves = h.moves; u.step = 0; u.plan = { m:{ n:'Losing his temper', wait:1 }, need:0, hold:1 };
    const sk = u.s.snake; u.s = sk ? { snake:sk } : {}; await this.v('half', { u, say:h.say });
  }
  async heal(u, n, quick) { if (!u.up) return; const d = Math.min(Math.round(n), u.max - u.hp); u.hp += Math.max(0, d); await this.v('heal', { u, d:Math.max(0, d), quick }); }
  async put(u, k, n = 1) {
    if (!u.up || (k === 'tangle' && u.side === 'hero' && this.has('t6'))) return;
    if (k === 'rad' && u.key === 'radiant') { this.gain(u, 15); return this.v('charge', { u }); }
    u.s[k] = k === 'rad' || k === 'spore' ? Math.max(u.s[k] || 0, n, 2) : Math.max(u.s[k] || 0, n); await this.v('sign', { u, k });
  }
  async fall(u, how) {
    if (!u.up) return; u.hp = 0;
    if (u.regrow) { u.regrow = false; u.hp = Math.round(u.max * .5); u.s = {}; return this.v('regrow', { u }); }
    if (u.side === 'hero' && this.spare) { this.spare = false; u.hp = Math.round(u.max * .25); u.s = {}; return this.v('regrow', { u, spare:1 }); }
    if (u.side === 'foe') this.unlatch(u); if (u.key === 'snavo') { for (const f of this.foes) this.unlatch(f); }
    u.up = false; u.s = {}; await this.v('fall', { u, how });
    if (u.side === 'foe' && FOES[u.key].pop && how !== 'eaten') { await this.v('burst', { u }); for (const h of this.aliveH()) await this.hit(u, h, FOES[u.key].pop, { fx:'spore', quick:1 }); }
    if (u.side === 'foe') { const b = this.hero('bearer'); if (b && b.up && this.has('b3')) this.gain(b, 2); this.fill(5); }
  }

  /* ---------- the enemies' half of the round ---------- */
  async endTurn() {
    await this.checkEnd(); if (this.over || this.busyEnd) return; this.busyEnd = true;
    await this.v('foeTurn');
    for (const f of [...this.foes]) {
      if (this.over) break; if (!f.up) continue;
      const p = f.plan; if (!p) continue; if (!p.hold) f.step++;
      if (p.broken) { await this.v('stunned', { u:f }); continue; }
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
      if (this.aliveF().length < 4) { const n = this.makeFoe(m.call); this.foes = this.foes.filter(x => x.up); this.foes.push(n); await this.v('call', { u:n }); }
      else { const t = this.pick(this.aliveH()); if (t) await this.strike(f, t, { hit:1, fx:'claw' }); }
    }
    if (m.hit) {
      let l = m.who === 'all' ? this.aliveH() : m.who === 'two' ? [this.hero(p.t), this.pick(this.aliveH())] : [this.hero(p.t)];
      const holder = f.s.grip && this.hero('sna'); if (holder && holder.up && m.who !== 'all') l = [holder];
      l = l.map(t => t && t.up ? t : this.pick(this.aliveH())).filter(Boolean);
      const puller = this.aliveH().find(h => h.s.pull);
      if (puller) { this.gain(puller, 1); await this.v('swallow', { u:puller, a:f });
        await this.strike(f, puller, { ...m, hit:m.hit * (m.who === 'all' ? 2 : m.who === 'two' ? 1.5 : 1) }, true);
        if (this.has('f4') && f.up) { this.boost = 1; await this.hit(puller, f, 1.1, { fx:'void', quick:1 }); }
      } else for (const t of l) if (t.up) await this.strike(f, t, m, false, l.length > 1);
      delete f.s.rage;
      if (m.die && f.up) { f.hp = 0; await this.fall(f, 'burst'); }
    }
  }
  async strike(f, t, m, swallow, quick) { const d = await this.hit(f, t, m.hit, { fx:m.fx, swallow, quick }); if (d && m.drain && f.up) await this.heal(f, d * m.drain); if (d && t.up && m.put) await this.put(t, m.put, m.put === 'rad' || m.put === 'spore' ? 2 : 1); }

  async endRound() {
    await this.checkEnd(); if (this.over) return;
    const r = this.hero('radiant');
    if (r && r.up && r.meter >= this.leakAt()) { await this.v('leak', { u:r }); for (const f of this.aliveF()) await this.lose(f, r.atk * (r.meter >= 90 ? .65 : .45), 'rad'); }
    for (const u of [...this.aliveH(), ...this.aliveF()]) for (const k of ['rad', 'spore']) if (u.up && u.s[k]) { await this.lose(u, u.max * (u.boss ? .02 : .06), k); if (u.up && u.s[k] && --u.s[k] <= 0) delete u.s[k]; }
    const sna = this.hero('sna'); if (sna && sna.up && sna.s.armor) { const n = Math.ceil(sna.s.armor / 4); if (sna.hp < sna.max) { sna.s.armor -= n; if (sna.s.armor <= 0) delete sna.s.armor; await this.heal(sna, n); } }
    await this.checkEnd(); if (this.over) return;
    const b = this.hero('bearer');
    if (b && b.up && b.meter >= 9 && !this.has('b4')) {
      await this.v('breakout', { u:b }); b.meter = 0; this.boost = 1;
      for (let i = 0; i < 9; i++) { const t = this.pick([...this.aliveF(), ...this.aliveF(), ...this.aliveH()]); if (t) { if (t.side === 'foe') await this.hit(b, t, .35, { fx:'demon', quick:1, i }); else await this.lose(t, b.atk * .5, 'demon'); } await this.checkEnd(); if (this.over) return; }
    }
  }
  async checkEnd() {
    if (this.over) return;
    if (!this.aliveF().length) this.over = 'win'; else if (!this.aliveH().length) this.over = 'lose'; else return;
    this.run.breach = this.breach; if (this.over === 'win') this.run.help = 0; if (this.over === 'win') for (const h of this.heroes) this.run.hp[h.key] = h.hp;
    await this.v('over', { how:this.over });
  }
}
if (typeof module !== 'undefined') module.exports = { Battle };
