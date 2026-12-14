# Meeting supply for deed hunts — PREREG (arm sim-meetsupply-a, FROZEN)

Run fleshout-20261211T1915Z Loop A, axis scale-onramp, base
86326442c, branch sim-meetsupply-a. Assignment: Dec 6 named
next blank 1 (meeting supply). Grounding: sim-w5seek-a NO-GO
(retarget+voice work, faced pooled 20=20, deed-met 6=6);
sim-deedparty-a NO-GO concept-dead (launches 18->30, faced
10->8 pilot 8) — deed parties range to a random shared
target with no location channel, meetings don't follow
launches, absence costs incidental meetings. Canon read:
docs/CANON.md, docs/MONSTER-WAVES.md (wave 5 Producers,
deed bars), docs/TABLE.md (full-seat deed gate),
docs/PERCEPTION.md, docs/MEASUREMENT.md §§9-12,14-15.
No canon doc covers Producer sign/tracks or hunt ranging
direction; none invented as canon — the lever below is a
measured design proposal, env-gated opt-in.

## Code audit (why this lever shape, substrate §14b)

Sign stores that exist today, audited before freezing:
- villageLastSeenDay: species -> day only, no tile, no
  source, stamped only under PLANRESEED (off substrate).
  w5seek's own comment: "No location channel exists."
- agency know.fought: species a villager fought, no place.
- plan.node: node where the holder fled/fought their plan
  target (winPlanSeedFromFight) — a real perceived place,
  but w5seek retarget clears it (plan.node = null).
- expeditionSign: generic know.monsters++, no species/place.
- expedition encounters: strings on the trip record.
So the blank is real: nobody keeps WHERE a Producer was
perceived, or who perceived it. The lever builds that
store from perceived contacts only.
Encounter substrate: expeditionLeg rolls per leg
(mChance 0.10 + dist*0.035, dist = Manhattan from Haven);
expeditionMonster picks uniformly from monsterWavePool()
(all species wave <= unlocked; at wave 5, 10 of 69 are
Producers). Direction alone therefore cannot create
meetings — tx,ty only moves the dist trajectory. A lever
that only re-aims the walk is theater. The honest
mechanism pair is (a) range toward the perceived sign,
and (b) Producer sign ground is Producer country: at the
sign ground the encounter pick is weighted toward
Producers, modelling that the show's crew works the
ground where one was actually perceived. The weight reads
only the perceived sign (species/place/day/source the
village was told), never worldMonsters, spawn tables, or
unperceived coordinates (perception law).
Contact/pool: w5 contacts occur on this substrate
(faced pooled 20/16 w5seek, 10/8 deedparty control);
deed hunts launch (directed 21/16, 18->30). Sign supply
is the open pool question the pilot measures.

## Build (smallest honest lever)

Env MEETSUPPLY opt-in =1 only; unset/=0 exact old (no
sign writes, no stamps, no voice, no extra RNG). Inert
unless W5SEEK=1 and the plan is w5seek-stamped
(needWave 5). Files: src/js/win-plan.js (sign store,
directed target, voice, stats), src/js/villager-brain.js
(party_launch aim + stamp), src/js/fieldFights.js (pass
teller vid to winPlanNoteSighting), src/js/villager-
agency.js (gate gave-room sign note, sign-ground pick
weight, empty-return voice hook). No policy files
(sibling sim-capdeliver-a owns scripts/policies/*).
No win-price, deed-gate, ladder, threshold, fight-gate
changes. [needs-eyes] in build commit.

1. SIGN CAPTURE. village.meetSigns [{mid,x,y,day,source,
   kind}], cap 16 newest. Noted only on a live wave-5
   contact a villager actually perceived and survived to
   tell (or allies survived): fieldFight evade, fieldFight
   fight-end (not when the teller died alone), expedition
   gate gave-room. Place = teller's node at contact.
   Scholar contacts are NOT captured in v1 (residual).
2. USABLE SIGN. Age <= 14 days (sign decays honestly),
   sign node != Haven tile (no direction in it), freshest
   wins, deterministic tie-break. Source need not still
   live — the village heard the report at the fire; voice
   names the source as reporter, past tense truthful.
3. DIRECTED RANGING. At a w5seek party launch (brain
   party_launch — the path that fires in sims — plus
   winPlanDepart launchParty and deedparty dawn ask for
   completeness), if a usable sign exists, the shared
   target tx,ty becomes the sign node, overriding the
   random ranging target AFTER the old draws are consumed
   (draw count preserved). No usable sign -> exactly the
   old ranging. Launched members' expedition records are
   stamped meetSign {mid,x,y,day,source}.
4. SIGN-GROUND WEIGHT. In expeditionMonster, if the
   fighter's expedition carries meetSign, their node is
   within Chebyshev 1 of the sign node, and sign age
   <= 14 at encounter: with probability 0.50 the pick is
   uniform among wave-5 species in the pool (any Producer
   — the sign says Producer country, not which kind
   lingers; no ledger-driven species targeting), else the
   old uniform pool pick. One extra RNG draw only on sign
   ground, armed leg only.
5. VOICE (sense-testing law, truthful or silent).
   Directed launch: one line naming holder, source,
   species as the village knows it, direction from Haven,
   and sign age in days; village-stamped <=1/day.
   Stale-only launch (signs exist, all >14d): ranging is
   old, and one line says the sign has gone cold, naming
   source/species/age; <=1/day shared stamp.
   Empty return: a directed party that returns having met
   no Producer says so once (holder named); a party that
   met one does not claim empty.
   Stats: meetSignsNoted, meetDirectedLaunches,
   meetVoices, meetStaleVoices, meetSignGroundPicks,
   meetSignGroundW5, meetEmptyReturns.

## Measurement

Paired legs identical seeds, fresh band 181101-181116
(worker whole-token verified 2026-12-11: rg -lw each seed
over evidence/scripts/docs *.md/*.js = 0 hits all 16;
claim fleshout-20261211T1915Z names this band).
Substrate exactly as deedparty/w5seek: DOORCHOICE=1
DOORPERSON=1, DOORVOICE/DOORREACT unset default ON
asserted, WAITFULL/CAPFIRST unset OFF asserted, pinned
talk/partystart/tierstrike/counter/court, W5SEEK=1 BOTH
legs, DEEDPARTY=0 BOTH legs (companion supply is
concept-dead; not re-litigated), control MEETSUPPLY=0,
armed MEETSUPPLY=1. 120d death-aware win-truncated
(reachability horizon: unlock d~54-104, sit d~90-108 on
Dec 6 bands; 120d contains the deed window).
Driver/analyzer cloned from deedparty lineage
(scripts/meetsupply-{driver,analyze}-20261211.js) +
meetSign census, directed/voice capture; rowSeq: deedparty
lineage carries none (checked Dec 6), nothing resurrected.
Pilot 8 paired (181101-181108) first; extend to confirm
8 (181109-181116), judged pooled 16, iff ALL: errors 0
both legs; control sat >=4/8; eligible >=4/8 (eligible =
w5 unlocked before sit/end AND lesser priced, either
leg); armed directed launches >=1; armed faced pooled
>= control-1; pilot guardrails sat >= control, lost
<= control. Else judge pilot only (scaled bars).
§15 panel: balance-panel competent, judged seeds, 120d,
substrate env, before MEETSUPPLY=0 after MEETSUPPLY=1
(W5SEEK=1, DEEDPARTY=0 both), intervention declared;
attach compare md/json + panel gz; never commit cases/.
Telemetry-check vs scale-wall baseline attempted on armed
glob; recorder refusal known; baseline NOT rolled.

## Frozen bars (§14 binding; miss = NO-GO, no re-scoring)

Judged pooled 16 if extended, else pilot 8 scaled.
- GATE: corpus complete, errors 0 both legs, control
  sat >=8/16 (pilot 4/8), eligible >=8/16 (pilot 4/8).
  Eligible < bar = INSUFFICIENT-DATA (not NO-GO).
- PRIMARY faced: distinct w5 faced at sit (end if unsat)
  pooled armed >= control+4 (pilot +2) AND deed-slot met
  (faced >=2 at sit, sat) armed >= control+2 seeds
  (pilot +1). Activity alone never GOs.
- MECHANISM: armed directed launches >=1 (pilot and
  pooled) AND sign-ground picks >=1 AND control directed
  = 0. Directed hunts must have ranged on a named sign
  (voice/census audit), not merely launched.
- VOICE: control meet voice lines 0; armed lines
  <=1/day/seed by construction; every sampled directed/
  stale line truthful (named source/species/age/direction
  match the sign store census that day) 100%; if directed
  launches >=1, directed voice lines >=1.
- IDENTITY: control meet stats all 0 + control meet
  voice 0 + proof fixture MEETSUPPLY=0 exact old (no-sign
  and planted-sign broken controls) and MEETSUPPLY=1 with
  W5SEEK=0 inert.
- GUARDRAILS: sat armed >= control; wins >= control;
  lost <= control; starvation pooled <= control+4
  (pilot +2); vp deaths pooled <= control+16 (pilot +8).
GO = gate+primary+mechanism+voice+identity+guardrails.
Enablement FROZEN: GO judged pooled 16 flips MEETSUPPLY
default ON within w5seek deed hunts (unset = on, =0 off;
still inert without W5SEEK) in a follow-up commit on this
branch with proof re-run. Pilot-only GO, NO-GO, or
INSUFFICIENT: stays opt-in =1, said plainly. W5SEEK and
DEEDPARTY defaults untouched either way.
Wall numbers both legs every report: national/table/
full/lesser/sat/wins, wave4/5-unlocked, faced, deed-met,
median survival, lost, death causes.
Sense-test: read directed/stale/empty lines verbatim.
Village assessment 2 seeds. Metric review mandatory.
Convergence line mandatory.
