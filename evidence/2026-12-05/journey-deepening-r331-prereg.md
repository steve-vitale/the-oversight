# Journey deepening r331 — prereg (frozen before pilot)

Run `playtest-a-20261206T0045Z` (scheduled Sat 2026-12-05 18:45 CST),
Lane A leg 2 deepening (days 40–80; driver horizon carried verbatim
from r325, DAYCAP 100). Rotation read **2** → write 2→3 at closeout.
Base master `8bc90a894` (establishment r330 over landing r329,
doorperson2-a, launchrepeat-b, flipproof-b, social-life r328, scale
r327, endgame r326, deepening r325). Pre-flight: no pre-existing Lane A
lock; lock created 2026-12-06T00:47:07Z; main tree clean on a completed
status; disk 50%; `git pull --ff-only` already up to date; reap
completed, other owners' dirty trees untouched (11/16 active; LOUD
uncommitted trees belong to flesh-out lanes + lane B, left alone).
Canon read: docs/CANON.md manifest (MONSTER-WAVES/CONVERSATIONS carried
from r325 read same day). Worktree `journey-deepening` registered by
this run, heartbeat at registration and between steps thereafter.

Seeds **FRESH 111051–111058**, probe seed 111059 (RUN_PROBE=0, so the
probe does not run). Freshness check before assignment: 110951–110958
REJECTED (named in evidence/2026-10-27 sim-surgeconfirm-a /
sim-w4funnel-repin-a / sim-w4melt-a preregs + scripts/test-socialD-a.js,
test-surgeconfirm-a.js); `git grep -l '11105[1-9]' --
'evidence/**/*.md' 'scripts/*.js'` zero hits; hidden_files `*.md` grep
zero hits. Pilot 111051–111053 first; expand to 111054–111058 only if
the pilot is clean (exit 0, seed JSON + transcripts written, no
crash/softlock). Policy: competent. Driver and analyzer are r325 clones
verbatim except run tag, default seeds/probe seed, and analyzer
filename regexes (diff-verified: 4 driver lines, 6 analyzer lines). No
env levers set; defaults as shipped. Fresh-band descriptive read, not a
paired A/B.

Regime since r325 (110751–110758; wave-5 unlock 1/8 d94, faced 0/8
NO-GO, banked2 1/8, global held 1/8, survival 8/8, player deaths 30,
trios 0, win-plan ignited 8/8 AND launched 8/8, double-goodbye 0/101):
stayrepeat clause rotation default ON inside narrow severity voice,
prizeorder announcement-first + sender-grounded opener default ON,
retendflip pilot NO-GO reverted to opt-in, doorperson tie-break opt-in
OFF (second band NO-GO, no flip), launchrepeat opt-in only (pooled
NO-GO), r328 zombie-favor moot-close (dead partner's promised favor
moots with the released promise), scholarshow/flipproof instruments
only. No deepening-leg lever flipped. Question: does the deepening leg
face wave 5 on a fresh band under shipped defaults, does ignition come
with launch, and do villagers still read as people (double-goodbye
family expected 0; r329/r330 finished-farewell + fabricated
settled-claim families watched in this leg's transcripts)?

## Questions / frozen bars (carried from r325 + its metric review)

- **Q1 PRIMARY — wave-5 FACED:** GO iff ≥2/8 seeds fight ≥1 wave-5
  fight in-window. 1/8 = QUIET. 0/8 = NO-GO on facing. Report unlock
  count + unlock days, wave-4 fights/kills, banked2 as leading
  indicator, scholar/player deaths, survival; wave-5 kills secondary.
- **Q1b holder-death moot-close (descriptive):** report
  mootedCloses/strandedDays counts; wild UNTESTED is not a failure.
  Staged proof green 35/35 at r316; re-run only if a wild shape occurs.
- **Q2 bearer-end stranded close regression:** 0 stranded dawns
  panel-wide = GO; any stranded run open >1 dawn past its ready ending
  = NO-GO.
- **Q3 growth-line honesty:** 0 bad lines = GO.
- **Q4 descriptive/watches:** trios/quads, departures, party fights,
  bows equipped, coalition reached10/stuck79, exile count, warn-heed,
  parting/double-goodbye count (expect 0 both-lines transcripts),
  final scale/national, second links, **win-plan ignited x/8 AND
  launched (departures>0) x/8 with unignited/unlaunched seeds named**,
  court/national answers if emitted (if absent, say so), any
  table/seat/SITVERB surface that actually appears.
- **Q5 people check:** read ≥3 full transcripts for sense: NPC wants
  something, options engage/deflect, endings resolve/plant/owe; no
  fabricated shared history, filler loops, static menus. Watches:
  outing-lure betrayal menu without sitting context, mismatched field
  answer (Wanda-class), 0 smiling grief closer, 0 fabricated
  settled-confession, plus r329/r330 families — finished-farewell
  (want-close then mood parting) count and fabricated settled claims
  (engine declares a thread settled the sitting never touched) count,
  reported descriptively (Steve-call open on finished-farewell).
- **Q6 census + reachable/fun/winnable** in plain words.

Metric review required in run note. Telemetry: deepening.json
baseline, metrics `w3fights,engaged.w3,fightsTotal,fightsByWave.3`.
Any LOUD line adjudicated in-run before any baseline roll; roll only
if quiet with no unexplained LOUD (r325 rolled after quiet band; this
band starts from that rolled baseline).

No game change unless a senseless/dead-end blank is found fixable
in-worktree with a proof test (old code fails, new code passes).
Balance is not tuned off one fresh band.
