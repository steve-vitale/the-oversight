# Journey landing r361 — leg 0 LANDING (days 1–14 judged, horizon d28)

Run `oversight-playtest-loop-20261212T1645Z`, scheduled Sat
2026-12-12 10:45 CST. Lane A leg 0. Prereg + driver +
analyzers committed first (`102b4b4bc` on base `ef97b274e`).

**Adoption disclosure:** the original r361 run timed out
incomplete (seeds 242101–242106 complete, 242107 partial,
242108–242110 never ran, on old base `ef97b274e`). Adoption
run `oversight-playtest-loop-20261212T1843Z-adopt-r361`
rebased the prereg commit onto current master `f7c7c515a`
(rebased prereg `98547dbc7`, exactly once; includes the
succession DRY other-class convo fix `c01e56355` /
`b1aab5be4` landed after the original base), archived the
partial corpus to `landing-r361-after-preadopt/` (logs kept
as `landing-r361-{pilot,panel}-preadopt.log`), and REPLAYED
the full panel 242101–242110 fresh into `landing-r361-after/`
under identical flags (flipped stack UNSET, no env levers
beyond DAYS/SEEDS/OUTDIR). Prereg bars unchanged; all
numbers below are the adoption replay on `f7c7c515a`. No
causal claim about the succession fix from one band.

Plainly, per Steve Dec 8/9: this landing band does not show
convergence and is not reported as doing so.

## Pre-flight / incidents
- Lock held by adoption run_id; rotation A read 0; disk 60%.
  Heartbeat re-established (one 60s timeout under registry
  contention, retry succeeded). Reap skipped at claim
  (live siblings, recent precedent).
- Main-tree `git status` timed out inconclusive three times
  (coordinator 120s/280s; adoption 900s full + 240s
  tracked-only, load ~7–8). `git diff --cached --stat`
  completed empty; HEAD stayed `f7c7c515a` throughout.
  Cleanliness verdict at closeout below names exactly what
  was verified — a timeout-empty status was never called
  clean.
- Seeds **242101–242110** fresh per prereg (whole-token rg
  clean, sibling claims avoided).

## Prereg summary
`evidence/2026-12-12/journey-landing-r361-prereg.md`. DAYS=28,
competent verbatim, driver
`scripts/journey-landing-r361-20261212.js`, FAVOR_ACCEPT
default ON, WALK_ACCEPT off, SECRET_PROBE default ON,
flipped stack flags UNSET (shipped defaults; first landing
band under ASKVOICE default-ON), still-opt-ins unset.

**Questions:** (1) Q1 GO re-check, resolved scholar deaths
≤2 panel-total binding; (2) commit-offer revised ≤15%
binding; (3) confessions binding if supply >0, supply 0 =
NO-OPPORTUNITY; (4) NV bars + interpreter watch; (5)
closers (double-goodbye 0, smiling-on-grief 0, buried 0;
finished-farewell Steve-call); (6) carried watches incl.
silent roster departure.

**Pilot (adoption replay):** 242101–242103 exit 0, System
d9/d8/d9, all alive, FATAL 0. Gate passes; panel
242104–242110 ran sequentially, exit 0.

## Panel
10/10 seeds, 142 files in `hidden_files/evidence/
2026-12-12/landing-r361-after/` (122 transcripts, 10
census, 10 system). Analyzers 15/15 exit 0, 1723 lines.
FATAL 0.

| seed | spawn | systemDay | over | deaths | pantry/person |
|---|---|---|---|---|---|
| 242101 | Heidi | 9 | no | 1 (Liza, monster d6) | 2,899 |
| 242102 | Norman | 8 | no | 4 (Hattie sickness d19; Victor + Theo wound d23; Boris sickness d23) | 1,892 |
| 242103 | Carol | 9 | no | 0 | 6,596 |
| 242104 | Ellie | 8 | no | 4 (Boafo ambush d10, Jasper d24, Greta monster d28, Ellie scholar wild d29) | 993 |
| 242105 | Emily→Gervasio | 8 | no | 3 (Farid ambush d6, Emily scholar stranger d10, Caitlin monster d19) | 2,920 |
| 242106 | Lauren | 8 | no | 0 | 1,151 |
| 242107 | Anna | 8 | no | 1 (Linda, monster d17) | 3,604 |
| 242108 | Brendan | 9 | no | 0 | 5,320 |
| 242109 | Erich→Dominic | 8 | no | 1 (Erich, scholar, stranger d9) | 1,210 |
| 242110 | Tanisha | 8 | no | 1 (Christelle, ambush d7) | 6,052 |

10/10 villages alive at horizon. Deaths 15 total (r357: 7):
scholar deaths 3 (2 resolved, 1 unresolved at horizon),
non-scholar 12. Nobody starved. Contests fired 22, ended
20, open at horizon 2 (Tide Clock 242105 d28, Wheel of
Teeth 242107 d28 — horizon edge, no participants). Monster
kills 360 (r357: 398). Fights 13, stuck 0, pocket 0,
sealed 0.

**M-PR1: 0** (22 fired / 20 ended / 2 open at horizon edge,
no participant death joined). **M-PR2: 0 scoped** (375
autopsies, 59 LEDGER, 0 null outcomes — cleaner than r357's
3 out-of-scope nulls).

## Q1 adjudication — NOT GO: Q2 and Q5 binding bars fail
- Alive 10/10. System 10/10 by d9 (d8 ×7, d9 ×3).
- **Resolved scholar deaths 2 ≤ 2 panel-total — WATCH
  PASSES at the bar** (third band; total scholar deaths 3
  descriptive). Emily d10 → mantle Gervasio d12, Erich d9 →
  mantle Dominic d11, latency 2/2 ≤2. Ellie d29 wild is
  unresolved-at-horizon (+4 tail, honestly unresolved, not
  counted resolved).
- Zero-DMG refused-turns PASS 0 (zeroDmg 2/13: Ellie
  died-before-striking d29 vs The Callback, 1 B-shape).
  Practice PASS — 10/10 moved, 50 cells d1→d14, 78
  d1→d28, skill0→pos 60, 2896 reps. Hunt practice 10 reps,
  max 3, 6 villagers >0 (r357: 9 reps).
- D1/D2/D3/HEED-V all 0. Warned-but-unresolved 0
  (warn_you sittings 3).
- R66: **HUNGRY** (slideSeeds 1 — 242104, final 681;
  bandSeeds 5, noSlide 4, starvationDeaths 0; r357 was
  NOT-HUNGRY). Horizon pantry thin on 242104 (993/person).
- Other: CONTEST LEDGER GO, OUTING CHAIN-COMPLETES-FAR
  (84 favors, 7 kept, 7 broken, 70 open), R68 PARTY GO
  (offered 5, spoken 4, accepted 2), NOD-LOOP 0 (NV
  sittings 6 deliberate), R67 LABELING-GO 5/5, R85 kcal
  RESCUE-GO 5/5 / water UNTESTED, WD GATE-A/B GO,
  plenty-voice 36–56/seed.
- Roster accounting: **unexplained 0, verified** — pop
  series match deaths seed by seed, no silent vanish in
  transcripts. The r357 silent-exile blank (Zuri/Aki) did
  NOT recur this band; fixed vs unexercised (case picks
  0/6, exile path unwalked) is not determinable from one
  band.
- Q1 is **NOT GO** on two binding bars: Q2 commit-offer
  25.0% and Q5 closers (below). Q4 passes tested; Q3 is
  NO-OPPORTUNITY.

## Q2 — commit-offer revised denominator: FAIL 25.0%
- **Revised: denom 8, neverOffered 2, residual 25.0% >
  15% — BINDING BAR FAILS** (r357: 0.0% on denom 4; denom
  doubled, residual appeared). Probe excluded 3,
  settled-by-state excluded 5. Old residual 6.3%
  descriptive only, not judged.
- Both never-offered sittings read in full: Ava 242102 d7
  (favor stated then moot — "Never mind the food I needed
  — we got it handled", favor-state end=moot, yet counted
  in denom) and Daniyar 242105 d15 (meet place/time stated
  at stage 2 — "Meet me at the meadow edge…", menu then
  only favor_cancel/requirements/goon, commit pick never
  surfaced before leave). Both favorStart=asked. Mechanism
  not located in src this run; documented as the blank,
  not patched unilaterally (see Fixes).

## Q3 — confessions: supply 0 — NO-OPPORTUNITY
People check (delegated full read, report
`hidden_files/evidence/2026-12-12/journey-landing-r361-
peoplecheck.md`): 242101+242104 in full, all
confession/NV/closer/grief/away/party/case/roster
sittings, 122 transcripts.

- **Supply 0/122** (series …3→0→0→1→0). No volunteered
  secret, no secret menu in any sitting. **Menu-derailed
  and outcome-derailed NOT TESTED** — supply 0 is
  NO-OPPORTUNITY per prereg, neither GO nor FAIL. r357's
  Ruth remains the only recent proof the receiving end
  works. Supply rate remains Steve's call.
- Adjacent: confront offered 10, picked 0/10 (r357: 1/10);
  memory-confession offered 2, picked 0; pocketed wants 2,
  both honest deferrals, no fabricated settled closer.

## Q4 — NV: literal bars PASS 0/12; interpreter auto-translate 2/6
- 12 commNone sits: 6 deliberate d2 (Portuguese, Arabic,
  Polish, Italian, Russian, Japanese) + 6 organic Aki
  242109 (trust 88–91, 0 turns).
- **Fluent staged-beat English 0/12. English party menu
  0/12. English betrayal invite/case menu 0/12.**
  NOD-LOOP 0.
- **Interpreter auto-translate 2/6 deliberate** (r348/r352/
  r357: 1/6 each) — 242103 d3 Arabic and 242107 d2
  Russian, [nv:translate] offered from turn 0, never
  picked, every line glossed; fired in both sits where an
  interpreter was present. Plus narrator full-sentence
  gloss without pick/interpreter in 5/6 organic Aki sits;
  7/12 commNone total carry unasked full English. Same
  renderForeign presence-bridging mechanism;
  design-surface, not unilaterally changed.

## Q5 — closers: double-goodbye FAIL 3/18, seventh band; buried answers 6/18
- **Unambiguous double-goodbye 3/18 verbal winddown
  sittings — BAR FAILS** (r357: 5/16; Alejandra 242102 d6,
  Somchai 242109 d12, Rafael 242110 d9), borderline 6
  more. Seventh consecutive band. Finished-farewell
  Steve-call — adjudicated FAIL, not redesigned here. The
  succession DRY fix in this replay's base did not close
  the family; no causal claim either way from one band.
  Finished-farewell clear 4/8 [more] beats.
- **Winddown-commit buried answers 6/18 — BAR FAILS**
  (r357: 5/16, worse). All 6 delivered after the farewell
  line; two of six buried tails are grief beats. [more]
  beats delivered 8/8 picks.
- **Smiling/warm closer on live/owed grief: 0 clear**
  (no smiling closer in corpus), 5 borderline (4 of 6
  case sittings end warm within a turn of the case line).

## Q6 — people check: FAIL; grief reaches 2/15 dead
Best: Rafael 242110 d9 mourning Christelle ("We don't say
Christelle's name at the fire much. It isn't forgetting.
It's the opposite.") — complete arc, flaw only in the
closer machinery around it. Worst: Ashley 242110 d8
(away refusal, 11 face-to-face turns re-asking the same
help, party refusal, "Gotta run. Literally. Bye!", best
grief beat buried after the goodbye). **Grief: mourning
picked 3 sittings, dead actually mourned on screen 2/15**
(Liza, Christelle; r357: 1/7); census grief line identical
14×. Away-guard 2 refusals, **remedy exercised 0/2**,
contradiction 2/2. Party 4 spoken invites, 2 accepts
(Daniyar: "...Fine. This had better be worth it.";
Wanjiru: "Okay. Yeah. I trust you."), 2 characterful
refuses; `dlg:invite` offered 16, picked 0. **Case-menu
insertion 6/122 = 4.9%**, case actions picked **0/6**
(r357: 2/6). Closing over-claim **36 clear + 12
borderline = 48/122** (r357: 53/120). Stale "Day one"
**2** (days 2–3). Fabricated settled **0+0** (improved).
Unestablished 11/122, deep 4 sittings ≥15 turns. Grant/
prize voice 0. Silent roster departure **0** (above).

**People verdict: FAIL.** Villagers act like people in
ones and twos (Rafael, Wanjiru, Jalen); the village around
them does not — zero confessions, goodbye-twice seventh
band, answers after farewells incl. grief beats, warmth
reflex, grief coverage 2/15, case picks 0/6, away remedy
0/2, unasked translation 2/6.

## Census in plain words
Ten villages, all alive at day 28, fifteen dead between
them — three scholars (two mantles passed in two days, one
killed in the wild past the horizon), three ambushed, four
to monsters, two to sickness, two to wounds that wouldn't
close, one to a named beast — and nobody gone from the
roster without a word this time. Nobody starved; one
village ends hungry, sliding. The System arrived day 8–9
everywhere. Nobody confessed anything. Nonverbal villagers
got no English menus; two were translated without being
asked, and Aki at trust 90 still gets day-2 gestures.
Grief writing is excellent and reaches two of fifteen
dead. The cracks: endings say goodbye twice (3 clear +
6 borderline, seventh band), answers arrive after the
farewell (6, worse), the commit offer never surfaced in
2 of 8 chances, warmth is a reflex (48/122), "Day one" is
said on days 2–3.

## Reachable / fun / winnable
- **Reachable: YES** for landing content except
  confessions this band (supply 0, NO-OPPORTUNITY).
- **Fun: HOLDS, with named drag.** Rafael's mourning,
  party accepts/refuses, honest pocketed deferrals land;
  double goodbyes, buried answers, over-claim, grief
  under-coverage, zero confessions, unasked translation
  are the drag.
- **Winnable: not judged on this leg** (horizon d28). No
  convergence claim from this band.

## Fixes (this run's blank)
- **No src change.** The blank is the Q2 commit-offer
  residual (2/8): one moot-favor sitting counted in the
  denominator (Ava 242102 d7) and one stated-meet sitting
  where the commit pick never surfaced (Daniyar 242105
  d15). Mechanism not located in src within this run;
  patching conversation menu construction unlocated would
  violate root-cause-first. Documented with seed/day/
  names for the next landing band / a lever arm.
  Double-goodbye + buried answers are the
  finished-farewell Steve-call (seventh band).
  Interpreter presence-bridging is design-surface (2/6,
  up from 1/6 ×3). Confession supply is Steve's call.
  Silent exile did not recur — no fix claimed.
- **Documented, not fixed:** commit-offer residual 25.0%;
  double-goodbye 3/18 + borderline 6; buried answers
  6/18; confessions 0/122; interpreter 2/6 + Aki gloss
  5/6; over-claim 48/122; grief mourned 2/15 + census
  line 14×; away remedy 0/2; case picks 0/6; stale "Day
  one" 2; grant voice absent; R66 HUNGRY (242104 slide).

## Metric review (standing)
- M-PR1 0, M-PR2 0 scoped with 0 nulls at all. Both hold.
- Q1 NOT GO on Q2 + Q5. Scholar watch passes at the bar
  (resolved 2 ≤ 2, third band; total 3 — if Steve meant
  total, this band fails it; clarification still his).
- Q2 revised **25.0% (2/8) FAIL** — denominator doubled
  vs r357 and the residual appeared; the r357
  low-information worry is answered: denom 8 is enough to
  fail. Proposal for next band (not adopted here): split
  neverOffered by favor end-state (moot vs stated) so a
  moot favor is not scored as a missed commit offer.
- Confession bars **untested** (supply 0). The Steve-call
  stands, sharper: 0–1 confessions per ~120 sittings.
- NV bars hold 0/12; interpreter auto-translate 2/6 —
  presence-bridging fires whenever an interpreter is
  present, not noise.
- Double-goodbye FAIL 3/18 + buried 6/18, seventh band.
  Clear-double count down from r357 (5→3) with borderline
  up (2→6) and buried up (5→6): no improvement claim.
  Finished-farewell remains a Steve-call blocker between
  landing and GO, now joined by Q2.
- Grief mourned 2/15. Case insertion 6/122, picks 0/6.
  Over-claim 48/122. Deaths 15, kills 360, fights 13:
  telemetry quiet below. R66 HUNGRY first time in this
  series slice (slideSeeds 1).

## Telemetry
`telemetry-check.js --baseline landing-split.json --metrics
systemDay,villagerDeaths,monsterKills,folTelemetry.fires,
starvAutopsies` (absolute-path glob): **quiet (10 files, 5
metrics, no large deviations)**, exit 0. No LOUD lines;
baseline not rolled (r352/r357 precedent).

## Gate
No src/js change this run. Targeted gate, exactly what ran:
driver `node --check` PASS; synthetic commit-offer proof
`scripts/test-journey-landing-r348-commit-offer-20261212.js`
PROOF PASS; `scripts/test-origin-confession-journal.js`
6 passed 0 failed; `scripts/test-convo-engine-trust.js`
**6 pass, 1 fail** (verbatim closer repeat "Good talk…"
across two conversations) — same failure as r352/r357 on
unmodified base src, pre-existing, named not hidden. Full
quick gate not run (no src change to gate). No green
claimed beyond the above.

## Closeout record (filled as the closeout proceeds)
- Run note: evidence/2026-12-12/journey-landing-r361.md.
- Telemetry quiet, baseline NOT rolled.
- Commit / merge / rotation / release / lock: coordinator
  closeout below.
