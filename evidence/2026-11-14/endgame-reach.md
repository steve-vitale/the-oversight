# Endgame reach: from the seat at day 90 to THE HOSTS (lane D, 2026-11-14/15)

Base: `claude/phase0-truth-20261114` at 2ae5f48b9. Tool: `scripts/endgame-reach.js`
(new). It wraps the capable bot, records the first day each step of the road
was passed, and prints why runs stop. Raw panels are in `endgame-reach/`.

Run it:

    SEEDS=190391-190406 DAYS=180 JOBS=8 CAPABLE_GREEDY=1 CAPABLE_GREEDY_MAXTIER=6 \
      CAPABLE_GREEDY_LASTDAY=175 [ROAD=1] [CAPABLE_GREEDY_RECKLESS=1] node scripts/endgame-reach.js

`ROAD=1` adds a measurement layer that answers titans the way a player would:
sound the call only when the projection fills the muster, commit Haven's own
blades, walk to the piece, fight with the coalition, hold back behind the
blades and retreat below 25% HP. It lives in the measurement script, not in
`scripts/policies/` (lane C). Without it the bot never answers a titan, so
nothing past "located" can be measured. `CAPABLE_GREEDY_RECKLESS=1` makes the
bot keep the seat waiting to the horizon even when the run weakens. Without
it, greedy sits the first day bearer HP is under 40%, Haven has lost 3 or the
roster is under 5. In the road runs that happened on day 95 to 140 in most
seeds, before any Overtime tier past 2.

## The road, its gates, and whether a run passed

| # | Step | Gate (code) | Before: greedy, no road (16) | Before: road layer (16) | After: road layer (16) | After: road, reckless (48) |
|---|---|---|---|---|---|---|
| 1 | Seat waiting | progression `tableWaiting` (day 90 or earlier) | 16 | 16 | 16 | 48 |
| 2 | Overtime tier 1, 2, 3 | `overtimeInterval`: 7 days + floor(ladder counted / 4) per tier | 12, 10, 6 | 8, 5, 3 | 13, 9, 5 | 47, 46, 46 |
| 3 | Wave 5 | standing.js readiness for wave 5: armour 4, armed 6, tricks 3, veterans 2 | 11 | 8 | 7 | 36 |
| 4 | Herald located, then slain | omen stage 2; muster 10 blades (`minAllies`) | 16, 0 | 16, 13 | 16, 16 | 48, 47 |
| 5 | Nielsen located, then slain | omen at wave 5 or Overtime; muster 12 | 8, 0 | 4, 0 | 7, 4 | 46, 28 |
| 6 | Finale located, then slain | three-node march; 20 blades to start; heart needs 10 survivors | 10, 0 | 7, 0 | 7, 0 | 32, 3 |
| 7 | THE NETWORK summoned | Overtime ≥ `keyTier` 3 and all three titans slain | 0 | 0 | 0 | 2 |
| 8 | Network march started (wave 6 faced) | 20 blades to start | 0 | 0 | 0 | 1 (5 of 9 nodes cleared) |
| 9 | Network fallen (the key) | nine nodes in order; floor 5; the heart needs 10 | 0 | 0 | 0 | 0 |
| 10 | THE HOSTS chosen | Table path once `networkFallen` | 0 | 0 | 0 | 0 |

The 48 reckless runs are `road-fix5r` (seeds 190407–190438) plus
`after-reckless16` (190391–190406). Every column uses CAPABLE_GREEDY=1, 180
days.

**Where runs stop now: the Finale.** The Herald falls in 47 of 48 strong runs
and the Nielsen in 28 of 48. The Finale falls in 3 of 48. Two runs killed all
three titans and summoned the Network. One of them started the march and
cleared 5 of the 9 nodes (4 masts won in 4 fights, the first limb lost
twice). It then spent days 143–175 unable to step onto the next limb's tile
(the measurement layer's walker gives up at blockages; see below). No run
reached the heart, the key or THE HOSTS. **The target is not met:** the march
started once in 48, and THE HOSTS never happened.

Coalition fights in the 48 reckless runs (fights, won):

- herald: 106, 47
- nielsen: 71, 28
- finale_crew: 66, 13
- finale_opening: 26, 11
- finale heart: 14, 3
- network_tower: 4, 3
- network_limb: 2, 0

## What was broken, and what changed

None of these lowers a bar. Each one removes a way the road could not be
walked at all.

1. **Titan pieces were deleted on lost sight.** monsterTurn removed any
   monster that lost sight of the bearer for 6 turns. Titans and Network
   pieces were included, so an omen stayed "located" with nothing to fight
   (seed 190393, day 78). Now `m.titan || m.networkNode` keeps them
   (game.js monsterTurn). Titans also never bolt in the 'fearful' stance.
2. **The Nielsen fight ended itself in round 1.** It does not follow
   (`follows:false`). tbEndCheck's disengage rule ended any fight in which a
   non-follower had no one in reach: 30 of 52 Nielsen fights on one seed
   broke the muster this way. Titans and campaign-only pieces now hold the
   fight; leaving is the bearer's own retreat.
3. **The Network heart and limbs followed the bearer across tiles** (travel
   follow). Titan pieces now stay on their tile.
4. **Villager field fights and patrols** could kill a titan or Network piece
   off-screen, leaving the titan's road with nothing to resolve. Patrols and
   `villagerMonsterTick` now skip titan and Network pieces.
5. **A titan or node whose world piece went missing never came back.** New
   `titanRestoreAbsent()` (titans.js), `finaleCampaignRestore()` and
   `networkRestorePieces()` put back the piece the road needs next.
6. **The Finale's survivor count ignored Haven's own blades.** Its floors
   (5 per node, 10 at the heart) counted allied faces only; titanMusterReady
   and the Network counted both. Now `survivors()` counts both.
7. **Every assault met a fully healed titan.** tbEnd restored a titan or node
   to full HP after every fight it survived. Measured before the change: 0 of
   23 Network mast fights won (about 500 damage dealt against about 4,175 HP).
   Now a titan, Finale node or Network node keeps the wounds it took
   (`min(pre, end)`), and the escorts that survived come back at the HP they
   ended on. Pieces mend 5% of max HP each dawn (`titans.json
   _coalition.mendPerDay: 0.05`, `titanMend()`). After the change the masts
   won 3 of 4.

## Bars and triggers changed

| Bar | Before | After | Why | Rate before → after |
|---|---|---|---|---|
| Overtime tier interval (`overtimeInterval`) | 7 + floor(ladder counted / 4) days, uncapped: 24–29 days per tier at ladder 68–91 | the stretch is capped at `_overtime.stretchCapDays: 10`, so at most 17 days per tier | At 24–29 days a tier, tier 3 (the key) came on day 160+ or never inside 180 days, whatever the run did. The cap keeps "a strong ladder stretches the clock" but bounded. | Overtime tier 3 within 180 days, road layer, 16 seeds: 3/16 → 5/16 (non-reckless); 16/16 reckless (road-fix1 onward) |
| Titan and Network HP between assaults | full restore after every fight | keeps wounds; mends 5%/day | A titan you cannot wear down is unbeatable by design, not by difficulty. Mend keeps "come back next week" from being free. | Network mast fights won: 0/23 → 3/4 |
| Rush moves' status (`m._atkLabel` in the rush branch) | a rush move's `status` was dropped | lands like any other blow's | Bug found while testing the regional monsters; only sweeps_week's Sweeps Pounce carries one. | n/a |

Unchanged on purpose: the 10/12/20/20 muster sizes (`minAllies`), the
Finale's 20 to start and 10 at the heart, the Network's floor 5 and heart 10,
keyTier 3, and the wave-5 readiness bars. The veterans bar held the wave-5
door shut on most days it was shut (see `wave-5 door held shut` lines in the
raw panels), but it is a combat readiness bar shared with every run, so it
was not touched here.

## Where it still breaks, and what would move it

- **The Finale muster.** `callShort:finale` dominates the road counters: the
  call projection reaches 15–19 of the 20 blades in many strong runs. Once the
  march has started and lost blades, `finaleReinforce` finds no new villages
  (the same faces cannot answer twice) and the march stays spent for the rest
  of the run (`marchSpent:finale`, 100–200 day-parts in several seeds). Moving
  this needs a design call on the 20, on how a spent march recovers, or on
  how many blades a trusted village sends. These are Steve's numbers
  (titans.json notes), so they are not lowered here.
- **The Finale crew fight** is won 13 of 66 times, with 13–20 blades.
- **Walking to a piece.** `unreached` counts show the bearer one tile from a
  titan or node and the walker stopping (bot `walkTo` takes at most 10 steps
  a call and does not clear blockages). The 2026-11-15 panels record the
  refusal text in `lastUnreached:<titan>`. This is a measurement-layer limit,
  not proof that a player cannot reach the tile: every tile is in
  `travelTargets`, and blockages offer cut, clear, bridge, swim or go round.
- **Calm ends a coalition fight** when it targets an ally (abilityActions.js,
  lane B). The road layer ignores fights that end 'calmed' and reports them as
  `calmIgnored`. Not fixed here.

## Other differences seen (investigate, not explained)

- Greedy without the road layer, brief's 16 seeds: won 15 → 14, wave 5
  11 → 7, Overtime tier 3 6 → 7. The after panel includes the regional monster
  moves (fear, stun, burn, deaf and slow on their blows). 16 seeds are
  not enough to separate that from trajectory noise; a 64-seed matched
  screen is needed before calling it a balance change.
- With greedy's ordinary sit rules (not reckless), the bearer's HP falling
  under 40% ends the wait in most road runs between day 95 and 140, so
  Overtime 3 is rare there (5/16).

## Tests

- `scripts/godpath/test-regional-monster-moves.js`: real fights for the ten regional
  wave-1 monsters and probes for the mast and limb; each new move is chosen
  and each new status lands; control strips the new data and none of it
  appears. 66/66 at seeds 7 and 42.
- `scripts/godpath/test-stub-regions-hidden.js`: 24/24. `scripts/godpath/test-favor-askable.js`:
  10/10. `scripts/godpath/test-predator-maul-name.js`: 8/8.
- Titan, finale and Network tests: test-finale-epic, test-finale-placement,
  test-herald-titan, test-network-commit-lock-runtime, test-overtime-network,
  test-titan-12x12, test-titan-class, test-titan-piece-holds,
  test-titan-standdown, test-titan-variety, test-titan-load,
  godpath/test-status-currency, godpath/test-finale-counter-access all pass.
