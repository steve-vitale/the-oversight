# The morning after the bearer dies in the night (w11, 2026-12-24)

Found by w5. When the bearer died in the night and someone else took up the
journal, the player got a brief fading card with the new name, then the
ordinary morning plan. Nothing said who died or why. The "who fell" card
(playloop.js fallenCard) was only drawn on the evening screen; a night death
lands on dawnScreen, which never called it.

## Change

- dawnScreen shows the fallen card first, alone, until Carry on. It is the
  same card the evening uses, and it keeps its once-only rule
  (state.lastFall / fallenSeen), so it survives a save and reload and does
  not come back after Carry on.
- The card says of what, using the lineage's cause through departureText
  ("Gina Wilson died of hunger.", "... died in the night."), then the
  engine's own lines, and who carries on ("<name> carries on now." when no
  "picks up the journal" line is in the log).
- A line about something left unfinished goes under it, but only the one the
  same press left in ui.msg. A day given to a village copies villageAgency's
  `spentWord` there on that press (w5's gift branch, not in lead/next yet).
  The Sleep handler clears ui.msg on a new day, so an ordinary night carries
  nothing. The card never reads `spentWord` itself, which is not cleared once
  shown (w5 and the lead, 2026-12-24). spentWord has no day stamp in
  lead/next, so "set on the day the bearer fell" is enforced as "set by the
  press that killed them". Carry on clears both.
- The bearer's own removal (ledger.js removeVillager(oldId, 'killed')) is
  recorded as told by the card, so it is not said again under "Gone from
  Haven" or on the dawn strip.

## Proof (real Sleep, by touch)

scripts/screen-truth/night-fall.js, at 390x844 and 390x736:
- starved in the night (kcal 0, health 1, then Sleep): card first, of hunger,
  who carries on, Carry on on screen with no plan under it; save and reload,
  still first; Carry on gives the plan, and the death is not on the morning;
  a second reload does not bring it back.
- killed at the night's own hook (w5's progDaily hook, then Sleep): "died in
  the night".
- an old spentWord from an earlier day is set before each death; it is not
  on the card, and Carry on clears it (mutant fallen-card-stale-spentword).
- control night with no death: no card, straight to the plan.
- the last bearer: the run ends and the end screen gives the cause.
24/24 at 844 and 24/24 at 736, with b3-departures, b3-gone-and-word,
night-all and b1-missed still passing. test-departures passes 12. Mutants
dawn-fallen-card-dropped and bearer-death-said-twice are killed.

## Found, not fixed (other lanes)

The last bearer's death records the same person three times in the lineage
(starvation, then a null cause, then "the expedition", one villagerId). So the
end screen says "Bearers: 3" and lists "Gina Wilson" three times, and "2 fell
— starvation; the expedition". That is ledger.js succession / game.js
playerDeath('the expedition'); see night-fall-last.png.
