# villagers-own-paths in the play loop: where the drop came from (2026-12-17)

**Question (coordinator).** The play-loop bot's villagers-own-paths
measure read 0.66-0.77 before and 0.52-0.55 after the merge, on seeds
9101-9116. Bisect the merges, name the commit, and say whether the change
is real or a measurement artefact.

**Method.** `goals-eval.js --goal villagers-own-paths --policies playloop`
on non-goal seeds, 90 days. Each commit ran from its own `git archive` on D:.
The instrument (goals-eval.js, goals-probe.js, goals.json) is the same in
every commit tested; only the bot and the game differ.

## Bisect (seeds 9101-9116)

| tree | villagers counted (30+ days) | grewShare |
|---|---|---|
| 8821a725b (w10 round 2, before w8) | 188 | 0.782 |
| f66c729fc (w8 round 5 merged) | 161 | 0.795 |
| 023de6708 (w12's branch, before taking w8) | 350 | 0.554 |
| 5cad74804 (w12 landed) | 350 | 0.640 |
| tip with nobody refusing the System (refuseAt 99) | 430 | 0.523 |
| tip (937029df7 plus the staffing fold) | 469 | 0.537 |

On 32 more seeds (9117-9148): 8821a725b 0.869 (337 villagers), 5cad74804
0.583 (920), tip 0.646 (775).

**The drop arrives with w12 (5cad74804).** w8 does not move it, and neither
do w10's later commits (refusal, doorseek, staffing through the card).
Within w12, the cause is the play-loop bot answering Haven's evening
(`playloop.js eveningAsks`, added by 055951cb1, with havenLife.js from
f2144e399). On the tip, with the evening asks switched off and everything
else unchanged:

| tip, seeds 9117-9148 | villagers | grewShare | 30-49 days | 50+ days | founders |
|---|---|---|---|---|---|
| answers every evening ask (as built) | 775 | 0.646 | 0.44 | 0.82 | 0.64 |
| answers none | 362 | **0.837** | 0.59 | 0.87 | 0.74 |
| answers only the applications to join | 874 | 0.603 | 0.34 | 0.76 | 0.60 |
| answers every ask but the applications (all refused) | 346 | 0.575 | 0.33 | 0.70 | 0.55 |

(16 seeds 9101-9116, the same arms: 469 / 0.537, 169 / 0.852 with none,
176 / 0.426 with applications refused.)

## Real or artefact: both

- **Artefact, the mix.** Accepting applications (the bot takes a petitioner
  in about half the time when the pantry holds 5+ days) more than doubles
  the villagers counted. Most of the newcomers have been at Haven 30-49
  days, where growth is about 0.4, so the share falls even if no one grows
  slower. On the 48 seeds, the w12 tree's growth rate in each tenure band,
  weighted to 8821a725b's mix, gives 0.737 against 0.869. About half the
  drop is this reweighting.
- **Real, slower growth.** With the applications refused (the count back
  to about 350), growth is still 0.575 against 0.837 with no evening at
  all. Founders, who are counted the same way in every arm, fall from 0.78
  to 0.59. Answering the other evening asks lowers villagers' growth.
  - Skipping any single kind on 16 seeds does not recover it: shelter
    0.685, relief 0.673, aid 0.676, pet 0.61, lingerer 0.585, challenge
    0.533.
  - Nor does skipping six kinds together (0.536).
  - So it is not one ask. Single-kind effects are within the 16-seed
    noise.

**Lane.** The bot's evening rules are w12's (scripts/policies/playloop.js
`eveningAsks`, `pickChoice`), and so are the asks' answers
(src/js/havenLife.js). Nothing here is in w10's lane, so per the
coordinator: reported, not fixed. The eval is untouched. No goal or
confirmation seeds were used.

**Next step for the owner.** Trace which evening answers cost villagers
their deeds, with a deed census per ask kind against the no-evening arm on
32+ seeds. Then decide whether the bot's 50% acceptance of applications
is the player we mean to model.

Raw runs are on D:\owtmp\w10 (vop-*, v48-*, xp-*, xs-*, xo-*). `summary.json.gz`
holds every arm's villager rows (days, founder, alive, grew) and the
bucket table above.
