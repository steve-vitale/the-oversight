# Journey landing r357 — leg 0 LANDING (days 1–14 judged, horizon d28)

Run `oversight-playtest-loop-20261212T1245Z`, scheduled Sat
2026-12-12 06:45 CST. Lane A leg 0. Base master `0c82b48b1`.
Prereg + driver + analyzers committed first (`ce1c8db0b`).

Plainly, per Steve Dec 8/9: this landing band does not show
convergence and is not reported as doing so. The ordinary
national/full-seat picture (scale r355: national 6/8, full
priced 0/8, full sat 0/8, lesser wins 8/8) is unchanged by
this leg.

## Pre-flight / incidents
- No prior lock; rotation A still 0 (r356 landing blocked
  before play, no rotation advance). Main tree clean, disk
  53%. Reap skipped (registry lock held, 2 consecutive
  skips). Registration checkout took ~17 min under load
  10–14 (27G worktree); heartbeat loop (setsid, 7-min)
  ran for the whole run and was killed at closeout.
- Seeds **233101–233110** fresh: whole-token rg over
  evidence+scripts no hits; live sibling claims 229–232
  (fleshout 1215Z / fleshout-loop-b 1230Z) avoided.
- Safe-commit index clobber on the prereg commit (3 files
  staged-deleted) — repaired via `git ls-tree -r HEAD --
  <paths> | git update-index --add --index-info`, hashes
  verified worktree=HEAD, status + diff clean.

## Prereg summary
`evidence/2026-12-12/journey-landing-r357-prereg.md`. Seeds
233101–233110, DAYS=28, competent verbatim, driver
`scripts/journey-landing-r357-20261212.js` (r352 verbatim
except header/seeds/OUTDIR landing-r357-after),
FAVOR_ACCEPT default ON, WALK_ACCEPT off, SECRET_PROBE
default ON, no env levers beyond DAYS/SEEDS.

**Questions:** (1) Q1 GO re-check, scholar deaths ≤2
panel-total binding; (2) commit-offer revised ≤15%,
revised ONLY (old denominator retired per r352 metric
review); (3) confessions binding if supply >0, supply 0 =
NO-OPPORTUNITY; (4) NV bars + interpreter watch; (5)
closers (double-goodbye 0, smiling-on-grief 0, buried 0;
finished-farewell Steve-call); (6) carried watches.

**Pilot:** 233101–233103 exit 0, System d8/d8/d9, all
alive, no FATAL. Gate passes; full panel ran
(233104–233110).

## Panel
Exit 0, 10 seeds, 140 files in `hidden_files/evidence/
2026-12-12/landing-r357-after/` (120 transcripts, 10 census,
10 system). Analyzers 15/15 exit 0, 1787 lines. FATAL 0.

| seed | spawn | systemDay | over | deaths | pantry/person |
|---|---|---|---|---|---|
| 233101 | Nancy→Francisco | 8 | no | 1 (Nancy, scholar, wild d21) | 1,709 |
| 233102 | Wei | 8 | no | 1 (Victor, ambush d12) | 6,264 |
| 233103 | Jordan | 9 | no | 1 (Hassan, ambush d14) | 2,882 |
| 233104 | Eamon | 8 | no | 0 | 2,244 |
| 233105 | Luz | 8 | no | 0 (+2 roster departures, below) | 7,939 |
| 233106 | Jamal | 8 | no | 2 (Devon wound d15, Sarah monster d28) | 1,568 |
| 233107 | Tao | 9 | no | 0 | 1,820 |
| 233108 | Luz | 9 | no | 0 | 4,312 |
| 233109 | Noah | 8 | no | 0 | 7,089 |
| 233110 | Eduardo | 8 | no | 2 (Abdul monster d17, Mapula monster d19) | 5,773 |

10/10 villages alive at horizon. Deaths 7 total (r352: 13):
scholar deaths **1** (Nancy, wild), non-scholar 6. Nobody
starved. Contests fired 18, ended 15, open at horizon 3
(siege 233102 d28, pit 233106 d28, pit 233107 d28 — horizon
edge). Monster kills 398 (r352: 439). Fights 21 (r352: 15),
stuck 0, pocket 0, sealed 0.

**M-PR1: 0** (18 fired / 15 ended / 3 open at horizon edge,
no participant death joined). **M-PR2: 0 scoped** (405
autopsies, 57 LEDGER, 3 null outcomes — all monster deaths
d28 on 233107 joined to the still-open pit; neither
participant deaths nor ended contests, out of scope, same
shape as r352).

## Q1 adjudication — NOT GO overall: closer FAILs worsen; everything else passes
- Alive 10/10. System 10/10 by d9 (d8 ×7, d9 ×3).
- **Resolved scholar deaths 1 ≤ 2 panel-total — WATCH
  PASSES** (second band). Nancy d21 wild, mantle Francisco
  d22, latency 1 ≤2, unresolved 0.
- Zero-DMG refused-turns PASS 0 (zeroDmg 4/21, B-shape 3).
  Practice PASS — 10/10 moved, 60 cells d1→d14, 100
  d1→d28, skill0→pos 67, 3099 reps. Hunt practice 9 reps,
  max 2, 6 villagers >0 (r352: 3 reps).
- D1/D2/D3/HEED-V all 0 (legacy HEED 1: 233105 d7).
  Warned-but-unresolved 0 (warn_you sittings 5).
- R66: **NOT-HUNGRY** (slideSeeds 0, bandSeeds 5,
  starvationDeaths 0). Horizon hungry pantry 3/10.
- Other: CONTEST LEDGER GO, STARVATION GO, OUTING
  CHAIN-COMPLETES-FAR (86 favors, 6 kept, 3 broken, 77
  open), R68 PARTY GO (offered 4, spoken 4, accepted 1),
  NOD-LOOP 0 (NV sittings 6), R67 LABELING-GO 4/4, R85
  kcal RESCUE-GO 4/4, R88 EAT-GO / DOORSTEP UNTESTED, WD
  GATE-A/B GO, plenty-voice 50–54/seed.
- Roster accounting: analyzer unexplained 0, but 233105
  pop drops 12→10 between d15 and d17 with no death,
  grief, or departure line in census/transcripts: **Zuri
  and Aki vanish from the roster**, both accused in the
  Greta ambush cases (case_2 acquitted, case_4 resolved).
  Consistent with the exile removal choke point
  (`src/js/betrayal.js:1188`), but silent to every landing
  instrument — a villager can be exiled and the village
  record never says so. Documented as this run's blank;
  voicing exile in census/transcript is a design surface,
  not patched unilaterally here.
- Q1 is **NOT GO** as a leg verdict solely on Q5: the
  closer family failed worse than r352 (below). Q2, Q3,
  Q4 all pass with the bars actually tested.

## Q2 — commit-offer revised denominator: PASS 0.0%
- **Revised: denom 4, neverOffered 0, residual 0.0% ≤ 15%
  — BINDING BAR PASSES.** Probe excluded 4,
  settled-by-state excluded 0. Old denominator retired as
  pre-registered (analyzer still prints oldResidual 12.5%
  descriptively; not judged).
- Denominator is thin (4 vs r352's 9) — pass is real but
  low-information; watch denom size next band.

## Q3 — confessions: supply 1 — bars tested and PASS
People check (delegated full read, report
`hidden_files/evidence/2026-12-12/journey-landing-r357-
peoplecheck.md`): 233101+233102 in full, all
confession/NV/closer/grief/away/party/case sittings, 120
transcripts.

- **Supply 1/120** (series 3→7→0→2→3→0→0→1). Ruth
  233104 d14, trust 58: "I don't actually know how to swim
  and I'm terrified someone will find out." Dedicated
  secret menu, promise picked, real follow-up beat, honest
  exhaustion ("That's... pretty much all of it"), closes
  "Don't be a stranger." Cleanest arc in the corpus.
- **Menu-derailed 0/1, outcome-derailed 0/1 — BINDING BARS
  PASS, tested for the first time in three bands.** The
  receiving end works when the gate stack (r352 mechanism:
  trust≥40 + 20% once-ever, deep in opener priority) lets
  one through. Supply rate remains Steve's call.
- Adjacent: confront offered 10, picked 1 (Zweli 233105
  d7, real reveal, then identical confront label re-offered
  after the reveal — nit); memory-confession offered 5,
  picked 0; one quoted prior confession (Sari 233102 d13)
  talked past into a mourning scene.

## Q4 — NV: literal bars PASS 0/6; interpreter auto-translates third band
- 6 commNone sits (Portuguese ×2, French, Hindi, Arabic,
  Bengali).
- **Fluent staged-beat English 0/6. English party menu
  0/6. English betrayal invite/case menu 0/6.** NOD-LOOP 0.
- **Interpreter auto-translate 1/6 again** (233103 d3
  French, Heritier full-sentence glosses every line,
  [nv:translate] offered never picked; r348 1/6, r352 1/6).
  Same renderForeign presence-bridging mechanism;
  design-surface, not unilaterally changed.

## Q5 — closers: double-goodbye FAIL 5/16, sixth band; buried answers 5/16
- **Unambiguous double-goodbye 5/16 verbal winddown
  sittings — BAR FAILS, worse than r352's 3/16** (Sari
  233102 d13, Ursula 233103 d12, Zweli 233105 d7, Zuri
  233105 d10, Greta 233107 d9; borderline 2 more incl. a
  triple-closer). Finished-farewell family, sixth
  consecutive band, Steve-call — adjudicated FAIL, not
  redesigned here. The social r353 resume winddown-quote
  fix did not close this family (deepening r354 also
  failed it); finished-farewell clear 3/7 [more] beats.
- **Winddown-commit buried answers 5/16 — BAR FAILS**
  (r352: 3/16). All 5 delivered mis-ordered after the
  farewell line. [more] beats delivered 7/16.
- **Smiling/warm closer on live/owed grief: 0 clear**
  (4 smiling closers, all pre-death), 3 borderline.

## Q6 — people check: grief picked once; case actions finally picked
Best: Ruth 233104 d14 confession. Worst: Greta 233102 d10
(raid-trauma opener ignored, 26-turn menu-paging loop she
protests, museum line buried, "This was good"). **Grief:
1 picked mourning sitting / 7 deaths** (Sari depth-7;
r352: 4/13); census grief line identical 7×; Nancy's death
unmentioned afterward unless mourning is picked.
Away-guard 1 refusal, **remedy exercised 0/1**,
contradiction 1/1. Party 4 spoken invites, 1 accept
(Katarina: "Alright. But I'm not carrying your stuff."),
3 characterful refuses, 0 System blocks; `dlg:invite`
offered 14, picked 0. **Case-menu insertion 6/120 =
5.0%** (r352: 8/118), and case actions picked in 2/6
sittings (4 picks; r352: 0/8) — the case surface is being
used. Closing over-claim **35 clear + 18 borderline =
53/120** (r352: 52/118, unchanged). Stale "Day one" **2**
(both day 3). Fabricated settled 2 clear + 1 borderline.
Unestablished 20/120, deep 7 sittings ≥15 turns. Grant/
prize voice 0.

## Census in plain words
Ten villages, all alive at day 28, seven dead between them
— one scholar in the wild, two ambushed, three to
monsters, one to a wound — and two more, Zuri and Aki,
gone from the roster without a word after being accused
over Greta's ambush. Nobody starved; three villages end
thin. The System arrived day 8–9 everywhere. Somebody
finally confessed something, and it landed perfectly.
Nonverbal villagers got no English menus; one was
translated without being asked, third band running. Grief
writing is excellent and almost never picked — one
mourning sitting against seven deaths. The cracks are the
same cracks, wider: endings say goodbye twice (5 clear,
sixth band), answers arrive after the farewell (5),
warmth is a reflex (over-claim 53/120), "Day one" is said
on day 3, twice, and exile is silent.

## Reachable / fun / winnable
- **Reachable: YES** for landing content, confessions
  included this band (supply 1, bars pass).
- **Fun: HOLDS, with named drag.** Ruth's confession,
  Katarina's accept, honest party refusals, case actions
  being picked land; double goodbyes, mis-ordered buried
  answers, over-claim, grief under-picking, silent exile,
  and 26-turn menu loops are the drag.
- **Winnable: not judged on this leg** (horizon d28). No
  convergence claim from this band.

## Fixes (this run's blank)
- **No src change.** The blank is silent roster departure
  (Zuri/Aki, 233105): exile removal exists
  (betrayal.js:1188) but no census/transcript/grief surface
  voices it. Voicing it touches betrayal/case design and
  every instrument that reads roster — documented with
  seed/day/names, not patched unilaterally. Double-goodbye
  + buried answers are the finished-farewell Steve-call
  (sixth band, worsening: 3/16→5/16 both). Interpreter
  presence-bridging is design-surface (third band 1/6).
  Confession supply rate is Steve's call; the receiving
  end is now proven.
- **Documented, not fixed:** silent exile ×2; double-
  goodbye 5/16; buried answers 5/16; over-claim 53/120;
  grief picked 1/7 + identical census line 7×; away
  remedy 0/1; interpreter auto-translate 1/6; stale "Day
  one" 2; fabricated settled 2+1; grant voice absent.

## Metric review (standing)
- M-PR1 0, M-PR2 0 scoped. Both hold.
- Q1 NOT GO on Q5 alone; scholar watch passes second band
  (1 ≤ 2 panel-total; clarification still Steve's).
- Q2 revised **0.0% (0/4) PASS**, old denominator retired.
  Denom thin — if denom stays ≤4, the bar is low-
  information and should be widened or pooled next band
  (proposal only, not adopted here).
- Confession bars **tested and PASS** (supply 1). The
  r352 Steve-call stands: is ~1 confession per 120
  sittings the intended landing rate?
- NV bars hold 0/6; interpreter auto-translate 1/6 three
  bands running — stable design-surface, not noise.
- Double-goodbye FAIL 5/16 + buried 5/16, sixth band, both
  worse than r352 despite the r353 winddown-quote fix.
  The finished-farewell Steve-call is now the single
  blocker between landing and GO; every other binding bar
  passed this band.
- Grief mourning 1/7. Case insertion 6/120 with picks
  2/6. Over-claim unchanged. Deaths 7, kills 398, fights
  21: telemetry quiet below.

## Telemetry
`telemetry-check.js --baseline landing-split.json --metrics
systemDay,villagerDeaths,monsterKills,folTelemetry.fires,
starvAutopsies` (absolute-path glob): **quiet (10 files, 5
metrics, no large deviations)**, exit 0. No LOUD lines;
baseline not rolled (r352 precedent).

## Gate
No src/js change this run. Targeted gate, exactly what ran:
driver `node --check` PASS; synthetic commit-offer proof
`scripts/test-journey-landing-r348-commit-offer-20261212.js`
PROOF PASS; `scripts/test-origin-confession-journal.js`
6 passed 0 failed; `scripts/test-convo-engine-trust.js`
**6 pass, 1 fail** (verbatim closer repeat "Good talk…"
across two conversations) — same failure as r352 on
unmodified base src, pre-existing, named not hidden. Full
quick gate not run (no src change to gate). No green
claimed beyond the above.

## Closeout record (filled as the closeout proceeds)
- Run note: evidence/2026-12-12/journey-landing-r357.md.
- Telemetry quiet, baseline NOT rolled.
- Commit / merge / rotation / release / lock: coordinator
  closeout below.
