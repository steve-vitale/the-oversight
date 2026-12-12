# sim-tradepeer-b — evidence (TRADEPEER charter-road enablement)

**Verdict: pilot NO-GO, killed-at-pilot — confirm
246109–246116 NOT spent, TRADEPEER stays opt-in
(`TRADEPEER=1`), no default flip, zero code change.**
Prereg `sim-tradepeer-b-prereg.md` (fd967ea87, frozen
before sims, base master 064b16d34). Paired pilot 8,
shipped defaults, sole variable TRADEPEER absent vs =1,
150d death-aware, band 246101–246108, residual 0,
0 instrument errors, flags exact. Treatment verb ran
739 dawn checks and proposed **0 times**: eligible-peer
days **0/8 seeds, 0 census days** in both legs, bonds
formed 0=0, seasoned bond-days 0=0, charter-ready days
0=0, CHARTERVOICE lines 0. Every paired outcome
identical seed-for-seed. Proof
`scripts/test-tradepeer-b.js` **10/10** pre-corpus
(gate semantics, eligibility fixtures, unset==`=0`
byte-identical probe seed 246999 90d); analyzer
`--selftest` **6/6**. Index clobber struck after each
safe-commit (staged-deleted + untracked twins), repaired
via `ls-tree -r | update-index --add --index-info` each
time; commits verified. Heartbeat ok after one
registry-lock skip under load.

Kill taxonomy (§14a): **SUBSTRATE-MISSING** (mechanism
named below) — not CONCEPT-DEAD: on the r337 door
substrate the same verb proposed 4 times and formed 4/4
bonds. Not METRIC-BROKEN: the bar (≥4 bonds pilot) was
sized off r337's 4 formations in 8 seeds; the substrate
moved under it. The arm returns only with a substrate
change (a courtship/lead-restraint lever that leaves a
warm unlinked peer at regional+), not with more seeds.

## Frozen bars (pilot 8; pooled unjudged — confirm unrun)

| Bar | Rule | Result | Pass |
|---|---|---|---|
| GATE | errors 0, residual 0, flags exact, control proposals/checks 0 | all clean; control 0/0 | pass |
| SENSE | proposals opinion≥10, 7d spacing, 28d cooldown; voice lines truthful | 0 proposals, 0 voice lines — vacuously clean, nothing to audit | pass (vacuous) |
| PILOT EXTENSION | bonds ≥4 and ≥control+3, seeds≥1 ≥control+2, guardrails | bonds **0** vs 0; seeds≥1 **0** vs 0 | **fail → killed-at-pilot** |
| GUARDRAILS | national/wins/sat/full/wave5 ≥−1, lost ≤+1, median ≥−5, people ≤max(+10%,+5) | every number identical (below) | pass |
| PRIMARY (pooled) | bonds ≥8, ≥control+6, seeds≥1 ≥6, seasoned/charter clause | unjudged, confirm unspent | — |

## Why zero: the lead road eats the charter's peers first

Eligibility needs regional+ AND a known peer with
opinion ≥10 AND no active link of any kind. On shipped
defaults the competent village links its neighbors as
subordinates almost immediately — first link day 7–13
on all 8 seeds, 3–6 links per village — while regional
rank arrives day 29–35. By the time the charter gate
opens, every warm known fire is already a subordinate:
known peers 4–6 per village, max opinion 8–22 (opinion
≥10 on 3–69 census days per seed), yet eligible-peer
days 0. Census split: 55–75 days/seed gates-open-but-no-
peer (`eligible=[]`), rest village-gate-closed (below
regional / capstone delivered / pending counter). This
is r337's named wall, sharpened: r337's door substrate
still left an askable peer on 3/8 seeds; today's shipped
stack (faster linking, sit ~d90) leaves none on 8/8.
CHARTERVOICE is silent for the same reason — truthfully:
the road is never askable, so nobody names it. The
charter road is not refused; it is pre-empted. Flipping
TRADEPEER default-ON today would flip a verb that never
fires in ordinary sim play, so the flip question is
moot until eligibility exists. Next lever (not built):
courtship aimed at a third fire before the lead road
absorbs it, or lead-restraint when a charter peer is
warm — r337's candidates, now with 0/8 evidence.

## Wall numbers (pilot 8, both legs identical)

| | Control (absent) | Treatment (`=1`) |
|---|---|---|
| National | 7/8 | 7/8 |
| Table sat (full) | 7/8 (2/8) | 7/8 (2/8) |
| Wins | 7/8 | 7/8 |
| Wave-4 / wave-5 unlocked | 8/8 / 7/8 | 8/8 / 7/8 |
| Median gameDays | 90 | 90 |
| Villages lost | 1/8 (246102) | 1/8 |
| People deaths | 55 (monster 19, the wild 13, alien 4, stranger 3, wound 3, starvation 1, rest scattered) | 55, same causes |
| Trade bonds / seasoned-days / charter-ready | 0 / 0 / 0 | 0 / 0 / 0 |
| Proposals (formed/countered/declined/walked) | 0 | 0 (0/0/0/0), checks 739 |

## Village assessment + sense-testing

Ordinary villages are strong and lead-shaped: seven sat
~d90 (two full seats, 246104/246107, tribute capstone
delivered on both), one (246102) reached national then
lost the village at d90 after 16 people deaths —
succession shocks at d39/d51/d79 ("Stonebridge watches
to see if Haven holds without its dead — and presses the
tribute down…"), funeral feasts holding the links, then
collapse anyway. Who thrived: the linkers — Kofi
(246107) brought home five subordinates by d54
(Stonebridge, Thornfield, Emberhold, Ashford, The Red
Table II), tribute wagons turned away weekly because
shelves were full, and the village paid the military
tribute and sat full at d111. Sense reads: link lines
name a person, a place, terms ("Kofi brings it home:
Stonebridge bows to Haven — one organization, us
primary. Tribute: 4,000 kcal/week. The relationship
starts at trust 30. Everything from here is earned."),
grain gifts read as reciprocity, succession lines as
politics. No charter line fired to judge — that absence
is the finding: a player on shipped defaults hears
about tribute constantly and the charter never, because
the askable moment never exists. Blank documented, not
filled: eligibility supply. Filler share not measured
(driver has no talk census, prereg-disclosed).

## §15 panel + telemetry

Panel (pilot seeds, corpus-built): compare
`tradepeer-b-panel.md` — decision `review_required`
(screen, unobserved contract metrics), every observed
paired delta exactly 0 (wins/table/national 0.875=0.875,
village deaths 92.25=92.25, community loss 0.125).
Panel files: `tradepeer-b-panel-{before,after}.json.gz`,
`tradepeer-b-panel.{md,json}`; builder
`scripts/build-tradepeer-b-panels.js`. Telemetry vs
scale-wall baseline attempted, refused verbatim:
"telemetry-check: refusing recorder-corpus input: all
16 --current rows carry top-level anchorCommit, so they
are sweep recorder rows, not runs. Recorder corpora are
compared with sweep-compare tables, never against a run
baseline here. Pass --allow-recorder-corpus for a
same-shape recorder-vs-recorder compare, or
--update-baseline to reseed a baseline from these
files." exit 2; baseline NOT rolled, no LOUD lines.

## Metric review (§14)

Bars held and bound; the pilot extension failed on
formation, not guardrails, and no friendlier metric was
substituted (guardrail identity is reported, not scored
as success). One honest caveat: census-day eligibility
could miss a peer eligible only between censuses — but
the verb itself checked every dawn (739 checks, 0
proposals), so the zero is dawn-verified, not a census
artifact. Next run's metric should gate on eligible-peer
days first (substrate contact, §14b) before bonding
bars. Convergence: parked — TRADEPEER enablement waits
on eligibility supply; the verb and voice are proven
and stay as-is.

## Findings for coordinator

- [open] 2026-12-12 — scale/charter — sim-tradepeer-b
  killed-at-pilot SUBSTRATE-MISSING: TRADEPEER=1 on
  shipped defaults proposed 0 times in 8 seeds (739 dawn
  checks, 0 eligible-peer days, bonds 0=0, outcomes
  identical, national 7/8 wins 7/8 full 2/8 both legs).
  Lead road links neighbors d7–13, regional opens
  d29–35; every warm known peer (opinion to 22) is
  already a subordinate, CHARTERVOICE silent 0 lines.
  Gate stays opt-in, no flip. Charter needs eligibility
  supply (third-fire courtship or lead-restraint), not
  enablement. Confirm band 246109–116 unspent.

Commits: fd967ea87 prereg+instruments; 09930c9fb
control corpus; 4678ae4e4 treatment corpus; evidence+
panel+analysis this commit. Corpus
`perseed-tradepeer-b/` 16 JSON (~33M), analysis
`tradepeer-b-pilot-analysis.json`.
