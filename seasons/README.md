# The Oversight: Seasons

A quick, replayable rebuild of The Oversight. It uses the game's own content (people, jobs, monsters, the 10 paths and their gods, regions, prey and sponsors), and every tap is a decision. The design is in [docs/SEASONS-DESIGN.md](../docs/SEASONS-DESIGN.md), and §17 records what building it changed.

- **Pilot:** one Episode, 5 days, about 5 minutes. It airs in the region's hard season. You get picked up or cancelled on ratings, and a picked-up Pilot can be aired as a full Season.
- **Season:** 4 Episodes, 20 days, about 30 minutes. A headliner closes each Episode, then come the Finale and the Table.
- **Daily:** a Season from today's seed.

## Play it

No build step. Serve this folder and open `index.html`:

```
python -m http.server 8742 --directory seasons
```

It saves after every tap (localStorage). The Codex, the runs played and your best seat carry between runs.

## Layout

| Path | What |
|---|---|
| `engine/core.js` | The decision loop: `state.decision`, `options()`, `act()`, save and load |
| `engine/setup.js` | A new run: region, aired paths, village, contestant |
| `engine/world.js` | Days, cards, the Episode road, posts, raids, hunger, supper |
| `engine/combat.js` | Fights: tells, answers, riposte, Openings, headliners, the Finale, succession |
| `engine/build.js` | Levels, the draft, classes, ascension, abilities and god verbs |
| `engine/hunt.js` | Stalking prey |
| `engine/show.js` | Sponsors, boxes and gear, strangers, System events, the Table, endings, meta |
| `ui/` | The one-screen phone UI |
| `content.js` | Generated from `src/data` plus `seasons/data`. Don't edit it |
| `data/` | Seasons-only content: ability effects, synergies, monster answers, job skills, calendar, adult-only line overrides |
| `tools/build-content.js` | Rebuilds `content.js`. `--check` fails on content problems |

## Tests

| Command | What it proves |
|---|---|
| `node scripts/seasons/test-seasons.js` | Content gates, determinism, save/resume after every tap, a 400-run fuzzer with no softlocks, forced taps ≤10%, Pilot renewal. Quick list |
| `node scripts/seasons/test-seasons-band.js` | The strong bot wins 35–60% of Seasons with a fresh Codex and with a full one. Skill matters, and Pilots stay a real challenge. Full suite |
| `node scripts/seasons/balance.js 200 strong [--full] [--pilot]` | The balance numbers behind the band |
| `node scripts/seasons/trace.js bal3 strong` | One run as a player would read it |
