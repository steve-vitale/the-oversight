# Per-door beat voice by sitter temperament (DOORBEAT) — EVIDENCE (arm sim-doorbeat-a)

Run: fleshout-20261206T0315Z (Loop A), axis scale-onramp.
Base master 1654de3fd; prereg 10950ca53, build 31245ff8c
[needs-eyes] (proof 12/12 pre-corpus, post-corpus, and
post-rebase; rebased onto master 4a14d28ff after
fullseat/seqfix landed — no file overlap, clean).
Fresh band 167101-167116 paired x 120d death-aware
win-truncated, control (DOORBEAT=0 exact old) / armed
(DOORBEAT unset default ON), BOTH legs DOORCHOICE=1
DOORPERSON=1 substrate disclosed (temperament varies
the door; DOORPERSON not re-priced, stays opt-in),
DOORVOICE+DOORREACT unset default ON both legs (sitter
speaks, villager answers, beats follow), both pinned
COMPETENT_TALK=1 PARTYSTART=1 TIERSTRIKE=1
COUNTER_ANSWER=1 COURT_ANSWER=1 COURT_SHAPE=host;
SITVERB/CORPSEGEAR/GRANTVOICE/BROADCASTGRANT/
PRIZEORDER/TRUSTVOICE unset default ON (asserted);
WAITFULL/CAPFIRST/RETEND/RETEND2/FLEESTAY/
RAISER_SEAT/ANSWERMAIL_DRIVE unset OFF (asserted).
Voice-only in src/js/table.js (tableDoorBeatLine in
tableRunBeat: 16 temperaments x 2 phrasings x 7 door
clauses x position first/middle/last/only, FNV-1a hash
pick sitter|door|beat|day, dedupe on re-render, no
RNG/state); no mechanics/price/gate/bar/standing
change. Tree reused (sim-trustremind-a, branch
sim-doorbeat-a); index clobber after both safe-commits
repaired via ls-tree -r pipe, status/diff verified
empty. Pilot extension rule MET — confirm 167109-167116
run, judged on full 16.

## Verdict vs prereg (metric binding §14 — miss = NO-GO)
- **PILOT GATE: EXTEND.** Errors 0 both legs, armed
  sat 7/8, eligible beats 21, present 21/21, truthful
  21/21, fallback 0, distinct shapes 15, identity 8/8,
  wins 7=7, control beat lines 0.
- **GATE: PASS.** Control sat 13/16 (bar >=8/16),
  armed eligible beats 39 (bar >=24), 0 instrument
  errors both legs, corpus 32/32.
- **PRIMARY: PASS — GO.** Presence 39/39 eligible
  beats (100%, count form; 13 sittings x 3 beats,
  silences 0, extra lines 0), control beat lines 0.
  Truthful audit 39/39 (100%) vs driver-side snapshots:
  claimed temperament == sitter's recorded temperament,
  door named == door walked, position word == beat
  position class, sitter first name true; fallback 0;
  downgrade/rock-bottom beats 0 (no door failed on
  this band). Distinct shapes 27 (bar >=6), distinct
  full lines 39/39.
- **IDENTITY: PASS.** Per-seed outcomes identical
  except say lines on 16/16 (won/sat/door/gameDays/
  lost/maxWave/national/seat/deaths/vp/starvation all
  exact). Guardrail deltas all 0 (starvation 2->2,
  vp 108->108, lost 2->2).
- **Panel §15:** review_required (16 paired competent,
  120d, DOORBEAT declared intervention; compare
  attached doorbeat-panel-compare.md). Every judged
  row delta exactly 0, no_material_signal (table
  win/entry/sitting 0.8125 flat, national 0.6875 flat,
  community loss 0.125 flat); review_required rests
  only on not_observed/insufficient luck rows. Panel =
  instrument, bars = judge; zero delta corroborates
  voice-only identity.
- **Telemetry:** attempted vs scale-wall baseline —
  REFUSED (recorder-corpus, exit 2, known); baseline
  NOT rolled. No LOUD lines beyond the refusal.

## Sense-test (every distinct armed line read, 39)
Truthful and in-voice. The line claims only
temperament + door + position, so rank-2 picks still
read true: restless ER nurse Riley Hicks (167110,
feared rank 2) — "I'm restless; stillness was never
my gift — the feared door asks what my fear is for,
and this is the first of these"; dry vintner Sanne
Bakker (167116, feared rank 2) keeps it plain through
the last beat. Clear fits: withdrawn mushroom grower
Zoltan Nagy walks the witness door ("present in the
way I can be" / "whether the list can stay honest" —
the quiet person carrying the list); bold Regina
Caruso and Jovan Milic walk feared rank 0; gentle
Antonio Wagner and Abigail Greco, warm Anna Powell
and Grace Obi walk beloved. Variety: 27 shapes over
39 lines, 9 sitter temperaments; the door clause
repeats per door by design while temperament +
position carry the person and the moment — three
feared sittings now differ beat by beat by who
speaks, which was the blank. Residual template, two
honest notes: (1) within a sitting the temperament
phrasing alternates by beat parity (hash low bit), so
beat 0 and beat 2 share a phrasing in 13/13 sittings
— reads as a refrain, position clause still differs,
but a better hash mix would break it; (2) same
temperament+door+day = same words modulo name
(steady+beloved Gina Rothstein/Sari Wulandari verbatim
all three beats; gentle+beloved and bold+feared
pairs likewise) — same residue class as doorvoice/
doorreact. Finals/openLine/choice-say templates
unchanged (residual, below).

## Wall numbers (16 paired, both legs identical)
National-ever 11/16 (297 national-days), regional
16/16, lesser-ever 15/16, full-ever 0/16, sat 13/16
(all lesser, sit d90-100), wins 13/16 (beloved 7,
feared 5, witness 1), wave4 16/16, wave5 12/16,
median gameDays 90, villages lost 2/16 (167103 d75
regional, table waiting, 14 vp deaths incl 2
starvation; 167109 d85 national, table waiting, 20
vp deaths), 167111 survived to 120d horizon unsat
(national, seat none — horizon truncation named),
vp deaths 108 pooled, starvation 2 pooled, all
deaths 1,363. Sitters: steady/warm/bold/gentle 2
each, prickly/earnest/restless/withdrawn/dry 1 each
(9 distinct temperaments of 13 sittings). No full
seat on this band (fullseat arm classified the same
band: capstone undelivered is the wall, not the
ladder).

## Village assessment
Who thrived: 13/16 villages sat and won at the lesser
seat; 11/16 national. Who died: 167103 lost d75
before the table (only starvation deaths on the
band), 167109 lost d85 with the table waiting
despite national — the waiting period is still
lethal. 167111 lived to the horizon without a seat.
The blank filled: the beats after the opener now
have the sitter in them — temperament, door, and
where in the walk they stand, spoken truthfully at
every beat, including non-favourite doors. The blank
documented: finals/openLine/choice-say copy is still
per-door template; hash phrasing alternates by beat
parity and same-temperament+door sitters share words.

## Recommendation
GO. DOORBEAT default ON stands (frozen design; =0
restores exact old). [needs-eyes] on the build commit
for Steve's read of the copy. Next blanks: finals/
openLine voice variety; hash-mix so phrasing varies
by sitter, not beat parity.

## Findings for coordinator
- [open] 2026-12-06 — table/voice — DOORBEAT GO
  (sim-doorbeat-a): sitter temperament/door/position
  spoken at every beat, present 39/39 eligible,
  truthful 39/39, distinct shapes 27, identity 16/16,
  panel zero-delta review_required. Default ON, =0
  exact old. Residuals: finals/openLine/choice-say
  still template; phrasing alternates by beat parity
  (hash low bit); same temperament+door+day sitters
  share words modulo name.

## Metric review (§14)
Metrics held; count-form presence/truth bars (39/39
eligible beats) made the verdict legible without
shares. Notes: (1) distinct shapes 27 vs full lines
39 — shape (temperament+door+position) is the right
variety unit; the raised floor (>=6 vs doorvoice's 3)
was cleared 4x over, pool sizing honest. (2)
Downgrade/rock-bottom beat voice unexercised in
corpus (0 door failures) — proof covers staged walks
all 7 doors, corpus does not; same class as
doorvoice's downgrade voice. (3) Identity field list
caught exactly the voice-only law; panel zero-delta
corroborated. Convergence: converging — door choice
now has a sitter, a voice, a witness, and beats in
the sitter's own temperament; scale-onramp not
converged until third doors convert at rate and full
seats are routine.
