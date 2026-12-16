# Play loop: a neighbour's fire and the shared ground, on a phone screen

2026-12-15. Trusted touch (CDP `Input.dispatchTouchEvent` with touch emulation on),
Chromium via Playwright, local no-cache server on 127.0.0.1:8760, checkout
`garden-revamp-goals` plus the two fixes below.

## Prepared scene (labelled)

A new expedition (Saul Banks), day 1. Prepared by script, not by play:
- the tiles between Haven and the nearest neighbour (Stonebridge, 4,1) revealed, so a
  Visit can plan there (as the node test `test-commons-deal.js` does);
- Stonebridge's commons set strained (tension 90, rumour stage 2, trust 0);
- 20,000 kcal stocked in the pantry.

Everything after that was tapped: Visit → Set out → Go on (twice) → the fire →
"Talk about the shared ground" → "Offer food for them to back off (2000 kcal)".

## Retained failures

1. **A stale service worker served the 12 Dec build.** The first walk (screenshot 01)
   ran old code with no village choices. Fixed for the proof by unregistering the
   worker and clearing caches; not a game defect (the release script refreshes cache keys).
2. **The ground question's answers were hidden under "More here".** After "Talk about the
   shared ground", the speaker asks "split it, buy us off, or threaten us?" but the three
   rows on screen were still Sit & talk / Share food / Talk about the ground. Fixed in
   `playloop.js` (placeScreen): once the card offers `deal_*` answers, they come first.
   "Leave it alone" is the fourth answer and stays under More (Head home also leaves).
3. **"Our children eat too."** The speaker's line (betrayal.js) put children at a haven
   fire. Steve 2026-11-20: villages are adults only. Now "Our people eat too." Nine other
   lines that put kids in a haven were changed the same way (see the commit).
4. The local server refused connections under the page's parallel data loads (listen
   backlog 5). Restarted with a larger backlog; a tooling issue, not the game.

## Results

| step | screen | state |
|---|---|---|
| at Stonebridge (02) | Sit & talk, Share food, Talk about the shared ground | deal none, pantry 67,250 |
| after the talk, reload + Continue (03 at 390x844, 04 at 390x736) | Propose a split, Offer food (2000 kcal), Warn them off (marked risky) | deal none |
| tap "Offer food" (05) | speaker accepts; the ground choice is gone | deal `tribute`, pantry 65,250 (exactly -2,000), trust 0 → 8 |
| reload + Continue | same | deal `tribute`, pantry 65,250, trust 8 (saved) |

At 390x736 the board, the speaker's message (clipped to a few lines) and all three
answers fit one screen with Head home.

## What this does not prove

- Physical iOS/Android, installed-update and offline gates (PHONE-FRAME.md).
- The screen ordering has no node-killable mutant: `playloop.js` renders nothing in node.
  The engine half is guarded by `test-commons-deal.js` and its six mutants.
