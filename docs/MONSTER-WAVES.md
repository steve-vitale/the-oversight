# Monster Waves

The System escalates. Each major progression milestone deploys a new wave of
fauna. Earlier waves never leave — the ecosystem only gets richer and more
dangerous.

## Wave 1: Calibration Fauna (day 1+)

The System's first draft. Twisted Earth animals — a boar that charges, a deer
with headlights, a moth that flashes. The System was calibrating cameras and
didn't know what would be entertaining yet.

15 monsters: Bulldozer, Hushpuppy, Highbeam Deer, Flashbulb Moth, Choir Toad,
Lockpick, White Noise, Hummice, Speedbump, Nightlight, Ducks in a Row,
Glasswing Darter, Sunbasker — plus the wave-1 flyers (Steve 2026-10-06):
Nevermore (crow; strafing 3-lane dive, speaks with the voices of the dead)
and Night Court (great horned owl; silent double-dive — the second hearing
re-aims at where you moved).

## Wave 2: Advanced Fauna (System arrival, day 7+)

The audience had NOTES. The System got creative — less "earth animal with a
twist," more purpose-built entertainment predator. These are designed around
what the System learned about humans in week 1: we run toward crying, we
stare at our reflections, we fear performance reviews.

15 monsters (13 entertainment predators + 2 disease vectors), tougher across
the board (HP 30-170, damage 8-48 post-2026-10-09 hardening, vs wave 1's
10-170 / 4-32 — the averages tell the story: wave-2 mean HP ~89 vs ~54,
mean damage ~25 vs ~16). Players have abilities by now; the game should
feel it.

| Monster | Concept | Pattern | Activity |
|---|---|---|---|
| Static 📻 | Voice-mimic radio, cries like your friends | direct (range 3) | nocturnal |
| Grief Counselor 🪞 | Mirror-faced deer, shows you yourself | charge (6x1, windup 2) | diurnal |
| Performance Review 📊 | Drone that grades your dodges aloud | beam (6, windup 3) | diurnal |
| Inspiration 🔆 | Glowing detonation predator, greed as a targeting laser | burst (r2, windup 2) | nocturnal |
| Nostalgia 📼 | Memory projector, shows you home | beam (5, windup 2) | crepuscular |
| Extended Warranty 📱 | The call you cannot hang up on, dials stationary targets | rush | both |
| The Understudy 🎭 | Your own build, turned around — learns your favorite move | direct (windup 2) | nocturnal |
| The Landlord 🏚️ | The ground is the monster — leased tiles tax stillness | direct (windup 2) | diurnal |
| The Heckler 🗣️ | Morale damage — shame stacks, the swing is incidental | direct (windup 2) | nocturnal |
| The Paparazzo 📷 | Four shots to the money shot — flash builds over two beats | burst (r2, windup 2) | nocturnal |
| The Union Rep 📋 | It does not fight, it organizes — the picket line is the damage | direct (windup 2) | diurnal |
| The Moderator 🔨 | Wave-2 apex: content enforcement — muting and shadowban before removal | direct (range 4) | nocturnal |
| The Static Kite 🪁 | System surveillance kite, marks 3x3 scan-zones then dips to transmit (the dip is the melee window) | burst (r1, windup 2) | both |
| mosquito | Giant freakish mosquito — plainly called "mosquito" (the shock is that it's just a mosquito). Alien-disease vector: bite can land Eurika virus or East Nile virus (see docs/DISEASES.md) | rush | crepuscular |
| tick | Giant freakish tick — plainly called "tick". Latches on; vector for Lemons disease (alien pool, see docs/DISEASES.md) | single | both |

## Wave 3: The Final Draft (day 25 + 4 wave-2 LEDGER points — kills only)

The System stops pretending these are animals at all. The horror: it was
never an animal. Gating logic lives in `unlockedWave()` (game.js): day 25+
AND the wave-2 ledger reaches 4 points (kills only — 1 point per kill, 2 per
counter-kill, 2-point per-type cap; bar calibrated 5->4, 2026-10-11). Levers in `src/data/wave-ledger.json`;
see docs/PROGRESSION.md section 12.
(HISTORY: an older plan gated it on integration 80+ — superseded. The
bal-waves engagement lanes (2026-10-10, facing/fleeing counts as "faced")
were REVERSED 2026-10-10 (Steve): engagements feed the endgame deed bars
only — they never unlock waves. Day/scale floors unchanged.)

9 monsters: The Redactor (censorship made flesh — redacts your weapon, your
footing, your last turn), Gavel (holds trials from your event log; bound by
procedure), The Focus Group (5-7 floating heads rate your actions; be boring
and they leave), Spool (replays your last 3 turns AT you; feed it a heal),
Chorus Line (synchronized AoE on a 4/4 beat — dance or eat the kick), The
Terms of Service (adds clauses mid-fight; READ IT — the loophole dismisses
it), The Callback (wears a dead villager's face; the funeral beat resolves
it), Buffering (exists 3 seconds in the past; stand still), Ad Break (pauses
the fight for an ad; patience, inattention, or murder the sponsor).

Bands (anchored — see Implementation): damage 20-70, HP 240-420, pierce
0-0.25. Wave-3 monsters are a mid-build fight (4-6 rounds at ~64
dmg/round); godhood builds stomp them — correctly.


### Signature mechanics (Wave 3, batch B)

Three wave-3 monsters got their signature mechanics built properly (2026-10-10;
telegraph honesty is law — every cue describes what the mechanic actually does):

- **Spool** — RECORD first: it harmlessly watches and tapes your first 3 turns
  (strikes, heals, moves, waits — classified from what you actually did). Then
  REPLAY: the reels visibly show what's loaded, and the tape plays your turns
  back AT you — your strike comes back as a strike, your heal comes back as a
  heal. Feed it heals and waits during the record phase and the replay is
  medicine and silence. Examine the reel to read exact numbers.
- **Chorus Line** — a visible 4/4 beat with an audio cue; beats 1–3 count down
  (the line faces a direction, re-aiming until beat 3, then frozen — it can't
  turn fast) and the downbeat kicks everything in front of it. Move on the beat
  and the kick catches air; dance and you're untouchable (but dancing is your
  whole turn); attack from the flank where the kick isn't aimed; throw gravel
  to break the count for a round. Deafness hides the beat count but not the kick.
- **The Terms of Service** — mid-fight it adds legible glowing clauses. Each is
  a real choice: OBJECT now at a small cost (an item, kcal, HP) or ACCEPT and
  pay a bigger cost rounds later; ignored clauses auto-accept as the scroll
  unrolls toward you. Reading the fine print is the defense — read three
  clauses and the §0 TERMINATION loophole surfaces; cite it and the Scroll
  dismisses itself, no blood.

### Signature mechanics (Wave 3, batch A)

The Redactor: every cycle its edge-handles POINT at a visible target a full
round before the REDACT. It rotates across your equipped weapon (disabled
for 2 rounds), your last turn (undone and narrated — wounds healed, never
resurrected), and your footing (shoved, interior tiles only). It redacts the
LOUDEST thing first — a carried decoy rattle (craftable: stick + vine) is
always taken instead and destroyed. Two consecutive quiet turns starve it
(damage halved); a third and it flees.

Gavel: holds a trial from your actual event log. It ACCUSES (names the
freshest logged moment), waits a full round, then the VERDICT falls. Mid-
trial you may OBJECT (costs 3 viewership, verdict halved), DEMAND RECESS
(delays one round, once per trial), or CONFESS FIRST (smaller verdict, but
the confession is logged and trust drops — later gavels will cite it).
Frontal strikes hit the sound-block shield for reduced damage; flanking
bypasses it — position matters.

The Focus Group: 5-7 floating heads. The lead carries 3 mouth-parts (each
about a third of its health); pop all three and the group comes apart.
Every round the murmur audibly rates your actions LOVED or HATED — loved
strikes hit harder but get answered, hated strikes are suppressed but safe,
and dodging is a real action with its own rating. Eye-heads only watch:
they mark your most-used verb and can't be struck down. Be deliberately
boring for three rounds and they lose interest and leave.

### Signature mechanics (Wave 3, batch C)

Three more wave-3 monsters got their signature mechanics built properly
(2026-10-10; telegraph honesty is law — every cue describes what the mechanic
actually does):

- **The Callback** — it wears the face of an ACTUAL dead villager from the
  run's history (picked from corpse records, never a living villager — or "a
  stranger" if none have died) and speaks in their voice using things they
  actually said. It borrows their signature moves, telegraphed by whose face
  it wears ("the face shifts — you recognize the stance"). Counterplay is
  real and poignant: hold a FUNERAL mid-fight — speak to it as the person and
  say goodbye properly — and it loses coherence (non-violent resolution,
  earned); or NAME IT as not-them ("you are NOT them") to strip its borrowed
  moves and wound it.
- **Buffering** — it exists 3 seconds in the past. Its telegraphs ANNOUNCE
  the future truthfully ("IT WILL STEP LEFT" — and then it steps left). On
  the grid it shows 2–3 afterimage frames; the faintest frame is the real
  present. Strikes at bright afterimages MISS (you're hitting where it was);
  strikes at the faintest frame HIT. Counterplay: stand perfectly still — it
  aims at your predicted future position, so no movement makes it whiff; or
  CLOSE YOUR EYES (blind yourself for a round, then swing at the present —
  guaranteed hit on the faintest frame, but you can't see other telegraphs
  that round).
- **Ad Break** — periodically it PAUSES the fight for an ad: a visible
  progress bar (the bar is the telegraph). During the pause it repositions
  and heals while you watch. When the bar fills, a SKIP AD beat appears as a
  real combat choice — it arrives sooner if the audience likes you
  (broadcast favor/viewership shortens the ad). Or LOOK AWAY (the ad's power
  is that you WATCH — looking away halves its heal and slows the bar, but
  you fight blind that round); or kill the SPONSOR-CREATURE riding the glyph
  (a small 40-HP add — kill it and the bar jumps forward). Patience is a
  valid strategy: wait for the skip beat.


## Wave 4: The Mirror Draft (Standing >= 100)

Steve 2026-10-10: identity is "The Mirror Draft" (not "The Audience
Draft"). The System has watched long enough to build monsters out of *us* —
our fears, faiths, formats, institutions, weaponized. The horror: it's made
of you. Gate is VILLAGE STANDING (2026-10-13, Steve's flexible-route call,
replacing the old 4-wave-3-points + regional two-rung gate that 0/16 measured
runs ever met both rungs of): standing >= 100, earned by blood (+25 per
wave-3+ ledger kill point, per-type cap 2), bonds (+34 per seasoned link,
30+ days and trust 40+), or bread (+20 per major feast, quality>=1) — pure
or hybrid paths. Never pure calendar. The fiction: waves 4-5 are the
System's *response* to your standing. You've been noticed. (The 8730921c
engagement lanes were reversed 2026-10-10 — see Wave 3's history note.)

9 monsters: The Congregation (faith as a weapon — genuine absolution at the
price of obedience; heresy is the counter), The Strike (a house-sized
inflatable rat; it doesn't attack, it shuts the grid down — negotiate or
scab), The Influencer (turns the audience against you; ratio it or cancel
it), The Audit (audits your build on a schedule; deliberate jank is the
counter), The Reunion (the village you failed, given teeth — knows every
tactic you've used; novelty is the weapon), The Suburb (comfort as a trap —
you don't kill it, you ESCAPE it), The Eulogy (narrates your death before it
happens — interrupt the story), The Algorithm (the recommender, embodied —
be unpredictable, or tank on purpose), **THE EATER** (Steve's monster: the
aliens watched humans eat, thought it looked like fun, and let a monster try
it — consumes plants and animals above all else, grows stronger with the
calories it consumes, including people; the Living Garden's predator and the
dark mirror of the food thesis).

Bands (anchored): damage 35-95, HP 850-1500, pierce 0.2-0.5. A 4-6 round
fight for a godhood build (~220 dmg/round).

## Wave 5: The Producers (Standing >= 200 AND wave-4 faced)

Steve 2026-10-10: identity is "The Producers" (not "Oversight Fauna"). You
are strong enough to threaten the narrative. The narrative sends its immune
system: censors, editors, cancellers. The horror: the show is fighting back.
Gate: village standing >= 200 AND wave 4 faced (2026-10-13, Steve's
flexible-route call, replacing the old 3-wave-4-points + national two-rung
gate that was unreachable by construction).

8 monsters: The Cancellation (fights your existence in the show — un-teaches
abilities; go off-script or spend favor), The Editor (cuts your last turn,
your position, your ally — retrieve them from the cutting-room floor), The
Rerun (every 5 rounds the fight restarts — leave yourself messages, or win
fast), The Spoiler (truthful announcements that gain weight — ask binding
questions, or fulfill prophecies cheaply), The Timeslot (reschedules you to
worse venues — own the venue or get bumped), The Nielsen (ratings embodied —
FIGHT BORING), The Finale (once per fight, a 3-round countdown to an
unavoidable [150,200] strike — feed it a sacrifice, or end it first), The
Network Note (gives the System notes live — kill it first, or feed it bad
notes).

Bands (anchored): damage 50-130, HP 1000-2200, pierce 0.25-0.75. The apex
(Cancellation, Editor, Finale) is a 7-10 round fight for a godhood build;
the Finale's strike takes ~70 through god armor — the wall holds.

### Doom-countdown ruling (Steve 2026-10-10)

Eulogy/Finale doom deaths trigger `phoenix_clause` / `second_wind` the same
as any death — "unkillable means unkillable." `maybeCheatDeath()` is the
single death choke point; no bypass exists. A random villager burns in the
ash-death; the villager pool is the cap.

### Death causes in wild fights — one fight, two labels (2026-11-27)

In ONE lost field fight, the scholar and the companions die under
different cause strings, and both strings are true. The example:
Sam Wilson, seed 109448, day 88 — four people vs three wave-4
Reunions; Sam dies "the wild" while Olivia Bennett and Caleb Jones
die "combat" in the same fight (evidence/2026-11-24/
sim-wilddeath-b.md; corpus row
evidence/2026-11-24/perseed-wilddeath-b/
wilddeath-b-s109448-wilddeath-b.json, deathEvents day 88).

- The scholar's label is PLACE. `tbEnd('lost')` calls
  `playerDeath(tbFightDeathCause(f))` (game.js:48334,
  game.js:47978). `tbFightDeathCause` is origin-labeled BY DESIGN
  (sim-arenalabel-b 2026-10-28): a proven wild fight — at least
  one monster fighter, no hostile fighter, none of the
  arena/betrayal/table-trial/coalition flags — reads 'the wild'.
  The label is what lets succession sweeps split arena deaths
  out from wild losses, and it is what the wave-5 shortfall voice
  reads (standing.js: the voice names scholars "dead in the wild"
  from `village.scholarDeaths`, filtered on 'the wild' / 'the
  expedition'). It must stay 'the wild': relabeling the scholar
  'combat' would silence that voice — the scholarDeaths rows
  carry no place field to repair it with — and destroy the
  arena/wild split.
- The companion's label is MANNER. A villager/ally fighter who
  falls mid-fight dies through `tbDamage` (game.js:40131, death
  branch game.js:40928/40938) → `registerDeath({kind:'person',
  cause:'combat'})`. The call site has no fight-origin
  information; 'combat' is the generic "fell in a fought fight"
  label, the same string an arena companion gets. It is true:
  the companion did die in combat.
- Two more person-death labels that are NOT this fight: a
  villager dying of monster wounds outside the scholar's fight
  reads 'monster' (`hurtVillager`, game.js:8588); a villager
  dying on expedition reads the killer's DISPLAY NAME
  (`expedDeath`, villager-agency.js — e.g. 'The Eater').

The census rule, so no future census re-learns this: NEVER read
the cause string alone. 'The wild' on a scholar death IS a lost
played field fight, never exposure or a road accident; 'combat'
on a companion in the same fight is the SAME event, not a
second one. Join same-fight deaths by day + fight (the player
flag + the live `tbfight` / `tbFightId`), never by cause.
Pinned by `scripts/test-samelabel-b-20261127.js`, which stages
the Sam shape through the real paths and asserts scholar
'the wild' + companions 'combat' + one day + one fight. Any
future relabel of either pipeline fails there first, loudly,
on purpose — the decision then is FIX-vs-NOTE again, not a
silent re-score (see evidence/2026-11-27/sim-samelabel-b.md).

## Wave 6+: The Long Night (SCAFFOLD — Steve 2026-10-17)

Steve: wave 6 was the plan for the Easter-egg long-survival challenge and
its boss monster — waves past 5 escalating toward "another sort of final
boss," very very hard. No specific plans yet; this section scaffolds the
shape for the loops to build against. Finding #410 closed as scaffolded —
sims may now include wave 6.

The fiction: the village that survives wave 5 and keeps refusing the table
becomes the show's problem — the System can't end what won't die, so it
stops calibrating and starts *sieging*. Wave 6+ is not a new draft, it's
the siege: the same escalation logic that produced waves 1–5, pointed at a
village the audience refuses to let go. The long-survival road is the
alternative to sitting — the village that keeps surviving gets the siege,
and the siege leads to the egg.

Shape (scaffold — numbers TBD by sims):
- Past wave 5 the waves keep coming, each harder than the last, no
  plateau. The escalation is open-ended; the village sets the pace by
  surviving.
- The network monsters already in the code (network_tower, network_limb,
  network_heart) are wave 6's heralds — the System's infrastructure made
  fauna. Scouts and siegebreakers for what comes after.
- The final boss waits at the end of the long-survival road — "another
  sort of final boss," distinct from the wave-5 Producers (who fight the
  narrative; the final boss fights the *village*). Very very hard by
  design: a multi-phase siege, not a duel. Details TBD.
- The Easter egg is the prize at the end of the long-survival challenge.
  Details TBD.

**The rung (2026-11-15, stage beats lane).** Wave 6 now unlocks in
`unlockedWave()` (game.js): the wave-5 rung met AND the wave-5 ledger at
its bar (`barsPerWave[5]` = 2 points: two wave-5 kinds killed, or one with
its counter). Blood only, like waves 2-3. From then the network's masts and
limbs (`network_tower`, `network_limb`, marked `wildFromWave: 6` in
monsters.json) walk the map as wild monsters (15% of spawns,
`spawnWaveTarget`); they can join raids. The heart never wanders, and the
march (network-campaign.js) still places its own nodes. Wave 6 carries its
own unlock beat ("THE LONG NIGHT") and stage beat (stage-beats.json). Steve
call open: the scaffold above ties the siege to a village "that keeps
refusing the table"; this rung ties it to killing the Producers' talent
(measured: 6/16 reference runs, median day 108; 2/16 capable).

## Stage beats (2026-11-15)

Steve: "Make sure each progression is more than just a banner, it's new
objectives, gameplay, and monsters." Every stage (wake, Arcs II-IV, waves
2-6, ladder Village/Regional/National, regional/national/global rank, the
Table set) features a cohort of existing monsters, casts one HEADLINER near
Haven with a deadline (killed by anyone: a prize crate; ignored: it walks
toward Haven), and opens a stage choice at Haven that changes the board
(roaming cap, a second headliner, the prize) and writes the ledger the
Table doors read. Data: `src/data/stage-beats.json`; engine:
`src/js/stageBeats.js`; test: `scripts/godpath/test-stage-beats.js`;
measurement: `scripts/stage-reach.js`.

Builder constraints: wave-6+ bands sit ABOVE wave 5's (damage 50–130, HP
1000–2200 are the floor, not the ceiling); the doom-countdown ruling
holds (unkillable means unkillable); readiness gates still apply — the
siege is survivable-in-principle, never a scripted wipe.

## Monster counters (waves 1–2, 2026-10-10)

Steve 2026-10-06: "I loved undertale — reward players for learning and
thinking outside the box." Every wave 1–2 monster def carries a `counter`
field: the lateral trick that trivializes its fight (a move you make, not a
stat you stack). Waves 3–5 carry no `counter` data field — the signature-
mechanics workers own that space (their counterplay is already engine-real).
The signature counterplay IS learnable, through a separate channel from the
ledger convention: `noteVillagerTrickObservation` (game.js) — a villager who
survives an encounter with a signature mechanic (fled, drove it off, saw it
in time) brings home an observation, and two observations teach the village
the trick (`state.villagerTricks`), announced with the same "COUNTER LEARNED"
beat. Observed live 2026-10-23 (deepening r35): a Spool wanderer was never
fought, but the village pieced together "feed it nothing" from survived
encounters. So "counter-less" means "no `counter` field / no ledger points",
not "no learnable counterplay".

Discovery channels (all reachable):
1. **Perform the trick** — the Undertale moment. `counter.kind` names a player
   behavior the combat engine observes (14 kinds: shout, offer_food, wait,
   move_windup, move_x2, approach, sidestep, keep_distance, strike_lead,
   strike_windup, strike_recovery, strike_first, strike_nonhead,
   fresh_weapon). `checkMonsterCounter(mid, ev)` fires from the action
   handlers (strike/wait/move/shout/offer-food/round-end); doing the trick
   mid-fight discovers it immediately, with a beat. Refinements (break-it
   2026-10-11): `move_x2` honors `counter.vary` (review_drone — consecutive
   moves must change direction) and `counter.tiles` (warranty_caller — the
   move must cover 2+ tiles); `fresh_weapon` (understudy) requires the
   understudy to have already seen a weapon — the trick is the mid-fight
   SWITCH, not the opener. The `approach` kind was retired 2026-10-11: its
   only user (voice_mimic_radio) prescribed the exact behavior the engine
   punishes (approaching feeds the lure; the reveal needs refusal) — rewired
   to `keep_distance`/3 with honest text.
2. **Told at Haven** — `recordWaveKill` tracks `state.villageSlain[type]`;
   1+ village slain of a type unlocks the askAbout 'beasttricks' topic —
   villager experiences count (Steve 2026-10-10). (Retuned 1+ on 2026-10-11:
   one kill is enough for the fire to have a theory; the player must still
   ASK — nothing is automatic.)
3. **Codex hint** — slaying a type surfaces `counter.hint` in the Monster
   Codex BEASTS section; the full `counter.reveal` stays gated on discovery.

Effect: `Game.discoverMonsterCounter(mid, via)` sets `state.monsterCounters[id]`,
completing the `monsterCounterKnown()` convention (waveLedger.js) — counter-
known kills score 2 ledger points instead of 1 (perTypeCap 2, never less than
1 for the unknowing). Tests: `scripts/test-structural-counters-20261011.js`
(51 checks × 3 seeds).

## Implementation

**Superseded 2026-12-18: the exam calendar.** Steve chose the option "Calendar, early call", whose text reads: "Waves come by date on the 30-day seasons the ladder already uses. Kills pay in XP, codex, standing and loot. A village that has mastered its wave can call the next one early, for bigger rewards and the audience." Each wave now airs on its date (`src/data/wave-ledger.json` `calendar.arrivalDay`: wave 2 day 12, 3 day 30, 4 day 60, 5 day 90, 6 day 120, sooner in a harsh land; set by sim), whatever the kills or Standing. The ledger below still scores kills (perTypeCap, counter kills) and feeds the ladder; `barsPerWave` is now each wave's **mastery bar**: the bar met and the wave's held places cleared, Haven may call the next wave early (a Haven row). The day floors and the Standing gate on waves 4-5 (with its readiness deferral, plenty cap and peak ratchet) are retired. Code: `src/js/waveLedger.js` (calendar), `game.js unlockedWave`; proof: `scripts/test-wave-calendar.js`. The text below is the history of the old clock.

- `wave` field on each monster in `src/data/monsters.json` (schema allows it;
  `pierce` added to the schema 2026-10-10 — the armor-pierce hook's first real
  assignments).
- `Game.monsterWavePool()` in game.js: filters by `unlockedWave()` — the WAVE
  LEDGER (2026-10-10, Steve's reversal of 8730921c; w2 bar calibrated 5->4,
  2026-10-11): day 8 + 5 wave-1 ledger
  points (kills only) for wave 2; day 25 + 4 wave-2 ledger points for wave 3;
  wave-3 rung + villageStandingTotal() >= t4(100) for wave 4 (Steve 2026-10-13
  flexible-route call — earned by blood, bonds, or bread, pure or hybrid; the
  old "4 wave-3 ledger points + scaleRank >= 'regional'" two-rung gate was
  retired 2026-10-15 after 0/16 measured runs ever met both its rungs —
  see the Wave 4 section);
  wave-3 rung + villageStandingTotal() >= t5(200) AND wave-4 faced for wave 5
  (same call; bread counts at most 100 toward the t5 bar — "not bought with
  bread alone"; the old "3 wave-4 ledger points + scaleRank >= 'national'"
  gate retired the same day — see the Wave 5 section). Levers:
  `src/data/wave-ledger.json` (waves 2-3 bars), `src/js/standing.js`
  standingCfg() (t4/t5 and the readiness gate). Earlier waves never leave
  the pool. Engagements (distinct monsters fought
  Earlier waves never leave the pool. Engagements (distinct monsters fought
  blow-by-blow — fled or won — via the deed feed's wavesFaced) feed the
  ENDGAME deed gate only; they score nothing on the ledger.
  VILLAGER XP LAW (Steve 2026-10-10, ledger update): a villager's real
  blow-by-blow fight feeds the deed bars exactly like the player's — and
  villager KILLS score the ledger exactly like the player's. The village is
  the protagonist. Deed-feed dedupe is keyed by monster type (dedupe:
  villager + player facing the same type = one count); the LEDGER instead
  caps points per type (perTypeCap=2). vDie records nothing (the dead
  told no tale); evade and alreadyDead record nothing. (Pre-fix, the
  fieldFight deed wrap never attached — an arrow-function `this` bug — so
  villager fights fed nothing at all; fixed 2026-10-10.)
- `Game.scaleAtLeast(rank, need)`: village -> local -> regional -> national ->
  global ladder; unknown ranks treated as 'regional' (defensive — scaleRank()
  is built in parallel in hierarchy.js).
- `Game.spawnWaveTarget()`: 60%-newest ratios extended (w4: 60/20/15/5;
  w5: 55/20/12/8/5).
- `Game.waveUnlockBeat(wave)`: woven System-voice beats on unlock (The Final
  Draft / The Mirror Draft / The Producers) — reactive, never scripted.
- Endgame deed gate (Steve 2026-10-10, retuned for the ~100-day target):
  the table requires progressing through EVERY wave, blow-by-blow —
  `deedGateReady()` in progression.js needs 5/5/4/3/2 DISTINCT monsters
  fought per wave 1-5 (fed by real startCombat/recordWaveKill/fieldFight,
  never unlocked-only), plus 3+ contests survived, scaleRank >= 'national',
  3+ crises, sentimentTaught + feastSurgeUsed + stage >= 3. Knowledge never
  gates. Pacing audit (`scripts/sim-wave-pacing-20261010.js`): a strong run
  (a real fight every ~2 days) unlocks w5 ~day 77-93 and faces 2+ distinct
  Producers ~day 83-99 — the bars complete inside a ~100-day game; slower
  runs slip later, reactively. The day floors in the unlock gates (day 8,
  day 25) were already floors, never scripts, and stay.
- `checkEncounter()` uses the pool. The wanderer casts via `castMonster()`, which is wave-gated on `unlockedWave()` (day 8 + 5 wave-1 ledger points for wave 2) — never over-leveled, never stuck on wave 1.
- Wave-2 announcement woven into `checkSystemArrival()` dialogue.
- Tests: `scripts/test-wave2.js` (gating, integrity, combat smoke), `scripts/test-wave2-harden-20261009.js` (post-hardening ranges),
  `scripts/test-wave3-5-20261010.js` (211 checks x 3 seeds: schema-clean roster,
  kills+scale gating incl. defensive no-scaleRank path, combat smoke per
  monster, anchored bands, unlock beats, doom ruling, knowledge gates).
- Sim anchor: `scripts/sim-dps-anchor-20261010.js` (seeds 1-3). Measured:
  godhood brawler (One-Person Army kit, worldbreaker_maul, alien armor P=138)
  ~220 dmg/round; godhood hunter (Apex Predator kit, apex_bow) ~230/round;
  mid build (hunter kit lvl 2, fire-hardened spear, P=64) ~64/round.
  Wave-5 damage bands validated (8-21/round through P=138, matching the
  draft's max-build math); HP bands set from measured DPS x target fight
  length (w5 apex 7-10 rounds, w5 rest 5-7, w4 4-6, w3 4-6 at mid DPS).
- Content gate: `node scripts/validate-data.js` (monster count now 56).
  NOTE 2026-10-10: the validator crashes pre-existing on events.json (line
  157, `get(...).forEach is not a function`) before validating anything —
  wave-3/4/5 entries were validated by `scripts/schema-check-wave35-20261010.py`
  (mirrors the validator's logic) instead.

## Combat readiness gates the standing unlock (design call #4, 2026-10-16)

Standing opens the wave door; combat readiness decides whether the village
walks through. The 2026-10-15 faced-experience deferral (distinct wave-(w-1)
types faced, fleeing counted) was retired: it measured *exposure*, not
capability — a village could flee three wave-3 monsters and be "ready" for
wave 4 (damage 35–95, HP 850–1500, pierce 0.2–0.5) while unarmored, unarmed,
trickless, and bloodless. Steve's 2026-10-10 reversal of 8730921c had
already ruled that engagements don't unlock waves.

`Game.waveCombatReadiness(w)` (src/js/standing.js) reads four named bars
from LIVE village state — never a policy lever, never a fake number:

- **ARMORED** — living roster fighters with armor *worn* at P ≥ demand
  (`S.equipment.armorOf`; the scholar via `armorBonus()`). Packs don't count.
- **ARMED** — living roster fighters with a weapon *to hand* (equipped
  melee/ranged, or a weapon item carried in their pack).
- **TRICKS** — counters known under the `monsterCounterKnown` convention
  (waves 3–5 are deliberately counter-less, so this is a learning signal).
- **VETERANS** — living roster members with a recorded kill of a wave-(w-1)+
  monster in `state.waveKillLog`. Survivors of combat — fleeing records
  nothing. (Kills are the hard proof; per-fighter non-kill participation is
  not tracked anywhere in state.)

Demand (`standingCfg().readyDemand` — sim starting points, not canon; Steve
can overrule):

| | armored | armor P | armed | tricks | veterans |
|---|---|---|---|---|---|
| wave 4 | 3 | ≥10 | 5 | 3 | 1 (killed wave-3+) |
| wave 5 | 4 | ≥15 | 6 | 3 | 2 (killed wave-4+) |

While any bar is short, `villageStandingTotal()` holds at t4-1/t5-1 and the
wave stays out of `monsterWavePool()` — the door is open, the village hasn't
walked through. Unreadiness is never silent: the hold beat names the short
bars ("armor the village (0 of 3 fighters armored); put weapons in hands
(0 of 5 armed); ...") with the existing initial + 7-day reminder cadence,
and `standingLine()` names the HELD wave. The wave's *title* is never named
in the hold (knowledge-gate discipline) — the bar is the fiction: the
village knows it's not ready; the scouts report the horde. The plenty cap
(bread alone can't buy the fifth draft) and the monotonic peak ratchet are
unchanged. Waves 1–3 are never readiness-gated.

Tests: `scripts/test-readiness-20261016.js` (RED→GREEN: the fled-but-unready
bread-road village unlocks wave 4 on pristine code, holds at wave 3 after
the fix, releases when geared), `scripts/test-readinessv3-20261015.js`
(rebuilt on the new bars: deferral, plenty cap, ratchet, waves 1–3, win
floor). Evidence: `evidence/2026-10-16/designcalls/04-readiness.md`.
