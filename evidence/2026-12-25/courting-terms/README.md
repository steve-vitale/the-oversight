# Terms for the courting 16 on 74901-74916 (w10, written 2026-12-25, before any run)

**Direction, for every figure: A is the base (old), B is the understanding
branch (new). Every difference is B minus A.**

The question: when a player courts a neighbour by ordinary means, does
the understanding branch (a link idea answered three ways, the ladder's
reward that never binds an understanding, and the words that say why
equals is shut) make Haven clearly worse? And what does courting cost and
return?

The understanding 16 (74811-74826) showed no clear harm, but the bot
almost never reached regard 10, so equals was offered 6 times, taken once
and shut on regard 55 times. It could not judge understandings. The lead
(2026-12-25): no 64; a courting bot, and 16 fresh seeds, exposure first.

## Arms

- A: lead/next 12b2eed1e9 (batch 36).
- B: agent/w10-understanding 67097c83e1, which merges 12b2eed1e9. It differs from
  A in src only in three files, the understanding branch: metaProgression.js (the
  ladder reward), bond-initiation.js and hierarchy.js (three answers;
  judgeLink's noRoll for the card's ways), and the regard words.
- One scripts/policies/playloop.js in both arms, blob 9f1c43c721 (B's file):
  the play-loop bot with linkAnswer (equals when offered and the pantry
  holds 5 days, else bind unless the card says they'd likely refuse, else
  decline) and the courting habit, PL_COURT=1 in both arms:
  - while a neighbour is wary (the card offers no codex), share a day's
    food (700 kcal) when the pantry holds 5 days;
  - once the card offers their codex, sit with it, and come back to it no
    sooner than 7 days later.
  It reads only the card, the pantry line and the day. In A no link idea
  offers equals, so linkAnswer only binds or declines there.
- The bot was changed for this branch. Base plays with it too.
- capable.js the same in both (blob 8c70d57904); capable does not court.
- Slim roots as before.

## Seeds, bots, observer

- Seeds 74901-74916, never run before on any root.
- play-loop (PL_COURT=1) and capable; varied landing, 120 days.
- Observer measure12: measure11 plus the cost of courting (food shared,
  codex sittings, guest meals, first day each neighbour reached trust 10
  and regard 10, the most regard reached, and regard gained by source).
  Neutrality: measure12's output equals measure11's but the court record,
  checked on 74411 (play-loop, the branch's tree before the batch 36 merge,
  courting off): identical. The opposite check (courting on, same seed)
  records 19 codex sittings, five neighbours reaching regard 10, and regard
  by source (broadcast, gift, codex, visit).

## Exposure first: the stop rule

In B's play-loop runs: understandings offered (equals on a link idea),
taken, and held at the end of the run. **If fewer than 8 of the 16 runs
hold an understanding at the end, stop and report; read no guard.**

## The rule (the standard one)

B is blocked if, in either bot, either is clearly worse: resident-days per
seed over the days both arms share, or lost Havens per seed. Paired 95% t
interval over the 16 seeds wholly on the worse side of zero. Wins are
reported, never a verdict. If it leans the wrong way without being clear,
16 more once (74965-74980), read together.

## The cost of courting (reported, never tuned)

- Food shared to bring each courted neighbour to trust 10, and days from
  first contact to trust 10 and to regard 10.
- Codex sittings and return visits.
- What an understanding returns (guest meals taken, raids by an ally, the
  feast's 1500 kcal) against what being over them returns (tribute in,
  raids by those under Haven), per seed.
If an understanding is never worth what it costs, that is a design finding
for Steve, not a number to tune.
