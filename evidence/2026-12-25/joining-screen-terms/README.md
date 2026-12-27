# Terms for the joining screen, 74601-74616 (w10, written 2026-12-25, before any run)

A 16-seed screen of the whole package against the confirmed base. It runs
before the package holdout (evidence/2026-12-24/package-holdout-terms) and
does not replace it. Nothing here is a merge verdict. It looks for a clear
fault before the 64 is spent, and gives early leads that the 64 must confirm.

## Arms

- Base: ae55464812 (lead/next, confirmed by the lead), with only
  scripts/policies/playloop.js replaced by the package's.
- Package: agent/w10-joining bdb4e4b6ad. Its src, data and harness are the
  package tip's. Later commits on the branch before the 64 change only
  mutants.json, tests and evidence, and are recorded in the 64's terms.
- Two arms only. A third arm (the package with the bot's old pantry rule on
  joins) differed only in the bot, so it is left out. Every part of that rule
  was in playloop.js, none in game code. It runs later only if the package
  shows a join effect that needs explaining.

## The same bot in both arms

- scripts/policies/playloop.js, git blob 12c8307f94f927242394c3ba5012a9d90e372948.
  It is ae55464812's file with two rules changed:
  - the petition vote counts the petitioners in;
  - the join answer is the card's own. That is the fed field, or on a card
    with no field (the base) its words, which come from the same
    foodSupports(1).ok.
  It keeps w8's creek-water rule and w14's striking rule.
- scripts/policies/capable.js, blob 8c70d57904a4e36b2228160c07746bf54d52b767,
  the same in both commits.
- Harness: each arm's own scripts/sim-harness.js. The package does not change
  it.

## Runs

- Seeds 74601-74616. They are fresh, and nobody else uses them.
- Play-loop and capable bots, varied landing, 120 days; a won run ends early.
- Observer: measure10, the same file for both arms. It was checked
  observer-neutral against measure9 on 256 runs of the far-days 64.
- At most 3 node processes.

## What is read

- Deciding measures, as in the holdout: resident-days over the days both
  arms of a seed share, and lost Havens. Each is given as a paired 95%
  interval (package minus base, t over 16 seeds).
- Beside them:
  - wins and deaths per 100 resident-days, with paired intervals;
  - monster deaths outside, who died and what they were doing;
  - days out per resident;
  - joins, petitions and applications by cause, as raw counts unless an
    interval is given;
  - hunger both ways (Haven's meals against the full need; neighbours'
    famine days);
  - Haven's size and stores a head on days 30, 60 and 90.

## Known limits, named before the run

- The play-loop bot's lair fault (w9, playloop.js chooseKind spot rule): once
  Haven is well fed, the bot walks back to the same occupied lair for weeks
  and stops visiting neighbours.
  - It is in both arms.
  - It bites hardest in the arm that feeds Haven better. It can hold down
    that arm's wins, visits to neighbours and the day the Table is set.
  - So it tilts against whichever arm keeps Haven better fed. It hides a gain
    in visits or wins there; it does not make a loss.
  - It can hardly move resident-days or lost Havens.
  - w9's fix (agent/w9-spot-skip fa9085a1cd) is not reported tested, so it is
    not taken here.
- The capable bot never answers an application (37 left open in each arm of
  the far-days 64). It cannot show a join effect through applications. Its
  joins are family only, so read capable for survival, not for joining.
- 16 seeds can only show a large effect. Fewer famine arrivals in the far-days
  64 (19 against 6 famine-flight petitions, 90 against 53 applications
  accepted, raw counts) is a lead to watch here, not a result.
