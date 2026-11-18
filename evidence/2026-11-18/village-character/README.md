# Villages with character; nomads, kin, collapse merges and the fold-in (2026-11-18)

Steve 2026-11-18 (STEVE-ANSWERS):
- "I don't want war to always happen. It's a possibility depending on the
  neighboring villages that spawn and the people that spawn in them."
- "New Villagers can also be nomads or people looking for their family etc.
  or if a village nearby is about to collapse they might combine with yours
  or vice versa"

## What changed

- Village people have temperaments (`migration.json villagePeople`), and a
  village's character (`minds.js vaCharacter`) is read from them. Only a
  warlike village (bold 0.6+, giving under 0.6) raids on a grudge.
- Nomads: a finite pool on the roads (`roads`, 4-10 per world) joins Haven
  without costing any village (wayfarers, curious visitors, the road applicant).
- Kin: scattered family of a living Haven villager can find Haven
  (`familyArrivalTick`) once Haven has room. Never the bearer's own kin (the
  Long Way Home keeps them), never the Taken.
- Collapse merges: a dying (4 or fewer people) or starving neighbour that is
  not warlike or too proud petitions to combine; admitted people come out of
  that village, and a village emptied this way is gone (`mergedInto`).
- The fold-in, "or vice versa": while Haven is failing (3 or fewer others, or
  2+ hungry days) a generous neighbour that likes Haven offers to take everyone
  in. Join them (Haven's living people move with their trust and health,
  `adoptJoinedVillage({carry:true})`) or hold on (asked again after 10 days).

Tests: `scripts/godpath/test-village-character.js` (42 pass, quick list; removing the room check fails it) and
`test-finite-people.js` (37 pass).

## Measured (reference bot, 64 matched seeds 190423-190486, 150 days)

Previous build (`../price-what-the-build-did/`): 37/64. Two rounds today:
`scorecard-vc64.log` is the first build, where kin walked in even when Haven
was full. `scorecard-kinroom64.log` is the final tree, where kin wait for
room. The full check caught the first build: on the person-trust seed a kin
arrival on day 9 overcrowded Haven, three people walked out by day 15, and the
bonds gate opened for nobody. Switching kin arrivals off restored it.

| | Before | Kin walk in | Final (kin wait for room) |
|---|---|---|---|
| won | 37 (58%) | 39 (61%) | 38 (59%) |
| mean ended run | 101 days | 105 days | 97 days |
| median run | — | 125 | 85 |
| doors at 5%+ of wins | — | 5 | 4 (beloved 13, witness 9, feared 9, indispensable 7) |
| full-seat wins | — | 41% | 63% |
| villages lost | — | 1 | 3 |

No holdout round. 59% is inside the 35-60% target. The median dropping
from 125 to 85 means fewer runs reach the bot's day-125 give-up; the cause is
not yet traced. Defiant wins went from 2 to 0, so doors at 5%+ fell to 4.

## How often it fires (`probe-12seeds.jsonl`, seeds 190423-190434, first build)

- Warlike villages: 0 in 10 of 12 worlds, 1 in 2. Grudge raids: 0. War is now
  a possibility, and in these 12 worlds it mostly did not come.
- Haven's newcomers: 10-53 per run (388 total), of them from the road 1-7 (26)
  and kin 1-7 (37).
- Villages emptied: 0-4 per run (19 total).
- Merge petitions asked: 0-4 per run (21 total); merges admitted: 0. The
  reference bot never took a collapsing village in on these seeds. Open:
  whether the bot's petition answer or the room/food check refuses them.
- Fold-in offers taken: 0. Haven rarely falls to 3 people in bot play, so the
  offer is proven in tests and in the browser, not yet in natural bot runs.

## Phone (390x844, prepared scene, real taps)

Prepared: Haven trimmed to the bearer plus two, Emberhold liked Haven and was
generous, `fold.dailyChance` 1, `foldOfferTick()` run from the console.
- `fold-offer-before-r1.png`: no offer row yet; the scene was set from the
  console without a redraw, so nothing showed until the next real step.
- After one real step, the offer is spoken in the message box
  (`fold-offer-place-r1.png`) and its buttons sit in the Place panel.
- `fold-offer-button-r1.png`: Place list scrolled by wheel to "Join them".
- Tapped "Join them": the village became Emberhold, roster 3 -> 9 with 2
  carried (`foldedFrom {village Haven, people 2}`), offer cleared
  (`fold-offer-after-r1.png`, journal "Haven folded into Emberhold").

Known gap (existing, not new): all of these choices (begging, raids, petitions,
the fold-in) live in the Place panel on the phone; the main screen only shows
the spoken line, with nothing pointing at Place.
