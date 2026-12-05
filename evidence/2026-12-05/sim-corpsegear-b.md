# sim-corpsegear-b — evidence (corpse-gear taking behavior)

**Verdict: GO** (frozen prereg bars P1–P5 pilot, C1–C5 pooled;
`sim-corpsegear-b-prereg.md` 111d6c5b3). Villagers now take a
tier>1 weapon lying with an unburied comrade at the haven when
their own weapon in that slot is strictly worse — one take a day
village-wide, old weapon to the armory pile, spoken with grief,
dead named. Env-gated `CORPSEGEAR=1`, **default OFF stands** —
flip is a coordinator/Steve decision, not made in this arm.
[needs-eyes] build d0f85fa5f.

Bands fresh (0 hits, preregs + tracker + findings + perseed dirs):
pilot 121601–121608, confirm 121609–121616, paired identical
seeds, competent verbatim, 150d death-aware (games ended ~d90–103
by win/loss — SITVERB + COURT_ANSWER default ON both legs),
substrate pinned both legs as gearvoice; sole variable CORPSEGEAR
unset vs =1. Base master 6f8196c66.

## Frozen bars — exact numbers

Pilot (121601–121608):

| Bar | Rule | Result | Pass |
|---|---|---|---|
| P1 mechanism | takes ≥8, ≥4/8 seeds, before 0, lines=takes, ≤1/day | 17 takes, 8/8 seeds, before 0, lines 17 | pass |
| P2 holders/pool | holder-days Δ ≥ +20, corpse-days Δ < 0 | +198, −517 | pass |
| P3 w4+ kills | Δ ≥ 0, after kills ≥2 seeds | 14→16 (+2), 6 seeds | pass |
| P4 guardrails | lead Δ ≤+1, lost Δ ≤+1, person/100d ≤+10%, panel commLost ≤+0.125 | lead 0, lost 0, rate 6.343→6.275 (−1.1%), commLost 0 | pass |
| P5 sense | people taking dead comrade's weapon | pass, weakness below | pass |

Pooled confirm (16 seeds, pilot included as run):

| Bar | Rule | Result | Pass |
|---|---|---|---|
| C1 mechanism | takes ≥16, ≥8/16 seeds, before 0, lines=takes, ≤1/day | 42 takes, 15/16 seeds, before 0, lines 42 | pass |
| C2 holders/pool | holder-days Δ ≥ +40, corpse-days Δ < 0 | +511, −969 (12.2 holder-days/take, descriptive) | pass |
| C3 w4+ kills | Δ ≥ +2, positive-Δ seeds ≥2 | 23→27 (+4), 5 pos-Δ seeds, kills on 9 after-seeds | pass |
| C4 guardrails | lead Δ ≤+2, lost Δ ≤+2, person/100d ≤+10%, commLost ≤+0.125 | lead −3, lost +1, rate 7.788→7.395 (−5.1%), commLost +0.0625 | pass |
| C5 sense | as P5 pooled | pass, weakness below | pass |

Proof `test-corpsegear-b.js` 46/46 pre-corpus and post-corpus
(off byte-identity, take+equip+old-to-pile, 1/day cap, seven
no-take legs, GEARVOICE=0, cap-exemption, marker pin);
`test-gearvoice-b.js` 64/64 regression; analyzer `--selftest`
pass. Post-rebase proof re-run recorded in commit/report.

Balanced panel (§15) pooled 16 paired cases, `corpsegear-b-panel.md`
attached: decision review_required (screen only); national 0→0,
community loss 0.0625→0.125 (+0.0625, inside C4), win rate
0.9375→0.875 (−1 seed, change_watch), village deaths/run
86.7→88.7 (panel counts ALL deaths incl. monsters — person rate
above is the guardrail read). Telemetry check vs scale-wall
baseline: recorder-refusal, exit 2, as expected; never re-seeded.

## Wall numbers

| | national | table | wins | wave4 | wave5 | median surv | lost |
|---|---|---|---|---|---|---|---|
| before (16) | 0/16 | — | 15/16 | 16/16 | 1/16 | 90d | 1/16 |
| after (16) | 0/16 | — | 14/16 | 16/16 | 5/16 | 90d | 2/16 |

Pilot alone: wins 8/8 both, wave5 0/8→3/8. Standing mostly
199-pinned regional; after-leg breaks the pin upward on 121602
(440), 121613 (375), 121604 (310), 121608 (275) and downward on
121601 (175), 121603 (140) — trajectory perturbation both ways,
honestly reported. Two confirm villages flipped won→lost
(121610 d64 with 7 takes, 121612 d84 with 1 take) and one
lost→won (121615, person deaths 14→4); net lost +1 inside the
frozen guardrail, wins −1 is the panel change_watch. National
still 0/16 — corpse gear arms hands, it does not climb scale.

## Sense-test (§4) — verbatim corpus lines

- 121602 d56 Ursula: "I took the Starfall bow from beside
  Carolina. Forgive me. I'll carry it the way you did — out
  front." d57 Farid takes Carolina's Hardlight knife too — the
  village stripping a dead fighter's kit over two days, each
  naming her.
- Inheritance chains, the beat gearvoice could only notice:
  121601 Farid takes Somying's machete d51, dies, Fatima d77:
  "Off Farid's hands, the Trailblazer Machete. I hate that I'm
  the one holding it. I won't waste what it cost." 121603 the
  same Hardlight knife passes Roman→Bridget→Ella→(Ava's)→Nora→
  Desmond across d30–59. 121610 Defne takes Irving's sling d15,
  Nina takes it off Defne d55, Olivia dies holding a machete
  d61 and Vinicius takes it the same day she fell.
- 121605 d75 Alcides: "Off Natalia's hands, the Worldbreaker
  Maul…" — the apex weapon finally moves.

Judgment: reads as people — grief, apology, resolve; dead always
named; no tier numbers or stats. Weaknesses, audible: (a) only
3 shapes, hash-picked with no rotation memory — pooled split
17/14/11, and 121615 Luis takes two weapons off Kenneth on
consecutive days in the identical shape ("Off Kenneth's hands,
the Hardlight knife… / the Phase sling…"), which reads robotic;
(b) takes concentrate on hardlight_knife (13/42), starfall_bow
(11), phase_sling (10) — the pool that exists, not a defect;
(c) 121611 never staged a corpse pool (maxCorpseTier 0, takes 0,
legs identical) — contact is pool-bound, named honestly.

## Village assessment

Before: gear-rich, holder-poor exactly as gearvoice found —
corpse pool peaks 1–6/seed, corpse-days 10–213/seed stranded
while holders peak 0–4. After: the pool drains within days of
each death (corpse-days collapse to 0–19/seed; maxCorpseTier
≤3), holders peak 1–6, holder-days +511 pooled. Who thrived:
121602/121613/121604 broke the 199 pin and unlocked wave 5.
Who died: person deaths fell pooled (rate −5.1%) but two
villages were lost that had won before — more armed hands also
means more fights taken; the mechanism is not free. The blank
filled: the weekly "somebody should carry it again" now ends
with somebody carrying it. Remaining blanks: shape variety /
taker-shape rotation, grant-moment voice (gearvoice's blank),
wild-corpse gear (perception: only people at the corpse cell
could take — not built, not scanned from home).

## Metric review (§14)

Bars held and priced the mechanism directly (takes, holder-days,
stranded corpse-days) with kill-spread and person-death
guardrails; absolute pricing was right — per-take holder-days
(12.2) is descriptive only. Two notes for the next arm:
(1) horizon: 150d was frozen from gearvoice precedent, but with
SITVERB+COURT_ANSWER default ON games end ~d90 by win — the
effective window is win-truncated; future preregs should freeze
~100d or state win-truncation. (2) Panel villageDeaths counts
monster deaths; never use it as the person guardrail (already
known, reconfirmed: panel +2.0/run while person rate fell).
Convergence: **converged** for haven corpse-gear taking as
built; flip decision and shape variety are the open items.

## Files

Prereg `sim-corpsegear-b-prereg.md` (111d6c5b3); build d0f85fa5f
[needs-eyes] (villager-build.js step 3c + `_gearVoice`
corpse-take kind, driver/analyzer/panel builder/proof);
corpora `perseed-corpsegear-b-{before,after,confirm-before,
confirm-after}/` (32); analyses `corpsegear-b-pilot-analysis.json`,
`corpsegear-b-analysis.json`; panel `corpsegear-b-panel.md` +
`.json` + `-{before,after}.json.gz`. Default OFF, no flip, no
push/bump by worker — merged locally, pending ship; coordinator/
Steve decides the CORPSEGEAR default flip.
