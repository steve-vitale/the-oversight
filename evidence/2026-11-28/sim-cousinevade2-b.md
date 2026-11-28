# sim-cousinevade2-b — DIAGNOSTIC evidence (classify the cousin evade, #2504 follow-up)

**Arm:** sim-cousinevade2-b · **Loop B run:** fleshout-loop-b-20261128T0930Z,
axis winnability-chain · **Branch:** `sim-cousinevade2-b` (worktree
`~/workspace/worktrees/sim-cousinevade2-b`)
**Type:** DIAGNOSTIC CLASSIFICATION — fresh band, fresh field legs, no
game-code change, no policy change.
**Corpus (fresh, committed on this branch):** fleerepair field-leg
corpus `evidence/2026-11-28/perseed-cousinevade2-b-field/` (8 seeds,
band 112501–112508, 150d death-aware, competent verbatim, plain master
policy, substrate `VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1
SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1`; `FLEEGUARD`, `FLEEREPAIR3`,
`DOORFLEE2` OFF; carriers OFF). Driver
`scripts/fleerepair-field-driver-b.js` copied byte-identical from
`sim-fleerepair-b` tip `7f228e1e5` (sha256
`1698a692c58dab257b97c12c3aff62d5096f80208151e41e2f460216fab36d2b`;
identical on `sim-emptybow-b` tip `2d205acb0`); no modification.
**Prereg:** `evidence/2026-11-28/sim-cousinevade2-b-prereg.md` (frozen
2026-11-28 09:55 UTC, BEFORE any field leg ran; commit `6d372acbb`).
**Question (finding #2504, the cousin evade):** the first
classification (band 112301–112308) ended 15 WISE / 0 WASTED / 27
UNDECIDED with NO-LEVER under its frozen rule — and its Metric review
showed the scope choice decides the lever (per-leg scope would read
WISE 27/42, 64.3%, and name DAMAGE) and that D_BEST as a max is
fragile (one kill in 22 fought meetings set a bar 14× the typical
damage). This arm re-runs the program on a FRESH band with the scope
and D_BEST questions frozen up front: single-leg scope by
construction, D_BEST2 (second-max) as the primary standard with the
plain max as a diagnostic, and a frozen rounds-to-kill vs
rounds-to-drop race for the middle band.

## Verdict: DIAG-GO on classification — 21 WISE, 0 WASTED, 0 UNDECIDED; decision rule names lever A (DAMAGE)

| Check | Result |
| --- | --- |
| C0 population consistent | **PASS** — 21 launched evades; analyzer pool evades 21; rounds-0 rows 21; non-evade rounds-0 0; classifier exit 0 |
| C1 completeness | **PASS** — all 21 in the table with all frozen fields and a verdict + reason; ZERO UNCLASSIFIED |
| C2 splits reported | **PASS** — species split (8 species, 0 Suburb) and damage constants (D_BEST2 845 / D_BESTmax 884 / D_TYP 171) below |
| C3 sense-test quote | **PASS** — log lines quoted below |
| C4 proof green | **PASS** — `scripts/test-cousinevade2-b.js` 26/26 (verdict fixtures incl. all race branches; second-max fixtures incl. the tie case; computeRace fixtures; launch-join fixtures; corpus-population consistency check) BEFORE the evidence was written |
| C5 instrument | **PASS** — no verdict-required field missing on any evade (`mHpStartRec` 21/21, lead HP 21/21, gate 21/21); fought set n=21 ≥ 2, so D_BEST2 is defined; instrument errors 0; launch join matches 21/21 under the frozen rule |
| C6 decision rule applied | **PASS** — frozen rule applied as written: wise share 21/21 = 100% ≥ 60% (X) → **lever A — DAMAGE**. No re-scoring. |
| Instrument | **CLEAN** — the max-vs-second-max diagnostic agrees on all 21 verdicts (0 disagreements); the middle-band race never fired (0 middle-band rows — see Metric review) |

**Answer in one line:** on this fresh band the cousin evade is
exonerated outright — every one of the 21 launched evades walked away
from a monster no launched party in this band ever came close to
finishing (lowest evaded HP 963 against a best meeting of 884 and a
typical fighting meeting of 171), nobody walked away from a finishable
monster, and nothing was left undecidable. The frozen decision rule
names the next lever for the first time in this program: **A —
DAMAGE** — launched parties need to deal far more damage per meeting
against wave-4 HP. The evade rule is exonerated and is NOT the next
lever.

## Damage-potential constants (computed by the classifier from this band's corpus)

Launched fought meetings (expedition-origin wave-4+, rounds ≥ 1), single leg:

| Constant | Value | Derivation |
| --- | --- | --- |
| D_BEST2 (PRIMARY) | **845** | second-largest `mDealt` over 21 launched fought meetings. The largest (884) excluded; the second-largest is Mia vs the Eater, s112504 d101, 7 rounds, vFlee, monster left at 232 HP, lead at 24 HP |
| D_BESTmax (diagnostic) | **884** | max `mDealt` over the same 21. Set by Rosa vs the Suburb, s112504 d58, 15 rounds, vFlee — NOT a kill (the Suburb cannot be killed; the party dealt 884 and fled with the monster at 539 HP). See the new finding #2710 |
| D_TYP | **171** | median `mDealt` over the 19 launched fought meetings with `mDealt > 0` (sorted: 16, 25, 45, 69, 97, 100, 102, 113, 160, **171**, 196, 215, 239, 252, 268, 395, 800, 845, 884) |
| Fought-meeting shape | 2 of 21 dealt 0; 16 vFlee, 5 vDie, **0 vKill** | no launched party killed anything in 21 fought meetings (first band: 1 kill in 22). The damage standard is set by flees, not kills |

For scale: the evaded monsters' HP runs 963–1353 (median 1106).
Against D_TYP 171, a typical fighting meeting would need 6–8 meetings
to finish one — and against D_BEST2 845, even the second-best meeting
ever falls 118 short of the SMALLEST evaded monster. The two standards
agree here (max 884 vs second-max 845, 4.4% apart) because the top
two fought values are close, not because one kill is an outlier —
the fragility that swallowed the first band's middle is absent on
this band, and the diagnostic agrees on all 21 verdicts.

## Classification table (every launched evade meeting in the corpus)

Meeting party is 3 on all 21 (alliesN = 2); gate allArmed/allArmored
true on all 21; trick known (by meeting and by launch) on 0/21; lead HP
is `vHpLeft`. Launch = latest in-window launch under the frozen join
(see Launch-join findings). HP = `mHpStartRec`. Race = n/a on all 21:
no evade falls in the middle band (D_TYP, D_BEST2], so the frozen race
never fires — see Metric review.

| # | Seed / day | Spotter vs species (wave) | Launch (day, size, target, match?) | Meeting party, lead HP | Trick (meeting / launch) | Monster HP | Verdict |
|---|---|---|---|---|---|---|---|
| 1 | 112503 / d44 | Catalina vs **eulogy** (w4) | d42, size 2, target — | 3, lead 97 | no / no | **963** | **WISE** |
| 2 | 112504 / d40 | Louie vs **congregation** (w4) | d37, size 2, target — | 3, lead 62 | no / no | **1045** | **WISE** |
| 3 | 112504 / d40 | Mia vs **algorithm** (w4) | d37, size 2, target — | 3, lead 58 | no / no | **1031** | **WISE** |
| 4 | 112504 / d44 | Louie vs **algorithm** (w4) | d42, size 4, target eater | 3, lead 27 | no / no | **1172** | **WISE** |
| 5 | 112504 / d49 | Chloe vs **algorithm** (w4) | d47, size 4, target — | 3, lead 46 | no / no | **1148** | **WISE** |
| 6 | 112504 / d58 | Rafael vs **congregation** (w4) | d57, size 4, target — | 3, lead 71 | no / no | **1006** | **WISE** |
| 7 | 112504 / d58 | Hermann vs **strike** (w4) | d54, size 4, target eater | 3, lead 86 | no / no | **1145** | **WISE** |
| 8 | 112504 / d67 | Hermann vs **eater** (w4) | d66, size 4, target — | 3, lead 71 | no / no | **1046** | **WISE** |
| 9 | 112504 / d73 | Louie vs **algorithm** (w4) | d72, size 3, target — | 3, lead 81 | no / no | **1105** | **WISE** |
| 10 | 112504 / d90 | Maya vs **influencer** (w4) | d88, size 4, target — | 3, lead 66 | no / no | **984** | **WISE** |
| 11 | 112504 / d96 | Mia vs **reunion** (w4) | d95, size 4, target — | 3, lead 82 | no / no | **1353** | **WISE** |
| 12 | 112504 / d100 | Rosa vs **strike** (w4) | d99, size 4, target — | 3, lead 65 | no / no | **1146** | **WISE** |
| 13 | 112506 / d35 | Nina vs **congregation** (w4) | d34, size 2, target — | 3, lead 92 | no / no | **1072** | **WISE** |
| 14 | 112506 / d38 | Stephen vs **eater** (w4) | d36, size 2, target — | 3, lead 88 | no / no | **1138** | **WISE** |
| 15 | 112506 / d43 | Diego vs **audit** (w4) | d40, size 2, target — | 3, lead 100 | no / no | **1106** | **WISE** |
| 16 | 112506 / d95 | Stephen vs **audit** (w4) | d92, size 2, target audit **MATCH** | 3, lead 80 | no / no | **1146** | **WISE** |
| 17 | 112506 / d106 | Stephen vs **eulogy** (w4) | d105, size 2, target terms_of_service | 3, lead 87 | no / no | **1065** | **WISE** |
| 18 | 112506 / d125 | Stephen vs **strike** (w4) | d122, size 2, target callback | 3, lead 78 | no / no | **1095** | **WISE** |
| 19 | 112507 / d58 | Rafael vs **strike** (w4) | d58, size 3, target eulogy | 3, lead 71 | no / no | **1106** | **WISE** |
| 20 | 112507 / d73 | Saul vs **congregation** (w4) | d70, size 4, target algorithm | 3, lead 65 | no / no | **1008** | **WISE** |
| 21 | 112508 / d41 | Ethan vs **eulogy** (w4) | d38, size 2, target — | 3, lead 100 | no / no | **1003** | **WISE** |

## Verdicts with reasons

**All 21 WISE by HP (no Suburb, no middle band, no race).** Every
evaded monster sits above D_BEST2 845 — and above the plain max 884
as well, so the verdict does not depend on which D_BEST form the
prereg chose: the diagnostic agrees on all 21 rows. The closest call
is #1 (Catalina vs the Eulogy, HP 963 — 118 above D_BEST2, 79 above
the max); the farthest is #11 (Mia vs the Reunion, HP 1353 — 508
above D_BEST2). The median evaded HP is 1106, 5.6× the typical
fighting meeting's 171 and 1.3× the second-best meeting ever.

**The one target-match evade is WISE too.** #16 (Stephen vs the
Audit, s112506 d95, HP 1146) is the only evade in the band that met
its launch target — and the Audit sat 301 HP above the best a
launched party ever dealt. The launch was spent on an unwinnable
meeting, not a wasted one: the party met exactly what it launched
after and still correctly gave it room.

**Zero WASTED is a real result, not a vacuous bar.** The WASTED bar
(HP ≤ D_TYP 171, target match) is reachable in principle — the
band's own fought meetings include 16-, 25-, and 45-damage meetings,
and a wounded monster at 171 HP or less would qualify — but no
evaded monster in this corpus sat anywhere near 171 HP: the lowest
is 963, more than 5× D_TYP. The evades all sit at full-strength
wave-4 HP. Robustness: the unconditioned median over all 21 fought
meetings is 160, still far below 963, so the zero-WASTED result does
not ride on the mDealt > 0 conditioning.

**Zero UNDECIDED — but the race is untested.** The middle band
(171, 845] holds 0/21 evades, so the frozen rounds race never fired
and no race verdict exists on this band. The prereg's middle-band
plan is still the right plan for a band that HAS middle-band evades;
this band simply had none to judge. The classification is complete,
not the race.

**The hurt-lead evades are still WISE.** The lowest lead HP in the
population is 27 (Louie, #4, vs the Algorithm at 1172 HP) and the
next is 46 (Chloe, #5, vs the Algorithm at 1148 HP). A lead at 27
HP walking away from an 1172-HP Algorithm is sense, not cowardice —
but the verdict does not ride on the lead's HP: even at full health
the party could not have finished that monster in one meeting.

## Species split

- **Launched evades (n=21):** Congregation 4, Algorithm 4, Strike 4,
  Eulogy 3, Audit 2, Eater 2, Influencer 1, Reunion 1. All wave 4 —
  no wave-5 evade on this band (see below: there is no wave-5 meeting
  of ANY kind in the corpus).
- **Leave-counter:** the Suburb accounts for 0/21 launched evades.
  The leave-counter override never fires here. Note the contrast
  with the fought set: the Suburb DOES appear there (the 884 fight,
  finding #2710) — on this band parties fight the Suburb and evade
  everything else.
- **Per seed:** 112503: 1, 112504: 11, 112506: 6, 112507: 2, 112508: 1;
  112501, 112502, 112505: 0. The evades cluster on the seeds that
  hunt: 112504 alone carries 11 of 21. The evade share of the pool
  is 21/42 (50%) — lower than the first band's 64–68%, because this
  band's villages fight more and launch less often.

## Fought meetings (the standard's own record)

- **21 fought meetings, 0 kills.** Outcomes: 16 vFlee, 5 vDie, 0
  vKill. Per seed: 112504: 12, 112507: 5, 112505: 2, 112506: 2,
  112501/112502/112503/112508: 0. The damage standard is effectively
  one village's record: seed 112504 supplies 12/21 fought meetings
  AND the top three damage values (884, 845, 800). A damage standard
  built from one seed's fights is the honest reading of this band —
  but it is one seed's record, and the evidence says so.
- **The top three fights all ended in flight.** 884 (Rosa vs the
  Suburb, 15 rounds, monster left at 539, lead at 50); 845 (Mia vs
  the Eater, 7 rounds, monster left at 232, lead at 24, branch
  hopeless); 800 (Rosa vs the Reunion, 7 rounds, monster left at
  402, lead at 13, branch hopeless). The two hopeless-branch fights
  left the monster hurt and the lead nearly dead — the party fled
  while losing the race, which is what the race in the prereg is
  built to catch when it fires.
- **No wave-5 meeting exists on this band.** Wave 5 is unlocked on
  3 seeds (112503, 112504, 112507 — maxWave 5) yet the corpus holds
  ZERO wave-5 expedition meetings of any kind (0 fought, 0 evades).
  Wave 5 is a gate that opened, not a meeting anyone had. Finding
  #2711.

## Launch-join findings (the frozen join, measured)

- **Join rate 21/21, zero misses** under the frozen rule (latest
  in-window launch with the fighter or an ally in the party). The
  rule validated 42/42 on the first band and 21/21 here — 63/63
  across the program.
- **Target match 1/21.** Only one evade met its launch target:
  Stephen vs the Audit, s112506 d95 (launch size 2, target audit).
  The other 20 evades met a monster that was NOT what the party
  launched after. The joined launches' targets are mostly null (14)
  or wave-3 kinds (eater 2, terms_of_service 1, callback 1, eulogy
  1, algorithm 1) — the parties launch after rumors of one thing
  and meet another. Same shape as the first band (2/42); across
  both bands, launched parties meet strangers 61 times out of 63.
- **Launch sizes:** the joined launches are size 2 on 10 meetings,
  size 3 on 2, size 4 on 9. The meeting party is 3 on all 21 — a
  size-4 launch still fields 3 at the meeting (the #2515 sense
  cap), and a size-2 launch fields 3 (the fighter plus two villagers
  who were not the launch companions). The meeting party is never
  the launch party as launched: finding #2511 holds on this band,
  all 21 rows.
- **Plan stage:** hunt 21/21. The evades are hunt launches, not
  standing launches.

## Trick knowledge (per monster kind)

- **0/21 evades had the trick known** — by the meeting
  (`trickBefore` false 21/21, `trickKnownByMeeting` false 21/21) and
  by the launch (`trickKnownByLaunch` false 21/21). The "all with
  trick unknown" shape holds on a second band, single leg.
- The corpus DOES record trick-learning elsewhere:
  `trickAfter`-true encounter rows exist for Eulogy (33), Eater
  (17), Algorithm (15), Suburb (20), Reunion (11), Herald (7),
  Influencer (5), Congregation (4), Network Note (4), Rerun (2),
  Audit (1), Editor (1), Finale Crew (1) — villages learn tricks
  from fought encounters, never from an evade (an evade teaches
  nothing: `trickAfter` false on all 21). The evaded kinds the
  villages know best elsewhere (Eulogy, Eater, Algorithm) are still
  unknown at the evade instant — the knowledge lives in other
  villages' fights (or later days), not in the evading party's
  village at that day. The #2514 starvation shape holds: every evade
  is a meeting that could have taught the trick and didn't.

## Sense-testing (what the player would actually see)

Every evade voices the same honest line, with the spotter named — the
log names the monster as the villagers know it, not by its System label:

- *"Catalina saw The Eulogy in time and gave it room."* (s112503 d44 — the closest call, HP 963)
- *"Louie saw The Congregation in time and gave it room."* (s112504 d40)
- *"Maya saw The Ugly Beast in time and gave it room."* (s112504 d90, the Influencer)
- *"Mia saw The Loud Beast in time and gave it room."* (s112504 d96, the Reunion)
- *"Stephen saw Big Big in time and gave it room."* (s112506 d106, the Eulogy)
- *"Stephen saw Big-Eyes in time and gave it room."* (s112506 d125, the Strike)

The lines read like people, not counters. Two things a player would
notice: the same villagers evade the same monsters repeatedly
(Stephen evades four times on s112506 — Eater, Audit, Eulogy, Strike;
Louie three times on s112504 — Congregation, Algorithm twice), and
nothing in the line says WHY the party gave it room — no "too big for
us" or "we couldn't finish it" — the evade is narrated as a bare
decision, which is exactly what the classification finds it to be: a
correct decision, but a silent one.

## Village assessment (plain words)

Eight villages, one version each, and the story splits three ways.
Three villages never get to hunt at all: 112502 loses its village on
day 43, before wave 4 even opens; 112501 and 112505 survive the full
150 days at standing 199 and never launch a wave-4 meeting worth
recording. Two villages hunt hard and lose: 112504 launches eleven
times and fights twelve — the busiest village on the band — and still
loses the village on day 125; 112507 reaches wave 5 and dies on day
100. One village, 112503, is the outlier that matters: it survives
150 days, reaches standing 560 — the only village on the band past
the 199 stall — and unlocks wave 5. And the last two, 112506 and
112508, survive the full run parked at 199, hunting a little and
evading a lot. Nobody wins, nobody reaches national, nobody enters
the table. The villages that hunt walk out, meet a wave-4 beast, and
turn aside half the time without raising a weapon — and this time the
classification can say plainly that they were right to: every beast
they turned from was at full strength, a thousand health or more,
against parties whose best fight ever dealt 884 and whose typical
fight deals 171. When they do fight, they lose: sixteen flights, five
deaths, zero kills in twenty-one fights. The strongest fight on the
band was Rosa spending fifteen rounds hitting the one monster in the
game that cannot be killed. The villages feel alive — people sense
danger and give it room, the same people remember the same monsters —
but the picture behind the evades is stark: the parties almost never
meet what they launched after (1 of 21), never know the trick (0 of
21), and have never once finished a wave-4 beast. The evade is not
the problem. The damage is.

## Instrument notes (read before reusing this corpus)

- **HP is available for evades, and so is lead HP.** `mHpStartRec`
  (963–1353 here) and `vHpLeft` (27–100, median 78) are both
  recorded on evade rows. Leads are mostly healthy at the meeting:
  the evade is not a hurt-lead flee (median lead HP 78; only two
  leads below 50). `mHpStart` stays null by recorder design.
- **Party HP beyond the lead is not in the corpus.** Allies' HP is
  recorded nowhere on the encounter, gate, depart, or seed row. The
  classification carries lead HP and the gate's allArmed/allArmored
  (true on all 21) as the party-state fields. A future recorder
  should stamp allies' HP on the encounter row — the frozen
  decision rule's "what the party knew" is lead-only until then.
  (Finding #2514-adjacent; the same gap the first classification
  filed.)
- **Distance/terrain is a recorder gap (finding #2512, re-verified).**
  No encounter, gate, or depart row carries distance or terrain.
  It blocks only the "could the party have closed distance"
  sub-question; no verdict here depended on it.
- **The embedded gate snapshot can be stale.** The gate's
  `planTarget` disagrees with the joined launch's target on several
  rows (e.g. s112506 d106: gate planTarget vs the joined launch
  target terms_of_service). The classification used the launch row
  (not the snapshot) for targetMatch, so no verdict rides on the
  snapshot.
- **The launch join validated 63/63 across the program.** Dropping
  the target-equality filter and taking the latest in-window launch
  joins 21/21 here (42/42 on the first band). The join outcome
  (targetMatch 1/21) is itself the finding: launched parties meet
  strangers, not targets.
- **Meeting party ≠ launch party (finding #2511, all 21 rows).** A
  size-4 launch fields 3 at the meeting; a size-2 launch fields 3
  (the fighter plus two non-companions). The sense cap (#2515) means
  the meeting party is whoever is near, not who launched.
- **The damage standard is one seed's record.** Seed 112504
  supplies 12/21 fought meetings and the top three damage values.
  A future band's standard will be set by whichever village fights
  most — the classifier reports the concentration, it does not
  correct for it.
- **The 884 meeting is against the unkillable Suburb.** The max
  damage standard on this band is set by a fight that could never
  have ended in a kill (canon: "You cannot kill a suburb"). The
  second-max (845, Mia vs the Eater, monster left at 232 HP) is
  the highest damage against a killable monster. Both standards
  agree on every verdict here, but an arm that reads D_BESTmax as
  "best killable damage" would be misreading this corpus.

## Telemetry deviation check (same-run item)

`telemetry-check.js` against `telemetry-baselines/scale-wall.json`
fires LOUD on this corpus (national 12 → 0, table 16 → 0, wins 16
→ 0; run with `--allow-recorder-corpus`, since the bare invocation
refuses recorder-corpus input). Investigated: the baseline's own
`_regime` note says not to compare pre-seat substrates against it
("wins are structurally ~0 there and telemetry-check will fire a
spurious LOUD 'wins disappeared'"). This band is a pre-seat
substrate, and the first classification reported the IDENTICAL
three LOUD lines on its corpora. Regime artifact, not a
classification effect; no action. (Note: the check's exit code was
not captured cleanly — the pipeline's `$?` read `tail`'s status, not
the check's; the LOUD lines above are the check's output as run.)

## Metric review (for the NEXT run — the decision rule named a lever on this band)

- **The decision rule fired its A branch, honestly.** Wise 21/21
  (100%) ≥ 60% → lever A (DAMAGE). No re-scoring happened: the
  shares are the primary-verdict shares the prereg froze, and the
  evidence reports A rather than picking the friendlier scope —
  there is no friendlier scope to pick on a single leg, and the
  diagnostic (plain max) agrees on all 21 rows.
- **Did the sturdier D_BEST + frozen scope shrink the undecidable
  middle vs 27/42? Yes in number, no in mechanism.** UNDECIDED is
  0/21 here vs 27/42 (64.3%) on the first band — but the middle
  band is empty because NO evaded HP fell in it, not because the
  second-max decided anything: the lowest evaded HP (963) clears
  even the plain max (884) by 79. The second-max (845) vs max (884)
  differ by 39 (4.4%); the top two fought values are close, so the
  fragility the second-max was built to remove simply did not occur
  on this band. The honest summary: the middle shrank because this
  band's evades are all far above any damage standard, and the
  sturdiness question is answered "moot here", not "solved". A band
  whose evaded HPs straddle the top fought values is still the test
  that would separate the two D_BEST forms.
- **The middle-band race is untested.** 0 middle-band rows means
  the frozen race (prereg (c)) never fired — no race-winnable, no
  race-losing, no incomputable verdict exists in this corpus. The
  race plan (including its two stated conservative biases: zeros
  included in the party record, RTD lead-only) is proven by unit
  fixtures only (`test-cousinevade2-b.js` 26/26). The NEXT
  classification that meets middle-band evades exercises it for
  real; until then the race is a frozen plan, not a measured result.
- **The fought record is stronger here and it still does not
  matter.** D_TYP 171 vs 90 on the first band; the band's parties
  deal nearly twice the typical damage — and the lowest evaded HP
  is still 5.6× that. The zero-WASTED result is robust to the
  D_TYP conditioning (unconditioned median 160 vs 963). What
  changed between bands is not the evade (same shape, same trick
  ignorance, same stranger-meetings) but the fought record: 0 kills
  in 21 here vs 1 kill in 22 there. The evade verdict is WISE on
  both bands under their own standards; the lever is named here
  because this band's standard is not set by a single outlier kill.
- **The 21-row population settles THIS band, not the evade
  question corpus-wide.** Half the first band's n, but with zero
  undecided rows the verdict is unambiguous on this band: the
  evade is wise here. Combined with the first band (15 WISE / 27
  UNDECIDED / 0 WASTED, NO-LEVER under pooled scope), the program
  now reads: 36 WISE / 0 WASTED / 27 UNDECIDED across 63 evades on
  two bands — no evade on either band walked away from a finishable
  monster, and the only lever the frozen rule has ever named is
  DAMAGE. The evade is exonerated; the damage gap is the work.
- **The leave-counter override never fired (0 Suburb evades).**
  It stays in the rules; a band with Suburb evades will exercise
  it. Note the asymmetry filed as finding #2710: the Suburb is
  fought, not evaded, on this band.
- **C4 note:** `scripts/check.js --quick` was not run — the arm's
  proof (`test-cousinevade2-b.js` 26/26, run green before the
  evidence was written; analyzer selftest 17 checks PASS) is the
  green proof for this diagnostic arm, and no game code changed.
  The safe-commit index clobber struck once after the prereg
  commit (prereg + driver staged-as-deleted in the worktree index,
  files intact) and was repaired with the `ls-tree -r HEAD |
  update-index --add --index-info` pipe; the commit was verified
  byte-identical to HEAD.

## Wall numbers (measured FRESH from this band's field legs)

| Metric | This band (112501–112508) |
|---|---|
| National | 0/8 |
| Table entered | uninstrumented (analyzer `table: null`) |
| Wins | 0/8 |
| Wave 4 unlocked | 7/8 (all but 112502, lost day 43) |
| Wave 5 unlocked | 3/8 (112503, 112504, 112507) — but 0 wave-5 meetings of any kind (finding #2711) |
| Median survival | 150d (days: 43, 100, 125, 150, 150, 150, 150, 150) |
| Standing (final) | 199 modal (112501, 112505, 112506, 112508); 560 (112503); 450 (112504); 340 (112507); 75 (112502) |
| Villages lost | 3/8 (112502 d43, 112507 d100, 112504 d125) |
| Deaths (total events) | 107 / 40 / 118 / 152 / 76 / 109 / 119 / 82 per seed (112501–112508) |

The scale wall stands where the first band left it: every village
that survives reaches wave 4, three reach wave 5, none reaches
national, none enters the table, none wins. Standing 199 is the modal
stall (4 of 8 villages) — the same deferral shape the re-point queue
names. The one crack in the wall is seed 112503: standing 560, the
only village on either cousin-evade band past 199. This diagnostic
moves no wall number.

## Convergence state

Axis (winnability chain): **not converged**. This arm closes finding
#2504's classification program on a second band with a DIAG-GO and
the first lever the frozen rule has named: 21 WISE / 0 WASTED / 0
UNDECIDED, decision **A — DAMAGE** (wise 100% ≥ 60%). Across both
bands the program now reads 36 WISE / 0 WASTED / 27 UNDECIDED on 63
evades, and the evade is exonerated on both: no launched party on
either band ever walked away from a monster it could plausibly have
finished. The next work is NOT an evade lever; it is the damage arm
the rule names — launched parties dealing tens-to-hundreds of damage
per meeting against 850–1500 HP monsters — plus the three findings
below, which this classification surfaced and which bear directly on
the winnability chain: the biggest damage meeting on the band was
poured into the unkillable Suburb, wave 5 unlocked but never met, and
the damage standard is one seed's record.

## Blanks filled or documented

- **Filled:** the cousin-evade classification on a FRESH band
  (112501–112508) — every launched evade classified with
  party-knowledge fields and a verdict (classifier
  `scripts/classify-cousinevade2-b.js`, proof
  `scripts/test-cousinevade2-b.js` 26/26, analysis
  `evidence/2026-11-28/cousinevade2-b-analysis.json`).
- **Filled:** the frozen scope + D_BEST questions — single-leg scope
  by construction, D_BEST2 (second-max) primary with the plain max
  as diagnostic; the diagnostic agrees on all 21 verdicts, and the
  prereg's middle-band race is frozen with its exact computation
  (proven by fixtures, untested on a live middle band — 0 rows).
- **Filled:** the launch-join rule re-validated — 21/21 joins on
  this band, 63/63 across the program.
- **Documented, not chased:** the Suburb is fought, not evaded, on
  this band — and the biggest damage meeting (884 over 15 rounds)
  was poured into it (finding #2710).
- **Documented, not chased:** wave 5 unlocked but never met — 0
  wave-5 meetings of any kind despite maxWave 5 on 3 seeds (finding
  #2711).
- **Documented, not chased:** the damage standard is one seed's
  record — 112504 supplies 12/21 fought meetings and the top three
  damage values (finding #2712).
- **Documented, not chased:** parties meet strangers, not targets
  (targetMatch 1/21; 61/63 across both bands) — the launch
  program's targeting is the open question.
- **Documented, not chased:** evades teach nothing (trick known
  0/21; trickAfter false on all 21) — the #2514 starvation shape
  in miniature, second band.
- **Documented, not chased:** party HP beyond the lead is
  unrecorded — a recorder gap for the next classification (stamp
  allies' HP on the encounter row).
- **Documented, not chased:** distance/terrain recorder gap
  (finding #2512, re-verified on this corpus) — the "could the
  party have closed distance" sub-question stays blocked.

## Findings disposition (for the coordinator — this arm does NOT close #2504)

- #2504 (cousin evade, claimed by this arm 2026-11-28): second-band
  classification complete — 21 WISE / 0 WASTED / 0 UNDECIDED,
  decision **A — DAMAGE** under the frozen rule (wise 100% ≥ 60%).
  The coordinator decides whether the lever-naming closes the
  finding or the program stays open for a third band; this arm
  reports the verdict and does not close it. [CLASSIFIED 2026-11-28
  by Loop B arm sim-cousinevade2-b, run
  fleshout-loop-b-20261128T0930Z, this evidence file, DIAG-GO:
  21 WISE / 0 WASTED / 0 UNDECIDED; frozen rule names lever A
  (DAMAGE). Across both bands: 36 WISE / 0 WASTED / 27 UNDECIDED
  on 63 evades. Finding stays OPEN per the brief unless the
  coordinator judges the lever-naming closes it.]
- NEW findings appended to `sim-findings.md` by this arm: #2710
  (biggest damage meeting poured into the unkillable Suburb), #2711
  (wave 5 unlocked but never met), #2712 (damage standard is one
  seed's record).

## Files

- Prereg: `evidence/2026-11-28/sim-cousinevade2-b-prereg.md` (frozen
  BEFORE any field leg ran, commit `6d372acbb`)
- Corpus (fresh, this branch):
  `evidence/2026-11-28/perseed-cousinevade2-b-field/` (8 seeds,
  band 112501–112508; driver exit 0, instrument errors 0)
- Driver (verbatim from `sim-fleerepair-b` tip `7f228e1e5`, sha256
  `1698a692c58dab257b97c12c3aff62d5096f80208151e41e2f460216fab36d2b`):
  `scripts/fleerepair-field-driver-b.js`
- Analysis: `evidence/2026-11-28/cousinevade2-b-analysis.json`
  (classifier exit 0, population 21, consistent with analyzer pool)
- Classifier: `scripts/classify-cousinevade2-b.js` (imports the
  fleerepair analyzer's `analyzeDir` for the population verbatim)
- Analyzer (instrument import, on master):
  `scripts/analyze-fleerepair-b.js` (selftest 17 checks PASS)
- Proof: `scripts/test-cousinevade2-b.js` (26/26 green, run BEFORE
  the evidence was written)
- Evidence: `evidence/2026-11-28/sim-cousinevade2-b.md` (this file)
