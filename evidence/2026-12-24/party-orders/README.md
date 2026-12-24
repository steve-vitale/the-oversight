# Asking one of the party in a fight

The four party orders were in the code and in the tests, and no button gave one.

They are now on the fight's choices list. Each shows only when it would do
something on that person's coming turn and is not what they would do unasked. Two
at most, for two different people. The card names who, and says what happens.

| on the card | when | what happens |
|---|---|---|
| Ask Sung to get Soo clear | somebody else, or you, is under half health and Sung can reach them this turn | they are pulled back from the nearest enemy, 6 health (12 from a healer) |
| Ask Sung to draw it off | the enemy nearest Sung is after somebody under half health | it goes for Sung next |
| Ask Sung to stand fast | a blow you know is coming at Sung and lands after Sung's turn | that blow lands two fifths lighter |
| Ask Sung to get behind it | there is a way round this turn, and Sung would strike from there | round, and a blow half as hard again |

What it costs: the bearer nothing (no step, no action, no food), which is what the
code always charged. The first three spend that person's turn. Getting behind it
is their walk and their blow, so it spends nothing they were not going to spend.

Who is not asked: anybody not in the party, stunned, lured, already asked, or who
would run by their own judgment (they run even if asked before it came to that).
Somebody whose nature is to keep away is not asked to go behind it.

## On a phone

`scripts/party-orders-browser.js`, by touch, at 390x736 and 390x844: two whole
fights each, to their end (a bulldozer with one of the three badly hurt; a union
rep with nobody hurt). PREPARED: a new run, three people put in the party and on
the bearer's ground. 32 checks passed: every turn's screen fits, no ask is cut
short, asking changes no step, action, round or food. The opened "More choices"
list is longer than the screen and scrolls, as it already did.

## Bots

`scripts/lib/fight-choice-bot.js` asks what the card offers, once a turn
(FB_NOASK=1 turns it off). 144 prepared fights an arm, nine monsters, three
people: 5.7 asks a fight; won 0.44 with, 0.45 without; bearer's health left 0.83
and 0.82. Level, so the orders are a choice of who takes the risk, not a gain a bot
can bank. Those fights were run before the "one is enough" rule.

5.7 asks in 6.5 rounds is a chore. With "one is enough" it was still 5.9 in 7.1
(72 fights). So: told once, they know. Somebody asked to stand fast, or shown the
way round, does it for the rest of the fight whenever it would do something, and
is not asked again; nor is anybody whose own next step already ends behind it.
Now 2.5 asks in 7.0 rounds, about one every third round (stand fast 2.3 to 0.5,
get behind it 3.4 to 1.7, which is each of three people about half the time).
Won 0.44 before and after; bearer died 0.08 and 0.11 (6 and 8 of 72).

Not looked at: a real party made by conversation and marched out, and whole runs.
