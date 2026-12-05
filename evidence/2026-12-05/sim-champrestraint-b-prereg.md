# sim-champrestraint-b — PREREG (frozen before lever code or any judged sim)

**Arm:** sim-champrestraint-b · **Loop B run:**
fleshout-loop-b-20261205T0330Z, axis winnability-chain ·
**Branch/worktree:** `sim-champrestraint-b`
(`~/workspace/worktrees/sim-realarmor2-b`, registry slug
sim-realarmor2-b) · **Base at freeze:** `0db4b74bd` (master,
sim-standing199-b merged). **Type:** builder arm — ONE restraint
variant layered on the HOLDERLAUNCH+GEARACCESS pair, judged
against frozen bars. Tracker blank #1 (2026-12-05T0130Z review):
champion-restraint/lead-protection variant + lead-deaths-per-fought
guardrail.

Prior evidence read fully: `sim-holderlaunch-b.md` (NO-GO,
metric-broken all-deaths guardrail only; any-tier 6→8, kills
6→13/3 seeds, idle 8→3, villages lost 6→10) and
`sim-standing199-b.md` (NO-GO on G-LEAD only; fresh band
114201–114216: any-tier 6→13, kills 5→34/13 seeds, idle 3→1,
vp deaths −1.67/100d, villages lost 7→5, community pass, but
lead deaths 1→5 vs bar ≤ before+1; fought 27→89, per-fought
3.7%→5.6%). Canon: docs/CANON.md read first;
docs/MEASUREMENT.md §§9–12, 14–15. No canon doc covers
launch-party selection or expedition restraint (holderlaunch
prereg §0, still true); no new canon invented — restraint is a
party behaving like people who can see their leader bleeding.

## §0. Mechanism — who the lead deaths are (verified, not assumed)

Analyzer definition (analyze-standing199-b.js): leadDeaths =
expedition-origin, wave ≥4, fought (rounds ≥1) rows with
outcome `vDie`; the row's `vid` is the expedition leader (plan
holder), not the scholar and not the tier-weapon holder. Corpus
read of the 5 after-leg deaths (standing199 band): all wave-4,
party of 3, allyFromStart, 4 of 5 dead in round 1, damage taken
by the lead 14 / 18 / 36 / 37 (round-1 deaths) and 63 over
2 rounds. Fight-entry HP is village health verbatim
(fieldFights.js:618 `vHp = vv.health[vid]`), and launch is
already blocked below 70 health (startExpedition hurt gate) —
so a lead who dies taking 14 entered that fight at ≤14 HP:
**wounded mid-expedition, then the party met another wave-4
beast and the lead died in the first exchange.** Kills and
drive-offs do not cut the expedition short (only flee/hurt
does, expedHurt); the holder ally makes the party strong enough
to keep meeting wave-4 monsters, and the wounded lead pays.
In 4 of 5 deaths an ally carried the tier weapon (leadMult
1–2.5, ally/ally2Mult up to 2.5) — the champion is not the one
dying; the person leading them is. Existing HP door gates
(HPGATE / LEADERHPGATE / LEADERPROJ, villager-agency.js) fire
only for PINQUAD pinned quads, which are OFF in this substrate
— dead code for ordinary holder parties.

Variant choice, against the tracker menu:
- **needWave≥4-only holder bonus — rejected.** The deaths are
  in wave-4 fights; restricting the bonus to wave-4 hunts keeps
  exactly the dangerous launches and cuts the lower-wave
  contact that banks gear/veterans. It prices exposure in the
  wrong place.
- **Holder cooldown after a fought hunt — rejected.** The plan
  holder still launches (with a weaker ally); lead exposure is
  unchanged and per-fought risk rises. It restrains the wrong
  person.
- **Lead protection at the door — chosen.** When a champion
  party (any member carrying an equipped tier>1 weapon) meets
  a wave-4+ monster and the leader is already wounded below
  one round of wave-4 damage, the party gives it room and
  walks home instead of fighting. This is the exact joint the
  corpus shows failing.

## §1. The lever (frozen design)

`CHAMPRESTRAINT=1` (env-gated, default OFF; browser has no
process.env, so live game unchanged until an adoption flip).
Layered on GEARACCESS+HOLDERLAUNCH in the after leg; the gate
itself is independent code in `expeditionMonster`
(villager-agency.js), placed after ally selection, before
fieldFight:

- Fires only when: monster wave ≥4 AND leader health < 40
  (one round of wave-4 damage is 35–95 per MONSTER-WAVES;
  the corpus round-1 lead deaths took 14–37 after armor, so
  40 covers the observed entry HPs with margin) AND at least
  one party member (leader or ally) carries an equipped
  tier>1 weapon (the champion-party condition — restraint is
  the champion's call, not a general HP gate; ordinary parties
  keep today's behavior so attribution stays clean).
- Effect: no fight (existing avoid verb — no fight, no flee,
  no death, no RNG draw), expedition cut short to walk home
  (duration = legs+1, the expedHurt shape), encounter note
  recorded, counter `champRestraintFires` incremented, and a
  voiced line naming the wounded leader (no silent actions):
  the holder/ally calls it — e.g. "X looks at Y's wounds and
  shakes their head. 'Not like this. We walk home while we
  can still walk.'"
- Off = byte-identical: no writes, no RNG, no counter key.

## §2. Design (frozen)

- **Band:** 114401–114416 (16 seeds × 150d death-aware,
  reachability horizon §10 — wave-4/5 + standing question, same
  as both prior arms). **Freshness verified 2026-12-05 by this
  worker:** every seed grepped (`grep -rw -E` alternation of
  all 16) over ALL `evidence/*/sim-*-prereg.md` (1,223 files)
  — 0 hits; over goal hidden_files `*.md` incl.
  convergence-tracker.md + sim-findings.md (forbidden lists) —
  0 hits. Bands 113801–113816 and 114201–114216 forbidden, not
  used. No shift.
- **Three paired legs, identical seeds** (third leg
  preregistered because attribution is the question: restraint
  must cut lead deaths vs the unrestrained pair on the SAME
  band, not only vs a low-exposure before leg):
  - **before:** GEARACCESS+HOLDERLAUNCH+CHAMPRESTRAINT unset
    (master defaults).
  - **unrestrained:** `GEARACCESS=1 HOLDERLAUNCH=1`,
    CHAMPRESTRAINT unset.
  - **after:** `GEARACCESS=1 HOLDERLAUNCH=1 CHAMPRESTRAINT=1`.
- **Policy:** competent verbatim. **Substrate all legs
  pinned:** `VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1
  FIGHTALLY2=1 SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1
  PARTYSTART=1 TIERSTRIKE=1`; REALARMOR/carriers/guards unset
  (driver loud-stops, inherited). Flags recorded in corpus.
- **Pilot gate (§9):** first 8 seeds (114401–114408) all three
  legs first. Gate to spend the remaining 8: restraint fires
  ≥2 in after-pilot AND any-tier seeds after ≥ before−1 AND
  lead deaths after ≤ unrestrained+1. Gate fail = kill at
  pilot, document, no confirm spend. Judged on full 16 when
  the gate passes (pilot seeds included, preregged here).
- Instruments: copy-extend of standing199 driver/analyzer/
  panel-builder (recorders unchanged; additions: CHAMPRESTRAINT
  flag fields + restraint fire counter + three-leg compare).
  Balanced panel (§15) before vs after, compare .md attached.
  Telemetry check attempted, outcome reported honestly
  (recorder-refusal expected, baseline not rolled).

## §3. Frozen bars (judge only these; §14 metric binding)

Primaries — retain most of the pair's gain (after vs before,
plus retention vs unrestrained where stated):

| Bar | Rule |
|---|---|
| P-SPREAD | any-tier seeds after ≥ before+2 |
| P-KILLS | kills after ≥ before AND kill seeds after ≥2 AND kills after ≥ 50% of unrestrained kills (retention) |
| P-IDLE | idle stranded after ≤ before−2, or after ≤1 (floor: a before leg already at ≤2 cannot be asked for −2) |

Guardrails — the lead-death cost, both forms, both baselines:

| Bar | Rule |
|---|---|
| G-LEAD-ABS | lead deaths after ≤ before+1 AND after ≤ unrestrained |
| G-LEAD-RATE | lead/fought after ≤ before rate +2pp (if before fought=0: after rate ≤5%) AND ≤ unrestrained rate +1pp |
| G-VP | vp deaths/100d after−before ≤ +2.0 |
| G-VILLAGES | villages lost after ≤ before+2 AND ≤ unrestrained+1 |
| G-COMMUNITY | panel communityLost 16/16 paired, status ≠ regression_signal, ≠ not_observed |
| W0 | 0 instrument errors; substrate flags on all files/rows; leg flags match corpus fields |
| INSUFFICIENT | holder fires <3 or deposit fires <3 or restraint fires <3 in after leg → INSUFFICIENT-DATA, no verdict |

All-deaths/100d is diagnostic only (monster corpses — the
holderlaunch metric review; not re-litigated here).

## §4. Consequences (frozen)

- **ENABLE-GO** (every bar passes): the pair+restraint is
  cleared for default-ON adoption — GEARACCESS, HOLDERLAUNCH,
  and CHAMPRESTRAINT all flip to default ON (opt-out `=0`
  each) in a coordinator adoption commit marked [needs-eyes]
  (player-visible: holders launch, spare tier weapons deposit,
  wounded-lead parties walk home voiced). This worker lands
  the lever env-gated OFF so the judged corpus legs stay
  reproducible; the flip itself is the adoption step, not
  silently bundled here.
- **NO-GO** (any bar fails): all three stay env-gated OFF, no
  flip, kill taxonomy classified (§14a) in evidence.
- **INSUFFICIENT-DATA:** stay OFF; next blank named.

Convergence reporting: converging | converged | parked |
killed-at-pilot, stated in evidence. Wall numbers every leg:
national/table/wins, wave-4/5 unlocks, median survival,
villages lost.
