# sim-flipproof-b — evidence (instrument repair: flipconfirm/fliprejudge proofs pin current substrate)

**Verdict: GO** (frozen prereg `sim-flipproof-b-prereg.md` 023df6e42;
build 63905a473). Both stale-red suites repaired to current truth
and green with MORE assertions than before (flipconfirm 46 → **51**,
fliprejudge 47 → **52**, each + analyzer selftest 10/12 unchanged);
new substrate-pin proof `test-flipproof-b.js` **56 checks PASS**
incl. broken-control and both repaired suites as subprocesses;
pilot corpus C-MECH pass (default-leg takes **27**, lines=takes,
7/8 seeds, control 0; stay fires **0** both legs). No src/js, no
scripts/policies touched. Convergence: **converged** (instrument
repair; substrate defaults behave as corpseflip/narrowflip settled).

## Stale assertions enumerated (old premise → current truth → rewrite)

Identical in both suites unless noted:

1. Source pin `CORPSEGEAR === '1'` opt-in restored, default OFF →
   corpseflip flipped default ON, gate is `=== '0'` opt-out in
   villager-build.js → pin replaced by opt-out-present +
   opt-in-absent (+1 assertion). This was the red line (both suites
   exit 1 here pre-repair, demonstrated on HEAD versions).
2. FLEESTAY narrow pin labeled "default OFF restored" → narrowflip
   settled default OFF after pricing narrow singly → label
   "settled" + absence pin for the dead `FLEESTAY === '0'` gate
   term (+1). Broad `=1` and margin >=2.0 pins were still true,
   kept.
3. Corpse block: "unset inert" (2 assertions) + "=1 opt-in fires"
   (5) → unset is now the firing leg → unset block expanded to the
   full fire proof (voiced, weapon+dead named no tier, equipped,
   corpse item removed, tele once = 5), =1 demoted to
   explicit-unchanged (4, tele count 2), =0 opt-out block kept
   verbatim except tele expectation 1 → 2. Net +2, coverage
   strictly wider (unset behavior now asserted, not assumed inert).
4. Stay labels "default OFF restored" / "stay fires with env unset"
   (the latter was already mislabeled — env was =narrow) → settled
   wording; behavior assertions unchanged and still true (narrow
   fires voiced once, unset inert byte-identical to =0, broad band
   [1.25,2) fires / narrow inert).
5. Driver refusals: empty-env, after+FLEESTAY-set, after+CORPSEGEAR-
   set, before-without-opt-outs (fliprejudge also GRANTVOICE-pin)
   all still refuse for their stated reasons — kept. But the old
   flip drivers' FLEESTAY_PRESENT regex demands the dead
   `FLEESTAY === '0'` gate term, so they now refuse even their own
   valid after-leg env (both unset = today's defaults). Drivers are
   outside this arm's assigned area and were NOT edited; instead
   each suite gained the equivalent current-substrate pin (+1):
   valid current-default env refused by the stale driver, labeled
   as such — the dead instrument is loud, not silently trusted.
   Residual: flipconfirm/fliprejudge drivers+analyzers remain
   historical instruments; do not run corpora on them.
6. Analyzer selftests (10/12) still pass unchanged — their frozen
   bars are historical judgments, not substrate pins; kept.

Red-green: pre-repair both exit 1 at assertion 4 (source pin);
post-repair 51/52 exit 0, re-run post-corpus via test-flipproof-b
subprocesses. Inherited, unedited, re-run green: test-corpsegear-b
46/46, test-corpseflip-b 44/44 (+15), test-narrowstay-b 759
(+23, inherited 667).

## New proof (R3)

test-flipproof-b.js 56 checks: (a) both gate shapes source-pinned
positive+absence; (b) encounter-gear fixtures (geared scholar WITH
party, hatchet+hide villagers, phase-blade ally, godslayer corpse,
herald wave-4 party): unset take fires+equips+voiced
(Kofi/Ruth Godslayer Spear line), =1 unchanged, =0 inert
byte-identity second pass; =narrow fires voiced once (margin
2.56), unset inert byte-identical to =0, broad band strike margin
1.58 fires / narrow inert; (c) broken-control: old opt-in/opt-out
pin regexes fail on current source while current pins pass on the
same source (string check only); (d) flipproof analyzer selftest
9/9 + both repaired suites subprocess exit 0; flipproof driver
refusals incl. control-leg shape.

## Corpus (pilot 125401–125408, 120d competent, paired)

Default leg both UNSET vs control CORPSEGEAR=0 FLEESTAY=0, cloned
corpseflip driver/analyzer/panel, substrate pins identical both
legs, anchor 63905a473 all 16 files, env labels exact
(null/null vs 0/0), 0 instrument errors, validity clean.

| Bar | Rule | Result | Pass |
|---|---|---|---|
| C-MECH | default takes >0 (target ≥8), lines=takes, ≤1/day, control 0; stay fires 0 both | takes **27** (7/8 seeds), lines 27, cadence+truth ok, control 0; fires 0/0; holder-days 679→885 (+206), haven corpse-days 459→32 (−427) | pass |
| C-WALL | descriptive | below | reported |
| C-PANEL | compare attached | review_required, below | reported |
| C-SENSE | take lines read as people | pass, weakness below | pass |

Wall (8 paired): national 0/8 both, table — (win rate 6/8 both),
wave4 8/8 both, wave5 1/8 → 2/8, median survival 94d → 92d,
villages lost 1/8 → 2/8, max standing 360 → 425. Descriptive
beside: expedition w4+ vKill 0 → 2, w4+ monster-death kills
8 → 15, lead deaths 25 → 32, vp/100d 6.68 → 8.22 — the
corpsegear knock-on shape (more armed hands, more fights) on a
fresh band; NOT a flip re-price (corpseflip pooled GO stands on
its frozen bars; this pilot's frozen primary was substrate
behavior). Panel: review_required — table win 0.75→0.75,
national 0→0, community loss 0.125→0.25 regression_watch (the
125404 flip below), village deaths/100d 83.8→93.9
regression_signal (all-deaths diagnostic incl. monster deaths,
w4+ kills 8→15). `flipproof-b-panel.md` attached. Telemetry vs
scale-wall baseline: **recorder-refusal as expected**
(anchorCommit rows), exit 2, baseline never re-seeded.

Village assessment: 125401 thrived under defaults (7 takes,
standing 199→425, wave5 unlocked, both expedition kills);
125407 identical both legs (0 takes, won d97, standing 360 —
pool never staged); 125404 paid (survived 120d control → lost
d88 default despite 5 takes, Grace stripping Peyton's kit d55–56
and the village falling anyway); 125406 lost d60 both legs
(7 takes, gear arrived, village died). Scale wall unmoved
(national 0/8, standing 199-pinned 5/8 default leg). Sense:
27 take lines, dead named every line, shapes rotating
("Off Raj's hands… I hate that I'm the one holding it" Maeve
d55; "My hands shook doing it" Brunhilde/Nathan consecutive
days d51–52 different speakers — the known cross-speaker idiom
weakness, unchanged). Blanks filled: both proofs truthful again,
substrate pinned with broken-control, defaults verified in
honest play. Documented: stale flip drivers (above), 125404
price flip on this band.

## Metric review (§14)

Bars held as frozen; GO on them. C-MECH was the right primary for
an instrument repair — it asks whether shipped defaults do what
the settled flips claim, and 27 takes / 0 stay fires answers it
without re-pricing either flip on n=8. The wall/panel price
signals (lead +7, vp +1.54, lost +1) are reported beside, not
judged: re-litigating corpseflip's pooled GO would need its own
prereg at pooled scale, and this band's signs are consistent with
the known knock-on, not a new mechanism. Assertion-count
accounting (+5/suite, each enumerated) is the anti-weakening
instrument and it held.

## Files / incidents

Prereg 023df6e42; build 63905a473 (repaired suites + flipproof
proof/driver/analyzer/panel builder); corpora
perseed-flipproof-b-{before,after}/ (8+8); flipproof-b-pilot.json
(PILOT-GO-pending-sense, sense judged above); panel md/json/gz
pair. Index clobber after prereg + build commits, repaired via
ls-tree -r pipe each time, status verified clean on completed
runs. Corpus legs split 4 parallel processes each, all exit 0,
no overwrite re-runs. No push/bump/merge — coordinator merges.
