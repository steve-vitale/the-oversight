# Journey landing r323 — leg 0 LANDING (days 1–14 judged, horizon d28)

Run `playtest-a-20261205T1855Z-r323-landing`, scheduled Sat 2026-12-05
12:45 CST. Lane A leg 0. Base master `e6563ec8f` (journey-scale r322).
No prior lock; lock created 18:55Z. Rotation read `0` → write `0→1` at
closeout. Worktree `~/workspace/worktrees/journey-landing`, branch
`journey-landing`. Prereg + driver + analyzers committed first
(`97412000b`).

## Pre-flight / incidents
Main tree clean (0 files), disk 48%, reap exit 0 (10/16 active; LOUD
uncommitted warnings are sibling trees). Registration first attempt
timed out at 600s mid-checkout under load ~13 (partial tree removed,
branch kept at master); retry registered in ~11 min. Heartbeat loop
(setsid, 8-min cadence) running from registration. Safe-commit index
clobber on both commits — repaired via ls-tree | update-index --add
each time, verified clean (status + diff HEAD empty).
- VM RESTART ~19:41Z killed the gate at ~125/344 scripts and the
  heartbeat loop. Heartbeat re-established first, commits verified
  intact, gate re-run from scratch; partial log kept as
  `journey-landing-r323-gate-killed.log`.

## Prereg summary
`evidence/2026-12-05/journey-landing-r323-prereg.md`. Seeds
**1482–1491** (next landing band; freshness checked across all
evidence preregs), DAYS=28, competent verbatim, driver
`scripts/journey-landing-r323-20261205.js` (r319 verbatim except
header/seeds/OUTDIR code lines, diff-verified).

**Questions:** (1) Q1 GO re-check fresh band; (2) confession menu
retest under r319 fix (bar 0) + outcome/clean descriptive; (3) NV
double-gesture retest under r321 fix + double-goodbye bars carried;
(4) NV fluent staged-beat speech count, narrow fix if mechanism clear;
(5) carried watches.

**Pilot:** 1482–1484 exit 0, System d8/d9/d8, all alive. Gate passes;
full panel ran (1485–1491).

## Panel
Exit 0, 10 seeds, 150 files in `hidden_files/evidence/2026-12-05/
landing-r323-after/` (130 transcripts). Analyzers 15/15 exit 0,
1798 lines.

| seed | spawn | systemDay | over | deaths | pantry/person (horizon) |
|---|---|---|---|---|---|
| 1482 | Roman | 8 | no | 1 | 3,558 |
| 1483 | Sofia | 9 | no | 0 | 2,927 |
| 1484 | Manuel | 8 | no | 0 | 4,073 |
| 1485 | Owen | 9 | no | 0 | 1,407 |
| 1486 | Susan | 8 | no | 1 | 1,085 |
| 1487 | Debbie | 8 | no | 1 | 6,977 |
| 1488 | Franz | 8 | no | 1 | 4,696 |
| 1489 | Mateo | 8 | no | 0 | 2,999 |
| 1490 | Andres | 8 | no | 1 | 3,396 |
| 1491 | Francisco | 8 | no | 0 | 4,071 |

10/10 villages alive at d28. Deaths 5 total (r319: 16): monster 3,
sickness 1 (Liam 1486 d24), a wound that wouldn't close 1 (1488 d9).
Scholar deaths 0 (resolved 0, unresolved-at-horizon 0). Contests
fired 20, ended 20, open at horizon 0. Monster kills 413 (r319: 388).
Fights 15 (r319: 25), stuck 0, pocket 0, sealed 0.

**M-PR1: 0** (20 fired / 20 ended / 0 open).
**M-PR2: 0** (418 autopsies, 75 LEDGER, 0 null outcomes).

## Q1 adjudication — GO (binding metrics)
- M1 alive: 10/10 d28. M2 System: 10/10 by d9 (8×d8, 2×d9).
  M3 fights: 15, stuck 0.
- Zero-DMG refused-turns: PASS, 0. B-shape 3 (stood through by
  choice, no refusals).
- Practice: PASS — 10/10 moved, 53 cells d1→d14, 91 d1→d28,
  skill0→pos 66, 3504 reps. Hunt practice 5 reps, max 1, 5
  villagers >0 (thin vs r319's 18 — descriptive).
- D1/D2/D3/HEED/HEED-V: all 0. Warned-but-unresolved 0, warn_you 2.
- Commit-offer: sittings 27, offered 21, picked 21, promised 17,
  statedAfterPick 4, neverOffered 2, settled 4. Unestablished 2
  (1488 d9, 1489 d8). Residual 2/27 = 7.4% ≤ 15% binding PASS, up
  from r319's 3.7%.
- R66: **HUNGRY** — slideSeeds 1, bandSeeds 6, starvationDeaths 0
  (r319: NOT-HUNGRY). Horizon hungry 2/10 (1485 1,407, 1486 1,085;
  PATTERN flag), same count as r319. Nobody starved; the flip is one
  scholar-kcal slide seed, not a collapse.
- Other: CONTEST LEDGER GO, STARVATION GO, OUTING GO (35 favors,
  9 kept, 6 broken, 20 open, CHAIN-COMPLETES-FAR), R68 PARTY GO
  (offered 8, accepted 5 — invite supply recovered from r319's 2/1),
  NOD-LOOP 0 (NV sittings 8), R67 LABELING-GO 5/5, R85/R88 GO,
  WD GATE-A/B GO, plenty-voice 46–54/seed, winplan holders 42 d14 /
  42 d28, partyTrios 0.

Q1 binding metrics all pass.

## Q2 — confession menu retest: BAR HOLDS (0)
People check (delegated full read, report
`hidden_files/evidence/2026-12-05/journey-landing-r323-peoplecheck.md`):
1484+1488 in full, all confession/grief/party/away/just-talk/
stage-0/NV/origin sittings, 130 transcripts.

- **Menu-derailed: 0** (r319: 1). The r319 secret-menu fix holds in
  the wild — secret replies page first.
- **Outcome-derailed: 2** (Caleb 1484 d16 medicine theft, Svein 1488
  d9 hiding injury — secret replies page 1, policy leaves turn 0,
  naming overwrites). **Clean: 1** (Sofia 1484 d9 secret:silence —
  but forced by the WD NO-LEAVE gate; policy wanted to leave 3/3).
  All 3 opener, 0 mid-sitting. Templates: 3 distinct lines ×1
  (r319: 2 lines ×2).
- The outcome layer is still the whole confession problem: a human
  player now sees the right replies; the bot walks away. Bot-policy/
  affordance prereg still owed.

## Q3 — closers: bars hold, two-beat direction wrong
- **Unambiguous double-goodbye: 0** (bar holds, second band).
- **Two-beat verbal: 16/20 winddown sittings** (r319: 9/18) — up,
  not down; 5 are finished-farewell winddowns followed by a closer.
- **NV double-gesture: 8/8, triple 0** (r319: 9, five triple). The
  r321 fix removed the third stack; the double gesture is still
  universal in NV sittings.
- **Smiling/warm closer on live grief: 0 clear** (bar holds) + 1
  borderline (Sam 1488 d11 mourning Eric → over-claim closer;
  Sophia 1487 d4 done right).

## Q4 — NV fluent speech: 1 sitting, FIXED
- **Sérgio 1487 d3** (commNone, Portuguese only): gesture-only
  sitting, then tellbeast rendered him fluent ("A boulder with
  opinions about where you're walking. You're sure.") and namebeast
  likewise ("We're naming it. So far: … What's your vote?"). r319
  counted ×4; this band 1 sitting, 2 beats. Root cause: `askAbout`
  (game.js) had no commLevel gate — the NV conversation path
  gesture-narrates, but post-sitting topic buttons reach askAbout
  directly. **Fixed this run** (below). Also noted: Vasyl kcal leak,
  Catalina auto-translated without a translate pick (documented).

## Q5 — people check: party supply back, machinery still in the way
Best: Sophia 1487 d4 seek_comfort mourning Jeanne. Worst: Caleb 1484
d16 confession walked away from ("Good talking. We'll figure it
out."). No dead speaker. Away-guard 4/21 picks, 4/27 sittings, all
honest + remedy, **remedy exercised 0/4 — seventh band of 0**;
"...I'll be around" contradicts being away in all 4; away-then-join
0. Party 8 spoken invites, 5 accepts, 3 refuses; accept-voice
duplication persists (5 accepts, 3 lines); dlg:invite on 40 menus,
never picked. "Just talk" 2, masking 0, **stale "Day one" 0**
(r319: 2/2 stale). Unestablished 17/130 (13%), deep subset 5.
Sickness favors 0 active; 1 handled, disease named 0/1. Closing
over-claim ×63/130 incl. 21 sittings ≤2 turns (r319: 59/29).
Filler: link pitch ×26 accepted 26/26, betrayal lure declined
18/18, naming beat in 63/130 sittings. Origin parrot 0, "Me too"
acknowledgment 3/3 (r322 fix holds) — but identical template ×3,
three villagers all from Columbus, Ohio. Grant-voice: 0 in
transcripts; sensible in system narration, not reaching the
conversation surface. Winddown-commit buried answers 0 (8/8).

## Census in plain words
Ten villages, all alive at day 28, only five dead between them —
three to monsters, Liam to sickness on day 24, one to a wound that
wouldn't close. No scholar died. Nobody starved; Susan's village is
thinnest (1,085 a head) while Debbie's sits on 6,977. The System
arrived by day 9 everywhere. Party invites came back (8 spoken, 5
accepted) and favors complete far (9 kept with hauls). Sophia
mourning Jeanne is the band's best scene. The cracks: confessions
still walked away from (2/3 outcome-derailed, menu fixed), closers
say goodbye twice in 16 of 20 winddown sittings, every nonverbal
sitting ends with two gestures, and Sérgio — who shares no words
with you — gave a fluent speech about beast-naming (fixed).

## Reachable / fun / winnable
- **Reachable: YES** for landing content; confession replies and
  (after this run's fix) NV beast topics render honestly.
- **Fun: HOLDS, with named drag.** Mourning, party accepts, and
  favor completion land; confession walk-aways, two-beat goodbyes
  (up this band), and the 63× over-claim closer are the drag;
  Caleb's confession the worst scene.
- **Winnable: not judged on this leg** (horizon d28).

## Fixes (this run's blank)
- **NV beast topics FIXED** (`7c2355712` [needs-eyes]): in
  `askAbout`, when commLevel is 'none' and the translator is not
  mediating, tellbeast/namebeast gesture-narrate instead of quoted
  English (empty-candidate shrugs included). Mechanics unchanged:
  knower registered, news check, naming kick, vote payload returned.
  Proof `scripts/test-landing-r323-nv-beast-topics-20261205.js`
  red→green 12/12 (RED reproduced the fluent line; fluent control
  unchanged).
- **Documented, not fixed:** confession outcome-derail 2/3 + clean
  1/3 forced (bot-policy prereg owed); two-beat goodbye 16/20 up;
  NV double-gesture 8/8; away remedy 0/4 seventh band; accept-voice
  duplication; over-claim ×63; deep unestablished 5; origin template
  ×3 all Columbus; grant-voice absent from transcripts; Vasyl kcal
  leak + Catalina auto-translate; hunt practice thin (5 reps).

## Metric review (standing)
- M-PR1 0, M-PR2 0. Both hold.
- Confession menu bar 0 HOLDS under r319 fix (first wild band).
  Outcome 2/3, clean 1/3 forced — outcome layer unchanged; the
  bot-policy/affordance prereg is now three bands overdue.
- NV double-gesture: triple-stack gone under r321 fix (0), double
  universal (8/8). Next layer is the wrapper+base both gesturing by
  design — propose bar stays descriptive until someone preregs the
  single-gesture shape.
- Two-beat verbal 9/18 → 16/20: direction wrong. Unambiguous bar 0
  holds; tier (b) is not converging on its own. Propose next landing
  prereg either extends the bar to finished-farewell winddowns or
  explicitly accepts two-beat as house style — stop watching it drift.
- Commit-offer residual 7.4% ≤ 15%: binding PASS, up from 3.7%;
  both unestablished are never-offered, not staged seizure.
- R66 flipped HUNGRY on slideSeeds 1 with hungry steady 2/10 and
  starvation 0: gate sensitivity, not collapse. Watch stays
  descriptive; downgrade still does not close.
- Scholar deaths 0 resolved / 0 unresolved: split reporting works,
  watch quiet.
- Party invite supply recovered (8 spoken vs r319's 1): supply was
  band variation, not a trend. Accept-voice duplication persists.
- Away remedy 0/4: seven bands of 0. Needs its diagnostic, not
  another watch band (carried, unchanged).
- Deaths 5 vs 16, kills 413 vs 388, fights 15 vs 25: quiet band,
  descriptive. Telemetry quiet below.
- Unestablished 17/130 (13%) vs r319 19/130; deep 5 vs 4: flat.

## Telemetry
`telemetry-check.js --baseline landing-split.json --metrics
systemDay,villagerDeaths,monsterKills,folTelemetry.fires,
starvAutopsies`: **quiet** (10 files, 5 metrics, no large
deviations). Baseline NOT rolled.

## Gate
`node scripts/check.js --quick --cacheDirectory=/tmp/jest-cache-playtest-r323`
(worktree, post-fix; first attempt killed by VM restart at ~125/344,
re-run from scratch): **334 passed, 10 failed in 1518s**
(GATE_EXIT 1). Log: `hidden_files/evidence/2026-12-05/
journey-landing-r323-gate.log`. The 10 = 4 load-class 120s timeouts
(living-garden, occupation-panels, one-person-army, capable-bot) +
r319's 6 standing exit-1s (measurement-proof-update,
measurement-workflow, measurement-cache-flags, phone-frame-proof,
repay-broken-live-need, deathcleanup-instrument). **No
conversation/beast-topic test failed; nothing attributable to this
run's fix.** Proof standalone green post-fix: r323 NV beast topics
12/12.

## Closeout record (filled as the closeout proceeds)
- Run note: evidence/2026-12-05/journey-landing-r323.md.
- Telemetry quiet, baseline NOT rolled.
- Commit / merge / rotation / release / lock: [PENDING]
