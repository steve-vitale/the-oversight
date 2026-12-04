# Journey crisis r298 — PREREGISTRATION (Lane B, leg 6) — frozen at worktree registration

**Status: FROZEN — frozen before play, at worktree registration.**

**Run:** `playtest-loop2-20261128T1400Z`, scheduled 08:00 CST Sat 2026-11-28 / 14:00Z.
**Base:** master `84184341b` (journey-social r297 run note + gate).
**Rotation-b:** read 6 (crisis) at run start; this run writes 7.
**Number:** r298 — no r298 run note exists in evidence/ or memory (grep-verified
at run start; the shared counter's latest is r297, Lane B social life, on master).

## Pre-flight (at run start)

- Main tree clean (`git status --short` empty). Disk 55%.
  `git pull --ff-only`: already up to date.
- `worktree-reap.sh`: SKIPPED by the reaper itself — "registry lock held by
  another reaper run (consecutive skips: 1)". A sibling reaper was running;
  no cleanup this run. Worktree count 16 incl. main; registry active 14/16.
- **Registration incident (recovery, recorded):** `worktree-register.sh
  journey2-crisis` hit the 120s `timeout` while blocked on the registry
  flock (sibling reaper held it); the tree existed at the end of that call
  but was gone by the next — the reaper removed the clean, unregistered
  tree in between (the 2026-11-23 reaper-race lesson). Recovered per the
  local_worktree_isolation skill: the script's python block run directly
  under `flock -w 300` (reap skipped, cap has room at 14/16), with a
  watcher that dirties the tree the instant it appears (reaper shield,
  removed after the registry write). `REG_PY_EXIT:0`, tree at master
  `84184341b`, registry entry `journey2-crisis | active |
  2026-11-28T14:14:33Z | playtest-loop2-20261128T1400Z`. Heartbeat loop
  `journey2-crisis-hbloop-r298.sh` running (setsid nohup, 10-min beats).
- Canon read: `git log d6678e929..84184341b` on CANON.md, DISEASES.md,
  MONSTER-WAVES.md, CONTESTS.md, CONVERSATIONS.md, MEASUREMENT.md,
  DIRECTIVES.md is ONE commit — `b4a6bba90` (sim-samelabel-b, 2026-11-27):
  canon note "one fight, two death labels" (MONSTER-WAVES.md §"Death causes
  in wild fights"). The scholar's label is PLACE ('the wild',
  tbFightDeathCause) and companions' is MANNER ('combat', tbDamage); both
  true. Census rule (applies to this leg's census): join same-fight deaths
  by day + fight, never by cause string alone. Pinned by
  `scripts/test-samelabel-b-20261127.js`. No other canon change since r287;
  r278's canon read otherwise stands.

## Leg question (binding)

r287 landed L1/L2 and the named stall days went clean, but the run was
NO-GO on two frozen bars: FIGHT-STALL 1 (14603 d83, 10 failed calls, NEW
mechanism C) and C3b TRUE 4 (the same deterministic Alba pair as r278,
14600 d32/d33). This run builds r287's named next levers for both
residuals and re-panels before/after on identical seeds plus a fresh band:

1. **MECHANISM C — repositioning monster defeats the no-repeat-geometry
   gate (14603 d83).** Two fights in one day (buffering, then redactor).
   Player (4,6), moveLeft 3, redactor (2,3) hp 227; edge paths west 4 /
   east 4 / south 2 — edge-REACHABLE, not a sealed pocket. The close's
   `findPath` returns null (unpathable ground, 3 squares out, weapon
   range 1) — "Too far — 3 squares left." ×6. The flee's pushThrough
   fails ×5. The buffering monster REWINDS ("It stutters backward —
   three seconds ago it was THERE." ×3), changing its tile — and L2's
   gate only waits when the geometry is IDENTICAL to the last failed
   flee. Every rewind re-arms the close probe: one more failed call,
   one more flee, then the wait re-engages. Ten failed calls across the
   day, six of them silent (only 4 "No path there." lines reach the
   player). The fight DOES progress through the ally (Karen hits
   buffering 7× ~180 damage) and dissolves at the day boundary.
   **Lever L3 (oracleV2.js, policy-side, no src/js change):** the wait
   triggers on repeated failed closes within one fight-day regardless
   of geometry change once a flee has already failed for that
   fight-day key. `flee()` records `ctx._fleeFailedKey` (+ counter
   `fledFailed`) whenever an attempt ends with the fight still live;
   the close path, at `_closeStuck >= 3`, waits (`waited_close_L3`)
   instead of re-fleeing when `_fleeFailedKey === _closeStuckKey`.
   The first flee at a key is never gated — only repeats after a
   failed one. The wait must show as a strike/flee/dissolve resolution
   in stuckTrace + sayLines (metric review item 1), never as a quieter
   stall.
2. **C3b FIX 4 coverage gap (src/js change — conversation.js +
   convo-wants.js, own proof tests + gate).** The r287 adjudication
   read the Alba pair in full and named three gaps:
   - (a) **Mid-sitting dlg:cant settle lines aren't convoCloseLine.**
     The `dlg:cant` deflect pool in convo-wants.js serves "No — that
     one's settled. I just like saying it out loud." / "They file it
     away — settled, and counted." when the favor is BROKEN and the
     need is already resolved by someone else ("It's handled now, not
     by you") — `convoFavorNeedLive` is false, so the r240 guard's
     settled pool fires. Handled-without-you is not settled-between-us:
     the promise died unfulfilled. **Fix:** a `broken` favor never
     serves the settled deflect pool — it falls through to the unpaid
     pool ("Debts unpaid just sit there." / "They file it away —
     unpaid, and counted."), which agrees with the recap ("Still on
     that debt."). Fulfilled / thanked / moot keep the settled pool;
     acknowledged keeps the live-need check.
     **AMENDMENT (proof-test staging, same run):** the engine flips
     broken->'acknowledged' when the repay opener speaks
     (favorSettleOnSurfaced), so by dlg:cant time a surfaced broken
     favor READS 'acknowledged' — the debt stands, merely named aloud.
     The exclusion therefore covers 'acknowledged' too, and the r240
     live-need branch is superseded (both states fall through to the
     unpaid pool whether or not the need is live). The settled pool
     serves fulfilled / thanked / moot only. The r176 test's case (4)
     (broken -> settled pool) is updated in the same commit with the
     Alba evidence cited — a design change on purpose, per the repo
     rule.
   - (b) **The closing line carries the label 'what's been happening',
     not 'that debt'.** d33's closer (convoCloseLine) says "Good —
     what's been happening, settled" while the recap in the SAME
     sitting says "still on that debt" twice. The favor-state gate in
     convoCloseLine only runs when `lc.tid === 'want'`; here the
     closed thread is `lately` (label "what's been happening") while
     the sitting's want IS the repay want (c.want.favor =
     forage_help, broken). **Fix:** hoist the sitting-favor anchor
     out of the `want`-only branch — when the sitting's want carries
     a favor that is not fulfilled/thanked, no "settled" closer is
     spoken in this sitting, whatever the closed thread's tid. The
     r201 anchor is preserved: the gate keys on the SITTING's want
     favor (c.want.favor), not on any pending ledger favor, so a
     sitting whose want is a link proposal while a favor pends still
     closes its own thread.
   - (c) **The recap reads the thread label, not the favor state.**
     `convoRecapLine` says "Still on ${labelOf(last.thread)}." — the
     label alone. In d32/d33 that happens to be right (broken favor,
     still owed), but after a real settlement the same recap would
     still claim "still on that debt". **Fix:** when the recap's last
     thread is the sitting's favor want (thread `want` + c.want.favor
     present), the line is chosen by favor state — settled
     (fulfilled/thanked) reads settled, broken/open reads still-owed.
     The reframe/cap machinery is untouched; only the base line's
     content becomes state-aware.

## Instruments built this run

- **Driver** `scripts/journey-crisis-r298-delayed-20261128.js` (r287
  driver verbatim except: header, EVID 2026-11-28, ORIGINS keys extended
  to 14611–14613, transcript prefix r298, mergePolicyCtx key list
  extended with `fledFailed` / `waited_close_L3`).
- **Analyzer** `scripts/analyze-crisis-r298-delayed-20261128.js`
  (r287 analyzer verbatim except: header, EVID 2026-11-28, file regex
  r298, ORACLE-CTX print extended with `fledFailed` /
  `waited_close_L3`).
- **Panel script** `scripts/journey-crisis-r298-panel-20261128.sh`:
  pilot seeds 14599, 14600, 14601, 14603 into
  `hidden_files/evidence/2026-11-28/` (stdout captured straight to
  `journey-crisis-r298-delayed-seed<SEED>.json`, per the r264 method
  note), analyzer on that dir; then after-panel seeds 14599–14604 +
  fresh-band seeds 14611–14613. Never pipe the analyzer through head
  (r264 method note).
- **Proof tests** `scripts/test-journey-crisis-r298-fight-L3-20261128.js`
  (L3: geometry-change-tolerant wait) +
  `scripts/test-journey-crisis-r298-c3b-fix4-20261128.js` (C3b a/b/c —
  staged Alba shapes through the real paths).

## Pre-registered metrics (binding, §14)

- **FIGHT-STALL-FIGHT**: fight-source stall-days (≥10 failed
  `tbPlayerMove` in a day, R264 split — the stricter instrument per
  r278 metric review item 8; R262 line-count kept as cross-check),
  bar 0 — judged separately on the pilot (14599, 14600, 14601, 14603),
  the after-panel (same seeds 14599–14604; r287 AFTER is the BEFORE)
  and the fresh band (14611–14613; no BEFORE).
- **FIGHT-STALL-TRAVEL**: travel-source stall-days, bar 0 (r287: 0).
- **DOWNEDTWICE**: 0 duplicate "goes down" groups (r287: GO, 0).
- **C3b-TRANSCRIPT**: 0 false settlements — the bar judges the run;
  the fix is this run's lever (not report-only this time). Adjudicate
  TRUE hits in the run note with pantryPer: a hit is a FALSE
  SETTLEMENT only if the favor it names was broken with its need
  still live OR broken-and-handled-without-you (the Alba shape).
- **DRY**: 0 dry lines (carried; r287 GO). **WRAP**: 0 unmarked endings
  (carried; r287 GO). **M12**: 0 same-reason circle repeats (carried;
  r287 GO).
- **ORACLE-CTX secondary**: stall-days + `fledBlocked_*` +
  `waited_edge` / `waited_close` + NEW `fledFailed` /
  `waited_close_L3` — an L3 wait must show as a strike/flee/dissolve
  resolution in stuckTrace + sayLines, never as a quieter stall
  (metric review item 1). The d83 day must read 0 failed calls, or
  name the mechanism that still burns them.
- **People check**: all transcripts read in full; fabricHits 0.
- Interesting iff: the pilot clears the named days (14603 d83, 14600
  d32/d33), OR any residual stall day names a new fixable mechanism,
  OR any new fixable defect in the crisis band.

## Policy (frozen)

- Pilot: seeds 14599, 14600, 14601, 14603 on FIXED code, DAYCAP=150,
  death-aware stop (+10d tail). Expand to the full after-panel + fresh
  band only if the pilot clears the named days (14603 d83, 14600 d32/d33).
- After-panel: seeds 14599–14604 (same-seed before/after; r287 AFTER on
  these seeds is the BEFORE — these seeds are NOT a fresh measurement,
  they are the comparison instrument) on FIXED code, DAYCAP=150,
  death-aware stop (+10d tail).
- Fresh band: seeds 14611–14613 on FIXED code, same policy.
  Freshness (local_seed_band_freshness skill): exact-token grep over ALL
  `evidence/*/journey-*-prereg.md` and `evidence/*/sim-*-prereg.md`
  finds NO reservation of 14611–14613 (exit 1); exact-token grep over
  the five Nov-1 files that mention "forbidden" bands finds no
  14611–14613 token (their forbidden bands are 73641–73648 etc.);
  exact-token grep over the r287/r278 preregs finds no 14611–14613
  token. The only 14611–14613 hits anywhere in `evidence/` are
  incidental numeric values inside October sweep data tables
  ("pk": 14611, "pantry": 14613, "rotPreserved": 14613) — never a seed
  reservation, same precedent as r287's fresh-band check. ORIGINS:
  14599 Seattle, 14600 Boston, 14601 Austin, 14602 Chicago, 14603
  Phoenix, 14604 Denver (same as r287, for the same-seed comparison);
  14611 Salt Lake City, 14612 Nashville, 14613 Tucson (new cities).
- Gating freeze stands. Perception law stands. Combat-play gate stands.
  No toughness/gear/ability tuning. No gate, threshold, price, or bar
  changed — only L3, the C3b FIX 4 coverage, and instruments.
- C3b is a src/js change (conversation.js + convo-wants.js): own proof
  tests + gate per the repo rules (check.js --quick after the change,
  full gate before merge). L3 is policy-side (oracleV2.js).

## Metric review (carried from r287 + new)

1. The bar counts failed closes, not unresolved fights (carried from
   r264 item 7) — L3 must end or disengage the fight, and the panel
   must show the fight resolving (fewer turns burned / fight over),
   not just fewer failed calls. STUCK-TRACE + ORACLE-CTX (incl. the
   new `waited_close_L3` / `fledFailed` counters) are the check.
2. C3b's "true" bucket needs the adjudication step every run — keep it.
   This run the adjudication rule widens: a TRUE hit on a BROKEN favor
   is a false settlement even when the need is resolved-without-you
   (the Alba shape) — "handled, not by you" is not "settled".
3. `fled_unreachable` retired as a fix signal (r278 item 9): it counts
   working partial-progress flees too. Judge the secondary on
   stall-days + `fledBlocked_*` + `waited*` + `fledFailed`.
4. The analyzer crashes on a partial panel dir (empty per-seed JSON)
   — the skip-empty guard proposed in r278 item 6 is still owed.
5. R262 and R264 disagree (5 lines vs 30 failed calls on 14603 d83)
   — judge FIGHT-STALL on the R264 split, keep R262 as cross-check.
   NEW: the d83 gap — 4 visible lines vs 10 failed calls — shows most
   failed calls are silent programmatic retries; a player-visible
   count would understate the stall.
6. Census corpses omit scholar deaths (r257 review, carried). NOTE:
   the 2026-11-27 canon note (b4a6bba90) now pins the census rule —
   join same-fight deaths by day + fight, never by cause alone; the
   census in this run's note follows it.
7. R58 refused-sortie book check reads a field the driver never
   populates (r262 review 8, carried).
8. MARCH-REFUSAL and TRAIL 3-PRESS have no dedicated analyzer section
   on this leg — judged by the people check only (r262 review 10).
9. Telemetry units still open: `playerFights` /
   `latelyDefenseCount` keys absent from the per-seed JSONs (r261
   review 5, carried).
10. **NEW — mechanism C is the last named stall mechanism; if L3
    clears d83 and the fresh band stays clean, the fight-stall line
    is DONE and the next crisis run's question moves on (the
    game-side mutual-stall disengage stays the long-term fix only if
    a NEW mechanism names it).** Do not re-open L1/L2.
11. **NEW — the flee's opening pushThrough return is unread**
    (r287 item 11, carried): tbBarrierExit returns true for
    "consumed the push attempt" as well as for a real exit; L3 (like
    L1) checks the fight state, not the return value. A game-side
    split (exit vs refused as distinct returns) would be cleaner;
    not this run.
12. **NEW — C3b scope check:** the (b) fix keys on the SITTING's
    want favor; if a future panel shows a closer claiming settled
    for a thread whose sitting want is NOT the favor (e.g. a link
    proposal sitting while a favor pends), that is a different
    mechanism — name it, do not widen this gate to the ledger favor.
