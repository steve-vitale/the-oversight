# Journey deepening r342 — prereg (frozen before pilot)

Run `oversight-playtest-loop-20261211T2044Z` (scheduled Fri 2026-12-11
14:45 CST), Lane A leg 2 deepening (days 40–80; driver horizon carried
verbatim from r336, DAYCAP 100). Rotation read **2** → coordinator
writes 2→3 at closeout. Base master `6354baa0d` (linktalk-b evidence
over establishment r340, capdeliver-a opt-in, crisis r339 press fix,
landing r338, capvoice-a default-ON, deedparty-a opt-in,
showendvoice-b default-ON, secondlink-b census). Pre-flight
(coordinator): no pre-existing Lane A lock; lock created
2026-12-11T20:44:37Z; main tree clean; disk 49%; `git pull` already up
to date; reap removed none (9/16 active, dirty held trees LOUD, none
touched); first register timed out at 300s mid-checkout leaving a
partial tree + branch at master — partial removed, branch deleted, no
work lost; second register succeeded (~6.5 min under registry
contention), heartbeat landed at registration. Canon read:
docs/CANON.md manifest (MONSTER-WAVES/CONVERSATIONS relevant; no system
touched unless a blank forces it, canon first then). Worktree
`journey-deepening` registered by coordinator; worker works only there.
Run number r342: r341 is Lane B succession, in flight in
`journey2-succession` at prereg time.

Seeds **FRESH 184251–184258**, probe seed 184259 (RUN_PROBE=0, so the
probe does not run). Freshness check before assignment (full scope per
seed-band skill): `git grep -l '18425[1-9]' -- 'evidence/**/*.md'
'scripts/*.js'` zero hits; hidden_files `*.md` grep zero hits; probe
184259 covered by the same pattern, zero hits. No rejection needed
(r340 used 181151–181158, capdeliver 182101–182108, linktalk-b
183101–183116). Pilot 184251–184253 first; expand to 184254–184258
only if the pilot is clean (exit 0, seed JSON + transcripts written,
no crash/softlock). Policy: competent. Driver and analyzer are r336
clones verbatim except run tag, default seeds/probe seed, and analyzer
filename regexes (diff-verified: 4 driver lines, 6 analyzer lines;
node --check clean both). EVIDIR env points at
hidden_files/evidence/2026-12-11 (the driver's designed override; its
hardcoded default still names 2026-12-05). No game env levers set;
defaults as shipped. Fresh-band descriptive read, not a paired A/B.

Regime since r336 (111251–111258; wave-5 unlock 3/8, faced 1/8 QUIET,
banked2 3/8, wave-4 35 fights/9 kills, global 3/8, survival 7/8,
player deaths 21, trios 0, win-plan ignited 8/8 AND launched 8/8 min
departures 8, standing resting at exactly 199 on 3/8 global deeds,
double-goodbye 2/85 both circled-back shape, 0 fabricated settled
claims): loops paused Dec 6–11 (token outage), then Dec 11 landings —
capvoice floor-wait voice default-ON, showendvoice default-ON,
deedparty + capdeliver + linktalk treatment arms all opt-in (not set
here), crisis r339 press-after-flip menu fix, landing r338 /
establishment r340 evidence (people bars FAIL on settled-claims +
double-goodbye families in establishment). No deepening-leg lever
flipped default-on. Question: on a fresh ordinary band under shipped
defaults, does deepening face wave 5 (third straight QUIET or break),
do villages reach national / win at all in this horizon (convergence
headline, unshaped), does the circled-back second goodbye recur, and
do villagers still read as people?

## Questions / frozen bars (carried from r336 + its metric review)

- **Q1 PRIMARY — wave-5 FACED:** GO iff ≥2/8 seeds fight ≥1 wave-5
  fight in-window. 1/8 = QUIET. 0/8 = NO-GO on facing. Report unlock
  count + unlock days, wave-4 fights/kills, banked2 as leading
  indicator, scholar/player deaths, survival; wave-5 kills secondary.
  Also report final scale incl. national count and any win/seat
  surface — ordinary unshaped convergence numbers, named as such.
- **Q1b holder-death moot-close (descriptive):** report
  mootedCloses/strandedDays counts; wild UNTESTED is not a failure.
- **Q2 bearer-end stranded close regression:** 0 stranded dawns
  panel-wide = GO; any stranded run open >1 dawn past its ready ending
  = NO-GO.
- **Q3 growth-line honesty:** 0 bad lines = GO.
- **Q4 descriptive/watches:** trios/quads, departures, party fights,
  bows equipped, coalition reached10/stuck79, exile count, warn-heed,
  parting/double-goodbye count with the **circled-back resume shape
  counted exactly** (r336 metric-review adoption 3), final
  scale/national, second links, **win-plan ignited x/8 AND launched
  (departures>0) x/8 with unignited/unlaunched seeds named AND min
  departures reported alongside**, **standing-pin watch: count seeds
  ending within 5 points under a rung / resting at exactly 199**,
  court/national answers if emitted (if absent, say so), any
  table/seat/SITVERB surface that actually appears.
- **Q5 people check:** read ≥3 full transcripts for sense: NPC wants
  something, options engage/deflect, endings resolve/plant/owe; no
  fabricated shared history, filler loops, static menus. Watches:
  outing-lure betrayal menu without sitting context, mismatched field
  answer (Wanda-class), 0 smiling grief closer, 0 fabricated
  settled-confession, finished-farewell (want-close then mood parting)
  count, fabricated settled claims (engine declares a thread settled
  the sitting never touched) count, double-goodbye count — all counted
  descriptively panel-wide (r338/r340 failed people bars on these
  families in other legs; Steve-call open on finished-farewell).
- **Q6 census + reachable/fun/winnable** in plain words.

Metric review required in run note. Telemetry: deepening.json
baseline, metrics `w3fights,engaged.w3,fightsTotal,fightsByWave.3`.
Any LOUD line adjudicated in-run before any baseline roll; roll only
if quiet with no unexplained LOUD, with a dated backup copy first.

No game change unless a senseless/dead-end blank is found fixable
in-worktree with a proof test (old code fails, new code passes,
staged like the encounter). Balance is not tuned off one fresh band.
