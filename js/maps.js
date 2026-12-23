/* FAL125 REMAKE: the floors you walk through.
   A room: n = name, bg = painted room, at = place on the little map [column, row], doors, foe, things, say.
   doors: L(to) / R(to) = the left / right end of the room.  D(to, x) = a door in the back wall at x (0 = left, 1 = right). 'boss' = the way to the boss.
          need = how many keys it wants. hide = a secret crack, you have to look at it first.
   foe:   main = the first fight of this floor in story.js, way 0 = the hard fight, way 1 = the easy one. Or your own: fight:[...].  Nobody can walk past it.
   things: note (text), key, locker / bed / pot / tree (gift), person (sprite + text).  gift: hp = everybody gets that much more health for good, rest = everybody heals, breach = fills the Breach bar, page = a notebook page.
   say: what heroes say the first time you walk in. Lines of heroes who are not in the team are skipped. */
const L = (to, o) => ({ to, x:0, side:'L', ...o }), R = (to, o) => ({ to, x:1, side:'R', ...o }), D = (to, x, o) => ({ to, x, side:'D', ...o });
const secret = (back, at, note, extra = []) => ({ n:'Hidden room', bg:'closet', at, secret:1, doors:[L(back)], things:[{ k:'note', x:.42, page:1, t:note }, { k:'locker', x:.7, gift:{ hp:5 }, t:'A box with sandwiches, bandages and a drawing of four stick figures. Everybody gets 5 more health, for good.' }, ...extra] });

const MAPS = {
  1:{ key:'Keycard', start:'a', rooms:{
    a:{ n:'Row 0005', bg:'cell', at:[0, 1], doors:[R('b')], things:[{ k:'note', x:.45, t:'A sign under glass: "We do not kill what we can keep." Somebody scratched a line under the word KEEP.' }], say:[['radiant', 'Four doors open. The rest of the row is still locked. Or it was never opened.'], ['fuja', 'I know this floor. I counted it every night.']] },
    b:{ n:'The long corridor', bg:'cell', at:[1, 1], doors:[L('a'), R('c')], foe:{ main:1, x:.6 } },
    c:{ n:'The crossing', bg:'dorm', at:[2, 1], doors:[L('b'), D('d', .3), D('e', .66), R('boss', { need:1 })], say:[['bearer', 'It smells like dog behind that last door.'], ['eyianix', 'The card we need is in the canteen. I saw us find it. I will not say who sits in the soup.']] },
    d:{ n:'The canteen', bg:'canteen', at:[2, 0], doors:[L('c'), D('x', .9, { hide:1 })], foe:{ way:1, x:.42 }, things:[{ k:'key', x:.62, t:'A keycard, stuck in a bowl of cold soup.' }, { k:'pot', x:.76, gift:{ rest:1 }, t:'The soup is still warm in the big pot. Everybody eats. Fuja eats the pot too.' }] },
    e:{ n:'The guard post', bg:'dorm', at:[3, 0], doors:[L('c')], foe:{ way:0, x:.45 }, things:[{ k:'locker', x:.72, gift:{ hp:4 }, t:'Guard vests. They almost fit. Everybody gets 4 more health.' }, { k:'note', x:.86, t:'A guard\'s calendar. Every day has the same word on it: "quiet". Yesterday has nothing on it.' }] },
    x:secret('d', [3, -1], 'A page from Radiant\'s notebook: "Day 1. Fuja says we need a canteen before we need a second lock. He is right. People who eat together do not lock each other up." Under it, in another pen: "Funny."') } },

  2:{ key:'Lab code', start:'a', rooms:{
    a:{ n:'The clean room', bg:'lab', at:[0, 0], doors:[R('b'), D('c', .55)], things:[{ k:'note', x:.25, t:'White coats on hooks, with names. Two hooks have no name any more, only numbers. 0006 and 0007.' }], say:[['radiant', 'They kept our hooks.'], ['fuja', 'They kept everything. That is the problem.']] },
    b:{ n:'Test hall', bg:'lab', at:[1, 0], doors:[L('a'), R('d')], foe:{ main:1, x:.55 } },
    c:{ n:'The archive', bg:'archive', at:[0, -1], doors:[L('a'), D('x', .12, { hide:1 })], foe:{ way:1, x:.5 }, things:[{ k:'note', x:.7, t:'Your own file. Most of it is black lines. The last sentence is not: "Remainder of entry expunged by order of Black Seal."' }, { k:'key', x:.86, t:'Half a door code, written on the back of a photo. The photo is of a dry lake.' }] },
    d:{ n:'Observation', bg:'office', at:[2, 0], doors:[L('b'), D('e', .5), R('boss', { need:2 })], things:[{ k:'key', x:.24, t:'The other half of the door code. It was under a coffee cup. It is always under a coffee cup.' }], say:[['snavo', 'A window to look at people, and a curtain to stop looking. Nice job they had.'], ['eyianix', 'Someone is standing behind that glass right now. She has a lot of faces.']] },
    e:{ n:'Test room 4', bg:'lab', at:[2, -1], doors:[L('d')], foe:{ way:0, x:.5 }, things:[{ k:'locker', x:.78, gift:{ hp:4, breach:1 }, t:'A red box: ONLY IN CASE OF BREACH. This looks like one. Everybody gets 4 more health, and the Breach bar is full.' }] },
    x:secret('c', [-1, -1], 'A page from Radiant\'s notebook: "Day 5. The samples follow me when I walk past the glass. I did not write this in the official log. If I write it down there, they will make me stop."') } },

  3:{ key:'Fan switch', start:'a', rooms:{
    a:{ n:'The big fans', bg:'vent', at:[0, 1], doors:[R('b')], say:[['fuja', 'The wind goes into me. It has been going into me for a while.'], ['radiant', 'The fans block the last shaft. There should be two switches.']] },
    b:{ n:'Duct 9', bg:'vent', at:[1, 1], doors:[L('a'), D('c', .22), R('d')], foe:{ main:1, x:.62 } },
    c:{ n:'Behind the archive wall', bg:'archive', at:[1, 0], doors:[L('b')], foe:{ way:1, x:.42 }, things:[{ k:'lever', x:.64, t:'A switch behind the books. One of the fans gets slower.' }, { k:'person', x:.85, sprite:'husk', t:'A subject sits between the shelves with his hands over his ears. "Is the song over?" he asks. You tell him: soon.' }] },
    d:{ n:'The main shaft', bg:'vent', at:[2, 1], doors:[L('b'), D('e', .6), R('f')], foe:{ way:0, x:.4 }, things:[{ k:'locker', x:.8, gift:{ hp:4 }, t:'A toolbox full of chocolate. Everybody gets 4 more health.' }] },
    e:{ n:'Night room', bg:'dorm', at:[2, 0], doors:[L('d'), D('x', .84, { hide:1 })], things:[{ k:'bed', x:.4, gift:{ rest:1 }, t:'Real beds. Nobody says it out loud, but everybody lies down for a minute. Everyone heals.' }, { k:'note', x:.62, t:'Scratched into the wood of a bed: "It says please now. It never used to say please."' }], say:[['sna', 'I will stand at the door.'], ['bearer', 'Eight of the nine are asleep. The last one is counting.']] },
    f:{ n:'The last shaft', bg:'boiler', at:[3, 1], doors:[L('d'), R('boss', { need:2 })], things:[{ k:'lever', x:.4, t:'A big red switch. The second fan stops. Now you can hear it: somebody is singing down there. It is Radiant\'s voice.' }] },
    x:secret('e', [3, 0], 'A page from Radiant\'s notebook: "We need a recording for the speakers. Fuja says my voice is the nice one. I did it in one take. I said please, because my mother would have wanted me to."') } },

  4:{ key:'Reactor key', start:'a', rooms:{
    a:{ n:'The warm door', bg:'boiler', at:[1, 2], doors:[R('b')], say:[['radiant', 'Do you feel that? It is like somebody saying my name.'], ['fuja', 'You are glowing. More than normal.']], things:[{ k:'note', x:.4, t:'RADIATION: DO NOT STAY LONGER THAN 9 MINUTES. Someone wrote next to it: "The foreman has been in there for two years."' }] },
    b:{ n:'Around the core', bg:'reactor', at:[2, 2], doors:[L('a'), R('c')], foe:{ main:1, x:.55 } },
    c:{ n:'Control', bg:'pump', at:[3, 2], doors:[L('b'), D('d', .3), D('e', .7), R('boss', { need:1 })], say:[['eyianix', 'Left is coffee. Right is a very bad idea with a very nice box at the end.']] },
    d:{ n:'The night canteen', bg:'canteen', at:[3, 1], doors:[L('c')], foe:{ way:1, x:.45 }, things:[{ k:'pot', x:.66, gift:{ rest:1 }, t:'Fresh coffee. Two cups are already poured, with names on them. "Director F." and "Director R." Everyone heals.' }, { k:'key', x:.85, t:'A heavy key on a wooden block, so nobody forgets it. It says: PLEASE RETURN TO FOREMAN.' }] },
    e:{ n:'Over the core', bg:'reactor', at:[4, 1], doors:[L('c'), D('x', .1, { hide:1 })], foe:{ way:0, x:.45 }, things:[{ k:'locker', x:.8, gift:{ hp:5 }, t:'Lead aprons. Heavy, ugly and very useful. Everybody gets 5 more health.' }] },
    x:secret('e', [5, 1], 'Not a notebook page. A child\'s drawing: a man in a big helmet, and two girls holding his hands. On the back: "for when you come home".') } },

  5:{ key:'Office key', start:'a', rooms:{
    a:{ n:'The carpet starts here', bg:'office', at:[0, 0], doors:[R('b')], things:[{ k:'note', x:.5, t:'Portraits of the Wardens. The first one, the second, the third. They all have the same face.' }], say:[['fuja', 'We never hired a Warden.'], ['bearer', 'The nine say: do not look at the paintings too long.']] },
    b:{ n:'Reception', bg:'office', at:[1, 0], doors:[L('a'), D('c', .22), R('d')], foe:{ main:1, x:.58 } },
    c:{ n:'The file cabinet', bg:'archive', at:[1, -1], doors:[L('b'), D('x', .88, { hide:1 })], things:[{ k:'key', x:.55, t:'The office key, in a drawer called "K". Under it is a list: SUBJECTS THAT LEFT. The list is empty.' }] },
    d:{ n:'The waiting room', bg:'dorm', at:[2, 0], doors:[L('b'), R('boss', { need:1 })], things:[{ k:'bed', x:.35, gift:{ rest:1 }, t:'Soft chairs, for once. Everyone heals.' }, { k:'person', x:.62, sprite:'medic', t:'A repair drone waters a plastic plant. It looks at you, and then it carefully looks away.' }], say:[['eyianix', 'The red eye is looking ahead at the same moment as me. This is very annoying.']] },
    x:secret('c', [2, -1], 'A letter that was never sent: "Dear Directors. You asked who is in charge now. I would like to know that too. Every morning there is a list on my desk, with a black seal on it. I do what it says." It is signed: the first Warden.') } },

  6:{ key:'Crank', start:'a', rooms:{
    a:{ n:'The big pipe', bg:'drain', at:[0, 0], doors:[R('b')], say:[['snavo', 'I slept here for a week. The snakes liked it. I did not.'], ['radiant', 'It is wet, it is dark, and I am the lamp. Fine.']] },
    b:{ n:'Rat street', bg:'drain', at:[1, 0], doors:[L('a'), D('c', .28), R('d')], foe:{ main:1, x:.6 } },
    c:{ n:'The high pipe', bg:'pipe', at:[1, -1], doors:[L('b'), R('x', { hide:1 })], foe:{ way:1, x:.45 }, things:[{ k:'key', x:.72, t:'An iron crank, in a nest of shiny things. The rats were very proud of it.' }] },
    d:{ n:'The gate', bg:'boiler', at:[2, 0], doors:[L('b'), D('e', .5), R('boss', { need:1 })], things:[{ k:'note', x:.28, t:'Painted on the wall with a small paw: a crown, and a hundred little lines under it.' }] },
    e:{ n:'The deep channel', bg:'drain', at:[2, -1], doors:[L('d')], foe:{ way:0, x:.45 }, things:[{ k:'locker', x:.8, gift:{ hp:5 }, t:'A diving suit, cut into four warm vests. Everybody gets 5 more health.' }] },
    x:secret('c', [3, -1], 'A page from Radiant\'s notebook: "I asked where the waste water goes. They said: away. I wrote down AWAY and I signed it. I should have asked where that is."') } },

  7:{ key:'Cell key', start:'a', rooms:{
    a:{ n:'Door 0041', bg:'block', at:[0, 1], doors:[R('b')], things:[{ k:'note', x:.5, t:'Scratches on the inside of door 0041. Not lines to count the days. Names. Somebody wrote down everybody else\'s name.' }], say:[['radiant', 'Same doors. Same paint. They used my drawings.'], ['bearer', 'Knock, knock. That is what we heard, through the pipe. Every night.']] },
    b:{ n:'The flooded row', bg:'block', at:[1, 1], doors:[L('a'), D('c', .24), D('d', .84)], foe:{ main:1, x:.56 } },
    c:{ n:'The laundry pipe', bg:'pipe', at:[1, 0], doors:[L('b')], foe:{ way:1, x:.45 }, things:[{ k:'bed', x:.72, gift:{ rest:1 }, t:'A mountain of clean uniforms. It is the softest thing in this building. Everyone heals.' }] },
    d:{ n:'Cells 0055 to 0060', bg:'block', at:[2, 0], doors:[L('b'), R('e')], things:[{ k:'person', x:.4, sprite:'drowned', t:'She stands in the water and looks at the wall. "Is it morning?" she asks. "They said they would come in the morning." She gives you a key. "I do not need it. It is not my door."', key:1 }], say:[['fuja', 'We were asleep above this. All that time.'], ['sna', 'You know now. So walk.']] },
    e:{ n:'The end of the row', bg:'block', at:[3, 0], doors:[L('d'), D('f', .3), R('boss', { need:1 })] },
    f:{ n:'Cells 0041 to 0050', bg:'block', at:[3, -1], doors:[L('e'), D('x', .9, { hide:1 })], foe:{ way:0, x:.45 }, things:[{ k:'locker', x:.75, gift:{ hp:5 }, t:'Blankets, sixty of them, still in plastic. Nobody ever handed them out. Everybody gets 5 more health.' }] },
    x:secret('f', [4, -1], 'A building plan. It has your signature on it, but the date is wrong: it is from after they locked you up. Somebody practised your name in the corner, eleven times.') } },

  8:{ key:'Valve', start:'a', rooms:{
    a:{ n:'Behind the gate', bg:'pump', at:[0, 0], doors:[R('b')], say:[['sna', 'It feels strange. Not holding something.'], ['snavo', 'You can hold my bag.']], things:[{ k:'note', x:.35, t:'Marks on the floor where somebody stood for a very long time. Two footprints, worn into the stone.' }] },
    b:{ n:'Eel tanks', bg:'pump', at:[1, 0], doors:[L('a'), D('c', .2), R('d')], foe:{ main:1, x:.6 } },
    c:{ n:'The service pipe', bg:'pipe', at:[1, 1], doors:[L('b'), D('x', .9, { hide:1 })], foe:{ way:1, x:.45 }, things:[{ k:'lever', x:.7, t:'The first valve. You turn it, and somewhere the water stops shouting.' }] },
    d:{ n:'The turbine hall', bg:'pump', at:[2, 0], doors:[L('b'), D('e', .5), R('f')], things:[{ k:'lever', x:.25, t:'The second valve. It is rusty. Everybody pulls. Something goes CLONK, and it is not the valve, but the valve also moves.' }], say:[['radiant', 'The cables all go to one place. Nobody builds a power line towards a pump.']] },
    e:{ n:'Between the turbines', bg:'boiler', at:[2, -1], doors:[L('d')], foe:{ way:0, x:.45 }, things:[{ k:'locker', x:.8, gift:{ hp:5, breach:1 }, t:'Rubber boots in every size, and one emergency battery. Everybody gets 5 more health, and the Breach bar is full.' }] },
    f:{ n:'The end of the cable', bg:'boiler', at:[3, 0], doors:[L('d'), R('boss', { need:2 })], things:[{ k:'bed', x:.45, gift:{ rest:1 }, t:'It is warm and dry here, because of the cable. You sit against it for a while. It has a heartbeat. Everyone heals.' }] },
    x:secret('c', [2, 1], 'A contract. "The undersigned agrees to provide power for one (1) night." It has been stamped VALID AGAIN every day since then. There are more stamps than paper.') } },

  9:{ key:'Seed', start:'a', rooms:{
    a:{ n:'Where the floor gets soft', bg:'spore', at:[0, 1], doors:[R('b'), D('c', .7)], say:[['eyianix', 'I close my eyes here, sometimes. There are too many people in the flowers.'], ['fuja', 'I am not hungry here. I do not like that.']] },
    b:{ n:'The first bed', bg:'spore', at:[1, 1], doors:[L('a'), R('d')], foe:{ main:1, x:.55 } },
    c:{ n:'Under the roots', bg:'pipe', at:[0, 0], doors:[L('a')], foe:{ way:1, x:.45 }, things:[{ k:'key', x:.7, t:'A glowing seed. It is warm, and it hums when you walk to the right.' }, { k:'tree', x:.86, gift:{ rest:1 }, t:'A small apple tree, down here, in the dark. Nobody can explain it. Everyone eats one. Everyone heals.' }] },
    d:{ n:'The old greenhouse', bg:'lab', at:[2, 1], doors:[L('b'), D('e', .4), R('boss', { need:1 })], things:[{ k:'note', x:.7, t:'A plant label, in Radiant\'s handwriting: "Grey spot, dish 11. Boring. Throw away?"' }], say:[['radiant', 'Nobody look at the labels, please.']] },
    e:{ n:'The flower beds', bg:'spore', at:[2, 0], doors:[L('d'), D('x', .9, { hide:1 })], foe:{ way:0, x:.45 }, things:[{ k:'locker', x:.76, gift:{ hp:6 }, t:'Honey. You decide not to ask what made it. Everybody gets 6 more health.' }] },
    x:secret('e', [3, 0], 'A page from Radiant\'s notebook, very wet: "If something grows, it wants to live. That is the whole of biology. Fuja says that is also the whole of the problem."') } },

  10:{ key:'Candle', start:'a', rooms:{
    a:{ n:'The quiet water', bg:'church', at:[0, 0], doors:[R('b')], say:[['bearer', 'The nine whisper here. They never whisper.'], ['snavo', 'I can smell grass. Real grass.']] },
    b:{ n:'The people in the water', bg:'church', at:[1, 0], doors:[L('a'), D('c', .24), R('d')], foe:{ main:1, x:.58 } },
    c:{ n:'The candle maker', bg:'closet', at:[1, -1], doors:[L('b')], things:[{ k:'person', x:.5, sprite:'husk', key:1, t:'A subject makes candles out of old wristbands. "One for everybody who got this far," he says. He gives you one. "Put it with the others. Then he lets you talk to him."' }, { k:'bed', x:.8, gift:{ rest:1 }, t:'He has kept one chair, one cup and one blanket, in case of guests. Everyone heals.' }] },
    d:{ n:'The last bench', bg:'church', at:[2, 0], doors:[L('b'), D('e', .3), R('boss', { need:1 })], things:[{ k:'note', x:.6, t:'Sixty candles, and one empty place. In the stone, in very old letters: I WILL GO UP TOMORROW.' }], say:[['fuja', 'After this there is only up.'], ['sna', 'Good. My neck hurts.']] },
    e:{ n:'The bell room', bg:'boiler', at:[2, -1], doors:[L('d'), D('x', .88, { hide:1 })], foe:{ fight:['drowned', 'leech', 'drowned', 'angler'], x:.45, pages:1, hard:1 }, things:[{ k:'locker', x:.74, gift:{ hp:6, breach:1 }, t:'The bell has no rope any more. Someone made a coat out of it. Everybody gets 6 more health, and the Breach bar is full.' }] },
    x:secret('e', [3, -1], 'The last page of Radiant\'s notebook. It has a date, a place, and two words: "Still open." Somebody else has written under it, with black ink and a very neat hand: "Good."') } }
};
if (typeof module !== 'undefined') module.exports = { MAPS };
