# Journey leg ESTABLISHMENT — r358 run note (2026-12-12, Lane A)

## Run
Run id `playtest-20261212T1345Z` (scheduled Sat 2026-12-12 07:45
CST). Leg 1 establishment, days 14–40 window, 42-day horizon.
Rotation read **1** → write 2 at closeout. Base master `23ba3c23e`.
Pre-flight: lock created (none before), disk 54%, main-tree status
empty, pull up to date, reap skipped (registry lock held).
Registration queued ~11 min behind siblings (master advanced during
the wait); first heartbeat skipped (registry lock >120s), heartbeat
loop through run. Prereg frozen before pilot:
`evidence/2026-12-12/journey-establishment-r358-prereg.md`, committed
with instruments `19f2d0591` before the pilot ran (index clobber on
that commit repaired via ls-tree | update-index --add --index-info,
verified clean).

Plainly, per Steve Dec 8/9: this band does not show organic
convergence and is not reported as doing so. Establishment is judged
on its frozen bars; shaped vs organic never blurred.

## Panel
**FRESH band 235101–235108** (git grep over evidence/**/*.md +
scripts/*.js: no 23510x lines; the only 234–240-range hit was
r357 prereg's range text; pilot 235101 first, 35s clean; panel exit
0, 4m16s for the remaining seven). Driver + analyzer are r353 clones
verbatim except run/output names + default seed. Analyzer exit 0,
481 lines. Determinism: 235101 replayed after panel — JSON + convo
**byte-identical** (sha256 OK).

All eight villages alive at end (9–12 souls, wave 3–4, standing
50–199, two villages pinned at 199); no collapse, no broken-water
dawns, 1 jam-day (235101). Deaths 24–74/seed (panel 380);
pantryEnd 4,350–101,585; 0 stranded runs; **0 arrivals**.

## Verdicts (frozen bars)
- **Q1 STRANDED-CLOSE, TWENTY-SECOND BAND: NO-OPPORTUNITY.** 0
  stranded runs panel-wide. Mechanism carried by proofs (below).
- **Q2 MOOT-CLOSE: NO-OPPORTUNITY.** 0 moot-closes, 0 reappeared,
  0 exiles. Proof mootclose-r269 36/36 re-green.
- **Q3 SILENT-ARRIVAL: binding PASS (0 silent), supply expectation
  FAILS.** **0 arrivals** panel-wide. Sequence now
  0,0,0,0,9,0,4,0,3,7,4,0 — the ≥1 expectation keeps failing on
  alternate bands; nobody walked into any village this band.
- **Q4 GUARDRAILS: GO — all four within band, BASELINE ROLLED.**
  Vs the 72-seed baseline: deaths 47.5/seed vs 51.3 (−7.4%, bar
  [35.9, 66.7] ✓), popAlive 10.6 vs 9.3 (+14.3%, bar [6.5, 12.1]
  ✓), pantry MEAN **49,968 vs 38,424 (+30.0%, bar [19,212, 57,636]
  ✓)**, median 48,559, starvationDeaths **0 ✓**. Per the frozen
  roll condition the band pools: baseline now **80 seeds** (deaths
  4076 / popAlive 754 / pantryKcal 3,166,284 / starvation 0; means
  51.0 / 9.4 / 39,579), backup
  `establishment.json.20261212-pre-r358.bak`. Telemetry check
  flagged 3 LOUD lines (−90/−87/−86% on sums) — the documented
  seed-count artifact (8 files vs 72-seed baseline sums);
  adjudicated on means above. **Pantry did not breach a second
  straight band, so the pre-registered regime re-seed proposal is
  NOT triggered** — but the distribution is bimodal (four villages
  73k–102k, three under 11k), so the mean passing is not the same
  as food pressure being even.
- **Q5 SPOTTER: GO.** Cumulative 120 (bar ≥20 ✓), **8/8 seeds >0**,
  FASTER-ID 8/8 (312 benefit plays in 398 bump calls), end-holding
  101 (8/8 >0), **LADDER 7/8** (bar ≥6/8).
- **Q6 SCHOLAR DEATHS: 2 — WATCH.** Both on 235108, both "the wild":
  Kathleen d31 (haven-edge), Betty d44. Haven-edge share 1/2;
  **stranger kills 0** — the r353 named watch did not recur; no
  unnamed causes. Counts: r302 7, r306 1, r310 4, r315 7, r320 5,
  r324 8, r330 3, r335 0, r340 3, r345 5, r349 3, r353 5, r358 2.
- **Q7 SLEEP-RETRY: 130 tried, 128 advanced — 2 non-advances**
  (below the ≥5 question line). DAY-DESYNC net drift +16, 18
  attributed / 0 unattributed — GO.
- **Q8 EXILE RATE: 0 — WATCH.** No exiles, no moots. Counts now
  11, 8, 3, 6, 10, 13, 2, 2, 3, 5, 3, 6, 2, 2, 2, 3, 0.
- **Q9 PEOPLE BARS (binding): PASS 3 of 3, second straight.**
  Double-goodbye **0** (finished-farewell family +2: Gladys, Luis);
  smiling closer on owed grief **0**; fabricated settled claim
  **0**. Meta resume quotes **×5/16 — no drop** after the resume
  winddown-quote fix (see people check).
- **Q1b WANT-RAISE: GO.** 69/567 (12.2%; bar ≥10%), zero-raise
  seeds 0/8. F5 floor shape recurs descriptively (thinnest seed
  2.8%, fattest 30.1%).
- **Q1 FAVORLESS ASK: GO.** 2/69 (2.9%; bar <20%).
- **Q2 SITTING CLOSES: GO.** 0/16 CUT; 3 engine-ended with closing
  beats.
- **WARN-HEED: GO.** 39 sittings, 14 delivered, **0
  engaged-unnamed**.
- **COUNTER LABELS: clean.** 189 lines, 0 comma-clause, 0 em-dash.
- **BOWCRAFT: 28 bows equipped** (r353: 26) — reported only.
- **SETTLED-FAVOR / DRY2 / SELFWIT: all 0.**
- **WINPLAN: GO.** Plans seeded 8/8 (planSeeds 23);
  partyDepartures 72 on **7/8 seeds** (235107 zero departures —
  the quiet village); partyFights 298; depart beats 66 ≤
  departures. Seeds-with-plans watch (≥7/8): **8/8 — met**.
  **TRIO GAP: 0 trios, 0 quads — 26th straight run.** Pairs only.
- **END BAR: GO.** 11/11 broken-live forage opportunities closed
  within 2 dawns. TRUST 0 drops. JAM 1 day (235101).
- **CODEX:** 286 plants panel-wide (r353: 337).
- **VILLAGE BAR: GO.** 8/8 aliveAt40 ≥7 by the field (min 10), and
  all eight genuinely standing at d40.
- **QUIET-VILLAGE WATCH: one quiet village.** 235107 standing 50,
  wave 3, zero win-plan departures, planSeeds 1 — standing but not
  reaching; the other seven 140–199, two at the 199 pin.
- **Q10 NEW-CODE WATCHES:** 'that raid' thread labels present and
  consistent (Terrence/Marvin recaps); role menu ×2 sittings with
  holders named and displaced-holder transfer voiced (Natalie,
  Isabel); crisis-voice openers good (muster/Eater, raid kill).
  No CAPVOICE, DOORBEAT, DOORFINAL, CHARTERVOICE, TRUSTVOICE,
  INITSTAMP, summons, or show-end lines in convo grep. NV
  double/triple gesture **0**; question-then-slammed closers **0**;
  teach re-ask loops **0**; subject-dismissal stitches **3
  variants**; Columbus origin verbatim **3 sittings**;
  parting-after-parting (finished-farewell family) **2**; **meta
  resume quotes ×5/16 openings**; "Good talk…" closer family ×3
  sittings; Consuelo origin missing-question stitch ×1.

## Village assessment (plain words)
Eight villages standing at day 40 — 10 to 12 souls, wave 3–4,
standing 50–199 with two villages at the 199 pin and one quiet
village (235107, standing 50, wave 3, nobody setting out). Nobody
collapsed; water never broke; nobody starved; nobody arrived and
nobody was exiled. Two scholars died, both to the wild on the same
seed (235108) — no stranger kills this band. Pantries split:
four villages fat (73k–102k kcal), three lean (under 11k), mean
49,968 back inside the guardrail after r353's breach. Death toll
380 (villager combat 193, expedition 153, combat 23, monster 5,
wound 2, wild 2, Highbeam Deer 1, Gavel 1; 369 monsters, 11
villagers). Knowledge spreads everywhere (spotter 120, ladder 7/8,
every scholar foraged). Parties are still pairs, 26 runs straight.
Every village formed a win-plan; one never acted on it.

## People check — PASS 3 of 3 (sense; all 16 sittings read)
Detail: hidden_files/evidence/2026-12-12/
journey-establishment-r358-peoplecheck.md. Binding bars all pass —
second straight full pass. Beyond the bars: meta resume quotes
×5/16 with no drop after the winddown-quote fix (opening quotes are
a different surface than the snippet fix), finished-farewell +2,
Columbus verbatim ×3, subject-dismissal ×3, "Good talk…" ×3, one
missing-question origin stitch. Model sittings: Marvin (raid kill
+ grief), Terrence (muster + Nina), Natalie (roles as promises),
Luis (cut he can't clean), Molly (secret + counted debt).

## Blank filled / documented
No src change this run. Documented blanks for the build arm, in
order: (1) **Arrivals supply** — 0 arrivals, expectation fails on
alternate bands (…,7,4,0); whether arrival supply is luck or a
throttled channel is undetermined. (2) **Meta resume quotes ×5/16**
— the winddown-quote fix did not move opening resume quotes.
(3) **Quiet village shape** (235107: standing 50, wave 3, zero
departures) — plan seeded, never acted on. (4) **Pantry bimodality**
— mean inside band, distribution split fat/lean. (5)
**Finished-farewell family** (+2) — r329 Steve-call still open.
(6) Trio gap 26th run. Cleared this band: pantry breach (mean back
inside, baseline rolled to 80), stranger-kill watch (0), scholar
deaths back to WATCH (2), people bars (3/3 again), exiles (0).

## Reachable / fun / winnable
Reachable: yes — contests, role menus, raid/muster crisis voice,
win-plan departures, wave 4, teach/secret/debt sittings all fire in
the d14–40 window; arrivals and exiles did not fire this band.
Fun: crisis-voice and grief sittings, roles-as-promises transfers,
and villages at the standing pin are the good half; a quiet village
that never sets out, nobody new walking in, and resume openings
quoting the machinery are the leak. Winnable: not judged on this
leg — standing 50–199 by end (two at the 199 pin), none near
national; establishment threats are arrival supply and quiet-village
stall, not a uniform squeeze.

## Metric review
1. **Q4 pantry back inside; baseline rolled to 80 seeds.** The
   pre-registered second-breach trigger did not fire, so no regime
   re-seed. Keep bars; watch bimodality descriptively — a passing
   mean over a split distribution is weaker evidence than the bar
   implies, but changing the bar needs a prereg, not a note.
2. **Q1/Q2 NO-OPPORTUNITY both:** 0 stranded, 0 moot-closes,
   0 exiles. Bars keep binding; proofs carry the mechanisms.
3. **Arrivals expectation fails again (0):** sequence
   0,0,0,0,9,0,4,0,3,7,4,0. Keep ≥1; the alternation itself is the
   finding to hand the build arm.
4. **Q5 every-seed clause:** passed 8/8 again — keep both numbers
   binding.
5. **Want-raise:** 16.3% → 12.2%, bar met; F5 thin/fat shape
   (2.8% / 30.1%) recurs descriptively.
6. **People bars:** second straight 3/3 pass. Bars work;
   finished-farewell family still needs the Steve call; meta resume
   quotes need their own surface fix, not the snippet one.
7. **Scholar deaths back to WATCH (2):** stranger-kill shape did
   not recur; one investigate band (r353) now reads as variance.

## Gate / closeout
No src change. Inherited proofs re-green: r324 winddown 6/6,
cancel-press 31/31, mootclose 36/36, resume-winddown-quote 17/17.
Panel + analyzer + determinism replay are the evidence. Telemetry
LOUD lines adjudicated above (seed-count artifact on sums; means
all within band); baseline ROLLED to 80 seeds per frozen condition.
Commits ready for coordinator merge — "merged locally, pending
ship" is the coordinator's to complete.
