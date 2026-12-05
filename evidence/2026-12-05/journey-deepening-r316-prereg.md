# Journey deepening r316 — prereg (frozen before pilot)

Run `journey-deepening-20261205T1145Z-r316`, Lane A leg 2 deepening
(days 40–80; driver horizon carried verbatim from r312, DAYCAP 100).
Rotation read **2** → write 2→3 at closeout. Base master `6f8196c66`
(sim-gearvoice-b evidence over SITVERB default-ON, court-silence voice,
social-life dialogue fixes, scale closer arbitration, and establishment
r315). Pre-flight: no pre-existing Lane A lock; lock created
2026-12-05T12:01:12Z; main tree clean on a completed status; disk 45%;
`git pull --ff-only` already up to date; reap completed and left only
other owners' dirty trees untouched (8/16 active). Worktree
`journey-deepening` registered by this run (registry run_id
`2026-12-05T12:01:58+00:00`), heartbeat verified at registration and on
a 600-second loop.

Seeds **FRESH 110151–110158**, probe seed 110159 (RUN_PROBE=0, so the
probe does not run). Freshness check before assignment: exact/range
search for `110151–110159` over all 2,092 `*prereg*.md` files under the
repo `evidence/` tree and the goal `hidden_files/evidence/` tree, plus
all journey/sim notes and all evidence Markdown in both trees, plus
forbidden/contaminated-band mentions — **zero hits in every scope**.
Pilot 110151–110153 first; expand to 110154–110158 only if the pilot is
clean (exit 0, seed JSON + transcripts written, no crash/softlock).
Policy: competent. Driver and analyzer are r312 clones verbatim except
run tag, default seeds/probe seed, and analyzer filename regexes
(diff-verified: 4 driver lines, 6 analyzer lines). No env levers set;
defaults as shipped. This is a fresh-band descriptive read, not a paired
A/B and not a re-score of r312.

Regime since r312 (109951–109958; wave-5 faced 0/8 NO-GO, unlock 1/8 on
d98, survival 8/8, regional 8/8, national 0/8, scholar deaths 28,
double-goodbye 0/116): COURT_ANSWER and COUNTER_ANSWER remain default
ON; SITVERB is now default ON; court-silence voice is default ON;
gear social-life voice is default ON; social dialogue received the
per-reasonKey reframe, dry-stay pre-check, trail-talk carry, and recap
fixes. The question is whether the deepening leg now reaches/faces more
of its late content under the shipped defaults, and whether villagers
still read as people while doing it.

## Questions / frozen bars (carried from r312 unless noted)

- **Q1 PRIMARY — wave-5 FACED:** GO iff ≥2/8 seeds fight ≥1 wave-5
  fight in-window. 1/8 = QUIET. 0/8 = NO-GO on facing. Report unlock
  count + unlock days, wave-4 fights/kills, banked2, scholar/player
  deaths, survival; wave-5 kills are secondary (reported, not a bar).
- **Q1b holder-death moot-close:** any wild mooted close with
  strandedDays 0 = GO; no wild shape = UNTESTED; a holder-death strand
  staying open = NO-GO. Because r312's metric review owed a staged
  probe rather than another wild wait, also re-run the existing staged
  proof `scripts/test-journey-deepening-r299-holderdeath-20261128.js`;
  its result is reported separately and does not convert a wild
  UNTESTED into a wild GO.
- **Q2 bearer-end stranded close regression:** 0 stranded dawns
  panel-wide = GO; any stranded run open >1 dawn past its ready ending
  = NO-GO.
- **Q3 growth-line honesty:** 0 bad lines = GO.
- **Q4 descriptive/watches:** trios/quads, departures, party fights,
  bows equipped, coalition reached10/stuck79, exile count + batching,
  warn-heed engaged-unnamed, parting/noClose-with-closing-line (the
  double-goodbye watch retired after r312's 0/116; still report any
  double-goodbye seen in transcripts read), final scale/national,
  second links, court/national answers if the per-seed JSON emits them
  (regionalLog `ev:"national"` shape/how; if absent, say so — do not
  invent), and any table/seat/SITVERB or gear-voice surface that
  actually appears in the corpus.
- **Q5 people check:** read ≥3 full transcripts for sense, not counts:
  the NPC wants something, options engage or deflect it, endings
  resolve/plant/owe; no fabricated shared history, filler loops, or
  static menus. Specifically watch r312's two nits — talk-opener vs
  betrayal-menu mismatch, and engaged listening whose want stays
  unestablished.
- **Q6 census + reachable/fun/winnable** in plain words.

Metric review is required in the run note. Telemetry: deepening.json
baseline, metrics `w3fights,engaged.w3,fightsTotal,fightsByWave.3`.
Any LOUD line is adjudicated in-run before any baseline roll. Per
r312's frozen condition (first court-answer band quiet; roll after a
second quiet band), roll the baseline only if this second band is also
quiet with no unexplained LOUD line; otherwise leave it and say why.

No game change unless a senseless/dead-end blank is found that is
fixable in-worktree with a proof test demonstrating the observable
effect (old code fails, new code passes). Balance is not tuned off one
fresh band.
