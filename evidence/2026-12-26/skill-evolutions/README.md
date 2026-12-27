# Skill-top evolutions, Herd Dream and the lanes: the 16 (w13, 2026-12-26)

Branch `agent/w13-evo-reach`. Agent decisions on the lead's rulings; Steve's
line behind them: "let's not confuse human skills and alien abilities".

## Terms (committed before the first run)

- **Arms.** Base: lead/next `f68a0f3f3b`. Candidate: this branch at the
  commit that carries this README (code from `823bc54b39`). Lean roots
  (`git archive` of src, scripts, index.html, sw.js without test/analyze/
  journey/probe/diag scripts). The same observer, `evo-count.js`, in both,
  through `mk.js` (goals-probe plus the observer).
- **Seeds.** 79301-79316, never used before. Not goal seeds (5001-5016),
  not confirm seeds (50101-50164), not 76001-76064, not 81001-81016.
- **Runs.** capable, playloop, maker, caregiver; 120 days; `SIM_LANDING=varied`;
  two processes at most (`run.sh`). 128 runs.
- **Observer.** Read-only: say and tele as they pass, and the held state at
  each day's end. Checked neutral on one run before the panel (plain probe
  against the observed one, IDENTICAL).
- **Exposure first** (candidate): people reaching each of the seven human
  tops (bearer and residents); evolutions taken per run by family and route
  (skill or gift); people holding two or more human evolutions; Herd Dream
  fires and food per run; fear_aura's opening hesitate per fight and fight
  length, with and without it; fear_aura held with method_madness.
- **Outcomes** (paired by seed and policy, bootstrap 95% interval): resident
  days, havens lost, human deaths, pantry at the end, wins. A trip is an
  interval wholly on the harmful side of 0 for resident days or havens lost;
  it is investigated, never tuned on these seeds. Win counts carry the KNOWN
  FAULT note: the bots see a Table price no player sees.
- **Not done here.** No number is set from this panel; Herd Dream's 300 kcal
  is provisional until w5's edge fix (9eca01c8cb) lands and the herd panel
  is run again.

## Words changed [needs-eyes]

Old lines kept here; the new ones are in the game.

- Bloodline, flavor. Old: "You don't follow the blood. The blood follows
  you, begging to be found." New: "You don't lose a trail. A drop on a leaf,
  a turned stone, and you know which way it went."
- The other line the lead named, "something your bloodline carried and
  forgot", is Old Blood's (latent_knack, human-deep), not Bloodline's. Old
  Blood stays as ruled; offered, not built: "The knack was never a trick. It
  was taught by someone who learned it the hard way, and you were watching."
- Smoke Prophet. Old choiceText: "Fire and smoke have stopped being tools.
  They're collaborators now -- they want the food to last as much as you do."
  Old flavor: "The smoke curls the way you ask it to. You've stopped finding
  that strange." Old verb: "Once you know how to smoke food it never fails,
  even when the fuel runs out: the smoke obeys." New: a skilled smoker's
  sureness, and the verb says what is true (with the technique, the batch
  comes out right even when the fuel runs out; smoked food keeps half as long
  again).
- Herd Dream keeps its words; its verb now names its cause instead of "about
  one dawn in five".

## Herd-met panel (before the number)

`herd-met.js`, `herd-readout.js`, `herd-run.sh`: seeds 79201-79216 x 4
policies, root 5182ed001b. Bearer herd days with the two deer marked: 930
over 64 runs (median 5, 47 runs with any). By region: sa_amazon 300 over 8
(collared peccary 244, capybara 81; 259 at Haven), eu_temperate 147 over 8,
south_asia 190 over 12, east_asia 161 over 12 (sika deer), sahel 72 over 12
(a third on the grid edge), na_eastern_woodlands 60 over 12 (white-tailed
deer). At 300 kcal a dream: about 11,250 / 5,500 / 4,750 / 4,000 / 1,800 /
1,500 kcal a run. Not tuned by region (the lead).

## Results (the 16, read 2026-12-26)

128 of 128 runs, rc 0, observer errors 0. Neutrality on seed 79399 playloop,
plain against observed, IDENTICAL on both roots. Read-out: `readout.js`
(full tables in `readout.txt`); per-run summary in `summary.json.gz`.
Family of a skill: `skillmap.js`, from the candidate's own `skillEvoFamilies`.

### Exposure, candidate (base in brackets)

People reaching a human top (a skill at level 3) at run end, 64 runs:

| family | runs with any | runs, bearer | people | residents | skills (people) |
|---|---|---|---|---|---|
| care | 47 (45) | 20 (18) | 73 (72) | 53 | steady_hands 63, wound_care 15, herbal_medicine 6 |
| combat | 24 (25) | 24 (25) | 24 (25) | 0 | patient_aim 18, intimidating_presence 9, haymaker 8, ambush 8, others 14 |
| fieldcraft | 58 (58) | 23 (21) | 302 (300) | 279 | soft_step 289, track_read 19, stalk 19, animal_behavior 9 |
| craft | 51 (51) | 29 (30) | 73 (72) | 44 | preserve_food 69, field_dressing 13 |
| social | 39 (37) | 21 (20) | 49 (47) | 28 | mediate 48, gossip_network 8, silver_tongue 4 |
| investigation | 5 (7) | 5 (7) | 5 (7) | 0 | read_people 5 |
| exploration | 8 (7) | 8 (7) | 8 (7) | 0 | old_world_cache 8, pathfinder 1 |

No resident tops a combat skill, and none can: no resident use route
practises one (nor track_read's investigation cousin read_people,
pathfinder or old_world_cache; logged in OPEN-QUESTIONS).

Evolutions taken per run, by family, route and who (candidate):
fieldcraft/skill residents 4.88 and bearer 0.38 (Bloodline, the family's
only choice, so it turns without asking); care/skill residents 0.89;
craft/skill residents 0.72; social/skill residents 0.52; system_social/gift
residents 0.11 (crowd_favorite following its lane). The gift routes are
unchanged within noise (system_dark 4.17 against 4.36, system_strange 2.31
against 2.41, system_utility 0.97 against 1.16, latent_knack 1.41 against
1.52, combat 0.11 against 0.13, system_combat 0.09 against 0.08).

People holding human evolutions at run end: 392 with one or more (base 8),
65 with two or more (base 0); runs with two or more in the community 60 of
64 (base 0).

**Bearer offers are not taken by the bots.** No policy calls
chooseEvolution, so the bearer's two-way human tops (care, combat, craft,
social, investigation, exploration) stay waiting; a probe of 8 candidate
runs (`gc.js`, `gc.sh`; results identical to the panel's) found them open
at day 120. The bearer's gift choices were never taken in either arm for
the same reason. This panel measures the residents' turns and the bearer's
one-way tops; the bearer's two-way choice is proved by the screen scene
`s-skill-evolve-felt` and `test-skill-evolutions.js`, not by bots.

**Herd Dream: 0 fires in 64 runs, 0 kcal.** It opens from Beast Calm at its
bottom. Residents held Beast Calm in 61 of 64 runs, but no holder turned in
either arm: a resident deepens it only through the hunt's "saw it first
because of Beast Calm" lesson, and the probe counted 2 such lessons in 8
runs, every holder still at depth 1 on day 120. The bearer held it in few
runs and the bots do not choose. The 300 kcal stays provisional; the dream's
reach, not its size, is the open fault (reported to the lead).

fear_aura: 89 opening hesitates in 7175 fights (base 79 in 7346); median
fight 1 round with a hesitate against 2 without (both arms); fear_aura held
with Method Madness by 3 people (base 1). The observer's round count reads
`f.round`; 7 candidate and 4 base fights read over 200 rounds (a long-lived
fight object, both arms), so means are given for fights under 200 rounds
only (2.90 against 3.69).

### Outcomes, paired, 64 (bootstrap 95%)

| metric | base | cand | diff | interval |
|---|---|---|---|---|
| resident days | 1090.1 | 1085.3 | -4.8 | [-46.2, +31.2] |
| havens lost | 0.06 | 0.08 | +0.02 | [0, +0.05] |
| human deaths | 1.88 | 1.80 | -0.08 | [-0.33, +0.14] |
| hungry | 128.7 | 115.1 | -13.6 | [-29.6, -3.6] |
| low-pantry days | 0 | 0.02 | +0.02 | [0, +0.05] |
| pantry at end | 339152 | 346293 | +7141 | [-35609, +46059] |
| wins | 0.28 | 0.33 | +0.05 | [-0.02, +0.13] |

No interval lies wholly on the harmful side for any policy (per-policy
tables in `readout.txt`). Hunger fell (maker -16.4, [-29.1, -4.6]); the one
extra lost Haven is caregiver 79305's, a single run (the other five are the
same seed and policy in both arms). Wins: KNOWN FAULT, the
bots see a Table price no player sees; not a player verdict.

### Second branch, the 8 care and combat magic gifts (panel facts only)

Held in many runs (residents: iron_stomach 56, purify 52, battlefield_grace
56, war_cry 34, adrenaline_control 22, trade_of_blows 20, unbreakable 20,
adrenaline_surge 7), but the only turn any of them took in 128 runs was
trade_of_blows to Red Mist (7 candidate, 8 base, all residents). No synergy
names an evolution or its flags, so moving their destination removes no
pair; what would change is the holder's evolved effect.
