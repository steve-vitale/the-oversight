# Village detox: terms, written before any code or run (w11 2026-12-26)

The lead's decision (b): agent decision, not Steve's words. The village does
the detox the way it cooks, by a resident who knows the preparation.
Knowledge sits on the person, not in a flat rule, and villagers and the
player are treated the same. Only once that works does cassava move to
needing its detox.

The lead's rulings on this proposal (agent decisions, recorded 2026-12-26):
the work takes no work part, as the pot takes none, but the cook must be at
home that night. It uses the same step function as the player's detoxFood,
and the bearer's verb uses the same knowledge bar. Toxin wording stays in
game terms: the danger can be named ("cyanide"), but there are no real-world
dose or amount figures, and no real preparation guidance beyond the game's
own steps.

## What the game does today (read from the code at lead/next 76a0f69ae8)
- The village pot: each night, villageEats picks the cook (villageCookId:
  the resident at home who knows the most plants; "knowledge is the
  credential"). pantryDraw cooks the needs-cooking food at the village fire
  (fireCooked). It costs no one's work part.
- Undetoxed food (needsDetox) is unprocessed. It never enters the pantry;
  the bearer's hauls leave it on the counter (prepStash, game.js staging).
  Villagers' own foraging comes home as kinds (foodStore catchKind), never
  as cassava rows. Garden harvests are pantry kcal. So the counter is the
  only place an undetoxed root waits.
- The detox itself (food.js detoxFood) has two steps from the plant's data:
  grate and set to ferment (startTicks), then after its days press and roast
  (finishTicks) into what keeps (into, keepsDays). Only the player can do
  it. The player's verb (journeys.js) shows for any identified root, with no
  knowledge asked.
- A resident knows a plant through plantKnownBy: home-region familiarity,
  plants learned during the run, and occupation background. That is the
  same knowledge they can teach, and teaching gives the bearer codex L2,
  "prep known". So for the bearer the matching bar is L2 or prepKnown, the
  same bar itemPrepFor uses before it shows a preparation.

## The change (proposed)
1. In the nightly meal, the cook works the counter before the pot, if the
   cook knows the plant (plantKnownBy) and is at home that night
   (villageCookId already skips anyone away or sick; this is checked again
   at the step). Stacks that are ready to finish are
   finished first; then any not yet started are started. These are the
   detox's own two steps and days, through one shared step function with
   the player's detoxFood. A finished stack is finished food and goes to
   the pantry, where the meal can draw it that night. If the cook does not
   know the plant, nothing happens and the root waits. If the hearth is
   cold, nothing is roasted (the finish step needs the fire); starting the
   ferment needs no fire.
2. Like the pot, this costs no one's work part. One line in the day's log
   names the cook and what they did: "{cook} grates the cassava and sets it
   to ferment" / "{cook} presses and roasts the fermented cassava: Garri".
3. The bearer is held to the same bar. Their detox verb shows only when
   they know the preparation (codex L2 or prepKnown). This also stops the
   verb from hinting at bitter manioc's learned danger at L1 ("If you don't
   know, it doesn't show."). Below the bar, the row says nothing new; the
   root can be left on the counter for someone who knows it.
4. Then cassava gets back its own detox block (soak, ferment, roast into
   garri: the data from 43d5c0c2a3), and its rawNote is dropped, since its
   undetoxed warning is the detox one.
5. Not in this branch: the measuring bots' own detox verb (held for the
   final bots, the lead's call 3).

## Proof before measuring
- Prepared tests, with labelled scenes, using lib.js:
  - A cook who knows cassava turns a counter stack into Garri in the
    pantry, over the detox's days.
  - A cook who does not know it leaves the stack untouched.
  - A cold hearth does not finish the stack.
  - Days are not skipped.
  - The meal draws the Garri that night.
  - The bearer's verb is hidden at L1 and shown at L2.
  - Failing control: the cook step switched off, the stack stays on the
    counter.
- Mutants: the knowledge check removed (any cook detoxes); the finish moving
  to the pantry removed; the player's gate removed.
- Screen: the counter row at L1 shows no detox verb; at L2 it shows the
  verb; the village line appears in the log. Both heights.

## The 16 (Sahel named cohort)
- Arms:
  - A = lead/next 76a0f69ae8, which has manioc (c) merged: cassava is on
    plain cooking.
  - B = this branch: the village detox, the bearer's bar, and cassava
    needing its detox.
- Both arms carry the same bot files: the held bot branch
  agent/w11-pack-eat-bot, which has the item-by-item eater e46042fc01 and
  stand-home d058ce808c, the same bots as the manioc 16. It is merged
  without a commit into each arm's scratch worktree, and nothing of it is
  committed to B. (The old overlay patch no longer applies to lead/next's
  policies; merging keeps lead/next's own policy changes.) Neither arm's bots
  have a detox verb (held for the final bots).
- Policies capable and playloop. 120 days. Sahel landing. 16 seeds:
  726301-726316, which are not goal or confirm seeds. Both arms are run
  under one collector (the armprobe6 shape), with counts added for the
  cook's detox steps.
- Read, per policy, B minus A:
  - Hunger: hungry resident-days, plus the 95% interval of resident-days
    over the 16 pairs.
  - Staple share: cassava and Garri kcal as a share of the village's
    eaten kcal, and of the bearer's.
  - Detox counts: started, finished, waiting on the counter at day 120,
    and stacks spoiled before the finish.
  - Guards, as before: resident-days must not fall past its interval;
    lost Havens and bearer deaths must not rise. Wins are reported, and
    movement either way is investigated.
- Expected, if it works: the staple share in B comes back near A's
  (cassava eaten through Garri instead of cooked), and hunger does not
  rise against A. If the share stays near zero, the cause is read from
  the detox counts (cook does not know it; spoiled before finishing;
  never on the counter) and reported before any change.
- Nothing is tuned on these seeds.
