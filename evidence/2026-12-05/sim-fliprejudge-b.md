# sim-fliprejudge-b — evidence (combined flip re-judged: CORPSEGEAR + FLEESTAY=narrow defaults ON, corrected primary)

**Verdict: PILOT-NO-GO, killed-at-pilot** (frozen prereg §5,
`sim-fliprejudge-b-prereg.md` e46b597af). The corrected primary
passed — **expedition wave-4+ vKill 4 → 6 (Δ +2, pilot bar ≥0)**,
both mechanisms fired scope-clean — but the absolute guardrails
failed: **lead (player) deaths 25 → 30 (Δ +5, bar ≤+1)** and
**vp deaths/100d 8.11 → 9.14 (Δ +1.03, bar ≤+1.0)**; villages lost
1 → 1 passed. Metric binding (§14): confirm 123309–123316 unrun,
and per the frozen enablement rule the flip is **reverted** in a
follow-up commit on this branch (defaults back OFF, opt-ins
unchanged), evidence-only landing. Kill taxonomy (§14a):
**CONCEPT-DEAD at combined-default scope under absolute pricing**
— mechanism staged, primary fair and passed, price failed; not
metric-broken, and not a verdict on either lever singly (both
remain GO-priced opt-ins). This is the second combined-flip pilot
refusal, on a different bar than flipconfirm's: the kills were
real this time, the bodies were too.

Pilot 123301–123308 paired, competent verbatim, 120d death-aware
win-truncated, before `CORPSEGEAR=0 FLEESTAY=0` (both opted out),
after both UNSET (default-on leg), substrate pins identical both
legs per prereg §3 (GEARACCESS/HOLDERLAUNCH pair =1, LEADSHIELD=0,
etc.), `GRANTVOICE=0` pinned both legs (sibling grantvoice
isolation; code absent on base, pin inert, recorded exact),
SITVERB/COURT_ANSWER/GEARVOICE default ON unset. Base master
`fbff8bcfa`, prereg `e46b597af`, build `82a42de0f` [needs-eyes].
Validity clean: seed sets exact, env labels exact all 16 files
(before `0`/`0`, after null/null, grantvoice `0`/`0`), arm exact,
0 instrument errors, `allFights` every file, expW4 fires
cross-ledger equal, narrowChecks (10) = fires (10) ≤
eligibleChecks (16) after leg, eligible outcomes sum to
eligibleRows both legs. Freshness: 0 hits 123301–123316 (preregs +
tracker + findings + perseed dirs); 123309–123316 named in prereg
= reserved, confirm unrun.

## Frozen bars — exact numbers (pilot, Δ = default-on − opted-out)

| Bar | Rule | Result | Pass |
|---|---|---|---|
| Insufficient | pool staged ≥4/8 and eligibleRows >0 | pool 7/8, eligibleRows 5 | staged |
| P-MECH | takes ≥8, lines=takes, before 0, ≤1/day; narrow fires ≥3 on ≥2 seeds, scope counters nest | takes **19** (6/8 seeds), lines 19, before 0; fires **10** in 3 rows / 2 seeds, narrowChecks 10, eligibleChecks 16 | pass |
| P-GATE | out-of-scope fires 0 both legs, before fires 0 | 0 / 0 / 0 | pass |
| P-KILLS | expedition w4+ vKill Δ ≥ 0 | **4 → 6 (Δ +2)**; conversion 2/5 (40.0%) → 2/6 (33.3%) beside; w4+ monster-death kills 21 → 25 (+4) reported | pass |
| P-GUARD | lead Δ ≤ +1, lost Δ ≤ +1, vp/100d Δ ≤ +1.0 (absolute) | lead **25 → 30 (+5)**, lost 1 → 1 (0), vp **8.11 → 9.14 (+1.03)** | **FAIL** |
| P-SENSE | take + stay lines read as people | pass with weakness below | pass |

Mechanism detail: holder-days 988 → 1311 (+323), haven
corpse-days 442 → 33 (−409) — the stranded pool drained as
corpsegear priced singly. Stay rows: 3 voiced, 2 converted to
vKill (123302 Grace vs Timeslot d76, 123306 Michelle vs Suburb
d75), 1 stayed then fled anyway (123302 Petra vs Reunion d70 —
the stay bought rounds, not the kill, nobody died: eligible vDie
0 both legs, expedition lead deaths 2 → 1). Eligible conversion
share fell despite that (denominator grew 5 → 6 rows, eligible
kills flat 2 → 2; the +2 expedition kills came partly outside the
eligible subset — armed hands winning fights the stay gate never
priced). Ally downs 1 → 1. Panel (pilot 8 paired, descriptive —
communityLost bar was pooled): review_required, community loss
0.125 → 0.125 (0), table win rate 0.875 → 0.875, national 0 → 0,
village deaths/100d 91.7 → 95.5 regression_watch (all-deaths
diagnostic, corroborating the vp guardrail breach in sign).
`fliprejudge-b-panel.md` attached. Telemetry vs scale-wall
baseline: **recorder-refusal as expected** (anchorCommit rows),
exit 2, baseline never re-seeded.

## Wall numbers (pilot 8)

| | national | table | wins | wave4 | wave5 | median surv | lost | max standing |
|---|---|---|---|---|---|---|---|---|
| opted-out | 0/8 | — | 7/8 | 8/8 | 5/8 | 90d | 1/8 | 540 |
| default-on | 0/8 | — | 7/8 | 8/8 | 4/8 | 96d | 1/8 | 655 |

Scale wall unmoved — the flip arms hands and finishes fights; it
does not climb scale. Wins/lost identical both legs; the price
showed up in bodies, not villages, this band.

## Autopsy — where the +5 lead deaths sat

Per-seed lead Δ: 123303 +3 (3→6, vp 6→11, 1 take, no stay fires,
won both legs d90→d96), 123307 +3 (4→7, vp 10→16, 5 takes, won
both), 123308 +1 (5→6, standing 365→199, wave5 lost), offset by
123301 −1, 123302 −1, 123306 −1. The breach is concentrated, not
diffuse: two villages that won anyway paid 3 extra player deaths
each with more armed hands in more fights — the corpsegear/
narrowstay knock-on shape flipconfirm named at 123108, here
without the village flip. Expedition vDie fell (2→1) and no
eligible-row death occurred, so the price is not fatal stays; it
is trajectory churn in the direction of more fighting, priced
absolute exactly as the prereg froze it (fleestay2 review: villages
lost is villages lost — and by the same rule, lead deaths are lead
deaths; per-conversion pricing, +5 lead for +2 expedition kills,
is descriptive only and rescues nothing). 123304 lost both legs
(d65→d55, 6 takes — the Phase sling passed Victor→Grace→Dmitri→
Hazel→Hassan as each holder died; gear arrived, village died
faster). 123305 never staged contact (0 takes, 0 fires, legs
identical, won both).

## Sense-test (§4) — verbatim corpus lines

- Inheritance chains under defaults: 123302 Poojitha takes
  Wanjiru's Phase blade d38, dies, Grace takes it d47, Petra
  takes Poojitha's Starfall bow d48. 123307 Ruth's Phase sling →
  Raj d65, her Harvest Scythe → Josué d66 → Noluthando (off
  Sanne) d72 → Olivia (off Josué) d74 → Raj (off Olivia) d91 —
  one scythe, four dead holders named in turn. 123301 DeShawn →
  Najwa → Sanne, same Phase sling.
- Stay lines: "Grace looks at The Timeslot, at the gear in their
  hands, and shakes their head. 'No. We are winning this. We
  stay.'" (123302 d76, killed); Michelle vs The Suburb d75
  (123306, killed); Petra vs Loud-Eyes d70 (123302, stayed, then
  fled — the line promised more than the fight delivered, but
  nobody died for it).
- Weakness, audible, unchanged from both predecessors: shape
  repetition without rotation memory — 123304 three consecutive
  takes in the identical shape ("Grace's / Dmitri's / Hazel's
  Phase sling is in my hands now. It should have stayed with
  them…"), 123302 same shape d47–48. Reads robotic at exactly
  the moment it should grieve. Shape variety / taker-shape
  rotation remains the open blank.

Judgment: P-SENSE passes — people taking a dead comrade's weapon
with feeling, people choosing to stay and mostly living — with
the repetition weakness named, not hidden. Sense was not the
failure; price was.

## Village assessment

Who thrived: 123302 (expedition kills 1→2, standing 540→655,
lead −1, vp 6→5 — the flip working as designed) and 123306
(stay kill, lead −1, vp 5→3, no takes needed). Who paid: 123303
and 123307 (won both legs, +3 lead deaths each — victories bought
with more funerals) and 123304 (lost both, faster under defaults
despite 6 takes). Knowledge missing unchanged at scale (national
0/8, standing 199-pinned on 2/8 before, 3/8 after). Blanks:
filled — combined flip priced on the scope-true primary with
absolute guardrails, mechanism confirmed in the wild under true
defaults (19 takes + 10 fires, scope-clean, expedition kills +2,
w4+ monster deaths +4 reported); documented — absolute price
breach concentrated in two winning villages, conversion share
falling while expedition kills rose (eligible subset is not the
whole kill story), take-shape repetition. The flip decision is
now answered twice at pilot: defaults stay OFF. Either lever
singly, or the pair at a narrower scope / with a village-state
gate on takes, is a new prereg — not a third re-judge of this
combination at this scope.

## Metric review (§14)

The bars held as frozen and the NO-GO stands on them. The
corrected primary did its job: expedition vKill +2 with
conversion beside and w4+ monster deaths (+4) reported — on
flipconfirm's old primary this pilot would have *passed* P-KILLS
too, which is exactly why the guardrails, not the kill metric,
are the binding instrument for this combination. Lead-death
definition (player=true) is succession-churn-heavy and the +5
concentrated in two seeds; that is named here, not used as a
rescue — vp/100d (+1.03) and panel village deaths (+3.8/100d)
corroborate the direction, so this is not a metric-broken kill.
Conversion share as a bar would have failed (40.0%→33.3%) on a
6-row denominator while stay rows converted 2/3 — beside-not-bar
was the right call, confirmed. Absolute pricing was stated and
honored; per-conversion price (+2.5 lead deaths per expedition
kill gained, descriptive) is the number a future narrower-scope
prereg must beat. Convergence: **killed-at-pilot** (combined flip
concept-dead at this scope/pricing); levers converging singly as
opt-ins, defaults OFF.

## Proof + incidents

Pre-corpus (flip build): `test-fliprejudge-b.js` 45/45 +
analyzer selftest 12/12 (default-on both levers, opt-outs
byte-identical, broad band fight, GRANTVOICE pin refusal,
corrected-primary selftest incl. w4+ Δ −5 not failing the bar);
inherited `test-corpsegear-b` 46/46, `test-gearvoice-b` 64/64,
`test-fleestay-b` 674, `test-narrowstay-b` 766 — inherited test
edits disclosed: env pins only where unset changed meaning
(corpsegear off leg pinned `=0`; fleestay/narrowstay unset legs
re-asserted as narrow-default byte-identity; gearvoice pinned
`CORPSEGEAR=0`), no assertion weakened. Post-revert:
`test-fliprejudge-b.js` 47/47 rewritten to pin restored defaults
(unset inert both levers, opt-ins fire, broad band, GRANTVOICE
refusal); inherited tests restored to master versions and re-run
green post-corpus: corpsegear 46/46, gearvoice 64/64, fleestay
667, narrowstay 759. Index clobber after prereg + build commits,
repaired via ls-tree -r pipe each time; heartbeat flock timed out
repeatedly under sibling load (skipped, retried). Master did not
move during the run (still `fbff8bcfa` at closeout); corpus
anchor `82a42de0f`, legs paired on one base, GRANTVOICE never
landed mid-corpus.

## Files

Prereg `sim-fliprejudge-b-prereg.md` (e46b597af); build
`82a42de0f` [needs-eyes] (flip + driver/analyzer/panel builder/
proof + inherited env pins); corpora
`perseed-fliprejudge-b-{before,after}/` (8+8, pilot only —
confirm unrun); `fliprejudge-b-pilot.json` (PILOT-NO-GO); panel
`fliprejudge-b-panel.md` + `.json` + `-{before,after}.json.gz`.
Revert commit restores defaults OFF (evidence-only landing); no
push/bump/merge by worker — coordinator merges.
