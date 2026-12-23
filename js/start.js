/* FAL125 REMAKE: switches the game on, after all files are there. */
setPerk(S.perk || null); Sound.vol.sfx = S.set.sfx; Sound.vol.music = S.set.music; Fx.calm = calm; if (Q.has('fast')) Fx.rate = 20; if (calm) { app.classList.add('calm'); Rooms.run.still = true; }
Rooms.on($('#wcv'), 'office'); Rooms.on($('#room'), 'office'); Rooms.start(); Walk.start(); Fx.on($('#fx'));
/* pictures: first only what is needed now, the rest quietly afterwards */
const seenPics = new Set(), fetchPics = l => l.forEach(k => { const p = pic(k).split('#')[0]; if (!seenPics.has(p)) { seenPics.add(p); new Image().src = p; } });
function warm() { const st = STEPS.slice(Math.max(0, S.step), S.step + 14); fetchPics([...team().flatMap(k => fxParts(k) || [k]).flatMap(k => POSES[k] ? [k, k + '_atk', k + '_ko'] : [k]), ...st.flatMap(x => x.fight || x.cast || []), ...st.some(x => x.fight?.includes('openeye')) ? ['openeye_2'] : [], ...st.some(x => x.fight?.includes('amalgam')) ? ['amalgam_2', 'amalgam_3'] : [], ...st.filter(x => x.floor).flatMap(x => Object.values(MAPS[x.floor].rooms).flatMap(q => [...(q.foe?.fight || []), ...(q.things || []).map(t => t.hero || t.sprite).filter(Boolean)])), ...st.flatMap(x => (x.fork || []).flatMap(w => w.fight))]); }
setAlts(START, ECHO); $('#ask').onclick = () => { if (!B || busy || !B.canAsk()) return; Sound.wake(); Sound.play('tap'); aim = aim === 'ask' ? null : 'ask'; mate = null; refresh(); };
fastBtn(); title(); if (Q.has('step')) { S.run = S.run || newRun(); S.step = +Q.get('step'); S.owed = false; play(); }
