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
- `js/maps.js` + `js/walk.js`: from floor 1 on the player WALKS through each floor (R4): rooms, doors, keys, notes, gifts, hidden rooms. `S.step` stays on the first fight of the floor until the player goes to the boss; the walk itself is saved in `S.map`. Run `node tools/maps_test.js` after every change to a map. The key must never sit behind the hard fight.
- Freeplay (also in `js/walk.js`): the author's playtest mode. It swaps `S` for its own save (`_free`), the story save waits in `MAIN`. New heroes and enemies show up there by themselves; a new painted room goes in `ROOMS`.
- TYPES (`js/data.js`): the nine types of the first game in one circle, +30% / -20%. The author asked for types in R4 and left the system to Claude. Every hero and enemy needs a `type`: take it from `T296F` / `T296E` / `docs/TYPES.txt` in the first game's repository. Heroes unlock when the save has reached their `join` step (`roster()`), the chosen four are `S.team`.
- `js/engine.js`: the rules, no drawing. `js/game.js`: the screen, taps, saving. `js/art.js`: painted rooms and effects. `js/sound.js`: songs and sounds, all made in code.
- The author's newest sprites are often in their repository `Story-Oc` (`sprites/extra/<key>_v2*.webp`, also attack and knocked-out poses). Keep the replaced picture as `art/<key>_old.webp`.
- `art/`: big original pictures. `img/`: what the game uses, made by `python3 tools/make_sprites.py`. Do not edit `img/` by hand.
- Poses: put `<key>_atk` and `<key>_ko` in `art/`, add them to `HERO` in the tool, and add the key to `POSES` in `js/game.js`.
- `docs/CHANGELOG.txt`: every version (R1, R2...) gets an entry at the top, written for the author.

## Canon in use
- Fuja and Radiant founded Fal-125 as humans. Fuja (0006) was changed by a tenth demon that hid in the Bearer. Radiant (0007) changed himself trying to cure him. Bearer (0005) holds nine demons. Eyianix (0008) sees what comes next. Snavo (0003) is the first one they meet after that, and joins at the end of World 1.
- Sna (0004) is met in the sewers, holding a gate. World 2 is the sewers (floors 6 to 10, flood every 3rd round, `WET`). The next world is beyond the facility: a fence, floodlights, hounds.
- `docs/CHANGELOG.txt` lists what Claude made up and the author has not confirmed yet.

## Testing (always before delivering)
- `node tools/sim.js 100 normal human` (also `easy`, `hard`; `good` = perfect, `simple` = random). From floor 6 with another team: `node tools/sim.js 80 normal human 6 fuja,sna,snavo,eyianix`. Goal: `human` wins every boss on Normal at least 9 out of 10 times.
- The author found the Static Choir "extremely hard" on EASY in R2, although the test player won easily. The test player knows the rules, a person does not: keep it forgiving, and explain in the tip line what to do.
- `node tools/maps_test.js`: every map can be finished.
- `node tools/shots.js <folder> <part>` with the parts `wide`, `phone`, `play:0-12`, `play:12-20`, `play:20-28`, `play:28-37`, `play:37-45`, `play:45-53`, `play:53-61`, `play:61-99`. Run the parts at the same time, and LOOK at the pictures.
- `?step=N` in the address opens scene or fight N.

## Delivering
One commit per version, then push straight to `main` (the author's choice, no pull request).
