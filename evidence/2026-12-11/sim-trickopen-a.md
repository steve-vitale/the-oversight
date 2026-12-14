# Trickopen: known trick opens a party damage window — EVIDENCE (arm sim-trickopen-a)

Run fleshout-20261212T0315Z Loop A, axis scale-onramp.
Base e12be49ad, prereg 4a92e4cb6 frozen before corpus,
lever f1f07f5c8 [needs-eyes]. Fresh band
202101-202116, paired control TRICKOPEN=0 / armed
TRICKOPEN=1, both legs VETSEEK=1 VETTRICK=1 on exact
vettrick substrate (W5SEEK=1 MEETSUPPLY=1
SIGNSCHOLAR=1 DEEDPARTY=0 SIGNLAUNCH=0, door
substrate pinned), 120d death-aware win-truncated.
Pilot 202101-108: mechanism armed fires 9 bonus 251,
guardrails held, errors 0 — extension rule MET,
confirm run, judged pooled 16. Proof
scripts/test-sim-trickopen-a.js 7/7 pre- and
post-corpus. Summary trickopen-summary.json;
perseed-trickopen-a/ (32 files). §15 panel
competent/16/120d both legs, TRICKOPEN declared
intervention: trickopen-panel.md decision
review_required (win/national flat 0.9375/0.8125;
village deaths/run +0.3125 regression_watch, all of
it seed 202107; rest no_material_signal/
insufficient) — instrument only, bars below judge.
Telemetry vs scale-wall baseline attempted —
REFUSED recorder-corpus exit 2 (known); baseline
NOT rolled. Heartbeat: registry lock held >120s,
skipped (known jam), noted not stalled.
Defaults NOT flipped: NO-GO below, TRICKOPEN stays
opt-in (VETSEEK/VETTRICK also stay opt-in).

## Investigation (what trick knowledge did before)

Only the lead performs the trick and it spends the
lead's action (no strike that round); allies struck
unmodified; morale holds while tricking (HP>25%);
several trick successes are dismissals (mFlee, no
veteran). FIGHTOPEN opener timing already exists
for 5 species and vettrick's contacts (Reunion/
Eulogy) already had opener/every-round trick — so
this arm priced the party-damage window instead:
lead trick round + live ally + wave>=4 => ally
strikes x2 that round, lead cost unchanged.

## Verdict vs frozen bars (§14 binding, pooled 16): NO-GO

- MECHANISM: PASS. Armed fires 19 (bar >=8),
  bonusDmg 501, control fires 0. Eligible pool
  priced both legs: 19 rounds on 5 seeds
  (202101/107/111/112/114); 11/16 seeds never had
  a trick-known party wave>=4 round and are
  identical in outcome to control.
- CO-PRIMARY: FAIL both. Distinct wave-4+ killers
  armed 46 vs control 48 (bar +2; down 2); wave5-
  unlocked 11 = 11 (bar +2). KillsW4 61 vs 67,
  maxVetsSum 42 vs 43.
- CONVERSION (direction): negative. Field wave-4
  outcomes armed vKill 7 vs control 10, vFlee 53
  vs 55, vDie 7 vs 5, mFlee 8 vs 9, evade 46=46
  (fieldW4 121 vs 125). Every opening fight in
  the corpus ended vFlee/mFlee — none converted
  to a kill.
- GUARDRAILS: all held — wins 15=15, national
  13=13, displacement: wave5-unlocked 11=11 and
  vets2-ever 11=11 (second veteran banked not
  down), lost 1=1, starvation 6=6, median
  gameDays 93=93, villager combat deaths 699=699
  (§14c flat).
Kill classification (§14a): CONCEPT-DEAD as an
unlock lever at this magnitude/pool. The window
landed exactly as staged (501 bonus damage) but
the eligible pool is tiny (19 trick rounds across
125 control field wave-4 fights) and spread over
fights whose trick outcome is dismissal/flight,
not a kill race: eulogy contradicts dismiss,
algorithm tanking flees, spoiler prone flees.
Bonus per opening fight (~25-170) is small against
wave-4 HP 850-1500 and never flipped an outcome
to vKill. The single divergent seed (202107)
unlocked wave 5 EARLIER armed (d58 vs d65) yet
banked fewer distinct killers (4 vs 6, killsW4
6 vs 12, deaths 121 vs 116) — earlier unlock
displaced the incidental wave-4 kill path, the
same displacement shape vettrick measured on
199116. Do not retry party-damage-window without
a mechanism that makes trick fights kill-shaped
(or a much larger trick-known pool: trick learning
remains the upstream blank — only 5/16 seeds ever
staged an eligible round).

## Wall numbers (pooled 16, both legs)

Control: national 13, full-ever 4, sat 15, wins 15,
wave4-unlocked 15, wave5-unlocked 11, deed-met 6,
median gameDays 93, lost 1, seekW4 5, avoidW4 58,
deaths 1275, starvation 6, trickHolds 47,
vetseekContacts 4, distinctK 48, trickOpen
eligible 19 fires 0.
Armed: national 13, full-ever 4, sat 15, wins 15,
wave4-unlocked 15, wave5-unlocked 11, deed-met 6,
median gameDays 93, lost 1, seekW4 5, avoidW4 59,
deaths 1280, starvation 6, trickHolds 47,
vetseekContacts 4, distinctK 46, trickOpen
eligible 19 fires 19 bonus 501.
Organic read, plainly: ordinary villages still sit
mostly lesser and win (15/16 wins, full 4/16 both
legs); wave-5 unlock did not move (11=11). The
trick window changed damage inside fights that
were never going to bank a veteran. Convergence:
converging on the diagnosis (contact -> trick ->
kill-shape/pool), not converged; the wall is now
measured at trick-fight shape and trick-learning
rarity, not party damage during trick rounds.

## Village assessment + sense-test

202101 (both legs national, lesser, w5 d61, vets 6,
distinctK 7): the window fired 3x vs Spoiler
(d86/d88, bonus 157, allyDealt 598/380) and the
party still fled both times — "R4: the trick opens
it — Leo holds its attention and the party strikes
through the gap. (trick opening x2)" is truthful
(Leo performed prone that round, ally live) but
the gap did not matter; Spoiler at wave 5 is a
survive-and-leave fight. Village thrived anyway
on incidental kills.
202107 (full both legs): armed Algorithm tanking
d48/d51 (fires 6, bonus 94; "R1: the trick opens
it — Catalina holds its attention...") still
vFlee; unlock came earlier (d58) and the village
then killed fewer wave-4 beasts with more deaths
(121 vs 116) — winning the door sooner cost the
kill ledger. Who died: combat deaths pooled flat
(699=699); the +5 deaths here are trajectory
churn, not opening-round deaths.
202114 (lesser, no w5 either leg, vets 1, pin 46d):
Eulogy contradicts d84/d86/d92 fired 7x bonus 170;
two dismissals (mFlee) exactly as control — Liam/
Amina/Chloe contradicted, party struck through,
story dismissed them kindly, no veteran banked.
The narration reads sensibly and non-robotically
(one line per opening round, named lead); the
blank is mechanical, not voice: dismissal tricks
cannot bank veterans no matter how hard allies
hit during them.
202116 lost d34 both legs (starvation 5) before
any wave-4 contact — untouched by the lever, as
designed.

## Metric review

Bars were honest and binding; mechanism bar
(fires>=8) passed while co-primary failed, which
is the informative split — do not re-score. For a
successor: price eligible-pool size FIRST (this
band: 19 rounds/5 seeds); a conversion lever
needs either trick-learning upstream (pool) or
kill-shape conversion of dismissal tricks
(e.g. a dismissed beast the party has wounded
past a threshold counts/finishes), not more
damage inside dismissal rounds. Distinct-killer
displacement on earlier unlock (202107) should be
a named guardrail in successors: unlock-day
earlier + distinctK down is displacement, not
progress.
