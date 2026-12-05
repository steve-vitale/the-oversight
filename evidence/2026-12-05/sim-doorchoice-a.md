# Door choice by earned standing (DOORCHOICE) — EVIDENCE (arm sim-doorchoice-a)

Run: fleshout-20261205T1415Z (Loop A). Axis: scale-onramp.
Base 61760ad42; prereg 02837e5ee; build efa69474a;
proof 22/22 pre- and post-corpus (sitverb 20/20,
waitfull 21/21, sitflip 8/8 at build).
Fresh band 153101-153116 named, pilot 153101-153108
run paired x 120d death-aware win-truncated, control
(DOORCHOICE unset, first-option) / armed (DOORCHOICE=1,
highest printed standing), both pinned COMPETENT_TALK=1
PARTYSTART=1 TIERSTRIKE=1 COUNTER_ANSWER=1
COURT_ANSWER=1 COURT_SHAPE=host; SITVERB unset default
ON (asserted), WAITFULL/CORPSEGEAR/FLEESTAY/
RAISER_SEAT/ANSWERMAIL_DRIVE unset (Loop B flip
substrate not pre-empted). Policy-side only, no src/js
change, no win price/deed gate/bar touched.
Pilot §9 extension rule NOT met (below) — confirm
153109-153116 NOT run, judged on pilot 8 with scaled
clauses. Heartbeat skipped once (registry lock >120s);
panel before-leg killed by VM restart at 4/9 cases,
re-run reusing cache (4 cached), completed.

## Verdict vs prereg (metric binding §14 — miss = NO-GO)
- **PILOT GATE: KILLED-AT-PILOT.** Errors 0 both legs,
  armed sat 8/8, doorchoicePicks 8/8, wins 8=8 — but
  variety signal absent: distinct armed paths 1 (<2),
  non-Feared sittings 0 (<2). Extension rule frozen;
  no confirm spend.
- **GATE: PASS.** Control sat 8/8 (scaled bar >=4/8),
  0 instrument errors, corpus 16/16.
- **MECHANISM: PASS.** Picks recorded 8/8 seeds (bar
  >=6/8 scaled), standings parsed for every offered
  door 8/8 offers (parseRate 1.0, bar >=90%),
  parseFail 0, downgrade offers 0.
- **PRIMARY: FAIL.** Distinct armed doors **1** (scaled
  bar >=2; confirm bar >=3), Feared **8/8 = 100%** of
  armed sittings (bar <=60%), sat 8=8 and wins 8=8
  (bars >= control-1 pass). **NO-GO, killed-at-pilot**,
  classified below. No re-scoring.
- **SECONDARY: PASS.** Chosen standing = max printed
  standing 8/8 (100%, bar >=90%) — the policy follows
  the earned read exactly; the read itself never
  separates Feared from the pack.
- **GUARDRAILS: PASS (all pooled paired counts,
  absolute).** Starvation 1 -> 1 pooled (bar <=+2),
  per-seed armed <= control+1 on 8/8; vp (people)
  deaths 40 -> 40 pooled (+0, bar <=+10); villages
  lost 0 -> 0. Armed and control corpora are
  outcome-identical seed by seed (same door, same
  beats, same deaths) — the lever changed no outcome
  because it never changed a pick.
- **Panel §15:** review_required (8 paired competent,
  120d, DOORCHOICE declared intervention; compare
  attached doorchoice-panel-compare.md). Every judged
  row delta exactly 0, no_material_signal (table
  win/entry/sitting 1 -> 1, national 0.75 flat,
  community loss 0 flat, deaths flat); review_required
  rests only on not_observed/insufficient luck rows.
  Panel = instrument, bars = judge; zero delta
  corroborates outcome-identical legs.

## Autopsy — why highest-standing never leaves Feared
Printed standings per armed sitting (offered doors
5-7; Feared/Beloved tied at the top on 8/8):
153101 feared100 beloved100 witness75 assim60 def46
relay50; 153102 100/100, assim45 def48 relay40 (no
witness); 153103 feared97 beloved97 witness97 assim42
def41 relay37; 153104 (full) feared97 indispensable97
beloved97 witness46 assim42 def33 relay37; 153105
96/96 assim51 def42 relay46; 153106 100/100 assim50
def48 relay40; 153107 100/100 assim45 def44 relay40;
153108 100/100 witness57 assim55 def44 relay40.
Feared is never strictly highest and never beaten: it
is tied-highest 8/8, Beloved tied with it 8/8, Witness
and Indispensable joining the tie when offered at cap.
Cause, from code: each prereq strength is capped at
100 inside table-<path>.js (feared 25+3*distinct+
2*might, beloved 20+viewership+2*showmanship+fan,
witness 25+8*exposed, indispensable 30+3*foodShared+
2*brokerage), then tableEarnedPaths adds the same
ascension bonus and subtracts the same overtime
penalty to every door and clamps to 100. By d90+ on
this substrate might/showmanship (and exposed/
foodShared when present) have all saturated their
caps, so the printed standing — the only door-strength
read the player is shown — carries no build signal at
the top: it prints 96-100 for every strong door and
the tie breaks by registration/presentation order,
Feared first. Classification (§14a): **game-pricing/
presentation finding, not policy-choice** — the doors
ARE offered (5-7 earned per sitting, Beloved always),
the policy DOES read the earned frame, and the frame
as printed cannot distinguish the village's strongest
doors. Not CONCEPT-DEAD for door choice itself: a
tie-break on a second player-visible read was never
staged. Not METRIC-BROKEN: the bar measured exactly
the §13 question and the pool (offered doors) was
real; the signal channel (printed standing) is
saturated, which is the finding.

## Wall numbers (pilot 8, both legs identical)
Control = armed: national-ever 6/8 (223 national-
days), regional 8/8, lesser-ever 8/8, full-ever 1/8,
waiting/announced 8/8, sat 8/8 (7 lesser + 1 full
153104 d92, sit d92-120), wins 8/8 all Feared,
wave4 8/8, wave5 6/8, median gameDays 97, villages
lost 0/8, vp deaths 40 pooled, starvation 1 pooled,
all deaths 697. Offered doors 5-7/sitting; chosen
Feared 8/8 both legs; downgrades 0. Horizon note:
153105 sat d120, the horizon edge — 120d contained
this band's sittings, but with no margin; a confirm
band could truncate a late sitter (named, not hidden).

## Sense-test
Armed transcripts are byte-identical in outcome to
control (same door), so there is no second door voice
to compare — that absence is the sense finding. The
Feared beats are template-identical across all 8 wins
(153101 d94 and 153104 d92, lesser vs full, regional
vs national: same "◈ THE FEARED — \"Look what eating
built.\" The footage plays unasked..." / "The deer.
The cleanest kill." / "You spend it — the shield, not
the sword." / mercy finale). Worse, the door
contradicts the audit's own story: every sitting reads
"The table has read your ledger. The protected
outnumber the killed; the food truth was shared. The
light road is open." and Beloved stands tied at the
top of the printed pricing, yet the village walks
Feared because it presents first. A player reading
their village — protected, sharing, audience at cap —
is offered their story at equal standing and the
policy (and any first-option drain) walks past it.
Flags for backlog: (1) printed door standing saturates
at cap for all strong doors by d90 (feared=beloved
8/8) — the audit pricing cannot express build
differences at the top; (2) Feared beat template
identical across seat kinds/scale (names vary, text
does not); (3) no villager voice reacts to the door
choice itself in the say bucket — the choice is
System/audit-legible, village-silent (same class as
waitfull's waiting-voice flag).

## Village assessment
Who thrived: all 8 pilot villages sat and won; 153104
full seat d92 (tribute delivered, Dmitri and Boris),
153101/153106 lesser from regional-only, 153105 the
long road (sat d120, wave5 never unlocked, still won
lesser). Who died: nobody's village — 0 lost, vp
deaths 40 pooled, 1 starvation (153102). The blank
documented, not filled: door variety is blocked
upstream of policy choice. The village earns 5-7
doors, the table prices its strongest doors
identically, and presentation order decides. §13
playstyle balance remains unmeasurable on this
substrate — not because wins are rare (8/8 here) but
because the earned-frame read saturates. Blanks
remaining: a second-signal tie-break (below), active
wait-for-full (waitfull autopsy), dawn-vs-census
readiness gap (sitverb).

## Recommendation
Do NOT flip DOORCHOICE default ON (no flip rule was
frozen; it changes no pick on this substrate). Keep
env-gated OFF as the measured instrument — its
counters are how the saturation was proven. Next arm
(named, not started; needs its own prereg + fresh
band): tie-break among tied-max doors on a second
player-visible read — e.g. the audit/why lines, the
heard epithet (ledgerBeat, knowledge-gated), or
ladder track shape from tablePreview (Talk-heavy ->
Beloved/Witness, Fight-heavy -> Feared) — with the
same primary bars. Alternatively a game-side arm:
print uncapped standing or differentiate cap formulas
(Steve-call: that changes what the player sees).
Either way, do not re-score this band.

## Metric review (§14)
Metrics held; pooled-count guardrails behaved (all
zero deltas, no rate artifacts). Two instrument notes
for the next prereg: (1) pool sizing must check signal
separation, not just offer counts — §14b contact was
real (5-7 doors offered) but the read channel was
saturated; a pre-pilot probe of printed standings on
an old band would have shown the tie before spending
the pilot (probe old corpus, never the judged band).
(2) Horizon 120d sat exactly on 153105's d120 sitting;
future door arms should use 130d or state the
truncation risk per seed. Telemetry: attempted vs
scale-wall baseline — REFUSED (recorder-corpus, exit
2, expected); baseline NOT rolled.
Convergence: converging — sitting/winning is solved
on this substrate (8/8 pilot), door choice is blocked
on standing saturation + presentation tie-break;
scale-onramp not converged until a tie-break/second-
signal arm measures door variety and active-wait
converts full seats at rate.
