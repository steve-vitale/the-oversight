# Membership's line and the stash's Take buttons in the play loop (C7/C8, world lane, 2026-12-28)

The classic Haven panel had three things the play loop did not show:
- the membership line (who is away, "still ours", what membership means);
- the stash's Take buttons (materials, spare tools, armory, armor, pharmacy);
- the caches panel's draw-one Take.

Place's "Waiting at Haven" pointer also told play-loop players to "open Place", which the play loop does not have.

## What changed

- havenLife.js `havenAwayRow` (hook in the knowing lane's file): a dim line under the fire's business, "Away tonight: <names>". Its sub reads "Still Haven's, no check-ins: pantry share, codex, "one of ours", cast" (membership.js `awayMembers`, `memberBenefits`). It cannot be pressed.
- membership.js `havenPointerTick`: the one-time line now says the decision is answered at the evening fire, or in the classic view on the Haven tile under Place. Each decision `havenDecisionsWaiting` names already has a play-loop answer:
  - applicant, counter, raid (war party), global (watchers) and national are fire asks; the test checks each of these;
  - accord and link are link asks;
  - the river trader has its own card;
  - the Table is a standing row.
- storage.js `stashRows` (a pure read) and playloop-pack.js (hook in the field lane's file): the pack gets a "Haven's stash" line while the stash's gate is open (`havenStoresAccess`). Its rows call `takeMaterial(id, 5)`, `takeTool`, `takeWeapon`, `takeArmor` and `takeMedicine`, each with its own gate and weight check.
- fieldStores.js: standing on your buried stash, the place offers "Take one <thing> from it" under More here (`takeFromCache(cache, idx, 1)`, with its own place gate).
- cutInfo was already reached: game.js's area actions call it, and the play loop's place screen uses those labels.

## Proof

- `scripts/test-haven-membership-play.js`: 12 checks.
- `scripts/test-stash-takes-play.js`: 9 checks.
- Mutants killed:
  - membership-away-unshown
  - membership-away-pressable
  - membership-pointer-classic
  - stash-rows-unshown
  - stash-rows-empty-bottle
  - cache-draw-unoffered
- `scripts/godpath/test-discoverability.js`: the pointer's wording was changed on purpose, and the test's expected text was updated to match; it still passes 25/25.
- Browser, by trusted touch (`scripts/screen-truth/world-haven-stores.js`, scenes world-away-fire and world-stash-take): 390x844 and 390x736 both pass.
  - Shots: world-away-fire.png, world-stash-open.png, world-stash-taken.png, and 736-*.png.
  - Failed pilot kept: pilot1-no-people-line-error.png. The scene had tapped the list button, which only exists once the people line is open.
- The pack's stash wiring is proven only in the browser. mutation.js runs node tests, and the pack screen is DOM.

## Folded into one paragraph (2026-12-28, after the lead's merge at 03010408f0)

The lead pointed out that the "Away tonight" row and the knowing lane's who-is-out paragraph (71c4d04354) said the same thing in two places. There is now one paragraph:

- `havenAwayRow` is removed from havenLife.js.
- playloop-haven.js `outLines` (knowing's paragraph; this edit is owned by world) now adds the people membership.js `awayMembers` counts and the trips don't. The clause reads "Away for Haven: <name> at <fire>'s fire, back in 3 days".
  - The phrasing depends on why they are away:
    - lent to another fire;
    - with the raid on X;
    - defending X;
    - trading at X;
    - at the parley with X;
    - healing from the raid;
    - on an expedition.
  - It follows their own trips and work you asked, and comes before the unheard.
  - Someone already on a trip is said once, as their trip.
- The benefits list ("Still Haven's, no check-ins: pantry share, codex, ...") read as mechanics. It is now one sentence, "Haven still feeds them.", said only when `memberBenefits` has the pantry share.

Proof:
- `scripts/test-haven-membership-play.js` checks the real screen (scripts/lib/playloop-html.js). It passes 13/13 on seeds 7, 3 and 42.
- Mutants killed: membership-away-unshown (now on outLines), membership-away-said-as-mechanics, membership-away-said-twice. The old membership-away-pressable mutant guarded the removed row and is replaced.
- Browser, trusted touch: world-away-fire passes 4/4 at 390x844 and 390x736. The shots above are replaced.
