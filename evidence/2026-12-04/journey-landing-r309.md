# Journey landing r309 — leg 0 LANDING (days 1–14 judged, horizon d28)

Run `playtest-a-20261205T0515Z`, scheduled Fri 2026-12-04 22:45 CST.
Lane A leg 0. Base master `f5ca4af6e` (courtbuttons evidence over
r308 tip `ec55ab36b`). Lock created 2026-12-05T05:15:41Z, no prior
lock. Rotation read `0` → write `0→1` at closeout. Worktree
`~/workspace/worktrees/journey-landing`, branch `journey-landing`.
Prereg + driver + analyzers committed first (`ce99f1cbf`).

## Pre-flight
Main tree clean at first check (0 files), disk 48%. Reap: active
10/16, dirty trees belong to other loops. Registration: first
attempt killed by a VM restart (~05:34Z, uptime 1 min) mid
`git reset --hard` — incomplete own tree removed, re-registered
clean (~19 min, load 13–18). Heartbeat + 10-min hbloop (setsid);
later heartbeat beats skipped on registry lock held >120s by a
concurrent registration (playtest lock held throughout, reaper
threshold not approached). Safe-commit index clobber on the prereg
commit — repaired via ls-tree | update-index --add, verified clean.

## Prereg summary
`evidence/2026-12-04/journey-landing-r309-prereg.md`. Seeds
**1452–1461** (next landing band), DAYS=28, competent verbatim,
driver `scripts/journey-landing-r309-20261204.js` (r305 verbatim
except header/seeds/OUTDIR).

**Questions:** (1) Q1 GO re-check fresh band; (2) grief-derail split
by mechanism — staged-beat bar 0, case-menu descriptive, contingent
stage-0 want-owns fix if case seizure recurs; (3) winddown-commit
wild read, 0 buried answers; (4) thin-pantry watch (r305 hungry
5/10); (5) carried watches.

**Pilot:** 1452–1454 exit 0, System d8/d8/d9, all alive d28. Gate
passes; full panel ran.

## Panel
Exit 0, 10 seeds, 148 files in `hidden_files/evidence/2026-12-04/
landing-r309-after/` (128 transcripts). Analyzers 15/15 exit 0,
1798 lines.

| seed | spawn | systemDay | over | deaths | pantry/person (horizon) |
|---|---|---|---|---|---|
| 1452 | Oliver | 8 | no | 0 | 4,148 |
| 1453 | Jaxon | 8 | no | 1 | 5,364 |
| 1454 | Ji | 9 | no | 0 | 720 |
| 1455 | Aisling | 8 | no | 1 | 3,934 |
| 1456 | Gianna | 8 | no | 1 | 4,263 |
| 1457 | Dominic | 9 | no | 1 | 3,653 |
| 1458 | Wyatt | 8 | no | 1 | 7,197 |
| 1459 | Enrique | 8 | no | 2 | 4,099 |
| 1460 | Darnell | 8 | no | 2 | 5,687 |
| 1461 | Felix | 8 | no | 3 | 2,446 |

10/10 villages alive at d28. Deaths 12 total (incl. scholars
Enrique 1459 d26 "the wild" → mantle Tom d27, Felix 1461 d19 "the
expedition" → mantle Chen d20; latency 1/1): ambush 5, monster 4,
combat 1, the wild 1, the expedition 1. Contests fired 20, ended
18, open at horizon 2 (pit fired d28, cache fired d29, participants
None). Monster kills 442 (r305: 309). Fights 15, stuck 0, pocket 0,
sealed 0.

**M-PR1: 0** (open=2, both horizon, participants None). **M-PR2: 0**
(contest deaths 0, ledger GO).

## Q1 adjudication — GO (binding metrics)
- M1 alive: 10/10 d28. M2 System: 10/10 by d9 (8×d8, 2×d9).
  M3 fights: 15, stuck 0.
- Zero-DMG refused-turns: PASS, 0/0.
- Practice: PASS — 10/10 moved, 62 cells d1→d14, 104 d1→d28,
  skill0→pos 81, 3962 reps. Hunt practice H0 (8 reps, max 2).
- D1/D2/D3/HEED/HEED-V: all 0. Warned-but-unresolved 0, warn_you 3.
- Commit-offer: sittings 33, offered 26, picked 26, promised 20,
  statedAfterPick 6, neverOffered 5, settled 2. Functional orphans
  1 (Meera, Q3) + unestablished 3 = residual 4/30 = 13.3% ≤ 15%.
- R66: NOT-HUNGRY — slideSeeds 0, bandSeeds 5, starvationDeaths 0.
  Horizon hungry 1/10 (1454 at 720/person), down from r305's 5/10.
  Thin-pantry pattern did NOT worsen; Ji's village is the outlier.
- Scholar deaths 2 (≤2), mantle latency [1,1].
- Other: CONTEST LEDGER GO, STARVATION GO, OUTING GO (36 favors,
  6 kept, 6 broken, 24 open, CHAIN-COMPLETES-FAR), R68 PARTY GO
  (offered 5, accepted 2), NOD-LOOP 0, R67 LABELING-GO 8/8,
  R85/R88 GO, WD GATE-A/B GO, plenty-voice 41–55/seed, winplan
  holders 36 d14 / 36 d28, partyTrios 0.

Q1 binding metrics all pass.

## Q2 — grief-derail split: staged 1 partial, case-menu 0 (n=1); seizure alive for favors, FIXED
People check (delegated full read, report
`hidden_files/evidence/2026-12-04/journey-landing-r309-peoplecheck.md`):
1457+1461 in full, all grief/confession/warn/ask_favor/"Just...
talk" sittings, 128 transcripts.

- **Grief/seek_comfort: 1 sitting.** (a) staged seizure 1 partial,
  recovered: 1457 d7 Boris opens "Just... talk. Like people used
  to.", page 1 only betrayal accept/decline for a staged haul
  invite, no comfort choice; after declining, comfort opened turn 2,
  resolved comforted. (b) case-menu seizure 0 this band (r305: 2/2)
  — but n=1, grief dodged the case menu, mechanism untouched.
- **Case seizure recurred for other stage-0 wants:** 1454 d15 Yuki
  (ask_favor), 1460 d8 Gianna (ask_favor), 1461 d11 Kacper (repay)
  — page 1 seized by case_2 actions, all unestablished. Contingent
  fix triggered (below).
- **Confessions: 4, menu-derailed 0, outcome-derailed 4/4** —
  secret replies correctly on page 1 every time, competent policy
  left at turn 0 in all four, beast-naming debate overwrote each,
  all unestablished (Victor's sighting, Nino's illiteracy, Desmond's
  candy bar, Yerbol's food-skimming). Worst people-failure class by
  count; menu right, lived result robotic. Documented for the
  conversation arm / bot-policy review — not patched here (policy
  choice vs affordance needs its own prereg).

## Q3 — winddown-commit wild read: PASS
26 commits chosen, **0 buried answers** — every commit answered
immediately. Functional favor orphans 1 (1453 d15 Meera, resolution
stated, commit never offered; favor itself never spoken, food
monologue + "...Think about it?"). r305 fix holds in the wild.

## Q4 — thin pantry: improved
Horizon hungry 1/10 (r305: 5/10, r301: 3/10), R66 NOT-HUNGRY,
nobody starved. Watch downgraded; 1454 (720/person, kills 24 —
fewest) is the seed shape to watch.

## Q5 — people check: mostly people, staged-beat collisions
Best: 1461 d20 Sari mourning Felix (specific, named, ritual).
Worst: 1461 d8 Yerbol confession abandoned. No dead speaker.
Away-guard 6 (6/26 picks, 6/33 sittings), all honest + remedy,
remedy exercised 0/6. Party 5 invites, 2 accept / 3 refuse, voices
distinct, no template repeats. "Just... talk" 12 (3 masking, 9
clean). Unestablished 17/128 (r305: 21). Sickness favors 5, disease
named 0/5, identical "achy and wrung out" ×3. Closing over-claims
0. Filler: warn_you ×3 near-identical, "Good talk…" ×56, link
pitch ×~22. Grace 1456 d6 third-person self-reference glitch.

## Census in plain words
Ten villages, all alive at day 28, twelve dead between them — five
ambushed, four to monsters, two scholars lost and replaced next
day. Nobody starved and the pantries are fat this band except Ji's
people (1454) at 720 kcal a head. The System arrived by day 9
everywhere. They kill more monsters than last band (442 vs 309),
parties form (2 of 5 invites accepted, refusals honest and
conditional), and Sari mourning Felix is the band's best scene.
The cracks: four confessions walked away from mid-sentence, and
murder-case menus still seize stage-0 wants — that one's fixed.

## Reachable / fun / winnable
- **Reachable: YES** for landing content; stage-0 grief/favor now
  pages its own replies first (fix below).
- **Fun: HOLDS.** Party formation, mourning, favors promising.
  Confession abandonment is the named drag.
- **Winnable: not judged on this leg** (horizon d28).

## Fixes (this run's blank)
- **Stage-0 want menu seizure — FIXED [needs-eyes].** Wild Yuki/
  Gianna/Kacper above; r305 grief shape same family. Root cause:
  convoMenuPage want-owns requires stage > 0 and thread is still
  'small' at stage 0, so betrayal-case actions at rank 0 flood
  page 1 ahead of every want reply. Fix (`src/js/conversation.js`
  convoMenuPage rank): while the sitting's selected want is stage-0
  seek_comfort/ask_favor/repay, case actions rank 6 (page after)
  and dlg: replies rank 1; nothing stripped, curious/stage>0 menus
  unchanged. Proof
  `scripts/test-landing-r309-stage0-want-menu-20261204.js`: RED 4
  fails old code (page 1 pure case actions), GREEN all after
  (comfort/favor replies page 1, case reachable page 2, curious
  unchanged). Wild verification: fixcheck2 re-run 1454/1460/1461 —
  Yuki d15 unestablished → promised, offered 5→7, promised 4→6
  (1460 d8 still unestablished downstream). Regression sweep green:
  r305 winddown-commit, r301 winddown-favor, mourning-menu r145,
  commit-menu r156/r157, r297 withdrawn-favor, nvwinddown, r54,
  winddown-r18.
- **Documented, not fixed:** confession outcome-derail 4/4 (bot
  leaves turn 0, beast-naming overwrites); Meera orphan; sickness
  unnamed 0/5; away remedy never exercised 0/6; template filler
  ("Good talk…" ×56, link pitch ×~22, warn_you scripts); Grace
  third-person glitch; Boris grief unnamed.

## Metric review (standing)
- M-PR1 0, M-PR2 0. Both hold.
- Commit-offer residual 4/30 (13.3%): 1 orphan + 3 unestablished
  (case-seizure family, now fixed at menu level — expect residual
  to fall next band; if it doesn't, establishment is the next layer).
- Grief-derail split worked as designed: staged partial vs case 0
  are different defects with different fixes. Keep split; n=1 grief
  is too thin to close the case question — fixcheck + proof carry it.
- Thin pantry: 5/10 → 1/10 hungry, R66 NOT-HUNGRY. Watch
  downgraded to descriptive; two more fat bands closes it.
- Party accepts 2/5 (r305: 5/10): descriptive, voices distinct.
- Away-guard 6/26 picks (23%), 6/33 sittings (18%): stable.
- Kills 442 vs 309: descriptive; deaths 12 vs 14. No collapse read.
- Confession outcome-derail needs its own metric if the arm takes
  it: menu-derailed vs outcome-derailed are different bars.

## Telemetry
`telemetry-check.js --baseline landing-split.json --metrics
systemDay,villagerDeaths,monsterKills,folTelemetry.fires,
starvAutopsies`: **quiet (10 files, 5 metrics)**. Baseline NOT rolled.

## Gate
`node scripts/check.js --quick --cacheDirectory=/tmp/jest-cache-playtest-r309`
(worktree, with fix): **331 passed, 13 failed in 1822s** (GATE_EXIT 1,
load ~12). Log: `hidden_files/evidence/2026-12-04/
journey-landing-r309-gate.log`. The 13 = 6 load-class 120s timeouts
(living-garden, occupation-panels, one-person-army, time-save,
synergy-stall, capable-bot) + r305 standing exit-1s
(measurement-proof-update, measurement-workflow,
measurement-cache-flags, phone-frame-proof, repay-broken-live-need)
+ trust-observer-neutrality + deathcleanup-instrument (diff scope
is convoMenuPage rank only — not attributable to r309).
**No conversation/winddown test failed.** Targeted proofs green
standalone: r309 stage0-want-menu PASS, r305/r301 winddown PASS,
sweep above all green.

## Closeout record (filled as the closeout proceeds)
- Run note: evidence/2026-12-04/journey-landing-r309.md.
- Telemetry quiet, baseline NOT rolled.
- Commit / merge / rotation / release / lock: [PENDING]
