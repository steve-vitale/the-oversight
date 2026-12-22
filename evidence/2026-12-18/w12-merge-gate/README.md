# w12: merge of garden-revamp-goals 8ce002014, the skills slip, triage, the phone pass

The coordinator's blocking finding on agent/w12 was a confirmed slip in skills-make-or-break (playloop). It was measured on 73d0fa19e: on the confirmation seeds, 28 Havens were lost with skills and 20 with skills cut (lostMore -8, residentDaysLoss -0.165). The base 49fe8d447 met the goal on the same seeds (23 / 27, +4).

Tree: eac359d34 (agent/w12). Raw runs are in D:/owtmp/w12 (gate-sk, ar-a0), not in the repo. Per-seed numbers are in summary.json.gz.

## 1. The merge

garden-revamp-goals 8ce002014 was merged into agent/w12 as cab92f2ba. It brings in w5, w6, w7, w9, w11 and w13.

How the conflicts were resolved:
- **Bot:** it keeps w12's aid, petition and muster answers. The Table and the titan are standing rows, and the titan is judged by people and days with no coin. The base's askChoice replaced the old coin pick in the aid call and the petition vote (a2a8c177d).
- **Mutants, green list, instrument names:** unions. 675 unique ids, with no objects merged into one another.
- **Ontology and census:** regenerated.

## 2. skills-make-or-break on the merged tree

**Non-goal seeds 9117-9148**, tree a2a8c177d (the merge plus musterWork, before triage):

| arm | Havens lost | mean resident-days | deaths/run |
|---|---|---|---|
| with skills | 11 / 32 | 1036 | 11.1 |
| skills cut | 21 / 32 | 1005 | 15.6 |

The goal is met: lostMore +10, residentDaysLoss 0.03. On the same seeds before the merge it had missed: -4 on 73d0fa19e and -2 on base 49fe8d447.

**The gate**, tree eac359d34 (final, with triage):
- Command: `goals-eval --goal skills-make-or-break --policies playloop`, with the committed baselines.
- **Screen, 16 goal seeds:** missed (residentDaysLoss 0.092 against the 0.1 bar, lostMore 0). It was met in the baseline, so it went to confirmation.
- **Confirmation, 64 seeds 50101-50164:** met. 20 Havens lost with skills against 42 with skills cut. lostMore +22, residentDaysLoss 0.155, met in 100% of resamples.
- **Verdict: not confirmed.** The tree no longer slips on this goal.

**The tip after the second merge**, af6b82336. This merges garden-revamp-goals a94e2894f (w11-r6, w14-r3, w7-r8) into the tree above.
- Same gate command.
- The screen meets the goal on the 16 goal seeds: residentDaysLoss 0.133, lostMore +4 (5 vs 9 Havens lost). No confirmation was needed.
- Quick: 514 passed. The only 4 failures are the stale proofs (controller-census, measurement-proof-update, measurement-workflow, phone-frame-proof).
- The firewood rule is in the merged tree. w11's havenWoodlotOpen calls musterYardOpen, and upkeep asks the people in village.musterWork last. test-haven-work.js: 48/48. test-muster-partial.js: 48/48.

**The bisect.** The coordinator asked for nerve, the partial yard, the hall, defenders and sorties as separate arms. These were prepared as in-memory mutants: D:/owtmp/w12/arms/*.json, applied through SIM_MUTANT to a frozen snapshot. Only the as-is arm (a0) was run. Once the merged tree met the goal on non-goal seeds and then passed the confirmation, there was no slip left to bisect on this tree.

The cause on 73d0fa19e was not isolated. On 32 seeds the lost-Haven counts swing by several Havens between trees with no change in the arms (base 49fe8d447: 13 vs 11; 73d0fa19e: 11 vs 7). On those numbers, lostMore differences under about 6 are within noise.

The sortie party is still chosen by temperament, not skill. That change was not made, because nothing showed it was the cause.

## 3. Triage is the tender's work (519a430c1)

- The tents need a tender: Haven's healer, someone with a healing ability, or someone whose tending is at least a natural's (1.2).
- Their skill scales the care. A healer gives fevers 2 days sooner and +25 to wounds. A natural gives 1 day and +17, and does not step the severe back.
- With no tender, the card's row is closed with the reason, and an answer spends nothing.
- Test: test-survival-triage.js, 22 checks, passing on seeds 7 and 42.
- Five mutants, all killed.

## 4. Phone (trusted touch, 390x736 and 390x844)

**Haven's people with a person's card open** (w13's finding):
- At 736 the page ran to 790 px, with Go to the fire below the screen. It now fits in 736 px with 61 px free.
- Fix: the evening's line steps aside for an opened card, and the lists cap at 32dvh under 760 px.
- Go to the fire, tapped from the card, brings the night. At 844 it fits with 124 px free.

**The relief card:**
- Its More choices page ran to 782 px at 736. It now fits.
- The triage row names the tender. Tapping it pays 800 kcal and shortens the fevers.
- With no tender, the row is under More, disabled, and says why. That case was seen at 736 only: which villagers can tend depends on the random cast.

**Other scripts, all passing at both sizes:**
- The Haven recipe (scripts/playloop-haven-phone.js): 13/13. Its Table step now taps the seat's standing row.
- The muster card and sortie: 2/2.
- Task B cards: hunt, rally, the runner, the Table row.
