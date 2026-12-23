/* Opens the remake in a real browser, takes pictures and plays the whole story by itself.  node tools/shots.js <folder for the pictures> <wide|phone|play:0-12|play:12-24|play:24-36|play:36-99>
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
    await p.goto(url + '?step=0'); await p.waitForTimeout(900); await p.click('#box'); await p.waitForTimeout(300); await shot('story');
    const at = n => p.evaluate(n => STEPS.findIndex(s => s.fight && s.fight.includes(n)), n);
    for (const f of ['brute', 'matron', 'warden']) { await p.goto(url + '?step=' + await at(f)); await p.waitForTimeout(1500); await shot(f); }
    await p.evaluate(() => { sel = 'radiant'; B.hero('radiant').meter = 100; B.breach = 100; refresh(); }); await p.click('[data-m=beam]'); await p.waitForTimeout(480); await shot('beam');
    await p.evaluate(() => { S.offer = ['f1', 'e2', 't1']; pages(); }); await p.waitForTimeout(200); await shot('pages');
    const wide = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth); if (wide) errs.push(name + ': wider than the screen');
    await p.evaluate(() => localStorage.clear());
  }
  if (part.startsWith('play')) {
    const p = await (await b.newContext({ viewport:{ width:1280, height:720 } })).newPage(); p.on('pageerror', e => errs.push('play: ' + e.message)); const [from, to] = part.slice(5).split('-').map(Number); await p.goto(url + '?fast&step=' + from); let last = '', fights = 0;
    for (let i = 0; i < 4000; i++) {
      const s = await p.evaluate(stop => { if (S.finished || S.step >= stop) return 'END'; const sh = document.querySelector('#sheet.on'); if (sh) { (sh.querySelector('.page') || sh.querySelector('.btn')).click(); return 'sheet' + S.step; }
        if (B && !busy && !B.over) { const h = B.heroes.find(x => x.id === sel); if (h && !h.acted) { const m = [...document.querySelectorAll('#moves [data-m]:not([disabled])')]; if (aim) { const l = B.targets(aim); els[l[Math.random() * l.length | 0].id].click(); } else m[Math.random() * m.length | 0].click(); } } return 'step' + S.step; }, to);
      if (s !== last) last = s; if (s === 'END') { fights = 1; break; } await p.waitForTimeout(12);
    }
    console.log(fights ? part + ' got to its end.' : 'STOPPED at ' + last); if (!fights) errs.push('did not finish');
  }
  await end(); } catch (e) { await end(e); }
})();
