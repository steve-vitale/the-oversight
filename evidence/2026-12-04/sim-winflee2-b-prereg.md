# sim-winflee2-b — PREREG (frozen before any judged sim)

**Arm:** sim-winflee2-b · **Loop B run:** fleshout-loop-b-20261204T1830Z,
axis winnability-chain · **Branch:** `sim-winflee2-b` · **Type:** DIAG
census (instruments + evidence only — NO src/js changes).
**Base:** `51665215a`.

## §0. Question

On the current substrate (PARTYSTART default ON + TIERSTRIKE=1), when an
expedition party flees a wave-4+ fight it could have won, WHY does it
leave? Classify every winnable flee by the actual flee trigger in code.
Deliverable: a named, sized lever for the next BUILD arm, or an honest
exoneration (flees are wise; survival lever is elsewhere).

**Why re-ask:** sim-winflee-b (band 112401–112408, pre-PARTYSTART-default,
no TIERSTRIKE) found 1/9 winnable flees — DIAG-NO-GO, damage was the wall,
flee call second. sim-gearup-b2 after leg (PARTYSTART=1 + TIERSTRIKE=1,
band 112721–112728) found 5 winnable flees (share 0.45 of flees), incl.
339 dpr with monster at 64 HP — damage moved, so which flees are winnable
changed. This arm does not re-prove the old constraint; it censuses the
trigger mix on the new substrate.

## §1. Flee triggers in code (read at base 51665215a, src/js/fieldFights.js)

1. **Hopeless branch** (~:3199–3210): from round ≥2, morale race on
   P4-hypothetical HP (`vHpHypo = vHpStart − vTakenP4`, party-pooled):
   `hopeless = rtd_p4 < rtk × 0.85` where `rtk = mlead.hp/(mDealt/round)`.
   If hopeless and no shout/rally/war-cry left, flee
   ("sees how this ends", `fleeHopeless=true`). NOTE: this race imagines
   protection-4 armor; a party in tier armor can be winning the LIVE race
   while the P4 race reads hopeless (the FLEEGUARD comment ~:3014 names
   exactly this; FLEEGUARD is env-gated OFF in this substrate).
2. **Bravery floor** (~:3212–3262): `vHp/vHpMax < fleeAt`, where
   `fleeAt = winning ? 0.05 : vBreak`; `vBreak` from bravery/temperament
   blended with fighterState fleeLine, minus hold bonuses (armed, allies,
   bonds, day≥7), clamped [0.05,0.6] (~:1365–1411). Monster HP / race is
   NOT read here except via `winning` lowering the floor to 0.05.
   Silent-log trap: for allyFromStart fights this flee writes NO log line
   (JOIN/SOLO lines exclude allyFromStart), so the driver's fleeBranch
   tagger reads `other` — the analyzer must derive floor from recorded
   fields (fleeHpFrac set, rounds <15, no other branch line).
3. **Learn withdraw** (~:3068): intent=learn, round ≥3, not winning.
4. **Committed-finish floor** (~:2830): committedFinish and lead <40%.
5. **Round cap** (~:3370): MAX_ROUNDS=15, worse-off side disengages /
   fighter walks away from a committed beast.
6. **Trick-leave** (`fleeWise`): signature wise exit.

Trigger classes (frozen): `T-HOPELESS-P4`, `T-FLOOR` (split reported:
fleeHpFrac ≤0.06 = winning-floor vs >0.06 = bravery floor),
`T-LEARN`, `T-COMMITTED40`, `T-ROUNDCAP`, `T-TRICK`, `T-OTHER`.
Derivation order: committed-floor line → trick (fleeWise) → learn line →
hopeless line → floor line → round-cap (rounds ≥15) → silent floor
(fleeHpFrac != null) → other. F1–F8 classes from analyze-winflee-b are
also reported for continuity.

## §2. Measurement (frozen)

- **Population:** fought (rounds ≥1) expedition-origin wave-4+ rows in
  `v4encounters`. Evades (0 rounds) counted, not raced.
- **Winnable flee (reused verbatim from analyze-winflee-b / gearup):**
  outcome `vFlee` AND `rtk = mHpLeft/(mDealt/rounds)` ≤
  `rtd = vHpLeft/(vTaken/rounds)` (lead's observed taken rate).
  Within-one-round: rtk ≤ 1. No definition change.
- **Band:** 112821–112828, 8 seeds × 150d death-aware, competent verbatim
  (sha256 `c9142f66…`, verified at freeze). Freshness: grepped every
  `evidence/*/sim-*-prereg.md` for each seed — no hits; grepped all
  `evidence/**/*.md` for `11282[1-8]` — only two commit-hash substrings
  (`fe112822`, `9c112826a`), no band naming. Sibling arm candidate
  112801–112816 avoided.
- **Substrate:** gearup-b2 after-leg env:
  `VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1 SENSEEXPED=1
  SPEARGATE=1 BOWOPEN=1 TIERSTRIKE=1`. PARTYSTART is now DEFAULT ON in
  code (`src/js/villager-agency.js:760`: off only if `PARTYSTART=0`);
  it is left unset to measure the shipped default, and the driver records
  `partystartOn` as env!=='0'. FLEEGUARD/DOORFLEE2/FLEEREPAIR3/ALLYSLOT3/
  PINQUAD/DMGPIN unset.
- **Single leg, no before leg:** the question is trigger classification on
  the current substrate, not a lever effect; there is no treatment to
  pair. Balanced panel (§15) is therefore inapplicable — a paired compare
  needs before/after on identical seeds (winflee-b §9 established the
  instrument refuses unpaired panels); no panel is fabricated. Wall
  numbers (national/table/wins, wave4/5, median survival) reported
  instead. Table entry is uninstrumented on the FIELD driver — reported
  as null, never faked.
- **Instruments:** `scripts/winflee2-field-driver-b.js` (port of
  gearup-field-driver-b, MODE=arm, TIERSTRIKE=1 required, PARTYSTART
  default-on recording), `scripts/analyze-winflee2-b.js` (race + trigger
  classification + lever sizing), `scripts/test-winflee2-b.js` (proof:
  staged geared-party fixtures — winnable flee classified to its trigger,
  wise flee not winnable, wrong-threshold classifier control must fail).
  Analyzer selftest + proof green BEFORE judged sims. 1-seed smoke folded
  into corpus if clean.

## §3. Frozen bars (metric binding §14 — no re-scoring)

| Bar | Rule |
|---|---|
| W0 validity | 0 instrument errors; 0 unclassified winnable flees (trigger T-OTHER among winnable = unclassified); TIERSTRIKE on + allyFromStart present on fought rows |
| DIAG-GO | ≥5 winnable flees AND ≥60% share one trigger class → lever named + sized (extra kills a finish-the-kill rule would convert, lead-death risk counted) |
| INSUFFICIENT-DATA | 0–4 winnable flees → stop, do not extend band mid-run |
| DIAG-NO-GO | ≥5 winnable flees but no class ≥60% → split reported |
| W5 wall | national/table/wins, wave4/5 unlocks, median survival reported |

**Lever sizing (frozen rule shape, counted not built):** a
finish-the-kill exception suppressing the dominant trigger's flee when
live `rtk ≤ 3` AND lead `fleeHpFrac > 0.10`. Conversions = winnable
flees meeting it; lead-death risk = conversions where expected lead HP
at kill (`vHpLeft − monsterDpr×rtk`) < one round of monster damage
(margin < monsterDpr), reported as at-risk count. If dominant class is
not suppressible by that shape (e.g. T-LEARN), say so and name the
matching shape instead — sizing still reported.

## §4. Reporting

Evidence `evidence/2026-12-04/sim-winflee2-b.md`: plain words first,
census table (every winnable flee: seed/day/monster/dpr/monster HP
left/lead HP left/trigger), wall numbers, village assessment,
sense-testing of winnable-flee transcripts, metric review (mandatory),
named lever with sizing or exoneration, next blank. Corpus
`evidence/2026-12-04/perseed-winflee2-b-field/`, analysis
`winflee2-b-analysis.json`. No push, no bump, no merge.
