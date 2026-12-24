/* FAL125 REMAKE: THE SLOW HORROR of World 7 (the author's wish: the whole Cult gets more and more terrifying, weirdcore and horrorcore mixed).
   How scary it is right now is one number, L: floor 31 = 0 ... floor 39 = 8, the last floor = 9. The last room starts friendly (0), and at half health it is 10.
   What happens on the walls: horror() in js/art.js. What you hear: under() in js/sound.js. What changes in the words: here. "Scary effects: Less" in the settings keeps everything at 2. */
const Dread = (() => {
  const IDLE = [[], [], ['Choose an entity and a move. They are waiting.'], ['Choose an entity and a move. Something counts along.'], ['Choose an entity and a move. It already knows which one.'], ['Choose an entity and a move. One of you just moved in their sleep.', 'Choose a move. Do not look at the wall.'],
    ['Choose a move. Your reflection already did.', 'Choose an entity. Count them first.'], ['Choose a move. The floor is getting warmer.', 'Choose a move. It is behind you, but it is polite.'], ['Choose a move. Somebody breathes in.', 'Choose an entity. There is one more than before.'], ['Choose a move. Do not blink.', 'Choose a move. It is holding your hand.'], ['LOOK AT IT.', 'It is so glad that you came.', 'Choose. It will watch.', 'You never left.']];
  const MOVE = [, , , , 'Your move?', 'It is waiting', 'It moved first', 'Hurry', 'Please hurry', 'Do not blink', 'LOOK AT ME'], LOST = ['Stay a while', 'Stay a while', 'You fell asleep', 'You fell asleep', 'You fell asleep', 'Good night', 'It caught up', 'Swallowed', 'Your candle is lit', 'You blinked', 'It has you'];
  let L = 0;
  const step = () => STEPS[S.step] || {}, floorNow = () => app.dataset.mode === 'battle' && fight ? fight.free && !fight.rush ? 0 : fight.floor : step().floor || STEPS.slice(S.step).find(x => x.floor)?.floor || 0;
  function set(room) {
    const on = ['battle', 'walk', 'story'].includes(app.dataset.mode), f = on ? floorNow() : 0, free = on && app.dataset.mode === 'battle' && fight?.free && !fight.rush ? FLOOR_BG.indexOf(room) : -1;
    let v = room === 'nightmare' && on ? 10 : room === 'night' ? 0 : f >= ECHO ? 0 : f >= STUDY ? Math.min(9, f - STUDY) : free >= ECHO ? 0 : free >= STUDY ? Math.min(9, free - STUDY) : 0; if (step().calm && app.dataset.mode === 'story') v = Math.min(v, 2); if (S.set.scare === 'less') v = Math.min(v, 2);
    L = v; Rooms.run.dread = v; Rooms.run.lights = S.set.scare === 'less' || calm ? 0 : 1; const tp = typeof Tape === 'undefined' ? 0 : Tape.set(on ? (f >= ECHO ? f : free >= ECHO ? free : 0) : 0, room, step().calm && app.dataset.mode === 'story'); if (typeof voidOn !== 'undefined') voidOn(on ? f || (free > 0 ? free : 0) : 0, room); Sound.dread(Math.max(v, tp)); app.dataset.dread = v; app.classList.toggle('dread', v > 3); 
  }
  const one = l => l[(B?.round || 0) % l.length];
  return { set, get L() { return L; }, tip:() => IDLE[L]?.length ? one(IDLE[L]) : typeof Tape === 'undefined' ? '' : Tape.tip(), move:() => MOVE[L] && B && B.round % 2 === 0 ? MOVE[L] : '', lost:() => L || floorNow() >= STUDY && floorNow() < ECHO ? LOST[L] : '' };
})();
Rooms.run.hook = n => Dread.set(n);
