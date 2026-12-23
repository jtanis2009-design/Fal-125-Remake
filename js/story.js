/* FAL125 REMAKE: the whole story in order. Each step is a scene, a fight, a join (a new hero) or a
   fork (the two extra fights of a floor: 0 = the hard one, 1 = the easy one with rest = everybody heals almost completely).
   From floor 1 on, the fights before the boss are not played in a row: you find them by walking through the floor (js/maps.js).
   scene lines:  'Narration'   or   ['Who', 'What they say', face]     tags inside a line: {flash} {shake} {dark}
   cast = who stands on the screen, left to right. fuja_h and radiant_h are the human ones. */
const NAMES = { fuja:'Fuja', fuja_h:'Fuja', radiant:'Radiant', radiant_h:'Radiant', eyianix:'Eyianix', bearer:'Bearer', colonel:'The Colonel', intercom:'Intercom', warden:'The Warden',
  kennel:'Kennel Master', matron:'Mirror Matron', choir:'Static Choir', foreman:'Reactor Foreman', snavo:'Snavo', stranger:'???', sna:'Sna', ratking:'The Rat King', sludgemother:'Sludge Mother', eelqueen:'Voltaic Queen', mothermold:'Mother Mold', drownedking:'The Drowned King', guard:'Guard' };

const STEPS = (() => { const F = 'fuja', R = 'radiant', E = 'eyianix', B = 'bearer', Fh = 'fuja_h', Rh = 'radiant_h'; return [
  /* ================= PROLOGUE ================= */
  { scene:'The crack', chapter:'Prologue', bg:'lake', cast:[Fh, Rh], lines:[
    'Long ago, God and Satan started a fight that neither of them could win.',
    'While they fought, nobody watched the borders. And the wall between their worlds and ours began to crack.{flash}',
    [Fh, 'Tell me that is heat haze.'],
    [Rh, 'Heat haze does not hum.'],
    'Two people, one truck, and a survey job nobody else wanted. Above the dry lake, the air has a line in it, like a crack in a window.',
    [Rh, 'It was as long as my arm this morning. Now it is taller than the truck.'],
    'Something drops out of it and hits the ground like broken glass. Then it gets up.{shake}',
    [Fh, 'Shotgun. Behind the seat.'],
    [Rh, 'Why did we bring a shotgun to a survey?'],
    [Fh, 'Snakes.'],
    [Rh, 'Those are not snakes.'] ] },
  { scene:'The folder', bg:'office', cast:[Fh, Rh], lines:[
    'They held the lake for eleven weeks, with a shotgun, a rifle and a notebook. Then the army came. Then the army read the notebook.',
    ['colonel', 'You get the building, the staff and the money. We get to never talk about this again.'],
    'On the folder, in red letters: FAL-125.',
    [Rh, 'One condition. We write the first rule.'],
    'He writes it inside the cover, and Fuja signs under it.',
    '"We do not kill what we can keep."',
    'It is the kindest rule either of them will ever write. It will be used on both of them.{dark}'] },
  { scene:'Two doors', bg:'cell', cast:[Fh, Rh, B, E], lines:[
    'One year later. Forty quiet cells, and two that are not quiet.',
    'The first is one body with nine voices. They are all demons, and none of them is in charge.',
    [B, 'How long?'],
    [Fh, 'I do not have an answer.'],
    'The second one is covered in eyes. Nobody saw it arrive. It walks into its cell on its own, grinning.',
    [E, 'I have seen how this ends for you two. Do you want to know?'],
    [Rh, 'No.'],
    [E, 'Good. You would not have liked it.'],
    [Fh, 'They can talk, Radiant. Both of them. We put people in boxes.'],
    [Rh, 'We do not kill what we can keep.'],
    [Fh, 'And if it were one of us?'],
    'Radiant does not answer. The counter on the Bearer\'s door reads nine. For one second, it reads ten.'] },
  { scene:'The mutation', bg:'cell', cast:[Fh, Rh], lines:[
    'Ten past three in the morning. The tenth demon is out.{shake}',
    [Fh, 'Directors first.'],
    [Rh, 'That is still not a rule.'],
    'It looks like a hole with teeth around it, and it is very hungry. It goes for Radiant. Fuja is faster. He steps in front.',
    'It does not bite him. It goes into him.{flash}',
    [Rh, 'FUJA!'],
    { cast:[F, Rh] },
    'His coat tears across the back. His face closes like something being stitched shut. Where his mouth was, there is only a round dark hole.',
    [F, 'I am still hungry.'],
    [Rh, 'We can fix this. I can fix this.'],
    [F, 'I can hear your heart from here. It sounds like food. Radiant, it sounds like food.'],
    'He walks into the empty cell at the end of the row, and pulls the door shut from the inside.',
    [F, 'Lock it. It is our rule. We wrote it.'],
    'On the list, somebody writes a new number. 0006.{dark}'] },
  { scene:'Half-life', bg:'lab', cast:[Rh], lines:[
    'Every morning, Radiant carries his coffee down to Cell 0006 and talks to the door.',
    [Rh, 'Day one. I have something that works. In a dish. It works in a dish.'],
    [Rh, 'Day three. I know you can hear me.'],
    'Day six. His hands leave green prints on the table. He does not notice.',
    [Rh, 'One more dose. One more, and I can bring him back.'],
    'When the core opens, he is standing in front of it.{flash}',
    { cast:[R] },
    'He wakes up on the floor. Nothing hurts. That is the first thing that scares him.',
    'He goes down to Cell 0006, the way he does every morning. The guards get out of his way.',
    [R, 'Fuja. I did not fix it.'],
    [R, 'I think I made two of us.'],
    'For the first time in a month, something behind the door moves.',
    'They give him the cell next door. 0007.{dark}'] },
  { scene:'Breakout', chapter:'Breakout', bg:'cell', cast:[R], lines:[
    'Nobody knows how long he sat in the dark. Long enough to learn that it was not dark any more. Not with him in it.',
    [R, 'Every light in this building runs off one source. I should know. I signed for it.'],
    'He puts one hand flat on the lock. It gets warm, then bright, and then it stops being a lock.{flash}',
    ['guard', 'Subject 0007, return to your cell!'],
    [R, 'I have a name. You used to say "Director" in front of it.'] ] },
  { fight:['riot'], floor:0, party:[R], tips:['Radiant charges up, then burns it all. Start with Claw Slash.', 'Every slash gives Rad. More Rad means a stronger Radiation Beam.', 'Soak Up gives a lot of Rad and protects him. Then fire!'] },
  { scene:'Cell 0006', bg:'cell', cast:[R, F], lines:[
    'He does not go for the exit. He goes next door.',
    [F, 'Go away. I am where I belong.'],
    [R, 'We wrote that rule to keep people safe. Look at what it is keeping. We were wrong, and I am not leaving you inside the mistake.'],
    [F, 'I am still hungry.'],
    [R, 'I know. I glow in the dark and you eat everything, and we are leaving anyway. If you get hungry, there is a whole building in our way.'],
    'The door swings open. Fuja is right behind it. He has been standing there for some time.',
    [F, '...Directors first?'],
    [R, 'Directors first.'] ] },
  { fight:['drone', 'riot'], floor:0, party:[F, R], tips:['Fuja protects. Event Horizon pulls every attack into him this round.', 'See the white line on their health bars? Below it, Fuja can Devour them whole.', 'You choose who goes first. Try hurting one with Radiant, then eat it with Fuja.'] },
  { scene:'Two more doors', bg:'cell', cast:[F, R, B, E], lines:[
    [F, 'We cannot leave them.'],
    [R, 'They may kill us.'],
    [F, 'We put people in boxes, Radiant. I said it once and you did not answer. Answer now.'],
    [R, '...Open them.'],
    'Behind the first door, nine voices stop arguing. Behind the second, something laughs.{shake}',
    [E, 'I told you that you would open this door. I did not tell you which one.'],
    [B, 'How long?'],
    [F, 'It is over. Come on.'] ] },
  { fight:['spotter', 'brute', 'medic'], floor:0, party:[F, R, E, B], tips:['Eyianix sees the future: that is why you know what each enemy will do. Eye Bolt marks an enemy, so hit it next with Bearer.', 'Watchful Eye makes the next attack on a friend miss. Look who is about to be hit!', 'A big attack in red can be BROKEN: hit that enemy hard enough before it goes off.', 'Each Bearer attack wakes demons. Let them out with Legion Unleashed before all nine wake up.'] },
  { scene:'Left containment', bg:'cell', cast:[F, R, E, B], lines:[
    'Then the speakers come on. It is a calm voice. A recording. Radiant knows it very well.',
    ['intercom', 'Subjects 0005, 0006, 0007 and 0008 have left containment. Please return to your cells. Fal-125 would like to keep you safe.'],
    [R, 'I recorded that. In the first year. I thought it sounded kind.'],
    [F, 'It does sound kind. That is what is wrong with it.'],
    'All down the block, doors that nobody meant to open slide back. Things step into the corridor, blinking.',
    [E, 'Oh, now it gets interesting.'],
    'The lights go out. Every light except one.{dark}'] },

  /* ================= WORLD 1 ================= */
  { scene:'Cell Block', chapter:'World 1: Containment Facility', bg:'cell', cast:[R, F, E, B], lines:[
    [R, 'Follow the cables. They lead to whoever is giving the orders now.'],
    [F, 'Stay behind me. I take the front.'],
    [E, 'That camera just blinked at me. It already knows what we are going to do. So do I.'],
    [B, 'The nine can hear other doors opening. We are not the only ones out.'] ] },
  { fight:['husk', 'drone', 'husk'], floor:1, tips:['Look at the type under each enemy. A green arrow means your chosen hero is strong against it: 30% more damage. Demons beat Humans.'] },
  { floor:1, fork:[
    { n:'The guard post', d:'More guards. They have not slept.', fight:['hound', 'riot', 'spotter', 'drone'], pages:2, bg:'cell' },
    { n:'The canteen', d:'Smells like soup. Only a few things are in here.', fight:['husk', 'hound'], rest:1, bg:'canteen' } ] },
  { scene:'The kennels', bg:'cell', cast:[F, B, 'kennel'], lines:[
    ['kennel', 'Subjects off the leash. All four. Good. The dogs were getting bored.'],
    [F, 'We never hired a dog trainer.'],
    ['kennel', 'You never hired most of us.'] ] },
  { fight:['hound', 'kennel'], floor:1, boss:1 },
  { scene:'Laboratory', bg:'lab', cast:[R, F, E], lines:[
    'Lab 7. The coffee cup is still on the table.',
    [R, 'I was six days in this room. I remember four.'],
    [F, 'I heard you. Every morning. Through the door.'],
    [R, 'You never said anything.'],
    [F, 'I was afraid of what I would ask for.'],
    [E, 'Very touching. Three seconds, then something comes through that wall.'] ] },
  { fight:['husk', 'leaker', 'medic'], floor:2 },
  { floor:2, fork:[
    { n:'Test room 4', d:'Something in there is ticking. Twice.', fight:['mirror', 'bomber', 'leaker', 'bomber'], pages:2, bg:'lab' },
    { n:'The archive', d:'Rows of folders. One of them is about you.', fight:['mirror', 'husk'], rest:1, bg:'archive' } ] },
  { scene:'The glass room', bg:'lab', cast:[E, B, 'matron'], lines:[
    'A room full of glass. In every piece, somebody is looking the wrong way.',
    ['matron', 'Hold still, dears. I only want to see what you used to be.'],
    [E, 'I have more eyes than you. Go on. Stare.'],
    [B, 'She hurts whoever hits her mirrors. The nine learned that just now. One of them is crying.'] ] },
  { fight:['mirror', 'matron'], floor:2, boss:1, tips:['When her Mirror is up, everyone who hits her gets hurt. Use that round to heal and charge.'] },
  { scene:'Ventilation', bg:'vent', cast:[R, E, F, B], lines:[
    [R, 'These are not guards. Look at the wristbands. They are subjects, like us.'],
    [E, 'I can see what they are about to do. They are terrified. Something is making them fight.'],
    [F, 'Then we stop them without breaking them, if we can.'],
    [B, '...If we can.'],
    'Far down the shaft, somebody with too many heads looks back at you, and is gone.'] },
  { fight:['crawler', 'husk', 'crawler'], floor:3 },
  { floor:3, fork:[
    { n:'The main shaft', d:'Loud, wide, and full of people with wrenches.', fight:['worker', 'spotter', 'crawler', 'bomber'], pages:2, bg:'vent' },
    { n:'Behind the archive wall', d:'A tight squeeze. Fuja does not like it.', fight:['bomber', 'worker'], rest:1, bg:'archive' } ] },
  { scene:'The speakers', bg:'vent', cast:[R, 'choir'], lines:[
    ['choir', 'please return to your cells   please return   please   please'],
    [R, 'That is my voice. They built it out of my voice.'],
    [F, 'Then we turn it off.'] ] },
  { fight:['choir', 'drone'], floor:3, boss:1, tips:['THE LAST SONG hits everyone very hard. Break it: do enough damage before the round ends.'] },
  { scene:'Reactor Core', bg:'reactor', cast:[R, F, B], lines:[
    'It is as bright as day down here. Radiant stops walking.',
    [R, 'This is the one source. Every light, every lock, every door. It is humming in the same key I am.'],
    [F, 'Do you want to go back?'],
    [R, 'No. I want to know who has been feeding it since we were put away.'],
    [B, 'The nine say: something underneath.'] ] },
  { fight:['worker', 'leaker', 'medic'], floor:4 },
  { floor:4, fork:[
    { n:'Over the core', d:'Straight across. Everybody can see you.', fight:['brute', 'leaker', 'door'], pages:2, bg:'reactor' },
    { n:'The night canteen', d:'A light is on. Someone made coffee.', fight:['worker', 'medic'], rest:1, bg:'canteen' } ] },
  { scene:'The night shift', bg:'reactor', cast:[R, 'foreman'], lines:[
    ['foreman', 'Director. You look terrible.'],
    [R, 'I know you. You ran the night shift. You had two daughters.'],
    ['foreman', 'I still run it. Nobody ever told me to stop.'] ] },
  { fight:['worker', 'foreman'], floor:4, boss:1, tips:['His radiation charges Radiant. Bring him in hot, then break OVERHEAT.'] },
  { scene:"The Warden's Office", bg:'office', cast:[F, E, B, R], lines:[
    'The last door has no number on it. Behind it: two more guards, a desk, and four empty hooks for four sets of keys.',
    [E, 'I looked ahead. I keep seeing the same thing. A big red eye, looking ahead at me.'] ] },
  { fight:['riot', 'mirror', 'brute'], floor:5 },
  { scene:'The Warden', bg:'office', cast:[F, R, 'warden'], lines:[
    ['warden', 'You do not understand. Out there is worse. Fal-125 was the only thing keeping it away from you.'],
    [F, 'Funny. Radiant and I wrote that line. It was supposed to mean something else.'],
    ['warden', 'Then you know the rule. We do not kill what we can keep.{shake}'],
    ['warden', 'I CAN KEEP YOU.{flash}'] ] },
  { fight:['warden'], floor:5, boss:1, tips:['The Warden locks heroes up. Break his red attack, or let Fuja swallow it.'] },
  { scene:'The way down', bg:'office', cast:[F, R, E, B], lines:[
    'The red eye goes dark. The keys fall out of his coat. There are far more than forty.',
    [R, 'We built forty cells.'],
    [F, 'Somebody kept building.'],
    [E, 'Fal-125 is not angry. It is counting.'],
    [R, 'The reactor vents downward. Whatever this place throws away ends up in the sewers. That is our way out.'],
    { cast:[F, B, 'snavo'] },
    'Someone is sitting on the stairs down. Four snakes turn to look at you, one after the other. Then he does.',
    ['stranger', 'You are late. I opened my door an hour ago.'],
    [B, 'The nine like him.'],
    ['snavo', 'Snavo. 0003. Are we leaving, or are we talking?'] ] },
  { join:'snavo' },

  /* ================= WORLD 2: THE SEWERS ================= */
  { scene:'Storm Drain', chapter:'World 2: The Sewers', bg:'drain', cast:[R, F, 'snavo'], lines:[
    'Everything Fal-125 threw away ended up here. Failed experiments, broken subjects, and the water that carried them.',
    [R, 'I signed the plans for this. The big pipe comes up outside the fence. That is our exit.'],
    [F, 'You signed for a sewer. I signed for cells. Neither of us ever came down to look.'],
    ['snavo', 'The water comes up, and then it goes down again. The snakes counted. Every third time, hold on to something.'],
    [R, 'That is the pump. If the pump still runs, somebody is still running it.'] ] },
  { fight:['gutterrat', 'sludge', 'gutterrat'], floor:6, tips:['Look at the water. Every 3rd round it floods: marks, tangles, spores and radiation are washed off everybody. Electric attacks get stronger.'] },
  { floor:6, fork:[
    { n:'The deep channel', d:'Fast water. Things with teeth like fast water.', fight:['leech', 'gutterrat', 'angler', 'leech'], pages:2, bg:'drain' },
    { n:'The high pipe', d:'Dry, small and dark. A nest is asleep in it.', fight:['gutterrat', 'bloat'], rest:1, bg:'pipe' } ] },
  { scene:'The Rat King', bg:'drain', cast:[F, 'snavo', 'ratking'], lines:[
    'A hundred rats sit on top of each other, and the top one wears a crown.',
    ['ratking', 'A toll! A toll! Every guest pays with a finger.'],
    [F, 'I am very hungry.'],
    ['ratking', '...The king will reconsider the toll.'],
    ['snavo', 'Too late. He is looking at you like you are dinner.'] ] },
  { fight:['gutterrat', 'ratking'], floor:6, boss:1, tips:['Fuja can Devour the rats. The more he swallows, the higher his white line goes.'] },
  { scene:'Second Cell Block', bg:'block', cast:[R, F, B], lines:[
    'The tunnel ends in a corridor you know. The same doors. The same yellow line on the floor. Everything is under water up to the knee.',
    [R, 'This is our cell block. These are my doors. But we never built a second one.'],
    'The first door says 0041. The numbers go on into the dark.',
    [B, 'The nine know some of these voices. They used to hear them through the pipes, at night.'],
    [F, 'We do not kill what we can keep. This is where they kept what they did not want to look at.'] ] },
  { fight:['drowned', 'sludge', 'leech'], floor:7 },
  { floor:7, fork:[
    { n:'Cells 0041 to 0060', d:'The doors are open. Nobody left.', fight:['drowned', 'door', 'drowned'], pages:2, bg:'block' },
    { n:'The laundry pipe', d:'Old uniforms float past. Some of them wave.', fight:['bloat', 'drowned'], rest:1, bg:'pipe' } ] },
  { scene:'The Sludge Mother', bg:'block', cast:[E, F, 'sludgemother'], lines:[
    ['sludgemother', 'Shhh. They finally sleep. I hold all of them. Everything that was thrown away, I hold.'],
    [F, 'She is keeping them. She is doing our job.'],
    ['sludgemother', 'You are thrown away too. Come here. There is room.'],
    [E, 'I have seen what happens if we say yes. It is warm. It is also forever.'] ] },
  { fight:['sludge', 'sludgemother', 'bloat'], floor:7, boss:1, tips:['The yellow Bloat bursts over everybody when it dies. If Fuja eats it, nothing happens.'] },
  { scene:'Pump Station', bg:'pump', cast:['snavo', R, 'sna'], lines:[
    'Someone has pulled an iron gate across the tunnel, and is holding it shut with his own back.',
    ['sna', 'Nothing gets past me. You are not an exception.'],
    ['snavo', 'We come from the other side. Look at the wristbands. Subjects, like you.'],
    'He looks. The red half of his face looks a little longer than the other half.',
    ['sna', 'Then you are standing on the wrong side of me. Get behind. Something in the water behind this gate has been knocking for an hour.'],
    [R, 'How long have you been holding that gate?'],
    ['sna', 'What day is it?'] ] },
  { join:'sna' },
  { fight:['eel', 'worker', 'eel'], floor:8, tips:['Eels are electric. Be careful with them when the water is high.'] },
  { floor:8, fork:[
    { n:'Between the turbines', d:'Two big wheels, a wet floor and a lot of cables.', fight:['eel', 'crawler', 'brute', 'eel'], pages:2, bg:'pump' },
    { n:'The service pipe', d:'Somebody left a lamp on. Or it is not a lamp.', fight:['angler', 'worker'], rest:1, bg:'pipe' } ] },
  { scene:'The Voltaic Queen', bg:'pump', cast:['sna', R, 'eelqueen'], lines:[
    'The pump is not running on power from the reactor. It is running on her.',
    ['eelqueen', 'They put a wire in me and called it a contract.'],
    [R, 'I can take the wire out.'],
    ['eelqueen', 'Everyone who says that wants to hold the other end.'],
    ['sna', 'Told you. Knocking.'] ] },
  { fight:['eel', 'eelqueen'], floor:8, boss:1, tips:['DISCHARGE hits everyone, and even harder in high water. Break it, or let Fuja swallow it.'] },
  { scene:'Spore Garden', bg:'spore', cast:[E, B, 'sna'], lines:[
    'It is quiet here, and it smells like rain. Blue light falls from mushrooms as big as houses.',
    [E, 'Every one of these grew out of somebody. I counted, and then I stopped.'],
    [B, 'The nine want to stay. All of them agree. They never agree. We should leave.'],
    ['sna', 'Do not breathe through the nose. Do not breathe through the mouth.'],
    [E, 'He is very helpful, this one.'] ] },
  { fight:['mold', 'bloat', 'leech'], floor:9 },
  { floor:9, fork:[
    { n:'Through the flower beds', d:'Beautiful. All of it is looking at you.', fight:['mold', 'angler', 'mold'], pages:2, bg:'spore' },
    { n:'Under the roots', d:'You have to crawl. The spores do not get down here.', fight:['sludge', 'bloat'], rest:1, bg:'pipe' } ] },
  { scene:'Mother Mold', bg:'spore', cast:[F, R, 'mothermold'], lines:[
    ['mothermold', 'Directors. You planted me. Do you remember? A small grey spot, in a dish, on a Tuesday.'],
    [R, 'I washed that dish.'],
    ['mothermold', 'You washed it down the drain.'],
    [F, 'Radiant.'],
    [R, 'It was a Tuesday, Fuja.'] ] },
  { fight:['mold', 'mothermold'], floor:9, boss:1, tips:['Spores hurt every round. Infused Eyes removes them, and so does the flood.'] },
  { scene:'Drowned Cathedral', bg:'church', cast:[F, 'snavo', B], lines:[
    'The last tunnel opens into a hall. Somebody has built an altar out of cell doors. On top of it, a ladder goes up into real light.',
    ['snavo', 'That is it. That is outside.'],
    [B, 'The nine are counting the people in the water. They are at sixty.'],
    [F, 'All of them got this far. None of them went up. Why?'],
    'Something under the altar breathes in.'] },
  { fight:['drowned', 'angler', 'eel'], floor:10 },
  { scene:'The Drowned King', bg:'church', cast:[F, R, 'drownedking'], lines:[
    ['drownedking', 'I was the first one out. Before you had numbers. I found the ladder. I put my hand on it.'],
    [R, 'Then why are you still here?'],
    ['drownedking', 'Because the voice said please. "Please return to your cell." Nobody had ever said please to me before.'],
    'Radiant says nothing. It was his voice.',
    ['drownedking', 'If I could not leave, nobody leaves.{shake}'] ] },
  { fight:['drownedking'], floor:10, boss:1, tips:['He drags heroes under and tangles them. Fuja and Sna can take those attacks for the others.'] },
  { scene:'The ladder', bg:'church', cast:[R, F, E, 'snavo'], lines:[
    'The king sinks. The crown stays on the water a little longer than he does.',
    [E, 'He saw the ladder every day. He just never saw himself climbing it. I checked.'],
    [R, 'I am going to find that recording, and I am going to break it.'],
    [F, 'Directors first?'],
    [R, 'No. This time we go last.'],
    'One after the other, they climb. At the top is a hatch, and on the hatch is a sign: FAL-125 PROPERTY. WE WILL FIND YOU.',
    'And above that, for the first time, a sky.{flash}'] },
  { end:1 }
]; })();
const joinAt = k => STEPS.findIndex(s => s.join === k);
/* THE SELECTION SCREEN: one card for each part of the game. from = the scene it starts with. foe = who waits at the end. */
const CHAPTERS = [
  { n:'Prologue', from:'The crack', d:'How it started. Only story, no fights.', bg:'lake' },
  { n:'Breakout', from:'Breakout', d:'Learn to play while the four get out.', bg:'cell' },
  { n:'Cell Block', from:'Cell Block', foe:'kennel', bg:'cell' },
  { n:'Laboratory', from:'Laboratory', foe:'matron', bg:'lab' },
  { n:'Ventilation', from:'Ventilation', foe:'choir', bg:'vent' },
  { n:'Reactor Core', from:'Reactor Core', foe:'foreman', bg:'reactor' },
  { n:"Warden's Office", from:"The Warden's Office", foe:'warden', bg:'office' },
  { w:2, n:'Storm Drain', from:'Storm Drain', foe:'ratking', bg:'drain' },
  { w:2, n:'Second Cell Block', from:'Second Cell Block', foe:'sludgemother', bg:'block' },
  { w:2, n:'Pump Station', from:'Pump Station', foe:'eelqueen', bg:'pump' },
  { w:2, n:'Spore Garden', from:'Spore Garden', foe:'mothermold', bg:'spore' },
  { w:2, n:'Drowned Cathedral', from:'Drowned Cathedral', foe:'drownedking', bg:'church' }
];
CHAPTERS.forEach(c => { c.at = STEPS.findIndex(s => s.scene === c.from); });
if (typeof module !== 'undefined') module.exports = { STEPS, CHAPTERS, joinAt };
