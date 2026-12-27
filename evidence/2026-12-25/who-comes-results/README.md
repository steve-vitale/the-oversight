# Who-comes 16 on 74931-74946: results (w10, 2026-12-25)

**Direction, for every figure: A is the base (lead/next 12b2eed1e9, batch
36), B is the package without its famine part (agent/w10-pkg-nofamine
ffd0b7b18e). Every difference is B minus A.**

Terms: evidence/2026-12-25/who-comes-terms/README.md (f35dc80d3f), committed
before the first run and unchanged since. All 16 seeds finished in both arms
and both bots (32 files an arm, no failures). Bot blobs as the terms say
(playloop 2f331e9b65, capable 8c70d57904, the same in both roots).

## Exposure first: group 2 was exercised (play-loop)

| figure | A | B |
|---|---|---|
| applications | 119 | 220 |
| distinct applicants | 104 | 144 |
| a new ask by someone already refused | 15 | 76 |
| answers: yes / no | 44 / 75 | 81 / 139 |
| applicants by reason | famine 99, partner 14, name 5, ties 1 | famine 146, partner 22, trouble 22, shortage 15, name 12, ties 3 |
| petitions shown | 33 (collapse 22, cannibal 7, famine-flight 4) | 40 (collapse 21, cannibal 10, famine-flight 9) |
| petitions admitted / turned away at a moot | 5 / 27 | 13 / 24 |
| neighbour famine village-days | 1659 | 1627 |

Neighbour famine is the same in both arms (1659 and 1627), as it should be
with group 1 out. The difference is in who asks and how they are answered.

**Capable never answers a join card** (every application stays open in
both arms); its games are identical in both arms on every measure. It
cannot judge group 2. **This result rests on the play-loop bot alone.**

Naming: the play-loop bot asks a use-name from a fixed list of 8 and takes
the next when one is refused; with a big Haven the list runs out, so most
asks are refused (A 4835 of 4977, B 5536 of 5681). That is the bot, the
same in both arms, and base's rule; it does not separate the arms.

## The guards

| guard | bot | A | B | B minus A, paired 95% |
|---|---|---|---|---|
| resident-days a seed, shared window | play-loop | 1288 | 1396 | +108 [+10, +206] |
| resident-days a seed, shared window | capable | 1264 | 1264 | 0 (identical games) |
| lost Havens (of 16) | play-loop | 3 | 3 | 0 |
| lost Havens (of 16) | capable | 0 | 0 | 0 |

Neither guard is worse in either bot. Play-loop resident-days are clearly
better in B. By the rule, groups 2 and 3 without group 1 do no clear harm.

Wins (reported only): play-loop 10 and 11, capable 5 and 5.

## Watched (play-loop)

- Haven's mean size: day 30 10.9 and 11.7, day 60 13.2 and 13.8, day 90
  15.2 and 17.7.
- Joiners: village applicants 45 and 82, family 58 and 69, petitioners 17
  and 26.
- Resident deaths: 21 and 19. At Haven: A 19 (alien beam 10, starvation
  5, ambush 2, monster 1, sickness 1), B 13 (alien beam 9, ambush 3, thirst
  1). On their own trips: 2 and 6. Newcomers: 3 and 3.
- Begs 67 and 80. Asks shown a day: mean 0.081 and 0.133, never more than one
  in a day.
- The asks after a no are new applications on a later day, not a held
  card. How soon and how often (play-loop):

  | figure | A | B |
  |---|---|---|
  | asks by someone already refused | 15 | 76 |
  | days since their last ask: median (quickest) | 14 (2) | 11 (1) |
  | the same reason as their last ask | 9 | 39 |
  | a different reason | 6 | 37 |
  | the most asks by one person in a run | 4 | 6 |

  39 times in B the same person asked again for the same reason. The
  record does not show whether anything else changed for them, so some of
  these may be honest; but a card from the same person for the same reason
  within days is a chore. The rule the lead named, not built: a person
  refused asks again only when their own reason has changed.
- Cards the player answers per run (join and petition cards together):
  mean 9.4 in A, 16.1 in B; the most in one run 27 and 46. The busiest
  single day holds 2 cards in both arms (mean of each run's busiest day 1.0
  and 1.4).

## Reading

With neighbour famine unchanged, the package's changes to who asks and how
the card answers bring more people in (more reasons to ask, and a card that
weighs the stores says yes more often) and Haven ends larger. The package
64's fall in resident-days is therefore not from group 2; our best
explanation stays the famine part (group 1). That is a best explanation,
not a finding: group 1 has not been measured alone. It is held until the
food changes land and is then measured on its own.

Raw outputs: D:/owtmp/w10/unv/o10nnwc-wA and o10nnwc-wB. Aggregator:
D:/owtmp/w10/unv/aggwc.py.
