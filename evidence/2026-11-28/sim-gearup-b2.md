# sim-gearup-b2 — TIERSTRIKE: gear tier scales strike damage

**Run:** fleshout-loop-b-20261128T1530Z, axis winnability-chain, lever loop B
**Verdict: GO** — land the lever (env-gated, flag off by default). K1, D1, D2, G1, W0, W1 all pass on the frozen bars. But the GO is a one-seed story (see §7): the lever turns the one village that already holds alien-tier gear from "sometimes kills" into "usually kills"; the other seven seeds kill nothing on either leg. Enablement needs a 12–16-seed confirm on a fresh band first, and the deaths guardrail is at its edge.
**Branch:** `sim-gearup-b2` — worktree `~/workspace/worktrees/sim-gearup-b2` (coordinator merges; never pushed by this worker)
**Prereg:** `evidence/2026-11-28/sim-gearup-b2-prereg.md` (commit `43cd47b51`, frozen before any judged sim)
**Anchor:** `0ce929948b7e` for both legs. Seeds 112721–112728 (fresh band, verified against all prior preregs). Horizon 150d, death-aware. Policies: competent verbatim, sha `c9142f66231fc980d4eb76539ca45b1ec1b67dfad88f4d529264119b827bb806` (moved since the confirm's `1884c885…` by sim-raiserseat-a; same policy on both legs). Substrate env: `VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1 SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1 PARTYSTART=1` on BOTH legs; after leg adds `TIERSTRIKE=1`. No fleerepair/emptybow turn-economy fixes in substrate (held branches only).

## 1. The lever, in plain words

Until now, a fighter's weapon only mattered through its bonus number, and that number was halved before it ever reached the strike. A phase blade (bonus 60) and a kitchen knife (bonus 8) lived in the same world — the blade hit harder, but not *that* much harder. On the after leg, the weapon's tier matters on top of its bonus: a fighter's strike is multiplied by their best weapon's tier — ordinary gear (tier 1) hits exactly as before, a tier-2 weapon hits 1.5× as hard, tier-3 hits 2×, tier-4 hits 2.5×. The tier is read off the weapon itself (`tier` or `lootTier` in the item data; only the seven alien weapons carry one, everything ordinary is tier 1). That is the whole change: one multiplier at the weapon-strike sites in `src/js/fieldFights.js` (lead, all three allies, the ambush opening, the bow volley, the contact finish). Off-mode is byte-identical by construction (W3 verified it live). The halved fold-in is untouched — un-halving stays a later option. The flag is named `TIERSTRIKE`, not `GEARTIER`, because `GEARTIER` already belongs to the main-session abilities-pass arm (Tangle Line + ability cells); this arm does not touch that arm or `villager-agency.js`.

**Why this lever:** the PARTYSTART confirm proved damage can move and produced the first wave-4 kill, but at 1 kill in 20 fights — and its metric review said damage had done its job. This arm is the last damage-formula candidate before survival work: if gear tier is what separates the villages that kill from the ones that don't, scaling strikes by tier should show it in the kill rate.

## 2. Before / after — the numbers

| | Before | After |
| --- | --- | --- |
| Expedition wave-4+ pool | 24 | 85 |
| Fought (≥1 round) | 6 | 22 |
| Evades (0 rounds, spotted and avoided) | 18 | 63 |
| Wave-4 kills | 2 | 9 |
| Kills per exposure | 0.333 | 0.409 |
| Fights at/above the ~111 kill line | 1 | 15 |
| **K1 PRIMARY — kills per exposure** | — | **PASS (9 ≥ 1, 0.409 > 0.333)** |
| **D1 SECONDARY — median party dpr** | **92.84** | **265.52 (×2.86)** |
| Overall mean dpr (all fought rows) | 113.99 | 309.88 (×2.72) |
| Paired mean dpr (seeds with fought rows both legs) | 94.71 | 178.54 (×1.89) |
| Winnable flees (race says the party could have won) | 1 (share 0.25) | 5 (share 0.45) |
| Fights ended by lead death | 0 | 0 |
| Instrument errors | 0 | 0 |

**K1 (primary, frozen): PASS.** After-leg kills ≥ 1 AND rate after > rate before; measured 9 kills, 0.409 > 0.333.
**D1 (secondary, frozen): PASS.** After ≥ before × 1.15; measured ×2.86.
**D2 (kill-line diagnostic, frozen): PASS.** After-leg line-crossings ≥ 2; measured 15.
**G1 (hard guardrail, frozen): PASS — but at its edge.** Deaths/run 104.88 → 114.5 (+9.62 ≤ 15); pooled deaths/100d 76.3 → 83.0 (+6.7 ≤ 8). The rate margin is 1.3. The panel's per-seed-mean definition gives +8.54/100d — above the same +8 bar (see §6).
**W0 (instrument validity): PASS.** All 22 after-leg fought rows show `gearTier.on: true`; all 6 before-leg rows show `on: false`; allied rows on both legs show `allyFromStart: true` (PARTYSTART=1 substrate).
**W1 (pool floor): PASS.** After-leg fought 22 ≥ 3, before-leg 6 ≥ 3.

### Wall numbers

| | Before | After |
| --- | --- | --- |
| National scale | 0/8 | 0/8 |
| Full-seat wins | 0/8 | 0/8 |
| Reached wave 4 | 8/8 | 8/8 |
| Reached wave 5 | 4/8 | 4/8 |
| Median survival | 150d | 150d |
| Village deaths per run (mean) | 104.88 | 114.5 (+9.62) |
| Village deaths per 100 days (pooled) | 76.3 | 83.0 (+6.7) |
| Villages lost | 4/8 | 3/8 |

Per-seed trajectories (before → after): 112721 survived 150d/199 → survived 150d/199; 112722 survived 150d/385 (wave 5) → lost 94d/199 (wave 4); 112723 lost 103d/175 → survived 150d/199; 112724 lost 130d/375 (wave 5) → lost 138d/350 (wave 5); 112725 lost 133d/199 → lost 121d/199; 112726 survived 150d/660 (wave 5) → survived 150d/560 (wave 5); 112727 lost 134d/199 → survived 150d/350 (wave 5); 112728 survived 150d/560 (wave 5) → survived 150d/715 (wave 5). No wins on either leg. **Reachability unchanged**: waves 1–5 are reachable, wave-4 kills happen only where the gear already exists, with or without this lever — the lever changes how often the geared village kills, not which villages can kill.

## 3. Per-fight tables

### Before leg — 6 fought fights (dpr = party damage per round)

| Seed | Day | Monster | Rounds | Outcome | Class | dpr | Monster HP left | Lead HP left | Winnable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 112721 | 67 | audit | 8 | fled | F2 | 99.00 | 355 | 38 | yes |
| 112724 | 51 | eater | 7 | fled | F3 | 51.86 | 732 | 44 | no |
| 112728 | 37 | strike | 4 | fled | F3 | 51.00 | 871 | 16 | no |
| 112728 | 67 | eater | 3 | fled | F3 | 86.67 | 839 | 38 | no |
| 112728 | 79 | eater | 9 | **kill** | vKill | 107.78 | 0 | 48 | yes |
| 112728 | 98 | timeslot | 5 | **kill** | vKill | 287.60 | 0 | 53 | yes |

### After leg — 22 fought fights

| Seed | Day | Monster | Rounds | Outcome | Class | dpr | Monster HP left | Lead HP left | Winnable |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 112721 | 118 | strike | 11 | fled | F2 | 90.55 | 80 | 44 | yes |
| 112721 | 125 | reunion | 6 | fled | F3 | 58.33 | 896 | 44 | no |
| 112721 | 125 | audit | 3 | fled | F3 | 24.33 | 1205 | 13 | no |
| 112721 | 127 | reunion | 2 | fled | F3 | 55.50 | 1125 | 19 | no |
| 112721 | 129 | eulogy | 3 | monster left | mFlee | 51.67 | 878 | 66 | yes |
| 112721 | 133 | eulogy | 3 | monster left | mFlee | 47.00 | 772 | 47 | no |
| 112724 | 51 | eater | 7 | fled | F3 | 51.86 | 732 | 44 | no |
| 112728 | 84 | influencer | 5 | **kill** | vKill | 212.40 | 0 | 78 | yes |
| 112728 | 94 | influencer | 1 | **kill** | vKill | 1086.00 | 0 | 79 | yes |
| 112728 | 108 | algorithm | 2 | **kill** | vKill | 599.50 | 0 | 61 | yes |
| 112728 | 111 | congregation | 3 | **kill** | vKill | 304.33 | 0 | 61 | yes |
| 112728 | 121 | network_note | 4 | **kill** | vKill | 298.25 | 0 | 75 | yes |
| 112728 | 122 | rerun | 4 | fled | F3 | 176.00 | 780 | 39 | no |
| 112728 | 123 | timeslot | 5 | fled | F2 | 232.80 | 515 | 29 | yes |
| 112728 | 124 | network_note | 2 | **kill** | vKill | 578.50 | 0 | 74 | yes |
| 112728 | 127 | algorithm | 3 | fled | F2 | 339.00 | 64 | 37 | yes |
| 112728 | 132 | spoiler | 3 | **kill** | vKill | 536.67 | 0 | 45 | yes |
| 112728 | 133 | influencer | 5 | **kill** | vKill | 204.40 | 0 | 67 | yes |
| 112728 | 137 | cancellation | 4 | **kill** | vKill | 474.75 | 0 | 42 | yes |
| 112728 | 138 | reunion | 2 | fled | F2 | 379.00 | 635 | 20 | yes |
| 112728 | 145 | eater | 2 | fled | F2 | 347.50 | 400 | 23 | yes |
| 112728 | 146 | editor | 1 | fled | OTHER | 669.00 | 898 | 4 | no |

Two rows deserve a note. The 112724 d51 eater fight is byte-identical on both legs (7 rounds, 51.86 dpr, monster at 732, lead at 44) — the same fight, tier-1 gear throughout, the lever changing nothing: the control the pilot design promised. The 112728 d146 editor row is a 1-round fight where the party dealt 669 damage and the lead still fled at 4 HP — the race says not winnable (the monster hit back hard enough in that one round that the lead would not have survived a second), and the branch tagger does not know the 1-round shape, so it reads OTHER.

## 4. Village assessment, in plain words

One village in eight owns the story. Seed 112728 is the village that found the alien gear — phase blades, searcaster-class bows, hardlight knives — and on the before leg it already killed two wave-4 monsters out of four fights. On the after leg it killed nine out of fifteen, most of them in two to five rounds, at 200 to 1,000 damage a round. The other seven villages killed nothing on either leg: their fighters carry crowbars, hatchets, and machetes — tier-1 gear the lever multiplies by exactly one — and their fights look the same with the flag on or off (24 to 99 damage a round, every fight ending in a run). So the lever does what it says, and only where there is something to scale: it makes the rich village richer. It does not make an ordinary village able to kill.

That is the honest size of the GO. The headline median (×2.86) is a one-seed number: 15 of the 22 after-leg fights come from 112728, and the median sits inside that cluster. The other honest estimators say the same thing in smaller print — the paired mean is ×1.89, and per-seed the medians go 99 → 54 on 112721 (down, on a 1-vs-6 fought pool — trajectory noise), 51.86 → 51.86 on 112724 (identical), and 97 → 348 on 112728 (×3.6). The kill rate barely moves (0.333 → 0.409) because the before leg's tiny pool was already kill-rich on the same seed; what grows is the kill count, because the geared village fights more and finishes more.

And the lever is not free. Villages on the after leg buried 77 more people (916 vs 839) — expedition deaths up 79 (333 → 412), while ordinary villager-combat deaths actually fell. The cost sits on the same seed as the kills: 112728 buried 44 more people (172 vs 128) while killing 7 more monsters. The guardrail holds as frozen, but only just on the rate (+6.7 against a +8 bar). The village that learned to kill also learned to die faster doing it.

What the village looked like: seven ordinary villages surviving to day 150 or dying around day 100–135 at regional standing 199, dodging most wave-4 monsters they meet (63 evades vs 22 fights on the after leg) and running from the fights they do take; and one geared village at standing 715 that hunts wave-4 monsters for sport and kills most of them. The blank this arm fills is the damage formula: with PARTYSTART and TIERSTRIKE both landed, the strike formula is no longer the binding question — gear access and survival are. The next lever has to be on the flee rule or the lead's health, because five after-leg fights were winnable races the party still walked away from, including one at 339 damage a round with the monster at 64 HP.

## 5. Sense-testing

I read the fight transcripts. They read like people fighting, not numbers. The day-94 one-round kill: Leo opens with an apex bow at range — four arrows, each for ~130, the bow's tier doing visible work — then a 462 strike (tier ×2.5, then the stalker's opening and a blood-trail bonus, then a ×3 ability) and Kennedy finishes it with a phase-blade strike for 88. The tier notes sit in the log next to the ability notes, legible, not cryptic. The ordinary-gear day-118 fight on 112721 is the honest contrast: Jose with a crowbar strikes for 20 a round, Ingrid for 10–13, Petra — the one fighter with a tier-3 trailblazer machete — strikes for 58–64 with the tier note beside it, and after 11 rounds and 996 damage the party still runs with the monster at 80 HP. Gear absorbs blows ("Jose's gear absorbs 65"), companions charge in already at the door, the monster's attacks have names. The one-round editor fight reads as a rout: 669 damage dealt in a single round and the lead fleeing at 4 HP — violent, fast, and the flee is the survival call, not a damage failure.

Trick knowledge: 3 of the 9 after-leg kills had trick knowledge before the fight, 6 did not; 0 of the before-leg kills are separated out by trick. These fights are decided on gear and damage, not on what the village knows — consistent with the trick-teaching finding that knowledge is no longer the binding constraint.

## 6. Panel and telemetry

**Balanced panel** (`gearup-b2-panel-before.json.gz` / `gearup-b2-panel-after.json.gz`, `gearup-b2-panel.md`): 8 paired cases, decision **review_required** (exit 2). No `regression_signal` line. Village deaths per run, 104.88 → 114.5, paired delta +9.63, status `regression_watch` (95% exploratory interval −4.75 to 25). Village deaths per 100 days (the panel's per-seed-mean definition), 76.46 → 85.00, paired delta +8.54, status `regression_watch` (interval −7.96 to 25.99, crosses zero). Community loss improved (0.5 → 0.375). National scale and wins 0 on both legs. The panel's intervals are exploratory and unadjusted for multiple metrics; the panel is the instrument, not the judge. Review (this section) concludes: the deaths rise is real in direction and concentrated where the kills are (expedition deaths +79; seed 112728 +44), and the per-seed-mean rate (+8.54) would breach the frozen +8 bar if that definition were the judge — the frozen pooled definition (+6.7) governs this verdict, but the guardrail is at its edge and a confirm must carry both definitions.

**Telemetry check** against the scale-wall baseline fired the same three LOUD lines as on the damage-b and confirm bands (national/table/wins "disappeared", baseline 12/16/16 → current 0/8). This is the known regime artifact: the baseline is the winseat full-win suite and its own `_regime` note says "DO NOT compare pre-seat / courtship / readiness substrates against this baseline — wins are structurally ~0 there". Both legs are pre-seat substrates. No action.

## 7. Metric review

- **D1 passed at ×2.86, but that number is a one-seed number.** The prereg census predicted a ×1.25 mean strike gain from the tier mix. The live pooled median is ×2.86 because the after leg's fought pool is 15/22 seed 112728 — the one village with alien-tier gear — while the before leg's pool is 4/6 from the same seed. The median is pooled over fought rows, so it weights seeds by their fought counts, not equally. The more honest reads are the paired mean (×1.89), the per-seed medians (112721: 99 → 53.6; 112724: 51.86 → 51.86; 112728: 97.25 → 347.5), and the tier split on this pilot's fought rows: lead tier T1 on 11 of 28 rows, T2 on 7, T3 on 7, T4 on 3 — so 11 lead strikes get ×1.0 by construction (the confirm's 65% T1 figure was its fighter census, not this pilot). All estimators clear the frozen ×1.15 bar, so the verdict stands — but the honest size of the improvement is "×3.5 on the geared seed, nothing on ordinary seeds", not "×2.86 across the band". The ×2.86 figure must not be quoted without this caveat.
- **K1 passed on count, barely on rate.** 9 kills ≥ 1, and 0.409 > 0.333 — but the rate moved only +0.076 because the before leg's 6-fight pool happened to include the geared seed's 2 kills. On the only seed that kills, the rate moved 2/4 → 9/15 (0.50 → 0.60). The frozen bar was written against the confirm's 1/20 after-leg rate, not against a 2/6 before-leg rate; the bar still judges as written, and the count (9, the most wave-4 kills any pilot leg has produced) is the substance. A confirm on 12–16 seeds will have a before leg with a fuller pool, and the rate comparison will be meaningful there.
- **The pool grew with the lever (24 → 85) and the fought share with it (6 → 22).** That is trajectory divergence on 8 seeds, not a claimed lever effect: the after-leg villages launched far more expeditions, concentrated on 112728 (75 v4encounters vs 26 before; dawn bids 97 vs 66). The pool growth inflates the fought count and the kill count but does not by itself inflate dpr — the dpr rise on 112728 is the lever, measured on the same seed's fights.
- **G1 passes as frozen, fails under the panel's weighting.** Pooled deaths/100d +6.7 ≤ 8 passes; per-seed-mean deaths/100d +8.54 would breach the same +8 bar. The confirm's metric review warned exactly this ("a second +7 would breach either") — this pilot IS the second +7 (confirm +7.3, this pilot +6.7 pooled). The next band must carry both definitions as guardrails with the bar as frozen, and any enablement decision must face the +8.54 number, not just the +6.7.
- **W2 procedure note.** The prefix re-run (seeds 112721, 112722 in one process) reproduced 112721 byte-identically (sha `36446a68e967a51bf6336c647cc7cb451d111326800679bfcf15a6969d800845`) but 112722 differed in 435 leaf paths — ALL of them `seq` fields (the recorder's process-global row counter). Cause, same as the confirm's: the corpus's before leg is split across two processes (smoke: 112721 alone; full leg: 112722–112728), so corpus 112722 ran FIRST in its process (seq from 1) while the prefix re-run ran it SECOND (seq continuing). v4encounters, w4dmgFights, deaths, days, and wall numbers are identical between the two files. W2 PASSES on that evidence. The retained re-run files are in `perseed-gearup-b2-d2/`.
- **W3 procedure note.** The off-mode identity check ran as a driver-level file swap (not a stash): seed 112721's before-leg run on the lever commit vs the same seed on the pre-lever `fieldFights.js` (from prereg commit `43cd47b51`, swapped in and restored — post-restore `git diff HEAD` is empty). The two files are identical modulo the self-describing fields (`fightsSha`, `tierstrikePresent`, `gearTier` on fought rows). W3 PASSES. File sizes 3,560,908 vs 3,559,447 bytes (the difference is the gearTier records).
- **check.js --quick did not finish** in a 240s timeout (344 scripts, still printing progress dots when killed) — the same slowness the damage-b arm recorded (>7 min, zero output then). Targeted checks substituted: `test-gearup-b.js` 23/23, analyzer selftest 54/54, `node --check` on all changed files. Recorded as an infrastructure note; it does not touch the judged sims.
- **Is K1 the right metric for the next arm? Yes — and it stays primary.** Kills per exposure is the outcome the chain needs, and this pilot shows it can move (2 → 9) while also showing its fragility on 8 seeds (a 6-fight before pool). The next arm (confirm, 12–16 seeds) should keep K1 primary with the same bars, keep D1 median secondary, and carry BOTH deaths definitions in G1. The damage-formula question is closed after this pilot: PARTYSTART moved dpr, TIERSTRIKE moved kills on geared parties, and the remaining wall on ordinary villages is survival + gear access, not the strike formula.

## 8. Convergence

**Converging.** The gear-tier lever lands: geared parties kill wave-4 monsters at 2–5 rounds a fight where they used to kill at 5–9, and the band's kill count goes 2 → 9. But kills stay 0 on seven of eight seeds, five after-leg fights are winnable races the party still walks away from, and the deaths guardrail is at its edge — so the winnability chain is still blocked at the same place, now by survival and gear access, not by the strike formula. Next: a 12–16-seed confirm on a fresh band before any enablement; then survival work (flee rule / lead-HP floor). The damage formula is closed as a question.

## Files

- Prereg: `evidence/2026-11-28/sim-gearup-b2-prereg.md`
- Corpora: `evidence/2026-11-28/perseed-gearup-b2-before/` (8 files), `evidence/2026-11-28/perseed-gearup-b2-after/` (8 files)
- Analyses: `evidence/2026-11-28/gearup-b2-before-analysis.json`, `gearup-b2-after-analysis.json`, `gearup-b2-compare.json`
- Panel: `evidence/2026-11-28/gearup-b2-panel-before.json.gz`, `gearup-b2-panel-after.json.gz`, `gearup-b2-panel.json`, `gearup-b2-panel.md`
- Determinism re-run (W2): `evidence/2026-11-28/perseed-gearup-b2-d2/` (seeds 112721, 112722; 112721 byte-identical, 112722 seq-fields-only diff)
- Off-mode identity (W3): `evidence/2026-11-28/perseed-gearup-b2-w3/` (seed 112721 on pre-lever code; identical modulo self-describing fields)
- Lever: `src/js/fieldFights.js` (TIERSTRIKE flag + strike sites; `villager-agency.js` untouched)
- Instruments: `scripts/gearup-field-driver-b.js`, `scripts/analyze-gearup-b2.js`, `scripts/build-gearup-b-panels.js`, `scripts/test-gearup-b.js`
