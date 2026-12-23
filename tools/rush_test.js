/* How far do players get in BOSS RUSH, and does the attack of two friends always work?  node tools/rush_test.js [runs] [easy|normal|hard] [good|simple|human] [bonds: 1 or 0]
   The numbers of the rush (pages, health, resting) are copied from js/extras.js: change both. */
const D = require('../js/data.js'), { Battle } = require('../js/engine.js'), { STEPS } = require('../js/story.js'), { play } = require('./sim.js'), { pairOf } = require('../js/book.js');
const N = +process.argv[2] || 40, diff = process.argv[3] || 'normal', bonds = process.argv[5] !== '0', B = STEPS.filter(s => s.boss && s.floor), PAGES = 6, REST = .6, HP = 5;
const mix = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
const one = r => mix(D.ORDER.filter(k => D.HEROES[k].role === r))[0], team = () => { const t = [one('Tank'), one('Damage'), one('Healer')]; return t.concat(mix(D.ORDER.filter(k => !t.includes(k)))[0]); };
const FROM = +process.argv[6] || 0;   /* start with this world (1 to 7), 0 = everything */
(async () => {
  /* every pair of heroes attacks together once */
  let pairs = 0; for (const a of D.ORDER) for (const b of D.ORDER) if (a !== b) {
    const run = { pages:[], hp:{}, bonus:{}, breach:0, diff:'normal', bonds:[pairOf(a, b)] }, f = new Battle({ party:[a, b, ...D.ORDER.filter(k => k !== a && k !== b).slice(0, 2)], foes:['brute', 'husk'], floor:3, run }); await f.start(); const h = f.heroes[0]; if (h.acted || f.heroes[1].acted) continue;
    const hp = f.foes.reduce((n, x) => n + x.hp, 0); if (f.canUse(h, 'bond') || !await f.act(h, 'bond', f.foes[0])) throw Error('no bond attack: ' + a + ' ' + b); if (f.foes.reduce((n, x) => n + x.hp, 0) >= hp) throw Error('no damage: ' + a + ' ' + b); if (!f.canUse(f.heroes[2], 'bond') || !f.canUse(h, 'bond')) throw Error('twice: ' + a + b); pairs++; }
  console.log(pairs + ' pairs attacked together.');
  for (const [n, l] of [...D.WORLD_END.map((e, i) => ['World ' + (i + 1), B.filter(s => s.floor <= e && s.floor > (D.WORLD_END[i - 1] || 0))]), ['Every boss', B]]) { if (FROM && !(n === 'World ' + FROM)) continue;
    let sum = 0, all = 0, rounds = 0; const stop = {};
    for (let i = 0; i < N; i++) {
      const t = team(), run = { pages:[], hp:{}, bonus:{}, breach:0, diff, bonds:bonds ? t.flatMap((a, i) => t.slice(i + 1).map(b => pairOf(a, b))) : [] }, may = () => mix(Object.keys(D.PAGES).filter(p => !D.PAGES[p].again && !run.pages.includes(p) && (!D.PAGES[p].who || t.includes(D.PAGES[p].who)))); run.pages = may().slice(0, PAGES + l[0].floor - 1);
      let j = 0, was = 0; for (; j < l.length; j++) {
        const now = HP * (l[j].floor - 1); for (const k of t) { run.bonus[k] = (run.bonus[k] || 0) + now - was; if (run.hp[k] != null) run.hp[k] += now - was; } was = now;
        const b = await play(new Battle({ party:t, foes:l[j].fight, floor:l[j].floor, run })); if (b.over !== 'win') { const k = l[j].fight.find(k => D.FOES[k].boss); stop[k] = (stop[k] || 0) + 1; break; } rounds += b.round;
        for (const k of t) { const m = Battle.maxHp(k, run); run.hp[k] = Math.min(m, run.hp[k] + m * REST); } const p = may()[0]; if (p) run.pages.push(p); else run.pow = (run.pow || 0) + 1;
      }
      sum += j; if (j === l.length) all++;
    }
    console.log(`${n.padEnd(11)} average ${(sum / N).toFixed(1)} of ${l.length}, all of them ${Math.round(all / N * 100)}%, ${(rounds / sum).toFixed(1)} rounds per boss. Stopped by ${Object.entries(stop).sort((a, b) => b[1] - a[1]).slice(0, 4).map(x => x.join(' ')).join(', ')}`);
  }
})().catch(e => { console.error('FAILED', e); process.exit(1); });
