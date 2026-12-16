# OPEN QUESTIONS for Steve

Only questions **not already answered** in `docs/godpath/STEVE-ANSWERS.md`.
Check that file first. When Steve answers, copy his words there (dated) and
delete the question here. The early-October list is archived in
`docs/_archive-OPEN-QUESTIONS-2026-10-03.md`.

Format: question, the default in place now, and where the lever is.

**Q2 (2026-11-07, sim-alienplayer-canon-b) — The word "stranger" is
overloaded: road teacher vs alien killer. Intended?** Default: both
systems keep the word — the road stranger teaches, the alien player
kills, and only the death cause `a stranger` names the killer. If the
overload is a problem, the road encounter is the one to rename (the
alien branch is load-bearing: death records, Codex, and
knowledge-gating all key off it). Lever: the road-stranger encounter
copy (encounters.js road text) — a prose change, not a system change.
See docs/ALIEN-PLAYERS.md, Open questions Q2.

**[Stale 2026-11-14: table.js tableSeat now requires sentimentTaught alone; the feast-surge requirement was dropped with the 11-07 ladder work. Kept for the record.]**
**Q4 (2026-11-07, journey-endgame-r152) — Exile locks the endgame:
should a villager's feast-surge spend count toward the food deed when
the scholar can never feast?** Default: no — the lesser seat requires
`foodDeeds = sentimentTaught && feastSurgeUsed`, and `feastSurgeUsed`
is set only by the scholar's own feast buff (`_spendFeastedPower`,
feastBuff.js); an exiled scholar can never feast, so the surge can
never spend even when the village does everything else (seed 89703:
standing 386, 3 wave-4 kills, 3 living veterans banked, wave 5
unlocked, table never came). If Steve wants a villager's spend to
count, that is a deed-gate change, not a tuning change. Win prices
and deed gates stay untouched unless Steve orders otherwise. Lever:
table.js tableSeat / progression.js deedGateReady +
feastBuff.js `_spendFeastedPower`. See
evidence/2026-11-07/journey-endgame-r152.md (89703 investigation).

**Q5 (2026-11-14, scorecard) — How hard should the lesser seat be?** Now
that bots sit, capable wins 16/16 and competent 14/16 on seeds
190391-190406, all near day 90 from the lesser seat, with 2 to 5.75 bearer
deaths per run. Default in place while you decide: the plan's proposed
35-60% win band for a reference bot, reached by making every door's
scenario losable and build-reading and by pricing bearer deaths at the
Table, never by gating on godhood. Lever: table.js tableSeat and the
table-*.js beats. See docs/ROADMAP.md (Definition of finished).

**Q6 (2026-11-14) — Are the scorecard targets yours?** The numbers in
docs/ROADMAP.md "Definition of finished" (win band, 5 doors, 8 gods, NPC
named class 50%) are proposals. Default: work toward them and report
movement; none is treated as law.

**Q7 (2026-11-14, fight survival floor) — Should knowing a species ever
make a villager hold a losing fight longer?** OVE-52 did that and villages
collapsed (4/8 to 1/8 surviving). Default now: knowledge can change how a
villager opens a fight but never keeps them in a lost one longer than
before. Lever: villager-agency.js fighterState (SURVIVAL FLOOR).

**Q8 (2026-11-14, losable Table) — Is a lost door a loss?** The Table can
now be lost: the door you choose closes on a bar. Default in place: losing
it still gives the smaller door and a complete ending (TABLE.md law 4), but
the run is recorded as not won ("The door you chose was lost at the Table")
and the scorecard counts it as a loss. The alternative is to keep calling
it a win of a lesser kind. Lever: table.js tableSettle. See
evidence/2026-11-14/table-losable.md.

**Q9 (2026-11-14) — How high should the doors' bars be?** Default: two over
the best unaided walk, which put capable at 11/16 and the sit-only bot at
2/16 on seeds 190391-190406 (from 16/16 and 14/16). One point lower on
every bar measured 14/16 and 4/16. Lever: `bar` per path and the `price`
bands in src/data/table-beats.json.

**Q10 (2026-11-14) — Does killing one of your own always read dark?** The
Table now reads any villager dead by the bearer's hand as a dark signal
(+2), because the old rule (more killed than protected) could never fire.
A kill in a fight the villager started counts the same. Default: it
counts; one such kill alone does not turn a protective run dark. Lever:
table.js tableBranch.

**Q11 (2026-11-15, bearer deaths) — ANSWERED 2026-11-15 (STEVE-ANSWERS): raiders
do not know where the successor is; an unprepared village can still be wiped.**
Was: What does a raider do after it kills the bearer? A lingering raider is put back at Haven after a lost fight
(game.js "LINGERERS HOLD THE TREELINE"), so the successor meets it at once:
on one seed 12 bearers died in 3 days to the same wounded pack, and about
half of all bearer monster deaths come within a day of the previous one
(evidence/2026-11-15/scorecard-holdout64.md). Your recorded stance is "No
sheepish despawns". Options: a grace window for the new bearer, or the
raider pulls back to the treeline to heal. Default: unchanged until you say.

**Q12 (2026-11-15) — Should a Haven fight be fleeable?** The Haven node's
fight board is walled on every side, so a bearer can never flee a fight
there; one who can only strike dies in half of those fights. Options: a
real way out (indoors), or say plainly that Haven fights cannot be fled
("If you don't know, it doesn't show"). Default: unchanged.

**Q13 (2026-11-15) — Is the Eulogy readable enough?** Its narrated ending
kills a full-health bearer around round 6 unless countered (sigW4.js).
Bots that use their verbs always counter it; strike-only play dies 9 of 16
times. Counter-or-die is the design; the question is whether the warning
reads. Default: unchanged.

**Q14 (2026-11-15) — WITHDRAWN: Steve, "sounds silly and way too simple"; context to follow.**
Was: Spear vs Focus Group. With the fire-hardened spear's
set reaction, simply waiting damages the Focus Group, so a spear-holder
"being boring" pops its heads instead of making it walk out. Consistent
with the spear; is that the interaction you want? Default: unchanged.

**Q15 (2026-11-15) — PARTLY ANSWERED: runs average 80-120 days; each progression brings new objectives, gameplay and monsters. Context owed.**
Was: Standing pace. Since villagers earn deeds for
errand foraging, visits and first steps (28162a2ba), one seed reaches
National Standing by day 24 (75 field XP on master by day 26, 300 now).
Too fast? Default: unchanged.

**Q16 (2026-11-16) — MOOT 2026-11-17: deeds no longer gate ascension (Steve: "It's based on the build synergy, not any waves."; STEVE-ANSWERS). Kept for the record; the deed is still unreachable if deeds ever gate again (`rules.capstone.deedGates`).** The Living Garden's deed (Feed the Multitude) can't be done.
The forager god's deed is "Feed every living neighbor from your own harvest
for 7 days running" (400+ kcal each, `godpaths.json`). In play it never
completes:
- Neighbors are away on their own errands on nearly every day (all 198 measured
  deed days had someone away), and an away villager can't be handed a meal.
- Villagers eat their own food first, so stocking the pantry doesn't reach them.
- A village of about 23 needs about 9,200 kcal of your own harvest a day.

Best case, prepared (unlimited own food, the village cut small): a 6-day best
streak; `scripts/probe-harvest-fed-reach-20261116.js`. Forager is the
commonest class, so this caps godhood more than any other deed. Options:
- count only neighbors at Haven that day;
- let your harvest in the pantry count when they eat it;
- shorten the streak.

Default: unchanged until you say.

**Q17 (2026-11-17) — ANSWERED 2026-11-17 (STEVE-ANSWERS): "Probably don't need them if too complicating." Deeds gate nothing and the objective line now shows the synergies still to find.** Do the authored deeds keep any role? Ascension is the
build now (class + payoff + 4 path abilities + 2 discovered path synergies).
The ten deeds are still recorded and narrated, but gate nothing. Options: cut
them; keep them as story only; let a done deed stand in for one of the two
synergies. Default: story only (`deedGates` false).

**Q18 (2026-11-17) — FIXED 2026-11-17: Phoenix is the Unkillable's final ability, held from ascension, so Refuses Death counts for the god (game.js synergyLegLevel). Not a question (Steve).** Refuses Death could never be discovered. The synergy needs
the `phoenix_clause` card plus Second Wind, and the card is never handed out
any more (Phoenix arrives as the Unkillable's power instead). Options: let
the Unkillable's Phoenix count as the card for this synergy; give it another
leg; cut it. Default: unchanged (it counts for no one).

**Q19 (2026-11-17) — ANSWERED 2026-11-17 (STEVE-ANSWERS): "2-3 including the player character isn't crazy in a single village".** How often should villagers become gods? Villagers use
the same build rule and discover synergies by holding both legs 12 days.
Measured in `evidence/2026-11-17/build-gate/README.md`. Default: unchanged.

**Q20 (2026-11-19) — DEFAULT TAKEN 2026-11-20 (lead, awaiting Steve): the Trickster payoff Misdirection grants luck +25%; no god synergies yet.** Which path owns luck? Luck (`luck.global`) now reaches the jackpot wheel, feuds, titan baiting and plunder deaths, but no path grants it.
- Recommendation: the Drifter's Trickster branch.
- God synergies with The Between, Market God, All-Seeing and Voice of the Relay.
- Default: no path grants luck yet.

**Q21 (2026-11-19).** Should losing the village be a bigger threat? In 64-seed runs, 86-95% of villages reach the end, against the lead's working band of 35-60%. That band is not a Steve ruling. Default: unchanged.

**Q22 (2026-11-19, corrected 2026-11-20).** The second titan call finds nobody.

Every Finale muster in long runs had zero allies, but not from unwillingness: trust with Haven was 90+. By the late game a neighbour of "4 people" listed only 2-3 living children. Children should not exist (Steve 2026-11-20).

Fixed:
- neighbours' people are all adults;
- a village regains people as named adult wanderers;
- the need counts named adults.

**Still yours:** in a bled-out region no coalition exists, and a titan stays unbeatable, because one ally is always required. Should Haven be allowed to face a titan alone when no neighbour has an adult left?

Default: no (a titan is a coalition's fight).

**Q23 (2026-11-20) — ANSWERED 2026-11-20 (STEVE-ANSWERS): "there never should have been a baby system." Removed.** Two old baby systems remain. Neither fires in a 150-day run.
- **Rare births** at village day 270+ (`game.js` `simVillageDay`, 2026-10-07).
- **The naming rite** (`naming-rite.js`, 2026-10-23): the bearer names a newborn.

Cut both? Default: unchanged until you say.

**Q24 (2026-11-20): should the measuring bot ever bow to a neighbour?** In sims Haven is never anyone's subordinate. So these parts of the game have never been played in a simulation:
- a primary's demands and tribute;
- its defense and trade calls;
- the Binding (swear, serve).

A "vassal road" bot would cover them, the way `reference-league` now covers covenants. Is joining someone else's realm a road a real player should take?

Default: no bot until you say (evidence: `evidence/2026-11-20/whole-game/README.md`).

**Q25 (2026-12-15): where does food a selfish villager keeps back go?** Today, when a "selfish" villager has a big day, half the haul is "kept back" and simply disappears. You said each villager pursues power "to varying degree of selfishness depending on personality", and that food is what powers abilities. Options:
- (a) Into their own store, which feeds their own abilities and growth. A selfish villager grows stronger, and the pantry is poorer.
- (b) Eaten at once: no hunger for them that day.
- (c) As now.

Default: (a) once built, since it ties selfishness to power the way you described. Until you say, nothing changes (evidence: `evidence/2026-12-15/paths-audit/README.md`).

**Q26 (2026-12-15) — ACTED ON 2026-12-15, awaiting Steve: villagers who share by temperament now carry their day's food home and eat from the pantry ("Everyone eats from the pot", `test-food-pot.js`); the production number stays. Q26(a) remains open.** Should villagers eat from the pantry, or keep feeding themselves from their day's work? Today each villager eats about 1,850 kcal a day. They take 94-98% of it from a production number worked out from their occupation and grit (`villagerDayProduction`), before the pantry is touched. That food is never an item, has no weight and is never carried home. So the pantry loses only your own meal, about 1,000 kcal a day. It reads "40-50 days of fresh" for most of a run, and the full-pantry rule sends foragers, fishers and the gardener to wood, water and stone on 70-92% of days. Gardens, hauls and fishing fill a pantry that almost nobody eats from, until the land thins around day 50 and Haven scatters from famine. You said: "We can't get away from having actual items that add weight and go in an inventory, to be processed back at home. Food should be one of the biggest limiters to success and survival of a haven. Everyone has to eat." Options:
- (a) Villagers eat from the pantry, and their duty work fills it with real items (forage, hunt, fish, garden). The production number goes away. This is the biggest balance change in the conversion, and everything would be re-set by simulation.
- (b) Keep the production number, but only for a villager on a food duty that day, and as items in the pantry. Everyone else eats from the pantry.
- (c) As now.

Default: no change until you say (evidence: `evidence/2026-12-15/revamp-audit/README.md`).

**Q27 (2026-12-15) — (a) DONE 2026-12-15: the commons talk is in the play loop and both sim bots answer a grievance; raids fell from 9-24 to 0-14 per 90 days (`evidence/2026-12-15/commons-card-phone/`). (b) still open.** What should a raid do to the garden? A neighbour's raid tramples two beds into mud half the time, killing even a perennial that has already given harvests. Raids come every 4-6 days when nobody settles the shared ground, and crops take 30-90 days to ripen. So over 16 runs and 90 days, an ordinary garden gave 2-4 harvests whatever its yield (×1 to ×8). With neighbours settled it gave 22 and nearly paid at ×1 for the play-loop bot. The deal that settles them can only be made in the classic screens (ledger C7). Options:
- (a) Bring the commons talk (split, tribute, threaten) to the play loop first, then set the garden's yield by simulation in the real game. Raids stay as they are.
- (b) Also make trampling set a bed back (it loses its growth) instead of killing it.
- (c) As now.

Default: (a). Yield stays ×1 until it is measured with raids possible (evidence: `evidence/2026-12-15/revamp-audit/README.md`).

**Q28 (2026-12-15): are these the goals, and the right bars?** `scripts/goals.json` measures 11 of your goals on every gameplay change (docs/EVALUATION.md, Goals). Two bars are yours: runs average 80-120 days, and every build path is gained. The other nine are mine and marked `proposed`. For example: at least 5% of resident-days are hungry, and feeding everyone keeps 10% more resident-days; removing skills (or abilities) costs 10% of resident-days or three whole runs; a garden work-day gives at least what a forage day does; generous villagers work at least 1.15 times as much for Haven as selfish ones. Say which bars are wrong. Until then they stand as proposed, and the eval reports them as proposed.

**Q29 (2026-12-15): may stored food deepen abilities and body skills at Haven ("Feed it")?** docs/ROGUELIKE-NOTES.md §3.3. Hades spends gems and Darkness between runs; our surplus has no use once the pantry is full. The proposal: at Haven you spend stored food to raise one held ability or skill a step, priced so a Haven with a great food solution grows stronger (your words: "Places that find a great food solution gain quite a bit of power"). Default: not built until you say.

**Q30 (2026-12-15): should track practice (human deeds) raise the potency of that track's System abilities?** ROGUELIKE-NOTES §3.5. Today practice and abilities grow apart. Default: not built.

**Q31 (2026-12-15): should an ascended god's verb sleep while their path is broken by swaps?** ROGUELIKE-NOTES §4.8. Default: no change.

**Q32 (2026-12-15): may each path have one duo synergy with a neighbour path?** ROGUELIKE-NOTES §4.7 (two gods, one boon). Default: not built.

**Q33 (2026-12-15): the children in the pods.** You said villages are adults only (2026-11-20). Ten more lines put children at a haven fire; they now say people. Other lines are lore about children taken into the pods and coming home at the Table (`table.js` endings, `table-assimilated.js` nurseries, `pods.js` price lines). Is that lore canon, or should it go too? Default: left as it is until you say.

**Q34 (2026-12-15): the seasonal food cliff.** In the reference bot's runs, around day 41 the season factor falls from 1.35 to 0.87 while production declines with it, about a 37% cut. A summer pantry nobody preserved runs out in about 25 days, and Havens scatter around days 62-92 with everyone alive. The bots don't preserve for winter. Is that the intended pressure (the player must plan for it), or too sharp? Default: no change; the bots are the gap, not the season (evidence: `evidence/2026-12-15/goals-eval/`).
