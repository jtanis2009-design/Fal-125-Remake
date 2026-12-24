/* Plays the whole remake by itself many times and prints how hard each fight is.  node tools/sim.js [runs] [easy|normal|hard] [good|simple|human] [first floor] [team] */
const D = require('../js/data.js'), { Battle } = require('../js/engine.js'), { STEPS } = require('../js/story.js');
const N = +process.argv[2] || 200, diff = process.argv[3] || 'normal', kind = process.argv[4] || 'good';
const only = +process.argv[5] || 0, TEAM = process.argv[6] && process.argv[6].split(','), PERK = JSON.parse(process.argv[7] || '{}'); for (const k of TEAM || []) { const p = require('../js/perks.js').fxParts(k); if (p) require('../js/perks.js').makeFusion(...p); }   /* 5: start at this floor, 6: team, like fuja,sna,snavo,eyianix */
const { MAPS } = require('../js/maps.js'), { offerPages, takePage } = require('../js/pages.js');
const fights = STEPS.filter(s => (s.fight || s.fork) && s.floor >= only).flatMap(s => s.floor && s.fight && !s.boss ? [s, { floor:s.floor, fight:MAPS[s.floor].rooms.b.foe.fight }] : [s]), rnd = Math.random, low = l => [...l].sort((a, b) => a.hp / a.max - b.hp / b.max)[0];
async function play(b) {
  let guard = 0; await b.start();
  while (!b.over && guard++ < 400) {
    { const f = b.heroes.find(h => h.fake && h.up); if (f && b.canAsk() && b.saw !== b.round && kind !== 'simple') { b.saw = b.round; if (kind === 'good' || rnd() < .6) await b.accuse(f); else if (rnd() < .25) await b.accuse(b.aliveH()[0]); if (b.over) break; } }   /* World 8: finds the copy, not always */
    if (b.canRemember() && b.mt !== b.round && kind !== 'simple') { b.mt = b.round; if (rnd() < (kind === 'good' ? 1 : .75)) await b.remember(); }   /* World 10 */
    if (b.floor >= D.HIVE && kind !== 'simple') { const c = b.aliveF().filter(f => b.canCut(f)).sort((x, y) => y.hp - x.hp)[0]; if (c && b.breach < 95 && rnd() < (kind === 'good' ? 1 : .5)) { await b.cut(c); if (b.over) break; } }
    const H = k => { const h = b.hero(k); return h && h.up && !h.acted ? h : null; }, ok = (h, m) => h && !b.canUse(h, m), F = b.aliveF();
    const hurt = low(b.aliveH()), focus = F.find(f => f.s.smile) || F.find(f => f.plan.need && !f.plan.broken) || F.find(f => f.s.mark) || low(F.filter(f => !f.s.mirror).length ? F.filter(f => !f.s.mirror) : F);
    const e = H('eyianix'), f = H('fuja'), r = H('radiant'), br = H('bearer'), sn = H('snavo'), sa = H('sna');
    let mv;
    if (kind === 'simple' || (kind === 'human' && rnd() < .4)) {   /* human = makes a careless move 4 out of 10 times */ const h = b.aliveH().find(x => !x.acted), l = D.HEROES[h.key].moves.concat(D.HEROES[h.key].ult).filter(m => ok(h, m)); const m = l[Math.floor(rnd() * l.length)], t = b.targets(m); mv = [h, m, D.MOVES[m].target === 'ally' ? low(t) : t[Math.floor(rnd() * t.length)]]; }
    else {
      const avg = b.aliveH().reduce((s, h) => s + h.hp / h.max, 0) / b.aliveH().length, food = F.find(x => !x.boss && x.hp <= x.max * b.biteLine());
      const nw = b.aliveH().find(h => !h.acted && !['eyianix', 'fuja', 'radiant', 'bearer', 'snavo', 'sna'].includes(h.key));   /* the new ones share one simple brain */
      if (nw) { const H = D.HEROES[nw.key], ms = H.moves; if (H.souls) { const m = ok(nw, H.ult) && avg < .7 ? H.ult : [ms[2], ms[1], ms[0]].find(m => ok(nw, m)); if (!m) throw Error('no move ' + nw.key); mv = [nw, m, D.MOVES[m].target === 'ally' ? hurt : D.MOVES[m].target === 'enemy' ? focus : undefined]; }
        else { const use = m => [nw, m, m === 'rewind' ? b.aliveH().find(x => x.acted && x !== nw) || hurt : D.MOVES[m].target === 'ally' ? hurt : D.MOVES[m].target === 'enemy' ? focus : undefined];
        const tied = b.aliveH().some(h => h.s.tie), good = { erase:nw.meter >= 4 || focus.hp < focus.max * .4, weaponize:nw.meter >= 3 && nw.hp > nw.max * .3, consume:true, timestop:F.some(f => f.plan.need && !f.plan.broken) || nw.meter >= 5, bloodfreeze:nw.hp > nw.max * .4, whatever:nw.meter >= 2, skateover:nw.meter >= 5, snarechain:F.length > 1 && F.some(f => !f.s.link), fivemeters:!!focus.s.link, humanproto:nw.meter >= 3 || focus.hp < focus.max * .5, darkbreath:nw.meter >= 5, stillsick:nw.meter < 5 && nw.hp > nw.max * .35, pavement:nw.meter >= 5, treat:hurt.hp / hurt.max < .74, sitdown:true, soundbreath:avg < .85, soundblast:nw.meter >= 4 && avg > .6, butterflies:hurt.hp / hurt.max < .75, dyingluv:avg < .9, flipside:nw.hp > nw.max * .4 && b.rnd() < .5, eyecontact:!!focus.plan.need && !focus.plan.broken, confetti:true, cburst:nw.meter >= 4, wheel:true, givec:hurt.hp / hurt.max < .72, machine:nw.meter >= 4 && avg < .85, capwall:nw.hp < nw.max * .85, hivemind:F.length > 1 && F.some(f => f.s.thread), parry:nw.hp > nw.max * .3, coverparry:false, riposte:true, nukefield:F.filter(f => f.s.rad).length >= Math.min(2, F.length), lightit:F.some(f => f.s.soak >= 3), pool:F.length > 1, capbloom:hurt.hp / hurt.max < .75 || !!hurt.s.shroom, fruiting:nw.meter >= 4 && avg < .85, lullaby:hurt.hp / hurt.max < .75, sleeppowder:!focus.plan.broken, wmantle:nw.hp > nw.max * .4, weld:hurt.hp / hurt.max < .85, sewup:F.length > 1, hack:!focus.s.hacked, overload:nw.meter >= 5, rerender:hurt.hp / hurt.max < .78, reload:nw.meter >= 3 && avg < .8, savefile:hurt.hp / hurt.max < .7 && !hurt.s.saved, rewind:b.aliveH().some(x => x.acted && x !== nw) && nw.meter >= 3, mossspray:avg < .88, mossin:!focus.s.mossy, paintover:hurt.hp / hurt.max < .75, paintwall:hurt.hp / hurt.max < .9, pdream:true, pastfuture:nw.meter >= 4, nap:nw.meter < 3 || (b.floor >= D.STUDY && b.floor < D.ECHO && b.dz >= 2 && nw.key === 'serpentine'), wdream:hurt.hp / hurt.max < .6 || (b.floor >= D.STUDY && b.floor < D.ECHO && b.dz >= b.dzMax - 1), pushl:b.aliveH().some(x => !x.acted && x !== nw && !x.s.push) && hurt.hp / hurt.max > .4, mixg:hurt.hp / hurt.max < .75, maskoff:true, leap:nw.hp < nw.max * .5, lcover:nw.hp > nw.max * .5, curse:nw.meter < 3 && nw.hp > nw.max * .6, feastb:nw.meter >= 5, cardiac:nw.meter >= 3, surge:nw.meter >= 3, tether:!tied && b.aliveH().length > 1, goodone:hurt.hp / hurt.max < .75, hlight:hurt.hp / hurt.max < .75, click:hurt.hp / hurt.max < .75, still:hurt.hp / hurt.max < .5, laugh:avg < .75, echo:b.best > 14, transfuse:hurt.hp / hurt.max < .75, loved:nw.meter >= 4, mbrace:hurt.hp / hurt.max < .8, copythat:hurt.hp / hurt.max < .75, fairuse:avg < .8 && b.best > 20, cityblock:nw.meter >= 4, ddeath:b.saved > nw.atk * 2, dontlook:nw.meter >= 4, doll:b.aliveF().some(f => !f.s.doll) && !focus.s.doll, veil:hurt.hp / hurt.max < .6 && !b.aliveH().some(h => h.s.veil), kblast:b.aliveF().reduce((n, f) => n + (f.s.prime || 0), 0) >= 7 };
        const ul = ok(nw, H.ult) && (H.role !== 'Healer' || avg < .7), pick = [ms[2], ms[1], ms[0]].find(m => ok(nw, m) && (m in good ? good[m] : true)) || ms.find(m => ok(nw, m)); mv = ul ? [nw, H.ult] : use(pick); } }
      else if (e) mv = ok(e, 'thousand') && avg < .5 ? [e, 'thousand'] : ok(e, 'infused') && avg < .72 ? [e, 'infused'] : hurt.hp / hurt.max < .6 ? [e, 'watchful', hurt] : [e, 'eyebolt', focus];
      else if (r) mv = ok(r, 'meltdown') && F.some(x => x.boss) && avg >= .5 ? [r, 'meltdown'] : ok(r, 'beam') && (r.meter >= 80 || (focus.plan.need && r.meter >= 50)) ? [r, 'beam', focus] : ok(r, 'soak') ? [r, 'soak'] : [r, 'slash', focus];
      else if (sa) mv = ok(sa, 'shell') && avg < .6 ? [sa, 'shell'] : ok(sa, 'skin') ? [sa, 'skin'] : ok(sa, 'constrict') ? [sa, 'constrict', focus] : [sa, 'claws', focus];
      else if (sn) mv = ok(sn, 'swarm') && F.length > 1 ? [sn, 'swarm'] : ok(sn, 'fang') && sn.meter <= 1 ? [sn, 'fang', focus] : [sn, 'lash', focus];
      else if (br) mv = br.meter >= 7 ? [br, 'legion'] : ok(br, 'stretch') && F.length > 1 ? [br, 'stretch', focus] : [br, 'blade', focus];
      else mv = food && ok(f, 'devour') ? [f, 'devour', food] : ok(f, 'horizon') && f.hp / f.max > .35 ? [f, 'horizon'] : ok(f, 'devour') && f.meter ? [f, 'devour', focus] : [f, 'gnaw', focus];
    }
    { const h = b.aliveH().find(x => b.mates(x).length); if (h && (F.some(x => x.boss) || b.round > 1)) mv = [h, 'bond', focus]; }
    if (!await b.act(...mv)) throw Error('bad move ' + mv[1]);
    for (const u of [...b.heroes, ...b.foes]) if (!(u.hp >= 0 && u.hp <= u.max)) throw Error('bad health ' + u.key + ' ' + u.hp);
  }
  if (!b.over) throw Error('never ended'); return b;
}
module.exports = { play, fights };
if (require.main === module) (async () => {
  const st = fights.map(() => ({ win:0, n:0, rounds:0, hp:0, down:0 })); let clean = 0;
  for (let i = 0; i < N; i++) {
    const run = { pages:[], hp:{}, bonus:{}, breach:0, diff, perk:PERK }; let first = true;
    const team = f => { const t = f.party || TEAM || D.START; if (!(f.floor >= D.STUDY && f.floor < D.ECHO) || t.some(k => k === 'serpentine' || D.HEROES[k].souls?.includes('serpentine'))) return t; const i = t.findIndex(k => D.HEROES[k].role === 'Healer'); return t.map((k, j) => j === (i < 0 ? 3 : i) ? 'serpentine' : k); }, /* World 7: she is always there */ who = f => team(f).flatMap(k => D.HEROES[k].souls || [k]), page = (f, gold) => { const l = offerPages(run, who(f), { gold, fusion:who(f).length > team(f).length }); takePage(run, l[Math.floor(rnd() * l.length)], D.ORDER); };
    if (only) for (const k of D.ORDER) run.bonus[k] = Math.round(4 * (only - 1));   /* lockers and hidden rooms a real player opened before this floor */
    if (only) for (let n = 0; n < only - 1; n++) { for (let q = 0; q < 4; q++) page({}); page({}, 1); }
    for (let j = 0; j < fights.length; j++) {
      const st0 = fights[j], s = st0.fork ? { ...st0, ...st0.fork[Math.floor(rnd() * 2)] } : st0; let won = false;
      for (let tries = 0; tries < 12 && !won; tries++) {
        const snap = JSON.parse(JSON.stringify(run)), b = await play(new Battle({ party:team(s), foes:s.fight, floor:s.floor, run }));
        st[j].n++; st[j].rounds += b.round; won = b.over === 'win';
        if (won) { st[j].win++; st[j].hp += b.heroes.reduce((a, h) => a + h.hp / h.max, 0) / b.heroes.length; st[j].down += b.heroes.filter(h => !h.up).length; }
        else { Object.assign(run, snap); run.hp = {}; run.help = Math.min(4, (run.help || 0) + 1); first = false; }
      }
      if (!won) { first = false; break; }
      for (const k in run.hp) { const m = Battle.maxHp(k, run); run.hp[k] = Math.min(m, Math.max(run.hp[k], 0) + m * (s.rest ? .8 : run.pages.includes('t4') ? .5 : .3)); }
      if (s.floor && (!st0.fork || s.pages)) page(s, s.boss);
    }
    if (first) clean++;
  }
  console.log(`${N} runs, ${diff}, ${kind} player. Whole story without losing once: ${Math.round(clean / N * 100)}%`);
  fights.forEach((f, j) => { const s = st[j]; console.log(`floor ${f.floor} ${(f.fight ? f.fight.join('+') : 'two ways').padEnd(30)} win ${String(Math.round(s.win / s.n * 100)).padStart(3)}%  rounds ${(s.rounds / s.n).toFixed(1)}  health left ${Math.round(s.hp / s.win * 100)}%  down ${(s.down / s.win).toFixed(1)}`); });
})().catch(e => { console.error('FAILED', e); process.exit(1); });
