# sim-stayvoice-b — evidence (wound-aware narrow-stay voice)

**Verdict: GO pooled** (frozen prereg §5,
`sim-stayvoice-b-prereg.md` 8ed215fb2). Inside `FLEESTAY=narrow`,
the stay line now tells the truth about the party's wounds:
**18 voiced narrow fires pooled, 18 wound-stay opportunities,
18 wound-aware lines on 9 seeds** (pilot 5/5 on 4 seeds,
confirm-only 13/13), every wound-stay voiced wound-aware,
**0 false wound claims, 0 clean-winning claims on wound-stays,
0 missed wounds**, before leg 18/18 exact old single line.
**Identity exact: 16/16 seeds byte-identical except stay voice**
(sayDiff 18 = 18 wound-aware + 0 rotated-clean; fires/kills/
deaths/wins/standing/wall identical both legs). Per the frozen
enablement rule, `STAYVOICE` default-on-inside-narrow **stands as
built**; `STAYVOICE=0` restores the exact old line, broad
`FLEESTAY=1` keeps the exact old line, `FLEESTAY` default OFF
unchanged (default game byte-identical — the stay never fires).

Pilot 124201–124208 + confirm 124209–124216 paired (16),
competent verbatim, 120d death-aware win-truncated, `FLEESTAY=
narrow` BOTH legs, before `STAYVOICE=0`, after `STAYVOICE` UNSET,
substrate pins both legs per prereg §3 (GEARACCESS/HOLDERLAUNCH
pair =1, LEADSHIELD=0, etc.), CORPSEGEAR/GRANTVOICE/GEARVOICE/
SITVERB/COURT_ANSWER default ON unset both legs. Base master
`52bcbf5e0`, prereg `8ed215fb2`, build `3980a8fcd` [needs-eyes].
Validity clean pooled: seed sets exact, env labels exact all 32
files (fleestay `narrow`/`narrow`, stayvoice `0`/null, corpsegear/
grantvoice/gearvoice/sitverb/court-answer null/null), arm exact,
anchor `3980a8fcd` all files, 0 instrument errors, `allFights`
every file, expW4 fires `allFights` = `w4dmgFights` sum, every
voiced fire carries a `voice` record with member wound state.
Freshness: 0 hits 124201–124216 (preregs + tracker + findings +
perseed dirs) before naming; band now used/reserved in full.

## Frozen bars — exact numbers

Pilot 124201–124208 (judged before confirm spend):

| Bar | Rule | Result | Pass |
|---|---|---|---|
| Insufficient | voiced ≥3 and wound opportunities >0 | voiced 5, opportunities 5 | staged |
| P-MECH | wound-aware ≥3 on ≥2 seeds; every wound-stay wound-aware; 0 false; 0 clean-winning on wound; before old | **5 on 4 seeds**, 5/5 opportunities, false 0, clean-winning 0, before 5/5 old | pass |
| P-IDENTITY | byte-identical except voice; sayDiff = wound-aware + rotated-clean | identical 8/8, sayDiff 5 = 5+0 | pass |
| P-GATE | out-of-scope fires 0; narrowChecks ≥ fires ≤ eligibleChecks | 0 out-of-scope both legs; counters nest | pass |
| P-SENSE | lines read as people beside hurt companions | pass, weaknesses below | pass |

Pooled 16 (confirm-only beside: voiced 13, wound-aware 13/13):

| Bar | Rule | Result | Pass |
|---|---|---|---|
| MECH | wound-aware ≥6 on ≥2 seeds; every wound-stay wound-aware; 0 false; 0 clean-winning | **18 on 9 seeds**, 18/18, false 0, clean-winning 0, missed 0, kind mismatch 0 | pass |
| IDENTITY | byte-identical except voice pooled; wall identical | identical **16/16**, sayDiff 18 = 18+0, stay lines 18=18 | pass |
| GATE | as P-GATE pooled | out-of-scope 0 both legs | pass |
| PANEL | panel attached, zero-delta expected, review_required screen ok | all observed deltas **0**, review_required (unobserved metrics) | pass |
| SENSE | pooled lines read as people | pass, weaknesses below | pass |

Kinds pooled: both 16, down 1, speaker 1, companion-only 0,
clean 0. Eligible conversion beside (identity, both legs):
20 rows, vKill 15 / vFlee 4 / vDie 1 (75.0%). Fires (checks)
pooled expW4 identical both legs; voiced rows are the priced unit.

## Wall numbers (identical both legs — identity)

| | national | table | wins | wave4 | wave5 | median surv | lost | max standing |
|---|---|---|---|---|---|---|---|---|
| pilot (8) | 0/8 | — | 7/8 | 8/8 | 3/8 | 90d | 1/8 | 500 |
| pooled (16) | 0/16 | — | 14/16 | 16/16 | 9/16 | 91d | 2/16 | 680 |

Scale wall unmoved by construction (voice-only, identity-proven):
national 0/16, standing 199-pinned on 7/16, kills 21=21, lead
deaths 5=5, vp deaths/100d 8.67=8.67, ally downs 8=8. This arm
fills a voice blank inside the opt-in; it does not climb scale
and does not re-price the stay decision or any default flip.

## Balanced panel (§15) + telemetry

`stayvoice-b-panel.md` attached (16 paired pooled,
review_required screen only): every observed metric delta **0**
(table win rate 0.875=0.875, national 0=0, community loss
0.125=0.125, village deaths/100d 115.07=115.07) — the panel
independently confirms voice-only identity at village level.
Telemetry vs scale-wall baseline: **recorder-refusal as
expected** (anchorCommit rows, exit 2), reported as-is, baseline
never re-seeded.

## Sense-test — verbatim corpus lines (all 18 read whole)

- Down, truthful: Nora (46hp) beside Owen down (−10) and Aroha
  at 17 vs The Timeslot d88 (124202): "No. Not with Owen on the
  ground. We stay." They stayed, then fled anyway — the line
  promised resolve, not victory, and nobody else died for it.
- Both, named: Elena/Mara (45/46) vs The Algorithm d70 (124201)
  "We are both hurt, Mara. Running hurt is how it picks us off.
  We stay." — killed it. Catalina/Gilberto (46/23) vs The Eulogy
  d37 (124205) "I know, Gilberto. I am hurt too. Hold on — we
  stay and finish this." — killed it.
- Speaker-only: Hyun-woo (61, companions untouched at 100/100)
  vs strike d70 (124209) "I am hurt. I am still standing. We
  stay." — the one corpus case where companions were whole, and
  the line correctly claims only his own wound.
- The death: Boris (14hp) vs algorithm d65 (124211) "Jude is
  hurt. So am I. We are still standing — we stay." — eligible
  vDie, the only one pooled. The line reads brave, not false:
  he was standing, Jude was hurt, and the stay killed him.
  Voice did not cause it (identity); narrow's price, already
  priced, wearing honest words.
- Weaknesses, audible, named not hidden: (a) **shape repetition**
  — both-pool shapes landed 5/5/4/2 ("I know, X. I am hurt too…"
  ×5, "X is hurt. So am I…" ×5, "We are both hurt, X…" ×4,
  bleeding ×2); Boris spoke the identical shape d63 and d65
  (hash repeat, same speaker consecutive — the prereg's stated
  no-state-write limit, observed in the wild). Different speakers
  sharing a shape reads as a village idiom; same speaker twice
  in three days reads robotic. (b) **Scratch severity** — Nora
  at 96/100 says "I am bleeding"; Marcus names Mateo (91/100)
  as the hurt companion. Truthful under hp<max, overclaimed in
  register. Severity-calibrated wording is the residual blank
  (findings appended). (c) Clean/companion-only pools never
  fired — see metric review.

Judgment: SENSE passes — people staying beside hurt companions,
naming them, no numbers, no healing claim, no clean-winning
claim over bleeding friends — with repetition and scratch
severity named. The old line over these same 18 parties
("No. We are winning this.") was the false note; it is gone
wherever narrow speaks.

## Village assessment

Who thrived: 124211 (6 eligible rows, 5 kills, standing 575,
wave 5 — Boris/Jesse parties staying and finishing, one death
priced in), 124214 (3/3 eligible kills, standing 680 pooled
max), 124209 (Hyun-woo/Nancy two stay-kills d70/d72, standing
425). Who paid: 124206 lost both legs (Vasyl stayed d74, fled,
village lost d90, standing 150) and 124212 lost with zero stay
contact — narrow never staged there. Knowledge missing unchanged
at scale (national 0/16). Blanks: filled — wound-aware stay voice
inside narrow, truthful-join proven, voice-only identity proven
in corpus and panel; documented — shape repetition incl. one
same-speaker hash repeat, scratch-severity register, clean/
companion-only pools unreachable (below).

## Metric review (§14)

Bars held as frozen; GO stands on them, no re-score. Notes:
(1) **The wound pool is the whole pool.** 18/18 voiced fires
were wound-stays, and the staged probe (950 voiced fights across
wave-4/5 monsters/kits) found the lead *always* wounded by the
round≥2 fire moment — companion-only and clean kinds never
stage in honest play. The clean-winning register the prereg
preserved is therefore defensive completeness, not a live
surface; if narrow ever flips default, the wound voice is
simply *the* stay voice, and severity calibration (scratch vs
bleeding) matters more than the clean pool. (2) **Identity was
the right co-primary**: byte-identity 16/16 + panel zero-deltas
prove voice-only stronger than any guardrail delta could.
(3) One analyzer false positive en route (down shape "on the
ground" missed the wound-word regex, pilot first read MECH
FAIL false=1) — instrument fixed + selftest case added, same
corpus re-judged PILOT-GO; the line was truthful, the regex was
wrong, disclosed here rather than silently re-run.
Convergence: **converged for stay voice at narrow scope** —
blank filled, identity proven; residual severity/repetition
items are polish for a flip prereg, not another voice arm.

## Proof + incidents

Pre-corpus: `test-stayvoice-b.js` **60/60** (both/speaker/down
staged with encounter gear and named truthfully, no numbers/
winning/healing claims; STAYVOICE=0 exact old on wounded
staging; broad exact old wounded; FLEESTAY unset byte-identical;
rotation ≥3 shapes across days, trajectory identical across
shapes; companion/clean pools pinned by source + analyzer
selftest because they do not stage honestly — probe stated in
the test) + analyzer selftest 12/12 (truthful join, false-claim
and missed-wound detection, identity diff). Inherited pre:
`test-narrowstay-b.js` 759, `test-fleestay-b.js` 667,
`test-corpseflip-b.js` 44 — no inherited edits, no env pins
needed (voice is inside narrow; broad/off paths byte-identical
by construction and proof). Post-corpus: stayvoice 60,
narrowstay 759, fleestay 667, corpseflip 44, all green.
Index clobber after prereg + build commits, repaired via
ls-tree -r pipe each time. No master movement during the run
(base `52bcbf5e0` throughout; branch not rebased mid-arm).

## Files

Prereg `sim-stayvoice-b-prereg.md` (`8ed215fb2`); build
`3980a8fcd` [needs-eyes] (`STAYVOICE` in `src/js/fieldFights.js`,
default ON inside narrow only; driver/analyzer/panel builder/
proof); corpora `perseed-stayvoice-b-{before,after}/` (8+8),
`perseed-stayvoice-b-confirm-{before,after}/` (8+8);
`stayvoice-b-pilot.json` (PILOT-GO), `stayvoice-b-analysis.json`
(GO pooled, confirm-only beside); panel `stayvoice-b-panel.md`
+ `.json` + `-{before,after}.json.gz`. No push/bump/merge by
worker — merged locally pending ship is the coordinator's call;
`STAYVOICE` default-on-inside-narrow stands per frozen
enablement, `FLEESTAY` default OFF untouched.
