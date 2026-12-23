/* FAL125 REMAKE: all the numbers and words of the battles. Change things here to tune the game.
   power 1 = the fighter's ATK once. cd 2 = ready every 2nd round. */

const HEROES = {
  fuja: { type:'Cosmic', name:'Fuja', id:'0006', role:'Tank', title:'Black Hole', color:'#7aa2ff', hp:150, atk:11, size:.86,
    meter:'Stomach', max:3,
    how:'Swallows attacks meant for his friends, then eats whoever is weak.',
    passive:'The white line on an enemy health bar is his bite line. Below it, Devour eats them whole. Every attack he swallows raises the line.',
    moves:['gnaw', 'horizon', 'devour'], ult:'hole' },
  radiant: { type:'Human', name:'Radiant', id:'0007', role:'Damage', title:'Battery', color:'#5dff74', hp:100, atk:15, size:1,
    meter:'Rad', max:100,
    how:'Charges himself up. Keep the charge to burn everyone slowly, or spend it all in one beam.',
    passive:'At 60 Rad or more, he leaks: every enemy burns at the end of the round. Radiation never hurts him, it charges him.',
    moves:['slash', 'soak', 'beam'], ult:'meltdown' },
  eyianix: { type:'Demon', name:'Eyianix', id:'0008', role:'Healer', title:'Eye Spy', color:'#3fdcea', hp:95, atk:11, size:1,
    meter:null, max:0,
    how:'Sees what comes next. His eyes heal a friend and make the next attack on them miss.',
    passive:'While he stands, you see who every enemy will hit, and how hard. Once per fight he gets back up when he falls.',
    moves:['eyebolt', 'watchful', 'infused'], ult:'thousand' },
  bearer: { type:'Demon', name:'Bearer', id:'0005', role:'Damage', title:'Nine Voices', color:'#f2ee3c', hp:105, atk:15, size:1.1,
    meter:'Demons', max:9,
    how:'Wakes the demons inside him one by one, then lets them all out.',
    passive:'Careful: with all nine awake at the end of a round, nobody is steering. They break out and hit anyone, friends too.',
    moves:['blade', 'stretch', 'legion'], ult:'hands' },
  snavo: { type:'Hybrid', name:'Snavo', id:'0003', role:'Damage', title:'Four Snakes', color:'#c08bff', hp:95, atk:13, size:.98,
    meter:'Snakes', max:4,
    how:'Leaves his snakes on enemies. They bite along whenever a friend hits.',
    passive:'A snake bites once every time a friend attacks the enemy it hangs on. Below 40% health his snakes go wild and bite twice as hard.',
    moves:['lash', 'fang', 'swarm'], ult:'feast' },
  sna: { type:'Hybrid', name:'Sna', id:'0004', role:'Tank', title:'Second Skin', color:'#ff6a4a', hp:140, atk:12, size:1,
    meter:null, max:0,
    how:'Covers the whole team in living armor, and holds one enemy so tight that it can only hit him.',
    passive:'Armor stops damage before health does. At the end of a round, a quarter of his own armor turns into health.',
    moves:['claws', 'constrict', 'skin'], ult:'shell' }
};
/* from the front of the team to the back */
const ORDER = ['fuja', 'sna', 'snavo', 'bearer', 'radiant', 'eyianix'], START = ['fuja', 'bearer', 'radiant', 'eyianix'];

/* target: enemy, ally, self, all */
const MOVES = {
  gnaw:   { n:'Hungry Gnaw', target:'enemy', cd:0, d:'Bite an enemy. Heals Fuja for 50% of the damage.' },
  horizon:{ n:'Event Horizon', target:'self', cd:2, d:'This round every enemy attack is pulled into Fuja at half damage. Each one fills his Stomach.' },
  devour: { n:'Devour', target:'enemy', cd:2, d:'Eats an enemy below the white line. Gone, and Fuja heals and grows. Otherwise a strong hit.' },
  slash:  { n:'Claw Slash', target:'enemy', cd:0, d:'Slash an enemy. +20 Rad.' },
  soak:   { n:'Soak Up', target:'self', cd:2, d:'+45 Rad. The next hit on Radiant does half damage.' },
  beam:   { n:'Radiation Beam', target:'enemy', cd:0, need:30, d:'Spends ALL Rad. More Rad, more damage. At 80 Rad it hits every enemy.' },
  eyebolt:{ n:'Eye Bolt', target:'enemy', cd:0, d:'Shoots and marks an enemy. The next hit on a marked enemy does +50%.' },
  watchful:{ n:'Watchful Eye', target:'ally', cd:0, d:'Heals a friend for 18%. The next attack on them misses.' },
  infused:{ n:'Infused Eyes', target:'all', cd:3, d:'Heals everyone for 15%, removes everything bad, and stings every enemy.' },
  blade:  { n:'Blade Arm', target:'enemy', cd:0, d:'A strong cut. Wakes 1 demon, or 2 if the enemy was marked.' },
  stretch:{ n:'Stretch Arm', target:'enemy', cd:2, d:'Hits an enemy and the one next to it. Wakes 2 demons.' },
  legion: { n:'Legion Unleashed', target:'all', cd:0, need:3, d:'Every awake demon jumps out and hits a random enemy. Then they sleep again.' },
  lash:   { n:'Serpent Lash', target:'enemy', cd:0, d:'Hits an enemy and leaves a snake on it.' },
  fang:   { n:'Four-Headed Bite', target:'enemy', cd:2, d:'Calls all snakes back. The more snakes were out, the harder they all bite this enemy.' },
  swarm:  { n:'Snake Swarm', target:'all', cd:3, d:'Hits every enemy and leaves a snake on each, as long as he has snakes.' },
  claws:  { n:'Symbiote Claws', target:'enemy', cd:0, d:'Slash an enemy. Sna grows 14 armor.' },
  constrict:{ n:'Constrict', target:'enemy', cd:2, d:'Hits and holds an enemy. Its attack this round does half damage and can only go to Sna.' },
  skin:   { n:'Shared Skin', target:'all', cd:3, d:'Every friend gets 20 armor.' },
  feast:    { n:'Ouroboros Feast', ult:1, target:'all', d:'The snakes grow huge and bite every enemy. Then one stays on each.' },
  shell:    { n:'Symbiotic Shell', ult:1, target:'all', d:'Every friend heals 20% and gets 45 armor.' },
  hole:     { n:'Black Hole Maw', ult:1, target:'all', d:'Hits every enemy hard and eats all below the white line. Fuja swallows every attack this round.' },
  meltdown: { n:'Meltdown', ult:1, target:'all', d:'Huge damage to every enemy. Radiant is full of Rad afterwards.' },
  thousand: { n:'Thousand Eyes Open', ult:1, target:'all', d:'Heals everyone for 35%, the next attack on each friend misses, and every enemy is marked.' },
  hands:    { n:'Legion of Hands', ult:1, target:'all', d:'All nine agree for once. Nine heavy hits, and the demons stay awake.' }
};

/* What the little signs on a fighter mean */
const SIGNS = {
  mark:  ['Marked', 'The next hit does +50%.'],
  eye:   ['Eye', 'The next attack misses.'],
  rad:   ['Irradiated', 'Loses health at the end of every round.'],
  tangle:['Tangled', 'The next move does half damage.'],
  brace: ['Braced', 'The next hit does half damage.'],
  pull:  ['Pulling', 'Every attack goes to Fuja this round.'],
  guard: ['Shield', 'Takes half damage this round.'],
  mirror:['Mirror', 'Whoever hits it gets hurt too.'],
  rage:  ['Angry', 'Hits 35% harder.'],
  lock:  ['Locked up', 'Cannot move for one round.'],
  spore: ['Spores', 'Loses health at the end of every round. Water washes it off.'],
  armor: ['Armor', 'Stops this much damage.'],
  snake: ['Snakes', 'Bite along when a friend of Snavo attacks.'],
  grip:  ['Held', 'Can only hit Sna this round, for half damage.']
};

/* ENEMIES. Every move is a small list of what it does:
   hit = power, who = one | all | weak, put = sign left on the target, self/squad = sign on itself / everyone,
   heal = heals the most hurt enemy, call = brings in another enemy, charge = a big attack you can BREAK by doing that much of its health in damage */
const FOES = {
  drone:  { type:'Machine', name:'Guard Drone', hp:56, atk:10, size:.8, float:1, moves:[{ n:'Stun round', hit:1, fx:'zap' }, { n:'Net shot', hit:.6, put:'tangle', fx:'zap' }] },
  husk:   { type:'Human', name:'Husk', hp:46, atk:12, size:.86, moves:[{ n:'Lunge', hit:1, fx:'claw' }] },
  medic:  { type:'Machine', name:'Repair Drone', hp:58, atk:8, size:.8, moves:[{ n:'Repair', heal:.28 }, { n:'Welding spark', hit:1, fx:'zap' }] },
  riot:   { type:'Human', name:'Riot Guard', hp:92, atk:10, size:.98, moves:[{ n:'Bash', hit:1, fx:'bash' }, { n:'Shield wall', squad:'guard' }, { n:'Bash', hit:1.2, fx:'bash' }] },
  spotter:{ type:'Demon', name:'Spotter', hp:52, atk:9, size:.9, moves:[{ n:'Paint target', hit:.5, put:'mark', fx:'eye' }, { n:'Shot', hit:1.2, fx:'eye' }] },
  bomber: { type:'Human', name:'Bomb Husk', hp:44, atk:16, size:.82, moves:[{ n:'Fuse: 2 left', wait:1 }, { n:'Fuse: 1 left', wait:1 }, { n:'EXPLODES', hit:1.25, who:'all', die:1, fx:'burst' }] },
  leaker: { type:'Hybrid', name:'Leaker', hp:72, atk:9, size:.92, moves:[{ n:'Spit', hit:1, put:'rad', fx:'rad' }, { n:'Toxic cloud', hit:.4, who:'all', put:'rad', fx:'rad' }] },
  crawler:{ type:'Machine', name:'Cable Crawler', hp:62, atk:10, size:.95, moves:[{ n:'Entangle', hit:.7, put:'tangle', fx:'zap' }, { n:'Zap', hit:1.2, fx:'zap' }] },
  hound:  { type:'Animalistic', name:"Warden's Hound", hp:48, atk:12, size:.84, moves:[{ n:'Bite', hit:1, fx:'claw' }, { n:'Hunt the weakest', hit:1.3, who:'weak', fx:'claw' }] },
  worker: { type:'Human', name:'Maintenance Worker', hp:70, atk:11, size:.9, moves:[{ n:'Wrench', hit:1, fx:'bash' }, { n:'Coffee break', self:'rage' }, { n:'Wrench', hit:1.2, fx:'bash' }] },
  mirror: { type:'Human', name:'Mirror Husk', hp:74, atk:10, size:.92, moves:[{ n:'Smash', hit:1, fx:'bash' }, { n:'Mirror up', self:'mirror' }] },
  brute:  { type:'Human', name:'Hazmat Brute', hp:120, atk:12, size:1.02, moves:[{ n:'Swing', hit:1, fx:'bash' }, { n:'SLAM', charge:.22, hit:2.4, fx:'bash' }] },
  door:   { type:'Machine', name:'Cell Door', hp:125, atk:8, size:.95, moves:[{ n:'Slam', hit:1, fx:'bash' }, { n:'Seal', squad:'guard' }] },

  kennel: { type:'Human', name:'Kennel Master', boss:1, hp:300, atk:12, size:1.24, moves:[{ n:'Whip', hit:1.2, fx:'claw' }, { n:'Release a hound', call:'hound' }, { n:'Sic em!', squad:'rage' }] },
  matron: { type:'Demon', name:'Mirror Matron', boss:1, hp:370, atk:12, size:1.28, moves:[{ n:'Stare', hit:1.1, put:'mark', fx:'eye' }, { n:'Mirror veil', self:'mirror' }, { n:'Shatter', hit:.85, who:'all', fx:'burst' }] },
  choir:  { type:'Virtual', name:'Static Choir', boss:1, hp:350, atk:12, size:1.3, moves:[{ n:'Feedback', hit:.45, who:'all', fx:'zap' }, { n:'Screech', hit:1.15, put:'tangle', fx:'zap' }, { n:'THE LAST SONG', charge:.11, hit:1.05, who:'all', fx:'zap' }] },
  foreman:{ type:'Human', name:'Reactor Foreman', boss:1, hp:430, atk:13, size:1.28, moves:[{ n:'Vent', hit:.35, who:'all', put:'rad', fx:'rad' }, { n:'Swing', hit:1.3, fx:'bash' }, { n:'OVERHEAT', charge:.11, hit:1.15, who:'all', put:'rad', fx:'burst' }] },
  warden: { type:'Hybrid', name:'The Warden', boss:1, hp:600, atk:13, size:1.42,
    moves:[{ n:'Claws', hit:1.3, fx:'claw' }, { n:'Alarm', hit:.7, who:'all', fx:'burst' }, { n:'BACK TO YOUR CELL', charge:.1, hit:1.7, put:'lock', fx:'bash' }],
    half:{ say:'The Warden: "Fal-125 does not lose subjects. It has never lost ONE."',
      moves:[{ n:'Calls the guards', call:'drone' }, { n:'Wild claws', hit:1, who:'two', fx:'claw' }, { n:'LOCKDOWN', charge:.1, hit:1.2, who:'all', fx:'burst' }, { n:'Alarm', hit:.65, who:'all', fx:'burst' }] } },

  /* ---- World 2: the sewers. pop = bursts over everybody when it dies (not when Fuja eats it). drain = heals itself with part of the damage ---- */
  gutterrat:{ type:'Animalistic', name:'Gutter Rats', hp:44, atk:8, size:.74, moves:[{ n:'Nibble', hit:.8, who:'two', fx:'claw' }, { n:'All over you', hit:.45, who:'all', fx:'claw' }] },
  sludge: { type:'Anomaly', name:'Sludge Crawler', hp:92, atk:9, size:.78, moves:[{ n:'Slime', hit:1, put:'tangle', fx:'bash' }, { n:'Eats trash', heal:.25 }] },
  leech:  { type:'Animalistic', name:'Blood Leech', hp:64, atk:10, size:.84, moves:[{ n:'Drain', hit:1.1, drain:1, fx:'claw' }] },
  angler: { type:'Demon', name:'Lantern Angler', hp:62, atk:10, size:.98, moves:[{ n:'Lure', hit:.4, put:'mark', fx:'eye' }, { n:'Snap', hit:1.4, fx:'claw' }] },
  bloat:  { type:'Anomaly', name:'Methane Bloat', hp:46, atk:9, size:.84, pop:.55, moves:[{ n:'Drift', hit:.8, fx:'bash' }] },
  eel:    { type:'Animalistic', name:'Electric Eel', hp:58, atk:11, size:.86, moves:[{ n:'Shock', hit:1.1, fx:'zap' }] },
  drowned:{ type:'Human', name:'The Drowned', hp:84, atk:10, size:.94, moves:[{ n:'Grab', hit:1, put:'tangle', fx:'claw' }, { n:'PULL UNDER', charge:.25, hit:1.8, put:'lock', fx:'bash' }] },
  mold:   { type:'Hybrid', name:'Mold Mass', hp:88, atk:9, size:.96, moves:[{ n:'Spores', hit:.35, who:'all', put:'spore', fx:'spore' }, { n:'Smother', hit:1.2, fx:'bash' }] },

  ratking:{ type:'Animalistic', name:'The Rat King', boss:1, hp:470, atk:11, size:1.26, moves:[{ n:'Gnaw', hit:1.2, fx:'claw' }, { n:'Rats in the walls', call:'gutterrat' }, { n:'WAVE OF TEETH', charge:.1, hit:1.05, who:'all', fx:'claw' }] },
  sludgemother:{ type:'Anomaly', name:'Sludge Mother', boss:1, hp:560, atk:11, size:1.3, moves:[{ n:'Engulf', hit:1.2, put:'tangle', fx:'bash' }, { n:'Slime wave', hit:.6, who:'all', fx:'rad' }, { n:'Takes it all back in', heal:.25 }] },
  eelqueen:{ type:'Demon', name:'Voltaic Queen', boss:1, hp:580, atk:11, size:1.36, moves:[{ n:'Bite', hit:1.2, fx:'claw' }, { n:'DISCHARGE', charge:.1, hit:1.05, who:'all', fx:'zap' }, { n:'Coils up', self:'rage' }] },
  mothermold:{ type:'Hybrid', name:'Mother Mold', boss:1, hp:620, atk:11, size:1.34, moves:[{ n:'Crush', hit:1.35, fx:'bash' }, { n:'Spore burst', hit:.35, who:'all', put:'spore', fx:'spore' }, { n:'Grows a child', call:'bloat' }] },
  drownedking:{ type:'Demon', name:'The Drowned King', boss:1, hp:820, atk:11, size:1.4,
    moves:[{ n:'Black water', hit:.6, who:'all', fx:'burst' }, { n:'Drag under', hit:1.35, put:'tangle', fx:'claw' }, { n:'Calls the Drowned', call:'drowned' }],
    half:{ say:'The Drowned King: "I was first. I was FIRST. You do not get to leave before me."',
      moves:[{ n:'CROWN OF ROT', charge:.1, hit:1.1, who:'all', put:'spore', fx:'spore' }, { n:'Many hands', hit:.95, who:'two', put:'tangle', fx:'claw' }, { n:'Black water', hit:.65, who:'all', fx:'burst' }] } }
};

/* PAGES FROM THE NOTEBOOK: pick 1 of 3 after a fight. who = whose move it changes (null = everyone) */
const PAGES = {
  f1:{ who:'fuja', n:'Deep stomach', d:'The bite line starts higher: 42% instead of 30%.' },
  f2:{ who:'fuja', n:'Always hungry', d:'Hungry Gnaw heals him for all of its damage.' },
  f3:{ who:'fuja', n:'Second helping', d:'When Devour eats someone, it is ready again next round.' },
  f4:{ who:'fuja', n:'Spit it back', d:'Attacks swallowed by Event Horizon also hurt the attacker.' },
  r1:{ who:'radiant', n:'Cracked core', d:'He starts leaking at 40 Rad instead of 60.' },
  r2:{ who:'radiant', n:'Half-life', d:'Radiation Beam only spends half of his Rad.' },
  r3:{ who:'radiant', n:'Dirty claws', d:'Claw Slash also irradiates the enemy.' },
  r4:{ who:'radiant', n:'Night light', d:'Soak Up also heals everyone for 10%.' },
  e1:{ who:'eyianix', n:'Two eyes', d:'Watchful Eye also protects the most hurt other friend.' },
  e2:{ who:'eyianix', n:'I saw that', d:'When an attack misses because of his eyes, an eye shoots back.' },
  e3:{ who:'eyianix', n:'Long stare', d:'His marks work on 2 hits.' },
  e4:{ who:'eyianix', n:'Never blink', d:'Infused Eyes is ready every 2nd round.' },
  b1:{ who:'bearer', n:'Bad sleepers', d:'Four demons are already awake when a fight starts.' },
  b2:{ who:'bearer', n:'Louder voices', d:'The demons hit 30% harder.' },
  b3:{ who:'bearer', n:'They smell it', d:'Whenever an enemy falls, 2 demons wake up.' },
  b4:{ who:'bearer', n:'An agreement', d:'The nine never break out any more.' },
  s1:{ who:'snavo', n:'Always hungry heads', d:'His snakes bite 40% harder.' },
  s2:{ who:'snavo', n:'Good night kiss', d:'Every snake bite heals Snavo a little.' },
  s3:{ who:'snavo', n:'They hatched', d:'Two snakes are already on enemies when a fight starts.' },
  s4:{ who:'snavo', n:'Hard to shake off', d:'Four-Headed Bite leaves one snake on the enemy.' },
  n1:{ who:'sna', n:'Thicker skin', d:'All the armor he makes is 40% stronger.' },
  n2:{ who:'sna', n:'Do not touch', d:'Whoever hits armor gets hurt too.' },
  n3:{ who:'sna', n:'Morning coat', d:'Every friend starts a fight with 15 armor.' },
  n4:{ who:'sna', n:'Two arms', d:'Constrict also holds the enemy next to it.' },
  t5:{ who:null, n:'Steel toe boots', d:'Everyone hits 10% harder.' },
  t6:{ who:null, n:'Dry socks', d:'Nobody gets tangled any more.' },
  t7:{ who:null, n:'Emergency exit', d:'Every fight starts with 25% on the Breach bar.' },
  t8:{ who:null, n:'Spare badge', d:'The first friend who falls in a fight gets back up with 25% health.' },
  t1:{ who:null, n:'Canteen food', d:'Everyone gets 15% more health.' },
  t2:{ who:null, n:'Directors first', d:'The first hero to act each round hits 30% harder.' },
  t3:{ who:null, n:'Loose wires', d:'The Breach bar fills 40% faster.' },
  t4:{ who:null, n:'A quiet hour', d:'You heal 50% between fights instead of 30%.' }
};

/* TYPES: the nine types of the first game, in one circle. Every type beats the next one: +30% damage, and it takes 20% less from it. */
const TYPES = [
  ['Angel', '#ffe9a0', 'Holy light burns the damned.'], ['Demon', '#e0485a', 'Demons prey on people.'], ['Human', '#e8b48a', 'People hunt, cage and tame beasts.'],
  ['Animalistic', '#c98a54', 'Instinct tears apart unstable flesh.'], ['Hybrid', '#d06ad0', 'Living flesh grows through metal and chokes it.'], ['Machine', '#9fb4cc', 'Hardware pulls the plug on software.'],
  ['Virtual', '#5adcc0', 'Code can glitch and copy the impossible.'], ['Anomaly', '#9adf5a', 'It breaks the laws that even stars obey.'], ['Cosmic', '#8a9aff', 'The void swallows the light of heaven.'] ];
const typeOf = k => (HEROES[k] || FOES[k] || {}).type, typeColor = t => (TYPES.find(x => x[0] === t) || [])[1];
const beats = (a, b) => { const i = TYPES.findIndex(t => t[0] === a); return i >= 0 && TYPES[(i + 1) % TYPES.length][0] === b; };
const typeHit = (a, b) => beats(typeOf(a), typeOf(b)) ? 1.3 : beats(typeOf(b), typeOf(a)) ? .8 : 1;

const DIFF = { easy:{ n:'Easy', dmg:.55 }, normal:{ n:'Normal', dmg:1 }, hard:{ n:'Hard', dmg:1.5 } };
const FLOOR_NAMES = ['Breakout', 'Cell Block', 'Laboratory', 'Ventilation', 'Reactor Core', "Warden's Office", 'Storm Drain', 'Second Cell Block', 'Pump Station', 'Spore Garden', 'Drowned Cathedral'];
const FLOOR_BG = ['cell', 'cell', 'lab', 'vent', 'reactor', 'office', 'drain', 'block', 'pump', 'spore', 'church'];
const WET = 6;   /* from this floor on, the water rises every 3rd round */
const FLOOR_HP = [.72, 1.15, 1.45, 1.75, 2.1, 2.4, 2.4, 2.5, 2.65, 2.8, 2.95];    /* how much health normal enemies have on each floor (bosses have their own number) */
const FLOOR_ATK = [.85, 1.9, 2.5, 2.7, 3, 3.1, 3.2, 3.3, 3.4, 3.55, 3.7];   /* how hard enemies hit on each floor */
const BOSS_HP = 1.35, BOSS_ATK = 1.2;
if (typeof module !== 'undefined') module.exports = { TYPES, typeOf, beats, typeHit, HEROES, ORDER, START, WET, MOVES, SIGNS, FOES, PAGES, DIFF, FLOOR_NAMES, FLOOR_BG, FLOOR_HP, FLOOR_ATK, BOSS_HP, BOSS_ATK };
