# sim-gearvoice-b — evidence (gear social life, voice-first)

**Verdict: GO** (frozen prereg bars A–E, `sim-gearvoice-b-prereg.md`
1e29084bb). Tier>1 weapons now have a social life at home: a
villager who takes one off the armory pile says so, a scholar
deposit draws a villager reaction (not scholar narration alone),
and a tier>1 weapon lying with an unburied corpse at the haven is
noticed weekly, dead named, in rotating voices. Default ON,
[needs-eyes], `GEARVOICE=0` opt-out. Voice-only proven: paired
trajectories byte-identical.

Band 121501–121508 fresh (0 hits, preregs + tracker + findings),
competent verbatim, 150d death-aware, substrate pinned both legs
(vetvoice/defervoice pins incl. GEARACCESS=1 HOLDERLAUNCH=1);
before `GEARVOICE=0`, after default on. Base master `3e0be14d1`,
lever `11b37191a` + cadence fix `0dc0fee98` + instrument fix
`326f3d160` (rebased onto master ef167a0d2 clean; proof re-run
post-rebase). 107 lines after, 8/8 seeds: corpse 89, deposit 9,
take 9, gift 0, spare 0 (both fixture-proven; corpus pool empty —
armory tier>1 max 0 on every seed because the pile distributes
same-day, and no spare-gift of tier>1 occurred).

## Frozen bars — exact numbers

| Bar | Rule | Result | Pass |
|---|---|---|---|
| A fires | ≥8 lines, ≥4/8 seeds, ≥2 kinds; fixture all 5 triggers | 107 lines, 8/8 seeds, 3 kinds corpus + gift/spare fixture | pass |
| B truthful | named speaker + real tier>1 weapon, no tier/stats/titles | 107/107 analyzer-verified; fixture giver/dead/equipped/unknown-def legs | pass |
| C voice-only | paired identity + sayDiff = lines | deaths/standing/peakWave/maxWave/scaleRank/villageLost/gameDays/won/endReason/pinDaily byte-identical all 8; sayDiff = lines every seed (5/16/18/15/14/21/10/8) | pass |
| D cadence | events ≤2/day, notices ≤1/day, notice repeat ≥7d; before 0 | all hold; before 0 lines; fixture silence legs (opt-out, tier-1, unknown def, no speaker, buried, wild corpse, cap) | pass |
| E sense-read | people talking about best gear | pass with weakness named below | pass |

Proof `test-gearvoice-b.js` 64/64 pre-corpus (56), post-fix (62),
post-instrument-fix and post-rebase (64); `test-vetvoice-b.js`
60/60 re-run green post-rebase. RNG neutrality in proof:
main-stream draws identical with/without firing.

**Two defects found by the corpus, fixed in-arm per prereg
re-run clause, same band, bars unchanged — disclosed:**
(1) Cadence: per-corpse notice keys cycled the haven corpse pool
(many bodies, many tier>1 weapons; maxCorpseTier 2–8/seed) into
275 corpse lines/8 seeds, near-daily. Fix: notice cadence per
kind total, 1/7d (`0dc0fee98`, proof +3). After leg re-run:
89 corpse lines, weekly. (2) Instrument: capture regex
case-sensitive missed sentence-initial shapes ("Off the armory
pile…", "Into the armory…") — sayDiff exceeded captured lines by
+1/+2 on two seeds while identity fields matched exactly; driver
gearSuspects capture identified the missed lines verbatim. Fix:
case-insensitive marker + analyzer kindOf, proof shape pin
(`326f3d160`). After leg re-run: sayDiff = lines all 8 seeds.
Before leg never re-run (voice off; cadence/instrument changes
cannot touch it, identity fields prove the pairing).

## Sense-test (§4) — verbatim corpus lines

- 121502 d80, the social beat whole: Declan: "The Phase sling
  goes into the armory, then. Whoever walks out next — that's
  the one you want in your hands." Filip, same pass: "The Phase
  sling, off the armory pile and into my hands. Let the next
  beast come and see it."
- 121504 d108 Sofia: "Off the armory pile, the Harvest Scythe —
  and I'll carry it like it matters, because it does."
- 121501 d74 Alison: "Paola's Worldbreaker Maul is still lying
  with them. When we're ready to say it out loud, somebody
  should carry it again." d81 Dale: "Still lying with Paola:
  the Worldbreaker Maul. It feels wrong to touch it. It feels
  worse to leave it."
- 121503 d33 Olivia: "Still lying with Sanjay: the Phase sling.
  It feels wrong to touch it. It feels worse to leave it."

Judgment: reads as people — want, pride, unease about touching
the dead's weapon; no tier numbers, no stats, nothing a villager
couldn't know. Weaknesses, audible: (a) corpse notices dominate
(89/107) because that pool is the one that exists every week —
the same corpse/weapon pair repeats weekly for months (Paola's
maul 5 lines, Kseniya's sling, Aisling's bow 8/8 on 121508)
through three rotating shapes; cadence sane, variety thin, and
the village never acts on it (voice-only by design — the take
itself is the next behavior blank). (b) Deposit reactor and
taker are sometimes the same person same pass (Tom, Nino,
Melissa) — plausible wanting, slightly staged. (c) Gift/spare
shapes are fixture-only; corpus never produced them.

## Wall numbers (both legs identical, by bar C)

National 0/8, table — (not observed), wins 0/8, wave-4 8/8,
wave-5 5/8, median survival 146d, villages lost 6/8. Standing
199-pinned on 121501/121505/121507; best 121506 standing 625
regional survived. Scale wall unmoved — voice arm. Note: SITVERB
flipped default ON on master mid-run (d68b96af5, armed wins
15/16 elsewhere); this corpus ran on the pre-flip base with
competent verbatim and no sit verb in either leg — wins 0/8 is
the honest leg result, not a SITVERB read. Balanced panel (§15):
`gearvoice-b-panel.md` attached, 8 paired cases, every mapped
metric delta exactly 0 (national 0→0, community loss 0.75→0.75,
deaths/run 103.75→103.75), decision review_required (screen
only). Telemetry check vs scale-wall baseline: recorder-refusal,
exit 2, as expected; never re-seeded.

## Village assessment

These villages are gear-rich and holder-poor: equipped tier>1
holders peak at 1–3 per seed while haven corpses pile up 2–8
tier>1 weapons nobody takes — the gearaccess funnel's corpse
blank, now spoken aloud weekly. Who thrived: 121506 (625,
survived, wave 5) and 121502 (600, lost d146). Who died: 63–134
deaths per seed, villages lost 6/8, three seeds pinned at 199
with vetvoice naming the veterans bind while gearvoice names
the dead's weapons — the two voices together make the stuck
village legible from inside. Missing capability is unchanged:
nobody picks the corpse weapon up. The blank filled is the
silence, not the taking.

## Metric review (§14)

Bars held; two definitions were wrong and are recorded for the
next voice arm: (1) notice cadence must be per-kind total, not
per-item — any pool with many distinct items cycles per-item
keys into spam (freeze the pool size in prereg next time);
(2) line-capture markers must be case-insensitive and pinned
against every phrasing shape including sentence-initial ones —
the vetvoice lesson, relearned. Bar A's ≥2-kinds rule passed on
corpse/deposit/take; gift/spare corpus absence is a pool fact
(armory empties same-day under GEARACCESS; spare gifts of tier>1
didn't occur), not a wiring defect — fixture proves both.
Convergence: **converged** for gear voice at home; next blanks
are grant-moment voice (contest/broadcast/kill prizes, scoped
out in prereg), corpse-weapon taking behavior, and shape
variety for long corpse pins.

## Files

Prereg `sim-gearvoice-b-prereg.md` (1e29084bb); lever
`11b37191a` [needs-eyes] (villager-build.js `_gearVoice` + five
hooks in villagerGearDay, driver/analyzer/panel builder/proof);
cadence fix `0dc0fee98` [needs-eyes]; instrument fix `326f3d160`;
corpora `perseed-gearvoice-b-{before,after}/` (8+8; superseded
after legs in /tmp, not committed); analysis
`gearvoice-b-analysis.json`; panel `gearvoice-b-panel.md` +
`.json` + `-{before,after}.json.gz`. Findings for coordinator
(not edited into hidden_files by worker): grant-moment voice
blank; corpse tier>1 taking behavior (89 notices, 0 takes);
gift/spare corpus pool empty under current substrate; shape
variety on long corpse pins. No push/bump/merge/flip by worker —
coordinator merges --ff-only, merged locally pending ship.
