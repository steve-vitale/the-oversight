# Whom a known blow goes for, with somebody beside you (w14, 2026-12-26)

Terms: agent/w14-ally-aim, evidence/2026-12-25/ally-aim/README.md, fixed before this was built.

**What was wrong.** With anybody beside you, the card said a known blow was coming and nothing about whom for.

**What it says now.** "It winds up its attack for whoever is closest: you, just now" when the engine takes whoever is nearest as it lands. "It winds up Bite for Boris" when it is held on one person. It is read off the board each time, so it changes when you step. Marked ground, blows that ring the beast, and sweeping beams say what they said before; a blow you have not learned names nobody. It tells; it does not suggest.

**Truth, as the terms asked: no wrong claim.** `scripts/godpath/test-fight-tell-whom.js`, real fights with every animal that opens one, one helper and three, seeds 9101, 42 and 11. In one run of the seed 9101 set against all kinds: 749 blows, 35 kinds, none wrong. In 441 of them a helper fell, ran or was under an order between the line and the blow. The nearest had changed by the time it landed in 35 (always a helper's step, fall or run in between); each time it found whoever was nearest then. `--control` fails. 5 mutants killed.

**Phone.** Scene `tell-whom`, prepared, 390x736 and 390x844: whole, one screen, three choices and an ask still in view with the longest names (`twin-736.png`, `you-736.png`).

**Play is the same, so the two play measures were not run (the lead agreed).** The terms measured play because "Out of X" was going to be offered more often with company. That came in earlier with the ally-ground branch. What is left changes a sentence and no choice. Checked: seeds 719471-719474, both bots, up to 120 days or the run's end, before (37092126c6) and after (1ff7dab2a9). All 8 pairs are identical in the saved state at every day's end, the board after every foe's turn, and the draws of chance. The play-loop bot was shown a line that names somebody 136, 96, 108 and 86 times; the road bot does not read the card and was shown none. The bot does not read the sentence, so this says the change moves nothing by itself, not that a person would play the same.

The preload is `same-results.js`. It leaves out three fields of `state.pacing` that hold real minutes from the wall clock; with them in, the base differed from itself, and without them it matches (one seed, each bot).
