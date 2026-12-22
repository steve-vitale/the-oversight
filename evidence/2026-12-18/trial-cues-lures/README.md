# The trial room, the cues and the lures: coins against causes (2026-12-18)

The Lead asked for the dice left after D8 to become causes, the same way D8
did it. The dice were:
- tallyVotes: the wild-day coin, the room swing and the per-voter noise;
- betrayalCueCheck: an 18% coin per sweep and a 50% coin to notice;
- lureCheck: a 20% coin per sweep at Haven.

The 88% attendance coin of the petition moot followed too. The change is in
commit `ec94a8f2c`.

## The rules

**Trial room (trialRoomRaw).** The room is raw only within 2 days of a
killing or an exile, taken from the trauma log.
- A raw room leans -35 toward guilty.
- Otherwise the room is the village's mood.
- Before: a 10% coin. A wild day swung ±70 at random; any other day swung
  ±12.

**Voter lean (trialVoterLean).** It replaces the ±15 noise per voter, and
is built from three things:
- temperament: prickly, intense, bold and sardonic lean -6; warm, gentle
  and earnest lean +6;
- a grudge against the accused: grievance / 3, capped at 15;
- -5 for a hungry voter (hunger over 70), on a food charge only.

**Cues (betrayalCueCheck).**
- A plotter gives a cue when alone with you and weighing the moment
  (betrayalOpportunity above 0).
- A composed temperament (cautious, withdrawn, sardonic, steady) only gives
  one once the moment is good (75 or more).
- At most one cue a day.
- The cue fits the scene:
  - the rock when you are under 60 HP;
  - your pack when you carry 5 or more food;
  - otherwise the treeline, or a wish to split up.
- You notice it when your mind is sharp, when the cue is blatant (the rock,
  asking twice, splitting up), or once you have caught that plotter before.

**Lures (lureCheck).**
- Each day at Haven with you counts. At `lurePatience` days the plotter
  asks you out.
- Patience is 3 days, adjusted:
  - bold, intense or prickly: -1;
  - cautious, anxious, warm or gentle: +1;
  - malicious: -1;
  - starving: -1;
  - never below 1.
- The line is what is on their mind:
  - the cache line when the pantry is under 3 days;
  - "I need air" for the anxious, withdrawn and restless;
  - otherwise "I found something".

**Petition moot.** Who is at the fire is `mootAttends`: home and on their
feet. It was an 88% coin per voter.

## Lab: the same states, coin against rule

Settings: `dicelab2.js` in summary.json.gz, the playloop bot, 90 days,
seeds 9101-9104, 329 village-days. These are non-goal seeds.

At each dawn the lab reads the live village and asks, on that state:
- **The trial.** Three accused, every other villager voting, and a case
  belief of -10 (leans guilty), 0 or +10 for every voter. The lab compares:
  - the rule's verdict;
  - the old formula's conviction chance (Monte Carlo, 200 draws), with the
    rule's lean and raw swing taken out of the same base scores.
- **The cue.** At each day part away from Haven, every villager's
  betrayalOpportunity there.
- **The lure.** Every villager's lurePatience.

| | rule | old coin |
|---|---|---|
| days with a raw room | 0.6% (2 of 329) | 10% of trials |
| conviction, neutral case (belief 0) | 14.2% | 21.8% |
| conviction, case leaning innocent (+10) | 0.7% | 6.2% |
| conviction, case leaning guilty (-10) | 79.4% | 52.6% |
| away moments where a plotter would cue | 51% of villager-moments (18% held back by composure) | 18% of sweeps |
| days at Haven before a lure | mean 2.84 (1: 4%, 2: 28%, 3: 47%, 4: 21%) | about 5 at one sweep a day (20% a sweep) |

Each trial row is n = 860 cases.

**Reading the table:**
- Evidence now decides more of each verdict:
  - a case leaning guilty convicts more often;
  - a case leaning innocent almost never does.
- The old gamble ("a good case can lose, a weak case can win") now happens
  only for a cause:
  - a raw room after a killing or an exile;
  - a room of hard tempers;
  - grudges against the accused.
- In these bot runs a raw room is rare, because killings and exiles are
  rare. The old comment recorded about 27% "recently traumatized" in
  violent games over a 5-day window. The 2-day window, with deaths and
  exiles only, keeps it about events.
- Lures come sooner than the coin's average, and from who the plotter is.
- Cues come only when the plotter is actually weighing a moment, once a
  day at most.

**Natural runs.** `dicelab.js`, HEAD against the rule, seeds 9101-9102.
- They had 0 to 1 trials a run.
- No plotter ever travelled with the player.
- So natural runs cannot measure cues or lures with this bot; the
  same-state lab above does.
- The runs also diverge after the first removed draw. Fewer
  `Math.random` calls shift the game's stream.

## Proof

- `scripts/godpath/test-trial-cues-lures.js`: 36 passed on seeds 9101, 7
  and 42. It is on quick and the green list.
- Each claim pins a cause and a contrast, and repeats the call to show no
  coin is left. `tallyVotes`, `betrayalCueCheck` and `lureCheck` draw no
  random number.
- Failing control: on the code before the change, the test fails at once
  (`trialRoomRaw` does not exist).
- 16 mutants, area brain, all killed:
  - trial-raw-room-coin
  - trial-raw-window-wide
  - trial-raw-any-trauma
  - trial-raw-no-swing
  - trial-voter-noise-back
  - trial-lean-grudge-uncapped
  - trial-lean-hunger-any-charge
  - cue-coin-back
  - cue-composed-ignored
  - cue-many-a-day
  - cue-scene-ignored
  - cue-notice-coin
  - lure-coin-back
  - lure-patience-temper-ignored
  - lure-line-fixed
  - petition-attend-coin
- 13 green-listed tests that touch trials, petitions, lures or cues pass,
  including test-npc-moot, the petition-moot tests, test-village-agency and
  test-social-fixes.
- `test-favor-system-20261011` fails on the base too.
- test-betrayal, test-exile-routes and test-exile-death (not green) crash
  on the base too ("Text is not defined").

## Left alone, reported

- `_vaPetitionScore` still adds `R() * 20 - 10` per voter. That is the
  petition moot's own noise, which the Lead's list did not name.
- `villageMood()`: its comment says crimes and hunger are punitive. But a
  positive mood pushes votes toward acquittal, and resentment (-8) and the
  talker cost (-8) push toward guilty. The sign is unchanged here.
- `scripts/sim-trial-frequency.js` (an old sweep tool) still sets
  `WILD_DAY_RATE` and calls `wildDayRate()`, which no longer exist. It
  already loads files that are gone (`src/js/engine/*`).
