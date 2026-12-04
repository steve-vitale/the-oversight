# journey-scale r300 — PRE-REGISTER (lane A, leg 3 SCALE, playtest leg — no lever)

**Run id:** `playtest-20261204T1843Z` (lock run_id). Scheduled Fri
2026-12-04 12:45 CST; coordinator started 18:43Z. First lane-A run after
the token outage (loops quiet since Nov 28).
**Rotation read 3 → leg 3 SCALE** (days 80–140). Rotation 3→0 at closeout
with read-back.
**Base:** local master `51665215a` (journey-deepening r299 tip).
**Pre-flight:** main tree clean (0 dirty), disk 50%, `git pull` already up
to date, no lock existed (created 18:43:59Z), reap ran (12/16 active, 9
dead dirty trees from Nov 23 still LOUD-held, never touched).
**Registration:** `journey-scale` registered 18:45:42Z — BUT the branch
already existed at stale divergent tip `10b7b712d` (sim-bundledefer-a
evidence, Nov 28, based on r294 tip, missing TIERSTRIKE/PARTYSTART/r299).
Master already carries a later bundledefer landing (separate
competent-sit-nobundle policy), so the tip is superseded, not lost:
preserved as branch `journey-scale-held-bundledefer`, clean tree reset to
master `51665215a` before any play. Recorded LOUDLY: register reusing a
stale same-slug branch is how a panel silently plays old code.
**Gating freeze stands** — no threshold/bar/price/gate change. Perception
law stands. Combat-play gate: no toughness/gear/ability tuning; muster +
march are POLICY (competent player driving existing verbs). TEST WITH
ENCOUNTER GEAR: policy fights with party/gear the player has by the leg.

## Standing context

- **r294 scale (Nov 28, band 106346–106353):** QUIET — national 1/8,
  lesser priced 8/8, full seat 0/8, wave-4 67 fights / 26 kills, wave-5
  faced 2/8, stall 2/8 seeds (50d), survival 5/8. Linkraise broke the
  one-link ceiling. Orphaned invite lines 7/23 (HOLD, same shape as
  r288 7/19) — judged test-hygiene/design, not an engine defect; no
  src/js change. Trios still 0.
- **Base delta vs r294's base `9b7393772` (src/js):** PARTYSTART lever +
  enabled by default (expedition party fights from round 1,
  PARTYSTART=0 opts out); TIERSTRIKE gear-tier lever (fieldFights.js;
  pilot kills 2→9, median dpr ×2.86, one-seed caveat); r299 holder-death
  moot-close + favor-end event sitting; r297 landing/social dialogue
  fixes; one version bump. **This run's descriptive question inside Q1:
  do PARTYSTART + TIERSTRIKE move wave-4 kills / wave-5 faced / national
  on a fresh scale band vs r294 (26 kills, faced 2/8, national 1/8)?
  Descriptive only — fresh band, not a paired A/B; no lever verdict.**
- Bundledefer diagnostic (held branch + master landing): day-1 feast
  buy-out causes the wave-3 stall; with it deferred, wins 8/8 on its
  band. The buy-out is still ON in this policy/game — watch whether
  villages stall at wave 3 / lesser-seat pricing here.

## Seeds

FRESH band **106355–106362**, probe 106363 reserved. Freshness: `git grep
-w` over evidence/docs/scripts .md+scripts found 0 seed-namings (JSON
calorie-value hits only, same disposition as r294). 106346–106354 spent/
reserved by r294. Policy: r244–r251 control verbatim
(`scalecourt-traderoad-r113-linkraise-sit` + muster ON + march ON,
`MUSTER_HOLD=sitting`, `STAGE_CAPSTONE=off`, ANSWERMAIL off, Sortie
INERT), DAYCAP 140, death-aware stop, seeds ascending in one process.
Pilot 106355–106357 first; pilot gates as r294 (driver clean, census
rows, residual 0, teleOnly 0, trustset/natgate/vetbar rows, musterHold
reads `sitting`) else STOP = INCOMPLETE. Full 8-seed panel runs even if
pilot is quiet (taxonomy needs 8; disclosed §9 deviation, as r294).

## Pre-registered questions (carried verbatim from r294 unless noted)

- **Q1 PLAYTEST (binding):** national /8, table offered (lesser priced)
  /8, full seat /8, wave-4 kills, wave-5 faced (seeds fightsByWave['5']>0;
  plus r294 metric-review proposal: field-kill count for wave-5 reported
  descriptively), standing-199 stall (phantomDays5, per-day split),
  survival to 140d. **Interesting iff ≥3/8 national, OR new blocker
  class outside {COLLAPSE, FORMATION-FEW, FORMATION-LATE, NATIONAL,
  TRUST-LOW, SNAP, RUNG, RUNG-HORIZON}, OR UNKNOWN, OR fixable defect in
  the table-approach path. Else QUIET.**
- **Q2 taxonomy + descriptive:** per-seed blocker class; wave-5
  faced/killed + party sizes; win-plan departure sizes (trios?);
  stand-down band-wide; departname bar 0; link-count (second link day +
  road); departure totals vs r294.
- **Q3 guards (fail the run):** spoken-raise, vetbar 0 disagreements,
  trap-line/betrayal-sibling/nod-loop 0, lived-days mean within ±25% of
  123, lesser priced ≥4/8. Wave-4 fight slide watch: r294 = 67 (>60);
  if this band <60 with no early collapses, next run asks whether
  spawn/engagement changed.
- **Q4 people check:** read full transcripts (convo d90/110/130) + NV
  sittings + all raise talks; judge sense. Watches: orphaned invite
  lines (r294 7/23), closing-line duplication, tell-me-more echo,
  departbeat true names, holdspeak variety, seatvoice honesty, mourning
  names the dead, favor-end sitting (r299 live), holder-death moot-close
  (r299 live — a dead holder's joint run urged as finishable is a
  recurrence).
- **Q5 census:** w4 fights/kills, banked veterans, w5
  unlocked/faced/killed, tribute states, survival, gun totals,
  contest-end telemetry.
- **Q6 dialogue watch (carried flat spots).**

## Fix scope

Driver/analyzer/proof cloned from r294 (sed r294→r300, seeds +9, dates;
0 leftover refs; node --check clean). Proof test BEFORE panel. **One
blank:** fill exactly one blank found, with proof test, or document
precisely why not. No other src/js change. No lever, no tuning.

## Metric review (carried)

Interesting-bar ≥3/8 vs priors 2/8, 2/8, 1/8: one flip is noise.
Lived-days control 123. phantomDays5 judged per-day split only.
Orphaned invites counted as lines per raise talk. Departname bar 0.
Position-dependence: ascending seeds, one process, same policy.
