# sim-standscale-b — evidence (standing-without-scale classification diag)

**Verdict: GO (diagnostic) — pooled 16 paired, residual 0**
(prereg `sim-standscale-b-prereg.md` §5). Every seed
classified, census identity byte-exact incl seq 16/16, and
the conversion blank now has a mechanism, not a shape:
**villages never form a second link.** On the risk-aware
surface, max active links = **1 on 16/16 seeds** (always a
single Haven-primary link, first formed d21–50), so no
polity ever qualifies (`_havenPolity` ever 0/16),
`pendingNational` never stages (0/16), scaleRank national
0/16 — while ladder stage 3 (National Standing) is reached
on **16/16** (national-counted peak 44–87 vs bar 40) and
gated village standing peaks at 320–575 on the 7 seeds that
clear the t5 bar. Standing and ladder both convert; scale
cannot, because national needs ≥3 seasoned relationships
(or a belong/covenant/trade equivalent) and the village
only ever holds one. Diplomacy standing is **0 on 16/16
seeds ever** — the single link never counts (seasoned +
regional-plus filter), so village standing is war+plenty
only. This is the 167116 shape (standing 600, wave 5,
scale village, unwon) with the cause named: it is not a
standing-accumulation problem, it is a link-count problem.

Pilot 171101–171108 instrument bars all pass (identity,
residual 0, validity, coverage) → confirm 171109–171116
ran per frozen staging; judged pooled. Substrate seqfix/
arenafall §3 both legs, risk-aware policy, capture ON both
legs, 120d death-aware win-truncated, sole variable
`STANDSCALE_CENSUS=0` before vs `=1` after. Corpus anchor
`b97c4f3fc` (base `c2f581c7d` arenafall tip + prereg
`a7988d9fd` + instruments). Heartbeat script hung/timed
out repeatedly this run (registry lock contention; noted,
work proceeded, retry also timed out).

## Frozen bars (pooled) — exact numbers

| Bar | Rule | Result | Pass |
|---|---|---|---|
| INSUFFICIENT | target (unwon OR non-national) <4 | target **16/16** (national 0/16) | not hit |
| COMPLETENESS | 16/16 classified, residual 0 | **16/16, residual 0** | **pass** |
| IDENTITY | byte-identical incl seq minus mode/leg/censusEnv/standscaleDaily | **16/16** | **pass** |
| COVERAGE | census rows ≥ days−2, 0 census errors | all seeds (70–97 rows pilot; pooled clean) | pass |
| GUARDRAILS | wins/national/wave5 ≥ before−1, median ≥ −5d, lost ≤ +1 | exact zero-delta (below) | pass |
| SENSE | transcripts like people, refusal ≤2/seed-day | below; refusals pooled 1 | pass |
| Validity | seed sets, env labels, arm/policy, capture, substrate, 0 errors, allFights | clean, sysSays == sysSayCalls every file | pass |

Proof `scripts/test-standscale-b.js` **67/67** pre- and
post-corpus (synthetic taxonomy all six chain classes +
broken controls missing/empty census → residual,
ladder-short ≠ scale-short, won/lost secondary chain;
staged encounter-gear fixture geared scholar + party:
snapshot state-JSON unchanged + 0 RNG draws, deed/seat
replica == real `deedGateReady()`/`tableSeat()` at fresh,
lesser-staged, national deed-ok, and full-staged states).
Analyzer `--selftest` **23/23**. Inherited arenafall proof
**136/136** post-corpus.

## Classification distribution (pooled 16)

Primary: **won 13, lost 3** (171103 d73, 171108 d72,
171111 d59), chain classes as primary 0 — every unwon seed
died; there is no horizon-unwon seed on this band.
Chain (secondary for won/lost, target set = 16/16):
**standing-short 9, standing-ladder-met-scale-short 7**,
standing-met-ladder-short 0, scale-met-deed-short 0,
deed-met-capstone-undelivered 0,
capstone-delivered-seat-unwon 0, residual-other 0.
Frozen binding link = standing-short (9/16) — but read the
mechanism before acting on that label (metric review):
4 of the 9 peak at gated exactly **199** (defer5 pin;
raw peaks 200–285, pin days 7–44/seed), and **all 16
seeds are scale-short in fact** (national 0/16, polity
0/16, links max 1) regardless of chain order. The chain
names the first failing link; the universal failing link
is scale/polity. Sub-flags: national-never 16/16,
regional-never 1/16 (171111, lost d59), pendingNational-
ever 0, polity-ever 0, seat-priced-lesser 15/16,
seat-priced-full 0, tableWaiting-ever 15/16, wave5-
unlocked 7/16, wave5-faced ≥1 4/16 / ≥2 2/16, pin199
10/16, standing-under-100 0.

Per-seed peaks: gated standing sorted
125,145,150,170,185,199×4,320,325,350,355,375,375,575;
ladder national-counted 44–87 (bar 40) stage 3 on 16/16;
max active links 1, max seasoned subs 1 (8/16), covenant/
trade seasoned 0, belong-active 0, link kinds primary-only
16/16, max link trust 30–55, diplomacy standing 0 ever.
Deed ok ever 0/16 (scale slot fails by construction);
capstone delivered 0/16, military_tribute ready-days >0
on 7/16 (1–23 days), trade_charter/feast_embassy ready
0 days pooled — same dead roads fullseat-a found, here
behind the scale wall as well.

## Wall numbers (both legs identical, risk-aware policy)

National **0/16**, table — (sitting not observed by this
instrument; lesser priced 15/16, wins 13/16), wins
**13/16**, wave-4 16/16, wave-5 7/16, median survival
**90d**, villages lost **3/16**, max standing 575, deaths
1,446 pooled. Same wall shape as seqfix/arenafall: lesser
road won ~d90–98 at regional scale, national never
approached — now with the reason measured: one link,
no polity, no pending beat, ever.

## Sense-testing — transcripts

The naming collision is audible: the ladder beat announces
"📡 NATIONAL STANDING — the galaxy has to reckon with Haven
now. One last deed stands between the village and the
Galactic Seat: tribute, charter, or embassy." as early as
**d21–50** (171107 d21, scaleRank still village; regional
scale only d43; national scale never). A player hearing
that reasonably believes they are national and one deed
from the full seat; the deed gate's scale slot disagrees
silently in the other direction. Villager/System lines
otherwise read like people and remember deeds; refusals
pooled 1 (max ≤2/seed-day bar met). Repetition note (not
this arm's blank): standing beats are one fixed line per
rung, identical across seeds — the known 1-line-pool class.

## Village assessment

These villages win the lesser road and bleed doing it:
13/16 won d90–98, 3 lost, 1,446 deaths pooled (~90/
village) — expedition 795, villager combat 421, combat
131; starvation 6, thirst 3. Who thrived: 171107
(standing 575 all war, ladder nc 87, won d90, 162 deaths),
171101/171114 (375). Who bled for nothing: 171111 (lost
d59, never regional, standing 125, wave-5 never unlocked);
171103/171108 (lost d72–73 with lesser priced and waiting
— died holding the offer, fullseat-a's floor-wait shape).
Blank filled: why standing doesn't convert — link count
caps at 1, so polity/national/deed-scale/capstone-charter
are all unreachable on this surface no matter how high
standing or ladder climb; diplomacy points never accrue.
Blank documented: WHY the second link never forms
(proposal never issued vs refused vs no candidate
perceived) is not in this census — that is the next diag,
and it is a villager/policy perception question, not a
threshold question. Do not tune standing/ladder/scale
thresholds on this evidence.

## Panel + telemetry

Balanced panel (§15) pooled attached
(`standscale-b-panel.md`): **zero delta on every observed
metric** (win rate 0.8125=0.8125, national 0=0, village
deaths/run 90.375=90.375, community loss 0.1875=0.1875),
decision `review_required` on unobserved metrics only —
named, as prereg allowed. Telemetry vs scale-wall
baseline: **recorder-refusal as expected**, verbatim:
"telemetry-check: refusing recorder-corpus input: all 8
--current rows carry top-level anchorCommit, so they are
sweep recorder rows, not runs." Baseline not re-seeded.

## Metric review (§14)

Completeness + identity measured what they should: the
classifier is exhaustive (residual 0) and the census is
provably neutral (16/16 byte-identity), so the counts are
the game's, not the instrument's. But the frozen chain
order understates the finding: "binding = standing-short
9/16" invites standing tuning, when 4/9 are defer5 pins at
199 with raw ≥200 and all 16 are scale-short by link
count. The sub-flags + link census carried the real
information. For the next census: report chain AND
universal-blocker flags (links/polity/pending) as
co-primary, and split standing-short into pin199 vs
genuinely-short. Convergence: **converged for the
classification question** — conversion stops at link
formation; next blank is second-link supply/perception.
Next blanks: (1) second-link diag — are link proposals
issued/answered/perceived after the first link on the
risk-aware surface (proposeLink/answer census, candidate
perception); (2) diplomacy-standing dead channel (0/16 —
seasoned+regional-plus filter makes the first link worth
nothing); (3) NATIONAL STANDING beat naming vs scaleRank
national (player-facing collision, steve-call on wording).

## Findings (coordinator appends to sim-findings.md)

- [open] 2026-12-06 — scale / link formation —
  standing-without-scale classified (sim-standscale-b):
  pooled 16 risk-aware, residual 0, identity 16/16;
  ladder stage 3 on 16/16 (nc 44–87 vs 40), gated
  standing ≥320 on 7/16, yet national 0/16 because max
  active links = 1 on 16/16 (single Haven-primary link,
  polity ever 0, pendingNational ever 0, diplomacy
  standing 0 ever). Chain: standing-short 9 (4× pin199),
  standing-ladder-met-scale-short 7. Next: second-link
  supply/perception diag (proposals issued/answered/
  candidates perceived); do not tune standing/ladder/
  scale thresholds on this evidence.
- [steve-call] 2026-12-06 — ladder / voice — "NATIONAL
  STANDING — the galaxy has to reckon with Haven now. One
  last deed stands between the village and the Galactic
  Seat" fires d21–50 while scaleRank is village/regional
  and national scale may never come (sim-standscale-b
  16/16 stage-3, 0/16 national). Naming collision between
  ladder National Standing and scale national; wording is
  Steve's call.

## Files

Prereg `sim-standscale-b-prereg.md`; corpora
`perseed-standscale-b-{before,after}/` +
`perseed-standscale-b-confirm-{before,after}/` (32 files);
analyses `standscale-b-{pilot,pooled}-analysis.json`;
panel `standscale-b-panel.md` + `.json` +
`-{before,after}.json.gz`. Instruments
`scripts/standscale-field-driver-b.js`,
`scripts/analyze-standscale-b.js`,
`scripts/build-standscale-b-panels.js`, proof
`scripts/test-standscale-b.js` 67/67. Zero `src/js`
changes, zero `scripts/policies/*`/`sim-harness.js`/
`competent.js`/`table.js`/`hierarchy.js`/`contests.js`
changes. No push/bump/live-verify — coordinator merges
--ff-only, merged locally pending ship.
