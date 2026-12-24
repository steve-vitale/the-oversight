# Getting behind it

The "point" role and the flank order say somebody is behind the enemy. They were
not: they walked straight away from it, to the edge, and said "is behind it now".
And because the role gives the order again every turn, and the order used up the
turn, a point hardly ever struck at all.

Now they walk round to the far side of the whole body, seen from the bearer, and
strike from there. The half again is paid only from behind.

## Prepared fights

64 fights an arm: 8 on different ground against each of a bulldozer, a
gallowdeer, a mirror stag, a moderator, a review drone, a union rep, a hushwolf
pack and a gavel. The bearer has a spear, walks up and strikes. Three people of
Haven came along. Means per fight. Same grounds and starts in every arm, but
fights part ways as soon as somebody steps differently.

| | won | rounds | bearer lost | bearer died | party's damage | party's blows | from behind | said "behind it now" |
|---|---|---|---|---|---|---|---|---|
| no roles, before | 0.55 | 7.6 | 54.0 | 0.33 | 63.7 | 10.7 | 0 | 0 |
| three points, before | 0.41 | 12.8 | 73.9 | 0.55 | 10.9 | 1.1 | 0.05 | 33.8 |
| three points, walking round costs the turn (not kept) | 0.50 | 7.9 | 53.5 | 0.38 | 54.6 | 5.8 | 3.1 | 4.4 |
| three points, walk round and strike (kept) | 0.61 | 7.0 | 48.2 | 0.25 | 75.7 | 8.1 | 5.4 | 3.5 |

A party of points did a sixth of the damage of a party with no roles. It now does
about a fifth more. The bearer here is a simple script, not a player: the table
compares arms and says nothing about how hard these fights are to win.

Not measured here: whole runs, and how often a bot's party has a point in it. The
competent bot can pick a role when a conversation offers one.

## The monsters' side (its own commit)

A wolf's bite was "FLANKED" by any packmate beside its victim, even one standing
at the biter's shoulder. It now has to be on the far side. That alone made packs
easier, so packs circle: with one of them on somebody already, the next goes round
to the far side if its legs reach. No number in the data changed.

64 fights against a hushwolf pack of four, bearer and three people, nobody with a
role. Means per fight.

| | won | rounds | bearer lost | bearer died | people lost | flank damage |
|---|---|---|---|---|---|---|
| before | 0.14 | 6.2 | 86.0 | 0.58 | 38.3 | 28.3 |
| the reader alone (not kept) | 0.17 | 6.7 | 79.6 | 0.45 | 38.0 | 10.3 |
| the reader, and they circle (kept) | 0.09 | 6.6 | 87.0 | 0.58 | 38.5 | 15.8 |

The bonus itself is smaller, because only the far side counts, but the pack as a
whole hurts as much as it did. Differences this size are within what 64 fights can
show, so this says "not easier that we can see", no more.

32 fights against the reunion with a late bearer and four people: flank damage 1.8
a fight before, 1.6 after; blows and losses the same. It bites from three squares
off, so it is seldom beside anybody to flank.
