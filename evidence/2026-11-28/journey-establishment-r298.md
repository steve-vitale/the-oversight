# Journey leg ESTABLISHMENT — r298 run note (2026-11-28, Lane A)

## Run
Run id `playtest-loop-a-20261128T1515Z` (scheduled Sat 2026-11-28 08:45 CST).
Leg 1 establishment, days 14–40 window, 42-day horizon. Rotation file read
**1 (establishment)**. **Base:** local master `27455d629` at registration
(r292 base `4ca86a1f6`; 83 commits drift, src/js +171/−52, 10 files — see
prereg confounds). Pre-flight: main tree CLEAN, disk 52%. `git pull` —
already up to date. Lock created 15:15:18Z before any work. Heartbeat
loop running (adaptive hbloop, pid 184788, 120s retry / 600s landed;
beats landed throughout). Registration took ~5.5 min; heartbeat_at
~15:21Z at registration.
Prereg: `hidden_files/evidence/2026-11-28/journey-establishment-r298-prereg.md`
(frozen before the pilot; seed-band freshness check recorded there).

## Panel
**FRESH band 109251–109258** (pilot 109251, then 109252–109258), same
competent policy + the frozen cancel-press rule, 42d horizon,
death-aware tail +10d. Driver clone verbatim r292 except run number /
output names / header comment / seed band; analyzer clone verbatim r292
except run number / file names / comparison strings + the Q4 mean
revision (pantry judged on the per-seed MEAN ±50% vs pooled mean
36,393, median reported second — per r292 metric review §1). Pilot
109251 finished in ~9s, no instrument errors; panel 7 seeds ran ~46s
total. Analyzer exit 0, 510 lines. Determinism: seed 109251 replayed
after the panel — **byte-identical** (JSON + convo).

Panel summary (per-seed): all 8 villages alive at d40 (aliveAt40 7–11);
waves 3–4; standing 0–170; deaths 37–63/seed (panel 356); pantryEnd
16,992–98,813 kcal; 0 jam-days; 0 broken-water dawns; 0 stranded runs;
0 arrivals; 6 exiles (two triples, both same-day open+resolve).

## Verdicts (frozen bars)

- **Q1 STRANDED-CLOSE, NINTH BAND: NO-OPPORTUNITY.** 0 stranded runs
  on the panel (0 stranded dawns, 0 urgent sits). The press rule is
  still unexercised in the wild — third band running (r292: 0, r298:
  0). The mechanism is carried by the proof tests, re-green on this
  base (cancel-press 31/31, bearer-end-anywant 22/22, menu-priority
  20/20, bearer-end-r265 33).
- **Q2 MOOT-CLOSE: NO-OPPORTUNITY.** 0 moot-close rows. The 6 exiles
  were villager exiles, not evictions of a live-run holder. Mechanism
  carried by the r269 proof test (36/36). Ninth straight band with 0
  evictions of a run-holder.
- **Q3 SILENT-ARRIVAL: GO (vacuous).** 0 arrivals on the panel, 0
  SILENT. Contrast r292 (3 arrivals); a band with no arrivals at all
  is a descriptive difference, not a miss.
- **Q4 GUARDRAILS: MIXED — three pass, one misses; baseline does NOT
  roll.** Deaths 44.5/seed vs pooled 48.3 (−7.9% ✓), popAlive 9.1 vs
  9.3 (−2.2% ✓), pantry MEAN 38,628 vs 36,393 (+6.1% ✓ WITHIN the new
  ±50% mean band; median 24,816 vs pooled 31,637, −21.6%, reported
  only — the median would have passed too this band, but the mean
  sits closer to the regime) — but **starvationDeaths 1 vs 0 ✗**. The
  one starvation death is the scholar Tanisha on 109251, starved d14
  at (4,7) away from Haven. First starvation death on the guardrail
  metric in the pooled history (0 across 32 seeds). The regime did NOT
  move (the other three metrics all sit within ±8% of pooled) — the
  roll condition fails on the single death, and the baseline stays at
  the r274+r277+r280+r285 pooled sums.
- **Q5 SPOTTER: GO.** Panel cumulative 120 (bar ≥20), 8/8 seeds
  cumulative >0. End-holding 86 (8/8 >0). LADDER 6/8 (bar ≥6/8 —
  exactly at bar, second band running). FASTER-ID 8/8 (275 benefit
  plays in 351 bump calls, 78%). Max skill 2. Turnover illustration:
  109254 cumulative 18 but end-holding 1 (Tiana 17 died d43, Ashley
  1) — the cumulative carries what the turnover wipes.
- **Q6 SCHOLAR DEATHS: 3 — WATCH (bar ≤4).** Tanisha d14 (109251,
  starvation), Tiana d43 (109254, the wild), Harold d45 (109257, the
  arena). No unnamed-cause ("the night") deaths. The (4,4) last-dawn
  shape recurs a SEVENTH band running: Tiana and Harold both last
  dawned at (4,4) with atHaven=true, insideHaven=false. Tanisha is
  the exception that fires the other Q6 watch: she last dawned at
  (4,7) with atHaven=false — the scholar dawning away from Haven and
  dying in the wild, by starvation.
- **Q7 SLEEP-RETRY: 65 tried, 65 advanced — 0 non-advances** (r292:
  66/65, 1 non-advance). Best band yet; the r286 watch (≥5
  non-advances with an unattributed event) does NOT fire. DAY-DESYNC:
  net drift +10 panel-wide, 10/10 events attributed — GO. (All eight
  seeds carry the opening-days daily-phase roll skip d3→d5; 109254
  and 109257 carry one extra mid-run parts skip each.)
- **Q8 EXILE RATE: WATCH — 6 exiles, below the 11-exile investigate
  line.** Two TRIPLE exiles, both with advance notice: 109254 d33
  (Katarina, Emma, Nina) and 109257 d36 (Carmela, Ursula, Ava) — all
  moot-path, all 6 HEARD, 0 PRESENT, 0 UNHEARD, all 6 same-day
  open+resolve (the case never appears open in caseLog; the HEARD
  verdict rests on the case-thread proxy + present-at-moot lines —
  Katarina, Nina, Ava and Carmela carry 0 moot/case naming lines
  themselves). Counts by band: r246: 2, r265: 3, r274: 4, r280: 5,
  r285: 11, r286: 8, r292: 3, r298: 6.
- **Q2 SITTING CLOSES: GO.** 0/16 CUT sittings; 5 engine-ended WITH
  closing beats.
- **Q1b WANT-RAISE: GO.** 79/592 (13.3%; bar ≥10%), zero-raise seeds
  0/8. Up from r292's 10.7% — the RAISERSEAT effect (see Q9).
  **F5 FLOOR shape RECURS** (build-arm item, reported not judged):
  thinnest seed 5.1% (109257: 4/78), fattest 22.8% (109255: 18/79).
- **Q1 FAVORLESS ASK: GO.** 1 favorless sit of 79 raised asks (1.3%;
  r292: 4.7%). One repeat: Estela 1; 0 contentless re-seeds.
- **COUNTER LABELS: clean.** 198 COUNTER LEARNED lines, 0 comma-clause,
  0 em-dash.
- **BOWCRAFT: 20 bows equipped panel-wide** (r292: 23) — the recovery
  holds. 0 bow-key telemetry events (blind-scan confirmation).
- **WARN-HEED: GO.** 9 warn_you sittings, 7 delivered (0 via the
  deepen arc), 0 engaged-unnamed. 2 sittings ended before engagement
  (Zoe d25, Ava d28).
- **SETTLED-FAVOR / DRY2 / SELFWIT: all 0.**
- **WINPLAN: GO.** Plans seeded on 8/8 seeds (planSeeds 28);
  partyDepartures 100 on 8/8 seeds (beats 78 on 8/8, beats ≤
  departures every seed); partyFights 368; reseeds 0; expiries 0.
  **TRIO GAP: 0 trios, 0 quads — 13th straight run.** Parties form
  and depart, but never as three.
- **END BAR: GO.** 9/9 broken-live forage opportunities closed within
  2 dawns (all 9 closed same-day: d9, d10, d13, d14, d15, d19, d27,
  d29, d38). TRUST GUARD 0 drops. JAM 0 days.
- **CODEX:** 262 plants identified at end across 8 seeds (r292: 324).
- **VILLAGE BAR: GO.** 8/8 alive at d40.
- **Q3 RECAP PARAPHRASE: distinct=3 of 16 sittings (raw 6)** —
  report-only, under the 6-distinct over-representation line.
- **QUIET-VILLAGE WATCH (from r286, reshaped r292): SECOND BAND
  RUNNING.** Seed 109253 ends at standing 0 WITH 20 departures, 4
  plan seeds, 54 fights — active, not quiet: activity without
  standing, the same shape as r292's 109158. Whether such villages
  ever convert activity into standing is the open question it leaves
  behind.

## No driver change this run
The driver is the r292 driver verbatim (header/seeds only). No game
change. The Q4 mean revision is analyzer-side only.

## People check — PASS (4 full transcripts read)
Seeds 109251 + 109254, two sittings each, read in full.

- **Hugo (109254, glazier)** — opens on the creek water run; the
  player commits and Hugo deflects honestly ("I'm away from Haven,
  out on the road. I can't promise a dawn meet while I'm out — find
  me when I'm back"). Walk to the hollow: "Nothing much there — but
  they talk the whole way." Recap returns to the haul; gossip answer
  is a weak stitched fragment ("That was me — headed out for
  water."). Ends "Alright, duty calls. This was a good pause." Real
  want, honest deflection, resolves as a pause.
- **Wanda (109254, mason)** — opens on the water run with a d48
  deadline. "Why can't I do this now?" gets a legible blocker
  ("Finish the current event before hauling water."). A repay want
  returns the same ask, still waiting. The walk teaches real
  knowledge — how to read a slope for water, how her grandmother did
  it (the Codex notes it). A comfortable quiet, then the open ask
  restated. Warm, coherent, resolves as an open thread with a
  deadline.
- **Bridget (109251, ER nurse)** — resumed personal thread ("You
  said you don't recognize the person in your head anymore. Still a
  stranger to yourself?"). Teaching Black Walnut with a laugh ("And
  I've been walking past it for weeks."). Invite accepted with
  character ("Alright. But I'm not carrying your stuff."). Personal
  story about reading faces. Engine-ended WITH the closing beat
  ("They're smiling as you go. Come back anytime."). Real want,
  resolves.
- **Zere (109251, wild food forager)** — the run's best transcript.
  The resumed-thread opener stitches mismatched quotes ("We never
  finished talking about that personal stuff — we wandered off it.
  'Good. Anger's fuel. Just — point it somewhere useful. You'd know
  about that.' We still owe grief a proper ending, too.") — the
  opener-stitch nit, 4th band running. The conversation itself is
  real: a quiet hollow, the invite deflected with character ("Out
  there? With YOU leading? ...Let me think about it."), the show
  memory ("The Pit. They just... took Henry. Came back like nothing
  happened. It wasn't nothing."), ends "Don't be a stranger." /
  "This was good."

Verdict: villagers act like people. Wants are real, deflections are
honored, endings resolve or plant honestly. **Recurring nits
(documented, not landed):** (a) resumed-thread opener quote/thread
mismatch recurs (Zere — 4th band running for the opener-stitch
family); (b) successor-resumes-dead-thread NOT confirmable this band
— the sittingCloses records carry no day, so Bridget's thread cannot
be attributed to Tanisha vs Emma from the held records; (c) the
succession r291 mourning watch had no opportunity — no mourning
sitting appeared in the 4 held transcripts.

## Village assessment (plain words)
Eight villages, all alive at day 40, with 7–11 people left of the
starting 12. They know things: 262 plants identified between them,
spotter knowledge on every seed (one village's knowledge spans a dead
scholar and still counts), 198 counter-lessons learned and named
cleanly. They work together: 100 party departures, 28 plans seeded,
favors raised on ~13% of social sits and mostly completed (9/9 broken
forage opportunities closed the same day). They also exile each other
— 6 people sent walking on two seeds, both triples, all after cases
the village had heard about. Three scholars died: one starved in the
wild on day 14, one died in the wild on day 43, one in the arena on
day 45. No village starved as a whole (pantries 17,000–99,000 kcal at
end). What is missing: a third person in any party — thirteen runs
now, still no trio departure, so the wave-4 fights are still fought
by pairs; and one village (109253) did everything — 20 departures,
54 fights — and ended the leg at standing 0, activity without
standing, second band running. The village isn't broken; it's
unrewarded. Whether activity ever converts into standing there is the
open question it leaves behind.

## Metric review (§14)
1. **Q4 mean revision — VALIDATED as the steadier instrument.**
   This band the mean missed by +6.1% while the median missed by
   −21.6%; both within band, the mean sits closer to the regime. The
   revision stands. The roll is BLOCKED by the single starvation
   death (1 vs 0) — the roll condition requires all four, so the
   baseline stays at the r274+r277+r280+r285 pooled sums. No
   instrument change is proposed: the bar worked as designed; the
   starvation death is the finding, not an instrument fault.
2. **Telemetry-check sums artifact (standing):** the checker compares
   SUMS, so the 8-seed check against the 32-file baseline prints 3
   LOUD lines that are pure seed count (deaths −77%, popAlive −76%,
   pantryKcal −73%). Judge on per-seed means (deaths −7.9%,
   popAlive −2.2%, pantry mean +6.1% — all within band). The checker
   itself needs a --per-seed mode, or the baseline needs a
   per-seed-means shape; owed as a tooling note, not a run finding.
   (The starvationDeaths 1 vs 0 did NOT print LOUD — the checker
   flags summed swings only.)
3. **Q5 LADDER at bar exactly (6/8), second band running** — watch,
   not a miss. The two ladder-no seeds are both scholar-turnover
   seeds (109254, 109257).
4. **Q6 (4,4) last-dawn shape (standing):** seventh band running —
   2 of 3 scholar deaths last dawned at (4,4). Descriptive, not a
   bar miss.
5. **Q1b F5 floor (standing):** thin<7% while fat>15% recurs (5.1%
   vs 22.8% this band). Build-arm item; reported, not judged.
6. **Sleep-retry non-advances (standing watch):** 0 this band — the
   best band yet. The r286 watch does not fire.

## New-code watches (Q9)
- RAISERSEAT (14cad7337, HEAD; talkScore +35 pending-raise): WANT-RAISE
  13.3% vs r292's 10.7%, zero-raise seeds 0, favorless 1.3% (down from
  4.7%). Moved up as expected — adjudicated as fix effect, not
  regression.
- PARTYSTART (1419ce17f; party fights from round 1): partyFights 368
  vs r292's 451 (−18%); departures 100 vs 105. No clear lever effect
  in the establishment window; adjudicated as band variation, not
  regression (no bar binds fights; departures flat). Fights per
  departure 3.7 vs 4.3.
- SEATVOICE (8ea0b727e; deed-gate capstone line): no seat lines on the
  panel — absent as expected, gate out of window.
- SUCCESSION r291 mourning-above-naming (7310ab491): no mourning
  sitting in the held transcripts — no opportunity this band.
- LANDING r297 withdrawn-favor 'handled' (e971aa5c8): SETTLED-FAVOR 0
  lines — no opportunity this band.
- SOCIAL r297 trail persistence + per-line reframe + heed-deepen
  pre-check (f2d7061ca): WARN-HEED GO (0 engaged-unnamed); heed
  deepen arc 0; the resumed-thread opener-stitch nit recurs (Zere).
- REUNIONWILD2 Eulogy armor bypass (b319b350d): no Eulogy lines —
  absent as expected (wave-5 herald, out of window).
- SITPOLICY (b5515e8b1/70ceaac5f) + SECONDLINK-DIAG instruments
  (53e2e3d74): scripts-only, zero src/js. No behavior change.
- DEPARTFIT (827386240; villager-brain.js +166, in base since r292):
  departures 100 vs 105 r292; gearHolds 0. No suppression, no
  ready-but-never-departed shape.
- R287 B1 (6f5e08bde; convo-dialogue.js +24): ending-aware
  requirements line — re-verified in the proof tests (B3/B4 in the
  r292 cancel-press proof, re-green 31/31 on this base). No wild
  stranding to re-verify it against.
- R286 bearer-end any-want fix (3fd6e9e70; conversation.js +43): the
  cancel offer re-verified in the proof test (22/22 on this base).
  No wild stranding to exercise it against.
- FLEEGUARD (90624c800, default OFF): no flee-guard lines fired, as
  expected — the driver never sets FLEEGUARD=1. No behavior change.
- TBREFUSE: no guard-refusal rows on the panel (no heralds in the
  d14–40 window, as expected).
- BLOODCLUSTER: fight/death bookkeeping moved with the panel, not
  against it — deaths 44.5/seed vs pooled 48.3 (−7.9%, within band).
- WORNGUN-RESEAT: gun totals in the end census — BOWCRAFT 20 bows;
  no destroyed-gun recurrence surfaced (no direct destroyed-gun
  counter on this leg; the bow total is the proxy).
- REARM-WITNESS: no rearm lines fired in the establishment window.
- CALLEDNAME: descriptor-form drift lines — none surfaced in the
  transcripts read (true names throughout the held convos).
- HOLDREPEAT: no repeated hold lines observed.
- SUCCESSION r280: mourning/drift-note shapes — no mourning-repeat
  lines observed on this panel.
- DEPARTNAME: departure beats use true names on the panel (78 DEPART
  beats, all name-form in the analyzer's line samples).
- SCALE r283 guns census: gun counts per seed reported via BOWCRAFT.
- LANDING r284 death terminal: 2 contests fired, 2 ended
  (contest_end = contest_fired on 109257; ledgers closed). Harold's
  d45 arena death carries no 'died' outcome string in the corpus, so
  the death-terminal shape is not directly observable here — named,
  not judged.

## Reachable / Fun / Winnable
- **REACHABLE: yes.** A competent player reaches the establishment
  content on every seed: favors, contests, wave 3–4, standing 0–170,
  regional links forming. Nothing in the leg is gated behind content
  the player cannot find.
- **FUN: yes, with one honest dead end and one unrewarded village.**
  The conversations are the leg's strength (Zere, Wanda, Bridget).
  The snare-mend ask remains the one place the game asks for help it
  cannot accept (carried from r292, build-arm item). The standing-0
  village (109253) is a different kind of flat: 42 days of departures
  and fights with no standing to show for it — not broken, but
  unrewarded, second band running.
- **WINNABLE (progress): yes, stalled at the same wall.** Parties form
  and depart (100), standing climbs (to 170), waves unlock — but no
  trio in thirteen runs, so wave-4+ fights are still pair fights. The
  leg moves the player toward a win; the trio gap is the standing wall
  above this leg, not inside it.

## Telemetry
`node scripts/telemetry-check.js` vs the r274+r277+r280+r285 pooled
baseline (32 seeds), dotted metric names, 8 panel files only: 3 LOUD
lines — deaths −77%, popAlive −76%, pantryKcal −73% on sums.
Adjudicated BEFORE any roll: all three are the pure seed-count artifact
(8 files vs 32-file baseline sums); on per-seed means deaths −7.9%,
popAlive −2.2%, pantry mean +6.1% — all within band. The starvation
death (1 vs 0) is the Q4 finding already judged above. Baseline NOT
rolled (Q4 roll condition fails on starvationDeaths).

## Gate
`node scripts/check.js --quick --cacheDirectory=/tmp/jest-cache-playtest`
in the worktree (detached via setsid/nohup, pid 188611, started 15:36Z;
log `hidden_files/evidence/2026-11-28/journey-establishment-r298-check.log`):
**338 passed, 6 failed in 823s**.

The 6 failures: 2 timeouts at the 120s cap (living-garden,
one-person-army), cache-flags exit 1, and 3 standing staleness
failures (measurement-proof-update, measurement-workflow,
phone-frame-proof).

Standalone re-runs (timeout 300s each, logs `/tmp/r298-rerun-<basename>.log`):
- **Proven load flakes, green standalone:** cache-flags 4/4 (19s),
  one-person-army 7/7 (74s), living-garden 8/8.
- **Standing staleness, fail standalone too:** measurement-proof-update,
  measurement-workflow, phone-frame-proof — the same three as r292/r286/
  r287. Pre-existing staleness, not caused by this run: this run changes
  no `src/js` (driver + analyzer clones in `scripts/` only).

Adjudication: nothing in the gate is attributable to this run's change.
The run's own proofs all pass (cancel-press 31/31, bearer-end-anywant
22/22, menu-priority 20/20, bearer-end-r265 33). Gate does not block
landing.

## Closeout
Base moved after registration (sim-partystart-confirm-b landed on local
master as 0584d3243; scripts-only — instruments + prereg + proof, zero
src/js; the PARTYSTART confirm is an ENABLE-GO measurement of the lever
already in this run's base, corroborating the Q9 watch with a first
wave-4 kill on its own band): rebased the branch onto 0584d3243 — clean,
no conflicts, proof tests re-run after the rebase (31/31 cancel-press,
22/22 bearer-end-anywant, 20/20 menu-priority, 33 bearer-end-r265).
Merged ff-only into master, worktree released + removed, branch deleted,
rotation 1→2 (deepening next), lock deleted, heartbeat loop killed.
Merged locally, pending ship — no version bump, no push (ship loop
owns those).
