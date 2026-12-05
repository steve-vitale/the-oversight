# sim-pairpool-b — evidence (pooled re-judge of HOLDERLAUNCH+GEARACCESS pair)

**Verdict: NO-GO** (frozen prereg §2, `sim-pairpool-b-prereg.md`)
on ONE bar, **G-LEAD**: pooled lead deaths 3 → 10 (+7, bar ≤ +4;
fresh band 0 → 3). Every other bar passes, most wide: any-tier
seeds +14 pooled / +4 fresh, w4+ kills +43, villages lost +4
pooled / 0 fresh, villager deaths/100d −0.28, national/wins 0/0.
Both levers stay env-gated OFF; **zero `src/js` change**, no
default flip. Kill taxonomy (§14a): **guardrail breach, concept
alive** — the pooled price is now exact and is the Steve-call:
**43 w4+ kills gained per 4 extra villages lost (10.75 kills per
extra village) plus 7 extra lead deaths across 64 villages.**
Enabling the pair means accepting that lead mortality; the
alternative is a lead-protection build priced where leads
actually die (below), not another band.

Pooled set 64 paired seeds: holderlaunch 113801–113816,
standing199 114201–114216, champrestraint unrestrained
114401–114416, fresh 114601–114616 (freshness zero hits across
1227 preregs + tracker, prereg §3). Fresh legs competent verbatim,
150d death-aware, before explicit `HOLDERLAUNCH=0 GEARACCESS=0`,
after both `=1`, driver substrate pins both legs (prereg §4;
COUNTER_ANSWER/VETVOICE unpinned at master defaults). Base master
`93daf0d88`, prereg `c3d9c2abe`, instruments `e6a1fd092`.
Validity clean: seed sets exact, env labels exact all 128 files,
0 instrument errors, CHAMPRESTRAINT off everywhere.

## Frozen bars (§2) — exact numbers

| Bar | Rule | Pooled before → after (Δ) | Fresh Δ | Pass |
|---|---|---|---|---|
| P1 | any-tier seeds Δ ≥ +8, fresh ≥ 0 | 23 → 37 (+14) | 6 → 10 (+4) | pass |
| P2 | w4+ kills Δ ≥ +20 | 19 → 62 (+43) | 4 → 7 (+3) | pass |
| G-VILLAGES | lost Δ ≤ +6, fresh ≤ +2 | 29 → 33 (+4) | 8 → 8 (0) | pass |
| G-DEATHS | vp deaths/100d Δ ≤ +2.0 | 9.93 → 9.65 (−0.28) | 9.64 → 9.86 | pass |
| G-LEAD | lead deaths Δ ≤ +4 | 3 → 10 (+7) | 0 → 3 (+3) | **FAIL** |
| W0 | fresh national/wins after ≥ before | — | 0/16 → 0/16 both | pass |

Table not observed in any corpus (no per-seed field), dropped
from W0 per prereg §5, never imputed. Proof
`test-pairpool-b.js` 54/54 pre-corpus AND post-corpus (gate
default-off; frozen-bar fixtures each clause; encounter-gear
staged holder + deposit fixtures, =1 fires / =0 silent / unset
matches gate form / off-after-on score identical). Analyzer
selftest 14/14; holderlaunch proof re-run 29/29 post-corpus.

## Per-band table (before → after)

| Band | any-tier seeds | w4+ kills | villages lost | vp/100d | lead | wave5 | median |
|---|---|---|---|---|---|---|---|
| 113801 holderlaunch | 6→8 | 6→13 | 6→10 | 9.65→9.97 | 0→1 | 9→9 | 150→139 |
| 114201 standing199 | 6→13 | 5→34 | 7→5 | 10.02→8.35 | 1→5 | 5→10 | 150→150 |
| 114401 champrestraint unrestr. | 5→6 | 4→8 | 8→10 | 10.40→10.42 | 2→1 | 5→8 | 150→145 |
| 114601 fresh pairpool | 6→10 | 4→7 | 8→8 | 9.64→9.86 | 0→3 | 7→7 | 150→150 |
| **Pooled 64** | **23→37** | **19→62** | **29→33** | **9.93→9.65** | **3→10** | **26→34** | **150→150** |

Fresh-band mechanism fires: 189 holder launches, 30 deposits
(pooled after-leg 1068 / 112). Fought rows pooled 117 → 216,
kill seeds 11 → 24, idle stranded 22 → 10. The fresh band is the
mildest yet on villages (Δ0, flips both ways: 114601/114604 saved,
114607/114612/114614 spent) and still produces the lead-death
shape: all 3 fresh lead deaths are tier-1 leads whose ally
carried the tier weapon (114609 d41 algorithm 9 rounds + d42
strike 2 rounds, ally2/ally mult 1.5; 114610 d57 algorithm
7 rounds, ally mult 1.5) — the standing199 shape exactly (4 of 5
there round-1, ally armed). The pair arms the companion and
exposes the leader; champrestraint guarded the door and priced
nothing because villages/leads are spent in the fight, not at
the threshold. Lead deaths per fought row pooled: 3/117 (2.6%)
→ 10/216 (4.6%) — exposure nearly doubles and the rate still
rises, so this is not pure exposure arithmetic.

## Wall numbers

Pooled: national 0/64 both legs, table not observed, wins 0/64,
wave-4 63/64 → 62/64, wave-5 26/64 → 34/64, median survival
150d both, villages lost 29/64 → 33/64, max standing 830 → 990
(still regional). Fresh: national/table/wins 0/16, wave-4 16/16
both, wave-5 7/16 both, median 150d both, lost 8/16 both, max
standing 830 both. Scale wall unmoved — kills and standing pile
up, the second-link wall binds scale, not launch selection.

## Balanced panel (§15) + telemetry

`pairpool-b-panel.md` attached (16 paired fresh, review_required
screen). Community loss 0.5 → 0.5 no_material_signal; national
0 → 0; village deaths/100d 76.08 → 84.08 regression_watch
(all-deaths definition incl. monster deaths — diagnostic, the
holderlaunch metric lesson; vp definition is G-DEATHS above and
passes pooled). Telemetry vs scale-wall baseline:
**recorder-refusal as expected** — "refusing recorder-corpus
input: all 16 --current rows carry top-level anchorCommit, so
they are sweep recorder rows, not runs…" Reported as-is,
baseline not rolled.

## Village assessment + sense-testing

Who thrived (fresh after): 114611 (199 → 450, 3 kills, wave-5 —
the pair's cleanest fresh conversion), 114609 (lost d122 → survived
375, 2 kills, but both lead deaths), 114610 (199 → 455, wave-5,
1 lead death), 114601/114604 (lost → survived pinned at 199).
Who died and why: 114607 survived 550/wave-5 before → lost d84
after (spent launching, 0 kills); 114612 the before-leg's only
killer (4 kills, 470) → lost d146 after at 565 with 2 kills;
114614 survived pinned → lost d150 after. Net villages Δ0 hides
real churn both ways — the pair trades quiet survival for
contact, village by village. Knowledge/capability missing: not
gear contact anymore (any-tier seeds 10/16 fresh); the second
living veteran and second link still bind, and now lead survival
in the fights the pair creates.

Sense sample: holder voice 189 lines after, 0 before, e.g.
"Kairat hefts the Phase sling. 'This thing didn't come to me to
hang on a wall. I'm walking with you.'" (114601 d30) and "Kairat
checks the Phase sling one last time. 'If I'm carrying this, I'm
carrying it out there. Lead on.'" (d35). Reads as a person
volunteering — but the same name recurs d30/35/39/45/45 (twice
one day): champion over-use is audible, same blank as vetvoice
speaker repetition. Door lines read sensibly ("Tom, Lamar,
Felicia, Medhat and Sofia met them at the door — 5 put down.
… are hurt."). Nothing robotic beyond the repetition; the
repetition itself is the person-like failure (one champion,
asked every time, until the village spends them or their lead).

## Metric review (§14)

Bars held as frozen; NO-GO stands, no re-score. The pooled rule
did its job: villages-lost, the band-luck metric that held the
pair for three bands, prices at +4/64 with fresh Δ0 — inside
allowance. What pooled exposed instead is lead mortality as the
binding cost (+7 vs +4 allowance, present in 3 of 4 bands:
+1/+4/−1/+3). G-LEAD as an absolute pooled count is fair here —
it was coordinator-set knowing the existing +4, so the fresh
band effectively had to show ≤0 and showed +3; that is the
current-substrate check working as designed, not a broken bar.
For the NEXT prereg: do not re-pool hoping for a kinder fresh
band. Either (a) Steve-call: accept 10.75 kills/village + lead
price and flip, or (b) build lead protection aimed at the
observed shape — tier-1 lead + armed ally (lead-specific guard,
holder-as-lead preference, or ask-first rest so the same pair
isn't out daily) — then re-judge pooled with G-LEAD unchanged.
Convergence: **converging** — contact, spread, villages, deaths
all priced and passing; cost localized to one named shape.

Blanks: filled — pooled price exact (this evidence). Documented
— lead-protection shape (steve-call finding appended to
hidden_files/sim-findings.md); champion voice repetition
(existing open finding, fresh instance noted here).

## Incidents

VM restart mid-after-leg (uptime 1m on recovery) killed the
4 chunk processes; 5/16 after files saved, remaining 11 re-run
(per-seed deterministic, driver refuses overwrite; all 16
errors 0). Driver copy-extend filename bug: before-leg files
written as `standing199-b-s*` (second filename site missed);
driver fixed, files renamed to `pairpool-b-s*`, contents
untouched (arm field already pairpool-b) — disclosed, no
telemetry impact. Index clobber struck after both safe-commits;
repaired via ls-tree -r pipe, status/diff verified empty.
Sibling load: each 16-seed leg ~10–15 min wall 4-way chunked.

## Files

Prereg `sim-pairpool-b-prereg.md` (`c3d9c2abe` + SPEARGATE pin
correction in `e6a1fd092`); instruments `e6a1fd092` (driver,
pooled analyzer, panel builder, proof 54/54); corpora
`perseed-pairpool-b-{before,after}/` (16+16); analyses
`pairpool-b-{before,after}-analysis.json`,
`pairpool-b-compare.json`; panel `pairpool-b-panel.md` + `.json`
+ `-{before,after}.json.gz`. Finding appended to
hidden_files/sim-findings.md (steve-call pooled price). No
push/bump/merge/flip by worker — coordinator merges --ff-only,
merged locally pending ship.
