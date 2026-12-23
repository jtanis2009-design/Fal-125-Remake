/* Plays the whole remake by itself many times and prints how hard each fight is.  node tools/sim.js [runs] [easy|normal|hard] [good|simple] */
const D = require('../js/data.js'), { Battle } = require('../js/engine.js'), { STEPS } = require('../js/story.js');
const N = +process.argv[2] || 200, diff = process.argv[3] || 'normal', smart = process.argv[4] !== 'simple';
const fights = STEPS.filter(s => s.fight), rnd = Math.random, low = l => [...l].sort((a, b) => a.hp / a.max - b.hp / b.max)[0];
async function play(b) {
  let guard = 0; await b.start();
  while (!b.over && guard++ < 400) {
    const H = k => { const h = b.hero(k); return h && h.up && !h.acted ? h : null; }, ok = (h, m) => h && !b.canUse(h, m), F = b.aliveF();
    const hurt = low(b.aliveH()), focus = F.find(f => f.plan.need && !f.plan.broken) || F.find(f => f.s.mark) || low(F.filter(f => !f.s.mirror).length ? F.filter(f => !f.s.mirror) : F);
    const e = H('eyianix'), f = H('fuja'), r = H('radiant'), br = H('bearer');
    let mv;
    if (!smart) { const h = b.aliveH().find(x => !x.acted), l = D.HEROES[h.key].moves.concat(D.HEROES[h.key].ult).filter(m => ok(h, m)); const m = l[Math.floor(rnd() * l.length)], t = b.targets(m); mv = [h, m, D.MOVES[m].target === 'ally' ? low(t) : t[Math.floor(rnd() * t.length)]]; }
    else {
      const avg = b.aliveH().reduce((s, h) => s + h.hp / h.max, 0) / b.aliveH().length, food = F.find(x => !x.boss && x.hp <= x.max * b.biteLine());
      if (e) mv = ok(e, 'thousand') && avg < .5 ? [e, 'thousand'] : ok(e, 'infused') && avg < .72 ? [e, 'infused'] : hurt.hp / hurt.max < .6 ? [e, 'watchful', hurt] : [e, 'eyebolt', focus];
      else if (r) mv = ok(r, 'meltdown') && F.some(x => x.boss) && avg >= .5 ? [r, 'meltdown'] : ok(r, 'beam') && (r.meter >= 80 || (focus.plan.need && r.meter >= 50)) ? [r, 'beam', focus] : ok(r, 'soak') ? [r, 'soak'] : [r, 'slash', focus];
      else if (br) mv = br.meter >= 7 ? [br, 'legion'] : ok(br, 'stretch') && F.length > 1 ? [br, 'stretch', focus] : [br, 'blade', focus];
      else mv = food && ok(f, 'devour') ? [f, 'devour', food] : ok(f, 'horizon') && f.hp / f.max > .35 ? [f, 'horizon'] : ok(f, 'devour') && f.meter ? [f, 'devour', focus] : [f, 'gnaw', focus];
    }
    if (!await b.act(...mv)) throw Error('bad move ' + mv[1]);
    for (const u of [...b.heroes, ...b.foes]) if (!(u.hp >= 0 && u.hp <= u.max)) throw Error('bad health ' + u.key + ' ' + u.hp);
  }
  if (!b.over) throw Error('never ended'); return b;
}
(async () => {
  const st = fights.map(() => ({ win:0, n:0, rounds:0, hp:0, down:0 })); let clean = 0;
  for (let i = 0; i < N; i++) {
    const run = { pages:[], hp:{}, bonus:{}, breach:0, diff }; let first = true;
    for (let j = 0; j < fights.length; j++) {
      const s = fights[j]; let won = false;
      for (let tries = 0; tries < 12 && !won; tries++) {
        const snap = JSON.parse(JSON.stringify(run)), b = await play(new Battle({ party:s.party || D.ORDER, foes:s.fight, floor:s.floor, run }));
        st[j].n++; st[j].rounds += b.round; won = b.over === 'win';
        if (won) { st[j].win++; st[j].hp += b.heroes.reduce((a, h) => a + h.hp / h.max, 0) / b.heroes.length; st[j].down += b.heroes.filter(h => !h.up).length; }
        else { Object.assign(run, snap); run.hp = {}; first = false; }
      }
      if (!won) { first = false; break; }
      for (const k in run.hp) { const m = Battle.maxHp(k, run); run.hp[k] = Math.min(m, Math.max(run.hp[k], 0) + m * (run.pages.includes('t4') ? .5 : .3)); }
      if (s.floor) { const l = Object.keys(D.PAGES).filter(p => !run.pages.includes(p)); if (l.length) run.pages.push(l[Math.floor(rnd() * l.length)]); }
    }
    if (first) clean++;
  }
  console.log(`${N} runs, ${diff}, ${smart ? 'good' : 'random'} player. Whole story without losing once: ${Math.round(clean / N * 100)}%`);
  fights.forEach((f, j) => { const s = st[j]; console.log(`floor ${f.floor} ${f.fight.join('+').padEnd(34)} win ${String(Math.round(s.win / s.n * 100)).padStart(3)}%  rounds ${(s.rounds / s.n).toFixed(1)}  health left ${Math.round(s.hp / s.win * 100)}%  down ${(s.down / s.win).toFixed(1)}`); });
})().catch(e => { console.error('FAILED', e); process.exit(1); });
