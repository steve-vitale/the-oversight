# Journey landing r305 — leg 0 LANDING (days 1–14 judged, horizon d28)

Run `playtest-20261205T0021Z`, scheduled Fri 2026-12-04 17:45 CST.
Lane A leg 0. Base master `78e4f23e7` (batch-ship bump over r304 tip
`861054007`). Lock created 2026-12-05T00:21:22Z, no prior lock.
Rotation read `0` → write `0→1` at closeout. Worktree
`~/workspace/worktrees/journey-landing`, branch `journey-landing`.
Prereg + driver + analyzers committed first (`c6fc4a74d`).

## Pre-flight

Main tree clean at first check (0 files), disk 48%. A second main-tree
`git status` after the ship bump restatted >10 min under sibling load
and was killed by me (inconclusive, not claimed clean; HEAD verified
by log). Reap: active 10/16, dirty trees belong to other loops.
Registration ~11 min under load, heartbeat + 10-min hbloop (setsid).
Safe-commit index clobber struck on the prereg commit (staged-deleted
+ untracked, commit correct) — repaired via ls-tree | update-index
--add --index-info, verified clean. A VM restart at ~00:52Z killed
the first panel at seed 1451 d16 and the hbloop; heartbeat
re-established first, hbloop restarted, partial corpus cleared, panel
re-run from scratch. Pilot corpus (separate dir) intact.

## Prereg summary

`evidence/2026-12-04/journey-landing-r305-prereg.md`. Seeds
**1442–1451** (next landing band; no band hits in evidence), DAYS=28,
competent verbatim, driver `scripts/journey-landing-r305-20261204.js`
(r301 verbatim except header/seeds/OUTDIR).

**Questions:** (1) Q1 GO re-check fresh band; (2) party-accept watch
with stated expectation (r301 metric review: accepts ≥1 if 0/8 was
band variation; second 0 = finding); (3) opener-owns-reply read —
confession/grief 0 derailed, winddown favor 0 functional orphans
(first landing band under r301 winddown-favor + r304
confession-opener fixes); (4) carried watches (away-guard both
denominators, thin pantry, R66, sickness naming, "Just... talk",
want-mismatch, burial comfort).

**Pilot:** 1442–1444 exit 0, System d8/d9/d8, all alive d28. Gate
passes; full panel ran (twice — restart, above).

## Panel

Exit 0, 10 seeds, 148 files in `hidden_files/evidence/2026-12-04/
landing-r305-after/` (128 transcripts). Analyzers 15/15 exit 0,
1674 lines.

| seed | spawn | systemDay | over | deaths | pantry/person (horizon) |
|---|---|---|---|---|---|
| 1442 | Consuelo | 8 | no | 1 | 1,827 |
| 1443 | Chester | 9 | no | 0 | 2,060 |
| 1444 | James | 8 | no | 2 | 1,895 |
| 1445 | Lucia | 8 | no | 1 | 4,415 |
| 1446 | Aidan | 9 | no | 4 | 3,933 |
| 1447 | Erich | 8 | no | 0 | 5,774 |
| 1448 | Norman | 8 | no | 1 | 1,244 |
| 1449 | Maricela | 8 | no | 1 | 423 |
| 1450 | Caitlin | 8 | no | 1 | 2,255 (d27) |
| 1451 | Milton | 8 | no | 3 | 1,230 |

10/10 villages alive at d28. Deaths 14 total (incl. scholar James
1444 d9 "a stranger", mantle to Hassan d10, latency 1): monster 6,
ambush 5, Extended Warranty 1, a stranger 1, sickness 1. All
grief-registered (fallenAudit dupes 0). Contests fired 20, ended 18,
open at horizon 2 (both fired d28: 1449 gauntlet, 1450 pit).
Monster kills 309 (r301: 417). Fights 14 (r301: 17), stuck 0,
pocket 0, sealed 0.

**M-PR1: 0** (open=2, both d28, participants None). **M-PR2
re-scoped: 0** — literal LEDGER nulls also 0 this band.

## Q1 adjudication — GO (binding metrics), people FAIL on Q3

- M1 alive: 10/10 d14+d28. M2 System: 10/10 by d9 (8×d8, 2×d9 —
  same shape as r301). M3 fights: 14, stuck 0.
- Zero-DMG refused-turns: PASS — 1 zero-DMG fight (1446 d8
  no-strikes routed), refusedTurns 0/0.
- Practice: PASS — 10/10 moved, 53 cells d1→d14, 89 d1→d28,
  skill0→pos 66, 2991 reps. Hunt practice H0 (17 reps, max 5).
- D1/D2/D3/HEED/HEED-V: all 0. Warned-but-unresolved 0, warn_you 1.
- Commit-offer: sittings 27, offered 23, picked 23, promised 17,
  statedAfterPick 6, neverOffered 3, settled 2, unestablished 2,
  handled 1. Residual 1/24 = 4.2% ≤ 15% (the Diana orphan, Q3).
- Bridges: 0 repeats every pool; no-ask topics grief/cheer/secret.
- R66: HUNGRY again — slideSeeds 1 (1449 scholar last3mean 535,
  final 0), bandSeeds 3, starvationDeaths 0. Horizon pantry hungry
  5/10 PATTERN (r301: 3/10) — thinner band, 1449 at 423/person is
  the extreme. Watch worsening, nobody starved.
- Scholar deaths 1 (≤2), mantle latency [1].
- Other: CONTEST LEDGER GO, STARVATION GO, OUTING GO (39 favors,
  7 kept, 6 broken, 26 open, CHAIN-COMPLETES-FAR), R68 PARTY GO,
  NOD-LOOP 0, R67 LABELING-GO 15/15, R85/R88 GO, WD GATE-A/B GO,
  plenty-voice 48–56/seed, winplan holders 27 d14 / 24 d28,
  partyTrios 0.

Q1 binding metrics all pass. The leg plays; the people layer has a
named failure (Q3), so this is not a clean GO band.

## Q2 — party accepts: expectation MET (5/10)

Offered 10, picks 10, spoken 10, dry 0, **accepted 5** (r301: 0/8,
r297: 4/8). r301's zero was band variation on trust timing, not a
PARTYSTART regression — question closed. Accepts and refusals both
voiced characterfully ("Okay. Yeah. I trust you." / "You want me to
follow you into the dark? Earn that first."), three template lines
repeat across seeds (watch).

## Q3 — opener-owns-reply: FAIL (grief 2/2 derailed, confession 0/2)

People check (delegated full read, report
`hidden_files/evidence/2026-12-04/journey-landing-r305-peoplecheck.md`):
1446+1449 in full, all confession/grief/warn/ask_favor/"Just... talk"
sittings, 128 transcripts.

- **Confession: 2 sittings, 0 derailed** (1444 d3, d7 Rafael — clean
  secret-reply menus). r304 fix holds in the wild.
- **Grief/seek_comfort: 2 sittings, 2 derailed** — bar 0, missed.
  Both by betrayal-case menu seizure, not staged beats: 1446 d14
  Caleb opens "Have you — sorry. I keep thinking about them," second
  opener "There's still the matter of the murder of Chantal," page-1
  replies press/leniency/site/witnesses, no comfort choice,
  unestablished. 1446 d9 Aurora same shape (murder of Vasyl).
  Mechanism: seek_comfort is stage 0, so convoMenuPage's want-owns
  branch (stage >0) never fires; betrayal choices prepend and rank 0
  in pagination, comfort replies page behind them. The r300 grief
  fix holds staged invite/bond/link beats — case actions are a
  different layer it never touched.
- **Winddown favor orphan: 1 functional, different mechanism.**
  1449 d10 Diana: favor stated generically, case menu instead of
  commit/details/help on every page reached, resolution stated,
  closing asks player to "think about it." Same case-seizure family.
  Plus 2 favor wants never established under link-raise openers
  (1445 d14, 1451 d14).
- **New blank found + FIXED: commit answer buried by winddown
  goodbye** (1449 d6 Necati, below).

## Q4 — people check: FAIL verdict, strong material

Best: 1446 d19 Pablo seek_taken (Saul/pods, "Nobody says Liam's
name right yet. We will."). Worst: 1446 d14 Caleb (above). No dead
speaker, no filler loops. Away-guard: 6 refusals total (5 named +
Necati), all honest with remedy; remedy exercised 1/6 (Necati
d6→d24 promised), other five never re-sat before d28. Away share:
5/23 picked (22%) + Necati = 6/23 (26%); spoken-favor share 6/27
(22%) — down from r301's 10/20 (50%). "Just... talk" 11 (8 clean
curious, 3 masking comfort/favor wants). Unestablished 21/128 —
staged beat/case menu outranks want, consistent priority shape.
Sickness: 2 favors, identical line, disease never named (watch).
Warn: 1 sitting, clean, no fabricated history. Closing over-claims
after turn-0 leaves (1444 d3, 1448 d11); English closing diffs for
Polish-only Petra.

## Census in plain words

Ten villages, all alive at day 28, fourteen dead between them — six
to monsters, five ambushed, one scholar lost to a stranger and
replaced next day, one sickness, one Extended Warranty. Nobody
starved, but five villages end the month thin and Maricela's people
(1449) end at 423 kcal a head with the scholar at empty. The System
arrived by day 9 everywhere. They kill fewer monsters than last band
(309 vs 417) and talk like people — Pablo asking after Saul in the
pods is the band's best scene. Parties form now: half the invitations
accepted. The crack is murder cases: in Aidan's village (1446, four
dead, two open cases) every grief sitting is seized by the case
menu — a grieving man gets interrogation options instead of comfort.
And one favor answer was chopped by a goodbye; that one's fixed.

## Reachable / fun / winnable

- **Reachable: YES** for landing content; grief/comfort reachable
  only when no murder case is open — precisely when it matters
  least. That is the leg's named gap.
- **Fun: HOLDS with the case-seizure crack.** Party formation,
  Pablo/Aki/Fatima sittings, favors promising and keeping.
- **Winnable: not judged on this leg** (horizon d28).

## Fixes (this run's blanks)

- **Commit answer buried by winddown goodbye — FIXED [needs-eyes].**
  Wild 1449 d6 Necati: favor stated, player commits, away refusal +
  remedy spoken only in transcript-diff; returned line was the
  unilateral goodbye, menu [leave]/[joke]. Root cause: r301
  stated-favor guard holds the goodbye while the favor awaits its
  answer, but the commit handler resolves the want
  (promised/stated) before the winddown tail, so the guard misses
  the answering turn. Fix (`src/js/conversation.js`
  convoMaybeWinddown): answered ask_favor (promised/stated, live
  favor) gets one held beat, once-only per want+resolution marker;
  enforcement then resumes. Proof
  `scripts/test-landing-r305-winddown-commit-20261204.js`: RED 3
  fails old code (goodbye returned, windingDown armed), GREEN all
  after (thank-you returned, goodbye queued, resumes after).
  r301 proof Part C updated (+extra spurn pair, design changed on
  purpose) and green; winddown-r18, r54, nvwinddown green. Wild
  verification: fixcheck panel re-run — Necati d6 away refusal now
  the spoken THEM line; deaths 14=14, kills 310 vs 309 downstream,
  no binding metric moves.
- **Documented, not fixed (conversation build arm):** betrayal-case
  menu seizure of seek_comfort (stage-0 want never owns menu;
  betrayal rank 0) and stage-2 favor (1449 d10); link-raise over
  unestablished favor ×2; closing over-claims; Petra English
  closing diffs; sickness unnamed; party template echoes. Each
  named seed/day in people check. Fix shape for the arm: want-owns
  branch covering seek_comfort stage 0 / stated favor, or case
  actions ranking below want replies on page 1 — needs its own
  prereg + case-system regression sweep, not a landing-leg patch.

## Metric review (standing)

- M-PR1 0, M-PR2 0 (literal nulls 0 too). Both hold.
- Commit-offer residual 1/24 (4.2%): Diana case-seizure shape, same
  family as grief derail. Metric counts it correctly.
- Party-accept watch: expectation met 5/10, watch closed.
- Away-guard both denominators reported: 6/23 picked, 6/27 spoken.
  Down from 50% — band variation or PARTYSTART trust; keep watching.
- R66 HUNGRY second band running, horizon hungry 3→5: thin-pantry
  pattern is the landing watch now. 1449 (423/person, scholar 0)
  is the seed to inspect if it recurs.
- Q3 bar as written (0 derailed grief) caught a real defect the
  staged-beat fixes didn't cover. Keep bar; next landing prereg
  should split grief-derail by mechanism (staged beat vs case menu).
- Kills 309 vs 417: descriptive only, no bar; fights 14 vs 17,
  deaths 14=14. No collapse read.

## Telemetry

`telemetry-check.js --baseline landing-split.json --metrics
systemDay,villagerDeaths,monsterKills,folTelemetry.fires,
starvAutopsies`: **quiet (10 files, 5 metrics)**. Baseline NOT rolled.

## Gate

`node scripts/check.js --quick --cacheDirectory=/tmp/jest-cache-playtest-r305`
(worktree, with fix): **327 passed, 17 failed in 2282s** (GATE_EXIT 1,
load avg peaked 24). Log: `hidden_files/evidence/2026-12-04/
journey-landing-r305-gate.log`. The 17 = 12 load-class 120s timeouts
(comfort-arc, living-garden, occupation-panels, one-person-army,
solo-campaign, time-save, trust-observer, synergy-stall, capable-bot,
ability-lanes, first-ability-magic, table-endings) + r301 standing
exit-1s (measurement-proof-update, measurement-workflow,
measurement-cache-flags, phone-frame-proof) + repay-broken-live-need
1 assertion (deflectBeat settled pool; fails standalone too, diff
scope is convoMaybeWinddown only — not attributable to r305,
pre-existing on this base). **No conversation/winddown test failed.**
Targeted proofs green standalone: r305 winddown-commit PASS, r301
winddown-favor PASS (Part C updated for answer-beat), winddown-r18
GREEN, r54 4/4, nvwinddown GREEN. Heartbeat note: registry lock held
by a concurrent registration from ~01:18Z, heartbeat beats timed out;
playtest lock file held throughout, reaper threshold not approached.

## Closeout record (filled as the closeout proceeds)

- Run note: evidence/2026-12-04/journey-landing-r305.md.
- Telemetry quiet, baseline NOT rolled.
- Commit / merge / rotation / release / lock: [PENDING]
