/* Checks every floor map: doors go both ways, every key can be reached BEFORE the door that needs it, and there is always a way to the boss.  node tools/maps_test.js */
const { MAPS } = require('../js/maps.js'), { STEPS } = require('../js/story.js'), { FOES, FLOOR_NAMES, HEROES, ORDER, START } = require('../js/data.js'); let bad = 0; const met = []; const no = t => { bad++; console.log('WRONG: ' + t); };
const paint = require('fs').readFileSync(__dirname + '/../js/art.js', 'utf8');
for (const f in MAPS) {
  const m = MAPS[f], seen = new Set([m.start]), have = new Set(); let boss = null, n = 0;
  const spots = {}; for (const [id, r] of Object.entries(m.rooms)) {
    if (spots[r.at]) no(`floor ${f}: ${id} and ${spots[r.at]} are on the same place of the little map`); spots[r.at] = id;
    if (!paint.includes(`    ${r.bg}() {`)) no(`floor ${f} ${id}: no painted room "${r.bg}"`);
    for (const d of r.doors) if (d.to !== 'boss') { if (!m.rooms[d.to]) no(`floor ${f} ${id}: door to nowhere (${d.to})`); else if (!m.rooms[d.to].doors.some(x => x.to === id)) no(`floor ${f}: no way back from ${d.to} to ${id}`); }
    const xs = [...r.doors.filter(d => d.side === 'D'), ...(r.things || []), ...(r.foe ? [r.foe] : [])].map(t => t.x).sort((a, b) => a - b); xs.forEach((x, i) => { if (i && x - xs[i - 1] < .1) no(`floor ${f} ${id}: two things too close at ${x}`); if (x < .08 || x > .93) no(`floor ${f} ${id}: thing too close to the wall`); });
    if (r.foe) { const st = STEPS.filter(s => s.floor === +f), fork = st.find(s => s.fork); const l = r.foe.main ? st.find(s => s.fight).fight : r.foe.way != null ? fork?.fork[r.foe.way].fight : r.foe.fight; if (!l || l.some(k => !FOES[k])) no(`floor ${f} ${id}: strange fight`); }
  }
  for (let again = true; again;) { again = false; for (const id of [...seen]) { const r = m.rooms[id];
    for (const [i, t] of (r.things || []).entries()) if ((['key', 'lever'].includes(t.k) || t.key) && !have.has(id + i)) { have.add(id + i); again = true; }
    for (const d of r.doors) { if (d.need && have.size < d.need) continue; if (d.to === 'boss') { boss = true; } else if (!seen.has(d.to)) { seen.add(d.to); again = true; } } } if (++n > 99) break; }
  const rec = Object.values(m.rooms).flatMap(r => (r.things || []).filter(t => t.k === 'recruit').map(t => [t.hero, r])); for (const [h, r] of rec) { met.push(h); if (!HEROES[h]) no(`floor ${f}: unknown hero ${h}`); if (r.foe && !r.foe.main && !r.foe.must) no(`floor ${f}: ${h} is behind a fight you may skip`); }
  if (!boss) no(`floor ${f}: the boss cannot be reached`); if (seen.size !== Object.keys(m.rooms).length) no(`floor ${f}: some rooms cannot be reached`);
  if (!Object.values(m.rooms).some(r => r.foe?.main)) no(`floor ${f}: no first fight`);
  { const way = Object.values(m.rooms).filter(r => r.foe?.main || r.foe?.must).length; if (way !== 2 || Object.keys(m.rooms).length > 5) no(`floor ${f}: keep it short: 2 fights on the way, 5 rooms at most`); console.log(`floor ${f} ${FLOOR_NAMES[f]}: ${Object.values(m.rooms).filter(r => r.foe).length + 1} fights`); }
}
for (const h of ORDER) { const n = met.filter(x => x === h).length + START.includes(h) + STEPS.some(s => s.join === h); if (n !== 1) no(`${h} can be met ${n} times`); }
console.log(bad ? bad + ' problems' : 'All maps are fine.'); process.exit(bad ? 1 : 0);
