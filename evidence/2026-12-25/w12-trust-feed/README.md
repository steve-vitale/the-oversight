# Trust in words, part (b): one converter where a log line reaches the screen (w12, 2026-12-25) [needs-eyes]

**What.**
- About 150 log lines print a trust change as a number ("(Trust +5.)",
  "Trust -5.", "trust -15", "Trust in you: -8"). The log keeps them: tests,
  analyzers and missWeight read the original.
- `Game.screenWords(text)` (systemFeed.js) turns only those known forms into
  trustShiftWords: trust grows a little, grows, falls a little, falls, holds.
  Every other number (kcal, days, HP, tension, audience) is left unchanged.
- Call sites:
  - systemFeed playShow: the play loop's line, its panels and cards;
  - feedTake and missedTake: the night, the dawn, "You may have missed".
    missWeight still ranks the original line, so what counts as missed does
    not change;
  - the classic Messages tab (app.js rememberFieldMessage);
  - the classic narration box (app.js latestBeat render).
  - Every screen that draws one of these lines uses the same function, so the
    same line reads the same in two places.

**The guard for the paths left alone.**
- screen-truth-check.js now reads every scene's visible text at each shot and
  at the end. Any text that says trust with a number fails the scene ("Trust
  +5", "trust 40", "Trust in you: -8", "(40/100").
- Control scene `v-trust-words`: a line said at Haven with "(Trust +5.)" and
  "trust -15".
  - It passes at 844 and 736.
  - Without the converter it fails both its own check and the runner's:
    `v-trust-words-control-without-converter.txt`,
    `v-trust-words-control.png`.

**What the full run found.**
- The first full pass at both heights (`full-screens-*-first-pass.txt`) found
  two more screens with trust numbers. Both were choice cards whose cost line
  is built by challengeOptions.js challengeStake ("trust +3", "trust −2"):
  - the first grave choices at dawn (b3-departures);
  - the evening beat's choices (evening-beat-drawn).
- These were not log lines (not paths 5 to 10), but a screen that said the
  number, so the stake now says it in words too (`grave-choices-736.png`:
  "trust grows a little", "trust falls a little"). The log line written when
  the choice is paid still keeps "trust +3"; the converter says it in words.
- Rerun of the failing scenes after the fix (`rerun-after-choice-fix.txt`):
  - at 844, b3-departures, evening-beat-drawn and m-worldmap-close all pass;
  - at 736, all pass except m-worldmap-close. It fails the same way on
    ae55464812: the map overlay does not open at 736, which predates this
    branch.
- No other scene showed a trust number at either height. So on everything
  the screen-truth list walks, paths 5 to 10 never showed one.

**Proof.**
- `scripts/godpath/test-trust-screen.js` passes 21/0 on seeds 7 and 42
  (green-list quick). It covers:
  - every trust-number form found in src, run through the converter with
    both signs: no digit survives next to "trust";
  - the known forms by example;
  - six lines with non-trust numbers, which come through unchanged, plus a
    mixed line;
  - the choice stake;
  - the log keeps "(Trust -6.)", missWeight reads the original, and the
    missed list and playShow show the words.
- Mutants killed: screen-words-feed-raw, screen-words-eats-numbers,
  screen-words-upper-only, missed-ranks-on-words, stake-trust-number.
