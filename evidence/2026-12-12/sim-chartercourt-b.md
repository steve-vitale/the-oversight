# sim-chartercourt-b — evidence (CHARTERCOURT early third-fire courtship)

**Verdict: pilot NO-GO, killed-at-pilot — confirm
250109–250116 NOT spent, CHARTERCOURT stays opt-in
(`CHARTERCOURT=1`, with TRADEPEER=1), no default flip.**
Prereg `sim-chartercourt-b-prereg.md` (8cc086435, frozen
before sims, base 3db16165d). Paired pilot 8, shipped
defaults, TRADEPEER=1 both legs, sole delta CHARTERCOURT
absent vs =1, 150d death-aware, band 250101–250108,
residual 0, 0 instrument errors, flags exact. Early
proposals **0**; bonds **1=1** (the same late national
charter on 250102 in both legs); every paired outcome
identical seed-for-seed. Proof `scripts/test-chartercourt-b.js`
**9/9** pre-corpus (gate semantics, pre-regional ask only
under gate, lead-link floor, cooldown, linked/unknown/
opinion<10 refused, unset==`=0` byte-identical probe
250999 90d); analyzer `--selftest` **6/6**. One driver
leg-assertion fix pre-corpus (166939fdf; first pilot
attempt produced no corpus). Index clobber struck after
safe-commits, repaired via `ls-tree -r | update-index
--add --index-info` each time; heartbeat skipped once
(registry lock) and once timed out under load.

Kill taxonomy (§14a): **SUBSTRATE-MISSING** — the gate
opened but the peer supply it needs does not exist early
(mechanism below). Not CONCEPT-DEAD: when a warm unlinked
peer finally existed (250102, The Bloodied, opinion 14,
national, d103) the same verb proposed and formed 1/1.
Not METRIC-BROKEN: bar (bonds>=3, >=control+3) was sized
vs tradepeer 0/8 as the smallest obvious signal; the
substrate (early opinion>=10 unlinked peer) is absent.
Returns only with an opinion-supply lever, not more seeds
and not a lower lead floor.

## Frozen bars (pilot 8; pooled unjudged — confirm unrun)

| Bar | Rule | Result | Pass |
|---|---|---|---|
| GATE | errors 0, residual 0, flags exact, control early proposals 0 | all clean; control early 0 | pass |
| SENSE | opinion>=10, 7d spacing, 28d cooldown, early only leadLinks>=2 pre-regional, voice truthful | 1 proposal/leg (d103 national, opinion 14, link), senseBad 0, voiceBad 0; 0 early to audit | pass |
| PILOT EXTENSION | bonds >=3 and >=control+3, seeds>=1 >=control+2, guardrails | bonds **1 vs 1**; seeds>=1 **1 vs 1** | **fail → killed-at-pilot** |
| GUARDRAILS | national/wins/sat/full/wave5 >=-1, lost <=+1, median >=-5, people <=max(+10%,+5) | every number identical (below) | pass |
| PRIMARY (pooled) | bonds >=6, >=control+5, seeds>=1 >=5/+3, seasoned/charter clause | unjudged, confirm unspent | — |

## Why zero early: opinion arrives after absorption

The lever worked as built. In treatment the eligibility
census returned `eligible=[]` (gate open, no peer) instead
of control's `null` (gate closed) on **112 census days
across 7/8 seeds** — the early window between the second
lead link (d10–23; 250106 reached 2 links only at
regional, d32, window 0) and regional rank (d28–34).
But in that whole window max opinion over ALL other
villages was **0–4**, never the >=10 courtship
prerequisite; known villages numbered 2–3 — the
subordinates themselves. There is no warm third fire to
court early: opinion>=10 only appears later, attached to
already-linked fires (max opinion overall 8–32) or to a
late splinter (The Bloodied, warm by d102–103 via
word-travels). Lowering the lead floor to 1 or 0 cannot
help — opinion, not rank or link timing, is the binding
supply. Tradepeer named "third-fire courtship or
lead-restraint"; this run splits that blank: courtship
must first *make* a peer warm (visit/gift/study verbs
aimed at a chosen unlinked fire, per the decline voice's
own climb list), because no ask timing finds one warm.

## Wall numbers (pilot 8, both legs identical)

| | Control (absent) | Treatment (`=1`) |
|---|---|---|
| National | 8/8 | 8/8 |
| Table sat (full) | 8/8 (0/8) | 8/8 (0/8) |
| Wins | 8/8 | 8/8 |
| Wave-4 / wave-5 unlocked | 8/8 / 4/8 | 8/8 / 4/8 |
| Median gameDays | 93 | 93 |
| Villages lost | 0/8 | 0/8 |
| People deaths | 47 (the wild 16, monster 11, a stranger 6, wound 2, starvation 2, rest scattered) | 47, same causes |
| Trade bonds / seasoned-days / charter-ready | 1 / 0 / 0 | 1 / 0 / 0 |
| Proposals (early) | 1 (0), checks 763 | 1 (0), checks 763 |
| Eligible-peer census days | 1 | 1 |

## Village assessment + sense-testing

Ordinary villages are strong, lead-shaped, and lesser-seat
shaped: all eight national, all sat ~d90–119, none full,
wave-5 unlocked on half. Who thrived: the linkers again —
250102 Pavel/Emma brought Thornfield (d12), Stonebridge
(d22), Emberhold (d35) home as subordinates, and that same
village is the one where a charter ever became askable:
word traveled to The Bloodied (d48, d72), Wanjiru named
the road truthfully at d102 ("If we want the charter
road, The Bloodied is where it starts — known to us, warm
toward Haven, no link yet. We hold none of three trade
bonds; three routes seasoned a full season seal the
charter. Tariff 1,000 kcal a week comes in, and no mutual
defense goes out."), Rosa brought the charter home d103,
and The Bloodied tested it in grief chaos d105 — people
and politics, not counters. But it formed at national,
~16 days before sitting, so it never seasoned and the
charter capstone stayed unreachable. Deaths were the
wild/monster/stranger mix (47 people), no collapse.
Blank documented, not filled: early opinion supply for a
chosen third fire. Filler share not measured (driver has
no talk census, prereg-disclosed).

## §15 panel + telemetry

Panel (pilot seeds, corpus-built): compare
`chartercourt-b-panel.md` — decision `review_required`
(screen, unobserved contract metrics), every observed
paired delta exactly 0 (wins/table/national 1=1, village
deaths 83.75=83.75, community loss 0). Panel files:
`chartercourt-b-panel-{before,after}.json.gz`,
`chartercourt-b-panel.{md,json}`; builder
`scripts/build-chartercourt-b-panels.js`. Telemetry vs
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

Bars held and bound; extension failed on bond formation,
not guardrails, and no friendlier metric was substituted
(gate-open census days are reported as autopsy, not scored
as success). The eligible-days secondary did its §14b job:
it separated "gate never opened" (false — 112 days open)
from "no peer inside the gate" (true — opinion 0–4).
Next run's primary should gate on opinion-supply contact
(a known unlinked peer reaching opinion>=10 before
absorption) before bonding bars. Convergence:
killed-at-pilot — CHARTERCOURT stays opt-in; early-ask
timing is proven inert without opinion supply.

## Findings for coordinator

- [open] 2026-12-12 — scale/charter — sim-chartercourt-b
  killed-at-pilot SUBSTRATE-MISSING: CHARTERCOURT=1
  (early trade ask after >=2 lead links, TRADEPEER=1 both
  legs) proposed early 0 times in 8 seeds; gate opened
  112 census days (7/8 seeds, d10–34 window) but max
  opinion in-window was 0–4, never >=10, known villages
  were the subordinates themselves. Bonds 1=1 (late
  national charter 250102 d103 both legs), outcomes
  identical, national 8/8 wins 8/8 full 0/8 both legs.
  Charter blank is now opinion supply: a courtship verb
  that warms a chosen unlinked third fire to opinion>=10
  before lead absorption — ask timing at any lead floor
  cannot find a warm peer. Confirm 250109–116 unspent.

Commits: 8cc086435 prereg; 4a262b7be lever+instruments;
166939fdf driver assertion fix; d3a2685b0 control corpus;
3cd67d778 treatment corpus; evidence+panel+analysis this
commit. Corpus `perseed-chartercourt-b/` 16 JSON,
analysis `chartercourt-b-pilot-analysis.json`.
