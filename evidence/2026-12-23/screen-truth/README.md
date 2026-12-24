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

## B3: who left or died, and why (p1: 12 to 11 and nothing said)

- Every removal passes betrayal.js removeVillager, which now keeps a
  departure record (noteDeparture). The night shows "Gone from Haven" with
  one line each (`b3-night-gone.png`: "Vera left Haven for the wild, alone.",
  "... was killed by a beast."). Anyone who goes after the night's list
  leads the first-light strip (`b3-dawn-gone.png`). Each line is said once.
- Kept to what Haven would know: the cause comes from registerDeath when
  there is one; an ambush victim only "went out and did not come back"
  (the murder stays a case the player hears of later); a leaver "left for
  another village", never which one; names are the knowledge-gated
  displayName ("A person, maybe 40s, ...").
- A death at Haven still brings the first-grave choice first at first light
  (`b3-dawn-grave-first.png`); the strip shows once that is answered.
- Proof: `scripts/godpath/test-departures.js` (9: a lethal hurtVillager, a
  real leaverLands, simNpcAmbush with its outcome forced to killed, an
  exile by severMembership) and `screen-truth-check.js --only
  b3-departures` (7). Control on base: `b3-control-on-base.txt` (node:
  departuresTake missing; browser: 3 fail). Mutants killed:
  departure-never-noted, departure-ambush-named-killed,
  departure-cause-dropped, night-gone-section-hidden.
