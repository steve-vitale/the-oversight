# Journey landing r329 — leg 0 LANDING (days 1–14 judged, horizon d28)

Run `playtest-loop-20261205T2243Z`, scheduled Sat 2026-12-05 16:45 CST.
Lane A leg 0. Base master `ad7c66bcd` (sim-doorperson-a evidence).
No prior lock; lock created 22:43Z. Rotation read `0` → write `0→1` at
closeout. Worktree `~/workspace/worktrees/journey-landing`, branch
`journey-landing`. Prereg + driver + analyzers committed first
(`5ee347f26`).

## Pre-flight / incidents
Main tree clean (0 files), disk 48%, reap exit 0 (9/16 active; LOUD
uncommitted warnings are sibling trees). Registration took ~14 min
under sibling load. Registry heartbeat repeatedly skipped
("registry lock held > 120s") while lane B's journey2-crisis
registration held the lock through its checkout; heartbeat loop
(setsid, 8-min cadence) retries and lands when the lock frees.
Safe-commit index clobber on the prereg commit — repaired via
ls-tree | update-index --add, verified clean (status + diff HEAD
empty). Heartbeat landed 23:21Z once lane B registration released
the registry lock.
- VM RESTART ~23:37Z killed the gate at ~215/344 scripts and the
  heartbeat loop. Heartbeat re-established first, commits verified
  intact, gate re-run from scratch; partial log kept as
  `journey-landing-r329-gate-killed.log`.

## Prereg summary
`evidence/2026-12-05/journey-landing-r329-prereg.md`. Seeds
**1492–1501** (next landing band; freshness checked across all
evidence preregs), DAYS=28, competent verbatim, driver
`scripts/journey-landing-r329-20261205.js` (r323 verbatim except
header/seeds/OUTDIR, diff-verified).

**Questions:** (1) Q1 GO re-check fresh band; (2) NV beast-topic
retest under r323 fix (bar 0 fluent) + double-gesture descriptive;
(3) closers under r324 fixes, incl. NEW finished-farewell bar 0
adopting r323's metric-review proposal; (4) confession menu bar 0
carried, outcome descriptive; (5) carried watches.

**Pilot:** 1492–1494 exit 0, System d8/d8/d8, all alive. Gate passes;
full panel ran (1495–1501).

## Panel
Exit 0, 10 seeds, 150 files in `hidden_files/evidence/2026-12-05/
landing-r329-after/` (130 transcripts). Analyzers 15/15 exit 0,
1929 lines.

| seed | spawn | systemDay | over | villager deaths | pantry/person (horizon) |
|---|---|---|---|---|---|
| 1492 | Nia | 8 | no | 1 | 1,576 |
| 1493 | Lisa | 8 | no | 0 | 1,668 |
| 1494 | Angela | 8 | no | 1 | 6,186 |
| 1495 | Oscar | 8 | no | 0 | 3,289 |
| 1496 | Dwayne | 8 | no | 1 | 7,263 |
| 1497 | Miguel | 8 | no | 1 | 951 |
| 1498 | Maya | 8 | no | 0 | 3,369 |
| 1499 | Tao | 8 | no | 1 (scholar, lockjaw d27) | 1,811 |
| 1500 | Ethel | 8 | no | 2 (scholar, the night d24) | 8,839 |
| 1501 | Ethel | 9 | no | 4 | 7,743 |

10/10 villages alive at d28. Villager deaths 11 total (r323: 5):
monster 4, sickness 3 (all seed 1501), lockjaw 1 (Tao the scholar,
d27, unresolved at horizon), a wound that wouldn't close 1, ambush 1,
the night 1 (Ethel the scholar, d24; mantle to Owen d25, latency 1).
Scholar deaths 2: resolved 1, unresolved-at-horizon 1. Contests
fired 16, ended 15, open at horizon 1 (tidepool, fired d28 — horizon
edge, no participant death). Monster kills 429 (r323: 413). Fights
23 (r323: 15), stuck 0, pocket 0, sealed 0.

**M-PR1: 0** (16 fired / 15 ended / 1 open at horizon edge, no
terminated-but-open entry with a participant death).
**M-PR2: 0** (440 autopsies, 57 LEDGER, 0 null outcomes).

## Q1 adjudication — GO (binding metrics)
- M1 alive: 10/10 d28. M2 System: 10/10 by d9 (9×d8, 1×d9).
  M3 fights: 23, stuck 0.
- Zero-DMG refused-turns: PASS, 0. B-shape 5.
- Practice: PASS — 10/10 moved, 44 cells d1→d14, 85 d1→d28,
  skill0→pos 62, 2901 reps. Hunt practice 9 reps, max 2,
  8 villagers >0 (r323: 5 reps — still thin, descriptive).
- D1/D2/D3/HEED/HEED-V: all 0. Warned-but-unresolved 0, warn_you 3.
- Commit-offer: sittings 36, offered 31, picked 31, promised 21,
  statedAfterPick 10, neverOffered 3, settled 2. Residual 3/36 =
  8.3% ≤ 15% binding PASS (r323: 7.4%).
- R66: **HUNGRY** — slideSeeds 1, bandSeeds 4, starvationDeaths 0
  (r323: HUNGRY slide 1 band 6). Horizon hungry 4/10 (1492 1,576,
  1493 1,668, 1497 951, 1499 1,811), up from r323's 2/10. Nobody
  starved; thin-pantry pattern widening, descriptive.
- Other: CONTEST LEDGER GO, STARVATION GO, OUTING CHAIN-COMPLETES-FAR
  (44 favors, 5 kept, 13 broken, 26 open), R68 PARTY GO (offered 6,
  spoken 6, accepted 3), NOD-LOOP 0 (NV sittings 4), R67 LABELING-GO
  17/17, R85 kcal RESCUE-GO 7/7, R88 EAT-GO / DOORSTEP-GO, WD
  GATE-A/B GO, plenty-voice 26–54/seed, winplan holders 37 d14 /
  35 d28, partyTrios 0.

Q1 binding metrics all pass.

## Q2 — NV beast topics: bar holds, untested in the wild
People check (delegated full read, report
`hidden_files/evidence/2026-12-05/journey-landing-r329-peoplecheck.md`):
1496+1501 in full, all NV/closer/confession/grief/stage-0/away/
party/just-talk/origin sittings, 130 transcripts.

- **Fluent staged-beat English: 0** — but none of the 4 NV sittings
  (Zhasulan 1493 d2, unnamed 1495 d2, Farid 1496 d2, Fatima 1498 d2)
  drew tellbeast/namebeast, so the r323 askAbout fix got no wild
  test. In-sitting English is the framed one-phrase kind, as intended.
- **NV double-gesture: 4/4, triple 0** (r323: 8/8, triple 0). The
  double is still universal; the triple-stack fix holds.
- Auto-translate without a translate pick persists 2/4 (r323's
  Catalina leak, same shape). No kcal leak.

## Q3 — closers: bars hold except the new one, which fails by design conflict
- **Unambiguous double-goodbye: 0** (bar holds, third band).
- **Finished-farewell winddown + further closer: 5 clear — NEW BAR
  FAILS** (Rosa 1492 d6, Wei 1493 d8, Vivian 1497 d12, Nia 1499 d6,
  Hassan 1501 d7; +2 borderline). Mechanism located: the further
  closer is the mood goodbye in endConvo, which fires exactly when
  the winddown farewell already spoke (goodbyeSaid → exit line null,
  want-close suppressed by r324 → mood parting fires). r324
  explicitly kept this as intended parting (r214), with a control
  asserting it (test-journey-establishment-r324 A2: "warm parting
  still lands without grief"). This run does NOT overturn that
  same-day design call on a self-adopted bar — that would thrash
  the code between loops. Bar adjudicated FAIL, conflict documented
  for a Steve-call (metric review).
- **Two-beat verbal: 11/13 winddown sittings** (r323: 16/20; rate
  80% → 85%, flat-to-worse). Every verbal winddown is followed by
  some closing line; none ends on the winddown.
- **Smiling/warm closer on live/owed grief: 0 clear** (bar holds) +
  2 borderline favor-closers on grief (Theo 1496 d14, Leo 1501 d20;
  Ava 1501 d18 mourning done right).

## Q4 — confessions: menu holds, outcome 7/7 — worst band yet
- **Menu-derailed: 0** (bar holds). Secret replies slots 1–4 page 1
  in all 7 opener confessions; betrayal:site sits slot 5 in 3,
  present but not seizing.
- **Outcome-derailed: 7/7, clean 0** (r323: 2/3 outcome, 1/3 clean
  forced). Supply more than doubled (3 → 7) and every one was walked
  away from at turn 0, naming overwriting 5. One mid-sitting secret
  (Thabo 1497 d6) engaged one beat, never answered. Templates 6
  distinct / 7. The outcome layer is now the band's dominant defect;
  the bot-policy/affordance prereg is four bands overdue.

## Q5 — people check: remedy exercised at last, machinery still interrupts
Best: Funke 1492 d8 ("Back home I was invisible. Here, someone might
actually see me. I need that to be true." — depth 8, ledger still
calls it unestablished). Worst: Ana 1501 d12 (confession walked away
from under an ambush announcement, warm closer claimed over it).
No dead speaker. Away-guard 10/31 picks, 10/36 sittings, all honest
+ remedy, **remedy exercised 1/10 — first non-zero after seven
bands of 0** (Hassan d7→d10); "I'll be around" contradiction 10/10;
Theo away-loop ×4 with rotating link pitches. Party 6 spoken invites,
3 accepts, 3 refuses; accept-voice duplication persists (3 accepts,
2 lines); dlg:invite on 30 menus, never picked. Stage-0 staged
seizure 3/18, betrayal-case seizure 0 (bar holds). "Just talk" 5,
**stale "Day one" 1** (Duc 1498 d4 — variant is back). Unestablished
22/130 (17%, up on the confessions), deep 2. Closing over-claim
51/130, 27 on ≤2-turn sittings. Winddown-commit buried answers 0
(8/8). Origin parrot 0, acknowledgment 5/5, new template defect
"Me too — Denver" after Columbus (1495 d1). Grant/prize voice 0 in
transcripts, sensible in system narration. Sickness favors 0/0;
injury favors name the wound. New/worsened: ambush-line insertion in
22/130 sittings (incl. inside a mourning scene and 3 confessions),
compare-maps loop ×3 via no-leave gate, warn-you heed loop ×4.

## Census in plain words
Ten villages, all alive at day 28, eleven dead between them — four to
monsters, three to sickness in Ethel's village (1501, down to eight
people), Tao the scholar to lockjaw on day 27, Ethel the scholar to
the night on day 24 with Owen taking up the mantle next day. Nobody
starved, but four villages end thin (Miguel's at 951 a head) while
Ethel's other village (1500) sits on 8,839. The System arrived by
day 9 everywhere. The away remedy finally worked once (Hassan came
back and the favor set). Funke asking to be seen is the band's best
scene. The cracks: seven confessions all walked away from, every
winddown goodbye followed by a second closer, every nonverbal
sitting ending with two gestures, and the ambush announcement
interrupting 22 sittings including a mourning scene.

## Reachable / fun / winnable
- **Reachable: YES** for landing content; confession replies page
  first and a human player sees them every time.
- **Fun: HOLDS, with named drag.** Funke, Vivian's gossip, Ava's
  mourning, Hassan's remedy land; confession walk-aways (7/7),
  second goodbyes (11/13), and ambush-line interruptions (22/130)
  are the drag; Ana's confession the worst scene.
- **Winnable: not judged on this leg** (horizon d28).

## Fixes (this run's blank)
- **No src change.** The finished-farewell bar failure's mechanism
  is located (mood goodbye fires post-winddown by construction) but
  r324 kept that parting as intended design the same day; overturning
  it here on a self-adopted bar would thrash between loops. Documented
  as a Steve-call instead (below).
- **Documented, not fixed:** confession outcome 7/7 (bot-policy
  prereg owed, fourth band); finished-farewell + closer 5 / two-beat
  11/13 (design conflict, Steve-call); NV double-gesture 4/4 +
  auto-translate 2/4; ambush-line insertion 22/130; compare-maps
  loop; warn-you heed loop; "Me too — Denver"; stale "Day one" back;
  accept-voice duplication; over-claim 51/130 less earned; thin
  pantry 4/10; grant voice absent from transcripts.

## Metric review (standing)
- M-PR1 0, M-PR2 0. Both hold.
- Q1 GO on all binding metrics. Commit-offer residual 8.3% ≤ 15%
  PASS, drifting up (3.7% → 7.4% → 8.3%).
- Finished-farewell bar FAILS 5 clear. The bar and r324's intended-
  parting call cannot both stand: either the mood parting after a
  winddown farewell is house style (retire the bar, keep A2 control)
  or one-goodbye wins (suppress mood goodbye when goodbyeSaid, flip
  A2). Steve-call; do not re-watch it drift another band.
- Confession menu bar 0 holds third band; outcome 7/7 clean 0 is
  the dominant defect. Bot-policy/affordance prereg now four bands
  overdue — next landing prereg should carry it as the question,
  not a watch.
- NV fluent bar holds vacuously (no staged beat drawn); r323 fix
  still needs a wild test or a staged probe. NV double-gesture
  universal 4/4, triple gone.
- Away remedy exercised 1/10 after seven bands of 0: the diagnostic
  question changes from "never" to "rare" — Theo's ×4 loop is the
  counter-shape to watch.
- R66 HUNGRY again (slide 1), hungry 4/10 up from 2/10, starvation
  0: thin-pantry pattern widening; watch stays descriptive.
- Scholar deaths resolved 1 / unresolved 1: split reporting works;
  mantle latency 1 ≤ 2.
- Deaths 11 vs 5, kills 429 vs 413, fights 23 vs 15: rougher band,
  descriptive. Telemetry quiet below.
- Unestablished 22/130 vs 17/130, deep 2 vs 5: rise is confessions.

## Telemetry
`telemetry-check.js --baseline landing-split.json --metrics
systemDay,villagerDeaths,monsterKills,folTelemetry.fires,
starvAutopsies`: **quiet** (10 files, 5 metrics, no large
deviations). Baseline NOT rolled.

## Gate
`node scripts/check.js --quick --cacheDirectory=/tmp/jest-cache-playtest-r329`
(worktree, base `ad7c66bcd`; first attempt killed by VM restart at
~215/344, re-run from scratch): **332 passed, 12 failed in 1568s**
(GATE_EXIT 1). Log: `hidden_files/evidence/2026-12-05/
journey-landing-r329-gate.log`. The 12 = 6 load-class 120s timeouts
(living-garden, occupation-panels, one-person-army,
solo-campaign-endings, trust-observer-neutrality, capable-bot) +
r323's 6 standing exit-1s (measurement-proof-update,
measurement-workflow, measurement-cache-flags, phone-frame-proof,
repay-broken-live-need, deathcleanup-instrument). **No
conversation test failed; this run changed no src/js.**

## Closeout record (filled as the closeout proceeds)
- Run note: evidence/2026-12-05/journey-landing-r329.md.
- Telemetry quiet, baseline NOT rolled.
- Commit / merge / rotation / release / lock: [PENDING]
