/* FAL125 REMAKE: WHO SAYS WHAT, WHEN (R21). Bosses react to you, pairs have a moment after a certain boss, Serpentine in World 7, the waiting room when you lose, and the personal goals.
   Every line in here is made up by Claude in the voice of the scenes, the author may change all of it. */
/* broke = you broke its red attack, lose = it falls, with = somebody special is in your team (said at the start of the fight) */
const BOSS_SAY = {
  kennel:{ broke:'Bad! BAD! Sit!', lose:'Good dog... no. Good... whoever you are.', with:{ limit:'You. You made my guards cry. They asked if you are okay.' } },
  matron:{ broke:'Seven years of bad luck. For ME!', lose:'Do I still look nice?', with:{ goodbye:'I have never seen a face that the mirror could not remember.' } },
  choir:{ broke:'*one of them sings the wrong note*', lose:'...finally... quiet...', with:{ soundemon:'*they all stop, and listen to him*', hush:'*they get a bit softer*' } },
  foreman:{ broke:'That was a new pipe!', lose:'Somebody... has to... watch the reactor...', with:{ radiant:'Boss? You signed my papers. You said that it was safe down here.' } },
  warden:{ broke:'You are NOT allowed to do that.', lose:'Who is going to lock the doors now?', with:{ bearer:'Subject 0005. Nine of you walked past my desk every day, and I only ever counted one.' } },
  ratking:{ broke:'ALL OF US FELT THAT!', lose:'Every rat for itself!', with:{ snavo:'Four heads? We have forty. Do not be shy.' } },
  sludgemother:{ broke:'*a very disappointed bubble*', lose:'*pops, slowly*', with:{ claire:'*looks at the duck for a long time. It has always wanted a duck*' } },
  eelqueen:{ broke:'Short circuit?! In MY water?', lose:'The lights... go out...', with:{ tulu:'You taste like home, little cable.' } },
  mothermold:{ broke:'You washed me again!', lose:'I will just... grow somewhere else...', with:{ radiant:'It was a TUESDAY, Radiant.', mushroom:'Look at you. Somebody watered you.' } },
  drownedking:{ broke:'My crown! It is slipping!', lose:'Let the water in...', with:{ sna:'You held the gate against me for years. I respect that. I hated it.' } },
  houndmaster:{ broke:'They never let go. Why did they let go?', lose:'Go. Run. Both of you.', with:{ lycion:'You would have been my best one.' } },
  sharded:{ broke:'CRACK. That was a good piece!', lose:'Pick me up... all of me...', with:{ seam:'You are missing pieces, too. Who has yours?' } },
  warden2:{ broke:'I did not put that on for you to break it!', lose:'He was so... tight around the shoulders...', with:{ envival:'You wear other people, too. Yours fit better.' } },
  foreman2:{ broke:'DOCUMENT REJECTED.', lose:'PLEASE COME AGAIN.', with:{ copyright:'YOUR PAPERS ARE A COPY. THE COPY IS IN ORDER.' } },
  gatekeeper:{ broke:'I almost had one hand free!', lose:'The gate is open. It was never me who kept it shut.', with:{ dollion:'I know what it is to be held by strings.' } },
  greeter:{ broke:'That was not very WELCOMING!', lose:'Come again! Please? Please come again...', with:{ punchline:'Ha ha! Ha. I do not get it.' } },
  cook:{ broke:'My soufflé!', lose:'It needed... more salt...', with:{ fuja:'At LAST. A guest who finishes his plate!' } },
  nightnurse:{ broke:'Shh! You will wake them!', lose:'Who... tucks me in?', with:{ sleepy:'You have such lovely dust, dear. Share some?', serpentine:'There you are! Your bed is still warm.' } },
  gardener:{ broke:'Not the roses!', lose:'Water them... on Sundays...', with:{ blackbird:'What beautiful moss. Hold still. I only want to cut a little.' } },
  thehost:{ broke:'We are having technical difficulties!', lose:'And that... was... our show...', with:{ toon:'A cartoon! Children love cartoons! You are HIRED!' } },
  recoverychief:{ broke:'Nobody recovers from ME!', lose:'Mark it as... recovered...', with:{ gutter:'You still have forty things of mine in your pockets.' } },
  protozero:{ broke:'*a very old engine coughs*', lose:'*all lamps go green, one time*', with:{ nukasaurus:'*it kneels down. They were built in the same room*' } },
  announcer:{ broke:'Please ignore that noise.', lose:'This concludes... today\'s program.', with:{ hush:'Could you... say something? No? No. That is all right.' } },
  accountant:{ broke:'That will be deducted.', lose:'The numbers... they add up... to nothing...', with:{ ronin:'You have not paid for the sandwich.' } },
  fal125:{ broke:'ERROR. YOU WERE NOT SUPPOSED TO BE STRONGER.', lose:'GOODBYE, DIRECTORS.', with:{ fuja:'WELCOME BACK, DIRECTOR. YOUR DOOR IS STILL LOCKED.', radiant:'WELCOME BACK, DIRECTOR. YOU HAVE 9,125 UNREAD REPORTS.' } },
  deaconhale:{ broke:'Friends! FRIENDS! Please!', lose:'Stay for... supper...', with:{ bearer:'Nine guests in one coat! Oh, we will need more chairs.' } },
  marigold:{ broke:'And I just swept in here.', lose:'Take a slice... for the road...', with:{ stitchheart:'What a big heart. May I hold it?' } },
  hallwalker:{ broke:'*it stands still. It has never stood still before*', lose:'*it finds the way out*', with:{ chaser:'*it starts to walk faster*' } },
  thedreamer:{ broke:'mm... no... five more minutes...', lose:'...oh. good morning.', with:{ serpentine:'...you... you said you would only close your eyes for a second...' } },
  shepherd:{ broke:'The flock is LISTENING!', lose:'Who will count them now...', with:{ eyianix:'So many eyes, and not one of them has ever closed for a prayer.' } },
  welcomer:{ broke:'You are ruining the party!', lose:'But we made you... a cake...', with:{ serpentine:'And there is our guest of honour! We kept your chair. All SEVEN of them.' } },
  eldersill:{ broke:'That is a sin. Write it down.', lose:'I forgive... you...', with:{ serpentine:'You talk in your sleep, child. I have forty books of it.', wugang:'Oh, YOU. I have heard so much about you. All of it from you.' } },
  hallwaything:{ broke:'*all doors open for a moment*', lose:'*somewhere, door 0 closes*', with:{ serpentine:'*it says her name. It uses her voice*' } },
  thirdsleeper:{ broke:'NO. NO WAKING UP.', lose:'...then who... sleeps for us...', with:{ serpentine:'You were in this bed before me. You snore.', rainbowripper:'So THAT is where the colours went.' } },
  eldermarrow:{ broke:'The circle is BROKEN.', lose:'Lie down... next to me...', with:{ serpentine:'Your pillow. Your blanket. Your night. We kept everything just as you left it.' } },
  reflection:{ broke:'*for one second, it moves first*', lose:'*it waves. You did not*', with:{ serpentine:'*in the mirror, she is asleep*', flick:'*it cannot find him. It looks very worried*' } },
  thetongue:{ broke:'LLLLLL!', lose:'...say... good night...', with:{ serpentine:'MMMMINE. MY HEAD. COME BACK.' } },
  eldercandle:{ broke:'You have blown out somebody\'s name!', lose:'It is so dark... without...', with:{ serpentine:'Do you want to see your candle, dear? It is the short one.', tomb:'Not. One. Step. Closer. Boy.' } },
  theschism:{ broke:'SLEEP IS A  door is a  GIFT IS A', lose:'fifty... to... fifty...', with:{ serpentine:'ONE VOTE. one vote. YOURS. yours. CLOSE YOUR EYES.' } },
  openeye:{ broke:'*all its pictures shake*', lose:'*it closes*', with:{ serpentine:'*it looks only at her. She looks back*' } },
  altb1:{ broke:'ow. is that how you say it? ow.', lose:'was i... close?' }, altb2:{ broke:'We do not say that word!', lose:'Good night! We say that! Yes?' }, altb3:{ broke:'You always have to win.', lose:'I was going to be... so good...' }, altb4:{ broke:'Yes. That is what I would have done.', lose:'Thank you for asking about... the room for two.' },
  amalgam:{ broke:'WE PRACTISED THAT ONE.', lose:'...can we... sit down now?', with:{ glitch:'YOU MADE IT OUT. HOW DID YOU MAKE IT OUT.', blackbird:'YOU SEWED YOURSELF TOGETHER, TOO. SO YOU KNOW.' } },
  stag:{ broke:'the trail... the trail is... there...', lose:'*the deer lies down. The antlers let go*', with:{ demure:'you smell like all my winters' } },
  fairyring:{ broke:'la la... la?', lose:'one less... one less... one less...', with:{ punchline:'la la la. he falls over so nicely. again! again!' } },
  specimen:{ broke:'*it taps an apology*', lose:'*eleven thousand years of quiet*', with:{ radiant:'*it taps. Nine times. Like his coffee cup*' } },
  rootchoir:{ broke:'LET GO  no  HOLD ON  no', lose:'oh  it is  so many  of us', with:{ bearer:'NINE  only nine  how do you SLEEP' } },
  mother:{ broke:'THAT WAS RUDE.', lose:'...WE ARE COLD AGAIN.', with:{ mushroom:'YOU CAME BACK. AND YOU BROUGHT FOOD.', sna:'SOMEBODY LIVES IN YOU, TOO. DOES IT PAY RENT?' } }
};
/* a special pair (only from the author's Relationship Web) together at the end of a certain boss fight: one small scene, one time */
const MOMENTS = {
  'fuja|radiant':{ boss:'warden', say:[['radiant', 'Your office is just down there. They never changed the sign.'], ['fuja', 'And yours?'], ['radiant', 'They made it a broom closet.'], ['fuja', '...It always was one.']] },
  'sna|snavo':{ boss:'drownedking', say:[['snavo', 'You held that gate all alone? For how long?'], ['sna', 'I was not alone. Yours was with me.'], ['snavo', '*all four heads look at the floor*']] },
  'gutter|marrowline':{ boss:'gatekeeper', say:[['gutter', 'So we had the key the whole time.'], ['marrowline', '*nods*'], ['gutter', 'And you still wanted to shoot the gate.'], ['marrowline', '*nods, much faster*']] },
  'demure|gutter':{ boss:'sharded', say:[['gutter', 'I took a piece of him. It is always cold. Good for sandwiches.'], ['demure', 'I could have made you ice.'], ['gutter', 'It is not the same. This one looks at me.']] },
  'demure|marrowline':{ boss:'gardener', say:[['demure', 'Everything here grew in one night. That was not me. I ask first.'], ['marrowline', '*picks one flower, very carefully, and does not burn it*']] },
  'gutter|ronin':{ boss:'accountant', say:[['ronin', 'He had my whole file. Every bill since I started.'], ['gutter', 'I have it now.'], ['ronin', 'And the part about the sandwich?'], ['gutter', 'What sandwich.']] },
  'rainbowripper|xainbow':{ boss:'thirdsleeper', say:[['rainbowripper', 'So much colour in here, and all of it was only painted on. Come. Not one drop for the road.'], ['xainbow', '*gives him a pillow. It is blue*'], ['rainbowripper', '...Well. ONE drop.']] },
  'limit|toon':{ boss:'protozero', say:[['toon', 'Did you see that? I dropped a piano on it! Where did I get a piano?'], ['limit', 'I was so worried. You were flat again.'], ['toon', 'You worry about me EVERY time.'], ['limit', 'Yes.']] },
  'gloom|lycion':{ boss:'announcer', say:[['gloom', 'Too loud. Voices from the ceiling. Too loud.'], ['lycion', '*puts both hands over his ears, and one over his own*'], ['gloom', '...Better.']] },
  'ano|gloom':{ boss:'fal125', say:[['ano', 'It is over. You can put it down now. ...Gloom. The door. You can put down the door.'], ['gloom', 'It is a good door.'], ['ano', 'It is. Then we take it with us.']] },
  'ano|lycion':{ boss:'shepherd', say:[['ano', 'All those people with the same smile. You are the only one here with a real mask.'], ['lycion', '*thinks about that, and stands a bit straighter*']] },
  'nukasaurus|sunshine':{ boss:'mother', say:[['sunshine', '*lies down where the forest was burning. The ground is still warm*'], ['nukasaurus', '*lies down on Sunshine*'], ['sunshine', '*allows it*']] }
};
/* World 7: what Serpentine says while you walk (first time in the second room of a floor), and when she gets sleepy */
const SERP_WALK = { 31:'I have been to this party. I was the cake.', 32:'If you hear me in one of the booths: that is not me. I am here. Pinch me.', 33:'I count the doors, so that I stay awake. Zero. Zero. Zero.', 34:'All the beds have my shape. Please walk on the side of the windows.', 35:'Hold my hand for this one. If it gets heavy, shout.', 36:'Do not look for me in the mirrors. She is asleep in there, and she is having a better time than I am.', 37:'I can feel my own steps on my own tongue. I hate this floor. I hate it so much.', 38:'There is a candle with my name. It is very short. Nobody blow.', 39:'They will ask me one more time. I will say no. If I say yes, that is not me.', 40:'Seven nights. Talk to me. It does not matter about what. Tell me about your worst sandwich.' };
const SERP_NOD = ['Mm? No. No, I am awake.', 'Just... for one second...', 'The humming is so nice here.', 'Somebody say something loud. Please.'], SERP_SLEEP = ['Serpentine freezes. The room hums.', 'Serpentine stutters, repeating one frame. Then nothing.', 'The sermon reaches Serpentine. She sleeps through this round.', 'Serpentine flickers out for a moment. The others hold her up.'], SERP_WAKE = ['I am here! I am here. What did I miss?', 'You have no idea where I just was.', 'Thank you. It was starting to like me.'];
/* the waiting room: where you are for a moment after you lose */
const WAIT_SAY = [['claire', 'Everybody comes through here. I live here. It is nicer than the closet.'], ['toon', 'That did not count! I was looking the other way!'], ['ghost', 'I saved. Do not worry. I always save.'], ['punchline', 'You should have seen your face! ...I mean it. It was on the other side.'], ['copyright', 'You are number 125. The number before you was also 125.'], ['hush', 'Sit down for a moment. I will tell you when it is quiet.'], ['caspic', 'Forty-one trials, and I failed all but one. You are doing fine.'], ['sevalio', 'I sewed it back on. I think that it was yours.'], ['eyianix', 'I saw this coming. I also saw you getting up again.'], ['fuja', 'I am hungry. Let us go back.'], ['snavo', 'Three of us say: again! One of us says: sandwich, then again!'], ['stitchheart', '*holds out its hand, and waits*'], ['weepingangel', 'I was crying anyway. It is not because of you.'], ['ronin', 'The goblin says that was the plan. The goblin is lying.'], ['blackbird', 'You came back! Nobody ever comes back!']];
/* personal goals: one for everybody. The reward is a star and their secret file (js/files.js). kind = what is counted in fights of the story */
const GOAL_TYPES = { Tank:[['taken', 900, 'Take 900 damage for the team'], ['wins', 10, 'Win 10 fights and still stand at the end'], ['broke', 4, 'Break 4 red attacks'], ['boss', 4, 'Beat 4 bosses']], Damage:[['kills', 15, 'Make 15 enemies fall'], ['dmg', 6000, 'Do 6000 damage'], ['broke', 6, 'Break 6 red attacks'], ['one', 900, 'Do 900 damage with one single hit']], Healer:[['healed', 2500, 'Heal 2500 health'], ['wins', 10, 'Win 10 fights and still stand at the end'], ['boss', 4, 'Beat 4 bosses'], ['ults', 4, 'Use the big move 4 times']] };
const GOAL_OWN = { fuja:['swallow', 12, 'Swallow 12 attacks with Event Horizon'], toon:['wins', 13, 'Win 13 fights and still stand at the end. Being flat counts as standing'], radiant:['dmg', 8000, 'Do 8000 damage. Radiation is damage, too'], serpentine:['cult', 8, 'Beat 8 bosses of the Cult without falling'], mothermushroom:['boss', 2, 'Beat 2 bosses on your side'], chaser:['kills', 20, 'Make 20 enemies fall. Fast'] };
const goalOf = k => GOAL_OWN[k] || (l => l[parseInt(HEROES[k].id, 10) % l.length])(GOAL_TYPES[HEROES[k].role]);
if (typeof module !== 'undefined') module.exports = { BOSS_SAY, MOMENTS, SERP_WALK };
