# Journey landing r352 — prereg (Lane A, leg 0)

Run: oversight-playtest-loop-20261212T0745Z. Scheduled Sat
2026-12-12 01:45 CST. Leg 0 landing, horizon DAYS=28 (days
1–14 judged, horizon d28). Base master `2c82fa60e`. Worktree
`journey-landing` (branch journey-landing), registered by
coordinator; coordinator owns lock, rotation, merge, release.
Worker owns prereg/instruments/panel/people check/census/
telemetry/gate/run note/commits in the worktree.

Incident (coordinator record): first registration attempt was
killed by a VM/service restart mid-checkout (~07:47Z, uptime
1 min; unregistered partial tree, empty index, no registry
entry). Coordinator removed that tree+branch and re-registered
cleanly at `2c82fa60e` (sibling sim-guardform-b had landed on
master meanwhile, no src change). Main tree clean, disk 54%,
reap showed 10/16 active with held dirty trees (not ours).
Registry flock contended at handoff (coordinator heartbeat
timed out 110s at 08:05Z; last heartbeat 07:51:19Z). Worker
heartbeat attempt timed out 100s, then a detached heartbeat
loop (setsid, pid 10769, log in hidden_files evidence
2026-12-12/landing-r352-heartbeat.log) succeeded 08:10:59Z
and re-heartbeats every ~7 min; it is killed before finish.

Canon read: repo AGENTS.md, docs/CANON.md,
docs/CONVERSATIONS.md, docs/MEASUREMENT.md §§9–12,14–15,
evidence/2026-12-12/journey-landing-r348-prereg.md + r348.md
(template; last landing, seeds 202101–202110), r348 driver +
analyzers. No new canon invented.

Context, plainly: Steve (Dec 8/9) said the work does not
sound like it is converging. This landing band must not claim
convergence; the ordinary national/full-seat picture is
unchanged by this leg (scale r351: national 5/8, full priced
0/8, full sat 0/8, lesser wins 7/8).

## Seed band
**212101–212110**, fresh. Coordinator verified whole-token rg
over evidence+scripts = 0 hits (r351 prereg also checked
21210x fresh). Worker re-verified before play: `rg -P
'(?<![0-9.])21210[1-9](?![0-9.])|(?<![0-9.])212110(?![0-9.])'`
over evidence+scripts (*.md/*.js/*.sh/*.txt) returned no
files. (A naive `rg -w` matches decimal floats like
212102.86… in panel JSON — not seed tokens; the lookaround
form excludes those.) If the band is taken before play, move
to the next fresh band and disclose here before playing —
not needed as of freeze.

## Why this run / what r348 left open (seeds 202101–202110)
- Q1 NOT GO on the scholar-death stay-green watch: resolved
  scholar deaths 4 > ≤2 panel-total (mantle latency ≤2 held,
  unresolved 0). Alive 10/10, System d8 10/10, deaths 7,
  nobody starved, M-PR1 0, M-PR2 0, R66 HUNGRY (scholar
  slide), unexplained roster departures ×2 on three seeds.
- Q2 commit-offer revised denominator PASS 0/10 = 0.0%
  (old denominator 6.3% alongside). r348 metric review: keep
  both denominators one more band, then retire the old.
  **This is that band.**
- Q3 confessions supply 0/117 — NO-OPPORTUNITY, bars
  untested (series 3→7→0→2→3→0). r348 metric review: if
  supply is 0 again, the opener-supply mechanism, not the
  answer surface, is the blank.
- Q4 NV literal bars PASS 0/6, unstressed; interpreter
  auto-translate 1/6 (renderForeign presence-bridging,
  design-surface watch, not unilaterally changed).
- Q5 double-goodbye FAIL 1/15, fourth consecutive band,
  finished-farewell Steve-call. Smiling-on-grief 0.
  Winddown-commit buried answers 0.
- Q6: grief mourning 5/7 deaths; ambush-line insertion
  regressed 4/119 → 17/117; closing over-claim 50/117; away
  remedy exercised 0/4; party invites 10 spoken, 2 accepts;
  stale "Day one" 1; fabricated settled 2 clear + settled-
  plea resume quote (Dmitri, r345 surface) + UI-text quote
  leak (Ava); grant/prize voice 0; hunt practice 20 reps.

## Questions (frozen before corpus; bars NOT loosened)
1. Q1 GO re-check on a fresh band: alive, System contact
   ≤d10, contests fire/close, M-PR1 terminated-open 0,
   M-PR2 nulls 0, stay-green watches incl. **resolved
   scholar deaths ≤2 PANEL-TOTAL binding as carried** (r348
   breached 4>2; per-seed max reported descriptive only —
   the panel-total vs per-seed clarification is still
   Steve's; do not adopt the friendlier reading).
2. Q2 COMMIT-OFFER revised denominator **≤15% binding**
   (r348 PASS 0/10), old denominator reported alongside.
   r348 metric review said keep both one more band then
   retire the old; this is that band.
3. Q3 CONFESSIONS: **menu-derailed 0, outcome-derailed 0
   binding**; supply 0 = NO-OPPORTUNITY, not GO (series
   3→7→0→2→3→0). If supply is 0 again this band, LOCATE the
   opener-supply mechanism in code (where confession openers
   are generated/gated, why none fired) and document with
   file/line evidence; fix only if a narrow located defect
   with red→green proof, else document as the named blank.
   Do not invent a new confession system.
4. Q4 NV bars: **fluent staged-beat English 0, English
   party menu in commNone 0, English betrayal menu in
   commNone/nonverbal 0**; interpreter auto-translate
   descriptive watch (r348 1/6, renderForeign presence-
   bridging — design-surface, do not unilaterally change).
5. Q5 CLOSERS: **unambiguous double-goodbye 0** (FAIL 4
   consecutive bands, finished-farewell Steve-call —
   measure/adjudicate, do NOT redesign), **smiling/warm
   closer on live/owed grief 0**, **winddown-commit buried
   answers 0**.
6. Q6 carried watches, descriptive: ambush-line insertion
   (r348 regressed 4/119→17/117 — if still ≥~10%, locate
   the mechanism in code/transcripts and document; fix only
   a narrow located defect), closing over-claim (50/117),
   away-guard remedy exercised (0/4), grief mourning
   scenes/deaths, party invite supply/accepts, stale "Day
   one", fabricated settled claims incl. settled-plea resume
   quote (Dmitri r348) and UI-text quote leak (Ava r348),
   unexplained roster departures, R66 hungry, hunt practice,
   grant/prize voice.

## Pre-registered metrics (binding, MEASUREMENT.md §14)
- M-PR1 (primary): TERMINATED contests left open in the
  ledger (open entry + participant death joined). Bar 0.
- M-PR2: contest-death autopsies, context LEDGER, non-null
  contestOutcome, scoped participant deaths OR ended
  contests. Bar 0 nulls.
- Stay-green watches (carried): System contact <= d10; 0
  starvation deaths; villages alive at d28 unless killed by
  contest/monster (death-aware, +10d tail max); resolved
  scholar deaths <= 2 PANEL-TOTAL; mantle latency <= 2; 0
  pocket fights; zero-DMG refused-turns 0; commit-offer
  residual ≤15% under the REVISED denominator (Q2); HEED-V
  0; plenty-voice present; confession menu-derail 0;
  confession outcome-derail 0; unambiguous double-goodbye 0;
  NV fluent staged-beat speech 0; NV English party menu 0;
  NV English betrayal-case menu 0; smiling closer on live
  grief 0; betrayal-case seizure 0; winddown-commit buried
  answers 0.

## Seeds / policies
- Pilot: seeds 212101–212103 (3 seeds), DAYS=28, competent
  verbatim. Full panel (212104–212110; panel 212101–212110)
  only if pilot plays (System contact, no FATAL, villages
  alive). FAVOR_ACCEPT default ON, WALK_ACCEPT off,
  SECRET_PROBE default ON. No env levers beyond
  DAYS/SEEDS/OUTDIR.
- No src/js change planned except a contingent narrow fix:
  mechanism located, proof test `scripts/test-*.js`
  red→green staged with average encounter gear/party where
  relevant (Steve 2026-11-13), [needs-eyes] in the commit
  message if feel/UI/combat/dialogue. Win prices and deed
  gates untouched. Double-goodbye finished-farewell and
  interpreter presence-bridging are Steve-calls: adjudicate,
  don't fix.

## People check
Read full transcripts for at least two seeds in full
(sense-testing law), plus all confession / NV / closer /
grief / away / party sittings: NPC wants something, options
engage or deflect it, endings resolve/plant/owe. No
fabricated shared history, no filler loops, no static menus.
Best/worst scene cited. Census in plain words.

## Verdicts
Reachable / fun / winnable for landing, plain words. No
convergence claim from this leg.

## Metric review (filled after the run)
- (to fill)

## Tooling
Driver: scripts/journey-landing-r352-20261212.js (r348
verbatim except header, default seeds 212101–212110, OUTDIR
landing-r352-after; favor-state logging retained;
diff-verified: header + seeds + OUTDIR only). Analyzers:
evidence/2026-12-12/journey-landing-r352-analyzers.sh (15
standing, r348 script, header only). Corpus:
hidden_files/evidence/2026-12-12/landing-r352-after/
(mirrors r348 corpus location; r348 corpus itself lives
there, 137 files, not committed — prereg/run note/driver/
analyzers committed, corpus + logs + peoplecheck in
hidden_files). Telemetry: `node scripts/telemetry-check.js
--baseline ~/workspace/goals/the-scattering-roguelite-
survival-game/hidden_files/telemetry-baselines/
landing-split.json --current '<per-seed glob>' --metrics
systemDay,villagerDeaths,monsterKills,folTelemetry.fires,
starvAutopsies`; investigate any LOUD before rolling; do
not roll if LOUD unexplained (r348: quiet, not rolled).
Gate: if src/js changed, relevant suites + proof; if no src
change, proof/instrument tests with gate scope named
exactly (r348 full quick gate: 1560s, 12 pre-existing/load
failures). Jest: --cacheDirectory=/tmp/jest-cache-playtest,
never concurrent jest.
