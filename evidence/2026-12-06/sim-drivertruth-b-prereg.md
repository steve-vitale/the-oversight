# sim-drivertruth-b — prereg (instrument truth: narrowflip retire + narrowstay header)

Run fleshout-loop-b-20261206T0030Z arm 2, axis winnability-chain.
Blanks: sim-flipdriver-b residuals (evidence/2026-12-06/
sim-flipdriver-b.md). Base a98a321be. Canon: docs/CANON.md read;
no canon doc covers sim-driver retirement (instrument, not game
design) — flipdriver precedent governs shape. MEASUREMENT §§14–15
read: bars below bind; no before/after corpus pair exists, so no
panel (§15 instrument needs a pair) and no telemetry.

## The choice, frozen before build: RETIRE narrowflip, not guard-repair

sim-narrowflip-b priced the FLEESTAY=narrow DEFAULT flip alone on
CORPSEGEAR-default-ON substrate: NO-GO pooled, expedition wave-4+
vKill 7→8 (Δ+1 vs bar ≥+2), flip reverted, kill taxonomy
CONCEPT-DEAD for the default-flip claim at this effect size
(third default-narrow refusal; "do not re-price the default
without new shaping"). Its legs were before FLEESTAY=0 / after
FLEESTAY UNSET, where unset was the treatment only on flip build
c4237e24c. On current substrate the fieldFights gate arms narrow
only on `FLEESTAY === 'narrow'` (broad on `=== '1'`); unset is
byte-identical to =0 (its own suite pins this). So BOTH legs are
now the same treatment: a guard that refused only the after leg
would leave a runnable before leg whose pair can never exist,
and repairing the driver to price the default again would
re-litigate a concept-dead flip. The one live question — narrow
opt-in vs off on current substrate — is exactly what
narrowstay-field-driver-b.js prices (before FLEESTAY=0 / after
FLEESTAY=narrow, CORPSEGEAR unset both legs). RETIRE
flipdriver-shape: unconditional refusal before harness/policy
load, every env, truthful substrate + successor legs.

Broken control, observed pre-build on base a98a321be: valid
after-leg env (full substrate pins, FLEESTAY unset, seed 124301)
ran to completion, exit 0, wrote a corpus file labelled
mode=after with fleestayEnv null and fleestayOn FALSE — the
"default-narrow" leg silently ran narrow-off. Probe dir deleted,
nothing committed. Narrowstay header pre-build still says
"CORPSEGEAR unset (OFF)" and its CORPSEGEAR guard message says
"(default OFF, prereg)" — both stale since corpseflip (unset =
default ON, opt-out =0 in villager-build.js); header also names
the wrong files (fleestay-field-driver-b.js /
fleestay2-field-driver-b.js). Its legs/guards otherwise match
narrow-on-current-substrate EXCEPT STAYVOICE/GRANTVOICE/GEARVOICE
are unguarded: =0 on any silently changes the shipped-default
substrate (voice/grant surfaces) with no corpus label — the
narrowflip driver guards all three unset. Adding those three
unset guards is the one intentional narrowstay behavior change,
enumerated here.

## Frozen bars (count-form, §14 binding)

- R1 narrowflip refusal matrix: 4 env shapes (empty; valid
  after-leg substrate env = the trap; valid before-leg env
  FLEESTAY=0 + substrate; garbage MODE) — 4/4 exit 2, stderr
  carries RETIRED + concept-dead/NO-GO Δ+1 + flip build
  c4237e24c + substrate truth (CORPSEGEAR default ON opt-out =0;
  FLEESTAY default OFF opt-in narrow) + successor
  narrowstay-field-driver-b.js with exact legs (before
  FLEESTAY=0, after FLEESTAY=narrow, CORPSEGEAR unset both legs
  default ON); probe OUTDIR absent after all 4 (zero corpus
  files); banner before harness/policy load (source order).
- R2 narrowstay header/guard truth: stale strings absent
  ("CORPSEGEAR unset (OFF)", "(default OFF, prereg)",
  "fleestay-field-driver-b.js", "fleestay2-field-driver-b.js");
  header states CORPSEGEAR unset = default ON (opt-out =0
  refused), FLEESTAY default OFF opt-in narrow, STAYVOICE/
  GRANTVOICE/GEARVOICE unset both legs; guard matrix 6 shapes:
  CORPSEGEAR=0, STAYVOICE=0, GRANTVOICE=0, GEARVOICE=0 each
  refused exit 2 with truthful message (4/4, on otherwise-valid
  after-leg env); valid before-leg and valid after-leg envs
  (SEEDS withheld) each pass every guard and stop only at
  "SEEDS required" (2/2) — legs accept exactly as header says,
  no corpus written.
- R3 inherited suites, counts unchanged: test-narrowflip-b 43
  checks (+ analyzer selftest 15), test-narrowstay-b 759
  (+ selftest 23, inherited fleestay 667), both exit 0 as proof
  subprocesses. Re-pins enumerated, no coverage dropped:
  test-narrowflip's 2 driver-source checks + 5 driver-refusal
  checks relabel stale-leg→retired (same check count; refusal
  helper additionally asserts RETIRED + successor + substrate
  truth inside each of the 5). test-narrowstay untouched.
  Successor leg pins in proof read from narrowstay source, not
  memory.
- R4 scope: exactly scripts/narrowflip-field-driver-b.js,
  scripts/narrowstay-field-driver-b.js,
  scripts/test-narrowflip-b.js, scripts/test-drivertruth-b.js
  (new proof), this prereg, evidence. No src/js, policies
  (competent.js is Loop A's), harness, hierarchy.js, analyzers,
  panel builders.
- Proof: scripts/test-drivertruth-b.js, broken control first
  (gate arms narrow only on ==='narrow'/'1', no unset term — the
  historical after leg cannot flip on this substrate), then
  R1/R2 matrices, successor pins, inherited suites.

## Corpus / wall

None, flipdriver precedent: no game code or lever changes; the
default-flip question is concept-dead and its successor is
already corpus-proven on this substrate (narrowstay GO pooled
40; narrowflip pooled 16). No panel (no pair), no telemetry
(no corpus; recorder-refusal standing unchanged). Scale wall:
none claimed; last measured stands in sim-retryspam-b
(national 16/16, wins 16/16, wave5 13/16, median 90.5d, lost 0).
