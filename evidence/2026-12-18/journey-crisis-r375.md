# Journey crisis r375 — evidence (Lane B, leg 6 CRISIS)

**Runs:** `journey2-crisis-20261218T1800CST` (timed out incomplete, NOT
landed) finished by adoption run
`journey2-crisis-20261218T2100CST-adopt-r375` after stale-lock recovery
(coordinator: prior heartbeat 2026-12-19T01:45:54Z, lock 23:57Z, no live
coordinator). Prereg frozen before play:
`evidence/2026-12-18/journey-crisis-r375-prereg.md` — binding, not re-scored.
**Base move disclosed:** prereg base `24099304a`; adoption rebased the 2
commits cleanly onto local master `a5f528e56` BEFORE confirm, so confirm
tests what would land. Pilot corpus was played pre-fix on the old base.
Confirm seed 276105 left by the prior worker was partial (0-byte JSON,
4 transcripts) — deleted and re-run; no new seeds spent.
Corpus: hidden_files `evidence/2026-12-18/crisis-r375-pilot/` +
`crisis-r375-confirm/` (per-seed JSON + transcripts + analyzer.log each).

## Convergence honesty (ordinary, unshaped — first)

Ordinary villages, competent policy, DAYCAP=150 death-aware: pilot
national 2/4 (276102 d54, 276103 d61), confirm national 2/4 (276105 d54,
276106 d79); table done 8/8; every village ended game-over at d84–99
(pilot) / d87–92 (confirm) with 4–9 alive. No win, no full-seat claim from
this leg. The crisis-voice fix is a conversation-coherence fix; it does not
move the organic national/win picture and is not claimed to.

## Leg question and answer

r365 successor: does a stale unfinished-thread resume displace a fresh
(<=2d) unvoiced defended/mustered raid stamp, and does restricting the
resume pool to threads at least as new as the stamp fix it without forcing
raid over grief/table/talk-request/acute need?

**Pilot (276101–104, pre-fix): displacement class PRESENT.**
CRISIS-VOICE-REVISED 10/14 = 0.714. The 4 fresh-unvoiced no-mention
sittings: 276101 d19 (5d foraging resume over 1d defended stamp: "We never
finished talking about that foraging help — we got cut off, 5 days back",
raid never mentioned) and d33 (14d resume, same shape) — the fixable
class; 276102 d85 (Fidele, French-only newcomer, no open threads — no
resume involved) and 276103 d31 (Marcus, acute wound help — legitimate
urgent topic, correctly outranks raid per frozen judgment rule).
Broad CRISIS-VOICE 17/27 = 0.63. STRANGER 0, LABEL-LEAK 0, fabrication
candidates 0, S2-CORRECTED 0 (case sittings 0). Guardrails pilot:
FIGHT-STALL GO (0), DOWNEDTWICE GO, M12 GO, DRY GO, C3b TRUE 1 ("We're
square." — a debt closer, not a case settlement; adjudicated benign).

**Fix** (`src/js/conversation.js`, convoResumeOpener): with a fresh
unvoiced defended/mustered stamp and no acute favor need (urgency>=4),
resume pool restricted to threads dated >= stamp day; if none, fall
through to convoOpening whose crisis-voice block leads. Talk request /
seed / table already gate above. Own stamped memory only (perception law).
No RNG change on the common path. `[needs-eyes]` on the fix commit.

**Proof red->green, observable lines** (re-verified by adoption worker
post-rebase; red re-verified against parent conversation.js):
pre-fix (A) stale thread vs fresh defended stamp resume fires 24/40
("We never did finish talking about that foraging help — that was 14 days
back…"), (A2) mustered 27/40 — RED 2 failures. Post-fix (A) 0/40,
(A2) 0/40, (B) opener after suppression is the crisis line: "You want to
know how I am? The raid. I put down a beast at the treeline. Don't call it
brave. Call it awake." Controls green: newer thread resumes 25/40, no
stamp 27/40, voiced stamp 26/40, aged stamp 29/40, talk request gates
0/10. `scripts/test-journey-crisis-r375-resume-priority-20261218.js`.
Existing suite: `scripts/test-conversation-coherence.js` 92 passed /
0 failed post-rebase. `scripts/test-conversation-depth.js` dies with
`ReferenceError: Text is not defined` in genCharacter (harness load,
unrelated to conversation.js; not introduced by this fix — disclosed, not
fixed in-arm).

## Confirm (276105–108, post-fix, on rebased master) — frozen bars

- **CRISIS-VOICE-REVISED: 12/13 = 0.923 >= 0.80 GO.** Denominator 13
  (not thin). Sole no-mention: 276106 d58 Emiliano, fresh defended stamp,
  opener "I can't reach this properly. Will you help me clean it?" — acute
  wound help, no open threads; legitimate urgent topic outranking raid,
  exactly the frozen judgment rule. No stale-resume displacement remains.
- **STRANGER-LINE: 0 GO. LABEL-LEAK: 0/30 transcripts GO.
  NO-FABRICATION: 0 candidates GO.**
- **S2-CORRECTED: 0 GO** (case sittings 2, case picks 10 — denominator
  reported; e.g. 276107 d22 murder of Nikos: site/witnesses/investigate/
  moot sequence, no letlie-vs-expose contradiction).
- Broad CRISIS-VOICE 16/30 = 0.533 (descriptive; revised denominator is
  the binding metric).
- **Determinism:** seed 276105 re-run byte-identical (md5
  5f632a1373c6832193e2b115721887f1 both).
- **Telemetry:** `telemetry-check.js --metrics defendedFights` vs
  crisis.json baseline: quiet (4 files, no large deviations). Baseline
  NOT rolled (no instruction to roll on GO for this leg; values in band).

### Guardrails (adjudicated, watch — not the leg bars)

- **FIGHT-STALL NO-GO (guardrail):** 1 stall-day by say-lines (276105 d8,
  13 "No path there."), split 2 fight / 0 travel stall-days (276105 d8,
  276106 d88). Stall-geometry: both EDGE-REACHABLE (flee aims at wrong
  tile; r263 key-churn class, oracleV2 tbPlayerMove stack). This is the
  known pre-existing fight-geometry class, untouched by an opener-priority
  change in conversation.js; pilot happened to draw 0. Adjudicated:
  real, not caused by this fix, not fixed in-arm (out of frozen scope) —
  carried as a known guardrail breach for the fight-geometry lane.
- DOWNEDTWICE GO (0), M12 GO (4 circles lines, 0 same-reason repeats),
  DRY GO (0 dry lines / 30 transcripts).
- C3b TRUE 5 adjudicated: 276105 d56 sickness-help settled, 276107 d34
  debt settled x3 + "we're square" — all favor/debt closers, none a case
  settlement claimed without a vote; the d34 sitting repeats the settled
  line once ("Like I said — We were talking about that debt — that's
  settled now.") — mild recap redundancy, noted, not a fabrication.
  Negation bucket (murder of David / Nikos "Nobody's settled it") is
  correct open-case voicing.

**Verdict: GO on all frozen leg bars.** Guardrail FIGHT-STALL breach is
pre-existing and out-of-scope, disclosed above; it does not re-score the
leg (guardrails are watch/adjudicated per prereg).

## Village census (plain words)

Eight ordinary villages, 6–9 raids each, gorge nights throughout, sorties
answered and refused. Confirm: 276105 (Tucson) 92d, 8 alive (Hunter,
Autumn, Willem, Rosa, Somchai, Aria, Leo, Mia), national d54, pantry
7,720 kcal, one "a stranger" corpse (Aizhan, d84); 276106 (Albuquerque)
90d, 7 alive, national d79, pantry 19,939, 23 defended fights — the
hardest-fought village; 276107 (Colorado Springs) 90d, only 4 alive
(Karl, Rolando, Oliver, Assem), no national, 7 deaths; 276108 (Wichita)
87d, 7 alive, no national, 9 raids. Pilot mirrors it: two national, two
not, 4–9 alive at game-over. Villages bend under raid/gorge pressure and
end by d~90, not by the 150 cap — crisis content is reached constantly
(every seed), but survival to a win is not what these villages do yet.

## People check (>=15 sittings read in full; 16 confirm + 4 pilot)

Sense-testing: defenders now lead with last night. 276105 d24 Nicole:
"That raid last night — I put down Inspiration at the treeline. I keep
hearing it when I try to sleep." then teach/miss/soup — want (to be
heard), options engage, ending plants. 276106 d42 Hilda / 276107 d15
Jamie / 276108 d28 Ben Ali: same crisis opener family, each then diverges
into their own want (walk with me, invite, knowledge-trade) — not a static
menu. 276108 d15 Ibrahim resumes a 5d raid thread — resume still works
when the thread IS the raid. 276107 d8 Karl: crisis opener, then a real
confrontation arc (deflect, evidence, confession "I'm not from Denver…
I wanted an edge") — consequence, not filler. 276106 d58 Emiliano (the
sole revised-metric miss) wants his wound cleaned before it turns —
urgent, specific, correctly first. 276108 d47 Darius: sheltered raid
voice ("5 still out there, gorging at the treeline") into a concrete
cistern want (7 liters, dawn, two buckets each) with a committed ending.
Weaknesses seen, honest: recap picks can loop ("Still on that raid" x3
under repeated recap — driver-driven, circles guardrail still GO);
276107 d34 settled-line repeat (above); betrayal-accept openers
("Walk my trap line with me?") recur as a second beat often. No fabricated
shared history found; no stranger-line for known villagers; endings
resolve (commit/square), plant (dawn haul, moot called), or owe (debt).

## Reachable / fun / winnable (crisis leg)

Reachable: yes — raids/gorge/defender sittings fire in every ordinary
village by d8. Fun: the morning-after conversation now starts where the
player's attention is (last night's fight) instead of a two-week-old
foraging thread; that is a feel improvement Steve should see
(`[needs-eyes]`). Winnable: unchanged by this leg — 0/8 wins, villages
end ~d90; convergence still binds elsewhere (national 4/8 across pilot+
confirm, no full seat). One blank filled: stale-resume displacement.
One blank documented, not filled: FIGHT-STALL flee geometry (above).

## Metric review (required, §14)

The revised denominator did its job: pilot 0.714 with the class visible
and classified (2 stale-resume / 1 newcomer / 1 acute-need), confirm
0.923 with the only miss being the legitimate acute-need case the frozen
rule protects. Broad share (0.63 pilot / 0.53 confirm) is noise by
comparison — sheltered sittings legitimately talk about other things;
keep it descriptive only. Proposal for next crisis run (not applied
here): split the revised denominator by displacer class in the headline
(resume / acute / newcomer / other) so a future miss is self-classifying,
and consider whether FIGHT-STALL should graduate from guardrail-watch to
a leg bar of its own run — it has now breached on fresh seeds with a
known shape (edge-reachable flee aim) and keeps being adjudicated away
by conversation legs.

## Balanced panel

None, re-justified: opener priority only, no survival/balance claim, no
numbers changed; panel would measure nothing this fix touches.

## Commits (branch journey2-crisis, rebased onto a5f528e56)

- `9a471e6e2` prereg + driver/analyzer clone (seeds 276101–108)
- `2f8e76b7f` fresh raid stamp outranks stale resume thread [needs-eyes]
  + proof
- this evidence note

Merged locally pending ship is the coordinator's step; not live, not
pushed, no bump by this worker.
