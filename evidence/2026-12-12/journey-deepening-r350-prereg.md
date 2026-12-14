# Journey deepening r350 — prereg (frozen before pilot)

Lane A leg 2 deepening (days 40–80; driver horizon carried verbatim
from r346, DAYCAP 100). Base `c56ab36ff` (batch ship; journey-deepening
worktree registered to oversight-playtest-loop, heartbeat fresh).
Canon read: docs/CANON.md manifest (MONSTER-WAVES/CONVERSATIONS
relevant; no system touched unless a blank forces it, canon first
then). Repo AGENTS.md head read. r346 prereg + run note read fully.

Seeds **FRESH 210101–210108**, probe seed 210109 (RUN_PROBE=0, so the
probe does not run). Freshness checked by coordinator before
assignment: word-boundary grep `21010[1-9]` over evidence/**/*.md +
scripts/*.js zero hits (one float-substring false positive in r132
prereg, not a seed use); hidden_files *.md zero hits. Pilot
210101–210103 first; expand to 210104–210108 only if the pilot is
clean (exit 0, seed JSON + transcripts written, no crash/softlock).
Policy: competent. Driver is an r346 clone verbatim except run tag,
default seeds/probe seed (diff-verified: 4 driver lines; node --check
clean). Analyzer is an r346 clone except run-tag regexes plus the
r346 metric-review item 1 descriptive split: wave-5 cls
FACED-NOT-KILLED splits into ENCOUNTERED-NOT-FOUGHT (facedDistinct>0,
0 wave-5 fights) vs FOUGHT-NOT-KILLED (≥1 fight, 0 kills), with
facedNotKilled retained as their sum for comparability (diff-verified:
header, cls branch, counts, panel print, 5 regex lines; node --check
clean). Descriptive naming only; the frozen Q1 bar still judges on
w5fights ≥1. EVIDIR env points at
hidden_files/evidence/2026-12-12 (the driver's designed override; its
hardcoded default still names 2026-12-05). No game env levers set;
defaults as shipped. Fresh-band descriptive read, not a paired A/B.

Regime since r346 (192101–192108; national reached 4/8 with
national-choice answers emitted, final global 3/8 + regional 5/8,
wins 0/8, wave-5 faced QUIET 1/8 with party 9 and 0 kills, unlocked
3/8, banked2 3/8, wave-4 38 fights/13 kills, survival 7/8, trios 0,
coalition stuck79 5/8, standing pinned at exactly 199 on 1/8 across
all deed snapshots, win-plan ignited 8/8 launched 7/8, people FAIL:
double-goodbye 5/121, circled-back 2, finished-farewell 5, fabricated
settled ≥2): shipped defaults changed — acceptration flip default-ON
(TURNPICK+ENDFILLER+ACCEPTFLOOR+ACCEPTRATION), INITSTAMP default-ON,
crisis-voice build, social-life resume-mismatch fix; landing r348 and
establishment r349 people FAILs continue. Other sim levers opt-in
only. Question: on a fresh ordinary band under shipped defaults, does
deepening move toward national/win (convergence, unshaped), does
wave-5 faced/unlocked hold or improve, and do the people bars hold?

## Questions / frozen bars (carried from r346, metric-review adjustments frozen)

- **Q1 PRIMARY — wave-5 FACED:** GO iff ≥2/8 seeds fight ≥1 wave-5
  fight in-window. 1/8 = QUIET. 0/8 = NO-GO on facing. Report unlock
  count + unlock days, wave-4 fights/kills, banked2 as leading
  indicator, scholar/player deaths, survival; wave-5 kills secondary
  (incl. party size at the door — descriptive watch, faced bar
  unmoved). Also report national reached-ever + final scale +
  oscillation + national-choice answers emitted, and any win/seat
  surface — ordinary unshaped convergence numbers, named as such;
  convergence headline leads the run note.
- **Q1b holder-death moot-close (descriptive):** report
  mootedCloses/strandedDays counts; wild UNTESTED is not a failure.
- **Q2 bearer-end stranded close regression:** 0 stranded dawns
  panel-wide = GO; exactly 1 stranded dawn = QUIET (named seed);
  ≥2 stranded dawns or any streak >1 dawn past its ready ending =
  NO-GO. (r346 metric-review proposal, frozen here before the pilot;
  r346 itself landed on 1 dawn with no bar covering it.)
- **Q3 growth-line honesty:** 0 bad lines = GO.
- **Q4 descriptive/watches:** trios/quads, departures, party fights,
  bows equipped, coalition reached10/stuck79, exile count, warn-heed,
  parting/double-goodbye count with the circled-back resume shape
  counted exactly, final scale/national reached-ever + oscillation,
  second links + seasoning, **win-plan ignited x/8 AND launched
  (departures>0) x/8 with unignited/unlaunched seeds named AND min
  departures reported alongside**, **standing-pin watch: count seeds
  ending within 5 points under a rung / resting at exactly 199 AND
  persistence across deed snapshots**, court/national answers if
  emitted (if absent, say so), any table/seat/SITVERB surface that
  actually appears.
- **Q5 people check:** read ≥3 (aim 6–8) full transcripts for sense:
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
adjudicated in-run before any baseline roll; baseline roll is the
coordinator's (outside the worktree) — worker runs the check and
reports; roll only if quiet, dated backup first
(deepening.json.20261212-pre-r350.bak).

No game change unless a senseless/dead-end blank is found fixable
in-worktree with a proof test (old code fails, new code passes,
staged like the encounter — average gear/party at that content).
Balance is not tuned off one fresh band. The people
closing-machinery family (double-goodbye / circled-back /
finished-farewell / fabricated settled) is an open Steve-call —
document, do not unilaterally fix.
