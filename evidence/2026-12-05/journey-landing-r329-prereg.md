# Journey landing r329 — prereg (Lane A, leg 0)

Run: playtest-loop-20261205T2243Z. Scheduled Sat 2026-12-05 16:45 CST.
Leg 0 landing, horizon DAYS=28 (days 1–14 judged, horizon d28). Base
master `ad7c66bcd` (sim-doorperson-a evidence). Rotation read `0`;
closeout writes `0→1`. Worktree `journey-landing`, branch
`journey-landing`. Lock: no prior lock; created 22:43Z. Pre-flight:
main tree clean (0 files), disk 48%, reap exit 0 (9/16 active; LOUD
uncommitted warnings are sibling trees, not touched). Registration
took ~14 min under sibling load (lane B registering concurrently);
first heartbeat skipped on registry lock, heartbeat loop running.

Canon read: docs/CANON.md, docs/CONVERSATIONS.md (head),
docs/DIRECTIVES.md. No new canon invented.

## Why this run / what changed since r323 (last landing band)
Landing-relevant landings since r323 (1482–1491, Q1 GO, NV beast-topic
fix, two-beat 16/20 up, NV double-gesture 8/8):
- r323 NV beast-topic fix (askAbout commLevel gate; tellbeast/namebeast
  gesture-narrate for commNone) — first wild landing band under it.
- r324 establishment fixes: convo-mood griefLive reads sitting grief
  marks (smiling owed-grief closer) + convo-wants suppresses
  pure-farewell want-close after winddown (double-goodbye shape).
  r323 metric review asked the next landing prereg to stop watching
  two-beat drift: this prereg extends the bar to finished-farewell
  winddowns (below), now that r324's suppression is in.
- r328 zombie-favor moot (dead partner's promised favor moots with the
  released promise) — landing horizon may show the shape; descriptive.
- Show/voice landings: prizeorder (announcement-first + sender opener,
  default ON), broadcastgrant voice, scholarprize/scholarshow diag
  (no src), stayrepeat/stayseverity (inside FLEESTAY=narrow only),
  doorperson (opt-in OFF), launchcapture (instruments only).
  No landing effect expected from the opt-in/narrow ones; grant/prize
  voice watch carried.

## Questions
1. Q1 GO re-check on a fresh band with current master: does landing
   still play end to end (alive, System contact, contests fire/close,
   no new defect class)?
2. NV BEAST-TOPIC RETEST (r323 fix): commNone villager speaking fluent
   quoted English in tellbeast/namebeast (or any staged beat) — bar 0
   fluent sittings. NV double-gesture count + denominator descriptive
   (r323: 8/8 double, 0 triple).
3. CLOSERS under r324 fixes: unambiguous double-goodbye bar 0 carried;
   finished-farewell winddown followed by a further closer bar 0
   (NEW, adopting r323 metric-review proposal; r323: 5 such inside
   two-beat 16/20); two-beat verbal total descriptive with direction
   vs 16/20; smiling/warm closer on live grief (incl. owed grief)
   bar 0 carried (r323: 0 clear + 1 borderline; r324: 1 found+fixed
   on establishment band).
4. CONFESSION carried: menu-derailed bar 0 (r323: 0, fix holds);
   outcome-derailed + clean descriptive (r323: 2/3 outcome, 1/3 clean
   forced). Bot-policy prereg still owed, not judged here.
5. Carried watches: staged-beat seizure of stage-0 want sittings
   descriptive + betrayal-case seizure bar 0; thin pantry descriptive
   (r323 hungry 2/10, R66 HUNGRY on slideSeeds 1); commit-offer
   residual ≤15% binding (r323: 7.4%); away-guard both denominators +
   remedy exercised (r323: 4/21 picks, remedy 0/4 — seventh band of 0;
   descriptive); party invite supply + accepts (r323: 8 spoken,
   5 accepts); sickness naming; "Just talk" + stale "Day one"
   (r323: 2, 0 stale); unestablished split by depth (r323: 17/130,
   5 deep); closing over-claim count (r323: 63/130); winddown-commit
   buried answers bar 0 (r323: 0); scholar deaths split resolved vs
   unresolved-at-horizon; zombie-favor shape (promised favor to a dead
   partner still 'promised' at horizon) descriptive; grant/prize voice
   reaching transcripts descriptive.

## Pre-registered metrics (binding, MEASUREMENT.md §14)
- M-PR1 (primary): TERMINATED contests left open in the ledger (open
  entry + a participant death joined to it). Bar 0. r323: 0.
- M-PR2 (re-scoped r289): every contest-death autopsy with context
  LEDGER has non-null contestOutcome, scoped to participant deaths OR
  ended contests. Bar 0 nulls. r323: 0.
- Stay-green watches (carried): System contact <= d10; 0 starvation
  deaths; villages alive at d28 unless killed by contest/monster
  (death-aware, +10d tail max); resolved scholar deaths <= 2;
  mantle latency <= 2; 0 pocket fights; zero-DMG refused-turns 0;
  commit-offer residual <= 15%; HEED-V 0; plenty-voice present;
  confession menu-derail 0; unambiguous double-goodbye 0;
  finished-farewell winddown + further closer 0; NV fluent
  staged-beat speech 0; smiling closer on live grief 0;
  betrayal-case seizure 0; winddown-commit buried answers 0.

## Seeds / policies
- Pilot: seeds 1492–1494 (3 seeds), DAYS=28, competent verbatim. If
  pilot does not play (no System contact, FATALs, early village
  death), stop and document.
- Full panel (only if pilot plays): seeds 1492–1501, competent
  verbatim, DAYS=28, FAVOR_ACCEPT default ON, WALK_ACCEPT off.
- Seed freshness: 1492–1501 is the next landing band after
  1482–1491. Checked 2026-12-05: grep of all evidence/*/*prereg*.md
  for 1492–1501 / standalone 149x–150x — hits are HP-pool numbers
  (850–1500) and a feast floor, not seed bands; no band named.
- No src/js change planned except a contingent narrow fix under
  Q2/Q3/Q4 above. Any fix follows a panel finding, proof test
  red→green staged like the encounter (average gear/party).

## People check
Read full transcripts for at least two seeds (sense-testing law):
NV sittings + beast topics (Q2), closers verbal + NV (Q3),
confession sittings split by mechanism and position (Q4), stage-0
want sittings, party invites/accepts, away-guard refusals and remedy,
"Just talk", origin-talk, grant/prize voice lines.

## Verdicts
Reachable / fun / winnable for landing, plain words.

## Metric review (filled after the run)
- (to fill)

## Tooling
Driver: scripts/journey-landing-r329-20261205.js (r323 driver verbatim
except header, default seeds 1492–1501, OUTDIR landing-r329-after;
verified by diff; WALK_ACCEPT retained, off). Analyzers:
evidence/2026-12-05/journey-landing-r329-analyzers.sh (r323 script,
r323→r329).
