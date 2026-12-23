# sim-feastverb-a — PREREG (frozen before sims)

Run fleshout-20261219T0615Z, Loop A, axis scale-onramp, arm
sim-feastverb-a. Base HEAD 875bc8da6. Policy-only opt-in verb;
ZERO src/js change. Question (0442Z blank 1): sim-bundle-a found
feast supply-exists-never-assembled 7/8 — pantry could fill >=6/12
slots 229 seed-days, draw sheet complete 2/780d, served sheet
3 facts + 1 food slot, buy-out 0 attempts despite pantry >=8,000
kcal on 641 seed-days, hostFeast 0 in 5/8 seeds. Does a competent
policy that attempts bundle assembly with the player's real verbs
assemble the bundle, at what cost?

Canon read: docs/CANON.md manifest (no feast-bundle canon doc;
bundle sheet/buy-out live in code, sim-bundle-a prereg);
docs/MEASUREMENT.md §§9-15; sim-bundle-a.md + sim-fullprice-a.md
fully. No canon invented; no UI render this arm (planner sheet
invisibility already known, bundle-a sense FAIL).

## API audit (real player verbs only)

- `Game.feastBundleBuyOut()` (src/js/game.js:33005): the Haven
  buy-out button's verb (app.js:17083, button app.js:17678-79,
  "Pay 8,000 kcal straight from the pantry — no feast held, no
  guests needed. The bundle counts as complete."). Refuses
  honestly: over, exiled, not at Haven, current ladder stage
  already banked a bundle, pantry <8,000 kcal. On success: real
  pantryDraw 8,000, feastLog entry {bundle:true, bundleStage,
  buyout:true, quality:0}, voiced THE BUNDLE line. It EXISTS for
  the policy — it simply has no policy caller today.
- `Game.feastPlan()` (game.js:33048): plan.ok/cost/have/guests +
  plan.bundle preview sheet from the preview draw (count/
  complete/contributions). `Game.hostFeast()` (game.js:33144)
  serves the real draw; complete sheet stamps bundle flag.
- Bundle flag in feastLog + ladder stage >=3 =>
  feast_embassy ready (ladder.js:512); delivery free, driver
  delivery verb already attempts ready capstones (bundle-a
  driver verbatim).

## Treatment: FEASTVERB=1 in scripts/policies/competent.js

Opt-in, default OFF. Absent/=0/other: env check only, zero Game
reads, zero ctx writes — exact-identical to control (proof-pinned).
When FEASTVERB=1, in competent upkeep (before eveningFeast), once
per upkeep call, only if no bundle flag exists in feastLog yet
(first assembly is the capstone road; per-stage +4 farming is a
separate blank, not this verb):
1. SERVED FIRST: if feastPlan ok and plan.bundle.complete and
   plan.have >= plan.cost*1.5 (eveningFeast honest buffer), call
   hostFeast() — seize the rare draw-complete table (2/780d in
   bundle-a) instead of paying 8,000. Counts ctx.feastverbHosts.
2. ELSE BUY-OUT: if ladderStage>=3 (bundle counts toward the
   embassy immediately; stage>=3 reached d19-37 in all bundle-a
   seeds), at Haven, not exiled/over, pantry >=16,000 kcal
   (2x cost: leaves >=8,000 behind — never buy into famine;
   bundle-a pantry >=16,000 on 28-124d/seed, so the guard does
   not strangle the verb), and not starvingVillage(), call
   feastBundleBuyOut(). Counts attempts/success/failure in ctx.
No other behavior change. No src/, no table.js, no
villager-objectives.js.

## Design

Paired identical seeds, control (FEASTVERB absent) vs treatment
(FEASTVERB=1), same driver cloned from bundle-driver-a (ARM=B,
MUSTER_HOLD=sitting, shipped defaults, env -i, bundle census +
verb wraps retained read-only). Horizon DAYCAP=120 death-aware:
lesser sat truncates runs d90-98 (fullprice/bundle), stage>=3 by
d19-37 and buy-out surplus from ~d2, so assembly window closes
long before 120; 120 = sat window + tail, never fixed 200.
Pilot seeds 285101-285108 both legs. Freshness: whole-token grep
285101-285116 over evidence/**/*.md + scripts/*.js = 0 hits;
convergence-tracker.md + sim-findings.md = 0 hits (checked
2026-12-19 pre-prereg; tracked-JSON grep not run — recorded).
Extension 285109-285116 both legs ONLY if pilot GO or near-miss
(near-miss = treatment bundle seeds 3-4/8, or delta +3, with all
guardrails passing). Pooled judged on 16.

## Frozen bars

PRIMARY: seeds with a bundle flag ever in feastLog (daily census
feast.bundleFlag any day, or final feastLog bundle entry) —
bundle-complete assemblies, buy-out or served. Bundle-a base
rate 0/8 assembled, 0 buy-out attempts.
- Pilot GO: treatment >=5/8 bundle seeds AND delta >=+4 vs
  control, guardrails pass. (Why: surplus+stage conditions held
  in 8/8 bundle-a seeds, so a working verb should assemble in a
  clear majority; >=5 leaves room for at-Haven/exile alignment
  misses without calling a coin-flip a GO.)
- Pooled GO (if extended): treatment >=10/16 AND delta >=+8,
  guardrails pass.
- NO-GO: below bar, or any guardrail breach (§14: GO with
  guardrail breach is NO-GO). Killed-at-pilot if pilot below
  near-miss.
GUARDRAILS (treatment vs control, same seeds): wins not worse
by >1; national-ever not worse by >1; sat (lesser+full) not
worse by >1; starvation deaths (deathCensus byCause keys
matching /starv|hunger|famine/i) not +>2; people living not
-10% (treatment >= 0.9*control).
SECONDARY (reported, not judged): buy-out attempts/successes,
served-complete hosts, first bundle day, feast_embassy
ready-ever/delivered, full priced/sat, wave-4/5 fights, median
end day, deaths by cause, exiled, teleOnly/booksClose sanity,
envState (FEASTVERB recorded; all other opt-ins unset).
Sense test: feast/bundle lines in captures — is assembly voiced
sensically (buy-out THE BUNDLE line, served bundle line)? Flag
planner invisibility only if verb changes it (it does not).
Panel §15: balanced panel control=before, treatment=after,
paired seeds, bundle-a panel builder cloned; attach compare md.
Panel is instrument, prereg bars are judge.
Telemetry: attempt verbatim vs scale-wall baseline on per-seed
trust JSONs; quote refusal/corpus-shape mismatch, do NOT roll
baseline.
Proof: scripts/test-sim-feastverb-a.js — opt-in exactness
(absent/=0 zero reads/writes on a counting stub), verb fires on
staged bundle-affordable state (observable: feastLog bundle
entry + pantry spent via real game or faithful stub of the real
API contract), served-first branch, guards (stage<3, pantry
<16k, already-flagged, starving) refuse, analyzer selftest on
staged fixtures.
Metric-review section mandatory in evidence.
