/* FAL125 REMAKE: THE LOOKS (R17). Light, air, depth and juice, on top of everything the other files draw. Nothing in here changes a rule of the game.
   1. light: every room lends its own colours to the fighters and to the panels (css: --amb, --rim, --lx)
   2. air: dust, embers, rain, petals... and beams of light, in the canvas #air
   3. juice: the camera moves in, big hits darken the room, enemies break into their own pixels, bosses get a big entrance */
const Looks = (() => {
  const air = document.createElement('canvas'); air.id = 'air'; $('#stage').append(air); const grade = document.createElement('div'); grade.id = 'grade'; $('#shaker').insertBefore(grade, $('#water')); const x = air.getContext('2d'), P = 3, css = (k, v) => app.style.setProperty(k, v);
  /* what flies around in which room: kind, how many, colour, [beams of light: how many, colour] */
  const KIND = {
    cell:['dust', 34, '#ffb0b8', 2, '#ff4a5a'], lab:['dust', 34, '#cfeaff', 3, '#9adfff'], vent:['dust', 60, '#d8d0c0', 2, '#ffe0a0'], reactor:['ember', 44, '#7dff9a', 2, '#5dff74'], canteen:['dust', 30, '#ffe8c0', 3, '#ffe0a0'], archive:['dust', 60, '#ffe2b0', 3, '#ffd890'], office:['dust', 40, '#ff9aa4', 3, '#e0364a'], core:['ember', 60, '#ff6a7a', 4, '#ff3a4a'], alarm:['dust', 40, '#ff9aa4', 3, '#ff3a4a'], recovery:['dust', 40, '#cfeaff', 2, '#b8e0ff'], tower:['dust', 30, '#ffd0d0', 3, '#ff5a6a'], ledger:['dust', 50, '#ffe2b0', 3, '#ffd890'], block:['dust', 30, '#cfe0ff', 2, '#9ab8ff'],
    drain:['drip', 26, '#8ff0dc', 2, '#6adcc8'], pipe:['drip', 26, '#8ff0dc', 2, '#6adcc8'], pump:['drip', 24, '#8fd8f0', 2, '#6ac0dc'], boiler:['ember', 50, '#ffb04a', 2, '#ff8a3a'], closet:['dust', 30, '#e8e0ff', 1, '#c8b0ff'], dorm:['dust', 30, '#cfe0ff', 2, '#a8c0ff'], spore:['float', 60, '#d8b0ff', 3, '#b080ff'], church:['float', 40, '#ffe0a0', 3, '#ffd070'],
    fence:['snow', 34, '#ffffff', 1, '#fff0c0'], forest:['fly', 26, '#c8ff8a', 2, '#a8c8ff'], village:['fly', 18, '#ffe28a', 1, '#c0a8ff'], road:['dust', 26, '#ffffff', 0, '#fff'], gate:['ember', 30, '#ffd86a', 3, '#ffd86a'], lake:['fly', 20, '#a8e0ff', 1, '#a8c8ff'],
    welcome:['petal', 30, '#ff9ac0', 3, '#fff2c0'], dining:['dust', 26, '#fff2d0', 3, '#fff2c0'], sleep:['float', 26, '#c8d0ff', 2, '#a8b8ff'], garden:['petal', 36, '#ffd86a', 3, '#fff2c0'], stairs:['dust', 40, '#ffd890', 2, '#ffd070'], day:['petal', 16, '#ffffff', 2, '#fff2c0'], grass:['petal', 20, '#ffffff', 2, '#fff2c0'], sky:['float', 24, '#ffffff', 2, '#fff2c0'], house:['dust', 30, '#ffe0b0', 2, '#ffe0a0'],
    hollow:['petal', 26, '#fff', 2, '#fff2c0'], openhouse:['dust', 30, '#ffe8b0', 3, '#ffe0a0'], yellow:['dust', 60, '#fff0a0', 2, '#fff08a'], dreamwing:['float', 40, '#ffd0ff', 3, '#ffc8ff'], pews:['float', 30, '#ffd070', 4, '#ffcf6a'], party:['confetti', 30, '#ff7ab0', 2, '#fff2c0'], booth:['dust', 30, '#ffc0a0', 2, '#ffb080'], zero:['dust', 40, '#ffffff', 1, '#ffffff'], rainbow:['confetti', 40, '#8ad0ff', 3, '#ffffff'], circle:['float', 40, '#c0a0ff', 2, '#b090ff'], tiles:['dust', 26, '#d0fff0', 2, '#c0fff0'], tongue:['drip', 30, '#ff8a9a', 1, '#ff5a6a'], vigil:['ember', 60, '#ffb04a', 2, '#ff9a3a'], schism:['ember', 40, '#ff5a6a', 3, '#ff3a4a'], night:['snow', 26, '#c0a8ff', 1, '#c0a8ff'], nightmare:['ember', 60, '#ff3a4a', 1, '#ff1a2a']
  }, WETFLOOR = 'drain pipe pump block lab reactor core recovery alarm tower sleep tiles zero vigil church lake night'.split(' ');
  let lite = false, slow = 16, count = 0, prev = 0, bits = [], room = '', kind = KIND.cell, last = 0; const R = (a, b) => a + Math.random() * (b - a);
  const born = first => { const k = kind[0], W = air.width, H = air.height, b = { x:R(0, W), y:R(0, H), z:R(.4, 1.6), t:R(0, 9), c:kind[2] }; if (first) return b; if (k === 'ember' || k === 'float') b.y = H + 3; else if (k !== 'dust' && k !== 'fly') b.y = -3; else b.y = R(0, H); return b; };
  const rgb = (r, g, b) => `rgb(${r | 0},${g | 0},${b | 0})`;
  /* looks at the painted room: which colour does it have, and where does the light come from? */
  function light(tries = 0) {
    try { const c = document.createElement('canvas'); c.width = 24; c.height = 14; const y = c.getContext('2d', { willReadFrequently:true }); y.drawImage(Rooms.run.cv, 0, 0, 24, 14); const d = y.getImageData(0, 0, 24, 9).data; let sum = [0, 0, 0], best = [0, 0, 0], n = 0, bx = 0, bw = 0, top = -1;
      for (let i = 0; i < d.length; i += 4) { const v = [d[i], d[i + 1], d[i + 2]], l = v[0] * .4 + v[1] * .45 + v[2] * .15, sat = Math.max(...v) - Math.min(...v); v.forEach((q, j) => sum[j] += q); n++; const w = Math.pow(l / 255, 4); bx += (i / 4 % 24) * w; bw += w; if (l + sat * .6 > top) { top = l + sat * .6; best = v; } }
      if (!top && tries < 5) return setTimeout(() => light(tries + 1), 120); const m = Math.max(...best, 1), a = sum.map(q => q / n), am = Math.max(...a, 1); css('--rim', rgb(...best.map(q => 90 + q / m * 165))); css('--amb', rgb(...a.map(q => q / am * 200 + 20))); css('--lx', Math.round(bx / (bw || 1) / 23 * 100) + '%'); app.classList.toggle('lit-r', bx / (bw || 1) > 12); app.classList.toggle('bright', (a[0] + a[1] + a[2]) / 3 > 118);
    } catch (e) {}
  }
  function enter(name) { room = name; kind = KIND[name] || KIND.cell; app.classList.toggle('shine', WETFLOOR.includes(name)); bits = []; setTimeout(light, 110); }
  function size() { air.width = Math.max(1, Math.ceil(air.clientWidth / P)); air.height = Math.max(1, Math.ceil(air.clientHeight / P)); bits = []; }
  function frame(ms) {
    requestAnimationFrame(frame);
    /* a slow phone: after three stuttering seconds the expensive effects go away (class lite), the game itself stays the same */
    if (!lite && !document.hidden) { const d = ms - prev; if (d < 400) { slow = slow * .985 + d * .015; if (++count > 150 && slow > 42 && !Q.has('full')) { lite = true; app.classList.add('lite'); } } } prev = ms;
    if (document.hidden || ms - last < (lite ? 90 : 33) || $('#sheet').classList.contains('on')) return; last = ms;
    const W = air.width, H = air.height, t = ms / 1000, [k, n, c, beams, bc] = kind, want = Math.round(n * Math.min(1.4, W * H / 90000 + .35)); x.clearRect(0, 0, W, H);
    /* beams of light, slowly moving */
    x.globalCompositeOperation = 'lighter'; for (let i = 0; i < beams; i++) { const a = .055 + .03 * Math.sin(t * .4 + i * 2.1), cx = W * (.18 + i / Math.max(1, beams) * .8) + Math.sin(t * .13 + i * 1.7) * W * .05, w = W * (.05 + .025 * (i % 3)), g = x.createLinearGradient(0, 0, 0, H * .9); g.addColorStop(0, bc); g.addColorStop(1, 'transparent'); x.globalAlpha = a; x.fillStyle = g; x.beginPath(); x.moveTo(cx - w * .5, 0); x.lineTo(cx + w * .5, 0); x.lineTo(cx + w * 1.7 - W * .14, H); x.lineTo(cx - w * 1.7 - W * .14, H); x.fill(); }
    x.globalCompositeOperation = 'source-over'; while (bits.length < want) bits.push(born(bits.length < want && !bits.full)); bits.full = 1;
    for (const b of bits) {
      b.t += .033; const s = b.z > 1.25 ? 2 : 1; let a = .5, col = c, w = s, h = s;
      if (k === 'dust') { b.x += .12 * b.z + Math.sin(b.t) * .08; b.y += Math.sin(b.t * .7) * .12; a = .18 + .22 * Math.sin(b.t * 1.3) ** 2; } else if (k === 'ember') { b.y -= .55 * b.z; b.x += Math.sin(b.t * 2) * .35; a = .35 + .5 * Math.random(); } else if (k === 'float') { b.y -= .2 * b.z; b.x += Math.sin(b.t) * .22; a = .25 + .4 * Math.sin(b.t * 1.5) ** 2; w = h = s + 1; }
      else if (k === 'drip') { b.y += 3.4 * b.z; a = .4; w = 1; h = 4; } else if (k === 'snow') { b.y += .4 * b.z; b.x += Math.sin(b.t) * .25 - .1; a = .45; } else if (k === 'fly') { b.x += Math.sin(b.t * .9 + b.z * 7) * .5; b.y += Math.cos(b.t * .7 + b.z * 5) * .35; a = Math.max(0, Math.sin(b.t * 1.4)) * .9; if (a > .3) { x.globalAlpha = a * .22; x.fillStyle = c; x.fillRect((b.x | 0) - 2, (b.y | 0) - 2, 5, 5); } w = h = 1; }
      else { b.y += .45 * b.z; b.x -= .5 * b.z + Math.sin(b.t * 2) * .3; a = .75; w = Math.abs(Math.sin(b.t * 2.4)) * 3 + 1 | 0; h = 2; if (k === 'confetti') col = ['#ff5a7a', '#ffd25a', '#5ac8ff', '#7dff9a'][b.z * 97 % 4 | 0]; }
      if (b.x < -4) b.x = W + 3; if (b.x > W + 4) b.x = -3; if (b.y < -6 || b.y > H + 6) { Object.assign(b, born()); continue; } x.globalAlpha = a; x.fillStyle = col; x.fillRect(b.x | 0, b.y | 0, w, h);
    }
    x.globalAlpha = 1;
  }
  /* the camera moves in on somebody, and back */
  let camT; function cam(u, z = 1.07, ms = 520) { if (calm || tall() || Q.has('fast')) return; const e = els[u?.id], s = $('#shaker'); if (!e) return; const a = e.getBoundingClientRect(), b = $('#stage').getBoundingClientRect(); s.style.transformOrigin = `${(a.left + a.width / 2 - b.left) / b.width * 100}% ${(a.top + a.height / 2 - b.top) / b.height * 100}%`; s.style.scale = z; clearTimeout(camT); camT = setTimeout(() => s.style.scale = 1, ms / speed()); }
  let impT; function impact(ms = 130) { if (calm || Q.has('fast')) return; app.classList.add('impact'); clearTimeout(impT); impT = setTimeout(() => app.classList.remove('impact'), ms); }
  /* the picture breaks into squares that fly away */
  function shatter(u) { const e = els[u.id], im = e?.querySelector('img'); if (!im?.naturalWidth || calm) return; const p = Fx.at(im), N = u.boss ? 15 : 9, sw = im.naturalWidth / N, sh = im.naturalHeight / N, w = p.w / N, h = p.h / N, T = []; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) T.push([i, j, R(-1, 1) * 46 + (i - N / 2) * 7, R(-70, -8) + (j - N / 2) * 3, R(0, .3)]); Fx.shape(u.boss ? 1300 : 720, (c, k) => { c.imageSmoothingEnabled = false; for (const [i, j, vx, vy, d] of T) { const q = Math.max(0, (k - d) / (1 - d)); if (q >= 1) continue; const s = 1 - q * .75; c.globalAlpha = 1 - q * q; c.drawImage(im, i * sw, j * sh, sw, sh, p.x - p.w / 2 + i * w + vx * q, p.y - p.h / 2 + j * h + vy * q + 74 * q * q, w * s + .6, h * s + .6); } c.globalAlpha = 1; }); return true; }
  /* a boss comes in: big, for a second and a half. The fight is already there behind it. */
  function entrance(k, place_) { const f = FOES[k]; if (!f || Q.has('fast')) return; const e = document.createElement('div'); e.id = 'entrance'; e.style.setProperty('--c', (TYPES.find(t => t[0] === f.type) || [])[1] || '#e0364a'); e.innerHTML = `<i></i><i></i><img src="${pic(k)}" alt=""><div><small></small><b></b><span>${chip(f.type)}</span></div>`; e.querySelector('b').textContent = f.name; e.querySelector('small').textContent = place_ || ''; $('#stage').append(e); setTimeout(() => e.remove(), 2000 / speed()); }
  const was = Rooms.run.hook; Rooms.run.hook = n => { was?.(n); enter(n); }; new ResizeObserver(size).observe(air); size(); if (!calm) requestAnimationFrame(frame);
  return { cam, impact, shatter, entrance, light, get room() { return room; } };
})();
/* the little picture on a move: what does it do? */
const moveKind = k => { const m = MOVES[k], d = m.d; if (m.ult) return 'big'; if (m.parts) return 'fuse'; return m.target === 'enemy' ? 'hit' : /heal/i.test(d) ? 'heal' : /armor|half damage|safe|take .* less|all single attacks/i.test(d) ? 'guard' : /damage|hit|enem/i.test(d) && m.target !== 'ally' ? 'hit' : 'trick'; };
const KINDS = { hit:['sword', '#c8323f'], heal:['heart', '#2a8a4e'], guard:['guard', '#3f64a8'], trick:['eye', '#7a3ab0'], fuse:['tie', '#a83a80'], big:['rage', '#c8323f'] }, kindIcon = k => { const [i, c] = KINDS[moveKind(k)]; return `<span class="ki" style="--k:${c}"><img src="${Icons(i)}" alt=""></span>`; };
