# sim-seqfix-b — evidence (driver rowSeq seq-pollution fix)

**Verdict: GO — pooled 16 paired + reverse-order re-runs**
(prereg `sim-seqfix-b-prereg.md` §5). The identity defect
riskfall disclosed is fixed at its root: `rowSeq` resets
per seed (default-ON, `ROWSEQ_RESET=0` exact old) in the
live driver lineage — riskfall, harnessfall, retryspam,
narrowstay, corpseflip — plus the new seqfix clone.
Before leg reproduced the pollution exactly (every seed
after the first in each process offset by the exact sum
of prior unique seqs, e.g. pilot 167108 seq-min 5435);
after leg every seed's seq union is 1..N contiguous
regardless of process position; reverse-order after
re-runs are **byte-identical including seq** on all 16
seeds — the identity bar stays byte-exact, no strip-seq
weakening. Trajectories strip-seq identical before/after
on all 16 (only numbering moved), guardrails exact
zero-delta, validity clean. Default-ON stands under the
frozen enablement rule.

Pilot 167101–167108 all bars pass → confirm
167109–167116 ran per frozen staging; judged pooled.
Substrate riskfall §3 both legs, risk-aware policy,
capture ON both legs, 120d death-aware win-truncated,
sole variable `ROWSEQ_RESET=0` before vs unset after
(reverse = after conditions, reversed seed order).
Corpus anchor `e46b0c530` (master `1654de3fd`
trustremind-a landed + prereg + build; rebased onto it
before the corpus so the substrate is current master —
trustremind is opt-in default-off and unset in all legs;
registration base was `33f4eec25`). Heartbeat script
hung/timed out repeatedly this run (registry lock
contention; noted, work proceeded). Analyzer correction
disclosed: `--process-splits 0,8` added post-corpus so
the pooled pollution formula models pilot/confirm as
the two before-leg processes they were (bar unchanged;
selftest 10/10 → 13/13 with the two-process cases,
including pooled-without-split failing pollution).

## Frozen bars (pooled) — exact numbers

| Bar | Rule | Result | Pass |
|---|---|---|---|
| INSUFFICIENT | <8 seeds with rows or <7 polluted slots | 16/16 with rows (281–1227 uniq seqs/seed), 14 polluted slots | not hit |
| POLLUTION | before seq-min == 1 + prior unique sum, contiguous | exact on 16/16 (pilot mins 1,655,1325,1846,3073,3897,5058,5435; confirm 1,287,1334,1615,2031,3115,3766,4261) | **pass** |
| DETERMINISM | after+rev seq union == 1..N contiguous | 16/16 both, seq-min 1 every seed | **pass** |
| IDENTITY-INCL-SEQ | reverse-order after byte-identical incl seq | 16/16 (strip only mode/leg/rowseqEnv) | **pass** |
| TRAJECTORY | before/after strip-seq byte-identical | 16/16 | **pass** |
| GUARDRAILS | wins/national/wave5 ≥ before−1, median ≥ −5d, lost ≤ +1 | exact zero-delta (below) | pass |
| SENSE | coherent transcripts, no refusal spam | below; max refusal 1/seed-day either leg | pass |
| Validity | seed sets/order, env labels, arm/policy, capture, substrate, 0 errors, allFights | clean, sysSays == sysSayCalls every file | pass |

Proof `scripts/test-seqfix-b.js` **35/35** pre-corpus,
post-corpus, and post-rebase (source pins on all six
drivers + historical stayrepeat untouched pin; unit
broken control `ROWSEQ_RESET=0` reset no-op seq 1→2→3;
staged B→A→B one process byte-identical incl seq,
seq-min 1 each; staged broken A→B shifts B seq-min to
exactly 41 = counter 7 + A uniq 33 + 1, strip-seq
identical, incl-seq identity fails — the riskfall
defect reproduced and then absent). Analyzer
`--selftest` **13/13**. Inherited suites post-corpus:
riskfall **57/57**, harnessfall **41/41**, retryspam
**47/47**, narrowstay **759** (+selftest 23, inherited
667), corpseflip **44** (+selftest 15) — editing the
five live drivers broke nothing downstream.

## Wall numbers (both legs identical, risk-aware policy)

National **0/16**, table — (sitting not observed by this
instrument; wins 15/16), wins **15/16**, wave-4 15/16,
wave-5 7/16, median survival **91.5d**, villages lost
**0/16**, max standing 600, deaths 1,736 pooled. Same
wall shape as riskfall: villages win the lesser road by
~d90–95 without reaching national; standing pins at
exactly 199 on 5/16 seeds. The wall did not move
between legs (trajectory identity) and this arm makes
no wall claim beyond reporting it. One seed is worth
naming for the wall watchers: 167116 reached standing
**600** and wave 5 yet ended `survived` at the 120d
horizon unwon, scale still `village`, pantry 0, 183
deaths — standing without scale conversion, the
standing-accumulation blank (queue item 3) in the wild.

## Sense-testing — transcripts

No refusal spam anywhere: pooled refusals before 3 /
after 3, max 1 per seed-day (167109 d58+d60, 167113
d92 — empty-tank summons, scholar 0 kcal). Each reads
like a person: "📺 You don't have the body for that —
it takes 200 kcal and you've got 0. Eat first. The
cameras wait." once, then "📺 You do the smallest
possible version. A wave. A nod. The chat clocks it
instantly — "HE'S PHONING IT IN" trends in four
systems." the same beat — the riskfall substrate doing
its job on a fresh band. Village lines name people and
remember deeds ("SYSTEM: …Cesar just put down The
Focus Group... on CAMERA. That's a veteran kill, folks.
REMEMBER the name."; "Jessica, the person in their
50s, with a limp, Clara, Mateo and Carlos met them at
the door — 5 put down."). Repetition note (not this
arm's blank): "The audience is watching…" 217× pooled
pilot sysSays — the known 1-line-pool repetition class
riskfall/harnessfall/retryspam all named.

## Village assessment

These villages win ugly and nobody's village dies:
15/16 won d90–95, 0 lost, but 1,736 deaths pooled
(~109/village) — expedition 878, villager combat 526,
combat 210; starvation-class causes are rounding error
(2 starvation, 4 thirst). Who thrived: 167114
(standing 515, wave 5, won d95), 167108 (480, wave 5,
d91), 167104/167113 (450, wave 5). Who bled for
nothing: 167116 above (183 deaths, standing 600, no
win, no scale); 167112 won at standing 99 never past
wave 3 — the lesser road does not care how you got
there. Blank filled: recorder seq is per-seed
deterministic in the live lineage; future identity bars
mean trajectory again, including seq, in any process
order. Blank documented: ~105 historical rowSeq drivers
still pollute if cloned from (frozen corpora, untouched
by design) — clone discipline is the residual risk,
named in findings.

## Panel + telemetry

Balanced panel (§15) pooled attached (`seqfix-b-panel.md`):
**zero delta on every observed metric** (win rate
0.9375=0.9375, national 0=0, village deaths/run
108.5=108.5, community loss 0=0), decision
`review_required` on unobserved metrics only — named,
as prereg allowed. Telemetry vs scale-wall baseline:
**recorder-refusal as expected**, verbatim:
"telemetry-check: refusing recorder-corpus input: all 8
--current rows carry top-level anchorCommit, so they are
sweep recorder rows, not runs." Baseline not re-seeded.

## Metric review (§14)

Seq determinism measured the right thing: it is the
property the identity bar actually needs (a seed's
record is a function of the seed, not of its process
neighbors), and the reverse-order byte-identity bar
proved it in the strongest form rather than by counter
inspection alone. The pollution bar earning its keep
matters too — exact-offset reproduction in the before
leg is what makes the after-leg zeros mean "fixed"
rather than "never staged". Residual surfaces, counted:
105 historical drivers with the old pattern (111 total
rowSeq files at base − 6 fixed/cloned); no other
module-global recorder state surfaced — trajectory +
reverse identity byte-exact on 16/16 is evidence none
leaks into the record on this surface. Convergence:
**converged for the live lineage** — mechanism staged
exact both ways, identity incl seq restored, default-ON.
Next blanks: (1) clone-discipline pointer (historical
drivers must not be clone sources; pointertruth-style
header pass if a future arm reaches for one);
(2) standing-without-scale 167116 shape for queue
item 3; (3) arena/null contest guard (arm 2, parallel).

## Findings (coordinator appends to sim-findings.md)

- [fixed] 2026-12-06 — instruments / identity —
  field-driver `rowSeq` per-seed reset (sim-seqfix-b):
  live lineage riskfall/harnessfall/retryspam/
  narrowstay/corpseflip + seqfix clone reset at oneRun
  start, default-ON, `ROWSEQ_RESET=0` exact old;
  proof 35/35, field GO pooled 16 (before pollution
  exact-offset 16/16, after seq 1..N every seed,
  reverse-order byte-identity incl seq 16/16,
  trajectory strip-seq 16/16, guardrails zero-delta).
  Closes the riskfall-b identity defect at the root;
  analyzer identity stays byte-exact incl seq (no
  strip-seq weakening).
- [open] 2026-12-06 — instruments / clone discipline —
  ~105 historical rowSeq drivers still carry cross-seed
  seq pollution (frozen corpora, untouched by design in
  sim-seqfix-b); future arms must clone from the fixed
  live lineage (riskfall/harnessfall/retryspam/
  narrowstay/corpseflip/seqfix), never a historical
  driver, or the identity defect returns.

## Files

Prereg `sim-seqfix-b-prereg.md`; corpora
`perseed-seqfix-b-{before,after,after-rev}/` +
`perseed-seqfix-b-confirm-{before,after,after-rev}/`
(48 files); analyses `seqfix-b-{pilot,pooled}-analysis.json`;
panel `seqfix-b-panel.md` + `.json` + `-{before,after}.json.gz`.
Code: reset in the five live drivers (above);
instruments `scripts/seqfix-field-driver-b.js`,
`scripts/analyze-seqfix-b.js`,
`scripts/build-seqfix-b-panels.js`, proof
`scripts/test-seqfix-b.js` 35/35. Zero `src/js` changes,
zero `scripts/policies/*`/`sim-harness.js`/`competent.js`/
`table.js`/`hierarchy.js` changes. No push/bump/
live-verify — coordinator merges --ff-only, merged
locally pending ship.
