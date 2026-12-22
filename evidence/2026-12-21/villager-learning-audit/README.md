# Are villagers properly learning all the kinds of crafting and skills? (w10, 2026-12-21)

Steve asked: "Are villagers properly learning about all the different types of
crafting and other skills?" This is an audit only. No game code was changed.

## Setup

- **Tree:** 606fca9556, the agent/w10-moot-memory tip, archived to D:.
- **Panel:** non-goal seeds 9401-9416, the capable and playloop bots, varied landing, 90 loop days. That is 32 runs and 345 living villagers at day 90.
- **Observer:** `learnprobe.js` (source in the summary) only watches. It wraps `npcLearnSkill` (tagging the route: old job, villager lesson, player lesson, track level), `villagerLearnsPlant` (with its source), `npcHasAbility`, `knowTarget`, `hasKnowledgeUnlock` and the villager armour, weapon and ammo craft days. It snapshots every living villager on days 1, 30, 60 and 90.
- **Errors:** none.
- **Code map:** a read-only code map was written alongside this; the findings below cite its functions.

## Answer, by kind

| Kind | Do villagers learn it? | Does knowing it change what they do? |
|---|---|---|
| Knowledge skills (78) | **Partly.** 3,121 villager-to-villager lessons, 1,004 from track levels and 1,789 from old jobs. Nothing came from the player, because the bots never use "I could show you X". | **Partly.** The skills that carry an ability work: medicine, tracking, butchering, stalking and combat. The others are mostly labels; see the table. |
| "Know-how" skills with no ability attached (38, e.g. snare_wire, cordage, mending, woodcraft, stonework, fishing, purify_boil, fire_rain, shelter_debris, star_navigate, calm_panic, fear_manage, anatomy) | **No, apart from the old job.** `skillFit` scores them 0.25, under FIT_MIN 1, so a villager never picks one to learn from another villager. Their share stays flat across the 90 days (snare_wire 4→8%, cordage 2→5%, mending 1→7%). | **No.** Their level-1 effect is an unlock (make_snare, make_cordage, repair, knap_tool, boil_water, build_shelter, fire_wet, navigate_night, calm, forage_read). `hasKnowledgeUnlock` was asked 0 times for a villager in 32 runs; every call was for the player. |
| Skill levels | Villagers stay at L1, or L2 when the skill matches their old job. `gainSkillLaneXP` exists for the player only. | Most L2 and L3 effects never reach a villager. |
| Armour (bark, hide) | **Yes.** 0% know a recipe on day 1, 59% by day 90 (34% at L2). Routes: wearing it, handling hides, lessons, a blind success. | **Yes.** 1,548 villager armour crafts. |
| Weapons (spears, bows) | **Yes.** 48%→100%, learned by handling or seeing them. | **Yes.** 285 crafts. |
| Ammo | **Yes.** 0%→35%. | **Yes.** 314 batches. |
| Snares | **Some.** 10%→25% (old job and agency lessons). This is a separate flag, not the snare_wire skill. | **Yes:** traplines. |
| Pit traps | **No growth.** 4%→2%. | Traplines. |
| Plants and foraging knowledge | **Yes, strongly.** 9%→99% know 5+ plants. Mostly word of mouth (49,698), then mentoring, the fireside, fieldwork and lessons from the player (1,733). | **Yes:** forage yield and choice (`forage.yield` read 896 times). |
| Garden practices (spacing, water, pests, seed) | **Almost never.** 2%→4%. Only farmers and gardeners have them, and villagers rarely harvest beds themselves. No teaching route exists. | Yes, but only for the few who have them. |
| Cooking | **Yes.** 11%→49%, mostly by practice. | **Yes:** cook duty. |
| Preserving | **Yes.** 15%→43% (24 of the runs; the first 8 read the wrong key). | **Yes.** |
| Butchering / cleaning | **No growth.** 15%→13%. | Yes, for those who have it. |
| Task practice (hunt, forage, wood, water and the rest) | **Yes.** 0%→63% reach a practice rung (8+ repetitions). | **Yes:** competence and yield. This, and not knowledge skills, is what sets job output (`villagerCompetence` never reads `npcSkills`). |
| recipes.json crafts (37), food techniques (clean, cook, preserve, render), hunt-method readiness, books, skill levels 2-3 by use | **No. Only the player can.** | n/a |

**Never learned by any villager in 32 runs:** purify_solar, hive_craft,
forage_identification, taught_hands, pattern_recognition, ant_trail, dead_aim and
scarecrow. system_theology and system_architecture are not teachable by design.

**Learned widely, but nothing a villager does reads it** (0 reads in 32 runs):

| Skill | Share of villagers who know it by day 90 |
|---|---|
| steady_hands | 58% |
| soft_step | 61% |
| diplomat | 48% |
| gossip_network | 31% |
| read_people | 21% |
| silver_tongue | 20% |
| pathfinder | 19% |
| old_world_cache | 19% |
| generous | 18% |
| foraging (its compost_king ability) | 25% |

`lptable.txt` in the summary has the full per-skill table: share on days 1, 30,
60 and 90, routes, carried ability, villager reads, and the level-1 effect.

## Rolls on the learning paths (Steve: outcomes from causes, not rolls)

| Where | Roll | Cause that could replace it |
|---|---|---|
| skill-teaching.js `villagerSkillLessonsDay` | `dayRoll < 0.15` (VILLAGER_DAILY_CHANCE) | days the pair worked the same task (practice), the learner's need for it (their job, a gap the village has), trust between them, and the teacher's level. Use `tallyCause`, as fireside teaching and mentoring already do. |
| villager-build.js armour, weapon and ammo craft days; game.js `villagerPocketAmmo` | `Math.random() < 0.35 / 0.85` decides success, and a success teaches L2 | recipe level, materials known, steady_hands, days at the bench (a tally) |
| game.js `villagerCuriousExamine` | 0.7 to keep studying, plus a random plant | the plant on the ground they work, and hunger |
| game.js `villagerMealDay` | `0.06 × food skill` and a random plant | the plants actually on the worked ground |
| game.js `villagerExperimentBeat` | random tester | occupation, curiosity and hunger, already computed |
| game.js `nonverbalDrawCheck` (teachPlant) | `0.45 + 0.15 × read_people` | read_people level, trust, days together |
| villager-objectives.js teach chore | `pick(here)` | need, which `agencyTeachVillager` already computes |
| villager-objectives.js `objReturnEffect` | `R() < 0.18` for a pit catch to teach | days the trap was worked, and game density |
| betrayal.js `npcInviteDecision` | `Math.random()` against a 5-95 chance | it already sums trust, bond, affinity, temperament, mood, fear and party size. Accept on a threshold of that sum, or tally it. |
| betrayal.js `npcInviteTick` | `R() < 0.6 / 0.25 / …` and a random invitee | the strongest want that day |
| game.js `craft` (the player's) | 0.35 / 0.6 blind, 0.85 known | same as the villager craft days |

Already roll-free, using `tallyCause`: word of mouth, fireside teaching, mentoring,
`agencyTeachVillager` (snare, pit, plants), the practice ladder and garden practices.

## What the player sees

- Each villager-to-villager lesson writes a journal line: "{A} taught {B} {Skill}." This happens even when the player is away.
- A track skill writes "{name} got good at {Ability}".
- Skills from a villager's old job appear silently.
- The People roster lists "Skills: …" with no levels, and nothing about crafts, traps or plants. It is hidden until the System arrives (`officeRosterHTML`), so before the System there is no view of who knows what. Canon says "Human skills should be learnable before the system shows up".
- Nothing tells the player who can teach whom. The only sign is a "Teach me X?" or "I could show you X." row appearing in conversation.
