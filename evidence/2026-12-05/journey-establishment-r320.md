# Journey leg ESTABLISHMENT — r320 run note (2026-12-05, Lane A)

## Run
Run id `journey-establishment-20261205T1611Z-r320` (scheduled Sat
2026-12-05 09:45 CST). Leg 1 establishment, days 14–40 window, 42-day
horizon. Rotation read **1** → write 1→2 at closeout. Base master
`fbff8bcfa` (journey-landing r319 run note). Pre-flight: no lock
existed; lock created 2026-12-05T16:11:36Z; main tree clean
(completed status, empty); disk 49%; pull already up to date; reap
SKIP (registry lock held, 3rd consecutive skip ALERT — holder was
sibling registrations). Worktree registered exit 0 after ~34 min
registry-lock contention + checkout under load; heartbeats at
registration and through the run (one heartbeat skipped on registry
lock, retried OK). Prereg frozen before pilot:
`evidence/2026-12-05/journey-establishment-r320-prereg.md`, committed
with instruments `04c5ac4f5` before the pilot ran. Safe-commit index
clobber on that commit — repaired via ls-tree | update-index --add,
verified clean.

## Panel
**FRESH band 110251–110258** (pilot 110251 first; 110151–158 rejected
— used r316). Driver is the r315 clone verbatim except run/output
names + default seed (diff 4 lines). Analyzer is the r315 clone plus
the r315 metric-review §1 fix: favor-cancel presses count as stranded
closes when strandedLog stops after the cancel day, and stranded
lines report dawns-to-first-sitting-with-partner. Pilot clean; panel
exit 0; analyzer exit 0, 604 lines. Determinism: 110251 replayed
after the panel — JSON + convo **byte-identical** (sha256 OK).

All 8 villages alive at d40 (aliveAt40 8–11) and at end (8–11);
waves 3–4; standing 45–185 (every village gained standing); deaths
32–81/seed (panel 482); pantryEnd 9,721–73,530; 0 jam-days, 9
broken-water dawns (110251: 2, 110257: 7), 0 stranded runs,
0 arrivals.

## Verdicts (frozen bars)
- **Q1 STRANDED-CLOSE, FOURTEENTH BAND: NO-OPPORTUNITY.** 0 stranded
  runs, 0 dawns. The favor-cancel analyzer fix is in but unexercised
  this band; mechanism carried by proof cancel-press 31/31 re-green.
- **Q2 MOOT-CLOSE: NO-OPPORTUNITY.** 0 evictions, 0 moot-closes.
  Proof mootclose-r269 36/36 re-green.
- **Q3 SILENT-ARRIVAL: 0 SILENT, SUPPLY FINDING DEEPENS.** 0 arrivals
  panel-wide — **fourth straight zero band** (r306, r310, r315, r320;
  r302 had 2, both narrated). The ≥1 expectation missed again.
  Arrivals supply remains a named build-arm finding, not a watch.
- **Q4 GUARDRAILS: GO — all four within band, BASELINE ROLLED.**
  Vs the r302-rolled 40-seed baseline: deaths 60.3/seed vs 47.7
  (+26.4%, bar [33.4, 62.0] ✓), popAlive 9.9 vs 9.2 ✓, pantry MEAN
  47,377 vs 34,139 (+38.8%, bar [17,070, 51,209] ✓ — first within in
  four bands after +51.8% / +99.0% / +60.0%), median 47,124,
  starvationDeaths **0** ✓. Per the frozen roll condition the band
  pools: baseline now 48 seeds (deaths 2390 / popAlive 446 /
  pantryKcal 1,744,565 / starvation 0; means 49.8 / 9.3 / 36,345),
  backup `establishment.json.20261205-pre-r320.bak`. Telemetry check
  flagged 3 LOUD lines (−75/−78/−72% on sums) — the documented
  seed-count artifact (8 files vs 40-seed baseline sums); adjudicated
  on the means. The r315 deliberate-re-seed escalation to Steve is
  moot in its urgent form: the pantry regime pooled honestly.
- **Q5 SPOTTER: GO, joint read recovered.** Cumulative 131 (bar ≥20),
  8/8 seeds >0, FASTER-ID 8/8 (270 benefit plays in 347 bump calls),
  end-holding 78 (8/8 >0 — watch ≥6/8 PASSES), **LADDER 6/8** (bar
  ≥6/8 — recovered from r315's 5/8). Ladder sequence: 6/8, 6/8, 4/8,
  8/8, 4/8, 5/8, 6/8.
- **Q6 SCHOLAR DEATHS: 5 — INVESTIGATE** (≤4 watch, ≥5 investigate).
  Kate d38 contest (110252, (5,4) atHaven=false); Leo d31 sickness
  (110254, (4,4) atHaven=true inside=false); Jordan d43 the wild
  (110254, (5,2) atHaven=false); Kate d40 the wild (110255, (4,4)
  atHaven=true inside=false); Rosa d33 the wild (110256, (4,4)
  atHaven=true inside=false). Haven-edge share (adopted sub-metric):
  **3/5**. No unnamed-cause deaths, no starvation. Counts: r302 7,
  r306 1, r310 4, r315 7, r320 5 — still at investigate level.
- **Q7 SLEEP-RETRY: 83 tried, 77 advanced — 6 non-advances, all
  attributed** ("Not in the middle of a fight": 110253 d37; 110255
  d38/d39/d43; 110256 d28; 110257 d8). DAY-DESYNC net drift +8,
  phase attribution 18/18, 0 unattributed — GO.
- **Q8 EXILE RATE: 3 — WATCH, batch shape stays shrunk.** All three
  on 110258 d30, one moot (Mara, Rafael, Liang), all HEARD, 0
  UNHEARD, 0 PRESENT. Counts now 11, 8, 3, 6, 10, 13, 2, 2, 3.
- **Q1b WANT-RAISE: GO.** 71/554 (12.8%; bar ≥10%), zero-raise seeds
  0/8. F5 floor shape recurs (thinnest 6.0%, fattest 18.8%).
- **Q1 FAVORLESS ASK: GO.** 1/71 (1.4%; r315 2.0%).
- **Q2 SITTING CLOSES: GO.** 0/16 CUT; 3 engine-ended with closing
  beats.
- **WARN-HEED: GO.** 46 sittings, 25 delivered (2 via deepen),
  **0 engaged-unnamed**.
- **COUNTER LABELS: clean.** 226 lines, 0 comma-clause, 0 em-dash.
- **BOWCRAFT: 19 bows equipped** (r315: 22).
- **SETTLED-FAVOR / DRY2 / SELFWIT: all 0.**
- **WINPLAN: GO.** Plans seeded 8/8 (planSeeds 25); partyDepartures
  133 on 8/8 seeds; partyFights 650; depart beats 131 ≤ departures.
  **TRIO GAP: 0 trios, 0 quads — 18th straight run on this leg's
  count.** Pairs only, however much they fight.
- **END BAR: GO.** 10/10 broken-live forage opportunities closed
  within 2 dawns. TRUST 0 drops. JAM 0.
- **CODEX:** 340 plants panel-wide (r315: 350).
- **VILLAGE BAR: GO.** 8/8 alive at d40.
- **QUIET-VILLAGE WATCH: CLEARED.** Standing 45–185 on all 8 seeds.
- **Q9 NEW-CODE WATCHES:** no SITVERB, courtvoice, FLEESTAY, or
  LEADSHIELD lines anywhere in the corpus (grep over per-seed JSON +
  convo: zero hits each). NV double/triple gesture goodbyes: 0.
  Day-count double-answer stitch: 0 (first clean band after three).
  Confession case-menu derail: 0 — but see people check.

## Village assessment (plain words)
Eight villages, all standing at day 40 with 8–11 people, waves 3–4,
every one gaining standing (45–185). They fight in pairs constantly
(650 party fights, departures on every seed) and the death toll ran
hot again (482 deaths: expedition 245, villager combat 201, combat
22, monster 4, the wild 3, ambush 3, sickness 2, contest 1, Gavel 1).
Scholars died 5 times — the investigate line — three of them to the
wild or sickness at the haven edge, never starving: the pantry mean
(47,377) is back inside the guardrail band for the first time in
four bands and the baseline pooled honestly. Nobody arrived, fourth
band running. Knowledge spreads, is held, and the ladder recovered
(6/8). Exile stayed shrunk (one three-person moot, all heard).
Parties are still pairs — 18 runs straight.

## People check — FAIL (sense; all 16 sittings read, delegated)
Targeted stitches: unambiguous double-goodbye **1** (Denise 110258:
"I should get back to it." immediately followed by smiling "Come
back anytime." — two complete farewells, no player line between);
NV double/triple gesture **0**; smiling closer on live grief **2**
(Denise 110258 and Amanda 110257 both open owing grief a proper
ending, never return to it, end smiling "Come back anytime.");
day-count double-answer **0**; confession case-menu derail **0**.
But: **Giuseppe 110254 fabricated resolution** — resumed confession
thread ("I know who took the extra rations but won't say"), goon
intercepted by haul want, recap "Still on what they confided…",
second goon deflected to origin question, subject press answered
"Don't tell anyone I told you. What's on your mind?" (nothing was
told), closing stacked with "Good — what they confided, settled.
Feels better said out loud." The secret was never told or answered;
the engine claims it settled. Plus question-then-slammed-shut
closers ×4 (Betty 110257 "Are you going to stay? With us. For real."
→ "Good talk."; Leonard 110253, Gladys 110253, Giuseppe 110254 same
shape), meta resume quotes (Fritz 110255 quotes a narration filler
line as spoken history), a contradiction stitch (Gladys 110251),
a teach re-ask filler loop (Li 110254), and a word-for-word Columbus
origin exchange run by two different villagers (Giuseppe 110254,
Ming 110256). Model sitting: Saul 110256 (son Pylyp, pods) — clear
want, engaged options, ending owes a future answer. Wants are real;
endings still sometimes lie about what happened.

## Blank filled / documented
Filled (instrument): analyzer favor-cancel stranded-close + dawns-to-
first-sitting (r315 metric-review debt paid; unexercised this band,
0 stranded). No game change this run. Documented blanks for the
build arm, in order: (1) **resumed-confession fabricated resolution**
— Giuseppe shape: a resumed secret thread must either advance the
secret on goon or honestly stay owed; "Don't tell anyone I told you"
and the settled coda must not fire when nothing was confided this
sitting (r319 fixed fresh-confession paging; the resumed-thread
path is the sibling). (2) Question-then-slammed-shut closers ×4 —
NPC invites the player's question, engine closes before it can be
asked. (3) Smiling closer over owed grief ×2 — grief-closer gate
does not cover the taken-kin owed-ending opener shape. (4) Arrivals
supply — 0 arrivals four straight establishment bands. (5) Scholar
deaths 5 INVESTIGATE, haven-edge share 3/5. (6) Trio gap 18th run.
(7) Columbus origin template sameness across villagers.

## Reachable / fun / winnable
Reachable: yes — contests, exiles, win-plan departures, wave 4 all
fire in the d14–40 window; arrivals did not fire, fourth band
running; stranded runs did not fire this band. Fun: villages are
busy, fed, and gaining standing, and the best sittings (Saul) read
like people — but the people check FAILS on sense: endings that
claim a confession settled when it never happened are the kind of
lie a player notices. Winnable: not judged on this leg — standing
45–185 by end, none near national; the establishment-leg threats
are scholar mortality at the haven edge and villager attrition,
not food.

## Metric review
1. **Q4 roll executed as frozen:** all four within band → pooled,
   no silent re-seed, no metric change. New pooled means (49.8 /
   9.3 / 36,345) are the bars' denominators from next band; the
   analyzer's printed older pooled band (48.3 / 9.3 / 36,393) is
   nearly identical, so no instrument edit is owed for continuity.
2. **Q1 analyzer fix unexercised:** 0 stranded means the favor-cancel
   close path still has no wild read; proof tests carry it. Keep
   dawns-to-first-sitting reporting.
3. **Arrivals expectation kept:** fourth zero — recovery must stay
   visible when supply is fixed; do not retire the ≥1 expectation.
4. **Q6 haven-edge sub-metric adopted and read:** 3/5 this band
   (r315 5/7). The investigation target is haven-edge wild/sickness
   mortality, not scholar deaths in general.
5. **People-check FAIL vs carried bars:** double-goodbye (1) and
   smiling-grief-closer (2) have no frozen numeric bar on this leg;
   proposal for next prereg: bar 0 unambiguous double-goodbye and
   0 smiling closer on owed grief, matching the landing leg, so the
   FAIL adjudicates against a number instead of taste.

## Gate / closeout
No src/js change (driver + analyzer + prereg + this note only).
Proof tests re-green: cancel-press 31/31, mootclose-r269 36/36.
Full gate not run — no game code touched; scripts syntax-checked,
panel + analyzer + determinism replay are the evidence. Telemetry
LOUD lines adjudicated above (seed-count artifact; means are the
signal), baseline rolled per frozen condition. Merged locally,
pending ship (merge record in closeout below / memory log).
