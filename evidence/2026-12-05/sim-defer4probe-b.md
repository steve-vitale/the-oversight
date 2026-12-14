# sim-defer4probe-b — evidence (which substrate produces defer4 pin-days?)

**Verdict: INSUFFICIENT-DATA** (frozen prereg
`sim-defer4probe-b-prereg.md` 98fa4b246; substrate NO-GO).
No substrate yielded ≥2 seeds with ≥7 defer4 pin-days.
Scaleclimb (bonds-only) came closest: 1/16 seeds judgeable
(115002, 13 pin-days, voice bars A/B pass on it, E no
qualifying pin). Linkfeast produced 6 pin-days on one seed,
socialite 1 pin-day total. The defer4 voice is now
corpus-observed firing truthfully on cadence in organic play
(4 lines, 3 seeds, 2 substrates) — but bar-A judgeable
confirmation still needs a second ≥7 seed, so per prereg this
is not GO and the blank stays open. DIAG instrument-only,
ZERO src/js changes.

Band 115001–115008 pilot × 3 substrates + frozen-rule
extension 115009–115016 scaleclimb only, 150d death-aware,
DEFERVOICE default ON, all substrate flags unset (default
game). Base c205d07a6, instruments c05e4c458, proof 32/32
pre- and post-corpus.

## Pin incidence (primary)

| Substrate | Road | Pin-days/seed | Total | Seeds ≥7 |
|---|---|---|---|---|
| socialite (8) | bread/social, feast q7d | 0,0,0,0,1,0,0,0 | 1 | 0 |
| linkfeast (8) | bread+bonds staged, sit OFF | 0,6,0,0,0,0,0,0 | 6 | 0 |
| scaleclimb (8+8) | bonds-only LEAD | pilot 0,13,0,0,0,0,0,0; ext all 0 | 13 | 1 |

Extension rule fired as frozen (winner scaleclimb, ≥1 seed
≥7); extension produced zero pin-days — no further spend, no
substrate swap.

## Why: the race, measured

The pin needs raw ≥100 while nobody living has killed a
wave-3 beast. Across 32 seed-runs the veteran wins the race
almost always: first living wave-3 veteran d25–37 typically,
first raw≥100 d28–59; vet-first or same-day on 29/32 seeds,
raw-first on only 3. Bread does not save you from blooding:
socialite crossings carried plenty 80–100 but war 25–50 the
same snapshot — a village feasting weekly still kills a
third-draft beast the week it crosses (115005, the one pure
bread crossing war0/plenty100 d28, blooded its veteran d29:
1 pin-day, no line — briefing cadence never got a second
pin-day). Linkfeast crossings were war-heavy (war 25–150).

The one judgeable pin was a **veteran-death window**, not a
bread/bonds crossing: scaleclimb 115002 blooded its veteran
d30, lost them by d42 (rd4 veterans 1→0, roster 12→9), and
the diplomacy jump landed d43 (0→102, three seasoned
regional links at once; raw 45→147) with nobody blooded
alive. Pin d43–56 (13 snapshot days, gated 99, veterans sole
short bar), released when new veterans stood by d63.
Linkfeast 115002 pinned in two spells (d40–42 on
war25+diplomacy34+plenty60, link broke, raw fell to 85;
d58–60 on plenty80) — war ledger points persist after the
killer dies, living-veteran count does not.

## Voice bars A/B/E (judgeable seeds only)

| Bar | Result |
|---|---|
| A fires/cadence | pass on sole judgeable seed: scaleclimb 115002, 13 pin-days, lines d43+d50 (gap 7, on-pin, count 2 ≤ ceil(13/7)+1=3) |
| B truthful | pass: both lines nobody/not-one + third-draft remedy, rd4.veterans=0 at line snapshots, no titles/"99", no co-clause (sole bind — correct) |
| E rotation | no-qualifying-pin (2 lines on judgeable seed; speakers Naran→Xavier distinct) |

Non-judgeable lines also truthful/on-pin (analyzer B-check):
linkfeast 115002 d40 Xavier, d58 Priya (gap 18d across the
broken-link spell — cadence honest, pin was interrupted).

Verbatim corpus lines:

- scaleclimb 115002 d43 Naran: "We haven't got the blooded
  fighter the fourth draft waits for — not one of us living
  has killed a third-draft beast. Somebody has to kill one
  and come home breathing, or we stay stuck just short."
- scaleclimb 115002 d50 Xavier: "It's not food or walls
  holding us. We're missing the blooded fighter the fourth
  draft waits for — nobody living here has killed a
  third-draft beast yet. One kill, and the killer home
  breathing: that's the price."
- linkfeast 115002 d40 Xavier: (same shape as Naran's)
- linkfeast 115002 d58 Priya: "Count us: nobody here has
  killed a third-draft beast and lived. Until one of us
  does, we're missing the blooded fighter the fourth draft
  waits for, and nothing else we pile up opens it."

Sense-test: lines read as people naming their bind weekly,
different mouths, remedy exact. The d43 line lands the same
day the diplomacy jump pins the village — the village hears
why the fourth draft didn't open the morning it should have.
That is the voice working as designed.

## Wall numbers (150d, per substrate)

| Substrate | National | Table | Wins | Wave4 | Wave5 | Median | Lost |
|---|---|---|---|---|---|---|---|
| socialite | 0/8 | — | 0/8 | 8/8 | 2/8 | 92d | 8/8 |
| linkfeast | 0/8 | — | 0/8 | 8/8 | 7/8 | 147d | 4/8 |
| scaleclimb (16) | 0/16 | — | 0/16 | 15/16 | 7/16 | 151d | 5/16 |

Scale wall unmoved — instrument arm. Socialite is a death
road (all lost, median 92d): feasting weekly without the
staged rally starves/fights badly. Balanced panel (§15):
not built — single-leg probe, no before/after lever, driver
has no panel builder (prereg, defervoice precedent).
Telemetry check vs scale-wall baseline: recorder-refusal
exit 2 as expected, baseline never rolled.

## Village assessment

These villages do not pile up bread or bonds instead of
fighting — they do both at once, and the fighting bloods a
veteran first. The defer4 pin in organic competent play is
rare (20 pin-days / 32 seed-runs) and, when it forms, forms
through loss: the one blooded fighter dies the week the
bonds season. 115002 scaleclimb is that story — veteran
dead, three fires sworn, draft held at 99 for two weeks
while Naran and Xavier name the price, then new killers
blood by d63 and the village walks through to a 199 pin
instead. Who thrived: linkfeast villages (standing
335–957, wave 5 7/8). Missing capability was never standing
growth — it is a combat-weak road: no existing policy
declines wave-3 fights long enough to cross on bread/bonds
alone.

## Metric review (§14)

Bars held; no re-scoring. Pool sizing (§14b) in hindsight:
judgeable-pin incidence on the best substrate is ~1/16, so a
≥2-seed GO bar needs ~32+ scaleclimb seeds at ~85s/seed —
the extension rule was correctly frozen but underpowered for
GO. The primary metric (pin incidence) did its job: it
separated the substrates (13 vs 6 vs 1) and named the
mechanism (veteran-death window + diplomacy jump). Next arm
should NOT just buy more scaleclimb seeds; it needs a
substrate that manufactures the window — courtship/covenant
(later peer-league jump, aid spend) or a flee-leaning
competent variant that declines wave-3 engagement — each a
redesign with its own prereg. Alternatively coordinator may
accept fixture + 1 judgeable corpus seed + 4 truthful lines
as confirmation enough to close blank #4; that is a
judgment call, not this arm's to make. Convergence:
**not converged** — voice corpus-observed, confirmation
still owed.

## Files

Prereg 98fa4b246; instruments c05e4c458 (driver/analyzer/
proof 32/32); corpora perseed-defer4probe-b-{socialite,
linkfeast,scaleclimb,scaleclimb-ext}/ (8+8+8+8); analyses
defer4probe-b-{pilot-,}analysis.json. No merge/push/bump by
worker.
