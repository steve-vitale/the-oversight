# Terms for the understanding 16, 74811-74826 (w10, written 2026-12-25, before any run)

**Direction, for every figure: A is the base (old), B is the branch (new).
Every difference is B minus A.** Intervals are paired 95%, t over 16 seeds.

The question: does answering a villager's link idea three ways (bind them,
meet them as equals, or not now), together with the ladder reward that never
binds an understanding, make Haven clearly worse? And what do the ties do
when they are used?

These terms are the lead's (approved 2026-12-25), written down before the
first run. They do not change after the results are seen.

## Arms

- A: 73d77a9159 (lead/next, which contains ae55464812), with only
  scripts/policies/playloop.js replaced by B's.
- B: agent/w10-understanding f04859e270:
  - 73230f0362: the ladder's link reward never binds an understanding;
  - 3b37775e52: the three answers, each priced, with shut ways said;
    judgeLink's opts.noRoll for the villager's weighing;
  - 0ac4ec75ec: ontology;
  - f04859e270: the bot revision.
- Both arms run one bot:
  - scripts/policies/playloop.js, git blob
    b2e05bb1c383ef2d4b1bbbcfdade5d008cf9a253 (f04859e270). The bot meets a
    village as equals when that is offered and the pantry holds AFFORD_DAYS
    (5). Otherwise it binds them, unless the card says they'd likely refuse.
    Otherwise it says not now.
  - On A's card there is no equals answer and no "likely refuse" label, so
    the bot binds, exactly as the old bot did.
  - capable.js is the same file in both arms.
- Roots are slim: src, index.html, manifest.json, scripts/sim-harness.js,
  scripts/lib and scripts/policies.

## Runs

- Seeds 74811-74826. No doc or script in the repository names them, and no
  run on D: has used them.
- Play-loop and capable bots, varied landing, 120 days; a won run ends early.
- At most 3 node processes. The package 64 holds two, so this runs one arm
  at a time.
- Observer: measure11, the same file for both arms. It is measure10 plus
  read-only records of ties. Before the first run, two checks:
  - on one seed per arm and per bot, it must match measure10 exactly in
    every shared record;
  - a staged run (M11_STAGE, never a measured run) forms a real link and a
    real understanding. The linked village stages a raid and someone from
    the allied village joins, and each must be recorded with its tie.

## The rule

The branch is blocked from its 64 if, in either bot, either of these is
clearly worse:
- resident-days per seed, counted over the days both arms of a seed share;
- lost Havens per seed.

"Clearly worse" means the paired 95% interval lies wholly on the worse side
of zero. Wins moving either way are reported and investigated, never a
verdict alone. With no clear harm, the 64's terms go to the lead.

## What is reported, by arm

- How many runs end with each kind of tie, and the ties per run:
  - Haven over a village;
  - Haven under one;
  - an understanding;
  - a covenant or trade link;
  - none.
- Food from tribute in (kcal, and the number of payments). Beside it, food
  out: the 1,500 kcal feast for each understanding sealed. Also meals under
  60% of the full day's need.
- Raids by villages tied to Haven at the time of the raid, by kind of tie.
- Joiners from tied villages, by tie at the time of joining.
- The ladder reward's choice: a village, or the shelter when none fits
  (_ladderRewardShelter, +2 housing, reason 'understanding-open').
- Link answers:
  - how often each answer was offered, next to how often the bot picked it;
  - how often each way was shut, and why (they wouldn't bow; regard; the
    feast).

## Named before the run

- The revised bot always takes equals when it can. So a difference between
  the arms partly measures that preference. The read-out shows what the
  option does when it is used, not how often players will use it.
- On A, no villager offers equals, and binding is the only yes. B's binding
  answers carry their price, so the two arms also differ in what the
  villager says.
- Raw outputs stay on D:/owtmp/w10. Only a README and a gzipped summary are
  kept here.
