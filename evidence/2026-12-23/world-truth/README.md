# World truth: where the world did not do what it said (w15, 2026-12-23)

Fixes for blind study 1 (`../blind-study-1/VERDICTS.md`), one section per item.
Phone proof: `PLAYWRIGHT=<pkg> CHROME=<exe> node scripts/world-truth-browser.js`
(trusted touch, 390x736 and 390x844; what is set up by script is labelled
"prepared" in its trace). Agent decisions are in `docs/OPEN-QUESTIONS.md`.

## P, W and U: the dawn, the snare, the person at the door
`nightWord.js`. `scripts/godpath/test-night-word.js` (31 checks), four mutants
killed. Browser 32 of 32 at both heights. Screens: `dawn-*`, `snare-checked`.
Waking away from Haven, the place tells only what you would know there yourself
(the snare you slept beside, what a trap put in your hands); Haven's news is
kept for your next first light at home. Two mutants. Screen: `wokeout-woke-out`.

## E: ready to trap
`encounters.js` encTrapKnown. `scripts/godpath/test-trap-ready.js` (21 checks),
two mutants. `scripts/test-balance-20261006.js` had its expected wording updated;
that old script is on no list and stops earlier with an unrelated crash.

## I: a clean escape
`standoff.js` standoffApart, called from `tbEnd` and `havenLeftBehind`.
`scripts/godpath/test-clean-escape.js` (8 checks, with the reported bug as the
control), one mutant. After fleeing a coalition arena the same rule holds from
the square you set out from (`test-coalition-scale.js`, one mutant). Screen: `escape-the-place-after`.

## K: water for the cistern
`favor-water.js` waterToPour, pourWater, waterAsk, askForWater; rows in
`havenLife.js`. `scripts/godpath/test-cistern-water.js` (16 checks), three
mutants. Screens: `water-*`.
