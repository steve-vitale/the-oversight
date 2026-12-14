# sim-launchrepeat-b — evidence (holder-launch voice rotation + cross-plan same-day dedup)

**Verdict: NO-GO pooled** (frozen prereg §5,
`sim-launchrepeat-b-prereg.md` `020662d69` + pre-build amend
`4a1075df1`, pooled 16 paired). Rotation + dedup killed the two
verbatim defects — **exact line back-to-back 40/187 (21.4%) →
0/165 (0%)** and **same-day exact duplicates 22 → 0** — and cut
same-speaker-consecutive **103/187 (55.1%) → 67/165 (40.6%)**,
but the frozen speaker bar was **< before AND ≤35%**: 40.6%
misses it. A miss is a miss (§14); no re-score. Per the frozen
enablement rule the default does not stand: `LAUNCHREPEAT` was
built default-ON inside `HOLDERLAUNCH` (build `b8e8e8a96`
[needs-eyes], corpus anchor), judged, then flipped to **opt-in
`LAUNCHREPEAT=1` only** (`bb67e67f6` [needs-eyes]); unset/`=0`
is the exact old beat, so the shipped game is unchanged by this
arm unless a future arm re-prices it. **Kill taxonomy (§14a):
METRIC-BROKEN** — the ≤35% bar was set against the launchcapture
band's 53% without pricing the eligible-holder pool: rotation
can only change the speaker when the launched party carries a
second eligible holder, and on this band most launches carry
exactly one (pilot villages especially: Nadia/Pamela/Elena
solo-holder sequences). The mechanism did everything it can do
where an alternative existed (confirm band, multi-holder
villages: speaker rate 37.7% → **22.6%**, inside the bar;
pilot band: 77.8% → 63.9%). What remains is not rotation's to
fix — it needs either a suppression rule (same speaker as the
village's last launch line stays silent when no alternative
holder is in the party — a design/steve-call, it trades voice
volume for variety) or more holders in parties (gear spread,
another axis). Identity was exact: **16/16 seeds byte-identical
except voice/fires accounting**, deduped 22 = sayCount delta 22,
wall identical both legs.

Pilot 125301–125308 passed mechanism+identity (fires 86→77,
identity exact, wall wins 7/8) → confirm 125309–125316 ran;
judged pooled. Substrate launchcapture §3 both legs, competent
verbatim, 120d death-aware win-truncated, capture ON both legs,
sole variable `LAUNCHREPEAT=0` before vs UNSET after (pre-flip
default ON). Validity clean pooled: seed sets exact, env labels
exact all 32 files (fleestay `narrow`, stayvoice/stayseverity/
stayrepeat null, corpsegear/grantvoice/prizeorder/gearvoice/
sitverb/court-answer null, GEARACCESS/HOLDERLAUNCH 1/1,
leadshield `0`, launchrepeat `0`/null, captureOn true both
legs), arm `launchrepeat-b` exact, anchor `b8e8e8a96` all
files, 0 instrument errors, `allFights` every file.

## Frozen bars (pooled) — exact numbers

| Bar | Rule | Result | Pass |
|---|---|---|---|
| INSUFFICIENT | fires <40 either leg | before 198, after 176 | not hit |
| MECHANISM | fires>0 both; captured==fires per seed; parse 100%; overflow 0; before shape==day%3; after same-day dup 0 | 198/176, delta 0 all 32, parseBad 0/0, overflow 0, before shapeDayBad 0, after dup 0 (exact + speaker/weapon) | pass |
| REPEAT-SPEAKER | after rate < before AND ≤35% | 55.1% → **40.6%** (67/165) | **FAIL** |
| REPEAT-LINE | after exact back-to-back ≤10% | 21.4% → **0/165 (0%)** | pass |
| DEDUP | after same-day exact dup = 0 | 22 → **0** | pass |
| IDENTITY | byte-identical except voice/fires, explained | 0 diffs / 16 seeds; deduped 22 = sayDiff 22; pin non-launch identical, pin launch == launchSays both legs | pass |
| GUARDRAIL | wall no regression beyond ±1 seed | identical both legs (below) | pass |
| PANEL | attached, zero-delta expected | zero delta all observed, `review_required` unobserved only | pass |
| SENSE | lines read whole, repetition judged | below — verbatim defects gone; speaker monotony + shape cycle remain | partial (named) |
| Validity | seed sets, env labels, arm, errors, allFights | clean | pass |

Pilot beside (reported, repetition not gated): speaker
63/81 (77.8%) → 46/72 (63.9%), exact 21/81 (25.9%) → 0,
same-day dup 9 → 0, deduped 9. Confirm-only beside: speaker
40/106 (37.7%) → 21/93 (**22.6%**), exact 19/106 → 0,
same-day dup 13 → 0, deduped 13. The pooled miss is the pilot
band's solo-holder villages, stated plainly — and still a miss
under the frozen pooled rule.

Why rotation cannot reach 35% here, measured: after-leg
consecutive same-speaker pairs are 67; rotation guarantees a
different speaker whenever a second eligible holder is in the
party and not already voiced that day (least-recently-spoken —
the last speaker has the highest sequence). The surviving
repeats are therefore launches whose party carried one eligible
holder (or whose alternative was already voiced that day).
Distinct speakers still rose 35 → 41 and top-speaker share fell
(Benoit 25 → 16, Nadia 22 → 18), but Nadia (125307, 18 of 19
lines), Pamela (125304, 12 of 15), Priya (125313, 6 of 6),
Elena (125303, 7 of 8) are the only holder their villages ever
launch with — no rotation invents a second voice.

## Wall numbers (identical both legs — identity)

| | national | table | wins | wave4 | wave5 | median surv | lost | max standing |
|---|---|---|---|---|---|---|---|---|
| pilot (8) | 0/8 | — | 7/8 | 7/8 | 5/8 | 92.5d | 1/8 | 480 |
| pooled (16) | 0/16 | — | 14/16 | 14/16 | 8/16 | 92d | 2/16 | 600 |

Scale wall unmoved by construction (voice-only, identity-
proven): villages win the lesser seat (14/16) at regional
standing 100–600 and never reach national; standing still binds
scale. Table sitting not observed by this instrument (wins
14/16 beside).

## Balanced panel (§15) + telemetry

`launchrepeat-b-panel.md` attached (16 paired pooled,
`review_required` screen only): every observed metric delta
**0** (table win rate 0.875=0.875, national 0=0, village deaths
90.75/run, community loss 0.125) — panel independently confirms
voice-only identity. Telemetry vs scale-wall baseline:
**recorder-refusal as expected** (anchorCommit rows, exit 2),
reported as-is, baseline never re-seeded.

## Sense-testing — launch lines read whole, both legs (374 lines)

Before reads as one script per village, verbatim: 125311 d33
Benoit + Phase sling the identical sentence **three times the
same day**, d41 three more; 125307 Nadia's wall line d27, d36,
d42, d60×2, d63×2; 125304 Pamela d27×2, d30, d45, d51, d75,
d81 word-for-word. After, those exact repeats are gone
everywhere — no line ever follows itself, no speaker+weapon
voices twice in a day, and multi-holder villages genuinely
alternate people: 125311 Benoit/Tamihana trade launches
(d39 Tamihana, d41 Benoit, d43 Tamihana…), 125312 rotates
Rafael/Niamh/Tobias/Bao/Jesse/Ursula/Mateo, 125310 surfaces
Ines, Nino, Chloe who never spoke before. Name/weapon truthful
throughout; register unchanged (same 3 lines).

Weaknesses, audible, named not hidden: (a) **solo-holder
monotony remains the dominant feel** — Nadia cycles her three
sentences 18 times in 125307; rotation changed the order, not
the cast. It reads as a champion with three catchphrases, which
is better than a stuck record and still robotic over 90 days.
(b) **Shape order cycles**: village shape transitions go
+1 mod 3 on 113/165 pairs (68%) — least-used + last-excluded
over a 3-line pool, with the hash tiebreak's low bit, produces
a near-metronome 0,1,2,0,1,2 in solo-holder villages (Nadia
d10→d89 perfect cycle). The old `day % 3` order was irregular;
this trades verbatim repeats for predictable rotation. A
better hash mix (xor-shift finalizer) or weighted least-used
would break the cycle — next-arm polish, not a mid-corpus fix.
(c) 5/16 seeds staged zero fires both legs (125301, 125305,
125308, 125309, 125314) — villages that never launch a holder
never hear this voice at all; the beat's reach, not its
repetition, is their blank.

Judgment: SENSE partial — the two verbatim defects are cured
and multi-holder villages sound like people taking turns;
solo-holder villages still read from a 3-line script in cyclic
order. That is the NO-GO in words, matching the number.

## Village assessment

Who thrived: 125310 (standing 600, wave 5, won d94, 10 launch
lines across 7 speakers — the healthiest voice in the corpus),
125312 (510, won, 7 speakers), 125306 (480, won). Who died:
125309 lost d37 standing 50 wave 3, zero fires — never got
going; 125308 lost d74 standing 50 wave 3, zero fires. Who
carried: Nadia/Pamela/Benoit/Tamihana are asked again and
again — holderlaunch's over-used-champion mode; rotation
spreads the asking only where a second holder exists to ask.
Knowledge missing unchanged at scale (national 0/16). Blanks:
filled — exact-line and same-day verbatim repetition removed
by construction, identity proven; documented — solo-holder
speaker monotony (needs suppression rule or gear spread),
shape-cycle metronome, zero-fire villages' silent launches.

## Metric review (§14)

Bars held as frozen; NO-GO stands on them, no re-score (the
confirm band passing ≤35% is reported beside, never judged
instead). Notes: (1) **The speaker bar was mis-sized against
the eligible pool** — pre-registration priced the rate, not
the fraction of launches carrying a second holder; §14b pool
sizing should have probed multi-holder launch share on the
launchcapture corpus before freezing ≤35%. Corrected next-run
options, in order of preference: price the bar on
multi-holder launches only (mechanism's actual reach), or
add the suppression rule and re-price the whole rate with
voice-volume as co-primary (fires lost to suppression).
(2) Exact-line ≤10% was loose — the mechanism makes it 0 by
construction (per-speaker least-used + village last-shape
exclusion); a future bar can freeze 0. (3) Identity accounting
shape worked exactly as preregistered (deduped == sayDiff,
pin-launch join) — reuse it. (4) Shape-transition cyclicity
(68% +1) is a metric worth freezing next time; sense caught
what counts didn't. Convergence: **converged for verbatim
repetition; speaker monotony parked** on the suppression /
gear-spread decision — not another rotation arm.

## Proof + incidents

Pre-corpus: `test-launchrepeat-b.js` **56/56** (encounter-gear
fixture, two tier>1 holders: rotation alternates, same-speaker
cycles 3 shapes, cross-plan dedup suppresses + substitute
speaks + fires not incremented, `=0` exact old + same-day
verbatim duplicate returns, broken control memory-wipe
repetition returns, JSON round-trip, malformed memory, RNG
draws equal, holderlaunch-off silent) + analyzer selftest
12/12. Inherited pre-corpus: `test-launchcapture-b.js` 48/48
(under `LAUNCHREPEAT=0`, the shape it asserts),
`test-holderlaunch-b.js` 29/29 (default and `=0`),
`test-launchvoice-r268.js` 19/19. Post-corpus, after the
enablement flip: proof **58/58** (opt-in `=1` on, unset/`=0`
exact old), launchcapture 48/48 (now default env),
holderlaunch 29/29, launchvoice 19/19, analyzer selftest
12/12. Index clobber after prereg, amend, build, and flip
commits — repaired via ls-tree `-r` pipe each time, status
verified clean on completed runs. Confirm legs ran as two
parallel driver processes (distinct outdirs/env); pilot legs
sequential. No master movement observed during the run (base
`ad7c66bcd`; branch not rebased).

## Files

Prereg `sim-launchrepeat-b-prereg.md` (`020662d69`, amend
`4a1075df1`); build `b8e8e8a96` [needs-eyes] (`LAUNCHREPEAT`
in `src/js/win-plan.js`, corpus anchor; driver/analyzer/panel
builder/proof); enablement flip `bb67e67f6` [needs-eyes]
(opt-in `=1`); corpora `perseed-launchrepeat-b-{before,after}/`
(8+8), `perseed-launchrepeat-b-confirm-{before,after}/` (8+8);
`launchrepeat-b-pilot-analysis.json` (PILOT-GO),
`launchrepeat-b-pooled-analysis.json` (NO-GO); panel
`launchrepeat-b-panel.md` + `.json` + `-{before,after}.json.gz`.
No push/bump/merge by worker — coordinator merges --ff-only;
default game unchanged (opt-in only), `HOLDERLAUNCH` default
OFF untouched.

## Findings to append (coordinator appends; worker does not edit hidden_files)

- [open] 2026-12-05 — villagers / gear voice — LAUNCH VOICE
  ROTATION NO-GO on speaker bar (sim-launchrepeat-b pooled):
  exact-line back-to-back 21.4%→0 and same-day duplicates 22→0
  cured by construction, same-speaker-consecutive 55.1%→40.6%
  vs frozen ≤35% (confirm band 22.6% passes; pilot solo-holder
  villages drag pooled). LAUNCHREPEAT flipped opt-in =1;
  default game unchanged. Residual needs suppression rule
  (steve-call: same-speaker-as-last stays silent, trades voice
  volume) or gear spread so parties carry a second holder.
- [open] 2026-12-05 — villagers / gear voice — launch shape
  order cycles +1 mod 3 on 68% of transitions under least-used
  rotation (sim-launchrepeat-b sense read); hash tiebreak low
  bit + 3-line pool = near-metronome in solo-holder villages.
  Fix shape: xor-shift hash finalizer or weighted least-used,
  priced with a frozen shape-transition metric.
- [open] 2026-12-05 — villagers / gear voice — 5/16 seeds stage
  zero holder-launch fires (sim-launchrepeat-b): villages that
  never launch an equipped holder never hear the beat; reach
  blank beside the repetition blank.
