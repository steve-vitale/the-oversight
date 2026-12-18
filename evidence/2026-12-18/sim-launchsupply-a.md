# Directed-launch supply census + ASKSWEEP pilot — EVIDENCE (arm sim-launchsupply-a)

Run fleshout-20261218T1915Z Loop A, axis scale-onramp.
Base b5b2c4f25, prereg 9219ac99a (frozen), instruments
56a819ad3, census corpus e37a243b5, lever 6c3482c3f,
pilot+panel af012aa11. Band 267101-267116 whole-token
free (md/js/json/filenames; live claims 265/266/268).
Shipped defaults (capped stack ON), competent, 150d
death-aware. Census 16 + equiv 2 (LAUNCHCENSUS=0
whole-file identical modulo leg/flags/anchor/census).
Proof scripts/test-sim-launchsupply-a.js 11/11.
table.js/conversation.js untouched. Telemetry vs
scale-wall baseline attempted verbatim — REFUSED
recorder-corpus (anchorCommit rows), exit 2, baseline
NOT rolled.

## Census verdict vs frozen bars: ACTIONABLE, gate named

GATE pass: errors 0, flags exact, identity exact,
residual 0, all 10 never-launch seeds classified.
Wall (census 16): wins 16/16, national 15, sat 16
(full 4, lesser 12), wave4 16, wave5 13, median 92,
lost 0, starvation 3, people 88 (5.5/run; wild 20,
monster 17, stranger 9, ambush 7). Launches 7
(directed 6, blind 1), contacts 6, asks 8, blocks 24.
Never-launch 10/16 again — but NOT truthful
unreadiness: binding-blocked 8, binding-no-initiator
1, never-binding 1 (267114 veterans-met-first, won
lesser), launched 6. Binding dawns 352; blocked
deepest-gate histogram (345 dawns): no-initiator
210 (61%), stage-blocked 83, heard-none 28,
pool-none 17, cooldown 2, away 2, active-pair-other
2, third-none 1. Armor-block 0, pantry 0, exped-fail
0 — the trio gates downstream are NOT the supply
problem. Dominant share 61% >= 50% and 6 never-launch
seeds share no-initiator: actionable per prereg.

Why no-initiator: the ask only evaluates on a
ranger's Haven tick (agency profile gate: wanderer/
explorer, or party_launch/w5seek bypass); rangers are
usually out. On the 210 no-initiator binding dawns,
avg 3.2 living villagers were at Haven (2.4 foragers,
0.3 rangers, 0.45 plan-holders); plan-holders were
home at Haven on 73 of those dawns and never got the
tick. Stage-blocked hunt plans were mostly targetless
pair hunts (68/98 notes needWave/target null) — a
lesser hunt vetoing the veteran ask. Heard-none
(267108 dominant, 21 dawns) and pool-none wrong-type
(veteran not sensed at Haven, 13/21 notes) are
truthful perception blocks. One tries-exhausted dawn
skipped an armed+armored 4th (267102 d71); active
pair stuck only 2 dawns. Per-seed: 267101 stage 12,
267102 no-init 23, 267103 no-init 4 (full anyway),
267106 no-init 25, 267108 heard 21, 267109 no-init
25, 267111 stage 5 (full anyway), 267115 pool 3,
267116 no-init 9. Every village won regardless —
launch supply gates wave5/full conversion, not wins
on this band (B1 seeds 267101/102/108 never unlock).

## Lever: ASKSWEEP pilot — NO-GO on people bar

ASKSWEEP=1 (opt-in, win-plan.js only): plan-holders
home at Haven attempt the dawn ask from the
winPlanBondsTick seat (runs every agency tick;
mirrors night/indoor/danger gates; perception-clean
actor set), and a lesser hunt (needWave<4, target
wave<4/none) no longer vetoes the candidate while
veterans bind. Default off exact old (proof 11/11
incl. wave-4-hunt and night broken controls).
Paired pilot 8 (267101-108) vs census same seeds:
launches 3 -> 9 (bar +2 pass), never-launch 5 -> 3
(pass), wins/national/full/wave5 flat 8/8/1/5
(pass), lost 0=0, median 94 -> 90 (bar >=89 pass),
heavy-contact-lost verbatim: none (pass; max
contacts seed 267105 contacts 4, won). PEOPLE FAIL:
45 -> 58, bar <= ceil(45x1.10)=50. Verdict NO-GO,
no flip, lever stays opt-in. Mechanism converts
exactly as census predicted (267103/106 never-launch
-> launched; asks 3 -> 16, contacts 3 -> 10) but at
+29% people deaths — the sweep launches earlier and
more often (binding dawns 219 -> 208, heard-none
deepest 27 -> 52: tries start before any wave-4
species is heard), and the extra directed walks
price in lives (267103 people 3 -> 10, 104 4 -> 6,
105 5 -> 7, 106 3 -> 5) without moving full/wave5
on the pilot. §15 panel (competent pilot 8, ASKSWEEP
declared): review_required; win/national/loss flat,
player deaths/100d 1.96 -> 2.46 regression_signal,
village deaths/run +3.5 regression_watch — panel
agrees with the people bar, not a judge override.

## Sense test

Ask voices truthful to veteran count in both legs
(267106 treatment Maya d56 "You're the only one of
us blooded on the fourth draft..."; 267103 Stanley
d48 zero-vet shape). Standdowns honest (267106
Sanne d81 blood banked; 267107 Pasquale d67 partner
dead). Robotic tells: same two ask templates for
every pair (13 treatment voices, near-identical),
standdown self-reference third person ("Kayden and
Benoit were going to hunt... Kayden:", 267103 d54).
No voice claimed unknown trick/sign. Villagers read
as people with a standing hunt rule; the sweep makes
them ask more, not differently.

## Village assessment

Ordinary villages thrive on this band either way
(16/16 wins census) — the blank is conversion:
B1 readiness-held seeds sit lesser because nobody
asks, not because trios fail gates. Who died:
5.5 people/village census, wild/monster/stranger
first, starvation 3. ASKSWEEP fills the ask-seat
blank mechanically but over-asks: earlier, oftener,
before sign/heard knowledge, and lives pay. Blank
filled: census classification + opt-in lever.
Blank exposed: ask timing/price — sweep needs a
cost-aware gate (heard-target or sign required,
cooldown longer, or vets=1 only) before any flip.

## Metric review (§14)

Deepest-gate-per-binding-dawn worked: it separated
truthful blocks (heard/pool) from seat-supply
(no-initiator/stage) and predicted the lever's
conversion (never-launch -2 pilot). Limit: binding
dawns count from daily census (352 vs defer5Days
349, census-timing ~1/seed) and no-initiator dawns
include dawns where a launch was impossible anyway
(heard-none would have blocked) — treatment heard-
none rise shows the overlap. People bar did its job:
mechanism GO + people NO-GO is the seekflip lesson
again (conversion priced in lives). Next arm should
price people per launch gained, not just totals.
Convergence: converging (census named the seat;
axis not converged — B1 3/16 census, full 4/16,
launch supply still thin at shipped defaults).

## Next blanks (findings for coordinator)

- ASKSWEEP cost gate: sweep only when heard target
  or fresh sign exists, or vets=1 only, or longer
  cooldown — re-price people/launch on fresh band;
  do NOT flip current form.
- Heard-none supply: 267108 21 dawns, nobody had
  fought/slain/faced wave-4; seekSigns store is not
  read by vetseekHeardTarget — census sign presence
  on heard-none dawns.
- Ask voice variety + standdown self-reference
  (repeat polish).
- Pool tries cap skipped a usable 4th once
  (267102 d71) — minor, fold into cost-gate arm.
