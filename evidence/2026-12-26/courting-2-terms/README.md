# Terms for the second courting 16 on 75301-75316 (w10, written 2026-12-26, before any run)

**Direction, for every figure: A is the base (old), B is the understanding
branch (new). Every difference is B minus A.**

The question is the one the first courting 16 could not answer (it hit its
stop rule: 5 of 16 runs held an understanding, and equals was never
picked, evidence/2026-12-25/courting-results). When a player courts a
neighbour and meets them as equals when they can, does the understanding
branch make Haven clearly worse? What does courting cost and return?
Those 64 runs stay unread, and their seeds (74901-74916) are not reused.

## Arms

- A: lead/next d53a245ff0 (with the joining branch).
- B: agent/w10-understanding 775125ba0e, which merges d53a245ff0. In src
  it differs from A only in bond-initiation.js, hierarchy.js and
  metaProgression.js: a link idea answered three ways (bind, equals, not
  now) with what each closes said before the pick; the ladder's reward
  never binds an understanding; the regard words.
- The same bot files in both arms, B's: scripts/policies/playloop.js
  (blob e583c700c3) and scripts/policies/courter.js (blob 71d48ec31a).
  capable.js (8c70d57904) and competent.js (2c1dced9ac) are the same in both
  checkouts.
- Bots: **courter** (PL_COURT=1) and capable, 120 days, varied landing.
  The courter is the play loop with three habits, read only off the cards.
  - It takes equals when the card offers it and the pantry holds a week.
  - While the bind answer says "Never equals after", it answers "Not now".
  - It shares a day's food at a wary neighbour's fire when the pantry
    holds a week.
  - It works both in the play loop's talk and in capable's held
    conversations, which answer most link ideas and rank bind first.
  - In A no card offers equals or says "Never equals after", so the courter
    plays exactly as the play loop there.
  - The bot was made for this branch. Base plays with it too.
- capable does not court (unchanged).
- Slim roots as before (git archive; B's bot files copied into A's root).

## Seeds, observer

- Seeds 75301-75316, never run before on any root. Extension, if needed
  under the rule: 75317-75332.
- The probe that preceded this ran on throwaway seeds 75201-75204 (B only,
  exposure read only): 4 of 4 runs held an understanding at the end.
- Observer measure12p (sha1 c3bba48364): measure12 plus the pantry (days,
  kcal) at each link answer and, at the end, the day each village first met
  Haven at its fire (its lore of Haven, read from the store). Neutral: on
  74905 its output equals measure12's apart from the new fields, and four
  replays reproduce the first 16's runs exactly.

## Exposure first: the stop rule

In B's courter runs, count understandings offered (equals on a link idea),
taken, and held at the end. **If fewer than 8 of the 16 runs hold an
understanding at the end, stop and report which step runs out, and read no
guard.** The steps: never met, never trusted, never offered, or offered
and passed up.

## The rule (the standard one)

B is blocked if, in either bot, it is clearly worse on either of these:
- resident-days per seed over the days both arms of a seed share;
- lost Havens per seed.

"Clearly worse" means the paired 95% t interval over the 16 seeds lies
wholly on the worse side of zero. Wins moving either way are reported and
investigated, never a verdict alone. If a result leans the wrong way
without being clear, run 16 more seeds once (75317-75332) and read them
together.

## Also recorded

- The cost of courting: food shared, codex sittings, guest meals, feasts.
- The first day each neighbour reached trust 10 and regard 10.
- Regard by source.
- Link ideas by the gate that shut equals.
- The pantry at each link answer.
- Ties at the end, tribute.
- How many neighbours were met while still wary: trust 10 first seen later
  than the day after they first met Haven at their fire (the first sitting
  alone usually lifts trust past 10; food for trust is an option only for
  the others).

Raw outputs stay on D:/owtmp/w10. A README and a gzipped summary are kept
here.
