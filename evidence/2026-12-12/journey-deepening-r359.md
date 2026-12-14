# Journey leg DEEPENING — r359 run note (2026-12-12, Lane A)

## Convergence headline (ordinary, unshaped)
**National held at 6/8 reached, wave-5 facing and killing moved,
wins still did not: national reached on 6/8 ordinary villages
(238106 d58, 238101 d62, 238105 d63, 238108 d68, 238103 d69,
238107 d71 — same count as r354), final scale global 4/8 +
national 1/8 + regional 3/8 (r354 global 4 / regional 4), wins
0/8, no seat/SITVERB surface, no national-choice answers in any
transcript.** Wave-5 was fought on 2/8 and KILLED once (238102
d92, party of 6, 1 death) — the first wave-5 kill in this leg's
recent bands. 238105 oscillated through 11 scale transitions and
ended national; 238108 touched global d69 and fell back to
regional d88. Ordinary convergence: the national surface did not
move this band, the wave-5 door opened wider and someone finally
killed through it, the win still did not happen. No shaped band
is involved in any number here. One game fix landed (below).

## Run
Lane A leg 2 deepening, base `33d593b78` (master HEAD; stackflip
defaults ON since r354 — W5SEEK/MEETSUPPLY/SIGNSCHOLAR/
FIRSTCONTACT/HOLDERBYPASS/DEEDPARTY/ASKVOICE; other levers opt-in
only). Canon: docs/CANON.md manifest (MONSTER-WAVES/CONVERSATIONS
relevant); r354 prereg/note read fully. Prereg frozen before
pilot: `evidence/2026-12-12/journey-deepening-r359-prereg.md`,
committed with instruments `9bafe0a0d` before any seed ran.
Registration checkout took ~14 min under load ~10 (registry lock
held by the register itself while git reset --hard ran in
D-state); heartbeat loop r359 held throughout. Safe-commit index
clobber on both commits — repaired via ls-tree -r | update-index
--add, verified clean + diff empty each time.

## Panel
**FRESH band 238101–238108** (word-boundary git grep over
evidence/**/*.md + scripts/*.js zero files; probe 238109 clean,
RUN_PROBE=0). Pilot 238101–238103 clean (exit 0, 3 JSONs, 48
transcripts), then 238104–238108 (exit 0). Driver is an r354
clone verbatim except tag/seeds/probe (diff-verified 4 lines);
analyzer r354 clone except tag regexes (diff-verified 6 lines;
node --check clean both). Competent policy, DAYCAP 100, env -i
(no lever leakage), shipped defaults, EVIDIR pointed at
hidden_files/evidence/2026-12-12. Analyzer exit 0 (1,913 lines),
110 transcripts, 8 seed JSONs. Survival **8/8** (all over-other
day 90–97, pops 5–10, 61 people alive at horizon). Player deaths
24 (wild 15).

## Verdicts (frozen bars)
- **Q1 WAVE-5 FACED: GO — 2/8 fought wave 5** (bar ≥2; r354
  QUIET 1/8). 238102 d92 party of 6 KILLED it (1 w5 death);
  238107 d82 party of 4 fought, no kill, no deaths. Unlocked
  **4/8** (238108 d70 ENCOUNTERED-NOT-FOUGHT, 238107 d77,
  238102 d85, 238103 d93 NEVER-FACED; r354 2/8), banked2 **4/8**
  (the same four; r354 2/8), wave-4 **46 fights / 12 kills**
  (r354 50/10), wave-5 kills **1** (r354 0). The upstream choke
  eased on every leading indicator under the stackflip defaults;
  descriptive only, fresh band, not a paired A/B. Every village
  fought wave 4 this band (min 1 fight, 238104; r354 had two
  villages at zero).
- **Q1b HOLDER-DEATH MOOT-CLOSE: wild TESTED, held** —
  mootedCloses=2 (238104 forage, 238107 forage), overwrites=0,
  favorEndSittings=3.
- **Q2 STRANDED: NO-GO — 2 stranded dawns, maxStreak 2**
  (238103 d96+d97, water_haul, bearer Henry gen_4b0d2hd started
  d81). Root-caused and FIXED this run (below): Henry died in
  the wild d96 and the holder, Seamus, inherited the scholar
  seat; waterFavorAction's partner check (vid === villagerId)
  fired before the r265 bearer-end branch, so the only honest
  end was blocked with "Your partner is no longer available for
  this trip" — in a conversation with himself. Forage's ending
  branches already sit before its partner check; water's did
  not. Analyzer's own MOOT-CLOSE-HOLDS tag is about moot-close,
  not this bar; frozen bar verdict is NO-GO, fix landed.
- **Q3 GROWTH-LINE: NO-GO on the frozen bar** (badLines=0 but
  harvestMismatch=1: 238105 d65 announced 0, gained 2 — same
  shape as r354's 224107 d63; growthCalls=5, lineDays=5). The
  r354 metric-review item-4 freeze worked as intended: tag and
  bar agree, and the mismatch is now a two-band repeat, not a
  one-off. Documented for the build arm; not fixed here (no
  root cause established this run).
- **Q4 descriptive:** trios/quads **0** again (departures 189 on
  8/8 seeds, partyFights 785 — pairs only); bows equipped 28;
  trick learned rate 0.5625 (r354 0.71), countered-12 on 0
  seeds, w4 kills known 1/12; muster slain 3, march slain 2
  on-march; coalition reached10=7, stuck79=4 (r354 3/7 —
  one-short runs up to 23 days on 238102); exile 0 panel-wide;
  warn-heed: one warn_you sitting, resolution heeded (238108
  d45 Darwin); ladder opens 8/8, all five tracks minted 8/8,
  holds 8/8. Second links: 2–5 links on last-living deeds,
  seasoned up to 4. **National reached 6/8, final global 4 /
  national 1 / regional 3, oscillation 238105 (11 transitions)
  and 238108 global→regional d88, national answers 0 emitted in
  transcripts.** **Win-plan ignited 8/8, launched 8/8**
  (departures 9–49, min 9 on 238104) — second clean launch band
  straight. **Standing-pin watch (split per prereg):
  pinned-and-diverging 4/8** (238101/103/105/106, all global
  deeds at exactly 199, persistent across d70+d85 on all four),
  **pinned-and-regional 0/8**. Other deeds 265 regional
  (238102), 75 regional (238104), 407 global (238107), 252
  global deed but regional final (238108 — deed/final divergence
  again). No table/seat/SITVERB surface anywhere.
- **Q5 people bars: FAIL.** Double-goodbye **4/110** (r354
  3/101), circled-back shape **3/110** (r354 6), finished-
  farewell (closing line + goodbye) **5/110** (r354 7),
  settled-goodbye claims **6** (r354 4), grieving sittings 16.
  Specimens below.

## Fix landed
`17015ae6b (pre-rebase a527e22ff)` [needs-eyes] — src/js/favor-water.js: bearer-end
branch moved before the partner check, mirroring favor-forage.js
exactly, with the r359 order comment. Proof
`scripts/test-journey-deepening-r359-holder-scholar-water-end.js`
7/7 (old code fails A with the exact wild line; holder-scholar
ending ready + perform closes + partner water not banked;
partner-gone ending ready; living bearer still blocked;
away-from-Haven still blocked). Regressions green: bearer-end
r265 33, anywant r286 22, r287 25, mootclose r269 36,
strandedclose r268 16. Note the close verb still surfaces only
through a sitting with the holder; when the holder is the
scholar that sitting is self-talk in the harness and unreachable
in real play — the action layer is now honest and forage-equal,
but a journal-side close verb for holder-is-scholar runs remains
a documented blank for the build arm.

## Village assessment (plain words)
Eight villages standing at day 90–97, none lost. The strong end:
238102 pop 10, regional final but the only village to kill wave
5 (party of 6, d92), knowledge split 1–2 beside 71; 238107 pop
7, global, deed 407, fought wave 5 with a party of 4; 238103
pop 7, global, knowledge 38–76, wave 5 unlocked d93 never
faced, and the stranded creek run after Henry's death. The
strange middle: 238105 pop 10, eleven scale flips ending
national, deed pinned 199 global; 238101 pop 5, global since
d63, deed pinned 199, one person at knowledge 8 beside 68. The
thin end: 238104 pop 8, regional, deed 75, one wave-4 fight all
run, knowledge tight 57–64; 238108 pop 5, fell from global to
regional d88, wave 5 encountered never fought; 238106 pop 9,
global, deed pinned 199, three people at knowledge 4–11 beside
65. Transcript moods: steady 60, hungry 17, grieving 16,
grateful 9, cheerful 8 (of 110 sittings). People bond (90
proposals, 18 accepts, 29 link raises), warn, confess, and
teach; wave 5 is now faced and killed in ordinary play — what
nobody does is win, sit, or form a trio.

## People check — FAIL (11 full transcripts read)
The wants are real in the good sittings — Brian (238103 d71)
says "I'm not okay" out loud, is comforted, goodbye earned;
Sari (238101 d80) answers the left-behind question, digs up her
buried food bundle for the pantry; Theo (238102 d80) confesses
skimming food, gets a promise; Darwin (238108 d45) warns about
the treeline at dusk and is heeded (though the heed loop repeats
four times). But the closing machinery still fabricates: Kennedy
(238101 d45, just-company, engaged) gets "Thanks for the
company. Really." then **"It's been a while. Glad we circled
back to that visit"** — no visit happened; Kennedy again d60,
grieving, closing line then **"Good — the others, settled"** for
a thread the sitting never settled, want unestablished. Dakota
(238103 d45, grieving, wound favor promised) gets two goodbyes,
the second **"circled back to that wound care"** — same sitting,
not a return. Ruby (238106 d80, grieving, seek-comfort) gets
"Thanks for... you know. Just listening." then **"Good — what's
been happening, settled. Feels better said out loud"** — a
bright settled claim stacked on a grief closing. Circled-back
and finished-farewell fell (3/5 vs 6/7) but double-goodbye and
settled rose (4/6 vs 3/4) — the family changed shape again, it
did not close. Documented, not unilaterally fixed: the
finished-farewell / settled-claim family is an open Steve-call.

## Blank filled / documented
Filled: **water bearer-end order bug** (Q2 above) — holder-
inherits-scholar and partner-gone creek runs can now close at
Haven, forage-equal, proof 7/7. Documented for the build arm,
in order: (1) **People closing machinery** — double-goodbye
4/110, circled-back 3, finished-farewell 5, settled-goodbye 6;
settled lines fire brightly in grief (Ruby, Kennedy specimens).
(2) **Journal-side close verb** for holder-is-scholar runs —
action layer fixed, surface still convo-only. (3) Growth-line
harvestMismatch repeat (238105 d65 announced 0 gained 2; second
band straight, same shape). (4) National reached 6/8 held flat,
final global 4 + national 1, 238105 eleven flips, wins 0/8, no
seat surface, national answers 0 — convergence moved at wave 5,
not at the win. (5) Standing pinned at exactly 199 on 4/8
deeds, all four diverging (global deeds), plus 238108 deed-
global/final-regional. (6) Coalition stuck79 on 4/8, one-short
runs up to 23 days. (7) Trios still never form (0, departures
189). (8) Newcomer knowledge near-zero beside elders (238102:
1–2 vs 71; 238106: 4–11 vs 65) — teaching pipeline.

## Reachable / fun / winnable
Reachable: regional everywhere, national 6/8, global final 4/8,
wave-5 unlocked 4/8, faced 2/8, killed 1/8, titan muster/march
slain, bonds/links/warnings fire in-window; table/seat surfaces
never appeared. Fun: villages bond, link, grieve, confess,
promise, and teach; a party of six killed wave 5 and lost
someone doing it; 238105's eleven-flip arc and Seamus inheriting
Henry's unfinished creek run are real stories. Winnable: not yet
in this horizon — wave-5 faced GO and a kill at last, national
reached as often as r354 and held by more villages at
national-or-above (5/8 vs 4/8), but no win and no seat surface
appeared. Ordinary convergence: national 6/8→6/8, final
global-or-national 4/8→5/8, wave-5 faced 1/8→2/8, kills 0→1,
wins 0/8 — the door moved, the win did not.

## Metric review
1. **Q1 faced bar** GO at exactly 2/8 after r354 QUIET; unlock/
   banked2 (4/8) moved with faced and the encountered-vs-fought
   split finally had an encountered case (238108). Keep.
2. **Q2 stranded bar:** NO-GO fired on a real, root-caused,
   fixable shape (holder-inherits-scholar) — the bar earned its
   keep. QUIET tier still unexercised. Keep.
3. **Q1b** moot-close wild TESTED and held (2 closes); keep
   descriptive.
4. **Q3 growth-line:** harvestMismatch frozen into the bar this
   run and immediately caught a two-band repeat — freeze
   vindicated. Next prereg: keep, and the build arm owes a root
   cause (announced 0 / gained 2, both times).
5. **Double-goodbye / settled watches:** exact-shape counting
   caught 4/3/5/6 — circled/finished down, double/settled up;
   the watches work, the family needs the build arm / Steve
   call, not a new metric.
6. **Ignition denominator:** ignited 8/8, launched 8/8, min
   departures 9 — second clean launch band; keep reporting.
7. **Standing-pin watch:** split worked — pinned-and-diverging
   4/8, pinned-and-regional 0/8. The pin is now purely an
   accounting divergence on global deeds, never a village stuck
   under a rung this band. Keep the split.
8. **National counting:** reached-ever (6/8) + final (global 4 /
   national 1 / regional 3) + oscillation (238105 11 flips,
   238108 fall) + answers (0) reported together — final-scale
   counting alone would have hidden both the reach and the
   flips.
9. **Telemetry** quiet (8 files, 4 metrics vs the r354-rolled
   baseline). Baseline rolled this run per prereg with dated
   backup deepening.json.20261212-pre-r359.bak.

## Gate / closeout
One src/js change (favor-water.js order) + proof + driver/
analyzer/prereg/this note. Telemetry quiet, baseline rolled with
backup. Pending coordinator merge; no push/bump.
