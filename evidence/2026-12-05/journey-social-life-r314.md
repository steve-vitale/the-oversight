# Journey — social life r314 (Lane B, leg 5)

Run ID `playtest-loop-2-20261205T0955Z`. Rotation-b read 5; writes 6 at
closeout. Base `f89afa68b` (r313 scale landed during registration —
this run is r314). Prior social run r297 (NO-GO F5W only). Prereg:
`journey-social-life-r314-prereg.md` (+ pilot amendment).

## Verdict: NO-GO on M4 only — every game bar GO on confirmation panel

Pilot panel (Arm A code) → three NO-GOs attributed → Arm B/C fixes →
confirmation panel, same seeds 45877–45880, same frozen bars:

| Metric | Bar | Pilot | Confirmation | Verdict |
|---|---|---|---|---|
| DOOR-DILUTION | 0 sittings | 0 / 105 serves | 0 / 98 serves | GO |
| M12-NATIVE | max ≤1, 0 sittings 2+, exits ≥1 | 1 / 0 / 211 | 1 / 0 / 211 | GO |
| TRAIL | distinct ≥6, max ≤4 | 20 / **5** | 23 / 3 | GO (Arm C) |
| F6 dry | 0 | **1** | 0 | GO (Arm B) |
| F5W | ≥1 | 1 | 1 | GO |
| OUTING | attempts ≥4 | 55 (kept 8) | 55 (kept 8) | GO |
| M4-SPLIT conversational | ≤12 | **18** | **18** | NO-GO (classifier, see below) |

## Arm A — per-reasonKey reframe: dilution fixed in the wild

The r297-named fix. Counter key `status.reasonKey || rawReq`;
`_favorReqSaid` stays per raw line (4 door variants still serve raw
first). Dilution tally validated on the r297 corpus first (9 dilution
sittings / 44 serves); pilot+confirmation read 0 dilution sittings
with 105/98 door reframe serves — exercised, not vacuous. Wild ladder
(Nikos, 45877): 4 raw variants → As → Like → Still → three-times →
circles, exactly the staged proof shape. Bonus catch: the r195 proof
was RED on master (r297's per-line counter broke it, unnoticed);
per-reasonKey restores it GREEN. Proof 15/15 red→green; r297 perline
proof still 17/17 (different requirements never inherit — r283 hold).

## Arm B — dlg:stay dry pre-check (pilot F6 = 1)

Rosa 45879: "...Sorry, lost my train of thought." answering "I'll stay
a while." Both stay pools picked with no `convoWouldBlock` pre-check —
the suspect r297's metric review named. Mirror of heed: pre-check,
cross-pool fallback, never-ledgered self-repeat last resort. Proof
5/5 red→green. Confirmation F6 = 0.

## Arm C — trail-talk scholar carry (pilot TRAIL max = 5)

Per-favor persistence (r297) still restarted the pool for every new
favor: Ingrid/Carlos/Wren/Andre on 45877 each served pool[0] first.
Used-set now lives per temperament pool on village state — what the
player hears walks continuously across favors/speakers. Proof 13/13
red→green (3 favors × 3 talks, first 8 distinct). Confirmation TRAIL
distinct 23, max recurrence 3.

## People check (pilot corpus, 530 transcripts / 9,957 lines)

Scripted counts + full reads of the longest friendship sitting and
the dry/tautology cases. Fabricated history 0, double-goodbye ~0
(r308 arbitration holds), dry 1 (Arm B site), resume stubs 13,
invite lines 16. **Tautological recaps 15** (r297: 4) — "We started
on that foraging help, then got onto that foraging help": different
thread keys, same label. FIXED after the confirmation panel (label
comparison in `convoRecapLine`, proof 3/3 red→green); wild re-check
owed next social run — the confirmation panel predates this fix and
is not claimed as its evidence. Villagers read as people: hunger
pleas with motive, funeral feasts mending named links (or honestly
failing to, pantry empty), confessions resolving (24 confront events,
7 confessed, 0 double-sittings), bonds proposed by villagers
throughout (135 proposals).

## M4 NO-GO — classifier gap, verdict stands (§14)

18 conversational both panels, 15/18 on 45877, dominant shape
"We were talking about that debt — that's settled now." vs its
circles-exit twin — recap/interface grammar missing from
`M4_INSTR_PATTERNS` (the /that's still where we are/ family is
already instructional). Not re-scored. Metric review proposes the
pattern addition with M4-split proof cases for the next run. Note the
panel is bigger than r297's (510 transcripts vs 359; villages lived
longer) — rate 3.5% vs 2.2%, still a miss under the frozen bar.

## Village assessment (plain words)

Four villages, three still standing at day ~140 — a stronger panel
than r297 (all four scattered by day 118). 45877 ends with 8 alive
(Rubén warm, trust 95; mantle passed Tomas→Ingrid→Carlos→Francisco→
Michael→Somchai→Wei, three funeral feasts at 7,500 kcal each holding
the links). 45878 holds 2 (Sari, Selvi) after 7 successions and a
funeral the empty pantry couldn't mend. 45879 scattered at day 129,
Lena the nurse last, 21 fallen. 45880 holds 2 (Tashi trust 100,
Huguette tense) after 9 successions. Feasts 18–20 per village, moots
only 2 panel-wide, bonds at end 93–106 per village. The social fabric
— bonds, grief by name, debts, confessions — keeps functioning while
the wild takes people; what changed since r297 is the villages now
often outlive the panel window.

## F5W / outing watch

F5W = 1 (45877 V3) — first GO since r283, still a one-serving coin
flip; funnel still 0 settled-at-last-sight in 12,305 dawns, so the
seed-lifetime design remains owed. Outing conversion 14.5% (watch
≥25%): blockers now positioning 24 > forage 14 (r297 forage 33) —
the positioning blocker is the next question, plus
`unexpected-action:?` ×3 recurring.

## Determinism / telemetry / proofs

Determinism: seed 45877 re-run twice on final code — identical
modulo `ms` (the confirmation-vs-det diff is the recap fix changing
trajectories, verified as code-change divergence, not nondeterminism).
Telemetry vs r297 ad-hoc baseline: LOUD moots 5→2, bondProposed
84→135, confrontEvents 11→24, mootNotes 6→2 — adjudicated EXPLAINED
(villages lived ~30 days longer, 529 vs 373 conversations; small-n
moots). Baseline NOT rolled. Standing proofs all green (14 suites,
r297 set + r262 cap + r195 restored); new proofs reframe 15/15,
stay-dry 5/5, trail-carry 13/13, recap-tautology 3/3, all
red→green.

## Metric review (next run)

- M4: add settled-recap / press-result interface patterns
  (/we were talking about .* settled/, /nothing came of that press/)
  to M4_INSTR_PATTERNS with proof cases, THEN judge — or keep the
  bar and accept ~18 on long-lived panels. Either way decide before
  the panel, not after.
- Recap tautology wild re-check (expect ~0; pilot read 15).
- F5W seed-lifetime design still owed; outing positioning blocker
  (24) is the conversion question now.
- Resume stubs 13/530 and invite follow-through remain open filings
  from r297.

## Infra

Registration queued ~20 min (load 16, behind sim-seasoning-a);
hbloop 9-min cycle; safe-commit index clobber struck twice, repaired
via ls-tree pipe, diffs verified empty. Reap SKIP at pre-flight
(registry lock, fleet-wide). Gate: targeted proofs only this run
(load 15+; check.js --quick deferred — no gate claim made).

## Adoption-finish (2026-12-05 11:55Z occurrence)

Original coordinator died before closeout (VM restart 11:27Z;
heartbeat stale 28m, lock 2h, no live process/subagent, last tree
write 10:52Z). Stale-lock recovery + adoption: lock claimed
`playtest-loop-2-20261205T1155Z-adopt-r314`, tree heartbeat landed.
Adoption re-verified all four proofs green (recap 3/3, reframe 15/15,
stay-dry 5/5, trail-carry 13/13) and committed the uncommitted recap
fix + confirmation corpus + this note. Telemetry-check vs standing
`social.json` baseline: 5 LOUD, all `l3.*` keys absent from this
driver corpus schema — explained schema mismatch, not a game
deviation; r297 ad-hoc adjudication above stands, baseline NOT
rolled. Rebased over current master, proofs re-green, ff-merged
locally, pending ship; rotation 5→6, lock deleted.
