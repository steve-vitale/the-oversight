# Journey — social life r353 (Lane B, leg 5)

Run `playtest-loop-2-20261212T0855Z`, base ef72054ae. Prereg+
instruments 5f1194203 before pilot. Pilot 219101–104, confirm
219105–108 fresh, ordinary, DAYCAP 140 (ended d82–97; 219106
village-lost d82, rest table/over-other).

## Verdict: GO every binding bar both panels; winddown-quote blank fixed

| Metric | Bar | Pilot | Confirm | Verdict |
|---|---|---|---|---|
| RECAP-TAUT | 0 | 0 | 0 | GO |
| M4-SPLIT conv | ≤12 | 6 | 9 | GO |
| DOOR-DILUTION | 0 sittings | 0 (serves 32) | 0 (serves 85) | GO |
| M12-NATIVE | max≤1,0,exits≥1 | 1/0/193 | 1/0/171 | GO |
| TRAIL | distinct≥6,max≤4 | 15/1 | 19/2 | GO |
| F6 dry | 0 | 0 | 0 | GO |
| OUTING attempts | ≥4 | 28 | 27 | GO |
| BLOCKED-FORAGE other | 0 | 0/8 | 0/10 | GO |
| F5W | ≥1 | 5 | 1 | GO |
| RESUME-MISMATCH | confirm 0 | 0/85 | 0/96 | GO |

Watch: outing conversion 25.0% pilot, 25.9% confirm (≥25% both,
barely; attempts fell from r345 87/61 to 28/27 — fewer forage
favors asked under current defaults, kept 7+7). Travel-did-not-
arrive 0 both (blocked subs: nothing-came 7+6, combat 1+1,
no-haul 2, readiness 1). Bonds proposed 86→73 all villager-
initiated, end bonds 56–99 / 46–85. Resume stubs 85→96.

## Blank filled: resume quotes the goodbye as the topic — FIXED

People check found resumes quoting the previous sitting's winddown:
"never finished talking about that warning… 'Alright — I should
get back to it.'" 34/181 resumes (18.8%; r345 confirm 11/67).
Same site/family as r345 settled-quote: closing beat noted on open
thread, planted as snippet. Fix [needs-eyes]: convoSnippetIsRealBeat
rejects anchored winddown/finished-farewell shapes (incl. Anyway—
variant caught in post-fix spot run). Proof
test-journey-social-life-r353-resume-winddown-quote-20261212.js
red 8 fail → green 17/17, control real snippet still quoted.
Post-fix paired spot (219105/219107): winddown quotes 8→1*→
(*Anyway variant, then fixed; proof covers it), 3→0; trajectories
diverge after fix (resume draws shift), so spot is directional,
proof is the judge. r345/r268/r314/r328 proofs re-run green.
Panels above judged pre-fix code; no binding bar involved.

## Watches (Arm F, validated on r345 corpus)

Invite-template: pilot 4 NPC invites, 2 skeletons, both repeated
across villagers (x2+x2); confirm 10 invites, 3 skeletons, 8 serves
in repeated groups (x4/x2/x2). Every invite is one of three
skeletons with place slot-filled — template monotony confirmed,
not exact-verbatim. Documented; pool widening is content work,
not a defect fix this run.
Double-goodbye (Steve-call, count only): 1 pilot (219102
"scene. Good talk."→"See you around."), 1 confirm (219107
→"Right. Well. That's the whole goodbye."), finished-farewell
sittings 95/69. Not fixed.
Confessions: confront confessed 15 pilot / 8 confirm, double-
sittings 0; identity-confession lines 0 pilot / 1 confirm (Emma
219107, Oslo). Supply thin on identity channel; priority/rate
Steve-call, not fixed.

## People check (371 pilot / 356 confirm transcripts)

Longest confirm sitting (219108 Catalina, 32 lines): trap-line
invite → secret place → plant lesson → identity confession →
recap pressed 3× by driver, NPC answers varied each time
(locked-door keys, text personalizing, territory marks), recap
honest ("Still on…", "We started on… then got onto…"), teach
beats land, closes on unsettled ambush of Nora — resolves/plants/
owes. Settled openers read warm and square (Ursula 219101
came-through → "Good. Then we're square."). Resume examples
mostly real memory (Ethan on Māia) except winddown quotes above.
Nits: driver recap loop; invite skeletons; 219108 ends with
Nora trust 26 / Maya 21 / Dmitri 41 cool tail.

## Village assessment + convergence context (ordinary)

National 4/4 pilot (d58–79), 3/4 confirm (d62–71; 219108 never
national but sat); tableDone 4/4 + 3/4 (219106 lost d82, alive 1,
pantry 0 — thirst/starvation chain). Alive end 8/3/5/8 pilot,
3/1/5/7 confirm; fallen 4–16, mostly wild/monster/stranger.
Trust high among survivors (mostly 75–98). Feasts 11–13/village,
moots 0–2. Social fabric holds even in villages that bleed out;
ordinary context only — tableDone is not a full-seat claim, and
shaped bands are a different substrate.

## Reachable / fun / winnable
Social content reachable, coherent, villager-initiated bonds dense.
Villages routinely reach national+table under current defaults;
the one loss was survival logistics, not social collapse.

## Determinism / telemetry
219105 re-run identical modulo ms. Telemetry vs social.json:
LOUD l3.bonds/mootsConvened/gossipConvos disappeared — known
schema mismatch (baseline l3.* keys absent from this driver;
r314–r345 class), explained, baseline NOT rolled.

## Metric review (next run)
- Add RESUME-WINDDOWN binding 0 (classifier cheap, fix landed;
  next panel judges it in the wild).
- Invite-template: keep watch; consider skeleton-share bar only
  after a pool-widening lever exists (bar without lever = noise).
- Outing attempts collapsed (87/61→28/27) while conversion held
  ~25%: watch attempts floor, name why favors ask less.
- F5W confirm 1 (thin): keep ≥1, watch trend.
- DOOR serves volatile 32→85, dilution 0: bar holds.

## Infra
Heartbeat registry-lock timeouts twice (sibling contention),
retried OK. Safe-commit index clobber on prereg commit, repaired
ls-tree -r pipe, diff empty. No merge/release/lock action —
coordinator closeout.
