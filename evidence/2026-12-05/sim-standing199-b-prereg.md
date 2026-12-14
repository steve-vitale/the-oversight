# sim-standing199-b — PREREG (frozen before instruments or any judged sim)

**Arm:** sim-standing199-b · **Loop B run:**
fleshout-loop-b-20261205T0130Z, axis winnability-chain ·
**Branch/worktree:** `sim-standing199-b`
(`~/workspace/worktrees/sim-realarmor2-b`, registry slug
sim-realarmor2-b) · **Base at freeze:** `3fceb0f69` (master, arm 1
sim-holderlaunch-b merged). **Type:** re-judge + census. NO new
lever, NO default flip. Two questions, one paired corpus:
(1) HOLDERLAUNCH+GEARACCESS re-judged under the corrected
guardrail arm 1's metric review proposed, on a FRESH band;
(2) STANDING-199 pin census both legs (tracker blank #3).

Arm 1 (evidence/2026-12-05/sim-holderlaunch-b.md + prereg, read
fully): NO-GO on the metric-broken all-deaths guardrail only
(+10.52/100d, bar +2.0 — the array counts monster deaths, so
doubling expedition kills inflates its own guardrail); all three
primaries passed (any-tier seeds 6→8, kills 6→13 on 3 kill-seeds,
idle stranded 8→3); vp deaths +0.32/100d. Genuine cost signal:
villages lost 6/16→10/16, communityLost regression_watch,
median survival 150→139d. This arm prices that cost honestly on
fresh seeds. It does NOT re-score arm 1 (§14).

Canon: docs/CANON.md read first; docs/MEASUREMENT.md §§9–12,
14–15; standing gate read in src/js/standing.js (below). No canon
doc covers launch-party selection preference (arm 1 prereg §0);
no new canon invented here — census + re-judge only.

## §0. Code read — what 199 is (verify, don't assume)

`villageStandingTotal()` (standing.js): raw = war+diplomacy+plenty;
capped = war+diplomacy+min(plenty,100); t4=100, t5=200. Holds:
plenty-cap (raw≥200, capped<200, peak<5 → bound 199);
defer4 (raw≥100, wave-4 readiness unready, peak<4 → bound 99);
defer5 (capped≥200, wave-5 readiness unready, peak<5 → bound
199). Gated = min(raw, tightest bound), floored at peak threshold
(peak 5 → floor 200, so a peak-5 village can never read 199).
So gated=199 has exactly three possible causes, mutually
exclusive by construction: **defer5** (capped≥200, readiness
short), **cap** (raw≥200, capped<200), **raw199** (raw exactly
199, no hold binding). Wave-5 readiness demand
(`readyDemand[5]`): armored 4 @P≥15, armed 6, tricks 3,
**veterans 2** (living roster, wave-4+ kill in waveKillLog,
scholar counts). Known suspect from tracker history: veterans
(two living wave-4 killers rarely coexist — standaccum2-b:
living2Days 0/16). This census verifies per pin-day which
sub-gate(s) bind; it does not assume veterans.
Voice surfaces that exist in code: System hold beat
(`_standingHoldBeat`, defer5: "The fifth draft stays in the
wings…", initial + 7-day reminders, names short bars via
`_readinessBarLine`); plenty-cap beat (one-time, "not bought
with bread alone"); villager shortfall voice
(`_standingShortfallVoice`, ONLY when veterans≥2 held AND armed
short — silent for a veterans bind); holder-launch voice
(win-plan.js, arm 1). Census records which of these actually
fire during pin spells — is 199 voiced or silent/robotic?

## §1. Design (frozen)

- **Band:** 114201–114216 (16 seeds × 150d death-aware,
  reachability horizon §10, same as arm 1). **Freshness verified
  2026-12-05 by this worker:** every seed in band grepped
  (`grep -w -E` alternation of all 16) over ALL
  `evidence/*/sim-*-prereg.md` (1,222 files) — no hits; over
  hidden_files `*.md` incl. convergence-tracker.md +
  sim-findings.md (forbidden lists) — no hits. (114001–114016
  checked first, rejected: 114008 named in ship-loop logs as a
  timestamp — named anywhere = used.) Arm 1 band 113801–113816
  forbidden, not used. No shift.
- **Policy:** competent verbatim. **Substrate both legs pinned:**
  `VETREENGAGE=1 PARTYSIZE4=1 FLEEREPAIR2=1 FIGHTALLY2=1
  SENSEEXPED=1 SPEARGATE=1 BOWOPEN=1 PARTYSTART=1 TIERSTRIKE=1`;
  REALARMOR/carriers/guards unset (driver loud-stops, inherited).
- **Before:** GEARACCESS+HOLDERLAUNCH unset (master defaults).
  **After:** `GEARACCESS=1 HOLDERLAUNCH=1`. Flags pinned +
  recorded in corpus both legs (inherited fields).
- **No pilot gate** (preregged choice): arm 1 already served as
  the pilot for this mechanism (fires 260, primaries moved);
  the open question is cost replication, which needs the full
  16-seed confirm scale (§9 stage 2). Both legs run full band
  regardless of intermediate numbers; judged once on 16.
- **Instruments:** copy-extend arm 1 driver/analyzer/panel
  builder (`scripts/standing199-field-driver-b.js`,
  `scripts/analyze-standing199-b.js`,
  `scripts/build-standing199-b-panels.js`,
  `scripts/test-standing199-b.js`). Inherited recorders
  unchanged. Additions, pure reads, no RNG, no game-state
  writes: (a) daily pin snapshot `pinDaily` — raw/war/diplomacy/
  plenty/capped/peak, gated replica computed from pure reads
  (villageStanding + standingPlentyCappedTotal +
  waveUnlockReady + _standingPeakWave; villageStandingTotal
  itself is NOT called by the recorder — it fires beats/ratchet),
  rd5 bars+short+demand, rd4 short, living veteran ids+names,
  roster alive; (b) `pinSays` voice capture (hold/cap/shortfall/
  holder-launch lines via the existing say wrap — sysSay routes
  through say); (c) analyzer: corrected guardrails, pin census,
  champion launch counts. Selftests kept + extended, green
  before judged sims.
- **Proof:** `scripts/test-standing199-b.js` — pin-classification
  fixtures (staged village at pin with known sub-gate states,
  encounter-realistic gear/party: geared scholar + party, never
  fresh un-geared solo) covering defer5-veterans, defer5-armor/
  armed/tricks, cap, raw199, released (gated≥200), unclassified
  impossible-by-construction check; analyzer selftest; proof
  passes post-corpus. Arm 1 proof re-run 29/29.

## §2. Definitions (frozen)

Arm 1 definitions verbatim for primaries (any-tier row/seeds,
kills, kill seeds, B-HOLDER-IDLE stranded, holder-launch fires,
vp deaths/100d, lead deaths). **Pin day** = snapshot day with
gated replica exactly 199. **Pin seed** = ≥1 pin day. **Pin
kind** per §0 (defer5 / cap / raw199 / unclassified).
**Binding sub-gates** on a defer5 pin day = rd5.short
(armor/weapons/tricks/veterans). **Pin spell** = maximal run of
consecutive pin days (snapshot cadence). **Release** = first
non-pin snapshot after a spell: `released-up` (gated≥200),
`fell-back` (gated<199, village alive), `village-lost`,
`horizon-end` (spell open at last snapshot). Release cause =
sub-gate/raw/capped deltas between last pin day and release
day. **Distance to wave-5 unlock** at pin = per-bar deficits
(demand−have, floored 0) + capped−200 + raw−200.
**Villages lost** = endReason village-lost/village-dead/
pop-zero (analyzer definition). **Champion launches** =
expFights lead+ally appearances per vid; holder-launch voice
lines per named holder from pinSays.

## §3. Bars (frozen BEFORE sims; judged on 16)

Primaries = arm 1 primaries replicated, exact bars:
- **P-SPREAD:** any-tier seeds after ≥ before + 2.
- **P-KILLS:** kills after ≥ before AND kill seeds after ≥ 2.
- **P-IDLE:** idle stranded after ≤ before − 2.

Corrected guardrails (arm 1 metric review proposal, frozen here):
- **G-VP:** vp deaths/100d delta ≤ +2.0.
- **G-VILLAGES:** villages lost after ≤ before + 2. (THE cost
  question. Arm 1 saw +4; allowance +2 is half that — if the
  collapse cost replicates at arm-1 size, this FAILS and the
  verdict is NO-GO with champion-restraint as named next lever.
  No wider allowance: +4/16 villages for +7 kills is not a
  price this arm will bless by construction.)
- **G-COMMUNITY:** panel (§15) communityLost 16/16 pairs,
  status ≠ regression_signal, ≠ not_observed. No panel →
  PENDING-PANEL, never ENABLE-GO.
- **G-LEAD:** lead deaths after ≤ before + 1.
- **All-deaths/100d: diagnostic ONLY, explicitly NOT a
  guardrail** (counts monster deaths; arm 1 metric review).
  Reported both legs, never judged.

- **W0 validity:** arm 1 W0 verbatim (0 instrument errors;
  tierstrike/partystart/allyFromStart; flags match leg) PLUS
  pinDaily present on all 32 files with ≥95% snapshot-day
  coverage of sim days per leg.
- **INSUFFICIENT:** holder fires <3 OR deposit fires <3 after
  leg → INSUFFICIENT-DATA, not NO-GO.
- **ENABLE-GO** only if P-SPREAD+P-KILLS+P-IDLE+G-VP+
  G-VILLAGES+G-COMMUNITY+G-LEAD+W0 all pass. ENABLE-GO means
  the pair is eligible for a default-flip decision by the
  coordinator/Steve — this worker flips nothing. Else NO-GO
  with kill taxonomy (§14a) + named next lever.

Census bars (independent of ENABLE verdict):
- **DIAG-GO:** unclassified pin-days = 0 both legs AND every
  pin spell's ending classified (release/fell-back/lost/
  horizon) AND pin-kind + binding sub-gate reported for 100%
  of pin-days. If zero pin-days on both legs →
  DIAG-INCONCLUSIVE (phenomenon absent on band), not GO.
  Any unclassified pin-day → DIAG-NO-GO (instrument broken).

## §4. Reporting (frozen)

Both legs: primaries + guardrails exact, all-deaths diagnostic,
wall (national/table/wins, wave4/5, median survival, villages
lost, standing distribution incl. pin incidence), pin census
(pin seeds/days/spells per leg, kind split, binding sub-gate
shares on defer5 pin-days, raw vs gated at pin, deficits,
releases + causes, distance to unlock), voice sense-read
(pinSays by class; do villagers/System say why the village is
stuck, or is 199 silent?; holder-launch lines read as people?),
champion over-use shape (who launches repeatedly, who dies),
village assessment (who thrived/died why), telemetry vs
scale-wall baseline as-is (recorder-refusal expected, baseline
never rolled), metric review (§14), convergence line. Evidence
`sim-standing199-b.md` + `standing199-b-*` corpora/analyses/
panel under evidence/2026-12-05/, holderlaunch layout. Findings
appends to hidden_files/sim-findings.md for out-of-arm items
only. No push/bump/merge/flip by worker.
