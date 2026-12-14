# Journey landing r297 — leg 0 LANDING (days 1–14 judged, horizon d28)

Run `playtest-loop-20261128T1245Z`, scheduled Sat 2026-11-28 06:45 CST.
Lane A leg 0. Base master `9d0eff29c` (r291 base `ab3c2637a` plus
evidence-only landings since: sim-scale-onramp-round-1136 coordinator
record, sim-secondlink-diag-a evidence + instruments; no src/js change
since r291). Lock `playtest-loop.lock` run_id
`playtest-loop-20261128T1245Z`, created 2026-11-28T13:21:00Z. Rotation
read `0` → write `0→1` at closeout. Worktree
`~/workspace/worktrees/journey-landing`, branch `journey-landing`.

## Pre-flight

No lock existed. Main tree clean (0 files), disk 52%.
`git pull --ff-only`: already up to date. `worktree-reap.sh`: LOUD on
dirty trees held by other loops (never auto-removed), active 13/16.
Registration took ~15 min (registry-lock contention with a concurrent
flesh-out registration + a slow `git worktree add` under load avg 8–12;
the add's `git reset --hard` child ran ~12 min). A mid-checkout
`git status` read showed mass staged deletions — a mid-checkout index
artifact, NOT a clobber: post-registration `git status` is clean
(0 files) and the tree checks out at `9d0eff29c`. Heartbeat at
registration (13:25:16Z); the immediate post-registration heartbeat
failed once on the registry lock ("held > 120s") and a manual
600s-timeout beat landed at ~14:02Z; hbloop re-established (setsid,
10-min ticks, beats 13:40, 14:02 landed).

## Prereg summary

`evidence/2026-11-28/journey-landing-r297-prereg.md`. Seeds **1422–1431**
(fresh band; the "1422" hits in earlier preregs are false positives —
backlog item 1422, 5-digit ranges 51411–51422, a commit hash, a line
number; no prereg names the band 1422–1431; landing bands used:
1362–1371, 1372–1381, 1382–1391, 1392–1401, 1402–1411, 1412–1421).
DAYS=28, policy competent verbatim, driver
`scripts/journey-landing-r297-20261128.js` (r291 driver verbatim except
header/seeds/OUTDIR, plus the WALK_ACCEPT probe block — driver-only,
zero src/js).

**Questions:** (1) Q1 GO re-check on a fresh band with the current
master; (2) WALK-ACCEPT PROBE — accept the walk once per seed on seeds
1422–1423 (extended in-run to all 10 probe seeds) and record the
outcome; (3) mantle-latency watch (bar ≤ 2); (4) scholar-death watch
(bar ≤ 2); (5) strict favor-orphan rate (r291: 1/27, 4%) and
lure-accept watch; sickness-naming watch.

**Pilot:** seeds 1422–1424, exit 0. System contact d8 on all three;
all alive at d28. Pilot gate passes; full panel ran.

## Panel

Driver exit 0, all 10 seeds, 148 files in
`hidden_files/evidence/2026-11-28/landing-r297-after/`. Analyzers
`evidence/2026-11-28/journey-landing-r297-analyzers.sh`, 15/15 exit 0,
1691 lines. Log:
`hidden_files/evidence/2026-11-28/journey-landing-r297-analyzers.log`.

| seed | spawn | systemDay | over | villager deaths | pantry/person d28 |
|---|---|---|---|---|---|
| 1422 | Ingrid | 8 | no | 2 | 3,759 |
| 1423 | James | 8 | no | 2 | 993 |
| 1424 | Rocco | 8 | no | 2 | 5,366 |
| 1425 | Aaron | 8 | no | 2 | 1,145 |
| 1426 | Darnell | 8 | no | 0 | 4,666 |
| 1427 | Susan | 8 | no | 3 | 1,068 |
| 1428 | Declan | 8 | no | 2 | 7,190 |
| 1429 | Vera | 8 | no | 0 | 5,411 |
| 1430 | Ingrid | 8 | no | 1 | 1,133 |
| 1431 | Betty | 8 | no | 1 | 4,004 |

10/10 villages alive at d28. Scholar deaths 1 (1427, Susan d28 "the
wild" — mantle passed same-day to Oliver, latency 0). Villager deaths
14 total: monster 5, ambush 3, Choir Toad 2, sickness 1, experiment 1,
the wild 1, wound 1. All grief-registered (fallenAudit dupes 0).
Contests: fired 18, ended 17, open at horizon 1 (1423 cookfight, fired
d28, still in progress, not a defect). Monster kills 387 (r291: 386).
Fights: 12 total; stuckFights 0, pocketFights 0, sealed regions 0.

**M-PR1 (primary): 0 terminated-but-open ledger entries on the band
(bar 0).** Checker `mpr1-check-r291.py` run WITH the corpus dir:
TOTAL open=1 (1423 cookfight, fired d28, participants None),
M-PR1-fail=0.

**M-PR2 (re-scoped): 0 nulls (bar 0).** Literal scan also finds 0
autopsies with context LEDGER and null contestOutcome — clean under
both readings, second band judged under the re-scoped metric.

## Q1 adjudication — GO

- **M1 ALIVE-D14: PASS** — 10/10 alive at d14 (and at d28).
- **M2 SYSTEM CONTACT: PASS** — 10/10 by d8.
- **M3 FIGHT-LOG: PASS** — all 12 fights carry named monsters and
  triggers (pending-face or monsterArg); 0 unknown; stuckFights 0.
- **Zero-DMG refused-turns: PASS (BINDS)** — refusedTurns 0 in the
  one zero-DMG fight (1424 d27, others-killed: scholar struck twice
  for 0 damage while 3 allies killed a wave-3 Focus Group; scholar
  took 10, fight routed). refusedTurnsAllFights=0.
- **Practice: PASS** — 10/10 seeds moved (45 cells d1→d14, 85
  d1→d28, attributed 85, skill0→pos 70, 2610 reps).
- **Pocket: PASS (BINDS)** — 0 pocket fights, 0 sealed regions.
- **D1: PASS** — 0 garbled-label renders. D2: 0. D3: 0.
- **HEED: legacy 0; HEED-V: PASS (BINDS)** — 0. WARNED-BUT-UNRESOLVED 0.
  One warn_you sitting this band (1429-d15 David, resolves "heeded" —
  see People check).
- **M-PR1 commit-offer: PASS — 0/33 = 0% ≤ 15%.** R107: sittings=36,
  offered=31, picked=31, promised=22, statedAfterPick=9,
  neverOffered=3, settled=2. Established = 36 − 3 unestablished =
  33; the 3 neverOffered ARE the 3 unestablished sittings, so the
  residual among established sittings is 0. (The people check reads
  the same sittings as strict orphans 2/36 — see Q4; both readings
  agree the functional orphan rate is 0.)
- **Bridges: PASS** — 0 repeats in every pool. Topics with no ask
  pick in corpus: grief, cheer, secret (same shape as r291).
- **R66 HUNGRY: NOT-HUNGRY** — starvationDeaths=0, slideSeeds=0,
  bandSeeds=6, noSlideSeeds=4. HORIZON PANTRY hungry=4 PATTERN
  (1423: 993, 1425: 1145, 1427: 1068, 1430: 1133 per person) — the
  thin-pantry pattern recurs (r291: 3/10), a lever-work candidate,
  carried.
- **Scholar deaths: PASS (bar ≤2)** — 1 this band (r291: 2; r289: 2;
  r284: 5; r158: 1).
- **Mantle latency: PASS (bar ≤2)** — latencies [0]; one succession,
  same-day.
- **Other watches:** CONTEST LEDGER GO, OUTING GO (39 favors, 9 kept,
  3 broken, 27 open; CHAIN-COMPLETES-FAR), R68 PARTY GO (offered 8,
  picks 8, spoken 8, dry 0 — **accepted 4, the first band with party
  accepts**; r291: 0), NOD-LOOP 0, silentTurns / dry lines 0,
  HUNTPRACTICE kills 387 (H0-ESTABLISHED), R67 CASE LABELING-GO
  (17/17), R85 RESCUE GO, R88 EAT/DOORSTEP GO, WD PROBE GATE-A/B GO.

Q1 is GO because the binding metrics (M-PR1, M-PR2 re-scoped, M1,
M2, M3, zero-DMG, pocket, HEED-V, commit-offer) all pass.

## WALK-ACCEPT PROBE — answered (the run's headline)

The probe accepted the walk once per seed on all 10 seeds
(prereg: 1422–1423; extended in-run to 1424–1431 for replication —
same question, separate OUTDIR `landing-r297-walkprobe`, no main-panel
contamination). Offers 19 (per-sitting), accepts 8 (one per seed where
offered; 1423/1424 had no offers). Outcomes:

- **Gift (3):** Lucas 1422-d4 (+4 wood, +4 fiber); Zoltan 1425-d8
  (buried cache, **+1684 kcal**); Meera 1431-d9 (a tool + a forage
  plan for tomorrow).
- **Quiet vignette (3):** Ella 1426-d5, Thiago 1427-d4, Easton
  1428-d8 — "It's quiet at the tree line/cache spot. X doesn't say
  much. Sometimes that's the whole point." (verbatim template, name
  swapped) — then normal conversation.
- **Deferral (1):** Nino 1429-d8 — sick, starts to stand, sinks back
  down: "Maybe not today. The fire's got me. Tomorrow, when it lets
  me go — same walk?" Correctly refused in-fiction.
- **Ominous vignette (1):** Casey 1430-d8 — torn-up hollow, "You
  leave together, faster than you came," then back to conversation
  and a beast-naming thread.

**Verdict: the walk is NEITHER a real outing NOR a betrayal ambush.**
It is a one-line vignette or instant gift inside the conversation:
no travel, no fight, no time cost, no ambush in 8 accepts. The
`betrayal:` keying is a misnomer — nothing is betrayed; the NPC gives
you resources or a quiet moment. A competent player who reads the
menu declines every time and never sees these scenes — the content is
gated behind a label that says "don't do this." The design question
for Steve stands, now with an answer in hand: is the walk meant to
be a real outing (then it needs to actually walk somewhere) or an
innocent mini-scene (then it should not be keyed betrayal)?

## Watches (not fails)

- **Away-guard up: 9 of 31 spoken favors (29%) end in the away-guard
  refusal (r291: 5).** All honest, all name the remedy ("find me when
  I'm back"). Seed 1422 alone is 3/6. The remedy IS exercised
  elsewhere (re-asks succeed: Henry 1423-d11, Oliver 1427-d26), but
  no sitting shows a player returning to a *guard-refused* NPC and
  completing that favor — the guard's promise is still unproven in
  play. And 1422's day-2 refuser (Esteban) dies the next day, so his
  "find me when I'm back" is permanently unkeepable. Watch, carried.
- **Deaths: 14 (r291: 16; r289: 7).** Causes spread, all grieved, no
  starvation. New cause class this band: **"experiment"** — Ruth
  1425-d25 died of an experiment (flesh-tasting protocol, presumably:
  she was sick d24 "achy and wrung out", died d25; the autopsy
  carries no deathLines and the system file narrates no experiment).
  An experiment death with no narrated cause is a thin spot — the
  census cannot say what was tested or why it killed her. Watch.
- **Sickness naming:** only 1 sickness death this band (Liam 1424-d18)
  and it is still cause-only "sickness" with no disease named. The
  r291 watch persists, untestable at n=1.
- **"Just... talk" opener fires identically in 10 sittings** across
  wants — the opener no longer signals what the NPC wants. And the
  Columbus origin-mirror lines repeat verbatim across 3+ seeds (NPCs
  independently claiming the player's stated origin in identical
  words). Voice-duplication watches, carried to a conversation build
  arm — see People check §3.
- **1424-d27 zero-DMG fight:** the scholar struck twice for 0 damage
  against a wave-3 Focus Group while allies did 314. Not a refusal
  (refusedTurns 0), but a scholar landing nothing while the party
  carries the fight is worth one line in the combat-play watch.

## Q4 — people check: WATCH

Delegated full-transcript read (worker report on file:
`hidden_files/evidence/2026-11-28/journey-landing-r297-peoplecheck.md`):
1422 and 1424 read in full (21 sittings); all 36 ask_favor sittings;
the warn_you sitting; all lure sittings; 3 of the 8 walk-accept
sittings read in full; grief cross-checked against the census.
129 transcript files (+130 walkprobe files).

Wants are stated, options engage or deflect them, endings resolve,
plant, or owe. Promises pay off (22 favors promised; sickness favors
5/5 promised — the most consistent promise in the band). The dead are
named and mourned by name the day after (Lucas on Esteban d4, Henry
d5; Juliana on Chloe d8; Maria on Mia d14; Thabo and Meera on
Amanuel d8/d9). No dead villager speaks; no fabricated shared history
(no filler loops (LOOP=0, HEED loops 0). The warn_you sitting
(1429-d15 David) is strong: "Last night I laid awake listening.
Every sound was you not coming back."

**Strict favor-orphan: 2/36 (5.6%)** — both NPC-withdrawn favors
("Never mind the food I needed — we got it handled"), so the
functional orphan rate is **0/36**. The analyzer reads the same two
sittings as settled (settled=2, excluded from neverOffered), hence
residual 0/33. The two readings agree: nothing is stranded. **The
label was the defect: both sittings logged `resolution=unresolved`
while the NPC said the need is handled — fixed this run (see Fixes).**
Player declined a favor by choice 0 times. No sitting ever picked
`[dlg:details]` or `[dlg:favor_requirements]` — those branches have
zero coverage this band.

**Best sitting:** 1431-d8 Thabo mourning Amanuel (depth 7, four
distinct grief beats: "Amanuel is gone and the world just...
continues. That's the part I can't stand." → "I'm picking up
Amanuel's share of the work. Someone should, and it might as well
be me."). Runner-up: 1422-d4 Lucas on Esteban.

**Worst sitting:** 1424-d9 Ruby — "Just... talk. Like people used
to." then "That's... pretty much all of it, honestly." One turn,
engine-flagged DEPTH FIZZLE, resolution unestablished.

**Watches:** (1) away-guard 9× (see Watches); (2) wry closing down
to 1× verbatim plus a truncated "Well. That was conversation."
variant that reads like a typo; (3) pods script verbatim GONE (0× —
Harper's version is now personalized around sister Betty); (4)
"Just... talk" 10×; the "hauling water and laugh at nothing" line
3× verbatim; Columbus mirror lines verbatim in 3+ seeds; two
mourning-thread lines shared verbatim across deaths (name swapped);
case line "ambush of Sigrun" 15×; (5) 4 want-mismatch sittings
(1426-d9, 1428-d14, 1431-d6, 1428-d12) where the labeled want never
surfaces; (6) ambush dead get procedure, monster dead get mourning —
no sitting grieves an ambush victim the way Lucas/Thabo grieve
Esteban/Amanuel; (7) Dieter (1427-d18) is never mentioned again in
8 days of transcripts except in beast-naming tallies; (8) long
sittings (20–26 turns) drift into menu paging mid-way, rescued only
by the wind-down beat.

Per-seed verdicts: 1422 PASS (with a watch), 1424 PASS, others
classified via the ask_favor census (see peoplecheck.md §1).

## Census in plain words

Ten villages, all ten alive at day 28 — a steadier month than last
band's: fourteen dead (sixteen last band), one scholar lost on the
last day and replaced the same day, no village starved though four
end the month with thin pantries (under 1,200 kcal per person).
They talk, grieve, and keep promises: 18 contests fired and all but
the one that started on the last day closed; every death carries its
cause and its grief; when a scholar dies somebody picks up the mantle
the same day. For the first time, villagers accepted party
invitations (4 of 8 offered). The month's news is the walk: villagers
keep saying "Walk with me?" and the game offers a yes — and this run
finally took it, eight times. The walk is not a trap and not a trip:
it is a quiet minute or a small gift, over before it begins. And a
small honesty fix landed: when a villager withdraws a favor because
it is already handled, the record now says so instead of calling it
unresolved.

## Reachable / fun / winnable

- **Reachable: YES.** The landing leg plays end to end on all 10 seeds;
  System contact by d8 everywhere; contests fire from d14 and close.
- **Fun: HOLDS, with the walk answered.** People talk well (Thabo's
  mourning thread for Amanuel is the run's best sitting; the succession
  seam names the dead); the visible crack is now the away-guard
  eating nearly a third of spoken favors, and the walk's betrayal
  label hiding innocent content from every competent player.
- **Winnable: not judged on this leg** (landing horizon d28; the win
  chain is a later-leg question).

## Fixes (this run's blanks)

- **Walk-accept probe — ANSWERED, no code change.** The blank is
  closed as a question (see probe section above); what remains is the
  Steve design call (real outing vs innocent mini-scene) and, if the
  latter, a re-keying of `betrayal:accept` — owed to a conversation
  build arm, not this run.
- **Withdrawn-favor resolution — FIXED in src/js.** A favor the NPC
  withdraws as handled ("we got it handled") resolved 'unresolved'
  because `ask_favor.defaultResolution` only named 'stated' at stage
  ≥ 2 and the blind default called anything below stage 2
  'unresolved'. `src/js/convo-wants.js` (+8 lines): when the want's
  favor is in a settled state (moot/thanked/acknowledged/fulfilled)
  at close time, the resolution is 'handled'. Proof test
  `scripts/test-landing-r297-withdrawn-favor-resolution-20261128.js`
  (9/9): red→green verified (FAIL 2 without the fix, PASS 0 with
  it); guards: a live unengaged ask still resolves 'unresolved', a
  stage-2 heard ask still resolves 'stated'. Wild verification: the
  two panel seeds re-run (1422, 1428) produce transcripts
  byte-identical except the resolution line (`unresolved` →
  `handled`). No metric moves (R107 counts offers, not resolutions).

## Metric review (standing)

- M-PR1 holds as written (0 fails this run). The one open entry
  (1423 cookfight) fired d28 and is legitimately in progress; the
  death-join rule correctly excludes it.
- M-PR2 holds under both readings (0 literal nulls, 0 re-scoped
  fails) — second band judged under the r289 re-scoping.
- Mantle-latency watch (≤2): latencies [0]. Holds.
- Scholar-death watch (≤2/band): 1 this band (both 1420 on r291 was
  2). Bands read 1, 5, 2, 2, 1 — band variation. The watch stays as
  written.
- Commit-offer accounting confirmed again: established = sittings −
  unestablished; settled excluded per the R122 rule. 0/33 this run;
  the withdrawn pair is now labeled 'handled' by the fix, so a
  future count can treat them as settled-by-label too. The residual
  route stays closed.
- **Orphaned-invite counting — RECONCILED.** The analyzer residual
  (0/33) and the people check's strict count (2/36) count different
  things: the analyzer excludes settled sittings from neverOffered,
  the people check counts withdrawn-as-spoken. Both agree the
  functional rate is 0. Going forward the carried number stays the
  analyzer residual, with the strict count reported alongside when a
  people check runs.
- **New resolution value 'handled'.** The deepening-leg analyzers
  classify resolutions as landed (promised/stated) or surfaced-only
  (deflected/unresolved); 'handled' falls in neither bucket, which
  is honest (a handled favor is neither). No analyzer change needed;
  if a future analyzer keys on the full resolution set, add 'handled'
  as a closed outcome.
- The staged contest-heavy probe (r284 metric-review proposal) is
  still owed if a live refusal/arena-loss terminal read is wanted;
  it needs its own prereg as a dedicated driver arm. The walk-accept
  probe is now DONE and leaves the owed-probe queue.

## Telemetry

`node scripts/telemetry-check.js --baseline
hidden_files/telemetry-baselines/landing-split.json --current
'.../landing-r297-after/journey-landing-r62-census-*.json' --metrics
systemDay,villagerDeaths,monsterKills,folTelemetry.fires,starvAutopsies`:
**quiet (10 files, 5 metrics, no large deviations).** Baseline NOT
rolled (no LOUD line to investigate). (r291 was LOUD on villagerDeaths
10→16; this band reads 14, inside tolerance.)

## Gate

First run (pre-fix, worktree):
`node scripts/check.js --quick --cacheDirectory=/tmp/jest-cache-playtest-r297`:
**339 passed, 5 failed in 860s** (GATE_EXIT 1). Log:
`hidden_files/evidence/2026-11-28/journey-landing-r297-gate.log`.
The 5 are exactly r291's standing 5: 2× 120s timeouts (living-garden
+ one-person-army deed attainment) + stale neutrality-proof failure
in test-measurement-proof-update + test-measurement-workflow + stale
phone receipt in test-phone-frame-proof. The 3 r291 load flakes
(occupation-panels, trust-observer-neutrality, capable-bot-20261014)
PASSED in this run (339 vs 336 passed). **Adjudication: 5 standing
pre-existing, 0 attributable to r297.**

Second run (post-fix, worktree):
`node scripts/check.js --quick --cacheDirectory=/tmp/jest-cache-playtest-r297b`:
**334 passed, 10 failed in 1581s** (GATE2_EXIT 1). Log:
`hidden_files/evidence/2026-11-28/journey-landing-r297-gate-after-fix.log`.
The 10 = the same standing 5 (living-garden + one-person-army deed
timeouts, measurement-proof-update + measurement-workflow stale
neutrality proof, phone-frame-proof stale receipt) + 5 more:
measurement-cache-flags (91s, neutral-panel completion), occupation-
panels, solo-campaign-endings, time-save-crashes, trust-observer-
neutrality (all four 120s timeouts). **All five are gate-load
artifacts, proven passing standalone with the fix in place:**
measurement-cache-flags 4/4, occupation-panels 25/25, solo-campaign-
endings 15/15, time-save-crashes 5/5 recovery processes,
trust-observer-neutrality 6/6 — each exit 0. (One false alarm during
the re-run: passing `--cacheDirectory` to the plain-node
test-time-save-crashes made it read the flag as a crash phase and
throw "Crash phase was never reached" — an invocation error, not a
test failure; the clean run without the flag passes 5/5.)
**Adjudication: 5 standing pre-existing + 5 proven load flakes, 0
attributable to the fix.** No conversation test failed in either gate.

## Closeout record (filled as the closeout proceeds)

- Run note written: evidence/2026-11-28/journey-landing-r297.md (this file).
- Telemetry check: quiet, baseline NOT rolled (see above).
- Gate: pre-fix 339/5 standing; post-fix 334/10 = 5 standing + 5
  proven load flakes, 0 attributable to the fix.
- Commit: `5e3bf6ff` (journey-landing branch) — driver, prereg,
  analyzers, run note, `src/js/convo-wants.js` fix, proof test.
  Post-commit index clobber struck (5 files staged-deleted, convo-
  wants.js MM) — repaired via `git ls-tree -r HEAD | git
  update-index --add --index-info`; status + diff HEAD clean after.
- Merge: `git merge --ff-only journey-landing` into master [PENDING]
- Rotation: 0→1 [PENDING]. Release / reap / lock delete: [PENDING]
