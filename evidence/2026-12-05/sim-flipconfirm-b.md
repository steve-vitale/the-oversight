# sim-flipconfirm-b — evidence (combined flip confirm: CORPSEGEAR + FLEESTAY=narrow defaults ON)

**Verdict: PILOT-NO-GO, killed-at-pilot** (frozen prereg §5,
`sim-flipconfirm-b-prereg.md` 15451410f). The combined default flip
fired both mechanisms in the wild and passed every guardrail, but
missed the frozen pilot kill bar: **w4+ kills 20 → 17 (Δ −3, bar
Δ ≥ 0)**. Metric binding (§14): a miss is NO-GO, never re-scored —
confirm 123109–123116 unrun, and per the frozen enablement rule
the flip is **reverted** in a follow-up commit on this branch
(defaults back OFF, opt-ins unchanged), evidence-only landing.
Kill taxonomy (§14a): **METRIC-BROKEN primary** (autopsy below) —
not concept-dead; the arm returns to the queue only under a fresh
prereg with a corrected primary, never as a re-score of this band.

Pilot 123101–123108 paired, competent verbatim, 120d death-aware
win-truncated, before `CORPSEGEAR=0 FLEESTAY=0` (both opted out),
after both UNSET (default-on leg), substrate pins identical both
legs per prereg §3 (GEARACCESS/HOLDERLAUNCH pair =1, LEADSHIELD=0,
etc.), SITVERB/COURT_ANSWER/GEARVOICE default ON unset. Base master
`61760ad42`, prereg `15451410f`, build `34c4b0a79` [needs-eyes].
Validity clean: seed sets exact, env labels exact all 16 files
(before `0`/`0`, after null/null), arm exact, 0 instrument errors,
`allFights` every file, expW4 fires cross-ledger equal,
narrowChecks (11) ≥ fires (11) ≤ eligibleChecks (13) after leg,
eligible outcomes sum to eligibleRows both legs. Freshness: 0 hits
123101–123116 (preregs + tracker + findings + perseed dirs);
123109–123116 named in prereg = reserved, confirm unrun.

## Frozen bars — exact numbers (pilot, Δ = default-on − opted-out)

| Bar | Rule | Result | Pass |
|---|---|---|---|
| Insufficient | pool staged ≥4/8 and eligibleRows >0 | pool 7/8, eligibleRows 2 | staged |
| P-MECH | takes ≥8, lines=takes, before 0, ≤1/day; narrow fires ≥3 on ≥2 seeds, scope counters nest | takes **21** (7/8 seeds), lines 21, before 0; fires **11** in 3 rows / 2 seeds, narrowChecks 11, eligibleChecks 13 | pass |
| P-GATE | out-of-scope fires 0 both legs, before fires 0 | 0 / 0 / 0 | pass |
| P-KILLS | w4+ kills Δ ≥ 0 | **20 → 17 (Δ −3)**; expedition w4+ vKill 1 → 3 (+2) reported | **FAIL** |
| P-GUARD | lead Δ ≤ +1, lost Δ ≤ +1, vp/100d Δ ≤ +1.0 | lead (player deaths) 42 → 35 (−7), lost 1 → 2 (+1), vp 8.57 → 7.93 (−0.64) | pass |
| P-SENSE | take + stay lines read as people | pass with weakness below | pass |

Mechanism detail: holder-days 553 → 897 (+344), haven corpse-days
371 → 18 (−353) — the stranded pool drained exactly as corpsegear
priced singly. Conversion (broad denominator): eligible rows
1/2 vKill (50%) before → 3/3 (100%) after, 0 eligible vDie either
leg. Ally downs 1 → 1. Panel (pilot 8 paired, descriptive — the
communityLost bar was pooled): review_required, community loss
0.125 → 0.25 (+0.125, the single flip seed), table win rate
0.875 → 0.75 change_watch (same seed), national 0 → 0, village
deaths/100d 110.6 → 120.5 regression_watch (all-deaths diagnostic;
frozen vp guardrail −0.64 passed). `flipconfirm-b-panel.md`
attached. Telemetry vs scale-wall baseline: **recorder-refusal as
expected** (anchorCommit rows), exit 2, baseline never re-seeded.

## Wall numbers (pilot 8)

| | national | table | wins | wave4 | wave5 | median surv | lost | max standing |
|---|---|---|---|---|---|---|---|---|
| opted-out | 0/8 | — | 7/8 | 8/8 | 3/8 | 91d | 1/8 | 465 |
| default-on | 0/8 | — | 6/8 | 8/8 | 2/8 | 90d | 2/8 | 445 |

Scale wall unmoved — the flip arms hands and finishes fights; it
does not climb scale. Standing 199-pinned on 4/8 seeds both legs.

## Autopsy — why w4+ kills fell while expedition kills rose

Per-seed w4+ Δ: 123102/103/104/105 each −1, 123106 +1, rest 0.
The priced metric counts **every** wave-4+ monster death (home
defense, contests, non-expedition included): before leg staged 20
such kills against only 1 expedition vKill, so ~95% of the primary
sat outside the scope either lever can touch, and ±1-per-seed
trajectory churn swamped the +2 expedition conversion the stay
gate actually bought (123102 Valeria stays vs Influencer d48 —
fled opted-out — and Algorithm d87, kills both). Corpsegear's
pooled w4+ Δ was +4/16 on its band; narrowstay never priced this
metric (its kills were expedition vKill, +9/40). Freezing the
corpsegear definition as the combined primary was this worker's
prereg error: fair for a gear-supply lever alone, churn-dominated
for the combination at pilot n=8. That is METRIC-BROKEN, stated
plainly — and it does not rescue the verdict. The price signal is
also real and not explained away: 123108 flipped won → lost
(vp deaths 3 → 13, player deaths 1 → 6, 2 takes, no stay fires) —
the corpsegear/narrowstay knock-on shape (more armed hands, more
fights taken, village not saved), priced inside P-GUARD at +1
village / −1 win on the pilot. A corrected-prereg rerun must keep
lost/wins guardrails at least this tight.

## Sense-test (§4) — verbatim corpus lines

- Inheritance chains under defaults: 123101 Dylan takes Nathan's
  Phase blade d52, Daniel dies, Dola takes his Starfall bow d67,
  Mia takes Dylan's Phase blade d70, Aria his Starfall bow d71 —
  a village passing dead fighters' kit hand to hand, each naming
  the dead. 123105 Nora → Elijah/Bessie (Godslayer Spear +
  Starfall lance off Nora d72–73); Devon takes Zoe's Apex Bow
  d82 and Harvest Scythe d83.
- Stay lines: "Valeria looks at The Influencer, at the gear in
  their hands, and shakes their head. 'No. We are winning this.
  We stay.'" (123102 d48, killed); Meera vs The Congregation
  d66 (123103, killed). Lead + monster phrase named, once per
  fight, every fire converted.
- Weakness, audible: shape repetition without rotation memory —
  123102 three takes off Juan on consecutive days in the identical
  shape ("Juan's Godslayer Spear / Phase sling / Hardlight knife
  is in my hands now…"), 123106 Ursula/Emma same shape d63–64.
  Reads robotic at exactly the moment it should grieve. Same
  weakness corpsegear named; shape variety / taker-shape rotation
  remains the open blank.

Judgment: P-SENSE passes — people taking a dead comrade's weapon
with feeling, people choosing to stay and living — with the
repetition weakness named, not hidden.

## Village assessment

Who thrived: 123102 (Valeria's two stays, vp deaths 9 → 4, player
deaths 6 → 2, holder-days 63 → 196) and 123106 (vp 16 → 6,
w4+ +1, holder-days 44 → 128) — armed hands plus finished fights.
Who paid: 123108 (won d90 opted-out → lost d89 default-on; the
flip seed) and 123101 (lost both legs, d80 → d74 despite 6 takes
and holder-days 20 → 65 — gear arrived, village died anyway).
123107 never staged contact (0 takes, 0 eligible rows, legs
identical, won both) — pool-bound contact, named honestly.
Knowledge missing unchanged at scale (national 0/8, standing
199-pinned half the band). Blanks: filled — combined-flip
mechanism priced in the wild under true defaults (unset env,
21 takes + 11 fires, scope-clean); documented — churn-dominated
primary, 123108 price flip, take-shape repetition. The flip
decision itself stays open: both levers remain GO-priced singly
and flip candidates, but defaults stay OFF until a fresh prereg
prices the combination on a scope-true primary (expedition vKill
+ conversion, w4+ monster deaths reported beside) with the
lost/wins guardrails kept.

## Metric review (§14)

The bars held as frozen and the NO-GO stands on them. The primary
was the wrong instrument for the combination (above): recommend
next prereg freeze expedition wave-4+ vKill Δ (pilot ≥0, pooled
≥+2) as primary with conversion share beside, w4+ monster-death
kills demoted to reported, mechanism/guardrail/W0 bars unchanged.
Pilot n=8 with eligibleRows 2 before is thin for the stay half —
narrowstay needed 24 pilot seeds for its pool; a combined rerun
should stage pilot 16 paired. Lead-death definition (player=true,
42 → 35) is succession-churn-heavy; expedition vDie (1 → 1) read
beside it and agreed in sign. Convergence: **killed-at-pilot**
(METRIC-BROKEN); lever pair converging singly, combined flip
parked pending corrected prereg.

## Proof + incidents

Pre-corpus (flip build): `test-flipconfirm-b.js` 44/44 +
analyzer selftest 10/10 (default-on both levers, opt-outs
byte-identical, broad band fight); inherited `test-corpsegear-b`
46/46, `test-gearvoice-b` 64/64, `test-fleestay-b` 674,
`test-narrowstay-b` 766 — inherited test edits disclosed: env
pins only where unset changed meaning (corpsegear off leg pinned
`=0`; fleestay/narrowstay unset legs re-asserted as narrow-default
byte-identity; gearvoice pinned `CORPSEGEAR=0` so notices aren't
pre-empted by takes), no assertion weakened. Post-revert:
`test-flipconfirm-b.js` 46/46 rewritten to pin restored defaults
(unset inert both levers, opt-ins fire, broad band); inherited
tests restored to master versions and re-run green post-corpus:
corpsegear 46/46, gearvoice 64/64, fleestay 667, narrowstay 759. Index clobber after prereg + build commits,
repaired via ls-tree -r pipe each time; heartbeat flock timed out
once under sibling load (skipped, retried). Master moved mid-run
(journey-scale r317); branch stays on assigned base 61760ad42,
coordinator rebases at merge — corpus anchor 34c4b0a79.

## Files

Prereg `sim-flipconfirm-b-prereg.md` (15451410f); build
`34c4b0a79` [needs-eyes] (flip + driver/analyzer/panel builder/
proof + inherited env pins); corpora
`perseed-flipconfirm-b-{before,after}/` (8+8, pilot only —
confirm unrun); `flipconfirm-b-pilot.json` (PILOT-NO-GO); panel
`flipconfirm-b-panel.md` + `.json` + `-{before,after}.json.gz`.
Revert commit restores defaults OFF (evidence-only landing); no
push/bump/merge by worker — coordinator merges.
