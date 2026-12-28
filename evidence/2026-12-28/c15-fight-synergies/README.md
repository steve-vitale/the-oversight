> **Correction (2026-12-28, later the same day):** the fighter counts below missed party members, who join after the first turn
> (startCombat calls tbBeginTurn at game.js:40475; party.js:2297 adds them afterwards). Counted over every turn, holders were in
> about 150 fights, not 24. See evidence/2026-12-28/c15-offers, section 3. "Holders are rarely in a fight" is withdrawn.

# Fight synergies: why they almost never fire (C15, lane fights, 2026-12-28)

Read-only. No game or policy change. Non-goal seeds 9501-9516, playloop, varied landing, none arm.
The probe in a snapshot of 01f011e167, outside the repo, also recorded:
- every offer sheet the bearer answered (the paths on it, the path picked);
- every tactical fight, with the villagers fighting in it and any fight-trigger synergy they or the bearer held;
- the trigger bus's own tally of fires.

Per-run summary: runs.json.gz. The runs reproduce the screen (11 of 16 won).

## No event is missing from the card

All 19 synergies trigger on onHit, onKill, onStrike, onStatusApplied, onBlocked, onAllyHit or onDodge.
Each is raised by the shared tactical engine (game.js trig(), statusEffects.js), which the play-loop fight card drives.
2,935 trigger fires were recorded in these runs. So this is not a wiring bug.

## Why they rarely fire: the holders are rarely in a fight

- 259 tactical fights over 16 runs; 81 had any villager fighting beside the bearer (178 villager fighter-fights).
- A villager holding a fight synergy was in a fight 20 times in all: ember_harvest 7, called_shot 4,
  mourners_chorus 3, paid_to_leave 2, slipstream, sanctuary, master_of_flame and thorn_purse once each.
  The bearer held one (mourners_chorus) in 4 fights.
- Eight of the 19 never formed for anyone: ringcraft, trade_of_blows, living_armor, blood_rage, blood_iron,
  hammer_and_anvil, last_breath_stalk and sand_and_knuckles. All of them need legs from the brawler, shieldbearer
  or drifter paths, or an item.
- Fires: master_of_flame 21, called_shot 10, ember_harvest 4, others 1-2. master_of_flame fired 21 times in
  3 runs while its holder was counted in only one fight start. This count misses something, probably a holder
  who joins after the first turn or a fight that does not start through tbBeginTurn; not isolated.
- How often a condition holds once a holder is fighting (a foe stunned or burning, hit below half health, a kill,
  an ally hit for 8 or more) was not measured: with 24 holder fight-starts (20 villager, 4 bearer) there is too little to read.

## Why the bearer never builds them: what is offered and what the brain picks

The bearer's offer sheets (508 answered over 16 runs) by path: caregiver 29%, drifter 28%, forager 25%, hunter 10%,
survivalist 3%, and explorer, miser, socialite, brawler and shieldbearer about 1% each.

The bearer picked forager 341 times, caregiver 138, survivalist 15, hunter 8, socialite 6, and drifter, brawler,
shieldbearer and explorer never. The play-loop bot picks with the game's own build brain (capable chooseOffers,
Game.buildScore, the same brain villagers use).

So both effects are at work:
- The fight paths' cards (brawler, shieldbearer, explorer) are almost never offered.
- Drifter is offered often, but the brain never takes it.
- Every fight synergy's legs cross two paths. None can be completed from forager and caregiver alone.

## Why the bearer's synergies are almost all social

The three the bearer holds in every run, airtight, tells and string_wall, plus everybodys_friend, farsight and
word_of_mouth, are made only of human skill-lane entries: lie_detector, evidence_board, eagle_eye, open_book,
silver_tongue, gossip_network, pathfinder, peacemaker. Those come from what the bearer does, not from the System's
offer sheet. The play-loop bot talks at Haven a great deal, so its skill-lane synergies are about people.
Its System picks are 67% forager, which pairs into sun_garden and little else.

## For the lead

Three causes, none of them a missing event:
1. Holders are rarely in fights: 20 holder fight-starts in 259 fights.
2. The fight paths are rarely offered (brawler, shieldbearer and explorer about 1% each).
3. The build brain never picks drifter although it is 28% of offers.

Which of these to change is a balance and design call.
