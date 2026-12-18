# ASKSWEEP+ASKGATE flip re-price — PREREG (arm sim-askflip-a, FROZEN)

Run fleshout-20261218T2315Z Loop A, axis scale-onramp.
Base 892eb22dd. Canon read: docs/CANON.md (no canon
doc covers dawn-ask launch gates / their default flip
by name; docs/TABLE.md has no ask/veteran-launch
section), docs/MEASUREMENT.md §§9-12,14-15,
evidence/2026-12-18/sim-askgate-a.md + prereg +
sim-launchsupply-a.md, seekflip prereg (flip pattern).
Territory: src/js/win-plan.js only for src (flags
live only there — verified grep src/js), plus own
scripts/evidence. Loop B 2230Z hierarchy/competent
and capdamp124 adoption untouched. No monster stat,
deed, win-price, readiness-bar, gate-threshold
(7d wait / value rule) change. Perception-clean
actor set unchanged.

## Why

Askgate pooled 16 GO (band 270): launches 6->16,
never-launch 11->6, people 91->96 (bar <=101,
0.5/launch gained vs ungated 2.2), wall flat
(wins/national 16/12, full 5->4 within slack,
wave5 10->11, lost 0, median 90->92), heavy-
contact-lost none. Prereg forbade in-arm flip;
pooled GO earns this flip arm. Question: is the
gated stack safe as shipped default vs shipped
defaults on a fresh band?

## Flip candidate (exact semantics if pooled GO)

asksweepOn: default ON, opt-out ASKSWEEP=0;
askgateOn: layered on asksweepOn, default ON,
opt-out ASKGATE=0 (seekflip/vetaskOn pattern in
win-plan.js: `!(process.env.X === '0')`, catch ->
true, so browser = ON). Full opt-out =
ASKSWEEP=0 (kills both; gate is layered).
ASKGATE=0 alone = ungated sweep (launchsupply
NO-GO form) — documented, not a shipped path.
[needs-eyes] in flip commit (ask timing/voice
reach Steve's villages by default).

## Design (frozen)

Band 275101-275116: git grep -lwE whole-token
275101..275116 over tracked evidence/ scripts/
docs/ src/ = no hits; filenames no hits. Live
lever-claims checked 2026-12-18: 2315Z this run
(no band named), Loop B 2230Z (no band named),
2015Z (no band named); 265-274 bands avoided per
assignment. No value collisions to disclose (zero
whole-token hits of any kind).
Shipped-defaults substrate cloned verbatim from
askgate driver (same env pins), competent policy,
150d death-aware win-truncated horizon (median sit
~90-92 askgate; reachability; never fixed 200).
Legs (pre-flip code): control = ASKSWEEP=0 +
ASKGATE=0 + LAUNCHCENSUS=1 (explicit shipped
defaults); treatment = ASKSWEEP=1 + ASKGATE=1 +
LAUNCHCENSUS=1. EQUIVALENCE: treatment flags-on
is exactly the flipped-default behavior (unset
post-flip reads both ON; =1 also ON) — identity
proven post-flip if GO (below), and by proof
fixture flag semantics. equiv = control with
LAUNCHCENSUS=0; gatealone = ASKGATE=1 +
ASKSWEEP=0 + LAUNCHCENSUS=1.
Pilot 8 paired 275101-108 control vs treatment,
identical seeds. Identity: equiv and gatealone on
275101-102 whole-file identical to control modulo
leg/flags/anchor (equiv also census).
EXTENSION RULE: pilot GO on ALL bars -> extend
275109-116 both legs, pooled 16 judged on pooled
bars. Pilot NO-GO -> killed-at-pilot, extension
unspent, no flip, no re-scoring (§14).
FLIP RULE: pooled GO -> land flip in-arm +
post-flip identity on 275101-102: unset leg
(both flags deleted, LAUNCHCENSUS=1) whole-file
== treatment corpus, opt-out leg (=0/=0) ==
control corpus, modulo leg/flags/anchor.
Pooled NO-GO -> no flip, classify §14a, successor.

## Bars (frozen, §14 binding; pilot / pooled)

PRIMARY cost: people deaths <= ceil(control x
1.10); report people-per-launch-gained =
dPeople/dLaunches (n/a if dLaunches <= 0).
GO iff ALL:
- gate: errors 0, flags exact, identity exact
  (equiv + gatealone, 2 seeds each; post-flip
  unset/opt-out identity if flipped);
- launches >= control + 2 pilot / + 3 pooled;
- never-launch <= control - 2 pilot / - 3 pooled;
- people <= ceil(control x 1.10) (PRIMARY);
- wins/national/sat/fullEver/wave5 each >=
  control - 1 (frozen slack 1, both stages;
  askgate metric review suggested full no-slack —
  coordinator assignment carries slack logic;
  full delta reported verbatim either way);
- lost <= control;
- median gameDays >= control - 5;
- heavy-contact-lost verbatim (askgate/seekflip):
  NO seed where treatment village lost AND
  control same seed not lost AND treatment
  contacts >= 4.
Report-only: asks, contacts, directed/blind,
sweep tries/launches, gate open/blocked days,
heard-none dawns + share, starvation, causes.
§15 panel: balance-panel competent, pilot 8 (and
pooled 16 if extended), ASKSWEEP+ASKGATE declared
intervention flags, LAUNCHCENSUS=0 both panels,
substrate env both legs, attach compare .md/.json
+ panel.json.gz pair. Panel instrument, bars
judge. Telemetry vs scale-wall baseline attempted
verbatim on treatment perseed glob; recorder
refusal recorded, baseline NOT rolled.

## Reporting

Wall both legs (organic, unshaped): national/
sat(full+lesser)/wins/wave4/wave5/median/lost/
people+causes/starvation, launches/never/
contacts/asks, gate open/blocked, sense-read of
ask voices (truthful veteran count/sign/trick),
village assessment (who thrived/died/why, blanks
filled/documented), reachability verdict, metric
review §14, convergence state, findings lines for
coordinator (tracker/sim-findings NOT edited).
