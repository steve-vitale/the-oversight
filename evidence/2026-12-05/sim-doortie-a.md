# Door tie-break by why-line count (DOORTIE) — EVIDENCE (arm sim-doortie-a)

Run: fleshout-20261205T1515Z (Loop A). Axis: scale-onramp.
Base master fbff8bcfa; prereg a9e7e6705; build ab3ebb3fa
(rebased onto master 14c04230b before panel/evidence,
clean, proof re-green post-rebase); proof 24/24 pre-
corpus, post-corpus and post-rebase (doorchoice 22/22
each time). Fresh band 156101-156116 paired x 120d
death-aware win-truncated, control (DOORCHOICE=1
DOORTIE unset, ties presented-order) / armed
(DOORCHOICE=1 DOORTIE=1, tied-max why-count tie-break),
both pinned COMPETENT_TALK=1 PARTYSTART=1 TIERSTRIKE=1
COUNTER_ANSWER=1 COURT_ANSWER=1 COURT_SHAPE=host;
SITVERB unset default ON (asserted), WAITFULL/
CORPSEGEAR/FLEESTAY/RETEND/RAISER_SEAT/ANSWERMAIL_DRIVE
unset (Loop B flip substrate not pre-empted).
Policy-side only, no src/js change, no win price/deed
gate/bar touched. Tree reused (sim-doorchoice-a tree,
branch sim-doortier-a); heartbeat timed out at 60s at
start under registry/load, noted. Pilot extension rule
MET (below) — confirm 156109-156116 run, judged on
full 16.

## Verdict vs prereg (metric binding §14 — miss = NO-GO)
- **PILOT GATE: EXTEND.** Errors 0 both legs, armed
  sat 8/8, tie-break evaluated 8/8 (tied pool 8/8),
  wins 8=8, variety signal present via non-Feared
  sittings 8/8 (>=2) though distinct doors only 1.
  Extension rule frozen; confirm run.
- **GATE: PASS.** Control sat 16/16 (bar >=8/16), 0
  instrument errors both legs, corpus 32/32.
- **MECHANISM: PASS.** Armed picks recorded 16/16 and
  tie-break evaluated 16/16 (bar >=12/16), tied-max
  pool present 15/16 sittings = 93.8% (bar >=50%),
  standings parsed for every offered door 16/16 offers
  (parseRate 1.0, bar >=90%), parseFail 0, downgrade
  offers 0. The one non-tied sitting (156113) had
  Feared strictly highest (100 vs beloved 95) and the
  tie-break correctly left it alone.
- **PRIMARY: FAIL.** Distinct armed doors **2**
  (bar >=3): Beloved 15/16, Feared 1/16. Feared
  **1/16 = 6.25%** of armed sittings (bar <=60%
  pass), sat 16=16 and wins 16=16 (bars >= control-1
  pass). **NO-GO**, classified below. No re-scoring.
  The tie-break did not create variety; it swapped
  the degenerate door — presentation order crowned
  Feared 16/16 in control, why-count scale crowned
  Beloved 15/15 tied sittings armed.
- **SECONDARY: PASS.** Chosen standing = max printed
  standing 16/16 (100%, bar >=90%) — the tie-break
  never overrode a strictly-highest door and never
  left the tied-max pool.
- **GUARDRAILS: PASS (all pooled paired counts,
  absolute).** Starvation 0 -> 0 pooled (bar <=+2),
  per-seed armed <= control+1 on 16/16; vp (people)
  deaths 57 -> 57 pooled (+0, bar <=+10); villages
  lost 0 -> 0. Outcomes identical seed by seed except
  the door walked (same deaths, same days) — every
  door walked won, so the lever cost nothing and
  bought only a different ending.
- **Panel §15:** review_required (16 paired competent,
  120d, DOORTIE declared intervention; compare attached
  doortie-panel-compare.md). Every judged row delta
  exactly 0, no_material_signal (table win/entry/
  sitting 1 -> 1, national 0.8125 flat, community loss
  0 flat, deaths flat); review_required rests only on
  not_observed/insufficient luck rows. Panel =
  instrument, bars = judge; zero delta corroborates
  outcome-identical legs except door walked. (First
  panel before-leg completed in /tmp, then a VM
  restart wiped it before the after-leg; both legs
  re-run into evidence dirs, cases deleted,
  panel.json.gz + compare committed.)

## Autopsy — why the why-count always crowns Beloved
Tied-max pool 15/16 (Feared=Beloved 100/100 on 14,
97/97 on 156107; Witness joining at cap on 4:
156104/106/107/108). Why-count signals on tied
sittings: Beloved 60-121 (viewership + fan favor),
Feared 29-53 (distinct monsters), Witness 9-12
(exposures) when tied. Beloved's signal beat Feared's
on 15/15 tied sittings, usually by ~2x (156101
97 vs 35, 156111 121 vs 53, closest 156110 60 vs 29).
No village story on this substrate makes distinct
monsters outnumber viewership+fan favor, and
exposures are an order of magnitude smaller still —
Witness reached tied-max standing 4 times and could
never win the signal. This is the scale-skew risk
named in the prereg, realized exactly: why counts
are unlike units at unlike scales, so the raw sum is
a disguised door preference (Beloved) even though no
preference was coded. Classification (§14a):
**game-offering / SUBSTRATE-MISSING for door choice**
— the prompt prints no scale-comparable second
signal. Standing saturates (doorchoice), why counts
skew (this arm), audit/epithet/ladder reads are not
in tc.prompt at all. Not CONCEPT-DEAD: variety was
never reachable by any honest prompt-only rule
tested; the one strictly-highest sitting (156113,
feared 100 > beloved 95) shows standing CAN separate
when a door falls short of cap. Not METRIC-BROKEN:
distinct >=3 measured exactly the §13 question, the
offered pool was real (5-6 doors, tied pool 2-3),
and the pilot extension rule (non-Feared >=2) fired
honestly — it just could not distinguish "variety"
from "degenerate door swapped," which is a metric
review note, not a re-score.

## Wall numbers (16 paired, both legs)
Control: national-ever 13/16 (352 national-days),
regional 16/16, lesser-ever 16/16, full-ever 0/16,
sat 16/16 all lesser (sit d90-105), wins 16/16 all
Feared, wave4 16/16, wave5 9/16, median gameDays 90,
villages lost 0/16, vp deaths 57 pooled, starvation
0 pooled, all deaths 1,232.
Armed: identical wall (national 13/16, sat 16/16
lesser, wins 16/16, wave4 16/16, wave5 9/16, median
90, lost 0, vp 57, starvation 0, deaths 1,232) except
door distribution Beloved 15 + Feared 1 (156113,
strictly-highest). Offered doors 5-6/sitting;
tied-max pool 2-3 on 15/16; tie-break changed the
pick on 15/16; downgrades 0. Horizon: latest sit
d105 (156107), no truncation at 120d on this band.

## Sense-test
Different doors DO read differently. Control Feared
(156101 d91): "◈ THE FEARED — \"Look what eating
built.\" The footage plays unasked..." / "You spend
it — the shield, not the sword... Protective terror"
-> mercy finale. Armed Beloved, same village, same
dawn: "◈ THE BELOVED — The audience is chanting. You
don't know the words — it isn't a language with
words — but you know the feeling..." -> "Let the
audience speak." -> "The show becomes the
government... You made popularity into a
constitution". The Beloved walk matches the audit's
own story better than Feared did ("The protected
outnumber the killed; the food truth was shared. The
light road is open." on 15/16 sittings; 9/16 add
"More promises broken than kept") — these villages
are protected/sharing/audience-capped, and Beloved
is plausibly their door. But it is the SAME door for
every village regardless of story variation, and the
beats are template-identical across all 15 Beloved
wins (same chanting opener, same last choice, same
constitution finale; names/cast vary in beats the say
bucket mostly doesn't capture). Flags: (1) Beloved
beat template identical across seat/scale/story —
same class as doorchoice's Feared template flag;
(2) no villager voice reacts to the door choice
itself — System/audit-legible, village-silent (same
as doorchoice/waitfull flags); (3) 156107 say bucket
hit its 600 cap on rerun-fight spam and captured no
door lines — instrument note, corpus counters still
complete. The chosen door matches the village story
in aggregate and contradicts variety in particular:
a player whose village kept the list (Witness tied
at cap 4x) or faced 53 distinct monsters (156111)
still walks Beloved because viewership arithmetic
says so.

## Village assessment
Who thrived: all 16 villages sat lesser and won;
13/16 reached national, none full (deed/capstone
legs still bind — waitfull's blank, untouched here);
156110/114/115 won lesser from regional-only.
Who died: nobody's village — 0 lost, vp deaths 57
pooled, 0 starvation. The blank documented, not
filled: door variety is blocked in the game's
offering, not in policy choice. Two honest
prompt-only rules have now been measured — highest
standing (Feared 8/8) and why-count tie-break
(Beloved 15/15 tied) — and each crowns one door
because the printed reads saturate or skew. §13
playstyle balance remains unmeasurable on this
substrate: wins are plentiful (16/16), doors offered
are plentiful (5-6), but no player-visible read
separates the strongest doors comparably.

## Recommendation
Do NOT flip DOORTIE (or DOORCHOICE) default ON (no
flip rule was frozen; DOORTIE swaps the degenerate
door, it does not create variety). Keep both
env-gated OFF as measured instruments — their
counters are how saturation + skew were proven.
What would actually unblock door choice, in order:
(1) game-side, Steve-call: print uncapped standing
(or a normalized second read per door) in the offer
prompt — the audit already prices ascension/overtime
aloud; an uncapped number changes what the player
sees, so it is his call, not a policy arm. (2)
game-side: print the audit road / epithet / ladder
track shape INTO tc.prompt, making a story-matching
tie-break honestly readable (today those reads exist
only as say lines / preview, outside the prompt).
(3) policy-side only if (2) lands: tie-break by
story match (light road + Talk-heavy -> Beloved/
Witness, Fight-heavy -> Feared) with the same bars.
Do not run another raw-count variant; do not
re-score this band. Findings for coordinator below.

## Findings for coordinator (not edited into goal files)
- [open] 2026-12-05 — table/door-choice — printed
  standing saturates AND why-line counts are
  scale-incomparable (beloved signal 60-121 vs feared
  29-53 vs witness 9-12; beloved won 15/15 tied
  sittings, distinct doors 2 vs bar 3). No honest
  prompt-only tie-break exists; uncapped standing or
  a printed normalized/story read in tc.prompt is
  needed (steve-call: changes what player sees).
  (sim-doortie-a evidence)
- [open] 2026-12-05 — table/voice — Beloved beats
  template-identical across 15 wins; no villager
  voice reacts to door choice (village-silent choice,
  same class as feared/waiting flags). (sim-doortie-a)
- [open] 2026-12-05 — instrument — say bucket 600
  cap lost door lines on 156107 (rerun-fight spam);
  counters unaffected. Consider door-beat priority in
  say capture. (sim-doortie-a)

## Metric review (§14)
Metrics held; pooled-count guardrails behaved (all
zero deltas). Two notes for the next prereg: (1) the
pilot variety signal ">=2 non-Feared" cannot
distinguish variety from a swapped degenerate door —
future door arms should require >=2 distinct at pilot
extension, or extend only to confirm a distinct-door
signal. This arm honored the frozen rule and spent
the confirm; the confirm did add the strictly-
highest sitting (156113) and the 15/15 sweep count,
so it was not wasted, but the rule should tighten.
(2) §14b pool sizing must check signal separation
across the tied pool, not just pool presence — the
old-band probe (153101: beloved 104 vs feared 46)
already showed the skew; a probe across all 8 old
prompts would have sized it before the pilot, load
permitting. Telemetry: attempted vs scale-wall
baseline — REFUSED (recorder-corpus, exit 2,
expected); baseline NOT rolled.
Convergence: converging — sitting/winning is solved
on this substrate (16/16), door choice is blocked on
the game's printed reads (standing saturation +
why-count skew + story reads outside the prompt);
scale-onramp not converged until a printed
comparable second read exists and full seats convert
at rate (waitfull blank).
