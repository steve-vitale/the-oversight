# sim-cousinevade2-b — PREREG (diagnostic classification of the cousin evade, #2504 follow-up)

**Arm:** sim-cousinevade2-b · **Loop B run:** fleshout-loop-b-20261128T0930Z,
axis winnability-chain · **Worktree:** `~/workspace/worktrees/sim-cousinevade2-b`
**Frozen:** 2026-11-28 09:55 UTC, BEFORE any field leg is run and BEFORE any
classification is computed.
**Type:** DIAGNOSTIC CLASSIFICATION — fresh band, fresh field legs, no
game-code change, no policy change.
**Base at freeze:** master tip `9fefda635` (worktree HEAD).

## Background (read first)

- `evidence/2026-11-28/sim-cousinevade-b.md` — first classification:
  15 WISE / 0 WASTED / 27 UNDECIDED on band 112301–112308, frozen
  decision rule names NO-LEVER.
- `evidence/2026-11-28/sim-cousinevade-b-prereg.md` — the frozen rule,
  the launch-join rule, the D_BEST/D_TYP definitions.
- The load-bearing fact from its Metric review: the scope choice
  decides the lever — under per-leg scope the verdicts read WISE 27 /
  UNDECIDED 15 (64.3%, crosses X=60, names lever A DAMAGE); under
  pooled scope WISE 15 / UNDECIDED 27 (35.7%, NO-LEVER). D_BEST as a
  max is fragile: one kill in 22 fought meetings (1276 damage) sets a
  bar 14× the typical damage (90) and swallows 27/42 evades into the
  middle band. Do NOT re-score that corpus against either scope — the
  NO-LEVER stands under its frozen rule. This arm is a FRESH
  classification on a FRESH band with the scope and D_BEST questions
  frozen up front.

## Band (fresh — verified before this freeze)

- **Band:** 112501–112508 (8 seeds). Freshness check (rejudge prereg §3
  method — dated `.md` files and per-seed filenames under
  `evidence/`): `git grep -E "11250[1-8]"` across `evidence/` returns
  10 hits, ALL digit-substrings of floats/counts, none a seed —
  `pantryFreshAfter: 112508` (a pantry count, 2026-10-16 census),
  `2.4112508518679143` (a float, 2026-10-17), `"after": 112504` (a
  count, 2026-10-20), `264.5185521125086` / `1557.2112502404489`
  (floats, 2026-10-24/25), `17.62716111250313` (a float, 2026-11-01).
  Per-seed filenames: the only `*11250*` filename is
  `evidence/2026-10-28/sim-nighttravel-bank-b-scan-insideevening/nighttravel-b-insideevening-s11250.json`
  — seed **11250** (five digits), a different seed, not in this band.
  Zero hits for 112501–112508 as seeds in any dated `.md`.
  Recently-used blocks avoided: 112301–112308, 112401–112412,
  113301–113308, 113501–113508, 111501–111508, 109701–109708,
  107758–107765 — no overlap with 112501–112508.
- **Horizon:** 150d death-aware. **Policy:** competent verbatim
  (plain master — no fix, no armed variant; this is a single leg).
- **Substrate:** exactly the fleerepair field legs':
  `VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1 SENSEEXPED=1
  SPEARGATE=1 BOWOPEN=1`; `FLEEGUARD`, `FLEEREPAIR3`, `DOORFLEE2` OFF;
  carriers `FIELDCAPDMG` / `RAGEFREE` / `FREESTRIKE` asserted OFF.
- **Legs:** one FIELD leg, `evidence/2026-11-28/perseed-cousinevade2-b-field/`
  (8 seeds). Driver refuses to overwrite; the leg runs once.

## Instruments (frozen, verified on arrival)

- `scripts/fleerepair-field-driver-b.js` — NOT on master; copied
  byte-identical (sha256
  `1698a692c58dab257b97c12c3aff62d5096f80208151e41e2f460216fab36d2b`)
  from `sim-fleerepair-b` tip `7f228e1e5` via `git show` (read-only);
  identical on `sim-emptybow-b` tip `2d205acb0`. NO modification.
  Its deps (`scripts/vetfirst-instrument-20261111.js`,
  `scripts/analyze-spearopen-a.js`, `scripts/policies/competent.js`)
  are on master in this tree.
- `scripts/fleerepair-instrument-20261104.js` — on master.
- `scripts/analyze-fleerepair-b.js` — on master (byte-identical from
  `sim-fleerepair-b`; population + pool verbatim).
- `scripts/classify-cousinevade2-b.js` — clone of
  `scripts/classify-cousinevade-b.js`, adapted ONLY as frozen below
  (single leg; D_BEST2 primary; middle-band race; max diagnostic).
  Proof `scripts/test-cousinevade2-b.js` green BEFORE the evidence is
  written.

## (a) SCOPE (frozen)

Single-leg band, so **per-leg scope applies by construction** — there
is no second leg to pool with. `D_BEST` / `D_TYP` are computed from
**THIS band's own fought record only** (launched fought meetings in
`perseed-cousinevade2-b-field/`). No pooled/per-leg invariance check
applies (nothing to disagree with); the scope-invariance guard of the
first classification is replaced by the max-vs-second-max diagnostic
in (b), which is the same fragility question asked inside one leg.

## (b) D_BEST form (frozen)

- **PRIMARY — D_BEST2 (second-max):** the second-largest `mDealt`
  over launched fought meetings (expedition-origin wave-4+,
  `rounds >= 1`) in this band's corpus — i.e. the max after removing
  the single largest value. If the two largest values tie, D_BEST2
  equals that tied value (the fragility is then NOT removed by the
  second-max, and the evidence says so). The classifier records
  whether the excluded largest meeting was a kill (`outcome ===
  'vKill'`) or not, as a diagnostic.
- **DIAGNOSTIC — D_BESTmax (plain max):** the max `mDealt` over the
  same fought set, carried alongside. Verdicts are computed under
  BOTH standards with the same rules (including the middle-band race
  in (c), applied over the wider middle band under the max). The
  PRIMARY governs; any per-meeting disagreement between the primary
  and the diagnostic verdict is counted and listed, never re-scored.
- **D_TYP (unchanged form):** median `mDealt` over launched fought
  meetings with `mDealt > 0` in this band's corpus (zeros are
  round-1 flees, not damage attempts — same frozen conditioning as
  the first classification).
- **Edge:** if the fought set has fewer than 2 meetings with
  `mDealt` non-null, D_BEST2 is undefined and the run is **NO-GO on
  instrument (C5)** — the corpus cannot support the frozen standard.
  If D_BEST2 <= D_TYP (degenerate fought set), the middle band
  (D_TYP, D_BEST2] is empty and the rules below still apply as
  written.

## (c) MIDDLE-BAND plan (frozen) — the rounds race

For evades with `D_TYP < HP <= D_BEST2` (HP = `mHpStartRec`), the
verdict is decided by a **rounds-to-kill vs rounds-to-drop race on
the evaded HP, using the meeting party's own fought record**, reusing
the analyzer's `raceOf` convention (`rtk = mHpLeft / (mDealt /
rounds)`, `rtd = vHpLeft / (vTaken / rounds)`, winnable iff
`rtk <= rtd`; `scripts/analyze-fleerepair-b.js`).

Exact computation (frozen):

1. **Party fought record:** launched fought meetings
   (expedition-origin, wave ≥ 4, `rounds >= 1`) in the SAME seed
   whose fighter `vid` is the evade's `vid` or one of the evade's
   `allyVids`, with `mDealt` and `vTaken` non-null. Full-band
   record, any day — the SAME convention as D_BEST/D_TYP, which use
   the full band's fought record: the race measures the party's
   demonstrated capability on the band, not day-restricted knowledge.
   (A party whose only fights come after the evade is judged by what
   it demonstrably could do — exactly as the 1276 kill judged
   day-41 evades in the first classification.)
2. **Rates:** `partyDPR` = median over those meetings of
   (`mDealt` / `rounds`); `monsterDPR` = median over those meetings
   of (`vTaken` / `rounds`). Zeros are INCLUDED (unlike D_TYP):
   a round-1 flee meeting is a real observation of what this party
   does when it meets a monster — it deals nothing while taking
   damage — and excluding it would overstate the party. This makes
   the race conservative against WASTED (it makes WISE easier);
   the bias is stated here, not hidden.
3. **Race:** `RTK = HP / partyDPR` (`partyDPR = 0` → RTK = ∞);
   `RTD = L / monsterDPR` where `L` = lead HP (`vHpLeft`) at the
   evade (`monsterDPR = 0` → RTD = ∞).
4. **Race verdict:** `RTK <= RTD` → the party wins the race (it
   could finish the monster before its lead drops) → **WASTED if
   targetMatch, else UNDECIDED** ("finishable non-target — a missed
   finish, not a wasted launch"). `RTK > RTD` → the lead drops
   first → **WISE** ("the party would drop before finishing it").
5. **Incomputable:** if the party fought record is empty (no
   meeting satisfies step 1), the race cannot be computed and the
   evade stays **UNDECIDED** with reason "no party fought record in
   this band — the race cannot be computed". No verdict is invented.
6. **Scope of the race:** the race applies ONLY inside the middle
   band. It never overrides WISE-above-D_BEST2 or
   WASTED-at/below-D_TYP. Race fields (`partyFoughtN`,
   `partyDPR`, `monsterDPR`, `rtk`, `rtd`, `raceWinnable`) are
   recorded on every middle-band row (under the primary and, where
   the max widens the band, under the diagnostic); other rows carry
   `race: null` with reason "outside middle band".
7. **Known limitation (frozen):** RTD is lead-only — party HP
   beyond the lead is not in the corpus (allies' HP is recorded
   nowhere), so RTD understates the party's staying power (allies
   absorb damage too). The race is therefore conservative against
   WASTED in a second way, on top of (2). Stated, not fixed.

## (d) DECISION RULE (frozen — same X=60/Y=25 as the first classification)

Shares are of the total classified evades on this band, under the
PRIMARY verdicts.

- **Lever A — DAMAGE:** if the WISE share is ≥ 60% (X = 60), the
  next lever is raising launched-party damage per meeting against
  wave-4 HP. The evade rule is exonerated and is NOT the next lever.
- **Lever B — ENGAGEMENT:** if the WISE share is < 60% AND the
  WASTED share is ≥ 25% (Y = 25), the next lever is gating the
  pre-fight awareness evade on winnability (same D_TYP standard,
  leave-counter species exempt by canon).
- **Neither branch:** if the WISE share is < 60% and the WASTED
  share is < 25%, **NO-LEVER** — the split is mixed and the next
  step is a deeper diagnostic, not a lever.
- Precedence is frozen as written: A is checked first; B fires only
  when A does not. Thresholds X=60 and Y=25 are structural, not
  fitted to any verdict — no verdict value was computed before this
  freeze.

## Population definition (frozen — same as the first classification)

A **launched evade meeting** is a `v4encounters` row with
`origin === 'expedition'`, `wave >= 4`, `rounds === 0`, `outcome ===
'evade'` — the fleerepair analyzer's pool definition. This is a FRESH
band, so no count is frozen in advance: C0 (below) checks the
classifier's population against the analyzer's own pool count for the
corpus (internal consistency), not against a pre-written number.

## Classification fields (frozen, per meeting — same as the first classification)

leg (single: `cousinevade2`) / seed / day / vid / mid (species) / wave
/ launchDay / launchTarget / launchPartySize / launchPartyKillers /
launchPartyArmed / targetMatch / meetingPartySize (`alliesN + 1`) /
gate snapshot (sensedSize / partySize / allArmed / allArmored /
planStage / planTarget) / trickBefore / trickAfter /
trickKnownByLaunch / trickKnownByMeeting (corpus-visible, per monster
kind — same lookup as the first classification) / monster HP
(`mHpStartRec`) / lead HP (`vHpLeft`) / party HP ("lead only; party
HP not in corpus") / log line (`log[0]`) / origin / leaveCounter
(mid == 'suburb') / distanceTerrain ("n/a (not in corpus)") / race
fields per (c.6) / verdict + reason.

**Launch join (frozen — same as the first classification):** among
`v4departs` rows with `result === 'launch'` in the same seed, take
the LATEST launch with `launch.day <= meeting.day` and
`meeting.day - launch.day <= 21` whose party ([holder vid] +
`party`) contains the meeting vid OR any meeting allyVid; ties on
day take the first in file order. No target-equality filter —
targetMatch is recorded separately. If none joins, launch fields
are null and targetMatch is false — the meeting is still classified;
the join miss is reported, not patched. Validated 42/42 on the first
band; re-measured here, not assumed.

**Leave-counter special case (frozen):** if `leaveCounter` (Suburb),
the evade is **WISE by definition regardless of HP** — the canon
trick for that species IS to leave. Canon:
`docs/MONSTER-WAVES.md` (Wave 4: "The Suburb (comfort as a trap —
you don't kill it, you ESCAPE it)") and `src/js/game.js:36377`
("You cannot kill a suburb"); `fieldFights.js:283` returns
`{type:'leave', why:'suburb-leave'}` for it. No other species
carries a leave-type trick.

## Verdict rules (frozen — primary standard D_BEST2)

- **WISE** iff `mHpStartRec != null` AND `mHpStartRec > D_BEST2`.
  No launched party in this corpus ever dealt that much damage in
  one meeting (excluding the single best), so the meeting could not
  have ended in a kill.
- **WASTED** iff `mHpStartRec != null` AND `mHpStartRec <= D_TYP`
  AND `targetMatch`.
- **Middle band** (`D_TYP < HP <= D_BEST2`): the race in (c)
  decides — race-winnable + targetMatch → WASTED; race-winnable +
  non-target → UNDECIDED (finishable non-target); race-losing →
  WISE; race incomputable → UNDECIDED (reason recorded).
- **UNDECIDED** otherwise, with the exact reason recorded per
  meeting: HP null ("no HP field in corpus"); HP ≤ `D_TYP` but NOT
  targetMatch ("finishable non-target — the launch is not spent; a
  missed finish, not a wasted launch"); race incomputable (per
  (c.5)); or any other field the verdict needed being absent.
  UNDECIDED with a stated reason IS a classification. UNCLASSIFIED
  — the completeness failure — means a meeting in scope with NO
  table row or NO verdict, and is a bar fail (see C1).
- **Leave-counter:** Suburb evades are WISE by definition
  regardless of HP (see above). This is the only species override.

## GO bars (instrument validity — frozen)

- **C0 population:** the field legs complete (8 seeds, 0 instrument
  errors, driver outputs present) AND the classifier's launched-evade
  count equals the analyzer's pool evade count for the corpus. Any
  drift is FAIL LOUDLY (instrument drift), exit 2.
- **C1 completeness:** EVERY launched evade meeting in scope appears
  in the classification table with all frozen fields and a
  wise/wasted/undecided verdict with a reason; ZERO UNCLASSIFIED.
  Any omission is NO-GO.
- **C2 splits:** the species split (Suburb/leave-counter vs other)
  and the damage constants (D_BEST2 primary, D_BESTmax diagnostic,
  D_TYP, fought n) are reported.
- **C3 sense-test:** at least one evade's fight-log line is quoted.
- **C4 proof:** `scripts/test-cousinevade2-b.js` green BEFORE the
  evidence is written (verdict fixtures for WISE / WASTED /
  UNDECIDED branches incl. the leave-counter override and the
  null-HP case; second-max D_BEST fixtures incl. the tie case;
  middle-band race fixtures incl. incomputable → UNDECIDED,
  race-winnable + target → WASTED, race-losing → WISE; the
  launch-join rule incl. the mismatched-target case; + a
  corpus-population consistency check against the analyzer pool).
- **C5 instrument:** if a field a VERDICT RULE requires is missing
  for any meeting — `mHpStartRec` null on a launched evade, or the
  launch join failing to match where the verdict needs it — that
  meeting is UNDECIDED with the exact missing field named, the
  instrument section names the missing recorder field, and the run
  is **NO-GO on instrument**. If the fought set has < 2 meetings
  with `mDealt` non-null, D_BEST2 is undefined and the run is NO-GO
  on instrument. Fields are never invented; knowledge the corpus
  cannot show is never guessed.
- **C6 decision:** the frozen decision rule is applied as written
  and the named next lever (A, B, or explicitly NO-LEVER) is
  reported. Judge strictly against this prereg; a miss is NO-GO,
  never re-scored.

## Method (frozen)

1. Prereg committed BEFORE any field leg runs (this file).
2. FIELD leg: `VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1
   SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1 MODE=diag
   OUTDIR=perseed-cousinevade2-b-field SEEDS=112501,112502,112503,112504,112505,112506,112507,112508
   RUN=cousinevade2-b node scripts/fleerepair-field-driver-b.js`
   (150d death-aware, competent verbatim). Driver refuses to
   overwrite; the leg runs once. Record instrument errors; 0 is the
   bar for a judged corpus.
3. Classifier `scripts/classify-cousinevade2-b.js`: imports the
   fleerepair analyzer's `analyzeDir` (population + pool verbatim),
   computes D_BEST2 / D_BESTmax / D_TYP from this band's launched
   fought meetings, applies the frozen verdict rules, the frozen
   launch join, and the frozen middle-band race, emits the
   classification table (JSON + printed table). Corpus dir is argv
   overridable; output JSON records per-file sha256 provenance.
4. Proof `scripts/test-cousinevade2-b.js`: unit fixtures per C4 +
   corpus-population consistency check. Green before the evidence
   is written.
5. Evidence `evidence/2026-11-28/sim-cousinevade2-b.md`: the table,
   wise vs wasted split, species split, verdicts with reasons, the
   named next lever from the frozen decision rule, village
   assessment in plain words, metric review (did the sturdier
   D_BEST + frozen scope shrink the undecidable middle vs 27/42?),
   wall numbers MEASURED FRESH from this band's field legs
   (national / table / wins, wave 4–5 unlocks, median survival).
   Telemetry deviation check run and reported.
6. Findings disposition is reported to the coordinator (who owns
   `sim-findings.md`); this arm DOES append NEW findings it surfaces
   (per the brief) but does not close #2504 — #2504 stays OPEN
   unless the decision rule names a lever.

## Metric review (pre-run)

- The second-max standard is sturdier than the max ONLY when the
  top two fought values differ. If the band's best two meetings tie
  (or the best is not an outlier), D_BEST2 ≈ D_BESTmax and the
  middle band is unchanged in size — the prereg then says the
  sturdiness question is answered "no" for this band, and the race
  in (c) is what does the work instead. The evidence must report
  which of the two did the work: the sturdier constant, the race,
  or neither.
- The race's two conservative biases (zeros included in the party
  record; RTD lead-only) both lean WISE. A race-WASTED verdict is
  therefore a strong verdict (it survives both biases); a
  race-WISE verdict is a weak one (it may be an artifact of the
  biases). The evidence must say this plainly per verdict, not just
  in aggregate.
- The population is whatever 8 fresh seeds yield — it may be much
  smaller than 42 (the first band's evades clustered on 4 of 8
  seeds; a fresh band could yield few or zero evades). If the
  population is 0, the classification is VACUOUS, not GO: the
  decision rule cannot name a lever from zero evades, and the run
  reports VACUOUS with the wall numbers as its substance. If the
  population is small (< 8), the decision-rule shares are reported
  with the n stated and the lever named only if the frozen
  thresholds are met — no small-n re-thresholding.
- D_TYP conditioning on mDealt > 0 (frozen pre-run, same as the
  first classification) is load-bearing in the other direction:
  the zero-WASTED result on the first band was robust to it (the
  unconditioned median 67.5 was still far below the lowest evaded
  HP 976). The same robustness check is re-run here.
- The leave-counter override may fire (3 Suburb evades on the first
  band). It stays in the rules; if it fires it is a real WISE, not
  a free pass — the canon trick for that species IS to leave.
- The launch join is re-measured, not assumed: the 42/42 join on
  the first band validates the rule; this band's join rate and
  target-match rate are reported fresh.

## Changes vs sim-cousinevade-b (so the judge can see what moved)

1. Corpus: frozen committed corpora on held branches (band
   112301–112308, n=42) → FRESH field legs on a fresh band
   (112501–112508, plain master policy, single leg). Population
   count is not pre-frozen; C0 is internal consistency vs the
   analyzer pool.
2. Scope: pooled-vs-per-leg scope question is FROZEN by
   construction — single leg, per-leg scope, D_BEST/D_TYP from this
   band's own fought record only.
3. D_BEST form: plain max → PRIMARY second-max (D_BEST2), plain
   max carried as a diagnostic; disagreements reported, primary
   governs.
4. Middle band: UNDECIDED-by-default → the frozen rounds race on
   the evaded HP using the meeting party's own fought record
   (exact computation in (c)); incomputable → UNDECIDED, stated.
5. Decision rule: unchanged (X=60/Y=25). Wall numbers: carried from
   source evidence → measured fresh from this band's legs.
