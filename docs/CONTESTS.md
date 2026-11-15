# CONTESTS & SHOWS — design (Steve 2026-10-05)

The aliens' flagship is **OVERSIGHT**. Contests are its teeth. TV shows are its
gossip. Both interrupt your life. Neither asks permission.

## Unlock

Contests begin once the player survives the first couple of weeks: village
established, leaderboard has signal (~day 14–21). The first challenge is a
**pilot episode** — diegetic excuse for jank, and the System says so out loud.

No contest before then. The early game is survival; the show arrives when
you're worth watching.

## Eligibility — visible, legible

The player must always be able to answer "who can go, and why." Eligibility
is computed from legible factors and SHOWN (leaderboard screen):

- **Viewership rank** (the leaderboard): the primary gate. Top ~20% per
  challenge, varies by event. Your deeds move your viewership — big plays
  get watched.
- **Notability**: specific deeds flag you (killed a wave-2 monster, survived
  a moot, pulled off a heist). Notability can qualify you below the rank cut.
- **The System's whim**: occasionally the aliens pick someone for no
  legible reason ("the audience finds you *interesting*"). Rare, and the
  game admits it's arbitrary. This is a feature — it keeps everyone nervous.
- **Ineligibility**: the gravely wounded, the very young/old, and anyone
  currently exiled. Death disqualifies you permanently (obviously).

The village can see the eligibility list change. Being near the cut is its
own dread — coveted and feared, per the design. The panel shows not only who
is castable but who is OFF THE BOARD and why (dead, severed, too young/old,
gravely wounded, away from Haven, exiled) — break-it contests r12
2026-10-10: "who can go, and why" was only half-shown before.

**Casting, as implemented (Steve 2026-10-08/09 — supersedes the viewership-rank
gate above for who is actually taken):** the System wants its stars. Picks are
weighted by notability (ONE shared weight: deed depth + impact — `notabilityWeight`
in contests.js), never uniform. The player is the surest star and is taken first
when castable; otherwise the lead is drawn weighted too. The 10% System's-whim
path is uniform but ANNOUNCED ("the System's whim"), never silent. The eligibility
panel shows notability notes — the earned "why was I picked." Viewership still
drives *scheduling* (ratings-dip scheduling), not casting.

## Scheduling — the 2/week budget

Contests and TV-show pulls share ONE budget: **max ~2 per week combined**.
More than that and it gets tiring; the interruption must stay an event.

- Contest events fire on timed intervals (the System announces a window,
  then a countdown). Only if qualified people exist.
- TV shows fill the gaps — but the budget is shared. A week with a contest
  gets at most one show pull. A quiet week might get two small pulls.
- The player never controls the schedule. They can see "the show is
  restless" as a pull approaches (gossip, System teasers), never the date.

## Contest events — the pool

A HUGE pool. Events are data, not code — each is a template with: name,
format, participant count, risk tier, prize table, arena flavor. Categories:

**Blood (combat):** vs monsters (released into an arena, or you into theirs),
vs humans (duels, gauntlets), last-team-standing. These are the feared ones.

**Endurance (survival):** dropped somewhere with nothing, first back eats;
starvation gauntlets; the System removes something you need and watches.

**Moot (social):** televised trials, lie-detection games, trust competitions.
Non-fighters level fully here — gossip is a progression track, not a
consolation prize. Winning a moot can be as lucrative as winning a duel.

**Weird (the unhinged spins):** the aliens' idea of entertainment. Cooking
with ingredients that fight back. Hide-and-seek where the seeker is a wave-2
predator. "Bring us the most interesting thing within a mile" — judged by
an audience that has never touched grass.

New events enter the pool as the show "renews for another season" — the
pool grows with progression, and old events retire when they've stopped
being interesting to the audience.

## The fear design

Contests are something to FEAR, not a quest board:

- **Countdown dread.** System warning + countdown. You see it coming and
  cannot stop it. The village reacts — people avoid the eligible, or cling
  to them.
- **Mandatory teleport.** When it fires, you go — no matter what you were
  doing. (Sometimes you're offered a choice to decline. Sometimes not.
  The System is clear about which.)
- **Death is on the table.** Contests can kill. The village watches its
  people go, and sometimes they don't come back. Corpses, funerals, gossip.
- **Companions.** Sometimes the chosen can bring friends. Who you bring
  into a deadly game — and who you leave — is its own drama, and the
  village watches that too.
- **Aftermath is content.** Winners come home changed (prizes, trauma,
  fans). Losers who live come home with stories. The village treats
  contestants differently afterward.

## TV shows — the in-between

Separate from contests. Not about winning — about being watched. The aliens
are as fascinated by gossip as combat. People get pulled away for all sorts
of silly reasons:

- **WHY DO THEY EAT?** — food bafflement. Contestants cook; the aliens are
  horrified.
- **The Moot** — televised trials and debates.
- **Break Room** — gossip show. Your drama, aired.
- **Mouth Race** — cooking competition.
- **Ask a Human** — call-in. Deeply uncomfortable.
- **The Death Reel** — highlights. Yes, including yours.

Show pulls are lower-stakes than contests but higher-embarrassment. A
villager pulled onto *Ask a Human* comes home with fans or with shame —
sometimes both. Shows are also how the audience meets non-fighters: the
gossip lane has its own celebrities.

## Ratings summons (implemented 2026-10-09; canon: OVERSIGHT design, Steve 2026-10-04)

When the numbers go soft, the System doesn't just schedule harder — it
summons YOU for a promo stunt. "Ratings summons (promos/stunts, small gifts,
ties to care packages)" is from the 2026-10-04 OVERSIGHT design; this
section records the implemented behavior (code: `contestTick`,
`fireRatingsSummons`, `ratingsSummonsPhases` in contests.js).

**Trigger.** Inside the normal TV scheduling (`contestTick`, day 14+): the
System schedules television like a producer — base 0.25/day, +0.15 when
viewership is dipping, −0.10 when ratings are high and rising, +0.10 after a
recent death or fracture (clamped 0.05–0.60). Attention fades: audience
drift sags viewership 10%/week (min 2.5, floored at 12) — quiet stretches
genuinely go soft; big plays (recordMoment +1, a delivered stunt +3)
outrun the leak. A week reads as dipping when viewership fell
week-over-week OR sits low (<15) without rising — a rising week coasts
even when low. (Break-it contests r13 2026-10-10: the dip detector was
wired to a signal that could never fire — viewership only grew in live
play, so the summons never aired. The bal-util resolution 2026-10-10 made
the fade real as weekly drift, replacing r13's proposed −1/day dawn
decay; parity audit 2026-10-10 carved the rising week out of the low
clause so a growth story never reads as a slump.) When ratings are dipping
and the scheduling roll passes, there is a 20% chance the slot becomes a
ratings summons instead of a contest or show pull.

**Budget.** The summons counts against the same 2/week combined
contests+shows budget — it replaces a slot, it doesn't add one.

**The three played choices** (a promo stunt, live, sixty seconds):

- **Do the stunt** — full commitment. Costs 200 kcal and 4 trauma. Wins:
  the numbers tick up while you're still moving, and it shakes a fan care
  package loose (`prize: true` → `_showEnd` WIN path).
- **Phone it in** — minimum viable effort. Costs 2 trauma. The chat clocks
  it instantly; lands as a loss.
- **Refuse on camera** — the no is the content. No resource cost. Refusing
  is itself a played sequence with consequences (lands as `refused`).

Like all TV, the summons rides the show phase engine: it lands in fans and
shame, never the contest prize/death paths. TV doesn't kill.

## Prizes — every lane

Prizes feed EVERY progression lane, never just combat:

- Item evolution assists, ability unlocks, synergy hints, knowledge dumps,
  supplies, fan care packages (wacky, never dinner).
- Social prizes: reputation, fan growth, audience boons (the audience can
  vote small favors).
- Fan clubs: audience segments per lane that send care packages, vote, and
  grow with highlights. Whatever you do, there's a club for it.

Prizes must be worth the fear. A contest you survive should change your
game — that's the high-risk/high-reward contract.

## Implementation notes

- Exists: `viewershipBoard()` in ledger.js (per-village viewership, trends).
  Comments mark it as the API future challenges read.
- Needed: eligibility computation + UI, event pool data + scheduler,
  countdown/teleport flow, arena resolution, prize tables, show-pull
  system, fan clubs.
- The leaderboard screen (app.js CONTEST section) is a stub — eligibility
  display goes here.
- Loot tie-in: contest prizes and monster loot share the alien-item pool
  (see monster loot economy work, 2026-10-05).

## Alien players meddle here — see docs/ALIEN-PLAYERS.md

The alien players (the human-impersonating contestants behind the
death cause "a stranger") never fight IN a contest — no contest code
builds an alien-player fighter. Their contest role is meddling:
they rig outcomes (a favor-weighted lean) and, for the player only,
the benevolent lifeline can turn a killing blow — in a contest or an
arena loss — into a loss with the player barely alive. A villager's
played death is never converted by a hidden roll. The full system —
the eight-person roster, the wild and group fights, the name/reveal
gate, the beam and armor-salvage loop — is docs/ALIEN-PLAYERS.md
(2026-11-07, sim-alienplayer-canon-b); the fan-club side of the same
favor lives in "Prizes — every lane" above.

## Release restoration: earned equipment (2026-10-18)

The current candidate restores `reward-economy.json` and the primary branch's
career reward callers. Three/six actual contest wins or40/70 shared audience
favor open tier2/3 gifts independently of monster waves. Extreme contests have
an earned apex opportunity; ordinary wins cap at tier3. Successful ordinary TV
shows can send gear, and watched/resolved resident winners keep their own item.
Terminal re-entry cannot repeat its prize. A phase marked contestWin is only an
attempt: terminal victory owns the credit. Unknown item effects stay hidden.

Ordinary traders stock higher tiers after3/8 real transactions, paid using the
existing food/tab rails; no free stock, passive day unlock or ordinary apex cart.
Fan gifts stay nonfood and preserve low-tier curios/fuel/medicine. See
`SURVIVAL-LEVERS.md` for exact restored values and pending matched screening.
These mechanic proofs do not establish natural cadence or pacifist viability.

## Contests on meters, and options that read the build (2026-11-14)

Steve: "It should be a fight. A hard one." / "contests are to be played, not
as RNG." / "control must change the board, not the numbers" / "Decisions, not
chores." / "Make sure that combat isn't the only viable way to obtain good
gear". Until this change the played phases were menu lines: 67 `next:'WIN'`
against 49 `next:'LOSE'`, and no played phase read an ability, skill,
keepsake or item.

**Meters.** A converted contest has one meter (Cover, Lead, Haul, Case...).
Every authored choice moves it by a stated amount and costs something real
(damage, kcal, trauma, a divided village). The last choice is judged:
meter >= demand wins, anything less loses. A fold line (surrender, walk
away) still loses outright. Nothing is rolled except the damage a choice
already carried. An effort the body cannot fuel (a kcal cost above the bank)
lands for half. The meter and the demand are on screen at every beat; the
`blind` stipulation still hides the sub lines.

"If you don't know, it doesn't show." The first time you are in a contest
the authored choices carry their words only: how far each one moves the
meter, and what it costs, is not stated. You learn it by playing the contest
once, or by watching or studying someone else's run (any contest knowledge,
level 1+); from then on every choice states its stake. Your own build's
options always state theirs.

Numbers are data: `src/data/challenge-options.json` `meters.<contest id>`,
indexed by played phase and choice in the order `contests.js` authors them
(`scripts/godpath/test-challenge-options.js` fails if a table and its builder
drift apart). Converted: all 7 category templates (drop, starve, moot, lies,
cookfight, fetch, box, pattern, whoate, informant, calorie_run, pantry_raid,
wheel, lottery; Moot and Lies keep their standing meter) and 16 bespoke
builders (hide, duel, tithe, oath, beastmaster, riddle, honey, quiet, vigil,
cache, longodds, impress, exchange, auction, lockpick, tidepool). The Maw
keeps its length counter. Pit, Gauntlet and Siege stay real grid fights.
Not converted (authored WIN/LOSE lines remain): confession, secrets, guest,
sorting, witness, price, wrongmap, alibi, echo, windfall, and the generic
fallback.

**The build.** One helper, `Game.challengeOptions(ctx)`
(`src/js/challengeOptions.js`), reads abilities by path/role/pool/subclass,
tracks, knowledge by domain, worn keepsakes by lane and level, statuses,
worn gear and godhood, and returns: extra options (one per phase at most,
appended last), meter head starts, and changes to authored choices. A gated
option's label ends "(needs X N+)" and its sub line states the stake. "If
you don't know, it doesn't show": an unmet option appears (dimmed, refused
aloud, free) only when the holder has evidence the requirement exists: a
track (always on the sheet), some lore of that domain, a worn keepsake of
that lane, a carried item of that class. Every converted contest stays
winnable with no build at all; the test enumerates the authored lines.
One third way is a real fight: Hide's "Hunt the hunter" (Combat 3+) turns
the climax into a one-wave arena.

**The player's god.** The contest leans in `godverbs.js` reached only
villagers resolved off screen. The bearer's own lean is now a head start on
the meter (lean/9, rounded), on Moot standing (lean/4), one length in the
Maw, and in an arena the beast comes through the gate hurt by lean percent.
Each is said aloud.

**Beats outside contests.** Crises (`progression.js fireCrisis`) and the
data-driven events past day 26 (`events.json`, handler `evChallenge`) open a
played choice on the contest modal as kind `beat`: three authored options
with stated consequences plus up to two build-gated ones. A beat never opens
from inside the thing that caused it (a breach fires as the fight starts);
it queues and opens after the player's next action or sleep has settled.
Beat damage never kills. Shows, begging, raids, succession, petitions and
justice confrontations each take build-gated answers from the same helper.

Receipts owed: the contest box, the beats panel and the person card gained
text and buttons. No phone receipt (390x736, 390x844, trusted touch) exists
for any of it yet.
