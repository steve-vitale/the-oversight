# Deed-party companion supply — EVIDENCE (arm sim-deedparty-a)

Run fleshout-20261206T0615Z Loop A, axis scale-onramp.
Base 9217bb5e9, prereg 79b200300 frozen before corpus,
build 776926afe + dawn-ask fix 55b9c412e (src/js/win-plan.js
only + driver/analyzer/proof). Tree sim-trustremind-a reused
coordinator-authorized (fresh registration timed out twice).
Fresh paired band 178101-178116 x 120d death-aware
win-truncated, door substrate exactly as w5seek
(DOORCHOICE=1 DOORPERSON=1, DOORVOICE/DOORREACT default ON,
WAITFULL/CAPFIRST OFF asserted), W5SEEK=1 both legs,
control DEEDPARTY=0, armed DEEDPARTY=1. Pilot 8 paired
judged; extension rule NOT met (below), confirm not run.
Proof scripts/test-sim-deedparty-a.js 8/8 pre- and
post-corpus. Telemetry vs scale-wall baseline attempted —
REFUSED recorder-corpus exit 2 (known); baseline NOT rolled.

## Pilot v1 inert — substrate finding (documented, bars unchanged)
First pilot build put the widened pool in winPlanDepart's
launchParty. Armed leg was byte-identical to control on all
8 seeds, deedpartyLaunches 0: the villager brain owns dawn
(vbrainOwnsDawn) and winPlanDepart never runs in sims; the
brain's companion pick is its own findCompanion copy in
villager-brain.js (out of this arm's win-plan.js scope).
Summary preserved as deedparty-pilot-inert-summary.json.
Fix within scope + prereg-listed shape: dawn ask/recruit in
winPlanHavenTick — w5seek holder armed at party/hunt stage
whom old gates cannot supply (findCompanion null) asks a
widened-pool Haven-sensed villager (profile waived, trust
floor 10, <=3 ranked candidates through launchability,
pick armed), once/day, pair walks shared target. Pilot
re-run same band/seeds/bars; v1 numbers were identical-leg
inert, no bar was touched after seeing them.

## Verdict vs frozen bars (§14 binding, pilot 8 scaled): NO-GO
- EXTENSION FAIL: errors 0, control sat 8/8, eligible 4/8,
  armed holder-days 132>0, directed-seed share 3=3,
  sat/lost guardrails held — but armed faced pooled 8 <
  control-1 (9). Confirm not run; judged pilot only.
- GATE PASS: corpus 16/16, errors 0, control sat 8/8,
  eligible 4/8.
- PRIMARY faced FAIL: faced pooled armed 8 vs control 10
  (bar control+2); deed-met armed 2/8 vs control 3/8
  (bar +1). This miss is the NO-GO. No re-scoring.
- MECHANISM FAIL: directed-seed share 3=3 (bar +2);
  party-stage holder-days armed 39 vs control 36 (bar
  <=0.7x); directed total 30 > 18 passes alone — activity
  without faced movement, exactly what the bars reject.
- VOICE PASS: 5 ask lines, all naming holder+companion,
  <=1/day/seed, control 0.
- IDENTITY PASS: control deedparty stats/ask 0; proof
  =0 exact old + DEEDPARTY=1/W5SEEK=0 inert.
- GUARDRAILS PASS: sat 8=8, wins 8=8, lost 0=0,
  starvation 1 vs 0 (bar +2), vp deaths 39=39 (bar +8).
- Enablement per prereg: NO-GO -> DEEDPARTY stays opt-in
  =1 only, W5SEEK default NOT flipped. Unset/=0 exact old.
- PANEL §15: review_required (8 paired competent, 120d,
  DEEDPARTY declared intervention; compare attached
  deedparty-panel-compare.md). Table win/entry/sitting
  delta 0 (1.0 flat), national 0.5 flat, community loss
  0, village deaths/run -0.75; player deaths/run +0.125
  regression_watch (interval 0 to 0.375). Panel =
  instrument, bars = judge; corroborates no wall movement.

## Wall numbers (pilot 8 paired)
Control: national 4/8, regional 8/8, lesser-ever 8/8,
full-ever 1/8, sat 8/8 (7 lesser + 1 full), wins 8/8,
wave4 8/8, wave5-unlocked 4/8, faced pooled 10,
deed-met 3/8, median gameDays 90, lost 0/8, vp deaths 39,
starv 0.
Armed: national 4/8, regional 8/8, lesser-ever 8/8,
full-ever 0/8, sat 8/8 lesser, wins 8/8, wave4 8/8,
wave5-unlocked 4/8, faced pooled 8, deed-met 2/8,
median 90, lost 0/8, vp deaths 39, starv 1.
Four seeds never unlock wave 5 (199-pin class, identical
both legs — lever inert there by design).

## Mechanism read (why faced fell while launches rose)
Lever fires honestly: 5 deedparty launches (all widened,
1 fallback) on 2 seeds, directed 18->30. But meetings do
not follow launches: expeditions range to a random shared
target with no Producer location channel, so extra parties
mostly walk empty country, and their absence/RNG divergence
costs incidental meetings control got for free. 178101:
control faced 4 (timeslot d60, editor d68, cancellation
d70, network_note d83); armed faced 3 — deedparty parties
d72/d80/d82, gate seek fired once (rerun d82), editor and
network_note meetings never happened. 178105: control
faced 2 and sat FULL d90; armed deedparty d85/d89, faced
stuck at 1 (spoiler d89 meeting lost), sat lesser.
Holder-days ballooned 83->132 and party-stage days rose
36->39: unmet deed keeps retargeting new holders, so
supplying companions does not drain the party-stage queue
— it feeds more seeking. Companion supply was not the
binding choke on this band; meeting supply (where Producers
are, when parties are out) is. Kill class: CONCEPT-DEAD
for companion-supply-as-faced-lever in this shape (staged,
fair metric, mechanism fired, faced fell); the dawn-ask
substrate fact (brain owns dawn, winPlanDepart unreachable)
is the durable finding.

## Sense-test (ask lines verbatim, all 5)
Villagers sound like people asking for company on a scary
errand: 178101 d72 Mia asks Arlo: "The ledger wants a
second Producer faced, and I won't meet one alone. Walk
with me?" Arlo: "Then we walk." d80 Desmond/Maya, d82
Mia/Adaeze ("Together, then."); 178105 d85 Emma/Elena,
d89 Emma/Hassan. 3 templates across 5 lines, names always
the actual pair, <=1/day. Repetition risk template-level
if ever defaulted; acceptable opt-in. W5seek deed voice
unchanged and truthful (5 lines, 5/5 ok). No spam.

## Village assessment
178101 armed: unlock d60, Gaku voices deed d62, Mia asks
Arlo d72, Desmond asks Maya d80, Mia asks Adaeze d82 —
three asked parties walk, one gate-seek meeting (rerun),
faced 3, sat lesser d103, deaths 82 vs 88 control. Who
thrived: nobody extra — the village spent its late game
seeking and met fewer Producers than the control village
that waited. 178105 armed: Emma asks Elena d85 and Hassan
d89, faced stays 1, full seat control earned becomes
lesser. Blank filled: companion supply + ask voice exist
and fire. Blank documented: launches != meetings; party
stage is a queue that refills while deed unmet.

## Residuals / next blanks
1. Meeting supply: parties range blind (no location
   channel for heard Producers). Next lever shape: heard
   direction/region, longer ranging, or hunt timing vs
   spawn supply — fresh prereg, not wider companion pool.
2. Brain-copy findCompanion (villager-brain.js) duplicates
   win-plan gates; any future companion lever must land in
   the brain path or HavenTick, never winPlanDepart alone.
3. 199-pin: 4/8 pilot never unlock; unlock timing remains
   co-binding (w5contact/w5seek).
4. Capstone: deed-met lesser still converts via capstone
   roads (fullseat lever 2 / capvoice arm).

## Metric review (§14)
Bars held and did their job twice: extension rule stopped
confirm spend on a faced-negative pilot, and mechanism
bars rejected directed 18->30 activity. Party-stage
holder-days as a reduction bar proved wrong-signed under
refill dynamics — next arm should judge queue drain per
eligible seed or drop it for faced-only + directed share.
Directed-seed share flat while directed total rose
confirms concentration (2 seeds supplied all launches).
Convergence: converging — supply lever built, fired, and
killed cleanly; choke re-named meeting supply. Not
converged.

## Findings lines for coordinator (append to sim-findings.md)
- [open] 2026-12-06 — win-plan/brain — winPlanDepart is unreachable in sims (brain owns dawn); companion levers must land in villager-brain findCompanion copy or winPlanHavenTick dawn ask (sim-deedparty-a pilot v1 inert, dpLaunches 0 identical legs).
- [open] 2026-12-06 — scale-onramp — companion supply for deed parties is CONCEPT-DEAD as faced lever: launches 18->30, faced 10->8, deed-met 3->2 pilot 8; meeting supply (blind ranging, no Producer location channel) is the choke (sim-deedparty-a NO-GO).
