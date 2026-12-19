# sim-fullprice-a — PREREG (frozen before sims)

Run fleshout-20261219T0315Z, Loop A, axis scale-onramp, arm
sim-fullprice-a. Base HEAD f49beda20. CENSUS, measurement only,
ZERO src/js change. Question (r378 blank 1): full seat priced
0/8 fourth straight scale band (1/32 priced, 0/32 sat r364–r378)
even with national/global + tribute delivered; standing-199
stall 88d; feast/charter ready 0/8. WHY does full never price
in ordinary play?

Canon read: docs/CANON.md manifest, docs/TABLE.md (seat:
full/lesser/none; deed gate; capstone delivery), docs/SCALE.md
skimmed via grep, evidence/2026-12-19/journey-scale-r378.md
fully, docs/MEASUREMENT.md §§9–12,14–15. No canon doc names a
"full-price gate" as such; the priced-full condition lives in
code (below) under docs/TABLE.md's seat contract + ladder leg 2.
No canon invented.

## Code terms observed (read-only, enumerated from source)

`tableSeat()` (src/js/table.js): seat='full' iff
`deedGateReady().ok && ladderPeakStage>=3 && ladderCapstoneDelivered()`.
`deedGateReady()` (src/js/progression.js) ok iff ALL:
waves distinct-fought w1>=5,w2>=5,w3>=4,w4>=3,w5>=2;
contestsSurvived>=3; crises>=3; stageOk integration>=2;
foodDeeds sentimentTaught; scale rank national|global.
Ladder (src/js/ladder.js villageLadder): thresholds Village 12 /
Regional 26 / National 40 counted points, per-track cap
floor(0.6*threshold), tracks fight/forage/craft/talk/explore,
+4/bundle-stage bonus outside cap; peakStage monotonic.
Capstones (ladderCapstoneReady + table.js delivery):
- military_tribute: living wave-4 veterans>=2 (scholar counts
  for readiness; delivery pays 2 non-scholar, payable recorded);
  reason veterans-short.
- trade_charter: sealed chartered trade link>0 AND scale
  national|global; reasons no-sealed-charter / scale-short.
- feast_embassy: feast bundle done AND ladder stage>=3;
  reasons no-bundle-feast / stage-short.
Delivery (policy verb, r378 driver): at ladder stage>=3 with a
ready capstone, competent policy delivers (free deeds first).
Standing (src/js/standing.js): villageStanding raw =
war+diplomacy+plenty; gated total holds at 99 (defer4) / 199
(defer5 plenty-cap or readiness deferral: armored/armed/tricks/
veterans bars, wave5 demand 4@P15/6/3/2) with peak ratchet;
t4=100, t5=200. Census records raw/capped/peak/readiness and
DERIVES the gated total replicating villageStandingTotal's
holds — it does NOT call villageStandingTotal() daily (that
call fires hold/release beats and writes the peak marker;
extra calls would perturb voicing). unlockedWave recorded
from state-derived read only if side-effect-free in driver
context; otherwise derived from gated total + peak.

## Design

Fresh organic band 281101–281108. Freshness re-verified by
worker: whole-token grep `\b28110[1-8]\b` over evidence/
--include='*prereg*.md' = 0 hits; over scripts/*.js +
evidence/**/*.md = 0 hits; convergence-tracker.md = 0 hits
(no *forbidden*/*seed* list files exist in hidden_files root
beyond logs; coordinator whole-token check also recorded in
claim). No collision; band stands.
Policy: r378 driver cloned verbatim (r244–r251 control,
ARM=B, MUSTER_HOLD=sitting, muster+march ON, STAGE_CAPSTONE
off, capstone delivery verb as r378) + daily fullprice census
snapshot (read-only). Shipped defaults: flipped stacks unset
=ON (capflip CAPSPEND/CAPRESERVE/CAPDAMP, seekflip, CAPVOICE-
TRUTH, stackflip etc. deleted unset, never =0); still-opt-ins
unset=off (ASKSWEEP/ASKGATE/ASKATWARM/LEADRESTRAINT/
OPINIONWARM/HEALHANDS/RESTRAINTRELEASE + r378 pin list).
env -i run, envState recorded per seed in trust JSON.
Horizon DAYCAP=140 death-aware (r378 precedent; lesser priced
d32–55, national d58–85, sat by ~d97 there — 140 contains the
full-price window with tail; never fixed 200). Pilot
281101–281103 first (driver clean, census rows present,
teleOnly 0, booksClose), then 281104–281108.

Daily per village (fullprice corpus JSON): day, scale rank,
standing raw/capped/gated-derived + stall value, readiness
4/5 bars verbatim, unlocked wave derived, ladder stage/peak/
counted/cap/tracks/countedTracks/capped/shortfall/detail,
capstone ready objects verbatim (all sub-terms) + delivered,
veterans living/payable/ever (wave>=4 distinct killers),
wave5 unlocked/faced (deed w5), deedGateReady verbatim,
seat lesser/full priced, tableDone/won, blocking terms list.

## Frozen taxonomy + bars

Blocking terms (code-derived, per day): deed-w1-short …
deed-w5-short, deed-contests-short, deed-crises-short,
deed-scale-short, deed-stage-short, deed-food-missing,
ladder-peak-short, capstone-undelivered,
capstone-ready-undelivered:<kind>,
bundle-incomplete:military_tribute:veterans-short,
bundle-incomplete:trade_charter:<reason>,
bundle-incomplete:feast_embassy:<reason>,
wave5-locked (derived unlocked<5), wave5-unfaced (deed w5=0).
Secondary tags: standing-199-stall (gated==199),
national-late (first national day > lesser-sat day or none by
end while lesser priced), priced-but-unsat, priced-full-sat.
Eligible village = national-ever OR any capstone delivered OR
lesser priced. Verdict per village = dominant blocking term
(most seed-days in window from first lesser-priced day, else
first eligible day, to end; ties by taxonomy order above) +
final-day term set. Villages never eligible get
never-eligible:<dominant> and still count as classified.
PRIMARY GO: 8/8 villages classified, 0 unclassified (a village
with seat!=full but empty blocking list on any window day, or
missing census rows, is unclassified), AND dominant blocking
term named with seed-day counts (band total + per village).
NO-GO: any unclassified village; instrument gap named.
Guardrails: wall reported (national-ever/final, lesser+full
priced/sat, wins, wave4/5 fights+kills+faced, median survival
day, people living at horizon, lost=deaths, exiled);
identity/sanity (teleOnly, booksClose, census rows = days,
envState all unset, seat full iff blocking list empty —
checked daily); sense test on table/standing voices in
captures/transcripts (truthful naming of shortfall? orphaned
table thread r378 nit noted if seen).
Panel §15: census has no treatment, no before/after exists;
medbehind-b census precedent attaches identity panel
(before=after=census leg). Follow it if the panel builder
accepts the corpus shape; never fake a compare. Panel is
instrument, not judge.
Telemetry: attempt verbatim vs scale-wall baseline on
per-seed trust JSONs; recorder refusal recorded verbatim,
baseline NOT rolled.
Proof: scripts/test-sim-fullprice-a.js — classifier on staged
fixtures incl. tribute-delivered-global-not-priced (r378
shape) and unclassified detection. Metric-review section
mandatory in evidence.
