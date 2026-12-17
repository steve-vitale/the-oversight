# People menu on day 1 (play loop)

**Defect.** On day 1 the play loop's menu offered People. That row opens the
System's villager roster. Before the System arrives the roster is not
available by rule (villager-roster.js `after_the_system`), and
`officeRosterHTML()` returns nothing, so the row opened an empty card.

**Decision (canon).** "If you don't know, it doesn't show." The classic view
already shows its roster button only once `state.systemArrived` is set. The
play-loop menu now offers People only when `officeRoster().available` is
true. No content is cut: after the System arrives, People opens the same
roster as before.

**Proof.**
- `scripts/godpath/test-villager-roster-people-menu.js`: 8/8. Mutant
  `people-menu-before-system` is killed.
- `check-r1.js` runs in a real browser at 390x844 with trusted CDP touch.
  Setup is a prepared scene: a new village, saved, then entered by
  Continue. Results:
  - **Day 1:** the menu rows are Pack, Journal, You, Classic view and
    Settings (`day1-menu-844.png`).
  - **After the System is marked arrived:** this is a labelled prep step
    that sets `systemArrived` and `systemAnimationShown`. People is listed,
    and tapping it opens the roster card with the System's "No roster on
    file yet!" line.
  - No page errors.
