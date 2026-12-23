# Fal-125 Remake: guide for Claude

A turn-based battle game in plain HTML, CSS and JavaScript (no build step, no modules, so it also opens straight from a folder). It is the author's own project: every character and story beat is theirs. It is a remake of the author's first game, which stays as it is in its own repository, `Fal-125-Project-game`. All new work on the remake happens here. Never change the old game for it.

## Talking to the author
- Plain, simple English, short replies, no code words. They are not a programmer, and English is not their first language. Explain changes in game terms.
- Their canon wins. If you made something up (lore, a line, a name), say so, and list it in the changelog.
- For a new character: first pitch one idea per role (Tank, Damage, Healer), say which you recommend, and wait for their choice.

## What they asked for
Same idea as the first game, rebuilt: better looks and animations, the story told again, **simpler**, and every fighter plays differently. It started small (R1) and grows. In R3 they asked for team picking, the sewers, and **big overhauls of the maps**: do not copy the first game's maps, make new ones. Do not bring back chips, shops or speed numbers without asking.

## Files
- `js/data.js`: all numbers and battle words (heroes, moves, enemies, notebook pages, difficulty).
- `js/story.js`: every scene and fight in order (`STEPS`), and the cards of the selection screen (`CHAPTERS`). A save only remembers its step NUMBER: add new steps at the end, or old saves land in the wrong place.
- A step is a scene, a `fight`, a `join` (a new hero, opens the team screen) or a `fork` (the hard and the easy extra fight of a floor).
- `js/maps.js` + `js/walk.js`: from floor 1 on the player walks through each floor. **Keep the walking SHORT (R8).** The author likes it, but said that it takes away from the fighting. Every floor is: 2 rooms with a fight each, then the boss. Resting room, hard fight and hidden room are side doors that may be skipped. No keys, no long corridors, touching enemies starts the fight. `S.step` stays on the first fight of the floor until the player goes to the boss; the walk is saved in `S.map`. Run `node tools/maps_test.js` after every change to a map.
- Freeplay (also in `js/walk.js`): the author's playtest mode. It swaps `S` for its own save (`_free`), the story save waits in `MAIN`. New heroes and enemies show up there by themselves; a new painted room goes in `ROOMS`.
- TYPES (`js/data.js`): the nine types of the first game in one circle, +30% / -20%. The author asked for types in R4 and left the system to Claude. Every hero and enemy needs a `type`: take it from `T296F` / `T296E` / `docs/TYPES.txt` in the first game's repository. Snavo and Sna unlock at their `join` step. All other heroes are met while walking (R5): a thing with `k:'recruit'` in `js/maps.js`, saved in `S.met` (`roster()`). The chosen four are `S.team`.
- `js/engine.js`: the rules, no drawing. `js/game.js`: the screen, taps, saving. `js/art.js`: painted rooms and effects. `js/sound.js`: songs and sounds, all made in code.
- The author's newest sprites are often in their repository `Story-Oc` (`sprites/extra/<key>_v2*.webp`, also attack and knocked-out poses). Keep the replaced picture as `art/<key>_old.webp`.
- `art/`: big original pictures. `img/`: what the game uses, made by `python3 tools/make_sprites.py`. Do not edit `img/` by hand.
- Poses: put `<key>_atk` and `<key>_ko` in `art/`, add them to `HERO` in the tool, and add the key to `POSES` in `js/game.js`.
- `docs/CHANGELOG.txt`: every version (R1, R2...) gets an entry at the top, written for the author.

## THE TEN MAIN WORLDS (the author's list, December 2026, `WORLD_NAMES`)
1 Containment Facility, 2 Sewer Network, 3 Beyond the Facility, 4 The Safe Haven, 5 Freedom at a Price, 6 Something Isn't Right, 7 The Cult, 8 The Climax, **9 The Mushroom World, 10 The Void** (these two are new, not in the first game). The Experimental Ringer is not in the author's list. Worlds 1 to 7 are built. World 7 has TEN floors (the author's wish), all others have five: use `WORLD_END` in `js/data.js`, never "5 floors per world". **World 9: Mother Mushroom is the last boss, and you unlock her as a hero when you beat her (the author, December 2026).** Her pictures: `Story-Oc/sprites/extra/c0140*.webp`; read her newest canon there ("Mother Mushroom is a shell"). For the next ones: the first game's story is in `Story-Oc/data/universe.json` (`worlds`), Mushroom Cult and Mother Mushroom (c0140, with sprites) are in `Story-Oc`, and Void (0013, fused with a part of Fuja's black hole) belongs to World 10. Side quests (Clown's Massacre, The Casino, Confronting Yourself, Never Ending Battle, Containment Incidents) come after the main worlds.

## Canon in use
- Fuja and Radiant founded Fal-125 as humans. Fuja (0006) was changed by a tenth demon that hid in the Bearer. Radiant (0007) changed himself trying to cure him. Bearer (0005) holds nine demons. Eyianix (0008) sees what comes next. Snavo (0003) is the first one they meet after that, and joins at the end of World 1.
- Hush is genderless: always they/them. The Bearer, Stitchheart: see the files. The Black Seal are the leaders at the top of Fal-125.
- Sna (0004) is met in the sewers, holding a gate. World 2 is the sewers (floors 6 to 10, flood every 3rd round, `WET`). World 3 (floors 11 to 15, `LIGHT`: a searchlight picks one hero every round) is outside, but the sky is painted: they never left. World 4 (floors 16 to 20, `HAVEN`: tea heals, who does not attack gets Comfortable) is the Safe Haven, a Fal-125 trap in Sublevel 4. World 5 ends the Fal-125 saga: Fal-125 lets go, the doors open, it rains outside. The "second signal" and the open eye lead to World 6 (Pleasant Hollow, the Cult saga).
- `docs/CHANGELOG.txt` lists what Claude made up and the author has not confirmed yet.

## Testing (always before delivering)
- `node tools/sim.js 40 normal human` (also `easy`, `hard`; `good` = perfect, `simple` = random). From floor 6 with another team: `node tools/sim.js 80 normal human 6 fuja,sna,snavo,eyianix`. Goal: `human` wins every boss on Normal at least 9 out of 10 times.
- The author found the Static Choir "extremely hard" on EASY in R2, although the test player won easily. The test player knows the rules, a person does not: keep it forgiving, and explain in the tip line what to do.
- New hero: `HEROES`, `MOVES` (with `a` = how it looks), a rule `m_<move>` in `js/engine.js`, 2 `PAGES`, `ORDER`, a recruit in a map, three pictures in `art/`. The author gives a free hand (R5): change roles and moves when their Story-Oc file fits better with something else. Read `data/universe.json`, `data/art.json` (the drawing sheets) and `sprites/extra` in `Story-Oc` first. One clear idea per hero. A hero must ALWAYS have a move they can use, or the fight gets stuck.
- World rules: `WET` (6), `LIGHT` (11), `HAVEN` (16), `ORDERS` (21, Fal-125's orders, `DIRECTIVES`). The label at the top comes from `ruleOf()` in `js/walk.js`: give every new world one.
- POLISH RULES (R10): everything readable grows with the screen (`--z` in `css/style.css`, used with `zoom`), so use px as normal. Look at 360x640, 844x390 (phone sideways), 1280x720 and 1920x1080 after changes to a screen. Signs on fighters are little pictures (`Icons` in `js/art.js`): a new sign in `SIGNS` needs one. Long names get a `short` in `HEROES` (`nick()`). An error in an effect never stops a fight, and `trouble()` shows a way out; tests set `window.TESTING` so that errors are still found.
- WORDS: the playable characters are called **ENTITIES** in everything the player reads, never "heroes" (the author, December 2026). In the code they are still `HEROES` and `side:'hero'`. `shots.js w6` fails when the word hero is on a screen.
- **SPECIAL PAIRS (`DUOS`) are only pairs from the Relationship Web of the Story Archive** (`SEED_LINKS` in Story-Oc's `index.html`, plus the `links` collection of the live archive). Never invent one. When a new entity joins the game, look in the web for its friends.
- WORLD 7 (R13): rule `STUDY` (31): the same move twice in a row hits 40% weaker, a new move 20% harder (`studied()` in the engine, labels on the moves). Canon confirmed by the author: the second signal is Serpentine, humming in her sleep.
- The FIRST move of an entity never has a cooldown or a need: fusions pair moves by their place, so a fusion could get stuck without a move. `fusion_test.js` checks it (run `0 3`, `1 3`, `2 3` at the same time).
- THE OPEN EYE is the author's own drawing (`art/openeye.webp`, cut out by hand): never replace it with a drawn or pixel version. `wide:1` in `FOES` = much wider than high. Drawings that must stay drawings are listed in `tools/make_sprites.py`.
- TEAM BUILDS (R13): `BUILDS` and `buildsOf()` in `js/data.js`, the bonus in the engine (`this.build`). RECOMMENDED TEAMS: `bestTeam()`, `teamScore()`, `ideasSheet()` in `js/extras.js`. After adding entities: run `tools/hero_audit.js`, update `POWER`, and check with `node tools/ideas_test.js 14 0 20` that recommended teams still beat random ones.
- Entities without attack pictures: fuja, gutter, eyeofsin (`POSES` in `js/game.js`).
- WORLD 6 (R12): rule `SMILE` (26): one enemy smiles and hides its plan (`s.smile`). Lycion's mask is `s.mask` (picture `lycion_rage`), Gloom listens when `calm()`, Toon's gags come in a fixed order (`gag`). From floor 28 Serpentine's picture flickers (`glitchy()`): she belongs to World 7, where she wakes up when the Open Eye closes.
- BONDS, THE BOOK, BOSS RUSH (R11): words in `js/book.js`, screens in `js/extras.js`, the shared attack is `m_bond` in `js/engine.js` (`MOVES.bond`, once per fight, `friends()` / `mates()`). Wins together are saved in `S.bonds['a|b']` (keys in alphabetical order), beaten enemies in `S.beaten`, best scores in `S.rush` of the STORY save. **A new hero needs a `STORY` and a `PALS` line, a new enemy needs a `STORY`** (the book test fails without them); special pairs go in `DUOS`. A new world shows up in the book and Boss Rush by itself once its first enemy is added to the list in `WORLD_FOES`.
- No fight can last forever: from round 30 the alarm hurts the team more every round (`endRound`).
- SPECIAL REWARDS (R6): `js/perks.js` (what they are, fusion rules) and `js/rewards.js` (their screens, the team page). They come after a hard fight and after a boss, and last until the WORLD ends (`S.perk`, `worldEnds`). In freeplay they can be switched on and off. Ideas from the author: contracts and fusions that last for one world.
- FUSION: one unit with two `souls`. `b.hero('fuja')` gives a soul that looks like a normal hero with its own meter, `RAW(u)` gives the real unit. So in `js/engine.js` never compare `u.key === 'x'` for a hero: use `b.is(u, 'x')`, and compare units with `RAW()`. The picture is the head's sprite in the body's colours: run `python3 tools/make_palettes.py` when a hero gets a new sprite. Run `node tools/fusion_test.js` after every change to a hero or to the rules.
- `pose()` puts an attack picture back by itself (Bearer's got stuck in R5). Never set a hero's `src` any other way.
- World 3's enemies are drawn by `tools/draw_foes.js` until the author has sprites. The Warden too (`art/warden.png`).
- `node tools/hero_audit.js 16 12`: how strong every hero is, next to the others of the same role (7 seconds). Run it after adding heroes.
- `node tools/rush_test.js 60 normal human`: how far players get in Boss Rush, and every pair of heroes attacks together once.
- `node tools/shots.js <folder> extras` (also `extras-phone`, `extras-small`, `extras-side`): bonds, book and Boss Rush on the real screen.
- `node tools/maps_test.js`: every map can be finished.
- `node tools/shots.js <folder> <part>` with the parts `wide`, `wide-b`, `phone`, `phone-b`, `moves` (every move of every hero), `play:0-12`, `play:12-20`, `play:20-28`, `play:28-37`, `play:37-45`, `play:45-53`, `play:53-61`, `play:61-70`, `play:70-79`, `play:79-88`, `play:88-97`, `play:97-106`, `play:106-115`, `play:115-124`, `play:124-133`, `play:133-142`, `play:142-151`, `play:151-160`, `play:160-167`, `play:167-177`, `play:177-187`, `play:187-197`, `play:197-207`, `play:207-220`, `w6`, `w6-phone`, `w7`, `w7-phone`, `ideas`, `ideas-phone`. Run the parts at the same time, and LOOK at the pictures.
- `?step=N` in the address opens scene or fight N.

## Delivering
One commit per version, then push straight to `main` (the author's choice, no pull request).
