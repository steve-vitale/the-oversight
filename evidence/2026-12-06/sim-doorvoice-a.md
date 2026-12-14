# Door voice by sitter temperament (DOORVOICE) — EVIDENCE (arm sim-doorvoice-a)

Run: fleshout-20261206T0115Z (Loop A), arm 2.
Axis: scale-onramp. Base master 8f54fbf4d; prereg
3f4f2841e, build 783439955 [needs-eyes] (proof 9/9
pre-corpus and post-corpus). Fresh band 162101-162116
paired x 120d death-aware win-truncated, control
(DOORVOICE=0 exact old) / armed (DOORVOICE unset
default ON), BOTH legs DOORCHOICE=1 DOORPERSON=1
substrate disclosed (temperament varies the door;
DOORPERSON not re-priced, stays opt-in), both pinned
COMPETENT_TALK=1 PARTYSTART=1 TIERSTRIKE=1
COUNTER_ANSWER=1 COURT_ANSWER=1 COURT_SHAPE=host;
SITVERB/CORPSEGEAR/GRANTVOICE/BROADCASTGRANT/
PRIZEORDER/TRUSTVOICE unset default ON (asserted);
WAITFULL/CAPFIRST/RETEND/RETEND2/FLEESTAY/
RAISER_SEAT/ANSWERMAIL_DRIVE unset OFF (asserted).
Voice-only in src/js/table.js (tableDoorVoiceLine in
tableStartPath: 16 temperament openers x 7 door
reasons, first person, deterministic, no RNG/state);
no mechanics/price/gate/bar/standing change. Tree
reused (sim-capfirst-a, branch sim-doorvoice-a);
index clobber after both safe-commits repaired via
ls-tree -r pipe, status/diff verified empty. Pilot
extension rule MET — confirm 162109-162116 run,
judged on full 16.

## Verdict vs prereg (metric binding §14 — miss = NO-GO)
- **PILOT GATE: EXTEND.** Errors 0 both legs, armed
  sat 8/8, voice present 8/8 sittings, truthful 8/8,
  fallback 0, distinct shapes 8, identity 8/8, wins
  8=8, control voice 0.
- **GATE: PASS.** Control sat 15/16 (bar >=8/16), 0
  instrument errors both legs, corpus 32/32.
- **PRIMARY: PASS — GO.** Presence 15/15 armed
  sittings (100%, count form; 162111 lost d78 pre-table
  both legs, never sat), control voice lines 0.
  Truthful audit 15/15 (100%): every line's claimed
  temperament == recorded scholar temperament and door
  named == door walked; fallback 0; downgrade lines 0
  (no door failed on this band). Distinct shapes 13
  (bar >=3), distinct full lines 14/15.
- **IDENTITY: PASS.** Per-seed outcomes identical
  except say lines on 16/16 (won/sat/door/gameDays/
  lost/maxWave/national/seat/deaths/vp/starvation all
  exact). Guardrail deltas all 0 (starvation 5->5,
  vp 108->108, lost 1->1).
- **Panel §15:** review_required (16 paired competent,
  120d, DOORVOICE declared intervention; compare
  attached doorvoice-panel-compare.md). Every judged
  row delta exactly 0, no_material_signal (table
  win/entry/sitting 0.9375 flat, national 0.8125 flat,
  community loss 0.0625 flat); review_required rests
  only on not_observed/insufficient luck rows. Panel =
  instrument, bars = judge; zero delta corroborates
  voice-only identity.
- **Telemetry:** attempted vs scale-wall baseline —
  REFUSED (recorder-corpus, exit 2, known); baseline
  NOT rolled. No LOUD lines beyond the refusal.

## Sense-test (every distinct armed line read, 14)
Truthful and in-voice. The line claims only
temperament + door + door purpose, so rank-3 picks
still read true: cautious pharmacist Raj Patel
(162101, beloved rank 3) — "I'm cautious — I checked
the exits twice before I sat down — I walk the beloved
door because the village is the cast, and love earned
in the open is hard to fake." Withdrawn truck driver
Tom Baker (162105, indispensable rank 3, full seat):
"present but elsewhere; crowds were never my
instrument" walking the needed door is exactly the
person the table priced. Clear fits: intense
journalist Zoe Adams and stoic midwife Zhuldyz
Amirova walk feared rank 0 ("whatever this costs, I
won't do it halfway" / "few words, weighed before
they're spent" — shield reason); warm paramedic
Declan Domingo and gentle infantry soldier Owen
Herrera walk beloved rank 0. Dry exterminator Stan
Kowalski (162115, feared rank 2, witness untied)
gets the plain-part-aloud opener on the terror door —
honest, if not his list. Variety: 13 shapes over 15
sittings; the door-reason clause repeats per door by
design (feared shield x8, beloved cast x5) while the
opener carries the person — two feared sittings now
differ by who speaks, which was the blank. Residual
template: same temperament+door = same words modulo
name (restless+feared x3; Somchai Prasert, restless
bike messenger, generated on both 162104 and 162112 —
same character-gen collision class as doorperson2's
Ruby Callaghan, verbatim line both times because it
is verbatim the same person). No villager reaction
line yet (residual, below); per-door beats after the
opener remain template-identical (unchanged blank).

## Wall numbers (16 paired, both legs identical)
National-ever 13/16 (301 national-days), regional
16/16, lesser-ever 16/16, full-ever 2/16, sat 15/16
(13 lesser + 2 full, sit d90-112), wins 15/16
(feared 8, beloved 5, indispensable 2), wave4 16/16,
wave5 9/16, median gameDays 93, villages lost 1/16
(162111, d78, table waiting, 14 vp deaths, 0
starvation), vp deaths 108 pooled, starvation 5
pooled, all deaths 1,290. No horizon truncation at
120d (latest sit d112). Temperaments seated: restless
3, steady 2, anxious/cautious/dry/earnest/gentle/
intense/prickly/stoic/warm/withdrawn 1 each (12
distinct of 15 sittings).

## Village assessment
Who thrived: 15/16 villages sat and won, 2 at the
full seat (162105/162107, both indispensable — the
full-only door walked twice, voiced by a withdrawn
and an anxious sitter); 13/16 national. 162111 died
d78 with the table waiting, identical both legs.
The blank filled: the person at the door now speaks
their temperament and reason aloud, truthfully, in
first person — including a non-self seat-taker
(proof-pinned; corpus sittings were all self, the
competent bot's seat:* rule). The blank documented:
villager reaction to the choice is still absent, and
the beats after the opener are still per-door
templates; rock-bottom assimilated stays unvoiced by
design (no door chosen there).

## Recommendation
GO. DOORVOICE default ON stands (frozen design;
=0 restores exact old). [needs-eyes] on the build
commit for Steve's read of the copy. Next blanks:
villager reaction line (needs an honestly-present
reactor), per-door beat variety beyond the opener.

## Findings for coordinator
- [open] 2026-12-06 — table/voice — DOORVOICE GO
  (sim-doorvoice-a): sitter temperament/reason spoken
  at the door, present 15/15, truthful 15/15, distinct
  shapes 13, identity 16/16, panel zero-delta
  review_required. Default ON, =0 exact old.
  Residuals: no villager reaction to door choice;
  per-door beats after opener still template-identical;
  same scholar generated on 2 seeds (restless bike
  messenger 162104/162112).

## Metric review (§14)
Metrics held; count-form presence/truth bars (15/15)
made the verdict legible without shares. Notes:
(1) distinct shapes 13 vs full lines 14 — shape
(temperament+door) is the right variety unit; name
alone inflates. (2) Downgrade voice unexercised in
corpus (0 door failures) — proof covers the call
path (tableDowngradePick -> tableStartPath), corpus
does not; a future band with failures would audit it
live. (3) Identity field list caught exactly the
voice-only law; panel zero-delta corroborated.
Convergence: converging — door choice now has a
person and a voice; scale-onramp not converged until
third doors convert at rate and full seats are routine.
