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
