# sim-scholarshow-b — evidence (scholar broadcast show-prize reachability diag)

**Verdict: DIAG-GO, reachable — not decoration, and not even
rare on this band** (frozen prereg bars A–E,
`sim-scholarshow-b-prereg.md` 3dc302bf9). On the current
stayrepeat substrate with PRIZEORDER default-on, the scholar
show prize staged **8 prizes on 5/8 pilot seeds (1.00/seed,
0.42 per scholar show, 1.07 per 100 exposure days)**, every
one announced before the recipient spoke, sender truthful,
voiced 8/8. No build: the conditional build leg was not
triggered (no silent/misrouted grant, no ordering or
announcement defect, no vault-shy). The grantvoice +
broadcastgrant 0/16 in the coordinator brief was already
answered by scholarprize (6/8) and prizeorder (12/16); this
arm re-prices it on the current substrate with the full
conjunct funnel and confirms the gate is live at gate-math
rates when the scholar is cast. The binding conjunct is
upstream of the prize gate: cast share.

Band 125101–125108 pilot, fresh per prereg grep (0 hits
across all `evidence/*/sim-*-prereg.md`; the only `1251`
substrings in old preregs are seed 11251, commit hashes, and
a line number), competent verbatim, 120d death-aware
win-truncated horizon (§10), substrate exactly stayrepeat
§3 both legs (VETREENGAGE/PARTYSIZE4/FLEEREPAIR2/FIGHTALLY2/
SENSEEXPED/SPEARGATE/BOWOPEN/TIERSTRIKE/PARTYSTART/
GEARACCESS/HOLDERLAUNCH=1, LEADSHIELD=0, FLEESTAY=narrow;
CORPSEGEAR/GRANTVOICE/PRIZEORDER/BROADCASTGRANT/GEARVOICE/
SITVERB/COURT_ANSWER/STAYVOICE/STAYSEVERITY/STAYREPEAT
unset). Legs plain vs instrumented, same env; sole
difference record-only gate wrappers. Confirm rule NOT
triggered (pilot staged 8 ≥ 1 and scholar shows 19 ≥ 8), so
125109–125116 not run, per frozen rule; band stays reserved.
Validity clean: seed sets exact 8+8, env labels exact all 16
files (fleestay `narrow`, prizeorder null, gearaccess/
holderlaunch `1`, leadshield `0`), anchor 9d0f14cb2 all
files, 0 instrument errors. Analyzer
`scripts/analyze-scholarshow-b.js` verdict DIAG-GO-pending-E,
bars A–D true, notes empty; `--selftest` pass. Telemetry vs
scale-wall baseline: **recorder-refusal as expected**
(anchorCommit rows), exit 2, baseline never re-seeded.
Proof pre- and post-corpus: `test-scholarshow-b.js` 53/53
(incl. broken-gate control staging 0 grants, vault-shy,
lost/refused blocks, PRIZEORDER=0 exact old order/opener),
inherited `test-scholarprize-b.js` 41/41,
`test-prizeorder-b.js` 33/33, all unedited.

## Conjunct funnel (pilot pooled, 8 seeds, 746 exposure days)

| Conjunct | Count |
|---|---|
| TV scheduled | 127 (contest 76, show 42, summons 9) |
| Show cast pulled | scholar 19 (star 14, debut 4, whim 1), together 14 (milestone), villager 9 (fresh 8, whim 1) |
| Entered | 42/42 pulled (scholar 19, together 14, villager 9) |
| Scholar show outcome | won 14, mixed 5, lost 0, refused 0 (choice-0 always) |
| Prize-flag ends | 1 (lost_found mixed+prize, 125108 d95) |
| Gift roll reached (player, not summons, won, no flag) | 14 → pass 7, fail 7 |
| Gift pool null / vault-shy | 0 / 0 |
| **Scholar prizes granted** | **8** (shard_spear, stormcloak, audience_token ×2, fusion_pellet ×2, deep_pocket_coat, wrong_bandage) |
| Voiced / unvoiced | 8 / 0 |
| Villager shows → outcome | 9 → both 9, fans 0, shame 0; roll reached 0; gifts 0 |
| Together shows | 14 → won 14, prizes 0 (participant gate, by design) |
| Summons | 9 → won 9, curio prizes 0 (care-package lane, by design) |
| Blocked choices | 400, all one summons (125104 d73, below) |

Reconciliation exact: entered 42 = ends 42; roll reached
14 = pass 7 + fail 7; prizes 8 = prize-flag 1 + roll-pass 7
− pool-null 0. Per-seed scholar prizes: 125103:2, 125107:2,
125108:2, 125104:1, 125106:1, others 0 (125102 scholar never
cast — its 3 shows went villager/together against 9
contests; 125101 cast twice, won twice, roll failed twice;
125105 cast once, roll failed).

Rate pricing: 8 prizes / 19 scholar shows = 42% (static
gate math ~32%: 3/30 prize-flag + 19/30 × 0.35; roll pass
7/14 = 50% vs 35% nominal is small-n luck, not a gate
change — no code moved). Per seed 1.00, per won show 0.57,
per exposure day 0.0107. The funnel's narrow points, in
order: (1) show slots are 42/127 TV slots (contest share
eats the budget); (2) scholar cast share 19/42 shows (45% —
together-milestone takes 14, fresh-face villagers 9);
(3) won 14/19 under choice-0; (4) the 35% roll. None is a
dead conjunct; (1)+(2) are casting/scheduling shape, a
steve-call, not a defect this arm may tune. The villager
contrast flipped from the brief's ~0.9/seed: villager gifts
0/8 here because 8/9 villager pulls were fresh faces and
fans never staged (all 9 landed `both`) — the same cast
lock-in scholarprize named, scholar-heavy this band.
Whether fresh-face fans impossibility / scholar-heavy cast
is the intended shape remains the open steve-call.

## Frozen bars — exact numbers

| Bar | Rule | Result | Pass |
|---|---|---|---|
| A completeness | every conjunct counted, sums reconcile, staged-or-decomposed | funnel above reconciles exact; 8 staged; 0 errors | pass |
| B identity | plain vs instrumented byte-identical | deaths/standing/peakWave/maxWave/scaleRank/villageLost/gameDays/won/endReason/sayCount/sysSayCount/orderEvents/grantLines/grantLedger/tvLines identical all 8 | pass |
| C truthful | grants join ledger; announcement before voice; sender matches; no tier claim | all 49 grant lines join exact; broadcast announcement seq < voice seq 8/8, opener `The System sent me` 8/8 after `presses something humming into your hands`; no tier word | pass |
| D panel | communityLost delta = 0 | 0 → 0, delta **0**; every observed panel metric delta 0 (wins 1=1, national 0=0, village deaths/run 88=88); `scholarshow-b-panel.md` attached, review_required on not-observed rows only | pass |
| E sense-read | named person receiving televised gift after announcement, sender matching | pass, weaknesses below | pass |

Zero src/js changed (diag-only); panel zero-delta is the
expected instrument result, disclosed exactly as observed.

## Wall numbers (both legs identical — instrument-only)

| | national | table | wins | wave4 | wave5 | median surv | lost | max standing |
|---|---|---|---|---|---|---|---|---|
| plain = instrumented | 0/8 | — | 8/8 | 8/8 | 4/8 | 94d | 0/8 | 415 |

Scale wall unmoved, as a census must leave it: every
village regional, none national, yet 8/8 lesser-seat wins
d90–98, wave5 unlocked 4/8, standing 150–415 with three
villages pinned at 199 (125101/102/103). Deaths pooled 704
(88/run): expedition 296, villager combat 275, combat 78 —
the village still bleeds on expeditions on the way to
winning. Grant ledger 233 (contest 91, kill 74, fan 46,
arena 14, broadcast 8 — all 8 broadcast grants scholar-path
this band).

## Sense-test (§4) — verbatim corpus moments

All 8 prize moments read whole (announcement → voice).

- 125103 Erich d31: "📺 The System presses something humming
  into your hands: Shard spear…" → "The System sent me the
  Shard spear. It scares me a little. I'll carry it anyway —
  but it scares me." d85 Aubrey, Stormcloak gratitude: "Me.
  They picked me. I'll earn having it." Fear then gratitude
  across two scholars of the same village — succession
  inherits the camera, registers differ by person.
- 125107 Francesca d15, Fusion pellet by television again:
  "My hands won't steady. What if I'm the wrong person to be
  holding this?" — fear register on a reactor seed is the
  right human note; the pool question stands (below).
  125108 Ruby d95, second Fusion pellet, mixed+prize-flag:
  wonder ("I've never held anything like this…") the same
  day wave 5 released — the show economy and the wave wall
  colliding in one broadcast reads as the game's thesis.
- 125106 Abla d66 Audience token fear; 125104 Wilhelm d16
  and 125108 Sam d17 early prizes (d15–17 debut window) —
  the scholar becomes a star in week three, as canon's
  day-14+ unlock intends.

Judgment: reads as named people receiving televised gifts,
announcement first, sender named right — the prizeorder
fix holding in the wild on the new substrate. Weaknesses:
(a) fusion_pellet staged 2/8 prizes this band (d15, d95) —
reactor seed by television is now a recurring rate, not a
one-off; canon pool, steve-call, untouched here. (b)
Gratitude tail "Me. They picked me" after a won show
(Aubrey, Sam) still slightly misframes a thing won as
bestowed (grantvoice weakness c, unchanged). (c) Summons
blocked-choice spam: 125104 d73, the stunt's 200-kcal gate
blocked choice-0 **400 times in one day**, each printing the
identical "You don't have the body for that — it takes 200
kcal and you've got 0. Eat first. The cameras wait." before
the stunt eventually landed won the same day. That is the
harness/policy retrying a blocked choice, not the prize
gate — but 400 identical lines is exactly the robotic
repetition the sense law flags; filed as a finding (policy
surface is sibling-owned, not patched here). (d) Villager
show gift staged 0/8 — viewer-opener corpus sample absent
this band (proof fixture covers it; ordering logic is the
same code path as scholar).

## Village assessment

These villages are watched constantly and win ugly: 127 TV
slots in 746 exposure days, the scholar on screen 19 times,
prizes landing at 1.00/seed, and still 704 deaths and no
national. Who thrived: 125105 (standing 415, wave5, no
scholar prize — won without the show economy) and 125107
(400, wave5, two prizes); who bled most: 125102 (119 deaths,
scholar never cast, still won d98 at the 199 pin) and
125103 (110 deaths, two prizes). The show prize is neither
decoration nor a win lever: it is a steady televised drip
(~1/seed, wacky curios, twice a fusion pellet) inside a
wall it does not move. Blank answered: scholar show prize
reachable at gate-math rate on the current substrate;
binding conjuncts are show-slot share and cast share, both
design shape. Blanks documented, not chased: fusion_pellet
pool rate, fresh-face fans / cast lock-in, summons
blocked-retry spam.

## Metric review (§14)

Metrics held. Primary (prizes/seed + funnel) answered in
the pilot; confirm spend correctly avoided by the frozen
rule. One instrument note: blockedChoices is dominated by
a single summons retry loop (400/400) — future arms should
report blocked choices per ac, not pooled, or the count
reads as a gate signal it is not. Convergence: converged
for this blank — scholar prize stages, voiced, announced
first, at gate-math rate when cast, now on two substrates
(scholarprize/prizeorder and stayrepeat); remaining items
are casting/pool design questions for Steve, not another
census.

## Findings for coordinator (append to sim-findings)

- [answered] scholar broadcast show prize reachable on
  stayrepeat substrate: 8 prizes/8-seed pilot (1.00/seed,
  0.42/scholar show, voiced 8/8, announcement-first 8/8);
  binding conjuncts are show-slot share (42/127 TV) and
  scholar cast share (19/42), not the won+35% gate
  (sim-scholarshow-b evidence). Prior 0/16 = cast lock-in.
- [open] fusion_pellet in show-prize pool staged 2/8
  prizes this band (125107 d15, 125108 d95) — reactor seed
  by television at a recurring rate (steve-call).
- [open] villager show gift 0/8 this band: 8/9 villager
  pulls fresh-face, fans 0/9, all `both` — fresh-face fans
  impossibility / cast lock-in shape (steve-call, carried
  from scholarprize).
- [open] summons blocked-choice retry spam: 125104 d73
  choice-0 stunt blocked 400× same day, 400 identical
  reqKcal sysSay lines before landing won — harness/policy
  retry shape, robotic repetition (policy surface
  sibling-owned).

Convergence line: scholar show-prize reachability converged
(DIAG-GO, instrument-only, no src change). No
push/bump/merge by worker — coordinator merges --ff-only.
