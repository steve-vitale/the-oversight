# journey-scale r322 — RUN NOTE (lane A, leg 3 SCALE)

**Run id:** `playtest-loop-20261205T1745Z`. Scheduled Sat 2026-12-05
11:45 CST; worker dispatched 12:23 CST.
**Rotation read 3 → leg 3 SCALE.** Rotation/merge/release/lock are
coordinator closeout (not this worker).
**Base:** local master `c9547a839`, worktree `journey-scale` clean.
**Seeds:** FRESH 106621–106628 (candidate 106601–106608 rejected —
git grep hits; probe 106631 reserved, not run). Policy r244–r251
control verbatim **+ SITVERB=0 pinned** (coordinator decision,
prereg), DAYCAP 140, death-aware stop, ARM=B.
**Scripts:** cloned from r317 (driver/analyzer/proof) + SITVERB pin +
analyzer SAT-LESSER taxonomy fix.
**Proof before panel: 195/195** (190 inherited + 5 SAT-LESSER case).
**Pilot exit 0** (106621–106623, teleOnly 0, booksClose, **no
sitting/won under the pin — sit=0/0, won=false on all three**).
**Panel exit 0** (106624–106628). **Analyzer exit 0** — all guards
hold. Corpus + logs (not committed) in goal
`hidden_files/evidence/2026-12-05/journey-scale-r322-*`.
**Prereg commit `037cd0341`; fix commit below.**

## The instrument worked: the full horizon is back

SITVERB=0 did exactly what the coordinator decision asked: no village
sat or won (0/8, by construction — not a regression vs r317's 8/8
wins), four villages played the whole leg to d141, and the
formation-late timing question is measurable again for the first time
since r313. Lived-days mean 108.6 (−11.7% vs control 123, guardrail
HOLD — r317's breach was the truncation, confirmed).

## Q1 — PLAYTEST VERDICT: QUIET by the frozen bar; formation-late confirmed and timed

National **0/8** (first honest zero since r313 — r317's zero was
sitting truncation), table offered **8/8** (lesser priced d35–55),
full seat priced **0/8**, wave-4 **76 fights / 20 kills**, wave-5
faced **1/8** (106627, 2 fights, 0 kills), stall **2/8 seeds (64d,
all not-ready per-day split)**, survival **4/8** to d141.
Interesting bar (≥3/8 national OR ≥1/8 full priced OR new blocker OR
UNKNOWN OR defect) not met on counts; the same-town dialogue defect
below is fixed, not scored as interesting by omission. QUIET stands
on the frozen bar.

**Named question answered — formation-late timing:** taxonomy
**COLLAPSE 4, FORMATION-LATE 3, FORMATION-FEW 1** (r313: late 4, few
3, collapse 1 — collapse is heavier this band). Every surviving
village that formed a third LEAD link formed it at **d124, d124,
d125** — age 16–17 days at d141, trust 23–27, against a seasoning
bar of age ≥30 and trust ≥40. They were ~two weeks and ~15 trust
short, uniformly. LEAD seasoned at end: 2,2,2,2,1,0,2,2 of 3.
Second links formed early (d24–37, 7/8 villages); the third link
then waits ~90 days: raise talks answering the third-link proposal
land at d124–127 (106622-3, 106625-3, 106627-3 in the transcripts),
with sub-cap raises seen 206, skipped 177, linked 11. The one
FORMATION-FEW survivor (106624, the healthiest village — 9 alive,
feast embassy delivered d56) only ever formed 2 LEAD links. So the
wall is not seasoning speed once formed; it is **third-link
formation timing** — the proposal is not answered until d124+, too
late to season by d140. That is the read; no tune made here
(gating freeze).

**Descriptive reads:** tribute delivered 2/8 (106622 d126, 106627
d92), feast embassy delivered 1/8 (106624 d56), never-ready tribute
6/8. Muster called 3, slain 1 titan (march-completed), refused 22,
committed blades died 4. Winplan departures 129, trios 0 (17th scale
run running), departname GO 0/129, partyFights 559. Guns 1.
Starvation deaths 1. Links formed 29, max simultaneous 6.

**The villages, plain words:** half the band died or scattered
before the scale window even opened (106626 gone d61, 106628 d69,
106623 d82 with 2 people left, 106621 d93 with 5). The four
survivors were real villages at d141 — 7–9 people, lesser seat priced
since d35–55, tribute or feast delivered in three of them — and all
four ended exactly one seasoned link short of national, the third
link a fortnight too young. Nobody was close to the full seat.

## Q3 — GUARDS: all GO/HOLD

Vetbar 0 disagreements; lesser priced 8/8; spoken-raise GO (22
talks, 11 accepted + 3 counter properly answered, 0
not-offered-spoken); trap-line HOLD; betrayal-sibling HOLD; nod-loop
HOLD (worst 3×); lived-days −11.7% HOLD. Analyzer exit 0.

## Q4 — PEOPLE CHECK (read all 39 transcripts: 22 raise talks + 17 day sittings)

**Watches:** NV outcome-language post-r317-fix **0 fluent quoted
English** in 11 nonverbal sittings (Matteo's trap-line walk and
Farid's cache gift both gesture-narrated; Farid's raise talk ends in
a wave-off, no English). Closer-fit holds: contradictory deferral
after acceptance **0/14**, NV English closers **0/11**,
double-goodbye **0/39**. **Orphaned second beats persist:** the
walk-with-me / get-air second line is displaced by the proposal in
**10/14** spoken-raise talks, plus 3 unsettled-case orphans dropped
into farewells (murder of Asnakech ×2 in 106626, ambush of Stanley
in 106628). **NV flat spot persists:** nod-as-assertion 11/11
(every nod answered "that's true / I agree"), first-contact reset
~7/11 (convoCount 7–22, still "do you speak…? No shared words at
all"). Best: Evelyn 106625 — "That we're interesting to it. Being
watched means being kept. I'd rather be boring to the sky. Boring
things get left alone."; Quinn 106622 — "I believe in breakfast. In
people showing up. Small, provable things." Worst: Gus 106624
parroting Columbus (fixed below); Aria 106621's grief opening
("I keep expecting to see them by the fire") orphaned by a
funniest-thing question that itself goes unanswered. Verdict: PASS
with nits; the one mechanism nit (same-town parrot) is fixed.

## Q5 — CENSUS, PLAIN WORDS

31 people living in the 4 surviving villages at d141 (38 alive
counting the scattered remnants of 106621/106623), 85 deaths across
the band. Healthiest: 106624 (9 alive, 3 deaths, feast delivered,
the band's only gun). Bloodiest: 106626 (17 deaths, gone d61) and
106623 (16 deaths). Wave-5 was faced once and never killed; the
titan muster slew one titan at the cost of 4 committed blades.

## Reachable / fun / winnable

- **Reachable:** lesser seat 8/8 priced (d35–55); national 0/8 and
  full seat priced 0/8 on the full horizon — the third link forms
  ~15 days too late to season, every time. Wave-5 faced 1/8.
- **Fun:** the survivors' late game is real — tribute deliveries at
  d92/d126, a march-completed titan kill, raise talks at d124–140
  still arguing about links. The four collapses never reach the leg.
- **Winnable:** by construction unmeasured this panel (SITVERB pin);
  r317 proved the lesser seat wins 8/8 when the policy sits. The
  full seat remains unreached: national is the binding wall, and its
  cause is now timed — third-link formation at d124+.

## The one blank — FIXED: same-town villager parrots the scholar's origin

Gus (106624, day90): scholar says "I'm from Columbus, Ohio"; Gus's
deeper beat replies "Me? Columbus, Ohio. I still dream in its
weather…" Gus genuinely is a Columbus native (homeRegion verified;
three roster villagers share the scholar's origin), but the line
never acknowledges the match, so it reads as fabricated/parroted
history. Fix in `src/js/conversation.js` answer path: when
q_origin's deeper beat is queued after a_tell and the villager's
homeRegion equals the region just named, the template's "Me?
{origin}." becomes "Me too — {origin}." (template-level, before
fill; every other origin byte-identical). Proof
`scripts/test-journey-scale-r322-originmetoo-20261205.js`: RED 5/7
(same-origin parrot), GREEN 7/7 (control different-origin keeps
"Me? <place>."). Regressions green: r313 closerarbitration 5/5,
goodbye-grammar 2/2, invite-reward-grammar 14/14. [needs-eyes] —
dialogue feel change.

Documented, not fixed: orphaned second beats 10/14 + case orphans,
NV nod-as-assertion + first-contact reset, Aria grief orphan,
third-link formation timing (a design/timing read under the gating
freeze, not a defect fix). **Proof rot found:** r317's nvinvite
proof now fails 3/5 on master — staged Henok crosses commLevel
none→partial at sitting 25 of 28, so the last accepts are
legitimately partial-language speech, not an NV leak (verified:
thread flips to want, wasNonverbal false; wild NV outcomes this
panel were clean). The proof needs re-staging (fewer accepts or a
fresh NV villager per batch); conversation-depth proof also crashes
pre-existing (`Text is not defined` in its own harness). Neither is
caused by this run's change (verified by stash).

## Metric review

- **Formation-late is now a timed mechanism, not a label:** third
  LEAD link forms d124–125 in 3/3 surviving formers; seasoning needs
  age ≥30 + trust ≥40; horizon d140. Any future lever discussion
  starts from "answer the third-link raise ~15+ days earlier" vs
  "season faster" vs "horizon" — coordinator/Steve call, gating
  freeze stands. Collapse 4/8 is the other half of the wall this
  band (r313: 1/8) — watch whether collapse or formation-late
  dominates next band before naming a single cause.
- SITVERB pin worked as an instrument; whether future scale panels
  keep the pin or alternate pinned/unpinned bands is a coordinator
  call. Unpinned bands measure the win; pinned bands measure the
  wall. Sitting/wins 0/8 here must never be read against r317.
- Analyzer SAT-LESSER fix landed in the clone (proof case 82);
  survival/collapse reads are honest again under either regime.
- Closer-fit watches (deferral-after-acceptance, NV English closer,
  double-goodbye) 0 for two consecutive bands — retire next run;
  NV outcome-language also 0 wild (keep one more band; the staged
  proof rot above means the wild read is the only evidence).
- Trios still 0; departname 0/129. Lived-days control 123 holds
  under the pin (108.6).

## Telemetry

1 LOUD: `maxGameDay swung 86%: baseline 468 -> current 869` — the
baseline is a sum over 8 files from a shorter-horizon regime; 869 is
this band's lived-days total on the restored d140 horizon. Explained
by the pin/regime change, not a bug. fightsTotal 183 vs 241 and
fightsByWave.4 76 vs 178 (−57%, under the LOUD threshold) are the
collapse-heavy band shape. Baseline NOT rolled (regime change;
rolling would bake the pinned horizon in silently).

## Gate / closeout

No full gate — one dialogue-acknowledgment change with proof +
regressions green (two pre-existing proof rots documented above).
Merge/rotation/release/lock are coordinator closeout. Merged locally
pending coordinator, no push, no bump, no live verification by this
worker.
