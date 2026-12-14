# sim-fleestay-b — evidence (geared-party stay decision, blank #3)

**Verdict: NO-GO pooled** (frozen prereg §4, `sim-fleestay-b-prereg.md`).
Pilot passed every bar (PILOT-GO), confirm ran, and pooled the lever
does the opposite trade to leadshield2 exactly as hoped on kills —
w4+ kills **12 → 18 (+6)**, stay fires **59** in 16 rows, lead deaths
4 → 5 (+1, inside bar), vp deaths/100d 10.03 → 10.10 (+0.07),
villages lost 27/40 → 27/40 — but winnable flees only fell
**11 → 9 (−2 against a ≤−4 PRIMARY term)**, so PRIMARY fails and the
verdict is NO-GO. No re-score (§14): kills +6 does not rescue the
winnable term. FLEESTAY stays env-gated OFF; no default flip. Kill
taxonomy (§14a): **guardrail-clean, primary-metric miss — concept
alive, priced wrong on the winnable term** (see metric review: the
lever converts eligible flees to kills and simultaneously creates
new winnable flees on trajectories it keeps alive).

Pilot 117001–117024 + confirm 117101–117116 paired (40), competent
verbatim, 150d death-aware, before pair-only (`GEARACCESS=1
HOLDERLAUNCH=1 LEADSHIELD=0 FLEESTAY=0`), after pair+stay
(`FLEESTAY=1`), substrate pins both legs per prereg §3,
`COURT_ANSWER=1 COUNTER_ANSWER=1` pinned explicit both legs (corpus
records `courtPresent: false, counterPresent: false` on this base —
pins inert here, self-describing as prereg stated). Base master
`b19df4982`, prereg `62b70b70a`, lever+instruments `7e9e20509`.
Validity clean pooled: seed sets exact, env/arm labels exact all 80
files, 0 instrument errors, `allFights` on every file, expedition
wave-4+ fires `allFights` = `w4dmgFights` sum, after eligibleChecks
≥ fires. Proof `test-fleestay-b.js` **667/667 pre-corpus AND
post-corpus** (encounter-gear staged geared party: stay fires/voiced
once/counters agree; un-geared, wave-3, non-expedition, solo-geared
inert legs with denominators counting; OFF/unset/off-after-on
byte-identical). Analyzer selftest 22/22.

## Pilot (24 paired) — PILOT-GO, every bar

| Metric | Pair-only | Pair+stay | Bar |
|---|---|---|---|
| Stay fires exp w4+ (rows) | 0 | **9 (5)** | ≥3 PASS |
| Out-of-scope fires | 0 | 0 | =0 PASS |
| Kills | 7 | **9 (+2)** | Δ≥0 PASS |
| Winnable flees (fixed) | 5 | **3 (−2)** | Δ≤−2 PASS |
| Lead deaths | 3 | 4 (+1) | Δ≤+1 PASS |
| vp deaths/100d | 8.92 | 8.84 (−0.08) | Δ≤+2.0 PASS |
| Villages lost | 12/24 | 13/24 (+1) | Δ≤+3 PASS |

Denominator priced: before expW4 checks 182, shapeChecks 116,
hopelessShapeChecks 71, eligibleChecks 8 in 5 eligible rows; after
197/117/69, eligible 9 = fires 9 in the same 5 rows. The five
eligible rows are identical fights both legs (same seed/day/monster/
race inputs): two convert vFlee→vKill (117013 influencer, 117016
congregation), two stay then still flee when the margin later fails
(117006 spoiler/audit), one was already a kill (117024 eulogy).

## Pooled (40 paired) — NO-GO on PRIMARY winnable term

| Metric | Pair-only | Pair+stay | Δ / bar |
|---|---|---|---|
| Stay fires exp w4+ (rows/voiced) | 0 | **59 (16/16)** | ≥5 PASS (term) |
| Kills / kill seeds | 12 / 9 | **18 / 12** | **+6 / +3**, ≥+2 PASS (term) |
| Winnable flees (fixed / old) | 11 / 12 | 9 / 10 | **−2, bar ≤−4 FAIL** |
| Lead deaths | 4 | 5 | +1, bar ≤+1 PASS |
| vp deaths/100d | 10.03 | 10.10 | +0.07, bar ≤+2.0 PASS |
| Villages lost | 27/40 | 27/40 | 0, bar ≤+4 PASS |
| Ally downs | 8 | 13 | +5, bar ≤+5 PASS (exact) |
| Out-of-scope fires | 0 | 0 | PASS |

Confirm-only (16): kills 5 → 9 (+4), winnable 6 → 6 (flat), fires
50 in 11 rows, lead 1 → 1, vp 12.07 → 12.30, villages 15/16 → 14/16,
ally downs 7 → 9. The confirm is where the winnable term died:
eligible rows 7 → 11, outcomes vKill 2/7 → 6/11 — conversions
happen — but new eligible/winnable rows appear on kept-alive
trajectories (117115: fires 22, kills 1→2, village lost→survived
150d standing 199→600, and winnable flees 0→2, including a 15-round
suburb flee after 5 stay fires). Denominator pooled: before checks
355, shape 219, hopelessShape 141, eligible 33 in 12 rows; after
402/257/175, eligible 59 = fires 59 in 16 rows. Wave<4 and
non-expedition wave-4+ checks/fires are 0 in both legs — the
expedition scope gate holds in corpus, no leadshield2-style leak.

Wall (pooled 40): national 0/40 both, table not observed, wins
0/40 both, wave-4 40/40 both, wave-5 17/40 → 19/40, median
survival 118d → 119d, villages lost 27/40 both, max standing
780 → 780. Scale wall unmoved.

## Balanced panel (§15) + telemetry

`fleestay-b-panel.md` attached (40 paired pooled cases,
review_required, no regression_signal): community loss 0.675 →
0.675 no_material_signal; village deaths/100d 91.21 → 90.81
no_material_signal; village deaths/run +0.5 regression_watch
(interval −2.75 to 4.05, crosses zero; all-deaths definition,
diagnostic only — frozen vp guardrail is the judge and passed);
national/wins 0 both. Panel agrees with guardrails: no village-level
cost signal. Telemetry vs scale-wall baseline: **recorder-refusal
as expected** — "all 24 --current rows carry top-level
anchorCommit…" Reported as-is, baseline not rolled.

## Village assessment + sense-testing

Who thrived: 117106's party (fires 14, kills 0→3, standing
199→575, survived both legs — Adaeze stays vs the Audit d103 and
kills it in 9 rounds where pair-only fled in 7; Olivia/Iryna stay
and kill eulogy/network_note on fights that never occur pair-only);
117115 (above). Who paid: 117013 gained a kill and lost the village
(150d→130d, lead deaths 0→1 — trajectory churn, one seed, not
proof); ally downs +5 pooled is the real price shape — parties that
stay get allies knocked down, exactly at the frozen bar. Knowledge
missing unchanged at scale (national 0/40); at fight level the
missing piece is no longer the first stay call but the exit after
staying: two pooled rows stay through 5 fires and still leave at
the 15-round cap (117112 audit, 117115 suburb) — sensical people,
unfinished hunts.

Sense sample: all 16 voiced lines name a real lead and the
knowledge-gated monster phrase, once per fight, no repetition
across fights beyond the shared sentence shape ("Nikos looks at The
Spoiler, at the gear in their hands, and shakes their head. \"No. We
are winning this. We stay.\""). One naming wrinkle: 117013's
influencer renders "The Big Beast" (unknown-species phrase) while
117106's reunion does too — knowledge gating working, not a defect.
Nothing robotic found; the audible pattern is outcome: stay lines
are followed by kills 6/11 confirm rows vs 2/7 eligible pair-only.

## Metric review (§14)

Bars held as frozen; NO-GO stands, no re-score — including no
"kills +6, guardrails clean" re-score past the winnable term. Notes
for the NEXT prereg, all mine:
(1) **Winnable-flee count is not a conserved quantity under a
stay lever.** Converting eligible flees keeps parties/villages
alive to generate new winnable flees (117115 0→2 while gaining a
kill and surviving). The pooled −2 mixes conversion (−) with
generation (+). A future bar should price conversion directly
(eligible-row outcome shift, paired by fight where trajectories
match) or use winnable share of fought rows, pre-registered there —
not applied here.
(2) **Ally downs at the exact bar (+5) and lead +1** say the margin
is close to the price frontier; widening scope/margin from here
would need its own prereg and would likely breach ally/lead first.
(3) Pilot bars were exactly met on winnable (−2) and lead (+1);
confirm flat winnable is the honest replication result, not pilot
luck alone — kills replicated stronger (+4 confirm-only).
Convergence: **converging, lever priced** — narrow geared stay
converts flights to kills at near-zero village cost, unlike
REALARMOR (broad, deaths/villages) and LEADSHIELD (protection,
kills paid away); whether it enables is a Steve/coordinator call on
a new prereg, not this verdict.

Blanks: filled — expedition-scoped stay decision + denominator
counters (OFF byte-identical, scope proven in proof and corpus);
conversion priced by row. Documented — winnable-generation offset +
15-round-cap exits after staying (finding appended to
hidden_files/sim-findings.md).

## Incidents

Assigned tree `sim-realarmor2-b` was reaped mid-pilot (clean tree,
0 corpus files; orphaned sims killed, no partial corpus judged).
`worktree-register.sh` timed out 240s in reap-first (registry jam).
Recovered as sparse tree `~/workspace/worktrees/sim-fleestay-b` on
branch `sim-fleestay-b` (src/scripts/docs/evidence-2026-12-05),
registry entry added under flock, dirty marker held during sims
(removed before commit), proof re-run 667/667 on recovered tree
before re-running pilot from scratch. VM restart during pilot
(uptime reset); sims survived, 48/48 pilot + 32/32 confirm files,
0 instrument errors. Index clobber after prereg + lever commits,
repaired via ls-tree -r pipe each time.

## Files

Prereg `sim-fleestay-b-prereg.md` (`62b70b70a`); lever+instruments
`7e9e20509` (FLEESTAY in `src/js/fieldFights.js`, expedition tag in
`src/js/villager-agency.js`, env-gated OFF; driver/analyzer/panel
builder/proof 667/667); corpora `perseed-fleestay-b-{before,after}/`
(24+24), `perseed-fleestay-b-confirm-{before,after}/` (16+16);
`fleestay-b-pilot.json`, `fleestay-b-compare.json` (verdict NO-GO);
panel `fleestay-b-panel.md` + `.json` + `-{before,after}.json.gz`.
Finding appended to hidden_files/sim-findings.md. No
push/bump/merge/flip by worker — coordinator merges --ff-only,
merged locally pending ship.
