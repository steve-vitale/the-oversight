# Journey deepening r359 — prereg (frozen before pilot)

Lane A leg 2 deepening (days 40–80; driver horizon carried verbatim
from r354, DAYCAP 100). Base `33d593b78` (master HEAD at registration;
journey-deepening worktree registered to oversight-playtest-loop,
run_id 2026-12-12T14:49:13+00:00; registration checkout took ~14 min
under load ~10, heartbeat loop r359 running). Canon read:
docs/CANON.md manifest (MONSTER-WAVES/CONVERSATIONS relevant; no
system touched unless a blank forces it, canon first then). r354
prereg + run note read fully.

Seeds **FRESH 238101–238108**, probe seed 238109 (RUN_PROBE=0, so the
probe does not run). Freshness checked before assignment:
word-boundary `git grep -l -w -E "23810[1-9]"` over
`evidence/**/*.md` + `scripts/*.js` zero files (23910x/24010x/24110x
also zero, unused); range-form grep `23810[0-9]|238101-238|238xxx`
over evidence md zero files. In-flight sibling bands avoided
(235109–235116, 237101–237108 seen in process list). Pilot
238101–238103 first; expand to 238104–238108 only if the pilot is
clean (exit 0, seed JSON + transcripts written, no crash/softlock).
Policy: competent. Driver is an r354 clone verbatim except run tag,
default seeds/probe seed (diff-verified 4 lines; node --check
clean). Analyzer is an r354 clone except run-tag regexes
(diff-verified 6 lines; node --check clean). EVIDIR env points at
hidden_files/evidence/2026-12-12 (the driver's designed override).
No game env levers set; defaults as shipped. Fresh-band descriptive
read, not a paired A/B.

Regime since r354 (224101–224108; national reached 6/8, final global
4/8 + regional 4/8, wins 0/8, wave-5 faced QUIET 1/8, unlocked 2/8,
banked2 2/8, wave-4 50 fights/10 kills, survival 7/8, trios 0,
coalition stuck79 7/8, standing pinned exactly 199 on 4/8 deeds
(2 diverging from final scale), win-plan ignited 8/8 launched 8/8,
people FAIL double-goodbye 3/101 circled-back 6 finished-farewell 7
settled-goodbye 4): **sim-stackflip-a flipped W5SEEK / MEETSUPPLY /
SIGNSCHOLAR / FIRSTCONTACT / HOLDERBYPASS / DEEDPARTY / ASKVOICE
defaults ON** (opt-out =0; pooled GO composite 1→8, full 0→3,
deed 1→5, faced capped 5→11, wall national 15 sat 16 wins 16
wave5 8 — that corpus is the stackflip instrument's, not this leg's
ordinary deepening read); sim-wave5gate-a census (single leg, stack
flags all 0): unlocked 11/16, veterans bind (366 defer days),
standing not short; TRADECOOL2 and ORGANICPOOL pilot NO-GOs stayed
opt-in; establishment r358 people bars PASS 3/3 second straight on
that leg. Question: on a fresh ordinary band under the new shipped
defaults, does deepening move toward national/win (convergence,
unshaped), does wave-5 faced/unlocked/banked2 recover from r354's
QUIET, and do the people bars move?

## Questions / frozen bars (carried from r354, metric-review adjustments frozen)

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
- **Q3 growth-line honesty (r354 metric-review item 4 frozen in):**
  GO iff badLines=0 AND harvestMismatch=0. Either nonzero = NO-GO,
  named seed/day. (Analyzer tag and frozen bar now agree.)
- **Q4 descriptive/watches:** trios/quads, departures, party fights,
  bows equipped, coalition reached10/stuck79, exile count, warn-heed,
  parting/double-goodbye count with the circled-back resume shape
  counted exactly, final scale/national reached-ever + oscillation,
  second links + seasoning, win-plan ignited x/8 AND launched
  (departures>0) x/8 with unignited/unlaunched seeds named AND min
  departures reported alongside, **standing-pin watch (r354 item 7
  frozen in): count pinned-at-exactly-199 last-living deeds split
  into pinned-and-regional vs pinned-and-diverging (deed scale or
  final scale beyond regional), persistence across d70+d85 deed
  snapshots, each pinned seed named with final scale**, court/
  national answers if emitted (if absent, say so), any table/seat/
  SITVERB surface that actually appears.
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
dated backup first (deepening.json.20261212-pre-r359.bak).

No game change unless a senseless/dead-end blank is found fixable
in-worktree with a proof test (old code fails, new code passes,
staged like the encounter — average gear/party at that content).
Balance is not tuned off one fresh band. The people
closing-machinery family (double-goodbye / circled-back /
finished-farewell / fabricated settled) is an open Steve-call —
document, do not unilaterally fix.
