# Two read-only probes (lane fights, 2026-12-28, SIM-QUEUE line 9)

Nothing in the game was changed. Raw traces are outside the repo, in D:/owtmp/goal/fights-out/probe9: the hook, the analysis script, each case's combos.json, and say.txt for the 27106 pair.

## 1. Fight combinations, per person

- **Setup:** 16 seeds (27201-27216, not goal seeds), playloop, 150 days, the merged tip d87b5c7861.
- **Hook:** a preload (probe9/hook.js) samples each person every day, right after npcSynergyTick. The bearer counts as holding an ability when synergyLegLevel > 0; a resident when it is in npcOwnedIds. "Found" means the bearer's synergies list or the resident's npcSynergies.
- **Full numbers:** combo-legs-summary.txt.

| | count |
|---|---|
| people who were ever on the roster | 527 (about 33 a run) |
| holding at least one leg of a fight combination | 488 |
| holding every leg of one set, at some point | 115 (22%) |
| who found a fight combination | 99 (about 6 a run) |
| person-combination pairs with a leg held | 1980 |
| ... with every leg held | 135 (49 of them across two god paths) |
| ... found | 111 (42 across two god paths) |
| ... every leg held and never found | 24 |

- **Time:**
  - From the first leg held to every leg held: median 24 days.
  - From every leg held to found: median 11 days. Residents find a combination after 12 days of holding all its legs; the bearer finds one through use.
- **The bearer:** 150 pairs with a leg, 12 with every leg, 4 found, across 16 runs.
- **What stops it:** 1611 pairs end one leg short.
  - In 1212 of them (75%), the missing leg belongs to a god path the person holds nothing from.
  - In 295 (18%), it is on a path they already walk.
  - In 104, it has no path.
  - The missing legs are spread across survivalist 341, forager 211, miser 201, brawler 193, explorer 152, socialite 128, shieldbearer 107, hunter 104, and others.
- **Which are found:** a few combinations account for nearly all finds.
  - master_of_flame 41, ember_harvest 15, fear_itself 12, stand_together 12, thorn_purse 5, mourners_chorus 5, sanctuary 5.
  - 12 of the 28 are never found. Among them are the duos hammer_and_anvil, sand_and_knuckles and trade_of_blows, and one_person_army, living_armor, undying_fury and refuses_death.
- **Read:** fight combinations rarely come together in one person. When someone is one leg short, three times in four the missing leg is on another god path. The combinations that are found are mostly ones whose legs come early and from common paths. Stronger payoffs (C37) cannot show in a goal that sees only so few combinations.

## 2. Seed 27106: why C45 cost the Table win

- **Setup:** the C45 check's two roots (tip b1eae5a61d and tip plus C45), the candidate's collector, the same child arguments as the panel. Both traces reproduce the panel's outcomes: the tip wins the Table on day 94; with C45 the run is alive and unseated at day 245.
- **The split, day 45, the first and only difference until then (say.txt line 7639):**
  - Both runs: a stranger raises the beam and fires at Rosa (97/100 HP).
  - Tip (old beam): "107 beam damage (no resistance)". Rosa dies, which is the run's FIRST GRAVE crisis.
  - C45: "Rosa's gear absorbs 45", she takes 90, is left on 7, flees, and lives to day 245.
- **After that the runs drift apart.** Both still reach Arc III, regional scale (the candidate reaches global), wave 5 called (day 90), and the day-90 audit "yours are not done".
- **The one missing deed is a Producer faced** (the lesser seat's w5 bar).
  - Tip: on day 93 the party meets The Cancellation, survives it ("You lived to tell it"), and is seated the same day.
  - C45: in 155 days no Producer is ever faced.
    - The Cancellation is cast as the headliner 2 tiles north of Haven (day 90).
    - It is "at Haven's door" on days 97 and 104.
    - It is "within reach of the woodlot" from day 97: the hearth goes cold on 73 sampled lines, against 8 on the tip.
    - It makes a den 4 tiles north-east of Haven (day 101) and is "within reach of the yard" (day 114).
    - Meanwhile the Producer errand (win-plan.js) keeps saying "No sign worth walking", "range blind", and "Ridge's sign ... 25 days ago — gone cold".
- **Finding for the owner of win-plan.js (not fixed here):** the errand's sign comes only from field-fight contacts (winPlanNoteSighting → meetSignNote), with a 14-day age limit. What the village itself says aloud does not reach it: a Producer at the door, beside the woodlot or the yard, or its announced den. So the seekers range blind beside a Producer the village names every day. It is an honesty and wiring gap, and fixing it changes behaviour, so it needs its owner's proof and a holdout.
- **The C45 part is not a defect.** Rosa's armor took its share, as Steve's rule asks, and she lived. The lost seat comes from a later divergence and the errand gap above.
