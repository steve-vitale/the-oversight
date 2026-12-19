# ASKSWEEP+ASKGATE flip re-test, need-screened — EVIDENCE (arm sim-askneed-a)

Run fleshout-20261219T0315Z Loop A, axis scale-onramp.
Base f49beda20, prereg 8c4e6509c (FROZEN), instruments
26e3be168, proof 11/11 (incl. old-code-fails: vets>=2
binding village askscreen-selects, askneed rejects).
Canon read: docs/CANON.md — no canon doc covers
dawn-ask launch gates by name (prereg records this).
Pool 280101-280148, competent, 150d death-aware.
SUBSTRATE: CAPSPEND/CAPRESERVE/CAPDAMP UNSET =
shipped default ON both legs + panel (askscreen
pinned =0; disclosed in prereg). Corpus 60 perseed
files = 48 screen control + 8 pilot treatment +
2 equiv + 2 gatealone; flags exact every file
(control 0/0, treatment 1/1, CAP trio + ASKATWARM/
LEADRESTRAINT/OPINIONWARM/HEALHANDS null);
instrumentErrors 0; identity equiv+gatealone
whole-file exact on 280117/280121 modulo
leg/flags/anchor (+census equiv). Telemetry vs
scale-wall baseline attempted verbatim on
'evidence/2026-12-19/perseed-askneed-a/*treatment*'
— recorder refusal verbatim: "telemetry-check:
refusing recorder-corpus input: all 8 --current rows
carry top-level anchorCommit, so they are sweep
recorder rows, not runs." Exit 2, baseline NOT
rolled. ZERO src change; stack stays opt-in.

## Screen: incidence + organic pool wall (organic)

Need-selected 9/48 (18.8%, above prereg's 12.5%
retrospective pricing on askscreen's CAP-off corpus;
CAP-default-ON substrate and/or pool variance):
280117/121/122/127/132/133/135/142/146.
Askscreen-rule-selected on same pool: 23/48 — need
terms (d/e/f) cut 14, every one wave5-released
(maxUnlocked 5) except 280147 (diplomacy-bound:
national-miss, diplomacy 0, the 276113 class
exactly) and 280145 (wave5-released + lost).
Never-launch 32/48. Organic pool wall (shipped
defaults, CAP trio ON): national 44/48, sat 46/48
(full 14, lesser 32), wins 46/48, wave4 48/48,
wave5 31/48, median 90d, lost 2, people 240
(5.0/village; the wild 56, monster 48, ambush 20,
wound 18, contest 16), starvation 2, asks 27,
launches 20, contacts 17 (directed 17, blind 3).
Binding dawns 1174, blocked hist: no-initiator 689,
stage-blocked 329, pool-none 73, heard-none 32.
Ordinary villages mostly win and sit; full (14/48)
and wave5 (31/48) remain the thin terms.

## Paired pilot wall (need-screened, NOT organic)

First-8 selected, control -> treatment. By
construction control launches 0, never-launch 8,
maxVets 1 and wave5-unreleased on all 8:
wins 8=8, national 8=8, sat 8=8 (full 0=0, lesser
8=8), wave4 8=8, wave5 0=0, median 96->97d,
lost 0=0, people 36=36, starvation 1=1, asks 0->3,
launches 0->1, contacts 0=0 (directed 0, blind 1),
gate open 279d / blocked 57d, sweep tries 290,
sweep-seat launches 0. Blocked-dawn deepest
treatment: no-initiator 174, heard-none 54,
pool-none 53, askgate-closed 51, stage-blocked 5
(heard-none share of blocked 6.6%->15.8%).

## Verdict vs frozen bars: PILOT NO-GO, killed-at-pilot

- gate/identity exact: PASS;
- launches 0->1, bar >= +3: FAIL;
- never-launch 8->7, PRIMARY bar <= 5 (-3): FAIL;
- people 36=36, bar <= ceil(36x1.10)=40: PASS
  (0.0 people per launch gained);
- wins/national/sat/full/wave5 each >= control-1:
  PASS (all flat);
- lost 0=0 (bar <= +1), median 97 >= 91: PASS;
- heavy-contact-lost verbatim: none (contacts 0):
  PASS.
Extension to pooled 16 unavailable (selected 9 < 16)
and unspent regardless (§14 pilot miss). No flip
earned. This is the clean need-denominator askscreen
asked for, and conversion breadth got WORSE, not
better: 1/8 vs askscreen's 2/8 (1 need + 1
redundant). Need selection removed the redundant
conversions and exposed that true-need villages
barely convert at all under this stack.

## Conversion (1) and residuals (7), seed by seed

- 280133, sole conversion, contactless: 1 blind
  launch (asks 1, sweep tries 207, sweep-seat 0),
  contacts 0, days 90->106, people 3=3, still
  lesser, wave5 still unreleased, maxVets 1=1.
  The launch converted the never-launch count and
  nothing else.
Residuals: gate opened everywhere (25-55d/seed)
and the sweep still could not launch:
- 280132: tries 0 despite gate open 55d, census
  no-initiator 55/62 — the 276118 class again: no
  initiator reaches sweep code.
- 280121: tries 10, heard-none 14, no-initiator 32;
  heard supply binds after gate-open (276112 class).
- 280117: asks 2, voices 1, launches 0; heard-none
  10 + pool-none 5 after gate-open.
- 280127: tries 24, pool-none 17, heard-none 7,
  blocks 23 — pool supply binds.
- 280122/280135/280142: tries 2/12/4, no-initiator
  dominant, asks 0.
Sweep-seat launches 0/290 tries across the pilot:
on need villages the sweep seat is not a launch
path at all; the one launch was an ordinary blind
ask. Askgate-closed dawns (51) are the 7-day wait
working as designed, not the binding term —
post-open dawns fail on initiator/heard/pool.

## Panel (§15, instrument not judge)

Competent pilot 8, LAUNCHCENSUS=0 both, ASKSWEEP+
ASKGATE declared, CAP trio unset in substrate
(compare .md/.json + panel.json.gz pair attached):
review_required — win/national/sitting 1/1/1 both
legs, player deaths/run 2->2.125 and village
deaths/run 74->78.75 regression_watch (panel
village-deaths metric; pilot personDeaths flat
36=36), named-class access flat. Panel agrees wall
flat; prereg bars judge NO-GO on conversion.

## Sense test

Two ask voices, both d76, identical template:
280117 Devon to Benjamin and 280133 Jerome to
Olivia, "Nobody living has blooded a fourth-draft
beast, and the fifth wants two. Start it with me —
geared, three strong... Somebody has to be first."
Truthful on 280117 (w4KillersLiving 0 at d76).
280133 census shows first living vet ON d76, so
"nobody living" is at best intraday-ambiguous —
ask-before-kill or stale count cannot be separated
from daily census; flagged, not proven dishonest.
Neither voice claims a sign or trick — honest for
the blind launch that followed on 280133. Robotic
tell carried: byte-identical template across
villages/seeds (askscreen Emma/Amina same finding).
Gate adds no voice.

## Village assessment + reachability

Need-screened villages all win and sit lesser both
legs (8/8), national 8/8, full 0/8, wave5 0/8 —
these are villages the blood gate holds at B1 while
everything else completes; who died: 4.5
people/village both legs (wild/ambush/contest/
arena first), starvation 1. Reachability: wave4
universal, wave5 31/48 organic but 0/8 screened
both legs, national 44/48, table/wins 46/48, full
14/48 organic, 0/8 screened — content reachable,
and on need villages launch supply is not moved by
sweep+gate. Blank NOT filled: flip unearned on the
third screened/unscreened pricing (askgate pooled
GO unscreened stands; askscreen NO-GO; askneed
NO-GO worse). Blanks exposed, in binding order:
initiator supply (280132 tries-0 class), heard-none
after gate-open (280121/117), pool-none (280127),
sweep-seat never launching on need villages
(0/290 tries).

## Metric review (§14)

Metrics held. Never-launch breadth as PRIMARY did
its job: the single contactless blind launch
(280133) counted as a conversion and still could
not clear -3, and launches (+1) agreed instead of
diverging — no concentration illusion left once
redundant villages are screened out. Need selection
itself is validated as a denominator (9/48, all
maxVets 1, wave5 unreleased, diplomacy class
excluded cleanly) and simultaneously indicts the
stack: addressable-by-need != addressable-by-sweep.
People-per-launch-gained (0.0) remains meaningless
at one contactless launch. Heard-none share-of-
blocked rose 6.6%->15.8% because gate-open dawns
reclassify no-initiator/stage dawns into heard/pool
— share is the honest read, absolute dawns would
overclaim new blockage. Convergence state:
killed-at-pilot (axis not converged — full 0/8
screened, 14/48 organic; stack stays opt-in).

## Kill class + next blanks (findings for coordinator)

§14a: SUBSTRATE-MISSING for the flip question, not
CONCEPT-DEAD for gating: gate opened 279d, identity
exact, guardrails pass, people flat — but the
sweep seat has no launchable supply on need
villages (initiator/heard/pool absent), so the
mechanism the flip would enable does not stage
where need lives. Askgate's unscreened GO was
carried by already-blooded villages; on need
villages the stack is inert. A flip arm is NOT
earned; re-pricing again without initiator/heard/
pool supply would re-measure the same absence.
- [open] 2026-12-19 — scale-onramp — askneed pilot
  NO-GO killed-at-pilot: need-selected 9/48,
  launches 0->1 and never-launch 8->7 both miss
  frozen bars, people 36=36, wall flat, sweep-seat
  0/290 tries, no flip (sim-askneed-a).
- [open] 2026-12-19 — scale-onramp — initiator
  supply binds need villages: 280132 gate open 55d
  tries 0 (276118 class repeats); price plan-holder/
  initiator supply ahead of any ask-stack flip
  (sim-askneed-a).
- [open] 2026-12-19 — scale-onramp — heard-none +
  pool-none after gate-open bind 280121/117/127;
  sweep seat launches 0 on need villages — supply,
  not gate timing, is the term (sim-askneed-a).
- [open] 2026-12-19 — scale-onramp — ask voice
  template byte-identical across seeds; 280133 d76
  "nobody living" vs first-vet same day census-
  ambiguous (sim-askneed-a).
Next blank recommendation: initiator/heard/pool
supply on B1-held need villages (the 9/48 class);
do not re-price ASKSWEEP+ASKGATE flip until a
supply mechanism stages there.
