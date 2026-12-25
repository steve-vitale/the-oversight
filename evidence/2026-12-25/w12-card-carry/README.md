# The Haven card kept the previous person's line: cause and fix (w12, 2026-12-25)

**Cause.**
- playloop.js wireFire sets `fire.pressAt = {id, name, stamp: Date.now()}` on
  every button click inside a line's panel. That includes clicks that only
  move around the panel: opening a person, "Everyone here", Back.
- Those clicks write no new log lines, so the press's news (`items`, the lines
  since `ui.mark`) is unchanged.
- fireLines then called `H.saidHere(news, at.stamp)` with the click's new
  stamp. saidHere took that stamp as a fresh press and wrote the old words
  into `ui.said[vid]` for whoever was open now.
- So the next person's card and their row showed the previous person's answer.

**Fix.** saidHere is now keyed by the press that said the words (`ui.mark`,
which only a press that runs something replaces), not by the click.
Moving around no longer hands the words on. The words stay on the card and
row of the person who said them.

**Proof** (scene script `phone-scene.js`, scene `carry`; real CDP touch).
The scene:
- (prepared) an evening at Haven;
- Haven's people → person A → Ask about... → a topic, and A's answer shows
  on A's card;
- Everyone here → person B: B's card must not carry A's answer.

Results:
- `fix/` (this branch): passed at 390x736 and 390x844.
- `base/` (ae55464812, the control): failed. B's card carried A's answer
  ("A person, maybe 50s: "Home's a feeling, ...").
- `ship/` (1a83c54f23, the ship set): B's card did not carry the line, so the
  ship set does not have this fault. By reading, its playloop.js has no
  saidHere and opening a person resets ui.result. Two things to note:
  - In this run, the ship set's A card also did not show the answer after
    the topic tap, so step 2 failed there. I have not followed that up; it
    may be the scene's tap rather than the game.
  - The ship set's card header shows "Distrustful. (15/100, steady)": the
    trust number, follow-up 4.

**Not covered.** The play-loop UI is not loaded in node, so no mutant can
guard this. The base/fix scene pair is the guard.

**Standing check.** The scene is also in the standing screen-truth list as
`scripts/screen-truth/c-card-carry.js` (`node scripts/screen-truth-check.js --only c-card-carry`).
It passes at 844 and 736 on this branch. Run against ae55464812's playloop.js
it fails: `c-card-carry-control-on-base.txt`, where B's card shows A's answer word for word.
