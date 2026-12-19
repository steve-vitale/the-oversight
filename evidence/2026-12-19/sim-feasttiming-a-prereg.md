# sim-feasttiming-a — PREREG (frozen before sims)

Run fleshout-20261219T0715Z, Loop A, axis scale-onramp, arm
sim-feasttiming-a. Base HEAD 31f723225. Policy-only opt-in variant;
ZERO src/js change planned. Question (0615Z blank 1): FEASTVERB=1
assembles the bundle 8/8 at first stage>=3 surplus (d18-41) but
wins/sat halved 4 vs 8 paired 285101-108 — TIMING-DEAD, not
concept-dead. Does gating assembly until wave deeds are banked
keep the bundle AND the wins?

Canon read: docs/CANON.md manifest (no feast/bundle/ladder canon
doc in the manifest; bundle sheet/buy-out live in code, TABLE.md
mentions the feast only as an optional bundle deed — no canon
invented); docs/MEASUREMENT.md §§9-15; sim-feastverb-a.md +
its prereg fully.

## Gate design: FEASTTIMING=1 layered on FEASTVERB=1

`FEASTTIMING=1` in scripts/policies/competent.js, layered on the
existing FEASTVERB verb (treatment = FEASTVERB=1 FEASTTIMING=1).
Absent/=0/other FEASTTIMING: feastVerb is exact current behavior
(gate function never called, zero extra Game reads — proof-pinned;
early FEASTVERB=1 path unchanged). FEASTVERB absent/=0: zero reads
regardless of FEASTTIMING (existing off-exactness preserved).

When late mode is on, assembly (BOTH branches — served-first host
and buy-out; assignment: "only buys out / assembles AFTER") is
blocked until the deed gate opens:

  gate open  <=>  w4 deed met  OR  lesser/full seat priced
  - w4 deed met: Game.deedGateReady().w4 >= 3 (distinct wave-4
    monsters faced; the full seat's w4 bar, progression.js
    deedGateReady waves 5/5/4/3/2).
  - seat priced: Game.tableSeat().seat is 'lesser' or 'full'
    (table.js tableSeat; lesser = w1>=4,w2>=4,w3>=3, contests>=2,
    crises>=2, regional+, stage>=2, foodDeeds, ladder peak>=1).

Both are cleanly readable by policy (pure reads over progState/
deedState; the driver census already calls both daily). Preferred
term is w4-deed-met; lesser-priced is the preregged fallback
because a village can price the lesser seat before banking 3
distinct w4 fights, and assembling then is still deed-aware
(deeds banked, seat priced) rather than surplus-timed. Gate is
checked after the existing over/exiled/already-assembled/at-Haven
guards and BEFORE served-first, so no assembly path bypasses it.
All other FEASTVERB guards unchanged (stage>=3, pantry>=16,000,
not starving, served buffer have>=cost*1.5). No gate/price/deed
changes, no flip; both envs stay opt-in OFF by default.

Instrumentation (treatment only, ctx counters): feasttimingBlocked
(upkeep calls reaching the gate with it closed), and on assembly
feasttimingGateDay / feasttimingVia ('w4'|'seat'|'both') /
feasttimingW4 / feasttimingSeat. Analyzer independently derives
gateOpenDay per seed from the daily census (fullpriceDaily rows:
first day deed.w4>=3 or seat lesser/full) and reports any
bundleDay < gateOpenDay as a gate violation (deed-aware check).

## Design

Paired identical seeds, control (FEASTVERB absent, FEASTTIMING
absent) vs treatment (FEASTVERB=1 FEASTTIMING=1), driver cloned
from feastverb-driver-a (ARM=B, MUSTER_HOLD=sitting, shipped
defaults, env -i, bundle census + verb wraps retained read-only;
envState extended with FEASTTIMING). Horizon DAYCAP=120
death-aware: same as feastverb-a (control sat d90-102 there;
120 = sat window + tail, never fixed 200). Pilot seeds
288101-288108 both legs. Freshness: whole-token git grep
288101-288116 over evidence/**/*.md + scripts/**/*.js = 0 hits;
convergence-tracker.md + sim-findings.md = 0 hits (checked
2026-12-19 pre-prereg). Extension 288109-288116 both legs ONLY
if pilot GO or near-miss (near-miss = treatment bundle seeds
3-4/8, or delta +3, with all guardrails passing). Pooled judged
on 16. No other extension.

## Frozen bars

PRIMARY: seeds with a bundle flag ever in feastLog (daily census
feast.bundleFlag any day, or final feastLog bundle entry).
- Pilot GO: treatment >=5/8 bundle seeds AND delta >=+4 vs
  control, guardrails pass. (Same bar as feastverb-a: the late
  gate must not strangle assembly — surplus+stage held 8/8
  there, and the gate opens by lesser pricing in villages that
  sat 8/8 in control; >=5 leaves room for gate/pantry/at-Haven
  alignment misses and villages that sit before assembling.)
- Pooled GO (if extended): treatment >=10/16 AND delta >=+8,
  guardrails pass.
- NO-GO: below bar, or any guardrail breach (§14). Killed-at-
  pilot if pilot below near-miss.
GUARDRAILS (treatment vs control, same seeds): wins not worse
by >1; national-ever not worse by >1; sat (lesser+full) not
worse by >1; starvation deaths (byCause /starv|hunger|famine/i)
not +>2; people living not -10% (treatment >= 0.9*control).
GATE INTEGRITY (judged, not secondary): zero treatment seeds
with bundleDay < gateOpenDay; assembly-day distribution reported
per seed with gateOpenDay and via. A violation = instrument/
implementation failure, reported as such, verdict cannot be GO.
SECONDARY (reported, not judged): buy-out attempts/successes,
served-complete hosts, first bundle day, feasttimingBlocked,
feast_embassy ready-ever/delivered, lesser/full priced-ever and
days, full sat, wave-4/5 fights, median end day, final rank,
deaths by cause, exiled, teleOnly/booksClose, envState
(FEASTVERB/FEASTTIMING recorded; all other opt-ins unset).
Sense test: feast/bundle/embassy lines in captures — assembly
voicing sensical at the later timing; village assessment (who
thrived/died why) from census + captures.
Panel §15: balanced panel control=before, treatment=after,
paired seeds, feastverb-a panel builder cloned; attach compare
md. Panel is instrument, prereg bars are judge.
Telemetry: attempt verbatim vs scale-wall baseline on per-seed
trust JSONs; quote refusal/corpus-shape mismatch, do NOT roll
baseline.
Proof: scripts/test-sim-feasttiming-a.js — gate blocks buy-out
AND served assembly before condition (observable: no feastLog
entry, no spend, blocked counted), allows after w4-met and after
lesser-priced (observable log+spend, via recorded), absent/=0
FEASTTIMING exact early FEASTVERB=1 behavior, FEASTVERB absent
zero reads even with FEASTTIMING=1, analyzer judge + gateOpenDay
selftest on staged fixtures. Realistic staged state (stage 3,
pantry 20,000, deed/seat reads at deed-bar values).
Kill classes (§14a): TIMING-DEAD again if bundle assembles late
but wins/sat still breach (timing not the suppressor — delivery/
standing mechanism next); GATE-STRANGLED (substrate/timing) if
bundle <5 because gate opens after sat/pantry collapse;
CONCEPT-DEAD only if late assembly + guardrails pass is shown
unreachable across both timings. Metric-review section mandatory.
