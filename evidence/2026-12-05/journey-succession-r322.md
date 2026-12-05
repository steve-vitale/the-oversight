# journey-succession r322 — run note (lane B, leg 7 SUCCESSION)

**Adoption finish:** original run `journey2-succession-20261205T1800Z`
played the panel, reproduced the blank, committed the fix + green proof,
then died (heartbeat stale 18:55Z, lock 2h old, no live lane-B process —
verified ps + registry before stale-lock recovery). This run
(`...T2000Z-adopt-r322`) rebased the 3 commits clean onto master
a68dadb9c, re-ran proof + closer regressions, ran the after-panel on the
same band, and landed. Prereg: journey-succession-r322-prereg.md
(band 118301–118308, EARLY_KILL_DAY=40, POST_DAYS=70).

## Verdicts (pre-registered)

- **Q1 mantle integrity: PASS.** MANTLE-FINE binding PASS (29 handoffs,
  same-day flips, no skipped days, no double-mantle). Successors playable
  through d+64 sittings.
- **Q2 want-close-after-grief: REPRODUCED, FIXED.** Before: warm curious
  want-close ("Good talk. I feel like I know you a little better now.")
  in **24/49 grief-live sittings** (bar ≥2). Fix [needs-eyes]: curious
  `closeLine` gates on `convoGriefLive` (extracted from r306's mood-
  goodbye read into convo-mood.js, shared `convoGriefParting` pool);
  quiet parting instead. Proof red→green 5/5 cases, re-verified
  post-rebase; regressions r306 6/6, r308 3/3, r316 9/9, r321 6/6.
- **After-panel (same band, post-rebase substrate):** grief want-close
  24→**4**, total want-close 44→22, double-goodbye 2→1. All 4 residuals
  explained, none an engine leak: 3 are mourning-proxy-only sittings
  (mourning line served, no fresh death, mood not grieving — grief
  remembered, not acute; a warm close there reads human) and 1
  (118308 d+14 Pavel) is census retro-labeling — bearer Naomi died
  later on sitting day d52, after the convo. The 1 after smiling-pool
  sitting (118308 d+14 Rachel) is the same retro-label. Census proxy is
  broader than the engine read; see metric review.
- **Q3 guards:** grief smiling-pool 0/49 before (r306 gate holds on a
  fresh band); double-goodbye 2/105 before (r308/r316 collapse holds,
  vs r306's 92/130); mourning-by-name served, LATELY-DISPLACER 0,
  MOURN-TEMPLATE/MOURN-EXHAUST/REL-BOND/REL-VETERAN/DRY-CENSUS/
  HABIT-COLLISION all PASS. WITNESS-CENSUS SUPPLY-ZERO again (no person
  corpse carried witnesses — REL-WIT positive arm still unmeasurable);
  WIT-SIT STAGED-INSUFFICIENT (1 staged, mourning named the dead,
  witness variant 0). CAP-NC insufficient-data (arrival supply).
- **Q4 people check:** transcripts read (incl. WIT Lorenzo 118305):
  grief named plainly ("My is gone and the world just... continues"),
  party naming/roles after mourning without displacing it, quiet
  parting ("They squeeze your arm once, and let you go."). Successor
  feels purpose-made (inherited items/skills, trust re-earned 93→56
  style resets with vouchers). The one false note was the Q2 closer.
- **Q5 census:** alive at end 1–11 per village (118306 nearly wiped:
  1 alive/15 fallen, pantry 0; 118305 healthiest 11/6), fallen 3–15,
  bearer deaths 1–9, integration stage 3 everywhere, week2 dead-bearer
  mentions 4–5. Villages bend hard; succession itself never breaks.

## Reachable / fun / winnable

Succession is reachable organically (organic bearer deaths on panel,
not only forced), the mantle pass is legible and same-day, and the new
bearer's life has real texture (mourning, vouchers, inherited build).
Fun: the grief beats now close at the right temperature at both beats
(mood goodbye r306 + want-close r322). Winnable: not this leg's
question; no succession-side blocker to a win found.

## Telemetry

2 LOUD (deaths.bearer 7.6→29, census.fallen 14.3→70, n=8) = known
SUM-vs-MEAN artifact (per-seed means 3.6 / 8.75). Baseline NOT rolled.

## Metric review

- Census grief classification (bearer-death ≤3d + mourning-proxy) is
  broader than, and can retro-label against, the engine's live read
  (npcMood grieving OR person corpse ≤3d at convo time). Next run:
  record engine `convoGriefLive` in the transcript header at sitting
  time and classify on that; keep proxy as descriptive. Q2's bar was
  judged on the frozen census metric as preregistered (24 ≥ 2
  reproduced); the after-panel residual analysis is explanatory, not a
  re-score.
- After-panel substrate moved (rebase over 13 master commits; sittings
  105→104, grief-live 49→43) — before/after is same-band directional,
  not identical-stream A/B. Proof test carries the binding claim.
- REL-WITNESS split + WITNESS-CENSUS wording still owed (r295);
  witness supply-zero three panels running — supply, not wording, is
  now the binding constraint. Next succession blank candidates:
  NV-sitting English mood goodbye (non-grief, r306 blank 3),
  mourning-template cross-village repetition (r306 blank 4).

## Gate

check.js --quick on worktree tip: 334 passed, 10 failed in 958s
(journey-succession-r322-gate.log). The identical 10 failures appear on
lane A r323's gate the same day (3× 120s timeouts under load,
measurement×3 + phone-frame stale retained proofs, repay,
capable-bot, deathcleanup) — pre-existing, none touches the closer
change. Merged locally, pending ship; rotation 7→4.
