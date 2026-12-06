# journey-scale r332 — RUN NOTE (lane A, leg 3 SCALE)

**Run id:** `playtest-a-20261206T014331Z`. Scheduled Sat 2026-12-05
19:45 CST; worker dispatched ~19:50 CST.
**Rotation read 3 → leg 3 SCALE.** Rotation/merge/release/lock are
coordinator closeout (not this worker).
**Base:** local master `ccfe60f79`, worktree `journey-scale` clean.
**Seeds:** FRESH 108921–108928 (0 hits each worker-verified;
probe 108931 reserved, not run, also 0 hits). Policy r244–r251
control verbatim **+ SITVERB=0 pin kept, third pinned band**
(coordinator decision, prereg), DAYCAP 140, death-aware stop,
ARM=B.
**Scripts:** cloned from r327 (driver/analyzer/proof, seeds +2000).
**Proof before panel: 195/195.**
**Pilot exit 0** (108921–108923, teleOnly 0, booksClose,
musterHold `sitting`, **no sitting/won under the pin — sit=0/0,
won=false on all three**).
**Panel exit 0** (108924–108928). **Analyzer exit 0** — all guards
hold. Corpus + logs (not committed) in goal
`hidden_files/evidence/2026-12-05/journey-scale-r332-*`.
**Prereg commit `0d21fb3ea`** (safe-commit index clobber struck,
repaired via ls-tree/update-index; status+diff verified empty).

## Collapse came back; the mechanism census found the guard

SITVERB=0 again did its instrument job: no village sat or won
(0/8, by construction — never scored vs r317). Survival **5/8**
to d139–141 (r327: 8/8; r322: 4/8); lived-days mean 130.3
(+5.9% vs control 123, guardrail HOLD). Collapse is band
variance, confirmed a third time.

## Q1 — PLAYTEST VERDICT: QUIET by the frozen bar

National **0/8**, table offered **8/8** (lesser priced d34–58),
full seat priced **0/8**, wave-4 **107 fights / 25 kills**,
wave-5 faced **3/8** (108923: 41 scholar fights vs finale crew;
108924/108928: 1–3 fights; 0 wave-5 kills), stall **2/8 seeds
(136d, all not-ready per-day split)**, survival **5/8**.
Interesting bar (≥3/8 national OR ≥1/8 full priced OR new blocker
OR UNKNOWN OR fixable table-approach defect) not met. QUIET
stands on the frozen bar.

Taxonomy **COLLAPSE 3, FORMATION-FEW 3, FORMATION-LATE 2**
(r327: few 5, late 3, collapse 0; r322: collapse 4, late 3,
few 1). Third LEAD links formed d120 (108923, age 19 at d139,
trust 27) and d134+d138 (108928, age 6/2, trust 46/46) vs
seasoning age ≥30 + trust ≥40. Second links d22–32, 8/8.

## Named question — FORMATION-FEW mechanism: it is the policy guard

Census of the linkraise event ledger (201 raise-events; note
`raisesSeen` counts a pending raise once per day it sits, so
counts are raise-days, not distinct raises):

- **Outcome split, whole band:** sub-cap skip **181**, linked
  **10**, not-offered 4, not-ready **3**, already-linked 2,
  no-raiser 1, no-village 0. Not-ready is a rounding error
  (3 raise-days, one seed, detSub 52–52.5 vs ready bar 55,
  all before d31). The skip reason is the **sub-cap guard** in
  the control policy itself (`scalecourt-traderoad-r113-linkraise`):
  while the trade window is open — unsealed and **before day
  120** — any raise that would form a second-or-later
  Haven-primary subordinate is left pending, holding subs at 1
  to keep the village budget for trade routes. Second links
  still formed d22–32 through the scalecourt path, so most
  skips read subs=2 (150/181; subs=1: 31).
- **Timing:** skips run from the first weeks through d114
  (d<31: 41, d31–60: 42, d61–90: 53, d91–110: 29, d111–119: 16,
  d120+: 0 — the guard lifts at d120 exactly as written).
- **Why FEW vs LATE is decided after d120 by raise supply, not
  by answers:** the two LATE seeds had a raise still pending or
  re-raised after the guard lifted and it linked immediately
  (108923 d120, the same village skipped d118–119; 108928
  d134 + d138). The three FEW seeds (108924/108926/108927,
  all healthy survivors) had **no raise event at all after
  d113/d90/~d110** — the held raise expired and no villager
  re-raised inside the remaining window. Same shape in r327
  read back through its ledger: FEW seeds' last raise event
  d29–113, LATE seeds linked d120/d124/d124. Across two bands:
  **third link forms iff a raise happens to be alive when the
  d120 guard lifts; otherwise never.** Seasoning (age ≥30)
  then makes even the d120 link too late for a d140 horizon.
- So "formation absence" is substantially an artifact of the
  r113 trade-road policy's d120 hold + raise expiry/cooldown,
  not villagers failing to want links (they raised 181
  raise-days' worth) and not courtship readiness. Whether the
  hold still earns its keep (trade road sealed 0/8 this band;
  trade seasoned max 2/3 on 108927) and whether the competent
  policy should answer earlier are coordinator/Steve calls —
  no lever, no tuning made here (gating freeze). A future
  paired arm (guard lifts earlier / off) would price it; that
  is a proposal for the next prereg, not this run.

**Descriptive reads:** tribute delivered 2/8 (d68, d79),
ready-unpayable 1/8 (108928, veterans-short 8 attempts),
never-ready 5/8, feast embassy 0/8. Muster called 3, slain 0
(fought 1, refused 58, committed 9, committed deaths 6).
Winplan departures 136, trios 0, departname GO 0/136,
partyFights 590. Guns 0. Starvation deaths 0. Links formed 42,
max simultaneous 8.

**The villages, plain words:** five villages were still real
villages at d140 (4–9 people, lesser seat priced since d34–58)
and every one ended one seasoned link short of national; three
died out (108925 d88 with 1 person left, 108922 d124,
108921 d127) despite two seasoned links each. Healthiest:
108927 (9 alive, 6 deaths, tribute delivered, TRADE 2/3 and
COV 0/3 seasoned — closest multi-road village, still no third
LEAD link because no raise survived to d120). Nobody was close
to the full seat.

## Q3 — GUARDS: all GO/HOLD

Vetbar 0 disagreements; lesser priced 8/8; spoken-raise GO (14
talks, 10 properly answered, 0 not-offered-spoken, 4
not-offered-unspoken correct holds); trap-line HOLD;
betrayal-sibling HOLD; nod-loop HOLD (worst 3×); lived-days
+5.9% HOLD. Analyzer exit 0.

## Q4 — PEOPLE CHECK (read all 35 transcripts: 14 raise talks + 21 day sittings)

**Watches:** NV outcome-language **0 fluent quoted English** in
7 NV sittings (one-word grin gag only — "Food?", "No, no",
Nikolai's proud "Fuck you"; cache/stockpile/buried-food gifts
gesture-narrated). Double-goodbye **0/35**. Retired watches
stayed retired: contradictory deferral after acceptance 0, NV
English closers 0 (noted, not scored). **Orphaned second beats
persist:** haul/come-see beats displaced by the proposal in
4/10 accepted raise talks (Nora, Caleb, Hannah, Elif), plus
Suresh's unsettled ambush-of-Tom orphan (108925 d12) and
Fernando's trap-line orphan in the not-offered talk (108921
d127). **NV flat spot persists:** nod-as-assertion 7/7 (every
nod answered agree/truth/exactly in their language),
first-contact reset 7/7 (convoCount 9–22, still "speaks only…
No shared words at all", do-you-speak variants). Best: Yesenia
108928 — "Home is where they save you a seat. I'm looking for
my seat."; James 108927's borrowed laugh; Liam 108922 —
"Maybe when I've decided whether surviving counts as an excuse
or just a reason." Worst: Suresh 108925 deflected three days
running (family confession, creek run ×2, ambush case — all
dropped); Giulia's plain bond proposal (108924 d120) left
unanswered by the driver picker with a breezy closer. Verdict:
PASS with nits; no clear mechanism defect fixed this run
(below).

## Q5 — CENSUS, PLAIN WORDS

43 people living across the 8 villages at end, 94 deaths across
the band, 0 starvation, 0 guns. Bloodiest survivor: 108924
(17 deaths, 4 alive). Wave-5 faced on 3 seeds, never killed;
the muster fought once and slew nothing at a cost of 6
committed blades.

## Reachable / fun / winnable

- **Reachable:** lesser seat 8/8 priced (d34–58); national 0/8
  and full seat priced 0/8. The third link is gated by the
  policy's own d120 hold plus raise survival, then by
  seasoning — a competent player who answers raises earlier
  is not what this policy measures.
- **Fun:** late game busy on survivors — tribute to d79,
  wave-5 finale crew besieging 108923 for 70 days, raise talks
  at d120–138 still arguing links. Collapse seeds go quiet
  after d88–127.
- **Winnable:** by construction unmeasured this panel (SITVERB
  pin); r317 proved the lesser seat wins 8/8 when the policy
  sits. The full seat remains unreached; national's binding
  constraint on this instrument is formation timing, and the
  timing is substantially policy-made.

## The one blank — DOCUMENTED, not fixed: the d120 hold outlives its road

No clear dialogue/engine defect showed that a staged proof
could pin without inventing scope: Suresh's deflections and
Giulia's unanswered bond ask are driver-picker behavior, the
orphaned beats and NV flat spot are the known documented
classes. Top blank is the named read itself: **the sub-cap
guard holds every third-link raise until d120 to protect a
trade road that sealed 0/8 this band, and whether a village
ever forms its third link then depends on a raise still being
alive that week.** Any change (lift earlier, answer at subs=2,
re-raise pressure) is a policy/coordinator call under the
gating freeze — proposed as a paired-arm question for a future
prereg, not patched here.

## Metric review

- **Mechanism named:** formation-few/late is one mechanism with
  two outcomes (raise alive at d120 or not), not two walls.
  Taxonomy across three pinned bands: r322 collapse 4/late
  3/few 1, r327 few 5/late 3/collapse 0, r332 collapse 3/few
  3/late 2 — collapse swings 0–4 (band variance), late+few
  together are 4–8 every band. Future lever discussion starts
  from the guard window + seasoning arithmetic: a d120 link
  seasons at d150, past the horizon, so under this policy
  national is unreachable by construction on the LEAD road —
  the interesting-bar ≥3/8 national cannot fire until the
  policy or horizon changes. Propose for next scale prereg:
  either a paired guard-window arm or an explicit
  coordinator decision to keep measuring the hold.
- SITVERB pin remains a clean instrument (lived-days HOLD
  three bands running). Pin-vs-alternate stays coordinator
  call; sitting/wins 0/8 here must never be read against r317.
- Double-goodbye 0 again; NV outcome-language 0 wild again.
  Orphaned beats 4/10 accepted (r327 2/10, r322 10/14) — keep
  watching, do not retire.
- Trios still 0; departname 0/136. Lived-days control 123
  holds under the pin (130.3, +5.9%).

## Telemetry

1 LOUD: `maxGameDay swung 123%: baseline 468 -> current 1042`
(n=8) — baseline is a sum from a shorter-horizon regime; 1042
is this band's lived-days total on the pinned d140 horizon
(5/8 survival). Explained by regime, not a bug. fightsTotal
and fightsByWave.4 not LOUD. Baseline NOT rolled (regime
change; r322/r327 precedent).

## Gate / closeout

No src change this run — proof 195/195 pre-panel, analyzer
exit 0, guards all GO/HOLD. Merge/rotation/release/lock are
coordinator closeout. Merged locally pending coordinator, no
push, no bump, no live verification by this worker.
