# The road to the Network, and its heart (w14, 2026-12-23)

Question: 2,560 ordinary sim runs never met the last boss. Is it the game, or
bots that never try? And is the fight winnable, hard, and readable?

## How far runs get

`scripts/endgame-reach.js`, seeds 14001-14016, 180 days: the capable bot with a
road layer that keeps the Table waiting, calls coalitions and marches
(`reach-before.log.gz`, before this change).

| Step | Runs of 16 |
|---|---|
| Table waiting | 15 |
| Overtime x3 | 13 |
| Herald slain | 16 |
| Nielsen slain | 5 |
| Finale slain | 3 |
| All three down, Network summoned, march started | 3 |
| Pieces taken on the march (of 9) | 3, 2, 3 |
| Heart met | 0 |

So both. Ordinary bots stop it first: they sit at the Table or never answer the
titans. With a bot that tries, the gate opens, and then the game stops them: the
Finale's crew and heart break most coalitions (it fell in 3 of 16), and the march bleeds 6-12 blades a
mast. Two things in the game were wrong, and one was missing:

- Nothing ever told a player that three climaxes must fall. Now the System says
  it when one falls and when Overtime climbs. Unheard ones stay unnamed.
- An allied blade's wound was for life. Haven's own mended 3 a day; allies did
  not, so resting between fights only cost food. A fed camp night now mends them
  the same.
- The heart always stands one step from Haven, so it always opened the classic
  grid. It is now fought in the place screen.

The gate (three slain, Overtime x3) is unchanged. No number was lowered.

**Measured again** (same bot, seeds 14001-14016, 180 days, before and after these
changes). One run more or less at a gate is noise at this size.

| Of 16 runs | Before | After |
|---|---|---|
| Finale slain | 4 | 5 |
| Nielsen slain | 5 | 6 |
| Network summoned / marched on | 4 / 4 | 5 / 4 |
| Pieces taken, of 9, in each summoned run | 2, 3, 3, 1 | 1, 3, 1, 7, 0 |
| Heart met | 0 | 0 |

The Finale spends the coalition in 7 of 16. The marches end when blades run out.
**The Network's numbers stay as they are, and no second band is built: the lead's
decision, 2026-12-23, not Steve's.** His words are "Should be almost impossible to
get", and 0 of 16 from this bot does not contradict them. Its limits: the bot keeps
its bearer behind the blades and never strikes, waits long between assaults, and
was not built for this fight, so it does not say what good play can do.

## The heart itself

In every one of the 8 wins below the bearer was alive when the heart fell; the
bearers lost died in earlier assaults that failed.

**Prepared scene** (`heart-prepared.js`, `heart-prepared.log.gz`): day 150, eight
pieces marked taken, fresh blades at 100 health with fed packs, the bearer in
Worldroot Plate. The hand strikes the weakest foe in reach and feeds the title
card; repeated assaults, a night apart, up to 12. A dead bearer hands the mantle
on, so "bearers lost" is the price. Seeds 77-79.

| Bearer | Blades | Fell | Bearers lost per seed |
|---|---|---|---|
| no build, hunting spear and bow | 28 | 2 of 3 | 4, 4 (held), 7 |
| berserker, hunting spear and bow | 28 | 2 of 3 | 8, 4 (held), 0 |
| berserker, Worldbreaker Maul, Apex Bow | 28 | 3 of 3 | 1, 3, 0 |
| stalker, hunting spear, Apex Bow | 28 | 1 of 3 | 12 (held), 6 (held), 7 |
| berserker, Worldbreaker Maul, Apex Bow | 12 | 1 of 3 | 2, 3 (held), 1 (held) |

Winnable (8 of 12 with 28 blades), and hard: the bearer lived through it in 2 of
those 12. This flatters a real march, which would arrive with tired blades.

**Real villages** (`heart-real-villages.js`): the capable bot's own Haven at day
110 on seeds 14101-14103, its own allies answering the call, dropped at the heart.
None of 5 tries took it. This bot spends most turns on the monster's signature
buttons and strikes little (the bearer did 0 damage in the one fight traced), so
it says the blades alone cannot win: 28 of them do about 100 a round against
8,500, and lose about one a round. Small samples; read them as a direction.

**What it shows.** Each blow is on the card before it lands. The title card (150
to 200, nobody can dodge it) was announced once in a line that scrolled away, and
feeding it sat behind "More choices". Its count now stays on the card and the
feeding leads. `scripts/network-heart-browser.js`, trusted touch, prepared scene,
Continue in the middle of the count: 16 of 16 at 390x736 and at 390x844, with
not one pixel past the screen allowed (`shots/`).

## Tests

`scripts/godpath/test-network-road.js`: 42 passed. Eleven mutants killed.

## Open

Titan omens no longer advance by a draw: see ../titan-omens/README.md.

## The bearer who dies with it (same day)

A heart, march node, titan or Finale fight that was dead when the bearer died
counted as standing (the heart came back at 1 health; with fewer than five blades
the key was lost for the run). It now counts as fallen, at the price of the
bearer: `scripts/godpath/test-double-fall.js`, 121 passed, every caller, three
mutants killed. If nobody is left to take the mantle the run is lost as before
("THE VILLAGE DIES OUT"), and that ending says the heart fell in the same fight.

On the screen: the feeding names what it takes and what it costs, the creature
stands clear of both labels (`fight-label-browser.js`, 44 of 44, now measuring the
name plate too), and System talk about anything but a foe there stays off it.
The pictures in `shots/` are from this version.

What to feed it is the player's choice: one press lists what the pack holds, two
to a row, each with its cost, and the memory beside them (`heart-feed-choose-*`).
Going back costs no turn; a full pack scrolls in that list with the way back in
sight; one thing alone keeps its single named button. A bot that names nothing
feeds the first thing, as before.

## What it is fed has to matter (same day)

One arrow of twenty, or 250 kcal, ended the title card for the whole fight, so the
cheapest thing was always the answer. Now a trifle is chewed and the count starts
again; something that matters satisfies it for the fight.

"Matters" is read from what the game already keeps, with no new table: a bonded
thing or a keepsake in its own person's hands (the owner lock, `keepsakeMine`), a
titan's relic (`titanRelic`), and what you wore or wielded when the card rose. A
knife drawn during the count to be fed is a trifle, and so is a stranger's
keepsake. One memory (250 kcal) is a trifle. Half the food in you, at least 500
kcal, is not. The Finale's encore takes things only, neither kind of memory, and
there too a trifle only puts it off. The list says which is which over each group
(`heart-feed-choose-*`), and `heart-chewed-*` is the count after an arrow.

**Prepared fights** (`heart-prepared.js`, `heart-feeding.sh`, `heart-feeding.log.gz`):
seeds 77-84, up to 12 assaults, the same five rows as above; 32 series with 28
blades and 8 with 12.

| Hand | 28 blades: fell | Assaults lost | Feedings | 12 blades: fell |
|---|---|---|---|---|
| Before; names nothing | 19 of 32 | 4.9 | 4.2 | 2 of 8 |
| After; names nothing | 19 of 32 | 4.9 | 4.2 | 2 of 8 |
| After; only ever trifles | 13 of 32 | 6.1 | 28.6 | 0 of 8 |
| After; gives up its own | 16 of 32 | 5.1 | 3.8 | 1 of 8 |

The hand that names nothing is unmoved because the first thing in its fresh pack
is its own; in a long run the first thing may be a trifle, and then it plays like
the third row. Trifles cost a turn every third round and the heart still falls to
them with a full coalition. Small samples: these spans overlap, and none of them
says one hand is better than another.

## Correction, 2026-12-24: the road bot shut its friends in

Every run here with the road bot set `noFlee` on its own titan fights. The bot
meant its bearer only; the engine reads it as a sealed fight for everyone. A
friend whose fight had turned hopeless, or who had just taken a blow they could
not take twice, could not leave. Frightened people and cautious ones who were
hurt still could, and some did. Fixed on agent/w14-bot-people.

It was so in every arm, so no arm was favoured by it directly. In doubt, as
levels and as differences between arms: what a coalition loses on the march, and so how far it gets. What a game with the way out open would show is not measured.
