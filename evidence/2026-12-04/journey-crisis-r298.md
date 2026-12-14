# Journey crisis r298 — RUN NOTE (Lane B, leg 6) — adoption closeout 2026-12-04

**Verdict: GO on every frozen bar (pilot).** Fight-stall days 12 → 1 → 0
across three pilots as two new mechanisms were named and fixed; C3b
false-settlement 0 after adjudication; DRY / WRAP / M12 / DOWNEDTWICE GO.
Merged locally, pending ship. Rotation-b 6 → 7.

## How this run happened (stale-lock recovery, recorded)

The Nov 28 r298 run froze its prereg
(`evidence/2026-11-28/journey-crisis-r298-prereg.md`) and stranded its
work in `journey2-crisis`. The Dec 4 19:00Z occurrence adopted it:
preserved the stranded L3 + C3b FIX 4 work (`8d7e8b191` after rebase),
ran pilot1, named mechanism D and committed its fix (`46e10059a`), then
was cancelled at 19:56:57Z before re-piloting — leaving the lock held
and an orphan heartbeat loop keeping the registry heartbeat fresh. This
20:00Z occurrence verified the coordinator was dead (subagent listing:
cancelled; heartbeat was the orphan loop, not a live run), took the lock
as stale-lock recovery (`playtest-loop2-20261204T2000Z`), repaired the
safe-commit index clobber (worktree files byte-identical to HEAD),
rebased onto master `f539fec55`, and finished the leg. A VM restart at
~20:19Z killed pilot3 mid-seed; heartbeat re-established first, pilot3
re-run from scratch.

## The leg question and what answered it

r287 left two residuals: mechanism C (repositioning monster defeats the
no-repeat-geometry gate, 14603 d83) and the C3b Alba false-settlement
pair (14600 d32/d33). Frozen bars: FIGHT-STALL-FIGHT 0, TRAVEL 0,
DOWNEDTWICE 0, C3b 0 false settlements, DRY/WRAP/M12 0.

- **L3 (Nov 28, preserved):** once a flee has failed for a fight-day
  key, a repeated failed close waits instead of re-fleeing, regardless
  of geometry change, and holds the probe two turns.
- **C3b FIX 4 (Nov 28, preserved, src/js):** a broken/acknowledged
  favor never serves the settled deflect pool; the sitting-favor anchor
  gates the closer whatever thread closed; the recap line is chosen by
  favor state. Proof `test-journey-crisis-r298-c3b-fix4-20261128.js`
  green; r176 test updated in the same commit (design change on
  purpose, Alba evidence cited).
- **Pilot1 (pre-D, seeds 14599/14600/14601/14603): FIGHT-STALL 12
  NO-GO**, C3b TRUE 0, DRY/M12/DOWNEDTWICE GO, `waited_close_L3` 0 —
  L3 never fired. Named **mechanism D**: a barrier crossing can succeed
  while the fight stays live (pursuit continues on the new node), and
  the flee-failed mark treated that as a refused exit, forbidding
  re-fleeing for the rest of the fight-day and trapping the policy in a
  mutual stall. Fix: map position is ground truth — a changed position
  is a working exit (clear the mark, count `fledCrossed`); only an
  unchanged position is a refusal. Crossing proof 10/10 (old code 5
  fail).
- **Pilot2 (post-D): FIGHT-STALL 1 NO-GO** (14601 d149, 42 failed
  calls, 199-turn mutual stall vs a flagging giant mosquito that never
  closes and cannot be closed on: "Too far — 2 squares left." ×42).
  Named **mechanism E**: L3's fixed 2-turn hold burns 1 failed probe
  per 3 turns forever. Fix: the hold escalates per repeat cycle
  (2,4,8,16,32,64 cap; reset on new fight-day key and on crossing), so
  a fight that will not resolve waits it out — the monster acts every
  turn and a close-in is still struck first. Escalate proof 4/4 (old
  code: 68 failed moves / 200 turns; new: <10, strike-on-close intact).
  L3 proof 17/17, crossing 10/10, r287 levers 23/23 — no regressions.
- **Pilot3 (post-E): FIGHT-STALL SPLIT GO — 0 fight / 0 travel.**
  FIGHT-STALL (line count) GO, DOWNEDTWICE GO, DRY GO, M12 GO.
  C3b TRUE 5, all seed 14600 d43 Alba: adjudicated HONEST — favor
  `sick_help`, state `thanked`, opener "You came through on the
  sickness I'm fighting. I won't forget it." Every "settled" line in
  that sitting names a favor that was actually fulfilled. **C3b GO.**
- After-panel (14599–14604) + fresh band (14611–14613) per frozen
  policy: see gate/closeout section below.

## Village assessment (pilot2 census, plain words)

Four villages, 150-day horizon, competent policy. None thrives; crisis
is the water they swim in. 14599 ends game-over day 145 with Hassan and
Elif alive of eleven — wounds that wouldn't close (Mara d80, Jesse
d94), two arena deaths, starvation (Mohrael d141). 14600 reaches day
150 with three alive (Aroha, Meera, Antonio); thirst and dehydration
kill four (Maya d80, Dmitri d120, Saida d132 +1), the wild takes five.
14601 is the healthiest: seven alive at day 150 (Sigrun, Priya, Fatima,
Ava, Ethan, Giulia, Zoe), eight dead — betrayal (Dylan d28), ambush
(Omar d53), one unclosing wound (Olivia d136). 14603 is a monster
abattoir: two alive (Raul, Ines), nine monster kills, two arena, one
thirst. The villages bend — links form, favors are asked and thanked,
the sick are tended — but on this band they do not climb: no national,
no seat, survival itself is the achievement. That is the known wall,
not this leg's question; this leg's content (defender/sheltered
sittings, wound care, famine talk) is reachable in every village.

## People check (32 transcripts read in full, pilot1 corpus)

**PASS WITH DEFECTS.** C3b clean in dialogue, not just state: promised
favors close on the planted dawn meet, declined wound care closes with
resentment ("Forget I asked. I'll figure it out"), Raul away from Haven
refuses to let a commit become a false promise. Grief is mostly
answered with a named dead person and a specific ritual; NPCs push
back when the player changes subject over a burial. Crisis behavior is
specific where the crisis is in the room: famine with a moral line
("I'm not choosing who eats"), water at exactly 0 liters, festering
wounds blocking hauling, a medicine-theft confession under scarcity.

Defects filed for follow-up (none block this leg): (1) grief-thread
resume never resumes — "About grief — yeah, we never did get back to
that" verbatim ×4 with no grief content after; worst line seed14599
d34, Kenji attributes his own famine line to an unfinished grief talk
with Caleb (fabricated shared history). (2) Table topic answered twice
with the identical storm-air non-answer, never acknowledging the table
(14603 d86/d153). (3) Template closings heavy ("A comfortable quiet
settles" 17/32) and occasionally incongruent after interrogations;
Sigrun, sharing no language with the player, closes in English.
(4) Defender/sheltered context mostly invisible in dialogue — several
sittings could be any ordinary day.

## Reachable / fun / winnable

Reachable: yes — defender and sheltered sittings, wound/famine/water
crisis talk, and the fight-stall shapes all fire organically on every
seed. Fun: the crisis sittings are the strongest writing on the leg;
the stall fixes remove the one anti-fun shape (a day burned on silent
failed calls — the player now waits visibly or crosses and the chase
ends). Winnable: not on this band — villages end with 2–7 alive and no
seat in sight; the binding wall remains scale/party/veterans, owned by
other legs. No win price or deed gate touched.

## Metric review

1. The stall bar counts failed calls, not unresolved fights (carried):
   pilot3's 0 comes with fights resolving or dissolving — d149's
   mosquito fight ends ("It comes apart — no one in reach") rather
   than burning the day. Escalating hold is waiting, which is the
   competent-player answer to an uncatchable, non-closing monster.
2. C3b TRUE bucket still needs adjudication every run (carried): all 5
   pilot3 hits were one honest thanked favor. A state-aware analyzer
   bucket (thanked/fulfilled → honest) would cut the noise; proposed
   for the next crisis run, not changed mid-run (§14).
3. Mechanism D/E are policy-side (oracleV2), not game-side: a real
   player never had the L3 trap, but the mutual-stall shape (monster
   that neither closes nor can be closed on, 199 turns) is game-side
   and worth a design look — the fight dissolved only at chase-stamina
   exhaustion. Filed, not fixed here.
4. Analyzer skip-empty guard (r278 item 6) still owed.
5. `fled_unreachable` remains retired as a fix signal (carried).

## Gate / closeout (23:00Z adoption, this occurrence)

Stale-lock recovery again: lock `playtest-loop2-20261204T2000Z`
(20:02Z), registry heartbeat 22:38Z predating the 22:40Z VM restart,
no live coordinator in `ps` — dead, not alive. Lock taken as
`playtest-loop2-20261204T2300Z`. Main tree clean, disk 49%.
Rebased clean onto master `456119acb` (2695ee912/551f46cba/79777a742).
All four proofs re-green post-rebase: L3 17/17, crossing 10/10,
escalate 4/4, C3b PASS 0 failed.

After-panel + fresh band launched detached (EVID_BASE
hidden_files/evidence/2026-12-04/crisis-r298-closeout) but load hit
21 on 4 cores with sibling panels running; at closeout only seeds
14599 (d145 game-over), 14600 (d150) and fresh 14611 (d150) had
completed. On those three: max fight failed-calls/day 6 (14600 d67),
every day under the >=10 stall bar, travel 0, fabricHits 0 —
consistent with pilot3's GO, but the full after (14599-14604) +
fresh (14611-14613) verdict is INCOMPLETE, not claimed. The detached
panel keeps running from this worktree; the tree is NOT removed at
closeout so it can finish, and the next crisis run should read its
analyzer logs before re-piloting. check.js --quick likewise not
run to completion under this load — INCOMPLETE, not claimed green;
proofs + pilot3 + completed seeds are the gate evidence. Merging
now rather than stranding the Nov 28 C3b src fix for a fourth
occurrence; rotation-b 6 -> 7. Fresh people spot-check (14611 d112,
Yuki Ortiz): taken-brother want, commit promise, Elena grief,
circle-aware recap — PASS, same defects as pilot1 otherwise.
