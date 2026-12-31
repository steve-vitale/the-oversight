#Party combat: the main action area has a fixed budget. A bounded ally/hurt/
down summary stays visible; Party/actions opens full names/health and extra
commands inside the board. Individual party rows must not push Wait beneath
the bottom menu. Both phone heights have actual entry/movement/Wait/Strike/
Continue/escape receipts in release-party-phone-*-r5; text remains at least12px.

 One phone screen for play

Large-battle scale iteration(local2026-10-18): Steve: “If we have a fight with
that many people, we need to show it on a denser grid that fits the scale, and
make the monster even bigger.” The initial implementation uses24x24 for a
coalition of10+ real volunteers, with a true10x10 titan footprint. Humans take
one small cell; repeat name labels are hidden on these fields, while individual
accessible actor names and turn narration remain. The bearer keeps its gold
marker and44px dpad/action controls. These sizes are implementation choices,
subject to actual play and Steve's visual review, not a quoted numeric design.
Attack reach, telegraphs, collision and target selection use the actual body.
Normal fights and Table trials keep their ordinary geometry. No zooming or
scrolling between battlefield and actions is introduced.

Steve,2026-10-18: “It needs to be playable on one screen. Nobody wants to
scroll back and forth to move and take actions then up to see.”

The field uses one bounded viewport. Header/time and survival resources stay at
the top; the square board takes the remaining space; one message area and the
movement/action row stay above the bottom menu. Food keeps the largest resource
bar. Movement and primary actions have44px touch targets. Grid cells scale with
available space and the actual rendered row/column count, including titan boards.

## Where information goes

- The message area is the one place for current narration, conversation, action
  feedback and ambient notices. Speech bubbles and floating toast stacks are
  routed there on phones. Recent messages are retained behind Messages.
- A live combat warning stays pinned within that area while the current
  actor/action/result can render beneath it. A warning must not replace every
  subsequent enemy action. Combat turns still use the real asynchronous driver.
- Decorative screen effects stay clipped to the board during phone field play.
  Letterbox bars are hidden there; HUD, current notices and thumb controls remain
  visible. Entry messages use concise counts; actors retain individual names.
- A person card shows in the message area; its actions move beside the pad.
  Conversations and contests put their real choices in that same action row.
  Choices page without scrolling or rerendering/querying the engine. Browsing
  must not change text, available replies, time, calories or RNG.
- Pack, Place, extra Actions, Menu and message history open deliberately in the
  board area. Long management/history lists and text inside the bounded
  message area may scroll internally. Character-count pagination does not
  guarantee a readable fit on every font size or phone.
  They never cover the movement pad, message area or main action row. Moving
  closes tools and returns the visible board.
- Required progression choices/endings retain their explicit game surfaces.
  Ordinary notices must not become new modal dialogs. Preserve unknown names,
  learned warnings, equipment and ability eligibility; this layout grants none.

Primary combat controls retain Strike, Study and Wait. Target selection gives
Cancel and target choices priority, with the remaining targets available from
Targets. Other earned actions remain under Actions. During conversation the
action row contains the real reply buttons and a More choices pager; long
replies receive more space. The buttons keep their original handlers.

The implementation is mountPhoneField/decorateFieldMessage in app.js and the
scoped field-layout CSS. The other mobile/desktop styles also serve onboarding,
tent, history and management views; their old in-flow comments do not define
the current field layout.

## The board is the game; the play loop is opt-in (2026-12-31)

Steve 2026-12-31: "Lock tiles, build for real." The tile board (the classic
field with the agreed green sketch and the tile day, docs/GAME-FORMAT.md) is
the default phone screen. The play-loop overlay below draws only when
Settings > Journey screens is on (localStorage oversight.playloop = on); its
code and systems stay. The tile day's own touch proof is
scripts/tile-day-browser.js (one whole day by CDP trusted touch at 390x844 or
390x736 with --height: dawn place pick, sighting card, stay picks, far walk on
the world band, homecoming at the fire, a person at the fire, Sort the haul,
Sleep, the next dawn; one screen at every stage, at most 3 thumbs, any caught
[tileday] warning a failure). It is not yet the retained phone-frame witness:
the retained recipe below still plays the play loop (it switches Journey
screens on), so it proves the opt-in overlay and the classic fight, talk and
pack, not the tile day. Moving the witness to the tile day is open work
(ledger C55).

## The play loop's phone screen (2026-12-14, opt-in since 2026-12-31)

Steve approved the play loop on 2026-12-14. Dawn (the map and what the day is
for), each place on the route (a painted scene, what you know of it, its
choices), the evening at Haven and the night are one phone screen each
(src/js/playloop.js, src/css/playloop.css). A monster on the place is met in
the place screen; its fight, a conversation and the pack open in the classic
field described above, so that field's rules still hold for them. On a short
phone (max-height 760px) a place gives its scene less height, and less still
under a news card, so its choices and the way home stay on the one screen.

## Repeat the actual phone proof

Both 390×736 and 390×844 are required. Use trusted touch input and hit
testing; no automatic scrolling or desktop clicks for core controls. Since
2026-12-16 (ledger C16) the repeatable recipe is
evidence/2026-12-16/phone-frame-playloop/replay-r1.js, a node script. It
serves the checkout from a disposable loopback server (no HTTP cache, no
service worker), opens a headless Chromium phone (touch, coarse pointer, no
hover) and plays one day by CDP touch at each control's centre, refusing a
control that is off screen or covered. Controls are chosen by role and data
attributes (data-pl, data-pl-kind, data-pl-act, data-pl-vc, data-pl-sd,
data-pl-fc, data-pl-menu, data-wear-acc, data-cid, data-reply-page), never by position, so new choices
on a screen do not break it.

Its prepared scene is labelled in the receipt: a new village, the map marked
known, one worn accessory taken off with the game's unequip, the first other
village moved onto the first stop of the first two-stop plan (whose way in is
open ground) and caught up by the game, a monster set on the second stop and
kept to its ground (lairOf); saved, then entered by its Continue button. A
new village is tried up to 20 times until such a plan exists. Math.random is seeded before load (the seed is in the
receipt). After that it only taps (and swipes once inside the opened pack
list and the More here list): no gameplay helper calls, no grants. It records
actual response bodies, trusted touch events, frame geometry and state at 17
stages:

dawn map; dawn choice; travel; village card (one of the other village's own
choices, Sit & talk when offered); place action; pack open; pack worn (Wear
and its effect); monster met in the place; zero moves, one action (the fight
runs in the place scene: its moves spent on stated steps, then Hold still is
left); Wait resolved; escape (Run, fled); evening at Haven; conversation choices; paged choices; real
reply; night; Continue after reload (a fresh page on the saved dawn).

`PLAYWRIGHT=<playwright package> node evidence/2026-12-16/phone-frame-playloop/replay-r1.js [outDir]`

writes receipt-736-r1.json and receipt-844-r1.json (a failing run keeps its
partial trace as receipt-<h>-r1.failed.json) and one screenshot per stage
under PF_SHOTS (default outDir/shots). Then refresh the retained witness:

`node scripts/phone-frame-proof-update.js <736-receipt.json> <844-receipt.json>`

Run quick/full normally. check.js includes godpath/test-phone-frame-proof.js.
It checks all current boot inputs, the recipe and the validator, exact
receipt bytes, both viewport budgets, each stage's screen and its regions
(scene, message, choices; the classic field adds its lower menu) inside the
viewport and in order, trusted touch/coarse/no-hover evidence, real travel
a village card choice at the stop that costs time and changes the message, a
real action at the place, a Wear that changes what is worn, the monster
drawn in the place, the fight in the place scene (no step offered at zero
moves, Hold still offered), a Wait that hands the whole turn back with steps
offered again, an escape that fled, the evening at Haven, reply paging that
changes nothing, a real reply, and Continue in a fresh page landing on the
saved dawn. Rejection fixtures: the old field-screen receipt
(evidence/2026-11-28/assignment-refusal/standard-736-r1.json), a tampered
receipt, a missing stage, a 3693px scrolling page, a scene clipped behind
the message, stale playloop.js bytes, paging that costs kcal, an untrusted
touch, a village card never chosen or free of time, a fight on the classic
field grid, zero moves still offering a step, an escape that never fled. Mutants phone-proof-missing-stage and phone-proof-tampered-receipt
must be killed. Do not hand-edit proof hashes or relax the assertions. New
runtime inputs require new actual browser runs, just as observer changes
require real neutral measurement panels.

Inspect screenshots too. Geometry alone cannot prove readability or cadence.
The first 2026-12-16 736 run lost one response body (the Network domain dropped climates.json on one load; the input was matched on a later load). Such a drop is recorded in netFailures, never hidden; the current receipts have none. Every required
input is captured on a later load and matched. Earlier field-screen
receipts (phone-frame-replay-*-r5, release-placement-frame-*-r4,
assignment-refusal standard-*-r1) remain history for the classic field.

These are Chromium phone-emulation checks, not physical iOS/Android installation,
safe-area, suspension, audio or full content coverage. Follow
PWA-RELEASE-CHECKLIST.md separately for primed-cache upgrade/offline/rollback.
