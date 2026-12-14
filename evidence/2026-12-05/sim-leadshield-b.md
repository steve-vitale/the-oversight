# sim-leadshield-b — evidence (armed-ally interpose for wounded tier-1 leads)

**Verdict: PILOT-NO-GO, killed at pilot** (frozen prereg §4,
`sim-leadshield-b-prereg.md`). The shield fired **0 times** in
wave-4+ expedition fights on the pilot 8 seeds (bar ≥1), lead
deaths tied 1 → 1, kills 9 → 7 (inside the pilot kill bar).
Per §9/§14 the confirm 16 was NOT run — no confirm spend on an
invisible wave-4 effect, no re-score. All three levers stay
env-gated OFF; no default flip. Kill taxonomy (§14a):
**METRIC-BROKEN / substrate-scope, concept unproven** — the
lever as built is not wave-gated, so it fired somewhere the
instrument does not count (below) and moved trajectories
without ever staging in the fights it was priced for. The
staged mechanism itself is proof-proven (89/89); what failed
is contact in wave-4 fights on this band, plus an instrument
that cannot see the lever's off-wave fires.

Pilot: seeds 114901–114908, competent verbatim, 150d
death-aware, before pair-only (`GEARACCESS=1 HOLDERLAUNCH=1
LEADSHIELD=0` explicit), after pair+shield (`LEADSHIELD=1`),
substrate pins both legs per prereg §3, CHAMPRESTRAINT off.
Base master `18bfbdc8a`, prereg `49a384345`, lever+instruments
`ae39bfb12`. Validity clean: seed sets exact, env labels exact
all 16 files, 0 instrument errors. Proof
`test-leadshield-b.js` 89/89 pre-corpus AND post-corpus
(encounter-gear staged wounded tier-1 lead + tier-3 ally:
interpose fires, voiced once, blow lands on ally through ally
armor; tier-1 ally / equal-tier lead inert over 20 seeds each;
OFF and OFF-after-ON byte-identical outcome+log; analyzer
fixtures). Analyzer selftest 22/22; holderlaunch proof re-run
29/29 pre-corpus.

## Mechanism (pinned pre-lever, prereg §1)

Pooled pair corpora, 568 fought wave-4+ rows, 10 lead deaths:
monster blows split 60% lead / 40% all allies combined; the
only interposition in the engine was the lead bodyguarding an
ally. 9/10 deaths were `draw_fire` leads (9/122 draw-fire rows
died vs 1/446 without); 5/10 entered at ≤40 HP and died in
rounds 1–2 beside healthy allies; 5/10 were the exact
tier-1-lead/armed-ally shape (shape+wounded pool 14 rows/64
seeds). Sense-read: Karen (114609 d42, 38 HP, crowbar) drew
the Strike's eye, then stepped into the blow meant for Quinn,
the armed ally at 43 HP, and died to it — the person who
should be protected was doing the protecting. The lever:
`LEADSHIELD=1`, a blow aimed at a ≤40 HP lead is taken instead
by a live ally with strictly higher weapon-tier multiplier and
more HP than the lead, through the ally's own armor, voiced
once per fight ("X steps between Y and the beast. 'Behind me.
You've taken enough.'"). No RNG added; OFF byte-identical by
construction + proof.

## Pilot numbers (8 paired seeds)

| Metric | Pair-only | Pair+shield | Δ |
|---|---|---|---|
| Shield fires (w4 rows) | 0 | **0** | pilot bar ≥1 FAIL |
| Lead deaths | 1 | 1 | 0 (pilot bar ≤0 pass) |
| w4+ kills / kill seeds | 9 / 5 | 7 / 3 | −2 / −2 (pilot bar ≥−2 pass) |
| Any-tier seeds | 6 | 5 | −1 |
| Villages lost | 4/8 | 6/8 | +2 |
| vp deaths/100d | 10.52 | 11.19 | +0.67 |
| Ally downs | 3 | 4 | +1 |
| Fought w4 rows | 30 | 29 | −1 |
| Holder launches / deposits | 119 / 13 | 113 / 12 | — |

Wall (pilot 8): national 0/8 both, table not observed, wins
0/8 both, wave-4 8/8 both, wave-5 5/8 → 4/8, median survival
150d → 130d, villages lost 4/8 → 6/8, max standing 750 both.
Scale wall unmoved, as in every pair band. Pooled G-LEAD
arithmetic unchanged by this arm: pairpool pooled lead deaths
3 → 10 (+7 vs bar ≤+4); this pilot saved 0, so the pooled
price still needs ≥3 lead deaths saved per 64 seeds from some
protection lever — this one, as scoped, did not stage.

## Why zero wave-4 fires — and why the legs still diverged

The shape staged but the blow never arrived: after-leg
shape+wounded rows all fled or were never targeted while
wounded — Priya (114904 d59) fell to 31 HP beside Thabo
(tier-2, 91 HP) and ran before the next monster phase; Rosa
(114903 d96) entered the Reunion at 28 HP and both blows
landed on allies (40% share) before she ran; Sanne (114905
d91) reached 39 HP only when Fatima, the armed ally, was at
8 HP — weaker than the lead, correctly ineligible. The single
lead death both legs is Fatima (114905 d91, spoiler, entered
8 HP, tier-3 lead, unarmed allies) — outside the envelope,
byte-identical both legs. Pooled deaths were mostly
draw-fire leads who stand; this band's wounded shape leads
mostly run. That is band/substrate variance in who stays,
not a wiring failure (proof fires deterministically).

Yet 4 of 8 seeds diverged between legs (114902 standing
695→645; 114903 lost d133→d111, kills 2→0; 114904 survived
→ lost d130; 114908 survived 610 → lost d149 at 199, wave-5
reach lost) with **zero** counted fires. The lever is not
wave-gated: it can fire in wave-1–3 and non-expedition field
fights, which the w4dmgFights instrument does not record.
Those uncounted fires moved trajectories — and on this pilot
the movement was net harmful (villages +2, median −20d),
whether by ally wounds carried home or pure trajectory churn.
An instrument that cannot count its lever's fires cannot
price it; that, not the interpose idea, is the defect.

## Balanced panel (§15) + telemetry

`leadshield-b-panel.md` attached (8 paired pilot cases,
review_required screen). Community loss 0.5 → 0.75
regression_watch; village deaths/100d 88.00 → 91.47
regression_watch (all-deaths definition, diagnostic);
national 0 → 0. Telemetry vs scale-wall baseline:
**recorder-refusal as expected** — "refusing recorder-corpus
input: all 8 --current rows carry top-level anchorCommit…"
Reported as-is, baseline not rolled.

## Village assessment + sense-testing

Who thrived: 114905 both legs (750 standing, 4 kills, lost
d125 — spent winning, Fatima's death included), 114902 both
survived (695/645). Who died and why: 114901/114906/114907
never converted (199/175/199, 0 kills, lever never relevant);
the shield leg's extra losses (114904, 114908) show no
shield line in any wave-4 log — the villages were spent by
trajectory churn from uncounted off-wave fires, not by a
visible protection failure. Sense sample: no shield voice in
corpus (0 w4 fires); proof voice reads as a person protecting
their leader ("Behind me. You've taken enough."), with
engine description-names until known (knowledge gating).
Holder voice and door lines read as in pairpool; nothing new
robotic. Knowledge/capability missing: unchanged — second
living veteran / second link bind scale; lead survival binds
the pair's price, and this band's leads flee where pooled
bands' draw-fire leads stood.

## Metric review (§14)

Bars held as frozen; pilot-NO-GO stands, confirm not run, no
re-score. Two defects for the NEXT prereg, both mine:
(1) **Scope/instrument mismatch** — the lever fires at any
wave in any field fight, but fires are counted only in
wave-4+ expedition rows. Next arm must either wave-gate the
lever to ≥4 (matching the priced shape and the instrument)
or count fires on every fight row; wave-gating is the
smaller, cleaner change and also removes the off-wave
trajectory churn that cost villages here. (2) **Pilot pool
sizing** — shape+wounded rows priced at ~1.75 per 8 seeds
from pooled corpora, but a fire additionally needs a
lead-aimed blow while ≤40 HP before the flee check; on this
band that conjunction was 0/3 shape+wounded rows. A revised
pilot bar should be set from the conjunction rate, or the
trigger widened (e.g. ≤50 HP, or ally HP ≥ lead HP instead
of strictly greater) — each is a new prereg, not a retune of
this one. Seeds 114909–114916 were never run and remain
unused; whether a revised arm may pilot on them is a
coordinator call (band was reserved whole in this prereg).
Convergence: **killed-at-pilot** (concept unproven; mechanism
staged-proven, contact absent where priced).

Blanks: filled — in-fight interpose mechanism + proof;
pilot contact census. Documented — off-wave fire instrument
gap + wave-gate proposal (finding appended to
hidden_files/sim-findings.md).

## Incidents

Driver OUTDIR path doubled on the pilot before-leg
(`evidence/2026-12-05/evidence/2026-12-05/perseed-…`, OUTDIR
is relative to `evidence/2026-12-05/` in the driver); files
moved to the correct dir, contents untouched, disclosed.
Index clobber struck after both safe-commits; repaired via
ls-tree -r pipe, status/diff verified empty. Sibling load:
each 8-seed leg ~7 min wall 4-way chunked. No VM restart, no
write flap.

## Files

Prereg `sim-leadshield-b-prereg.md` (`49a384345`);
lever+instruments `ae39bfb12` (LEADSHIELD in
`src/js/fieldFights.js`, env-gated OFF; driver, analyzer,
panel builder, proof 89/89); corpora
`perseed-leadshield-b-{before,after}/` (8+8 pilot only);
`leadshield-b-pilot.json`; panel `leadshield-b-panel.md` +
`.json` + `-{before,after}.json.gz`. Finding appended to
hidden_files/sim-findings.md. No push/bump/merge/flip by
worker — coordinator merges --ff-only, merged locally
pending ship.
