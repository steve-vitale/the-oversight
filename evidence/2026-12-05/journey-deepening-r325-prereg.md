# Journey deepening r325 — prereg (frozen before pilot)

Run `playtest-a-20261205T2043Z` (scheduled Sat 2026-12-05 14:45 CST),
Lane A leg 2 deepening (days 40–80; driver horizon carried verbatim
from r321, DAYCAP 100). Rotation read **2** → write 2→3 at closeout.
Base master `7752f472a` (stayseverity-b over establishment r324,
succession r322 adoption, broadcastgrant-b, landing r323, deepening
r321). Pre-flight: no pre-existing Lane A lock; lock created
2026-12-05T20:43:29Z; main tree clean on a completed status; disk 45%;
`git pull --ff-only` already up to date; reap completed, other owners'
dirty trees untouched (8/16 active; LOUD uncommitted trees belong to
flesh-out lanes, left alone). Canon read: docs/CANON.md manifest
(MONSTER-WAVES/CONVERSATIONS carried from r321 read same day).
Worktree `journey-deepening` registered by this run (~5 min checkout),
heartbeat at registration + 600s loop thereafter.

Seeds **FRESH 110751–110758**, probe seed 110759 (RUN_PROBE=0, so the
probe does not run). Freshness check before assignment: 110651–110658
REJECTED (named in r324 prereg); `git grep -l '11075[1-9]' --
'evidence/**/*.md' 'scripts/*.js'` zero hits; hidden_files `*.md` grep
zero hits. Pilot 110751–110753 first; expand to 110754–110758 only if
the pilot is clean (exit 0, seed JSON + transcripts written, no
crash/softlock). Policy: competent. Driver and analyzer are r321 clones
verbatim except run tag, default seeds/probe seed, and analyzer
filename regexes (diff-verified: 4 driver lines, 6 analyzer lines). No
env levers set; defaults as shipped. Fresh-band descriptive read, not a
paired A/B.

Regime since r321 (110451–110458; wave-5 unlock 1/8, faced 0/8 NO-GO,
banked2 1/8, global held 2/8, survival 7/8, player deaths 33, trios 0,
win-plan ignited 8/8 with one ignition-without-launch, NV
double-gesture 6/103 fixed same-run): NV double-gesture fix (r321),
NV beast-speech fix (r323), grief want-close gate (succession r322),
owed-grief smiling closer + pure-farewell want-close fix (r324),
severity-calibrated narrow-stay voice default ON inside narrow
(stayseverity-b), broadcast/arena grant voice widened
(broadcastgrant-b). No deepening-leg lever flipped. Question: does the
deepening leg face wave 5 on a fresh band under shipped defaults, does
ignition come with launch, and do villagers still read as people
(double-goodbye family now expected 0 in the wild)?

## Questions / frozen bars (carried from r321 + its metric review)

- **Q1 PRIMARY — wave-5 FACED:** GO iff ≥2/8 seeds fight ≥1 wave-5
  fight in-window. 1/8 = QUIET. 0/8 = NO-GO on facing. Report unlock
  count + unlock days, wave-4 fights/kills, banked2 as leading
  indicator, scholar/player deaths, survival; wave-5 kills secondary.
- **Q1b holder-death moot-close (descriptive):** report
  mootedCloses/strandedDays counts; wild UNTESTED is not a failure.
  Staged proof green 35/35 at r316; re-run only if a wild shape occurs.
- **Q2 bearer-end stranded close regression:** 0 stranded dawns
  panel-wide = GO; any stranded run open >1 dawn past its ready ending
  = NO-GO.
- **Q3 growth-line honesty:** 0 bad lines = GO.
- **Q4 descriptive/watches:** trios/quads, departures, party fights,
  bows equipped, coalition reached10/stuck79, exile count, warn-heed,
  parting/double-goodbye count (r321 NV fix verification in the wild:
  expect 0 both-lines transcripts), final scale/national, second
  links, **win-plan ignited x/8 AND launched (departures>0) x/8 with
  unignited/unlaunched seeds named** (r321 metric review §4),
  court/national answers if emitted (if absent, say so), any
  table/seat/SITVERB surface that actually appears.
- **Q5 people check:** read ≥3 full transcripts for sense: NPC wants
  something, options engage/deflect, endings resolve/plant/owe; no
  fabricated shared history, filler loops, static menus. Watch r321
  nits: outing-lure betrayal menu without sitting context, mismatched
  field answer (Wanda-class), repay framing dead-promise (Lena-class);
  r324 people bars as watches: 0 smiling grief closer, 0 fabricated
  settled-confession.
- **Q6 census + reachable/fun/winnable** in plain words.

Metric review required in run note. Telemetry: deepening.json
baseline, metrics `w3fights,engaged.w3,fightsTotal,fightsByWave.3`.
Any LOUD line adjudicated in-run before any baseline roll; roll only
if quiet with no unexplained LOUD (r321 rolled after quiet band; this
band starts from that rolled baseline).

No game change unless a senseless/dead-end blank is found fixable
in-worktree with a proof test (old code fails, new code passes).
Balance is not tuned off one fresh band.
