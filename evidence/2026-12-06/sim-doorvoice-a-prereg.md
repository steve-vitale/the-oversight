# Door voice by sitter temperament (DOORVOICE) — PREREG (arm sim-doorvoice-a)

Run: fleshout-20261206T0115Z (Loop A), arm 2.
Axis: scale-onramp. Base: master 8f54fbf4d (branch
sim-doorvoice-a in reused tree
~/workspace/worktrees/sim-capfirst-a; trustvoice merged
at base). Voice-only: src/js/table.js gains an
env-gated first-person sitter line when a door is
walked. DOORVOICE default ON, =0 exact old
(PRIZEORDER/TRUSTVOICE pattern). No mechanics, price,
gate, bar, standing, or RNG change. DOORPERSON is NOT
re-priced and stays opt-in; it is pinned ON in both
legs only as substrate (below). File scope:
src/js/table.js + own scripts/evidence/proof. Never
touched: competent.js, hierarchy.js, Loop B surfaces.

## Question / blank
Findings 2026-12-05 (sim-doorperson-a/-2-a): per-door
beats template-identical across seeds (witness/feared
openers + mercy finale verbatim x2-3 sampled); no
villager voice reacts to the door choice; the scholar's
temperament is never voiced at the door — the choice
reads as the player's, and a succession seat-taker's
reason would be inaudible. Does speaking the sitter's
temperament/reason truthfully in first person when a
door is walked — varied by temperament+door — make two
sittings read as two people, at zero outcome delta?

## Canon / code read before prereg
- docs/CANON.md first, then docs/TABLE.md (seven
  paths, earned prereqs, per-path minimum seat,
  light/dark branches earned never menu-chosen, audit
  prices the run aloud, seat-taker voice: a villager
  sitter is named at the sitting), evidence
  sim-doorperson-a.md + sim-doorperson2-a.md (band1 GO
  at bar distinct 3 max 9/15=60%; band2 NO-GO distinct
  2 feared10/beloved5 max 10/15=66.7%; DOORPERSON
  opt-in, do not re-price). No canon doc covers door
  voice / sitter reason lines — stated, not invented;
  design follows TABLE.md path characters + the game's
  temperament assessment register. No meter numbers in
  copy; qualitative, first-person where honest.
- Recon (table.js): door walked in tableStartPath
  (path:* initial pick AND tableDowngradePick, which
  calls tableStartPath; ability grants + openLine +
  ledger-road line fire there). Temperament IS readable
  game-side at that moment: tableSeatTaker() gives the
  sitter (self or chosen villager, locked for the
  sitting), and getPerson(seatTaker.id).personality.
  temperament is the same record doorperson read
  policy-side via getPerson(Game.villagerId) (16
  temperaments: steady, bold, cautious, warm, prickly,
  restless, dry, gentle, intense, withdrawn, anxious,
  sardonic, earnest, fidgety, stoic, mischievous).
  Scope honestly: the line claims ONLY (a) the sitter's
  temperament, (b) the door walked, (c) that door's
  purpose in first person. It never claims the door was
  the sitter's favourite or freely chosen — a
  strictly-highest or downgrade door must still read
  true. Rock-bottom assimilated (tableFail, no
  tableStartPath) is NOT voiced: no door was chosen,
  a reason line there would be dishonest; documented
  residual. Villager reaction line: not built this arm
  (picking a reactor needs an honestly-present villager;
  sitter voice is the blank's core) — residual finding.

## Design (frozen)
- DOORVOICE default ON; DOORVOICE=0 = exact old
  transcript (no line, no other change). Env read at
  call time; browser (no process) = ON.
- Armed, in tableStartPath after path/branch lock,
  before ability grants: one say line
  `◈ THE DOOR — <FirstName>: "<temperament opener> —
  I walk <the door name> <door reason>."` Compositional:
  16 temperament openers (each literally claims its
  temperament, e.g. bold = "Call it bold if you like")
  x 7 door reasons (feared/indispensable/beloved/
  witness/assimilated/defiant/relay, purpose-true for
  any temperament). Deterministic, no RNG, no new
  state. Unknown/missing temperament: door-only
  first-person fallback line with NO temperament claim,
  counted separately (fallback must be 0 for GO).
- Substrate matching doorperson, disclosed: BOTH legs
  DOORCHOICE=1 + DOORPERSON=1 (temperament actually
  varies the door; DOORTIE unset), control
  DOORVOICE=0, armed DOORVOICE unset (default ON).
  Both pin COMPETENT_TALK=1 PARTYSTART=1 TIERSTRIKE=1
  COUNTER_ANSWER=1 COURT_ANSWER=1 COURT_SHAPE=host;
  SITVERB/CORPSEGEAR/GRANTVOICE/BROADCASTGRANT/
  PRIZEORDER/TRUSTVOICE unset default ON (asserted);
  WAITFULL/CAPFIRST/RETEND/RETEND2/FLEESTAY/
  RAISER_SEAT/ANSWERMAIL_DRIVE unset OFF (asserted).
  Competent policy both legs. Horizon 120d death-aware
  win-truncated (doorperson substrate: sittings
  d90-113, table floor d90; unsat at 120 named as
  horizon truncation). NOT fixed-200d.
- Fresh paired band 162101-162116. Freshness verified
  by this worker 2026-12-05 before prereg: whole-token
  grep (git grep -w '16210[1-9]|16211[0-6]') over all
  1,272 evidence/*/sim-*-prereg.md = 0 hits; 162101
  over goal hidden_files/*.md = 0 hits. A named band
  is used even without corpus.
- Pilot §9: first 8 paired (162101-162108). Extend to
  16 iff ALL: 0 instrument errors both legs; armed
  sittings (initial door walked) >=6/8; voice present
  on 100% of armed sittings (count form, e.g. 7/7);
  truthful audit 100% pilot; distinct line shapes
  (temperament+door, name stripped) >=2; identity
  exact on pilot seeds; armed wins = control wins.
  Else stop, judge pilot only (killed-at-pilot, scaled
  bars), still write evidence.
- Instrument: clone-extend doorperson driver/analyzer
  to doorvoice-* names (pg census, record-only wraps,
  say bucket incl. THE DOOR lines); flags asserted per
  leg; refuses overwrite. Per-seed table: temperament/
  name/occupation (ctx doorperson*), chosen door, voice
  line(s), both legs.
- §15 panel: balance-panel.js, competent, seeds judged
  (8 pilot / 16 confirm), 120d, substrate env both
  legs, before DOORVOICE=0 after DOORVOICE unset,
  --intervention-flags DOORVOICE. Attach compare
  .md/.json + panel json.gz under
  evidence/2026-12-06/doorvoice-*; never commit cases/.
  Panel = instrument, bars below = judge.
- Telemetry-check vs scale-wall baseline attempted on
  armed per-seed glob; recorder-corpus refusal expected
  (known); baseline NOT rolled; LOUD lines reported.

## Frozen bars (§14 binding; miss = NO-GO, no re-scoring)
Judged on seeds run (16 if extended, else pilot 8 with
scaled clauses). Count-form bars throughout.
- GATE: control sat >=8/16 (pilot >=4/8) AND 0
  instrument errors both legs AND corpus complete.
  Frozen fallback: if the sitting pool is absent
  (control sat <8/16) the arm is NO-GO substrate —
  no re-band, no horizon change mid-run.
- PRIMARY (voice present, truthful, varied):
  (a) presence: armed voice line on 100% of armed
  initial-door sittings (count form N/N; pilot N/N)
  AND control voice lines = 0 on every seed;
  (b) truthful audit 100%: every armed line's claimed
  temperament == recorded scholar temperament (ctx
  doorpersonTemperament) AND door named == door walked
  (ctx doorpersonChosen / initial path pick); fallback
  (no-claim) lines = 0; downgrade voice lines, if any,
  audited the same way and must also be 100% truthful;
  (c) distinct line shapes >=3 (temperament+door pairs,
  name stripped; pilot >=2) AND distinct full lines
  >=3 (pilot >=2).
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
  full/lesser seats, temperament/door/voice per sitting.
- Sense-test: read EVERY distinct armed line; judge
  truthful / in-voice / varied, villager-as-person;
  quote lines; template residue flagged as findings.
- Classification if primary misses (§14a): sittings
  absent = substrate/pool; temperament unreadable
  (fallback >0) = substrate-missing; lines present but
  untruthful/identical = concept (copy wrong, not
  price); identity breach = build defect, NO-GO.
- Proof scripts/test-sim-doorvoice-a.js BEFORE corpus:
  each temperament class x door fixtures (all 16x7
  shapes truthful: claim matches input, door named),
  DOORVOICE=0 exact old (no line), identity (same
  fixture outcomes armed vs =0 except say), broken
  control (analyzer audit flags a planted untruthful
  line: wrong temperament and wrong door), unknown
  temperament fallback has no claim, non-self sitter
  voiced by sitter temperament. Re-green post-corpus.
