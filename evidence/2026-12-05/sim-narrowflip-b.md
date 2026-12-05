# sim-narrowflip-b — evidence (FLEESTAY=narrow single-lever default flip pricing)

**Verdict: NO-GO pooled — flip reverted, opt-in settled**
(frozen prereg §5, `sim-narrowflip-b-prereg.md`). Priced alone as
the default on the current substrate (CORPSEGEAR default ON,
STAYVOICE default-on-inside-narrow), narrow stay fires cleanly and
costs nothing measurable — but does not buy enough kills to clear
the frozen primary: **expedition wave-4+ vKill 7 → 8 (Δ +1, pooled
bar ≥ +2)**. Everything else passed: **fires 28 scope-clean**
(6 voiced rows, 4 seeds, 0 out-of-scope), **lead deaths 56 → 56
(Δ 0, bar ≤ +1)**, **vp deaths/100d 7.63 → 7.39 (Δ −0.24, bar
≤ +1.0)**, villages lost 2 → 2, wins 14/16 both legs, panel
communityLost Δ 0. Per the frozen enablement rule the default flip
is reverted (default back OFF, opt-in `FLEESTAY=narrow`/`1` exactly
as before; game-code diff vs base is comment-only). This is the
third default-narrow refusal, and the cleanest: the combined
flip's price (fliprejudge lead +5, vp +1.03) does not appear for
narrow alone — what fails is the gain, not the cost. Kill
taxonomy (§14a): **CONCEPT-DEAD for the default-flip claim at this
effect size** — mechanism staged and converting (eligible
conversion 62.5% → 85.7%), metric fair and reachable (pilot alone
was +2), effect simply sub-threshold pooled. Narrow as an opt-in
remains GO-priced (sim-narrowstay-b); do not re-price the default
without new shaping that enlarges the eligible pool or the gain.

Pilot 124301–124308 + confirm 124309–124316 paired, judged pooled
16, competent verbatim, 120d death-aware win-truncated, before
`FLEESTAY=0`, after FLEESTAY UNSET (unset was the treatment),
CORPSEGEAR/STAYVOICE/GRANTVOICE unset both legs, substrate pins
identical both legs per prereg §3. Base master `f01d36ffc`,
prereg `bfc22e7c4` (rebased `164e04c41`), build `c4237e24c`
[needs-eyes] (rebased `6e27c281c`), revert `15e536df8` (rebased
`f7ef5b616` onto master `62278eba8`). Validity clean pooled: seed
sets exact 16+16, env labels exact all 32 files (before fleestay
`0`, after null, corpsegear/stayvoice/grantvoice null/null), arm
exact, anchor c4237e24c all files, 0 instrument errors,
`allFights` every file, before-leg fires 0, expW4 fires
cross-ledger equal, eligible outcomes sum to eligibleRows.
Freshness: 0 hits `1243xx` (preregs + tracker + findings +
perseed dirs) before naming; band now used/reserved in full.

## Frozen bars — exact numbers (Δ = default-narrow − opted-out)

Pilot 124301–124308 (judged before confirm spend):

| Bar | Rule | Result | Pass |
|---|---|---|---|
| Insufficient | before eligible rows ≥3 | 3 rows | staged |
| P-MECH | fires ≥3, scope-clean, counters nest | fires **16** (3 rows, 2 seeds), out-of-scope 0/0, narrowChecks 16 ≤ eligibleChecks 17; voiced 3, wound-aware 3, false 0 | pass |
| P-KILLS | expedition w4+ vKill Δ ≥ 0 | **1 → 3 (Δ +2)**; conversion 1/3 → 3/3; w4+ monster-death kills 7→9 (+2) beside | pass |
| P-GUARD | lead Δ ≤ +1, lost Δ ≤ +1, vp/100d Δ ≤ +1.0 | lead **27 → 27 (0)**, lost 1 → 1 (0), vp **8.98 → 8.50 (−0.48)** | pass |
| P-SENSE | stay lines truthful, read as people | pass, weakness below | pass |

Pooled 16 (confirm-only beside: primary 6→5 Δ −1, fires 12,
lead 29→29, vp 6.33→6.33, lost 1→1, wins 7/8 both — the confirm
band's eligible pool was already converting without the stay):

| Bar | Rule | Result | Pass |
|---|---|---|---|
| MECH | fires ≥6, scope-clean, nest | fires **28** (6 rows, 4 seeds), out-of-scope 0 both legs, narrowChecks 28 ≤ eligibleChecks 30; voiced 6, wound-aware 6/6, false 0 | pass |
| KILLS | expedition w4+ vKill Δ ≥ +2 pooled | **7 → 8 (Δ +1)**; conversion 5/8 (62.5%) → 6/7 (85.7%) beside; w4+ monster-death kills 24→24 (0) | **FAIL** |
| GUARD | lead Δ ≤ +1, lost Δ ≤ +1, vp Δ ≤ +1.0, panel communityLost Δ ≤ +0.125 | lead **56 → 56 (0)**, lost 2 → 2 (0), vp **7.63 → 7.39 (−0.24)**, panel communityLost 0.125 → 0.125 (Δ 0) | pass |
| W0 | wins Δ ≥ −1 pooled | wins 14 → 14 (0); national 0 → 0 | pass |
| SENSE | pooled stay lines truthful | pass, weakness below | pass |

Panel (pooled 16 paired, §15): `review_required` screen only —
community loss Δ 0, table win rate 0.875 → 0.875, national 0 → 0;
village deaths/100d 96.2 → 97.9 regression_watch is the
all-deaths diagnostic counting monster deaths (monster expedition
deaths 646 → 664 pooled — parties that stay kill more of what they
fight), while the person guardrail (vp/100d) fell. Named, not
hidden; the frozen bars judge. `narrowflip-b-panel.md` attached.
Telemetry vs scale-wall baseline: **recorder-refusal as expected**
(anchorCommit rows), exit 2, baseline never re-seeded.

## Wall numbers

| | national | table | wins | wave4 | wave5 | median surv | lost | max standing |
|---|---|---|---|---|---|---|---|---|
| pilot opted-out (8) | 0/8 | — | 7/8 | 7/8 | 0/8 | 90d | 1/8 | 199 |
| pilot default-narrow (8) | 0/8 | — | 7/8 | 7/8 | 0/8 | 90d | 1/8 | 199 |
| pooled opted-out (16) | 0/16 | — | 14/16 | 15/16 | 3/16 | 90d | 2/16 | 500 |
| pooled default-narrow (16) | 0/16 | — | 14/16 | 15/16 | 3/16 | 90d | 2/16 | 450 |

Scale wall unmoved — narrow stay finishes fights the party was
already winning; it does not climb scale (national 0/16 both legs,
standing 199-pinned on 8/16 both legs). Wins/lost/wave/median
identical; max standing 500 → 450 is one seed's trajectory
perturbation (124309, kills 4 → 3 under defaults while staying
twice and winning both legs).

## Village assessment

Who thrived: 124306 (the pilot's whole gain — Ella stayed beside
wounded Ines twice, d48 Eater and d52 Congregation, both vKill,
expedition kills 0 → 2, won 6 days faster), 124308 (Benoit stayed
d77 Suburb, kill kept), 124315 (Sari stayed d85 Eater, kill kept,
wave 5 both legs). Who paid nothing and gained nothing: 12/16
seeds byte-similar trajectories — the eligible pool stages on only
4 seeds, so on most villages the default is inert. Who died
anyway: 124302 (lost both legs d78, never reached wave 4) and
124310 (lost both d69) — no stay ever staged for them. The one
downside seed: 124309 stayed twice, killed both times, yet ended
with fewer expedition kills (4 → 3) and less standing (500 → 450)
— staying changes which fights happen next, not only who wins
this one. Death causes pooled: monster expedition deaths
646 → 664 (more kills in stayed fights), villager "the wild"
40 → 40, villager monster deaths 21 → 18 — nobody extra died for
the stay. Knowledge missing unchanged at scale (national 0/16).
Blanks: filled — single-lever default priced honestly and refused
on the gain bar, mechanism scope-clean under true defaults;
documented — eligible pool thin (8 rows/16 seeds before leg),
confirm band already converting at 62.5% without the lever, so
the headroom the opt-in pricing saw on older substrate has
mostly been absorbed by CORPSEGEAR-default + current gear.

## Sense-test (§4) — verbatim corpus lines

6 voiced stay lines read whole, all kind `both`, all wound-aware,
0 false wound claims, 0 clean-winning claims on wound-stays,
named companion actually wounded in every line:

- 124306 d48: Ella (75/100) beside Ines (48/100): "We are both
  hurt, Ines. Running hurt is how it picks us off. We stay." —
  truthful, and the party killed The Eater.
- 124309 d87: Judith (58) beside Ingrid (27): "I know, Ingrid.
  I am hurt too. Hold on — we stay and finish this." — the
  register fits a companion at 27 HP.
- 124315 d85: Sari (83) beside Finn (45): "Finn is bleeding, I
  am bleeding, and we are still here. We stay."

Judgment: P-SENSE/SENSE pass — people refusing to abandon a hurt
companion in a fight they are winning. Weakness, audible: 4 of 6
lines are the same hash-picked shape ("We are both hurt, X.
Running hurt is how it picks us off. We stay."), including Ella
twice four days apart — rotation across days/speakers is thinner
in the wild than the staged proof suggested. Named in findings;
not a flip blocker (the flip failed on kills, not voice).

## Metric review (§14)

Bars held as frozen; NO-GO stands on them — no re-scoring against
conversion share (+23.2pp) or the zero price, both reported
beside. The primary did its job: it asked whether the default
buys a meaningful number of wave-4 expedition kills, and pooled
the answer is +1 on 16 seeds with the confirm half negative.
Pilot +2 / confirm −1 split says the effect is real but small and
band-dependent; at this size a default flip is decoration with a
voice line. Absolute pricing was stated and honored; descriptive
price is zero (lead Δ 0, vp Δ −0.24 for +1 kill). Comparison to
fliprejudge is band- and substrate-different, not paired — the
honest claim is "narrow alone clears every guardrail the combined
flip failed, and still misses the gain bar," consistent with the
combined price having been the combination's. Panel
villageDeaths counts monster deaths; never the person guardrail
(reconfirmed: panel +1.64/100d while vp fell −0.24).
Convergence: **converged** for the FLEESTAY default question —
priced singly, refused, opt-in settled; combined flip remains
concept-dead; CORPSEGEAR default stands.

## Proof + incidents

Pre-corpus (flip build): `test-narrowflip-b.js` 43/43 + analyzer
selftest 15/15 (unset narrow fires + wound-aware voice
byte-identical to explicit narrow, `=0` exact old off second-pass
byte-identity, `=1` broad old line, garbage off, STAYVOICE=0
inside default-narrow old line, scope inert, driver refusals);
inherited with disclosed env-pin edits only (unset blocks
re-pinned to default-narrow semantics, no assertion weakened):
`test-narrowstay-b` 762, `test-fleestay-b` 668,
`test-corpseflip-b` 44, `test-stayvoice-b` 61; flipconfirm/
fliprejudge unset blocks edited the same way (not run — their
CORPSEGEAR gate regex is stale since corpseflip, see findings).
Post-corpus + post-revert + post-rebase (master 62278eba8):
`test-narrowflip-b` 43/43 re-pinned to the reverted opt-in gate
(unset/=0/garbage off byte-identical, narrow fires, broad old
line), inherited restored to original files and counts
759 / 667 / 44 / 60, all green. Index clobber after prereg,
build, and revert commits, repaired via
`git ls-tree -r | git update-index --add --index-info` each time,
status verified clean on completed runs. Corpus: pilot and
confirm legs split across 4 parallel processes each, all exit 0,
no seed re-run over an existing file; master moved mid-arm
(Loop A retend2 + journey r322), rebased clean before finishing,
proof re-run post-rebase. No push/bump/merge by worker —
coordinator merges --ff-only.

## Files

Prereg `sim-narrowflip-b-prereg.md`; build c4237e24c [needs-eyes]
(flip + driver/analyzer/panel builder/proof + inherited env
pins), revert 15e536df8 (gate opt-in exact, pins restored, proof
re-pinned); corpora
`perseed-narrowflip-b-{before,after,confirm-before,confirm-after}/`
(32); `narrowflip-b-pilot.json` (PILOT-GO-pending-sense),
`narrowflip-b-analysis.json` (pooled NO-GO); panel
`narrowflip-b-panel.md` + `.json` + `-{before,after}.json.gz`.
Evidence/instruments-only landing per enablement — the flip does
not stand.
