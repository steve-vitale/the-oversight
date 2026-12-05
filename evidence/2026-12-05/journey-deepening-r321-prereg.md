# Journey deepening r321 — prereg (frozen before pilot)

Run `journey-deepening-20261205T1645Z-r321`, Lane A leg 2 deepening
(days 40–80; driver horizon carried verbatim from r316, DAYCAP 100).
Rotation read **2** → write 2→3 at closeout. Base master `14c04230b`
(establishment r320 over crisis r318 engage-square fix, landing r319,
scale r317, deepening r316 same-want coherence fix). Pre-flight: no
pre-existing Lane A lock; lock created 2026-12-05T17:20:48Z; main tree
clean on a completed status; disk 47%; `git pull --ff-only` already up
to date; reap completed, other owners' dirty trees untouched (9/16
active). Canon read: docs/CANON.md manifest, docs/MONSTER-WAVES.md,
docs/CONVERSATIONS.md (head). INFRA: a VM restart (~17:35Z, uptime
2 min at 17:37Z) killed the first worktree registration mid-checkout
before its registry write; the partial tree (branch == master, no
work) was unlocked, removed, branch deleted, and registration re-run.
Worktree `journey-deepening` registered by this run; heartbeat at
registration and re-heartbeated <15 min for the whole run.

Seeds **FRESH 110451–110458**, probe seed 110459 (RUN_PROBE=0, so the
probe does not run). Freshness check before assignment: 110351–110358
REJECTED (named in r320 prereg as used in old scale prereg/scripts);
`git grep -l '11045[1-9]' -- 'evidence/**/*.md' 'scripts/*.js'` zero
hits; hidden_files `*.md` grep zero hits. Pilot 110451–110453 first;
expand to 110454–110458 only if the pilot is clean (exit 0, seed JSON +
transcripts written, no crash/softlock). Policy: competent. Driver and
analyzer are r316 clones verbatim except run tag, default seeds/probe
seed, and analyzer filename regexes (diff-verified). No env levers set;
defaults as shipped. Fresh-band descriptive read, not a paired A/B.

Regime since r316 (110151–110158; wave-5 unlock 0/8, faced 0/8 NO-GO,
banked2 0/8, national 2/8, global held 1/8, survival 8/8, scholar
deaths 22, trios 0, win-plan ignited 7/8, double-goodbye 1/119 fixed
same-run): crisis engage-square fix, landing r319, establishment r320
(no src change) landed; no deepening-leg lever flipped. Question:
does the deepening leg reach/face more late content on a fresh band
under shipped defaults, and do villagers still read as people?

## Questions / frozen bars (carried from r316 + its metric review)

- **Q1 PRIMARY — wave-5 FACED:** GO iff ≥2/8 seeds fight ≥1 wave-5
  fight in-window. 1/8 = QUIET. 0/8 = NO-GO on facing. Report unlock
  count + unlock days, wave-4 fights/kills, **banked2 as leading
  indicator** (r316 metric review §1), scholar/player deaths,
  survival; wave-5 kills secondary.
- **Q1b holder-death moot-close (descriptive, per r316 metric review
  §2):** report mootedCloses/strandedDays counts; wild UNTESTED is not
  a failure. Staged proof already green 35/35 at r316; re-run only if
  a wild shape occurs.
- **Q2 bearer-end stranded close regression:** 0 stranded dawns
  panel-wide = GO; any stranded run open >1 dawn past its ready ending
  = NO-GO.
- **Q3 growth-line honesty:** 0 bad lines = GO.
- **Q4 descriptive/watches:** trios/quads, departures, party fights,
  bows equipped, coalition reached10/stuck79, exile count, warn-heed,
  parting/double-goodbye count (r316 fix verification in the wild:
  expect 0), final scale/national, second links, **win-plan ignition
  x/8 with unignited seeds named** (r316 metric review §4),
  court/national answers if emitted (if absent, say so), any
  table/seat/SITVERB surface that actually appears.
- **Q5 people check:** read ≥3 full transcripts for sense: NPC wants
  something, options engage/deflect, endings resolve/plant/owe; no
  fabricated shared history, filler loops, static menus. Watch r316
  nits: outing-lure betrayal menu without sitting context, repeated
  NV question, resume quote mismatching the thread (Annie-class).
- **Q6 census + reachable/fun/winnable** in plain words.

Metric review required in run note. Telemetry: deepening.json
baseline, metrics `w3fights,engaged.w3,fightsTotal,fightsByWave.3`.
Any LOUD line adjudicated in-run before any baseline roll; roll only
if quiet with no unexplained LOUD (r316 rolled after second quiet
band; this band starts from that rolled baseline).

No game change unless a senseless/dead-end blank is found fixable
in-worktree with a proof test (old code fails, new code passes).
Balance is not tuned off one fresh band.
