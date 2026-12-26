# Haven gate: the 32 read (once, final)

Terms: `evidence/2026-12-25/haven-gate-16/README.md` and its addendum, all
fixed before any run.
- Candidate e4656d6780 (agent/w8-haven-exit, the gate) against base
  73d77a9159 (on lead/next), each in a frozen root.
- Seeds 81301-81316 and 82601-82616, both bots (playloop and
  capable-answers), 120 days, SIM_LANDING=varied, observer gprobe2.
- 128 runs in all. Raw output is on D:/owtmp/w8/g32/out (not committed).
- Here: `summary.json.gz` (sum.js output plus the rerun match), and the
  reader scripts `sum.js` and `match16.js`.

## Neutrality

The first 16 seeds were rerun under gprobe2. Their outcomes match the first
read (gprobe) exactly: 64 of 64 files, every field the two observers share.
Only gprobe2's two added read-only fields, `gate.held` and `gate.steps`,
are left out of the comparison. Nothing is missing.

## Verdict by the committed rule

The rule: merge unless either bot's paired 95% interval lies wholly on the
bad side for resident-days or lost Havens, over each run's 120 turns.
Neither does, so **it passes**.

Playloop's lost Havens sit **on the edge**: 3 lost against 0, a difference
of +0.094 with interval [0.000, 0.219]. The lower bound touches zero.

| per pair, cand - base (95%) | playloop | capable-answers |
|---|---|---|
| lost Havens, 120 turns | +0.094 [0.000, 0.219] (3 vs 0) | -0.063 [-0.156, +0.063] (2 vs 4) |
| resident-days, 120 turns | -24.2 [-171.8, +112.7] | +10.5 [-50.4, +70.6] |
| extra: lost, shared calendar window | +0.031 [0, 0.094] (1 vs 0) | -0.094 [-0.219, +0.063] (1 vs 4) |
| extra: resident-days, shared window | -5.3 [-89.9, +78.8] | +6.75 [-38.5, +56.5] |
| deaths (reported only) | -0.44 [-0.91, +0.03] (87 vs 101) | +0.25 [-0.41, +1.03] (66 vs 58) |
| wins (reported only) | 24 vs 27 | 14 vs 7 |

Exposure:
- Restores: playloop 7, in 7 runs; capable 16, in 13 runs. Base had 0 for
  both.
- Fled into Haven: playloop 21 -> 48, capable 43 -> 53.

## The three playloop losses

No loss came from something the gate itself did. None of the three runs
has a restore, a restored monster left standing, a leave-fight or a
restored monster's HP on record.

- **81310** (candidate scattered on calendar day 140; base kept to 131).
  - Both arms had the same long drain: the winter lean began on day 58,
    and Haven ate about 8-10k kcal a day more than it brought in.
  - Base reached hunger 2 on day 115 and was still hungry when its 120
    turns ended.
  - The candidate's stores lasted longer: its hunger 2 came on day 128.
    Its 120 turns reached 9 more calendar days, and it scattered from
    shortage inside them.
  - The cause is the extra turns. In the shared window it is not lost.
- **81316** (candidate scattered on day 98).
  - The arms had diverged by day 33.
  - In the candidate, the starving village Peepalwadi came to Haven's edge
    on day 55. The bot sent it 72,000 kcal on day 55 and again on day 57.
    The stores fell 113k -> 58k -> 19k, and Haven was empty from day 60
    until it scattered.
  - The cause is the raid-gift send and how the card prices it, not the
    gate. That fix is on the other-food-paths list. It is the one loss
    inside the shared window.
- **82607** (candidate scattered from shortage on day 114; base **won the
  Table** on day 103).
  - The arms were identical to day 68. That day, one thin call in the
    candidate kept a single monster that base removed: it was held by view
    only (within 2 squares of the bearer, who was at Haven). From there the
    days differ by the ordinary chain, beginning that same evening (Moss
    fished in one arm and cooked in the other).
  - The day lines tie no fight, wound or death to that monster:
    leave-fights 0 and restores 0. Its own later path is not recorded.
  - Both arms then starved slowly in the same way. Each had about 10k kcal
    in the pantry and hunger 1-2 from about day 90 to the end, and the
    bearer's pack was full for most of those days. The pack being full
    while the bearer goes to bed starving is a playloop habit in both arms.
  - Base had its seat set on day 100 and won on day 103. The candidate's
    Table was not set by then. Its 11 further days ended in a shortage
    scatter: empty-pantry warnings from day 107, scattered on day 114.
  - Cause: the extra turns after the base run had already ended. The
    gate's part is only that its view rule started the divergence on day
    68. In the shared window (to day 103) the candidate is not lost.

## Over-cap days: what the player sees

Over-cap days rose: playloop 855 -> 1182 (longest stretch 16 -> 30 days,
seed 81312), capable 928 -> 1219 (longest 59 in both arms).

On those days the map around Haven shows more beasts than the wild
usually holds. The median is 2 over the cap, the most 8, and 1-3 over on
most days.
- **Who is there.** Almost all of them are kinds that were always kept:
  lairs and their broods, headliners, raid-born and lingering raiders,
  beasts that claim ground. Exempt-kind beasts, summed over every over-cap thin
  call, went 69k -> 92k (playloop) and 67k -> 86k (capable).
- **Held by view only.** These are beasts that stay because one is within
  2 squares of the bearer. The gate's rule is that nothing vanishes in
  front of you. They went 5 -> 229 (playloop) and **4 -> 215** (capable).
- **Free wanderers.** None went over the cap: 0 in every arm.
- **Where the bearer is.** Near Haven: for playloop, 1182 of 1182 over-cap
  days had the bearer within 2 squares of Haven; for capable, 1164 of 1219.
- **The 30-day stretch (81312).** Haven's surroundings held 2-4 more beasts
  than the cap (14 on a cap of 11 around day 68). Of 3,662 classified
  holds there, 3,657 were exempt kinds and 4 were held by view.

In short, a player at Haven sees the same kept beasts stay longer, and a
monster they can see does not disappear while they watch. They do not see
new beasts coming at them.
