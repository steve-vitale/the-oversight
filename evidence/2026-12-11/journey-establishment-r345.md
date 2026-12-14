# Journey leg ESTABLISHMENT — r345 run note (2026-12-11, Lane A)

## Run
Run id `journey-establishment-20261211T2345Z` (scheduled Fri
2026-12-11 17:45 CST). Leg 1 establishment, days 14–40 window, 42-day
horizon. Rotation read **1** → write 2 at closeout. Base master
`b01624e18` (bondflip-b default-ON flip). Pre-flight: lock created
(none before), disk 46–47%; main-tree status timed out at 120s/240s/
900s under sibling load (inconclusive, not clean), then completed
empty ~6s; pull up to date; reap skipped (registry lock held). First
register timed out 900s mid-checkout (partial auto-removed, stale
branch deleted as ancestor), re-register exit 0; heartbeat loop
through run. Prereg frozen before pilot:
`evidence/2026-12-11/journey-establishment-r345-prereg.md`, committed
with instruments `305e5089d` before the pilot ran (index clobber on
that commit repaired via ls-tree -r | update-index --add
--index-info, verified clean).

Plainly, per Steve Dec 8/9: this band does not show organic
convergence and is not reported as doing so. Establishment is judged
on its frozen bars; shaped vs organic never blurred.

## Panel
**FRESH band 191101–191108** (pilot 191101 first, 17s clean; panel
exit 0). Driver + analyzer are r340 clones verbatim except run/output
names + default seed (diff 4 hunks each). Analyzer exit 0, 535 lines.
Determinism: 191101 replayed after panel — JSON + convo
**byte-identical** (sha256 OK).

Seven villages alive at end (8–12 souls, wave 3–4, standing 25–155);
**191106 was lost at d32** (gameOver, pantry 0, 24 broken-water
dawns, 5 jam-days, 3 starvation deaths). Deaths 35–61/seed (panel
412); pantryEnd 0–81,869; 9 jam-days panel-wide; 1 stranded run;
**3 arrivals**. Quiet-village watch cleared (min standing 25).

## Verdicts (frozen bars)
- **Q1 STRANDED-CLOSE, NINETEENTH BAND: GO — first live opportunity
  in this sequence.** 1 stranded run (191105 david_kim forage_help,
  stranded d13) moot-closed d13, 0 dawns after first stranding,
  within the 2-dawn bar. Favor-cancel press still unexercised (close
  came via moot); mechanism carried by proof cancel-press 31/31.
- **Q2 MOOT-CLOSE: GO.** 2 moot-closes panel-wide (191105 d13 closing
  the stranded run; 191106 d32 favor_water_return), **0 reappeared
  after moot day**. Proof mootclose-r269 36/36 re-green.
- **Q3 SILENT-ARRIVAL: GO, supply expectation MET.** **3 arrivals**
  (Sanne + Miguel 191102 d44/d45, Maya 191108 d39), all
  narrated-by-name, 0 silent. Sequence now 0,0,0,0,9,0,4,0,3:
  supply is intermittent/variance-driven, but nobody-walks-in did not
  repeat.
- **Q4 GUARDRAILS: FAIL — starvation breach, BASELINE NOT ROLLED.**
  Vs the same 72-seed baseline: deaths 51.5/seed vs 51.3 (+0.4%, bar
  [35.9, 66.7] ✓), popAlive 9.5 vs 9.3 (+2.2%, bar [6.5, 12.1] ✓),
  pantry MEAN **40,929 vs 38,424 (+6.5%, bar [19,212, 57,636] ✓ —
  back inside after r340's +62% breach)**, median 39,959,
  starvationDeaths **3 vs bar 0 ✗**. All three on 191106 (Zoe d27,
  Ella d28, Rafael d31) with pantry at 0 — not the named
  starvation-with-full-pantry shape; a genuine village collapse
  (broken water 24 dawns, lost d32). Per the frozen roll condition
  (all four within) the band does NOT pool; baseline stays 72 seeds.
  Telemetry check flagged 3 LOUD lines (−89/−89/−88% on sums) — the
  documented seed-count artifact (8 files vs 72-seed baseline sums);
  adjudicated on means above.
- **Q5 SPOTTER: GO.** Cumulative 119 (bar ≥20), 8/8 seeds >0,
  FASTER-ID 8/8 (228 benefit plays in 319 bump calls), end-holding 87
  (8/8 >0), **LADDER 7/8** (bar ≥6/8).
- **Q6 SCHOLAR DEATHS: 5 — INVESTIGATE (bar ≥5).** Raul 191102 d13
  (betrayal, wild), Kelly 191102 d24 (sickness, haven-edge), Leah
  191103 d22 (lockjaw, haven-edge), Niamh 191105 d12 (a stranger,
  wild), Evelyn 191107 d24 (the night, haven-edge). Haven-edge share
  **3/5**. Counts: r302 7, r306 1, r310 4, r315 7, r320 5, r324 8,
  r330 3, r335 0, r340 3, r345 5. No unnamed causes. Two of five are
  disease (sickness/lockjaw) at the haven edge — the site question
  now has a disease component, not only combat.
- **Q7 SLEEP-RETRY: 109 tried, 104 advanced — 5 non-advances.**
  DAY-DESYNC net drift +10, 18 attributed / 0 unattributed — GO
  (descriptive bar: unattributed is the trigger, none).
- **Q8 EXILE RATE: 2 — WATCH.** Both moot, both HEARD, 0 UNHEARD, 0
  PRESENT (Denys + Mariana 191102 d13, same case). Counts now 11, 8,
  3, 6, 10, 13, 2, 2, 3, 5, 3, 6, 2, 2.
- **Q9 PEOPLE BARS (binding): FAIL 2 of 3.** Double-goodbye **1**
  (Willow 191108: "Alright. Catch you later." → "Thanks for... just
  listening.", no player line between; bar 0); smiling closer on
  owed grief **0** (bar 0 — PASS); fabricated settled claim **1**
  (Kofi 191103: "Good — that taken person, settled." after the
  player said they knew nothing about Rania — bar 0). Same two
  families, fourth straight band for settled claims; neither r324
  exact shape recurred. Documented, not fixed in-leg — both families
  already named for Steve/build arm; no new mechanism invented here.
- **Q1b WANT-RAISE: FAIL/WATCH.** 45/501 (9.0%; bar ≥10%),
  zero-raise seeds 1/8 (191104, but any-want sits 60/65 — other wants
  present, so analyzer WATCH shape, not the defect shape). First
  want-raise miss in this sequence (r340 18.0%); 191106 contributed
  only 5 social sits before the village was lost, which thins the
  denominator but does not explain 191104's zero.
- **Q1 FAVORLESS ASK: GO.** 1/45 (2.2%; bar <20%).
- **Q2 SITTING CLOSES: GO.** 0/14 CUT; 2 engine-ended with closing
  beats.
- **WARN-HEED: GO.** 15 sittings, 8 delivered, **0 engaged-unnamed**.
- **COUNTER LABELS: clean.** 203 lines, 0 comma-clause, 0 em-dash.
- **BOWCRAFT: 12 bows equipped** (r340: 19) — reported only; two
  seeds (191105, 191106) equipped none.
- **SETTLED-FAVOR / DRY2 / SELFWIT: all 0.**
- **WINPLAN: GO.** Plans seeded 8/8 (planSeeds 24); partyDepartures
  97 on 8/8 seeds; partyFights 420; depart beats 86 ≤ departures.
  Seeds-with-plans watch (new, ≥7/8): **8/8 — no sleeping store this
  band.** **TRIO GAP: 0 trios, 0 quads — 23rd straight run.** Pairs
  only.
- **END BAR: GO.** 12/12 broken-live forage opportunities closed
  within 2 dawns. TRUST 0 drops. JAM 9 days (191106 5, 191104 3,
  191102 1).
- **CODEX:** 288 plants panel-wide (r340: 319).
- **VILLAGE BAR: GO on the letter, with the collapse named.** 8/8
  aliveAt40 ≥7 by the field (min 7), 8/8 ≥5 — but 191106's
  aliveAt40 is its d32 end-state carried forward; that village was
  lost before d40. Seven of eight villages genuinely stood at d40
  (8–12 souls); one died. No near-collapse among the survivors.
- **QUIET-VILLAGE WATCH: cleared.** Standing 25–155, none at 0.
- **Q10 NEW-CODE WATCHES:** no CAPVOICE, DOORBEAT, DOORFINAL,
  CHARTERVOICE, TRUSTVOICE, summons, or show-end lines in the convo
  corpus. No opt-in lever lines (W5SEEK/DEEDPARTY/TRADEPEER/
  TRUSTREMIND/LAUNCHREPEAT/SIGNLAUNCH/SIGNSCHOLAR/MEETSUPPLY absent
  from convo+JSON grep, as expected). RAISEVOICE/BONDVOICE2
  default-ON pools: nothing identifiably broken in corpus. NV
  double/triple gesture **0**; question-then-slammed closers **0**;
  teach re-ask loops **0**; subject-dismissal stitches **1 exact +
  2 variants**; Columbus origin verbatim **1** (Kwame);
  parting-after-parting (finished-farewell family) **4** beyond
  Willow; **meta resume quotes ×7/14 openings**; "Good talk…"
  closer family ×6 sittings.

## Village assessment (plain words)
Seven villages standing at day 40 — 8 to 12 souls, wave 3–4,
pantries back inside the guardrail band (mean 40,929; nobody in the
surviving villages starved). The eighth village, 191106, died: water
broken for 24 dawns, pantry empty, three people starved, village lost
on day 32 with 7 souls still alive at the end-state. Three newcomers
walked in, all named. Five scholars died — the investigate line —
three of them at the haven edge, two of those from disease. The death
toll ran ordinary (412: villager combat 198, expedition 150, combat
42, monster 9, starvation 3, sickness/wound 2 each, betrayal/lockjaw/
ambush/stranger/Reverend/night 1 each; 390 monsters, 21 villagers, 1
person). Two villagers were exiled together on day 13 after a moot,
warned and heard. Knowledge spreads (spotter 119, ladder 7/8),
parties are still pairs, 23 runs straight. Every village formed a
win-plan this band.

## People check — FAIL (sense; all 14 sittings read)
Detail: hidden_files/evidence/2026-12-11/
journey-establishment-r345-peoplecheck.md. Binding bars: Willow
double-goodbye and Kofi's fabricated settled claim breach (above);
smiling-grief-closer bar passes. Beyond the bars:
parting-after-parting ×4, meta resume quotes ×7/14 openings,
subject-dismissal ×1 exact + 2 variants, Columbus verbatim ×1. Model
sittings: Kofi 191103 (taken kin Rania, embarrassed at wanting),
Vivian 191103 (dead-promise debt, "I don't like owing"), Aisling
191105 (cut needing hands, honest door requirements), Elias 191108
(mourning, taking David's burnt piece), Willow 191108 (grief-laugh).
Want-driven sittings read like people; resume-driven openings and
template closers still leak meaning — the engine declares a taken
person "settled" that nobody settled.

## Blank filled / documented
No src change this run. Documented blanks for the build arm, in
order: (1) **Fabricated settled claims** (Kofi, fourth straight band)
— engine declares a thread settled at sitting end regardless of
whether the sitting touched it, even after an explicit "I don't
know". (2) **Scholar mortality at the investigate line** (5, haven-
edge 3/5, two disease) — where scholars die is live again with a
disease component. (3) **Village collapse shape** (191106: broken
water 24 dawns → pantry 0 → starvation → lost d32) — whether water
repair was reachable/perceived is the build question; the collapse
itself is honest simulation, not a blank. (4) **Want-raise dip**
(9.0%, 191104 zero-raise with other wants) — first miss in sequence,
watch next band before calling it a trend. (5) **Finished-farewell
family** (Willow + 4) — r329 Steve-call still open. (6) **Meta
resume quotes** ×7/14 openings. (7) Trio gap 23rd run. Arrivals
supply and win-plan sleeping-store both cleared this band.

## Reachable / fun / winnable
Reachable: yes — contests, exiles, moot-close (including closing a
stranded run, first time in this sequence), arrivals, win-plan
departures, wave 4 all fire in the d14–40 window; a village can also
genuinely die here, which is reachable content of the honest kind.
Fun: want-driven sittings (Kofi, Vivian, Aisling, Elias), newcomers
walking in, and villages that hold together are the good half;
settled-claims nobody earned, double partings, and resume-quote
openings are the leak. Winnable: not judged on this leg — standing
25–155 by end, none near national; establishment threats are scholar
mortality (5 this band) and water/food collapse variance, not a
uniform food squeeze (survivor pantries healthy, mean back in band).

## Metric review
1. **Q4 pantry breach did not repeat — starvation breached instead:**
   pantry mean +62.0% (r340) → +6.5% (r345) vs the same baseline, so
   the abundance-regime re-seed proposed in r340 metric review §1 is
   NOT triggered; the mean came back inside on its own. The roll
   still fails, on starvation 3 vs 0 — one collapsed village. Bar
   bound as written; no roll, no re-seed. Next band: same baseline,
   same bars; if pantry breaches again, the dated regime re-seed
   proposal revives.
2. **Q1 finally exercised live:** 1 stranded run, moot-closed same
   dawn — proof tests + wild now agree for stranded-close too. The
   favor-cancel press path remains proof-only.
3. **Arrivals sequence extends:** 0,0,0,0,9,0,4,0,3 — keep ≥1; supply
   variance is the finding, and the expectation keeps discriminating.
4. **Q6 hit the investigate line:** 5 scholar deaths, haven-edge 3/5.
   The co-metric earned its keep again; disease at the haven edge is
   the new component to watch.
5. **Want-raise first miss:** 9.0% with a zero-raise seed that had
   other wants. One band is not a trend (191106's early death thins
   the panel); bar unchanged, watch next band.
6. **Seeds-with-plans watch worked:** 8/8, no sleeping store — the
   descriptive watch made the r340 hole's absence visible without
   moving the binding bar.
7. **People bars discriminate shapes, families persist:** r324 exact
   shapes 0 again; settled-claim fourth straight band,
   finished-farewell ×5 total, meta resume ×7/14. Bars work; families
   need Steve/build calls, not wider bars.
8. **Village bar letter vs spirit:** aliveAt40 carried a dead
   village's end-state into an 8/8. Report min + collapse named (done
   above); propose next prereg note the field's carry-forward so the
   bar is never read as 8 villages standing.

## Gate / closeout
No src change. Inherited proofs re-green: r324 winddown 6/6,
cancel-press 31/31, mootclose 36/36. Panel + analyzer + determinism
replay are the evidence. Telemetry LOUD lines adjudicated above
(seed-count artifact); baseline NOT rolled (Q4 starvation breach,
frozen condition unmet). Commits ready for coordinator merge —
"merged locally, pending ship" is the coordinator's to complete.
