# Offers: the lure ladder and the Table's food price (w11, 2026-12-24)

Branch agent/w11-offers. These commits are evidenced here:

- 8d61c4035a: a plotter who is told no grows warier and stops asking after the third no.
- 91cbb281ad: a lure answered with the whole party around you still counts as a no.
- fb2da7a8c4: the tribute row.

## The lure ladder (party.js lureCheck)

These rules are the lead's 2026-12-24 calls. The wording below is mine.

- **Warier each time.** A no is a dawn that passes without you going out alone with them while the ask stands. Each no doubles their wait, starting from their own `lurePatience`. Temperament and hunger set the first rung, so the ladder is different for each person.
- **A conclusion, not for ever.** After the third no, `bs.lureDone` is set and they stop asking. `betrayalIntent(vid, true)` re-reads who they are today.
- **No let-go step exists for party plots.** `plotStandDown`/`lureRefused` belong to the separate village plots in betrayal.js. So the party plot lives on without the invitation if their reasons still hold. The strike still needs you away from Haven (`betrayalSweep`). No new outcome was invented.
- **"Just us" means alone.** Going out counts as accepting only when `betrayalOpportunity > 0`: you are off Haven and at most one other person is on your tile. Those are the same witnesses the strike counts. Going out with the whole party around you is still a no.
- **What the player sees.** A repeat ask reads `(X asks again if you'll come out alone. Go with X, or stay at Haven.)`. It does not name a plot, a trap or a betrayal. The first ask is unchanged.

Proof: `scripts/godpath/test-lure-clears.js` (12 checks). It covers:

- the 3/6/12-day ladder for a steady plotter, even when starving;
- three noes, then a stop and a forced re-read;
- the repeat line, with no plot words;
- going out alone is not a no; out with two others is.

Mutants, all killed: lure-no-warier, lure-asks-forever, lure-went-counts-no, lure-crowd-is-alone, lure-again-unsaid, lure-never-cleared, lure-coin-back, lure-wait-shortens, lure-names-north.

## Lure census (90 days, the same 16 seeds 88201-88216, varied landing)

The summary is in `lure-census.json.gz`: per run, the asks (day, who), the strikes and the per-plotter rows. Seeds are not goal or confirm seeds. Raw output stayed in the scratch area.

| root | policy | asks | most asks by one plotter | longest run of asks with no acceptance | strikes (all away) | deaths in betrayal | Havens lost | resident-days |
|---|---|---|---|---|---|---|---|---|
| L0 | playloop | 9 | (no per-plotter rows) | | 1 | 0 | 3 | 15349 |
| L1 | playloop | 256 | 38 | | 1 | 0 | 3 | 15349 |
| L2 | playloop | 84 | 21 | 21 | 1 | 0 | 3 | 15349 |
| L3 | playloop | 30 | 4 | 3 | 1 | 0 | 3 | 15349 |
| L0 | capable | 7 | (no per-plotter rows) | | 2 | 0 | 0 | 13773 |
| L1 | capable | 185 | | | 2 | 0 | 0 | 13773 |
| L2 | capable | 120 | 25 | 9 | 2 | 0 | 0 | 13773 |
| L3 | capable | 31 | 4 | 3 | 2 | 0 | 0 | 13739 |

How each L3 plot ended:
- playloop (10 plotters): gone from Haven 5, lives on but stopped asking 3, lives on 1, struck 1.
- capable (11 plotters): stopped asking 5, gone 4, struck 2.

No L3 plotter asked more than 4 times. Every run of asks stopped at 3 or sooner.

What L2 showed, and why L3 exists:
- In L2 the capable bot "went out" on most asks. It left Haven with its whole party, the plotter among them. So no no was counted, and one plotter asked every 8 days until day 90 (15 asks, 13 counted as going).
- Playloop asks also repeated when the lure lapsed without being counted (21 asks from one plotter). A run6 diagnostic on playloop 88205 under L3 shows that plotter's 3 lapses were all counted as noes, after which they stopped.

Outcomes:
- Wins, survival and Havens lost are the same in all four roots for both policies.
- One capable seed (88206) differs at L3: resident-days 899 → 865, and its second death is an ambush rather than the arena. Nobody died in a betrayal in either root. This is RNG drift from a different ask schedule, not a plot strike.

Per-run rows are in the gz.

## The tribute row (pods.js podTributeOffer, table.js demand price)

- The Table's food price shows what it takes and what it leaves Haven before you press. The row reads "Pay in food: 12,000 kcal off Haven's shelf."
- The sub line comes from `pantryNightsFor` via `havenTakeWords`: "Haven has food for N nights; this leaves M."
- On a thin shelf the row says "all N kcal on Haven's shelf. The price is 12,000", and the sub line ends "this leaves the shelf empty."
- With nothing on the shelf there is no row, so the tribute is never free.
- The price stays 12,000.

**Not exercised by bots, proven by test.** No census run reached the demand price (`demandOffered` 0 in every run). The proof is:
- `scripts/godpath/test-pods-card.js` (21 checks);
- the `pods-tribute-row` screen-truth scene, at 390x844 and 390x736;
- mutants pods-tribute-row-unsaid, -empty-free, -empties-unsaid and -phantom, all killed.

No phone or balance receipts were refreshed.
