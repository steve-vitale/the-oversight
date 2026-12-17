# The play-loop bot staffs Haven through the people card (2026-12-17)

**Why.** The coordinator: fold `staffHaven` into w12's "ask" once w12 lands.
w12's Haven evening gives the play loop its own way to ask someone for help:
a person on the people card, "Ask for help" (havenLife.js `havenPersonActs`
'ask'), with the trust line a player meets ("I don't take orders from
strangers", under 20 trust). `staffHaven` chose by competent's rules
(counterPlay without the beds, workWater) and called the engine's
`assignTask` directly, so the bot could staff people a play-loop player could
not ask.

**Change (a0d6a2245).** Every staffing ask now goes through
`P.havenPersonDo(vid, 'ask', task)` (`askThroughCard` in
scripts/policies/playloop.js). Competent's rules still choose who and what,
and read the card's answer as they read assignTask's (a no moves to the next
person). `PL_STAFF_DIRECT=1` keeps the old route for this measurement. While
doing this: `havenPersonDo('ask')` reported ok when the person said no
(assignTask's `{ok:false, refused}` is truthy). It now reports the answer.

**Run.** goals-eval, play-loop policy, non-goal seeds 9101-9116, 90 days,
goals abilities-make-or-break, villagers-own-paths and abilities-used, on
agent/w10 after the merge of garden-revamp-goals (w12 landed) plus the fold.
Card is the new route, direct the old one; same tree, same seeds.

Staffing is the same scale (duty-days summed over all 32 runs per route):

| duty | card | direct |
|---|---|---|
| fish | 2954 | 3076 |
| cook | 4502 | 4260 |
| deadfall | 4086 | 4071 |
| water | 2376 | 2468 |

The real game (arm `none`), 16 seeds:

| | card | direct |
|---|---|---|
| villages lost | 6 | 7 |
| lost on only this route | 2 | 3 |
| alive at the end | 366 | 295 |
| resident-days | 31031 | 26849 |

| goal (screen, 16 non-goal seeds) | card | direct |
|---|---|---|
| abilities-make-or-break | met (lostMore 3, residentDaysLoss 0.217) | missed (lostMore -2, residentDaysLoss -0.099) |
| villagers-own-paths | missed (grewShare 0.537) | missed (grewShare 0.55) |
| abilities-used | missed | missed |

No measurable cost from the trust line: the duties are staffed as often and
the village does as well or better. The make-or-break swing comes from the
stripped arm (9 lost with the card against 5 direct), which is seed noise in
a 16-seed screen; nothing here is a confirmed change.

villagers-own-paths at 0.54-0.55 on these seeds is under the 0.75 bar on both
routes, so it is not the fold. Nor is it villager System refusal: the same
tree with nobody refusing (refuseAt 99) gives 0.523 on these seeds (430
villagers; 0.391 at 30-49 days, 0.64 at 50+). Before the merge this goal read
0.66-0.77 on these seeds (evidence/2026-12-16/playloop-staffing), so the drop
came in with the merged base. It is reported, not traced here.

Raw runs: D:\owtmp\w10\fold-card, fold-direct. `summary.json.gz` holds every
run's row (arm, end, alive, resident-days, duty-days) and both goal reports.
