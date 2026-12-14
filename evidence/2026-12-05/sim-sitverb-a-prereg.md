# Competent take-seat verb (SITVERB) — PREREG (arm sim-sitverb-a)

Run: fleshout-20261205T0915Z (Loop A). Axis: scale-onramp.
Base: master 0ac789836 (courtvoice). Policy-side only:
scripts/policies/competent.js gains an env-gated sit verb,
SITVERB=1 armed, default OFF. No src/js change, no win price /
deed gate / bar touched.
Canon read: docs/CANON.md, docs/TABLE.md (seat pricing, seven
doors, sanctity), docs/MEASUREMENT.md §§9-12,14-15,
evidence/2026-12-05/sim-deedgate-a.md + sim-courtshape-a.md.
TABLE.md covers the target; no canon invention.

## Question
Deedgate (150901-916): national 14/16, lesser seat 16/16,
offer announced 16/16 at d90, preview-ready 408
national-seed-days, tableTakeSeat calls 0, sat/wins 0/16.
Sitting leg = competent has no take-seat verb (capable does).
Full seat: 9/14 capstone-delivery verb absence (deed ok,
tribute payable, deliver calls 0), 5/14 narrow deed bar
(w5-distinct short, crises short). Does giving competent the
verbs convert the standing offer into sittings and wins, at
what seat (lesser/full), through which doors, at what cost?

## The verb (frozen before sims)
In competent.daily(), after answerPendingCounter +
answerPendingCourt, before the day's trips. SITVERB !== '1'
returns before any Game read (off = byte-identical behavior,
proven by fake-Game counters + paired off-leg trajectory
identity vs deedgate-style census fields in proof).
Armed, once per dawn:
1. Drain any pending table modal (scholar.tableChoices):
   first presented option, except conscript:* never accepted
   (pick conscript:no, else stop), beat:trial never taken
   (first non-trial, else stop), seat:* picks own villagerId
   when present. Cap 30 answers/dawn, stall guard, break on
   Game.over / live tbfight. (competent-sit drain rule,
   sim-sitpolicy-a.)
2. If !pg.tableDone (scholar.prog via progState) and
   tablePreview() non-null and pv.ready:
   a. Deliver-first: if pv.seat is 'lesser' AND
      deedGateReady().ok AND no capstone delivered, deliver
      the first deliverable kind in fixed order
      military_tribute -> trade_charter -> feast_embassy
      (deliverable = ladderCapstoneReady.ready AND, for
      tribute, payable >= 2). At most one delivery. Then
      re-read tablePreview() (seat may now price full).
   b. Sit: tableTakeSeat() on the FIRST ready dawn — never
      wait for a better seat (no greedy/overtime play; a
      wait-for-full rule is a separate future arm, named in
      metric review if it binds). Drain the modal on ok.
No bundle buy-out, no court answer (already default ON in
competent), no wait-leg home walk (doorstepStep already ends
the day at Haven), no seat-taker choice (sits as player
character, tableTakeSeat default). ctx counters sitverb*.
No Math.random in the verb; only engine draws inside verbs.

## Design
- Two paired legs, identical seeds: off (SITVERB=0 explicit)
  vs armed (SITVERB=1). Both pin COMPETENT_TALK=1
  PARTYSTART=1 TIERSTRIKE=1 COUNTER_ANSWER=1 COURT_ANSWER=1
  COURT_SHAPE=host; RAISER_SEAT / ANSWERMAIL_DRIVE unset.
  Competent policy both legs.
- Fresh band 151001-151016. Freshness verified 2026-12-05:
  exact-string grep of each seed over all 1,236
  evidence/*/sim-*-prereg.md files = 0 hits (substring '1510'
  hits are a backlog number and a trigger range, not seeds);
  clear of recent bands 150601-150916. Named anywhere = used.
- Horizon 150d death-aware (§10 reachability: offer floor
  d90 + ~60d standing offer; matches deedgate/courtshape so
  wall numbers compare; won/lost villages stop).
- Pilot §9: first 8 seeds paired (151001-151008). Extend to
  16 iff armed sat >=6/8 AND off sat ==0/8 AND 0 instrument
  errors both legs; else stop, judge pilot only.
- Instrument: copy-extend deedgate driver (pg fields on
  scholar.prog — NOT state/state.prog); record-only wraps
  tableTakeSeat/ladderDeliverCapstone/tableScene/
  chooseTableOption; say bucket table/seat/door/win lines.
  Refuses overwrite. Analyzer verdicts vs bars below.
- §15 panel: balance-panel.js, competent, same 16 seeds /
  150d / substrate env, before SITVERB=0 after SITVERB=1,
  --intervention-flags SITVERB. Attach compare .md.
  Panel = instrument, bars below = judge.
- Telemetry-check vs scale-wall baseline attempted on armed
  per-seed glob; recorder refusal expected; baseline NOT
  rolled.

## Frozen bars (§14 binding; miss = NO-GO, no re-scoring)
- GATE: off-leg preview-ready-ever >=8/16 (offer staged on
  this substrate) AND 0 instrument errors both legs AND
  corpus complete for seeds run. Gate fail = substrate
  verdict, not a verb verdict.
- PRIMARY (sat conversion + wins): armed sat >=12/16 AND
  armed wins >=6/16 AND off sat ==0/16 AND off wins ==0/16.
  (Pool sizing §14b: deedgate preview-ready 16/16, lesser
  16/16, so 12/16 sat is inside the pool; sitpolicy won 3/3
  seated, so 6/16 wins is a conservative conversion bar.)
- SECONDARY (full-seat delivery): among armed seeds deed-ok
  on/before their sit dawn with a payable capstone that
  dawn, delivered-before-sit >=75%. Reported with counts;
  if the denominator is 0 the clause is vacuous-pass and
  the full-seat leg is reported unmeasured, not claimed.
- GUARDRAILS (armed vs off, paired band): vp deaths/100
  village-days delta <= +1.0 (vp = people deaths, kind
  villager/person — NEVER all-deaths, which counts monsters);
  villages lost armed <= off + 1; people-starvation
  deaths/100d delta <= +0.15; panel community-loss row not
  regression_signal. Any breach = NO-GO even if primary hits.
- Wall numbers every leg regardless: national-ever/days,
  regional-ever, lesser/full seat ever, table
  waiting/announced, preview-ready days, sat (+seat kind,
  sit day), wins (+door/path), wave4/5 unlocked, median
  survival (gameDays), villages lost, vp deaths, starvation.
- Sense-test: read seat/win transcripts; quote lines; does
  sitting read like a person choosing, is the win narrated
  sensibly, any robotic/repeated beats flagged.
- Flip rule: NONE frozen. This arm does not flip the
  default; evidence states a recommendation with reasoning,
  coordinator/Steve decide.
- Proof scripts/test-sim-sitverb-a.js BEFORE corpus: flag
  pinning both legs, verb unit fixtures (off no-read,
  deliver-first order/payable, sit-first-ready, drain
  carve-outs, no-sit guards), analyzer/verdict fixtures per
  bar clause incl. pilot gate, overwrite refusal. Re-green
  after corpus and after any rebase.
