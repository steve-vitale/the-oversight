# sim-opinionwarm-b — evidence (adoption finish)

Arm sim-opinionwarm-b, Loop B run
fleshout-loop-b-20261218T2130Z (stale-lock recovery of the
dead 1930Z run), axis winnability-chain. Frozen prereg:
evidence/2026-12-18/sim-opinionwarm-b-prereg.md (2ff7c43ad,
before pilot); build da4721eb4 [needs-eyes]. Canon read:
docs/CANON.md — no hierarchy/charter canon doc exists;
hierarchy.js opinion header + courtship wraps are the canon
(as prereg noted). docs/MEASUREMENT.md §§9–12, 14–15 read.
Adoption: the original worker timed out with the pooled
corpus uncommitted; this finish validated and judged it.
No sims were re-run.

## Verdict: NO-GO (pooled), kill taxonomy METRIC-BROKEN

Primary, GATE and GUARDRAILS all pass at n=16. SENSE fails
on the frozen analyzer's study-trust audit, in BOTH legs,
on extension seeds only. §14 binds: a GO met with a sense
breach is NO-GO, and re-auditing the same corpus with a
friendlier field after seeing the numbers would be
re-scoring. OPINIONWARM stays opt-in; no flip is earned
under the frozen bars. Convergence state: **parked**
(metric-broken; returns only under a new prereg with a
corrected instrument, fresh band).

## Corpus validation (adoption)

- 32/32 per-seed files present, seeds 269201–269216 ×
  control/treatment, filename seed/leg matches in-file
  seed/leg on every file, instrumentErrors 0 everywhere.
- Analyzer re-run (scripts/analyze-opinionwarm-b.js,
  --selftest 6/6) reproduced
  opinionwarm-b-pilot-analysis.json and
  opinionwarm-b-pooled-analysis.json byte-identical
  (diff clean). Proof scripts/test-opinionwarm-b.js 10/10.
- Flags exact both legs (analyzer flagsOk): TRADEPEER=1,
  CHARTERCOURT=1, COURTWARM=1 both; OPINIONWARM absent
  control / =1 treatment; control voiced 0 opinionwarm
  lines (off = identity in corpus, not just in proof).

## Bars, judged frozen

Primary (one): distinct villages reaching opinion>=10
while known + unlinked + pre-national, summed over seeds.

### Pilot (n=8, 269201–269208) — extension PASS

- Primary: control 0 → treatment 3 (269202 Stonebridge,
  269207 Ashford, 269208 Ashford; each max unlinked
  opinion 11). Bar >=3 and >=control+3: PASS exactly.
  Seeds with reach>=1: 0 → 3, bar >=control+2: PASS.
- GATE PASS (errors 0, residual 0, flags exact).
- SENSE PASS (cwSenseBad 0=0, proposal senseBad 0,
  owVoiceBad 0; 31 voiced lines, all truthful).
- GUARDRAILS PASS (wall below; every term inside).
- Extension was therefore legitimately spent.

### Pooled (n=16) — primary PASS, SENSE FAIL → NO-GO

- Primary: control 0 → treatment 7 (269202, 269207,
  269208, 269209, 269211, 269212, 269214; one fire each,
  max opinion 11 every time). Bars >=6, >=control+5:
  PASS. Seeds reach>=1: 0 → 7, bars >=5 and >=control+3:
  PASS.
- GATE PASS.
- GUARDRAILS PASS (wall below).
- SENSE FAIL: cwSenseBad control 3, treatment 2, all five
  the same note, `study trust<10`: control 269214
  village_1 (d12), 269215 village_2 (d9) + village_3
  (d16); treatment 269215 village_2 (d9) + village_3
  (d14). Every other sense term is clean both legs:
  targets known+unlinked+opinion<10, arrived <=6/seed
  (max 6), attempts <=12/seed (max 12), >=2d arrived
  spacing, gift 0 <=800/trip and <=2,400/seed, per-trip
  opinion gain <=5 <=8, proposals all opinion>=10 under
  CHARTERCOURT rules (senseBad 0), 65/65 voiced lines
  carry truthful `Opinion +N, now M` (owVoiceBad 0).

### Why METRIC-BROKEN, not CONCEPT-DEAD

The policy can only study through the gate
`(ov.trust || 0) >= 10 && !ov._codexOpinionGiven`
(scripts/policies/competent.js courtWarmVerb) — trust at
the moment of study was >=10 by construction in all five
flagged trips. The analyzer audits `trustAfter`, recorded
after the study's tickAction(128) and the walk home; in
exactly these five of 51 studies (both legs, same seeds
269214/269215 — pre-existing courtwarm substrate, not the
OPINIONWARM verb: control has more flags than treatment)
trustAfter reads 2 instead of the usual 12, an exact −10
that lands during/after the study, not before it. The
frozen sense term "study only trust>=10" was satisfied in
the world and failed only in the audit field. That is the
§14a METRIC-BROKEN shape: the instrument measured a
post-hoc field, so the pooled bar could not pass
regardless of the lever's merit. It does not rescue this
run — NO-GO stands, no re-score — but the concept is not
dead: the verb fired, opinion moved, reach went 0→7.

## Wall (every leg)

Pilot n=8, control → treatment: national 5→7, table
sat 6→8, full 1→1, wins 6→8, wave4 8→8, wave5
(faced-or-unlocked) 5→5, median gameDays 93→94, lost
2→0, people deaths 69→55 (bar <=76).

Pooled n=16, control → treatment: national 12→13, sat
14→16, full 2→2, wins 14→16, wave4 16→16, wave5 8→10,
median 93→92 (bar >=88), lost 2→0, people deaths
103→97 (bar <=114). Starvation deaths 6→2. Death causes
pooled treatment, top: the wild 27, monster 19, a
stranger 8, a wound that wouldn't close 8, sickness 5,
contest 5, ambush 5. Control top: the wild 25, monster
21, wound 9, sickness 7, starvation 6. Ordinary villages
on this substrate mostly sit and win either way; the
treatment delta is two fewer collapses and two more
wave-5 facings, inside guardrails, not a wall claim.

Secondary pooled, control → treatment: courtwarm
attempts 58→132, arrived 26→65, studied 26→25, gift
0→0 kcal, blocked 32→67 (every blocked attempt
"still-traveling dist 3–8"; zero fight blocks).
Proposals 6→5, early (pre-regional, leadLinks>=2) 0→4,
bonds formed 6→5, seeds with maxBonds>=1 3→5, >=3
1→0, seasoned bond-days 58→215, charter-ready days
0→0, eligible days 7→2. Max unlinked opinion per seed:
control [3,5,8,3,0,0,3,9,3,7,8,3,3,5,3,0], treatment
[9,11,9,9,0,5,11,11,11,7,11,11,9,11,9,8].

## Sense-read (SENSE-TESTING LAW)

Voiced lines, treatment, quoted verbatim:

- "Stonebridge's regard for Haven warms — they ask after
  your people by name now. (Opinion +2, now 2.)" (269202
  d4), then d6 "now 7", d8 "now 9", d10 "now 11" — same
  sentence four times in seven days at one fire.
- "Thornfield's regard for Haven warms — they ask after
  your people by name now. (Opinion +2, now 2.)" (269215
  d9).
- "The Hungry Road II's regard for Haven warms — they ask
  after your people by name now. (Opinion +2, now 7.)"
  (269216 d61), then d63 "now 4" — opinion fell between
  visits and the line honestly says so; the number is
  never a lie.

Judgment: the behavior reads as courting a neighbor —
the scholar walks over every other day, sits, talks,
studies their book once, and the fire warms by nameable
steps until Haven can ask early: the four early proposals
all land at opinion exactly 11, d14–d23, rank village,
leadLinks 2 (269209 Emberhold d14, 269207 Ashford d17,
269208 Thornfield d20, 269215 Ashford d23), where control
proposals wait until d36–d87 at regional/national. That
is people-shaped. The blank is the voice: one template
for every visit, "ask after your people by name now"
already on the first +2 before the book is studied, no
variation by visit count, trust, or who is at the fire.
It is honest but it is a stamp, not a person — a
needs-eyes polish item for any flip arm, not spam in the
mechanics (caps held: <=6 arrived, >=2d spacing, gain
<=5/trip, lifetime/diminishing never even reached).

Untested in corpus: the share verb never fired — pack
before gift maxed at 540 kcal across 91 arrived trips,
never the >=1,400 gate, so gift 0 both legs and all 65
voiced lines are talk +2. Share +3, day cap, diminishing
and lifetime cap are proof-covered only
(test-opinionwarm-b.js 6–8). Talk alone carried reach.

## Village assessment

Who thrived: treatment sat 16/16 and lost nobody's
village; the two control collapses are the same seeds
treatment saves — 269206 control lost d55 (2 living,
pantry 0, scholar starved d52) vs treatment national,
won d94, 8 living; 269207 control lost d59 (5 living,
pantry 0, deaths to alien/sickness/combat/the wild/a
stranger) vs treatment won d99 with one person death
all run (d96, the wild). That is perturbation-scale
evidence, not a survival claim — the verb does not feed
anyone; different trip timing re-rolls the village's
luck. Who died: pooled treatment still buried 97 people
(6.1/run), mostly to the wild and monsters; warming a
neighbor does not soften the door. What was missing:
a third seasoned bond — treatment formed earlier, warmer
single bonds (seasoned days 58→215) but never a 3-bond
seed and charter-ready days stayed 0; reach opens the
early ask, it does not finish the charter road. Blanks
filled: the opinion verb courtwarm lacked now exists and
moves a chosen fire 0→11 in four visits. Blanks
documented: share never fires at real pack sizes;
blocked walks burn the attempt budget (269210 treatment:
12 attempts, 0 arrived, still-traveling dist 4 every
time; 269205 0 arrived both legs); voice template;
study-trust audit field.

## Panel (§15) and telemetry

Balanced panel built pooled n=16
(opinionwarm-b-panel-before/after.json.gz, compare
opinionwarm-b-panel.md/.json): decision review_required.
Win rate 0.875→1.0 change_watch (up — investigation
note, never an automatic judgment), national
0.75→0.8125, community lost 0.125→0, village deaths/run
80.9→82.3 regression_watch while deaths/100d improves
92.4→87.7 (treatment villages live longer and bury more
in absolute terms; people deaths per the guardrail
definition fell 103→97). Panel is the instrument; the
frozen bars above are the judge.

Telemetry-check vs scale-wall baseline refused, verbatim:
"telemetry-check: refusing recorder-corpus input: all 32
--current rows carry top-level anchorCommit, so they are
sweep recorder rows, not runs. Recorder corpora are
compared with sweep-compare tables, never against a run
baseline here. Pass --allow-recorder-corpus for a
same-shape recorder-vs-recorder compare, or
--update-baseline to reseed a baseline from these files."
Baseline not rolled.

## Metric review

The primary metric held — it is exactly the courtwarm
blank (a known unlinked fire reaching the charter ask
bar) and it moved 0→7 with the mechanism visible in the
proposal timing. The broken term is the sense audit's
study-trust field: audit trust at study time (record
trustAtStudy in the trip log) instead of trustAfter,
which a post-study −10 can crater. Proposed for the NEXT
run only, under a new prereg on a fresh band: same bars,
trustAtStudy audit, plus a voice-variation requirement
in SENSE (no identical regard line three visits running)
and a share-contact check in the substrate probe (pack
>=1,400 at arrived trips was 0/91 here — either stage
the pack or drop share from the claim). No re-scoring
of this corpus.

## Findings for coordinator (sim-findings)

- [open] 2026-12-18 — courtwarm/opinionwarm — study-trust
  sense audit reads trustAfter; 5/51 studies (both legs,
  seeds 269214/269215) show trustAfter 2 vs usual 12
  (exact −10 during/after study tick) although the policy
  gate requires trust>=10 at study time; pooled
  opinionwarm NO-GO metric-broken on this alone. Fix:
  record trustAtStudy, audit that (sim-opinionwarm-b).
- [open] 2026-12-18 — opinionwarm — share verb never
  fires in organic corpus: packBefore max 540 kcal over
  91 arrived trips, gift gate >=1,400 never met, gift 0
  both legs; talk +2 alone carried reach 0→7. Share +3
  is proof-only (sim-opinionwarm-b).
- [open] 2026-12-18 — courtwarm — blocked walks burn the
  attempt cap: treatment 67/132 attempts still-traveling,
  seed 269210 12 attempts 0 arrived; far fires are
  unreachable inside the attempt budget and the scholar
  gets no player voice for blockage (sim-opinionwarm-b).
- [open] 2026-12-18 — opinionwarm — regard voice is one
  template repeated verbatim up to 4 visits/7 days at one
  fire, "by name now" from the first +2; honest numbers,
  stamp not a person; vary by visit/trust before any flip
  (sim-opinionwarm-b) [needs-eyes].
- [open] 2026-12-18 — charter — early opinion>=10 ask
  works (4 proposals d14–d23 at opinion 11) but charter-
  ready days stayed 0 and no treatment seed held 3 bonds;
  warming one fire opens the ask, third seasoned bond is
  the next blank (sim-opinionwarm-b).
