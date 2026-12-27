# Ability census: who held each ability, who used it, and what blocked the rest

Branch agent/w10-ability-census, from lead/next 0a90c60774. No game code was changed and no new sims were run.

## The data and its limits

- **Source:** the only panels on disk with per-ability held and used counts, `evidence/2026-12-16/sim-value/`.
  - **panel:** 160 runs; seeds 27001-27016 × 10 policies (reference, reference-chaos, reference-dark, reference-league, capable, maker, merchant, caregiver, playloop, naive).
  - **holdout400:** 2,400 runs over capable, maker, merchant, caregiver, playloop and naive.
  - Both panels ran 150 days on base e972d70af, under the observer `scripts/sim-value-probe.js` (`coverage.groups.abilities`).
- **The game has changed since then.** abilities.json changed in 33 commits after e972d70af. The 142 ids are the same, and the table reads the file as it was at e972d70af. A census of today's game needs a fresh observed panel.
- **Every count is a number of runs**, not a number of presses.
- **held** means the probe found the ability at least once in the run:
  - in the player's slots;
  - in an NPC's abilities;
  - in a god's final abilities;
  - in a skill lane at level 1 or more.
- **player-held** counts the player only. The probe does not keep an NPC-only count. `held − player-held` is the number of runs where only someone else held it.
- **used** counts:
  - a successful `useAbility` (the probe's own wrap, plus the `ability_used` telemetry row with `ok` not false);
  - the data-`triggers` `trigger` row;
  - NPC rows: `combat_brain_cast`, `villager_ability_effect` and `godpath_verb` with a `who`.
- Regenerate the table with `node evidence/2026-12-27/ability-census/census.js` from the repo root. It prints to stdout and writes nothing.

## Headline

- **Every ability was held.** All 142 were held by the player in at least one run (`zero: []`).
  - Holdout: only phoenix_clause misses a policy (naive).
  - Panel: 28 are missing from some policy (panel-report.txt line 38).
- **Offers:** 93 abilities were offered. The other 49 never come from the offer screen, because they unlock by another route: background/teach, granted, trial, practice, latent knack, fallback, discovery or ascension.
- **58 were seen used.** That is 58 in the panel and 57 in holdout. mediator was used in 17 panel runs (the reference bots) and in no holdout run.
- **84 were never seen used.** They fall into three groups, and only the first group is a clear "never pressed":

| group | count | what the data says |
|---|---|---|
| Actives with data `actions`, held, never pressed | 3 | thief, grave_robber, scarecrow |
| Legacy pressable abilities (no data actions; pressed through `activateAbility`) | 8 | **cannot tell.** A legacy press can never be counted (fault 1 below) |
| Modifier-only passives | 73 | **cannot tell.** There is no signal when a modifier applies (fault 2) |

All 5 abilities with data `triggers` were seen triggering or used: gossip_network, pyrokinesis, fusion_reactor, static_toss and landslide.

## Never used, ranked by whether a real player could reach them

A real player can reach every one of the 84. Each was held by the player in hundreds of holdout runs, apart from cannibal_frenzy (56) and time_skip (68). The ranking therefore follows what stands between a player who holds the ability and its use.

### 1. Held often, pressable now, and no bot presses them

| ability | player-held runs p / h | route | blocker |
|---|---|---|---|
| thief (steal_pantry, camp) | 56 / 653 | background/teach | No bot has a reason to press it. oracle-v2 blacklists it ("steals from the village"). The reference bot's `QUIET_PLAN` has no entry, so it presses it only as a synergy practice leg, which never happened. Livelihood, capable and playloop have no route at all. |
| grave_robber (rob_grave, explore) | 40 / 594 | background/teach | The same: blacklisted by oracle-v2, and no plan entry anywhere. Its precheck needs a body in reach ("No body in reach to rob."). Because no bot ever tried, the data can't tell whether that gate is ever met. |
| scarecrow (stage_injury, explore, 20 kcal) | 43 / 592 | background/teach | The same: blacklisted by oracle-v2, and no plan entry anywhere. |
| mediator (mediate_dispute, social) | 135 / 2051 | learned | Used in 17 panel runs, by the reference bots, which press it when a known conflict is unresolved (`I.home && I.quarrel`). The livelihood bots never press it, so holdout shows 0. |

For thief, grave_robber and scarecrow the blocker is "the bots never press it", not a missing grant route or a refusal. Whether their prechecks can be met in play is **not established**: nothing ever asked.

### 2. Legacy pressable: used or not is invisible to this data

The abilities, by holdout player-held runs: field_medicine 2246, herbal_remedy 1544, compost_king 1015, echo_location 683, dowsing 434, blood_magic 117, time_skip 68, cannibal_frenzy 56.

- **The fault.** `Game.activateAbility` always returns `null`; the core in game.js computes `fired` and drops it. The abilityActions.js dispatcher passes that `null` up. The telemetry wrap (telemetry-hooks.js:76) writes `ok: r !== false && r != null`, so every legacy press is recorded as `ok: false`. The probe skips rows with ok false, and its own wrap covers only `useAbility`. The same was true at e972d70af.
- **What that hides.** A legacy press cannot be told apart from a refused press. The bots do press these abilities:
  - the reference bot presses blood_magic (kcal below 25%, HP above 70%), echo_location (away from home) and dowsing (away, fewer than 2 water);
  - it never presses time_skip, cannibal_frenzy or compost_king (`LEGACY_NEVER`);
  - livelihood presses field_medicine on a wound of 20 HP or more;
  - oracle-v2 calls `activateAbility('dowsing')`.
- **So the zero is not a finding.** Players may well use all of these.
- **purify**, the ninth legacy ability, shows up as used (4 panel / 169 holdout runs). It is the same kind of ability, so its count must come from another route, most likely NPC rows. Its source was not traced.
- **Misclassification.** sim-value-lib's `activatable` list is "has data actions", so these 9 are listed as passives in "Passive abilities held but never seen to trigger".

### 3. Modifier-only passives: the data can't tell

There are 73 of them, listed in the table below with the verdict "cannot tell". They are held widely; eagle_eye, diplomat, triage and steady_hands are each held in 2,000 or more holdout runs. A held modifier applies through `modTarget` and similar reads, and nothing records that application. "Never used" here means only "never observable". Holding one is not proof its effect ever mattered, and the zero is not proof it never did.

## Follow-ups (faults found; none fixed here)

1. **Legacy presses are uncounted.** `activateAbility` returns `null` even when the press fired. The telemetry wrap and the probe therefore record every legacy press as a failure.
   - Fix: return `fired`, and make the dispatcher pass it through.
   - Proof: a test that a fired blood_magic press counts and a refused one doesn't, with a failing control.
   - Note: this changes a return value that callers may read, so audit them first.
2. **Modifier passives have no signal.** No telemetry exists for a held modifier changing a result, so 73 abilities can't be judged from sims.
   - Fix: a cheap per-target "applied with a nonzero value" counter in `modTarget`, observer-only.
3. **The sim-value lib misclassifies the legacy abilities.** Its `activatable` list is "has data actions", so the 9 legacy abilities are reported as passives. The lib should take the `_legacyActivatables` ids as activatable.
4. **thief, grave_robber and scarecrow are pressed by no bot.** Their prechecks have never been tried in a sim.
   - Fix: give a policy a reason to press each. For example, thief when the pantry is short and the player is starving; grave_robber when a body is in reach.
   - This would also prove whether their gates are ever met. It is a policy change, so the lever goes through the usual measurement.
5. **mediator is pressed only by the reference bots.** The livelihood bots (capable, maker, merchant, caregiver, playloop) never mediate a known quarrel.
6. **49 abilities never appear as offers.** That is by design: their routes are background/teach, granted, trial, practice, latent knack, fallback, discovery or ascension. The census found no fault in it, but the offer counts say nothing about how reachable these are; only the held counts do.
7. **Three ids are uncatalogued:** god, keepsake and settle_debt appear as ability ids in runs but are not in abilities.json.
   - god and keepsake are routed in `abilityActionDef`.
   - settle_debt was not traced.
   - Either catalogue them, or have the probe file them as non-ability verbs.
8. **Not established, by any of this data:** whether any precheck refused a press. The summaries keep no refusal counts. The reference bot's `refQuietAbilityRefusedById` is in the per-run policy context, not in the summary.

## Per-ability table (all 142)

Columns give panel / holdout400 run counts. `kind` takes one of four values:

- active: has data actions;
- legacy: pressed through activateAbility;
- trigger: has data triggers;
- modifier: modifiers only.

Rows are sorted with the never-used first, then by kind and by holdout player-held runs.

| ability | kind | unlock | held runs p / h | player-held p / h | offered p / h | used runs p / h | verdict |
|---|---|---|---|---|---|---|---|
| thief | active | learned | 80 / 981 | 56 / 653 | 0 / 0 | 0 / 0 | held, never pressed |
| grave_robber | active | learned | 50 / 743 | 40 / 594 | 0 / 0 | 0 / 0 | held, never pressed |
| scarecrow | active | learned | 59 / 703 | 43 / 592 | 0 / 0 | 0 / 0 | held, never pressed |
| field_medicine | legacy | granted | 151 / 2246 | 151 / 2246 | 0 / 0 | 0 / 0 | cannot tell: legacy presses are not counted |
| herbal_remedy | legacy | granted | 101 / 1544 | 101 / 1544 | 0 / 0 | 0 / 0 | cannot tell: legacy presses are not counted |
| compost_king | legacy | learned | 64 / 1015 | 64 / 1015 | 0 / 0 | 0 / 0 | cannot tell: legacy presses are not counted |
| echo_location | legacy | system_offer | 91 / 1117 | 46 / 683 | 90 / 1243 | 0 / 0 | cannot tell: legacy presses are not counted |
| dowsing | legacy | system_offer | 49 / 704 | 23 / 434 | 69 / 953 | 0 / 0 | cannot tell: legacy presses are not counted |
| blood_magic | legacy | system_offer | 20 / 245 | 12 / 117 | 41 / 434 | 0 / 0 | cannot tell: legacy presses are not counted |
| time_skip | legacy | system_offer | 18 / 239 | 7 / 68 | 35 / 356 | 0 / 0 | cannot tell: legacy presses are not counted |
| cannibal_frenzy | legacy | system_offer | 9 / 133 | 3 / 56 | 45 / 387 | 0 / 0 | cannot tell: legacy presses are not counted |
| eagle_eye | modifier | trial | 160 / 2395 | 160 / 2395 | 0 / 0 | 0 / 0 | cannot tell: no signal for modifiers |
| diplomat | modifier | learned | 159 / 2344 | 159 / 2282 | 0 / 0 | 0 / 0 | cannot tell: no signal for modifiers |
| triage | modifier | granted | 151 / 2246 | 151 / 2246 | 0 / 0 | 0 / 0 | cannot tell: no signal for modifiers |
| steady_hands | modifier | granted | 160 / 2397 | 139 / 2051 | 0 / 0 | 0 / 0 | cannot tell: no signal for modifiers |
| still_hands | modifier | learned | 139 / 2051 | 139 / 2051 | 0 / 0 | 0 / 0 | cannot tell: no signal for modifiers |
| evidence_board | modifier | trial | 144 / 1891 | 144 / 1891 | 0 / 0 | 0 / 0 | cannot tell: no signal for modifiers |
| lie_detector | modifier | granted | 144 / 1891 | 144 / 1891 | 0 / 0 | 0 / 0 | cannot tell: no signal for modifiers |
| open_book | modifier | learned | 144 / 1891 | 144 / 1891 | 0 / 0 | 0 / 0 | cannot tell: no signal for modifiers |
| preservation_instinct | modifier | granted | 128 / 1688 | 128 / 1688 | 0 / 0 | 0 / 0 | cannot tell: no signal for modifiers |
| soft_step | modifier | discovery | 155 / 2059 | 134 / 1655 | 0 / 0 | 0 / 0 | cannot tell: no signal for modifiers |
| generous | modifier | learned | 140 / 1945 | 114 / 1462 | 0 / 0 | 0 / 0 | cannot tell: no signal for modifiers |
| camp_cook | modifier | learned | 81 / 1082 | 81 / 1082 | 0 / 0 | 0 / 0 | cannot tell: no signal for modifiers |
| pathfinder | modifier | granted | 123 / 1772 | 73 / 1071 | 0 / 0 | 0 / 0 | cannot tell: no signal for modifiers |
| wanderer | modifier | fallback | 73 / 1071 | 73 / 1071 | 0 / 0 | 0 / 0 | cannot tell: no signal for modifiers |
| silver_tongue | modifier | granted | 120 / 1473 | 102 / 1068 | 0 / 0 | 0 / 0 | cannot tell: no signal for modifiers |
| draw_fire | modifier | learned | 125 / 1736 | 74 / 1060 | 0 / 0 | 0 / 0 | cannot tell: no signal for modifiers |
| night_eyes | modifier | system_offer | 139 / 1879 | 91 / 1045 | 88 / 1305 | 0 / 0 | cannot tell: no signal for modifiers |
| storm_ear | modifier | learned | 68 / 1022 | 68 / 1022 | 0 / 0 | 0 / 0 | cannot tell: no signal for modifiers |
| scrounger | modifier | learned | 129 / 1842 | 70 / 1013 | 0 / 0 | 0 / 0 | cannot tell: no signal for modifiers |
| cornucopia | modifier | system_offer | 150 / 2121 | 68 / 995 | 84 / 1192 | 0 / 0 | cannot tell: no signal for modifiers |
| beast_calm | modifier | latent_knack | 152 / 2238 | 71 / 908 | 55 / 670 | 0 / 0 | cannot tell: no signal for modifiers |
| swimmer | modifier | learned | 112 / 1371 | 58 / 883 | 0 / 0 | 0 / 0 | cannot tell: no signal for modifiers |
| translator | modifier | system_offer | 118 / 1518 | 69 / 869 | 117 / 1590 | 0 / 0 | cannot tell: no signal for modifiers |
| bodyguard | modifier | learned | 127 / 1399 | 70 / 819 | 0 / 0 | 0 / 0 | cannot tell: no signal for modifiers |
| photosynthesis | modifier | system_offer | 125 / 1675 | 59 / 776 | 62 / 906 | 0 / 0 | cannot tell: no signal for modifiers |
| lucky_rock | modifier | system_offer | 126 / 1429 | 66 / 727 | 93 / 1233 | 0 / 0 | cannot tell: no signal for modifiers |
| shield_wall | modifier | learned | 75 / 878 | 61 / 718 | 0 / 0 | 0 / 0 | cannot tell: no signal for modifiers |
| rally | modifier | learned | 78 / 866 | 50 / 674 | 0 / 0 | 0 / 0 | cannot tell: no signal for modifiers |
| poisoner | modifier | learned | 68 / 830 | 44 / 643 | 0 / 0 | 0 / 0 | cannot tell: no signal for modifiers |
| bloodhound | modifier | latent_knack | 129 / 1627 | 62 / 635 | 70 / 764 | 0 / 0 | cannot tell: no signal for modifiers |
| the_touch | modifier | latent_knack | 145 / 2040 | 49 / 621 | 46 / 549 | 0 / 0 | cannot tell: no signal for modifiers |
| cold_blooded | modifier | system_offer | 88 / 1050 | 53 / 617 | 103 / 1640 | 0 / 0 | cannot tell: no signal for modifiers |
| rain_dancer | modifier | system_offer | 120 / 1523 | 51 / 617 | 76 / 991 | 0 / 0 | cannot tell: no signal for modifiers |
| loud_chewer | modifier | system_offer | 112 / 1447 | 47 / 580 | 82 / 1080 | 0 / 0 | cannot tell: no signal for modifiers |
| crowd_favorite | modifier | system_offer | 86 / 1137 | 49 / 510 | 77 / 944 | 0 / 0 | cannot tell: no signal for modifiers |
| extra_stomach | modifier | system_offer | 128 / 1429 | 47 / 460 | 46 / 571 | 0 / 0 | cannot tell: no signal for modifiers |
| bird_whisperer | modifier | system_offer | 113 / 1268 | 61 / 458 | 73 / 855 | 0 / 0 | cannot tell: no signal for modifiers |
| battlefield_grace | modifier | system_offer | 108 / 1406 | 33 / 444 | 59 / 678 | 0 / 0 | cannot tell: no signal for modifiers |
| feast_engine | modifier | system_offer | 113 / 1314 | 43 / 442 | 65 / 686 | 0 / 0 | cannot tell: no signal for modifiers |
| harvest_table | modifier | system_offer | 91 / 1116 | 44 / 437 | 59 / 624 | 0 / 0 | cannot tell: no signal for modifiers |
| beard_moss | modifier | system_offer | 95 / 1174 | 45 / 412 | 71 / 776 | 0 / 0 | cannot tell: no signal for modifiers |
| adrenaline_control | modifier | trial | 57 / 884 | 22 / 371 | 51 / 617 | 0 / 0 | cannot tell: no signal for modifiers |
| cornered_rat | modifier | system_offer | 36 / 687 | 21 / 362 | 59 / 772 | 0 / 0 | cannot tell: no signal for modifiers |
| third_eye | modifier | system_offer | 35 / 531 | 14 / 359 | 62 / 967 | 0 / 0 | cannot tell: no signal for modifiers |
| cartographers_eye | modifier | system_offer | 55 / 679 | 16 / 322 | 64 / 819 | 0 / 0 | cannot tell: no signal for modifiers |
| rally_aura | modifier | system_offer | 83 / 944 | 25 / 319 | 69 / 802 | 0 / 0 | cannot tell: no signal for modifiers |
| survivor | modifier | fallback | 99 / 805 | 21 / 300 | 46 / 762 | 0 / 0 | cannot tell: no signal for modifiers |
| adrenaline_surge | modifier | trial | 27 / 590 | 11 / 262 | 25 / 499 | 0 / 0 | cannot tell: no signal for modifiers |
| lifeline | modifier | system_offer | 55 / 811 | 19 / 250 | 35 / 423 | 0 / 0 | cannot tell: no signal for modifiers |
| nowhere_man | modifier | system_offer | 39 / 597 | 13 / 230 | 46 / 791 | 0 / 0 | cannot tell: no signal for modifiers |
| deep_reserves | modifier | system_offer | 77 / 668 | 32 / 220 | 45 / 519 | 0 / 0 | cannot tell: no signal for modifiers |
| misdirection | modifier | system_offer | 63 / 724 | 13 / 212 | 50 / 787 | 0 / 0 | cannot tell: no signal for modifiers |
| ember_heart | modifier | system_offer | 62 / 622 | 24 / 211 | 41 / 344 | 0 / 0 | cannot tell: no signal for modifiers |
| blood_frenzy | modifier | system_offer | 30 / 426 | 10 / 185 | 52 / 455 | 0 / 0 | cannot tell: no signal for modifiers |
| back_from_the_brink | modifier | system_offer | 74 / 698 | 18 / 174 | 33 / 356 | 0 / 0 | cannot tell: no signal for modifiers |
| keepers_oath | modifier | system_offer | 43 / 569 | 15 / 174 | 42 / 476 | 0 / 0 | cannot tell: no signal for modifiers |
| squirrel_friend | modifier | system_offer | 33 / 312 | 17 / 145 | 71 / 759 | 0 / 0 | cannot tell: no signal for modifiers |
| symbiote | modifier | system_offer | 64 / 533 | 9 / 129 | 25 / 447 | 0 / 0 | cannot tell: no signal for modifiers |
| prophecy | modifier | system_offer | 22 / 322 | 5 / 125 | 28 / 356 | 0 / 0 | cannot tell: no signal for modifiers |
| hoarders_interest | modifier | system_offer | 54 / 500 | 11 / 122 | 42 / 429 | 0 / 0 | cannot tell: no signal for modifiers |
| sweetener | modifier | system_offer | 58 / 507 | 10 / 113 | 41 / 480 | 0 / 0 | cannot tell: no signal for modifiers |
| taste_vision | modifier | system_offer | 20 / 225 | 10 / 108 | 45 / 626 | 0 / 0 | cannot tell: no signal for modifiers |
| chitin_skin | modifier | system_offer | 42 / 388 | 9 / 106 | 23 / 400 | 0 / 0 | cannot tell: no signal for modifiers |
| eyes_in_back | modifier | system_offer | 17 / 244 | 7 / 106 | 45 / 484 | 0 / 0 | cannot tell: no signal for modifiers |
| last_rites | modifier | system_offer | 33 / 451 | 4 / 99 | 31 / 317 | 0 / 0 | cannot tell: no signal for modifiers |
| hoarder | modifier | system_offer | 25 / 239 | 9 / 91 | 50 / 589 | 0 / 0 | cannot tell: no signal for modifiers |
| hive_mind | modifier | system_offer | 27 / 239 | 9 / 86 | 31 / 406 | 0 / 0 | cannot tell: no signal for modifiers |
| second_skin | modifier | system_offer | 14 / 215 | 7 / 82 | 23 / 507 | 0 / 0 | cannot tell: no signal for modifiers |
| hollow_bones | modifier | system_offer | 21 / 232 | 12 / 79 | 25 / 339 | 0 / 0 | cannot tell: no signal for modifiers |
| mourners_bond | modifier | system_offer | 24 / 314 | 9 / 77 | 28 / 337 | 0 / 0 | cannot tell: no signal for modifiers |
| haggle | modifier | system_offer | 26 / 248 | 7 / 75 | 46 / 523 | 0 / 0 | cannot tell: no signal for modifiers |
| pact | modifier | system_offer | 18 / 165 | 7 / 57 | 54 / 546 | 0 / 0 | cannot tell: no signal for modifiers |
| phoenix_clause | modifier | ascension | 57 / 391 | 23 / 52 | 0 / 0 | 0 / 0 | cannot tell: no signal for modifiers |
| field_dressing | active | granted | 160 / 2392 | 160 / 2367 | 0 / 0 | 64 / 3 | used |
| stalk | active | practice | 158 / 2330 | 153 / 2134 | 0 / 0 | 77 / 310 | used |
| mediator | active | learned | 135 / 2051 | 135 / 2051 | 0 / 0 | 17 / 0 | used |
| peacemaker | active | trial | 135 / 2051 | 135 / 2051 | 0 / 0 | 125 / 1838 | used |
| animal_ken | active | learned | 133 / 1858 | 133 / 1858 | 0 / 0 | 94 / 729 | used |
| patient_aim | active | granted | 143 / 2166 | 128 / 1703 | 0 / 0 | 129 / 1773 | used |
| blood_trail | active | practice | 131 / 1648 | 131 / 1648 | 0 / 0 | 54 / 21 | used |
| game_sense | active | granted | 131 / 1648 | 131 / 1648 | 0 / 0 | 112 / 1236 | used |
| tracker | active | learned | 131 / 1648 | 131 / 1648 | 0 / 0 | 79 / 352 | used |
| haymaker | active | practice | 124 / 1720 | 115 / 1502 | 0 / 0 | 103 / 1097 | used |
| green_thumb | active | system_offer | 153 / 2157 | 95 / 1404 | 140 / 1922 | 85 / 1094 | used |
| green_whisper | active | latent_knack | 160 / 2399 | 87 / 1259 | 36 / 650 | 51 / 740 | used |
| ambush | active | practice | 96 / 1116 | 92 / 1087 | 0 / 0 | 77 / 615 | used |
| iron_stomach | active | trial | 160 / 2369 | 85 / 978 | 51 / 582 | 72 / 815 | used |
| brawler_instinct | active | granted | 91 / 1120 | 79 / 940 | 0 / 0 | 61 / 779 | used |
| come_get_some | active | learned | 91 / 1112 | 49 / 785 | 0 / 0 | 22 / 163 | used |
| tripwire | active | learned | 74 / 973 | 43 / 696 | 0 / 0 | 39 / 493 | used |
| shoulder_check | active | learned | 73 / 839 | 56 / 689 | 0 / 0 | 6 / 10 | used |
| pack_hunt | active | system_offer | 124 / 1616 | 63 / 663 | 61 / 684 | 113 / 1383 | used |
| scream_cheese | active | system_offer | 105 / 1455 | 53 / 662 | 70 / 979 | 73 / 965 | used |
| intimidating_presence | active | trial | 90 / 797 | 56 / 660 | 0 / 0 | 61 / 564 | used |
| hogtie | active | learned | 89 / 956 | 49 / 641 | 0 / 0 | 17 / 74 | used |
| dead_aim | active | learned | 60 / 642 | 59 / 638 | 0 / 0 | 49 / 476 | used |
| trophy_room | active | system_offer | 114 / 1372 | 54 / 550 | 78 / 825 | 50 / 425 | used |
| war_cry | active | practice | 95 / 1339 | 42 / 502 | 69 / 785 | 11 / 151 | used |
| bird_strike | active | system_offer | 132 / 1435 | 50 / 500 | 65 / 596 | 116 / 1101 | used |
| static_toss | active | system_offer | 109 / 1349 | 40 / 461 | 49 / 509 | 88 / 1071 | used |
| rage | active | system_offer | 80 / 1101 | 35 / 457 | 63 / 704 | 62 / 760 | used |
| pocket_sand | active | system_offer | 82 / 923 | 28 / 427 | 53 / 773 | 56 / 584 | used |
| the_crowd_moves | active | system_offer | 86 / 1117 | 34 / 414 | 54 / 577 | 54 / 773 | used |
| mending_hands | active | system_offer | 77 / 1290 | 30 / 412 | 45 / 613 | 28 / 421 | used |
| trade_of_blows | active | trial | 76 / 1029 | 23 / 409 | 37 / 638 | 52 / 575 | used |
| fear_aura | active | system_offer | 99 / 1166 | 33 / 406 | 60 / 741 | 67 / 752 | used |
| long_table | active | system_offer | 97 / 1226 | 30 / 352 | 43 / 637 | 64 / 742 | used |
| turncoat | active | system_offer | 77 / 968 | 19 / 333 | 52 / 642 | 27 / 267 | used |
| cheese_wheel | active | system_offer | 73 / 990 | 30 / 320 | 59 / 609 | 53 / 763 | used |
| leech | active | system_offer | 73 / 858 | 19 / 275 | 42 / 621 | 24 / 339 | used |
| stoke | active | system_offer | 75 / 793 | 27 / 273 | 41 / 362 | 39 / 486 | used |
| water_breathing | active | system_offer | 48 / 659 | 12 / 266 | 51 / 641 | 5 / 34 | used |
| live_broadcast | active | system_offer | 59 / 754 | 23 / 261 | 49 / 513 | 24 / 410 | used |
| unbreakable | active | system_offer | 37 / 642 | 15 / 240 | 39 / 540 | 12 / 160 | used |
| bribe | active | system_offer | 81 / 892 | 14 / 215 | 54 / 673 | 33 / 355 | used |
| second_wind | active | system_offer | 64 / 699 | 27 / 196 | 47 / 468 | 2 / 58 | used |
| retribution | active | system_offer | 62 / 741 | 13 / 193 | 37 / 454 | 23 / 279 | used |
| blink | active | system_offer | 52 / 494 | 14 / 170 | 28 / 469 | 15 / 66 | used |
| aegis_link | active | system_offer | 61 / 604 | 12 / 161 | 35 / 407 | 15 / 100 | used |
| landslide | active | system_offer | 46 / 529 | 10 / 161 | 36 / 294 | 25 / 323 | used |
| foresight | active | system_offer | 26 / 465 | 7 / 151 | 42 / 521 | 19 / 309 | used |
| freeze_tag | active | system_offer | 42 / 373 | 8 / 119 | 32 / 446 | 2 / 53 | used |
| gravity_well | active | system_offer | 42 / 368 | 6 / 109 | 31 / 292 | 6 / 30 | used |
| molt | active | system_offer | 54 / 480 | 12 / 100 | 29 / 403 | 8 / 42 | used |
| raise_earth | active | system_offer | 33 / 295 | 5 / 100 | 23 / 277 | 12 / 105 | used |
| coin_guard | active | system_offer | 33 / 308 | 12 / 86 | 29 / 307 | 19 / 147 | used |
| switcheroo | active | system_offer | 20 / 267 | 4 / 82 | 22 / 305 | 4 / 131 | used |
| purify | legacy | system_offer | 109 / 1571 | 44 / 530 | 63 / 819 | 4 / 169 | used |
| gossip_network | trigger | trial | 160 / 2400 | 160 / 2400 | 0 / 0 | 124 / 1597 | used |
| pyrokinesis | trigger | system_offer | 105 / 1330 | 42 / 507 | 65 / 782 | 47 / 644 | used |
| fusion_reactor | trigger | system_offer | 28 / 522 | 26 / 494 | 28 / 536 | 18 / 285 | used |

{"held, never pressed":3,"cannot tell: legacy presses are not counted":8,"cannot tell: no signal for modifiers":73,"used":58}
