/* FAL125 REMAKE: SPECIAL REWARDS. They last until the world ends (S.perk), and there is FUSION. */
if (typeof module !== 'undefined') Object.assign(globalThis, require('./data.js'));

const SPECIALS = {
  contract:{ n:'Recruitment contract', d:'Somebody signs up for the rest of this world, as an extra FIFTH fighter. You choose who.' },
  fusion:  { n:'Fusion cell', d:'Two entities become one, for the rest of this world. Every move is both of their moves in one. You can have up to FOUR fusions at the same time, one for every cell, and change them on the team page.' },
  pet:     { n:'Containment cage', d:'"We do not kill what we can keep." Keep one enemy from the last fight. It fights for you after every round, for the rest of this world.' },
  over:    { n:'Overtime badge', d:'One entity may move TWICE every round, for the rest of this world.' },
  type:    { n:'Other blood', d:'Give one entity a different type, for the rest of this world.' },
  battery: { n:'Stolen reactor cell', d:'Every fight starts with a full Breach bar, for the rest of this world.' },
  curse:   { n:'Page with a black seal', d:'Everybody hits 40% harder. But every enemy hits 20% harder too. For the rest of this world.' }
};

/* ---------- fusion ---------- */
const FX = (a, b) => `fx_${a}_${b}`, fxParts = k => { const m = /^fx_([a-z]+)_([a-z]+)/.exec(k || ''); return m && [m[1], m[2]]; };
const HALF = .65;   /* a fused move does both moves, each at 65% */
function fuseName(a, b) { const A = HEROES[a].name.split(' ').pop(), B = HEROES[b].name.split(' ').pop(); let i = Math.ceil(A.length / 2); while (i < A.length - 1 && !/[aeiouy]/i.test(A[i - 1])) i++; let j = Math.floor(B.length / 2); while (j > 1 && /[aeiouy]/i.test(B[j])) j--; let x = A.slice(0, i), y = B.slice(j).toLowerCase(); if (x.slice(-1).toLowerCase() === y[0]) y = y.slice(1); return x + y; }
function fuseMove(x, y) {
  const a = MOVES[x], b = MOVES[y], first = a.n.replace(/[!?]/g, '').split(' '), last = b.n.replace(/[!?]/g, '').split(' '), T = [a.target, b.target];
  return { n:`${first.length > 1 ? first.slice(0, -1).filter(w => !/^(of|the|a|full)$/i.test(w)).slice(0, 1).join(' ') || first[0] : first[0]} ${last[last.length - 1]}`.replace(/^(The|Take|Tell|Good|Try|Out|Look) /, first[first.length - 1] + ' '),
    target:T.includes('enemy') ? 'enemy' : T.includes('ally') ? 'ally' : T.includes('all') ? 'all' : 'self', cd:Math.max(a.cd || 0, b.cd || 0), ult:a.ult && 1, a:'fuse', parts:[x, y], d:`${a.n} and ${b.n} in one.` };
}
function makeFusion(a, b, name) {
  const k = FX(a, b), A = HEROES[a], B = HEROES[b]; if (!A || !B || a === b) return null;
  const ms = [0, 1, 2].map(i => { MOVES[`${k}_${i}`] = fuseMove(A.moves[i], B.moves[i]); return `${k}_${i}`; }); MOVES[k + '_u'] = fuseMove(A.ult, B.ult);
  HEROES[k] = { souls:[a, b], type:A.type, types:[...new Set([...typesOf(a), ...typesOf(b)])], name:name || fuseName(a, b), id:A.id + '+' + B.id, role:A.role === B.role ? A.role : A.role + ' + ' + B.role, title:'Fusion', color:B.color, hp:Math.round((A.hp + B.hp) / 2 * 1.3), atk:Math.round((A.atk + B.atk) / 2 * 1.1 * 10) / 10, size:A.size * 1.08, meter:null, max:0,
    how:`${A.name} and ${B.name} in one body.`, passive:`${A.name}: ${A.passive} ${B.name}: ${B.passive}`, moves:ms, ult:k + '_u' };
  if (!ORDER.includes(k)) ORDER.splice(ORDER.indexOf(a), 0, k); return k;
}
function dropFusions() { for (const k of ORDER.filter(fxParts)) { ORDER.splice(ORDER.indexOf(k), 1); } }
if (typeof module !== 'undefined') module.exports = { SPECIALS, FX, fxParts, HALF, makeFusion, dropFusions, fuseName };
