# Villager reaction at door choice (DOORREACT) — PREREG (arm sim-doorreact-a)

Run: fleshout-20261206T0215Z (Loop A), axis scale-onramp.
Base: master d99ce2c4f (branch/worktree sim-doorreact-a;
doorvoice merged at base). Voice-only: src/js/table.js
gains an env-gated villager reaction line when a door is
walked. DOORREACT default ON, =0 exact old
(DOORVOICE/TRUSTVOICE pattern). No mechanics, price,
gate, bar, standing, or RNG change. DOORPERSON is NOT
re-priced and stays opt-in; pinned ON in both legs only
as substrate (below). File scope: src/js/table.js + own
scripts/evidence/proof. Never touched: policies, flip
drivers, competent.js, hierarchy.js, Loop B surfaces.

## Question / blank
0115Z next blank 2 (sim-doorvoice-a evidence): the sitter
now speaks temperament+reason at the door (present
15/15, truthful 15/15, distinct shapes 13), but no
villager reacts — the village that earned the seat is
silent while one of its own walks a door. Does ONE
present living villager reacting aloud — truthfully,
varied by their own temperament + the door walked —
make the sitting read as witnessed by people, at zero
outcome delta?

## Canon / code read before prereg
- docs/CANON.md first, then docs/TABLE.md (seven paths,
  earned prereqs, per-path minimum seat, light/dark
  branches earned never menu-chosen, sanctity of the
  table: the world holds its breath, seat-taker named
  at the sitting), evidence sim-doorvoice-a.md + its
  prereg (driver/analyzer shape cloned). No canon doc
  covers villager reaction voice at door choice —
  stated, not invented; design follows TABLE.md path
  characters + the game's temperament register. No
  meter numbers in copy; qualitative claims only.
- Recon (table.js): door walked in tableStartPath
  (path:* initial pick AND tableDowngradePick, which
  calls tableStartPath; DOORVOICE line fires there
  ~line 1545, before ability grants). Eligible reactor
  = tableSeatTakerOptions' own presence rule in the
  same file: data.villagers, living (!dead), not away
  (state.village.away) — plus not the sitter
  (tableSeatTaker().id) and not the scholar
  (villagerId: the player's voice is never scripted;
  when a villager sits, the scholar does not get a
  canned reaction). Temperament read off the villager
  record itself (personality.temperament, the record
  doorvoice read via getPerson — same object for
  data.villagers; direct read avoids getPerson's
  hydrateSeed fallback, so no state/RNG side effect).
  Claims ONLY: (a) reactor's own temperament, (b)
  sitter's first name (they are present, they heard
  the sitter speak), (c) door walked, (d) reactor's
  own feeling about that door. Never deeds, standing
  numbers, relationships, or that the door was chosen
  well/freely. Rock-bottom assimilated (tableFail, no
  tableStartPath) not reacted to: no door was chosen.
  No eligible villager = honest silence, counted.

## Design (frozen)
- DOORREACT default ON; DOORREACT=0 = exact old
  transcript (no line, no other change). Env read at
  call time; browser (no process) = ON.
- Armed, in tableStartPath immediately after the
  DOORVOICE say, before ability grants: one say line
  `◈ AT THE DOOR — <ReactorFullName>: "<temperament
  opener> — <SitterFirst> walks the <door> door, and
  <door feeling>."` Compositional: 16 temperament
  openers (each literally contains its temperament
  word) x 7 door feelings (feared/indispensable/
  beloved/witness/assimilated/defiant/relay, feeling-
  true for any temperament). Full reactor name in the
  header (audit + personhood; doorvoice used first
  name for the sitter).
- Reactor pick deterministic, no RNG, no new state:
  eligible villagers in data order, preferring those
  with a readable temperament (the voice needs a
  person, not a blank — disclosed bias); index =
  FNV-1a hash of sitterId|pathId|day over that pool.
  If eligible exist but none has a readable
  temperament: door-only feeling fallback line with
  NO temperament claim, counted separately (fallback
  must be 0 for GO). If no eligible: null (silence).
- Substrate matching doorvoice, disclosed: BOTH legs
  DOORCHOICE=1 + DOORPERSON=1 (temperament varies the
  door; DOORTIE unset), DOORVOICE unset default ON
  both legs (sitter speaks; reaction answers), control
  DOORREACT=0, armed DOORREACT unset (default ON).
  Both pin COMPETENT_TALK=1 PARTYSTART=1 TIERSTRIKE=1
  COUNTER_ANSWER=1 COURT_ANSWER=1 COURT_SHAPE=host;
  SITVERB/CORPSEGEAR/GRANTVOICE/BROADCASTGRANT/
  PRIZEORDER/TRUSTVOICE unset default ON (asserted);
  WAITFULL/CAPFIRST/RETEND/RETEND2/FLEESTAY/
  RAISER_SEAT/ANSWERMAIL_DRIVE unset OFF (asserted).
  Competent policy both legs. Horizon 120d death-aware
  win-truncated (doorvoice substrate: sittings
  d90-112, table floor d90; unsat at 120 named as
  horizon truncation). NOT fixed-200d.
- Fresh paired band 163101-163116. Freshness verified
  by this worker 2026-12-06 before prereg: whole-token
  grep (16310[1-9]|16311[0-6]) over all
  evidence/*/sim-*-prereg.md and scripts/*.js = 0 hits;
  163101 over goal hidden_files/*.md = 0 hits. A named
  band is used even without corpus.
- Pilot §9: first 8 paired (163101-163108). Extend to
  16 iff ALL: 0 instrument errors both legs; armed
  sittings (initial door walked) >=6/8; reaction
  present on 100% of armed eligible sittings (count
  form, e.g. 7/7); truthful audit 100% pilot;
  fallback 0; distinct line shapes (reactor
  temperament+door, names stripped) >=2; identity
  exact on pilot seeds; armed wins = control wins;
  control reaction lines 0. Else stop, judge pilot
  only (killed-at-pilot, scaled bars), still write
  evidence.
- Instrument: clone-extend doorvoice driver/analyzer
  to doorreact-* names (pg census, record-only wraps,
  say bucket incl. AT THE DOOR lines); PLUS a
  record-only tableStartPath wrap snapshotting, BEFORE
  each door walk: door, day, sitter id/name, scholar
  id, eligible pool (id/name/temperament) by the
  frozen eligibility rule re-derived driver-side —
  the audit's ground truth, independent of the game
  function. Flags asserted per leg; refuses overwrite.
- §15 panel: balance-panel.js, competent, seeds judged
  (8 pilot / 16 confirm), 120d, substrate env both
  legs, before DOORREACT=0 after DOORREACT unset,
  --intervention-flags DOORREACT. Attach compare
  .md/.json + panel json.gz under
  evidence/2026-12-06/doorreact-*; never commit cases/.
  Panel = instrument, bars below = judge.
- Telemetry-check vs scale-wall baseline attempted on
  armed per-seed glob; recorder-corpus refusal expected
  (known); baseline NOT rolled; LOUD lines reported.

## Frozen bars (§14 binding; miss = NO-GO, no re-scoring)
Judged on seeds run (16 if extended, else pilot 8 with
scaled clauses). Count-form bars throughout.
- GATE: control sat >=8/16 (pilot >=4/8) AND 0
  instrument errors both legs AND corpus complete AND
  armed eligible sittings >=8/16 (pilot >=4/8; reactor
  pool actually present). Frozen fallback: pool/sitting
  absence = NO-GO substrate — no re-band, no horizon
  change mid-run.
- PRIMARY (reaction present, truthful, varied):
  (a) presence: armed reaction line on 100% of armed
  eligible initial-door sittings (count form N/N;
  pilot N/N), silence ONLY where eligible pool = 0
  (silence count reported), AND control reaction
  lines = 0 on every seed;
  (b) truthful audit 100%: every armed line's reactor
  is in that door-walk's eligible snapshot (living,
  present, not sitter, not scholar), claimed
  temperament == reactor's recorded temperament,
  sitter first name == recorded sitter, door named ==
  door walked; fallback (no-claim) lines = 0;
  downgrade reaction lines, if any, audited the same
  way against their own snapshot, also 100%;
  (c) distinct line shapes >=3 (reactor temperament+
  door pairs, names stripped; pilot >=2) AND distinct
  full lines >=3 (pilot >=2).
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
  full/lesser seats, reactor/temperament/door/line
  per sitting, silence count.
- Sense-test: read EVERY distinct armed line; judge
  truthful / in-voice / varied, villager-as-person;
  quote lines; template residue flagged as findings.
- Classification if primary misses (§14a): sittings/
  pool absent = substrate/pool; temperament unreadable
  (fallback >0) = substrate-missing; lines present but
  untruthful/identical = concept (copy wrong, not
  price); identity breach = build defect, NO-GO.
- Proof scripts/test-sim-doorreact-a.js BEFORE corpus:
  each door reaction truthful (fixtures: reactor pool
  staged per temperament x door, claim matches input,
  door + sitter named), sitter excluded, scholar
  excluded, dead excluded, away excluded, no-eligible
  silence (null), DOORREACT=0 exact old (no line),
  identity (same fixture outcomes armed vs =0 except
  say; DOORVOICE line unchanged), broken control
  (analyzer audit flags planted untruthful lines:
  wrong temperament, wrong door, reactor not in
  eligible snapshot / sitter as reactor), unknown-
  temperament fallback has no claim, non-self sitter
  reacted to by another villager. Re-green post-corpus.
