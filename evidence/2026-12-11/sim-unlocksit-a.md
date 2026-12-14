# Unlock-vs-sit + first-contact census — EVIDENCE (arm sim-unlocksit-a)

Run fleshout-20261211T2315Z Loop A, axis scale-onramp.
Base 50c8b4067, prereg c049ed89a frozen before corpus,
instrument c1fbe5b13. Fresh band 191101-191116 x 120d
death-aware win-truncated, exact launchpool substrate
(W5SEEK=1 MEETSUPPLY=1 SIGNSCHOLAR=1 DEEDPARTY=0,
SIGNLAUNCH=0 explicit, door substrate pinned), single
leg, record-only wraps + daily unlock census (pure
reads). Pilot 191101-191108 valid (errors 0, residual 0,
capture 8/8), extension rule MET, confirm run, judged
pooled 16. Proof scripts/test-sim-unlocksit-a.js 22/22
pre- and post-corpus. Summary unlocksit-summary.json;
perseed-unlocksit-a/ (16 files). Zero src/js, zero policy
changes. Telemetry vs scale-wall baseline attempted —
REFUSED recorder-corpus exit 2 (known); baseline NOT
rolled. §15 panel N/A: single-leg census, no lever,
nothing to compare (launchpool precedent). Heartbeat:
first ok, second timed out (registry jam, known).
Master moved during corpus (bondflip-b landed); corpus
substrate is base 50c8b4067 as preregistered, branch
rebased onto master after evidence commit, proof re-run
(coordinator note in report).

## Verdict vs frozen bars (§14 binding, pooled 16): GO (instrument)

Corpus 16/16, instrument errors 0, every seed exactly
one bucket residual 0, unlock/sit/offer/deed capture
complete-or-explicitly-never 16/16, directed stat 10 =
directed launched events 10. Primary deliverable below.
No lever claimed; this census ranks the next lever.

## Bucket distribution

All 16: never-unlock 8, holder-no-contact-supply 3,
deed-met 2, sign-same-day-deed 2,
runway-shortfall-other-named 1 (holder-contact-faced1-
second-short), unlock-at-or-after-sit 0,
holder-no-contact-perception 0, contact-timing 0.
Deed-unmet-at-sit subset (11): never-unlock 7,
supply 3, runway-other 1. (8th never-unlock is 191106,
village lost d24, never sat.)

| seed | bucket | unlock | offer | sit | deed | runway sit | faced | holder-days | holder launch D/U | first contact |
|---|---|---|---|---|---|---|---|---|---|---|
| 191101 | deed-met | 55 | 33 | 90 | 63 | 35 | 2 | 11 | 2/2 | 56 |
| 191102 | never-unlock/readiness5 | – | 44 | 90 | – | – | 0 | 0 | 0/0 | – |
| 191103 | never-unlock/readiness5 | – | 48 | 92 | – | – | 0 | 0 | 0/0 | – |
| 191104 | deed-met | 45 | 42 | 96 | 63 | 51 | 6 | 28 | 4/5 | 46 |
| 191105 | supply | 87 | 36 | 94 | – | 7 | 0 | 6 | 0/0 | – |
| 191106 | never-unlock/w3 (lost) | – | – | – | – | – | 0 | 0 | 0/0 | – |
| 191107 | supply | 69 | 43 | 101 | – | 32 | 0 | 1 | 0/0 | – |
| 191108 | never-unlock/readiness5 | – | 44 | 90 | – | – | 0 | 0 | 0/0 | – |
| 191109 | never-unlock/readiness5 | – | 33 | 91 | – | – | 0 | 0 | 0/0 | – |
| 191110 | sign-same-day-deed | 60 | 32 | 90 | 65 | 30 | 4 | 12 | 0/4 | 65 |
| 191111 | never-unlock/readiness5 | – | 54 | 90 | – | – | 0 | 0 | 0/0 | – |
| 191112 | runway-other/faced1 | 73 | 48 | 90 | – | 17 | 1 | 14 | 1/5 | 87 |
| 191113 | supply | 83 | 30 | 94 | – | 11 | 0 | 10 | 0/7 | – |
| 191114 | sign-same-day-deed | 52 | 37 | 91 | 57 | 39 | 3 | 12 | 0/4 | 57 |
| 191115 | never-unlock/readiness5 | – | 34 | 92 | – | – | 0 | 0 | 0/0 | – |
| 191116 | never-unlock/readiness5 | – | 52 | 94 | – | – | 0 | 0 | 0/0 | – |

## (a) Unlock vs sit: the veterans term is the clock

Runway unlock->sit on the 8 unlocked seeds: 7, 11, 17,
30, 32, 35, 39, 51 days (median 32). Unlock-at/after-sit
0/16 this band (launchpool had 4/16) — the gate either
releases with weeks to spare or never. Offer always
precedes unlock (offer->unlock gap 3–53d, offer d30–54):
the table offer is not the late term; unlock is.
Unlock day = first day living veterans (wave-4+ killers)
reach 2 on 7/8 unlocked seeds (191107: veterans-2 d68,
unlock d69). Standing is never the binding term at sit
on never-unlock seeds: raw standing 220–365 (bar 200),
capped = raw (plenty-cap never binds), gated pinned at
199 for 17–44 days by readiness5-defer, short bar =
veterans on all 7 (armor co-short only 191108: 3/4),
armored/armed/tricks otherwise far over demand
(e.g. 191116 armored 9/4, armed 11/6, tricks 23/3,
veterans 0/2). Wave-4 faced is not binding either:
distinct wave-4 faced 1–5 on 6/7 (191102: 0 faced, 0
field fights — the one true no-contact-with-wave-4).
What binds is wave-4 KILLS by two distinct living
villagers: w4+ kills 0–1 on all 7 never-unlock seeds,
max living veterans 0–1, and the single kills often
land at/after the sit window (191103 d89, 191109 d91 =
sit day, 191115 d92 = sit day). Fight gate wave-4 seek
= 0 on all 16 seeds; avoid counts 0–13 — villagers
avoid wave-4 and kills are incidental, so the second
veteran is a lottery, not a plan anyone executes.
Even unlocked seeds paid the defer: pin-199 days
191105 38, 191113 21, 191112 18 before release.

## (b) First contact: supply, not perception

Perception bucket 0, timing bucket 0. On every
deed-unmet seed where a holder existed and contact
happened, the holder was party to it. The 3 supply
seeds split by mechanism:
- 191105 (runway 7) + 191113 (runway 11): zero Producer
  spawns and zero wave-5 casts in the whole run despite
  unlock d87/d83 — no Producer ever existed in the
  world to meet. 191113 holders ranged 7 undirected
  launches onto wave-4 tiles; 191105 holder (party
  stage, party 0, health 42→97) never launched in 6
  holder-days. Supply proper: spawn/cast supply after
  late unlock.
- 191107 (runway 32): Producers existed (5 spawns,
  5 casts, up to 5 alive) but nobody met one; the only
  stamped holder, Liam, was stamped at health 6 on
  unlock day d69, died d70, and NO successor was ever
  stamped in the remaining 31 days. Holder succession /
  stamp persistence, not Producer absence.
191112 (runway-other): contact d87, faced 1, sign same
day, directed launch 1 — second distinct Producer not
found in final 3 days before sit d90. Late first
contact, not perception failure.

## Wall numbers (pooled 16, single leg)

national 14/16, regional 15/16, lesser-ever 15/16,
full-ever 1/16, sat 15/16 (14 lesser + 1 full), wins
15/16, wave4-unlocked 15/16, wave5-unlocked 8/16,
faced pooled 16, deed-met at sit 4/16, median gameDays
91, lost 1/16 (191106 d24), directed events 10.
Deaths 1234 (monster ~92%, villager ~8%, person 5).
Spot sanity vs launchpool wall (national 13, full 3,
sat 15, wins 15, wave5 10, deed-met 4, median 91,
lost 1): same shape, full seat rarer this band.
Organic read, plainly: ordinary villages sit lesser
and win; the full seat is gated first by the second
living wave-4 killer (7/11 deed-unmet), then by
Producer existence/holder succession after unlock
(3/11). Directed ranging is downstream of both.

## Sense-test (voiced to people, weekly templates)

Unlock/deed/shortfall are voiced by villagers, not
silent and not System-only. Holder voice truthful:
191101 d56 Bao "A lesser seat, unless we face two
different Producers. None so far."; d57 Sam "We've
faced one of the Producers… I'm going out to find the
other kind". Shortfall voice names the exact bind:
191102 d64 Thabo "The fifth draft isn't waiting on
food or walls. It's waiting on two blooded fighters
alive at once, and not one of us has killed a
fourth-draft beast yet."; 191112 d54 Aubrey "Count us:
Ursula is blooded, and that's the whole list — one
where the fifth draft wants two…" Flag: the shortfall
pool is ~3 templates repeated verbatim every 7 days
with rotating speakers (191102 d64/78 identical,
d71/85 identical; 191112 d54/61 identical) — truthful
counts, robotic cadence. No stale count sampled.
Unlock beat (System voice) fired on unlock day 8/8.

## Village assessment

191102: national, offer d44, standing raw 261, armored
8, armed 8, tricks 31 — and zero wave-4 field fights,
zero kills, veterans 0/2, pinned 199 for 27 days, sat
lesser d90. Who thrived: everyone except the war
effort; what was missing was any villager willing to
seek a wave-4 fight. 191107: unlock d69 on two
influencer kills (d67/68), Liam stamped dying, dead
d70, no successor holder, Producers alive in the
world unmet for 31 days, sat lesser d101 faced 0.
Blank documented: holder succession after holder death
+ post-unlock Producer spawn/cast supply (191105/
191113 zero spawns). Blank filled: binding-term census
proving readiness5 veterans, not standing/plenty/w4-
faced, is the never-unlock term, with pin durations.

## Metric review (§14)

Bars held; taxonomy mostly held. (1) Supply bucket
lumps three mechanisms (no-spawn, holder-death-no-
successor, party-wait-no-launch) — next census should
subclass supply by spawnsW5/castsW5 + holder-death.
(2) directedHolderLaunches originally read expedition
meetSign stamp, which is absent at startExpedition
post-read (0 directed despite 10 credits); fixed
analyzer-side to launchedEv same day+vid credit —
classifier buckets unaffected (directedLaunches was
already credit-based). (3) Holder-days counts daily
rows with >=1 holder, not holder-person-days; 191107's
1 holder-day vs 32-day runway is the honest contrast
either way. (4) Beat day = daily unlock day 7/8
(191110 beat d59, daily d60; 191107 veterans-2 d68,
unlock d69) — daily census lag <=1d, runway numbers
carry that grain. Convergence: converging — choke
re-named again, upstream: second living wave-4 killer
(7/11), then Producer existence + holder succession
(3/11). Not converged; organic full seat 1/16.

## Next lever, ranked by bucket size (perception-clean)

1. NEVER-UNLOCK 7/11 — second-veteran production:
   villagers who know the shortfall (voiced weekly)
   should seek a wave-4 fight as a party when veterans
   <2 and standing already clears t5 — perception-clean
   via villageLastSeenDay/know.fought/sign-style heard
   locations for wave-4, never worldMonsters scan.
   Gate seek is currently 0/16; that is the lever.
   (Readiness demand itself is Steve's bar — do not
   tune demand 2 without his call; make villagers
   able to meet it.)
2. SUPPLY 3/11 — (i) holder succession: re-stamp a
   successor when the stamped holder dies/is unfit
   (191107); (ii) post-unlock Producer presence:
   spawn/cast cadence after late unlock (191105/191113
   zero spawns in 7–11d runway) — supply-side, check
   spawn director before touching ranging.
3. RUNWAY-OTHER 1/11 — earlier first contact follows
   from 1+2; no separate lever.

## Findings lines for coordinator (append to sim-findings.md)

- [open] 2026-12-11 — standing/readiness — unlocksit census (sim-unlocksit-a, pooled 16): never-unlock 7/11 deed-unmet-at-sit, ALL readiness5-defer veterans (raw standing 220-365 vs bar 200, gated pinned 199 for 17-44d, w4+ kills 0-1, fight-gate wave4 seek 0/16 seeds); unlock day = second-living-veteran day 7/8. Standing/plenty-cap/w4-faced never bind. Next lever: perception-clean wave4-seek party when veterans<2.
- [open] 2026-12-11 — win-plan — first-contact split is supply 3, perception 0, timing 0 (sim-unlocksit-a): 191105/191113 zero Producer spawns/casts after unlock d87/d83; 191107 sole holder stamped at health 6, died next day, no successor stamped in 31d runway with Producers alive unmet. Holder succession + post-unlock spawn supply, not ranging aim.
