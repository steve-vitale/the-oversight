# Journey leg ESTABLISHMENT — r362 run note (2026-12-12, Lane A)

## Run
Run id `playtest-20261212T1945Z-establishment-r362` (scheduled Sat
2026-12-12 13:45 CST). Leg 1 establishment, days 14–40 window, 42-day
horizon. Rotation read **1** → write 2 at closeout. Base master
`064b16d34`. Pre-flight: lock created (none before), disk 54%,
main-tree status empty (completed), pull up to date, reap skipped
(registry lock held). Registration queued ~65 min behind sibling
registry contention: two register attempts timed out mid-checkout
(240s, 1200s; partial trees reaped, branch clean), third attempt
detached succeeded; branch reset to then-current master before the
prereg commit. Heartbeat loop through run (one 60s heartbeat timeout
under contention; loop covered). Prereg frozen before pilot:
`evidence/2026-12-12/journey-establishment-r362-prereg.md`, committed
with instruments `fde7043e1` before the pilot ran (index clobber on
that commit repaired via ls-tree | update-index --add --index-info,
verified clean).

Plainly, per Steve Dec 8/9: this band does not show organic
convergence and is not reported as doing so. Establishment is judged
on its frozen bars; shaped vs organic never blurred.

## Panel
**FRESH band 243101–243108** (git grep over evidence/**/*.md +
scripts/*.js: no 24310x lines; hidden-files matches were float
substrings only). Pilot 243101 first, exit 0; panel exit 0. Driver +
analyzer are r358 clones verbatim except run/output names + default
seed. Analyzer exit 0, 558 lines. Determinism: 243101 replayed after
panel — JSON + convo **byte-identical** (sha256 OK).

All eight villages alive at end (8–12 souls, wave 3–4, standing
75–199, one at the 199 pin); no collapse, no broken-water dawns, 1
jam-day (243106). Deaths 43–101/seed (panel 454; 243101's 101 is the
outlier); pantryEnd 12,994–73,557; 2 stranded runs; **0 arrivals**;
1 non-death departure (Casey fled d23, 243108, logged).

## Verdicts (frozen bars)
- **Q1 STRANDED-CLOSE, TWENTY-THIRD BAND: NO-GO (horizon-truncated).**
  2 stranded runs, 1/2 closed: 243105 closed same dawn (d9,
  bearer-end). 243101's Nikos forage_help run stranded d44 (bearer
  Giuseppe killed by a stranger d42; first stranded dawn logged d44,
  two dawns after the bearer's death) and was still open at horizon
  end d45 — the 2-dawn deadline (d46) falls past the horizon, so the
  mechanism neither closed it in window nor had its full window.
  Frozen wording is GO iff every run closes within 2 dawns; it did
  not, so NO-GO stands, no re-score. Attribution is truncation, not
  a demonstrated mechanism failure; the d42→d44 detection lag is a
  separate named blank.
- **Q2 MOOT-CLOSE: NO-OPPORTUNITY.** 0 moot-closes, 0 reappeared,
  0 exiles. Proof mootclose-r269 36/36 re-green.
- **Q3 SILENT-ARRIVAL: binding PASS (0 silent), supply expectation
  FAILS again.** **0 arrivals** panel-wide. Sequence now
  0,0,0,0,9,0,4,0,3,7,4,0,0 — two straight zero bands after the
  alternation; nobody walked into any village.
- **Q4 GUARDRAILS: GO — all four within band, BASELINE ROLLED.**
  Vs the 80-seed baseline: deaths 56.8/seed vs 51.0 (+11.3%, bar
  [35.7, 66.3] ✓), popAlive 9.8 vs 9.4 (+3.8%, bar [6.6, 12.2] ✓),
  pantry MEAN **31,405 vs 39,579 (−20.7%, bar [19,790, 59,369] ✓)**,
  median 28,238, starvationDeaths **0 ✓**. Per the frozen roll
  condition the band pools: baseline now **88 seeds** (deaths 4530 /
  popAlive 832 / pantryKcal 3,417,525 / starvation 0; means
  51.5 / 9.5 / 38,836), backup
  `establishment.json.20261212-pre-r362.bak`. Telemetry check flagged
  3 LOUD lines (−89/−90/−92% on sums) — the documented seed-count
  artifact (8 files vs 80-seed baseline sums); adjudicated on means
  above. Pantry distribution less split than r358 (one fat village
  73,557, rest 13k–40k).
- **Q5 SPOTTER: GO.** Cumulative 117 (bar ≥20 ✓), **8/8 seeds >0**,
  FASTER-ID 8/8 (213 benefit plays in 292 bump calls), end-holding
  86 (7/8 >0 — 243106 end-holding 0 after Caroline's death),
  **LADDER 6/8** (bar ≥6/8, met exactly).
- **Q6 SCHOLAR DEATHS: 4 — WATCH (at the line).** Giuseppe d42
  (a stranger, 243101), Terry d8 sickness + Kayla d35 lockjaw
  (243105, both atHaven), Caroline d43 the wild (243106).
  Stranger kills 1; no unnamed causes. Counts: r302 7, r306 1,
  r310 4, r315 7, r320 5, r324 8, r330 3, r335 0, r340 3, r345 5,
  r349 3, r353 5, r358 2, r362 4.
- **Q7 SLEEP-RETRY: 85 tried, 80 advanced — 5 non-advances** (at
  the ≥5 line, but 0 unattributed, so the question does not
  trigger). DAY-DESYNC net drift +10, 18 attributed / 0
  unattributed — GO.
- **Q8 EXILE RATE: 0 — WATCH.** No exiles, no moots. Counts now
  11, 8, 3, 6, 10, 13, 2, 2, 3, 5, 3, 6, 2, 2, 2, 3, 0, 0. One
  fled departure (Casey d23, 243108) logged honestly, not an exile.
- **Q9 PEOPLE BARS (binding): PASS 3 of 3, third straight.**
  Double-goodbye **0** (finished-farewell family **+6**, up from
  +2 — now the dominant closer shape); smiling closer on owed grief
  **0**; fabricated settled claim **0**. Meta resume quotes
  **×8/16 openings — worse** (r353/r358 ×5).
- **Q1b WANT-RAISE: GO.** 67/550 (12.2%; bar ≥10%), zero-raise
  seeds 0/8. F5 floor shape recurs descriptively (thinnest 5.6%,
  fattest 16.9%).
- **Q1 FAVORLESS ASK: GO.** 1/67 (1.5%; bar <20%).
- **Q2 SITTING CLOSES: GO.** 0/16 CUT; 5 engine-ended with closing
  beats.
- **WARN-HEED: GO.** 33 sittings, 14 delivered, **0
  engaged-unnamed**.
- **COUNTER LABELS: clean.** 222 lines, 0 comma-clause, 0 em-dash.
- **BOWCRAFT: 27 bows equipped** (r358: 28) — reported only.
- **SETTLED-FAVOR / DRY2 / SELFWIT: all 0.**
- **WINPLAN: GO.** Plans seeded 8/8 (planSeeds 21);
  partyDepartures 100 on **8/8 seeds**; partyFights 474; depart
  beats 97 ≤ departures. Seeds-with-plans watch (≥7/8): **8/8 —
  met**. **TRIO GAP: 0 trios, 0 quads — 27th straight run.** Pairs
  only.
- **END BAR: GO.** 13/13 broken-live forage opportunities closed
  within 2 dawns. TRUST 0 drops. JAM 1 day (243106).
- **CODEX:** 281 plants panel-wide (r358: 286).
- **VILLAGE BAR: GO.** 8/8 aliveAt40 ≥7 by the field (min 8), and
  all eight genuinely standing at d40.
- **QUIET-VILLAGE WATCH: cleared.** No zero-departure village;
  lowest standing 75 (243101, 243107, both wave 3 but setting out:
  26 and 7 departures). One village at the 199 pin (243108).
- **Q10 NEW-CODE WATCHES:** 'that raid' thread labels present and
  consistent (Claire/Divya recaps, 243104); raid-voice openers name
  the monster met (The Redactor, Spool). No opt-in lever lines
  (VETASK/FRAGILEFLOOR/TRADEGIVEUP/VETPAIR/etc.) in convo grep — no
  wiring surprise. No role-menu sitting this band. NV double/triple
  gesture **0**; question-then-slammed closers **0**; teach re-ask
  loops **0**; subject-dismissal stitch **×1**; Columbus origin
  verbatim **×2 sittings**; table line verbatim **×2 in one seed**
  (Emmett + Nancy); occupation repeat ×1; quote-nesting glitch ×1;
  **meta resume quotes ×8/16 openings**; "Good talk…" closer ×1.

## Village assessment (plain words)
Eight villages standing at day 40 — 8 to 12 souls, wave 3–4,
standing 75–199 with one at the 199 pin and no quiet village (every
village set out parties; departures on 8/8 seeds). Nobody collapsed;
water never broke; nobody starved; nobody arrived, nobody was
exiled, one person fled and was logged. Four scholars died —
a stranger, sickness, lockjaw, the wild — across three seeds.
Pantries leaner than r358 (mean 31,405, median 28,238, one fat
village at 73,557). Death toll 454 (villager combat 201, expedition
199, combat 36; 436 monsters, 18 villagers/people). Knowledge
spreads everywhere (spotter 117, ladder 6/8). Parties are still
pairs, 27 runs straight. One stranded promise (Nikos, 243101) was
still open when the horizon ended, its bearer dead by a stranger's
hand.

## People check — PASS 3 of 3 (sense; all 16 sittings read)
Detail: hidden_files/evidence/2026-12-12/
journey-establishment-r362-peoplecheck.md. Binding bars all pass —
third straight full pass. Beyond the bars: finished-farewell family
+6 (dominant closer shape now), meta resume quotes ×8/16 and
rising, Columbus verbatim ×2, table line verbatim ×2 in one seed,
subject-dismissal ×1. Model sittings: Jessica (grief + buried
food), Ricardo (mourning Mthunzi), Casey (comfort + gossip),
Marcus (debt honestly settled), Mariana (plant lesson remembered).

## Blank filled / documented
No src change this run. Documented blanks for the build arm, in
order: (1) **Arrivals supply** — 0 arrivals two straight bands
(…,4,0,0); the alternation has broken toward absence. (2) **Meta
resume quotes ×8/16** — opening quotes rising, separate surface
from the snippet fix. (3) **Finished-farewell family +6** — r329
Steve-call now decides the dominant closer shape. (4) **Stranded
detection lag** — bearer died d42, first stranded dawn d44
(243101); plus horizon-truncated close. (5) **Table line verbatim
×2 in one seed** — two villagers, one mouth. (6) Trio gap 27th run.
Cleared this band: quiet village (none), pantry split (mean and
median both inside, baseline rolled to 88), scholar deaths still
WATCH (4, at the line).

## Reachable / fun / winnable
Reachable: yes — contests, raid crisis voice, win-plan departures
on every seed, wave 4, teach/secret/debt/grief sittings all fire in
the d14–40 window; arrivals, exiles, and role menus did not fire
this band. Fun: grief sittings that carry weight, buried-food
secrets, gossip naming real departures are the good half; nobody
new walking in, half the sittings opening by quoting the machinery,
and farewell-then-warm-closer as the default ending are the leak.
Winnable: not judged on this leg — standing 75–199 by end (one at
the 199 pin), none near national; establishment threats are arrival
supply and the trio gap, not a uniform squeeze.

## Metric review
1. **Q1 NO-GO is horizon truncation, recorded as NO-GO.** Proposal
   for next prereg: a stranded run first seen within 2 dawns of
   horizon end is reported TRUNCATED (counted neither GO nor
   NO-GO), and dawns-to-first-sitting + bearer-death-to-first-
   stranded-dawn lag reported alongside dawns-to-close so the next
   verdict attributes itself. Bar itself unchanged until prereg'd.
2. **Q4 all within; baseline rolled to 88 seeds.** Keep bars.
   Deaths mean creeping (51.0 → band 56.8) but inside; 243101's
   101-death outlier is one seed, not a regime.
3. **Arrivals expectation fails second straight (0):** sequence
   0,0,0,0,9,0,4,0,3,7,4,0,0. Keep ≥1; supply-side look owed.
4. **Q5 LADDER met exactly (6/8):** keep both numbers binding;
   end-holding 7/8 watch noted (turnover seed).
5. **Want-raise:** 12.2% again, bar met; F5 thin/fat shape
   (5.6% / 16.9%) recurs descriptively.
6. **People bars:** third straight 3/3 pass. Finished-farewell
   +6 and meta resume ×8/16 both need their own surface decisions,
   not more watching.
7. **Scholar deaths 4 — WATCH at the line:** causes spread
   (stranger/sickness/lockjaw/wild), no single shape to chase.

## Gate / closeout
No src change. Inherited proofs re-green: r324 winddown 6/6,
cancel-press 31/31, mootclose 36/36, resume-winddown-quote 17/17.
Panel + analyzer + determinism replay are the evidence. Telemetry
LOUD lines adjudicated above (seed-count artifact on sums; means
all within band); baseline ROLLED to 88 seeds per frozen condition.
Commits ready for coordinator merge — "merged locally, pending
ship" is the coordinator's to complete.
