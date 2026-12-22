# Rivals who grow, first slice (agent/w8-rivals, 2026-12-21)

This is part B of docs/PRESSURE-PROPOSAL.md. Steve, 2026-12-18, chose "Yes,
full rivals": "Same XP rules as Haven (parity). Their road comes from their
leader. They can demand tribute, yoke neighbours, court your allies, and take
a Table seat first. Ground is contested."

## What was built (commit fd5ebbcfa)

- **src/js/rivals.js**
  - Every grown person of a neighbour village works one deed a day, as who
    they are. The table is migration.json rivals.work:
    - steady: foraging; cautious: preserving
    - gentle: healing; warm: cooking; stoic: crafting
    - curious: discovery; anxious: foraging
    - bold, hotheaded, reckless: hunting
  - A fire in famine forages. Under a dominating leader the boldest drill
    (patrol). A speaker whose fire holds a pact trades.
  - They earn the deed's own XP from tracks.json, capped at its perDay, the
    same as Haven's people.
  - The road is set by the leader. Hungry and led by the bold (≥ 0.6) is
    chaos. Led by the boldest (≥ 0.85: bold, hotheaded, reckless) is
    domination. Anyone else leads toward cooperation.
- **Ranking.** The System ranks each rival on Haven's own ladder: the same
  thresholds, the 0.6 per-track cap and the 12 XP a point. Their Fight is
  their combat XP / 12, since they have no wave ledger. Talk is their pacts.
  Explore is what they know.
- **rivalFirsts()** returns `[{village, name, what: 'rung'|'seat', stage, day}]`,
  the contract goals-probe already reads.
  - A rung first is the first fire to a rung that Haven does not yet hold.
  - A seat first is a rival held at National for 14 days while Haven has
    not sat at the Table. The seat is said, and Haven's own Table is
    untouched.
- **Tribute.** A dominating rival ranked above Haven that knows Haven asks
  400 kcal for each grown person every 7 days. It appears as the evening
  card "A rival's envoy" (havenLife.js ask `tribute`).
  - Paying moves the food to them.
  - Refusing, or not answering within 3 days, adds 0.3 to their raid resolve
    on the warned raid ladder. It is never a raid at once.
- **Yokes.** A dominating rival yokes the weaker fires it knows within 4
  tiles. They send it a quarter of their stores each week.
- **Raid deaths carry their killer.**
  - hurtVillager passes damageContext.killerId to registerDeath and to
    v.fallen.
  - Monster raids record `monster:<id>`.
  - At the treeline, the raiders' champion is found on their roster by
    name. The killer is named and earns fight_won. The foe Haven felled is
    the one marked dead; before this it was the first foe with an id.
- **Proof.**
  - test: scripts/godpath/test-rivals.js, 41 checks, with controls.
  - mutants: 21, all killed.

## Measured (playloop, varied landing, DAYS=120, seeds 64101-64108, non-goal)

**Haven's own rate (b0, the merged tip without rivals).** Haven earns 1.17
track XP per resident-day:
- field 0.64, craft 0.17, social 0.21, combat 0.10, strange 0.06.

A rival's one deed a person-day (1.0 XP) is that rate within 15%.
`deedsPerDay` stays 1. A deed is whole, so 2 would be 1.7 times Haven's
rate.

**Haven's rung days**, the same in b0 and c1:

| Rung | Days on the 8 seeds |
|---|---|
| Village | 11-17 |
| Regional | 26-41 |
| National | 39-58 |

Haven climbs fast on Explore (codex breadth, 38-61 points) and on the
player's own tracks.

**Rivals (c1).** They reach Village by about day 30-60, Regional by about
60-90, and National by about 90-125 where their people live.

| Measure | Result |
|---|---|
| Rung firsts | 0 of 8 runs |
| Seat firsts | 5 of 8 runs: day 91, 100, 120, 123 and 126 |
| Tribute | none asked |

- **Rung firsts.** No rival reached a rung before Haven.
- **Seat firsts.** The play-loop bot never takes the Table seat, although
  Haven holds National from day 39-58.
- **Tribute.** Two rivals took the road of domination (64102, 64106) and
  reached National, but never ranked above Haven.

**Haven unchanged.** Haven's resident-days, XP and rung days are
byte-identical between b0 and c1. The rivals draw no randomness, and
nothing they did reached Haven in these runs.

## Phone pass (phone/)

The recipe is phone-tribute.js, which follows replay-r1's rules: a loopback
server, a headless Chromium phone, and trusted CDP touch at each control's
centre, refused when off screen or covered.

- **Prepared scene (labelled in the receipt):**
  - A new village with the System arrived.
  - The first neighbour led by a hotheaded leader, given a long run's deeds,
    and made to know Haven.
  - rivalsDaily run once so it asks its tribute.
  - Haven's stores stocked.
  - Saved, then entered by Continue.
- **The taps:** dawn, set out, home, then the evening card's own choice.
- **Results at 390x736 and 390x844:**
  - The card fits the evening screen with no page scroll.
  - Refuse sends the envoy home, and the fire says so. Their resolve goes
    from 0 to 0.3 and Haven's stores are unchanged.
  - Pay moves 4,800 kcal from Haven (107,250 to 102,450) to them (22,686 to
    27,486).
  - The card is gone after either answer. Every touch was trusted.

## Not built yet (later slices)

- Courting Haven's allies.
- Contested ground: rival hunters taking game, and foragers working the land
  daily while unapproached.
- Alien meddlers escalating on the calendar.
- A rival's people carrying their real XP when Haven adopts them.
- Bots that play each road (w6).
- Their knowledge grows only when Haven approaches them (catchUpSim), which
  holds down their Explore.
