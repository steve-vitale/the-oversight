# Who joins Haven, and why: the unvisited-food fix measured (w10, 2026-12-24)

The fix (7342a89bfd) gives villages the player has not visited a real food day
in place of a flat drain. The question here is who stops coming to Haven
because of it, and whether those left are worse off. No change to the game is
proposed in this folder; the proposal went to the lead first.

## Runs

- Roots: base 46c75f9a97, fix 7342a89bfd, rsn e3c91e7587 (fix plus reasons to
  join), sto 50547f5452 (plus the stores on the join card; its bot reads the
  card's `fed` field, the others read the card's text).
- Panel: 74201-74216, play-loop and capable bots, varied landing, 120 days
  (a won run ends early). Observer measure4 (raw outputs on D:, not kept).
- Observer measure5 adds who joined by which road, each meal against the full
  day's need, every application's outcome with the card it showed, the
  petitions' home villages, and the kin still searching. It was rerun on the
  same seeds and matched measure4's resident-days on 16 of 16 seeds (it changes
  nothing).
- The 64-seed run (74301-74364, base against rsn) was stopped on the lead's
  word: by the merge rule it would fail on resident-days. One run had finished
  (base, play-loop, 74333). It was never read, and it was moved aside unread,
  so seeds 74301-74364 remain fresh for later.

## Findings (play-loop bot, 16 seeds, base to fix)

- Joiners: 153 to 77 in total (9.6 to 4.8 per seed).
  - "Other" are schism and collapse petitioners (`ptn_` ids): 48 to 7. Of
    base's 24 petitions, 20 came from unvisited villages in famine (69 of 81
    people), the hunger the fix removes. Fix: 3 petitions from unvisited
    villages in a real famine, 1 from a visited one.
  - Village applicants: 27 to 8. In base, 10 came from unvisited villages in
    famine and 6 from visited ones in famine.
  - Family: 78 to 62, all of them kin of founding residents. Kin stop looking
    once their owner has left or died: kin whose owner was gone went from 59
    to 91.
- Off-camera hunger, measured as each resident meal against the full day's
  need, is the same: food eaten was 0.903 of need in base and 0.898 in fix;
  meals under 60% of need were 1.7% and 1.9%.
- Stores a head: day 60 22.3k against 22.8k; day 120 15.3k against 21.7k.
- Haven's size, day 30/60/90/120: base 12.1/14.4/17.1/17.0, fix
  11.1/10.4/11.4/12.5.
- Resident-days per seed: 1554 against 1226.
- Human deaths: 25 against 31; per 100 resident-days 0.101 against 0.158.
  The extra deaths are mostly monsters on work outside (villager:monster 10
  against 17).
- Applications with the stores on the card (sto): 125 asks from 27 people,
  12 accepted.
  - 100 refusals had a card saying Haven could not carry one more: stores
    under 20 nights a head (leanReserveDays), while the card showed 2-21
    nights.
  - 12 had a card that said the day's food carries one more; the bot still
    refused them, because it wants 5 days in the pantry.
  - None was withdrawn.
- Capable bot after the fix: no application on any seed.
  - The only push felt is Haven's name. It settles at push/fade (at most
    about 0.37 against a threshold of 1), so it never sends anyone.
  - No neighbour is ever in famine. Visited villages' stores stand still
    between visits (catchUpSim only runs on a visit), at about 7.5k kcal a
    head from day 30 to day 90 on 74201.
- state.sourceTally.join is written only on an accepted application, and
  nothing the player sees reads it.
