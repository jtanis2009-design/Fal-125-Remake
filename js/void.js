/* FAL125 REMAKE: WORLD 10, THE VOID (R25). What it takes away on every floor, how somebody fades and is remembered, the last part of the last fight, and the three endings.
   The rules are in js/engine.js (fadeOut, remember). Made up by Claude, except for what stands in the author's files about Void (0013). */
const GONE = { 51:['Fading', 'Here, the Void has also taken <b>the colours</b>. Whoever has them is at the end of the floor.'], 52:['Fading', 'Here, the Void has also taken <b>the plans of the enemies</b>. You see what an enemy will do after somebody has hit it in this round.'], 53:['Fading', 'Here, the Void has also taken <b>the big moves</b>. In return, all of you hit 15% harder, because you are angry about it.'], 54:['Fading', 'Here, the Void has also taken <b>the rooms</b>. There is nothing to look at but each other.'], 55:['Fading', 'Here, somebody fades in <b>every</b> round.'] };
const FADETEXT = 'Every 2nd round, somebody in your team begins to fade: they hit 40% weaker, and after 2 rounds they are gone. Press <b>Remember</b> to bring them back. It costs no move, and works once in every round. Somebody who is gone comes back with a bit more health, and may still move.';
/* enemies whose plan you cannot read yet (floor 52) */
const hidden = u => B && B.floor === 52 && !u.boss && u.bitten !== B.round || B && B.floor === 52 && u.boss && u.bitten !== B.round;
/* called by js/dread.js for every room: which floor of the Void is this? */
function voidOn(f, room) { const on = f >= NOTHING && f <= 55, w = on && !/^v/.test(room); if (on) app.dataset.gone = f; else delete app.dataset.gone; app.classList.toggle('vd', on); app.classList.toggle('warmr', !!w); }
Object.assign(show, {
  vanish:async ({ u }) => { const e = els[u.id]; Sound.play('hole'); pop(u, '...', 'small'); if (e && !calm) Looks.shatter(u); refresh(); info = `<b>${nick(u.key)} is gone.</b> Quick, press Remember.`; await wait(620); refresh(); },
  remember:async ({ u, gone }) => { const e = els[u.id]; Sound.play('heal'); Fx.burst(mid(u), [HEROES[u.key].color, '#fff'], gone ? 60 : 26, { up:1.6, g:-.02 }); refresh(); e?.querySelector('.pic').animate([{ filter:'brightness(4)' }, { filter:'none' }], { duration:500 / speed() }); pop(u, gone ? `${nick(u.key)}!` : 'Still here', 'heal small'); const p = PALS[(fxParts(u.key) || [u.key])[0]]; if (gone && p && p[0] !== '*') sayOver(u, p, 2600); info = ''; await wait(gone ? 520 : 260); if (u.up && !u.acted) sel = u.id; },
  nothing:async ({ u, say }) => nothingScene(u, say)
});

/* ---------- the last part of the last fight. She is at zero, and it does not matter. The game itself falls away, button by button. Then you remember. ---------- */
async function nothingScene(u, say) {
  const me = B, quick = Q.has('fast'), W = ms => new Promise(r => setTimeout(r, quick ? 6 : calm ? ms * .6 : ms)), line = t => { $('#tip').innerHTML = t; }; refresh(); Sound.music(null); info = ''; busy = true; await W(1000);
  sayOver(u, 'I told you. It is all right.', 3200); line('<b>She has no health left.</b> She does not fall.'); await W(1400);
  /* your turn: whatever you press, it is gone */
  const veil = document.createElement('div'); veil.id = 'nada'; $('#app').append(veil); app.classList.add('losing'); $('#moves').querySelectorAll('button').forEach(b => { b.disabled = false; });
  const groups = [['You hit her. <b>Nothing happens.</b> The button is gone, too.', () => [...$('#moves').querySelectorAll('.move')].slice(0, 1)], ['You try the next one.', () => [...$('#moves').querySelectorAll('.move')].slice(1)], ['There was something big that you could do. <b>What was it?</b>', () => [$('#ult'), $('#bond')]], ['You want to call somebody. <b>Who?</b>', () => [...$('#cards').children].slice(1)], ['There is somebody standing here. <b>That is you.</b>', () => [...$('#cards').children, $('#top'), $('#ask')]]];
  for (const [t, g] of groups) { await new Promise(r => { veil.onclick = r; if (quick) setTimeout(r, 6); }); if (B !== me) return veil.remove(); Sound.play('miss'); line(t); g().filter(Boolean).forEach(e => { e.style.transition = 'opacity .7s, translate .9s'; e.style.opacity = 0; e.style.translate = `${(Math.random() - .5) * 60}px 40px`; }); const h = me.heroes[groups.findIndex(q => q[0] === t) - 1]; if (h && els[h.id]) els[h.id].style.opacity = 0; await W(620); }
  app.classList.add('nada'); await W(2600);
  /* black. Then one word. */
  const own_ = me.heroes.flatMap(h => h.souls || [h.key]), used = own().used || {}, all = (me.run.friends || ORDER).filter(k => HEROES[k] && !fxParts(k) && !own_.includes(k)).sort((a, b) => (used[a] || 0) - (used[b] || 0) || Math.random() - .5), l = [...all.slice(0, 6), ...own_.slice(0, 4)], tones = [196, 220, 262, 294, 330, 392, 440, 523, 587, 659];
  veil.innerHTML = '<div class="ring"></div><p class="vl"></p><button id="rem">Remember</button>'; const ring = veil.querySelector('.ring'), vl = veil.querySelector('.vl'), btn = veil.querySelector('#rem'); vl.textContent = 'There was somebody.'; await W(1500); btn.className = 'on';
  for (const [i, k] of l.entries()) { await new Promise(r => { btn.onclick = r; if (quick) setTimeout(r, 6); }); if (B !== me) return veil.remove(); Sound.wake(); Sound.note?.(tones[i % 10]); const e = document.createElement('div'), n = l.length, a = Math.PI * (1.02 + i / Math.max(1, n - 1) * .96); e.style.cssText = `--c:${HEROES[k].color};left:${50 + Math.cos(a) * 43}%;top:${55 + Math.sin(a) * 40}%`; e.innerHTML = `<img src="${pic(k)}" alt=""><b>${nick(k)}</b>`; ring.append(e); vl.innerHTML = `<b>${HEROES[k].name}.</b> ${(PALS[k] || '').replace(/^\*|\*$/g, '')}`; veil.style.setProperty('--g', (i + 1) / n); btn.textContent = i === n - 1 ? '...' : 'Remember'; await W(420); }
  btn.className = ''; await W(1500); vl.innerHTML = 'And somebody with long hair, who sat down next to a monster, and said: <b>I will wait.</b>'; await W(quick ? 6 : 2600); Sound.play('flash'); flash('#fff', 1); shake(16);
  veil.classList.add('done'); await W(700); veil.remove(); app.classList.remove('losing', 'nada'); if (B !== me) return; ['#top', '#ask'].forEach(q => $(q).removeAttribute('style')); $('#cards').dataset.n = ''; $('#cards').innerHTML = ''; me.heroes.forEach(h => { if (els[h.id]) els[h.id].style.opacity = ''; }); els[u.id].classList.add('found'); app.dataset.gone = 'back'; Sound.music('everyone'); await banner('WE REMEMBER YOU', '', 1500); busy = false; info = '<b>' + say + '</b>'; refresh();
}

/* ---------- a question in a scene. The answer is one of the three endings. ---------- */
function askScene(q) {
  return new Promise(done => { const pick = k => { S.choice = k; const M = own(); M.ends = [...new Set([...(M.ends || []), k])]; save(); done(k); }; if (Q.has('fast')) return pick(q.opts[Math.random() * q.opts.length | 0][0]);
    sheet(`<div class="find"><img src="${pic(q.who)}" alt=""><div><h2>${q.ask}</h2></div></div>${q.opts.map(([k, t]) => `<button class="btn${q.opts[0][0] === k ? ' main' : ''}" id="o_${k}">${t}</button>`).join('')}${(own().ends || []).length ? `<p class="tip2">You have seen ${own().ends.length} of 3 endings.</p>` : ''}`, Object.fromEntries(q.opts.map(([k]) => ['o_' + k, () => pick(k)]))); });
}
