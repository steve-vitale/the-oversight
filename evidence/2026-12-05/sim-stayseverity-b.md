# sim-stayseverity-b — evidence (severity-calibrated narrow-stay voice)

**Verdict: GO pooled** (frozen prereg §5,
`sim-stayseverity-b-prereg.md` 537363fa2). Inside
`FLEESTAY=narrow`, the stay line now calibrates its words to how
hurt each described person actually is: **9 voiced narrow fires
pooled, 9 wound-stay opportunities, 9 severity-appropriate lines
on 5 seeds** (pilot 7/7 on 4 seeds, confirm-only 2/2),
**0 overclaims** by the frozen tier definition, 0 false wound
claims, 0 clean-winning claims, light-tier person described on
3 lines, heavy-tier on 3 lines with strong wording every time,
before leg 9/9 exact old stayvoice shapes. **Identity exact:
16/16 seeds byte-identical except stay voice** (sayDiff 9 = 9
both/companion/speaker voiced; wall identical both legs). Per
the frozen enablement rule, `STAYSEVERITY` default-on-inside-
narrow **stands as built**; `STAYSEVERITY=0` restores the exact
stayvoice lines, broad `FLEESTAY=1` and `STAYVOICE=0` keep the
exact old single line, `FLEESTAY` default OFF unchanged (default
game byte-identical — the stay never fires).

Pilot 124501–124508 + confirm 124509–124516 paired (16),
competent verbatim, 120d death-aware win-truncated,
`FLEESTAY=narrow` + `STAYVOICE` unset BOTH legs, before
`STAYSEVERITY=0`, after `STAYSEVERITY` UNSET, substrate pins both
legs per prereg §3 (GEARACCESS/HOLDERLAUNCH pair =1,
LEADSHIELD=0, etc.), CORPSEGEAR/GRANTVOICE/GEARVOICE/SITVERB/
COURT_ANSWER default ON unset both legs. Base master `137e1fe28`,
prereg `537363fa2`, build `561fe8ac1` [needs-eyes]. Validity
clean pooled: seed sets exact, env labels exact all 32 files
(fleestay `narrow`/`narrow`, stayvoice null/null, stayseverity
`0`/null, corpsegear/grantvoice/gearvoice/sitverb/court-answer
null/null), arm exact, anchor `561fe8ac1` all files, 0 instrument
errors, `allFights` every file, expW4 fires `allFights` =
`w4dmgFights` sum, every voiced fire carries a `voice` record
with member wound state + severity tiers matching recomputation.
Freshness: 0 hits 124501–124516 (preregs + tracker + findings +
perseed dirs) before naming; band now used/reserved in full.

## Frozen bars — exact numbers

Pilot 124501–124508 (judged before confirm spend):

| Bar | Rule | Result | Pass |
|---|---|---|---|
| Insufficient | voiced ≥3 and wound opportunities >0 | voiced 7, opportunities 7 | staged |
| P-MECH | severity-appropriate ≥3 on ≥2 seeds; every wound-stay appropriate; 0 overclaims; 0 false; 0 clean-winning; before old shapes | **7 on 4 seeds**, 7/7, overclaims 0, false 0, clean-winning 0, before 7/7 old shapes; light-described 3, heavy-described 2 | pass |
| P-IDENTITY | byte-identical except voice; sayDiff = both/companion/speaker voiced | identical 8/8, sayDiff 7 = 7 | pass |
| P-GATE | out-of-scope fires 0; narrowChecks ≥ fires ≤ eligibleChecks | 0 out-of-scope both legs; counters nest | pass |
| P-SENSE | words match actual hurt | pass, weaknesses below | pass |

Pooled 16 (confirm-only beside: voiced 2, appropriate 2/2,
identity 8/8 — thin confirm, reported not judged):

| Bar | Rule | Result | Pass |
|---|---|---|---|
| Insufficient | voiced ≥5, opportunities >0, light-described ≥2 | voiced 9, opportunities 9, light-described **3** | staged |
| MECH | severity-appropriate ≥6 on ≥2 seeds; every wound-stay appropriate; 0 overclaims; 0 false; 0 clean-winning | **9 on 5 seeds**, 9/9, overclaims 0, false 0, clean-winning 0, missed 0, kind mismatch 0, severity-record mismatch 0 | pass |
| IDENTITY | byte-identical except voice pooled; wall identical | identical **16/16**, sayDiff 9 = 9, stay lines 9=9 | pass |
| GATE | as P-GATE pooled | out-of-scope 0 both legs | pass |
| PANEL | panel attached, zero-delta expected, review_required screen ok | all observed deltas **0**, review_required (unobserved metrics) | pass |
| SENSE | pooled lines' words fit the wounds | pass, weaknesses below | pass |

Tier mix pooled (all kind `both`): hurt+heavy 3, hurt+hurt 3,
hurt+light 2, light+light 1. Eligible conversion beside
(identity, both legs): 10 rows, vKill 7 / vFlee 3 / vDie 0
(70.0%).

## Wall numbers (identical both legs — identity)

| | national | table | wins | wave4 | wave5 | median surv | lost | max standing |
|---|---|---|---|---|---|---|---|---|
| pilot (8) | 0/8 | — | 6/8 | 7/8 | 1/8 | 94d | 2/8 | 785 |
| pooled (16) | 0/16 | — | 14/16 | 15/16 | 5/16 | 91d | 2/16 | 785 |

Scale wall unmoved by construction (voice-only, identity-proven):
national 0/16, kills 10=10, lead deaths 2=2, vp deaths/100d
7.36=7.36, ally downs 3=3. This arm calibrates register inside
the opt-in; it does not climb scale and does not re-price the
stay decision or any default flip.

## Balanced panel (§15) + telemetry

`stayseverity-b-panel.md` attached (16 paired pooled,
review_required screen only): every observed metric delta **0**
(table win rate 0.875=0.875, national 0=0, community loss
0.125=0.125, village deaths/100d 103.56=103.56) — the panel
independently confirms voice-only identity at village level.
Telemetry vs scale-wall baseline: **recorder-refusal as
expected** (anchorCommit rows, exit 2), reported as-is, baseline
never re-seeded.

## Sense-test — verbatim corpus lines (all 9 read whole, hp context)

- Light+light, the priced blank fixed: Carmine (80/100) beside
  Desmond (89) vs The Timeslot d87 (124503): "Desmond is only
  marked, and it grazed me. Not on the road home. We stay." —
  before leg over the same party said "Desmond is bleeding, I
  am bleeding". Nobody at 80–89 is bleeding; now nobody claims
  to be. They killed it.
- Light named: Giuseppe (56) beside Liam (99/100) d45 (124502):
  "It got me good. Liam is grazed. We finish this here. We
  stay." Before: "I know, Liam. I am hurt too" — Liam at 99 was
  the named hurt companion; now he is grazed, which is what 99
  means. Baglan (57) beside Diana (82) d51: "Diana is grazed,
  and it got me good." Before: "Diana is bleeding, I am
  bleeding." They fled anyway; the words promised resolve, not
  victory.
- Heavy strong: Ashanti (56) beside Sam (23) d47 (124501): "I
  am hurt, and Sam is bleeding hard." Hannah (56) beside
  Chantal (37) d84 (124505): "Chantal is badly hurt. It got me
  good." Amara (72) beside Natsumi (27, Ava also 28) d74
  (124516): "I am hurt but standing, and Natsumi is bleeding
  hard." Before leg called Sam and Natsumi merely "hurt" /
  "both hurt" — the strong register now lands where the wound
  is. Two of three heavy stays killed; Hannah's party fled.
- Hurt+hurt plain: Lena (72)/Carmine (66) "Carmine is bleeding,
  and I am bleeding. We stay." — mid wounds, mid words, kill.
- Weaknesses, audible, named not hidden: (a) **clause
  repetition** — "It got me good" is the speaker-hurt clause on
  4/9 lines (different speakers; village idiom, but the pool
  leans on it), tails repeat ("We finish this here" ×2,
  "Hold on — we stay and finish this" ×2). Wider than the old
  4-shape both pool (9 lines, 9 distinct), still idiom-heavy.
  (b) **All 9 corpus lines are kind `both`** — companion-only,
  speaker, down, clean pools never staged in the wild this band
  (speaker-light staged in proof only); their calibration is
  proof-pinned, not corpus-proven. (c) Speaker-light is rare
  (1/9): the lead is usually genuinely hurt by the fire moment,
  so the light register mostly describes companions.

Judgment: SENSE passes — scratches spoken as scratches, heavy
wounds spoken strong, each person at their own register, no
numbers, no healing claim, no clean-winning claim. The old
lines over these same 9 parties overclaimed 3 light wounds and
underclaimed 3 heavy ones; both errors are gone wherever narrow
speaks.

## Village assessment

Who thrived: 124503 (3 stay lines, 3 kills, standing 785 pooled
max, wave 5), 124516 (2 stays d58/d74, both vKill — the confirm
band's whole voiced pool), 124502 (2 stays, one kill one flee,
won). Who paid: 124501 lost d65 and 124507 lost d49 at wave 3
with zero stay contact — narrow never staged there; 11/16 seeds
had no voiced stay at all (eligible pool thin, as narrowflip
priced). Knowledge missing unchanged at scale (national 0/16,
standing 199-pinned on most seeds). Blanks: filled — severity-
calibrated stay voice inside narrow, overclaim join proven,
voice-only identity proven in corpus and panel; documented —
clause repetition ("It got me good" 4/9), both-only corpus
kinds, speaker-light rarity.

## Metric review (§14)

Bars held as frozen; GO stands on them, no re-score. Notes:
(1) **The light-described ≥2 pooled floor was the right
insufficient rule** — it staged at 3, all in the pilot; the
confirm band voiced only 2 lines (both hurt/heavy), so a
confirm-only judgment would have been insufficient-data. Pooled
judging as frozen is what carries the verdict, stated plainly.
(2) Tier thresholds 0.80/0.40 produced no boundary disputes in
corpus (nearest light 80 exactly, Carmine — "grazed" at 80
reads right; nearest heavy 37, "badly hurt" reads right).
(3) Identity sayDiff definition (both/companion/speaker count)
held exactly because down/clean never staged; had they staged,
unchanged down/clean lines would still satisfy it by
construction. (4) Two instrument bugs caught pre-corpus by the
proof, not the corpus: signed-shift hash picks (`>>` on a
uint32 hash → negative clause index, crash on first staged
fight) and speaker-down tier clause lookup; both fixed in the
build commit, proof 75/75 after. Convergence: **converged for
stay voice register at narrow scope** — severity blank filled;
residual clause repetition is polish, not another voice arm.

## Proof + incidents

Pre-corpus: `test-stayseverity-b.js` **75/75** (both light+hurt,
both heavy, both light+light, speaker-light, down staged with
encounter gear and read verbatim above-board; speaker-heavy did
not stage in search range — heavy speaker covered by both-heavy
at 23/100, stated; 0 overclaims per staged line via analyzer
join; STAYSEVERITY=0 exact stayvoice shape + severity recording
identical + non-stay log byte-identical; rotation ≥3 distinct
lines across days + per-day voice-only pairs; STAYVOICE=0 and
broad exact old single line; FLEESTAY unset byte-identical) +
analyzer selftest 26/26 (tier boundaries, each overclaim clause,
heavy floor, before-shape detection, identity diff). Inherited
pre/post, unedited: `test-stayvoice-b.js` 60/60 both times. No
env pins needed. Index clobber after prereg + build commits,
repaired via ls-tree -r pipe each time, status verified clean on
completed runs. No master movement observed during the run
(base `137e1fe28`; branch not rebased mid-arm).

## Files

Prereg `sim-stayseverity-b-prereg.md` (`537363fa2`); build
`561fe8ac1` [needs-eyes] (`STAYSEVERITY` in
`src/js/fieldFights.js`, default ON inside narrow+stayvoice;
driver/analyzer/panel builder/proof); corpora
`perseed-stayseverity-b-{before,after}/` (8+8),
`perseed-stayseverity-b-confirm-{before,after}/` (8+8);
`stayseverity-b-pilot.json` (PILOT-GO),
`stayseverity-b-analysis.json` (GO pooled, confirm-only beside);
panel `stayseverity-b-panel.md` + `.json` + `-{before,after}.json.gz`.
No push/bump/merge by worker — coordinator merges --ff-only
after rebase+proof re-run; `STAYSEVERITY` default-on-inside-
narrow stands per frozen enablement, `FLEESTAY` default OFF
untouched.

## Findings to append (coordinator appends; worker does not edit hidden_files)

- [open] 2026-12-05 — stay voice — severity calibration landed GO (sim-stayseverity-b): light wounds no longer voiced as bleeding, heavy wounds strong; residual clause repetition "It got me good" 4/9 corpus lines, tails repeat — polish only, not another voice arm (evidence/2026-12-05/sim-stayseverity-b.md).
- [open] 2026-12-05 — stay voice — corpus kinds are both-only again (9/9); companion/speaker/down/clean severity pools proof-pinned only, speaker-light rare in wild (1/9) (sim-stayseverity-b).
