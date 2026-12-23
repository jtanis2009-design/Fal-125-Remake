/* Are the RECOMMENDED TEAMS really better? Lets them fight every boss, next to random teams (one of each role).  node tools/ideas_test.js [runs] [first boss] [last boss] */
const { chromium } = require('playwright'), path = require('path'), D = require('../js/data.js'), { Battle } = require('../js/engine.js'), { STEPS } = require('../js/story.js'), { play } = require('./sim.js'), { offerPages, takePage } = require('../js/pages.js');
const N = +process.argv[2] || 12, B = STEPS.filter(s => s.boss && s.floor).slice(+process.argv[3] || 0, +process.argv[4] || 99), mix = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
(async () => {
  const br = await chromium.launch(), p = await br.newPage(); await p.goto('file://' + path.resolve(__dirname, '../index.html')); const best = await p.evaluate(() => { S.far = 999; S.met = ORDER.filter(k => WAITING[k]); const o = {}; for (const s of BOSSES) { const t = bestTeam(s.fight); o[s.floor] = [t, fitsOf(t)[0]]; } return o; }); await br.close();
  const sum = { a:[0, 0, 0], b:[0, 0, 0] };
  for (const s of B) for (const who of ['a', 'b']) for (let i = 0; i < N; i++) {
    let t = best[s.floor][0], build = best[s.floor][1]; if (who === 'b') { t = ['Tank', 'Damage', 'Healer'].map(r => mix(D.ORDER.filter(k => D.HEROES[k].role === r))[0]); t.push(mix(D.ORDER.filter(k => !t.includes(k)))[0]); build = 'classic'; }
    const run = { pages:[], hp:{}, bonus:Object.fromEntries(t.map(k => [k, 3 * (s.floor - 1)])), breach:0, diff:'hard', build }; for (let f = 1; f < s.floor; f++) for (let q = 0; q < 5; q++) takePage(run, mix(offerPages(run, t, { gold:q === 4 }))[0], D.ORDER); const b = await play(new Battle({ party:t, foes:s.fight, floor:s.floor, run }));
    sum[who][0]++; if (b.over === 'win') { sum[who][1]++; sum[who][2] += b.round; } }
  for (const [k, n] of [['a', 'Recommended'], ['b', 'Random     ']]) console.log(`${n}  wins ${Math.round(sum[k][1] / sum[k][0] * 100)}%, ${(sum[k][2] / sum[k][1]).toFixed(1)} rounds  (hard, ${sum[k][0]} fights)`);
})().catch(e => { console.error('FAILED', e); process.exit(1); });
