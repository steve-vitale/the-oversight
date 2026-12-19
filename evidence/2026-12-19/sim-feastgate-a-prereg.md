# sim-feastgate-a — PREREG (frozen before sims)

Run fleshout-20261219T0915Z, Loop A, axis scale-onramp, arm
sim-feastgate-a. Policy-only opt-in variants; ZERO src/js change
planned. Question (feasttiming-a blank 1): FEASTTIMING's
lesser-priced seat fallback opened d33-59 in 7/8 seeds, preceded
and suppressed the national climb (pilot NO-GO: bundle 8/8,
wins/sat rescued 8 vs 7, national-ever 5 vs 7 guardrail breach,
wave-4 fights 13 vs 96). Does removing the seat fallback — gating
assembly on the climb itself — keep bundle AND national?
288104 is the existence-proof shape (w4 banked, bundle d84,
global kept, won).

Canon read: docs/CANON.md manifest (no feast/bundle/ladder canon
doc in the manifest; bundle sheet/buy-out live in code, TABLE.md
mentions the feast only as an optional bundle deed — no canon
invented); docs/MEASUREMENT.md §§9-12,14-15; sim-feasttiming-a.md
+ its prereg fully.

## Gate design: FEASTGATE=w4 | nat, layered on FEASTVERB=1

New env `FEASTGATE` in scripts/policies/competent.js, localized to
the FEASTVERB/FEASTTIMING dispatch. Two variants, one shared
control, each judged separately against its own frozen bars:

- Variant W4: FEASTVERB=1 FEASTGATE=w4 — assembly (BOTH branches:
  served-first host and buy-out) blocked until w4 deeds banked:
  Game.deedGateReady().w4 >= 3 (distinct wave-4 faced; full
  seat's w4 bar). NO seat fallback — lesser/full pricing alone
  never opens this gate.
- Variant NAT: FEASTVERB=1 FEASTGATE=nat — assembly blocked until
  national reached: Game.scaleRank() is 'national' or 'global'
  (current rank; analyzer independently derives first
  national/global census day). NO seat fallback, NO w4 term.

FEASTGATE absent/=0/other: exact current behavior — FEASTTIMING=1
gate if set, else early FEASTVERB=1; gate function for FEASTGATE
never evaluated, zero extra Game reads (proof-pinned).
FEASTVERB absent/=0: zero reads regardless of FEASTGATE/FEASTTIMING
(existing off-exactness preserved). Valid FEASTGATE takes
precedence over FEASTTIMING (both set = FEASTGATE gate; not run
that way here). Gate checked after over/exiled/already-assembled/
at-Haven guards, before served-first: no assembly path bypasses.
All other FEASTVERB guards unchanged (stage>=3, pantry>=16,000,
not starving, served buffer have>=cost*1.5). No gate/price/deed
changes, NO default flip in-arm regardless of result (flip is a
later confirm); FEASTVERB/FEASTTIMING/FEASTGATE stay opt-in OFF.

Instrumentation (variant legs, ctx counters): feastgateBlocked
(upkeep calls reaching gate closed), on assembly feastgateMode /
feastgateGateDay / feastgateVia ('w4'|'nat') / feastgateW4 /
feastgateRank. Analyzer independently derives per-seed gateOpenDay
from daily census (W4: first day deed.w4>=3; NAT: first day rank
national/global) and reports bundleDay < gateOpenDay as violation.

## Design

Paired identical seeds, three legs: control (FEASTVERB, FEASTTIMING,
FEASTGATE all absent) vs W4 vs NAT, driver cloned from
feasttiming-driver-a (ARM=B, MUSTER_HOLD=sitting, shipped defaults,
env -i, bundle census + verb wraps retained read-only; envState
extended with FEASTGATE). Horizon DAYCAP=120 death-aware: same as
feasttiming-a (sat ~d90 both legs, gate may open d70-85 per 288104
shape, 120 = sat window + delivery tail, never fixed 200).
Pilot seeds 292101-292108 all legs. Freshness: whole-token git
grep 292101-292116 over evidence/**/*.md + scripts/**/*.js/md =
0 hits; convergence-tracker.md + sim-findings.md = 0 hits
(checked 2026-12-19 pre-prereg). Extension 292109-292116 (control
+ that variant only) ONLY if that variant pilot GO or near-miss
(near-miss = variant bundle seeds 3-4/8, or delta +3, with all
guardrails passing). Pooled judged on 16. No other extension.

## Frozen bars (per variant, vs shared control)

PRIMARY: seeds with a bundle flag ever in feastLog (daily census
feast.bundleFlag any day, or final feastLog bundle entry).
- Pilot GO: variant >=5/8 bundle seeds AND delta >=+4 vs control,
  guardrails pass. (Same bar as feastverb/feasttiming: the stricter
  gate must not strangle assembly; >=5 leaves room for
  gate-after-sat / pantry / at-Haven alignment misses, which are
  the GATE-STRANGLED measurement, not a reason to lower the bar.)
- Pooled GO (if extended): variant >=10/16 AND delta >=+8,
  guardrails pass.
- NO-GO: below bar, or any guardrail breach (§14). Killed-at-pilot
  if pilot below near-miss.
GUARDRAILS (variant vs control, same seeds): wins not worse by >1;
**national-ever not worse by >1** (the term that killed
feasttiming — binding, no re-score); sat (lesser+full) not worse
by >1; starvation deaths (byCause /starv|hunger|famine/i) not +>2;
people living not -10% (variant >= 0.9*control).
GATE INTEGRITY (judged): zero variant seeds with bundleDay <
gateOpenDay (or bundle with gate never open). Violation =
instrument/implementation failure; verdict cannot be GO.
JUDGED SECONDARY — gate timing distribution (reported per seed,
judged as the GATE-STRANGLED read): gateOpenDay vs satDay vs
bundleDay per seed; counts gate-never-open, gate-after-sat,
gate-open-but-no-bundle, via distribution. This decides whether a
NO-GO is GATE-STRANGLED (gate opens after sat / never) vs
TIMING-DEAD (assembled post-climb, national still suppressed).
SECONDARY (reported, not judged): buy-out attempts/successes,
served-complete hosts, first bundle day, feastgateBlocked,
feast_embassy ready-ever/delivered, lesser/full priced-ever and
days, full sat, wave-4/5 fights, median end day, final rank,
deaths by cause, exiled, teleOnly/booksClose, envState
(FEASTVERB/FEASTGATE recorded; FEASTTIMING + all other opt-ins
unset).
Sense test: feast/bundle/embassy lines in captures — assembly
voicing sensical at post-climb timing; village assessment (who
thrived/died why) from census + captures.
Panel §15: balanced panel control=before, each variant=after,
paired seeds, feasttiming-a panel builder cloned; attach compare
md per variant. Panel is instrument, prereg bars are judge.
Telemetry: attempt verbatim vs scale-wall baseline on per-seed
trust JSONs; quote LOUD lines / corpus-shape mismatch, do NOT
roll baseline.
Proof: scripts/test-sim-feastgate-a.js — W4 gate blocks buy-out
AND served assembly when only seat priced (observable: no
feastLog entry, no spend, blocked counted), allows at w4>=3;
NAT gate blocks at regional+w4-banked, allows at national/global;
absent/=0/other FEASTGATE exact FEASTTIMING / early-FEASTVERB
behavior; FEASTVERB absent zero reads even with FEASTGATE=w4;
analyzer judge + gateOpenDay (both modes) selftest on staged
fixtures. Realistic staged state (stage 3, pantry 20,000,
deed/rank reads at bar values).
Kill classes (§14a): GATE-STRANGLED if bundle <5 because gate
opens after sat / never / pantry collapse (substrate/timing —
gate term too strict for this substrate); TIMING-DEAD again if
bundle assembles post-climb but national/wins/sat still breach
(timing not the suppressor — delivery/standing mechanism next);
CONCEPT-DEAD only if post-climb assembly + guardrails pass is
shown unreachable across early, seat, w4, and nat timings.
Metric-review section mandatory.
