# Journey landing r314 — leg 0 LANDING (days 1–14 judged, horizon d28)

Run `playtest-a-20261205T1020Z`, scheduled Sat 2026-12-05 03:45 CST.
Lane A leg 0. Base master `9a4cb00ab` (sim-fleestay-b evidence;
FLEESTAY env-gated OFF). Lock created 2026-12-05T10:20:12Z, no prior
lock. Rotation read `0` → write `0→1` at closeout. Worktree
`~/workspace/worktrees/journey-landing`, branch `journey-landing`.
Prereg + driver + analyzers committed first (`71e7d4d83`).

## Pre-flight
Main tree clean at first check (0 files), disk 47%. Reap skipped
(registry lock held by another reaper, consecutive skips 2).
Registration: first attempt killed by my own 300s timeout
mid-checkout (incomplete tree, no registry entry) — incomplete own
tree removed, re-registered clean (~12.5 min under load ~10–13).
Heartbeats repeatedly skipped (registry lock held >120s by sibling
registrations, which hold the flock through checkout); 10-min
hbloop (setsid) retrying, playtest lock held throughout, reaper
threshold (4h) not approached. Safe-commit index clobber on the
prereg commit — repaired via ls-tree | update-index --add,
verified clean.

## Prereg summary
`evidence/2026-12-05/journey-landing-r314-prereg.md`. Seeds
**1462–1471** (next landing band), DAYS=28, competent verbatim,
driver `scripts/journey-landing-r314-20261205.js` (r309 verbatim
except header/seeds/OUTDIR).

**Questions:** (1) Q1 GO re-check fresh band; (2) stage-0 want fix
first full wild band — case-menu seizure bar 0, commit-offer
residual direction; (3) confession outcome-derail metric (menu vs
outcome split); (4) closer arbitration landing read (double-goodbye
0, smiling closer on live grief 0); (5) carried watches.

**Pilot:** 1462–1464 exit 0, System d8/d9/d8, all alive d28. Gate
passes; full panel ran.

## Panel
Exit 0, 10 seeds, 146 files in `hidden_files/evidence/2026-12-05/
landing-r314-after/` (126 transcripts). Analyzers 15/15 exit 0,
1668 lines.

| seed | spawn | systemDay | over | deaths | pantry/person (horizon) |
|---|---|---|---|---|---|
| 1462 | Anna | 8 | no | 2 | 9,134 |
| 1463 | Francesca | 9 | no | 0 | 788 |
| 1464 | Anjali | 8 | no | 0 | 875 |
| 1465 | Rowan | 9 | no | 0 | 4,910 |
| 1466 | Heidi | 8 | no | 1 | 4,172 |
| 1467 | Chloe | 8 | no | 2 | 8,576 |
| 1468 | Aaron | 8 | no | 1 | 2,343 |
| 1469 | Bridget | 8 | no | 1 | 5,485 |
| 1470 | Irving | 8 | no | 1 | 695 |
| 1471 | Lily | 9 | no | 3 | 3,201 |

10/10 villages alive at d28. Deaths 11 total (incl. scholars Anna
1462 d2 dehydration → mantle Rahul d3, Lily 1471 d27 "the wild" →
mantle Bessie d28; latency 1/1): ambush 6, monster 2, dehydration 1,
Grief Counselor 1, the wild 1. Contests fired 21, ended 18, open at
horizon 3 (maw/calorie_run/riddle all fired d28, participants
None). Monster kills 354 (r309: 442). Fights 22, stuck 0, pocket 0,
sealed 0.

**M-PR1: 0** (open=3, all horizon d28, participants None).
**M-PR2: 0** (every LEDGER autopsy carries a non-null outcome;
contest deaths 1467 price won, 1469 witness lost, 1471 quiet won).

## Q1 adjudication — GO (binding metrics)
- M1 alive: 10/10 d28. M2 System: 10/10 by d9 (7×d8, 3×d9).
  M3 fights: 22, stuck 0.
- Zero-DMG refused-turns: PASS, 0. B-shape 1 (1462 d19 scholar
  stood through, wait 5 / move 3, fight won) — descriptive.
- Practice: PASS — 10/10 moved, 46 cells d1→d14, 85 d1→d28,
  skill0→pos 69, 2351 reps. Hunt practice 14 reps, max 5, 9
  villagers >0.
- D1/D2/D3/HEED/HEED-V: all 0. Warned-but-unresolved 0, warn_you 4.
- Commit-offer: sittings 20, offered 17, picked 17, promised 12,
  statedAfterPick 5, neverOffered 2, settled 1. Unestablished 2
  (1469 d6 Maciej — favor never surfaced behind a link pitch,
  1471 d11). Residual 2/19 = 10.5% ≤ 15%, direction down from
  r309's 13.3% as the metric review predicted.
- R66: NOT-HUNGRY — slideSeeds 0, bandSeeds 5, starvationDeaths 0.
  Horizon hungry 3/10 (1463 788, 1464 875, 1470 695; PATTERN flag),
  up from r309's 1/10, down from r305's 5/10. Nobody starved.
- Scholar deaths 2 (≤2), mantle latency [1,1].
- Other: CONTEST LEDGER GO, STARVATION GO, OUTING GO (31 favors,
  3 kept, 4 broken, 24 open, CHAIN-COMPLETES-FAR), R68 PARTY GO
  (offered 7, accepted 5), NOD-LOOP 0, R67 LABELING-GO 14/14,
  R85/R88 GO, WD GATE-A/B GO, plenty-voice 40–54/seed, winplan
  holders 34 d14 / 31 d28, partyTrios 0.

Q1 binding metrics all pass.

## Q2 — stage-0 want fix, first full wild band: BAR HOLDS (0)
People check (delegated full read, report
`hidden_files/evidence/2026-12-05/journey-landing-r314-peoplecheck.md`):
1462+1468 in full, all grief/confession/favor/repay/party/away/warn
sittings, 126 transcripts.

- **Betrayal-case seizure: 0** across seek_comfort 1 / ask_favor 20 /
  repay 4 sittings (stage-0 subset 1/8/4). Victor's comfort replies
  page 1 (1462 d13); grief-flavoured ask_favor openings offer comfort
  first. The r309 fix holds in the wild. Proof re-run green
  (`test-landing-r309-stage0-want-menu-20261204.js` PASS all).
- **Staged-beat seizure is the next layer: 5** — all link pitches
  taking page 1 (Lily 1465 d14 repay, Somchai 1467 d12 repay,
  Tyrone 1467 d16 ask_favor — wound waved off in exit line,
  Stan 1468 d11 repay, Maciej 1469 d6 ask_favor — favor never
  surfaces in 13 turns). 5/13 stage-0 sittings still open with
  somebody else's agenda. Documented as next landing question;
  no fix this run (staged-beat arbitration needs its own prereg).
- Only case-action seizure corpus-wide is outside the want set:
  Boris 1463 d11 (curious) — "Nothing's wrong" opens an ambush case,
  policy leaves turn 0, unestablished, "Don't be a stranger."

## Q3 — confession split: menu 0, outcome 1/2
- **Menu-derailed: 0** (bar holds). **Outcome-derailed: 1** —
  Ivy 1463 d9: secret replies page 1, policy leaves turn 0 on
  "At night I talk to someone who isn't there anymore",
  beast-naming debate overwrites, unestablished. Worst scene of
  the band. **Clean: 1** — Enda 1468 d7, promise taken, thanked.
- Watch: Pavel 1470 d7 confesses mid-sitting under confront with
  no secret replies offered after — if mid-sitting confessions
  count, that is 1 menu-derailed. Metric definition question for
  the conversation arm, recorded not re-scored.

## Q4 — closer arbitration: NO-GO (double-goodbye bar fails)
- **Double-goodbye: 2 unambiguous** (Pavel 1470 d7, Dale 1470 d12 —
  both "And... scene. Good talk." + a second farewell closer);
  14 winddown-farewell + warm/farewell closer total; 7 nonverbal
  double-gesture closers. The winddown+closer two-beat is
  structural (25 sittings) — r308 one-goodbye / r313 closer
  arbitration do not cover the winddown farewell as a spoken
  goodbye. Bar 0 missed; documented, not re-scored. Fix belongs
  to the conversation arm with its own prereg (winddown farewell
  must register as the sitting's goodbye).
- **Smiling/warm closer on live grief: 1 clear** (Dale 1470 d12,
  seven turns mourning Sigrun closed flippant) + 2 borderline
  (Maya, Nikos). Done right: Victor, Luis, Nathan.

## Q5 — people check: people in the threads, machinery in the way
Best: Victor 1462 d13 mourning Chloe (burnt piece, just listening).
Worst: Ivy 1463 d9 confession abandoned. No dead speaker.
Away-guard 5/17 picks (29%), 5/20 sittings (25%), all honest +
remedy, remedy exercised 0/5, "...I'll be around" closer
contradicts being away. Party 7 invites, 5 accept / 2 refuse;
accept voices poor (Ethan=Desmond, Somchai=Stan verbatim; only
Chloe distinct), Nino's refusal honest with remedy. "Just talk" 4
(2 masking a betrayal lure, 2 clean; three stale "Day one" openers
on days 2–4). Unestablished 22/126 (17%, r309: 17/128), incl. 7
deep grief/goal scenes the label contradicts. Sickness favors 3,
disease named 0/3, identical symptom line ×3. Closing over-claim:
"Good talk. I feel like I know you a little better now." closes
59/126 incl. 29 sittings of ≤2 turns. Filler: link pitch ×18
(accepted 18/18), warn_you ×4 near-identical. Enda third-person
menu glitch ("what they confided"). Want-mismatch is the recurring
shape: grief under curious/ask_favor, only Victor labelled
seek_comfort. Winddown-commit buried answers: none observed in
favor sittings read (12 promised / 5 stated all answered).

## Census in plain words
Ten villages, all alive at day 28, eleven dead between them — six
ambushed, two to monsters, Anna dead of dehydration on day 2 with
Rahul taking the mantle next day, Lily lost in the wild on day 27
with Bessie succeeding at the horizon. Nobody starved, but three
pantries are thin (695–875 kcal a head) while Anna's old village
sits on 9,134 a head. The System arrived by day 9 everywhere.
Parties form readily now (5 of 7 invites accepted), favors complete
far (3 kept with hauls), and Victor mourning Chloe is the band's
best scene. The cracks: link pitches seize stage-0 sittings (5),
closers say goodbye twice (2 clear, 14 two-beat), and Ivy's
confession was walked away from mid-sentence.

## Reachable / fun / winnable
- **Reachable: YES** for landing content; stage-0 grief/favor
  replies page first in the wild (Q2 bar holds).
- **Fun: HOLDS, with named drag.** Party formation and mourning
  land; double-goodbye closers and link-pitch seizures are the
  drag, confession abandonment the worst single scene.
- **Winnable: not judged on this leg** (horizon d28).

## Fixes (this run's blank)
- **No src/js change this run.** Q2's contingent fix was not
  triggered (seizure 0 — the r309 fix is verified wild instead,
  proof re-run PASS). Q4 double-goodbye and Q2 staged-beat
  (link-pitch) seizure are documented blanks with mechanisms
  named; both need conversation-arm preregs (winddown farewell
  registering as the goodbye; staged beats yielding page 1 to a
  stage-0 want), not a drive-by patch from a landing leg.
- **Documented, not fixed:** double-goodbye 2/14/7 tiers; smiling
  closer on live grief 1 clear; link-pitch seizure 5; confession
  outcome-derail 1/2 + Pavel mid-sitting watch; Anna d2
  dehydration (competent bot, haven hyd-0 snap d3 with bottles
  present — Maeve shape, qualified 0); thin pantry 3/10 PATTERN;
  sickness unnamed 0/3; away remedy never exercised 0/5; party
  accept voices duplicated; "Good talk…" over-claim ×59; stale
  "Day one" openers ×3; Enda third-person glitch.

## Metric review (standing)
- M-PR1 0, M-PR2 0. Both hold.
- Commit-offer residual 2/19 (10.5%): fell from 13.3% as predicted
  once case-seizure was fixed at menu level. Remaining residual is
  staged-beat seizure (Maciej) + 1 unestablished — establishment
  layer is now the binding one.
- Q4 double-goodbye bar 0 FAILED (2 unambiguous). The tiered count
  (unambiguous / two-beat / gesture) is the right instrument;
  keep tiers, bar stays 0 for unambiguous. Next landing run
  should pre-register the winddown-farewell mechanism check.
- Confession split worked: menu 0, outcome 1/2. Pavel mid-sitting
  confession exposes a definition gap (opener vs mid-sitting) —
  propose counting both, split by position, next prereg.
- Thin pantry: 1/10 → 3/10 hungry, R66 NOT-HUNGRY, PATTERN flag.
  Downgrade does NOT close; watch stays descriptive, one more
  fat band needed. Hungry seeds are low-kill seeds (23/19/25).
- Party accepts 5/7 (r309: 2/5): descriptive; voice duplication
  is the finding, not the rate.
- Away-guard 5/17 picks (29%), 5/20 sittings (25%): stable.
  Remedy exercised 0 again — five bands of 0 is a finding about
  the remedy path, not the refusal.
- Kills 354 vs 442, deaths 11 vs 12: descriptive, no collapse.
- Unestablished 22/126 (17%) vs r309 17/128 (13%): deep-but-
  unestablished subset (7) is the metric that matters; propose
  splitting unestablished by depth next prereg.

## Telemetry
`telemetry-check.js --baseline landing-split.json --metrics
systemDay,villagerDeaths,monsterKills,folTelemetry.fires,
starvAutopsies`: **quiet (10 files, 5 metrics)**. Baseline NOT rolled.

## Gate
`node scripts/check.js --quick --cacheDirectory=/tmp/jest-cache-playtest-r314`
(worktree, no src/js change): **334 passed, 10 failed in 1397s**
(GATE_EXIT 1). Log: `hidden_files/evidence/2026-12-05/
journey-landing-r314-gate.log`. The 10 = 4 load-class 120s timeouts
(living-garden, occupation-panels, one-person-army,
trust-observer-neutrality) + r309 standing exit-1s
(measurement-proof-update, measurement-workflow,
measurement-cache-flags, phone-frame-proof, repay-broken-live-need,
deathcleanup-instrument). **No conversation/winddown test failed.**
Targeted proof green standalone: r309 stage0-want-menu PASS.

## Closeout record (filled as the closeout proceeds)
- Run note: evidence/2026-12-05/journey-landing-r314.md.
- Telemetry quiet, baseline NOT rolled.
- Commit / merge / rotation / release / lock: [PENDING]
