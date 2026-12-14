# Villager reaction at door choice (DOORREACT) — EVIDENCE (arm sim-doorreact-a)

Run: fleshout-20261206T0215Z (Loop A), axis scale-onramp.
Base master d99ce2c4f; prereg 3b5423975, build
2038ed5e9 [needs-eyes] (proof 11/11 pre-corpus; re-green
post-corpus/post-rebase below). Fresh band 163101-163116
paired x 120d death-aware win-truncated, control
(DOORREACT=0 exact old) / armed (DOORREACT unset default
ON), BOTH legs DOORCHOICE=1 DOORPERSON=1 substrate
disclosed (temperament varies the door; DOORPERSON not
re-priced, stays opt-in), DOORVOICE unset default ON both
legs (sitter speaks, villager answers), both pinned
COMPETENT_TALK=1 PARTYSTART=1 TIERSTRIKE=1
COUNTER_ANSWER=1 COURT_ANSWER=1 COURT_SHAPE=host;
SITVERB/CORPSEGEAR/GRANTVOICE/BROADCASTGRANT/
PRIZEORDER/TRUSTVOICE unset default ON (asserted);
WAITFULL/CAPFIRST/RETEND/RETEND2/FLEESTAY/
RAISER_SEAT/ANSWERMAIL_DRIVE unset OFF (asserted).
Voice-only in src/js/table.js (tableDoorReactLine in
tableStartPath after the DOORVOICE say: 16 temperament
openers x 7 door feelings, deterministic FNV-1a hash
pick over living present villagers minus sitter minus
scholar, no RNG/state); no mechanics/price/gate/bar/
standing change. Index clobber after both safe-commits
repaired via ls-tree -r pipe, status/diff verified
empty. Pilot extension rule MET — confirm 163109-163116
run, judged on full 16.

## Verdict vs prereg (metric binding §14 — miss = NO-GO)
- **PILOT GATE: EXTEND.** Errors 0 both legs, armed
  sat 8/8, eligible sittings 8/8, reaction present 8/8,
  truthful 8/8, fallback 0, distinct shapes 6, identity
  8/8, wins 8=8, control reaction 0.
- **GATE: PASS.** Control sat 16/16 (bar >=8/16),
  armed eligible sittings 16/16 (bar >=8/16), 0
  instrument errors both legs, corpus 32/32.
- **PRIMARY: PASS — GO.** Presence 16/16 eligible
  sittings (100%, count form; silences 0, honest
  silences 0 — every sitting had a present villager,
  eligible pools 1-6), control reaction lines 0.
  Truthful audit 16/16 (100%) vs driver-side doorWalk
  snapshots: every reactor living+present, not sitter,
  not scholar; claimed temperament == reactor's
  recorded temperament; sitter first name and door
  named true; fallback 0; downgrade lines 0 (no door
  failed on this band). Distinct shapes 13 (bar >=3),
  distinct full lines 16/16.
- **IDENTITY: PASS.** Per-seed outcomes identical
  except say lines on 16/16 (won/sat/door/gameDays/
  lost/maxWave/national/seat/deaths/vp/starvation all
  exact). Guardrail deltas all 0 (starvation 1->1,
  vp 60->60, lost 0->0).
- **Panel §15:** review_required (16 paired competent,
  120d, DOORREACT declared intervention; compare
  attached doorreact-panel-compare.md). Every judged
  row delta exactly 0, no_material_signal (table
  win/entry/sitting 1.0 flat, national 0.6875 flat,
  community loss 0 flat); review_required rests only
  on not_observed/insufficient luck rows. Panel =
  instrument, bars = judge; zero delta corroborates
  voice-only identity.
- **Telemetry:** attempted vs scale-wall baseline —
  REFUSED (recorder-corpus, exit 2, known); baseline
  NOT rolled. No LOUD lines beyond the refusal.

## Sense-test (every distinct armed line read, 16)
Truthful and in-voice. The reaction answers the sitter
without inventing deeds: cautious Henry Zhang counts
who was standing near as steady Lena Ruiz walks the
indispensable door at the full seat (163101) — a
witness, not a cheerleader. Prickly Aki Tanaka "won't
pretend this is nothing" for anxious Willow Kaplan's
beloved door (163114); mischievous Taslima Mehta
"didn't grin this time" for withdrawn Robin Bautista's
feared door (163110) — temperament bending the same
moment differently, which was the blank. Steady Lena
Ruiz reacting (163112, gentle Vanessa Mariani beloved)
— "I'm steady, and still my hands shook" — reads as a
person, not a status line. Sole-eligible sitting
163105 (pool 1): warm Mia Andersson was the only
villager present to answer fidgety Ananya Guerrero,
and did. Variety: 13 shapes over 16 sittings, 11
reactor temperaments; the door-feeling clause repeats
per door by design (beloved evidence x9, feared
safer-and-ashamed x6) while the opener carries the
person. Residual template: same temperament+door =
same words modulo names (gentle+feared x2, warm+
beloved x2 — Mia Andersson generated on both 163105
and 163107, same character-gen collision class as
doorvoice's restless bike messenger; anxious+beloved
x2). No witness/defiant/relay/assimilated door was
walked on this band, so those four feelings are
proof-covered only. Per-door beats after the two
voice lines remain template-identical (unchanged
blank).

## Wall numbers (16 paired, both legs identical)
National-ever 11/16 (266 national-days), regional
16/16, lesser-ever 16/16, full-ever 2/16, sat 16/16
(14 lesser + 2 full, sit d90-104), wins 16/16
(beloved 9, feared 6, indispensable 1), wave4 16/16,
wave5 13/16, median gameDays 91, villages lost 0/16,
vp deaths 60 pooled, starvation 1 pooled, all deaths
1,416. No horizon truncation at 120d (latest sit
d104). Reactor temperaments: cautious/gentle/intense/
warm/anxious 2 each, dry/mischievous/fidgety/steady/
prickly/restless 1 each (11 distinct of 16 sittings);
eligible pools 1-6 present villagers at the door.

## Village assessment
Who thrived: all 16 villages sat and won, 2 at the
full seat (163101 indispensable, 163108 feared — dry
Chloe Dubois at the full seat, answered by dry Thabo
Maseko: two dry people, sitter and witness, no joke
from either side of the door). 11/16 national. The
blank filled: the sitting is now witnessed aloud by a
named present villager whose temperament and feeling
are truthful — the village that earned the seat has a
voice in the room, including when only one villager
was left standing near. The blank documented: the
beats after the sitter+reactor lines are still
per-door templates; rock-bottom assimilated stays
unvoiced/unreacted by design (no door chosen there);
a second reactor or a reactor who disagrees with the
door choice is not built (one voice, feeling-only —
disagreement would need a grounded preference read,
not invented here).

## Recommendation
GO. DOORREACT default ON stands (frozen design; =0
restores exact old). [needs-eyes] on the build commit
for Steve's read of the copy. Next blanks: per-door
beat variety beyond the two voice lines; reactor
preference/disagreement grounded in state if a future
arm can read it honestly.

## Findings for coordinator
- [open] 2026-12-06 — table/voice — DOORREACT GO
  (sim-doorreact-a): present villager reacts at the
  door, present 16/16 eligible, truthful 16/16 vs
  snapshot audit, distinct shapes 13, identity 16/16,
  panel zero-delta review_required. Default ON, =0
  exact old. Residuals: per-door beats after voice
  lines still template-identical; witness/defiant/
  relay/assimilated feelings proof-only (no such door
  walked); same villager generated on 2 seeds (warm
  Mia Andersson 163105/163107).

## Metric review (§14)
Metrics held; count-form presence/truth bars (16/16
eligible) plus the snapshot audit made the verdict
legible without shares. Notes: (1) eligible-pool
denominator never bit (16/16 eligible, pools 1-6) —
the honest-silence clause is proof-covered, corpus-
unexercised, same class as doorvoice's downgrade
voice. (2) Distinct shapes 13 vs full lines 16 —
shape (reactor temperament+door) is the right variety
unit; names alone inflate. (3) Identity field list
caught exactly the voice-only law; panel zero-delta
corroborated. Convergence: converging — door choice
now has a sitter, a voice, and a witness; scale-onramp
not converged until third doors convert at rate and
full seats are routine.
