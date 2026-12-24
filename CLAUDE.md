# Lanternfall

A pixel dark-gothic roguelike in one HTML file, served by GitHub Pages as an installable PWA.

The project started on November 12, 2026.

## Files

- `index.html` is the whole game and the file you edit. Everything is in it: the engine, art (pixel sprites drawn in code), sound (Web Audio synthesis), UI, saves and text.
- `sw.js` is the service worker. `manifest.webmanifest` and the icons are for installing the game.
- `tools/` holds the headless test and balance scripts (see below).

The head of `index.html` holds the PWA block: the manifest and icon tags, `<meta name="lf-build">`, and the service worker registration. Leave it alone apart from the build number.

## Shipping a change

1. Edit `index.html`.
2. Run `node tools/smoke.js`. It must print `ok 60 []`.
3. Run `python3 tools/bump.py`. It raises `VERSION` in `sw.js` and `lf-build` in `index.html` together. Installed copies only offer the update when the build number changes, and the update banner only shows between runs.
4. Commit and push to `main`. GitHub Pages deploys it.

The user has approved pushing every update to GitHub without asking.

The game also used to be published as a claude.ai artifact from a chat session. That copy is not updated from here, so GitHub Pages is the live game.

## Standing preferences (from the user)

- `VER='3.35'` stays as it is. Don't bump the displayed version. The build number is separate.
- Pixel dark-gothic style. No emoji in the UI. Emoji in the code are only icon keys that get drawn as pixel sprites.
- Use the user's exact wording for any text they give. Don't invent lore. Vague lore is intentional.
- Merchants never speak.
- Don't change guardian (boss) minions unless asked.
- Don't include stealth builds in boss or balance analysis.
- For visual changes, show a screenshot sample (Playwright, `deviceScaleFactor: 2` for anything the user will see).
- For sound changes, give the user a soundboard to listen to and let them pick (`tools/soundboard`).
- Ship by default once a change is agreed.

## Game structure (names to search for)

**Core**
- `G`: the run state.
- `A`: the app or meta state.
- `R()`: the current run's stats.
- `build()`: makes a floor.
- `endTurn()`: wraps `endTurn0()` and then calls `dkTurn()`.
- `render()`: draws the screen.
- `foe()`/`foe0()`: create enemies. `FOES`: the enemy table. `BOSSES`: the guardians.
- `hurt(e,h)`: an enemy hits the player.
- `rnd()`: the game's RNG.

**Sound**
- `snd(name,dt,arg)` plays a sound. `sndAt(pos,...)` plays it from a position on the map.
- `SFX` holds the sounds. `NEWSFX` holds the second-pass sounds and is merged into `SFX`.
- Building blocks: `tn ns thud knock ring tick bell choir organ flame crk voice swish`, plus `vb(mult,fn)` for volume.
- `ZAP[element]`: the player's bolt sounds.
- `FAM`: enemy voices by family (`a` alert, `h` hit, `d` death).
- `ESND`: enemy hit sounds by kind.
- `HITS`: per-enemy hit overrides.
- `CASTS`: enemy bolt sounds. These ride on the projectile animation as `q.sn`.
- `BSND`: guardian attack sounds.

**Music**
- `MTR`: the tracks (`muParse` patterns; `MINS` instruments: strings, horn, cello, pluck, harp, harpsi, choir/choiroo, organ, bell, glock, musicbox, theremin and others). Melody voices (`MELI`, or `m:1`) sing, then rest for an interlude.
- `muWant()`: the music director. `FLOORMU` holds the twelve floor tracks; `floorTrack(f)` gives each one exactly once per fifteen floors (the three Guardian floors use their own themes), in an order fixed per run by `G.rid`.
- The user found the old pulse-wave synth lead harsh: keep melodies on warmer voices.

**Encroaching Darkness (floors 16 and up)**
- `DKN`: the scaling numbers.
- `dkTier`, `dkAbyss` (floor 101 and up), `AFX`: the 12 affixes. `AFXG`: the affix groups. A floor draws at most 2 affixes from the same group among its first 5.
- `afxList`/`afxOn`.
- `dkFort`/`dkTyr`: Fortified and Tyrannical, the Guardian affixes. Only on Guardian floors: 20–100 alternate from a per-run start (`dkPar`), 105 and 110 get both, 115 only Tyrannical.
- `AFXA`/`abxList`/`ABX(k)`: the 8 Abyssal affixes (perception, not stats), one more at 101, 106 and 111, drawn per run from `G.rid`. Effects use `Math.random`, not `rnd()`. `phanTurn`, `echoTurn` and `fogTurn` run from `dkTurn`.
- `dkSay`: the tier messages.

**Floor 115**
- The whole floor is the Guardian's chamber (`buildG115`, lair `keeper`): a 7x7 room (the regular Guardian size) in the middle of the map, entered from a short hall below. Music: `lastCh` on the floor and during the scenes, `lastB` once the fight starts, the title theme for the Last Lantern and after becoming the Guardian. Arriving fully heals and fills the flask. No Darkness affixes apply there.
- Scenes (`g115Enter`, `g115Face`, `g115Cine`; helpers `cineOn/cineLine/cineStatic/cineOff`): cinematic bars, the UI fades, lines appear one at a time. The wording is the user's; keep it.
- The first time a player becomes the Guardian (Normal/Hard), the Last Lantern scene (`lnFinale` with `LORE_LAST`) plays and kindles it. It is no longer earned by lighting the other lanterns.
- `g115Get/Put/Snap/Set`, `g115Lock`: each run locks the guardians as they stood when it began (`G.g115o`), so loading an older save never puts you against yourself. Stored guardians carry the `rid` of the run that made them and the one they replaced (`prev`).
- The saved guardian is stored in `localStorage` under `lf_g115`, per difficulty.

**Lighting**
- `flash(keys,colour,sm)`, `G.flashL`, `LCOL` colours.

**Saves**
- `localStorage` keys are `lanternfall`, `lf_codex`, `lf_best`, `lf_sets` and `lf_g115`. Backup and restore covers these, via `BKK`.
- `lf_vol` holds the volume.

**Text**
- `LORE_LN` and the Codex/Journal. The Journal header lines were chosen by the user; keep them.

Setting `window.__NT=1` before load skips the title animation. All the tools do this.

## Balance design

- Floors 1–5 are the early game, 6–10 the mid game, 11–15 the end game.
- Floor 15 and beyond are kept in check by Encroaching Darkness, with a new tier every 5 floors.
- Reaching floor 100 should be realistic. Floor 115 is the easter egg.
- Calibration target (bot, Normal, share of HP lost per duel): about 6% at floor 15, 30% at floor 100, 49% at floor 115.
- Gear stats tend to outpace floor scaling. This is a known open question.
- Stat checks (`dsc`, `chkSpan`): floors 1–5 unchanged; steeper from 6 to 30, so a pure-stat build reaches the best odds deep (bot purist around floor 60–80), not in the end game.
- Past floor 15 (`lootThin`, `thinP`, `lootUp`): less gear, each piece more likely upgraded. Plain keys stop appearing in chests except the floor's own key (`kfor:'crit'`), which may go to a foe instead. Named room keys are untouched. Enemy and shop keys are rarer.
- Floors 1–15 keep the original status lengths (`sEarly`: Burn 3, cap 9; Poison 6–8; Chill 3–4); the longer ones start at 16.
- The Old Guardian (`g115Set`) strikes at 85% of the stored melee and its crit is capped at 40%.
- Guardian caches (`hoardPrize`, `hoardSmall`): two Rares, a set piece or a Unique, plus a 60% chance of 1–2 keys or remedies.

## Tools (Node + Playwright; run from the repo root)

**`tools/smoke.js`:** a load-and-play check. Prints `ok 60 []`.

**`tools/deep.js`:** full bot runs with duels at chosen floors.
- Takes `JOBS` (JSON) and `OUT` (file).
- Example: `JOBS='[{"d":"normal","b":"war","f":30,"du":[15,20,30]}]' OUT=o.json node tools/deep.js`.
- Builds are `war`, `rog` and `mag`.
- A job's `cfg:{nodark:true}` turns Darkness off.
- Run jobs one after another, not in parallel: Web Audio leaks in headless Chromium, so the tools mute `snd`.

**`tools/affsim.js`:** Darkness affix combinations at one floor.
- Takes `C` (combos JSON), `B` (build), `F` (floor), `N` (repeats) and `OUT`.

**`tools/g115.js`:** the Old Guardian check (the floor 115 target means this fight, not regular duels).
- On a fresh save the chamber is empty, so it seeds one guardian per build from a bot run to 115, then each build fights each guardian `N` times. Runs in `P` parallel processes (one browser each).
- Example: `N=2 P=4 OUT=g.json node tools/g115.js`. About 8 minutes on 4 cores.
- "taken" is all damage taken in the fight over max HP (the calibration number); "net" is HP missing at the end, after the flask. Freshly seeded guardians vary a lot, so compare code changes against the same guardians.
- The bot skips the floor 115 scenes (`g115Cine` stubbed, `g115Face` just wakes the guardian); `deep.js` does the same.

**`tools/bal.js`:** the bot that both scripts inject. It exposes `BAL.run`, `BAL.groups`, `BAL.fight` and `BAL.power`.

**`tools/soundboard/build.js`:** builds an audition page that uses the game's own synth.
- Usage: `node tools/soundboard/build.js sounds.json candidates.js > board.html`.
- It cuts the audio engine out of `index.html`, from `function wgStab(` to the `// ---- boss attacks drawn chunky` comment.
- If you move either marker, update the script.

Every tool loads `index.html` by default. Set `GAME=path/to/other.html` to test another copy.
