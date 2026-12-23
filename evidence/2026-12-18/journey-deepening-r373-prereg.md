# Journey deepening r373 — prereg (frozen before pilot)

Lane A leg 2 deepening (days 40–80; driver horizon carried verbatim
from r369, DAYCAP 100). Base `c549a7951` (master HEAD at
registration; journey-deepening worktree registered to
oversight-playtest-loop, run_id journey-deepening-20261218T2048Z;
registration ~6.6 min under load; heartbeat loop r373 running).
Canon read: docs/CANON.md manifest (MONSTER-WAVES/CONVERSATIONS
relevant; no system touched unless a blank forces it, canon first
then). r369 prereg + run note read fully. Main tree clean at
pre-flight, disk 56%, reap removed none (11 LOUD dirty trees left
untouched, active 12/16).

Seeds **FRESH 273101–273108**, probe seed 273109 (RUN_PROBE=0, so
the probe does not run). Freshness checked before assignment:
word-boundary `git grep -l -w -E "27310[1-9]"` over
`evidence/**/*.md` + `scripts/*.js` zero files (27410x/27510x/
27610x also zero, unused). Pilot 273101–273103 first; expand to
273104–273108 only if the pilot is clean (exit 0, seed JSON +
transcripts written, no crash/softlock). Policy: competent. Driver
is an r369 clone verbatim except run tag, default seeds/probe seed
(diff-verified 4 lines; node --check clean). Analyzer is an r369
clone except run-tag regexes (diff-verified 6 lines; node --check
clean). EVIDIR env points at hidden_files/evidence/2026-12-18 (the
driver's designed override). No game env levers set; defaults as
shipped. Fresh-band descriptive read, not a paired A/B.

Regime since r369 (254101–254108; national 7/8, final global 5/7
survivors + regional 2/7, survival 7/8 — 254102 lost d68
scatter-hunger after reaching global — wins 0/8, wave-5 faced+killed
GO 4/8 with 6 kills, unlocked 4/8, banked2 4/8, wave-4 43
fights/17 kills, trios 0, coalition reached10 6 / stuck79 5,
standing pinned exactly 199 on 3/8 deeds all diverging, win-plan
ignited 8/8 launched 8/8 min departures 8, people FAIL
double-goodbye 9/110 circled-back 6 finished-farewell 7
settled-goodbye 10, Q2 stranded GO 0 with moot-close exercised,
Q3 growth-line GO widened): **seekflip flipped to shipped default**
(bb0e894a9: VETASK/SEEKCONTACT/SIGNWEIGHT/SEEKDECAY default ON —
this is the first deepening under seekflip defaults), table-opener
orphan fix 660dab2f8 (Lane B endgame r369, proof 3/6→6/6), landing
r371 NOT GO (people FAIL, silent exile recurs), establishment r372
first under seekflip (arrivals 0 supply FAILS, Q4 pantry FAIL,
people PASS 3/3, quiet villages 272106/108 zero departures despite
seeded plans, trio gap 29th), sickconfirm/sickadopt NO-GO parked,
no flip. Question: on a fresh ordinary band under seekflip
defaults, does deepening hold r369's wave-5 facing/kill movement
and national reach without losing a village, do departures/trios
move under the seek stack, does Q2 stay clean, does the growth-line
stay honest (Q3), and do the people bars move?

## Questions / frozen bars (r369 carried, r369 metric-review adoptions)

- **Q1 PRIMARY — wave-5 FACED:** GO iff ≥2/8 seeds fight ≥1 wave-5
  fight in-window. 1/8 = QUIET. 0/8 = NO-GO on facing. Report unlock
  count + unlock days, wave-4 fights/kills, banked2 as leading
  indicator, scholar/player deaths, survival (survival rides
  alongside reached-ever — r369 metric review item 8); wave-5 kills
  secondary (incl. party size at the door, encountered-vs-fought cls
  split — descriptive). Also report national reached-ever + final
  scale + oscillation + national-choice answers emitted, and any
  win/seat surface — ordinary unshaped convergence numbers, named
  as such; convergence headline leads the run note.
- **Q1b holder-death moot-close (descriptive):** report
  mootedCloses/strandedDays counts; wild UNTESTED is not a failure.
- **Q2 bearer-end stranded close regression:** 0 stranded dawns
  panel-wide = GO; exactly 1 stranded dawn = QUIET (named seed);
  ≥2 stranded dawns or any streak >1 dawn past its ready ending =
  NO-GO.
- **Q3 growth-line honesty:** GO iff badLines=0 AND
  harvestMismatch=0 AND havenMismatch=0. Any nonzero = NO-GO, named
  seed/day.
- **Q4 descriptive/watches:** trios/quads, departures (incl. any
  zero-departure quiet village named — r372 shape), party fights,
  bows equipped, coalition reached10/stuck79, exile count,
  warn-heed, parting/double-goodbye count with the circled-back
  resume shape counted exactly, final scale/national reached-ever +
  oscillation, second links + seasoning, win-plan ignited x/8 AND
  launched (departures>0) x/8 with unignited/unlaunched seeds named
  AND min departures reported alongside AND thin-launch flag: any
  launched seed with departures ≤2 named as thin, standing-pin
  watch: count pinned-at-exactly-199 last-living deeds split into
  pinned-and-regional vs pinned-and-diverging, persistence across
  d70+d85 deed snapshots, each pinned seed named with final scale,
  **deed/final-scale divergence watch (r369 metric review item 7):
  any seed whose last-living deed scale and final scale disagree,
  named both ways**, court/national answers if emitted (if absent,
  say so), any table/seat/SITVERB surface that actually appears.
- **Q5 people check:** read ≥3 (aim 6–12) full transcripts for sense:
  NPC wants something, options engage/deflect, endings
  resolve/plant/owe; no fabricated shared history, filler loops,
  static menus. Panel-wide counts, all descriptive: double-goodbye,
  circled-back exact shape, finished-farewell (want-close then mood
  parting), fabricated settled claims (engine declares a thread
  settled the sitting never touched), smiling grief closer. Watches:
  outing-lure betrayal menu without sitting context, mismatched field
  answer (Wanda-class), warn-heed loop repetition (r369 Feliciana).
- **Q6 census + reachable/fun/winnable** in plain words.

Metric review required in run note. Telemetry: deepening.json
baseline at hidden_files/telemetry-baselines/deepening.json, metrics
`w3fights,engaged.w3,fightsTotal,fightsByWave.3`. Any LOUD line
adjudicated in-run before any baseline roll; roll only if quiet,
dated backup first (deepening.json.20261218-pre-r373.bak).

No game change unless a senseless/dead-end blank is found fixable
in-worktree with a proof test (old code fails, new code passes,
staged like the encounter — average gear/party at that content).
Balance is not tuned off one fresh band. The people
closing-machinery family (double-goodbye / circled-back /
finished-farewell / fabricated settled) is an open Steve-call —
document, do not unilaterally fix.
