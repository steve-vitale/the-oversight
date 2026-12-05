# sim-stayrepeat-b — prereg (clause/tail rotation in severity narrow-stay voice)

Run `fleshout-loop-b-20261205T2030Z`, Loop B, axis winnability-chain,
arm 2 of 2 (arm 1 sim-prizeorder-b merged GO, master `6bf5219ad`).
Branch `sim-stayrepeat-b` in worktree
`~/workspace/worktrees/sim-fleestay-b`, clean at start, new branch
from master HEAD. Canon read first (`docs/CANON.md`), then
`sim-stayseverity-b.md` + prereg, `sim-stayvoice-b.md`,
`sim-narrowflip-b.md`, `docs/MEASUREMENT.md` §§9–15. **No canon doc
covers the flee stay-decision voice** (`docs/PARTY.md`/
`docs/CONVERSATIONS.md` nearest, as stayseverity stated); this arm
invents no canon.

## 1. Blank

Stayseverity (GO pooled) calibrated the narrow stay line's register
to each person's wound, but the words repeat robotically
(stayseverity sense-read, named weakness (a)): the speaker-hurt
clause "It got me good" is on **4/9 pooled corpus lines**, tails
repeat ("We finish this here" ×2, "Hold on — we stay and finish
this" ×2), 9 distinct lines over 9 fires only because the
combinations differ. Same-shape repetition is the recurring
residual across the voice arms: stayvoice both-pool shapes
5/5/4/2 with one same-speaker hash repeat (Boris, identical shape
d63 and d65); narrowflip 4/6 lines one shape, Ella twice four days
apart. The current pick is a stateless hash of
speaker/day/monster/kind/temperament — it cannot know what was
said last fight, so nothing stops the identical clause landing
again. People don't say the identical sentence every fight.

Corpus sizing honesty: narrow-stay lines are sparse (~9 voiced
per 16 seeds in stayseverity; 18/16 in stayvoice's band). A corpus
this thin cannot carry a repetition-share verdict alone — a
handful of lines, most first-occurrences per slot. This prereg
therefore prices repetition on a **staged probe supplement**
(§4, like stayvoice's 950-fight staged probe) with the corpus as
the identity / severity / wall leg plus a consecutive-repeat
check on whatever lines the wild stages. Stated before any sim,
not after seeing numbers.

## 2. Build (frozen shape)

Voice-only change at the existing STAYSEVERITY composition site in
`src/js/fieldFights.js`. No stay-gate, margin, flee, counter, or
trajectory change; no RNG drawn (main stream untouched — hash
tiebreaks only, same hash family as today); clause/tail/shape
pools **unchanged** (same texts, same tier pools).

- **Gate:** `STAYREPEAT` default ON **inside `FLEESTAY=narrow` +
  STAYVOICE-on + STAYSEVERITY-on only**. `STAYREPEAT=0` restores
  the exact current stayseverity lines (same pools, same hash
  picks, no memory read or written). Broad `FLEESTAY=1`,
  `STAYVOICE=0`, and `STAYSEVERITY=0` keep their exact current
  lines; `FLEESTAY` unset never fires, so the default game is
  byte-identical. `FLEESTAY` default OFF unchanged.
- **Rotation memory (per-village, least-used):** following the
  corpse-take/grant shape-rotation precedent
  (`st._gearVoiceShapes` per-speaker last-shape memory,
  sim-grantvoice-b/corpsegear-b) and the defervoice least-spoken
  speaker rotation, the village keeps counts of clause/tail/shape
  picks in `state._stayRepeatVoice` (voice-only state; nothing in
  the engine reads it except this pick). Slots, each keyed
  separately: speaker clause by speaker tier, named clause by
  named tier, resolve tail, composition shape by kind. Pick =
  least-used index in that slot's pool, ties broken by the same
  hash offset the current code uses for that slot — so the first
  pick in every slot is byte-identical to today's hash pick, and
  the mechanism only deflects a pick that would repeat recent
  use. Invariant: counts within a slot differ by at most 1, so
  **consecutive picks in a slot can never be the same index**
  (pool > 1), and max share over N picks of a slot is
  ceil(N/pool)/N. Per-village (not per-speaker) because the
  priced repetition is cross-speaker too ("It got me good" 4/9
  from different speakers reads as one village script); same-
  speaker consecutive repeats are covered as a subset.
- **Severity truthfulness frozen:** rotation chooses only within
  the described person's own tier pool (light ≥0.80 scratch only,
  hurt 0.40–0.80, heavy <0.40 strong required — thresholds and
  pools untouched). A rotated line can never overclaim where the
  hash-picked line could not; the stayseverity overclaim
  definition is re-judged verbatim.
- **Scope:** both/companion/speaker severity composition only.
  Down/clean pools keep their hash pick unchanged (already
  severity-true; not this blank).
- **Recording (instrument, both legs):** `rec.fleeStay.voice`
  gains `repeat: {on, speakerClause, namedClause, tail, shape}`
  (pool indices actually spoken, tail null when the shape's fixed
  ending speaks instead) recorded in both legs — before leg
  records its hash indices with `on:false`, no memory touched.
  Record-only; analyzer independently parses clause/tail text
  from the spoken line and joins it to the record.

Instruments clone-adapted from stayseverity, old ones unbroken:
`scripts/stayrepeat-field-driver-b.js` (arm `stayrepeat-b`,
prefix `stayrepeat-b-`), `scripts/analyze-stayrepeat-b.js`
(+`--selftest`, reusing stayseverity tier/overclaim/identity
machinery), `scripts/build-stayrepeat-b-panels.js`, proof
`scripts/test-stayrepeat-b.js`. Driver refusals exact: substrate
pins both legs (§3); `FLEESTAY=narrow` exact BOTH legs;
`STAYVOICE`/`STAYSEVERITY` UNSET both legs (default-on-inside-
narrow); before `STAYREPEAT=0` exact, after `STAYREPEAT` UNSET
(unset is the treatment, env label null); `CORPSEGEAR`/
`GRANTVOICE`/`PRIZEORDER`/`GEARVOICE`/`SITVERB`/`COURT_ANSWER`
unset both legs (default ON); `COUNTER_ANSWER` unset (recorded);
`LEADSHIELD=0` explicit; REALARMOR/FLEEGUARD/HYPOFLOOR/PINQUAD/
ALLYSLOT3/DMGPIN/FLEEREPAIR3/DOORFLEE2/FIELDCAPDMG/RAGEFREE/
FREESTRIKE/CHAMPRESTRAINT off/unset as stayseverity.

## 3. Design + sizing + substrate pins

- **Pilot: 8 paired seeds 124801–124808. Confirm: fresh 8 paired
  124809–124816, only on pilot pass. Judged pooled pilot+confirm
  (16 paired)** — frozen here; confirm-only reported beside,
  never judged instead.
- **Freshness:** 124801–124816 re-verified 2026-12-05 by this
  worker before naming: 0 hits for the band over
  `evidence/2026-12-05/*.md`, `scripts/*.js`, `docs/` (grep, no
  output), no `1248*`/`stayrepeat` perseed dirs under
  `evidence/2026-12-05/`; coordinator-verified unused.
  Naming 124801–124816 here reserves the band, including if
  confirm never runs.
- Legs paired, identical seeds, competent verbatim (single-policy
  disclosed), **120d death-aware horizon**, **win-truncated
  stated** (stayseverity §3 substrate: games end ~d90 by win;
  exposure ends at win/loss in both legs alike).
- Substrate pins identical both legs, exactly stayseverity §3:
  `VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1
  SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1 TIERSTRIKE=1 PARTYSTART=1
  GEARACCESS=1 HOLDERLAUNCH=1 LEADSHIELD=0`, plus SITVERB/
  COURT_ANSWER/GEARVOICE/GRANTVOICE/PRIZEORDER unset (default ON
  both legs), CORPSEGEAR unset (default ON both legs), STAYVOICE/
  STAYSEVERITY unset (default-on-inside-narrow both legs),
  COUNTER_ANSWER unset (recorded), off/unset list in §2,
  `FLEESTAY=narrow` both legs. **Sole variable: `STAYREPEAT=0`
  before vs unset after.**
- Encounter-gear staging for proofs (Steve 2026-11-13): geared
  party fixtures (tier>1 in party, party ≥2, hatchet+hide lead),
  never fresh un-geared solo.

## 4. Primary definition + staged probe

**Primary metric: repetition rate of the severity narrow-stay
voice** — (a) max single-clause share (speaker clause and named
clause template, name-normalized, per tier slot and pooled) and
(b) consecutive same-clause / same-tail repeats (successive
voiced both/companion/speaker lines within a village sequence
where that slot is spoken), after vs before. Voice-only identity
+ severity-appropriateness are co-primary guardrails; a rotation
that breaks either is NO-GO however well it de-repeats.
Scale-wall numbers reported both legs every stage (national /
table / wins, wave-4/5 unlocks, median survival, lost, max
standing); identity requires them byte-identical.

**Staged probe (in the proof script, pre-corpus, deterministic):**
one geared party (encounter-gear fixture as stayseverity proof),
a fixed sequence of ≥40 staged narrow stay fights that fire
(both-kind, speaker-hurt slot exercised every fight; day varies
across the sequence as in the wild), run twice over the identical
sequence: before `STAYREPEAT=0`, after unset with memory reset
before the leg. Repetition metrics computed over the probe
sequence per leg. The probe is the share-pricing instrument; the
corpus checks consecutive repeats, severity, identity, and wall
in the wild. Probe sequence/fixture frozen in the proof script
before corpus spend; probe numbers reported in evidence either
way.

## 5. Frozen bars (§14 — a miss is NO-GO, no re-scoring)

Pilot 124801–124808, judged before confirm spend. Voiced fires =
rows with a stay line; repetition bars on both/companion/speaker
voiced rows (the severity composition scope) unless stated.

- **INSUFFICIENT-DATA (pilot):** corpus both/companion/speaker
  voiced fires < 3 OR staged probe fires < 40 ⇒ verdict
  INSUFFICIENT-DATA, no confirm, denominators are the priced
  result. (Probe < 40 is a staging failure, stated as such.)
- **P-REPEAT (probe):** after-leg consecutive same-speaker-clause
  repeats = 0 AND same-tail repeats = 0 over the probe sequence;
  after-leg max speaker-clause share ≤ ceil(N/4)/N (the least-
  used bound, pool 4); and repetition improves on at least one
  axis vs before (before consecutive repeats > 0, or before max
  share > after max share) with no regression on the other axis
  (after consecutive ≤ before consecutive, after max share ≤
  before max share). If before already shows 0 consecutive
  repeats and max share at the bound, the probe cannot price
  improvement ⇒ INSUFFICIENT-DATA on the probe leg, not GO.
- **P-CORPUS-REPEAT:** after-leg corpus consecutive same-clause
  (speaker or named template) repeats = 0 and same-tail repeats
  = 0 within each seed's voiced sequence; corpus max clause
  share reported beside (sparse — not a bar, stated plainly).
- **P-SEVERITY:** every after-leg wound-stay line severity-
  appropriate under the frozen stayseverity definition:
  **0 overclaims**, 0 false wound claims, 0 clean-winning claims
  on wound-stays, heavy floor met, light never hurt/bleeding;
  before-leg lines are exact current stayseverity shapes
  (severity composition family; opt-out leg).
- **P-IDENTITY:** legs byte-identical except stay voice: per
  seed every corpus field identical after removing only
  `stayLines`, `fleeStay.voice.line/kind/shape/repeat` (member
  wound state + severity recording must match exactly);
  `sayDiff` (changed stay lines) ≤ after-leg both/companion/
  speaker voiced count (down/clean unchanged; a severity line
  whose hash pick was already least-used legitimately does not
  change), no other line differs anywhere in the corpus say/log
  capture. Wall identical both legs.
- **P-GATE:** out-of-scope fires = 0 both legs (wave<4,
  non-expedition wave-4+); narrowChecks ≥ fires ≤ eligibleChecks
  both legs.
- **P-SENSE:** verbatim lines read as people whose words match
  how hurt they actually are and do not sound like one script
  read aloud fight after fight; rotation itself must not read
  mechanical (a visible clause cycle is named if heard).
  Failure = NO-GO even if numbers pass.

Pilot fail → killed-at-pilot / insufficient, confirm unrun.
Pilot pass → confirm, judged pooled (16):

- **INSUFFICIENT (pooled):** corpus both/companion/speaker voiced
  fires < 5 ⇒ INSUFFICIENT-DATA, never GO (probe alone does not
  carry a pooled verdict).
- **REPEAT:** probe bars as P-REPEAT (probe judged once, stated);
  corpus consecutive repeats = 0 pooled after leg; corpus max
  clause share + distinct-line count reported after vs before.
- **SEVERITY:** as P-SEVERITY pooled (0 overclaims pooled).
- **IDENTITY:** as P-IDENTITY pooled (wall byte-identical both
  legs: national/table/wins, wave4/5, median, lost, max
  standing).
- **GATE:** as P-GATE pooled.
- **PANEL:** balanced panel (§15) pooled attached; expect
  zero-delta rows (voice-only); `review_required` screen is
  acceptable and named, a nonzero trajectory delta is an identity
  investigation, not a re-score.
- **SENSE:** as P-SENSE over pooled lines + probe sequence read.
- **Validity:** exact seed sets, env labels exact
  (`fleestayEnv='narrow'` both legs, `stayvoiceEnv`/
  `stayseverityEnv` null both legs, before `stayrepeatEnv='0'`,
  after null, corpsegear/grantvoice/prizeorder/gearvoice/
  sitverb/court-answer null both legs, GEARACCESS/HOLDERLAUNCH
  pair 1/1, leadshield `0`), arm `stayrepeat-b` exact, 0
  instrument errors, `allFights` every file, expW4 fires
  `allFights` = `w4dmgFights` sum, every voiced fire carries a
  `voice` record with member wound state + severity tiers +
  repeat indices matching recomputation/parsing. Validity
  failure = INVALID, never a quiet NO-GO.

**Enablement rule (frozen):** GO pooled ⇒ `STAYREPEAT`
default-on-inside-narrow+severity stands as built. NO-GO /
INSUFFICIENT / killed-at-pilot ⇒ revert to `STAYREPEAT` opt-in
(`=1` only) in a follow-up commit on this branch, evidence lands
either way. `FLEESTAY` default OFF, broad scope, STAYVOICE and
STAYSEVERITY scope untouched either way. Kill taxonomy (§14a)
classified in evidence on any kill. Telemetry vs scale-wall
baseline (`national,table,wins,exiled`) — recorder-refusal
expected, reported as-is, baseline never re-seeded.

## 6. Proof plan (pre- AND post-corpus)

`scripts/test-stayrepeat-b.js`: staged encounter-gear fixtures
proving observable rotation — same speaker consecutive stays get
different speaker clauses (and different tails) with rotation on,
identical-sequence opt-out leg for contrast; tier pools respected
across light/hurt/heavy (rotated clause always from the described
person's own tier pool, 0 overclaims per staged line via analyzer
join); `STAYREPEAT=0` exact current stayseverity line on same
staging (byte-equal to a memory-fresh rotation-on first pick);
broad `FLEESTAY=1` / `STAYVOICE=0` / `STAYSEVERITY=0` exact
current lines; `FLEESTAY` unset byte-identity; RNG draws
identical rotation on vs off on paired staging (Math.random call
count + fight trajectory); the §4 staged probe (≥40 fires,
repetition metrics both legs, printed). Analyzer `--selftest`
(repetition metrics: max share, consecutive repeats, clause/tail
parsing incl. name-normalization and lowercase clause variant,
identity diff, overclaim reuse). Inherited
`test-stayseverity-b.js` (75) + `test-stayvoice-b.js` (60) re-run
pre/post — minimal updates only if line pools legitimately
change (they do not in this design; any update disclosed, counts
held). Balanced panel (§15) clone builder on judged seeds,
compare `.md` attached. Sense-test: every corpus stay line read
whole with hp context + probe sequence read for script-feel.

Convergence entering: converging — stay decision, wound voice,
and severity register converged at narrow scope; this arm prices
the repetition residual, then closes or reverts to opt-in
rotation.
