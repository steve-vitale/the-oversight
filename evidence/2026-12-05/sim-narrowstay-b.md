# sim-narrowstay-b — evidence (narrower stay: leader-margin ≥2.0)

**Verdict: GO pooled** (frozen prereg §5,
`sim-narrowstay-b-prereg.md`). `FLEESTAY=narrow` — broad stay scope
with the leader-survival margin tightened ×1.25 → **≥2.0** — retains
conversion and passes the absolute price bars broad FLEESTAY failed
in fleestay2: eligible-row vKill share **6/19 (31.6%) → 16/20
(80.0%), +48.4pp** (bar +15pp; broad fleestay2 benchmark +34.8pp on
its substrate), eligible kills **+10**, total kills 13 → 22 (+9,
positive-Δ on 7 seeds), narrow fires **56 in 19 rows / 12 seeds,
scope-clean, 0 eligible vDie either leg**, lead deaths 8 → 7 (−1,
bar ≤+1), villages lost 4/40 → 5/40 (+1, bar ≤+3), vp deaths/100d
8.16 → 8.27 (+0.11, bar ≤+2.0), ally downs 5 → 5, panel
communityLost 0.100 → 0.125 (+0.025, bar ≤+0.125). Per the frozen
enablement rule, `FLEESTAY=narrow` is a **flip candidate** —
default stays OFF in this arm; coordinator/Steve decides the flip.
Broad `FLEESTAY=1` stays refused (fleestay/fleestay2 NO-GOs
untouched, not re-scored).

Pilot 122101–122124 + confirm 122201–122216 paired (40), competent
verbatim, 120d death-aware win-truncated horizon, before
`GEARACCESS=1 HOLDERLAUNCH=1 LEADSHIELD=0 FLEESTAY=0`, after same
with `FLEESTAY=narrow`, substrate pins both legs per prereg §3,
SITVERB/COURT_ANSWER default ON unset, CORPSEGEAR unset (OFF).
Base master `bfa11db08`, prereg `36a986c4d`, build `077fcb812`
[needs-eyes], instrument fix `d364f74e8`. Validity clean pooled:
seed sets exact, env/arm labels exact all 80 files, 0 instrument
errors, `allFights` every file, expW4 fires `allFights` =
`w4dmgFights` sum, narrowChecks (56) = fires (56) ≤ eligibleChecks
(68) after leg, eligible outcomes sum to eligibleRows both legs.
Proof `test-narrowstay-b.js` **759/759 pre-corpus AND post-corpus**
+ analyzer selftest 23/23 + inherited broad `test-fleestay-b.js`
667/667 (margin≥2 fires voiced once; staged band fight margin 1.58:
broad fires 6, narrow inert with eligible row still counted;
un-geared/wave-3/non-expedition/solo inert; OFF/unset/
off-after-narrow byte-identical).

Gate choice (Step 0, prereg §1): fleestay2 fatal tail sat at leader
margin 1.51/1.79 (third death 2.69, not gate-stopped) vs kill
median 4.68; ≥2.0 excluded 2/3 deaths keeping 27/31 kills in audit.
Tier, party-size, rtk, wave gates were refuted by the same corpus.

## Pilot (24 paired) — PILOT-GO, every bar

| Metric | Off | Narrow | Δ / bar |
|---|---|---|---|
| Eligible rows (exp w4+) | 11 | 13 | — |
| Eligible vKill / vFlee / vDie | 1 / 10 / 0 | **10 / 3 / 0** | — |
| Conversion share | 9.1% | **76.9%** | **+67.8pp, bar ≥+15 PASS** |
| Eligible kills / total kills | 1 / 7 | 10 / 15 | +9 / +8 PASS |
| Narrow fires (rows/seeds) | 0 | **34 (13/10)** | ≥3/≥2 PASS |
| Out-of-scope fires | 0 | 0 | =0 PASS |
| Lead deaths | 5 | 4 | −1, bar ≤+1 PASS |
| vp deaths/100d | 8.10 | 8.36 | +0.26, bar ≤+2.0 PASS |
| Villages lost | 1/24 | 2/24 | +1, bar ≤+3 PASS |
| Ally downs | 5 | 5 | 0, bar ≤+5 PASS |

Denominator: before expW4 checks 261, shape 108, hopelessShape 67,
eligibleChecks 29 (narrowChecks 26) in 11 rows; after 272/109/79,
eligible 43, narrow 34 = fires 34 in 13 rows — 9 eligible checks in
the [1.25, 2.0) band were refused the stay, exactly the narrowing.
Wave<4 / non-expedition checks and fires 0 both legs.

## Pooled (40 paired) — GO, every bar

| Bar | Rule | Result | Pass |
|---|---|---|---|
| PRIMARY | share Δ ≥+15pp, elig kills Δ ≥+3, fires ≥5 | +48.4pp, +10, 56 | PASS |
| G-KILLS | total kills Δ ≥+2 | 13→22 (+9) | PASS |
| G-SPREAD | positive kill-Δ seeds ≥2, elig kill seeds ≥3 | 7 seeds, 12 seeds | PASS |
| G-LEAD | lead Δ ≤+1 | 8→7 (−1) | PASS |
| G-DEATHS | vp/100d Δ ≤+2.0 | +0.11 | PASS |
| G-VILLAGES | lost Δ ≤+3 absolute | 4→5 (+1) | PASS |
| G-ALLY | ally downs Δ ≤+5 | 5→5 | PASS |
| G-GATE | out-of-scope + before fires =0 | 0 | PASS |
| G-PANEL | panel communityLost Δ ≤+0.125 | +0.025 | PASS |
| W0 | national ≥, wins Δ ≥−1, wave5 Δ ≥−5, median Δ ≥−10d | 0=0, −1, 0, 0 | PASS |

Confirm-only (16, reported not judged): eligible 5/8 (62.5%) →
6/7 (85.7%), +23.2pp; kills 6→7; lead 3→3; lost 3→3; wins 13→13 —
conversion replicates smaller on a kill-richer confirm pool, price
flat. WinnableFixed (continuity only) 14 → 5 pooled.

Wall (pooled 40): national 0/40 both, table not observed as a
separate instrument (wins are the seat proxy: 36/40 → 35/40),
wave-4 39/40 both, wave-5 17/40 both, median survival 93d both,
villages lost 4/40 → 5/40, max standing 625 → 600. Scale wall
unmoved — narrow stay converts expedition fights, it does not climb
scale; the one win flip is 122113 (below).

## Balanced panel (§15) + telemetry

`narrowstay-b-panel.md` attached (40 paired pooled cases,
review_required, no regression_signal): community loss
0.100 → 0.125 (+0.025, regression_watch, interval 0 to 0.075 —
inside the frozen G-PANEL bar; the single flip seed), table win
rate 0.900 → 0.875 change_watch (same seed), village deaths/100d
93.93 → 93.73 no_material_signal (all-deaths, diagnostic only;
frozen vp guardrail +0.11 passed), national 0 both. Telemetry vs
scale-wall baseline: **recorder-refusal as expected** — "all 24
--current rows carry top-level anchorCommit…" exit 2, reported
as-is, baseline not rolled.

## Village assessment + sense-testing

Who thrived: parties that used to run from winnable wave-4/5
fights now finish them — 122101 Grace stays vs the Spoiler (w5,
margin 2.02, hp 47) and kills it where off-leg fled; 122104 Jorge
(congregation d32) and Nikolai (influencer d54, first margin 1.42 —
narrow refused early checks, fired when margin rose ≥2) both
convert; 122124 Ella converts influencer, standing 495→585.
Eligible kills span 12 seeds, not one hunting village. Who paid:
the only pooled flip is 122113 — Rafael stays and kills the Suburb
d37 (margin 1.63 first check, fired once ≥2), Nathan stays vs
congregation d70 and still flees, village won d90 off-leg →
lost d105 narrow, standing 199 both. That is the fleestay2
knock-on shape in miniature (kill bought, village not saved),
priced inside the absolute bars at +1 village / −1 win pooled.
No eligible-row death in 20 after rows; lead deaths fell.
Knowledge missing unchanged at scale (national 0/40, standing
199-pinned on many seeds); at fight level the blank is filled —
the stay call now requires the leader to plausibly survive it
twice over, and the corpus shows people making that call and
living.

Sense sample: all 19 voiced lines name a real lead and the
knowledge-gated monster phrase, once per fight ("Desmond looks at
Ugly-Eyes, at the gear in their hands, and shakes their head.
'No. We are winning this. We stay.'"). Refusals are silent and
sensical: 122205 suburb margin 1.43, 3 eligible checks, 0 narrow
fires, party flees — the gate working as a person would (not
winning *enough*). Two honest wrinkles: (a) Devon (122205 reunion
d102) stays at leadHp 5 with margin 2.74 — incoming rate near zero
makes the margin honest, but the line reads braver than a 5-HP
leader should sound; (b) the shared sentence shape is unchanged
from broad FLEESTAY, so narrow and broad stays sound identical —
only the decision differs. Nothing robotic beyond that shape.

## Metric review (§14)

Bars held as frozen; GO stands on them, no re-score. Notes:
(1) **Absolute pricing was the right frame and narrow passed it.**
Lead −1 / villages +1 pooled at 56 fires; per-conversion price
(descriptive only) is ≈0 lead and +0.1 village per eligible kill
gained — broad fleestay2 paid +2 lead / +4 villages for +12
eligible kills. The margin gate, not a friendlier metric, cut the
price. (2) **Substrate shift is real and stated:** win-truncation
(~d93 median, wins 36/40) shrinks eligible exposure (19 rows/40
before vs fleestay2's 37/24) and the before-leg conversion pool
differs (31.6% pooled; pilot 9.1%, confirm 62.5% — pool variance
across bands is large). Retention vs the +34.8pp broad benchmark
is therefore a benchmark comparison, not a same-substrate race;
the frozen +15pp bar is what was judged. A flip decision should
know the price was measured on a win-saturated substrate where
villages rarely die anyway (lost 4/40 before) — on a harsher
substrate the village price could reappear, as fleestay2 showed.
(3) Conversion definition (broad denominator, narrowChecks subset)
worked: the 12 refused eligible checks pooled (68 eligible, 56
narrow) are visible in the denominator, not hidden by it.
Convergence: **converged for the stay decision at narrow scope** —
conversion retained, price inside absolute bars twice-staged
(pilot+confirm); flip is the open item, broad scope stays closed.

Blanks: filled — narrower stay gate + priced conversion/price on
current substrate. Documented — 122113 knock-on flip, 5-HP stay
voice, win-saturated price caveat (findings appended to
hidden_files/sim-findings.md).

## Incidents

First pilot corpus INVALID: driver recorder omitted
`narrow`/`narrowChecks` from both ledgers (fires recorded,
narrowChecks 0) — corpus discarded unjudged, recorder fixed
(`d364f74e8`, proof pin added), pilot deterministically re-run on
the same band; metrics identical, narrowChecks=fires. VM restart
during confirm killed the last 4 runs (122208/122216 both legs,
/tmp wiped) — heartbeat re-established, missing seeds re-run,
16/16 both legs. Heartbeat flock timed out twice under sibling
load (dirty marker held, not fatal). Index clobber after prereg +
build + instrument commits, repaired via ls-tree -r pipe each
time. Master moved mid-run (Loop A seasoning merged); branch
rebased onto current master at closeout with proof re-run —
corpus files unchanged by rebase.

## Files

Prereg `sim-narrowstay-b-prereg.md` (`36a986c4d`); build
`077fcb812` [needs-eyes] (`FLEESTAY=narrow` in
`src/js/fieldFights.js`, default OFF; driver/analyzer/panel
builder/proof); instrument fix `d364f74e8`; corpora
`perseed-narrowstay-b-{before,after}/` (24+24),
`perseed-narrowstay-b-confirm-{before,after}/` (16+16);
`narrowstay-b-pilot.json` (PILOT-GO), `narrowstay-b-compare.json`
(GO pooled); panel `narrowstay-b-panel.md` + `.json` +
`-{before,after}.json.gz`. Default OFF, no flip, no push/bump by
worker — merged locally, pending ship; coordinator/Steve decides
the `FLEESTAY=narrow` default flip.
