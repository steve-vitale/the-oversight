# Someone lying untended at Haven: a standing fact on the Haven card (w12, 2026-12-25)

**Why.** On a bare-pantry day the medic's leaving line ("leaves the sickroom,
though X is still hurt") scrolled past with everyone else's. The play loop
only shows the last three lines of a turn, and that rule stays as it is.
Someone lying sick or hurt at Haven with nobody there to tend them is a
standing fact, so it now shows where the player already looks, for as long
as it is true.

**What.**
- `havenUntended()` (havenLife.js) lists who at Haven is sick, or under 70 HP.
  It returns an empty list:
  - while anyone at Haven tends (campHealerId: the medic on duty, the player
    with the skill, anyone trained, or hands that close wounds), so
    "nobody tending" is never said while someone else is;
  - when the player is not at Haven, since they only know it by being there.
- The Haven's people line's right-hand text reads "1 hurt, untended" (or
  "2 sick, untended"). Opening the line shows the sentence first, naming who
  (firstRef). There is no new view.
- A fix rides along: "A word from A" is now named by firstRef as well.

**Proof.**
- `scripts/godpath/test-untended.js` passes 10/0 on seeds 7 and 42. It checks:
  - nobody is shown while a medic, a doctor off duty, or a player who can
    tend is at Haven;
  - fever counts as well as wounds;
  - the player away from Haven sees nothing;
  - the fact ends when the medic comes home;
  - it also works through the real post rule (a selfish medic leaving on a
    bare day).
- Five mutants, all killed (by hand with the same check): untended-medic-home-shown,
  untended-known-away, untended-fever-unseen, untended-hurt-unseen,
  untended-duty-only.
- The play-loop text (playloop.js) is not loaded in node. The phone scene
  below is its proof.

**Phone** (`phone/`; the scene script is `phone-scene.js`, run with `post`
and `UNTENDED=1`).
- The scene is the busy-day post trace, prepared:
  - a selfish medic on a bare pantry;
  - one resident at 45 HP, held in talk so that the medic decides first (in
    play, a medic still at Haven patches a hurt walker on their way out, and
    they go too);
  - everyone else is free to leave.
- The scene then taps through the day with CDP touch (Stay and tend Haven,
  Around Haven, Rest, Rest).
- Passed at 390x736 and 390x844:
  - the line reads "Haven's people · 1 at the fire · 1 hurt, untended";
  - opened, it reads, for example, "The person in their 40s lies hurt, and
    nobody at Haven is tending them." (the landing differs between runs; an
    earlier run's "The man in his 40s, with freckles, lies hurt, ..." shows
    the comma that now closes an aside before the verb);
  - the page height equals the viewport at both sizes, and there were no
    page errors.
- A first version put the name in the line ("The person in their 50s: nobody
  tending"). At 736 that squeezed the line's own name to "Haven's pe...", so
  the count went into the line and the name into the sentence.

**On the screen batch (agent/w12-screen-batch, without the post rule).**
- test-untended runs 8/0. Its post-rule section runs only where the post rule exists.
- The standing scene `scripts/screen-truth/u-untended.js` is prepared with the medic out on a trip and one resident at 45 HP. It passes at 844 and 736.
- Without the change it fails: `u-untended-control-without-change.txt`.
