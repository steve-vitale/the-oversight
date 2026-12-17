# Villagers' own roads at the evening and the fire, on a phone screen (C6)

2026-12-16, branch agent/w10. Chromium 145 via Playwright from node, phone contexts
390x844 and 390x736 (touch, mobile, deviceScaleFactor 2), service workers blocked,
the disposable no-cache server in `serve.cjs` on a free loopback port (stopped at
the end of each run). Every press is a touch tap on the actual control
(`driver.cjs`). Run: `NODE_PATH=<node_modules with playwright> node evidence/2026-12-16/roads-phone/driver.cjs proof`.

## Played

New Expedition -> Choose your story -> the first home town -> "I am ..." -> five
things grabbed -> This is me. Begin. -> Begin -> Open your eyes -> Join the others ->
the play loop's dawn (00) -> the System's first offer (the sheet over every screen)
-> Stay and tend Haven -> the evening (01) -> Go to the fire (02) -> Sleep (03).

## Prepared scene (labelled)

Day 1 has had no dawn yet, so before the day was played the script wrote the dawn
record the endDay wrap writes at every real dawn (`v.roadSnap`), then used the
game's own calls to give three villagers a day's growth: a hunter power
(`npcGrantAbility`), a craft level (`npcXp(...).granted.craft`), a power used out in
the world (their `godpath_verb` record). Their sharing temperaments were set to
selfish / generous / pragmatic so each voice can show.

## Results (`trace-proof.json`)

| view | evening line | evening: "Go to the fire" bottom / viewport | fire section | fire: "Sleep" bottom / viewport | after Sleep |
|---|---|---|---|---|---|
| 390x844 | `A person, maybe 50s: "The tracks are louder now."` | 822 / 844 | Their own roads: the whole line, with the temperament's close | 772 / 844 | day 2, dawn record day 2, nothing new |
| 390x736 | `A person, maybe 60s: "The tracks are louder now."` | 730 / 736 | the same, "It is mine. I earned it." | 664 / 736 | day 2, dawn record day 2, nothing new |

The strangers are named the way the game names them before you learn their names
("A person, maybe 60s"), never by a name you have not heard. Console: only the
blocked-service-worker and autoplay warnings, no errors.

## Retained failures

1. `trace-pilot1.json`, `fail-opening-390x844.png`: the driver stopped at the
   "Join the others" beat (a driver gap, fixed: take a story beat's only button).
2. `trace-pilot2.json`: the System's offer sheet lay over the dawn and took the tap
   meant for "Stay and tend Haven" (driver: answer the offer first, as a player must).
   The same pilot showed the names cut to their first word ("A") for strangers; fixed
   in `playloop-roads.js` (a description is kept whole).
3. `trace-pilot3.json`: **the evening did not fit 390x736**: with the whole line the
   "Go to the fire" button ended at 813 (viewport 736). Control without any news
   (`trace-control-nonews.json`): 732. Fixed twice: the line takes the third action
   row's room (the rows are already cut to the top three), and the evening says only
   the first sentence; the fire says it all. Then 730 / 736.

## What this does not prove

- Physical iOS/Android, installed update, offline (PHONE-FRAME.md gates).
- The standing phone-frame proof receipts are not refreshed here (the brief forbids
  running phone-frame-proof-update.js; the lead owns it).
- Real growth over many played days: the node test `scripts/test-playloop-roads.js`
  covers each kind of news through the engine, and the sims count villager growth.

## Re-run after merging garden-revamp-goals (439467feb)

The same driver and server (copied to a scratch folder on D: with the server's
root pointed at the worktree, so the screenshots above were not overwritten),
both sizes: `trace-proof-merged.json`. Same flow, same results: the evening's
"Go to the fire" ends at 730 of 736 and 822 of 844, the fire's Sleep at 664 of
736 and 772 of 844, "Their own roads" at the fire, after Sleep day 2 with the
dawn record for day 2 and no news. The evening's page is 752 tall at 736
(the control without any news was 754 before the merge), so the voice adds no
scrolling. The merged screenshots stay on D: (they match the ones here).
