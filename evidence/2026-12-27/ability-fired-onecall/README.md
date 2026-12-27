# The ability-fired panel again, each run as one runDays call (w10, 2026-12-27)

An agent measurement on the lead's call, not Steve's words. Branch:
agent/w10-one-call. The old panel and its evidence
(evidence/2026-12-27/ability-fired-panel) are left as they were.

## The question

The ability-fired panel's observer (afobs.js) ran each run as 10-day chunks
of `runDays` until game day 130. Every call made a fresh ctx and ran the
policy's setup again, so bot memory held in ctx reset every 10 days
(evidence/2026-12-27/ctx-trap). Run as one bot plays it, with one call,
does the panel's reading change?

## The way, without a harness change

- **One call.** `runDays(G, policy, { days: 130 })`, as sweep-compare and
  the balance panel run a bot. The harness runs the policy's setup once, on
  the one ctx it keeps all run.
- **Sampling every 10 days** comes from the policy's own daily hook, which
  the harness already calls once a loop-day: the observer wraps `daily`, reads
  (game day, roster, pantry kcal) every 10 game days, then calls the bot.
- **A loop-day is not a game day.** `days` counts loop-days; in a trial, 12
  loop-days reached game day 17 (playloop 93001). So each run goes 130
  loop-days and is read at game day 130: presses, learnings and deaths carry
  their game day, the roster is cut at day 130, and `atD` is the state at the
  first daily hook on or after game day 130 (or at the end, if the game ends
  first). Days past 130 are simulated and not read.
- The only harness option that would stop a run at a game day is a new one
  (an `until` test in the day loop). That is a harness change and is only
  proposed, not made.

## Terms (committed before the runs)

- **Arms.** The same frozen roots as the old panel, checked unchanged against
  git: OLD 0a90c60774 and NEW 71a3ef4387 (D:/owtmp/w10/af/old and new).
- **Observer.** afobs1.js, kept here; sha256
  afc904783364a81f54b54f5576d1062e9f83d17a886f571c0e020aa993d35976. It is
  afobs.js with the changes above and nothing else read differently. Read-only;
  draws nothing.
- **Summary.** summarize1.js (sha256
  bda94805a06f08747311c968d1c731e7608dcef22c0afe9f21d1197b55b40f57): the old
  panel's rows, everything cut at game day 130.
- **Panel.** capable and playloop; the same seeds, 93001-93016; landing
  varied; one process per run, at most 3 at once. Both arms rerun.
- **Read as.** The old reading was: capable identical in all 16 runs;
  playloop 15 of 16 identical, 93005 splitting on day 8; shared-window
  resident-days 24461 to 24270; wins 13 = 13 (capable 9 = 9); lost Havens
  0 (capable 2 = 2); legacy abilities learned by watching barely moved; the
  refund never triggered. The question is whether each of these holds with
  one call. Differences between the chunked and one-call runs of the same
  arm are reported as the cost of the chunking, not as a verdict on the
  change. No number is tuned on these seeds.

## Results

All 64 runs exit 0. Raw records are in D:/owtmp/w10/af1 (outside the repo).
summary.json.gz holds the tables (summarize1.js), every run record, and the
chunked-against-one-call comparison of each run.

### The panel read with one call (game day 130)

| policy | arm | wins | win days | lost Havens | resident-days | shared-window resident-days | deaths |
|---|---|---|---|---|---|---|---|
| capable | OLD | 6 | 93 94 96 98 106 121 | 2 | 15700 | 15700 | 16 |
| capable | NEW | 6 | the same | 2 | 15700 | 15700 | 16 |
| playloop | OLD | 10 | 84 94 95 96 97 97 97 98 100 110 | 1 | 23683 | 23240 | 34 |
| playloop | NEW | 11 | 84 94 95 96 97 97 97 98 100 **108** 110 | 1 | 23006 | 23006 | 31 |

- **Which runs differ between the arms:** capable none; playloop only 93005,
  the same single seed as the chunked panel. In NEW, 93005 wins on day 108;
  in OLD it is still playing at day 130.
- **Legacy presses, playloop:** OLD 28 herbal_remedy, 4 field_medicine, 1
  purify and 25 dowsing, all returning null. NEW 16 herbal_remedy, 9
  field_medicine and 3 purify, all fired. Everything outside 93005 is the same
  in both arms (16 herbal_remedy, 4 field_medicine). The dowsing presses are
  93005 OLD's alone. capable pressed none.
- **Learned by watching (legacy), playloop:** OLD echo_location 13,
  dowsing 11, purify 29, time_skip 1, cannibal_frenzy 2; NEW the same except
  purify 31. Other abilities 1069 to 1076. capable is identical in both arms.
- **The refund:** no refused legacy press (return false) in either arm.

### Does the reading change?

| item | chunked (old panel) | one call |
|---|---|---|
| capable, OLD against NEW | identical in all 16 | identical in all 16 |
| playloop, runs that differ | 93005 only | 93005 only |
| playloop shared-window resident-days | 24461 to 24270 (-191) | 23240 to 23006 (-234) |
| playloop wins | 13 = 13 | 10 to 11 (93005) |
| capable wins | 9 = 9 | 6 = 6 |
| lost Havens | capable 2 = 2, playloop 0 = 0 | capable 2 = 2, playloop 1 = 1 |
| refund triggered | never | never |
| legacy learned by watching | barely moved | barely moved (purify +2) |

The change's reading holds. Only capable is untouched, and only one playloop
seed, 93005, differs. Shared-window resident-days fall by a similar small
amount. The one win that moves is that same seed: chunked, both arms won it;
with one call, only NEW wins it by day 130. One seed in 16 is investigated,
not a verdict.

**The chunking changed the bots a great deal.** Comparing each arm's chunked
run with its one-call run:
- capable: 2 of 16 runs match, 93007 and 93008, which end on days 12 and 8,
  before any chunk boundary mattered. playloop: 0 of 16 match.
- Runs first part between game days 16 and 107; most part by day 38. This is
  just after the first re-setup on a fresh ctx (a playloop loop-day often
  passes more than one game day).
- capable wins fall from 9 to 6 an arm, and more runs end table-downgraded.
  playloop wins fall from 13 to 10 or 11.
- The chunked panel's 33 fruitless dowsing presses were all playloop 93013;
  with one call, 93013 presses no dowsing.

So the old panel's absolute numbers were not the bots' numbers, though its
OLD-against-NEW reading survives. The same goes for the other chunked
panels listed in evidence/2026-12-27/ctx-trap; their arm comparisons used one
method in both arms, but their levels are suspect until rerun.

### A harness option, proposed and not made

This observer simulates past game day 130 and throws those days away,
because `runDays` counts loop-days. A one-line option (a stop test in the day
loop, such as `opts.until(Game)`, with no change when absent) would end a run
at a game day. It changes a harness input, so it is the lead's decision.
