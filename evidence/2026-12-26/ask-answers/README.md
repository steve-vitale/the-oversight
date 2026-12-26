# One ask answers the blow that is coming (w14, 2026-12-26)

**What was wrong.** On your turn the card holds at most two asks of the people with you. When a beast had already wound up on one of them, both places could go to other asks, and the hold that answered the blow was dropped without a word. The carry also read as a rescue when the blow would follow the person anyway: a direct blow lands on whom it is aimed at, wherever they stand.

**What changed.** One of the two places goes to an answer to that blow: the person holds, or a carry gets them off the marked ground before it lands. Worse hurt first when two blows are coming. The rest wait and come up once one is used. The carry says "The blow still lands." or "Out of the blow's way.", read from the same test of where the blow lands as the rule. How blows land did not change.

**The count before building.** The card-playing bot (`playloop`, seeds 719401-719408): 498 turns with people alongside, 21 of them with a blow on its way to one of them (14 fights, 6 seeds). The hold was on offer every time. So the fault is real by the rule but did not show in bot play, and no 16-seed panel was run: it could not have told us anything.

**Proof.** `scripts/godpath/test-party-orders.js` (91 checks; on the old code 8 fail; `--control-blow` fails 7). Six mutants in `scripts/mutants.json`: coming-blow-gets-no-answer, only-carrier-loses-the-carry, better-off-asked-first, carry-dodges-what-finds-you, carry-silent-about-the-blow, carry-comes-too-late. Phone scene `ask-answers` (prepared: a blow at someone hurt, at someone else, and on marked ground; the longest names) at 390x736 and 390x844, whole on the card and under More choices.

**Not shown.** That it changes how a run ends. Nobody has yet met it in an unprepared fight.

`hurt-736.png`: the blow still lands. `ground-736.png`: out of its way.
