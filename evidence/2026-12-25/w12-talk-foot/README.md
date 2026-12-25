# The talk card's foot clears the bottom bar (w12, 2026-12-25; reported by w10)

**Fault (w10).** At 390x736, a long line from the person and two-line
replies put "More replies (1/2)" and "End it" half under the bottom bar.
A covered button cannot be pressed.

**Fix (playloop-haven.js).**
- The talk card pages 3 replies.
- After each draw, wire() measures "End it" against the bottom bar (.pf-foot
  or .pl-foot). While the foot sits under the bar, the card shows one reply
  fewer per page.
- A new line from the person starts at 3 again.
- No reply is lost; the extra ones go to later pages.

**Proof** (`scripts/screen-truth/t-talk-foot.js`, in the standing list).
The scene:
- a real talk opened by touch;
- then, PREPARED and labelled, the talk's state reads as a long line and
  five replies, three of which wrap to two lines.

Results:
- Passes at 736 and 844: "End it" is above the bar and is what a touch on
  it reaches.
- Without the fix it fails: `control-without-fix.txt`. "End it" bottom 733
  against the bar top 672, and a touch there reaches the bar.

**For eyes.** At 736, with a line this long, the card steps down to one reply
a page ("More replies (1/5)", `fix-736.png`). It is pressable but slow to
page through. A further step would be to fold the top line ("Iron Gut ...
more") while a talk is open, which would give back about 90 px. That is a
form change, so I left it for a call.

## Second step (coordinator): the top line folds while a talk is open [needs-eyes]

"One reply a page isn't good enough": replies you cannot see are choices you
do not know you have.

**What changed (playloop.js fireLines).**
- While a talk is open, the evening's top line folds away.
- It is marked unread (playCut), so the night still offers it.
- It comes back when the talk ends, and stays until a press puts something
  new on the top line.
- A top line that must be seen stays during the talk: danger near (a beast,
  raiders, an attack), night falling, someone dead, missing or bleeding, the
  fire out (topMustShow).
- The step down in replies per page stays as a fallback only.

**The rule, tested at 736** (`t-talk-foot`):
- The longest line a page carries: talkCard joins at most 420 characters;
  the scene stages 416 characters with a person's name.
- Three two-line replies plus two short ones.
- The first page holds 3 replies, with "End it" clear of the bar and
  reachable by touch (`fix-736.png`).
- A danger line said during the talk shows on the top line
  (`danger-shows-736.png`).
- "End it" by touch closes the talk and brings the top line back.
- Passes at 736 and 844.
- Control on the batch before this fix: 4 of the 8 checks fail
  (`control-without-fix.txt`). "End it" bottom is 713 against the bar top
  672, the top line is not folded, and it is not back after.
