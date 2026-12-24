/* FAL125 REMAKE: THE PAGES (upgrades). There are 200 page choices in the game, so there must always be something good to find.
   Four kinds:  1. the pages of one entity (PAGES in data.js), once each   2. MOVE pages: one move of one entity gets stronger, up to level 5
                3. pages for EVERYBODY with levels (TEAMUP)                4. GOLDEN pages, only after a boss (GOLD, and "quick" and "master" pages)
   What you have: run.pages = the ones you can have once, run.up = { id: level }. The effects are in js/engine.js: this.has(id) and this.lv(id). */
if (typeof module !== 'undefined') Object.assign(globalThis, require('./data.js'));
const MOVE_MAX = 5, MOVE_STEP = .16;
/* i = the little picture (Icons in art.js), max = highest level, x = what one level does (only for the text, the engine has its own numbers next to lv('...')) */
const TEAMUP = {
  hp:{ n:'Extra rations', i:'armor', max:99, d:'Everybody gets 14 more health.' }, pow:{ n:'Practice', i:'rage', max:99, d:'Everybody hits 6% harder.' }, care:{ n:'Clean bandages', i:'still', max:99, d:'All healing is 9% stronger.' },
  straw:{ n:'Red straw', i:'spore', max:4, d:'Everybody heals for 4% of the damage they do.' }, glass:{ n:'Broken glass', i:'mirror', max:4, d:'Whoever hits your team gets 15% of it back.' }, vest:{ n:'Old armor vest', i:'guard', max:5, d:'Everybody starts every fight with 12 armor.' }, coin:{ n:'Lucky coin', i:'dare', max:5, d:'Every hit has an 8% chance to do double damage.' },
  whistle:{ n:'Loud whistle', i:'brace', max:4, d:'Your damage counts 25% more for breaking red attacks.' }, wire:{ n:'Copper wire', i:'prime', max:4, d:'The Breach bar fills 18% faster.' }, grudge:{ n:'Grudge', i:'sin', max:5, d:'Whoever is below half health hits 14% harder.' }, ambush:{ n:'Ambush', i:'push', max:5, d:'In the first round, everybody hits 25% harder.' },
  hunter:{ n:'Big game book', i:'mark', max:5, d:'Everybody hits bosses 9% harder.' }, broom:{ n:'Broom', i:'snake', max:5, d:'Everybody hits normal enemies 12% harder.' }, brolly:{ n:'Umbrella', i:'veil', max:4, d:'Attacks that hit everybody do 9% less.' }, helmet:{ n:'Helmet', i:'pull', max:4, d:'Attacks on one entity do 8% less.' }, soup:{ n:'Warm soup', i:'comfy', max:4, d:'Everybody heals 2% at the end of every round.' },
  chart:{ n:'Type chart', i:'eye', max:4, d:'Hits with a strong type do 12% more.' }, button:{ n:'Big red button', i:'xmark', max:5, d:'Big moves are 20% stronger.' }, band:{ n:'Friendship band', i:'tie', max:4, d:'The attack of two friends does 30% more.', if:'bond' }, glue:{ n:'Good glue', i:'grip', max:5, d:'Everything a fused entity does is 10% stronger.', if:'fusion' }
};
const GOLD = {
  coffee:{ n:'Ninth coffee', i:'wheel', d:'Every round, one of your entities may move TWICE. You never know who.' }, flash:{ n:'Flash photo', i:'mark', d:'Every enemy starts every fight Marked, and gets Marked again every 3rd round.' }, leak:{ n:'Slow leak', i:'spore', d:'Every enemy loses 4% of its health after every round. Bosses lose 1.5%.' }, domino:{ n:'Dominoes', i:'taken', d:'When an enemy falls, all others lose a quarter of its health.' },
  stash:{ n:'Emergency stash', i:'still', d:'Everybody heals 25% before every fight.' }, cell:{ n:'Hot reactor cell', i:'prime', d:'After a big move, the Breach bar starts again at 35%.' }, clock:{ n:'Stopped clock', i:'lock', d:'Every 4th round, all your moves are ready again.' }, axe:{ n:'Fire axe', i:'xmark', d:'A normal enemy below 15% health falls at once.' },
  parade:{ n:'Strange parade', i:'dare', d:'Everybody hits 6% harder for every different type in your team.' }, stand:{ n:'Last stand', i:'rage', d:'For every friend who is down, the others hit 35% harder and take 15% less.' }, ball:{ n:'Mirror ball', i:'mirror', d:'Every attack on your team has a 15% chance to miss.' }, badge:{ n:'Golden badge', i:'armor', d:'Once per fight, whoever would fall stays up with 1 health.' },
  echoes:{ n:'Long hallway', i:'flip', d:'Your first move in every round happens again, at a third of its strength.' }, rain:{ n:'Real rain', i:'eye', d:'Every 3rd round, everything bad is washed off your team, and everybody heals 6%.' }
};
const ROMAN = ['', ' I', ' II', ' III', ' IV', ' V', ' VI', ' VII', ' VIII', ' IX', ' X'], roman = n => ROMAN[n] ?? ' ' + n;
const levelOf = (run, id) => (run.up || {})[id] || 0;
/* everything about one page, for the card. id = 'f1', 'm:gnaw', 'M:gnaw' (master: two levels), 'q:horizon' (quick), 't:straw', 'g:coffee' */
function pageInfo(id, run = {}) {
  const k = id.slice(2), kind = id[1] === ':' ? id[0] : 'p';
  if (kind === 'm' || kind === 'M') { const to = kind === 'M' ? Math.min(MOVE_MAX, levelOf(run, 'm:' + k) + 2) : levelOf(run, id) + 1, who = ownerOf(k); return { who, kind, lv:to, max:MOVE_MAX, n:MOVES[k].n + roman(to), d:`${HEROES[who].name}'s move gets ${Math.round(MOVE_STEP * 100) * (kind === 'M' ? 2 : 1)}% stronger${kind === 'M' ? ': two levels at once' : ''}. That counts for its damage, healing and armor.`, tag:kind === 'M' ? 'Golden: master page' : 'Better move' }; }
  if (kind === 'q') { const who = ownerOf(k); return { who, kind, n:'Quick ' + MOVES[k].n, d:`${MOVES[k].n} is ready one round sooner.`, tag:'Golden: quick page' }; }
  if (kind === 't') { const t = TEAMUP[k], to = levelOf(run, id) + 1; return { who:null, kind, icon:t.i, lv:t.max < 99 ? to : 0, max:t.max, n:t.n + (t.max < 99 ? roman(to) : ''), d:t.d, tag:'Everyone' }; }
  if (kind === 'g') return { who:null, kind, icon:GOLD[k].i, n:GOLD[k].n, d:GOLD[k].d, tag:'Golden page' };
  const p = PAGES[id]; return { who:p.who, kind, icon:p.who ? null : 'eye', n:p.n, d:p.d, tag:p.who ? HEROES[p.who].name : 'Everyone', rare:1 };
}
const ownerOf = m => Object.keys(HEROES).find(k => !HEROES[k].souls && (HEROES[k].ult === m || HEROES[k].moves.includes(m)));
/* three pages to choose from. who = the entities in the team (fusions count as two), o = { gold, bonds, fusion, not:[ids you just said no to], rnd } */
function offerPages(run, who, o = {}) {
  const rnd = o.rnd || Math.random, no = new Set(o.not || []), mix = l => l.map(x => [rnd(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]), ok = id => !no.has(id);
  const once = Object.keys(PAGES).filter(p => !PAGES[p].again && !run.pages.includes(p) && (!PAGES[p].who || who.includes(PAGES[p].who)) && ok(p)), moves = who.flatMap(k => [...HEROES[k].moves, HEROES[k].ult]), better = moves.filter(m => levelOf(run, 'm:' + m) < MOVE_MAX);
  const team = Object.keys(TEAMUP).filter(t => levelOf(run, 't:' + t) < TEAMUP[t].max && (!TEAMUP[t].if || o[TEAMUP[t].if])).map(t => 't:' + t).filter(ok), out = [], face = new Set(), add = id => { if (id && !out.includes(id)) { out.push(id); const w = pageInfo(id, run).who; if (w) face.add(w); } }, fresh = l => l.find(id => { const w = pageInfo(id, run).who; return !w || !face.has(w); }) || l[0];
  if (o.gold) {
    add(mix(Object.keys(GOLD).filter(g => !run.pages.includes('g:' + g)).map(g => 'g:' + g).filter(ok))[0]); const quick = moves.filter(m => (MOVES[m].cd || 0) > 1 && !run.pages.includes('q:' + m)).map(m => 'q:' + m).filter(ok), master = better.filter(m => levelOf(run, 'm:' + m) < MOVE_MAX - 1).map(m => 'M:' + m).filter(ok), more = mix(Object.keys(GOLD).filter(g => !run.pages.includes('g:' + g)).map(g => 'g:' + g).filter(id => ok(id) && !out.includes(id)));
    add(fresh(mix(quick.length && rnd() < .45 ? quick : master))); add(rnd() < .5 && more.length ? more[0] : fresh(mix(master.concat(quick)).filter(id => !out.includes(id))));
  } else {
    const mv = better.map(m => 'm:' + m).filter(ok); add(mix(once)[0] && rnd() < .8 ? mix(once)[0] : fresh(mix(mv))); add(fresh(mix(mv).filter(id => !out.includes(id)))); add(mix(team)[0]);
  }
  /* the very end of the game: everything is at its highest level, so moves may go on up to level 10 */
  const N = o.n || 3, past = out.length < N && better.length < 6 ? mix(moves.filter(m => levelOf(run, 'm:' + m) >= MOVE_MAX && levelOf(run, 'm:' + m) < 10).map(m => 'm:' + m).filter(ok)) : [];
  for (const id of [...mix(better.map(m => 'm:' + m).filter(ok)), ...mix(team).filter(t => !['t:hp', 't:pow', 't:care'].includes(t)), ...past, 't:hp', 't:pow', 't:care']) if (out.length < N) add(id);
  return out.slice(0, N);
}
/* all = every entity in the game (their health is written down one by one) */
function takePage(run, id, all) {
  const k = id.slice(2), up = run.up = run.up || {};
  if (id === 't:hp') for (const x of all) { run.bonus[x] = (run.bonus[x] || 0) + 14; if (run.hp[x] != null) run.hp[x] += 14; }
  if (id === 't:pow') run.pow = (run.pow || 0) + 1.5; if (id === 't:care') run.care = (run.care || 0) + 1.5;
  if (id[1] !== ':' || id[0] === 'g' || id[0] === 'q') run.pages.push(id); else if (id[0] === 'M') up['m:' + k] = Math.min(MOVE_MAX, (up['m:' + k] || 0) + 2); else up[id] = (up[id] || 0) + 1;
  if (id === 't1') for (const x in run.hp) run.hp[x] = Math.round(run.hp[x] * 1.15);
}
/* everything you have, for the list in the menu: strongest first */
function pageList(run) { const l = run.pages.map(id => ({ ...pageInfo(id, run), id })); for (const id in run.up || {}) { const i = pageInfo(id, run), lv = run.up[id]; l.push({ ...i, id, lv, n:id[0] === 'm' ? MOVES[id.slice(2)].n + roman(lv) : TEAMUP[id.slice(2)].n + (lv > 1 || TEAMUP[id.slice(2)].max < 99 ? roman(lv) : ''), d:id[0] === 'm' ? `${Math.round(lv * MOVE_STEP * 100)}% stronger.` : i.d + (lv > 1 ? ` (${lv} times)` : '') }); } const v = x => x.kind === 'g' || x.kind === 'q' ? 0 : x.kind === 'p' ? 1 : x.kind === 'm' ? 2 : 3; return l.sort((a, b) => v(a) - v(b) || (b.lv || 0) - (a.lv || 0)); }
if (typeof module !== 'undefined') module.exports = { TEAMUP, GOLD, MOVE_MAX, MOVE_STEP, pageInfo, offerPages, takePage, pageList, levelOf };
