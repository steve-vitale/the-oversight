# Terms for the package holdout (w10, written 2026-12-24, before any run)

The question: does the whole package that would merge, unvisited villages
feeding themselves (7342a89bfd), far days (0cb7948786 and its follow-ups) and
joining (agent/w10-joining), make Haven clearly worse than the confirmed
lead/next base without any of the three?

These terms are the lead's, written down here before the first run. They do
not change after the results are seen.

## Arms and seeds

- Base: a confirmed lead/next commit containing none of the three. The lead
  names the hash before the run, and it is recorded here.
- Package: that base with agent/w10-joining merged in. The joining branch
  already contains unvisited-food and far-days.
- Seeds 74301-74364, 64 seeds, each arm one process.
  - One earlier run on these seeds (base, play-loop, 74333, an older root) was
    finished and moved aside unread on 2026-12-24 (see
    evidence/2026-12-24/join-reasons). It stays unread and is not used.
  - No other run has used these seeds.
- Bots: play-loop and capable. Varied landing, 120 days; a won run ends early.
- Observer: measure10, the same file for both arms. It is read-only; it was
  checked against measure9 on the far-days 64.

## The rule (unchanged)

The package is blocked if, in either bot, either of these is clearly worse:
- resident-days per seed;
- lost Havens per seed.

"Clearly worse" means the paired 95% interval (package minus base, t
distribution over the 64 seeds) lies wholly on the worse side of zero.
Wins moving either way are reported and investigated, never a verdict alone.

## What we already expect

The 16 on 74201-74216 (base against unvisited-food) showed resident-days
falling from 1554 to 1226 a seed. The fall came from people who no longer
come to Haven: petitioners and applicants who had been fleeing a famine that
only the old flat drain caused (petitioners 48 to 7, village applicants 27 to
8).

If the package fails on resident-days for that reason alone, the rule is not
loosened afterwards. It goes to Steve as his choice: a smaller, honest Haven,
or more real reasons for people to come. Until then it does not merge.

## What is recorded for both arms, so the cause can be seen

- Joins by cause: family, petitioners, village applicants, road, visitors,
  captives.
- Petitions and applications by cause, and how each ended.
- Human deaths per resident-day, by cause.
  - Monster deaths outside per resident-day, with who died and what they were
    doing.
  - Days out per resident, and how much of the going out falls on a few
    people.
- Hunger both ways:
  - Haven's meals against each person's full day's need (eaten/need, and
    meals under 60%).
  - Neighbour villages' famine days, split visited and unvisited.
- Haven's size and stores a head on days 30, 60 and 90.
- Raw outputs stay on D:/owtmp/w10. Only a README and a gzipped summary are
  kept here.
