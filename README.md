# LAST LIGHT AT TIDEWICK — 5 spots, 18 species, 4 day phases, 10 gear, 7 days, one boat

[![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/muhamadyusufseptian6-lab/makefun-best-fishing-game-20261213-1200/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/muhamadyusufseptian6-lab/makefun-best-fishing-game-20261213-1200/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

Mara has seven days to earn 1,800 coins and buy back the family boat before
the market bell on day 7. Every cast costs an hour, so *where* you fish and
*when* is the whole game.

## The systems

- **5 named spots** — Reed Shallows, Stone Jetty, Mangrove Bend, Deep
  Channel, Lantern Reef. Each keeps its own fish table and a deep ring your
  cast has to land in; the far spots need a longer rod.
- **4 day phases** — dawn, day, dusk, night. The sky and water change, and so
  does what bites: dusk trout at last light, moon eels and lantern anglers
  after dark.
- **18 species**, each drawn to look like itself (bars, spots, patches,
  whiskers, a lantern, a glow) and each fighting in its own readable pattern:
  surge, dart, sulk or roll.
- **10 pieces of gear** in Old Fen's shop — 3 rods that reach deeper water,
  3 lines that hold more tension, 4 baits that call different mouths. Fen
  buys every fish; the ledger panel shows what the day was worth.
- **A catch that needs reading** — nibbles you must ignore, a bobber dive you
  must strike, then a fight where you reel on rests and ease off on surges.
  Mashing snaps the line.
- **The catch log** — every fish counted, weighed and priced, species book
  filling toward 18 of 18, boat fund always in view.

## Play

Open `game/index.html` in a desktop browser (or `node serve.ts`, then
http://localhost:8080). No network, no build step.

- Hold **SPACE** or the mouse button to charge a cast, release to throw.
- Tap when the bobber dives. Hold to reel, release when it surges.
- **1–5** pick a spot, **Q/W/E/R** pick bait, **L** log, **B** shop — or
  click the tabs, shop rows and bait tin.

## Layout

- `game/src/config.js` — spots, species, phases, gear: every tuning table.
- `game/src/world.js` — the state machine: cast, bite, fight, log, shop, days.
- `game/src/render.js` — shore, sky, water, pier, angler, line, ledger panel.
- `game/src/fish-art.js` — each species drawn from its body plan and markings.
- `game/src/input.js`, `audio.js` — keyboard + mouse; synthesised sounds.
- `game/src/shots.js` — screenshot scenes played by an autopilot angler.
- `main.ts` — copies `game/` + `screenshots/` to `/output`, writes the dossier.

Built for the make.fun fishing-game bounty. Join make.fun with referral
`515temp1`.
