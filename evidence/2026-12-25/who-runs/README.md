# Who will stand and who will run

A cautious, withdrawn or guarded person runs the moment a beast is within two
squares, and so does anyone whose fear is high (villager-agency.js fighterState).
Nothing told the player.

`standOrRun.js` says it in one line, read from the same tag the fight reads:

- under "Want to come with me?" (`ask.png`),
- on the plan, when somebody walks out with you (`plan.png`),
- on the hunt's plan, for everyone in your party who has a word, those who run first
  (`hunt.png`),
- on the person card of somebody already in your party, said of being "out there": the
  card can be opened at Haven during a raid, when most people run.

Told of people you know as well as the invitation asks (trust 20). What you saw
yourself in a fight is remembered and told whatever the trust: ran, went only once
hurt, or stood. Not remembered: a fight you ran from yourself, or one that never
reached them. Somebody in between says nothing. Several lines each way; a person
keeps theirs.

What it changes: words, the map on the hunt's plan (shorter by a line for each person
named), and one thing in the save, `village.stoodWith` (for each person: ran, hurt or
stood, against what, and the day). No fight outcome, temper or number: it is written
after a fight has its result, asking draws no dice, and the test compares the fight and
the whole state before and after. An old save without it loads and says nothing of any
fight; living beside somebody still tells you their temper.

True for going out. At Haven's own square a monster's arrival frightens the whole
village (game.js villageEvent, 35 each), and there most people with nothing said about
them run too: 9 of 11 of seed 7's people ran from a wolf at Haven, 3 of 11 one square
away. That is as it was.

Proof: `scripts/godpath/test-stand-or-run.js` (26 checks), eight `stand-` mutants, and
the scene `stand-or-run` in screen-truth-check at 736 and 844, with a full party on the
hunt. The pictures are a prepared scene: one person made cautious, two bold, trust 60.

Not checked: how often players act on it. The card in the field, once an animal is in
front of you, does not say it.
