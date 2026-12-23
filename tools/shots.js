/* Opens the remake in a real browser, takes pictures and plays the whole story by itself.  node tools/shots.js <folder for the pictures> <wide|phone|play:0-12|play:12-20|play:20-28|play:28-37|play:37-45|play:45-53|play:53-61|play:61-99>
   The parts do not need each other, so they can run at the same time. */
const { chromium } = require('playwright'), path = require('path'), out = process.argv[2], url = 'file://' + path.resolve(__dirname, '../index.html');
(async () => {
  const b = await chromium.launch(), errs = [], part = process.argv[3];
  const end = async e => { if (e) errs.push(e.message.split('\n')[0]); await b.close(); console.log(part + (errs.length ? ' ERRORS:\n' + [...new Set(errs)].join('\n') : ': no errors.')); process.exit(errs.length ? 1 : 0); };
  try {
  for (const [name, w, h] of [['wide', 1280, 720], ['phone', 390, 844]].filter(x => x[0] === part)) {
    const p = await (await b.newContext({ viewport:{ width:w, height:h } })).newPage(); p.on('pageerror', e => errs.push(name + ': ' + e.message)); p.on('console', m => m.type() === 'error' && !/ERR_|Failed to load/.test(m.text()) && errs.push(m.text()));
    p.setDefaultTimeout(4000); const shot = n => p.screenshot({ path:`${out}/${name}_${n}.png` });
    await p.goto(url); await p.waitForTimeout(500); await shot('title');
    /* the selection screen: a new player, then somebody who is halfway */
    const mode = () => p.evaluate(() => document.querySelector('#app').dataset.mode + ':' + S.step), must = (ok, t) => ok || errs.push(name + ': ' + t);
    await p.click('#go'); await p.waitForTimeout(250); await shot('select_new'); must(await p.locator('.chap:not([disabled])[data-i]').count() === 2, 'a new player should have 2 open chapters');
    await p.click('[data-h=bearer]'); await p.waitForTimeout(150); await shot('hero'); await p.click('#ok'); await p.click('#enter'); must(await mode() === 'story:0', 'Start should open the prologue');
    await p.evaluate(() => { S.far = S.step = CHAPTERS[4].at + 1; S.run = { ...newRun(), pages:['f1', 'r1', 'e1', 'b1', 't1', 't2'] }; S.starts = {}; picked = null; save(); select(); }); await p.waitForTimeout(250); await shot('select');
    await p.click('[data-i="3"]'); await p.click('#enter'); await p.click('#yes'); must(await mode() === 'story:' + await p.evaluate(() => CHAPTERS[3].at) && await p.evaluate(() => S.run.pages.length === 3 && openTo() === 4), 'going back a floor should keep the first 3 pages and keep floors open');
    /* a save from before the sewers: World 1 finished */
    await p.evaluate(() => { localStorage.setItem(KEY, JSON.stringify({ step:joinAt('snavo'), finished:true, run:{ pages:['f1', 'r1'], hp:{ fuja:90 }, bonus:{ fuja:12 }, breach:40 }, set:{ diff:'easy' } })); }); await p.goto(url); await p.click('#go'); must(await p.evaluate(() => openTo() === 6 && S.set.diff === 'easy'), 'an old finished save should have all of World 1 open'); await p.click('#enter'); must(await p.locator('.pick button').count() === 5, 'an old finished save should go on with Snavo joining'); await p.click('#ok'); must(await mode() === 'story:' + await p.evaluate(() => joinAt('snavo') + 1), 'then the sewers should start');
    await p.evaluate(() => localStorage.clear()); await p.goto(url + '?step=0'); await p.waitForTimeout(900); await p.click('#box'); await p.waitForTimeout(300); await shot('story');
    const at = n => p.evaluate(n => STEPS.findIndex(s => s.fight && s.fight.includes(n)), n);
    for (const f of ['brute', 'matron', 'ratking', 'drownedking']) { await p.goto(url + '?step=' + await at(f)); await p.waitForTimeout(1500); await shot(f); }
    const walk = async (f, r, x) => { await p.goto(url + '?step=' + await p.evaluate(f => floorSteps(f).first, f)); await p.waitForTimeout(250); await p.evaluate(([r, x]) => { if (S.map.room !== r) { S.map.room = r; S.map.x = x; S.map.seen = Object.keys(MAPS[S.map.f].rooms).filter(k => k !== 'x').slice(0, 4); play(); } else Walk.x = x; }, [r, x]); await p.waitForTimeout(900); await shot('walk' + f); };
    await p.evaluate(() => { S.team = START; save(); }); await walk(1, 'c', .4); await walk(2, 'c', .3); await walk(3, 'a', .5); await walk(9, 'd', .3);
    /* really walk: from the first room to the second, up to the enemies, and into the fight */
    await p.goto(url + '?step=' + await p.evaluate(() => floorSteps(1).first)); await p.waitForTimeout(300); await p.keyboard.down('ArrowRight'); await p.waitForFunction(() => Walk.id === 'b', null, { timeout:9000 }).catch(() => errs.push(name + ': could not walk to the next room')); await p.waitForTimeout(3500); await p.keyboard.up('ArrowRight'); must(await p.evaluate(() => S.map.room === 'b' && !S.map.done.length), 'enemies should block the way'); must(await p.evaluate(() => { const l = [...document.querySelectorAll('.wk')].map(e => e._x); return l.every((v, i) => !i || l[i - 1] - v > .02); }), 'the team should walk in a line'); await shot('blocked'); await p.click('#act'); await p.waitForTimeout(150); await shot('meet'); await p.click('#ok'); await p.waitForTimeout(1500); must((await mode()).startsWith('battle'), 'the fight should start'); await shot('types');
    /* freeplay must not touch the story */
    await p.goto(url); const before = await p.evaluate(() => JSON.stringify([S.step, S.run, S.map])); await p.click('#freego'); await p.waitForTimeout(250); await shot('free'); await p.click('[data-f=choir]'); await p.click('#enter'); await p.waitForTimeout(1500); must(await p.evaluate(() => B.foes.length === 3), 'freeplay should start the chosen fight'); await p.click('#menuBtn'); await p.click('#cheat'); await p.waitForTimeout(1600); await p.click('#out'); await p.click('[data-t=walk]'); await shot('freewalk'); await p.click('#back'); must(await p.evaluate(() => JSON.stringify([S.step, S.run, S.map])) === before, 'freeplay changed the story save');
    await p.click('#opt'); await p.click('#types'); await p.waitForTimeout(150); await shot('typelist'); await p.goto(url);
    for (const j of ['snavo', 'sna']) { await p.goto(url + '?step=' + await p.evaluate(j => joinAt(j), j)); await p.waitForTimeout(250); await shot('join_' + j); }
    await p.evaluate(() => document.querySelectorAll('.pick button.in').forEach(b => b.click())); for (const k of ['fuja', 'sna', 'snavo', 'eyianix']) await p.click(`.pick [data-k=${k}]`); await p.click('#ok'); await p.evaluate(() => { startFight({ ...STEPS[S.step], map:'b' }); }); await p.waitForTimeout(1900); must(await p.evaluate(() => B.heroes.map(h => h.key).join()) === 'fuja,sna,snavo,eyianix', 'the picked team should fight');
    await p.evaluate(() => { B.round = 2; busy = true; B.newRound().then(() => { busy = false; sel = 'snavo'; refresh(); }); }); await p.waitForTimeout(2600); await p.evaluate(() => tapMove('swarm')); await p.waitForTimeout(260); await shot('flood');
    await p.evaluate(() => { S.team = START; save(); }); await p.goto(url + '?step=' + await at('warden')); await p.waitForTimeout(1500);
    await p.evaluate(() => { sel = 'radiant'; B.hero('radiant').meter = 100; B.breach = 100; refresh(); }); await p.click('[data-m=beam]'); await p.waitForTimeout(480); await shot('beam');
    await p.evaluate(() => { S.offer = ['f1', 'e2', 't1']; pages(); }); await p.waitForTimeout(200); await shot('pages');
    const wide = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth); if (wide) errs.push(name + ': wider than the screen');
    await p.evaluate(() => localStorage.clear());
  }
  if (part.startsWith('play')) {
    const p = await (await b.newContext({ viewport:{ width:1280, height:720 } })).newPage(); p.on('pageerror', e => errs.push('play: ' + e.message)); const [from, to] = part.slice(5).split('-').map(Number); await p.goto(url);
    /* start with the pages a real player would have by then (losing again and again without them only costs time) */
    await p.evaluate(n => { const c = STEPS.slice(0, n).filter(x => (x.fight || x.fork) && x.floor).length, all = Object.keys(PAGES); S.run = { ...newRun(), pages:all.filter((_, i) => i * 7 % all.length < c) }; save(); }, from); await p.goto(url + '?fast&step=' + from); let losses = 0, moved = Date.now(); let last = '', fights = 0;
    for (let i = 0; i < 4000; i++) {
      const s = await p.evaluate(stop => { if (S.step >= stop || STEPS[S.step].end && app.dataset.mode === 'select') return 'END'; const sh = document.querySelector('#sheet.on'); if (sh) { if (sh.querySelector('#again')) window._lost = (window._lost || 0) + 1; const mix = [...sh.querySelectorAll('.pick button')]; if (mix.length) { mix.filter(b => b.classList.contains('in')).forEach(b => b.click()); mix.sort(() => Math.random() - .5).slice(0, 4).forEach(b => b.click()); } (sh.querySelector('.page') || sh.querySelector('.btn')).click(); return 'sheet' + S.step; }
        if (app.dataset.mode === 'walk') { Walk.bot(); return 'walk' + S.step + S.map.room + S.map.got.length + S.map.done.length; }
        if (B && !busy && !B.over) { const h = B.heroes.find(x => x.id === sel); if (h && !h.acted) { const m = [...document.querySelectorAll('#moves [data-m]:not([disabled])')]; if (aim) { const l = B.targets(aim); els[l[Math.random() * l.length | 0].id].click(); } else m[Math.random() * m.length | 0].click(); } } return 'step' + S.step; }, to);
      if (s !== last) { last = s; moved = Date.now(); }
      if (Date.now() - moved > 25000) { errs.push('stuck at ' + s + ' ' + await p.evaluate(() => JSON.stringify({ busy, aim, over:B?.over, round:B?.round, sheet:document.querySelector('#sheet').className }))); break; } if (s === 'END') { fights = 1; break; } await p.waitForTimeout(12);
    }
    losses = await p.evaluate(() => window._lost || 0); console.log(fights ? part + ' got to its end, lost ' + losses + ' times.' : 'STOPPED at ' + last); if (!fights) errs.push('did not finish');
  }
  await end(); } catch (e) { await end(e); }
})();
