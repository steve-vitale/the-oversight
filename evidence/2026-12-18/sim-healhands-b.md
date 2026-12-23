# sim-healhands-b — evidence (shaped pilot, adoption finish)

Run fleshout-loop-b-20261218T2130Z (stale-lock recovery of dead
1930Z run), axis winnability-chain. Prereg frozen before sims:
evidence/2026-12-18/sim-healhands-b-prereg.md (706f64de3); lever+
instruments 0a5e547f9, proof 39/39, analyzer selftest 8/8.
Adoption: before leg 8/8 and after leg 5/8 were uncommitted from
the cancelled worker; labels validated on all 13 (FF '3' both,
HEALHANDS absent control / '1' treatment, competent, anchor
0a5e547f9, 0 instrument errors) before trusting. Only missing
after seeds 253187/253192/253193 were run, committed driver,
env -i, FRAGILEFLOOR=3 HEALHANDS=1 SECONDLINK_CENSUS=1, 150d.

## Substrate honesty

SHAPED substrate: sickconfirm-selected fragile seeds
253107,253109,253124,253172,253175,253187,253192,253193, paired
FRAGILEFLOOR=3 both legs, competent, 150d death-aware. Sole
delta HEALHANDS absent vs =1. Shaped != organic; NO organic or
convergence claim; no new seed band. Convergence state: parked
(NO-GO below). NO flip either way (prereg).

## Verdict vs frozen bars (§14 binding, no re-score)

Engagement(seed) = sickExemptions + sickSelfExemptions +
carePicks + hhCarePicks + hhFolkCarePicks (verbatim prereg).
Low-engagement (control): sick-present seed-days >=5 AND
control engagement <=10 → 253107 (6 days, eng 9), 253187
(18 days, eng 4).

Primary:
- (i) PASS: hhCarePicks 70 + hhFolkCarePicks 45 = 115 >= 8;
  8/8 seeds with hhCare+hhFolkCare > 0 (>=4 required).
  hhPulls 176, hhFolkExemptions 113.
- (ii) PASS: low-engagement pooled T 47 > C 13; gains
  253107 +15, 253187 +19 (each >=3 required for at least one).
- (iii) FAIL: sickness people deaths T 8 > C 4 (bar T <= C).
  Concentrated: 253175 T4/C2, 253193 T3/C1, 253187 T1/C1,
  rest 0/0. This is the sole primary miss.

Guardrails: ALL PASS. lost T2 <= C2+1; national T6 >= C7-1;
wins T6 >= C6-1; people T42 <= max(54*1.10, 54+6)=60;
subsistence T8 <= C7+3; median survival T90 >= C91.5-7.
Wave5-faced reported not a bar: T0 vs C1; faced-or-won-early
T6 vs C7 alongside.

Validity: PASS. 8/8 both legs, labels exact, competent,
0 instrument errors, proof 39/39 incl. off-identity,
analyzer selftest 8/8.

**VERDICT: NO-GO PRIMARY** (analyzer class NO-GO PRIMARY).
Mechanism engaged strongly and guardrails held, but the frozen
no-sickness-harm bar missed 8>4. Per prereg: family stays
parked, fast kill honored, no re-score, NO flip. GO would have
earned a fresh-screen confirm; it does not.

Kill classification (§14a): CONCEPT not dead on mechanism
(engagement moved exactly where aimed, incl. both
low-engagement seeds), but the arm as staged fails its harm
bar — parked as NO-GO; any return needs a new mechanism/prereg
addressing sickness deaths, not a re-run of this lever hoping
for a friendlier draw. Not metric-broken: sickness deaths are
the outcome the lever exists to prevent; bar was fair.

## Wall numbers (shaped, both legs n=8)

Control: national 7, table offered 8, sat 6 (full 0, lesser 6),
wins 6, wave4 unlock 8, wave5 unlock 1, wave5 faced 1,
faced-or-won-early 7, median survival 91.5d, lost 2,
people deaths 54, sickness 4, subsistence 7, engagement 304,
idle objective-days 2106, floor picks 477.
Treatment: national 6, table offered 8, sat 6 (full 0,
lesser 6), wins 6, wave4 unlock 6, wave5 unlock 1, wave5
faced 0, faced-or-won-early 6, median survival 90d, lost 2,
people deaths 42, sickness 8, subsistence 8, engagement 362,
idle 1969, floor picks 312.
Filler share C 0.114 / T 0.115.

## Panel (§15, instrument not judge)

healhands-b-panel.md/.json + before/after .json.gz attached.
Decision: review_required (exit 2). Table win/entry/sitting
0.75 both legs; national 0.875→0.75 regression_watch; village
deaths/run 63.625→58; deaths/100d 70.6→74.7 regression_watch;
community loss 0.25 both. Many metrics not_observed (pseudo-
panel from field corpus). Panel does not override frozen bars.

## Telemetry

Attempted vs scale-wall baseline; recorder refusal verbatim,
never rolled:
"telemetry-check: refusing recorder-corpus input: all 8
--current rows carry top-level anchorCommit, so they are sweep
recorder rows, not runs. Recorder corpora are compared with
sweep-compare tables, never against a run baseline here. Pass
--allow-recorder-corpus for a same-shape recorder-vs-recorder
compare, or --update-baseline to reseed a baseline from these
files." (exit 2)

## Sense-read (voiced folk/heal lines)

Corpus capture gap (finding): the HEALHANDS goalLines are NOT
recorded in the per-seed JSONs — exact-phrase grep over all 16
files returns 0 for folk/pull lines; driver captures
objectiveDaily kinds + sysSays/vetSays only, not objective
goalLines. Sense verdict therefore rests on the proof-pinned
lines (scripts/test-healhands-b.js FOLK_RE/PULL_RE, green) +
code read, disclosed as such — not on corpus transcripts.
Folk lines never claim medical skill: "Bins thin, kin
feverish. I can't doctor, but I can sit with them." / "Others
bring food in. I'll keep the sick company and the cloth cool."
/ "No healer's training in me — just hands, and they're
staying here." That is people sitting with the sick, canon
DISEASES.md folk tier (anyone can tend, uncertain), not spam:
deterministic vid+day variant, capped 2 folk exemptions/
village-day, sick named only when sick present, alignment
strip removes the line if the objective changes. Pull lines
("Bins can spare me today. The fever can't — I'll stay with
the sick.") truthfully require fed bins + sick + fresh belief.
No robotic repetition observable in what is captured; the
un-captured voice is itself the blank (below).

## Village assessment

Who thrived/died: 6/8 won both legs (lesser seats), 2/8 lost
both legs — but not the same villages in spirit: 253175
collapsed far earlier under treatment (48d regional wave3 vs
89d national wave5 control; sickness 4, starvation 3) and
253187 died earlier too (56d vs 78d; starvation 4, wounds 3,
sickness 1) despite folk care picks 13 there — hands sat with
the sick while bins emptied. Conversely 253192 (no sick days
in control) got hhPulls 72 / hhCare 26 late (days 82-86 sick)
and still won national; 253124 unlocked wave5 under treatment
(control wave4) and won. People deaths fell overall 54→42
yet sickness deaths doubled 4→8: fewer violent/contest deaths,
more fever deaths — the lever trades presence at home for
whatever those hands would have prevented elsewhere, and
presence alone (folk tender, no cure channel) does not cure.
Missing capability: a cure/tend channel behind the sitting —
folk presence without medicine, diagnosis, or medic-duty
cure does not move sickness mortality; on 253175/253187 it
coincided with starvation. Blank filled: none shipped (NO-GO,
no flip); blank documented: heal-hands engagement is real and
aimed (low-engagement seeds +15/+19) but insufficient/harmful
on the sickness outcome as staged.

## Metric review

Metrics held as judge; no re-score. Notes for a future prereg
(not this run): (1) engagement counts picks, not tend/cure
events — a successor should bind to actual villagerCareTick
tend/cure outcomes per sick-day; (2) sickness deaths n=4 vs 8
on 8 shaped seeds is small-count — the bar was frozen and
fair, but a fresh-screen confirm design should power the
sickness bar explicitly; (3) wave5-faced vs faced-or-won-early
again diverged (0/1 vs 6/7) — keep reporting both, neither a
bar here; (4) voice capture: goalLines must be recorded in
corpus for a true sense-read.

## Findings for coordinator (do not edit hidden_files here)

- [open] 2026-12-18 — healhands — NO-GO PRIMARY sickness 8>4
  sole miss; mechanism 115 hh care picks 8/8 seeds, low-eng
  47>13, guardrails all pass; family parked, no flip
  (sim-healhands-b evidence).
- [open] 2026-12-18 — instruments — objective goalLines
  (folk/pull/care voice) not captured in field corpus;
  sense-reads of voiced objective lines rest on proof pins
  only. Add goalLine capture to driver recorders.
- [open] 2026-12-18 — medic — folk tender presence without a
  cure channel coincided with starvation on 253175/253187;
  sitting-with-sick needs medicine/diagnosis behind it or a
  food-labor guard stronger than cap 2.
- [open] 2026-12-18 — panel — pseudo-panel many metrics
  not_observed; review_required; national regression_watch
  0.875→0.75 on shaped n=8.
