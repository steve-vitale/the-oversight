# Fuel before a freezing night: registered 16 (w9, 2026-12-27)

The lead's order (an agent decision): the bot gathers fuel before a
freezing night, on its own branch off 894eb2ff51, measured on 16 fresh
seeds for capable and playloop, each run one runDays call, reported by the
merge rule.

## The change (560010a947)

The fire answer it feeds is the held freezing read (agent/w9-freeze-read
e5a9e234a5), merged into this branch first (daebce0c3a): with nothing to
burn there is no fire to light, and freeze-read 16 found 23 of 36 warned
nights exposed for want of fuel. So:

- out on a freezing night with nothing that burns, or not enough to feed
  the fire till dawn, capable gathers fallen branches from a tree beside
  it (at most 6 presses a night, leaving time for the fire);
- with Haven's stores reading under two nights of wood, the bearer at home
  stashes the pack's logs and branches for the hearth (capable and
  playloop), and playloop's outings gather firewood at a place with trees
  (at most 6 presses a place, before the turn home).

## Terms (registered before any run)

- Arms:
  - A0 = 894eb2ff51, capable only (the merge base). For playloop A0 plays
    the same code as A1: playloop never calls capable.daily, the only path
    the freezing read changed.
  - A1 = daebce0c3a (A0 plus the freezing read): fuel's own effect.
  - B = 560010a947 (A1 plus the fuel).
- Seeds 95101-95116 (not goal seeds 5001-5016 or confirm seeds
  50101-50164), capable and playloop, 130 days, landing 'varied', each run
  one H.runDays call, git archive copies, at most 3 processes.
- Measures per policy and arm:
  - the bearer's cold bites;
  - cold-hall nights (the hearth out of fuel), and those that froze;
  - residents' cold hits;
  - deaths named cold;
  - the bot's counters (freezeRead, fuelAhead);
  - endings: won, Havens lost, the run's length, shared-window
    resident-days;
  - deaths by cause, and bearer deaths by cause;
  - by region.
- Reading, read once, with no pass mark:
  - paired 95% intervals (the repo's bootstrap) on shared-window
    resident-days and Havens lost, B against A1 for both policies, and B
    against A0 for capable;
  - wins, losses or resident-days moving either way prompt investigation;
  - a rise in Havens lost or in cold deaths is a defect to trace before
    any verdict;
  - it merges if there is no clear harm (the merge rule);
  - no thresholds change.

## Results (read once, 2026-12-27)

80 runs. Two B runs on seed 95101 (capable and playloop) started before
B's archive had finished extracting and could not load a source file
(fails-race.txt). Both were re-run unchanged once the archive was
complete; nothing else was re-run.

| | capable A0 | capable A1 | capable B | playloop A1 | playloop B |
|---|---|---|---|---|---|
| won / 16 | 7 | 7 | 6 | 11 | 13 |
| Havens lost | 3 | 3 | 3 | 0 | 0 |
| days played | 1584 | 1632 | 1668 | 1938 | 1745 |
| bearer cold bites | 77 | 111 | 83 | 71 | 35 |
| cold-hall nights (froze) | 69 (30) | 54 (32) | 23 (2) | 174 (71) | 55 (34) |
| residents' cold hits | 794 | 786 | 721 | 2128 | 1711 |
| deaths named cold | 1 | 0 | 0 | 0 | 0 |
| bearer deaths | cold 1, the wild 4, dehydration 1, betrayal 1 | the wild 3, dehydration 1, betrayal 1 | the wild 3, dehydration 1 | the trembles 1, arena 1, the wild 1 | arena 1, the wild 1 |

What the bots did in B:
- **capable, in the field.**
  - It gathered fallen branches 6 times, for 8 branches.
  - On 39 warned nights it had no tree beside it; on 9 it had no time left.
  - It went exposed for want of fuel 47 times, against 45 in A1, so the field part barely acts.
  - Fires made rose from 12 to 18, and fires that lasted till dawn from 11 to 17.
- **capable, at Haven.** It found the hearth short 82 times and stashed 11 branches.
- **playloop.** It gathered firewood 293 times at 53 places, for 373 branches (18 places had no tree), and stashed 60 branches on 12 evenings.
- **The hearth is where the change acts.** Freezing cold-hall nights fell:
  - capable: 32 to 2;
  - playloop: 71 to 34.

Paired 95% intervals, shared-window resident-days and Havens lost:

- capable, B against A1:
  - resident-days +4.4, interval [0.06, 12.4], 1 worse, 4 better, 11 tied;
  - Havens lost 3 against 3, interval [0, 0].
- playloop, B against A1:
  - resident-days +20.5, interval [-2.7, 55], 1 worse, 5 better, 10 tied;
  - Havens lost 0 against 0, interval [0, 0].
- capable, B against A0 (the merge reading):
  - resident-days +17.8, interval [1.1, 45];
  - Havens lost 3 against 3, interval [0, 0].

Moved wins (not traced; the terms make them a prompt to investigate):
- capable, B against A1:
  - 95107 gained a win;
  - 95108 lost its win (day 124);
  - 95114 lost its win (it lasted 148 days, not 129).
- playloop:
  - 95110 gained a win (day 109; A1 survived 169 days without one);
  - 95114 gained a win;
  - none lost.

Seen in passing: in this panel the freezing read alone (A1 against A0)
raised capable's bites from 77 to 111, and the fuel brings them back to 83.
A0's one death named cold (95102) is gone in A1 and B.

Verdict by the merge rule: no clear harm. Havens lost did not rise and no
death is named cold. Every resident-day interval is positive or spans 0.
capable has one win fewer and playloop two more. The field part acts
little: trees are rarely beside the bot when the warning shows. That is a
gap, not built: gathering earlier in the day, or on the way.

Files:
- runs.json.gz: per-arm totals, by region, the pairs and the moved seeds;
- ci.json.gz: the intervals;
- runner.tgz: the runner, its hooks, the analysis script and the race note.

## The moved wins, traced (2026-12-27, the lead's order)

Each of the 10 runs (A1 and B for the five seeds) was replayed with a
read-only daily snapshot. The snapshot holds the bearer's place, HP, kcal
and pack, the roster, the woodpile, the stash, the pantry and the log
length, plus the fuel counters and the Table's record at the end. Every
replay ended as in the 16. A1 and B differ only in the policy, so a run can
only diverge after a fuel action. The question is how the ending then
moved.

- **capable 95108 (B lost a win).**
  - Fuel action: stashed branches for the hearth on days 1, 4, 7 and 119.
  - Divergence: the snapshots first differ on day 120 (stash 2 branches against 1, pantry 141 against 139).
  - Ending: both sat the Table for the beloved door. A won with an audience of 20 (19 needed) on day 125. B had 18 on day 124, so the door failed and the run was downgraded.
- **capable 95114 (B lost a win).**
  - Fuel action: gathered 3 branches on days 111-113 for a freezing-night fire.
  - Divergence: day 114.
  - Ending: A sat the Table on day 129 and won the feared door (terror 22, 17 needed). B had not reached the Table when the 130 sim days ran out (game day 148). Nobody died.
- **capable 95107 (B gained a win).**
  - Fuel action: stashed 2 branches on day 75.
  - Divergence: day 76.
  - Ending: A lost the beloved door (audience 13 of 19) and was downgraded on day 125. B won the witness door (swing 18 of 18) on day 125.
- **playloop 95110 (B gained a win).**
  - Fuel action: firewood gathered on the very first outing, day 2. It came home a part later (part 3, not 2) and stashed 8 branches.
  - Divergence: day 2, so the whole run differs.
  - Ending: A survived 169 days without reaching the Table. B won the beloved door on day 109. Bites went from 3 to 0.
- **playloop 95114 (B gained a win).**
  - Fuel action: heavy firewood gathering from day 22 (75 presses, 96 branches).
  - Ending: A survived 225 days without reaching the Table. B won the feared door on day 210.

**Did the fuel cause it?** Yes, in every case: a fuel action is the first
difference. But for capable it acts as a butterfly, not as harm or help:
- a stashed branch or a gathered one shifts the days and draws that follow;
- the endings are then decided at the Table by an audience point or two
  (95108, 95107), or by whether the Table is reached inside the 130-day cap
  (95114);
- no bearer death, Haven lost or cold death changed on any of these seeds.

For playloop the change is larger. Gathering firewood reshapes its days
from the first outing, and both gained wins came with no lost ones. Fewer
cold-hall nights (174 to 55 over the panel) is a plausible part of why,
but this trace does not prove it.

Files:
- trace.txt.gz: the divergence day, fields and endings;
- trace-runner.tgz: the replay and its analysis.
