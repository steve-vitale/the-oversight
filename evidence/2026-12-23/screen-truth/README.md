# What the screen says: blind study 1 gaps (w11, agent/w11-screen-truth)

Base: lead/next 978d5ecbee. Items are in order of how many players hit them.
For each group: a failing control (the proof run against the base files),
mutants killed, and phone screenshots at 390x844 by trusted touch
(`scripts/screen-truth-check.js`, a real new game from the title screen;
any state past that is PREPARED and labelled in the scene).

## B1: cut lines and words never read (all four players)

- A top line cut short now shows "more ▾" over the end of its last line
  (`b1-cut-line-more.png`). It still opens on a tap, and the mark goes.
- systemFeed.js notes every narration line said outside a fight, an arena or
  a talk until a screen shows it in full. A line cut short and never opened,
  or pushed off before any screen drew it, stays unread. The night offers
  "You may have missed (N)" as one row that opens the list in place
  (`b1-night-missed-row.png`, `b1-night-missed-list.png`). First light puts
  what was said overnight on the same strip and list as the broadcast.
- Proof: `scripts/godpath/test-missed-lines.js` (9) and
  `screen-truth-check.js --only b1-missed` (9). Control on base:
  `b1-control-on-base.txt`. Mutants killed: missed-lines-never-noted,
  missed-cut-counts-as-read, missed-opened-unread-again,
  line-cut-no-more-mark, night-missed-row-gone. roads-fire-unhooked was
  moved to the renamed line (castMore became listOpen) and is still killed.
- B2 and T (answers shown only in Messages) were fixed on lead/next by
  w10's 06fb2b3ceb (answers in full where asked). Not redone here.
