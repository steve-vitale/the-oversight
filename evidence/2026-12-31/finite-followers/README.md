# Finite followers, and the dead leave the turn order (2026-12-31)

Branch `fix/finite-followers`, cut from lead/original-game 8879dbe3e8.
Commits 6fdff7cbb7 (followers) and 32cda4fb26 (turn order).

## The fault

Seed 11's 60-day winseek run (test-food-r8) met the Influencer on day 61,
walled in by trees on a grove tile. Its Ratio reached nobody. It called a fan
every other turn for as long as it stood (sigW4.js: it refilled up to four
standing, with no limit on how many came in all). Every fan struck down paid
style and Strength. That made an endless well of kills: 15,000 rounds with the
clock stopped (evidence/2026-12-31/ship-regressions). The bot fix there
(winseek goes for the leader) hid it for one bot. It did not fix the game.

## The rule

Whoever calls followers into a fight calls them out of a following of a set
size. Each one that comes is spent from it. The fallen and the gone do not
come again. There is one function for this, `Game.tbFollowerCalled(m, pool, size)`,
and the count is kept on the caller, so saves keep it.

| Summoner | Following | Where the number comes from |
|---|---|---|
| Influencer (sigW4 spawnFan) | 4 fans | `maxF: 4` in sigW4. The villager fight already counts it this way: four, less the ones killed (sigW4FieldMonster). The codex says "kill the followers and it's just a person with good lighting". |
| Ad break (sigW3c adSpawnSponsor) | 1 sponsor-creature | The data and text name one sponsor ("the sponsor-creature ... rides the folding glyph away"). It used to be a fresh one for every ad. Now the same one rides back in with each ad, still wounded from before. Once it is struck down, later ads run without a sponsor and say so. |
| Union rep: picket line and Call to Action | 1 picket | The picket line was already once per fight (`urSummoned`). The generic `summon` tactic was a second way in with no limit. Both now use the same single picket, and a call nobody answers says so. |

I checked the other spawners and they were already finite. The belltoad
pack has its own pending count. The focus-group eyes are placed once, at the
start. The finale crew is scripted. The titan muster is made of real people.

## The turn order

Dead fighters stayed in `f.order` for the whole fight. So every round,
`tbNextTurn` looked up each corpse in the fighter list. `tbOrderDropDead`
now runs in `tbRoundWrap`, where the cursor is at 0:

- It drops only keys that no standing body holds.
- The player's place stays.
- Fled fighters stay, because some come back (the sponsor).
- The living keep their places.
- It draws no dice. A `turnOrder` re-sort would draw dice for ties.

Revives (Raise Echo, Lifeline) happen as a fighter falls, before any wrap.
Dead fighters stay in `f.fighters`, because the end-of-fight loot reads them.

## Proofs

- `scripts/test-finite-followers.js` (quick): 13 checks.
  - Walled in by trees, the Influencer calls 4 fans in 60 turns, and then
    says none come.
  - Fans you steal with out-entertain count as spent.
  - The sponsor returns with its wounds, does not come back once killed, and
    the ad text is honest about it.
  - One picket comes by either road.
  - The rule itself.
  - Controls: `--control-endless` fails 6 checks (30 fans come) and
    `--control-newsponsor` fails 4.
- `scripts/test-turn-order-dead.js` (quick).
  - The same seeded fights run in separate processes, once with the drop
    and once with a no-op. Each case (influencer, belltoad, union_rep,
    ad_break, focus_group, hushwolf, sunbasker, all with a party) runs on
    seeds 61001-61003.
  - Every line said, every fighter's end state and the dice count match, and
    dead keys were in fact dropped.
  - `--campaign` adds 60-day winseek runs on 61001-61003 and 11. All 4 match
    line for line, 7,850-10,009 lines and 155k-190k dice each.
  - Control `--control-resort` (drop by re-sorting) differs: the fights
    come out different.
- Mutants added to scripts/mutants.json, all 6 killed:
  - followers-influencer-endless
  - followers-rule-unbounded
  - followers-sponsor-fresh-each-ad
  - followers-sponsor-not-returning
  - followers-picket-every-call
  - turn-order-keeps-dead
- check-wired: nothing new is unwired.
- Seed 11, 60-day winseek run, with the winseek leader rule mutated off
  (winseek-followers-forever):
  - On this branch it finishes, 60 days in about 15 s. The Influencer fight
    peaks at 4 fans, round 131, order length 11.
  - On the lead root it had not finished after 150 s (timeout).
  - With the bot rule on, this branch takes about 25 s.
  - test-food-r8: 10/10 in 36 s (other jobs were running at the same time).
- `check.js --quick`: 1010 passed, 4 failed. The expected failures are
  test-measurement-proof-update, test-measurement-workflow and
  test-phone-frame-proof (src changed, so the proofs and phone receipts are
  stale; not refreshed here, and balance-proof-update was not run).
  test-conversion-ledger failed on a stale census. I regenerated it
  (docs/conversion/census.*) and it now passes.

## Holdout (SIM-QUEUE line 58)

- 8879dbe3e8 against 32cda4fb26.
- capable and playloop, 150 days, fresh seeds 95101-95164.
- One read-only observer (measure.js) for both roots. The paired bootstrap
  is in summarize.js, and the summary in holdout-summary.json.gz.
- playloop: all 64 runs came out byte-identical. Playloop meets summoners
  (Influencer in 17 fights, ad break in 11, union rep in 12), but no run
  used up a following.
- capable: 62 of 64 came out identical. 2 diverged:
  - 95103 won on the candidate and lost on the base (day 106 against
    100). Its longest fight was 18 rounds against 38.
  - 95148 lost on both, but at day 106 on the candidate against 126 on the
    base. After the divergence the candidate met an Influencer and had a
    136-round fight (6 followers came, 3 fell).
- Win rate 0.61 on the base and 0.63 on the candidate (CI [0, 0.05]).
  Last day -0.22 (CI [-0.94, 0.28]). Every interval crosses zero or rests on
  1-2 seeds. This is no measurable balance effect. I did not trace 95148.

## goals-eval (SIM-QUEUE line 59, on 32cda4fb26, 2625 s)

The verdicts are identical to line 57 (ca78b6d320). One goal missed on the
screen and was met in the baseline: skills-make-or-break (capable). On the
64 confirmation seeds it is met in 33.6% of resamples, so it is **not
confirmed** (line 57: 57.6%). All other NO verdicts were NO in the baseline
too. No slip is confirmed. The full output is in
D:/owtmp/goal/followers-out/ge.txt, with a digest in goals-eval.txt.gz.

## Unknown

- Seed 95148's 136-round fight on the candidate has not been traced. It
  comes after the run diverged, with the Influencer in it, and 6 followers
  came, which is more than four. The observer's count mixes several fights'
  Influencer and ad break followers together, so it may not be one fight's
  fans.
- Fights here are still bounded by the bot's choices. A person can walk up
  to a walled-in Influencer or leave.
- The measurement proofs and the phone receipts need the lead's refresh.
