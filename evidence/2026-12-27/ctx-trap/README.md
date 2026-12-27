# The ctx trap: which observers read an empty ctx, and which numbers not to trust (w10, 2026-12-27)

`scripts/sim-harness.js` `runDays` makes its own ctx and does not use
`opts.ctx`. A script that passes its own ctx in, or hands it to the policy's
setup before `runDays`, and reads the bot's counters from it afterwards,
reads an empty object. The harness is unchanged (the lead's call). Observers
read the harness ctx through `lib.tapCtx(policy)` (scripts/godpath/lib.js,
proved by scripts/godpath/test-press-counts.js).

## How the list was made

1. Every tracked `.js` under scripts/ and evidence/ that calls `runDays(`.
2. Of those, the ones that declare their own object and either pass it to
   `runDays` or hand it to a policy's `setup` (68 under scripts/, 14 under
   evidence/).
3. Each was read by hand. Most read nothing from that object after the run,
   or read a ctx they captured from a hook (`runCtx = c`), or call the
   policy's hooks directly with it (no runDays involved). Those are not
   affected and are not listed.

A static search, so a script that reads the ctx in a way the search missed
can still be wrong. Unknowns stay unknown.

## Numbers that were empty, and therefore wrong

| Script | What it reported | Where it was used | Status |
|---|---|---|---|
| scripts/evening-deeds-census.js | per-run `pl` (all play-loop counters) always `{}`; the report's `table` row (`askSeen`, `rowSeen`, `seats`) always 0 | evidence/2026-12-17/evening-deeds/summary.json.gz, arms muster, nerve and final: every `table` value is 0. The README's Table numbers (asks, Tables played and won) come from the census's own samples, not from `pl`, and stand | **fixed** (tapCtx) |
| evidence/2026-12-27/vile-need/vnobs.js | `botCounts` (ctx.vileNeed, plSkill_*) empty | that panel; already noted in its README; the press counts came from vnobs's own wrap and stand | not edited (the README records the observer's sha256) |
| evidence/2026-12-26/seat-read/ssobs.js | `counts` (capable's capWaitVetGuard, capPriceWaits, capFullSeatHolds, capGreedyWaits, capSeatTaken, capBarChangedDoor) empty in every run | that panel's summary.json.gz; its README already says the field is empty and reads the guard from the trace | not edited |
| evidence/2026-12-26/sit-seen/ssobs.js | the same `counts`, empty | that panel's summary.json.gz; the README does not cite them | not edited |
| evidence/2026-12-27/seek-one-party/sopobs.js | the same `counts`, empty | that panel's summary.json.gz; the README does not cite them | not edited |
| evidence/2026-12-27/w5seek-first/w5obs.js | the same `counts`, empty (its `w5` counters are read from game state and stand) | that panel's summary.json.gz; the README does not cite them | not edited |
| scripts/test-succombat-20261014.js (green list) | RED check "no sc* counters written" read the setup ctx: it could not fail | passed vacuously while the arm lived; the test now SKIPs (policies/succombat.js deleted at pilot) | not edited: it cannot run |
| scripts/test-mantlebeat-20261014.js | RED check "ctx counters clean": the same | the same; it now fails to load (policies/mantlebeat.js deleted) | not edited: it cannot run |
| scripts/test-raidwall-20261019.js, test-scholarraid-20261019.js | the smoke line's holdDays and refusals always 0 (printed, never asserted) | console only; both now SKIP (their policies deleted) | not edited: they cannot run |

The two vacuous RED checks are read against today's harness. Whether the
2026-10-14 harness also ignored `opts.ctx` was not checked; they never passed
a ctx to it, and the setup ctx they read was never the policy's run ctx.

The evidence observers are left as they were: each panel's README names its
observer, some by sha256, and the panels reproduce as recorded. New panels
must use `lib.tapCtx`; SIMULATING.md (Pitfalls) says so.

## Passed a ctx in but never read it (numbers unaffected)

scripts/haven-fights-probe.js, scripts/godpath/test-join-log.js,
scripts/goals-probe.js (it knows: its arm reaches the policy by the hook's
ctx), scripts/taste-probe.js, scripts/sense-wave4hunt-r2/r3-20261021.js, and
under evidence/: 2026-12-15/paths-audit/probe.js, 2026-12-16/food/feed-lines/run1.js,
2026-12-16/playloop-goals/deeds-probe.js, 2026-12-21/haven-fire/tools/fireprobe.js,
2026-12-22/dry-shot/tools/dryprobe.js, 2026-12-23/phone-final/midrun.js,
2026-12-25/garden-sow-16/tools/gsprobe2.js, 2026-12-26/garden-sow-join/tools/gsprobe4.js,
2026-12-26/lesser-standin/tblobs.js. These were left as they are.

## Chunked runs reset bot memory

These observers call `runDays` in 10-day chunks: lesser-standin/tblobs.js,
seat-read and sit-seen ssobs.js, seek-one-party/sopobs.js, vile-need/vnobs.js,
w5seek-first/w5obs.js, and ability-fired-panel/afobs.js (merge 248). Every
call makes a fresh ctx and runs the policy's setup again, so bot memory kept
in ctx resets every 10 days. Both arms of each panel ran the same way, so
the comparisons hold, but the bots are not the bots as one `runDays` call
plays them. Nothing beyond ctx and setup was traced.

## The census fix is observer-neutral

`node scripts/evening-deeds-census.js one 9117 30 asis`, before (HEAD) and
after the fix, in separate processes: every output field except `pl` is
byte-identical (sorted JSON); `pl` went from `{}` to 149 counters
(e.g. plJourneys 29, plAskAnswered 19, plSkill 20).
