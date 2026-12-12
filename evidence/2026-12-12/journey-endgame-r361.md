# journey-endgame r361 — EVIDENCE (lane B, leg 4 ENDGAME, adoption finish)

**Adoption:** original run `playtest-loop-2-20261212T1759Z` died after
seeds 240101–240107 (heartbeat 18:52Z, lock stale, no live process).
Adopting run `playtest-loop-2-20261212T2000Z-adopt-r361` claimed the
lock (stale-lock recovery), ran seed 240108 only on the prereg'd base
`f7c7c515a` (exit 0), then analyzer + people check + telemetry.
Registry heartbeat failed loud 3× (registry lock held >120s by sibling
registrations since 19:49Z) — recorded, not hidden. Master moved
during the run (windowdeliver/dawnask/tradecontact landed; src diff
win-plan.js + villager-objectives.js opt-ins) — corpus stays on the
prereg base for comparability; evidence rebased at landing. Note:
sim-dawnask-a later claimed band 240101+ on a newer base; this corpus
was played before that landing, no contamination, but the band is no
longer fresh for future runs.

## Q1 PRIMARY — ordinary endgame convergence: GO on national, full absent

**National-ever 6/8, global-ever 6/8, full priced 0/8, full sat 0/8,
lesser priced 8/8 (d28–44), lesser sat/won 7/8, collapse 1/8
(240105, d60).** Frozen bar GO iff ≥2/8 national OR ≥1/8 full priced:
**GO by the national prong only.** Confirm read, plainly: r352
(pre-flip) full 0/8, r360 (flipped, scale leg) full priced/sat 4/8,
r361 (flipped, endgame leg, fresh band) **full 0/8 — r360's full
seats did NOT repeat.** One band each way; the full seat is not yet
ordinary. National first reached d58–70; final rank global 4/8,
regional 4/8 (240102/240108 reached national then ended regional —
oscillation/slip before the d90 lesser sit). Survival 7/8. Wave-4
fights 58, kills 22; wave-5 scholar-faced 1/8 (240103, 3 scholar
fights), field wave-5 fights on 2/8 seeds. Standing-199 stall 4/8
seeds, 115d (per-day split: 24d while-ready, 91d while-not-ready).

## Q2 mechanism taxonomy

Blockers: NATIONAL 6, SAT-LESSER 1 (240101 sat/won d90 at regional,
lead 2/3), COLLAPSE 1. The NATIONAL label hides the real wall: all
six reached national/global yet full never priced before the lesser
sit (d90, 240103 d113). Tribute: delivered 4/8 (d55–80),
ready-unpayable 2/8 (240101 veterans-short ×18, 240106), never-ready
2/8. Trade charter / feast embassy ready 0/8 — military tribute is
still the only full-seat road ordinary play touches, and delivering
it (4/8) still did not price the seat this band. Raise ledger:
subCap skips 10, seen 22, answered 0, linked 0. Second link formed
8/8 (d10–24), formed total 34, max simultaneous 6. Trios 0, quads 0;
party departures 149, party fights 687. Trade seasoned 3/3: 0/8.
Guns 0/8. Muster slew 3 titans (called 5/8), march-completed fights
3/3 slain.

## Q3 guards — all HOLD

Spoken-raise NO-OPPORTUNITY (9 talks, 0 properly answerable, 0
defects — opportunity, not defect). Vetbar 0 disagreements.
Trap-line HOLD (1 answered sitting). Betrayal sibling HOLD (1
turn-0 offer, label present). Nod-loop HOLD (worst 3×). Lesser
priced 8/8 ≥4/8. Lived-days mean 89.1 vs control 92 (−3.1%, inside
±25%). Books close, teleOnly 0, residual clean all seeds. Analyzer
proof 197/197 pre-commit (prereg); adoption re-run timed out at 110s
mid-suite with no failures through check (64) — not claimed as a
fresh full pass.

## Q4 people check — FAIL, narrowly, on sense

All 18 transcripts read (9 raise talks + 9 day-90 sittings). Real
people moments exist (Quinn's self-disclosure, Joel's grandmother
water lore, Wenjie sharing buried food, Amollo's cistern favor
resolving to a dawn plan), but: table opener "Tell me it meant
something" orphaned 3/3 sittings (offered choices cannot answer
it); NV first-contact reset 8 repeat sittings / 3 NPCs (Joel at
trust 100 / 16 conversations asks the player's name at day 90;
Wenjie trust 91 / 38 asks where they are); NV nod-as-assertion
2 sittings (nod → "Exactly right" / "It's true" with nothing
asserted); NV outcome-language 11/11 ("a promise without words"
asserts a commitment nothing established); double-goodbye
circled-back 1 (Shanice, known Steve-call family); finished-
farewell 2 verbal; recall-and-leave 1; favor deferral 1 (plants a
return, not an orphan); duplicated history/current-line 0.
Fix-warranting, documented for the lane: table-opener gating on
answerable choices; NV opener memory (trust/conversation count)
and nod semantics; unintroduced translator gloss ("Essam
translates" with no Essam staged); goon presupposition ("You
don't have to say it all at once" with nothing disclosed).

**Blank filled this run:** french fewWords held "Non, non." and
portuguese "Não, não." — native words in the English-fragment pool,
narrated as "the one English they know" (Joel, 240101). Fixed to
"No, no." in src/data/foreignSpeech.json; proof
scripts/test-journey-endgame-r361-englishfrag-20261212.js red
139 pass/2 fail → green 141/0.

## Q5 census, plain words

Seven villages won the lesser seat; one (240105) died out at d60
after 18 deaths (wild 7, strangers 6). Winners ended with 4–11
alive; deaths 1–11 per winning village, mostly the wild and named
wave-5 horrors (The Spoiler, The Callback, The Focus Group).
Veterans were real (living-veteran peak 6, blooded days up to 64)
but the second veteran to pay tribute was the recurring shortage.
What was missing at the table: any road to the full seat besides
tribute, and time — the lesser sit at d90 closed every run before
the full price ever appeared.

## Reachable / fun / winnable

Reachable: lesser 8/8 priced, national 6/8, global 6/8-ever.
Winnable: lesser reliably (7/8, one collapse); full not this band
(0/8 priced) — convergence in ordinary play has moved to national
but the full seat remains band-dependent, not ordinary. Fun: the
climb and muster/march titan kills read as earned; day-90 table
sittings failing sense (orphaned opener, stranger-greeting NV
villagers) undercut the payoff beat.

## Metric review

Telemetry: endgame.json baseline, fightsTotal/fightsByWave.4/
maxGameDay — 3 LOUD "newly appeared" lines (126/58/713), exactly
the prereg-predicted baseline mismatch; cross-checked against
census sums (126 fights, 58 wave-4, 713 lived-days) — explained,
not a bug, baseline NOT rolled. Blocker taxonomy: NATIONAL now
means "reached national, full still unpriced" — propose splitting
NATIONAL-FULL-UNPRICED vs never-national next endgame run so the
label stops hiding the wall. Full-priced vs full-sat separate
reporting kept (both 0 here).
