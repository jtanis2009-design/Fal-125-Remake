/* Which two entities make the best FUSION? Every pair fights the same six fights, with the same friends.  node tools/fusion_rank.js <part> <parts> <runs> >> file, then node tools/fusion_pick.js file */
const D = require('../js/data.js'), P = require('../js/perks.js'), { Battle } = require('../js/engine.js'), { play } = require('./sim.js');
const base = [...D.ORDER], part = +process.argv[2] || 0, parts = +process.argv[3] || 1, N = +process.argv[4] || 1, PALS = [['fuja', 'renku', 'sevalio'], ['vor', 'tulu', 'eyianix'], ['sna', 'chaser', 'hush'], ['dollion', 'bearer', 'punchline']];
const FIGHTS = [[4, ['worker', 'foreman']], [9, ['mold', 'mothermold']], [14, ['checkpoint', 'foreman2']], [17, ['returned', 'wagon', 'neighbor']], [24, ['vanguard', 'handler', 'agent']], [29, ['glitchling', 'thedreamer']]];
(async () => { let no = 0; for (let i = 0; i < base.length; i++) for (let j = i + 1; j < base.length; j++) if (no++ % parts === part) {
  const a = base[i], b = base[j], k = P.makeFusion(a, b); let w = 0, n = 0, rounds = 0, hp = 0;
  for (let g = 0; g < N; g++) for (const [f, foes] of FIGHTS) { const pals = PALS.filter(p => !p.includes(a) && !p.includes(b))[(g + f) % 2], party = [k, ...pals], run = { pages:[], hp:{}, bonus:Object.fromEntries(party.map(x => [x, 3 * (f - 1)])), breach:0, diff:'hard', pow:f / 3, care:f / 5 }; n++; try { const x = await play(new Battle({ party, foes, floor:f, run })); if (x.over === 'win') { w++; hp += x.heroes.reduce((s, h) => s + h.hp / h.max, 0) / x.heroes.length; } rounds += Math.min(30, x.round); } catch (e) { rounds += 30; } }
  console.log([a, b, (w / n).toFixed(3), (rounds / n).toFixed(2), (hp / n).toFixed(3)].join(' '));
} })();
