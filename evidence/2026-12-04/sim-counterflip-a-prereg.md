# Counter-answer enriched flip re-judge — PRE-REGISTRATION (arm sim-counterflip-a)

Run: fleshout-20261205T0215Z (Loop A), back-to-back round 2.
Axis: scale-onramp. Base: master 141e07d31 (stallprobe DIAG-GO
3/3 evidence tip). Committed BEFORE any judged sim in this arm.
Bars bind (§14 metric binding): a miss is NO-GO / NO FLIP, never
re-scored against a friendlier metric. Metric review in evidence,
for the NEXT run only.

## Question
Pairconfirm2 (counter-enriched, 16 seeds) passed its primary big
(clearance 7/7, second links 15 vs 9, via-raise 42 vs 24, deaths
down) but was HELD on a starvation COUNT guardrail (6 vs allowance
5, one death over). Counterrejudge on fresh 150301-150316 was
VACUOUS (0 counters — band luck, per stallprobe DIAG-GO 3/3:
known-stall seeds stage+stall talk-only on current substrate,
pending 144/135/146d; paired cleared all, pending days 425->4,
second links 6/8->8/8). This arm is the enriched flip re-judge
stallprobe's metric review called for: known-stall seeds + fresh,
validity gate on counter incidence, starvation in RATE form
(counterrejudge's preregistered <= talk+0.15/100d), panel
community-loss guardrail (stallprobe panel living-NPC
regression_signal carried as watch). Decision: flip
COUNTER_ANSWER default ON, or not. Nothing else flips:
COMPETENT_TALK stays a separate flag, set on both legs here.

## Grounding (read before writing)
- docs/CANON.md manifest; docs/SCALE.md (scale ladder canon:
  village->regional->national->global, polity = primary + >=3
  seasoned subordinates, counter-offers via pendingCounter);
  docs/MEASUREMENT.md §§9-12,14-15 (pilot gate, death-aware
  horizons, prereg, metric binding, balanced panel).
- evidence/2026-12-04/sim-stallprobe-a.md (DIAG-GO 3/3),
  sim-pairconfirm2-a.md (HELD, starvation count),
  sim-counterrejudge-a.md (VACUOUS, rate clause proposed).
- Code: scripts/policies/competent.js counterAnswerOn() =
  process.env.COUNTER_ANSWER === '1' (default OFF; that function
  is where the default lives — policy-side, no src/js).
  answerPendingCounter: sweeten (1,500 kcal) if pantry >=12,000,
  else walk; never accept-as-subordinate on the raise path.
  hierarchy proposeLink judge bands: >=55 accept, 35-54 counter
  stages (pendingCounter, blocks all new proposes), <35 decline.

## Seeds: 16 paired = 3 known-stall reuse + 13 fresh, 150d
Known-stall deliberate reuse, named: 150261, 150270, 150274
(counters 3/3 in pairconfirm2 AND stallprobe on current
substrate; enrichment is the point — a blind fresh band staged
0/16 in counterrejudge and 0/5 fresh in stallprobe).
Fresh: 150501-150513 (13 seeds).
Freshness check (local_seed_band_freshness skill), run before
writing this file, scope = all dated preregs + evidence sim
notes + corpus filenames + goal hidden_files top-level docs:
- `git grep -l -E '15050[1-9]|15051[0-3]' -- 'evidence/*/sim-*-prereg.md' 'evidence/*/sim-*.md'` -> ZERO files.
- `git ls-files evidence | grep -E '15050[1-9]|15051[0-3]'` -> ZERO corpus files.
- `grep -rln -E '15050[1-9]|15051[0-3]' ~/workspace/goals/the-scattering-roguelite-survival-game/hidden_files/*.{md,txt,json}` (top level) -> ZERO hits.
No forbidden/contaminated list names this band in the searched
scope. Proof seed 150299 (outside judged set, prior arms' proof).
Pilot subset (§9): 8 seeds = 3 known-stall + first 5 fresh
(150501-150505), both legs, run FIRST as sniff test; pilot cells
are part of the 16-seed corpus (same driver/flags/horizon), not
a separate throwaway band. Pilot sniff rule, frozen: proceed to
the remaining 8 fresh seeds ONLY if pilot talk-only stages
>=2 counters including >=1 known-stall seed. If pilot sniff
fails, STOP: no confirm spend, verdict INSUFFICIENT-DATA /
NO FLIP, evidence records the pilot. (Stallprobe makes failure
unlikely; the gate exists so a substrate shift cannot consume a
confirm.)

## Legs / horizon / flags
150d death-aware (§10 reachability lever; stallprobe/pairconfirm2
median 150d, stalls pending 124-146d — shorter truncates the
phenomenon). Competent policy verbatim + talk, policy-side only.
- talkonly: COMPETENT_TALK=1, COUNTER_ANSWER=0 (explicit off,
  pinned by driver — NOT merely unset, so the leg means the same
  thing before and after any default flip).
- paired: COMPETENT_TALK=1, COUNTER_ANSWER=1.
- Both legs pinned: TIERSTRIKE=1, PARTYSTART=1 (current defaults,
  stated not assumed); RAISER_SEAT unset/deleted by driver.
Only difference between legs is COUNTER_ANSWER.

## Frozen bars (all must pass to flip)
GATE (validity, full 16 talk-only): counters stage on >=3 seeds
  including >=2 of the 3 known-stall seeds. Gate fail =
  INSUFFICIENT-DATA, NO FLIP (never GO/NO-GO on the lever).
PRIMARY (both):
  P1 pending-counter days (sum over seeds, paired) down >=80%
     vs talk-only: paired <= 0.20 x talk-only.
  P2 second links paired >= talk-only (count of seeds with a
     second link formed).
GUARDRAILS (all):
  G-starv starvation RATE paired <= talk-only + 0.15 per 100
     village-days (rate form, counterrejudge clause; replaces
     pairconfirm2's count form — proposed between runs, §14).
  G-deaths total deaths/100 village-days paired not worse than
     talk-only by >2.0 (paired <= talk-only + 2.0).
  G-panel balanced panel (§15, 16 seeds competent 150d, before
     talk-only env / after paired env, COUNTER_ANSWER declared
     intervention): NO regression_signal on "Community loss
     (engine loss or sustained empty roster)". Panel is
     instrument, not judge (§15) except this one pre-registered
     clause; stallprobe's living-NPC regression_signal
     (8.68->8.28) is a named WATCH, reported, not a bar.

## Flip rule (pre-registered)
- GATE + PRIMARY + GUARDRAILS all pass => FLIP GO: change
  counterAnswerOn() in scripts/policies/competent.js so default
  is ON and COUNTER_ANSWER=0 is the explicit opt-out
  (process.env.COUNTER_ANSWER !== '0'); update the gate comment;
  proof test shows default-on (unset), opt-out (0), explicit-on
  (1) observable behavior; commit message carries [needs-eyes]
  (behavior/feel: the competent scholar now answers tables by
  default). No src/js change; COMPETENT_TALK untouched.
- Any bar fails => NO FLIP: no policy/src default change; verdict
  named (INSUFFICIENT-DATA if gate fails; NO-GO/HELD naming the
  failed clause otherwise, kill taxonomy §14a if applicable).
Evidence + corpus + panel land on any verdict.

## Instruments
Copy-not-edit stallprobe driver/analyzer/proof -> counterflip
versions (scripts/counterflip-driver-20261204.js,
counterflip-analyze-20261204.js, test-counterflip-a.js); corpus
evidence/2026-12-04/perseed-counterflip-a/. Changes vs stallprobe
copy, declared here: seed set (3 known + 150501-150513); verdict
function = frozen bars above (pure, fixtured GO / gate-fail /
each-clause-fail); driver pins COUNTER_ANSWER=0 on talkonly;
counterSays capture keeps stallprobe answer-line fix (gift talks
| takes the food | walk away from | take .*'s terms | can't cover
the sweetener, no bare 'counter') and drops the bare
'table is set' alternative IF trivially separable — staging line
also carries "won't bow"/"they'll TAKE", galactic invitation
("THE TABLE IS SET") carries neither; proof fixtures must show
staging captured, galactic line NOT captured, decoys rejected.
If not trivial, keep and note in findings.
Proof scripts/test-counterflip-a.js BEFORE corpus, must pass
AFTER corpus too: driver flags, capture fixtures, analyzer
verdict fixtures (every clause), staged-counter live
clear-vs-stall observable effect, determinism, overwrite
refusal, and (only meaningful post-flip, asserted conditionally
on the shipped default) default/opt-out behavior. Encounter-gear
rule: staged fixture uses a survived village's fat pantry
(>=12,000 kcal bar), as prior arms.
Balanced panel §15 as in G-panel; attach compare .md/.json +
panel .json.gz pair; cases/ cache stays in /tmp, never committed.
Telemetry check vs scale-wall baseline per body step 10; report
LOUD lines, do NOT roll baseline on refusal.
Sense-test transcripts both legs (SENSE-TESTING LAW): counter
staging, answer lines, formation lines, and the unanswered-
counter silence blank — quote lines, judge people-ness.

## Wall numbers reported every leg (not bars)
national / table-sittings / wins, wave-4 / wave-5 unlocks,
median survival, regional count, polities (polityEver), second
links + via-raise, link total, deaths/100d (total + villager),
starvation rate, propose judgment bands. Village assessment:
who thrived/died/stalled and why, blanks filled/documented.

## Convergence
FLIP-GO | NO-GO (clause named) | INSUFFICIENT-DATA (gate/pilot).
