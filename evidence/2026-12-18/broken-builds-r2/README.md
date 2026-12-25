# Broken builds, round 2 (w14, 2026-12-18)

Steve, 2026-12-17: "i want to hear aout all the cool builds that break game
in ways i never onssidered."

This is the second run of the broken-build search. Round 1 is in
`evidence/2026-12-17/broken-builds/`. It ran on the tip after these merges:
w5, w6, w7, w9 (gardens from real rates), w11 (water and upkeep as work) and
w13. The base also has w14's own ledger fixes, described below.

**Base and tools.** Game and search tooling at `ffb6a119f`, which is
garden-revamp-goals `8ce002014` plus the four body-ledger fixes below.

**Method.** The same tools and settings as round 1:

- Screening: MAP-Elites with 40 evaluations on seed 9401. 31 of the 40 had
  distinct outcomes, because some gene changes don't bind.
- Confirmation: 7 elites plus the reference plan on seeds 9411 (South Asia),
  9412 (Amazon) and 9413 (temperate Europe), beside the `playloop` and
  `capable` bots.
- Labs on seeds 9501 and 9502.
- Each run is 45 harness days and ends between game day 52 and 77.
- At most 3 processes at a time.

**We don't nerf by default.** Below, each build has a recipe, what it
breaks, and its kind:

- **(a) fun-broken:** working as designed and scary good.
- **(b) bug-broken:** the code contradicts its own card or canon.
- **(c) degenerate:** removes a decision.

## What changed since round 1

| Round-1 build | Now |
|---|---|
| The river (fish duty in big-fish regions) | **Gone.** Fish follow the water, the fisher and the stock. Fish is 12% of village food on the confirmation seeds, against 55–93% before. Foraging is the main food now (65%). |
| Fear Loom stall | **Gone.** Looming now costs 25–32 HP over 12 turns; it was 0. |
| Emergency hunt makes food from nothing | **Lab unchanged:** 49,272 kcal in 0 ticks on 9501, 37,547 on 9502. Rarer in play: 49k kcal across the 30 confirmation runs and 555k across the 40 screening runs, against 1.94M in round 1's 40 screening runs. The w12 fix is not merged yet. |
| Long Table feeds away villagers | **Unchanged:** 300 kcal relieves 440 hunger, 200 of it for away villagers, on both seeds. The w12 fix is not merged yet. |
| Gods by accident | **Stronger.** See build 2. |

## Ranked

### 1. The compound-interest village: Hoarder's Interest plus bigger bins (bug and fun-broken)

**Recipe.** Get Hoarder's Interest onto two or more people (the player or
villagers who draft it). Let the residents build bigger bins whenever the
bins fill.

**What it breaks.** Each holder earns 3.75–10% a day on the day's opening
stock. The rate rises with miser assembly. Interest stops only when the bins
are full, and full bins are what start the next bins build.

The bins also grow too fast, which is a bug. Bigger bins multiply the cap
by 1.5 (`foodStore.js:1079` and `food.js:2209`). But both read
`pantryCapKcal()`, and the Longhouse wrapper (`havenGrowth.js:1327`) has
already multiplied that by 1.25. Each tier stores the Longhouse bonus into
the base, so it compounds: ×1.875 per tier instead of ×1.5.

**Evidence.** forager-gardener-a6f43641, seed 9401 (eastern woodlands, fall):

- Hoarder's Interest paid **5,326,153 kcal in one run**. That was 92% of
  everything the village stocked. Two holders were paid at a rate that rose
  from 3.75% to 10% by day 45.
- The bins went 120k → 150k → 281k → 527k → 989k → **1.85M**. With an
  honest ×1.5 per tier, four tiers would be 759k.
- The pantry held about 1.6M kcal from day 63, for a village of 15.
- Interest paid 200–290k kcal a day, about ten times what the village eats.
  Spoilage of the oversupply holds the level.
- The player ate 0 kcal from the Eat button in the whole run.

On seed 9401, 31 of 40 screening runs drew Hoarder's Interest, and it was
29% of all village food. On the confirmation seeds it was 0–12%: it depends
on who in the village drafts it.

**w10's stacking reproduces.** In the lab, the player plus 3 villagers
holding it, with the bins at 60k, earned:

| Seed | Per day | Total over 6 days |
|---|---|---|
| 9501 | 6.1k–10.7k | 52,553 |
| 9502 | 5.7k–8.1k | 41,428 |

One holder alone earns 1.4k–2.4k a day.

**Kinds:**

- The stacking per holder is documented as `interest_holder_parity`, so it
  is fun-broken.
- The Longhouse compounding is a bug.
- Together they make food irrelevant ("does this let you skip dinner?":
  yes, forever).

### 2. Gods by day 25, and two gods at once (degenerate, with a fun-broken edge)

**Recipe.** Take what the draft gives, leaning hunter or survivalist.

**What it breaks.** Godhood is now common and early.

- **Screening:** 22 of 40 plans on seed 9401 became gods, against 15 in
  round 1.
  - The earliest was Apex Predator at **game day 25** (hunter-beastmaster-2d3b542a).
  - **The reference plan, the play-loop bot's own picks, was Apex Predator
    by day 29.**
- **Confirmation:** explorer-cartographer-2ac4d4ed ascended on **all three**
  seeds: Unkillable at days 51 and 31, All-Seeing at day 26. The bots
  ascended on 0 of 6.

**Two gods at once.** survivalist-undying-88b427a7 (seed 9401) did this:

1. The bearer died on day 11.
2. The heir became Shepherd of the Dead on **day 35**.
3. She re-drafted into survivalist/furnace.
4. She became **the Unkillable as well on day 54**.

She held Raise Echo and Phoenix together through day 69 (`twogod-9401`
trace in the summary). Ascension never checks for a god already held, and
round 1 showed a god outlives its kit. So "ascend, let the kit go, ascend
again" is a real build. It is fun-broken and very roguelite, and it's
Steve's call whether it stays.

### 3. Fights stopped hurting (c)

The play-loop bot's first strike now reads what a beast did last time
(`16f423074`). On the confirmation seeds:

- On 9412 and 9413 it lost **5 HP in 11 and 15 fights** (8 and 11 of them
  without a scratch).
- free-b7bb56e9 lost **0 HP in 14 fights** on 9401.

Builds no longer matter much in fights. A gardener and a juggernaut
dominate alike, as in round 1, only more so. Canon says "It should be a
fight. A hard one."

### 4. Long Table and the Emergency hunt (b)

Both are unchanged in the lab (see the table above). They are waiting on
w12.

### 5. Water is never a decision for the player (design note)

In 35 of 70 runs the player never drank and was never thirsty. The hall
meal now waters the bearer from the cistern (`f08c37f32`, w11, marked
[needs-eyes]), so the cost of water moved to the villagers who fill the
cistern. This is not a break, just the detector reporting the design
honestly.

## The four small defects (fixed in `ffb6a119f`)

All four have a repro on the real engine, a test with a failing control
(`scripts/test-food-body-caps.js`, quick; and `scripts/test-buildseek.js`),
and a killed mutant:

| Defect | Source | Fix | Mutants |
|---|---|---|---|
| kcal -17 after `fieldDo:patch` | forage sweep, pry, thorns and rubble debited with no floor (10 kcal became -50) | spend to 0, like every other paid action | `body-forage-below-empty` |
| health 102 or 110 of 100 | letting Survivor (+10 max HP) go through the real replace path left 110 of 100 | `settleBodyCaps` when an ability-set change lowers a cap (a gain never trims) | `body-caps-unsettled`, `body-health-over-max` |
| belly 2,844 on a 2,400 cap | letting Deep Reserves go left 12,000 on 2,400 | the same settle; the burned kcal are said aloud [needs-eyes] | `body-belly-over-cap` |
| pack 48.8 kg on 24 kg | a held fishing place hands over a whole 30 kg pirarucu carcass. Kills are never refused; the burden tier prices the haul (Steve 2026-10-06, "weight is a calorie tax") | the designed soft overload: the detector leaves carcass weight out and still flags any other overload | `exploit-detector-carcass-haul` |

None of the four flags recurred on the original seeds after the fix:
warden 9401, seer 9401, bulwark 9412. On this base the original runs no
longer reach the states, so the prepared repros in the test are the proof.

## What the search could not reach

- No Table win in 45 days.
- Party makeup and season can't be steered from the play loop.
- One screening seed. Seed 9401's Hoarder village is luck of the draft.
- `test-food-pot.js`, in the full green list, already fails on
  `8ce002014` (4 checks). That is not from this work.

## Reproduce

```
node scripts/buildseek-search.js --budget 40 --days 45 --seeds 9401 --par 3 --out <dir> --rng 4
node scripts/buildseek-search.js --budget 0 --days 45 --seeds 9401 --par 3 --out <dir> --rng 4 --confirm 5 --confirm-seeds 9411,9412,9413
node scripts/buildseek-labs.js all --seed 9501 --out labs-9501.json
SEED=9401 PLAN='<forager-gardener-a6f43641 plan, in the summary>' node scripts/buildseek-probe.js
```

`summary.json.gz` holds every evaluation with per-seed rows and the pantry
ledger by source, the flag census, the labs, the Hoarder dawn trace and the
two-god trace.

## Reported after this round

### Armored solo fights at waves 1-2 (fun-broken, kept)

**Recipe.** One villager in bark armor (protection 15) with a hunting
spear, alone against a wave-1 or wave-2 monster at full HP.

**What it breaks.** "Nobody kills it alone" was an agent's benchmark. Bark
and spear beat the Highbeam Deer 192-200 times in 200, and hushwolf,
bulldozer, mirror_stag and memory_projector 200 in 200, with no deaths.
Hide armor makes it safer still. It stops at wave 3: the Gavel is never
killed alone in any kit. These wins are about a quarter of villager field
fights and bring Haven almost none of its meat.

**Kind.** (a) fun-broken: working as designed and scary good at waves 1-2.
Kept. The lead (2026-12-24): strong builds are reported, not cut. Steve's
words: "It should be a fight. A hard one." and "I love the broken builds
component of roguelites."

**Tests.** `scripts/test-real-fights-20261008.js` and
`scripts/test-break-monsters3-fieldfights-20261008.js` hold what is true
(w12, 8721715561): no kill bare, with a spear alone or in bark alone; bark
and spear kill at least 85% and still cost 40 HP or more on average; hide
and spear never kill the wave-3 Gavel.

**Evidence.** `evidence/2026-12-23/w12-armored-solo/` (the grid and the
options, none built) and `evidence/2026-12-23/w12-deer-truth/`.
