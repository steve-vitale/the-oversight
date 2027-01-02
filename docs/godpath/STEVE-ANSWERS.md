# Steve's answers — god paths, Table, testing

Direct answers from Steve, in his words. **These outrank every summary,
brief, or proposal**, including `opus-brief-ability-system.md` and both
versions of `opus-godpath-proposal.md`. Add new answers at the top, dated,
verbatim.

---

## 2026-10-14 (no spoilers: the Table before day 90)

As quoted in commit `410818dcd1` (2026-10-14), copied here 2026-12-23 so nobody
has to find it again:

> "Not just greyed out before 90, nonexistent. Don't spoil the game for them."

That commit kept the Arc IV foreshadowing without the name: "One day humanity
will need a case to make." (game text, not his words).

## 2026-11-14 (plan, draft, cleanup)

Said directly in the planning session of 2026-11-14:

**Q: Should the scaffold-to-finished plan replace the ROADMAP ordering?**
**A:** "Replace it" (chosen from the options offered). Breadth stays frozen;
depth work is unfrozen. See `docs/ROADMAP.md`.

**Q: How far should the ability draft change?**
**A:** "Real draft" (chosen from the options offered): offers from the whole
eligible pool with rarity weights and a bias toward what you hold, with
limited rerolls and banishes paid in food.

**On winnability:** "It's not consistently winnable." Also: "Continue all
according to plan, work until completion. In parallel where possible."

## 2026-10-22 to 2026-11-13 (rulings recorded elsewhere, gathered here)

Each line is a quote as another repo file records it, with that file. They
were law already; this section only puts them where agents are told to look.

- **No pity timers** (2026-10-22): "No pity, that's why we have skills that
  can be improved. Knowledge is the pity system." `docs/DECISIONS.md:1052`
- **Village, not villager** (2026-10-23): "It's about the village not the
  villager." Rejects bearer-only special cases. `docs/DECISIONS.md:1062`
- **Dead gossip is a bug** (2026-10-23): "Gossip that never surfaces ever is
  an issue somewhere." `docs/DECISIONS.md:1066`
- **No protection at the Table** (2026-10-27): "idk why they need protection
  at the endgame table". `docs/steve-call-decision-pack-20261024.md:57`
- **One villager brain** (2026-11-06): "Make sure all our intelligence
  systems are coherent and in one spot. These aren't separate systems but
  building one villager brain that prioritizes based on who that person is
  and the people and things around them they interact with." and "Address
  all villager intelligence gaps." `docs/VILLAGER-BRAIN.md:12-16`
- **Arena mirror** (2026-11-07, a lean): "Probably cap mirror for arenas."
  `evidence/2026-11-07/sim-mirrorcap-prereg.md:5`
- **The Standing ladder** (2026-11-07): "Yes build it and test it".
  `evidence/2026-11-10/sim-capstoneready-b-prereg.md:6`
- **Radiation** (2026-11-08): "There must be a cure for the radiation, not
  just handing the pellet off." `evidence/2026-11-08/sim-pellet-rads-prereg.md:30`
- **Reconcile** (2026-11-10): "get things reconciled and merged".
  `evidence/2026-11-10/reconcile-divergence.md:3`
- **Coverage** (2026-11-10): "Measure all so we can improve…" (the record
  continues past this line). `evidence/2026-11-10/sim-cookfirst-a-prereg.md:3`
- **Mirror panel** (2026-11-13): "Test a geared scholar first."
  `evidence/2026-11-13/sim-mirrorcap-panel3-geared-prereg.md:19`

Rulings from this period that exist only as paraphrase (path choice is
player-only, monsters don't flee, an offered seat doesn't withdraw, medics
can cure, the scholar counts as a villager for the veteran bar) are **not**
copied here. Per AGENTS.md a paraphrase is not law; ask Steve.

## 2026-11-07 (alien players: twelve meddlers, not contestants)

On what alien players are — meddlers, not contest opponents:

"more like adversarial villagers. Monsters with intelligence and personality, characters."

The roster grows from eight personas to twelve. Alien players rig
outcomes and meddle; they never fight IN a contest as opponents.
(Wild fights follow the existing alien-player fight path; contests get
interference only — the sadistic rig, the benevolent lifeline, and each
new persona's own meddler moves.)

On the personality spectrum for the twelve:

"the 12 must range across real personalities"

— meddling, benign, neutral, dutiful executioner, raging psychopath,
spoiled child, etc. — not just the current three dispositions
(sadistic/neutral/benevolent).

The four new personas filling the gaps were presented to Steve the
same day — Quill the meddler (fussy adjuster, never fights head-on),
Kess the dutiful executioner (procedural, polite, cannot be reasoned
with), Howl the raging psychopath (uncontrolled, erratic,
unpredictable), Bibi the spoiled child (obscenely rich heir, tantrums,
buys outcomes) — and approved 2026-11-07 16:55 CST:

"Yes proceed with those aliens"

See docs/ALIEN-PLAYERS.md for the twelve-persona roster and the
meddler-moves wiring. Open questions Q1 (roster size) and Q3
(contest opponents or meddling-only) are answered by this ruling and
deleted from docs/OPEN-QUESTIONS.md; Q2 ("stranger" overload) stays
open.

---

## 2026-10-20 (gardens, Haven size and abilities)

"It seems like garden rows/number should upgrade with haven size. Are they getting used in long playthroughs? In general, the garden path really only makes sense for the ability path. IRL things take too long to grow so we need to account for that reality. Gardens are only a little effective without a character who has invested in gardening abilities etc."

See `../GARDENS.md` for the current mechanic audit, measured use and the
implementation contract. This quote does not specify numerical growth/yield
values or authorize describing a proposed redesign as already implemented.

## 2026-10-15 (balanced measurement and challenge)

"Winning shouldn’t be easy. A reduction in win rate is cause for investigation and consideration not automatically assuming it’s a regression. Keep documentation on our levers that impact survival."

"Yes, let’s create a more balanced set of measuring telemetry we can optimize from. Don’t simply look at win rate, we need to make sure many key metrics aren’t regressing. Plan this out and make repeatable and scalable."

"Make sure that combat isn’t the only viable way to obtain good gear. We want to see viability in game for all playstyles. Do contests and tv shows reward enough? Auditing for any dead spots in feature usage?"

See MEASUREMENT-PLAN.md, SIMULATING.md and SURVIVAL-LEVERS.md one directory up.


## 2026-10-15

"Keep on running simulations and adjusting levers!"

"Those targets are all flexible. If a subclass doesn't appear, that either
means we need to tweak the game or it's truly useless and maybe needs cut.
Feel free to be flexible."

## 2026-10-14 (latest, round 7)

"Yes can address player as you. Job to skills sounds right if it's balanced
well." (Bios and the System's assessment may speak to the player in second
person. The job → background skill pairings stand, subject to a balance
check in sweeps.)

## 2026-10-14 (latest, round 6)

"Those calls are fine for now." (Claude's calls: job → path lean plus a wider
offer window for class diversity; a named class's payoff may appear on any
track; "held the class 10 days" as a placeholder god deed; no XP raise beyond
~8 player level-ups; first run counted per device; endings written gods →
classes → tracks.)

## 2026-10-14 (latest, round 5)

On composing Table endings (path final + one build coda: ~70 codas — 10 gods,
20 subclasses, 5 tracks, × light/dark — instead of 675 bespoke endings; ~6
fully playable regions first): "Nope good idea that's kinda manageable."
On the player starting with their own familiarity of the land: "Yeah I think
that makes sense."

## 2026-10-14 (latest, round 4)

"Get the important stuff built, leave the bulk of work once scaffolded to the
muse agent to resume. But set it up for success in all future endeavors."

On showing the season: "Okay add season line but that's a small knowledge
unlock as you speak to people. Where we are in the world becomes part of
conversation."

## 2026-10-14 (latest, round 3)

On trimming the eastern woodlands' 48 animals to real eastern species:
"Sure aren't they eastern already?" (They weren't: bison, javelina,
alligator and python spawned on every map. Trim approved.)

On local/visitor/stranger: "Yes the local visitor map looks okay just maybe
not granular enough or synced to our available starting options. Flesh out
where it needs to be to make sense, either with starting characters or new
locations to originate. I did answer a few of your repeated questions
already."

(Note to agents: check this file before asking Steve anything. Don't
re-ask.)

## 2026-10-14 (latest, round 2)

"Human skills should be learnable before the system shows up. Do a quick
audit for exceptions. Maybe first run let them land in the origin they choose
a character from. Random after. Yes both groups exist.

Expedition is leaving your village as a nomad to find remaining family. That
should be another bonus ending. Seek out and find family according to
backstory and where they went. Yes that's okay to run a wet/dry year.
Whenever the player starts, should be the season the game starts in. Like it
happened right when they started playing, for immersion. What is your
estimate on play time for a full campaign?
Let's buff everyone, or at least feel more comfortable with improving
abilities to compensate etc. Keep that codex rule. Yes that's good for seek
knowledge."

(Context: "both groups" = the Taken and the scattered kin; "that codex rule" =
a dead bearer's skills stay in the Codex as the office's written knowledge;
"seek knowledge" = villagers read their 1-of-3 offers and seek only when they
know too little about their own build.)

## 2026-10-14 (latest)

**On villager builds:** "Villagers can't just take the next ability, they
need to seek knowledge about the abilities and go for a build that suits
their technology."

Answering the tracks/keepsake/roster round: "Good calls! Continue all."
(The 10-path roster with 2 subclasses each is approved to build.)

**On parity:** "Villagers and players should get the same XP, when in doubt
we treat them the same way. You should get to swap on level up or keep
existing. No I don't think you should take your XP or the abilities. You
become that villager. That's why you have to treat villagers and players as
similarly as possible, and villagers need to act in smart ways, including
towards getting good gear and builds. They want to win as well."

**On the strange track and family:** "Yes any death for strange path,
eventually we will add more family content but canon is that people got
randomized and split up across the world. The family arc has to be late game
content at the global stage."

**On the world:** "Please provide muse scaffolding for establishing the rest
of the nations as starting regions and places that can be accessed. This also
necessitates other starting flora and fauna, and we can truly have the
starting characters be thrown into a random enviroment. What else needs to be
adapted to the new environments? We don't need every country but take a shot
at like all continents/subcontinents roughly. Your job is inclusive and
synergistic design that muse agent will execute against. Build the rest
though, just not the massive content expansion."

## 2026-10-14 (late night)

**On coherence:** "We need all these features coherent. Gods are rough
representatives of what starts out as jobs and classes, or playstyles."

**On sentimental items:** "Sentimental items need to compete with accessory
gear for the extra slots available. The gear must both contribute to some
bigger structure in the game kinda like you mention but each must grow into
evolving levels of what act like skills or abilities. They start off doing
nothing, they start doing a little, but they displace gear or accessories that
would typically give other actions or boosts."

(Design: `docs/COHERENCE-SPINE.md`.)

## 2026-10-14 (night)

**On ability classes:** "The classes are supposed to be oriented around the god
paths as icing on the cake. Each god path can have some intended subclasses
though that fit the build. Let's keep thinking this way."

**On the ending:** "Good call on the ending." (THE HOSTS approved.)

**On progression:** "I think we need to sync the player and villager system.
But the villager system sounds like the better model." / Key trigger: "Yes
that trigger sounds good with n being determined and tuned later." /
Ambiguous abilities: "I want your executive judgement. Reuse what you can but
things need to be useful and make sense."

## 2026-10-14 (evening)

**On abilities vs skills:** "We have a slot for skills. I intended abilities
to be gained from a variety of related XP sources. Things acquired from
events and other meaningful experiences, knowledge learned etc should be
typically ending up in skills, unless it fits the magic power theme. There
should be maybe 8 natural level ups plus a few other gifts or events etc that
compete for those 6 slots. I just want everything in its logical
categorization."

**On waiting at the Table:** "waiting should have a cost- but also an
opportunity for the truly powerful. Waves get truly ridiculous and maybe we
can throw an Easter egg monster in at a certain milestone and enough crazy
punishment. Something else on the scale of titan class but even bigger.
Something that has to be fought across the entire map etc. all working as a
key to unlock the best ending for humans at the table. Should be almost
impossible to get. This will present a final target for our game breaking
builds to conquer."

**On the Table prompt:** "It will get annoying if we ask them about the table
every morning after it's available. Make it an option in haven once
unlocked." (Implemented: Haven panel "Take your seat", 116a8b9d.)

**On the Table method:** "The table method we chose is kinda low drama and it
lets the ending be kinda farmed."

## 2026-10-14 (later)

**On the keepsake beam rule:** "Bonded vests blocks beams was never a rule,
probably just a vague suggestion recorded. Look for evidence of a coherent
system in each feature and correct where necessary as it contributes to the
whole." (Rule removed; full coherence audit in
`evidence/2026-10-14/coherence-audit.md`.)

**Q: Should diplomacy, conquest, titan kills, kind/cruel conversation and detective work count toward the ending?**
**A:** "Yes, all of them." (Implemented: ledger event mapping.)

**Q: What is the one source of truth for "a build"?**
**A:** "Redesign it." (Part of the god-path redesign.)

**Q: Should ability gifts offer a choice?**
**A:** "It's supposed to already pick 1 of 3 are you sure it doesn't do this
already? The first ability is pick 1 of 3." (Verified: arrival, contest and
aid offers were choices; the audience-trial gift was not, and is now 1 of 3.)

**Q: What happens if the Table is reached early?**
**A:** "The table should all be relative until actually entering it when it
locks. Even if they qualify early, there's room for them to change or
influence path until they get to the very end." (Implemented: tableInvite.)

## 2026-10-14

Context: `evidence/2026-10-14/opus-assumption-review.md` §5.

**Q: Is the ability brief yours?**
**A:** "Muse's summary." Treat it as a draft; only Steve's direct quotes are law.

**Q: What should the last hour of a winning run feel like?**
**A:** "Both, linked": the titan finale feeds into the Table, and the
Table also plays your build.

**Q: How should god-path work be tested, given sim bots make zero ability uses?**
**A:** "Build a bot": first invest in a sim player that actually uses
abilities and builds, so sims can measure.

**Q: Should a player be able to change light/dark at the Table?**
**A:** "The ending you can win is set as you enter the table, but that
doesn't mean they play the same table scenario or that they can't lose
their scenario no matter what path, light or dark. Each playstyle and
godhood path, moral choice version should have its own ending."

### What follows directly (no interpretation needed)

- Which ending is on offer is fixed at entry, and that's intended.
- Every Table scenario must be **losable**, light or dark. Today 5 of 7 light walks can't fail; that's a defect.
- Scenarios must **differ by playstyle, godhood path and moral side**. Today six paths share one 3-beat menu shape.
- The Table must **read the build**. Today no `table*.js` file reads abilities, gear or godhood.
- The finale campaign must **connect** to the Table.

### Open (needs Steve)

- How "playstyle × godhood path × moral side" combines into a manageable number of endings (see the assumption review follow-up).

## 2026-11-15 — difficulty curve, the villager roster, early variety

Steve, verbatim (chat, 2026-11-15):

> "address all gaps. Tuning should make it so it's progressively more
> difficult to survive. Winning should be tough and require thorough
> understanding of the villagers as well as adaptability when their
> original character dies and they wake up in one of their villagers
> bodies. Early survival should be easier, but due to difficulty of the
> game we need to keep the early game from feeling boring and repetitive.
> Random people and random locations should help this. To help a player
> win, after system wake-up each character should get access to the
> villager roster which gives you basic build and class stats for each
> other villager, updated each time they go to the haven/village building.
> What other mechanics are missing to deliver intended game experience?"

### What follows directly

- Survival difficulty rises over the run: early survival easier than now,
  later survival harder. The scorecard's first-bearer-at-day-60 target
  (70%) stands; the win band (35-60%) stands, and winning must not be
  near-certain for a bot that uses its verbs (97% on 2026-11-15 is a defect).
- Winning should demand knowing the villagers and adapting after the
  bearer dies and the player wakes in a villager's body.
- The early game must not be boring or repetitive; random people and
  random locations are the named tools.
- After the system wakes, the bearer has a villager roster: basic build
  and class stats for every other villager, refreshed each time the
  bearer enters the Haven / village building (a snapshot, not live).

## 2026-11-15 — raiders, run length, progressions (answers to OPEN-QUESTIONS Q11-Q15)

Steve, verbatim (chat, 2026-11-15):

> "Raiders shouldn't have knowledge of successor location, but a raid can
> wipe out a whole village if all the villagers are home and unprepared for
> a fight etc."

> "Need more context on counter and die warning." (Q13)

> "14 sounds silly and way too simple. Sounds like an over fixation by you
> but need more context." (Q14)

> "15 need more context of all the progressions. The game should last
> 80-120 days on average. Tune using that. Make sure each progression is
> more than just a banner, it's new objectives, gameplay, and monsters."

### What follows directly

- Q11: a raider that kills the bearer does not home in on the successor.
  Raids themselves stay lethal: an unprepared village at home can be
  wiped out.
- Average run length target: 80-120 days. Tuning uses it.
- Each progression stage must bring new objectives, gameplay and monsters,
  not just an announcement.

## 2026-11-15 — tune for village deaths, not bearer deaths

Steve, verbatim (chat, 2026-11-15):

> "But also we are tuning for village deaths not bearer deaths. I'm fine
> with someone having an early accident and losing their original
> character. But it should still be difficult to get a village to the end.
> Even though some endings are basically just that you survived, barely. No
> winning planet or people back, no intergalactic standing. Just sad winners
> of a messed up game."

### What follows directly

- The survival target is the village, not the bearer. Losing the first
  bearer early is acceptable; the scorecard's "first bearer alive at day
  60 >= 70%" row is retired as a target (kept as context only).
- Getting a village to the end should be difficult.
- Some endings are bare survival: no planet won, no people back, no
  standing. "Sad winners of a messed up game" is a real, intended ending.

## 2026-11-15 — what loss means

Steve, verbatim (chat, 2026-11-15):

> "Village loss is true loss. Player death is a sad slap on the wrist. You
> can join a new village as a player and then that village is the new
> story. If the player dies when not a part of a village, they also
> permadeath. Sounds like a good achievement to give."

### What follows directly

- The run is lost when the village is lost. A bearer's death is a setback,
  not a loss, while a village remains to carry the story.
- A player can join a new village, and that village becomes the story.
- A player who dies while not part of any village dies for good (permadeath:
  the run ends).
- An achievement for that (surviving, or dying, as a lone player outside any
  village) is welcome. Exact achievement wording is open.

## 2026-11-15 — pulling weight, and pressure on big villages

Steve, verbatim (chat, 2026-11-15), answering whether the freeloader exile
should credit fighting and hunting, and which lever should threaten big,
rich villages (population upkeep, winter storage, raids on away workers):

> "Yes most activities should count towards pulling weight. I want all
> those pressures. Give me more context and info on those targets."

### What follows directly

- The freeloader clock credits work, not only food handed in: hunting,
  fighting, healing, crafting, teaching, patrol, trade and the other deeds
  count. Same rule for villagers and the bearer.
- All three village pressures ship: upkeep that grows with village size,
  a lean season (winter/dry) the stores must carry, and raids on villagers
  working away from the Haven.
- The 35-60% win band and the day-90 cash-out floor are not yet confirmed (the cash-out was cut and the floor lifted 2026-11-16);
  Steve asked for more context first (OPEN-QUESTIONS).

## 2026-11-15 — season and place set the pressure

Steve, verbatim (chat, 2026-11-15):

> "Season and location should introduce different pressures. Some times and
> locations means that food is abundant and survival is relatively easy.
> Other locations and places are barren and it becomes more of a struggle to
> survive with limited food and water etc. that starting randomization plus
> accounting for that locations seasonality should allow for a lot of
> natural replayability."

### What follows directly

- Each playable region has its own food and water abundance per season;
  some starts are easy and some are a struggle, by design.
- The random starting region plus its real seasonal calendar is the main
  source of run-to-run variety in survival pressure.

## 2026-11-16 — going early, and what the lowest win is

Steve, verbatim (chat, 2026-11-16), answering the day-90 cash-out floor:

> "I think if they are strong enough to win they should be allowed to go
> early, but the final challenges etc shouldn't become easier. It should
> take an incredible build. But we shouldn't stop them from trying and
> losing. But no cop out respected village. What is that? This is a game
> show with planetary stakes. The lowest level win is "survived game, but
> subjugated as a species after a lesser table seat"."

### What follows directly

- No day floor on the Table (supersedes the 2026-10-13 "no win before day
  90" floor). The Table exists once the run earns its seat; its doors, bars
  and prices are the same on any day. A run may sit early and lose.
- An early win must take an incredible build: the challenge is never eased
  for sitting early.
- The Respected Village cash-out is cut. A run ends won only at the Table.
- The lowest win is a lesser-seat Table win: the game is survived and
  humanity is subjugated as a species.
- Still owed: the 35-60% win band (context given 2026-11-15, not ruled).

## 2026-11-16 — early sitting, pace, and the phoenix

Steve, verbatim (chat, 2026-11-16):

> "Early sitting should probably be harder. Analyze current game pace to
> see what's missing to get us to a longer game? Our our simulations
> acting like players and trying for higher grade victories? All aspects
> of game getting used now?
>
> Tell me more about the phoenix system, it should be not quite that quick
> to get voted out but I'm wondering if you've properly simulated how a
> person should grow their standing and earn the villagers respect enough
> to make them willing to sacrifice. The phoenix ability is an end game
> god path right? So the idea is that you are so valuable to the village
> that they would give their life for you."

### What follows directly

- Sitting at the Table early should be harder than it is now (2026-11-16
  record: half the strongest bot's wins came before day 60).
- The phoenix exile should not come that quickly.
- The phoenix is meant as an end-game power: the village values you so
  much that someone would give their life for you. Respect and standing
  have to be earned for that to work.

## 2026-11-16 — god paths unlock the final power

Steve, verbatim (chat, 2026-11-16):

> "It sounds like the god paths don't work right. The idea is that the path
> unlocks a final, partly game breaking ability as you ascend to godhood.
> Phoenix is one of those abilities. Address thes godhood gaps and any
> others you have found. We need our sims playing the whole game."

### What follows directly

- Ascending a god path unlocks that god's final, partly game-breaking
  ability. The phoenix is one of them, so it arrives with godhood.
- Fix the godhood gaps and the other gaps found (pace, early sitting,
  unused systems).
- The simulations must play the whole game.

## 2026-11-16 — the win band is for a strong player

Steve, verbatim (chat, 2026-11-16), answering whether the 35–60% win band
applies to a strong bot or a median player:

> "That target should probably apply to a strong player. I'm guessing our
> strong sim player is probably worse than a competent human."

### What follows directly

- The 35–60% runs-won band applies to the strong reference bot.
- Steve expects a competent human to play better than that bot, so the
  bot's 86% means the game is too easy; tune toward the band, not the bot.

## 2026-11-17 — ascension is the build, not waves

Steve, verbatim (chat, 2026-11-17):

> "The more you describe gods it feels like the build is all wrong. It's
> based on the build synergy, not any waves. Once they get enough built in
> the same path with enough synergy they can ascend. All gods need to work
> this way. Only after ascension should they get that final game breaking
> ability and those abilities have to actually be worth it."

### What follows directly

- Ascension reads the build: enough abilities in one path plus enough
  synergy. No wave or day floor.
- The same rule for every god (so no per-god gate that one god can't meet).
- The final power arrives only with ascension, and each must be worth it.
- Open (asked): whether the authored per-god deeds keep any role.

## 2026-11-17 — deeds, Refuses Death, villager gods

Steve, verbatim (chat, 2026-11-17), answering Q17-Q19:

> "Idk about these deeds. Probably don't need them if too complicating. The
> refuses death, it again sounds like you've misunderstood the mechanic I
> described or this wouldn't even be a question. What fucking cards are you
> talking about?
>
> There are 12 villagers and many god paths. 2-3 including the player
> character isn't crazy in a single village"

### What follows directly

- Deeds: not needed. They stay out of ascension and out of the player's view.
- Phoenix is the Unkillable's final ability, held from ascension. Refuses
  Death (Phoenix + Second Wind) counts for whoever holds Phoenix that way;
  there is no separate Phoenix card to draft.
- 2-3 gods in one village, the player included, is fine.

## 2026-11-17 — people are finite

Asked whether Haven should be roughly its 12 starting people plus a handful
who join over the run (the sims showed 27-93 newcomers a run replacing
10-97 deaths). Steve, verbatim (chat, 2026-11-17):

> "Yes build as you say. People are finite. They must come from another
> village."

### What follows directly

- No one appears from nowhere: every newcomer to Haven is a real person who
  lived in another village and leaves it to come.
- Newcomers are rare and earned; there is no automatic top-up.
- A death is a lasting loss to the village.

## 2026-11-17 — moving between villages is not cooperative

On the first build (villages gave up anyone above 6, politely). Steve,
verbatim (chat, 2026-11-17):

> "It's not necessarily cooperative. I think you built that mechanic wrong."

Asked which way people should move, Steve picked all three offered options
(the option wording is mine, the picks are his):
- They choose to leave: a person leaves their village for Haven because
  Haven looks better, whether or not their village agrees; their village
  resents it and may retaliate; no minimum of 6, a village can be hollowed
  out.
- Taken by force: raids and conquest can carry people off, Haven from
  others and others from Haven.
- Both directions: Haven's own people can choose to leave for a village
  that treats them better.

## 2026-11-17 — what to fix next: the war, then the price

Asked which cause of the 88% win rate to fix first ((1) the war rarely
threatens Haven; (2) the Table's price mostly measures time survived),
Steve picked "Both, war first" (option wording mine): make the war
dangerous, measure it, then rework what the Table prices.

## 2026-11-18 — war is a possibility; newcomers have many roads

Steve, verbatim (chat, 2026-11-18), on the grudge raids and the rout:

> "I don't want war to always happen. It's a possibility depending on the
> neighboring villages that spawn and the people that spawn in them."

> "New Villagers can also be nomads or people looking for their family etc.
> or if a village nearby is about to collapse they might combine with yours
> or vice versa"

### What follows directly

- Conflict with a neighbour depends on who that village and its people are;
  some neighbours never go to war.
- Newcomers are not only leavers from villages: nomads and people looking
  for their family also come.
- A village about to collapse may merge into Haven, and Haven about to
  collapse may merge into a neighbour.

## The rungs up to national (2026-11-19)

> "It's seems like in general we aren't pulling off the intended impact of
> the various levels up to national. This is supposed to represent larger
> groups of organized efforts, either via cooperative, chaos, or domination
> at each larger level of stakes. I feel like this is completely unrelated."

### What follows directly

- Each rung (village, regional, national) stands for a larger group of
  people organised toward something, with higher stakes than the rung below.
- Three ways to organise them: cooperation, chaos, or domination.
- The rungs as built feel unrelated to that. Treat it as a defect, not a
  matter of tuning.

## Harder, luck, no change notices, findable features (2026-11-19)

> "Make harder. For the finale, probably I just need more indie from you in
> the plan. The wheel game, some abilities maybe should affect any RNG type
> outcomes, or some luck stat somewhere. What path should be associated with
> that? Synergies with any god builds?"

> "Why are we using real estate to explain to people that a feature has
> moved? We have no users."

> "Make sure the game is approapriately accessible and that a human player
> will know or learn how to access each feature in a timely manner."

### What follows directly

- Winning gets harder.
- Luck reaches long-shot outcomes. Which path owns luck is still open.
- No in-game notices about features that changed or moved.
- Every feature must be accessible, and the game must teach where each one lives in time to use it.

## 2026-11-20: no children

> "What? There aren't supposed to be kids. SMH newborns? You really go off the rails"

- Neighbours' people are all adults.
- A village that regains a person takes in a named adult wanderer, never a birth.
- The lead had added "villages have children" (2026-11-18/19) and named newborns (2026-11-20). Both are removed.
- Older baby systems still exist but do not fire in a 150-day run: rare births at day 270+ in `simVillageDay`, and the naming rite (`naming-rite.js`). Whether to cut them is open (OPEN-QUESTIONS Q23).

## 2026-11-20: armies supply themselves; no baby system

> "No, armies need to supply themselves. You keep choosing mechanical simple solutions when the reality is that the army is made of the complex villagers that live in this world. This game doesn't turn into risk all of a sudden. Yeah there never should have been a baby system."

- A titan muster is a camp of people. No flat food charge falls on anyone's stores.
  - The camp's people forage near it by what they know, and the land thins as it stands.
  - An ally's home sends food as far as its people are giving.
  - The bearer may carry food out.
  - Hungry people weaken, then walk home according to their temperament.
- The baby system is removed entirely: births, the baby naming rite, and the birth drama.

## 2026-12-14: journeys replace walking; the play loop is the form factor

> "This shouldn't actually change all that much in the game, only how it is
> accessed. Ideally, we wouldn't even truly lose the open/generated world
> aspect. We just filter it for them using the journey types and options from
> there. Allows us to use more 2D imagery to set the scene on each activity.
> And then the world should be relatively static. Going the same direction
> should allow you to routinely forage from that area, sometimes you will
> encounter a monster there. We basically are just removing the clicking tile
> by tile feature, and each larger node on the map serves as an area to be
> encountered on a journey node. The node map is the same grid. Fog of war
> until explored. More explorations record what can be gotten there and
> estimated risk etc."

> "We still need to land on an acceptable form factor to build to. I need you
> to focus on the play loop. It all needs to look better, and be less
> cluttered and confusing. Focus on Apple level minimalist design, and create
> graphics that help sell the demo gameplay."

> "Yes go with reccomendations, show me screenshots of what it will look like
> before while build." (approving the five-screen play loop:
> https://claude.ai/artifact/2nnhf9jfv8BahmsMr4SwPu)

### What follows directly

- You travel by choosing a journey on the map, not by walking cell by cell.
  The world, its tiles, fog, stock, regrowth and wildlife stay as they are.
- This supersedes, for exploration only, "nothing teleports" / "travel happens
  by walking" (MAP.md §0, §4, §6), "No teleports, ever" (DECISIONS 2026-10-04)
  and "the detail grid is the world … walking feels continuous" (DIRECTIVES).
  What those rules protected stays: every leg is charged and shown in time and
  calories, the screen never jumps across a grid, and the world is static.
- The detail grid stays as data and as the fight board.
- The approved recommendations: fights move by tapping a square (no d-pad);
  the night screen shows which god path your road leans toward (that second
  one is replaced the same day: see "growth is felt, not named" below).
- The plan and its order of work: `docs/JOURNEYS-CHANGE.md`.

## 2026-12-14 — growth is felt, not named

After seeing the night screen (track bars with +XP and a card naming the god
path your road leans toward), Steve, verbatim (chat, 2026-12-14):

> "We shouldn't be telling people the exact path available. Make it more
> cryptic. Vary the lines and make it more cryptic. Feelings and intuition at
> key upgrade times. Right now we're showing a drastically oversimplified
> progression system that seems to mask a lot of the content we have built."

### What follows directly

- Do not name the path, class or god a player is heading toward, and do not
  show the numbers behind it. Growth is told as feelings and intuition.
- The feelings come at key upgrade moments, drawn from the whole ladder
  (tracks, abilities, synergies, the path lean, the class, the god drawing
  close, keepsakes, skills), not from one or two bars.
- The lines vary; the same night should not read the same twice.
- Built as `src/js/intuitions.js` with lines in `src/data/intuitions.json`.
- The classic You sheet went the same way. Asked whether it should stop
  showing exact experience numbers, the class name and "Toward X: find N more
  synergies", Steve, verbatim (chat, 2026-12-14): "Yes probably stop showing
  that." The sheet now shows only last night's feelings ("Lately"). The
  endgame Table still seats you by your class: that is the ending, not a
  progress readout.

## 2026-12-14 — monsters at a place are a live danger, played

After playing a full journey (place screens that never drew the creature
present; a monster on a place offering only turn-based Fight), Steve,
verbatim (chat, 2026-12-14):

> "We aren't showing any of our animal visuals on the little scene we show
> when they are present there. How can we incorporate all our hard work
> designing interactive monster fights beyond simple turn based combat, like
> the highbeam deer. Choosing the non fight option on a node with monster
> present should risk stating the fight right away. So does leaving if you
> don't have the right skills etc. flesh out all these mechanics."

### What follows directly

- The place scene draws the animal or monster that is there, with the art
  the game already has.
- A monster's own authored encounter (the highbeam deer's and the rest) is
  reachable from the place, not only plain turn-based combat.
- Doing anything other than fighting on a place where a monster is present
  risks the fight starting at once.
- Leaving such a place risks it too, unless you have what it takes to slip
  away ("the right skills etc.").

## 2026-12-15 — alternatives to fighting are played, not picked

After seeing the standoff card (Strike first, Fight, Make yourself loud,
Throw it food, Watch it, with the risk of each rolled in secret), Steve,
verbatim (chat, 2026-12-15):

> "But the highbeam deer fight was one where you had to run strafe and listen
> to audio clues for the charge up in order to survive. If you let a beam hit
> you full force it was deadly. And I know there are authored encounters but
> the way we allow access to those, nobody will risk trying a bunch of stuff
> out that will fail or is unclear to use against a monster. Need another way
> to express those alternatives to fighting."

### What follows directly

- The monster fights are positional and read by ear: strafing out of the
  beam, hearing the charge-up. A full beam hit is deadly. Nothing here
  softens that.
- A menu of options whose outcome is hidden until you commit is the wrong
  way to offer alternatives to fighting: players will not gamble on unclear
  options against a monster.
- The alternatives need another form. (Built 2026-12-15: the place with a
  monster on it is its own board, and the alternatives are moves on it.)

## Weapons, learned risk, and one game not two (2026-12-15)

Asked after the stalk board shipped (a monster's place drawn as the fight
grid before any fight), Steve, verbatim (chat, 2026-12-15):

> "Obviously allow weapon swapping in fights smh. Dangerous animals should
> add risk. But risk should only be retroactive added and be gained from
> survived experience. Or finding player bodies from yours or other
> villagers. Signs that monsters spawn more frequently. Risk is learned, not
> given. It's a historical calc based only on survivor accounts.
> So just fights bring the grid back? That doesn't sound like a fleshed out
> solution. Might just make fights tedious again.
> But how does this integrate to the new game? It should feel like a fluid
> experience not two games glued together."

### What follows directly

- Swapping weapons inside a fight is allowed.
- A place's risk comes only from what survivors know of it: fights lived
  through, monsters walked away from, dangerous animals that hurt someone
  who lived, bodies found (your bearers' or other villagers'), and monsters
  that keep turning up. No terrain odds; nothing known, nothing shown.
- A monster on a place is not a second game: it is met in the same place
  screen as everything else, and the experience is fluid from meeting it
  through the fight and after.
- Steve doubts that bringing the grid back for fights is a fleshed-out
  answer ("Might just make fights tedious again"). He did not approve
  keeping the grid for fights. (Built 2026-12-15 anyway: the moves before a
  fight are choices in the place screen, but the fight still opens on the
  old grid. Steve, the same day: "did you ever answer how we aren't just
  gluing two types of games together ... I need some actual gameplay." The
  answer is open: `docs/ONE-GAME.md`.)

## What a place gives is learned, like risk (2026-12-15)

Steve, verbatim (chat, 2026-12-15):

> "Just like risk, we should also gradually record rewards from foraging or
> special looting locations etc. also a reflection of how well known that
> spot is. Do different spots actually have different spawn or loot rates?
> Flesh the game out, I give a few examples and you take that like
> exhaustive spec, leaving out other obvious mechanics that exist already or
> should otherwise be added."

### What follows directly

- What a place gives is recorded gradually, from what was actually got
  there (foraging, special looting spots and the like), the same way risk
  is.
- How well known a spot is shows in that record.
- His examples are examples: the other obvious ways of getting things from
  a place belong in the same record.

Built from it, and my choices (not his words): `evidence/2026-12-15/place-lore/NOTE.md`.

## Converting the game, not starting over (2026-12-15)

Steve, verbatim (chat, 2026-12-15), after the place-lore build and the fight audit:

> "Thresholds need to be determined by good simulation. Have you ported over
> all our simulation work? Don't let that go to waste. We are converting the
> game, it's not from scratch. Yes places need variety but again, look to
> what exists in the world and build off of that to deliver unique
> experiences. Yes some loot items should refill, others are first come
> first serve is my instinct but might need to be simulated. A place should
> teach other stuff, again see the original built game. Time of day
> definitely matters, for animals and monsters. Yes villagers should be
> constant info source and vice versa. We can't get away from the fact that
> we are supposed to have the other villagers working in their own paths to
> success in the game. And other havens are cooperative or competitive. Idk
> about snare setting. Seems like snares should be wilderness only and they
> should be marked in the map. Anyone's snares, including other havens.
> Stealing is an event that can occur. Stashes should still exist, again.
> There is a ton in the original game that should be ported to this. So many
> social mechanics. Where are you at on the system/contests? We had so many
> good system lines that were very funny. Lots of contest work. There's
> basically nothing in the game that can't get ported in terms of gameplay
> and content designed. Pay special attention to creating a maintainable
> game that's guiding system survives between sessions."

### What follows directly

- Balance thresholds (for example, what counts as a "good" forage) are set
  by simulation, not by hand.
- The existing simulation work is carried into the new game, not dropped.
- The play loop is a conversion of the existing game. Everything built
  (gameplay and content) is ported, not redesigned from nothing.
- Place variety comes from what already exists in the world.
- Some loot refills and some is first come, first served (his instinct;
  simulate it).
- A place teaches more than risk and reward, as the original game does.
- Time of day matters for animals and monsters.
- Villagers are a constant source of information, and the player is one
  for them.
- Villagers keep working their own paths to success. Other havens are
  cooperative or competitive.
- Snares (if kept as he leans): set in the wilderness only, marked on the
  map, anyone's, other havens' included. Stealing can happen as an event.
- Stashes stay.
- The social mechanics, the System's lines and the contests are ported.
- The work is guided by a maintainable system that survives between
  sessions.

He is unsure about snare setting itself ("Idk about snare setting").

## Every fight's intention (2026-12-15)

Steve, verbatim (chat, 2026-12-15), after the deer prototype:

> "The beam looks too weak and underwhelming. I think we can aim for a
> better user experience. Don't just look at this deer fight, but the
> intention for every fight. Is the point between fighting and not fighting
> clear? How does escaping work? Is combat high risk high reward at each
> level/phase of gameplay? Do we have a full game or just a bit of a
> prototype? Send me a link where it's hosted for me to play latest."

### What follows directly

- The highbeam deer's beam must look and feel stronger.
- Every fight is judged by what it is for: whether fighting or not is a
  clear choice, how escape works, and whether the risk and reward hold at
  each phase of the game.

The audit and proposal are in `docs/ONE-GAME.md` ("What a fight is for").

## Food is the limiter; everyone pursues power (2026-12-15)

Steve, verbatim (chat, 2026-12-15):

> "We can't get away from having actual items that add weight and go in an
> inventory, to be processed back at home. Food should be one of the biggest
> limiters to success and survival of a haven. Everyone has to eat. Places
> that find a great food solution gain quite a bit of power whether they are
> physical or magic build. Each villager needs to pursue their own path to
> success and power. To varying degree of selfishness depending on
> personality. Again, copy from game where possible. So much of this exists
> at least in scaffold."

### What follows directly

- What you get is real items: they have weight, go in an inventory, and
  are processed back at home.
- Food is one of the biggest limits on a haven's success and survival.
- A haven that solves food gains real power, whether its build is physical
  or magic.
- Each villager pursues their own path to success and power, more or less
  selfishly according to their personality.
- Copy from the existing game where possible; much of it exists, at least
  as scaffolding.

## Do it all: keep, convert or retire (2026-12-15)

Steve, verbatim (chat, 2026-12-15):

> "Okay so do it all. Preserve original game content. Get everything mapped
> as keep, convert, or retire. Flesh anything out where necessary."

### What follows directly

- The whole conversion queue is to be done, not only planned.
- Original game content is preserved: nothing content-bearing is retired.
- Every part of the game is mapped as keep, convert or retire
  (`docs/conversion/ledger.json`; `scripts/test-conversion-ledger.js`
  fails if anything is unmapped).
- Where a system is thin, it is fleshed out rather than ported as is.

## Abilities, skills and gardens must matter (2026-12-15)

Steve, verbatim (chat, 2026-12-15):

> "Are villagers living their own paths? Cooperating with the collective
> according to personality? All build types and abilities being gained and
> actually used? Are abilities any good? This is a roguelike and the
> abilities and skills earned and developed as well as the choices of
> synergistic ones should make or break the game.
> Gardens need to be worth it if they're going to take that long and
> require so much care."

### What follows directly

- The abilities and skills a run earns and develops, and the synergistic
  choices among them, should make or break the run.
- Every build type and ability should be gained and actually used.
- Villagers live their own paths and cooperate with the collective
  according to personality.
- A garden that takes that long and that much care must be worth it.

Measured against these the same day (`evidence/2026-12-15/paths-audit`):
- human skills make or break a run;
- System abilities do not;
- sharing style does not shape cooperation;
- gardens almost never pay.

## Gardens, evals and mutation proof (2026-12-15)

Steve, verbatim (chat, 2026-12-15):

> "Revamp garden entirely. What else needs a similar revamp? We need evals on
> entire game to ensure our goals aren't slipping. Do not game evals. Tests
> mean nothing without mutation proof."

### What follows directly

- The garden is revamped as a whole, not patched.
- Other systems that need the same treatment are named.
- The whole game is evaluated against his goals, so a slip is caught.
- An eval is never tuned to pass; a test counts only when a deliberate
  breakage of what it guards makes it fail.

## Every path winnable, diversity kept, complexity reduced (2026-12-15)

Steve, verbatim (chat, 2026-12-15):

> "Address all gaps so the game is actually fully represented across
> simulations and villagers. Don't cut content, when possible flesh out the
> depth. Take notes from best roguelikes regarding skills and abilities, and
> the god paths. Is game winnable from all potential paths? Did we trash our
> character diversity in the port over?
> I'm speaking generally, thoroughness in applying the rules and concepts is
> your responsibility, as is making sure all that work gets done to our
> standard, not just planned and talked about.
> Use our old sims and testing to base our mutation testing standards off of.
> Keep an eye out for overcomplicated mechanisms that need streamlining.
> Reduce complexity, not content."

### What follows directly

- Every gap is closed so simulations and villagers represent the whole
  game; content is not cut, and thin parts get more depth.
- Skills, abilities and the god paths are compared with the best
  roguelikes.
- The game must be winnable from every path; that is measured.
- The port must not have lost character diversity; that is measured.
- The work is done to standard, not only planned.
- Mutation standards are based on the old sims and tests.
- Overcomplicated mechanisms are streamlined: less complexity, same content.

## Questions in chat; fights, held places, raids and titans (2026-12-16)

Steve, verbatim (chat, 2026-12-16):

> "Address all gaps. Where are questions? You get questions answered here.
> Via the UI. Anything in a document or that I don't see here in chat doesn't
> get answered. Also most questions you ask have obvious answers and
> shouldn't need me for."

Answers given in the chat question UI the same day, verbatim:

**Fights in the place scene** (asked: should every fight be played in the
play loop's place scene, the grid leaving play once all 72 monsters work):

> "I like the place scene, but we need to find a way to give that scene the
> same amount of character and strategy as the old grid fights have. Same
> for all content, hunting, fishing, foraging etc."

**Held ground** (asked: should monsters hold the richest ground, so fighting
wins the best places):

> "Both. Some places need to basically be unlocked by defeating monsters,
> then replaced by the usual probability of spawn on that place. This allows
> scouting  or intel mechanics to have a real use. And just because you find
> a monster at a place doesn't mean there aren't ways to stealth around it,
> but sometimes you alert it to your presence and it aggro a you."

**Escape and Haven fights** (asked how getting out of a fight should work;
Haven fights are walled on every side today):

> "Haven fights should be rare, but yes if there's a monster or human raid,
> we should give people a chance to basically scatter with a couple
> villagers, get auto added to a party and hope they can find a New Haven
> that will adopt them before they die to monsters or starve."

**A titan alone** (asked: in a bled-out region with no neighbour adult left,
may Haven face a titan alone?): chose "Yes, alone is allowed".

### What follows directly

- Questions for Steve are asked in chat, through the question UI, never
  parked in a document. Questions that canon already settles are decided by
  the agent, recorded as the agent's decision, and acted on.
- Fights, hunting, fishing and foraging move into the place scene, and must
  keep the character and strategy the grid gave them. The grid leaves play
  only once that parity is shown.
- Some places start held by a monster and open once it is defeated; after
  that the place's ordinary spawn chance applies. Scouting and intel matter
  because of this. A held place can be stealthed past, at a risk of alerting
  the monster, which then attacks.
- Haven fights are rare. A monster or human raid on Haven lets people
  scatter: a couple of villagers go with the bearer as an automatic party,
  looking for a new haven that will take them in before monsters or hunger
  end them.
- Haven may face a titan alone when no neighbour has anyone left to send.

## Evidence size and goal slips (2026-12-16)

Answers given in the chat question UI, 2026-12-16 (Steve chose these options):

- **Raw sim output** (evidence/ was 32.7 GB, mostly raw per-seed JSON no test
  read): "Archive + stop growth". Keep the notes and the files tests read,
  archive the rest outside the working tree, commit gzipped summaries from
  now on, and add a check that rejects large raw output. No history rewrite.
- **How a goal slip is decided** (four changes each "slipped" on the 16 goal
  seeds while larger seed sets showed no harm): "Screen 16, confirm 64".
  The 16 goal seeds stay a fast screen; a slip there triggers a run on 64
  fixed confirmation seeds, never used for tuning, and counts only if that
  run confirms it with statistical confidence. Thresholds unchanged.

## Whole-game review: villager food, escorts, upkeep, raids (2026-12-17)

These were asked in the chat question UI after the whole-game review (evidence/2026-12-17/sense-review). Steve's own words, verbatim:

**Villager food.** Asked whether a villager's food should come from the work they actually did; today it is a flat amount of about 2,000 kcal a day each:

> "tie to work, but villagers are pursuing different path with diffferent
> roles. some gaather wa more, others do moree hunting or looting, others
> stay home and ook or proess. but it should be tied to reality."

**Escort fights.** Asked about fights with 3+ allies, where two-thirds of wins cost 0 HP:

> "threat an sale with paarty but dont make it a guarantee. more party makes
> more noise and leaves more of a trail."

**Population upkeep.** Asked about the silent flat kcal tax, 6.5-9.5k a day late in a run:

> "yeah upkeep houldnt be numbers ut a refletion of villagers simply doiung
> real work. everything has a ost. dont just fake it,, flesh out ontent
> depth ut dont introduue eaningless work just for the sake of it. go for
> realism without eing annoying."

**Raids and lapsed headliners.** Asked what a wave-4 headliner nobody killed should do. Today headliners pile up by Haven, and raids come from a daily roll:

> "this whole mehanism youre describing soun badly designed and not aligned
> with sprit of game. raids arent random, they are a known onsequence of an
> enemy village getting more and more powerr without being cheked plus a
> leader or members with certain personlities."

### What follows directly

- **Villager food is tied to the work actually done.** Villagers take different roles by their own path: some gather water more, some hunt or loot, some stay home and cook or process. Food comes from what they really did. The flat daily production goes.
- **A party raises the threat as well as the strength.** More people make more noise and leave more of a trail, so a party is no guarantee of safety.
- **Upkeep is villagers doing real work,** never a number. Everything has a cost, and the work is real. Add content depth, but never meaningless work for its own sake. Realism without being annoying.
- **Raids are not random.** A raid on Haven is the known consequence of an enemy growing in power while nobody checks it, together with a leader or members whose personalities drive it. The random daily raid roll, and headliners piling up by Haven, are not aligned with the spirit of the game.

**The raid design** (2026-12-17). Steve chose "Build it this way" in the chat question UI. This was the proposal he accepted:
- Every raid has a known source: a neighbouring village, or a monster den. A headliner nobody killed claims ground and builds a brood there, instead of parking by Haven.
- The source grows in power if nobody checks it.
- Whether it turns on Haven depends on its leader's and members' temperaments (bold, greedy, grudging, hungry), and on how weak or rich Haven looks to them.
- The player can see it building, through rumours, traders, kin and scouts.
- The player can check it: feed or trade, back a peaceful claimant, ally with their rivals, clear the den, or make Haven look strong.
- The daily raid roll goes everywhere, including raids on villagers working away.
- Both villages and monster dens can raid Haven.

## Very little should be dice-driven (2026-12-17)

Steve, verbatim, chat 2026-12-17 (after the review called villageLives a "dice-driven" brain):

> "ou ssay dice driven wounds. ver few things in this should be 'dice3 driven"

### What follows directly

- Outcomes come from causes the world models: who the people are, what they did, what they know, and where they were. A roll does not decide them. Very few things in the game should be decided by dice.

## Polish by sim and math; find the broken builds (2026-12-17)

Steve, verbatim, chat 2026-12-17:

> "i want us to get to the point where youu are polishing the game almost
> entirel via sim and math bassedd on some empirial laws of fun and
> replayability. i want to hear aout all the cool builds that break game in
> ways i never onssidered. get it all working."

### What follows directly

- The aim is polish done almost entirely through simulation and math, measured against stated, empirical laws of fun and replayability.
- Sims should find and report emergent builds that break the game in ways the design did not plan. Steve wants to hear about them. They are what "I love the broken builds component of roguelites" means.
- Everything has to work.

## Decisions, not grinding resources (2026-12-17)

Steve, verbatim, chat 2026-12-17:

> "Address all gaps. We want the player making decisions, not just grinding
> out resources constantly."

On the Emergency hunt and the Long Table, verbatim, chat 2026-12-17:

> "Idk what emergency hunt or long table are or where they came from. Sound
> like they aren't actually needed. Maybe born from a faulty sim
> interpretation in the past or something."

On a god dropping its kit, verbatim, chat 2026-12-17:

> "Why would the sim drop the godhood path? They should pretty much be end
> game, and not looking to renounce their godhood. What drives this
> scenario? Are we handling kits properly?"

### What follows directly

- The player's day is made of decisions. Repeated work with an obvious answer is done by villagers, as real work that costs them time, or happens on its own where there is no choice. The decision behind it stays as one standing choice. Content is not cut.
- Food pressure should produce decisions: whom to send, whether to ration, whether to risk a hunt, trade or move, and what to put by. It should not produce daily gathering clicks.
- Every gap found is tracked to an owner in `evidence/2026-12-17/GAPS.md`.
- A god is at the end game. The build brain does not trade away the abilities a godhood rests on.

## Gardens, seasons and run length (2026-12-18)

The question: gardens now use real plot sizes, yields and labour, but sims
land in mid-October, so a garden sown then cannot ripen before the run ends.
How should "gardens are worth it" be judged?

Steve, verbatim, chat 2026-12-18:

> "Sims should vary. Garden magic is the only way to cultivate in winter.
> The game isn't supposed to take crazy long. Growing things without garden
> magic should be basically pointless. Greenhouse needed to grow in winter."

### What follows directly

- Sims land in varied seasons and places, not only mid-October Ohio. Measurement suites judge across varied landings.
- Without garden magic, growing food is basically pointless. Ordinary beds stay in the game but give little for the labour; they are not a food plan.
- Garden magic (the gardening abilities, powered by food) is what makes a garden pay.
- In winter, nothing grows without garden magic, and winter growing needs a greenhouse.
- Runs must not get long to let a garden pay off. "Worth it" is judged inside a normal run, not by stretching runs.

## Raid rarity and the round's other calls (2026-12-18)

The question: after raids came only from monster dens with warnings, they fell
from about 4-5 a run to 0.06-0.44, and applications from about 50 to 3-6. Also
shown: gods by accident in 4 of 8 bot runs (to count only magic-with-magic
synergies), and the Hoarder's Interest stacking left uncapped as a broken build.

Steve, verbatim, chat 2026-12-18:

> "Raids should be a little less rare. The rest are okay."

### What follows directly

- Raids become somewhat more common than 0.06-0.44 a run, still from causes (dens, hungry or desperate bands, warnings first), never a roll. The rate is set by simulation.
- The other calls stand: fewer join requests, ascension counting only magic-with-magic synergies, Hoarder stacking left in as a broken build.

## Pressure: waves, growth, the dark side (2026-12-18)

Steve, verbatim, chat 2026-12-18:

> "It feels like our wave scaling is weird. If you think of the game context,
> it should be roughly time based. There needs to be pressure not only to
> survive but to level, grow, work together or dominate all. What incentive
> should give any random villagers temptation to play the dark side? Player
> kills granting a lot of exp would be a good one. What are others? What else
> is fundamentally missing from the game? Or is based on a bad assumption?"

On the proposal that followed: "Yes write the proposal to fix all."

### What follows directly

- Wave scaling should be roughly time-based. The kills-only wave ledger (2026-10-10) is to be reworked; the form is in `docs/PRESSURE-PROPOSAL.md`, approved by Steve's four calls below.
- The game needs pressure to level, grow, work together or dominate, not only to survive.
- Random villagers need real incentives toward the dark side. Steve proposes that killing people grant a lot of XP.

### Steve's calls on the proposal (2026-12-18, the options he chose)

Asked in chat with options; these are the option labels Steve selected, and the
option text he selected, verbatim:

- **Waves: "Calendar, early call (Recommended)".** "Waves come by date on the
  30-day seasons the ladder already uses. Kills pay in XP, codex, standing and
  loot. A village that has mastered its wave can call the next one early, for
  bigger rewards and the audience."
- **Kill XP: "A large share (Recommended)".** "The killer takes a large share
  of the victim's track XP, as the System harvesting a cultivated subject. The
  victim's abilities and gear don't move. Corruption, trust drag, fear, exile
  and the witness rule are the price." This overrules "XP weights
  discovery/survival over kills" for the killing of people only.
- **Rivals: "Yes, full rivals (Recommended)".** "Same XP rules as Haven
  (parity). Their road comes from their leader. They can demand tribute, yoke
  neighbours, court your allies, and take a Table seat first. Ground is
  contested."
- **Water: "Haven's job (Recommended)".** "Keep it as built. The cistern and
  the haulers carry the pressure, and the body's thirst is the clock on every
  trip away."

The rough calendar asked about: wave 2 around days 10-15, wave 3 around day 30,
wave 4 around day 60, wave 5 around day 90, then "truly ridiculous". The exact
days are set by simulation inside that shape.

### The round's recommendations accepted (2026-12-18)

Steve, verbatim, chat 2026-12-18, after the merge report: "I mean I accept
fixes to all as reccomended."

What that accepted (the recommendations put to him that round; the wording below
is the lead's, the acceptance is Steve's):

- Gods stay earned: only magic-with-magic synergies count toward ascension, even
  though player gods fell (playloop 6/8 to 0/8) and runs end sooner. The
  wins-through-a-god count before and after is still to be reported.
- Gardens-worth-it reads "unknown" when fewer than 8 runs invested in garden
  magic; no threshold moves.
- The forage stay gets a second card, "known greens only" (phone pass first).
- A trial room turns raw only from real events (a killing or exile in the last
  2 days); no wider window.
- No bisect of the old skills-make-or-break slip; the merged tip meets the goal.
- The sortie party's choice by fight skill and HP waits until the calendar
  waves settle.

## Wood and the fire: no busy work (2026-12-18)

Steve, verbatim, chat 2026-12-18, after the report that a muster stalled the
woodlot and the hearth:

> "Make sure there's no busy work. Haven wood must give an actual benefit to
> keep fire going. Maybe that's what lets you use haven features etc."

### What follows directly

- No busy work: wood, fire and every Haven upkeep verb must be a decision with a
  felt payoff, never a chore pressed for its own sake (with "Decisions, not chores.").
- Keeping Haven's fire going must give an actual benefit.
- Steve's suggestion, not yet a form: the fire may be what lets you use Haven's
  features. The form (which features, how the fire gates them) is to be audited,
  proposed and agreed with Steve before it is built.

## A Table win without fighting (2026-12-19)

Steve chose, from the lead's question (chat, after w5's Table oracle showed
that a run with no late-war kills opens at +4 at best while winning doors need
about +6 to +8), the option labelled:

> "Yes, deeds count (Recommended)": broaden the two combat-only price terms to
> the late-war deeds. Kills still count; a careful non-combat run can win.
> Numbers set by sim on non-goal seeds.

The wording of the option is the lead's; the choice is Steve's.

### What follows directly

- `veterans` counts living people who came through the late war (waves 4-5)
  with a deed: a kill; carrying someone out of a wave-4/5 fight; holding the
  shelter through a muster; running for help and coming back; taking a held
  place by creeping. Same bands, so killing stays one way in, not the only one.
- `lateKills` becomes "the late war answered": each wave-4/5 threat Haven ended
  without loss, by a kill, a raid driven off with a neighbour's help, or an
  apex crisis turned by a runner. Wave 5 still doubles.
- Lead's reading, to confirm with Steve when the form is shown: the full
  seat's "all wave bars (5/5/4/3/2 distinct fought)" is the same question at
  the seat, so a wave answered by a deed would count as met there too.
- No threshold or bar moves to make it pass; points per deed are set by sim on
  non-goal seeds.

## Haven's fire: warm work needs it, never tedious (2026-12-21)

Steve, verbatim, answering the lead's question on w11's fire audit (option
"Warm work needs the fire": the hearth burns from the woodpile then stash
logs; when it is cold, Haven's cooking, smoking and rendering stop, creek
water is not boiled and the hall sleeps cold; talk and gatherings stay):

> "Warm work needs it but don't let this get tedious. We don't want this game
> to feel like a grind. Are villagers properly learning about all the
> different types of crafting and other skills?"

### What follows directly

- Form A is chosen: Haven's warm work (the counter's fire work, the boiling,
  the hall's warmth on a cold night) runs on the hearth's fuel.
- It must not be tedious: villagers keep the fire by their own paths, so a
  player who leads Haven sensibly never presses anything to keep it lit. A cold
  hearth is a consequence of real choices (hands sent elsewhere, a long
  muster), never a chore. Busy presses must fall, measured.
- His question, to be answered from an audit, not from memory: are villagers
  properly learning every kind of crafting and the other skills?

## Villagers learning crafts and skills (2026-12-22)

Steve, verbatim, answering the lead's question on w10's learning audit (option
"Make it matter and spread": knowing a skill changes what that villager does;
villagers teach each other by need and shared work, with nothing for the player
to press; skills deepen with use; the learning rolls become causes):

> "Make it matter and spread, but let's not take this game too far off the
> course or turn it into survival craft grinding boredom."

### What follows directly

- The option is chosen, with a limit that outranks it: no survival-craft grind.
- Lead's reading of the limit, not his words: no new player presses, verbs,
  resources, recipes or upkeep come out of this; villagers do it themselves and
  the player feels the result. A skill that has no felt effect worth having is
  left alone rather than given an invented chore.

## Standing go-ahead on the gaps (2026-12-23)

Steve, verbatim (chat, 2026-12-23):

> "Continue all as reccomended. These feel like questions that have basically
> been answered already. This shouldn't stop you."

> "Seems ultimately like a villager intelligence and behavior issue we keep
> coming back to. Is our engine not sophisticated enough? Or maybe overly
> complex?"

> "Are we correctly pressuring people for time? What aspects of the game
> aren't fleshed out enough? Contests? Bosses? Roguelike builds/paths? Loot?
> Survival? Exposition? Other villages? Villagers themselves? New 2D
> gameplay/fights? Our ability to simulate from human perspective to
> iteratively improve without so much human in the loop?"

> "Address all gaps. Make and proceed with recommendations based on specs
> given."

The lead's plan under this (not Steve's words): evidence/2026-12-23/GAP-PLAN.md.

## Back to the original game (2026-12-28)

Steve, verbatim (chat, 2026-12-28), after the lead's map-and-places sketches:

> "You are saying all this like you aren't using the game that's already
> mostly build and going off on separate tangents, in a maintainable mess like
> usual."

> "Unmaintanable"

> "So why do you keep up with these shit engineering habits? Why can you only
> sprawl instead of refine?"

> "Consolidate what we have into our new direction"

> "Okay even your little settled examples is such a myopic view of this whole
> game. We had that shit settled originally and you patched over it."

Asked whether "originally" means the game as it played before the play-loop
screens began on 2026-12-14:

> "Yes. We tried to simplify the game and really just made a new worse game
> slapped onto a couple of the old features."

Then, correcting the lead's first reading (that the classic view should be
the default again):

> "It's the new version, simpler than the original to access and play, but
> without losing and of the depth below the surface."

The lead's reading (not Steve's words): the direction stands. The new
version (the play-loop screens) is the way in: simpler to reach and play.
Everything the original game had underneath (its systems, content and
choices) must still be there and reachable through it. Where the new screens
dropped or flattened something the original had, that is a defect, and the
fix is to carry the original's version through, not to invent a new one. The
sketches and the 2026-12-27 form answers they produced are withdrawn.

## Open questions answered in the question UI (2026-12-28)

The lead sent every open question in docs/OPEN-QUESTIONS.md to Steve in the
question UI. Two answers were typed in Steve's own words:

On the feast buff and its countdown line (feastSurge):

> "Honestly the feasted buff is some of the weakest gameplay we could use.
> Needlessly complex. Kinda dumb mechanic. Should be a minor part of a social
> or combat play if anything"

On the original body being new to Haven for 14 days or for life:

> "When the game starts, everyone is supposed to be new. This is a widespread
> error. The start of the game is an instant change for everyone in the
> world, it happens all at once."

For everything else Steve picked one of the options the lead wrote. The
option labels are the lead's wording, not Steve's words; the choice is his.

| Question (OPEN-QUESTIONS row) | Steve's pick |
|---|---|
| C15: judge "abilities make or break" by people kept only? | Count the outcome too (the Table won or lost). The pass mark and seeds stay; old and new scores are shown. |
| C15: should ability combinations be where builds break open? | Yes, all at once: every combination family pays off strongly and has a food price like abilities. |
| What does a human skill cost? | Free for everyone. Only abilities eat. |
| Villagers can't deepen most skills (combat, tracking, pathfinder, old-world cache, read people...) | Yes, count their deeds as practice, on the bearer's thresholds. |
| Crowd Favorite only works for the bearer | A villager's audience is the people who know and watch them. |
| Residents can't learn Seed Saving | From the bearer or each other, working beside someone who knows it. |
| Should a lead make the people beside them better? | Yes: they learn faster side by side; no flat output bonus. |
| Cleaning a kill | One rule for everyone: 60% base, more with skill and gifts. |
| First stocking of a water (pirarucu windfall) | Keep it a one-time windfall. |
| Bottle vs cistern water load | One dose per litre for everyone, about 0.10, judged by a run. |
| Should villages raid a healthy Haven more often? | Keep as is. |
| Rivals racing up the rungs | Yes: rivals' knowledge grows daily on its own. |
| Courting never fires | Find the blocking condition and loosen it so courting happens in real play. |
| Two masters at once | The proposed form: no paying both; refuse, change masters, or set the first against the second. |
| A rival's envoy and a starving Haven | Read Haven's hunger and the rival leader's temper. |
| The System's extra quarter on a vassal's tribute | Remove it: tribute arrives as sent. |
| Path surcharge where a card states a price | The stated price is the price. |
| May a begun march on the Network turn back? | Let people go home, mend and answer again; pieces already down stay down. |
| Paid to Leave (Crowd Favorite + Haggle) | Settle a hostile talk with goods at Haggle's price, the crowd counted. |
| Sand and Knuckles (Second Skin + Adrenaline Control) | The arrival shove: once a fight on an arrival day. |
| Should hesitate stop a wound-up blow? | No; stun and bind stop blows. |
| The Reunion's repetition rule | On, reset by switching to a different act. |
| Two traitors striking together | Yes, with a tell beforehand. |
| Second Omen's two patches | Yes, two patches, so a party splits. |
| 11 regions with no animals | Yes, fill them with real regional species. |
| A moot over someone already gone | It can try them, honestly: the moot says they are gone and the ending fits. |

## The stranger's beam and the wave-3 bar (2026-12-28, question UI)

Asked whether a beam that leaves 10% at 90%+ health and kills outright below
it is right:

> "Why don't they just behave like strong weapons? Are we throwing all other
> armor mechanics out the window? Why resolve this problem when we've
> answered it generally already."

The lead's reading (not Steve's words): a stranger's beam is a strong weapon
like any other. Its damage goes through the general incoming-damage route
(worn avoidance, armor, body guard, addHealth) with no special floor and no
damage set as a share of whole health. Special cases are not to be invented
where the game already has a general rule.

Wave 3 at the Table's lesser seat: Steve picked "Yes, same as waves 1-2":
wave 3 gets the same kind of stand-in as waves 1 and 2 (option wording the
lead's).

## Rival villages (2026-12-29, question UI)

Asked: rivals take a Table seat before Haven in about 85% of runs; a rival's seat waited on wave 5's arrival, but rivals do not face wave creatures the way Haven must. Options offered (lead's wording): keep as is; give rivals their own lairs; let nearby villages fight lairs; slow rivals some other way.

Steve: "Rivals need to play the game like any other village. You keep describing cheap mechanics instead of a living world competing against you."

Steve, same day (chat): "Where else have you removed something we've basically already simulated in favor of a cheaper mechanic to satisfy some bullshit you probably invented in the first place? Rivalry should be a product of fate for villages who happen to be near eachother with conflicting needs or personalities etc. not pre programmed conflict."

Lead's actions on it (not Steve's words): C48 reverted (c3bb331fa5); the rivals-matter band (an agent decision of 2026-12-24) stops being a gate and is read as information only; a census of cheap stand-ins is under way.

## The green look, and fixing the old game (2026-12-29, chat and question UI)

Steve, verbatim (chat, 2026-12-29), on the live build of 2026-12-27:

> "What I'm seeing from 12/27 still looks like half a new gane slapped onto
> old. Not like the sketches you were sending me."

Shown the 2026-12-14 play-loop sketches (Dawn, Journey, Haven evening) as the
form the current build follows, Steve answered (question UI):

> "The sketch you are showing looks like the older version. I want the more
> green look. What happened to our whole thread where we were fixing the old
> game"

Lead's note (not Steve's words): the 2026-12-28 reading recorded above ("the
play-loop screens are the way in") was wrong. Since then every lane carried
the original game's depth into the grey play-loop screens and the world
simulation; the green original game itself got no access or simplification
work.

Asked whether that meant making the green game the default and simplifying it
toward the 2026-12-28 green map sketch, Steve chose "Something else" and then
wrote (chat, 2026-12-29):

> "We want the older game content with the new game easy of playability"

Steve, verbatim (chat, 2026-12-29):

> "We agreed on a sketch for a reason. What are you smoking? Feels like we are
> going in circles"

The agreed form is reinstated. On 2026-12-27 Steve answered the question UI as
follows: main play screen "World map + detail grid"; trip length "Grows over
the run"; Haven on screen "Both"; next step "Playable sketch". The playable
sketch is the green artifact "The Oversight: map and places sketch"
(a3be39c8-8c21-42ef-a9b4-e85041c1bf48). Lead's note (not Steve's words): the
2026-12-28 withdrawal above misread "separate tangents ... unmaintainable" as
a rejection of the sketch. It was a rejection of building it apart from the
real game. The sketch's form is built inside the existing game code, in the
green look, carrying all of the original game's content.

Steve, verbatim (chat, 2026-12-29), after green step 1 made the classic green
field the default:

> "It looks like you've reverted all the gameplay progress we made."

Asked (question UI) whether the play loop's gameplay should be the default
again in the green look, or the green tile map should stay the main screen,
Steve answered:

> "Play loop, but we need to lock down in what game format is before you go
> off in another tangent."

Lead's actions (not Steve's words): the green-default step is reverted, so the
play loop is the default again. Nothing more is built on the screens until a
written game format is agreed with Steve.

The draft format (docs/GAME-FORMAT.md) was put to Steve in the question UI.
On the format and on where the sketch's pieces go, he answered "I need to
see it." and "Need to see it." On the classic tile-by-tile view, he chose
"Remove it (Recommended)": anything only the classic view can still do moves
into the play loop first, then the view is removed.

Steve, verbatim (chat, 2026-12-29), on the format screenshots:

> "Draw on and label key aspects in the screenshot you want me to pay
> attention to. We want this game to be a series of quick decisions playable
> with even one hand via mobile. But don't restrict depth. Give them what they
> need when they need it."

## 2026-12-30 (question UI)

Asked whether people in other villages hold the System's abilities (garden
magic and the rest) the way Haven's people do, Steve answered:

> "What a dumb question that shows your failure to hold concepts in your
> memory. Of course other participants in this alien game show have the same
> opportunities. Haven is just one of hundreds of millions of little game
> mandated settlements ."

Asked whether the feast's one-fight boost (up to about x4.5) should be weaker,
Steve answered:

> "I thought we got rid of this weird feast bullshit that came from you in the
> first place. Give it a social purpose too but holy shit way to make a minor
> feature into a mountain."

Asked to sign off the format, he answered "Show them to me again." The
annotated screenshots were sent again; the format is not yet signed off.

Steve, verbatim (chat, 2026-12-30), on the resent format screenshots:

> "The screenshots make me feel like the game won't possibly work. Run a
> critical eye on it. I don't see a satisfying play loop here. I thought we
> moved back to tapping through the tiled world? A game that seemed to pull
> this experience off kinda well is "all who wander"."

Asked (question UI) whether tapping through the tiled world is the core: tap
a nearby tile to step (each step a turn, the world moves); foraging, hunting,
creatures and strangers on the tiles; the play loop's creature card,
can-I-get-home and approach choices on the board; tap a far tile to walk
there, stopping when something happens; 2-3 buttons for the tile you're on in
the bottom third; no d-pad; all the old content underneath. Steve chose:

> "Yes, tiles are the core (Recommended)"

Lead's actions (not Steve's words): the journey-screen format in
docs/GAME-FORMAT.md is withdrawn; one marked-up mockup of a day on the tile
board is made before anything is built; the classic view's removal is stopped,
because the classic view is the tile world.

## 2026-12-30/31 (question UI): the tile day

On the first tile-day mockup (10 annotated screenshots, real game), Steve
chose: "Right direction, fix and reshow (Recommended)". On the second round,
he chose: "Lock tiles, build for real (Recommended)". The format is written
in docs/GAME-FORMAT.md.

## 2027-01-01 (question UI): early stakes

Asked: "The day never feels tight: you sit at full food and water all day because the game charges your body only at night, and the hall meal refills you before anyone else eats. How should the first days get real stakes?"

Steve chose **"All three (Recommended)"**. The option text (the lead's words, which Steve chose): "(1) Your body drains through the day as you walk and work, so a long trip costs food and water while you're out, the thirst clock on every trip. (2) You eat from the same pot as everyone, not first. (3) The stores line shows the winter you're preparing for, e.g. 'Winter in 30 days: you have 4 of 20 nights put by'. Total food burned stays the same; checked with 64 test runs. If it feels wrong, undoing it later is one revert."

Not chosen: "Show winter + same pot" only; restoring the founder's 14-day half ration (which under "everyone is new at once" would have to apply to every resident).

## 2027-01-01 (question UI): going public, and tools to judge fun

Asked what "public" means for the first step. Steve chose **"Small invited group (Recommended)"**. The option text (the lead's words, which Steve chose): "10-30 people get the link plus an opt-in 'fun / dragged' tap after each day. Needs the phone, save and tile-day proofs first. Cheap to widen later." Not chosen: "Open launch"; "Keep it private for now".

Asked which tools to judge fun vs tedium to build first. Steve chose all four: **"Decision branching (Recommended)"**, **"Tension curve (Recommended)"**, **"Tedium meter + novelty"**, **"Blind study on the tile day"**. The option texts (the lead's words): decision branching plays each option forward from every choice and counts real decisions per day against chores and fakes; the tension curve is margin-to-trouble through the day and season; the tedium meter counts taps per change, repeated routines and repeated text, and novelty is when new content stops appearing; the blind study is 20+ fresh agent players of different temperaments playing the tile day from the screen, their comments sorted into fun, tedious and confused.

## 2027-01-01 (chat and question UI): Haven is one village among many

Steve, verbatim (chat): "Any village can be a rival, please tell me we don't have some weird rival categorization for some villages do we? We are a village just like every other village is a village. The whole point is that the players haven is not special, and just one of many. They must play to the top with only luck and skill to beat out other competitors or unite the globe etc."

Asked (question UI): "Today a rival village reaching a Table seat is only recorded; it never stops you. Under one village model, what should a rival getting to the top first do to your run?" Steve chose **"Seats are taken for real (Recommended)"**. The option text (the lead's words, which Steve chose): "A seat a rival takes is gone; you compete for what's left. If a rival unites the globe first, your run ends in its world as the subjugated 'lesser' outcome. Matches 'take a Table seat first'. Reversible: one rule in the Table code." Not chosen: "Seats taken, but no run-ending"; "Keep as now".

Lead's actions (not Steve's words): the rivals.js rule "the_table_is_haven_s_to_lose" (an agent rule) is withdrawn; a census of every Haven-only rule is made, then each is moved onto one village model (the same rules for every village; only the detail computed for far villages may differ, never the rules).

Asked (question UI, same day): "Now that seats are taken for real, how many Table seats do the villages compete for?" Steve chose **"One per scale (Recommended)"**. The option text (the lead's words, which Steve chose): "Each region has one regional seat, each nation one national seat, and the globe one. The first fire to earn a seat takes it; you can still go for a bigger one. Uniting the globe takes the last seat and ends every run in that world. Easy to change later: seat counts are data." Not chosen: "One seat for the whole world"; "Several per region".
