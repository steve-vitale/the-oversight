# What raiders say in a fight (w15, 2026-12-27) [needs-eyes]

The lead's order. On the board a raider spoke the lines written for a neighbour who turns on you and hates it
("crying now, still swinging", "Don't make me do this"). They now have their own, in migration.json `raids.lines`: 16 for
a blow, 6 for closing in, and a few each for being hurt, freezing, giving up, running, and the one thing they say in a
fight. A neighbour who turns on you keeps every line.

- A line costs the same draw as the one it replaces and changes nothing else: scripts/godpath/test-raid-words.js
  (`--control` takes the rule out and seven checks fail). Mutants raider-speaks-as-a-neighbour, neighbour-grabs-yous-hand.
- On a phone, by touch, at 390x736 and 390x844: `node scripts/phone-raid-browser.js --only words` (`--control-words` fails 4).
- "grabs for you's weapon hand", an old slip in the neighbours' lines, reads "your"; test-social-shared-barks.js spelled
  the old slip out and now expects the right word.

**What a player sees.** The board shows one line at a time. A blow's own line is replaced at once by what it did ("Mei hits
you for 8"), for neighbours and raiders alike, so those lines are read under Messages, which opens at its oldest line.
What they say, and how they close in, stop or give up, does show on the board (board-line-736.png). Not changed here.
The shots were taken before one last touch: inside a sentence "A man, maybe 40s" is now "a man".
