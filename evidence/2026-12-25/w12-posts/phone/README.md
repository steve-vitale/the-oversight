# w12 posts: the medic's line on a phone (2026-12-25)

Script: phone-scene.js (`POSTQUIET=1 PLAYWRIGHT=<pkg> node phone-scene.js <checkout> <out> post 390x736`).
Disposable loopback server, service worker blocked, headless Chromium phone,
CDP touch after a hit test. Served bytes hashed in each receipt.

Prepared (labelled in the receipt): a new expedition by touch through the
start screens; then midday at Haven, a nurse holds the medic duty, nobody
sick or hurt, the pantry emptied, the medic's outdoor pick set ready
(FORAGE, one node out) and the danger read pinned to 'go'. In the quiet run
everyone else is held in talk (v.engaged) so only the medic decides. Then
only taps: Stay and tend Haven, Around Haven, Rest; the game's own villager
turn decides.

Quiet run, both sizes: the line is on the Haven screen right after the
medic's own departure line (07-post-line-*), one screen, no page errors.

busy-FAIL (kept): the same without holding anyone. On a bare pantry nearly
everyone heads out in the same Rest, and the Haven screen shows the last
three lines of a press (playloop.js lately()); the medic's line was 13th
from the end and is not on screen. It is in the log and the classic view.
This is the play loop's display rule for every Haven line, not changed here;
it means the post line can go unseen on exactly the days it matters most.

The first pilot runs (kept only in this note) found that the line was said
before the medic or keeper had actually gone: the keeper's danger check
could still keep them home after the line and the count. Fixed in the same
commit as this folder: the line and the count now wait for the departure
in that turn.
