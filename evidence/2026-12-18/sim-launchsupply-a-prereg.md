# Directed-launch supply census — PREREG (arm sim-launchsupply-a, FROZEN)

Run fleshout-20261218T1915Z Loop A, axis scale-onramp.
Base b5b2c4f25. Canon read: docs/CANON.md (no canon
doc covers the dawn-ask launch gates by name;
MONSTER-WAVES readiness bar via seekflip prereg),
evidence/2026-12-13/sim-seekflip-a.md + prereg.
Territory: src/js/win-plan.js + own scripts/evidence
only. table.js/conversation.js untouched (sibling).
No monster stat, deed, win-price, readiness-bar, or
gate-threshold change. Villagers act only on
perceived info; no roster shortcut in any lever.

## Why

Seekflip flipped VETASK/SEEKCONTACT/SIGNWEIGHT/
SEEKDECAY default ON (pooled 16, band 261101-116:
wins 15v14, national 15=15, full 3v4, wave5 11v10,
people 67v70) but 10 launches / 16 villages and
10/16 seeds NEVER launch a directed (vetask)
expedition. Launch supply is the binding term.
Unknown: is never-launch truthful (veterans never
bind — village organically blooded / standing never
reached / sat first) or a silent defective block
inside vetaskDawnAsk / its upstream Haven tick
(active-pair lock with no expiry, top-3 pool tries,
single third pick, armor gate, heard-target,
stage/profile/plan seeding, pantry/cooldown)?
Census first; lever only if census names ONE small
opt-in (env-gated, default off, win-plan.js only)
that converts silent/defective blocks to launches.

## Design (frozen)

Band 267101-267116: whole-token rg -lw over
evidence/ scripts/ docs/ src/ *.md+*.js (exit 1,
no hits), *.json (exit 1, no hits), filenames
(exit 1). Live claims checked: playtest bands
265101-110 + 266101-108 taken, sibling
sim-capdampscreen-a pool ~268101+; no overlap.
Shipped defaults (capped stack absent = ON),
competent policy, seekflip driver substrate cloned
verbatim (same env pins), 150d death-aware
win-truncated horizon (seekflip median sit ~92;
never fixed 200). Census leg: 16 seeds, single
leg. Instrument: LAUNCHCENSUS=1 env-gated gate
notes inside vetaskDawnAsk (win-plan.js), one
deduped note per (day, initiator, outcome code),
plus driver HavenTick call counts per day.
Default off = no writes, no RNG, no voice.
Identity leg: LAUNCHCENSUS=0 on 267101-102 must
reproduce census leg whole-file modulo
leg/flags/anchor/census fields.
Gate codes in path order: binding-none
(deferral-false / veterans-met / other-short),
w5seek-plan, tryday, away-engaged-exped,
stage-blocked, killer-not-candidate,
active-pair-other, heard-none, pool-none
(sub: pool-empty / wrong-type-only /
tries-exhausted / pair-mismatch-only),
cand-unlaunchable, cand-unarmed,
part-unlaunchable, part-unarmed, cooldown,
pantry, no-cplan, third-none, third-unlaunchable,
third-unarmed, armor-block (member named),
exped-fail, launched-directed, launched-blind.
Per binding dawn (daily gate census: defer5
deferred AND rd5 short includes veterans), the
village's deepest gate = max-rank outcome that
day; a binding dawn with zero vetask calls =
no-initiator. Never-launch seed terminal class,
exactly one: never-binding (with subreason from
daily census: veterans-met-first / standing-short
/ sat-or-lost-first / other), binding-blocked
(dominant deepest gate named), binding-no-
initiator, or residual (must be 0).

## Bars (frozen, §14 binding)

CENSUS GATE: errors 0, flags exact, identity
exact on 2 seeds, residual 0, every never-launch
seed classified, binding dawns reconciled
(deepest-gate dawns + launched dawns +
no-initiator dawns = binding dawns, +-1 dawn
census-timing slack per seed named if used).
PRIMARY (census): dominant deepest gate share of
binding-blocked dawns reported; census is
ACTIONABLE (names a lever) iff one gate holds
>= 50% of binding-blocked dawns OR >= 3
never-launch seeds share the same dominant gate
AND that gate is silent/defective (not truthful
unreadiness: pantry/cooldown/armor-truthful/
heard-none-with-no-sign are truthful unless the
note detail shows a usable alternative was
skipped — e.g. tries-exhausted with a 4th eligible,
third pick blocked while another sensed villager
was launchable+armored, active pair stuck >= 7
binding dawns blocking others).
If no gate is actionable: census verdict is the
result, successor named, no lever, no panel
(panel vs itself pointless; wall numbers given).
LEVER (only if actionable; ONE lever, opt-in
env=1 default off, win-plan.js only): paired
pilot 8 (267101-108) vs census leg same seeds
(identity-proven env-off), same substrate.
GO iff ALL: launches treatment >= control + 2;
never-launch seeds treatment <= control - 1;
wins/national/fullEver/wave5 each >= control - 1;
people deaths <= ceil(control x 1.10); lost <=
control + 1; median gameDays >= control - 5;
CONVERSION-COST verbatim: NO seed treatment
village lost AND control same seed not lost AND
treatment contacts >= 4. GO earns a flip arm
next run; do NOT flip in-arm. Any miss = NO-GO,
lever stays opt-in, binding term named.
§15 panel if lever built: balance-panel compare
pilot 8 paired, lever declared intervention,
attach compare .md. Telemetry vs scale-wall
baseline attempted verbatim; recorder refusal
recorded, baseline NOT rolled.

## Reporting

Wall: national/sat/full(+lesser)/wins/wave4/
wave5-unlocked+faced/median/lost/people+causes/
launches/directed/blind/contacts/asks/blocks,
per-seed never-launch classification table,
binding dawns + deepest-gate histogram, sense-
read of ask/directed/standdown voices (truthful?
robotic?), village assessment, metric review
§14, convergence state, findings for coordinator
(tracker/sim-findings NOT edited by worker).
