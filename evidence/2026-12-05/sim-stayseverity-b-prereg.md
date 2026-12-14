# sim-stayseverity-b — prereg (severity-calibrated narrow-stay voice, 1830Z next blank 1)

Run `fleshout-loop-b-20261205T1930Z`, Loop B, axis winnability-chain,
arm 1 (sim-stayseverity-b). Base master `137e1fe28`
(sim-broadcastgrant-b merged GO). Branch `sim-stayseverity-b` in
worktree `~/workspace/worktrees/sim-fleestay-b`, clean at start,
new branch from master HEAD, no rebase mid-arm. Canon read first
(`docs/CANON.md`), then `sim-stayvoice-b.md` + prereg,
`sim-narrowflip-b.md`. **No canon doc covers the flee stay-decision
voice** (`docs/PARTY.md`/`docs/CONVERSATIONS.md` nearest); this arm
invents no canon.

## 1. Blank

Stayvoice (GO pooled) made the narrow stay line wound-aware, but
its pools speak one register for every wound: Nora at 96/100 says
"I am bleeding", Marcus names Mateo (91/100) as the hurt companion,
Sari at 83/100 says "Finn is bleeding, I am bleeding"
(narrowflip corpus). Truthful under hp<max, overclaimed in
register — a scratch is not bleeding, and a person at 14/100
deserves stronger words than a person at 96. Stayvoice corpus
wounded-member hp ratios (18 voiced fires, 51 wounded members):
12 light (≥0.80: 81–96), 32 mid (0.43–0.75), 7 heavy/down
(≤0.38, incl. one down at −10). Light wounds are a quarter of
the wound pool — the overclaim surface is live, not hypothetical.
Second residual: same-shape repetition (both-pool shapes 5/5/4/2,
one same-speaker hash repeat; narrowflip 4/6 one shape) — widened
pools here help, but severity is the priced blank; repetition is
sense-reported, not a bar.

## 2. Build (frozen shape)

Voice-only change at the existing STAYVOICE site in
`src/js/fieldFights.js`, following the stayvoice pattern exactly.
No decision, margin, counter, or trajectory change; no RNG drawn;
no state writes beyond the existing `rec.log` line and record-only
counters.

- **Gate:** `STAYSEVERITY` default ON **inside `FLEESTAY=narrow`
  + STAYVOICE-on only**. `STAYSEVERITY=0` restores the exact
  stayvoice lines (same pools, same hash pick). Broad
  `FLEESTAY=1` keeps the exact old single line; `STAYVOICE=0`
  keeps the exact old single line; `FLEESTAY` unset never fires,
  so the default game is byte-identical. `FLEESTAY` default OFF
  unchanged (narrowflip NO-GO settled — no default flip here).
- **Severity tiers (frozen, from hp ratio at fire moment):**
  a wounded member's tier is by `hp/max`:
  - **light** `ratio ≥ 0.80` — lost less than a fifth of their
    health: a scratch, a knock, a mark. Light words only
    (scratched / nicked / grazed / marked / took a knock).
    **Never** "hurt", "bleeding", or strong words for this person.
  - **hurt** `0.40 ≤ ratio < 0.80` — a real wound: "hurt" /
    "bleeding" allowed, no strong words (badly / bleeding hard /
    barely standing) for this person.
  - **heavy** `0 < ratio < 0.40` — lost more than three-fifths:
    strong wording **required** for this person (badly hurt /
    bleeding hard / barely standing / hurt bad); plain "hurt"
    alone underclaims and fails the floor.
  - **down** `hp ≤ 0` — existing down pool unchanged (already
    severity-true). **clean** pool unchanged.
  Thresholds justified plainly: at 91–96/100 nobody is bleeding
  in any register a player believes; below 40/100 "hurt" alone
  undersells a person one blow from the ground (Boris stayed at
  14). 0.80/0.40 split the observed corpus into scratch / wound /
  near-death the way the words already mean.
- **Composition:** both/companion/speaker lines are built from
  per-person clauses calibrated to each described person's own
  tier (speaker clause by speaker tier, named-companion clause
  by named tier — the named companion is still the most-wounded,
  stayvoice selection unchanged), combined by hash-rotated
  templates with resolve tails. No numbers, no healing claim, no
  "winning" claim on any wound-kind line, named companion named.
  Every new both/companion/speaker line differs from every old
  stayvoice shape (so sayDiff arithmetic below is exact).
- **Rotation:** same deterministic hash family as stayvoice
  (speaker/day/monster/kind/temperament), no `Math.random`
  consumption change, no state write; clause picks derived from
  hash offsets so shape variety exceeds the old 4-shape pools.
  Same honest limit: hash rotation cannot guarantee never-repeat
  for a same-speaker consecutive pair.
- **Recording (instrument, both legs):** `rec.fleeStay.voice`
  gains `severity: {speaker: tier|null, named: tier|null}`
  recorded identically in both legs (before leg records tiers +
  old stayvoice line), record-only, no engine code reads it back.
  Analyzer recomputes tiers independently from member hp/max.

Instruments clone-adapted from stayvoice, old ones unbroken:
`scripts/stayseverity-field-driver-b.js` (arm `stayseverity-b`,
prefix `stayseverity-b-`), `scripts/analyze-stayseverity-b.js`
(+`--selftest`), `scripts/build-stayseverity-b-panels.js`, proof
`scripts/test-stayseverity-b.js`. Driver refusals exact:
substrate pins both legs (§3); `FLEESTAY=narrow` exact BOTH legs;
`STAYVOICE` UNSET both legs (default-on-inside-narrow);
before `STAYSEVERITY=0` exact, after `STAYSEVERITY` UNSET
(unset is the treatment, env label null); `CORPSEGEAR` unset both
legs (default ON); `GRANTVOICE`/`GEARVOICE`/`SITVERB`/
`COURT_ANSWER` unset both legs (default ON); `COUNTER_ANSWER`
unset (recorded); `LEADSHIELD=0` explicit; REALARMOR/FLEEGUARD/
HYPOFLOOR/PINQUAD/ALLYSLOT3/DMGPIN/FLEEREPAIR3/DOORFLEE2/
FIELDCAPDMG/RAGEFREE/FREESTRIKE/CHAMPRESTRAINT off/unset as
stayvoice.

## 3. Design + sizing + substrate pins

- **Pilot: 8 paired seeds 124501–124508. Confirm: fresh 8 paired
  124509–124516, only on pilot pass. Judged pooled pilot+confirm
  (16 paired)** — frozen here; confirm-only reported beside,
  never judged instead.
- **Freshness:** 124501–124516 re-verified 2026-12-05 by this
  worker: 0 hits for `\b1245(0[1-9]|1[0-6])\b` over all
  `evidence/*/sim-*-prereg.md`, goal `hidden_files/`
  convergence-tracker + sim-findings, and no `perseed-*1245*`
  dirs under `evidence/` (grep exit 1, ls exit 2). Naming
  124501–124516 here reserves the band, including if confirm
  never runs.
- Legs paired, identical seeds, competent verbatim (single-policy
  disclosed), **120d death-aware horizon**, **win-truncated
  stated** (stayvoice §3 substrate: games end ~d90 by win under
  SITVERB+COURT_ANSWER default ON; exposure ends at win/loss in
  both legs alike).
- Substrate pins identical both legs, exactly stayvoice §3:
  `VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1
  SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1 TIERSTRIKE=1 PARTYSTART=1
  GEARACCESS=1 HOLDERLAUNCH=1 LEADSHIELD=0`, plus
  SITVERB/COURT_ANSWER/GEARVOICE/GRANTVOICE unset (default ON both
  legs), CORPSEGEAR unset (default ON both legs), STAYVOICE unset
  (default-on-inside-narrow both legs), COUNTER_ANSWER unset
  (recorded), off/unset list in §2, `FLEESTAY=narrow` both legs.
  **Sole variable: `STAYSEVERITY=0` before vs unset after.**
- Encounter-gear staging for proofs (Steve 2026-11-13): geared
  party fixtures (tier>1 in party, party ≥2, hatchet+hide lead),
  never fresh un-geared solo.

## 4. Primary definition

**Primary metric: severity-appropriate stay lines actually
spoken in the wild** — voiced narrow wound-stay fires whose
after-leg line calibrates every described person to their frozen
tier (0 overclaims, heavy floor met), joined fire-record → line
by the analyzer. Voice-only identity is co-primary.
Scale-wall numbers reported both legs every stage (national /
table / wins, wave-4/5 unlocks, median survival, lost, max
standing); guardrail/identity evidence, identity requires them
byte-identical.

## 5. Frozen bars (§14 — a miss is NO-GO, no re-scoring)

Pilot 124501–124508, judged before confirm spend. Voiced fires =
rows with a stay line; bars on voiced rows unless stated.
**Overclaim (frozen definition):** an after-leg line that
(a) uses hurt/bleeding/strong words for a light-tier described
person (incl. "both hurt/bleeding" unless both described are
≥hurt tier, "I am hurt/bleeding" unless speaker ≥hurt,
"<Name> is hurt/bleeding" unless named ≥hurt), or (b) uses
strong words (badly / bleeding hard / barely standing / hurt
bad) when no described person is heavy/down, or (c) lacks a
strong marker when a described person is heavy (floor), or
(d) lacks any wound/light marker for its kind. Analyzer
implements exactly this; proof fixtures pin per-person clauses
across all tier combos.

- **INSUFFICIENT-DATA (pilot):** narrow voiced fires < 3 OR
  wound-stay opportunities = 0 ⇒ verdict INSUFFICIENT-DATA, no
  confirm, denominators are the priced result.
- **P-MECH:** after-leg severity-appropriate wound lines ≥ 3 on
  ≥ 2 seeds; EVERY wound-stay voiced fire after leg is
  severity-appropriate; **0 overclaims**; 0 false wound claims
  (wound line on clean party, naming an unwounded person);
  0 clean-winning claims on wound-stays; before-leg lines are
  exact old stayvoice shapes (kind matches wound state, line in
  old pool family) and before severity lines = 0 by construction
  (opt-out leg).
- **P-IDENTITY:** legs byte-identical except stay voice: per
  seed every corpus field identical after removing only
  `stayLines`, `fleeStay.voice.line/kind/shape` (member wound
  state + severity recording must match exactly); `sayDiff`
  (changed stay lines) = after-leg both/companion/speaker voiced
  count exactly (down/clean lines unchanged), no other line
  differs anywhere in the corpus say/log capture.
- **P-GATE:** out-of-scope fires = 0 both legs (wave<4,
  non-expedition wave-4+); narrowChecks ≥ fires ≤ eligibleChecks
  both legs.
- **P-SENSE:** verbatim lines read as people whose words match
  how hurt they actually are (scratch spoken as scratch, heavy
  spoken strong, register human, no numbers, no healing claim);
  repetition named honestly. Failure = NO-GO even if numbers pass.

Pilot fail → killed-at-pilot / insufficient, confirm unrun.
Pilot pass → confirm, judged pooled (16):

- **INSUFFICIENT (pooled):** voiced fires < 5, wound-stay
  opportunities = 0, **or after-leg lines describing a
  light-tier person < 2** (calibration never exercised in the
  wild — the priced blank is the light register) ⇒
  INSUFFICIENT-DATA, never GO.
- **MECH:** severity-appropriate wound lines ≥ 6 pooled on
  ≥ 2 seeds; every wound-stay severity-appropriate; 0 overclaims;
  0 false; 0 clean-winning; before exact old stayvoice shapes.
- **IDENTITY:** as P-IDENTITY pooled (wall byte-identical both
  legs: national/table/wins, wave4/5, median, lost, max standing).
- **GATE:** as P-GATE pooled.
- **PANEL:** balanced panel (§15) pooled attached; expect
  zero-delta rows (voice-only); `review_required` screen is
  acceptable and named, a nonzero trajectory delta is an identity
  investigation, not a re-score.
- **SENSE:** as P-SENSE over pooled lines.
- **Validity:** exact seed sets, env labels exact
  (`fleestayEnv='narrow'` both legs, `stayvoiceEnv` null both
  legs, before `stayseverityEnv='0'`, after null, corpsegear/
  grantvoice/gearvoice/sitverb/court-answer null both legs,
  GEARACCESS/HOLDERLAUNCH pair 1/1, leadshield `0`), arm
  `stayseverity-b` exact, 0 instrument errors, `allFights` every
  file, expW4 fires `allFights` = `w4dmgFights` sum, every voiced
  fire carries a `voice` record with member wound state +
  severity tiers matching recomputation. Validity failure =
  INVALID, never a quiet NO-GO.

**Enablement rule (frozen):** GO pooled ⇒ `STAYSEVERITY`
default-on-inside-narrow stands as built. NO-GO / INSUFFICIENT /
killed-at-pilot ⇒ revert to `STAYSEVERITY` opt-in (`=1` only) in
a follow-up commit on this branch, evidence lands either way.
`FLEESTAY` default OFF, broad scope, and STAYVOICE scope
untouched either way. Kill taxonomy (§14a) classified in evidence
on any kill. Telemetry vs scale-wall baseline
(`national,table,wins,exiled`) — recorder-refusal expected,
reported as-is, baseline never re-seeded, never re-seed to dodge it.

## 6. Proof plan (pre- AND post-corpus)

`scripts/test-stayseverity-b.js`: staged encounter-gear fixtures
across severity tiers — speaker light/hurt/heavy, companion
light/hurt/heavy, both in mixed combos (light+hurt, light+heavy,
heavy+light, heavy+heavy, light+light), down, clean — proving
observable lines: light person never called hurt/bleeding, heavy
person always strong wording, named companion truthful, no
numbers/winning/healing claims; `STAYSEVERITY=0` exact old
stayvoice line (same staging, byte-equal), broad `FLEESTAY=1`
exact old single line wounded, `STAYVOICE=0` exact old single
line, `FLEESTAY` unset byte-identity (outcome+log), rotation
across days (same speaker, varying day → >1 shape, trajectory
identical vs opt-out). Analyzer `--selftest` (tier recomputation,
overclaim detection each clause of §5, heavy floor, identity
diff, insufficient). Inherited `test-stayvoice-b.js` re-run
pre/post (its assertions must hold with severity default-on
inside narrow — env pins disclosed if any, assertions never
weakened), plus `test-narrowstay-b.js`/`test-fleestay-b.js` if
time allows, counts reported. Balanced panel (§15) clone builder
on judged seeds, compare `.md` attached. Sense-test: every stay
line read whole with hp context; who stayed, how hurt, whether
the words fit.

Convergence entering: converging — stay decision + wound voice
converged at narrow scope; this arm calibrates the register,
then closes or reverts to opt-in severity.
