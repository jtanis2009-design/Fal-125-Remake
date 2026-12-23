# Fal-125 Remake: guide for Claude

A turn-based battle game in plain HTML, CSS and JavaScript (no build step, no modules, so it also opens straight from a folder). It is the author's own project: every character and story beat is theirs. It is a remake of the author's first game, which stays as it is in its own repository, `Fal-125-Project-game`. All new work on the remake happens here. Never change the old game for it.

## Talking to the author
- Plain, simple English, short replies, no code words. They are not a programmer, and English is not their first language. Explain changes in game terms.
- Their canon wins. If you made something up (lore, a line, a name), say so, and list it in the changelog.
- For a new character: first pitch one idea per role (Tank, Damage, Healer), say which you recommend, and wait for their choice.

## What they asked for
Same idea as the first game, rebuilt: better looks and animations, the story told again, **simpler**, and every fighter plays differently. Start small (Fuja, Radiant, Eyianix, Bearer and World 1), then add. Do not bring back types, chips, shops or speed numbers without asking.

## Files
- `js/data.js`: all numbers and battle words (heroes, moves, enemies, notebook pages, difficulty).
- `js/story.js`: every scene and fight in order (`STEPS`), and the cards of the selection screen (`CHAPTERS`). A save only remembers its step NUMBER: add new steps at the end, or old saves land in the wrong place.
- `js/engine.js`: the rules, no drawing. `js/game.js`: the screen, taps, saving. `js/art.js`: painted rooms and effects. `js/sound.js`: songs and sounds, all made in code.
- The author's newest sprites are often in their repository `Story-Oc` (`sprites/extra/<key>_v2*.webp`, also attack and knocked-out poses). Keep the replaced picture as `art/<key>_old.webp`.
- `art/`: big original pictures. `img/`: what the game uses, made by `python3 tools/make_sprites.py`. Do not edit `img/` by hand.
- Poses: put `<key>_atk` and `<key>_ko` in `art/`, add them to `HERO` in the tool, and add the key to `POSES` in `js/game.js`.
- `docs/CHANGELOG.txt`: every version (R1, R2...) gets an entry at the top, written for the author.

## Canon in use
- Fuja and Radiant founded Fal-125 as humans. Fuja (0006) was changed by a tenth demon that hid in the Bearer. Radiant (0007) changed himself trying to cure him. Bearer (0005) holds nine demons. Eyianix (0008) sees what comes next. Snavo (0003) is the first one they meet after that.
- The next world is the sewers, then beyond the facility.
- `docs/CHANGELOG.txt` lists what Claude made up and the author has not confirmed yet.

## Testing (always before delivering)
- `node tools/sim.js 200 normal` (also `hard`, `easy`; add `simple` for a random player). Goal: a careful player nearly always wins on Normal, a random player wins the last bosses about 3 out of 4 times.
- `node tools/shots.js <folder> <part>` with the parts `wide`, `phone`, `play:0-12`, `play:12-20`, `play:20-28`, `play:28-36`, `play:36-99`. Run the parts at the same time, and LOOK at the pictures.
- `?step=N` in the address opens scene or fight N.

## Delivering
One commit per version, then push straight to `main` (the author's choice, no pull request).
