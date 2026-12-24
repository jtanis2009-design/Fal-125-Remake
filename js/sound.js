/* FAL125 REMAKE: every sound and song is made by the browser, there are no sound files. */
const Sound = (() => {
  let ac, sfx, mus, noise, timer, song = null, step = 0, next = 0, dread = 0; const vol = { sfx:.7, music:.45 };
  function wake() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A();
    const c = ac.createDynamicsCompressor(); c.connect(ac.destination); sfx = ac.createGain(); mus = ac.createGain(); sfx.connect(c); mus.connect(c); sfx.gain.value = vol.sfx; mus.gain.value = vol.music * .5;
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    timer = setInterval(tick, 60);
  }
  function tone(f, f2, len, type = 'square', g = .2, at = 0, out = sfx) { if (!ac) return; const t = Math.max(ac.currentTime, at || 0), o = ac.createOscillator(), v = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + len); v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(v); v.connect(out); o.start(t); o.stop(t + len + .02); }
  function hiss(len, f, g = .3, at = 0, out = sfx, q = .8) { if (!ac) return; const t = Math.max(ac.currentTime, at || 0), s = ac.createBufferSource(), b = ac.createBiquadFilter(), v = ac.createGain(); s.buffer = noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.0008, t + len); s.connect(b); b.connect(v); v.connect(out); s.start(t, Math.random() * .4, len + .02); }
  const S = {
    tap:() => tone(520, 700, .05, 'square', .06), talk:p => tone(p || 220, (p || 220) * .9, .035, 'triangle', .1), hit:() => { hiss(.12, 900, .5); tone(170, 50, .13, 'square', .22); }, big:() => { hiss(.35, 350, .9); tone(120, 30, .4, 'sawtooth', .35); },
    slash:() => hiss(.14, 3200, .5), bite:() => { tone(300, 60, .1, 'sawtooth', .25); hiss(.09, 1500, .5); }, beam:() => { tone(900, 140, .4, 'sawtooth', .2); hiss(.4, 2200, .25); }, zap:() => { tone(1400, 200, .15, 'square', .14); hiss(.12, 5000, .3); }, eye:() => tone(880, 1500, .16, 'sine', .22), demon:() => tone(140 + Math.random() * 260, 60, .14, 'sawtooth', .16),
    heal:() => [523, 659, 784].forEach((f, i) => tone(f, 0, .2, 'triangle', .16, ac && ac.currentTime + i * .06)), hole:() => { tone(300, 28, .9, 'sine', .5); hiss(.8, 200, .5); }, miss:() => hiss(.2, 6000, .22), charge:() => tone(200, 800, .3, 'triangle', .2), warn:() => [0, .16].forEach(d => tone(330, 320, .12, 'square', .13, ac && ac.currentTime + d)),
    down:() => tone(330, 50, .6, 'triangle', .4), broke:() => { hiss(.3, 4200, .6); tone(1000, 90, .3, 'square', .2); }, ult:() => { tone(80, 640, .5, 'sawtooth', .28); hiss(.6, 700, .4); }, win:() => [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, 0, .3, 'square', .1, ac && ac.currentTime + i * .1)), page:() => hiss(.18, 2600, .3), flash:() => { hiss(.7, 500, .7); tone(60, 24, .8, 'sine', .6); },
    /* R24. The advisory tone is our own (two low notes that do not fit together), never a real emergency signal. */
    adv:soft => { const t = ac.currentTime; hiss(.25, 3000, .3); if (soft) { hiss(2.4, 700, .12, t + .1, sfx, 3); return tone(48, 44, 2.2, 'sine', .35, t); } for (let i = 0; i < 3; i++) { tone(207, 205, .42, 'sawtooth', .1, t + .2 + i * .52); tone(293, 291, .42, 'sawtooth', .09, t + .2 + i * .52); } }, static:() => { hiss(.22, 4200, .32); hiss(.12, 900, .3); },
    knock:() => [0, .42, .84].forEach(d => { const t = ac.currentTime + d; tone(96, 44, .16, 'triangle', .8, t); hiss(.06, 300, .7, t); }), breath:() => { const t = ac.currentTime; hiss(1.5, 520, .16, t, sfx, 2.4); hiss(1.8, 340, .2, t + 1.5, sfx, 2.4); },
    whisper:() => { const t = ac.currentTime; for (let i = 0; i < 7; i++) hiss(.1 + Math.random() * .16, 1400 + Math.random() * 2600, .1, t + i * .17 + Math.random() * .05, sfx, 6); }, cut:() => { const t = ac.currentTime; tone(70, 26, 1.7, 'sawtooth', .5, t); tone(103, 31, 1.6, 'sawtooth', .3, t); hiss(1.6, 260, .7, t); hiss(1.2, 2100, .2, t, sfx, 5); }
  };
  /* the higher the dread, the more the tune is out of tune */
  const n = m => 440 * 2 ** ((m - 69 - dread * .05 + Math.sin(step * .37) * dread * .035) / 12);
  /* under the music: a deep hum, a heart, steps that are not yours, a whisper, three knocks */
  function under(d) { const L = dread; if (!L) return; if (step % 16 === 0) tone(41 - L * .8, 38 - L * .8, d * 17, 'sine', .05 + L * .035, next, mus); if (L > 2 && step % 8 === 0) { tone(58, 34, .16, 'sine', .1 + L * .05, next, mus); tone(52, 30, .2, 'sine', .08 + L * .04, next + .2, mus); } if (L > 3 && Math.random() < .006 * L) hiss(1.6 + Math.random(), 1500 + Math.random() * 2600, .02 + L * .012, next, mus, 5); if (L > 4 && Math.random() < .004 * L) [0, .32, .64].forEach(k => { tone(92, 48, .12, 'triangle', .42, next + k, mus); }); if (L > 5 && Math.random() < .005 * L) for (let i = 0; i < 5; i++) hiss(.07, 260, .3, next + i * .46, mus); if (L > 6 && Math.random() < .004 * L) tone(660 + Math.random() * 300, 190, 2.4, 'sine', .05 + L * .008, next, mus); }
  /* bpm, bass line, tune (0 = rest), drums, wave */
  const SONGS = {
    title:{ bpm:74, b:[33, 0, 0, 33, 0, 0, 40, 0, 29, 0, 0, 29, 0, 0, 36, 0], t:[69, 0, 72, 0, 76, 0, 0, 75, 0, 0, 72, 0, 69, 0, 0, 0, 65, 0, 69, 0, 72, 0, 0, 71, 0, 0, 68, 0, 64, 0, 0, 0], w:'triangle' },
    story:{ bpm:62, b:[33, 0, 0, 0, 0, 0, 0, 0, 31, 0, 0, 0, 0, 0, 0, 0, 29, 0, 0, 0, 0, 0, 0, 0, 28, 0, 0, 0, 0, 0, 0, 0], t:[0, 0, 64, 0, 0, 72, 0, 0, 0, 0, 71, 0, 0, 0, 0, 0, 0, 0, 60, 0, 0, 69, 0, 0, 0, 0, 68, 0, 0, 0, 0, 0], w:'sine' },
    fight:{ bpm:128, b:[33, 33, 45, 33, 33, 45, 33, 43, 29, 29, 41, 29, 31, 31, 43, 35], t:[69, 0, 72, 71, 0, 69, 0, 64, 65, 0, 69, 67, 0, 71, 0, 74, 72, 0, 76, 74, 0, 72, 0, 69, 65, 0, 72, 69, 71, 0, 68, 0], d:1, w:'square' },
    deep:{ bpm:120, b:[28, 28, 40, 28, 28, 34, 28, 40, 24, 24, 36, 24, 27, 27, 39, 27], t:[64, 0, 67, 0, 70, 0, 69, 67, 0, 0, 63, 0, 64, 0, 0, 0, 72, 0, 70, 0, 67, 0, 66, 64, 0, 0, 63, 0, 59, 0, 0, 0], d:1, w:'square' },
    sewer:{ bpm:112, b:[31, 0, 31, 43, 0, 31, 34, 0, 27, 0, 27, 39, 0, 27, 30, 29], t:[67, 0, 0, 70, 0, 0, 74, 73, 0, 70, 0, 0, 67, 0, 66, 0, 63, 0, 0, 67, 0, 0, 70, 69, 0, 67, 0, 0, 62, 0, 61, 0], d:1, w:'triangle' },
    king:{ bpm:138, b:[31, 31, 43, 31, 30, 30, 42, 30, 27, 27, 39, 27, 26, 26, 38, 30], t:[79, 0, 74, 0, 70, 0, 74, 0, 78, 0, 74, 0, 69, 0, 74, 0, 75, 0, 70, 0, 67, 0, 70, 0, 74, 73, 72, 69, 66, 0, 62, 0], d:2, w:'sawtooth' },
    night:{ bpm:104, b:[33, 0, 0, 40, 0, 0, 36, 0, 31, 0, 0, 38, 0, 0, 35, 0], t:[0, 0, 76, 0, 0, 72, 0, 74, 0, 0, 71, 0, 0, 0, 67, 0, 0, 0, 72, 0, 0, 69, 0, 71, 0, 0, 68, 0, 64, 0, 0, 0], d:1, w:'triangle' },
    gate:{ bpm:142, b:[33, 33, 45, 33, 32, 32, 44, 32, 31, 31, 43, 31, 30, 30, 42, 28], t:[81, 0, 76, 0, 72, 76, 0, 0, 80, 0, 76, 0, 71, 76, 0, 0, 79, 0, 74, 0, 71, 74, 0, 0, 78, 77, 76, 74, 72, 71, 68, 0], d:2, w:'square' },
    haven:{ bpm:96, b:[36, 0, 43, 0, 43, 0, 41, 0, 48, 0, 48, 0, 38, 0, 45, 0, 45, 0, 43, 0, 47, 0, 47, 0], t:[76, 0, 79, 0, 84, 0, 83, 0, 81, 0, 77, 0, 74, 0, 77, 0, 81, 0, 79, 0, 76, 0, 74, 0], w:'triangle' },
    host:{ bpm:144, b:[36, 0, 43, 43, 0, 43, 35, 0, 42, 42, 0, 42, 34, 0, 41, 41, 0, 41, 33, 0, 40, 40, 32, 31], t:[84, 0, 79, 0, 76, 0, 83, 0, 78, 0, 75, 0, 82, 0, 77, 0, 74, 0, 81, 80, 79, 78, 77, 76], d:2, w:'square' },
    order:{ bpm:126, b:[28, 28, 28, 0, 28, 28, 40, 0, 27, 27, 27, 0, 27, 27, 39, 0], t:[64, 0, 0, 0, 64, 0, 0, 0, 67, 0, 66, 0, 63, 0, 0, 0, 64, 0, 0, 0, 71, 0, 70, 0, 67, 0, 63, 0, 60, 0, 59, 0], d:1, w:'square' },
    fal:{ bpm:152, b:[28, 28, 40, 28, 31, 31, 43, 31, 27, 27, 39, 27, 26, 26, 38, 23], t:[76, 0, 75, 0, 71, 0, 67, 71, 79, 0, 78, 0, 74, 0, 71, 74, 75, 0, 74, 0, 70, 0, 67, 70, 74, 73, 71, 68, 66, 65, 64, 0], d:2, w:'sawtooth' },
    hollow:{ bpm:88, b:[36, 0, 43, 0, 40, 0, 43, 0, 41, 0, 48, 0, 45, 0, 48, 0, 36, 0, 43, 0, 40, 0, 43, 0, 42, 0, 49, 0, 43, 0, 43, 0], t:[72, 0, 0, 76, 79, 0, 0, 0, 81, 0, 79, 0, 77, 0, 0, 0, 72, 0, 0, 76, 79, 0, 0, 0, 78, 0, 0, 0, 77, 78, 77, 0], w:'triangle' },
    flock:{ bpm:138, b:[33, 0, 33, 45, 0, 33, 45, 0, 32, 0, 32, 44, 0, 32, 44, 0, 30, 0, 30, 42, 0, 30, 42, 0, 28, 28, 40, 28, 29, 29, 41, 32], t:[69, 0, 72, 0, 76, 0, 75, 0, 68, 0, 71, 0, 76, 0, 74, 0, 66, 0, 69, 0, 73, 0, 72, 0, 64, 65, 68, 71, 72, 71, 68, 65], d:2, w:'square' },
    cult:{ bpm:92, b:[28, 0, 0, 0, 35, 0, 0, 0, 34, 0, 0, 0, 29, 0, 0, 0, 28, 0, 0, 0, 35, 0, 0, 0, 36, 0, 0, 0, 34, 0, 33, 0], t:[64, 0, 0, 67, 0, 0, 71, 0, 70, 0, 0, 67, 0, 0, 65, 0, 64, 0, 0, 67, 0, 0, 76, 0, 75, 0, 72, 0, 70, 0, 69, 0], w:'sine', d:1 },
    elder:{ bpm:142, b:[28, 28, 0, 28, 40, 0, 28, 0, 29, 29, 0, 29, 41, 0, 29, 0, 34, 34, 0, 34, 46, 0, 34, 0, 33, 33, 0, 33, 32, 0, 29, 0], t:[76, 0, 79, 0, 83, 0, 82, 0, 77, 0, 81, 0, 84, 0, 82, 0, 70, 0, 74, 0, 82, 0, 79, 0, 81, 0, 80, 0, 77, 0, 76, 0], d:2, w:'square' },
    eye:{ bpm:160, b:[28, 28, 40, 28, 28, 29, 41, 29, 28, 28, 40, 28, 34, 34, 46, 35], t:[88, 0, 0, 87, 0, 0, 83, 0, 82, 0, 0, 83, 0, 87, 0, 0, 76, 79, 83, 88, 0, 87, 0, 83, 82, 0, 79, 0, 77, 0, 76, 0], d:2, w:'sawtooth' },
    /* World 8: the title song and the first fight song, but broken. Then the copies. Then everybody together. */
    glitch:{ bpm:112, b:[33, 0, 33, 33, 0, 0, 40, 0, 32, 32, 32, 0, 0, 0, 39, 0, 29, 0, 29, 29, 0, 0, 36, 0, 28, 28, 28, 28, 0, 0, 0, 0], t:[69, 0, 72, 0, 76, 76, 76, 0, 0, 0, 72, 0, 69, 0, 0, 0, 65, 0, 69, 0, 72, 72, 72, 72, 0, 0, 68, 0, 64, 0, 63, 0], w:'square', d:1 },
    copy:{ bpm:134, b:[33, 33, 45, 33, 33, 45, 33, 43, 32, 32, 44, 32, 31, 31, 43, 35], t:[69, 0, 72, 71, 0, 69, 0, 64, 65, 0, 69, 67, 0, 71, 0, 75, 72, 72, 76, 75, 0, 72, 0, 69, 65, 65, 72, 69, 70, 0, 68, 0], d:2, w:'square' },
    amalgam:{ bpm:156, b:[26, 26, 38, 26, 28, 28, 40, 28, 25, 25, 37, 25, 24, 24, 36, 31], t:[74, 0, 81, 0, 80, 0, 77, 74, 76, 0, 83, 0, 82, 0, 79, 76, 73, 0, 80, 0, 79, 0, 76, 73, 72, 75, 79, 84, 83, 79, 74, 0], d:2, w:'sawtooth' },
    everyone:{ bpm:150, b:[36, 36, 48, 36, 43, 43, 55, 43, 45, 45, 57, 45, 41, 41, 53, 43], t:[76, 0, 79, 0, 84, 0, 83, 79, 83, 0, 79, 0, 74, 0, 79, 0, 81, 0, 84, 0, 88, 0, 86, 84, 81, 0, 84, 0, 83, 0, 79, 0], d:2, w:'square' },
    /* World 9 */
    trail:{ bpm:92, b:[33, 0, 40, 45, 0, 40, 31, 0, 38, 43, 0, 38, 29, 0, 36, 41, 0, 36, 28, 0, 35, 40, 0, 32], t:[69, 0, 71, 72, 0, 76, 74, 0, 71, 67, 0, 0, 69, 0, 72, 77, 0, 76, 71, 0, 68, 64, 0, 0], w:'triangle' },
    hive:{ bpm:100, b:[28, 0, 28, 28, 0, 28, 28, 0, 28, 0, 28, 28, 0, 29, 28, 0], t:[64, 0, 0, 0, 65, 0, 64, 0, 0, 0, 0, 0, 71, 0, 70, 0, 64, 0, 0, 0, 65, 0, 67, 0, 0, 0, 0, 0, 59, 0, 60, 0], w:'sine', d:1 },
    ring:{ bpm:150, b:[33, 45, 45, 28, 44, 44, 29, 41, 41, 28, 40, 40], t:[76, 0, 72, 75, 0, 71, 77, 0, 72, 76, 74, 71, 69, 0, 72, 68, 0, 71, 65, 0, 69, 68, 71, 76], d:2, w:'square' },
    mother:{ bpm:140, b:[28, 28, 40, 28, 29, 29, 41, 29, 28, 28, 40, 28, 27, 27, 39, 35], t:[76, 0, 0, 77, 0, 76, 0, 71, 77, 0, 0, 79, 0, 77, 0, 72, 76, 0, 0, 83, 0, 82, 0, 76, 75, 0, 78, 0, 71, 0, 70, 0], d:2, w:'sawtooth' },
    shell:{ bpm:164, b:[28, 40, 28, 40, 31, 43, 31, 43, 29, 41, 29, 41, 35, 47, 34, 33], t:[88, 0, 83, 88, 0, 87, 83, 0, 86, 0, 83, 79, 0, 78, 79, 0, 77, 0, 81, 84, 0, 83, 81, 0, 83, 82, 81, 80, 79, 78, 77, 75], d:2, w:'sawtooth' },
    /* World 10: three notes and a lot of nothing. Then her own song: the title song, backwards. */
    void:{ bpm:46, b:[33, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 28, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], t:[0, 0, 0, 0, 76, 0, 0, 0, 0, 0, 0, 72, 0, 0, 0, 0, 0, 0, 0, 0, 71, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], w:'sine' },
    lost:{ bpm:126, b:[33, 0, 33, 45, 0, 33, 40, 0, 31, 0, 31, 43, 0, 31, 38, 0, 29, 0, 29, 41, 0, 29, 36, 0, 28, 0, 28, 40, 0, 32, 35, 0], t:[76, 0, 0, 75, 0, 0, 71, 0, 74, 0, 0, 0, 67, 0, 0, 0, 72, 0, 0, 71, 0, 0, 69, 0, 68, 0, 0, 0, 0, 0, 64, 0], w:'sine', d:1 },
    voidgirl:{ bpm:132, b:[33, 33, 45, 33, 29, 29, 41, 29, 36, 36, 48, 36, 28, 28, 40, 32], t:[64, 0, 68, 0, 71, 0, 0, 72, 0, 69, 0, 65, 0, 0, 0, 69, 0, 72, 0, 75, 0, 0, 76, 0, 72, 0, 69, 0, 76, 75, 72, 71], w:'triangle', d:1 },
    boss:{ bpm:148, b:[26, 26, 38, 26, 26, 38, 27, 39, 26, 26, 38, 26, 32, 31, 30, 29], t:[74, 0, 0, 77, 0, 75, 74, 0, 69, 0, 0, 72, 0, 71, 69, 0, 74, 0, 0, 77, 0, 80, 79, 0, 81, 80, 77, 74, 0, 68, 69, 0], d:2, w:'sawtooth' }
  };
  function tick() {
    if (!ac || !song || ac.state !== 'running') return; const s = SONGS[song], d = 60 / s.bpm / 2 * (1 + (['cult', 'glitch', 'trail', 'hive'].includes(song) ? dread * .045 : 0)); if (next < ac.currentTime - .3) next = ac.currentTime + .05;
    while (next < ac.currentTime + .2) {
      /* the tune is played in 8 parts: normal, normal, higher with an echo, quiet (only bass and drums), and so on. So a short tune does not get boring. */
      const len = s.t.length, part = Math.floor(step / len) % 8, lift = [0, 0, 0, 0, 5, 5, 3, 0][part], thin = part === 3 || part === 7, rich = part === 2 || part === 5 || part === 6, b0 = s.b[step % s.b.length], t0 = s.t[step % len], b = b0 && b0 + (lift === 5 ? 5 : lift), t = t0 && t0 + (lift === 5 ? 5 : lift);
      if (b) { tone(n(b + 12), 0, d * 1.5, 'sawtooth', .11, next, mus); tone(n(b), 0, d * 1.6, 'square', .15, next, mus); if (rich && step % 2 === 0) tone(n(b + 19), 0, d * .9, 'triangle', .07, next, mus); }
      if (t && !thin && !(['cult', 'glitch', 'trail', 'hive'].includes(song) && Math.random() < dread * .05)) { const g = s.w === 'sine' ? .22 : s.w === 'triangle' ? .2 : .06; tone(n(t), 0, d * 2.6, s.w, g, next, mus); tone(n(t) * 1.005, 0, d * 2, 'triangle', .07, next + d * .75, mus); if (rich) { tone(n(t + 12), 0, d * 1.4, 'triangle', .05, next, mus); tone(n(t - 5), 0, d * 2, 'triangle', .05, next + d * 1.5, mus); } }
      if (s.d) { const fill = step % (len * 2) >= len * 2 - 4; if (step % 4 === 0) tone(120, 35, .16, 'sine', .6, next, mus); if (step % 8 === 4 || fill) hiss(.14, 1800, fill ? .22 : .3, next, mus); if (s.d > 1 || step % 2) hiss(.03, 8000, rich ? .15 : .1, next, mus); if (s.d > 1 && rich && step % 8 === 6) tone(110, 40, .12, 'sine', .45, next, mus); }
      under(d); step++; next += d; }
  }
  return { wake, vol, note(f) { if (!ac) return; const t = ac.currentTime; tone(f, 0, 1.6, 'triangle', .22, t); tone(f * 2, 0, 1.2, 'sine', .1, t + .03); tone(f / 2, 0, 2, 'sine', .16, t); }, dread(v) { dread = v; }, set(k, v) { vol[k] = v; if (ac) (k === 'sfx' ? sfx : mus).gain.value = k === 'sfx' ? v : v * .5; }, play(k, a) { if (ac && vol.sfx && S[k]) S[k](a); }, music(k) { if (k !== song) { song = k; step = 0; } } };
})();
document.addEventListener('visibilitychange', () => { if (document.hidden) Sound._was = Sound.vol.music, Sound.set('music', 0); else if (Sound._was != null) Sound.set('music', Sound._was); });
