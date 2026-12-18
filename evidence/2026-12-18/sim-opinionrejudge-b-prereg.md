# sim-opinionrejudge-b — prereg (frozen before pilot sims)

Arm sim-opinionrejudge-b, run
fleshout-loop-b-20261218T2230Z, axis winnability-chain
blank (1). Base a18ce4112. Canon read: docs/CANON.md
(no hierarchy/charter canon doc exists — hierarchy.js
opinion header + courtship wraps are the canon, as the
opinionwarm prereg noted), docs/MEASUREMENT.md
§§9-12,14-15, evidence/2026-12-18/sim-opinionwarm-b.md
+ sim-opinionwarm-b-prereg.md.

## Why this arm exists (successor, not re-score)

sim-opinionwarm-b pooled NO-GO, kill taxonomy
METRIC-BROKEN: primary reach 0->7 PASS, GATE+GUARDRAILS
PASS, SENSE failed solely on the study-trust audit. The
policy gate requires trust>=10 at the moment of study
(scripts/policies/competent.js courtWarmVerb), but the
analyzer audited trustAfter, recorded after the study
tick and walk home; 5/51 studies (both legs, control 3 /
treatment 2) showed trustAfter=2 vs the usual 12, an
exact -10 landing during/after study. §14 binds: that
corpus stays NO-GO. This arm is the metric-review
successor the opinionwarm evidence proposed: same bars,
corrected audit field, fresh band, plus the voice
variation its sense-read asked for. No flip in this arm
regardless of verdict — a pooled GO earns a flip arm
next run only.

## Build (only these files)

(a) trustAtStudy instrumentation: competent.js
courtWarmVerb records entry.trustAtStudy = ov.trust at
the moment of study (immediately before the
studyVillageCodex call, after talk/share); null when no
study is attempted. Analyzer audits trustAtStudy
(studied => trustAtStudy present and >=10; missing =
sense bad). trustAfter stays recorded and reported,
never gated.
(b) Regard voice variation (src/js/hierarchy.js,
OPINIONWARM=1 only, off = exact identity): the single
verbatim template becomes >=3 truthful variants chosen
by how (talk/share) and how much this verb has already
given that village (early/mid/late), each still voiced
with "Opinion +N, now M" and only claiming what the
scholar witnessed at that fire. No numbers, caps,
gates, or policy behavior change.
Files: src/js/hierarchy.js, scripts/policies/competent.js,
opinionrejudge driver/analyzer/panel/test scripts only.
Loop A live on win-plan.js — win-plan.js/table.js/
conversation.js/villager-objectives.js untouched.

## Design of run (§§9-11,15)

Paired pilot 8, identical seeds, shipped defaults
otherwise (clone of opinionwarm-b-driver flag
discipline): BOTH legs TRADEPEER=1 + CHARTERCOURT=1 +
COURTWARM=1, sole delta OPINIONWARM absent vs =1.
Horizon 150d death-aware (bonds season 30d,
national/table/wave5 guardrails, median sit ~d93).
Seeds pilot 274201-274208, extension 274209-274216
(pooled 16) ONLY if pilot extension passes; else
killed-at-pilot, extension unspent. Band whole-token
verified unused: git grep -w -E '2742(0[1-9]|1[0-6])'
over tracked files (incl .json) — no hits; rg -w over
hidden_files md/json — no hits. 267/268/269/272/273
bands avoided.

## Bars (binding, §14) — opinionwarm verbatim except
## the two named corrections

Primary metric (ONE), courtwarm definition verbatim:
distinct villages reaching opinion>=10 while known +
unlinked + pre-national (daily census), summed over
seeds. Secondary: proposals/bonds by timing, trips/
arrived/studies/gift, opinionwarm voiced gains, max
unlinked opinion, blocked-walk reasons, trustAfter
distribution (reported, not gated).

- GATE: instrument errors 0, residual 0, flags exact
  (TRADEPEER/CHARTERCOURT/COURTWARM=1 both legs;
  OPINIONWARM absent control / =1 treatment).
- SENSE: every trip target known+unlinked+opinion<10
  at trip; arrived <=6/seed; attempts <=12/seed; >=2d
  arrived spacing; gift <=800/trip, <=2,400/seed; study
  only trustAtStudy>=10 and book unhonored
  [CORRECTION 1: trustAtStudy, not trustAfter];
  per-trip opinion gain <=8 (talk2+share3+study3);
  opinionwarm voice lines truthful (carry Opinion +N,
  now M); >=2 distinct regard templates in treatment
  if >=6 voiced lines [CORRECTION 2: voice variation];
  proposals opinion>=10 under CHARTERCOURT rules;
  lines quoted and judged (people courting a neighbor,
  not spam).
- PILOT EXTENSION (n=8): primary >=3 AND >=control+3,
  seeds with primary>=1 >=control+2, GATE+SENSE+
  GUARDRAILS.
- POOLED GO (n=16, only if extension passed): primary
  >=6 AND >=control+5, seeds>=1 >=5 AND >=control+3,
  GATE+SENSE+GUARDRAILS.
- GUARDRAILS (both stages): national/wins/sat/full/
  wave5-faced-or-unlocked >=control-1 each, lost
  <=control+1, median gameDays >=control-5, people
  deaths <=max(+10%, +5). GO with breach is NO-GO.
- Wall reported every leg: national/table sat/full/
  wins, wave4/5 unlock+faced, median survival, lost,
  people deaths by cause, bonds/charters by timing.
- No flip: OPINIONWARM stays opt-in regardless; a GO
  earns a flip arm next run.

Kill taxonomy (§14a) named in evidence if NO-GO:
CONCEPT-DEAD, METRIC-BROKEN, SUBSTRATE-MISSING.
Metric review mandatory; no re-scoring.

## Instruments

Driver scripts/opinionrejudge-b-driver.js (clone
opinionwarm-b-driver), analyzer
scripts/analyze-opinionrejudge-b.js (--selftest incl
broken control: studied with trustAtStudy<10 or missing
is flagged; trustAfter<10 with trustAtStudy>=10 is
not), proof scripts/test-opinionrejudge-b.js BEFORE
corpus (off identity, trustAtStudy capture incl broken
control, >=3 voice variants truthful), panel builder
scripts/build-opinionrejudge-b-panels.js (§15 compare
attached; panel is instrument, bars are judge),
telemetry-check vs scale-wall baseline (quote refusal
verbatim if recorder-corpus; never roll baseline).
Corpus evidence/2026-12-18/perseed-opinionrejudge-b/.
Convergence: converging | converged | parked |
killed-at-pilot.
