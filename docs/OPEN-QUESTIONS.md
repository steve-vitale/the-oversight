# OPEN QUESTIONS for Steve

Only questions **not already answered** in `docs/godpath/STEVE-ANSWERS.md`.
Check that file first. When Steve answers, copy his words there (dated) and
delete the question here. The early-October list is archived in
`docs/_archive-OPEN-QUESTIONS-2026-10-03.md`.

Format: question, the default in place now, and where the lever is.

**S1 (2026-12-14, Seasons rebuild) — How long is a run?** Earlier canon talks about 80–120 day runs; you asked for quick Seasons you can hop into. Default: a Season is 20 days, about 30 minutes, and a Pilot is 5 days, about 5 minutes. The proposal is that the full show (Seasons 1–6, with Codex and unlocks carrying across) is the 80–120 day arc. Lever: `lastDay` in `seasons/engine/setup.js`; the band test re-measures it.

**S2 (2026-12-14, Seasons rebuild) — Who owns luck?** STEVE-ANSWERS leaves luck open. "Trickster owns luck" was a lead's commit, not your ruling. Default: no path owns luck. Gamble effects (Squirrel Friend, Lucky Rock) belong to their own paths, and nothing in Seasons is labelled luck. Lever: `seasons/data/ability-effects.json`.

**S3 (2026-12-14, Seasons rebuild) — Should a Pilot be the front door to a Season?** Default: the title offers Pilot, Season and Daily. A picked-up Pilot can be aired as a full Season with the same village. If yes, the title would lead with Pilot only, and a Season would always start as a Pilot. Lever: `seasons/ui/app.js` title().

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
