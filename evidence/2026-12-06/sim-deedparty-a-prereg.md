# Deed-party companion supply — PREREG (arm sim-deedparty-a, FROZEN)

Run fleshout-20261206T0615Z Loop A, axis scale-onramp, base
9217bb5e9 (branch sim-deedparty-a in registered tree
sim-trustremind-a, reused coordinator-authorized after fresh
registration timed out twice partial/cleared/0-ahead).
Assignment 0515Z blank 1. Grounding: sim-w5seek-a NO-GO —
retarget+voice work (holder-days 351, directed 21) but faced
flat 20=20, deed-met 6=6; retargeted holders wait at party
stage, launchParty needs a Haven-idle trusted companion,
directed 18/21 on one seed, deed-seek gate fired 1x. Canon:
docs/CANON.md, docs/TABLE.md (deed gate / full seat),
docs/MONSTER-WAVES.md (wave 5 Producers), docs/MEASUREMENT.md
§§9-12,14-15. No canon doc covers deed-party companion
supply; none invented — lever reuses win-plan machinery only.

## Code read (why this lever shape)
winPlanDepart's launchParty picks ONE companion via
findCompanion and fails the whole launch if that single pick
is not companionLaunchable (no fallback). findCompanion
gates: alive, not away/engaged/on-expedition, at Haven
(sensed, same node), trust >= 15 (undefined trust defaults
10, so a never-interacted villager is excluded), AND profile
wanderer/explorer (unless PROFILEGATE4/HOLDERLAUNCH waivers,
both off in this substrate). The second-companion scan
(extraCompanionScan) has NO profile gate — findCompanion is
stricter than the trio scan. Late game, the Haven-idle pool
is mostly non-ranger profiles and default-trust villagers,
so a w5seek holder waits at party stage. Preserving party
on retarget was rejected: retarget fires on the Haven tick
and launchParty ignores plan.party when picking, so
preservation alone cannot launch anyone. A dawn ask beat
alone was rejected as narration without mechanism.

## Build (smallest honest lever, src/js/win-plan.js only)
Env DEEDPARTY opt-in =1 only; unset/=0 exact old. Inert
unless W5SEEK=1 AND the holder's plan is w5seek-stamped
(needWave 5). In launchParty, for such a holder who is
armed: candidate pool = same Haven-sensed gates as
findCompanion (alive, not scholar/away/engaged/expedition,
at Haven — perception-only, no roster scan for anyone the
holder has not sensed at Haven) with two widenings scoped
to w5seek holders only: (1) profile gate waived (any
profile may walk; companionLaunchable still requires
armed-or-armored after gear-up, not sick, range >= 1,
health bar); (2) trust floor 15 -> 10 (default-trust
villagers pass; actively distrusted <10 still excluded).
Candidates ranked by existing companionRank party context;
try up to 3 ranked candidates through companionLaunchable
and require the pick ARMED after gear-up (party of 2+
armed for wave 5, never a solo deed hunt; holder armed is
a precondition of the widened path, else old path runs).
First launchable+armed candidate wins; none -> launch
fails exactly as old (party wait). Ask voice: when the
launched pick was widened-only (non-ranger profile or
trust <15) or a fallback (not first candidate), holder
asks and companion agrees in one truthful line naming
both, village-stamped <=1/day, stats deedpartyLaunches /
deedpartyWidened / deedpartyFallbacks / deedpartyVoices.
Old-eligible first-candidate launches get no extra line
(ordinary depart beat covers them). No win-price,
deed-gate, ladder, threshold, or fight-gate changes.
[needs-eyes] in build commit.

## Measurement
Paired legs identical seeds, fresh band 178101-178116
(coordinator whole-token verified unused; worker re-verified
2026-12-06: grep 178101|178116 over evidence/2026-12-06/*.md
+ scripts/*.js = 0 hits; live claims fleshout-20261206T0615Z
(this arm, band 178101-178116), Loop B 176/177101, playtest
175101 — no collision). Door substrate exactly as w5seek:
DOORCHOICE=1 DOORPERSON=1, DOORVOICE/DOORREACT unset
default ON asserted, WAITFULL/CAPFIRST unset OFF asserted,
pinned talk/partystart/tierstrike/counter/court. W5SEEK=1
BOTH legs; control DEEDPARTY=0, armed DEEDPARTY=1. 120d
death-aware win-truncated. Driver/analyzer cloned from
w5seek lineage (scripts/deedparty-{driver,analyze}-20261206.js)
+ party-stage holder-days census, directed-seed share,
deedparty stats/voice capture; rowSeq discipline: w5seek
lineage carries no rowSeq (checked driver/harness grep = 0),
nothing resurrected. Pilot 8 paired (178101-178108) first;
extend to confirm 8 (178109-178116), judged pooled 16, iff
ALL: errors 0 both legs; control sat >=4/8; eligible >=4/8
(eligible = w5 unlocked before sit/end AND lesser priced,
either leg); armed stamped w5seek holder-days >0; armed
directed-seed share >= control; armed faced pooled >=
control-1; pilot guardrails sat >=control-1, lost
<=control+1. Else judge pilot only (scaled bars).
§15 panel: balance-panel competent, judged seeds, 120d,
substrate env, before DEEDPARTY=0 after DEEDPARTY=1
(W5SEEK=1 both), intervention flags declared; attach
compare md/json + panel gz; never commit cases/.
Telemetry-check vs scale-wall baseline attempted on armed
glob; recorder refusal known; baseline NOT rolled on
refusal.

## Frozen bars (§14 binding; miss = NO-GO, no re-scoring)
Judged pooled 16 if extended, else pilot 8 scaled as noted.
- GATE: corpus complete, errors 0 both legs, control
  sat >=8/16 (pilot 4/8), eligible >=8/16 (pilot 4/8).
  Eligible < bar = INSUFFICIENT-DATA (not NO-GO).
- PRIMARY faced: distinct w5 faced at sit (end if unsat)
  pooled armed >= control+3 (pilot +2) AND deed-slot met
  (faced >=2 at sit) armed >= control+2 seeds (pilot +1).
  Activity alone never GOs.
- MECHANISM: directed-seed share (seeds with >=1 directed
  launch, offer->sit window) armed >= control+3 seeds
  (pilot +2) AND stamped w5seek party-stage holder-days
  armed <= 0.7 x control (if control <20 pooled, armed
  <= control) AND directed total armed > control.
- VOICE: control deedparty ask lines 0; armed lines
  <=1/day/seed by construction, every line names holder
  + companion (truthful-shape audit); if widened+fallback
  launches >=3 pooled, voice lines >=1.
- IDENTITY: control deedparty stats all 0 + control ask
  lines 0 + proof fixture DEEDPARTY=0 exact old and
  DEEDPARTY=1 with W5SEEK=0 inert.
- GUARDRAILS: sat armed >=control-1; wins >=control-1;
  lost <=control+1; starvation pooled <=control+4
  (pilot +2); vp deaths pooled <=control+16 (pilot +8).
GO = gate+primary+mechanism+voice+identity+guardrails.
Enablement FROZEN: GO does NOT flip W5SEEK default and
does NOT default DEEDPARTY on — that needs its own fresh
enable prereg for W5SEEK+DEEDPARTY together. DEEDPARTY
stays opt-in =1 either way this arm; NO-GO likewise.
Wall numbers both legs every report: national/table/full/
sat/wins, wave5-unlocked/faced/deed-met, median, lost.
Sense-test: read ask/launch/voice lines verbatim.
Village assessment 2 seeds. Metric review mandatory.
