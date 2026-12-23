# Journey leg ESTABLISHMENT — r380 run note (2026-12-19, Lane A)

## Run
Run id `playtest-20261219T0447Z-establishment-r380` (scheduled Fri
2026-12-18 22:45 CST). Leg 1 establishment, days 14–40 window, 42-day
horizon. Rotation read **1** → write 2 at closeout. Base master
`66b77a526`. Pre-flight: lock created (none before), disk 50%,
main-tree status empty (completed), pull up to date, reap SKIP
(registry lock held by sibling reaper). Registration: first attempt
timed out at 300s mid-checkout (partial removed, no registry entry);
second queued behind two sibling checkouts holding the registry lock
and completed. Heartbeat loop running. Prereg frozen before pilot:
`evidence/2026-12-19/journey-establishment-r380-prereg.md`, committed
with instruments `0ab973ba1` before the pilot ran (index clobber on
that commit repaired via ls-tree | update-index --add --index-info,
verified clean).

Plainly, per Steve Dec 8/9: this band does not show organic
convergence and is not reported as doing so. Establishment is judged
on its frozen bars; shaped vs organic never blurred.

## Panel
**FRESH band 283101–283108** (git-grep checked over evidence/**/*.md
+ scripts/*.js: all free; 281101/282101 claimed by sibling sims and
rejected; hidden-files grep killed under load, recorded incomplete).
Pilot 283101–283103 exit 0; panel exit 0. Driver + analyzer are r376
clones verbatim except run/output names + default seed
(diff-verified); opt-in env vars explicitly unset. Analyzer exit 0,
567 lines. Determinism: 283101 replayed after panel — JSON + convo
**byte-identical**.

All eight villages alive at end (9–11 souls; wave 4 on six seeds,
wave 3 on two; standing 0–199, three at the 199 pin); no collapse,
no jam-days, no broken-water dawns. Deaths 21–91/seed (panel 455);
pantryEnd 12,885–80,033; 0 stranded runs; **0 arrivals**; 2 exiles,
0 fled.

## Verdicts (frozen bars)
- **Q1 STRANDED-CLOSE, TWENTY-SEVENTH BAND: NO-OPPORTUNITY.** 0
  stranded runs, 0 stranded dawns. Mechanism carried by the
  cancel-press proof (31/31 re-green).
- **Q2 MOOT-CLOSE: NO-OPPORTUNITY.** 0 moot-closes, 0 reappeared.
  Proof mootclose 36/36 re-green.
- **Q3 SILENT-ARRIVAL: binding PASS (0 silent), supply expectation
  FAILED — and now attributed.** **0 arrivals** panel-wide, third
  straight zero; sequence …1,0,0,0, failed 5 of the last 6 bands.
  The owed supply-side look (below) shows supply is plentiful and
  acceptance is the gate: **24 curious visitors walked in across the
  panel (1–5 per seed) and none was invited.** In-window arrival
  remains unproven under this driver.
- **Q4 GUARDRAILS: GO — BASELINE ROLLED to 104 seeds.** Vs the
  96-seed baseline: deaths **56.9/seed vs 51.7 (+10.0%, bar
  [36.2, 67.2] ✓; hot-seed share top-2 = 168/455 = 36.9%)**,
  popAlive **10.3 vs 9.5 (+8.0%, bar [6.7, 12.4] ✓)**, pantry MEAN
  **47,468 vs 39,348 (+20.6%, bar [19,674, 59,022] ✓)**, median
  42,051, starvation **0 ✓**. All four within band; pooled means
  now deaths 52.1 / popAlive 9.6 / pantry 39,973. Telemetry check
  flagged 3 LOUD lines (−91/−91/−90% on sums) — the documented
  seed-count artifact (8 files vs 96-seed sums); adjudicated on
  means above.
- **Q5 SPOTTER: GO.** Cumulative 121 (bar ≥20 ✓), **8/8 seeds >0**,
  FASTER-ID 8/8 (245 benefit plays in 322 bump calls), end-holding
  113 (8/8 >0), **LADDER 8/8** (bar ≥6/8 — recovered from r376's
  at-the-bar 6/8).
- **Q6 SCHOLAR DEATHS: 1 — WATCH, best band in the series.** Felipe
  d26 a stranger (283107, off-haven, not haven-edge). No unnamed
  causes. Counts: r302 7, r306 1, r310 4, r315 7, r320 5, r324 8,
  r330 3, r335 0, r340 3, r345 5, r349 3, r353 5, r358 2, r362 4,
  r367 2, r372 3, r376 4, r380 1.
- **Q7 SLEEP-RETRY: 104 tried, 101 advanced — 3 non-advances.**
  DAY-DESYNC net drift +16, 18 attributed / 0 unattributed — GO.
- **Q8 EXILE RATE: 2 — WATCH.** Emilio + Naran (283106, d17, moot
  path, both HEARD with advance notice, both voiced). Counts now
  11, 8, 3, 6, 10, 13, 2, 2, 3, 5, 3, 6, 2, 2, 2, 3, 0, 0, 2, 0, 0, 2.
- **Q9 PEOPLE BARS (binding): PASS 3 of 3.** Double-goodbye **0**
  (finished-farewell family **+2**, down from +3); **warm closer on
  owed grief 0** (Donna/Riley mourning Ji, both honored, neither
  cheered); fabricated settled claim **0**. Meta resume quotes
  **×5/16 openings — down from ×8/16**, back at the r372 level.
- **Q1b WANT-RAISE: GO.** 68/605 (11.2%; bar ≥10%), zero-raise
  seeds 0/8. F5 shape recurs (thinnest 4.8%, fattest 21.2%).
- **Q1 FAVORLESS ASK: GO.** 1/68 (1.5%; bar <20%).
- **Q2 SITTING CLOSES: GO.** 0/16 CUT; 5 engine-ended with closing
  beats.
- **WARN-HEED: GO — 0 engaged-unnamed.** 36 warn_you sittings, 14
  delivered. Descriptive unsaid-warning repeats: Sigrun ×3, Rafael
  ×3, Raul ×3, Rosa ×2, Autumn ×2, Liam ×2 — the habit persists.
- **COUNTER LABELS: clean.** 230 lines, 0 comma-clause, 0 em-dash.
- **BOWCRAFT: 25 bows equipped** (r376: 24) — reported only; every
  village equips at least one this band.
- **SETTLED-FAVOR / DRY2 / SELFWIT: all 0.**
- **WINPLAN: GO, and no quiet village.** Plans seeded 8/8
  (planSeeds 30); partyDepartures 127 on **8/8 seeds**,
  distribution **7,8,11,11,15,22,26,27** (r376: 0,9,9,12,13,14,14,32);
  partyFights 494; depart beats 103 ≤ departures. Seeds-with-plans
  watch (≥7/8): **8/8 — met**. **TRIO GAP: 0 trios, 0 quads — 31st
  straight run.** Pairs only.
- **END BAR: GO.** 9/9 broken-live forage opportunities closed
  within 2 dawns. TRUST 0 drops. JAM 0 days.
- **CODEX:** 301 plants panel-wide (r376: 290).
- **VILLAGE BAR: GO.** 8/8 aliveAt40 ≥6 by the field (min 9,
  283106), and all eight genuinely standing at d40.
- **QUIET-VILLAGE WATCH: cleared this band** — every village
  departs (min 7). Standing runs 0–199: three villages at the 199
  pin (283104, 283107, 283108), six at wave 4 — but **283106 ends
  at standing 0** despite 11 departures and 17 party fights (wave
  3, 9 souls, pantry 16,884, the band's two exiles): the
  standing-0 active village recurs (r376: 277108). One more village
  still wave 3 (283102, standing 75).
- **Q10 NEW-CODE WATCHES:** no opt-in lever lines
  (SHAPECOMMIT/MEDDEPART/MEDSUPPLY/RESTRAINTRELEASE/ASKATWARM/etc.)
  in convo or JSON grep — no wiring surprise under capflip
  defaults. Naming-voter ghost: no gone proposer observed in
  sample. NV fluent-English correction 0 (no NV sitting sampled);
  table-opener orphan 0 in sample. Role menu ×1 (Kofi); NV
  double/triple gesture **0**; teach re-ask loops **0**;
  question-then-closer unanswered **×3** (Patrick, Abdul,
  Christian — up from ×1); subject-dismissal stitches **×4**;
  Columbus **×1 sitting**; table line **×0**; self-name template
  **×0**; gossip template ×2 lines + identical gossip served twice
  in one village (Dorothy/Ivan, Ruby/Liam); "Good talk…" closer
  **×5**; **meta resume quotes ×5/16 openings**.

## Q3 supply-side look (owed since r372, done this run)
Code read + panel data, no src change. The chain: `considerStrangers`
(betrayal.js) spawns visitors at up to ~0.45/day at full notability
(day≥7 + pantry>15k + System = 80); `considerApplications`
(membership.js) generates remote applications at ~0.40/day at the
same notability. Supply is not the gate — **24 curious visitors
walked in across this panel** (283101 d12/18/24/30, 283107 five
times, every seed at least once) and left uninvited the next day.
Acceptance has exactly two paths: the player invites/accepts
(UI verbs the competent-player driver never exercises — no
application/visitor handling in the driver at all), or
`villageAutoRecruit`, which is deliberately gated to thin villages
(roster <8, "healthy villages wait on the leader"). These villages
sat at roster 9–12 all band, so neither path ever fired. Earlier
bands' arrivals (9,4,3,7…) are consistent with rosters dipping
under 8 and auto-recruit firing. Attribution: **harness/policy +
deliberate design gate, not an engine supply defect.** The Q3
expectation (≥1 arrival) as written measures whether the driver
plays the intake verbs, not whether the world supplies people.
Options for the coordinator/build arm, in order: (1) teach the
driver the competent-player intake verbs (invite curious/fleeing
visitors, judge applications) and re-baseline guardrails knowingly;
(2) retire/re-scope the expectation to thin-roster bands; (3) a
Steve design call on whether a healthy village's people should
ever take in a wanderer without the leader's word. No change made
here: (1) breaks panel comparability, (3) contradicts a stated
design comment — both are above a journey band's pay grade, but
the watching is over; the mechanism is named.

## Village assessment (plain words)
Eight villages standing at day 40 — 9 to 11 souls, six at wave 4,
three pinned at standing 199. Nobody collapsed; nobody starved;
nobody walked in to stay, though two dozen curious wanderers walked
in and back out; two men were exiled by moot, heard and voiced. One
scholar died (a stranger, off-haven) — the quietest scholar band in
the series. Every village leaves home now (departures 7–27, no
quiet village), knowledge spreads wider (spotter 121, ladder 8/8,
codex 301), and the guardrails rolled the baseline again. The sore
spots: one busy village the standing ladder scored at zero
(283106, again), parties still pairs (31 runs), and intake that
only the player can perform.

## People check — PASS 3 of 3 (sense; all 16 sittings read)
Detail: hidden_files/evidence/2026-12-19/
journey-establishment-r380-peoplecheck.md. Marta's small provable
beliefs, Sophia's taken kin, Donna/Riley mourning Ji, and Raul's
raid are the good half. The leak: five openings still announce
their own resume mechanics, three sittings end on an unanswered
question, and one village served the identical gossip twice.

## Blank filled / documented
No src change this run. Documented blanks for the build arm, in
order: (1) **Arrivals acceptance gate** — supply proven (24 curious
visitors), acceptance player-only + auto-recruit roster<8; driver
never plays intake verbs; decision owed (driver verbs vs re-scoped
expectation vs Steve design call), see Q3 look above. (2)
**Standing-0 active village 283106** — 11 departures, 17 fights,
standing 0; second straight band. (3) **Meta resume ×5/16** —
improved, unmoved in kind. (4) **Question-then-closer ×3** — up
from ×1. (5) **Unsaid warnings as habit** — Sigrun/Rafael/Raul ×3.
(6) Trio gap 31st run. Cleared this band: quiet village (none),
ladder (8/8), scholar deaths (1), bowcraft coverage (every village
equips).

## Reachable / fun / winnable
Reachable: yes — mourning, taken-kin, belief, raid-aftermath, teach
and gossip sittings all fire in the d14–40 window; arrivals as
members do not, though visitors visibly come and go. Fun: people
with inner lives are the good half; resume-mechanics openings and
wanderers nobody takes in are the leak. Winnable: not judged on
this leg — standing 0–199 by end (three at the 199 pin, two
villages still wave 3), none near national; the establishment
threats are the intake gate, the standing-0 village, and pairs-only
parties, not starvation.

## Metric review
1. **Q4 rolled again.** All four guardrails inside vs the 96-seed
   baseline; pooled to 104 (deaths 52.1 / popAlive 9.6 / pantry
   39,973). Bars for next band vs 104-seed means: deaths
   [36.5, 67.7], popAlive [6.7, 12.4], pantry mean [19,987, 59,960],
   starvation 0.
2. **Hot-seed share:** 36.9% — deaths mean inside, watch the tail
   (283103: 91 deaths, standing 145 — a village can bleed and climb
   at once).
3. **Departures distribution:** 7,8,11,11,15,22,26,27 — no zero;
   quiet-village shape absent under capflip defaults. Keep.
4. **Arrivals expectation:** ≥1 kept on paper, 0 again — but now
   attributed to acceptance, not supply (24 curious visitors, 0
   invited). Proposal for next band: replace the expectation with
   a **curious-visitor count** (supply, descriptive) plus the
   binding 0-silent bar, until the intake-verb decision lands;
   keeping an expectation the driver structurally cannot meet is
   measuring the harness. Bar unchanged this band, per prereg.
5. **Want-raise:** 11.2%, bar met; F5 thin/fat (4.8% / 21.2%)
   persists descriptively.
6. **People bars:** meta resume ×5/16 improves on r376 ×8 — two
   bands at ≤5 in the last three; finished-farewell +2 improving;
   question-then-closer ×3 is the new watch.
7. **Scholar deaths 1:** haven-edge shape absent this band (the
   one death off-haven); ≥5 remains INVESTIGATE by the frozen bar.
8. **LADDER 8/8:** spotter knowledge spread recovered; watch
   unchanged.

## Gate / closeout
No src change. Inherited proofs re-green: r324 winddown 6/6,
cancel-press 31/31, mootclose 36/36, resume-winddown-quote 17/17.
Panel + analyzer + determinism replay are the evidence. Telemetry
LOUD lines adjudicated above (seed-count artifact on sums; means
all inside); baseline ROLLED to 104 seeds (backup
establishment.json.20261219-pre-r380.bak). Commits ready for
coordinator merge — "merged locally, pending ship" is the
coordinator's to complete.
