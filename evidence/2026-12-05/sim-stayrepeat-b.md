# sim-stayrepeat-b — evidence (clause/tail rotation, severity narrow-stay voice)

**Verdict: GO pooled** (frozen prereg §5,
`sim-stayrepeat-b-prereg.md` 1aef3f3d2). Inside
`FLEESTAY=narrow` + severity voice, clause/tail/shape picks now
rotate by per-village least-used memory instead of a stateless
hash: **staged probe 48 fires — speaker-clause max share
45.8% → 25.0% ("It got me good" 22/48 before, 12/48 after, the
ceil bound), consecutive repeats speaker/named/tail 38/0/3 → 0/0/0**;
**corpus 14 voiced fires pooled, 13 severity-composition, 14/14
severity-appropriate, 0 overclaims**, corpus consecutive repeats
1/1/2 before → **0/0/0 after**, before leg 13/13 exact
stayseverity shapes. **Identity exact: 16/16 seeds byte-identical
except stay voice** (sayDiff 7 ≤ 13 severity-voiced; wall
identical both legs). Per the frozen enablement rule,
`STAYREPEAT` default-on-inside-narrow+severity **stands as
built**; `STAYREPEAT=0` restores the exact stayseverity lines,
broad `FLEESTAY=1` / `STAYVOICE=0` / `STAYSEVERITY=0` keep their
exact current lines, `FLEESTAY` default OFF unchanged (default
game byte-identical — the stay never fires).

Pilot 124801–124808 + confirm 124809–124816 paired (16),
competent verbatim, 120d death-aware win-truncated,
`FLEESTAY=narrow` + `STAYVOICE`/`STAYSEVERITY` unset BOTH legs,
before `STAYREPEAT=0`, after `STAYREPEAT` UNSET, substrate pins
both legs per prereg §3 (GEARACCESS/HOLDERLAUNCH pair =1,
LEADSHIELD=0, etc.), CORPSEGEAR/GRANTVOICE/PRIZEORDER/GEARVOICE/
SITVERB/COURT_ANSWER default ON unset both legs. Base master
`6bf5219ad`, prereg `1aef3f3d2`, build `fe3bc315d` [needs-eyes].
Validity clean pooled: seed sets exact, env labels exact all 32
files (fleestay `narrow`/`narrow`, stayvoice/stayseverity
null/null, stayrepeat `0`/null, corpsegear/grantvoice/
prizeorder/gearvoice/sitverb/court-answer null/null), arm exact,
anchor `fe3bc315d` all files, 0 instrument errors, `allFights`
every file, expW4 fires `allFights` = `w4dmgFights` sum, every
voiced fire carries a `voice` record with member wound state +
severity tiers + repeat indices matching recomputation/parsing.
Freshness: 0 hits 124801–124816 before naming; band now
used/reserved in full. No master movement during the run
(master `6bf5219ad` throughout; branch not rebased).

## Frozen bars — exact numbers

Staged probe (prereg §4, in proof, judged pre-corpus): geared
party, both-kind speaker-hurt stays, day 60–107, identical
sequence both legs, memory reset before after leg.

| Bar | Rule | Result | Pass |
|---|---|---|---|
| Probe fires | ≥40 both legs | 48 = 48 | pass |
| P-REPEAT consec | after speaker/named/tail consecutive = 0 | **0/0/0** (before 38/0/3) | pass |
| P-REPEAT share | after max speaker-clause share ≤ ceil(48/4)/48 = 0.25 | **0.2500** (12/48; before 0.4583, 22/48 hurt:2 "It got me good") | pass |
| P-REPEAT improvement | ≥1 axis improves, none regresses | both axes improve | pass |
| Probe severity | 0 overclaims across after sequence | 0 | pass |

Pilot 124801–124808 (judged before confirm spend):

| Bar | Rule | Result | Pass |
|---|---|---|---|
| Insufficient | severity-voiced ≥3, probe ≥40 | severity-voiced 12, probe 48 | staged |
| P-CORPUS-REPEAT | after consecutive clause/tail = 0 | **0/0/0** (before 1/1/2, 7 pairs); max speaker share 0.3333 → 0.25 beside | pass |
| P-SEVERITY | every wound-stay appropriate; 0 overclaims/false/clean-winning; before exact stayseverity | **13/13 appropriate**, overclaims 0, false 0, clean-winning 0, before shapes 12/12 severity-voiced | pass |
| P-IDENTITY | byte-identical except voice; sayDiff ≤ severity-voiced | identical 8/8, sayDiff 7 ≤ 12 | pass |
| P-GATE | out-of-scope fires 0; counters nest | 0 out-of-scope both legs; nest | pass |
| P-SENSE | words fit wounds, no one-script feel | pass, weaknesses below | pass |

Pooled 16 (confirm-only beside: voiced 1, severity-voiced 1,
identity 8/8, sayDiff 0 — thin confirm, reported not judged;
confirm band staged almost no narrow contact):

| Bar | Rule | Result | Pass |
|---|---|---|---|
| Insufficient | severity-voiced ≥5 | **13** | staged |
| REPEAT | probe as above; corpus consecutive = 0 pooled | probe pass; corpus after **0/0/0** (before 1/1/2); distinct lines 13 = 13; max speaker share 0.3077 = 0.3077 beside (clause changes hurt:1 → hurt:3), named 0.2308 = 0.2308, tail 0.3077 → 0.2308 | pass |
| SEVERITY | as P-SEVERITY pooled | **14/14 appropriate**, overclaims 0 both legs, light-described 2, heavy-described 7 | pass |
| IDENTITY | as P-IDENTITY pooled | identical **16/16**, sayDiff 7 ≤ 13, stay lines 14 = 14 | pass |
| GATE | as P-GATE pooled | out-of-scope 0 both legs | pass |
| PANEL | panel attached, zero-delta expected, review_required screen ok | all observed deltas **0**, review_required (unobserved metrics) | pass |
| SENSE | pooled lines + probe sequence | pass, weaknesses below | pass |

Tier mix pooled: both hurt+heavy 5, hurt+hurt 4, hurt+light 1,
light+hurt 1, heavy+heavy 1, heavy+hurt 1, down 1. Eligible
conversion beside (identity, both legs): 16 rows, vKill 12 /
vFlee 4 / vDie 0 (75.0%).

Why the hash repeated, measured: in the probe the speaker clause
was "It got me good" on 22/48 days and repeated consecutively
38/47 pairs — the hash key's day digit barely moves the
`(hash>>>3)%4` pick for a fixed speaker/monster/kind/temperament,
so the same speaker in the same kind of fight says the same
clause day after day. That is the stayseverity 4/9 corpus
clustering mechanism, not bad luck. Rotation removes it by
construction: counts per slot differ by ≤1, last pick excluded,
so consecutive picks in a slot cannot repeat and share is capped
at the ceil bound.

## Wall numbers (identical both legs — identity)

| | national | table | wins | wave4 | wave5 | median surv | lost | max standing |
|---|---|---|---|---|---|---|---|---|
| pilot (8) | 0/8 | — | 8/8 | 8/8 | 6/8 | 90d | 0/8 | 755 |
| pooled (16) | 0/16 | — | 15/16 | 16/16 | 6/16 | 91d | 1/16 | 755 |

Scale wall unmoved by construction (voice-only, identity-proven):
national 0/16, kills 14=14, lead deaths 3=3, vp deaths/100d
6.85=6.85, ally downs 3=3. This arm de-repeats the voice inside
the opt-in; it does not climb scale and does not re-price the
stay decision or any default flip.

## Balanced panel (§15) + telemetry

`stayrepeat-b-panel.md` attached (16 paired pooled,
review_required screen only): every observed metric delta **0**
(table win rate 0.9375=0.9375, national 0=0, community loss
0.0625=0.0625, village deaths/100d 102.01=102.01) — the panel
independently confirms voice-only identity at village level.
Telemetry vs scale-wall baseline: **recorder-refusal as
expected** (anchorCommit rows, exit 2), reported as-is, baseline
never re-seeded.

## Sense-test — verbatim lines (all 14 corpus read whole, hp context)

Changed lines (7), before → after over the same party:

- Oliver (63) beside Thao (15) d82 (124801): before "I am
  bleeding. Thao is hurt bad. We stay." → after "Thao is badly
  hurt. I am bleeding. Running now is how it picks us off. We
  stay." Same truth, different words — and Elena three fights
  earlier in that village already used "It got me good… Hold
  on" (d47); the village no longer reads from one script.
- Somchai (40) beside Katarina (81, light) d86: before "I am
  bleeding, and Katarina took a knock. We stay." → after
  "Katarina took a knock, and I am hurt but standing. We finish
  this here. We stay." Light companion still a knock, never
  bleeding — rotation stayed inside her tier pool.
- Daniyar (78) beside Rafael (11) d82 (124802): "Rafael is
  barely standing, and I am hurt but standing. No. We stay."
  (before: "…I am bleeding. Running now is how it picks us
  off.") Rafael at 11 keeps the strong register.
- Hassan (31) beside Mara (16) d72 (124805), heavy+heavy: "Mara
  is barely standing. I am badly hurt." Both strong, order
  flipped from before — nobody underclaims at 16–31 HP.
- Nadia (69) beside Eli (22) d85 (124806): "Eli is barely
  standing, and it got me good. We stay." — "It got me good"
  still exists in the village idiom (3/13 speaker clauses
  pooled, was the sticky default), it just no longer arrives
  by default.
- Unchanged first-picks read right too: Elena d47 "It got me
  good, and Somchai is bleeding hard." (Somchai 22, strong);
  Natalie (83, light) d79 "It only marked me, and Divya is
  bleeding."; Nikolai d42 down line unchanged ("No. Not with
  Eli on the ground. We stay.", Eli −15, fled anyway — resolve,
  not victory).
- Probe sequence read: 48 stays, clauses cycle without an
  audible metronome (hash tiebreak shuffles order within the
  least-used set; sequence 2,0,1,3,2,0,3,1,…), tails likewise.
  Distinct lines 47/48 after vs 48/48 before — before's
  distinctness was combination churn over a repeated clause;
  after's one repeated full line is two different days landing
  the same combination, which reads as a person repeating
  themselves once in 48 fights, not a script.
- Weaknesses, audible, named not hidden: (a) **corpus kinds are
  both+down only again** (13 both, 1 down; companion/speaker
  rotation proof-pinned, not corpus-proven — same wild-staging
  limit as stayseverity). (b) **Confirm band thin**: 1 voiced
  line in 8 confirm seeds; pooled verdict rests on pilot +
  probe, stated plainly. (c) Pooled corpus max speaker-clause
  share ties before (0.3077 both, different clause) — with 13
  lines across 3 speaker tiers the share is slot-mix noise; the
  share verdict is the probe's, as preregistered, and corpus
  consecutive repeats (the robotic tell) went 1/1/2 → 0/0/0.
  (d) Per-village memory means a clause one villager used
  deflects the next villager's pick — village-idiom avoidance;
  no line read as wrong for it, but it is a village-level
  mechanism, not per-person memory.

Judgment: SENSE passes — same severity truth as stayseverity,
no clause or tail repeated back-to-back anywhere in corpus or
probe, "It got me good" demoted from default to one of four.

## Village assessment

Who thrived: 124805 (3 stay lines, 3 kills, standing 755 pooled
max, wave 5), 124801 (3 stays, 3 kills, standing 615), 124806
(3 voiced incl. the down line, standing 745). Who paid: 124809
lost d83 at wave 4 with zero stay contact; confirm band
124810–124816 mostly standing-199-pinned, wave 4, no voiced
stays — narrow barely staged there. 9/16 seeds had no voiced
stay. Knowledge missing unchanged at scale (national 0/16).
Blanks: filled — clause/tail rotation inside severity voice,
repetition mechanism (sticky hash) measured and removed,
voice-only identity proven in corpus and panel; documented —
both+down-only corpus kinds, thin confirm, per-village (not
per-person) memory shape.

## Metric review (§14)

Bars held as frozen; GO stands on them, no re-score. Notes:
(1) **The probe/corpus split was the right sizing** — corpus
staged 13 severity lines pooled (more than stayseverity's 9)
but only 7 consecutive pairs, too thin to price share; the
48-fire probe priced share and consecutive cleanly, corpus
priced identity/severity/consecutive in the wild. (2) One
mechanism bug caught pre-corpus by the proof, not the corpus:
least-used alone re-picks the just-spoken clause at a cycle
boundary (counts equalize, candidate set = whole pool) — probe
first run showed 2 speaker + 1 tail consecutive repeats after;
fixed with last-pick exclusion (the assignment's last-used
memory), probe then 0/0/0, proof 111/111. The prereg's
"consecutive can never repeat" invariant is what caught it.
(3) sayDiff ≤ severity-voiced (not equality) was correct:
7/13 lines changed; unchanged lines are first-picks per slot,
byte-identical by design. (4) Corpus max-share tie pooled is
reported beside, not judged — frozen in prereg §5 before
numbers. Convergence: **converged for stay voice at narrow
scope** — wound truth, severity register, and repetition all
closed; remaining items (companion/speaker wild staging,
per-person memory) are polish, not another voice arm.

## Proof + incidents

Pre-corpus: `test-stayrepeat-b.js` **111/111** (both light+hurt/
hurt+hurt/heavy/light+light, speaker-light, down staged with
encounter gear and read verbatim; repeat record parse-joined
per line; consecutive identical staging: rotation cycles 4
distinct speaker clauses, no clause/tail twice in a row, opt-out
identical line ×6; fresh-memory first pick byte-identical to
STAYREPEAT=0; RNG draws identical on/off; STAYSEVERITY=0 exact
stayvoice shape, STAYVOICE=0/broad exact old single line,
FLEESTAY unset byte-identical; probe 48/48) + analyzer selftest
21/21 (clause/tail parsing incl. substring + lowercase variant,
repetition metrics, identity diff). Inherited pre/post, unedited:
`test-stayseverity-b.js` 75/75, `test-stayvoice-b.js` 60/60 both
times. No env pins needed. Index clobber after prereg + build
commits, repaired via ls-tree -r pipe each time, status verified
clean on completed runs. No master movement observed during the
run (base `6bf5219ad`; branch not rebased mid-arm).

## Files

Prereg `sim-stayrepeat-b-prereg.md` (`1aef3f3d2`); build
`fe3bc315d` [needs-eyes] (`STAYREPEAT` in
`src/js/fieldFights.js`, default ON inside narrow+severity;
driver/analyzer/panel builder/proof); corpora
`perseed-stayrepeat-b-{before,after}/` (8+8),
`perseed-stayrepeat-b-confirm-{before,after}/` (8+8);
`stayrepeat-b-pilot.json` (PILOT-GO), `stayrepeat-b-analysis.json`
(GO pooled, confirm-only beside); panel `stayrepeat-b-panel.md`
+ `.json` + `-{before,after}.json.gz`. No push/bump/merge by
worker — coordinator merges --ff-only; `STAYREPEAT`
default-on-inside-narrow+severity stands per frozen enablement,
`FLEESTAY` default OFF untouched.

## Findings to append (coordinator appends; worker does not edit hidden_files)

- [open] 2026-12-05 — stay voice — clause/tail rotation landed GO (sim-stayrepeat-b): sticky-hash repetition measured (probe speaker clause 22/48 one clause, 38/47 consecutive) and removed (share 25%, consecutive 0/0/0 corpus+probe, severity 14/14, identity 16/16); residual both+down-only corpus kinds, companion/speaker rotation proof-pinned only (evidence/2026-12-05/sim-stayrepeat-b.md).
- [open] 2026-12-05 — stay voice — rotation memory is per-village least-used counts (state._stayRepeatVoice), not per-person; no line read wrong for it, per-person memory is polish if ever priced (sim-stayrepeat-b).
