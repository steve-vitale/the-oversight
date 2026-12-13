# Journey deepening r369 — prereg (frozen before pilot)

Lane A leg 2 deepening (days 40–80; driver horizon carried verbatim
from r363, DAYCAP 100). Base `01a9a38eb` (master HEAD at registration;
journey-deepening worktree registered to oversight-playtest-loop,
run_id journey-deepening-20261213T0045Z; first registration attempt
killed by my own 300s timeout mid-checkout — partial tree removed,
branch was at master, no work lost — second succeeded ~14.6 min;
heartbeat loop r369 running). Canon read: docs/CANON.md manifest
(MONSTER-WAVES/CONVERSATIONS relevant; no system touched unless a
blank forces it, canon first then). r363 prereg + run note read fully.

Seeds **FRESH 254101–254108**, probe seed 254109 (RUN_PROBE=0, so the
probe does not run). Freshness checked before assignment:
word-boundary `git grep -l -w -E "25410[1-9]"` over
`evidence/**/*.md` + `scripts/*.js` zero files (25510x/25610x/25710x
also zero, unused). Pilot 254101–254103 first; expand to
254104–254108 only if the pilot is clean (exit 0, seed JSON +
transcripts written, no crash/softlock). Policy: competent. Driver
is an r363 clone verbatim except run tag, default seeds/probe seed
(diff-verified 4 lines; node --check clean). Analyzer is an r363
clone except run-tag regexes (diff-verified 6 lines; node --check
clean). EVIDIR env points at hidden_files/evidence/2026-12-12 (the
driver's designed override). No game env levers set; defaults as
shipped. Fresh-band descriptive read, not a paired A/B.

Regime since r363 (247101–247108; national reached 7/8, final global
7/8 + regional 1/8, wins 0/8, wave-5 faced+killed GO 4/8 with 6
kills, unlocked 5/8, banked2 5/8, wave-4 38 fights/17 kills,
survival 8/8, trios 0, coalition reached10 2 / stuck79 3, standing
pinned exactly 199 on 4/8 deeds (3 diverging, 1 regional — the only
non-national village), win-plan ignited 8/8 launched 8/8 min
departures 1, people FAIL double-goodbye 3/118 circled-back 5
finished-farewell 6 settled-goodbye 4, Q2 stranded GO 0, Q3 frozen
bar GO but havenMismatch=1): establishment r367 Q1 GO at bar, people
PASS 2/3, trio gap 28th; succession r368 NV speak_back English leak
fixed (unmediated comm=none reactions in their tongue/gesture);
capreserve + signflip arms NO-GO killed-at-pilot, stayed opt-in (no
shipped-default change). Question: on a fresh ordinary band, does
deepening hold r363's wave-5 facing/kill movement and national
reach, does Q2 stay clean, does the growth-line stay honest under
the widened bar (Q3), and do the people bars move?

## Questions / frozen bars (r363 carried, two metric-review adoptions)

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
- **Q3 growth-line honesty (widened per r363 metric review item 4):**
  GO iff badLines=0 AND harvestMismatch=0 AND havenMismatch=0.
  Any nonzero = NO-GO, named seed/day. The analyzer tag already
  counts havenMismatch, so tag and bar now agree.
- **Q4 descriptive/watches:** trios/quads, departures, party fights,
  bows equipped, coalition reached10/stuck79, exile count, warn-heed,
  parting/double-goodbye count with the circled-back resume shape
  counted exactly, final scale/national reached-ever + oscillation,
  second links + seasoning, win-plan ignited x/8 AND launched
  (departures>0) x/8 with unignited/unlaunched seeds named AND min
  departures reported alongside AND **thin-launch flag: any launched
  seed with departures ≤2 named as thin (r363 metric review item
  6)**, **standing-pin watch: count pinned-at-exactly-199
  last-living deeds split into pinned-and-regional vs
  pinned-and-diverging (deed scale or final scale beyond regional),
  persistence across d70+d85 deed snapshots, each pinned seed named
  with final scale**, court/national answers if emitted (if absent,
  say so), any table/seat/SITVERB surface that actually appears.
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
dated backup first (deepening.json.20261212-pre-r369.bak).

No game change unless a senseless/dead-end blank is found fixable
in-worktree with a proof test (old code fails, new code passes,
staged like the encounter — average gear/party at that content).
Balance is not tuned off one fresh band. The people
closing-machinery family (double-goodbye / circled-back /
finished-farewell / fabricated settled) is an open Steve-call —
document, do not unilaterally fix.
