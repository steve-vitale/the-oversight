# Journey deepening r354 — prereg (frozen before pilot)

Lane A leg 2 deepening (days 40–80; driver horizon carried verbatim
from r350, DAYCAP 100). Base `0f1046570` (master HEAD at registration;
journey-deepening worktree registered to oversight-playtest-loop).
Canon read: docs/CANON.md manifest (MONSTER-WAVES/CONVERSATIONS
relevant; no system touched unless a blank forces it, canon first
then). r350 prereg + run note read fully; r353 establishment and
social-life r353 notes checked for regime.

Seeds **FRESH 224101–224108**, probe seed 224109 (RUN_PROBE=0, so the
probe does not run). Freshness checked before assignment: word-boundary
`git grep -l -w -E "22410[1-9]"` over `evidence/**/*.md` +
`scripts/*.js` zero files. Pilot 224101–224103 first; expand to
224104–224108 only if the pilot is clean (exit 0, seed JSON +
transcripts written, no crash/softlock). Policy: competent. Driver is
an r350 clone verbatim except run tag, default seeds/probe seed
(diff-verified; node --check clean). Analyzer is an r350 clone except
run-tag regexes (diff-verified; node --check clean). EVIDIR env points
at hidden_files/evidence/2026-12-12 (the driver's designed override).
No game env levers set; defaults as shipped. Fresh-band descriptive
read, not a paired A/B.

Regime since r350 (210101–210108; national reached 4/8, final global
3/8 + regional 5/8, wins 0/8, wave-5 faced NO-GO 0/8, unlocked 1/8,
banked2 1/8, wave-4 28 fights/7 kills, survival 8/8, trios 0,
coalition stuck79 6/8, standing pinned at exactly 199 on 6/8 deeds
persistent d70+d85, win-plan ignited 8/8 launched 7/8, people FAIL
double-goodbye 6/117 circled-back 5 finished-farewell 6 fabricated
settled ≥2): ROLEFIT+ROLEVACANCY flipped default-ON in the competent
policy (sim-stackflip-b pooled GO + equivalence 8/8); social-life r353
fix rejects resume winddown-quotes in convoSnippetIsRealBeat
(34/181 resumes) — directly relevant to the circled-back family;
succession r349 mourning-pool fix; HOLDERBYPASS / FRAGILESWEEP /
FIRSTCONTACT / TRADEPRICE all stayed opt-in (pilot NO-GOs), so shipped
defaults otherwise unchanged. Question: on a fresh ordinary band under
shipped defaults, does deepening move toward national/win
(convergence, unshaped), does wave-5 faced/unlocked/banked2 recover
from r350's upstream choke, and do the people bars improve after the
resume winddown fix?

## Questions / frozen bars (carried from r350, metric-review adjustments frozen)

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
- **Q3 growth-line honesty:** 0 bad lines = GO.
- **Q4 descriptive/watches:** trios/quads, departures, party fights,
  bows equipped, coalition reached10/stuck79, exile count, warn-heed,
  parting/double-goodbye count with the circled-back resume shape
  counted exactly, final scale/national reached-ever + oscillation,
  second links + seasoning, **win-plan ignited x/8 AND launched
  (departures>0) x/8 with unignited/unlaunched seeds named AND min
  departures reported alongside**, **standing-pin watch: the pin claim
  is about the DEED SNAPSHOT standingTotal surface (r350 metric-review
  item 6) — count seeds resting at exactly 199 on the last-living deed
  AND persistence across d70+d85 deed snapshots, and name each pinned
  seed's final scale so deed-vs-scale divergence is visible; a pin on
  a global/national deed is reported as accounting divergence, not as
  a village stuck under a rung**, court/national answers if emitted
  (if absent, say so), any table/seat/SITVERB surface that actually
  appears.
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
adjudicated in-run before any baseline roll; roll only if quiet,
dated backup first (deepening.json.20261212-pre-r354.bak).

No game change unless a senseless/dead-end blank is found fixable
in-worktree with a proof test (old code fails, new code passes,
staged like the encounter — average gear/party at that content).
Balance is not tuned off one fresh band. The people
closing-machinery family (double-goodbye / circled-back /
finished-farewell / fabricated settled) is an open Steve-call —
document, do not unilaterally fix.
