# Journey deepening r346 — prereg (frozen before pilot)

Run `oversight-playtest-loop-20261212T0045Z`, Lane A leg 2 deepening
(days 40–80; driver horizon carried verbatim from r342, DAYCAP 100).
Rotation read **2** → coordinator writes 2→3 at closeout. Base master
`578106ea5` (establishment r345 evidence). Infra note (coordinator):
VM restart killed the first worktree register, partial removed; second
register OK, worktree `journey-deepening` clean at base. Canon read:
docs/CANON.md manifest (MONSTER-WAVES/CONVERSATIONS relevant; no system
touched unless a blank forces it, canon first then). Repo AGENTS.md
head read. r342 prereg + run note read fully.

Seeds **FRESH 192101–192108**, probe seed 192109 (RUN_PROBE=0, so the
probe does not run). Freshness check before assignment (full scope):
`git grep -l '19210[1-9]' -- 'evidence/**/*.md' 'scripts/*.js'` zero
hits (exit 1); hidden_files `*.md` grep for `19210[1-9]` zero hits
(exit 1); probe 192109 covered by the same pattern. No rejection
needed (191101–191116 used by r345/unlocksit, verified not assumed —
candidate moved to 192xxx). Pilot 192101–192103 first; expand to
192104–192108 only if the pilot is clean (exit 0, seed JSON +
transcripts written, no crash/softlock). Policy: competent. Driver and
analyzer are r342 clones verbatim except run tag, default seeds/probe
seed, and analyzer filename regexes (diff-verified: 4 driver lines, 6
analyzer lines; node --check clean both). EVIDIR env points at
hidden_files/evidence/2026-12-12 (the driver's designed override; its
hardcoded default still names 2026-12-05). No game env levers set;
defaults as shipped. Fresh-band descriptive read, not a paired A/B.

Regime since r342 (184251–184258; wave-5 faced GO exactly 2/8,
unlocked 4/8, banked2 4/8, wave-4 37 fights/12 kills, wave-5 kills 0
both faced solo, national 0/8, wins 0/8, survival 8/8, global 3/8,
circled-back 1/127, 0 fabricated settled claims, trios 0, 184253
win-plan ignited-never-launched, standing resting at exactly 199 on
3/8): shipped defaults changed materially — talkflip-b
COMPETENT_TALK+RAISER_SEAT default-ON (sim-bot), bondflip-b BONDVOICE2
default-ON, raisevoice default-ON. Lane B endgame r344 ordinary band
reached national 5/8, full seat 1/8. Establishment r345 people FAIL
(double-goodbye, settled claim). Question: on a fresh ordinary band
under shipped defaults, does deepening now move toward national/win
(convergence, unshaped), does wave-5 faced/unlocked hold, and do the
people bars hold?

## Questions / frozen bars (carried from r342)

- **Q1 PRIMARY — wave-5 FACED:** GO iff ≥2/8 seeds fight ≥1 wave-5
  fight in-window. 1/8 = QUIET. 0/8 = NO-GO on facing. Report unlock
  count + unlock days, wave-4 fights/kills, banked2 as leading
  indicator, scholar/player deaths, survival; wave-5 kills secondary
  (incl. party size at the door, per r342 metric review — descriptive
  watch, faced bar unmoved). Also report final scale incl. national
  count and any win/seat surface — ordinary unshaped convergence
  numbers, named as such; convergence headline leads the run note.
- **Q1b holder-death moot-close (descriptive):** report
  mootedCloses/strandedDays counts; wild UNTESTED is not a failure.
- **Q2 bearer-end stranded close regression:** 0 stranded dawns
  panel-wide = GO; any stranded run open >1 dawn past its ready ending
  = NO-GO.
- **Q3 growth-line honesty:** 0 bad lines = GO.
- **Q4 descriptive/watches:** trios/quads, departures, party fights,
  bows equipped, coalition reached10/stuck79, exile count, warn-heed,
  parting/double-goodbye count with the circled-back resume shape
  counted exactly, final scale/national, second links, **win-plan
  ignited x/8 AND launched (departures>0) x/8 with
  unignited/unlaunched seeds named AND min departures reported
  alongside**, **standing-pin watch: count seeds ending within 5
  points under a rung / resting at exactly 199**, court/national
  answers if emitted (if absent, say so), any table/seat/SITVERB
  surface that actually appears. **Explicit new watch (descriptive,
  no new bar): second-link / national surface under the talkflip
  defaults** — second-link counts/seasoning and any national-surface
  movement reported plainly, not scored against an invented bar.
- **Q5 people check:** read ≥3 full transcripts for sense: NPC wants
  something, options engage/deflect, endings resolve/plant/owe; no
  fabricated shared history, filler loops, static menus. Panel-wide
  counts, all descriptive: double-goodbye, circled-back shape,
  finished-farewell (want-close then mood parting), fabricated settled
  claims (engine declares a thread settled the sitting never touched),
  smiling grief closer. Watches: outing-lure betrayal menu without
  sitting context, mismatched field answer (Wanda-class).
- **Q6 census + reachable/fun/winnable** in plain words.

Metric review required in run note. Telemetry: deepening.json
baseline, metrics `w3fights,engaged.w3,fightsTotal,fightsByWave.3`.
Any LOUD line adjudicated in-run before any baseline roll; roll only
if quiet with no unexplained LOUD, with a dated backup copy first.

No game change unless a senseless/dead-end blank is found fixable
in-worktree with a proof test (old code fails, new code passes,
staged like the encounter — average gear/party at that content).
Balance is not tuned off one fresh band.
