# sim-stayvoice-b — prereg (wound-aware narrow-stay voice, tracker blank 2)

Run `fleshout-loop-b-20261205T1630Z`, Loop B, axis winnability-chain,
arm 2 (sim-stayvoice-b). Base master `52bcbf5e0` (sim-corpseflip-b
merged GO, CORPSEGEAR default ON). Branch `sim-stayvoice-b` in
worktree `~/workspace/worktrees/sim-fleestay-b`, clean at start on
`sim-corpseflip-b` at master, new branch from current HEAD, no
rebase mid-arm. Canon read first (`docs/CANON.md`), then
`sim-narrowstay-b.md` + prereg, `sim-fliprejudge-b.md` (stay-line
sense), `sim-corpseflip-b.md` (just merged, base),
`docs/MEASUREMENT.md` §§9–15. **No canon doc covers the flee
stay-decision voice** (`docs/PARTY.md`/`docs/CONVERSATIONS.md`
nearest); this arm invents no canon.

## 1. Blank

The narrow stay (`FLEESTAY=narrow`, leader margin ≥2.0, expedition
wave-4+, geared party) speaks exactly one line regardless of party
wounds — verified in `src/js/fieldFights.js` morale site:
`X looks at <monster phrase>, at the gear in their hands, and shakes
their head. "No. We are winning this. We stay." (Stay decision)`,
voiced once per fight by the lead. Narrowstay sense-test named the
wrinkle (Devon staying at leadHp 5 sounding braver than a 5-HP
leader should); fliprejudge stay lines repeat the same shape.
A villager staying beside a bleeding companion while claiming clean
winning reads robotic/false. Fill: when the staying party carries
wounds, the line acknowledges the wound truthfully; unwounded stays
keep the clean-winning register, rotated so repeats don't robotize
(corpse-take rotation precedent, hash-picked here — see §2).

## 2. Build (frozen shape)

Voice-only change at the existing FLEESTAY voice site in
`src/js/fieldFights.js`. No decision, margin, counter, or trajectory
change; no RNG drawn; no state writes beyond the existing
`rec.log` line and record-only counters (below).

- **Gate:** `STAYVOICE` default ON **inside `FLEESTAY=narrow`
  only**. `STAYVOICE=0` restores the exact current single line.
  Any other `STAYVOICE` value (unset/`1`/browser) = on, but it can
  only act when narrow fires, so the default game (`FLEESTAY`
  unset, stay never fires) is byte-identical. `FLEESTAY` default
  OFF unchanged. **Broad `FLEESTAY=1` does NOT get the voice**
  (frozen choice): broad is a refused scope (fleestay/fleestay2
  NO-GOs), and polishing a refused scope's voice would blur which
  stay decision is being priced; broad keeps the exact current
  line, proof-pinned wounded and unwounded. If broad is ever
  re-priced, voice scope is that prereg's call.
- **Wound definition (real state at fire moment, nothing invented):**
  at the voiced fire, party members honestly readable at the site
  are the lead (`vHp`/`vHpMax`/`vHpStart`, name `vName`, id `vid`)
  and joined allies (`allyHp`/`allyMax`/`allyEntryHp` + ally2/ally3
  slots, names/ids). A member is **wounded** if joined/in-fight and
  current HP < max HP (carries damage, whether taken this fight or
  carried in — ally max is `max(100, entry)`, lead max 100+, so
  below-max is a real wound, not a scratch invented by the line);
  **down** if joined and HP ≤ 0. Kinds: `down` (a companion down —
  named, takes precedence), `both` (speaker + companion wounded),
  `companion` (companion wounded, named — most-wounded by HP/max
  ratio, tie = slot order), `speaker` (only speaker wounded),
  `clean` (nobody wounded). Lines name the wounded companion when
  companion/both/down, own wound when speaker/both; no stats or
  numbers, no claim of healing, no "winning" claim on any
  wound-kind line. Clean lines keep the clean-winning register,
  original line retained as one shape.
- **Shape rotation:** deterministic hash of stable ids/day
  (speaker id + scholar day + monster id + kind + temperament
  string), NO `Math.random` consumption change, no state write.
  Honest limit stated: hash rotation varies shape per
  speaker/day/fight but cannot guarantee never-repeat for a
  same-speaker consecutive pair (that would need a state write,
  refused here); corpus repetition is named under SENSE, and the
  proof pins rotation across days/fights + shape distribution.
- **Recording (instrument, both legs):** `rec.fleeStay.voice` at the
  voiced fire: speaker id/name, day, round, kind, shape index,
  line, and every in-fight member's id/name/role/HP/max/entry/
  wounded/down — enough for the analyzer to join fire record to
  line and prove truthfulness. Recorded identically in both legs
  (before leg records wound state + old line), record-only, no
  engine code reads it back. Driver copies it into
  `allFights`/`w4dmgFights` rows beside `stayLines`.

Instruments clone-adapted from corpseflip/narrowstay, old ones
unbroken: `scripts/stayvoice-field-driver-b.js` (arm
`stayvoice-b`, prefix `stayvoice-b-`),
`scripts/analyze-stayvoice-b.js` (+`--selftest`),
`scripts/build-stayvoice-b-panels.js`, proof
`scripts/test-stayvoice-b.js`. Driver refusals exact: substrate
pins both legs (§3); `FLEESTAY=narrow` exact BOTH legs;
before `STAYVOICE=0` exact, after `STAYVOICE` UNSET (unset is the
treatment, env label null); `CORPSEGEAR` unset both legs (default
ON now — corpseflip); `GRANTVOICE`/`GEARVOICE`/`SITVERB`/
`COURT_ANSWER` unset both legs (default ON); `COUNTER_ANSWER`
unset (recorded); `LEADSHIELD=0` explicit;
REALARMOR/FLEEGUARD/HYPOFLOOR/PINQUAD/ALLYSLOT3/DMGPIN/
FLEEREPAIR3/DOORFLEE2/FIELDCAPDMG/RAGEFREE/FREESTRIKE/
CHAMPRESTRAINT off/unset as corpseflip.

## 3. Design + sizing + substrate pins

- **Pilot: 8 paired seeds 124201–124208. Confirm: fresh 8 paired
  124209–124216, only on pilot GO. Judged pooled pilot+confirm
  (16 paired)** — frozen here; confirm-only reported beside,
  never judged instead.
- **Freshness:** 124201–124216 grepped 2026-12-05 by this worker:
  0 hits for `\b1242(0[1-9]|1[0-6])\b` over all
  `evidence/*/sim-*-prereg.md`, goal `hidden_files/`
  convergence-tracker + sim-findings, and no `perseed-*1242*`
  dirs under `evidence/`. Naming 124201–124216 here reserves the
  band, including if confirm never runs.
- Legs paired, identical seeds, competent verbatim (single-policy
  disclosed), **120d death-aware horizon** (§10), **win-truncated
  stated** (fliprejudge §3 substrate: games end ~d90 by win under
  SITVERB+COURT_ANSWER default ON; 120d keeps a tail past the win
  point; exposure ends at win/loss in both legs alike).
- Substrate pins identical both legs, exactly fliprejudge §3:
  `VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1
  SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1 TIERSTRIKE=1 PARTYSTART=1
  GEARACCESS=1 HOLDERLAUNCH=1 LEADSHIELD=0`, plus
  SITVERB/COURT_ANSWER/GEARVOICE/GRANTVOICE unset (default ON both
  legs), CORPSEGEAR unset (default ON both legs), COUNTER_ANSWER
  unset (recorded), off/unset list in §2, `FLEESTAY=narrow` both
  legs. **Sole variable: `STAYVOICE=0` before vs unset after.**
- Encounter-gear staging for proofs (Steve 2026-11-13): geared
  party fixtures (tier>1 in party, party ≥2, hatchet+hide lead),
  never fresh un-geared solo.

## 4. Primary definition

**Primary metric: wound-aware stay lines actually spoken truthfully
in the wild** — voiced narrow fires whose recorded party carries
wounds (wound-stay opportunities) and whose after-leg line is the
wound-aware shape for that kind, joined fire-record → line by the
analyzer. Voice-only identity is co-primary: a voice that moves
the trajectory is a failed voice, however good it sounds.
Scale-wall numbers reported both legs every stage (national /
table / wins, wave-4/5 unlocks, median survival, lost, max
standing); they are guardrail/identity evidence here, not a
trajectory claim — identity requires them byte-identical.

## 5. Frozen bars (§14 — a miss is NO-GO, no re-scoring)

Pilot 124201–124208, judged before confirm spend. Voiced fires =
rows with a stay line (fires counter counts checks; voice is once
per fight — both reported, bars on voiced rows unless stated):

- **INSUFFICIENT-DATA (pilot):** narrow voiced fires < 3 OR
  wound-stay opportunities (voiced fires with wounded party,
  either leg — identical by identity) = 0 ⇒ pool never staged;
  verdict INSUFFICIENT-DATA, no confirm, denominators are the
  priced result.
- **P-MECH:** after-leg wound-aware lines ≥ 3 on ≥ 2 seeds; EVERY
  wound-stay voiced fire after leg is wound-aware (kind matches
  recorded wound state; named companion was actually wounded/down
  at fire; speaker-kind only when speaker wounded); 0 false wound
  claims (wound line on a clean party, or naming an unwounded
  person); 0 clean-winning claims on wound-stays after leg (no
  "winning" in a wound-kind line); before-leg wound-aware lines
  = 0 and before lines are the exact old single shape.
- **P-IDENTITY:** legs byte-identical except stay voice: per seed,
  fires/kills/deaths/wins/standing/wave reach/lost/median inputs
  and every corpus field identical after removing only
  `stayLines`, `fleeStay.voice.line/kind/shape` (wound-state
  recording itself must match exactly); `sayDiff` (changed stay
  lines) = wound-aware + rotated-clean line count exactly, no
  other line differs anywhere in the corpus say/log capture.
- **P-GATE:** out-of-scope fires = 0 both legs (wave<4,
  non-expedition wave-4+); narrowChecks ≥ fires ≤ eligibleChecks
  after leg (and before, same counters).
- **P-SENSE:** verbatim lines read as people staying beside hurt
  companions (wound named truthfully, register human, no numbers,
  no healing claim); repetition named honestly. Failure = NO-GO
  even if numbers pass.

Pilot fail → killed-at-pilot / insufficient, confirm unrun.
Pilot pass → confirm, judged pooled (16):

- **INSUFFICIENT (pooled):** voiced fires < 5 or wound-stay
  opportunities = 0 ⇒ INSUFFICIENT-DATA, never GO.
- **MECH:** wound-aware lines ≥ 6 pooled on ≥ 2 seeds; every
  wound-stay voiced fire wound-aware; 0 false wound claims;
  0 clean-winning claims on wound-stays; before wound-aware = 0.
- **IDENTITY:** as P-IDENTITY pooled (wall byte-identical both
  legs: national/table/wins, wave4/5, median, lost, max standing).
- **GATE:** as P-GATE pooled.
- **PANEL:** balanced panel (§15) pooled attached; expect
  zero-delta rows (voice-only); `review_required` screen is
  acceptable and named, a nonzero trajectory delta is an identity
  investigation, not a re-score.
- **SENSE:** as P-SENSE over pooled lines.
- **Validity:** exact seed sets, env labels exact
  (`fleestayEnv='narrow'` both legs, before `stayvoiceEnv='0'`,
  after null, corpsegear/grantvoice/gearvoice/sitverb/
  court-answer null both legs, GEARACCESS/HOLDERLAUNCH pair 1/1,
  leadshield `0`), arm `stayvoice-b` exact, 0 instrument errors,
  `allFights` every file, expW4 fires `allFights` = `w4dmgFights`
  sum, eligible outcomes sum to eligibleRows, every voiced fire
  carries a `voice` record with member wound state. Validity
  failure = INVALID, never a quiet NO-GO.

**Enablement rule (frozen):** GO pooled ⇒ `STAYVOICE`
default-on-inside-narrow stands as built. NO-GO / INSUFFICIENT /
killed-at-pilot ⇒ revert to `STAYVOICE` opt-in (`=1` only) in a
follow-up commit on this branch, evidence lands either way.
`FLEESTAY` default OFF and broad scope untouched either way.
Kill taxonomy (§14a) classified in evidence on any kill.
Telemetry vs scale-wall baseline (`national,table,wins,exiled`) —
recorder-refusal expected, reported as-is, baseline never
re-seeded, never re-seed to dodge it.

## 6. Proof plan (pre- AND post-corpus)

`scripts/test-stayvoice-b.js`: staged encounter-gear fixtures —
wounded-companion stay names them (wound-aware, no numbers, no
winning claim), speaker-wounded line, both-wounded, down-companion
(if stageable, else pin kind selection), unwounded keeps
clean-winning register incl. original shape reachable,
`STAYVOICE=0` exact old line wounded + unwounded, broad
`FLEESTAY=1` exact old line wounded, `FLEESTAY` unset
byte-identity (outcome+log), rotation across days/fights (same
speaker, varying day/monster → >1 shape, no RNG consumption:
identical outcome+non-voice log vs `STAYVOICE=0`), voice record
truthfulness fields. Analyzer `--selftest` (truthful join,
false-claim detection, identity diff, each bar pass/fail,
insufficient). Inherited `test-narrowstay-b.js`,
`test-fleestay-b.js`, `test-corpseflip-b.js` pre/post; env pins
disclosed if any, assertions never weakened. Balanced panel (§15)
clone builder on judged seeds, compare `.md` attached.
Sense-test: every stay line read whole; who stayed, who was hurt,
why it reads true or false.

Convergence entering: converging — stay decision converged at
narrow scope (narrowstay GO, flip refused twice); this arm fills
the voice blank inside the opt-in, then closes or reverts to
opt-in voice.
