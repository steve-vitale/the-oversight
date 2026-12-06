# Journey deepening r336 — prereg (frozen before pilot)

Run `oversight-playtest-loop-20261206T0443Z` (scheduled Sat 2026-12-05
22:45 CST), Lane A leg 2 deepening (days 40–80; driver horizon carried
verbatim from r331, DAYCAP 100). Rotation read **2** → coordinator
writes 2→3 at closeout. Base master `c2f581c7d` (arenafall-b over
doorbeat-a, fullseat-a, seqfix-b, establishment r335, trustremind-a
opt-in flip, landing r334, doorreact-a, succession r333, doorvoice-a,
scale r332, trustvoice-a, deepening r331). Pre-flight (coordinator):
no pre-existing Lane A lock; lock created 2026-12-06T04:43:49Z; main
tree clean; disk 54%; `git pull` already up to date; reap SKIPPED
(registry lock held by another reaper, consecutive skips 1); worktree
register took ~7 min under registry contention then succeeded,
heartbeat at registration and between steps thereafter. Canon read:
docs/CANON.md manifest (MONSTER-WAVES/CONVERSATIONS relevant; no system
touched unless a blank forces it, canon first then). Worktree
`journey-deepening` registered by coordinator; worker works only there.

Seeds **FRESH 111251–111258**, probe seed 111259 (RUN_PROBE=0, so the
probe does not run). Freshness check before assignment:
`git grep -l '11125[1-9]' -- 'evidence/**/*.md' 'scripts/*.js'` zero
hits; hidden_files `*.md` grep zero hits; probe 111259 zero hits. No
rejection needed (r335 used 111151–111158, r331 used 111051–111058).
Pilot 111251–111253 first; expand to 111254–111258 only if the pilot
is clean (exit 0, seed JSON + transcripts written, no crash/softlock).
Policy: competent. Driver and analyzer are r331 clones verbatim except
run tag, default seeds/probe seed, and analyzer filename regexes
(diff-verified: 4 driver lines, 6 analyzer lines; utf-8 byte sizes
identical to r331 sources). EVIDIR env points at
hidden_files/evidence/2026-12-06 (the driver's designed override; its
hardcoded default still names 2026-12-05). No game env levers set;
defaults as shipped. Fresh-band descriptive read, not a paired A/B.

Regime since r331 (111051–111058; wave-5 unlock 3/8, faced 1/8 QUIET,
banked2 3/8, wave-4 25 fights/13 kills, global held 1/8, survival
8/8, player deaths 19, trios 0, win-plan ignited 8/8 AND launched 8/8
but min departures 1, standing pinned at 199 on 4/8, double-goodbye
0/103): arenafall-b contest no-advance guard default-ON, doorbeat /
doorreact / doorvoice sitter-voice default-ON, trustvoice formation
line default-ON, trustremind flipped to opt-in (pilot NO-GO), seqfix
rowSeq per-seed reset default-ON, fullseat census (instrument),
r333 NV party-menu fix, r334 landing + r335 establishment people-bar
FAILs on the finished-farewell / fabricated settled-claim /
double-goodbye families in other legs. No deepening-leg lever flipped.
Question: does the deepening leg face wave 5 on a fresh band under
shipped defaults, does ignition come with real launch depth, does the
standing-199 pin recur, and do villagers still read as people (the
three conversation families counted here descriptively; double-goodbye
expected 0)?

## Questions / frozen bars (carried from r331 + its metric review)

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
  parting/double-goodbye count (expect 0 both-lines transcripts),
  final scale/national, second links, **win-plan ignited x/8 AND
  launched (departures>0) x/8 with unignited/unlaunched seeds named
  AND min departures reported alongside** (r331 metric-review adoption
  a), **standing-pin watch: count seeds ending within 5 points under a
  rung** (r331 metric-review adoption b; r331 saw 4/8 pinned at 199),
  court/national answers if emitted (if absent, say so), any
  table/seat/SITVERB surface that actually appears.
- **Q5 people check:** read ≥3 full transcripts for sense: NPC wants
  something, options engage/deflect, endings resolve/plant/owe; no
  fabricated shared history, filler loops, static menus. Watches:
  outing-lure betrayal menu without sitting context, mismatched field
  answer (Wanda-class), 0 smiling grief closer, 0 fabricated
  settled-confession, finished-farewell (want-close then mood parting)
  count, fabricated settled claims (engine declares a thread settled
  the sitting never touched) count, double-goodbye count — all three
  families counted descriptively panel-wide (r334/r335 failed people
  bars on them in other legs; Steve-call open on finished-farewell).
- **Q6 census + reachable/fun/winnable** in plain words.

Metric review required in run note. Telemetry: deepening.json
baseline, metrics `w3fights,engaged.w3,fightsTotal,fightsByWave.3`.
Any LOUD line adjudicated in-run before any baseline roll; roll only
if quiet with no unexplained LOUD (r331 rolled after quiet band; this
band starts from that rolled baseline), with a dated backup copy
first.

No game change unless a senseless/dead-end blank is found fixable
in-worktree with a proof test (old code fails, new code passes,
staged like the encounter). Balance is not tuned off one fresh band.
