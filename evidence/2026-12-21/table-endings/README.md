# Why the strong bot wins below Steve's band (w5 r4, measurement only)

Steve set a band: the strong bot should win 35-60% of runs (STEVE-ANSWERS 2026-11-16).
This round measures why it doesn't. No game code was changed.

Trees (frozen with `git archive` to D:):
- **10dbadc4b2** for capable, playloop and the strong arm: 64 confirm seeds 50101-50164, 200 harness days, `SIM_LANDING=varied`.
- **3e5960dc08** for w7's averse arm against capable: seeds 73001-73016, which are non-goal seeds, 150 days, varied.

Parts A, C and D will move these numbers. Re-run with `tools/drive.js` and `tools/drive2.js` against a new frozen tree.

## How it was measured

`tools/tp.js` wraps the real `scripts/goals-probe.js`. It records:
- each run's ending;
- the Table's own receipts: each walk, the opening price term by term, closes and fails, and every beat answer;
- a sample of the run every 10 days.

**Oracle** (`tools/arm-strong.js`, mode oracle):
1. At the moment the bot sits, the oracle snapshots the whole state and map.
2. It searches every door and every beat answer through the real engine. The trial by combat is never taken.
3. It restores the state in place, so object identity is kept, and the bot's own sitting goes ahead.

Checks on the oracle:
- On 50120, the endings are the same with and without it.
- In the strong arm, predicted closes matched the real ones (50112: predicted -7, real 14/21).
- Each door's search is capped at 1500 nodes. A capped door marked "no win" is a lower bound. Defiant and Relay are usually capped.

**Strong arm** (mode strong; labelled and scripted; capable plays underneath):
- capable never sits on its own.
- Each day the seat is ready, the arm searches the doors that could now close and sits on the first day a line wins.
- If no line wins, it sits anyway when the run weakens: roster under 5, 2 empty-pantry nights, or HP under 30%. Otherwise it sits on day 185.
- It ran on all 33 seeds whose base run ever had a seat ready. The other 31 cannot change.

Day numbers are game days. Playloop can pass day 200, because one harness day is not one game day for it.

Files:
- `runs.json.gz`: every run, compact.
- `*.txt`: summaries, made by the scripts in `tools/` (scratch tools; their paths point at D:).

## 1. Where runs end (`endings-base.txt`)

| policy (64) | Table won | downgraded | rock bottom | Haven lost | still going |
|---|---|---|---|---|---|
| capable | 8 (12.5%), days 78-145 | 16, 9 of them on day 125 | 0 | 38: famine 36, raid then road 1, expedition 1 | 2 |
| playloop | 28 (43.8%), days 86-272; 18 by day 200 (28%) | 2 | 0 | 23: famine 22, expedition 1 | 11 (days 236-331) |

- Only 33 of capable's 64 runs ever had a seat ready.
- 27 of capable's 36 famine endings came before any seat was ready.

## 2. Why a Table walk is downgraded (`downgrades-*.txt`)

capable's 16 downgrades:
- **Cause:** 15 were the bar short at the close. 1 was a limit: 50132, Beloved opened at -7.
- **Price:** 7 of the 8 wins opened at +8, which is `price.barAdd` and capable's `priceReady` line. The downgrades opened between -7 and +6. 9 of them are the forced sit at LATE_DAY=125.
- **Oracle:** 11 of the 16 had no winning line at any door, with the best margin -1 to -7. These are real losses at that day.
- **Bot:** 5 of the 16 were winnable at that sitting: 50122, 50124, 50136, 50141 and 50142.

Those 5 are a gate the bot can't read (w6). The last beat is chosen by `LIGHT_WORDS`/`DARK_WORDS`, not by the printed bar:
- **Feared, 50124:** terror stood at 17 of 17. The bot chose "Spend the terror shielding them" (terror -1) and closed 16/17.
- **Beloved:** under the bar, "keep" reads as dark, so the bot played "Keep the slot" (audience +1). It should have played "Spend it on the quiet ones" (+3).

The same thing lost 2 of the averse arm's 8 sittings (73003, 73016). Playloop's 2 downgrades split 1 winnable and 1 not.

## 3. What a winning run does differently (`winners-vs-losers.txt`, `pairs-capable-playloop.txt`)

capable at day 70, comparing winners, downgraded runs and famine runs (medians):

| | winners | downgraded | famine |
|---|---|---|---|
| wave-5 kinds faced | 3 | 0 | 0 |
| late kills | 4 | 1 | 1 |
| living veterans | 2 | 1 | 0 |
| pantry (kcal) | 70k | 76k | 9.6k |
| hungry resident-days (whole run) | 0.12 | 0.19 | 0.26 |

- Ladder points, contests, abilities, synergies and roster were about equal in all three groups.
- God class showed no pattern.
- Winners reached the Table at a median of day 102. Downgraded runs sat on day 125.
- At the same landing, the losers had not seen wave 5 by days 70-100, and they starved around the time it was due.

## 4. Is the band reachable? (`strong.txt`)

- **Strong arm:** 18 wins on the 33 seat-ready seeds; capable won 8 of the same 33. Across all 64 seeds that is 18/64 = **28%**.
  - It turned 10 downgrades into wins, and 1 famine into a win.
  - It lost 1 base win to a forced early sit (50162) and 1 to waiting (Haven fell).
- **Ceiling:** even if every seat-ready run won, the total would be 33/64 = 52%.
- **The answer:** what keeps wins under 35% is mainly famine ending runs before a seat (27 of 64). Second is the price at the seat: 15 of 33 seat-ready runs lose even with perfect Table play.
  - At the strong arm's rate (55% of seat-ready runs), the 27 famine-before-seat runs would add about 15 wins, for about 52%.
  - So the band needs Haven to survive to the seat. Better Table play alone gets to 28%.
- **Playloop:** it lands in the band (44%) only because its runs last longer. By game day 200 it has 28%.

## 5. The averse arm (`endings-averse.txt`, `terms-averse.txt`, `seat-averse.txt`)

On 3e5960dc08, seeds 73001-73016:
- **averse:** 8 downgraded (all on days 125-126), 7 famine, 1 exiled, **0 won**.
- **capable:** 2 won, 4 downgraded, 9 famine.

Of the 8 averse sittings:
- 2 were winnable and lost to the misplay above.
- 6 had no winning line.
- 4 of 8 were lesser seats. The only thing missing for the full seat was a capstone. Two of the capstones need no combat (feast_embassy, trade_charter); capable never works toward one.

Two of the price terms can only be earned in combat:
- `lateKills`: 0 kills gives -3.
- `veterans`: 0 veterans gives -3.

So the best non-combat price is +4, and that needs a full seat, 16 synergies and 6 practice levels. The observed winning opening is about +6 to +8. A run with no kills cannot win at any door, which goes against TABLE.md:62. Steve answered this on 2026-12-19: "Yes, deeds count" (built in r5).

Note: `table-beats.json` sets `price.barAdd` to **8**. TABLE.md:691 still says 5 (fixed in r5).
