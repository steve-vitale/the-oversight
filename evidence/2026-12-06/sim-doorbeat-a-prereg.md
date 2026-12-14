# Per-door beat voice by sitter temperament (DOORBEAT) — PREREG (arm sim-doorbeat-a)

Run: fleshout-20261206T0315Z (Loop A), axis scale-onramp.
Base: master 1654de3fd (branch sim-doorbeat-a in reused
tree ~/workspace/worktrees/sim-trustremind-a; doorvoice +
doorreact merged at base). Voice-only: src/js/table.js
gains an env-gated first-person sitter line at each beat
of the door being walked. DOORBEAT default ON, =0 exact
old (DOORVOICE/DOORREACT pattern). No mechanics, price,
gate, bar, standing, meter, choice, or RNG change.
DOORPERSON is NOT re-priced and stays opt-in; pinned ON
in both legs only as substrate (below). File scope:
src/js/table.js + own scripts/evidence/proof. Never
touched: policies, flip drivers, competent.js,
hierarchy.js, Loop B surfaces, table-<door>.js beat copy.

## Question / blank
Doorvoice + doorreact residuals (both GO 2026-12-06):
the sitter speaks at the door and one present villager
answers, but "per-door beats after the opener still
template-identical" — beat prompts/choice says are the
same words for every sitter on that door, so beats 1..n
read as the System's script, not a person walking them.
Does the sitter speaking in their own temperament at
each beat — varied by temperament + door + beat
position, truthful claims only — make two sittings'
beats read as two people, at zero outcome delta?

## Canon / code read before prereg
- docs/CANON.md first, then docs/TABLE.md (seven paths,
  earned prereqs, multi-beat played challenge per path,
  light/dark earned, failure downgrades never wipes,
  seat-taker named at the sitting), docs/MEASUREMENT.md
  §§9-12,14-15, evidence sim-doorvoice-a.md +
  sim-doorreact-a.md + preregs (substrate + instrument
  shape cloned). No canon doc covers beat voice / sitter
  speech during beats — stated, not invented; design
  follows TABLE.md path characters + the game's
  temperament register. No meter numbers in copy;
  qualitative, first-person where honest.
- Recon (table.js): beats render in tableRunBeat
  (T.path/T.beat, def.beats[T.beat], prompt modal);
  tableChoose advances T.beat (or eff.goto — beloved
  callback revisits a beat) then tableRunBeat;
  tableStartPath ends in tableRunBeat (beat 0) except
  dark-conscription early return, whose answer renders
  beat 0 via chooseTableOption. Beat totals probed
  pre-prereg (staged first-choice walks, seed 777003):
  feared/indispensable/beloved/witness/assimilated 3
  beats, defiant/relay 4. Temperament readable as in
  doorvoice: tableSeatTaker() + getPerson(id).
  personality.temperament (16 temperaments). Scope
  honestly: the line claims ONLY (a) sitter temperament,
  (b) door being walked, (c) beat position class
  (first/middle/last/only, from T.beat vs beats total),
  (d) sitter first name. Never the choice about to be
  made, never deeds/meters/standing, never that the
  door was favourite/freely chosen — a downgrade walk's
  beats must still read true. Rock-bottom assimilated
  (tableFail direct, no tableStartPath) still renders
  beats via tableRunBeat with T.path='assimilated':
  those beats DO get the line (a beat is being walked;
  position/door/temperament claims stay true) and are
  audited as their own walk. Finals/openLine/choice-say
  templates: unchanged, documented residual.

## Design (frozen)
- DOORBEAT default ON; DOORBEAT=0 = exact old transcript
  (no line, no other change). Env read at call time;
  browser (no process) = ON. NO-GO at pilot flips the
  default to opt-in (DOORBEAT=1 only) per brief; no
  confirm spend.
- Armed, in tableRunBeat after the beat-exists check,
  before the prompt renders: one say line
  `◈ THE BEAT — <First>: "<temperament clause> — the
  <door> door <door clause>, <position clause>."`
  Compositional: 16 temperaments x 2 phrasings (each
  literally claims its temperament word, beat-flavoured,
  distinct from doorvoice openers) x 7 door clauses
  (purpose/feeling-true for any temperament, no
  temperament or position words) x position clauses
  (first/middle/last/only, 2 phrasings each, literally
  containing their position word). Variant pick =
  FNV-1a hash of sitterId|door|beat|day (deterministic,
  no Math.random, no game state). Unknown/missing
  temperament: door+position fallback line with NO
  temperament claim, counted separately (fallback must
  be 0 for GO). Unknown door: null (honest silence).
- Dedupe: a beat re-rendered within the same walk
  (beloved callback goto, modal re-render) does not
  re-speak — transient voice bookkeeping only
  (this._doorBeatVoiced, keyed sitter|door|beat|day;
  not saved, no outcome effect; reload mid-sitting may
  re-voice once, documented). Eligible beat = first
  render of a beat index within a door walk.
- Substrate matching doorreact, disclosed: BOTH legs
  DOORCHOICE=1 + DOORPERSON=1 (temperament varies the
  door; DOORTIE unset), DOORVOICE + DOORREACT unset
  default ON both legs (sitter speaks, villager
  answers, beats follow), control DOORBEAT=0, armed
  DOORBEAT unset (default ON). Both pin
  COMPETENT_TALK=1 PARTYSTART=1 TIERSTRIKE=1
  COUNTER_ANSWER=1 COURT_ANSWER=1 COURT_SHAPE=host;
  SITVERB/CORPSEGEAR/GRANTVOICE/BROADCASTGRANT/
  PRIZEORDER/TRUSTVOICE unset default ON (asserted);
  WAITFULL/CAPFIRST/RETEND/RETEND2/FLEESTAY/
  RAISER_SEAT/ANSWERMAIL_DRIVE unset OFF (asserted).
  Competent policy both legs. Horizon 120d death-aware
  win-truncated (doorreact substrate: sittings
  d90-104, table floor d90; unsat at 120 named as
  horizon truncation). NOT fixed-200d.
- Fresh paired band 167101-167116. (Brief suggested
  166101-166116; 166101-166108 already named in
  sim-pointertruth-b-prereg.md — rejected.) Freshness
  verified by this worker 2026-12-06 before prereg:
  whole-token grep (16710[1-9]|16711[0-6]) over all
  evidence/*/sim-*-prereg.md = 0 hits, scripts/*.js =
  0 hits, goal hidden_files/*.md = 0 hits. A named band
  is used even without corpus.
- Pilot §9: first 8 paired (167101-167108). Extend to
  16 iff ALL: 0 instrument errors both legs; armed
  sittings (initial door walked) >=6/8; beat line on
  100% of armed eligible beats (count form, e.g. 21/21);
  truthful audit 100% pilot; fallback 0; distinct line
  shapes (temperament+door+position, name stripped)
  >=3; identity exact on pilot seeds; armed wins =
  control wins; control beat lines 0. Else stop, judge
  pilot only (killed-at-pilot, scaled bars), flip
  default opt-in, still write evidence.
- Instrument: clone-extend doorreact driver/analyzer
  to doorbeat-* names (pg census, record-only wraps,
  say bucket incl. THE BEAT lines); PLUS record-only
  snapshots: tableStartPath (door/day/sitter id+name/
  scholar id/sitter temperament driver-side) and
  tableRunBeat BEFORE each render (door T.path, beat
  T.beat, day) — audit ground truth independent of the
  game function. Position class audited against frozen
  per-door beat totals above (proof re-verifies totals
  by staged walks). Flags asserted per leg; refuses
  overwrite.
- §15 panel: balance-panel.js, competent, seeds judged
  (8 pilot / 16 confirm), 120d, substrate env both
  legs, before DOORBEAT=0 after DOORBEAT unset,
  --intervention-flags DOORBEAT. Attach compare
  .md/.json + panel json.gz under
  evidence/2026-12-06/doorbeat-*; never commit cases/.
  Panel = instrument, bars below = judge.
- Telemetry-check vs scale-wall baseline attempted on
  armed per-seed glob; recorder-corpus refusal expected
  (known); baseline NOT rolled; LOUD lines reported.

## Frozen bars (§14 binding; miss = NO-GO, no re-scoring)
Judged on seeds run (16 if extended, else pilot 8 with
scaled clauses). Count-form bars throughout.
- GATE: control sat >=8/16 (pilot >=4/8) AND 0
  instrument errors both legs AND corpus complete AND
  armed eligible beats >=24/16-seeds (pilot >=12;
  ~3 beats x sittings actually present). Frozen
  fallback: sitting/beat pool absence = NO-GO
  substrate — no re-band, no horizon change mid-run.
- PRIMARY (beat voice present, truthful, varied):
  (a) presence: armed beat line on 100% of armed
  eligible beats (first render per beat index per
  walk; count form N/N), extra lines = 0, AND control
  beat lines = 0 on every seed;
  (b) truthful audit 100%: every armed line's claimed
  temperament == recorded sitter temperament, door
  named == door walked, position word == position
  class of that beat render, sitter first name ==
  recorded sitter; fallback (no-claim) lines = 0;
  downgrade/rock-bottom walk lines, if any, audited
  the same way against their own walk, also 100%;
  (c) distinct line shapes >=6 (temperament+door+
  position triples, name stripped; pilot >=3) AND
  distinct full lines >=6 (pilot >=3). (Floor raised
  vs doorvoice's 3: ~3 beats/sitting triples the line
  pool; shape must clear more than one sitting's worth.)
- IDENTITY guardrail (voice-only law): per-seed
  outcomes identical except say lines — won, sat,
  initial door, gameDays, villageLost, maxWave,
  national-ever, seat type, deaths/vp/starvation
  counts exact-equal on every seed (16/16, pilot 8/8).
  Any delta = identity breach = NO-GO loudly, even if
  primary hits. Pooled guardrails follow from identity
  and are reported (starvation/vp/lost deltas must be 0).
- Wall numbers every leg regardless: national/table/
  wins + door distribution, wave4/5, median survival
  (gameDays), villages lost, vp deaths, starvation,
  full/lesser seats, temperament/door/beat/line per
  sitting.
- Sense-test: read EVERY distinct armed line; judge
  truthful / in-voice / varied, person-at-a-door;
  quote lines; template residue flagged as findings.
- Classification if primary misses (§14a): sittings/
  beats absent = substrate/pool; temperament unreadable
  (fallback >0) = substrate-missing; lines present but
  untruthful/identical = concept (copy wrong, not
  price); identity breach = build defect, NO-GO.
- Proof scripts/test-sim-doorbeat-a.js BEFORE corpus:
  all 16 temperaments x 7 doors x position classes
  staged truthful (claim matches input, door named,
  position word true, no digits), beat totals per door
  re-verified by staged walks, DOORBEAT=0 exact old
  (no line), dedupe (re-render same beat silent, next
  beat speaks), identity (same fixture walk armed vs
  =0 differs only by THE BEAT says; DOORVOICE/DOORREACT
  lines unchanged), broken control (analyzer audit
  flags planted untruthful lines: wrong temperament,
  wrong door, wrong position, wrong sitter), unknown-
  temperament fallback has no claim, non-self sitter
  voiced by sitter temperament. Re-green post-corpus.
