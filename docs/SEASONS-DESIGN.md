# The Oversight: Seasons, a design to build from

Draft 3, 14 December 2026 (§17 records what building and measuring the Seasons prototype changed). This turns Steve's 14 December direction into a game we can build and test, and it was written before any code. An independent design review and a fresh-player playtest of the first prototype were checked against it (see §16), and Steve's verbatim rulings were re-checked on integration.

> "People like making decision not grinding through games. We have all the content. Let's make it more fun, replayable, and easier to hop into for quick games/seasons ... Go through suggested gameplay before building and make sure we are creating a robust prototype." (Steve, 2026-12-14)

## 1. What we are making

You are a contestant on an alien game show that ate the planet. A **Season** is one short roguelite run:

- **About 30 minutes,** played in one sitting or in bites. It saves after every tap.
- **4 Episodes of 5 days.** The System runs the planet's calendar in fast-forward for the cameras, so **each Episode is one season of the year.** The region's hard season always comes, in a different Episode each run.
- **Each Episode ends with a headliner monster at your gate.** Day 20 is the Finale and the Table.

A **Pilot** is a single Episode in about 8 minutes, judged "picked up" or "cancelled." It's practice with real stakes for the Codex and unlocks. It is not a Table win.

**Every tap is a decision.** A tap with one sensible answer is made for you or removed. The engine counts forced taps, so this is measured, not hoped.

**Targets:**
- At most 10% of taps forced.
- 180–260 taps a Season.
- Fights last 3–4 turns at par (headliners 5–7); 15–20 fights a Season.
- First real decision within 15 seconds.
- Learnable in one sitting: Season 1 introduces about 12 ideas, one at a time.

## 2. Steve's rulings this design obeys (verbatim sources on integration)

- **Village loss is true loss.** Player death is "a sad slap on the wrist." You wake in a villager's body, and you must adapt to them.
- **Winning needs "thorough understanding of the villagers."** There is a roster.
- **Early survival is easier, never boring.** Difficulty rises through the run. "Random people and random locations."
- **"Season and location should introduce different pressures."** Some starts are easy, some a struggle.
- **People are finite.** Newcomers are real people from elsewhere, rare and earned. There are no children: Season content draws only adults (18+).
- **There is no cop-out ending.** The lowest win is a lesser seat: "survived game, but subjugated as a species." A run wins only at the Table.
- **The Table "also plays your build."**
  - Every Table scenario must be losable.
  - Scenarios differ "by playstyle, godhood path and moral side."
  - The finale feeds into the Table.
- **Ascension reads the build:** class + subclass payoff + 4 path abilities + a discovered synergy. The god's final, partly game-breaking power arrives only with it, and "has to actually be worth it." 2–3 gods in a village is fine.
- **Each god's power is canon:**
  - Phoenix burns a living villager so you rise; it needs food in you.
  - Feed the Multitude calls a harvest.
  - No Lies makes deception fail.
  - Turn the Pain returns every wound.
- **"Each progression is more than just a banner,"** with new objectives, gameplay and monsters.
- **"Decisions, not chores." "One mobile screen."** "Contests are to be played, not as RNG." "Control must change the board, not the numbers." "Does this let you skip dinner?" Abilities are alien magic, fuelled by food; skills are human. Gear grants actions.
- **The strong bot wins 35–60%.** A competent human should do better.

**Open, for Steve (OPEN-QUESTIONS):**
1. **Run length.** "80–120 days on average" (2026-11-15) against "quick games/seasons" (2026-12-14). Proposal: a Season is 20 in-world days, and the whole show (Seasons 1–6) is the 80–120 day story.
2. **Luck.** It's still unowned ("Which path owns luck is still open"). Season 1 has no luck stat; long shots use visible odds instead.

## 3. What the first prototype taught us (measured, 100 strong-bot runs)

| Measure | v1 | Problem |
|---|---|---|
| Fights per run | 47 | Mostly filler |
| Median turns per fight (90th percentile) | 5 (13) | Too long |
| Plain-Strike taps per run | 129 | The grind |
| Strong-bot win rate, any seat | 96% | Steve's band is 35–60%. My report wrongly counted only full seats. |
| Villagers | Role counters | Not people |
| Abilities | Generic slot effects | Chitin Skin healed |
| HP | Reset each night | So risky cards were free |

## 4. A day, narrated

> **Day 11 · Episode 3 (winter) · Eastern Woodlands.** Stores 14, 9 mouths. You: Body 5 · Wits 4 · Nerve 3, HP 31/52, Fuel 2/4.
>
> **This Episode's road** (shown since day 10): D11 hunt / scavenge · D12 lair / stranger · D13 **?** / forage · D14 rest / scout · D15 **HEADLINER: The Hushwolf** (known tell: *it goes silent first*).
>
> **Dawn.** The host: "Winter, contestants! Ratings LOVE a cold open." Scouts: *raid likely tonight, strength 4–7; your line holds 5.*
>
> **Morning, one of two:**
> - **Deer trail:** stalk a white-tailed deer (+5–7 meals), or meet whatever's on the trail
> - **Scavenge the gas station:** gear (1 in 2), maybe a fight
>
> With Dev (hunting guide; his Hunt post makes 2 meals a night), the trail becomes a **stalk**: two quick choices, Wits against the deer's wariness, odds shown. Taking him costs those 2 meals tonight.
>
> **Afternoon.** The deer is down, but blood draws a **Ridge Runner** (unknown). Tell: *it crouches; its shoulders roll like a sprinter at the blocks.* You guess Dodge: perfect. It's staggered, you have an **Opening** (it expires after your next turn), you strike for double. Next tell: *it hisses, throat swelling.* No idea. Brace. Turn 3: it lies down and pants: *setup*, a free Strike or a chance to read its next move. You strike. It flees at 20%: **let it go**, or **chase** (one free hit at you, full reward). You let it go. Codex: *Ridge Runner — the crouch: Dodge.*
>
> **Level 7.** +1 Body. Draft: **Hawk Eye** (Hunter 2→3/4, *completes Patient Predator*), **Iron Gut** (Survivalist; turns hunger into Fuel), **a rare: Blood Price** (Brawler; perfect answers refund 1 Fuel). Hawk Eye names you *Stalker of the Apex Predator*.
>
> **Night.** 9 mouths, 14 + 6 stores. Spend 2 extra meals: +Fuel, or +HP (31→45)? The headliner is in 4 days. You take HP. The raid rolls 6 against your line of 5: two hurt on their posts, Lena (ER nurse) patches one. Mira (warm) comforts Joe, whose husband died on day 8.

That's about 10 taps, and each is a choice with a visible cost.

## 5. Core loop

### 5.1 The Episode road (the plan you can see)

- **At the start of each Episode, its 5 days are laid out:** two card *types* per day, some "?", and the headliner with one known tell. It works like a Slay the Spire act map: you plan when to rest, when to take the lair, and when to scout.
- **A Scout card** turns "?" into types and shows one more headliner tell.

### 5.2 The day

- **Dawn.** News, maybe a System Event. There's no tap unless there's a decision.
- **Morning and afternoon:** pick one of the two road cards, then optionally one companion.
  - Each companion button shows their real cost: "Dev: −2 meals tonight (his Hunt post), may be hurt in bursts."
  - The last companion is preselected.
- **Night:** everyone eats. Spend extra meals on **Fuel or HP**, one per meal. Then the raid resolves, then posts.

### 5.3 Cards

| Card | What it is |
|---|---|
| Forage | Safe food; yield × the season's abundance |
| Hunt | A stalk of a real animal from the region (§6.3); may draw a predator |
| Lair | A fight with loot and XP |
| Scavenge | Gear, at risk |
| Stranger | A person: recruit, trade, or turn away (moral weight) |
| System Event | A contest or dilemma, played as choices with visible odds |
| Rest | Heal and Mend |
| Scout | Reveals the road and a tell |
| Counter-raid | Fight now to weaken tonight's raid |

Every card shows yield, danger (fight or not, and how hard), HP risk and XP. Hidden chances show as ranges.

### 5.4 People

- **9–12 adult survivors** from `background_survivors.json`, each with:
  - name, age, real former job, their line
  - **sharing** (generous, pragmatic, transactional, fair)
  - **temperament** (steady, bold, cautious, warm, withdrawn, restless, dry, prickly, intense, gentle, anxious)
- **Their job gives human skills** (`job-skills.json`: all 78 jobs mapped). Seven skills:

| Skill | Post | Where it shows up |
|---|---|---|
| Forage (includes cooking) | Forage | |
| Hunt | Hunt | |
| Guard (includes building) | Guard | |
| Mend | Mend | |
| Scout | | Expeditions |
| Talk | | Expeditions and strangers |
| Salvage | | Scavenge |

- **Four posts:** Forage, Hunt, Guard, Mend. Assignments persist. The Village screen suggests a fit; changing posts is never a daily chore.
  - Posts cover at most **70% of upkeep**. The rest must come from your expeditions. You feed the village; it doesn't feed itself.
- **Temperament acts, visibly** (the roster says how):
  - Steady and bold hold the line.
  - Cautious won't take lairs.
  - Restless and anxious may leave after 2 hungry nights.
  - Warm comforts the grieving.
  - Prickly argues when you're ruthless.
  - Generous gives up their meal.
- **Hunger:** 1 hungry night means Weak. 2 means restless/anxious people leave and everyone else is Starving. 3 means death.
- **Hurt:** a hurt person is off their post until Mended. Hurt again while hurt means death. Deaths are permanent and named.
- **Villagers carry 0–1 alien ability** and a path lean, shown in the roster.
- **When you die, the System offers two living villagers at random;** you wake as one, with their skills, their ability and their stats. Your level and drafts stay with your dead body: you start that person's climb again from their own level. Your Codex and Favor stay.

### 5.5 Food and Fuel

- **One number: Meals.**
- **Forage yield** = base × skill × the season's abundance. The boss season is lean, and the run always reaches it.
- **Stores above 2× mouths spoil 25% a night** (rats, rot, floods). This stops snowballing.
- **Extra meals become Fuel or HP.** Fuel never exceeds its max. Fuel gained in a fight is gone by night. No ability nets Fuel inside a fight.
- **Shortage is a named choice:** "6 meals, 9 mouths: who goes without?" Generous people volunteer first.

### 5.6 Raids

- **Forecast at dawn as a range** (for example 4–7), next to your guard line. You can answer with posts, a counter-raid card, or acceptance.
- **Results are graded:**
  - beaten by 1–2: people hurt
  - beaten by 3 or more: deaths
  - beaten by 6 or more with no guards: the village can fall
- **Raids grow each Episode,** and the boss season multiplies them.

## 6. Combat: reading the tell

### 6.1 Answers, per attack

**Each turn shows the monster's next attack as its authored tell text.** You answer:

| Answer | Perfect against | Wrong |
|---|---|---|
| Strike | Windups and recoveries ("strike the windup", "blindside") | Full hit, but you deal damage |
| Dodge | Charges, lunges, beams, lines ("step off the lane") | Half damage |
| Brace | Bursts and roars | Takes 40% |
| Hold | "Wait", "face it", "meet its eyes"; things that punish action | Full hit |
| Shout | Shout counters; shown only if you have Nerve 4+ or a Talk companion | Full hit |
| Offer food | Offer counters; 1 meal; shown only when you have food | Full hit |
| Ability | Varies (Fuel) | |
| Take it (Brawler) | Stores the hit for Turn the Pain | |
| God verb | Varies | |
| Flee | Not on headliners; costs a free hit and the card's reward | |

- **A perfect answer means no damage and an Opening:** your next Strike or damaging ability deals ×2. **An Opening expires at the end of your next turn.** Do you cash it in now, or answer the next tell?
- **Jabs** (plain hits) have no perfect answer: Strike trades, Brace softens.
- **Setup turns** (Record, Rally, Fade, Hold the Map) are choices: a free Strike, or **Read** (learn its next tell's answer). Some setups must be stunned or punished, and the tell says so.
- **Retreats** ("it decides you're not worth dying for"): let it go (half reward) or chase (it takes one free hit at you; full reward).
- **Answers are authored per attack** (`seasons/data/answers.json`). Every monster's damaging attacks use at least two different answers. Across all monsters, **Strike is perfect on 30% or fewer** of attacks. The content build fails otherwise.

### 6.2 Knowledge, with a ceiling

- **Only a perfect answer writes an attack into the permanent Codex.** After that, its tell shows the answer.
- **Wits gives one hunch per fight** on an unknown tell ("probably Dodge"). It's never certain.
- **"Handle it"** resolves a fully known *common* fight in one tap for one average hit. It's never available for headliners or the Finale.
- **From Episode 3, a known attack may come as a variant** (1 in 4): the same tell, a different answer, flagged *"it's changed."*
- **Balance is measured twice:** the strong bot with a fresh Codex, and with a full Codex. Both must land in the band.

### 6.3 Hunts are not fights

- Prey are the region's real animals (`animals.json` via `regions.json` fauna).
- **A stalk is 2 choices:** approach (downwind and slow, or fast) and take (shot, snare or rush). Odds are shown from Wits, Hunt skill and the animal's difficulty.
- Food comes from the land; danger comes from monsters. A hunt can draw a predator.

### 6.4 Companions

They act after you, by skill:
- Hunt adds damage.
- Mend heals you once below 30%.
- Guard intercepts one big hit.
- Talk can Shout.
- Burst attacks hit companions too. A hurt companion is off their post.

### 6.5 Headliners and the Finale

- **The headliner is named on the Episode road, with one tell.** A Scout card reveals more.
- **It fights at your gate.** Your guard line are your companions, and deaths are real. It can never be Handled.
- **Day 20: THE FINALE** (`titans.json`): "It ends in three rounds or it ends you. Feed it something you love, or end it first."
  - It's a 3-round fight.
  - **At most one offering**, and it must be what you value most: your highest-bond villager, your highest-level ability, or all your Favor. The offering skips a round.
  - Losing the Finale loses the run.

## 7. Progression

### 7.1 One level, three stats

- **One Level,** shown everywhere. A strong Season ends around level 10–12; a focused build ascends around level 8 (late Episode 3).
- **Three stats:**

| Stat | Meaning |
|---|---|
| Body | HP and Strike damage |
| Wits | Hunches, stalk odds, scouting |
| Nerve | Shout, Hold, strangers, sponsor boxes, the Table's social beats |

- **Each level:** +1 to a stat, then the draft. Abilities and people carry most of the power; stats stay modest.

### 7.2 The draft

- **Each Season airs 4 of the 10 paths** (random, always including your character's lean). Drafts stay focused and every run differs. Across Seasons, every path and god airs. The first Season airs four beginner-friendly paths.
- **Three cards per draft.** Each shows its path and count ("Hunter 2→3/4"), its exact effect, its Fuel cost, "completes <synergy>" and "payoff". The first draft always offers your lean.
- **Off-path cards are not traps.** One card per draft is off-path and rolls a tier stronger (a deeper starting level).
- **Rare cards:** once per Episode there's a 1 in 3 chance that one card is a **rule-bender** (§7.3).
- **Six slots.** **Sharpen** (deepen) an owned ability instead of taking a new one, using each ability's authored `deepening` levels 2–3. **One free reroll per Episode.**

### 7.3 Authored effects

Each alien ability gets an effect written from its own description (`seasons/data/ability-effects.json`, reviewed), never from its slot role.

- **Combat:**
  - deal N
  - Opening
  - stun ("control changes the board": cancels the shown attack)
  - Read (see the next two tells' answers)
  - armour
  - heal
  - shield a companion
  - bleed
  - execute
  - weaken
- **Field:**
  - forage and hunt yield
  - stalk odds
  - guard line
  - night mending
  - recruit odds
  - purify (bad food becomes meals)
  - see tomorrow
- **Rule-benders,** so broken builds are possible (Steve loves them). Each path has 1–2, usually its payoffs. Examples:
  - Perfect answers refund Fuel.
  - Openings chain.
  - Bleed counts as wounds for Turn the Pain.
  - Companions copy your answer.
  - Hunger feeds Fuel.
  - Stalks never draw predators.

### 7.4 Class and ascension (canon)

- **Class:** 3 abilities of one path, more than any other, names you "<Subclass> of <God>." It gives +1 Fuel max and a path perk that grows with count.
- **Ascension:** class + the subclass payoff + 4 abilities of the path + one discovered synergy using a path ability.
  - **Every path has at least 2 completable synergies.** The data has only 11 completable now, Caregiver has 0, and five paths have 1. Seasons authors the missing ones in the game's voice (`seasons/data/synergies-extra.json`); the build fails otherwise.
- **The god's power arrives with ascension,** canon and worth it:

| God | Power |
|---|---|
| Unkillable | **Phoenix:** when you would die, a living villager burns in your place and you rise whole at their post, if you have Fuel (food in you). No villagers or no Fuel: the death sticks. |
| Living Garden | **Feed the Multitude:** once a day, call a harvest of 2 meals per mouth. |
| All-Seeing | **No Lies:** deception fails. Variants can't fool you, every stranger's lie shows, and the Table's lies are exposed. |
| One-Person Army | **Turn the Pain:** once per fight, return every wound this fight ×3. Take it lets you bank hits on purpose. |
| Others | From their canon text, adapted to cards |

- **Each god's stated weakness is real.** For example, the Between can't stand the guard line.

## 8. The show

- **Day 3:** three sponsors bid (from the 12 aliens); you pick one. Each has **one** thing it loves (hard fights, perfect answers, eating big, saving people, ruthlessness, strangers), which earns Favor.
- **After each headliner, a box:** pick 1 of 3. Favor sets the tier. Contents:
  - **Gear grants actions:**
    - Rope: escape a lost fight, still losing the reward plus 1 hurt
    - Lantern: a night card
    - Bait: choose the next hunt's animal
    - Whistle: a second companion once
    - Field kit: one free Mend
  - meals
  - a draft
  - **No revives.**
- **The host speaks on every screen**: short, snarky, original. It introduces each feature the first time it matters, and only then.
- **Moral side:** choices with strangers, hunger and sacrifice lean you light (shepherd) or dark (wolf). The System tells you what the audience thinks you are. The side shapes the Table.

## 9. The Table (the only win)

- **The System announces on day 1 how seats are judged:** people alive, headliners beaten, Favor, your build, and Codex entries earned this Season. Status shows where you stand.
- **First the Finale, then the Table scene:** three beats that play your build. Each beat's options come from your god or class, your best abilities and your side (light or dark). Every scenario can be lost.
- **Tiers:**

| Tier | Meaning |
|---|---|
| Lesser seat | Survived, subjugated as a species |
| Seat | |
| Full seat | |
| Full seat, divine | Ascended |

- **Losing the Finale, losing the Table scene, or losing the village loses the run.**
- **Band:**
  - Strong bot: 35–60% wins (fresh and full Codex).
  - Medium bot: 10–30%.
  - Random clicker: under 5%.

## 10. Replayability

- **Every Season differs:**
  - region (6) × start season × location (43)
  - 9–12 random adults from 99
  - 3 character offers
  - 4 aired paths of 10
  - 3 sponsor bids of 12
  - headliners drawn per Episode
  - events and strangers
- **Retry this seed** is one tap. Seeds are copyable. **Daily Season** uses a date seed.
- **The death screen names the cause** ("Ridge Runner's charge, day 14") and shows progress toward the next unlock.
- **Deferred until the band is hit:** Ratings (difficulty tiers), Call the Table early, in-run achievement rewards, villager gods beyond one ability.

## 11. Seasons: the rungs (the long game)

| Season | Rung | Question | New objectives, gameplay, monsters |
|---|---|---|---|
| 1 Haven | Village | Can I keep these people alive? | This design |
| 2 The Neighbors | Region | Cooperate, chaos or dominate? | Real neighbouring villages and their people. War depends on who spawns. People leave, are taken, merge. |
| 3 The Nation | Nation | What kind of power? | Courts, self-supplying armies, titans |
| 4–6 | VISION's books | | Unlocked in turn |

## 12. Onboarding and hop-in

- **The title has four buttons:** Continue · New Season · Pilot · Daily.
- **No tutorial screen.** The host introduces one idea when it first matters:
  - day 1: cards, the road
  - first fight: tells
  - first night: food and Fuel
  - day 3: sponsor
  - first level: draft
  - first raid
- **Autosave after every decision.** Continue returns to the exact pending choice.
- **One phone screen:** HUD, host line, the decision and its buttons. Only the Village, Codex and Status lists scroll.

## 13. Architecture

```
seasons/                 deploys at /seasons/ beside the old game; nothing old changes
  index.html             loads the files below in order
  content.js             GENERATED from src/data + seasons/data (build fails on gaps)
  engine/rng.js          seeded RNG kept inside the state
  engine/core.js         decision loop: options(state), act(state, answer) -> new state
  engine/*.js            setup, road+cards, village+night, combat, hunt, progression, show, table
  ui/app.js, ui/style.css
  data/*.json            authored: answers, ability effects, extra synergies, job skills, calendar, sponsors, gear
  tools/build-content.js
scripts/seasons/         node tests + bots, on the quick list; write nothing to the repo
```

- **The whole game is decisions.** `state.decision` is the one pending choice, and `options()` lists its legal answers. Bots, fuzzers and the UI all use the same function. Illegal answers are refused.
- **Engine files are plain scripts** that also `require` in node.

## 14. Proof

1. **Determinism:** same seed + same answers gives an identical state.
2. **Save/resume:** serialize at every step; resuming continues identically.
3. **No softlock:** a fuzzer plays 2,000 random runs and every one ends.
4. **Content gates** (the build fails otherwise):
   - every attack answered
   - per-monster answer variety
   - Strike perfect on 30% or fewer
   - every ability has an effect
   - every path has 2+ synergies
   - adults only
5. **Bots:** strong, medium and random.
   - The band holds for fresh and full Codex.
   - The strong bot ascends 20–40%, and every god ascends somewhere across seeds.
   - No god is dead.
6. **Feel metrics:**
   - forced taps ≤ 10%
   - 180–260 taps
   - fight median 3–4 turns
   - 15–20 fights
   - the strong bot reaches headliners at 40–70% HP
7. **Phone proof:** a real browser at 390×736 and 390×844, one screen, screenshots inspected, Continue after a reload.

## 15. Out of scope now

- Seasons 2 and later
- Ratings
- Call the Table
- Leaderboards
- Audio
- Tile walking
- Item inventories

## 16. What the reviews changed (draft 1 → 2)

- **Answers are authored per attack** with variety rules. Openings expire. Jabs, setups and retreats are real choices.
- **HP carries across the Episode.** Night meals buy HP or Fuel.
- **Knowledge has a ceiling:** a perfect answer is needed to learn, Handle it is commons only, and later Episodes bring variants. The band is measured with fresh and full Codex.
- **Food:** a guaranteed lean season (Episode = season of the year), posts cover at most 70%, and stores above 2× mouths spoil.
- **Cut:**
  - 6 stats to 3 (Body, Wits, Nerve)
  - 6 posts to 4
  - sponsors to one love each
  - rerolls to one per Episode
  - villager gods, Ratings and Call the Table deferred
  - luck left open
- **Added:**
  - the Episode road (plan ahead)
  - 4 aired paths per Season
  - off-path cards a tier stronger
  - rare rule-benders
  - companion costs on the button
  - raid ranges with graded results
  - a named death cause
  - Retry seed
- **Canon fixes:**
  - Phoenix burns a villager and needs food
  - Feed the Multitude makes food
  - No Lies is about deception
  - Brawler can bank hits
  - Finale: at most one offering
  - succession offers two villagers, not the whole roster
- **Corrected:** v1 was too easy (96% any-seat wins), not on-band.

## 17. What building it changed (draft 2 → 3)

The prototype in `seasons/` was built from this design, then played by bots (strong, medium, dark-side and random) and by hand in a phone-sized browser. Each change below came from a measured failure, not a guess.

| Measured problem | Change |
|---|---|
| The village starved by mid-Season. Posts covered about 40% of the meals, so every day was a food chore. | Post yields raised (forage 1.4 × abundance, hunt 1.4). Posts now cover about 60%; one food card a day keeps you level. |
| One raid on an empty guard line killed the whole village. | No total wipes: a raid steals meals and kills at most 2. The raid curve was softened. |
| A shortage took one tap per hungry person, up to 6 taps a night. | One decision between named plans: you and the volunteers, those who ate last night, or turn someone out (dark). Hand-picking is still there. |
| A perfect answer dealt no damage, so the Finale's three rounds could not be won by reading well. Fights ran 5.3 turns. | **Riposte:** a perfect answer counters for your Strike damage and leaves an Opening. Fights now run 3.4 turns. |
| The Finale had 650 HP against a three-round clock. | Its HP is a damage check you build toward (80 + 11 × level). All its tells are shown, and a forecast on the Build tab from day 15 compares its HP with your three-round output. |
| A successor at level 1 sank the run. | Succession: the new body starts two levels under the old one and inherits the old body's best power. Class and godhood die with the body. |
| Pilots were 100% wins. | Pilots air in the region's hard season with a tougher headliner, and are judged on ratings: village, headliner, perfect reads, larder. A picked-up Pilot can be **aired as a full Season**: same village, same contestant. |
| Bond never grew, so "feed it someone you love" was arbitrary. | Bond grows each day someone comes with you, and more for standing at your gate on headliner night. |
| Two sponsors on offer often loved the same thing. | The three bids always have three different loves. |
| A useless god verb (Raise Echo with no dead) was offered. | Verbs that would do nothing are not offered. |
| Five canon survivor lines mentioned children. | Seasons shows adult-only rewrites (`seasons/data/line-overrides.json`), and the content build fails on any line that mentions children. |

**Measured now** (200 runs each, `node scripts/seasons/test-seasons-band.js`):

| Who | Win rate |
|---|---|
| Strong bot, fresh Codex | 50.5% |
| Strong bot, full Codex | 53% |
| Medium bot | 11.5% |
| Strong bot, Pilot | 49.5% |
| Dark-side bot | about 47% |

- About 155 taps a Season and 35 a Pilot.
- Fights take 3.4 turns. Forced taps are under 4%.
- 46% of strong runs reach a class; 20% become a god.

**Still open** (logged in `docs/OPEN-QUESTIONS.md`):
- Run length: quick Seasons against the 80–120 day runs.
- Who owns luck.
- Whether a picked-up Pilot should be the normal way into a Season.
