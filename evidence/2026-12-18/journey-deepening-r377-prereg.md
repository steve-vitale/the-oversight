# Journey deepening r377 — prereg (frozen before pilot)

Lane A leg 2 deepening (days 40–80; driver horizon carried verbatim
from r373/r369, DAYCAP 100). Base `1a85d94c8` (master HEAD at
registration; journey-deepening worktree registered to
oversight-playtest-loop). Note: a VM restart killed the first
registration attempt; the incomplete tree was removed and
re-registered cleanly at `1a85d94c8`. Canon read: docs/CANON.md
manifest (MONSTER-WAVES/CONVERSATIONS relevant; no system touched
unless a blank forces it, canon first then). r373 prereg + run note
read fully.

Seeds **FRESH 278101–278108**, probe seed 278109 (RUN_PROBE=0, so
the probe does not run). Freshness re-verified by worker before
assignment: word-boundary `git grep -l -w -E "27810[1-9]"` over
`evidence/**/*.md` + `scripts/*.js` returned zero files (exit 1),
matching coordinator check. Pilot 278101–278103 first; expand to
278104–278108 only if the pilot is clean (exit 0, seed JSON +
transcripts written, no crash/softlock). Policy: competent. Driver
is an r373 clone verbatim except run tag, default seeds/probe seed
(diff-verified 4 lines; node --check clean). Analyzer is an r373
clone except run-tag regexes (diff-verified 6 lines; node --check
clean). EVIDIR env points at hidden_files/evidence/2026-12-18 (the
driver's designed override). env -i, no game env levers set;
defaults as shipped. Fresh-band descriptive read, not a paired A/B.

Regime since r373 (273101–273108; national reached-ever 5/8 down
from r369 7/8, final global 4/8, survival 7/8 — 273102 lost d68
scatter-hunger, same day/cause as r369 loss — wins 0/8, wave-5
faced 3/8 GO but kills 6→1, trios 4 first, thin launch 273105
departures=1, people FAIL double-goodbye 10/121 circled-back 6
finished-farewell 10 settled-goodbye 14, telemetry LOUD w3fights
15→27 adjudicated stale r192 baseline + variance, baseline NOT
rolled, re-seed proposed for this run): **capflip landed —
CAPSPEND+CAPRESERVE+CAPDAMP flipped to shipped default ON
(0d9d535ae, [needs-eyes]); this is the FIRST deepening under
capflip defaults.** Also landing r375 naming-ghost fix [needs-eyes],
establishment r376 (arrivals 0 supply fails again, people PASS 3/3,
trio gap 30th, quiet village 277103), askwarm/courtprice/
opinionrejudge/charterready all opt-in NO-GO, no other flips. Ship
52f381560 went live Dec 18 evening. Question: on a fresh ordinary
band under capflip defaults, does deepening hold r373's wave-5
facing and recover any wave-5 killing, does national reach recover
toward r369's 7/8 or stay at 5/8, does a village starve again, do
trios/departures hold, does Q2 stay clean, does the growth-line
stay honest (Q3), and do the people bars move?

## Questions / frozen bars (r373 carried, r373 metric-review adoptions)

- **Q1 PRIMARY — wave-5 FACED:** GO iff ≥2/8 seeds fight ≥1 wave-5
  fight in-window. 1/8 = QUIET. 0/8 = NO-GO on facing. Report
  wave-5 kills alongside faced (r373 metric review item 1: kills
  fell 6→1 while facing held; **if kills ≤1 again this band,
  propose a faced-and-killed companion bar for the NEXT run — this
  run's bar does not change**). Also report unlock count + unlock
  days, wave-4 fights/kills, banked2 as leading indicator,
  scholar/player deaths, survival (survival rides alongside
  reached-ever); party size at the door, encountered-vs-fought cls
  split descriptive. Also report national reached-ever + final
  scale + oscillation + national-choice answers emitted, and any
  win/seat surface — ordinary unshaped convergence numbers, named
  as such; convergence headline leads the run note.
- **Q1b holder-death moot-close (descriptive):** report
  mootedCloses/strandedDays counts; wild UNTESTED is not a failure.
- **Q2 bearer-end stranded close regression:** 0 stranded dawns
  panel-wide = GO; exactly 1 stranded dawn = QUIET (named seed);
  ≥2 stranded dawns or any streak >1 dawn past its ready ending =
  NO-GO. **If no favor-end sittings arise, a 0 is labelled
  GO-without-opportunity, not fresh proof** (r373 metric review
  item 2).
- **Q3 growth-line honesty:** GO iff badLines=0 AND
  harvestMismatch=0 AND havenMismatch=0. Any nonzero = NO-GO, named
  seed/day.
- **Q4 descriptive/watches:** trios/quads, departures (incl. any
  zero-departure quiet village named), party fights, bows equipped,
  coalition reached10/stuck79, exile count, warn-heed,
  parting/double-goodbye count with the circled-back resume shape
  counted exactly, final scale/national reached-ever + oscillation,
  second links + seasoning, win-plan ignited x/8 AND launched
  (departures>0) x/8 with unignited/unlaunched seeds named AND min
  departures reported alongside AND thin-launch flag: any launched
  seed with departures ≤2 named as thin, standing-pin watch: count
  pinned-at-exactly-199 last-living deeds split into
  pinned-and-regional vs pinned-and-diverging, persistence across
  d70+d85 deed snapshots, each pinned seed named with final scale,
  deed/final-scale divergence watch: any seed whose last-living deed
  scale and final scale disagree, named both ways, court/national
  answers if emitted (if absent, say so), any table/seat/SITVERB
  surface that actually appears.
- **Q5 people check:** read ≥3 (aim 6–12) full transcripts for sense:
  NPC wants something, options engage/deflect, endings
  resolve/plant/owe; no fabricated shared history, filler loops,
  static menus. Panel-wide counts, same method as r373, all
  descriptive: double-goodbye, circled-back exact shape,
  finished-farewell (want-close then mood parting), fabricated
  settled claims (engine declares a thread settled the sitting
  never touched), smiling grief closer. Watches: outing-lure
  betrayal menu without sitting context, mismatched field answer
  (Wanda-class), warn-heed loop repetition.
- **Q6 census + reachable/fun/winnable** in plain words.

Metric review required in run note.

## Telemetry plan (frozen)

Run telemetry-check vs the existing deepening.json baseline at
hidden_files/telemetry-baselines/deepening.json, metrics
`w3fights,engaged.w3,fightsTotal,fightsByWave.3`, current =
this band's per-seed JSONs. Report the check verdict (quiet or
LOUD, with numbers) BEFORE rolling, and adjudicate any LOUD
in-run (explained vs real bug). Then execute r373's re-seed
proposal **regardless of quiet/LOUD** (coordinator call, frozen
here): the baseline is the r192 Nov 14 panel with three bands of
documented drift (w3fights 21→17→27 across r363/r369/r373 vs
baseline 15), so it no longer describes current pacing. Dated
backup first: deepening.json.20261218-pre-r377.bak in
hidden_files/telemetry-baselines/, verified byte-identical to the
pre-roll baseline; then --update-baseline from this band, with the
staleness named in the run note. If adjudication finds a real bug
behind a LOUD line, do not roll over it — report instead.

No game change unless a senseless/dead-end blank is found fixable
in-worktree with a proof test (old code fails, new code passes,
staged like the encounter — average gear/party at that content).
Balance is not tuned off one fresh band. The people
closing-machinery family (double-goodbye / circled-back /
finished-farewell / fabricated settled) is an open Steve-call —
document, do not unilaterally fix.
