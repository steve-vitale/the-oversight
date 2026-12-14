# Deed gate / table leg diagnosis — PREREG (arm sim-deedgate-a)

Run: fleshout-20261205T0715Z (Loop A). Axis: scale-onramp.
Base: master 67fd32515 (courtshape flip landed: COURT_ANSWER
default ON, HOST default). DIAGNOSTIC ONLY: no game-code change,
no win price / deed gate / bar touched (standing directive).
Canon read: docs/CANON.md, docs/SCALE.md, docs/TABLE.md,
docs/MEASUREMENT.md §§9-15. TABLE.md covers the deed gate
(full seat = deedGateReady + ladder peak>=3 + delivered
capstone; lesser seat bars listed) — no canon invention needed.

## Question (blank #2)
Courtconfirm: armed national 12/16 held, table/wins 0/16.
Courtshape: shaped national 14/16, ~1,066 national-days,
table/wins still 0/16. WHICH deed/table leg fails on held
nationals, by how much, and why — reachability defect,
pacing/horizon artifact, policy blank (competent never does
the deed action), or a genuinely hard bar working as designed?

## Code-read map (pre-sim, frozen for attribution)
- FULL seat (table.js tableSeat + progression.js deedGateReady):
  waves distinct faced 5/5/4/3/2 (w1..w5), contests>=3,
  crises>=3, integration stage>=2, sentimentTaught,
  scale national/global, ladder PEAK stage>=3 (40 counted),
  AND a DELIVERED capstone (ladderDeliverCapstone: tribute =
  2 payable living wave-4 veterans leave; charter = chartered
  trade link + national; embassy = feast bundle + ladder
  stage 3). Readiness (ladderCapstoneReady) != delivery.
- LESSER seat: w 4/4/3, contests>=2, crises>=2, scale
  regional+, stage>=2, sentimentTaught, ladder peak>=1
  (12 counted). No capstone, no w4/w5.
- Offer path: checkArc want>=3 (stage>=2, breadth>=12,
  crises>=2, Arc II deed) + seat lesser/full -> Arc IV,
  pg.tableWaiting=true; tableAnnounce at day>=90
  (winDayFloorOk); sitting is a PLAYER verb from Haven
  (tableTakeSeat -> tableScene -> doors -> win). Offer is
  standing once announced (Steve 2026-11-06).
- Pre-sim suspicion to verify, NOT a verdict: predecessor
  drivers read tableWaiting from state and tableDone from
  state.prog, but both live on scholar.prog (progState()) —
  so "table 0/16" may be partly an instrument read error,
  and competent.js has no take-seat / capstone-deliver /
  door-choice verb, so a standing offer would still never
  be sat. The fresh corpus records pg fields directly.

## Design
- One leg, shaped substrate, flags pinned explicitly:
  COMPETENT_TALK=1 PARTYSTART=1 TIERSTRIKE=1
  COUNTER_ANSWER=1 COURT_ANSWER=1 COURT_SHAPE=host;
  RAISER_SEAT / ANSWERMAIL_DRIVE unset. Competent policy.
- Fresh band 150901-150916 (grep of evidence/docs/hidden
  *.md 2026-12-05: no hits; never reuse a band).
- Horizon 150d death-aware (§10 reachability lever;
  matches courtconfirm/courtshape so wall numbers compare).
- Pilot gate §9: first 8 seeds (150901-150908). Extend to
  16 iff pilot national-ever >=4/8 AND 0 instrument errors;
  else stop, diagnose pilot only, report gate failure.
- Instrument: copy-extend courtshape driver; daily census
  adds tableSeat()+detail, pg arc/tableWaiting/tableAnnounced/
  tableDone/tableHoldingTold, capstone delivered, tablePreview
  {seat,ready,why,fullReady}, codex breadth, winDayFloorOk;
  record-only wraps tableTakeSeat/ladderDeliverCapstone/
  tableScene; say bucket widened to table/seat/deed/capstone/
  ladder/arc lines. Refuses overwrite.
- Existing corpora (courtshape shaped 150701-716,
  courtconfirm armed 150601-616) re-analyzed for deed-leg
  margins as supporting evidence; fresh band is primary.

## Frozen bars (§14 binding)
- PRIMARY (attribution): >=80% of national-ever seeds in the
  fresh band attributed to a NAMED binding leg with margin
  quantified, separately for (a) sitting/table and
  (b) full seat, under the frozen hierarchy below.
  DIAG-GO = primary met; else DIAG-NO-GO (report what is
  unattributed, do not re-score).
- GATE: national-ever >=6/16 (else the blank did not stage;
  verdict = substrate/horizon, not a leg verdict) and
  0 instrument errors, corpus complete for seeds run.
- Attribution hierarchy (a) sitting, first match wins:
  sat (tableDone) > preview-ready-ever + take-seat calls 0
  = policy-verb-absence (take-seat) > lesser-ever but
  preview never ready = offer/entry leg (name why-block
  distribution) > lesser never = named lesser margin(s).
- Attribution hierarchy (b) full seat, first match wins:
  full-seat-ever > deed-ok + peak>=3 + capstone-ready-ever
  but never delivered = capstone-delivery verb absence >
  deed-ok + peak>=3, capstone never ready = capstone
  readiness margin > deed never ok = named deed margin(s)
  (per-wave distinct shortfall at best day) > ladder peak<3
  = ladder margin.
- Wall numbers reported regardless: national/table-offer/
  sat/wins, wave4/5 reach (unlocked + distinct faced),
  median survival, deaths/starvation/villager-combat.
- §15 panel: instrument-only, no default/game-code change —
  no new panel; cite courtshape panel. Telemetry-check vs
  scale-wall baseline attempted; recorder refusal expected,
  baseline NOT rolled.
- Proof scripts/test-deedgate-a.js BEFORE corpus: flag
  pinning, leg-extraction/classification fixtures per bar
  clause, verdict fixtures, overwrite refusal, live census
  field-location check (pg vs state). Re-green after corpus
  and after any rebase.
