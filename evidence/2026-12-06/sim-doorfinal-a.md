# Door finals/openLine/choice-say voice by sitter temperament (DOORFINAL) — EVIDENCE (arm sim-doorfinal-a)

Run: fleshout-20261206T0415Z (Loop A), axis scale-onramp.
Base 3b5ebdb8a; prereg f9864c46b, build 77a36593b
[needs-eyes], analyzer fix f7b901a4f (proof 14/14
pre-corpus, post-corpus, and post-rebase; rebased onto
master 151cf04b2 after arenafall/journey landed — no
file overlap, clean; corpus+panel ran pre-rebase).
Fresh band 170101-170116 paired x 120d death-aware
win-truncated, control (DOORFINAL=0 exact old) / armed
(DOORFINAL unset default ON), BOTH legs DOORCHOICE=1
DOORPERSON=1 substrate disclosed (temperament varies
the door; DOORPERSON not re-priced, stays opt-in),
DOORVOICE+DOORREACT+DOORBEAT unset default ON both
legs (sitter speaks, villager answers, beats speak,
surfaces answer), both pinned COMPETENT_TALK=1
PARTYSTART=1 TIERSTRIKE=1 COUNTER_ANSWER=1
COURT_ANSWER=1 COURT_SHAPE=host; SITVERB/CORPSEGEAR/
GRANTVOICE/BROADCASTGRANT/PRIZEORDER/TRUSTVOICE unset
default ON (asserted); WAITFULL/CAPFIRST/RETEND/
RETEND2/FLEESTAY/RAISER_SEAT/ANSWERMAIL_DRIVE unset
OFF (asserted). Voice-only in src/js/table.js
(tableDoorFinalLine at openLine/choice-say/finals
renders: 16 temperaments x 2 phrasings x 3 surfaces x
7 door clauses, choice position clause, FNV-1a hash
pick with finalizer mix, dedupe on re-render, no
RNG/state; templates in table-<door>.js untouched);
no mechanics/price/gate/bar/standing change. Index
clobber after safe-commits repaired via ls-tree -r
pipe, status/diff verified empty. Pilot extension rule
MET — confirm 170109-170116 run, judged on full 16.
No canon doc covers door voice (CANON.md checked;
TABLE.md path characters + established DOORVOICE/
DOORREACT/DOORBEAT pattern followed, not invented).

## Verdict vs prereg (metric binding §14 — miss = NO-GO)
- **PILOT GATE: EXTEND.** Errors 0 both legs, armed
  sat 8/8, eligible 40 (open 8, choice 24, final 8),
  present 40/40, truthful 40/40, fallback 0, distinct
  shapes 35, identity 8/8, wins 8=8, control lines 0.
- **GATE: PASS.** Control sat 16/16 (bar >=8/16),
  armed eligible 80 (bar >=36; open 16>=8, choice
  48>=20, final 16>=6 — every surface exercised in
  corpus, none dead), 0 instrument errors both legs,
  corpus 32/32.
- **PRIMARY: PASS — GO.** Presence 80/80 eligible
  events (100%, count form; open 16/16, choice 48/48,
  final 16/16, silences 0, extra lines 0), control
  DOORFINAL lines 0. Truthful audit 80/80 (100%) vs
  driver-side snapshots: claimed temperament ==
  sitter's recorded temperament, door named == door
  walked, surface marker+word == event surface, choice
  position word == beat position class, sitter first
  name true; fallback 0; downgrade/rock-bottom events
  0 in corpus (no door failed on this band; both
  staged in proof). Distinct shapes 70 (bar >=12),
  distinct full lines 80/80.
- **IDENTITY: PASS.** Per-seed outcomes identical
  except say lines on 16/16 (won/sat/door/gameDays/
  lost/maxWave/national/seat/deaths/vp/starvation all
  exact, substrate THE DOOR/AT THE DOOR/THE BEAT
  counts equal). Guardrail deltas all 0 (starvation
  0->0, vp 56->56, lost 0->0).
- **Panel §15:** review_required (16 paired competent,
  120d, DOORFINAL declared intervention; compare
  attached doorfinal-panel-compare.md). Every judged
  row delta exactly 0, no_material_signal (table
  win/entry/sitting 1.0 flat, national 0.625 flat,
  community loss flat); review_required rests only on
  not_observed/insufficient luck rows. Panel =
  instrument, bars = judge; zero delta corroborates
  voice-only identity.
- **Telemetry:** attempted vs scale-wall baseline —
  REFUSED (recorder-corpus, exit 2, known); baseline
  NOT rolled. No LOUD lines beyond the refusal.

## Sense-test (every distinct armed line read, 80; three sittings end-to-end)
Truthful and in-voice; a sitting now reads as one
person from opener to finale. Prickly fisherman Aki
Tanaka (170101, feared rank 1) opens "I'm prickly, and
the ring can cope — the feared door's opening is a
threat read aloud; I heard it", answers each choice
in the same register, and closes the finale "nobody
here is comfortable" — the doorvoice opener, beat
lines, and surface lines are one voice, not four
templates. Warm florist Ines Duarte (170104, beloved
rank 0, the band's one full seat) carries "people are
the point, even here" through every choice to "the
chant is holding". Cautious trail crew lead Shanice
Cabrera (170115, witness rank 0) checks twice and
moves anyway, list ink still wet at each choice.
Rank-2/3/5 picks still read true (the line never
claims the door was favourite): dry lawyer Xavier
Dubois (feared rank 2), anxious baker Ella Fuentes
(beloved rank 3), warm crossing guard Felipe Gallo
and bartender Quinn Murphy (feared rank 5).
Variety: 70 shapes over 80 lines, 12 sitter
temperaments, doors feared 7 / beloved 7 / witness 2.
Residual template, two honest notes: (1) within a
sitting the door clause repeats verbatim across the
three choice lines (refrain by design, as doorbeat's
door clause did), and the temperament phrasing
sometimes holds one variant all sitting (bold Jovan
Milic, warm Felipe Gallo) despite the finalizer mix;
(2) same temperament+door sitters share words modulo
name (warm+feared Felipe/Quinn near-verbatim) — same
residue class as doorvoice/doorreact/doorbeat. The
tableResolveFinal outcome template is unchanged
(residual, below).

## Wall numbers (16 paired, both legs identical)
National-ever 10/16 (215 national-days), regional
16/16, lesser-ever 16/16, full-ever 1/16, sat 16/16
(15 lesser + 1 full, sit d90-98), wins 16/16 (feared
7, beloved 7, witness 2), wave4 16/16, wave5 11/16,
median gameDays 90, villages lost 0/16, vp deaths 56
pooled, starvation 0 pooled, all deaths 1,326.
Sitters: warm 3, prickly/anxious 2 each, steady/
bold/fidgety/mischievous/dry/gentle/restless/earnest/
cautious 1 each (12 distinct temperaments of 16
sittings). Strong band: every village sat and won;
the full seat converted once (170104).

## Village assessment
Who thrived: all 16 villages sat and won; 10/16
national, one full seat. Who died: no village lost;
56 villager/person deaths pooled, none starvation.
The blank filled: the opening line, each choice, and
the finale prompt now have the sitter in them —
temperament, door, and surface moment spoken
truthfully at every surface, including non-favourite
doors, so the sitting reads end-to-end as one person.
The blank documented: the resolve-final outcome
template is still per-door copy; within-sitting door
clause refrain and same-temperament+door word-sharing
remain.

## Recommendation
GO. DOORFINAL default ON stands (frozen design; =0
restores exact old). [needs-eyes] on the build commit
for Steve's read of the copy. Next blanks: resolve-
final outcome voice; phrasing variety within a
sitting.

## Findings for coordinator
- [open] 2026-12-06 — table/voice — DOORFINAL GO
  (sim-doorfinal-a): sitter temperament/door/surface
  spoken at opening, every choice, and finale, present
  80/80 eligible (16/48/16), truthful 80/80, distinct
  shapes 70, identity 16/16, panel zero-delta
  review_required. Default ON, =0 exact old. Residuals:
  resolve-final outcome template unchanged; door-clause
  refrain within sitting; same temperament+door
  sitters share words modulo name. Wall this band:
  national 10/16, table 16/16, wins 16/16, wave5
  11/16, median 90, lost 0/16, full seat 1/16.

## Metric review (§14)
Metrics held; per-surface count-form presence/truth
bars (16/48/16) made each surface's verdict legible
without shares, and the per-surface pool floors
confirmed no surface was dead in corpus. Notes:
(1) distinct shapes 70 vs full lines 80 — shape
(surface+temperament+door+position) is the right
variety unit; the raised floor (>=12 vs doorbeat's 6)
was cleared ~6x, pool sizing honest. (2) Downgrade/
rock-bottom surface voice unexercised in corpus (0
door failures) — proof covers staged rock-bottom
opening + weakened re-walk; same class as doorbeat's
downgrade voice. (3) Identity field list plus
substrate voice counts caught exactly the voice-only
law; panel zero-delta corroborated. Convergence:
converging — door choice now has a sitter, a voice, a
witness, beats, and opening/choice/finale surfaces in
the sitter's own temperament; scale-onramp not
converged until third doors convert at rate and full
seats are routine.
