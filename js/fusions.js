/* FAL125 REMAKE: which two make a good FUSION. The lists are made by tools/fusion_rank.js (every pair really fights, 48 times) and tools/fusion_pick.js. BRINGS is written by hand. */
const FUSE_BEST = /*BEST*/{
  sevalio:[['glitch',4],['fuja',3],['radiant',3],['renku',2]],
  serpentine:[['toon',4],['dollion',3],['caspic',3],['gutter',3]],
  rainbowripper:[['glitch',5],['chaser',3],['snavo',3],['tulu',2]],
  cloak:[['glitch',4],['caspic',4],['gloom',3],['xainbow',3]],
  flick:[['toon',4],['dollion',3],['wugang',3],['hush',2]],
  hush:[['glitch',5],['gloom',3],['painter',3],['flick',2]],
  copyright:[['toon',4],['xainbow',3],['chaser',3],['demure',3]],
  tulu:[['eyeofsin',3],['eyianix',3],['vor',3],['rainbowripper',2]],
  weepingangel:[['glitch',5],['xainbow',4],['caspic',3],['sna',3]],
  punchline:[['glitch',5],['redwalker',3],['claire',3],['wugang',3]],
  fuja:[['painter',4],['limit',4],['sevalio',3],['soundemon',3]],
  stitchheart:[['glitch',5],['radiant',4],['demure',4],['bearer',3]],
  vor:[['eyianix',4],['lycion',3],['fuja',3],['tulu',3]],
  soundemon:[['glitch',5],['snavo',4],['chaser',4],['fuja',3]],
  renku:[['toon',4],['caspic',4],['eyeofsin',4],['sna',4]],
  lovesick:[['radiant',4],['redwalker',4],['goodbye',4],['serpentine',2]],
  lycion:[['gloom',4],['gutter',4],['claire',3],['ronin',3]],
  limit:[['toon',5],['xainbow',5],['wugang',4],['fuja',4]],
  wugang:[['xainbow',4],['limit',4],['punchline',3],['flick',3]],
  ronin:[['caspic',5],['eyeofsin',5],['lycion',3],['stitchheart',3]],
  bearer:[['eyeofsin',5],['stitchheart',3],['ano',3],['marrowline',3]],
  marrowline:[['xainbow',5],['painter',4],['eyianix',4],['ano',4]],
  claire:[['painter',4],['gutter',4],['dollion',4],['punchline',3]],
  ano:[['gloom',5],['radiant',5],['demure',4],['chaser',4]],
  eyianix:[['chaser',4],['goodbye',4],['vor',4],['sna',4]],
  sna:[['toon',5],['eyeofsin',5],['eyianix',4],['renku',4]],
  redwalker:[['demure',5],['caspic',5],['goodbye',4],['lovesick',4]],
  goodbye:[['eyeofsin',5],['eyianix',4],['redwalker',4],['lovesick',4]],
  gutter:[['claire',4],['ronin',4],['lycion',4],['serpentine',3]],
  dollion:[['gloom',5],['limit',4],['flick',3],['serpentine',3]],
  snavo:[['painter',5],['ano',4],['soundemon',4],['rainbowripper',3]],
  eyeofsin:[['bearer',5],['goodbye',5],['sna',5],['ronin',5]],
  painter:[['radiant',5],['snavo',5],['claire',4],['marrowline',4]],
  radiant:[['xainbow',5],['painter',5],['ano',5],['stitchheart',4]],
  chaser:[['caspic',5],['sna',5],['rainbowripper',3],['copyright',3]],
  demure:[['redwalker',5],['ano',4],['dollion',4],['copyright',3]],
  caspic:[['chaser',5],['redwalker',5],['ronin',5],['cloak',4]],
  xainbow:[['radiant',5],['marrowline',5],['limit',5],['weepingangel',4]],
  gloom:[['caspic',5],['dollion',5],['ano',5],['lycion',4]],
  toon:[['limit',5],['gutter',5],['wugang',5],['flick',4]],
  glitch:[['weepingangel',5],['soundemon',5],['stitchheart',5],['hush',5]]}/*END*/;
const FUSE_KEYS = /*KEYS*/'fuja limit lycion eyeofsin xainbow sna stitchheart vor glitch dollion flick goodbye weepingangel caspic redwalker snavo bearer wugang chaser tulu renku gutter demure claire cloak marrowline gloom toon ronin soundemon radiant copyright ano sevalio punchline hush lovesick painter rainbowripper serpentine eyianix'/*END*/.split(' '), FUSE_STARS = /*STARS*/'4233323532234322312223123242332332134123235213543424333442343313452231212132113442335313233332422443234332423121332134544531525345353444413535243412234113433551343344443345335434453423244314335424334333534243234532422122342242531324333232234313433242211122112531223333233323222333332312224214525524445434545454545545455555453434333342324423553232413334134313221321223111341211211222112234433413443234533423222442243222231133212333231311122112554452444444555353423233334434413452234533323131442144432344323353443413235333333133323433332312233212323233223522323132231233244313454443413235334233213322231311123213342123432323221342134433454242413224234433454443413234233134333323232342131321121212122113443342412234214544325233353343444524445244342312124113322122132223532345214111122112112231321111111122122231122222133112'/*END*/;   /* 1 to 5 stars for every pair */
const fuseStars = (a, b) => { let i = FUSE_KEYS.indexOf(a), j = FUSE_KEYS.indexOf(b); if (i > j) [i, j] = [j, i]; return i < 0 || i === j ? 3 : +FUSE_STARS[i * FUSE_KEYS.length - i * (i + 1) / 2 + j - i - 1] || 3; };
/* what somebody brings into a fusion. Reads as: "Fuja swallows attacks." */
const BRINGS = {
  fuja:'swallows attacks and eats the weak ones', limit:'pushes a friend past the limit', lycion:'gets more dangerous with every hit', eyeofsin:'sees the attack before it comes', xainbow:'fills up with colour and bursts', sna:'puts armor on everybody', stitchheart:'shares the pain of a friend', vor:'grows with every drop of blood', glitch:'saves up every hit and gives it back', dollion:'makes the enemy feel his own wounds',
  flick:'stays invisible, or sends the damage back', goodbye:'makes enemies forget who they hit', weepingangel:'stands in front of a friend', caspic:'cancels attacks', redwalker:'trades skin for power', snavo:'leaves snakes that bite along', bearer:'lets nine demons out', wugang:'hits harder for every sin', chaser:'gets faster and cannot stop', tulu:'saves electricity for one big shock', renku:'cuts deep',
  gutter:'turns the fallen into weapons', demure:'brings all four seasons', claire:'squeaks louder when it hurts', cloak:'turns enemies into bombs', marrowline:'loads one enormous shot', gloom:'is faster than anybody', toon:'has a gag for everything, and falls only once he means it', ronin:'lets the goblin drive', soundemon:'repeats your hardest hit', radiant:'burns everybody with radiation', copyright:'copies your hit as healing', ano:'bends metal into armor',
  sevalio:'heals best when it looks bad', punchline:'makes funny things happen', hush:'keeps a friend safe for a round', lovesick:'heals with every hit, and takes enemies over', painter:'paints attacks away', rainbowripper:'turns stolen colour into healing', serpentine:'saves sand for one big heal', eyianix:'lets attacks miss'
};
if (typeof module !== 'undefined') module.exports = { FUSE_BEST, fuseStars, BRINGS };
