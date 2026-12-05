# sim-corpseflip-b — evidence (single-lever CORPSEGEAR default-ON flip pricing)

**Verdict: GO pooled — flip stands, CORPSEGEAR default ON**
(frozen prereg §5, `sim-corpseflip-b-prereg.md` 8f163fcaa).
Priced alone, with FLEESTAY pinned OFF in both legs, the corpse-gear
default clears every absolute bar the combined flip failed:
**primary expedition wave-4+ vKill 2 → 9 (Δ +7, pooled bar ≥ +2)**,
**lead deaths 74 → 68 (Δ −6, bar ≤ +1)**, **vp deaths/100d
9.31 → 8.63 (Δ −0.68, bar ≤ +1.0)**, villages lost 3 → 3, wins
12/16 both legs, panel communityLost Δ 0. Takes 49 on 16/16 seeds,
lines = takes, holder-days +729, haven corpse-days −951. The price
that killed the combined flip twice (fliprejudge lead +5, vp +1.03)
does not appear for this lever alone on this band — the combined
price was the combination's (stay-bought extra fighting on top of
armed hands), not corpse-gear's. Per the frozen enablement rule the
flip stands; no revert. `CORPSEGEAR=0` remains the opt-out,
`FLEESTAY` default OFF unchanged. Build ae62b3073 [needs-eyes].

Pilot 124101–124108 + confirm 124109–124116 paired, judged pooled
16, competent verbatim, 120d death-aware win-truncated, before
`CORPSEGEAR=0`, after CORPSEGEAR UNSET (default-on leg),
`FLEESTAY=0` both legs (stay fires 0 both legs, validity-checked),
substrate pins identical both legs per prereg §3
(GEARACCESS/HOLDERLAUNCH pair =1, LEADSHIELD=0, etc.),
GRANTVOICE/SITVERB/COURT_ANSWER/GEARVOICE default ON unset both
legs (grantvoice landed at base c7ee288a1, shipped game includes
it; env label null recorded exact). Base master `c7ee288a1`,
prereg `8f163fcaa`, build `ae62b3073`. Validity clean pooled:
seed sets exact 16+16, env labels exact all 32 files (before
corpsegear `0`, after null, fleestay `0`/`0`, grantvoice null/null),
arm exact, anchor ae62b3073 all files, 0 instrument errors,
`allFights` every file, expW4 fires cross-ledger equal (0=0),
eligible outcomes sum to eligibleRows both legs. Freshness: 0 hits
124101–124116 (preregs + tracker + findings + perseed dirs) before
naming; band now used/reserved in full.

## Frozen bars — exact numbers (Δ = default-on − opted-out)

Pilot 124101–124108 (judged before confirm spend):

| Bar | Rule | Result | Pass |
|---|---|---|---|
| Insufficient | before pool staged ≥4/8 | pool 8/8 seeds | staged |
| P-MECH | takes ≥8, lines=takes, before 0, ≤1/day, stay fires 0 | takes **25** (8/8 seeds), lines 25, before 0, stay 0/0; holder-days 503→916 (+413), corpse-days 449→36 (−413) descriptive | pass |
| P-KILLS | expedition w4+ vKill Δ ≥ 0 | **0 → 1 (Δ +1)**; eligible conversion 0 rows both legs beside; w4+ monster-death kills 15→21 (+6) reported | pass |
| P-GUARD | lead Δ ≤ +1, lost Δ ≤ +1, vp/100d Δ ≤ +1.0 (absolute) | lead **41 → 34 (−7)**, lost 2 → 2 (0), vp **10.30 → 9.08 (−1.22)** | pass |
| P-SENSE | take lines read as people | pass, weakness below | pass |

Pooled 16 (pilot+confirm; confirm-only beside: primary 2→8,
takes 24, lead 33→34, vp 8.34→8.19, lost 1→1, wins 7/8 both):

| Bar | Rule | Result | Pass |
|---|---|---|---|
| MECH | takes ≥16, lines=takes, before 0, ≤1/day, stay 0 | takes **49** (16/16 seeds), lines 49, before 0, stay 0/0; holder-days 1554→2283 (+729), corpse-days 1010→59 (−951) descriptive | pass |
| KILLS | expedition w4+ vKill Δ ≥ +2 pooled | **2 → 9 (Δ +7)**; conversion 2/7 (28.6%) → 5/8 (62.5%) beside; w4+ monster-death kills 38→53 (+15) reported | pass |
| GUARD | lead Δ ≤ +1, lost Δ ≤ +1, vp/100d Δ ≤ +1.0, panel communityLost Δ ≤ +0.125 | lead **74 → 68 (−6)**, lost 3 → 3 (0), vp **9.31 → 8.63 (−0.68)**, panel communityLost 0.1875 → 0.1875 (Δ 0) | pass |
| W0 | wins Δ ≥ −1 pooled | wins 12 → 12 (0); national 0 → 0 | pass |
| SENSE | pooled take lines read as people | pass, weakness below | pass |

Panel (pooled 16 paired, §15): `review_required` screen only —
community loss Δ 0, table win rate 0.75 → 0.75, national 0 → 0;
village deaths/100d 99.7 → 103.1 regression_watch/signal is the
all-deaths diagnostic counting monster deaths (monster expedition
deaths 697 → 757 pooled — the village kills more of what it
fights), while the person guardrail (vp/100d) fell. Named, not
hidden; the frozen bars judge. `corpseflip-b-panel.md` attached.
Telemetry vs scale-wall baseline: **recorder-refusal as expected**
(anchorCommit rows), exit 2, baseline never re-seeded.

## Wall numbers

| | national | table | wins | wave4 | wave5 | median surv | lost | max standing |
|---|---|---|---|---|---|---|---|---|
| pilot opted-out (8) | 0/8 | — | 5/8 | 8/8 | 1/8 | 94d | 2/8 | 350 |
| pilot default-on (8) | 0/8 | — | 5/8 | 8/8 | 3/8 | 95d | 2/8 | 425 |
| pooled opted-out (16) | 0/16 | — | 12/16 | 16/16 | 6/16 | 94d | 3/16 | 475 |
| pooled default-on (16) | 0/16 | — | 12/16 | 16/16 | 7/16 | 95d | 3/16 | 555 |

Scale wall unmoved — corpse gear arms hands and finishes wave-4
fights; it does not climb scale (national 0/16 both legs, standing
199-pinned on 6/16 before, 5/16 after). Wins/lost identical; the
gain showed up in expedition kills and fewer player deaths, not
villages. One village neither won nor lost at horizon in either
leg (124106, 120d, village scale, standing 350→310).

## Village assessment

Who thrived: 124105 (lead deaths 11 → 4, standing 199 → 425,
wave 5 unlocked; Elif and Dale took Vivian's Starfall bow and Phase
sling on consecutive days d47–48 and the village stopped bleeding
leaders), 124104 (199 → 425, wave 5, 3 takes), 124111 (199 → 500,
wave 5, eligible kill seed), 124110 (standing 475 → 555, 9 takes —
but lead 6 → 9, the one seed paying the flipconfirm-shaped price;
won both legs, faster after, d109 → d94). Who died anyway:
124103 (lost both legs, 9 takes — Desmond's whole kit stripped by
four different hands d78–81, village still fell d86), 124107 and
124109 (lost both, 1 take each, gear arrived too late to matter).
Trajectory perturbation both ways, honestly: 124112/124113 lost
wave 5 and standing (465→199, 425→199) under defaults while
winning both legs — armed hands change which fights happen, not
only who wins them. Death causes pooled: monster expedition deaths
697 → 757 (more kills), villager "the wild" 60 → 52, starvation
9 → 8 — the village bleeds less and kills more. Knowledge missing
unchanged at scale (national 0/16). Blanks: filled — single-lever
default priced and standing, mechanism firing in the wild under
true defaults on every seed; documented — standing/wave-5
perturbation downside on 2 seeds, panel all-deaths diagnostic
rising on monster kills, take-shape repetition across speakers
(below). FLEESTAY single-lever default pricing remains unpriced
(its own prereg if wanted; combined flip stays refused).

## Sense-test (§4) — verbatim corpus lines

49 take lines read whole, all six shapes fired pooled (shook 11,
forgive 10, stayed 10, taken-not 8, hate 6, listening 4), dead
named in every line, zero consecutive-day same-taker shape repeats.

- Inheritance chains under defaults: 124110 Diego's Phase blade →
  Alicia d59 ("keep listening for them to ask for it back"), his
  Phase sling → Theo d60; Marco's Harvest Scythe → Estela d65 →
  Theo off Estela d71; Alicia's Starfall bow → Victor d81, her
  Phase blade → Valeria d82; Notker takes Sam's Apex Bow d86 and
  his Hardlight knife d87 in different shapes — one dead man's kit,
  one living man's two hands, grief rotating.
- 124103: Willow's Apex Bow → Vasyl d70, her Hardlight knife →
  Sari d71, Vasyl's Apex Bow → Diana d72 — the weapon outliving
  two holders in three days, each naming the last.
- 124115 Nadia takes Greta's Phase blade d74 ("Forgive me"), Zoe
  takes it off Nadia d81 ("I hate that I'm the one holding it").

Judgment: P-SENSE/SENSE pass — people taking a dead comrade's
weapon with feeling, rotation holding per taker. Weakness, audible:
shape repetition across *different* speakers on consecutive days
(124103 "Forgive me" d70, d71, d73 from three mouths) — the village
grieves in one shared idiom more than 16 villages should; rotation
memory is per-taker, not per-village. Named for a future variety
arm, not a flip blocker.

## Metric review (§14)

Bars held as frozen; GO stands on them. The corrected primary did
its job again and this time the guardrails agreed in sign — lead
and vp both fell pooled, so this is not a thin-primary pass bought
with bodies. Pilot primary was thin (0 → 1, eligible rows 0 both
legs — with FLEESTAY=0 the eligible subset barely stages in pilot);
the pooled confirm carried the kill signal (confirm-only 2 → 8,
conversion 28.6% → 62.5% beside), which is what the staged design
is for. Absolute pricing was stated and honored; descriptive price
is negative (6 fewer lead deaths for 7 more expedition kills).
Comparison to fliprejudge is band-different, not paired — the
honest claim is "single lever clears absolute bars on a fresh
band," not "the stay lever caused the combined price," though the
sign flip on both guardrails is consistent with that reading.
Panel villageDeaths counts monster deaths; never the person
guardrail (reconfirmed: panel +3.4/100d while vp fell −0.68).
Convergence: **converged** for CORPSEGEAR default — flip stands;
combined flip remains concept-dead at its scope; FLEESTAY default
unpriced singly.

## Proof + incidents

Pre-corpus: `test-corpseflip-b.js` 44/44 + analyzer selftest 15/15
(unset take fires+equips+voiced+tele, `=0` byte-identity second
pass, `=1` unchanged, FLEESTAY unset inert byte-identical to `=0`
on a narrow-firing fight, driver refusals incl. FLEESTAY pinned
and GRANTVOICE unset); inherited `test-corpsegear-b` 46/46,
`test-gearvoice-b` 64/64, `test-grantvoice-b` 62/62 — inherited
test edits disclosed: env pins only where unset changed meaning
(corpsegear off leg pinned `CORPSEGEAR=0`; gearvoice pinned
`CORPSEGEAR=0` around its notice legs), no assertion weakened;
grantvoice needed no edit (its corpse staging already pins `=1`).
Post-corpus: same four suites re-run green (44 / 46 / 64 / 62).
Index clobber after prereg + build commits, repaired via
`git ls-tree -r | git update-index --add --index-info` each time,
status verified clean on completed runs. Corpus incidents, all
recovered paired on anchor ae62b3073: pilot before-leg first
process hit its 900s timeout at 5/8 under sibling load (seed
124106 killed mid-run, no file; missing 3 seeds re-run same env);
VM restart killed pilot after-leg at 3/8 (before leg complete;
heartbeat re-established first, missing 5 seeds re-run same env);
confirm legs split across parallel processes, all exit 0. No seed
re-run over an existing file (driver refuses overwrite); legs
paired on one base throughout.

## Files

Prereg `sim-corpseflip-b-prereg.md` (8f163fcaa); build ae62b3073
[needs-eyes] (flip + driver/analyzer/panel builder/proof +
inherited env pins); corpora
`perseed-corpseflip-b-{before,after,confirm-before,confirm-after}/`
(32); `corpseflip-b-pilot.json` (PILOT-GO-pending-sense),
`corpseflip-b-analysis.json` (pooled GO-pending-panel-sense);
panel `corpseflip-b-panel.md` + `.json` + `-{before,after}.json.gz`.
Flip stands per enablement — no revert commit. No push/bump/merge
by worker — coordinator merges --ff-only; base c7ee288a1.
