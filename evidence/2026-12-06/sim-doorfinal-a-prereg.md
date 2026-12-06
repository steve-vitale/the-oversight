# Door finals/openLine/choice-say voice by sitter temperament (DOORFINAL) — PREREG (arm sim-doorfinal-a)

Run: fleshout-20261206T0415Z (Loop A), axis scale-onramp.
Base: 3b5ebdb8a (branch sim-doorfinal-a, tree
~/workspace/worktrees/sim-doorfinal-a; doorvoice +
doorreact + doorbeat merged at base). Voice-only:
src/js/table.js gains env-gated first-person sitter
lines on the three remaining template surfaces of a
sitting — the door's opening line (openLine), each
beat choice (choice-say), and the finale prompt
(tableFinals). DOORFINAL default ON, =0 exact old
(DOORVOICE/DOORREACT/DOORBEAT pattern). No mechanics,
price, gate, bar, standing, meter, choice, branch,
outcome, or RNG change. DOORPERSON is NOT re-priced
and stays opt-in; pinned ON in both legs only as
substrate (below). File scope: src/js/table.js + own
scripts/evidence/proof. Never touched: policies, flip
drivers, competent.js, hierarchy.js, contests/harness
(Loop B arenafall live), table-<door>.js copy — the
templates themselves are not rewritten; the sitter
answers them in their own temperament, as DOORVOICE/
DOORBEAT answered theirs.

## Question / blank
Doorbeat residual (GO 2026-12-06): the sitter speaks
in temperament at the door (DOORVOICE), a villager
answers (DOORREACT), and the sitter speaks at every
beat (DOORBEAT) — but "finals/openLine/choice-say
templates unchanged": the opening line, the words
after each choice, and the finale prompt are still
per-door template-identical for every sitter, so a
sitting reads as one person framed by three templates.
Does the sitter answering those three surfaces in
their own temperament — varied by temperament + door
+ surface (+ beat position on choices), truthful
claims only — make a sitting read end-to-end as one
person, at zero outcome delta?

## Canon / code read before prereg
- docs/CANON.md first, then docs/TABLE.md (seven
  paths, multi-beat played challenge, final live
  choice, failure downgrades never wipes, seat-taker
  named at the sitting), docs/MEASUREMENT.md
  §§9-12,14-15, evidence sim-doorbeat-a.md + prereg
  and sim-doorvoice-a.md (substrate + instrument shape
  cloned). No canon doc covers door voice / sitter
  speech at the table — stated, not invented; design
  follows TABLE.md path characters + the game's
  temperament register, in the established
  DOORVOICE/DOORREACT/DOORBEAT pattern. No meter
  numbers in copy; qualitative, first-person.
- Recon (table.js): openLine renders in tableStartPath
  (`◈ <NAME> — <openLine>`, after grants/live-wrap,
  before branch-notes and any dark-conscription early
  return) and in tableFail's rock-bottom branch
  (assimilated openLine, no tableStartPath). Choice-say
  renders in tableChoose after the fail check
  (eff.fail returns via tableFail BEFORE the say, so a
  failed choice never speaks its success) and before
  trial/goto/advance. Finale renders in tableFinals
  ("the last choice is yours, and it's live") before
  the finals prompt; tableResolveFinal's outcome
  template is NOT in scope (documented residual).
  Temperament readable as in doorvoice/doorbeat:
  tableSeatTaker() + getPerson(id).personality.
  temperament (16 temperaments). Beat totals frozen
  from doorbeat (feared/indispensable/beloved/witness/
  assimilated 3, defiant/relay 4; proof re-verifies).
  Scope honestly: each line claims ONLY (a) sitter
  temperament, (b) door being walked, (c) the surface
  moment (opening heard / choice made / finale live),
  (d) on choices, beat position class
  (first/middle/last/only), (e) sitter first name.
  Never the choice's content or label, never deeds/
  meters/standing/branch/outcome, never that the door
  was favourite/freely chosen — downgrade and
  rock-bottom walks must still read true. Rock-bottom
  assimilated DOES get the opening line (the opening
  was heard; temperament+door claims stay true — unlike
  DOORVOICE's reason, which would be dishonest there)
  and is audited as its own walk. A choice with no
  choice.say still gets the choice line: the surface
  is the choice moment, not the template's presence.

## Design (frozen)
- DOORFINAL default ON; DOORFINAL=0 = exact old
  transcript (no lines, no other change). Env read at
  call time; browser (no process) = ON. NO-GO at pilot
  flips the default to opt-in (DOORFINAL=1 only) per
  brief; no confirm spend.
- Armed: tableDoorFinalLine(surface, pathId, beat,
  beatsTotal), surface in {open, choice, final}, one
  say line per eligible surface event:
  `◈ THE OPENING — <First>: "<temperament clause> —
  <door+surface clause>."` (likewise THE CHOICE /
  THE FINALE). Compositional: 16 temperaments x 2
  phrasings (each literally claims its temperament
  word, distinct from doorvoice/doorreact/doorbeat
  clauses) x 3 surfaces x 7 door clauses (surface word
  + door named, purpose/feeling-true for any
  temperament, no temperament/position words); choice
  lines add a position clause (first/middle/last/only,
  2 phrasings each, literally containing their position
  word). Variant pick = FNV-1a hash of
  sitterId|surface|door|beat|day, variant/position bits
  taken from high hash bits (doorbeat residual: low-bit
  pick alternated phrasing by beat parity) —
  deterministic, no Math.random, no game state.
  Unknown/missing temperament: door+surface fallback
  line with NO temperament claim, counted separately
  (fallback must be 0 for GO). Unknown door/surface or
  out-of-range choice beat: null (honest silence).
- Insertion points (voice only, after the template
  renders): open — tableStartPath after the openLine
  say, and tableFail rock-bottom after the assimilated
  openLine say; choice — tableChoose after choice.say
  lines, before trial/goto/advance (failed choices
  return earlier and stay silent); final — tableFinals
  after the "last choice" say, before the prompt.
- Dedupe: transient voice bookkeeping only
  (this._doorFinalVoiced, not saved, no outcome
  effect; reload mid-sitting may re-voice once,
  documented). Keys: open/final =
  surface|sitter|door|day|weakened (a downgrade
  re-walk at higher weakened speaks again; a re-render
  of the same walk does not); choice =
  choice|sitter|door|beat|choiceId|day (beloved
  callback revisiting a beat and choosing differently
  speaks again; the same choice re-made same day is
  the re-render class and stays silent). Eligible
  event = first render per dedupe key.
- Substrate matching doorbeat, disclosed: BOTH legs
  DOORCHOICE=1 + DOORPERSON=1 (temperament varies the
  door; DOORTIE unset), DOORVOICE + DOORREACT +
  DOORBEAT unset default ON both legs (sitter speaks,
  villager answers, beats speak, surfaces answer),
  control DOORFINAL=0, armed DOORFINAL unset (default
  ON). Both pin COMPETENT_TALK=1 PARTYSTART=1
  TIERSTRIKE=1 COUNTER_ANSWER=1 COURT_ANSWER=1
  COURT_SHAPE=host; SITVERB/CORPSEGEAR/GRANTVOICE/
  BROADCASTGRANT/PRIZEORDER/TRUSTVOICE unset default
  ON (asserted); WAITFULL/CAPFIRST/RETEND/RETEND2/
  FLEESTAY/RAISER_SEAT/ANSWERMAIL_DRIVE unset OFF
  (asserted). Competent policy both legs. Horizon
  120d death-aware win-truncated (doorbeat substrate:
  sittings d90-100, table floor d90; unsat at 120
  named as horizon truncation). NOT fixed-200d.
- Fresh paired band 170101-170116 (brief band).
  Freshness verified by this worker 2026-12-06 before
  prereg: whole-token grep (17010[1-9]|17011[0-6])
  over all evidence/*/sim-*-prereg.md = 0 hits,
  scripts/*.js = 0 hits, goal hidden_files/*.md = 0
  hits. (Substring hits inside 1170103 etc. are not
  this band.) A named band is used even without corpus.
- Pilot §9: first 8 paired (170101-170108). Extend to
  16 iff ALL: 0 instrument errors both legs; armed
  sittings (initial door walked) >=6/8; new-voice line
  on 100% of armed eligible events on EACH surface
  (count form); truthful audit 100% pilot; fallback 0;
  distinct line shapes (surface+temperament+door,
  +position on choices; name stripped) >=6; identity
  exact on pilot seeds; armed wins = control wins;
  control DOORFINAL lines 0. Else stop, judge pilot
  only (killed-at-pilot, scaled bars), flip default
  opt-in, still write evidence.
- Instrument: clone-extend doorbeat driver/analyzer
  to doorfinal-* names (pg census, record-only wraps,
  say bucket incl. THE OPENING/THE CHOICE/THE FINALE
  lines); PLUS record-only snapshots, audit ground
  truth independent of the game function: tableStartPath
  BEFORE each door walk (door/day/sitter id+name/
  scholar id/sitter temperament driver-side/weakened —
  open events), tableFail rock-bottom transition
  (phase challenge + path assimilated after, with
  weakened — open event), tableChoose BEFORE/AFTER
  (door/beat/choiceId/day/sitter/temperament/phase
  before; failed iff a THE TABLE FALTERS say rendered
  during the call — choice events, non-fail only),
  tableFinals BEFORE (door/day/sitter/temperament/
  weakened — final events). Shared seq preserves
  interleaving. Flags asserted per leg; refuses
  overwrite.
- §15 panel: balance-panel.js, competent, seeds judged
  (8 pilot / 16 confirm), 120d, substrate env both
  legs, before DOORFINAL=0 after DOORFINAL unset,
  --intervention-flags DOORFINAL. Attach compare
  .md/.json + panel json.gz under
  evidence/2026-12-06/doorfinal-*; never commit cases/.
  Panel = instrument, bars below = judge; zero-delta
  review_required expected (voice-only).
- Telemetry-check vs scale-wall baseline attempted on
  armed per-seed glob; recorder-corpus refusal expected
  (known); baseline NOT rolled; LOUD lines reported.

## Frozen bars (§14 binding; miss = NO-GO, no re-scoring)
Judged on seeds run (16 if extended, else pilot 8 with
scaled clauses). Count-form bars throughout.
- GATE: control sat >=8/16 (pilot >=4/8) AND 0
  instrument errors both legs AND corpus complete AND
  armed eligible events >=36/16-seeds (pilot >=18),
  with per-surface pools open >=8 (pilot >=4), choice
  >=20 (pilot >=10), final >=6 (pilot >=3) — each
  surface actually exercised in corpus, not only in
  proof. Frozen fallback: sitting/surface pool absence
  = NO-GO substrate — no re-band, no horizon change
  mid-run. (A surface dead in corpus but live in proof
  is reported as such under this bar, not forced.)
- PRIMARY (surface voice present, truthful, varied):
  (a) presence: armed line on 100% of armed eligible
  events on EACH surface (open N/N, choice N/N, final
  N/N), extra lines = 0, AND control DOORFINAL lines
  = 0 on every seed;
  (b) truthful audit 100%: every armed line's claimed
  temperament == recorded sitter temperament, door
  named == door walked, surface marker == event
  surface, choice position word == position class of
  that beat, sitter first name == recorded sitter;
  fallback (no-claim) lines = 0; downgrade/rock-bottom
  walk lines, if any, audited the same way against
  their own walk, also 100%;
  (c) distinct line shapes >=12 (surface+temperament+
  door, +position on choices, name stripped; pilot
  >=6) AND distinct full lines >=12 (pilot >=6).
  (Floor vs doorbeat's 6: ~5 surface lines per sitting
  across three surfaces; shape must clear more than
  two sittings' worth.)
- IDENTITY guardrail (voice-only law): per-seed
  outcomes identical except say lines — won, sat,
  initial door, gameDays, villageLost, maxWave,
  national-ever, seat type, deaths/vp/starvation
  counts exact-equal on every seed (16/16, pilot 8/8),
  AND substrate voice counts (THE DOOR / AT THE DOOR /
  THE BEAT lines) equal across legs per seed. Any
  delta = identity breach = NO-GO loudly, even if
  primary hits. Pooled guardrails follow from identity
  and are reported (starvation/vp/lost deltas must be 0).
- Wall numbers every leg regardless: national/table/
  wins + door distribution, wave4/5, median survival
  (gameDays), villages lost, vp deaths, starvation,
  full/lesser seats, temperament/door/surface/line per
  sitting.
- Sense-test: read EVERY distinct armed line, and at
  least three full sittings end-to-end (opener ->
  opening -> choices/beats -> finale) from the say
  bucket; judge truthful / in-voice / varied, one
  person not three templates; quote lines; template
  residue flagged as findings.
- Classification if primary misses (§14a): sittings/
  surfaces absent = substrate/pool; temperament
  unreadable (fallback >0) = substrate-missing; lines
  present but untruthful/identical = concept (copy
  wrong, not price); identity breach = build defect,
  NO-GO.
- Proof scripts/test-sim-doorfinal-a.js BEFORE corpus:
  all 16 temperaments x 7 doors x 3 surfaces staged
  truthful (claim matches input, door named, surface
  marker true, choice position word true, no digits),
  DOORFINAL=0 exact old (no line any surface), dedupe
  per surface (re-render silent; downgrade-weakened
  re-walk and different-choice revisit speak),
  identity (same fixture walk armed vs =0 differs only
  by the new surface lines; DOORVOICE/DOORREACT/
  DOORBEAT lines unchanged), failed/invalid choice
  silence, broken control (analyzer audit flags planted
  untruthful lines: wrong temperament, wrong door,
  wrong surface, wrong position, wrong sitter),
  unknown-temperament fallback has no claim, non-self
  sitter voiced by sitter temperament, rock-bottom
  opening staged or honestly proof-pinned as
  unreachable-in-fixture. Re-green post-corpus.
