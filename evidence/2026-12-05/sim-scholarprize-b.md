# sim-scholarprize-b — evidence (broadcast scholar-prize staging census)

**Verdict: DIAG-GO** (frozen prereg bars A–E,
`sim-scholarprize-b-prereg.md` ecf4950bd). The scholar show
prize is **reachable and staging under competent policy — not
decoration**: 6 scholar prizes on 3/8 pilot seeds (0.75/seed),
every one granted to the scholar's inventory, announced, and
voiced by the scholar. No build: the conditional build leg was
not triggered (no silent/misrouted grant, no castability
contradiction). The prior 0/16 was cast-share variance between
bands, decomposed below — on this band the scholar took 53% of
show pulls and the prize rate per scholar show (6/18 = 33%)
matches the static gate math (~32%) almost exactly.

Band 124601–124608 pilot, fresh per prereg grep (0 hits across
all `evidence/*/sim-*-prereg.md`; tracker + sim-findings
checked), competent verbatim, 120d death-aware win-truncated
horizon (§10), substrate pinned both legs per prereg
(FLEESTAY=0; CORPSEGEAR/GRANTVOICE/BROADCASTGRANT/GEARVOICE
unset). Legs plain vs instrumented, same env; sole difference
record-only gate wrappers. Confirm rule NOT triggered (pilot
staged 6 ≥ 1 and scholar shows 18 ≥ 8), so 124609–124616 not
run, per frozen rule. Validity clean: seed sets exact 8+8,
env labels exact, anchor 29980c9da all files, 0 instrument
errors. Analyzer `scripts/analyze-scholarprize-b.js` verdict
DIAG-GO-pending-E, bars A–D true, notes empty; `--selftest`
pass. Telemetry vs scale-wall baseline: **recorder-refusal as
expected** (anchorCommit rows), exit 2, baseline never
re-seeded. Proof post-corpus: `test-scholarprize-b.js` 41/41,
inherited `test-broadcastgrant-b.js` 51/51,
`test-grantvoice-b.js` 62/62.

## Gate decomposition (pilot pooled, 8 seeds)

| Gate | Count |
|---|---|
| TV scheduled | 126 (contest 88, show 34, summons 4) |
| Show cast | scholar 18 (debut 6, star 11, whim 1), villager 9 (fresh 6, star 2, whim 1), together 7 (milestone) |
| Scholar shows entered → outcome | 18 → won 17, mixed 1, lost 0 (choice-0 always; static census won 22/30 shows) |
| Prize-flag ends | 2 (both mystery_smell won+prize) |
| 35% roll eligible (won, no flag) | 15 → pass 4, fail 11 |
| Gift pool null | 0 |
| **Scholar prizes granted** | **6** (shard_spear, fusion_pellet, gravity_hook, hardlight_knife, wrong_bandage, contract_quill) |
| Voiced / unvoiced | 6 / 0 |
| Villager shows → outcome | 9 → fans 1, both 8, shame 0; roll pass 0; gifts 0 |
| Together shows | 7 → won 7, prizes 0 (participant gate, by design) |
| Summons | 4 → won 4, curio prizes 0 (care-package lane, by design) |
| Blocked choices | 0 |

Reconciliation exact: entered 34 = ends 34; roll eligible
15 = pass 4 + fail 11; prizes 6 = prize-flag 2 + roll-pass 4
− pool-null 0. Per-seed scholar prizes: 124601:3, 124602:2,
124606:1, others 0 (124605 scholar never cast — its 2 shows
went villager/together against 18 contests).

## Why prior corpora staged 0/16 (and villager ~0.9/seed)

Cast lock-in. The scholar debuts when nobody is notable
(6/8 seeds here), earns showmanship, and returns as star
(11 pulls); a villager-star village locks the other way
(prior corpora: repeat gift speakers Arturo ×2, Hazel ×2,
Mariana ×3). Villager gifts additionally need a fans outcome,
which a fresh-face villager structurally cannot reach on debut
(score max 2 base + 0 fame + 2 hash + 2 cheer = 6 < 7) — 6 of
9 villager pulls here were fresh, fans staged once, gifts 0.
So the two corpora are opposite ends of the same casting
feedback, not a dead scholar gate: scholar prize rate is
cast-share-bound, and cast share is bimodal per village.
Whether 53% scholar share / fresh-face fans impossibility is
the intended shape is a design question (residual, steve-call),
not a census-proven defect — no tuning done here.

## Frozen bars — exact numbers

| Bar | Rule | Result | Pass |
|---|---|---|---|
| A completeness | every gate counted, sums reconcile, staged-or-decomposed | table above reconciles exact; 6 staged; 0 errors | pass |
| B identity | plain vs instrumented byte-identical | deaths/standing/peakWave/maxWave/scaleRank/villageLost/gameDays/won/endReason/sayCount/sysSayCount/grantLines/grantLedger/tvLines identical all 8 | pass |
| C truthful | grants join ledger; announcement present; no tier claim | 6/6 scholar + all grant lines join; announcement 6/6; no tier word | pass |
| D panel | communityLost delta = 0 | 0.25 → 0.25, delta **0**; every observed panel metric delta 0 (wins 0.75=0.75, national 0=0, deaths/run 69.75=69.75); `scholarprize-b-panel.md` attached, review_required on not-observed rows only | pass |
| E sense-read | person receiving televised gift, not silent inventory | pass, weaknesses below | pass |

## Wall numbers (both legs identical — instrument-only)

| | national | table | wins | wave4 | wave5 | median surv | lost | max standing |
|---|---|---|---|---|---|---|---|---|
| plain = instrumented | 0/8 | — | 6/8 | 7/8 | 2/8 | 93d | 2/8 | 410 |

Wave4 is analyzer maxWave≥4 (124608 lost d35 at wave 3). Scale wall unmoved, as a
census must leave it: six lesser-seat wins, standing pinned
199 on five seeds, wave-5 pair (124606/607) at 410/400 still
regional, 558 deaths pooled. The show economy is lively
inside that wall: 126 TV slots, scholar on screen 18 times.

## Sense-test (§4) — verbatim corpus moments

All 6 prize moments read whole (announcement + voice; fixture
proof pins voice-before-announcement ordering).

- 124601 Luigi, three prizes: d15 "They sent me the Shard
  spear. Me. They picked me. I'll earn having it." d37 Fusion
  pellet wonder ("I've never held anything like this…"), d52
  Gravity hook ("Feel that? It's warm…") — a scholar becoming
  the show's regular and marveling on schedule; reads as a
  person, with the shared-idiom caveat from grantvoice.
- 124602 d69 Sam: "They sent me the Hardlight knife. Feel
  that? It's warm. Nothing we make is warm like that." d90
  Franz (successor scholar): "They sent me the Wrong bandage.
  It scares me a little. I'll carry it anyway — but it scares
  me." — succession inherits the camera too; fear register on
  an absurd gift is the best line in the corpus.
- 124606 d78 Raj, Contract Quill fear; same day the cameras
  then cut him ("The cameras were going to call you AGAIN. The
  producers cut it") and pull Sofia — recency repel narrated,
  casting legible.
- Announcement every time: "📺 The System presses something
  humming into your hands: X. It's wacky. It's yours."

Weaknesses: (a) opener "They sent me" vs announcement "The
System presses into your hands" — sender mismatch, mild;
(b) recipient voice fires BEFORE the announcement (fixture-
pinned ordering, same on villager path); (c) a Fusion pellet
as a show prize (d37) is a reactor seed arriving by television
— canon pool, but a big thing in a wacky-gift wrapper;
(d) choice-0 harness play wins 17/18 scholar shows — a human
choosing mixed/lost lines stages fewer prizes; competent
policy never chooses, documented not patched.

## Village assessment

These villages are watched constantly and win ugly: 126 TV
slots in ~93 median days, the scholar a genuine star in most
of them, prizes landing in scholar hands at the designed rate
when cast. Who thrived: Luigi's village (124601, three prizes,
won d102) and the wave-5 pair; who died: 124608 (d35, wave 3,
scholar still got 2 shows and no prize) and 124604 (lost d85).
Blank answered: scholar prize staging is real; the blank was
cast-share variance + no gate counters in prior corpora.
Blanks documented: fresh-face fans impossibility, voice/
announcement ordering, sender mismatch.

## Metric review (§14)

Metrics held. Primary (prizes/seed + decomposition) answered
the question in the pilot; confirm spend correctly avoided by
the frozen rule. One instrument lesson: sysSay is a harness
no-op — prior drivers captured no 📺 narration at all; wrapping
sysSay record-only (both legs) made announcement/sense bars
measurable without touching trajectories (identity B proves
it). Future show/contest arms should keep that wrapper.
Convergence: converged for this blank — scholar prize stages,
voiced, at gate-math rate when cast; remaining items are
casting-shape design questions, not another census.

## Residuals for coordinator (append to sim-findings)

- [answered] scholar show prize staged 6/8-seed pilot
  (0.75/seed, voiced 6/6) — reachable, not decoration;
  prior 0/16 = cast-share lock-in variance (this evidence).
- [open] fresh-face villager can never reach fans outcome on
  debut (score max 6 < 7), so villager show gift is
  structurally impossible on a first pull — intended
  debut-risky design or gate mismatch? (steve-call)
- [open] broadcast recipient voice fires before the System
  announcement line; opener "They sent me" vs "presses into
  your hands" sender mismatch (voice-ordering polish).
- [open] fusion_pellet in show-prize pool: reactor seed by
  television (124601 d37) — canon pool, flag for Steve.

Convergence line: scholar-prize staging converged (DIAG-GO,
instrument-only, no src change). No push/bump/merge by
worker — coordinator merges --ff-only.
