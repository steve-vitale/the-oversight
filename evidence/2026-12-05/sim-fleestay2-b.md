# sim-fleestay2-b — evidence (FLEESTAY conversion re-judge, blank #1)

**Verdict: PILOT-NO-GO, killed at pilot** (frozen prereg §5,
`sim-fleestay2-b-prereg.md`). Conversion is real and large on a fresh
band — eligible-row vKill share **19/37 (51%) → 31/36 (86%),
+34.8pp** (bar +15pp), eligible kills **+12**, total kills 40 → 48
(+8), stay fires **100 in 36 rows, scope-clean** — but the price
breaches two guardrails: lead deaths **4 → 6 (+2, bar ≤+1)** and
villages lost **8/24 → 12/24 (+4, bar ≤+3)**. Per §9/§14 the confirm
16 (119101–119116, reserved, unrun) was NOT run; no re-score —
conversion +34.8pp does not rescue the guardrails, and the old
pooled NO-GO is untouched. FLEESTAY stays env-gated OFF; **not a flip
candidate** under the frozen enablement rule. Kill taxonomy (§14a):
**guardrail breach, concept alive but priced wrong at this scope on
the current substrate** — the stay decision converts flights to
kills exactly as priced, and at today's contact rate it also converts
surviving villages into lost ones.

Pilot 119001–119024 paired, competent verbatim, 150d death-aware,
before pair-only (`GEARACCESS=1 HOLDERLAUNCH=1 LEADSHIELD=0
FLEESTAY=0`), after pair+stay (`FLEESTAY=1`), substrate pins both
legs per prereg §3, `COURT_ANSWER=1 COUNTER_ANSWER=1` pinned explicit
(corpus records `courtPresent: false, counterPresent: false` — pins
inert, self-describing). Base master `9a4cb00ab`, prereg `b52dbbdb2`,
instruments `a94ab7e50`. Validity clean: seed sets exact, env/arm
labels exact all 48 files, 0 instrument errors, `allFights` on every
file, expedition wave-4+ fires `allFights` = `w4dmgFights` sum,
after eligibleChecks (100) = fires (100), eligible outcomes sum to
eligibleRows both legs. Proof `test-fleestay2-b.js` **17/17 +
analyzer selftest 23/23 + inherited staged 667/667 pre-corpus AND
post-corpus** (conversion fixtures incl. wave<4/non-expedition/
non-eligible exclusions; encounter-gear geared party fires/voiced
once/counters; inert legs; OFF/unset/off-after-on byte-identical).
No `src/js` change in this arm.

## Pilot numbers (24 paired) — PILOT-NO-GO on P-LEAD + P-VILLAGES

| Metric | Pair-only | Pair+stay | Δ / bar |
|---|---|---|---|
| Eligible rows (exp w4+) | 37 | 36 | — |
| Eligible vKill / vFlee / vDie | 19 / 17 / 1 | **31 / 2 / 3** | — |
| Conversion share | 51.4% | **86.1%** | **+34.8pp, bar ≥+15 PASS** |
| Eligible kills | 19 | 31 | **+12, bar ≥+1 PASS** |
| Total kills / kill seeds | 40 / 13 | 48 / 14 | +8 / +1, Δ≥0 PASS |
| Stay fires exp w4+ (rows/voiced) | 0 | **100 (36/36)** | ≥3 PASS |
| Out-of-scope fires | 0 | 0 | =0 PASS |
| Lead deaths | 4 | 6 | **+2, bar ≤+1 FAIL** |
| vp deaths/100d | 8.98 | 9.35 | +0.37, bar ≤+2.0 PASS |
| Villages lost | 8/24 | 12/24 | **+4, bar ≤+3 FAIL** |
| Ally downs | 12 | 12 | 0 (pooled bar was ≤+5) |
| Winnable flees fixed (continuity, not a bar) | 17 | 3 | −14 |

Denominator: before expW4 checks 412, shape 278, hopelessShape 161,
eligibleChecks 87 in 37 rows; after 413/270/180, eligible 100 =
fires 100 in 36 rows. Wave<4 and non-expedition wave-4+ checks/fires
0 both legs — scope gate holds, no leak. Note the pool scale shift
vs the judged fleestay corpus (pilot eligible 5 rows, kills 7,
winnable 5): on current master the same substrate stages ~7× the
eligible rows and ~6× the kills per 24 seeds (intervening merges
since fleestay's `b19df4982` base; paired legs share it, so the
comparison is clean, but absolute price scales with contact — see
metric review).

Wall (pilot 24): national 0/24 both, table not observed, wins 0/24
both, wave-4 24/24 both, wave-5 15/24 → 16/24, median survival
150d both, villages lost 8/24 → 12/24, max standing 975 → 990.
Scale wall unmoved; villages move the wrong way.

## Balanced panel (§15) + telemetry

`fleestay2-b-panel.md` attached (24 paired pilot cases,
review_required): **community loss 0.333 → 0.500,
regression_signal** (paired interval 0.042 to 0.333, excludes zero)
— the panel independently corroborates the villages guardrail
breach; village deaths/100d 89.26 → 90.68 regression_watch
(all-deaths, diagnostic only; frozen vp guardrail passed);
village deaths/run −2.42 no_material_signal; national/wins 0 both.
Telemetry vs scale-wall baseline: **recorder-refusal as expected** —
"all 24 --current rows carry top-level anchorCommit…" Reported
as-is, baseline not rolled.

## Village assessment + sense-testing

Who thrived: 119014's parties (fires 31, eligible 6→13 rows,
eligible kills 3→12, total kills 6→15, survived both legs, standing
865→825 — staying turned a strong village into a hunting one);
119011 gained kills 0→4 and standing 199→450 yet still lost the
village (150d→142d); 119023 likewise (kills 0→1, standing 199→555,
lost at 145d) — kills and standing bought, village not saved. Who
paid: all four village flips are losses in the after leg, none saved
(119006 survived→lost d85 with an eligible vDie vs the influencer;
119018 survived→lost d134 despite eligible kills 5→6; 119011,
119023 above). Both extra lead deaths are eligible-row vDie
(119004 Olivia vs Loud-Eyes/audit d142, 119006 Yorman vs
Big-Eyes/influencer d64) — the leader-survival margin (×1.25) is
being beaten in real fights at this contact rate, not in aggregate
noise. Knowledge missing unchanged at scale (national 0/24); at
fight level the blank is no longer "will they stay" (86% convert)
but "should this party, in this village state, be staying" — the
margin reads the fight, not the village behind it.

Sense sample: all 36 voiced lines name a real lead and the
knowledge-gated monster phrase, once per fight ("Grace looks at The
Influencer, at the gear in their hands, and shakes their head. 'No.
We are winning this. We stay.'"). Only 2 eligible rows still flee
(both influencer, 1 fire then margin fails — sensical exits). The
3 eligible vDie lines read the same as the 31 kill lines — the
voice cannot tell a winning stay from a fatal one, which is honest
(the people can't either) but means the line promises more than the
margin knows. Nothing robotic beyond the shared sentence shape.

## Metric review (§14)

Bars held as frozen; PILOT-NO-GO stands, confirm not run, no
re-score — including no "conversion +34.8pp, winnable −14" re-score
past lead/villages. Notes for the NEXT prereg, all mine:
(1) **Conversion pricing worked as designed.** Eligible-row share
moved cleanly (+34.8pp, eligible flees 17→2) where winnable count
was non-conserved; on this band winnable also fell 17→3, so the two
metrics agree here — the conversion definition is the better
instrument and should stay primary for any stay-decision arm.
(2) **Guardrail bars sized on the old pool are now absolute-price
bars on a 7× contact rate.** Lead +1 / villages +3 per 24 were
fleestay-era prices (5 eligible rows); at 37 rows the same
per-row price breaches them. That is arguably correct pricing —
villages lost is villages lost — but a future arm must decide
explicitly, in its prereg, whether it prices absolute village cost
(keep bars, narrow the lever: stricter leader margin, village-state
gate) or per-conversion cost (new bars, stated as such). What it
must not do is widen scope/margin from here.
(3) The lever's frontier has moved: conversion is saturated (86%,
flees nearly gone); the binding constraint is now the fatal-stay
tail (3 vDie / 36) and village-level knock-on. Next mechanism, if
any, is a narrower stay (leader margin ↑ or party-HP floor), priced
on conversion + lead/villages jointly — a new prereg, not a third
re-judge of this scope.
Convergence: **converging, lever priced twice** — conversion
confirmed on fresh seeds; enablement refused on price. Blank #1
closes as answered: conversion is real, flip is not earned.

Blanks: filled — conversion instrument + fresh-band price.
Documented — fatal-stay tail + village knock-on at current contact
rate; pool-scale shift vs fleestay era (findings listed for
coordinator to append to sim-findings.md).

## Incidents

Branch `sim-fleestay2-b` pre-existed at base commit (coordinator
created; `checkout -b` reported it, checked out as-is). Suggested
118xxx confirm band collided with r306 reservation — fresh 119xxx
used, recorded in prereg. Index clobber after prereg + instruments
commits, repaired via ls-tree -r pipe each time. Sims slow under
sibling load (load 8–16; pilot legs ~18–22m each in 4 parallel
chunks; heartbeat flock timed out once, dirty marker held, removed
before commit). Master moved mid-run (Loop A sitverb merged,
`4a5fc9025`); corpus anchored at `9a4cb00ab`, branch rebased onto
current master at closeout with proof re-run — corpus files
unchanged by rebase.

## Files

Prereg `sim-fleestay2-b-prereg.md` (`b52dbbdb2`); instruments
`a94ab7e50` (conversion analyzer + selftest 23, driver/panel clones,
proof 17 + inherited 667; no src/js change); corpora
`perseed-fleestay2-b-{before,after}/` (24+24); `fleestay2-b-pilot.json`
(verdict PILOT-NO-GO); panel `fleestay2-b-panel.md` + `.json` +
`-{before,after}.json.gz`. Confirm band 119101–119116 reserved,
unrun. No push/bump/merge/flip by worker — coordinator merges
--ff-only, merged locally pending ship.
