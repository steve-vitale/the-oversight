# Journey landing r319 — leg 0 LANDING (days 1–14 judged, horizon d28)

Run `playtest-a-20261205T1443Z-r319-landing`, scheduled Sat 2026-12-05
08:45 CST. Lane A leg 0. Base master `2c234becb` (journey-scale r317
run note). Stale-lock recovery: prior lock was the r317 scale run's,
registry done-merged 14:37Z, no live process — deleted after same-call
run_id verify, new lock 14:46Z. Rotation read `0` → write `0→1` at
closeout. Worktree `~/workspace/worktrees/journey-landing`, branch
`journey-landing`. Prereg + driver + analyzers committed first
(`4b50e16b8`).

## Pre-flight / incidents
Main tree clean (0 files), disk 47%, reap exit 0 (9/16 active; LOUD
uncommitted warnings are sibling trees). Registration ~15 min under
sibling registry-lock contention. Safe-commit index clobber on all
three commits — repaired via ls-tree | update-index --add each time,
verified clean.
- INSTRUMENT BUG (disclosed, `5200636ff`): driver clone's OUTDIR
  replace hit the header comment, not the code line; first pilot wrote
  44 files into the r314 corpus dir. Pilot killed, files removed, r314
  corpus restored to its recorded 146 files, OUTDIR fixed, pilot
  re-run clean.
- VM RESTART ~15:27Z killed the panel mid-seed-1479 (d14) and the
  heartbeat loop. Heartbeat re-established first, partial 1479 files
  removed, seeds 1479–1481 re-run. Deterministic: re-run values match
  the killed pilot's where they overlap.

## Prereg summary
`evidence/2026-12-05/journey-landing-r319-prereg.md`. Seeds
**1472–1481** (next landing band), DAYS=28, competent verbatim,
driver `scripts/journey-landing-r319-20261205.js` (r314 verbatim except
header/seeds/OUTDIR, diff-verified).

**Questions:** (1) Q1 GO re-check fresh band; (2) double-goodbye
retest under r316 fix (bar 0 unambiguous) + smiling closer on live
grief (bar 0); (3) staged-beat seizure count, case seizure bar 0
carried; (4) confession split menu/outcome × opener/mid-sitting;
(5) carried watches.

**Pilot:** 1472–1474 exit 0, System d8/d8/d9, all alive d28. Gate
passes; full panel ran (1475–1478, restart, 1479–1481).

## Panel
Exit 0, 10 seeds, 150 files in `hidden_files/evidence/2026-12-05/
landing-r319-after/` (130 transcripts). Analyzers 15/15 exit 0,
1663 lines.

| seed | spawn | systemDay | over | deaths | pantry/person (horizon) |
|---|---|---|---|---|---|
| 1472 | Willow | 8 | no | 1 | 1,513 |
| 1473 | Brianna | 8 | no | 3 | 2,247 |
| 1474 | Seamus | 9 | no | 1 | 2,008 |
| 1475 | Paola | 8 | no | 0 | 2,268 |
| 1476 | Ellie | 8 | no | 0 | 3,386 |
| 1477 | Silas | 9 | no | 2 | 7,024 |
| 1478 | Henry | 9 | no | 1 | 812 |
| 1479 | Maricela | 8 | no | 1 | 3,065 |
| 1480 | Sean | 8 | no | 5 | 12,857 |
| 1481 | Gladys | 8 | no | 2 | 5,254 |

10/10 villages alive at d28. Deaths 16 total: monster 7, ambush 3,
Gavel 2, a stranger 1, a wound that wouldn't close 1, contest 1
(Sean 1480, duel, d29 — inside horizon tail), the wild 1 (Gladys
1481 d28). Scholar deaths 3: Henry d24 → mantle Bridget (latency 2),
Sean d29 and Gladys d28 unresolved at horizon (inside +4 tail,
analyzer: honestly unresolved, not NO-GO). Contests fired 24, ended
23, open at horizon 1 (secrets 1481, fired d28, participants None).
Monster kills 388 (r314: 354). Fights 25, stuck 0, pocket 0, sealed 0.

**M-PR1: 0** (open=1, horizon d28, participants None).
**M-PR2: 0** (98 LEDGER autopsies, 0 null outcomes; contest death
Sean carries outcome died).

## Q1 adjudication — GO (binding metrics)
- M1 alive: 10/10 d28. M2 System: 10/10 by d9 (7×d8, 3×d9).
  M3 fights: 25, stuck 0.
- Zero-DMG refused-turns: PASS, 0. B-shape 0.
- Practice: PASS — 10/10 moved, 49 cells d1→d14, 83 d1→d28,
  skill0→pos 63, 2587 reps. Hunt practice 18 reps, max 3, 9
  villagers >0.
- D1/D2/D3/HEED/HEED-V: all 0. Warned-but-unresolved 0, warn_you 4.
- Commit-offer: sittings 30, offered 23, picked 23, promised 16,
  statedAfterPick 7, neverOffered 4, settled 3. Unestablished 1
  (1480 d11 Carlos — confession beat seized his ask_favor sitting).
  Residual 1/27 = 3.7% ≤ 15%, down from r314's 10.5% as predicted.
- R66: NOT-HUNGRY — slideSeeds 0, bandSeeds 3, starvationDeaths 0.
  Horizon hungry 2/10 (1472 1,513, 1478 812; PATTERN flag), between
  r309's 1/10 and r314's 3/10. Nobody starved.
- Scholar deaths 3 (>2 watch; 1 resolved latency 2, 2 unresolved at
  horizon edge — see metric review).
- Other: CONTEST LEDGER GO, STARVATION GO, OUTING GO (43 favors,
  6 kept, 5 broken, 32 open, CHAIN-COMPLETES-FAR), R68 PARTY GO
  (offered 2, accepted 1 — invites scarce this band), NOD-LOOP 0,
  R67 LABELING-GO 11/11, R85/R88 GO, WD GATE-A/B GO, plenty-voice
  33–54/seed, winplan holders 35 d14 / 31 d28, partyTrios 0.

Q1 binding metrics all pass.

## Q2 — double-goodbye retest: BAR HOLDS (0 unambiguous)
People check (delegated full read, report
`hidden_files/evidence/2026-12-05/journey-landing-r319-peoplecheck.md`):
1472+1479 in full, all grief/confession/party/away/just-talk
sittings, 130 transcripts.

- **Unambiguous double-goodbye: 0** (r314: 2). No "And... scene"
  line corpus-wide; the r316 same-want fix holds on the r314 tier
  definition. Caveat, not a re-score: 4 of the 9 two-beat sittings
  still give two complete spoken goodbyes because the winddown line
  is itself a finished farewell (Devon, Ingrid, Zoltan, Alfredo).
- **Two-beat total: 9** (r314: 14). **Nonverbal double-gesture: 9**
  (r314: 7) — every NV sitting, five triple-stacked. r317 gesture
  narration reads well; it says goodbye two or three times.
- **Smiling/warm closer on live grief: 0 clear** (bar holds; r314:
  1 clear) + 2 borderline (Anh pantry-echo closer, Nikos favor-chase
  closer after depth-9 grief).

## Q3 — staged-beat seizure: 1/5, case seizure 0
Stage-0 want subset shrank to 5 (seek_comfort 2, ask_favor 3, repay
0 — ask_favor now mostly opens stage 1–2). **Betrayal-case seizure:
0** (bar holds; nearest miss Carlos case action 5th slot, below
secret replies). **Staged-beat seizure: 1/5** (Carlos 1480 d11,
confession beat; r314: 5/13). No link pitch seized a stage-0 want
sitting (22 pitches, all curious/share_news/pocketed). Outside the
stage-0 set, case actions still seize page 1 in 4 sittings (Lucas
warn_you, Lena confession, Ingrid/Devon curious) — the Lena shape is
fixed this run (below); curious/warn_you case-first remains the
standing design.

## Q4 — confession split: menu 1 (BAR FAILS, fixed), outcome 3/4, clean 0
- **Menu-derailed: 1** — Lena 1472 d15: theft confession under
  curious stage 0, page 1 ambush-case actions only, policy leaves
  turn 0, beast-naming overwrites, "Good talk. Onward, then."
  Mechanism: confession rides thread='secret' under any want; the
  r309 rank fix keys on stage-0 want id, so it never fired; secret:
  replies sat at default rank 4 behind case rank 0. **Fixed this run**
  (below).
- **Outcome-derailed: 3/3 remaining** (Teresa, Carlos, Tashi — secret
  replies page 1, policy leaves turn 0, naming debate overwrites).
  Clean 0/4; no secret reply picked corpus-wide. Bot-policy vs
  affordance stays its own prereg, now with a 0/4 clean rate.
- Position: all 4 opener. Mid-sitting watch: Nikos 1475 d9 "Don't
  tell the others…" with no secret replies after — recorded, not
  re-scored. Template duplication: 4 confessions = 2 lines × 2 people.

## Q5 — people check: people in the threads, machinery in the way
Best: Rosma 1479 d9 seek_comfort mourning Nikau. Worst: Lena 1472
d15 confession. No dead speaker. Away-guard 7/24 picks (29%), 7/30
sittings (23%), all honest + remedy, **remedy exercised 0/7 — sixth
band of 0**; "...I'll be around" closer contradicts being away in all
7; Ethan away-refuses then joins the party in the same sitting.
Party 1 spoken invite, 1 accept (Ethan, line verbatim Chloe's r314
voice), 0 refuse; dlg:invite on 28 menus, never picked. "Just talk"
2 (1 masked, 1 clean), stale "Day one" 2/2 both day 4.
Unestablished 19/130 (15%), deep subset 4 (2 depth-7 grief/goal
scenes the label contradicts). Sickness favors 3, disease named 0/3,
identical symptom clause ×3. Closing over-claim ×59/130 incl. 29
sittings ≤2 turns — identical counts to r314. Filler: link pitch
×22 accepted 22/22, betrayal lure ×17 declined 17/17. Winddown-commit
buried answers 0 (6/6 delivered).
**New defects:** NV Wanjiru (commNone) speaks fluent quoted English in
the beast-naming beat ×4 — r317 gesture narration didn't cover staged
naming; third-person winddown self-narration (Zoltan); NV narration
leaks ("(Useful. Keep it.)", "(+1975 kcal to the pantry.)");
gear-voice lines absent from transcripts entirely (no misfire found).

## Census in plain words
Ten villages, all alive at day 28, sixteen dead between them — seven
to monsters, three ambushed, Sean lost a duel on day 29, Gladys lost
in the wild on day 28, Henry's mantle passing to Bridget two days
after his death. Nobody starved; Henry's old village is thin (812 a
head) while Sean's sits on 12,857. The System arrived by day 9
everywhere. Favors complete far (6 kept with hauls), Rosma mourning
Nikau is the band's best scene, and the stage-0 comfort/favor menus
open clean now. The cracks: every confession was walked away from
(4/4, one menu-derailed against the bar — fixed), closers still say
goodbye twice in two beats (9 verbal, 9 nonverbal), and a woman with
no shared language gave a fluent speech about beast-naming four times.

## Reachable / fun / winnable
- **Reachable: YES** for landing content; stage-0 want replies and
  (after this run's fix) confession replies page first.
- **Fun: HOLDS, with named drag.** Mourning and favor completion
  land; confession walk-aways, two-beat goodbyes, and the 59×
  over-claim closer are the drag; Lena's confession the worst scene.
- **Winnable: not judged on this leg** (horizon d28).

## Fixes (this run's blank)
- **Confession menu seizure FIXED** (`e8b21688e` [needs-eyes]):
  while an unanswered confession is the thread, secret: replies rank
  1 and case actions rank 6 in convoMenuPage (r309 family). Proof
  `scripts/test-landing-r319-secret-menu-20261205.js` red→green (RED
  reproduced Lena's page exactly; answered-secret and curious menus
  unchanged, case actions reachable page 2). r309 stage0 proof and
  r316 wantclose proof re-run green.
- **Documented, not fixed:** confession outcome-derail 3/3 + clean
  0/4 (bot-policy prereg owed); two-beat goodbye 9/9 tiers; NV fluent
  beast-naming speech ×4 (r317 follow-up); away remedy 0/7 sixth band;
  party invite scarcity (1 spoken) + accept-voice duplication;
  sickness unnamed 0/3; over-claim ×59; stale "Day one" ×2; deep
  unestablished 4; confession template duplication 2×2.

## Metric review (standing)
- M-PR1 0, M-PR2 0. Both hold.
- Commit-offer residual 1/27 (3.7%): fell from 10.5% as predicted.
  The one residual is staged-beat seizure (Carlos) — establishment
  layer confirmed binding, now small.
- Q2 double-goodbye bar 0 HOLDS under r316 fix (0 unambiguous).
  Two-beat 14→9; the 4 finished-farewell winddowns are the next
  layer if the bar ever extends to tier (b) — propose keeping tiers,
  bar on (a), watch (b) direction.
- Confession menu bar 0 FAILED (1) and was fixed same-run; next band
  is the fix's first wild read. Outcome-derail 3/3, clean 0/4 across
  two bands (r314 outcome 1/2) — the outcome layer is now the whole
  confession problem; propose a bot-policy/affordance prereg before
  next landing band judges it again.
- Thin pantry: hungry 3/10 → 2/10, R66 NOT-HUNGRY, PATTERN flag.
  Downgrade still does not close; watch stays descriptive.
- Scholar deaths 3 vs ≤2 watch: 1 resolved (latency 2) + 2 at the
  horizon edge (d28/d29). Counting horizon-edge deaths in the watch
  makes it a horizon artifact; propose splitting resolved vs
  unresolved-at-horizon next prereg, bar on resolved.
- Party accepts 1/1 but invites offered collapsed 7→2 (analyzer) /
  1 spoken (people check): descriptive; invite supply is the watch
  now, not accept rate.
- Away-guard 7/24 picks, remedy 0/7: six bands of 0 — remedy path
  finding stands; needs its own diagnostic, not another watch band.
- Deaths 16 vs 11, kills 388 vs 354: descriptive, no collapse.
  Telemetry LOUD below is this swing.
- Unestablished 19/130 (15%) vs r314 22/126 (17%); deep subset 4
  vs 7: direction right, split-by-depth instrument works.

## Telemetry
`telemetry-check.js --baseline landing-split.json --metrics
systemDay,villagerDeaths,monsterKills,folTelemetry.fires,
starvAutopsies`: **LOUD villagerDeaths swung 60%: baseline 10 ->
current 16**. Investigated: causes are the standing classes (monster
7, ambush 3, Gavel 2, stranger/wound/contest/wild 1 each), no new
cause class, starvation 0, concentration in 1480 (5 deaths). Band
variation, explained. Baseline NOT rolled.

## Gate
`node scripts/check.js --quick --cacheDirectory=/tmp/jest-cache-playtest-r319`
(worktree; started pre-fix, secret-menu fix landed mid-gate so later
scripts read fixed conversation.js): **332 passed, 12 failed in
1854s** (GATE_EXIT 1). Log: `hidden_files/evidence/2026-12-05/
journey-landing-r319-gate.log`. The 12 = 6 load-class 120s timeouts
(comfort-arc, living-garden, occupation-panels, one-person-army,
trust-observer-neutrality, capable-bot) + r314's 6 standing exit-1s
(measurement-proof-update, measurement-workflow,
measurement-cache-flags, phone-frame-proof, repay-broken-live-need,
deathcleanup-instrument). **No conversation/secret test failed.**
Targeted proofs green standalone post-fix: r319 secret-menu PASS,
r309 stage0-want-menu PASS, r316 wantclose 9/9.

## Closeout record (filled as the closeout proceeds)
- Run note: evidence/2026-12-05/journey-landing-r319.md.
- Telemetry LOUD explained, baseline NOT rolled.
- Commit / merge / rotation / release / lock: [PENDING]
