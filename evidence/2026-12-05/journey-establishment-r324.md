# Journey leg ESTABLISHMENT — r324 run note (2026-12-05, Lane A)

## Run
Run id `journey-establishment-20261205T2014Z-r324` (scheduled Sat
2026-12-05 13:45 CST). Leg 1 establishment, days 14–40 window, 42-day
horizon. Rotation read **1** → write 1→2 at closeout. Base master
`137e1fe28` (sim-broadcastgrant-b evidence). Pre-flight: no lock
existed; lock created 2026-12-05T20:14:34Z; main tree clean
(completed status, empty); disk 47%; pull already up to date; reap
exit 0 (9/16 active, sibling dirty-tree LOUD lines only). Worktree
`journey-establishment` registered exit 0 (~11 min checkout under
load); heartbeats through the run. Prereg frozen before pilot:
`evidence/2026-12-05/journey-establishment-r324-prereg.md`, committed
with instruments `db07ee11b` before the pilot ran. Safe-commit index
clobber on that commit — repaired via ls-tree | update-index --add,
verified clean.

## Panel
**FRESH band 110551–110558** (pilot 110551 first; 110451–458 rejected
— used r321). Driver + analyzer are r320 clones verbatim except
run/output names + default seed (diff 4 lines each). Pilot clean;
panel exit 0; analyzer exit 0, 542 lines. Determinism: 110551
replayed after the panel — JSON + convo **byte-identical** (sha256 OK).

All 8 villages alive at d40 (aliveAt40 2–11) and at end (1–10);
waves 3–4; standing 0–160; deaths 37–74/seed (panel 411); pantryEnd
3,600–52,360; 0 jam-days, 0 broken-water dawns, 0 stranded runs,
**9 arrivals**. Seed 110556 near-collapse: aliveAt40 2, aliveEnd 1,
pantry 3,600. Seed 110551 standing 0 at end.

## Verdicts (frozen bars)
- **Q1 STRANDED-CLOSE, FIFTEENTH BAND: NO-OPPORTUNITY.** 0 stranded
  runs. Favor-cancel analyzer fix still unexercised in the wild;
  mechanism carried by proof cancel-press 31/31 re-green.
- **Q2 MOOT-CLOSE: NO-OPPORTUNITY.** 0 evictions, 0 moot-closes.
  Proof mootclose-r269 36/36 re-green.
- **Q3 SILENT-ARRIVAL: GO — SUPPLY RECOVERED.** **9 arrivals**
  panel-wide (5 narrated-by-name, 4 narrated-descriptive), 0 SILENT.
  First non-zero band after four straight zeros (r306, r310, r315,
  r320). The ≥1 expectation passes; whether supply was fixed by a
  confound (CORPSEGEAR default ON / grant voice) or band variance is
  not adjudicated here — next band reads it.
- **Q4 GUARDRAILS: GO — all four within band, BASELINE ROLLED.**
  Vs the r320-rolled 48-seed baseline: deaths 51.4/seed vs 49.8
  (+3.2%, bar [34.9, 64.7] ✓), popAlive 7.4 vs 9.3 (−20.4%, bar
  [6.5, 12.1] ✓), pantry MEAN 24,202 vs 36,345 (−33.4%, bar
  [18,173, 54,518] ✓), median 18,804, starvationDeaths **0** ✓.
  Per the frozen roll condition the band pools: baseline now 56
  seeds (deaths 2801 / popAlive 505 / pantryKcal 1,938,177 /
  starvation 0; means 50.0 / 9.0 / 34,610), backup
  `establishment.json.20261205-pre-r324.bak`. Telemetry check flagged
  3 LOUD lines (−83/−87/−89% on sums) — the documented seed-count
  artifact (8 files vs 48-seed baseline sums); adjudicated on means.
- **Q5 SPOTTER: GO.** Cumulative 144 (bar ≥20), 8/8 seeds >0,
  FASTER-ID 8/8 (279 benefit plays in 396 bump calls), end-holding
  63 (8/8 >0), **LADDER 6/8** (bar ≥6/8).
- **Q6 SCHOLAR DEATHS: 8 — INVESTIGATE, worst band yet.** Roberto
  d37 sickness (110551), Judith d26 lockjaw + Mateo d45 the wild
  (110552), Blanca d39 the wild + Desmond d44 the arena (110554),
  Isabella d30 the wild (110555), Ernesto d29 the wild (110556), Bao
  d39 the wild (110557). Haven-edge share: **8/8** — every scholar
  died at (4,4) atHaven=true insideHaven=false. No unnamed-cause,
  no starvation. Counts: r302 7, r306 1, r310 4, r315 7, r320 5,
  r324 8. The haven edge is the scholar mortality site, full stop.
- **Q7 SLEEP-RETRY: 85 tried, 85 advanced — 0 non-advances.**
  DAY-DESYNC net drift +9, phase attribution 9/9, 0 unattributed — GO.
- **Q8 EXILE RATE: 5 — WATCH.** All moot, all HEARD, 0 UNHEARD,
  0 PRESENT (Charlotte + Luis 110553 d15; Rosa + Jesse + Elena
  110556 d30). Counts now 11, 8, 3, 6, 10, 13, 2, 2, 3, 5.
- **Q9 PEOPLE BARS (adopted this run, binding): FAIL 2 of 3.**
  Double-goodbye **1** (Henry 110558, bar 0); smiling closer on
  owed grief **1** + 1 borderline (Brianna 110557; Nino 110551
  warm-closer variant, bar 0); fabricated settled-confession **0**
  (bar 0 — PASS, Giuseppe shape did not recur). Both breached
  shapes fixed in-leg, see below.
- **Q1b WANT-RAISE: GO.** 95/518 (18.3%; bar ≥10%), zero-raise
  seeds 0/8, F5 floor shape absent (thinnest 13.7%, fattest 25.4%).
- **Q1 FAVORLESS ASK: GO.** 2/95 (2.1%).
- **Q2 SITTING CLOSES: GO.** 0/14 CUT; 3 engine-ended with closing
  beats. (Seed 110556 convo file empty — 14 sittings across 7 seeds;
  the near-collapse village held no wedge sittings.)
- **WARN-HEED: GO.** 10 sittings, 6 delivered, **0 engaged-unnamed**.
- **COUNTER LABELS: clean.** 206 lines, 0 comma-clause, 0 em-dash.
- **BOWCRAFT: 28 bows equipped** (r320: 19).
- **SETTLED-FAVOR / DRY2 / SELFWIT: all 0.**
- **WINPLAN: GO.** Plans seeded 8/8 (planSeeds 31); partyDepartures
  85 on 8/8 seeds; partyFights 280; depart beats 60 ≤ departures.
  **TRIO GAP: 0 trios, 0 quads — 19th straight run.** Pairs only.
- **END BAR: GO.** 19/19 broken-live forage opportunities closed
  within 2 dawns. TRUST 0 drops. JAM 0.
- **CODEX:** 282 plants panel-wide (r320: 340).
- **VILLAGE BAR: GO.** 8/8 alive at d40 — but 110556 at 2 souls is
  alive in name only; the bar does not see near-collapse.
- **QUIET-VILLAGE WATCH: TRIGGERED on 110551** (standing 0 at end;
  others 20–160). r320 cleared 45–185; this band one village gained
  no standing at all in 45 days.
- **Q10 NEW-CODE WATCHES:** no SITVERB, courtvoice, FLEESTAY,
  STAYVOICE, or LEADSHIELD lines anywhere in the corpus (grep over
  per-seed JSON + convo: zero hits each). NV double/triple gesture
  **0**; day-count double-answer **0** (second clean band);
  confession case-menu derail **0**; identical origin templates
  **0** (no origin exchange fired); question-then-slammed-shut
  closers **3** (Carol 110553, Valeria 110555, Roger 110557 — down
  from r320 ×4, same shape); teach re-ask filler loops **3**.

## Village assessment (plain words)
Eight villages, all technically standing at day 40, but the spread
widened: two thriving (10–11 souls, wave 4, standing 100–150), one
near-dead (110556: 2 souls at d40, 1 at end, pantry 3,600, three
exiled on d30), one gaining no standing at all (110551). People
arrived again — nine newcomers, every one narrated — after four
bands of nobody. The death toll ran mid-band (411: villager combat
206, expedition 142, combat 20, monster 13, wound-that-wouldn't-
close 9, sickness 7, ambush 5, the wild 5, lockjaw/arena/Big
Beast/Moderator 1 each; 368 monsters, 38 villagers, 5 people).
Scholars died eight times, every one at the haven edge — the wild
and sickness pick them off at (4,4), never inside, never starving.
Knowledge spreads and holds (spotter 144, ladder 6/8). Parties are
still pairs, 19 runs straight.

## People check — FAIL (sense; all 14 sittings read, delegated)
Binding bars breached: Henry 110558 double-goodbye ("Okay. We'll
pick this up later." → "Good talk. I feel like I know you a little
better now.", no player line between); Brianna 110557 smiling
closer on owed grief (grief resume opener, never returned to, ends
smiling "Come back anytime."). Fabricated settled-confession 0 —
the r320 Giuseppe shape did not recur; both secret-place exchanges
were places actually shown. Beyond the bars: question-slam closers
×3, subject-dismissal stitches ×4, teach re-ask loops ×3, meta
resume quote ×1 (Carol 110553 quotes narration as spoken history),
roster-gossip loop (Brianna), identical templates heavy ("Good
talk…" closer ×5 sittings). Model sitting: Lucas 110554 — feverish
cut, concrete want, commitment planted ("I'll be resting. Come
find me."). Want-driven sittings read like people; resume-driven
sittings leak meaning through template filler.

## Blank filled / documented
Filled (game code, [needs-eyes]): **owed-grief smiling closer +
pure-farewell want-close after winddown.** Root causes: (1) r306
griefLive read npcMood + fresh corpses, but an owed-grief resume
sitting is neither — griefLive now also reads the sitting's own
marks (`_resumeOwnsTid === 'grief'`, thread grief, seek_comfort /
seek_taken want) in convo-mood.js, quiet parting instead of smiling.
(2) Curious/just_company pure-farewell close lines landed after the
winddown beat already said goodbye — convoWantCloseLine now
suppresses those two lines when windingDown; content closes still
land. A broader mood-goodbye suppression was tried first and
reverted: r214 pins mood parting after winddown as intended (9/1
baseline restored). Proof
`test-journey-establishment-r324-winddown-double-goodbye-20261205.js`
6/6 (RED before: exact wild lines; controls: warm parting without
grief lands, curious close without winddown lands, content close
after winddown lands). Inherited: r308 one-goodbye 3/3, r306
grief-goodbye 6/6, r214 9/1 (I pre-existing, same before/after),
cancel-press 31/31, mootclose 36/36. test-convo-mood FATALs
pre-existing (identical before fix). Post-fix re-panel of 110557/
110558 diverges by RNG reshuffle (sittings do not recur; no "Come
back anytime" in either file) — proof test carries the mechanism.
Documented blanks for the build arm, in order: (1) **scholar
haven-edge mortality** — 8 deaths, 8/8 at (4,4); investigation
target is why scholars sit exposed at the edge to wild/sickness.
(2) Question-slam closers ×3 + subject-dismissal stitches ×4.
(3) Teach re-ask loops ×3 (already taught a plant same sitting).
(4) Quiet village 110551 standing 0. (5) Near-collapse invisibility
— village bar counts 2-soul 110556 as alive. (6) Trio gap 19th run.
(7) Arrivals recovery attribution (confound vs variance).

## Reachable / fun / winnable
Reachable: yes — contests, exiles, arrivals, win-plan departures,
wave 4 all fire in the d14–40 window; stranded runs did not fire.
Fun: arrivals returning and want-driven sittings (Lucas) are the
good half; resume-driven filler and endings that smile over owed
grief are the leak — both breached shapes fixed this run, the
filler pattern remains. Winnable: not judged on this leg — standing
0–160 by end, none near national; the establishment threats are
scholar mortality at the haven edge and village near-collapse, not
food (starvation 0, pantry mean inside band).

## Metric review
1. **People bars adopted and immediately binding:** both new bars
   breached on first read and both shapes fixed in-leg — the bars
   work. Keep all three.
2. **Q4 roll executed as frozen:** all four within band → pooled
   48→56 seeds. New means (50.0 / 9.0 / 34,610) are next band's
   denominators.
3. **Arrivals expectation vindicated:** four zeros then 9 — retiring
   the ≥1 expectation would have hidden the recovery. Keep.
4. **Village bar blind to near-collapse:** 110556 (2 souls d40)
   passes 8/8. Proposal next prereg: report min aliveAt40 and bar
   ≥6/8 seeds with aliveAt40 ≥5 alongside the alive bar.
5. **Q6 haven-edge sub-metric is now the metric:** 8/8 haven-edge.
   Scholar-death count alone understates the shape; keep both.
6. **Q1 analyzer fix still unexercised:** 0 stranded fifteenth band;
   proof tests carry it.

## Gate / closeout
Src change: convo-mood.js +14, convo-wants.js +11 (voice/arbitration
only, no mechanics). Proof 6/6 + inherited above. Full gate not run
— targeted convo proofs green at baseline; panel + analyzer +
determinism replay are the evidence. Telemetry LOUD lines
adjudicated above (seed-count artifact), baseline rolled per frozen
condition. Merged locally, pending ship (merge record in closeout
below / memory log).
