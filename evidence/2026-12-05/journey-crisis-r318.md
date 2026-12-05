# Journey crisis r318 — run note (Lane B, leg 6) — adoption-finish

**Verdict: NO-GO on two carried bars, one fixed this run.** FIGHT-STALL
SPLIT 1 stall-day (mechanism named, policy-side, filed) and C3b one true
false settlement (engageBeat acknowledged hole — FIXED + proof red→green).
GRIEF-RESUME generic line 0/32 — the r298 empty resume did not recur;
resumes now quote real prior lines. The defect moved to the closer
("grief, settled" with no grief spoken, seed14622 d10) — documented, not
fixed this run. DOWNEDTWICE NO-GO is an analyzer false positive (duck-head
succession). DRY 0, WRAP 32/32 marked, M12 0, fabricHits 0. All four
villages won (lesser seat, d90) standing 7–9 alive.

## Adoption record (stale-lock recovery, orphan hbloop)

- Original run `playtest-loop2-20261205T1500Z-crisis` timed out 15:56Z
  after pilot+analyzer (seeds 14621–14624, corpus in hidden_files
  `crisis-r318-pilot/`). Its setsid hbloop kept beating every 600s, so the
  10:00 CST occurrence saw a fresh heartbeat and stood down in 49s — the
  orphan-hbloop trap: heartbeat fresh, coordinator dead (cron history:
  timeout; no active playtest-loop-2 subagent; only hbloop in `ps`).
- This run (11:00 CST) verified coordinator death three ways, claimed the
  lock as `playtest-loop2-20261205T1700Z-crisis-adopt-r318`, heartbeated
  `journey2-crisis` (registry readback 16:57:19Z), restored 15 truncated
  evidence/2026-11-19 files in the sparse tree (write-flap truncation,
  deletions-only diff; `git checkout HEAD --` those paths, status clean).
- Base: prereg commit `0674c9a04` on master `2c234becb`; master had moved
  (grantvoice/fliprejudge landed) — rebase at closeout, proofs re-run.

## Village assessment (plain words)

Four competent-player villages, crisis leg, fresh band 14621–14624
(Kansas City / Columbus / Raleigh / Boise), DAYCAP 150 death-aware.
Every village bent and none broke: 5–8 raids each, lingering raiders
gorging 15–38 nights (105 gorge-nights, ~118k kcal), 12 sortie attempts
(10 ok, 4 full clears, 2 refused for no fighters — bench drained to
node-away villagers, seed14623 d79–80). All four sat the lesser seat and
won on day 90 with 7–9 villagers alive; pantries ended 3.8k / 7.0k /
15.0k / 0 kcal (14624 paid 11,801 kcal tribute out of an emptying pantry
and still won). Deaths were crisis-shaped: arena and wild and monster,
one sickness, one own-pit-trap. Medics cured by ability only (5–14 cures
per village, 0 medicine — pharmacy empty all run, ruin searches 0; the
known medicine-supply blank, unchanged). Nobody scattered, nobody went
extinct, first plans ignited d5–8. Crisis content is reachable and the
leg is winnable; the fun is in the sorties and the sittings, and both
fire.

## Bars vs frozen prereg (§14, no re-score)

- **FIGHT-STALL-FIGHT/TRAVEL: NO-GO** — 1 fight stall-day (seed14624
  d40, 14 failed calls), 0 travel. Mechanism below.
- **DOWNEDTWICE: NO-GO as instrumented, FALSE POSITIVE adjudicated** —
  "🦆 The head goes down — the next duck in line takes the lead" ×3 in
  one arena fight (seed14624 d40). Three distinct duck heads succeeded;
  sayLines show three separate head deaths interleaved with strikes.
  Not a villager downed twice, not #2634. Analyzer groups by ally name;
  metric review item.
- **C3b-TRANSCRIPT: NO-GO by one** — TRUE 3 adjudicated: 14621 d16/d74
  "file it away — unpaid, and counted" HONEST (records non-payment);
  14624 d32 "Good. Then we're square" FALSE (handled-without-you,
  contradicted 3 lines later by "Debts unpaid just sit there"). Plus a
  fourth false claim the analyzer bucketed as closer: 14622 d10
  "Good — grief, settled" with zero grief content in the sitting.
- **DRY 0 GO. WRAP 32/32 marked GO. M12 0 GO. fabricHits 0 GO.**
- **GRIEF-RESUME: generic line 0** (grep-verified, 32 transcripts).
  Both quote-resumes quote real prior lines from the same NPC's previous
  sitting. Fix trigger met in spirit via the fabricated closer (above);
  the engageBeat fix below is the same false-settlement family. The
  grief closer itself is filed (thread-close attribution: murder/moot
  beats counted toward the grief thread; needs its own staging).

## Blank filled: engageBeat acknowledged hole (game fix)

`src/js/convo-wants.js` repay want `engageBeat`: 'acknowledged' is the
surfaced broken debt (engine flips broken→acknowledged at the opener).
r298 taught deflectBeat this; engageBeat only guarded
acknowledged+need-live, so acknowledged+handled-without-you fell through
to `"Good. Then we're square." They look lighter for it.` Fix: broken
branch now covers acknowledged (live → still-open pool; resolved →
r250 resolved-without-you pool). Proof
`scripts/test-journey-crisis-r318-engage-square-20261205.js`: red on old
code (square line served), green after ("About the pantry run — It's
handled now, not by you. I'm not asking again."); fulfilled/thanked
control never serves the broken pool. Regressions: r298 C3b proof PASS,
r176 repay-deflect 18/18 PASS, proof re-green post-rebase onto
`c7ee288a1`. Same-seed confirm seed14624 re-run (fix code, pre-rebase
base; corpus hidden_files `crisis-r318-confirm/`): the d32 sitting now
reads "About the food I needed — It's handled now, not by you. I'm not
asking again." and the deflect agrees ("file it away — unpaid, and
counted") — the square line and the self-contradiction are gone in the
wild transcript, not just the fixture.

## Stall mechanism (filed, not fixed)

Seed14624 d40 arena contest: player cornered at (8,0) sharing the head
tile of an 11-segment ducks_in_a_row snake filling the NE corner.
oracleV2 `altClose` probes every candidate adjacent tile with a real
`tbPlayerMove` call; with all exits body-blocked, one altClose burns
~7 failed calls, two calls = 14 = stall-day. Edge paths all reachable
(east/north length 1 — flee-by-barrier existed; arena seal blocked it),
strikes landed (26 struck, fight won, fourteen ducks dead). Policy-side
probe burn, not an engine softlock; a human player strikes or waits.
Named lever for next crisis run: cap altClose to one rejected probe per
call (path exists but move rejected = blocked ring; further candidates
share the wall), proof via r278 staging + same-seed confirm. Not built
here: substrate change deserves its own panel disclosure, and this run's
fix budget went to the game-visible false settlement.

## People check (sense-testing, all 32 transcripts read in full)

Full report: hidden_files `evidence/2026-12-05/journey-crisis-r318-peoplecheck.md`.
Memory works — quotes, plant lessons, lies and grudges persist and
attribute correctly; Omar's debt resume is succession-aware ("You're
wearing Victor's shoes now"), Ruth grieves the dead player character,
Wren mourns Sophie the day after her death. What fails is closure: the
game declares grief settled, debts square and thanks owed by template,
sometimes in the same breath as saying the debt is unpaid. The villagers
remember like people and conclude like forms. Other defects ranked in
the report (absent-NPC talk, broken favors never expiring, betrayal-case
resets, comfort-scene repeats, crisis sittings rarely mentioning the
crisis, no water talk at all).

## Reachable / fun / winnable

Reachable YES (raids, gorge, sorties, defender/sheltered sittings all
fire on a fresh band). Fun YES with the closure caveat — sittings have
real memory and real wants; template conclusions undercut them.
Winnable YES — 4/4 lesser-seat wins d90 under competent policy; full
seat not attempted by this leg's policy (SITVERB sits lesser).

## Telemetry deviation check

`telemetry-check.js --baseline crisis.json --current crisis-r318-pilot
seed glob --metrics defendedFights`: quiet, 4 files, no LOUD lines.
Baseline not rolled.

## Metric review

1. DOWNEDTWICE groups by ally display name — multi-head monsters
   (ducks_in_a_row) false-positive. Next analyzer clone: exclude
   head-succession lines or key by fighter key.
2. C3b analyzer buckets "settled. Feels better" closers separately from
   TRUE — the grief closer hid there. Count closers naming a thread
   with no same-topic beat as TRUE candidates.
3. FIGHT-STALL counts failed calls; altClose probe multiplication means
   one blocked geometry can burn a stall-day in two turns. Bar kept —
   it caught a real policy defect — but report probes-per-call beside it.
4. Carried: C3b TRUE adjudication every run; analyzer skip-empty guard
   still owed; sparse-tree check.js caveat stands.
