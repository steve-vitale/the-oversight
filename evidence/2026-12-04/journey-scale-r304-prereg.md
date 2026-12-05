# journey-scale r304 — PRE-REGISTER (lane A, leg 3 SCALE, playtest leg — no lever)

**Run id:** `playtest-20261204T2245Z` (lock run_id). Scheduled Fri
2026-12-04 16:45 CST; coordinator started 22:43Z.
**Rotation read 3 → leg 3 SCALE** (days 80–140). Rotation 3→0 at closeout
with read-back.
**Base:** local master `456119acb` (sim-realarmor2-b evidence tip).
**Pre-flight:** main tree clean (0 dirty), disk 48%, `git pull` already up
to date, no lock existed (created 22:47:04Z), reap ran (10/16 active,
9 dead dirty trees LOUD-held, never touched). Registration of
`journey-scale` took ~16 min under sibling load (load avg 16; checkout
progressing, not stuck); tree verified at base, clean, heartbeat loop
setsid 600s.
**Gating freeze stands** — no threshold/bar/price/gate change. Perception
law stands. Combat-play gate: no toughness/gear/ability tuning; muster +
march are POLICY (competent player driving existing verbs). TEST WITH
ENCOUNTER GEAR: policy fights with party/gear the player has by the leg.

## Standing context

- **r300 scale (today, band 106355–106362):** QUIET — national 1/8
  (trade road), table offered 8/8, full seat 0/8, wave-4 88 fights /
  17 kills, wave-5 faced 1/8, stall 1/8 (67d, not-ready), survival 4/8.
  Collapse 4, formation-few 2, formation-late 1. Trios 0 (12th run).
  Phoenix seven-burn collapse documented as Steve-call. Grief-opener
  derailment fixed (invite held for continuer) [needs-eyes].
- **r303 deepening (today, band 109851–109858):** wave-5 unlocked 4/8
  (d77–96) but 0 wave-5 fights in d100 window; survival 8/8. The facing
  problem moved downstream of unlock; scale leg (d140 horizon) owns it.
- **Base delta vs r300's base `51665215a` (src/js):** TIERSTRIKE enabled
  BY DEFAULT (`a174fe2a3`, opt-out TIERSTRIKE=0; enable-GO kills 1→7,
  median ×3.13 on its band); r300 grief fix; r301 winddown favor guard;
  pairconfirm2 HELD (no landing); REALARMOR env-gated OFF (NO-GO);
  raisereprobe diagnostic only. **Descriptive question inside Q1: first
  scale band with TIERSTRIKE default-on — do wave-4 kills / wave-5 faced
  / national / survival move vs r300 (17 kills, faced 1/8, national 1/8,
  survival 4/8)? Descriptive only — fresh band, not a paired A/B; no
  lever verdict. Second descriptive: does the d140 horizon convert
  r303's late unlocks into faced wave-5 fights?**

## Seeds

FRESH band **106373–106380**, probe 106381 reserved, not run. Freshness:
`git grep -w` over `evidence/**/*.md` + `docs/**/*.md` + `scripts/*.js`
= 0 hits for all nine seeds (searched 2026-12-04, this run); range grep
over goal hidden_files evidence md = 0. Rejected band 106364–106372:
106365 is named in `evidence/2026-11-19/sim-launchfunnel-b-prereg.md`
and `evidence/2026-11-20/sim-reseedexpiry-b-prereg.md` forbidden lists —
a named band is a used band. Policy: r244–r251 control verbatim
(`scalecourt-traderoad-r113-linkraise-sit` + muster ON + march ON,
`MUSTER_HOLD=sitting`, `STAGE_CAPSTONE=off`, ANSWERMAIL off, Sortie
INERT), DAYCAP 140, death-aware stop, seeds ascending in one process.
Pilot 106373–106375 first; pilot gates as r300 (driver clean, census
rows, residual 0, teleOnly 0, trustset/natgate/vetbar rows, musterHold
reads `sitting`) else STOP = INCOMPLETE. Full 8-seed panel runs even if
pilot is quiet (taxonomy needs 8; disclosed §9 deviation, as r300).

## Pre-registered questions (carried verbatim from r300 unless noted)

- **Q1 PLAYTEST (binding):** national /8, table offered (lesser priced)
  /8, full seat /8, wave-4 kills, wave-5 faced (seeds fightsByWave['5']>0;
  wave-5 field-kill count descriptive), standing-199 stall
  (phantomDays5, per-day split), survival to 140d. **Interesting iff
  ≥3/8 national, OR new blocker class outside {COLLAPSE, FORMATION-FEW,
  FORMATION-LATE, NATIONAL, TRUST-LOW, SNAP, RUNG, RUNG-HORIZON}, OR
  UNKNOWN, OR fixable defect in the table-approach path. Else QUIET.**
- **Q2 taxonomy + descriptive:** per-seed blocker class; wave-5
  faced/killed + party sizes; win-plan departure sizes (trios?);
  stand-down band-wide; departname bar 0; link-count (second link day +
  road); departure totals vs r300 (128).
- **Q3 guards (fail the run):** spoken-raise, vetbar 0 disagreements,
  trap-line/betrayal-sibling/nod-loop 0, lived-days mean within ±25% of
  123, lesser priced ≥4/8. Wave-4 fight slide watch: r300 = 88 (>60);
  if this band <60 with no early collapses, next run asks whether
  spawn/engagement changed.
- **Q4 people check:** read full transcripts (convo d90/110/130) + NV
  sittings + all raise talks; judge sense. Watches: orphaned invite
  lines (r300 1/7), grief-opener recurrence (r300 fix — mourning sitting
  derailed by pending invite is a recurrence), double goodbye (r303
  routine), closing-line/scene mismatch (r303 August), NV nod flat spot,
  holdspeak, favor-end, holder-death moot-close.
- **Q5 census:** w4 fights/kills, banked veterans, w5
  unlocked/faced/killed, tribute states, survival, gun totals,
  contest-end telemetry.
- **Q6 dialogue watch (carried flat spots).**

## Fix scope

Driver/analyzer/proof cloned from r300 (r300→r304, seeds +18; 0 leftover
refs; node --check clean; header history corrected). Proof test BEFORE
panel. **One blank:** fill exactly one blank found, with proof test
(red on old, green on new), or document precisely why not. No other
src/js change. No lever, no tuning.

## Metric review (carried)

Interesting-bar ≥3/8 vs priors 2/8, 2/8, 1/8, 1/8: one flip is noise.
Lived-days control 123. phantomDays5 judged per-day split only.
Orphaned invites counted as lines per raise talk. Departname bar 0.
Position-dependence: ascending seeds, one process, same policy.
Telemetry: r300 had 1 LOUD (maxGameDay sum artifact); baseline NOT
rolled there — same check here, investigate before any roll.
