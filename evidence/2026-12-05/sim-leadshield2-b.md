# sim-leadshield2-b — evidence (wave-gated LEADSHIELD + all-fight counting)

**Verdict: PILOT-NO-GO, killed at pilot** (frozen prereg §4,
`sim-leadshield2-b-prereg.md`). Contact is no longer the problem:
expedition wave-4+ shield fires **8** (bar ≥2), wave<4 fires **0**
in both legs (gate holds in corpus), lead deaths **6 → 1** — but
w4+ kills **27 → 14** (Δ−13, bar ≥−4) and villages lost **9/24 →
13/24**. Per §9/§14 the confirm 16 (116101–116116) was NOT run; no
re-score. All levers stay env-gated OFF; the wave-gate + counting
land as the instrument fix (no OFF behavior change). Kill taxonomy
(§14a): **guardrail breach, concept alive but priced wrong on this
band** — protection demonstrably saves leads (the pairpool G-LEAD
shape), and on this pilot it pays for them in kills and villages.
That trade, not contact, is now the open question.

Pilot: seeds 116001–116024 paired, competent verbatim, 150d
death-aware, before pair-only (`GEARACCESS=1 HOLDERLAUNCH=1
LEADSHIELD=0` explicit), after pair+shield (`LEADSHIELD=1`),
substrate pins both legs per prereg §3, CHAMPRESTRAINT off. Base
master `2da02a4d4`, prereg `845e519ae`, lever+instruments
`773389c7a`. Validity clean: seed sets exact, env/arm labels exact
all 48 files, 0 instrument errors, `allFights` on every file,
expedition wave-4+ fires `allFights` = `w4dmgFights` sum, after-leg
eligibleBlows = fires in that scope (8 = 8). Proof
`test-leadshield2-b.js` **457/457 pre-corpus AND post-corpus**
(encounter-gear staged party: wave-4 interpose fires/voiced/blow
through ally armor, counters agree; wave-3 inert leg 20 seeds +
real gavel 10 seeds fires/voice 0 with denominators counting,
wave-3 ON byte-identical to OFF; OFF/unset/off-after-on
byte-identical outcome+log; tier-1 ally / equal-tier lead inert;
HP-40 boundary fires). Analyzer selftest 23/23; predecessor proof
re-run 89/89 pre-corpus.

## Pilot numbers (24 paired seeds)

| Metric | Pair-only | Pair+shield | Δ / bar |
|---|---|---|---|
| Shield fires, expedition w4+ | 0 | **8** | bar ≥2 PASS |
| Shield fires, wave<4 (all origins) | 0 | **0** | gate PASS |
| Shield fires, non-expedition w4+ | 0 | 11 | disclosed, unpriced |
| Lead deaths | 6 | **1** | −5, bar ≤0 PASS |
| w4+ kills / kill seeds | 27 / 9 | 14 / 9 | **−13 / 0, bar ≥−4 FAIL** |
| Any-tier seeds | 17 | 16 | −1 |
| Fought w4 rows | 98 | 81 | −17 |
| Villages lost | 9/24 | 13/24 | +4 |
| vp deaths/100d | 9.34 | 9.35 | +0.01 |
| Ally downs | 12 | 9 | −3 |
| Holder launches / deposits | 411 / 43 | 391 / 36 | — |

Wall (pilot 24): national 0/24 both, table not observed, wins
0/24 both, wave-4 24/24 both, wave-5 14/24 both, median survival
150d → 149d, villages lost 9/24 → 13/24, max standing 740 → 705.
Scale wall unmoved. Pooled G-LEAD context: pairpool needed ≥3 lead
deaths saved per 64 seeds; this pilot saved 5 per 24 — far above
the needed rate — while losing 13 kills per 24 against the pair's
pooled +43 kills per 64. Lead protection at this price eats the
pair's entire kill gain and more; the pooled re-judge the prereg
aimed at is not reachable through a pilot that fails its kill bar,
and the numbers say why.

## Conjunction denominators (the priced contact)

Before leg (shield off, counters counting), expedition wave-4+
scope: 255 rows (157 rounds-0 evades), **shape+wounded rows 21**,
lead-aimed wounded blows 30, **eligible blows 14**,
flee-before-blow rows 7, flee-before-eligible 8, shape outcomes
15 vFlee / 5 vDie / 1 vKill. 5 of 6 lead deaths were shape rows.
After leg same scope: shape rows 15, aimed 21, eligible 8 = fires
8, flee-before-blow 6, shape outcomes 13 vFlee / 0 vDie / 2 vKill.
All-scope before: 4,594 fight rows, shape 99, aimed 563, eligible
41 (wave<4 eligible 18 — blows the old ungated lever could have
taken and the instrument never counted; now counted and refused),
non-expedition wave-4+ eligible 9 before / 11 fires after.

Two readings. (1) The predecessor's 0-fire pilot was band luck plus
scope blindness, not absence: contact is plentiful when counted
honestly (eligible 14/24 seeds before-leg). (2) Saved leads mostly
run: 6 of 7 expedition shield rows end vFlee, 1 vKill. The shield
converts lead deaths into flights, and flights plus ally wounds
convert into fewer fought rows (98 → 81), fewer kills, and — via
trajectory churn on the 11 non-expedition fires — more villages
lost. 13 seeds with zero fires have identical summaries both legs
(gate + OFF identity holding in corpus); every divergence traces to
a fire. Kill loss concentrates: 116002 kills 7→2 (lead saved, lost
d138→d125), 116016 7→1 (standing 675→400), 116015 4→1, offset by
116014 0→3 (lead saved, standing 199→550, village still lost
d137). Villages flipped to lost: 116005, 116014, 116015, 116022 —
all fire seeds; none flipped to survived.

## Balanced panel (§15) + telemetry

`leadshield2-b-panel.md` attached (24 paired pilot cases,
review_required). Community loss 0.375 → 0.542 **regression_signal**;
village deaths/100d 79.17 → 80.46 regression_watch (all-deaths
definition, diagnostic); national 0 → 0. The panel agrees with the
frozen bars: village spend is the cost. Telemetry vs scale-wall
baseline: **recorder-refusal as expected** — "refusing
recorder-corpus input: all 24 --current rows carry top-level
anchorCommit…" Reported as-is, baseline not rolled.

## Village assessment + sense-testing

Who thrived: 116014's party (Marcus shielded by Darius d51, then 3
kills and 550 standing where pair-only pinned at 199 with a lead
death — protection working as designed, village lost anyway d137);
116015's Hannah/Yesenia (below). Who died and why: pair-only lead
deaths are the exact priced shape — Elena (116017 d89, Strike, 24
HP after R1 beside Sergio tier-2/Sam tier-1.5, killed R2; after-leg
Sergio steps in on the same fight and she lives, fleeing) and Grace
(116017 d115, Congregation, 28 HP beside Wei tier-2.5 dealing 140s,
killed at 43 monster HP). After-leg's single lead death (116011)
is a no-fire seed, identical both legs — outside the envelope.
Knowledge/capability missing: unchanged at scale (second veteran /
second link bind; national 0/24); at fight level the missing piece
is no longer protection but staying power after protection — a
shielded, wounded party correctly runs, and the village pays in
unfinished hunts.

Sense sample, 116015 d66 Congregation vKill (12 rounds, 2 fires):
Hannah draws its eye, shield-walls with Yesenia, rallies ("looks at
Yesenia standing with them — and does not run. For them."), binds
her wound mid-fight, steps into the blow meant for Kwame at 49 HP,
drops to 38, and Yesenia steps between her and the Congregation —
"Behind me. You've taken enough." — taking 20 then 28 through her
own gear before the party finishes it. Reads as people protecting
each other in sequence, each verb voiced once, no repetition. The
17 voiced shield lines across the corpus name real fighters (Nino/
Elif, Penelope/Hryhoriy, Nikolai/Leo, Felipe/Oliver…) with engine
description-names only in the staged proof (knowledge gating).
Nothing robotic found; the one audible pattern is outcome, not
voice — protection lines are followed by flight far more often
than by kills.

## Metric review (§14)

Bars held as frozen; pilot-NO-GO stands, confirm not run, no
re-score — including no "lead deaths saved 5" re-score past the
kill bar. Three notes for the NEXT prereg, all mine:
(1) **Shape definition vs sizing rate.** Prereg shape = wounded at
any check point; the pooled 14/64 sizing rate was entry-shape.
Measured shape rate here is 21 rows/24 seeds (fought-row rate
21/98 vs pooled 14/568) — the pilot was oversized for contact
(fires 8 vs sized expectation ~2) because the definitions differ.
Future sizing must use this arm's denominator definitions, now
priced: eligible blows 14/24 seeds expedition scope before-leg.
(2) **Scope still leaks.** Wave-gating confined fires to wave-4+,
but 11/19 fires were non-expedition (aid/world-tick) — sensical
person behavior, outside the priced pool, still churning villages
(116022 lost with 3 non-expedition fires, 0 expedition). Next arm
must decide in prereg: expedition-gate the lever, or price all
wave-4+ origins as the pool. Either is a new prereg, not a retune.
(3) **Kill bar did its job.** P-KILLS ≥−4 on 24 was inherited
scaling; Δ−13 is not borderline. The concept question is now
explicit: is saving ~5 leads/24 worth ~13 kills and ~4 villages
per 24? On pairpool arithmetic, no — unless scope confinement
(2) or a staying-power companion lever changes the exchange.
Convergence: **killed-at-pilot** (contact proven, price refused).

Blanks: filled — wave-gate + all-fight conjunction counting
(instrument defect closed; OFF byte-identical, gate proven in
proof and corpus); contact priced by scope. Documented — kill/
village exchange rate + non-expedition scope leak (finding
appended to hidden_files/sim-findings.md). Confirm band
116101–116116 remains reserved/unused.

## Incidents

None in sims: 48/48 seed files, 0 instrument errors, each 24-seed
leg ~14 min wall 4-way chunked under sibling load. Index clobber
struck after both safe-commits (prereg, lever+instruments);
repaired via ls-tree -r pipe, status/diff verified empty each
time. No VM restart, no write flap, OUTDIR used relative to
`evidence/2026-12-05/` as the driver requires (predecessor
incident not repeated).

## Files

Prereg `sim-leadshield2-b-prereg.md` (`845e519ae`);
lever+instruments `773389c7a` (wave-gate + counters in
`src/js/fieldFights.js`, env-gated OFF; driver with `allFights`
ledger, analyzer, panel builder, proof 457/457); corpora
`perseed-leadshield2-b-{before,after}/` (24+24 pilot only);
`leadshield2-b-pilot.json`; panel `leadshield2-b-panel.md` +
`.json` + `-{before,after}.json.gz`. Finding appended to
hidden_files/sim-findings.md. No push/bump/merge/flip by worker —
coordinator merges --ff-only, merged locally pending ship.
