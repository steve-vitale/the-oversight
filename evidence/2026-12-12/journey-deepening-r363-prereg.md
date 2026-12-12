# Journey deepening r363 — prereg (frozen before pilot)

Lane A leg 2 deepening (days 40–80; driver horizon carried verbatim
from r359, DAYCAP 100). Base `643cf12e6` (master HEAD at registration;
journey-deepening worktree registered to oversight-playtest-loop,
run_id oversight-playtest-loop-20261212T1445CST-deepening-r363;
first registration attempt killed by my own 300s timeout mid-checkout
(partial tree removed, branch was at master, no work lost), second
killed by a VM restart ~21:37Z before tree creation, third succeeded
~13.5 min checkout; heartbeat loop r363 running). Canon read:
docs/CANON.md manifest (MONSTER-WAVES/CONVERSATIONS relevant; no
system touched unless a blank forces it, canon first then). r359
prereg + run note read fully.

Seeds **FRESH 247101–247108**, probe seed 247109 (RUN_PROBE=0, so the
probe does not run). Freshness checked before assignment:
word-boundary `git grep -l -w -E "24710[1-9]"` over
`evidence/**/*.md` + `scripts/*.js` zero files (24410x/24510x/24810x/
24910x/25010x also zero, unused). Pilot 247101–247103 first; expand
to 247104–247108 only if the pilot is clean (exit 0, seed JSON +
transcripts written, no crash/softlock). Policy: competent. Driver
is an r359 clone verbatim except run tag, default seeds/probe seed
(diff-verified 4 lines; node --check clean). Analyzer is an r359
clone except run-tag regexes (diff-verified 6 lines; node --check
clean). EVIDIR env points at hidden_files/evidence/2026-12-12 (the
driver's designed override). No game env levers set; defaults as
shipped (stackflip defaults ON). Fresh-band descriptive read, not a
paired A/B.

Regime since r359 (238101–238108; national reached 6/8, final global
4 + national 1 + regional 3, wins 0/8, wave-5 faced GO 2/8 with first
kill, unlocked 4/8, banked2 4/8, wave-4 46 fights/12 kills, survival
8/8, trios 0, coalition stuck79 4/8, standing pinned exactly 199 on
4/8 deeds all diverging, win-plan ignited 8/8 launched 8/8, people
FAIL double-goodbye 4/110 circled-back 3 finished-farewell 5
settled-goodbye 6, Q2 stranded NO-GO root-caused + fixed, Q3
harvestMismatch repeat): **r359 water bearer-end order fix landed**
(17015ae6b, favor-water.js, proof 7/7); scale r360 ordinary GO both
prongs (national 7/8, full priced/sat 4/8, wins 8/8 — that leg's
horizon, not deepening's); endgame r361 national 6/8 global 6/8 full
priced/sat 0/8 (r360 full seats did not repeat); establishment r362
NO-GO stranded horizon-truncated, arrivals 0 second straight, people
PASS 3/3 third straight on that leg; tradepeer pilot NO-GO
substrate-missing stayed opt-in. Question: on a fresh ordinary band,
does deepening hold r359's wave-5 facing/kill movement and national
reach, does the water bearer-end fix hold in the wild (Q2), does
harvestMismatch recur a third band (Q3), and do the people bars move?

## Questions / frozen bars (carried from r359 verbatim)

- **Q1 PRIMARY — wave-5 FACED:** GO iff ≥2/8 seeds fight ≥1 wave-5
  fight in-window. 1/8 = QUIET. 0/8 = NO-GO on facing. Report unlock
  count + unlock days, wave-4 fights/kills, banked2 as leading
  indicator, scholar/player deaths, survival; wave-5 kills secondary
  (incl. party size at the door, encountered-vs-fought cls split —
  descriptive). Also report national reached-ever + final scale +
  oscillation + national-choice answers emitted, and any win/seat
  surface — ordinary unshaped convergence numbers, named as such;
  convergence headline leads the run note.
- **Q1b holder-death moot-close (descriptive):** report
  mootedCloses/strandedDays counts; wild UNTESTED is not a failure.
- **Q2 bearer-end stranded close regression:** 0 stranded dawns
  panel-wide = GO; exactly 1 stranded dawn = QUIET (named seed);
  ≥2 stranded dawns or any streak >1 dawn past its ready ending =
  NO-GO.
- **Q3 growth-line honesty:** GO iff badLines=0 AND
  harvestMismatch=0. Either nonzero = NO-GO, named seed/day.
- **Q4 descriptive/watches:** trios/quads, departures, party fights,
  bows equipped, coalition reached10/stuck79, exile count, warn-heed,
  parting/double-goodbye count with the circled-back resume shape
  counted exactly, final scale/national reached-ever + oscillation,
  second links + seasoning, win-plan ignited x/8 AND launched
  (departures>0) x/8 with unignited/unlaunched seeds named AND min
  departures reported alongside, **standing-pin watch: count
  pinned-at-exactly-199 last-living deeds split into
  pinned-and-regional vs pinned-and-diverging (deed scale or final
  scale beyond regional), persistence across d70+d85 deed snapshots,
  each pinned seed named with final scale**, court/national answers
  if emitted (if absent, say so), any table/seat/SITVERB surface
  that actually appears.
- **Q5 people check:** read ≥3 (aim 6–12) full transcripts for sense:
  NPC wants something, options engage/deflect, endings
  resolve/plant/owe; no fabricated shared history, filler loops,
  static menus. Panel-wide counts, all descriptive: double-goodbye,
  circled-back exact shape, finished-farewell (want-close then mood
  parting), fabricated settled claims (engine declares a thread
  settled the sitting never touched), smiling grief closer. Watches:
  outing-lure betrayal menu without sitting context, mismatched field
  answer (Wanda-class).
- **Q6 census + reachable/fun/winnable** in plain words.

Metric review required in run note. Telemetry: deepening.json
baseline at hidden_files/telemetry-baselines/deepening.json, metrics
`w3fights,engaged.w3,fightsTotal,fightsByWave.3`. Any LOUD line
adjudicated in-run before any baseline roll; roll only if quiet,
dated backup first (deepening.json.20261212-pre-r363.bak).

No game change unless a senseless/dead-end blank is found fixable
in-worktree with a proof test (old code fails, new code passes,
staged like the encounter — average gear/party at that content).
Balance is not tuned off one fresh band. The people
closing-machinery family (double-goodbye / circled-back /
finished-farewell / fabricated settled) is an open Steve-call —
document, do not unilaterally fix.
