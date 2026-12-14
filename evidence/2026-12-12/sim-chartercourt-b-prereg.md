# sim-chartercourt-b — prereg (frozen before sims)

Arm sim-chartercourt-b, run fleshout-loop-b-20261212T2230Z,
axis winnability-chain. Base: worktree HEAD at freeze
(recorded in evidence). Canon read: docs/CANON.md,
hierarchy charter canon in src/js/hierarchy.js header +
`_proposePeer`/`proposeTrade`, docs/MEASUREMENT.md
§§9–12,14–15. No canon doc covers charter courtship
timing beyond hierarchy.js; none invented.

## Blank / substrate (§14b)

sim-tradepeer-b NO-GO SUBSTRATE-MISSING: TRADEPEER=1
proposed 0/8, eligible-peer days 0, because its policy
gate requires regional+ (arrives d29–35) while the lead
road links all warm peers as subordinates d7–13 (3–6
links/village). Game `proposeTrade` itself has NO
regional gate: known village + opinion>=10 + no link +
no pending counter. Contact: warm known unlinked peers
exist early (opinion>=10 on 3–69 census days/seed in
tradepeer, max opinion 8–22) but are absorbed before
regional. Verb exists (proposeTrade, COUNTER_ANSWER).
Pool: up to 3 bonds/village. Horizon fits (below).

## Lever (build, opt-in, policy-only)

`CHARTERCOURT=1` in scripts/policies/competent.js,
only meaningful with `TRADEPEER=1`. Sole change: the
trade-peer eligibility rank gate. Unset/`!=1`
CHARTERCOURT = exact old behavior (zero extra reads/
writes/RNG; proof-asserted identity vs `=0`).

Frozen design: when CHARTERCOURT=1 and rank is below
regional, eligibility may still open iff ALL of:
- >=2 active Haven-primary (subordinate) links already
  secured — the lead road's first two links are never
  cannibalized; the charter courts the third fire
  before absorption. Justification vs census: first
  link d7–13, 3–6 links total, regional d29–35; waiting
  for regional left 0 eligible days, asking from day 0
  would compete with the first link that seeds the
  whole scale road. Two secured links is the earliest
  point Haven is demonstrably a polity worth chartering
  with, and leaves the remaining warm fires askable.
  No extra day floor: the link floor is the clock
  (two links cannot exist before the lead road runs).
- bonds (trade) <3, capstone undelivered, not
  over/won/lost/exiled/joined, no pendingCounter
  (unchanged TRADEPEER gates);
- peer known (knowsVillage), opinion>=10, no active
  link of any kind, decline cooldown 28d (ctx +
  courtshipDeclined), throttle 7d between proposals,
  best peer = highest opinion, tie by id (unchanged).
At regional+ behavior is identical to TRADEPEER alone.
Fairness: competent-player policy verb (player button);
only player-visible reads (known, opinion, own links,
rank); never hidden judge score. Proposal log records
rank + leadLinks + early flag for sense audit.

## Design of run (§§9–11,15)

Paired pilot 8, identical seeds, shipped defaults
otherwise (clone of tradepeer-b-driver flag discipline):
control TRADEPEER=1, CHARTERCOURT absent vs treatment
TRADEPEER=1, CHARTERCOURT=1. Sole delta CHARTERCOURT.
Horizon 150d death-aware (reachability lever: bonds
must season 30d + trust, charter capstone, national/
table/wave5 guardrails; tradepeer median sit ~d90,
lost d90 — 150d contains seasoning + seat, dead
villages stop). Seeds pilot 250101–250108, confirm
250109–250116 (pooled 16) ONLY if pilot extension
passes; else killed-at-pilot, confirm unspent.
Band whole-token verified unused: `git grep -w` over
scripts, docs, recent evidence preregs + lever-claims
grep — no hits (full-evidence grep is prohibitively
slow on this tree; targeted dirs per brief). Avoids
Loop A 248101–116/249101–116.

## Bars (binding, §14)

Primary metric: trade bonds formed (distinct bond
keys in daily census), mechanism-first with wall
guardrails. Secondary: proposals, eligible-peer days,
seasoned bond-days, charter-ready days, seeds>=1 bond.

- GATE: instrument errors 0, residual 0, flags exact
  (TRADEPEER=1 both legs; CHARTERCOURT absent control /
  =1 treatment; shipped stack as tradepeer driver),
  control early (pre-regional) proposals 0.
- SENSE: every proposal opinion>=10, >=7d spacing,
  28d decline cooldown honored, early proposals only
  with leadLinks>=2 and rank below regional, charter
  voice lines truthful (tariff 1,000 + no mutual
  defense when the strict line fires); transcript
  lines quoted and judged in evidence.
- PILOT EXTENSION (n=8): bonds >=3 AND >=control+3,
  seeds>=1 bond >=control+2, GATE+SENSE+GUARDRAILS.
  Sized vs tradepeer 0/8: three bonds in 8 seeds is
  the smallest obvious mechanism signal (§9 sniff
  test), not a tuned-to-pass bar.
- POOLED GO (n=16, only if extension passed): bonds
  >=6 AND >=control+5, seeds>=1 >=5 AND >=control+3,
  seasoned bond-days >=control+10 OR charter-ready
  days > control, GATE+SENSE+GUARDRAILS.
- GUARDRAILS (both stages): national/wins/sat/full/
  wave5-faced-or-unlocked >=control-1 each, lost
  <=control+1, median gameDays >=control-5, people
  deaths <=max(+10%, +5). A GO with guardrail breach
  is NO-GO.
- Wall reported every leg: national/table sat/full/
  wins, wave4/5 unlock+faced, median survival, lost,
  people deaths by cause.

Kill taxonomy (§14a) named in evidence if NO-GO:
CONCEPT-DEAD (early asks happen, bonds/wall fail on
merits), METRIC-BROKEN (bar unachievable vs pool),
SUBSTRATE-MISSING (no eligible early peer even with
gate open / verb never fires). Metric review section
mandatory; no re-scoring (§14).

## Instruments

Driver scripts/chartercourt-b-driver.js (clone
tradepeer-b-driver, flag discipline above, daily trade
census incl. leadLinks/rank/eligible), analyzer
scripts/analyze-chartercourt-b.js (--selftest),
proof scripts/test-chartercourt-b.js (gate semantics,
unset identity, eligibility fixtures: pre-regional ask
only under gate, lead-link floor, cooldown,
linked/unknown/opinion<10 refused), panel builder
scripts/build-chartercourt-b-panels.js (§15 compare
attached; panel is instrument, bars are judge),
telemetry-check vs scale-wall baseline (quote refusal
verbatim if recorder-corpus refusal; never roll
baseline). Corpus evidence/2026-12-12/
perseed-chartercourt-b/. Convergence state reported:
converging | converged | parked | killed-at-pilot.
