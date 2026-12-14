# sim-fragilescreen-b — prereg (fragile-verified screen + sustained-thinness floor)

Run fleshout-loop-b-20261212T1930Z, axis winnability-chain.
Successor to sim-fragilefloor-b (read, with its prereg): pilot
241101–108 was NO-GO SUBSTRATE-INSUFFICIENT — zero control-fragile
villages (pc20–50 min 2,989 vs <1,000 bar), floor fired 132 picks
on transient/late dips in rich villages, national 6v8, people
38v31, wins/sat 8=8, equiv 8/8. Its metric review ordered this
successor shape, declared here before any sim: (a) fragile-verified
band selection — control-leg screen on a wider pool, paired
treatment only on fragile seeds; (b) sustained-thinness trigger —
believed per-capita below threshold on multiple recent picks, not
a one-day dip; (c) mechanism read = floorPicks + pick-day
distribution, objective-days demoted to census. No blind re-roll.
Canon read: docs/CANON.md (manifest; no canon doc covers a
fragile-village labor floor — lever stays on the existing
perceived-pantry machinery objResourceBelief, not invented canon),
docs/MEASUREMENT.md §§9–12, 14–15. Loop A live on
win-plan.js/table.js — not touched. Only src file this arm may
touch: src/js/villager-objectives.js.

## Seed pool (freshness checked before writing)

Screening pool **245101–245228** (128 seeds, pool order =
ascending). Whole-token check: rg -w over evidence/scripts/docs/src
*.md/*.js/*.txt = zero hits; git ls-files names = only hash
substrings (not seed tokens); lever-claims + tracker + findings =
only this run's own claim naming the pool. No shift needed.
Selection (fragile definition UNCHANGED from fragilefloor/
collapsetail): control-leg pantry kcal/capita median over sampled
days 20–50 < 1,000 (samples.pantry / samples.pop, analyzer
pantryCapMedian). First 8 selected in pool order = pilot; next 8
selected = confirm (only if available AND pilot passes the
extension rule below).

## Sequence (frozen)

1. This prereg committed BEFORE any sim.
2. Instruments cloned (driver/analyzer/panel builder) from
   fragilefloor-b with new names; predecessors unedited.
3. SCREEN: control leg only, pool order, chunks, corpus committed
   in chunks as it lands. Screening stops when 16 selected are in
   hand or the 128 pool is exhausted, whichever first (first/next
   definitions are pool-order, so early stop cannot bias them).
   If <8 selected in the full 128 pool: **NO-GO
   SUBSTRATE-INSUFFICIENT**, park recommendation, NO treatment
   spend, ZERO src change — a complete result. (Lever design is
   frozen below but implementation happens only after the screen
   passes the substrate gate; that ordering is what makes
   zero-src-change possible, and is declared here, not improvised.)
4. If ≥8 selected: implement lever + proof test, commit; paired
   pilot = screen control corpus (same seeds, pre-lever code,
   FRAGILEFLOOR unset) vs treatment FRAGILEFLOOR=2 on pilot 8;
   equiv leg FRAGILEFLOOR=0 on pilot 8 vs screen control.
5. Confirm (next 8 selected) only under the extension rule.
   NO default flip this arm regardless of result — opt-in stays;
   a flip is a later arm. GO earns a flip arm, nothing more.

## Lever (ONE file: src/js/villager-objectives.js)

Sustained-thinness successor to FRAGILEFLOOR. Gate spellings:
unset/=0 = exact old behavior (no history write, no stats, no
voice, no RNG); =1 = fragilefloor behavior UNCHANGED (one-day
trigger, no history write); **=2 = sustained mode** (this arm's
treatment). Browser-safe typeof guard as existing.

Inputs perception-only, identical audit to fragilefloor:
resBelief.pantryKcal + resBelief.rosterN from objResourceBelief(vid)
only; unknown/non-numeric belief fails closed (no live fallback,
no sample recorded). Own goal/temperament/profile/hunger bends
unchanged. No other villager read.

Sustained rule (=2 only): each villager keeps their own believed
sample history on their objective record (o.ffThinDays: one sample
per calendar day, recorded at the first lottery pick that day
with a known belief; early-return picks — escape/rest/eat/haul/
seek — record nothing). Sample = {day, perCap}. Window = samples
with day in [today−6, today]. Floor fires iff ALL of:
- today's believed perCap < 1,500 (thin; desperate <1,000,
  empty-ish <500, same tiers/weights/bends as =1), AND
- sustained: ≥3 thin (<1,500) sample-days in window including
  today, OR ≥2 empty-ish (<500) sample-days in window including
  today (near-empty bins on two mornings is not a transient dip;
  waiting for a third morning there is how villages starve).
A single thin morning never fires. Standdown automatic: today
≥1,500 = no floor, no voice, and the recovered sample is recorded
so the window dilutes/expires honestly. Unknown belief: no fire,
no sample, history ages by day only.

Effect when fired: identical to =1 (FORAGE floor weight
2.8/3.8/4.6 bent by character, min 1.2, merged max(existing,
floor); TRAPS +0.8 → 2.4 for snare/pit knowers only; departure
danger/heal/night/assignment gates unchanged). Voice: sustained
truthful variants on floor-carried picks only (bins thin for
days — never claimed on a first dip, because the floor cannot
fire on one), deterministic vid+day variant, zero extra RNG.
Stats gate-on only: village.fragileFloorStats as =1 plus
sustainedPicks count (=2 floor picks) — floorPicks/pickDays keep
their meaning for the analyzer.

Proof scripts/test-fragilescreen-b.js must cover: unset/=0
equivalence (no floor/stats/history/voice); =1 unchanged
one-day fire, no history write; =2 transient one-day dip does
NOT fire (no candidate mark, no voice, no floorPicks); =2
sustained (3rd thin morning in window) fires + voice + stats;
=2 empty-ish two-morning path fires; standdown on recovery;
unknown belief fails closed (live pantry ignored, no sample);
stale believed thin trusted; traps knowledge gate; analyzer
--selftest green.

## Substrate / legs

Organic shipped defaults both legs, env -i allowlist discipline
cloned from fragilefloor driver (only PATH/HOME + named pins;
SECONDLINK_CENSUS=1 recorder both legs). Sole variable: control
FRAGILEFLOOR unset vs treatment FRAGILEFLOOR=2 (equiv =0).
Policy risk-aware both legs. Horizon **150d death-aware**
(win/loss-truncated; collapse tail landed d76–83 in organicpool2,
organic wins ~d90, 150 covers stragglers without fixed-200 waste;
dead villages stop). Identical seeds paired. Max 4 concurrent
node sims (load is high).

## Definitions (frozen)

- Fragile/selected: control pc20–50 median <1,000 (above).
  Treatment values on the same seeds are outcomes, never
  re-classified.
- Pantry trajectory: median pc over sampled days 20–80 per seed;
  pooled = median of per-seed medians.
- Subsistence deaths: people deaths cause in {starvation,
  thirst, dehydration}. People deaths, national, sat (full/
  lesser), wins, wave4/5 unlock, wave5 faced, median survival,
  lost: fragilefloor analyzer definitions cloned.
- Mechanism: treatment floorPicks total, seeds with ≥1 floor
  pick, distinct pick days (pickDays), pick-day distribution
  (min/median/max, share ≤d80). Forage+traps objective-days =
  census only, NOT a bar (fragilefloor metric review).
- Filler share: census only, not a bar.

## Bars (frozen; pilot 8 selected, then pooled 16 if spent)

Pilot GO requires ALL of:
1. Substrate: 8 selected by construction AND treatment
   floorPicks ≥20 AND ≥4/8 seeds with ≥1 floor pick AND ≥5
   distinct pick days pooled. Else NO-GO class
   SUBSTRATE-INSUFFICIENT (mechanism never staged on fragile
   villages), no confirm.
2. Primary (selected subset = all pilot seeds, paired):
   treatment lost ≤ control lost AND subsistence deaths
   treatment ≤ control AND (pantry trajectory treatment ≥
   control ×1.10 OR people deaths treatment < control).
3. Guardrails (pilot seeds): people deaths treatment ≤
   max(control×1.10, control+5); lost ≤ control+1; national,
   wins, sat, full, wave5-faced each ≥ control−1; median
   survival ≥ control−5d.
4. Validity: residual 0, env labels exact, 0 instrument errors;
   equiv FRAGILEFLOOR=0 ≡ screen control 8/8 on outcome fields
   + deaths + samples; proof test green.

Extension rule (confirm spend): pilot GO on all bars AND ≥8
further selected seeds in hand → confirm leg treatment+equiv on
next 8, judged pooled 16 with same bars (substrate floorPicks
≥40, ≥8/16 seeds with floor pick, ≥8 distinct pick days;
primary/guardrails unchanged). Pilot miss = NO-GO, class named
(SUBSTRATE-INSUFFICIENT / CONCEPT-DEAD / GUARDRAIL / VALIDITY),
no confirm spend, gate stays opt-in. 8–15 selected total =
pilot-only judgment, named as such; no pooled claim.

Sense bars: quoted voice names thin-for-days stores truthfully,
only on sustained floor picks; variants rotate; a first-dip
voice or a recovered-stores voice = fail. Labor shift must read
as people who have watched the bins stay thin deciding to go —
not a thermostat.

Balanced panel (§15) compare attached if treatment runs (pilot
if killed, pooled if spent); panel is instrument, these bars are
judge. Telemetry-check attempted verbatim on the judged corpus,
result quoted in evidence, baseline never rolled. Metric review
section in evidence (§14). Findings appended in evidence only
(coordinator handles sim-findings.md).

Instruments: scripts/fragilescreen-field-driver-b.js,
scripts/analyze-fragilescreen-b.js (screen + paired modes,
--selftest), scripts/build-fragilescreen-b-panels.js,
scripts/test-fragilescreen-b.js. Corpora:
evidence/2026-12-12/perseed-fragilescreen-b-{screen,after,equiv}/.
