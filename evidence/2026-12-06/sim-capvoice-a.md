# Capstone floor-wait voice (CAPVOICE) — EVIDENCE (arm sim-capvoice-a)

Run: fleshout-20261206T0615Z (Loop A), axis scale-onramp,
second arm sequential in reused registered tree
~/workspace/worktrees/sim-trustremind-a (fresh-tree
registration timed out twice; coordinator-authorized
reuse), branch sim-capvoice-a at master 23888ad2d.
Prereg b401c6828 frozen before corpus; build 7670f7ef9
[needs-eyes]; instrument fix 6758322c7 (below).
Voice-only src/js/table.js: tableCapVoiceBeat hooked in
tableAnnounce, lesser-offer window only, CAPVOICE
default ON / =0 exact old, once per state-change
(pg.capVoiceStamp), cap 3/seed, hash speaker+frame, no
RNG, no delivery/spend/price/gate change. Fresh paired
band 179101-179116 x 120d death-aware win-truncated,
capstone-census door substrate (DOORCHOICE=1
DOORPERSON=1, WAITFULL/CAPFIRST off), control
CAPVOICE=0 / armed unset. Pilot 8 extension rule MET
(presence 6/6, truth 9/9, identity 8/8, control strict
0) — confirm run, judged pooled 16. Proof
scripts/test-sim-capvoice-a.js 10/10 pre-corpus, 10/10
post-corpus. Panel §15 attached (below). Telemetry:
attempted vs scale-wall — REFUSED recorder-corpus
(exit 2, known); baseline NOT rolled.

## Verdict vs prereg (metric binding §14): GO
- GATE PASS: corpus 16/16 both legs, errors 0, control
  sat 15/16 (bar >=8), eligible 10/16 (bar >=6).
- PRIMARY presence PASS: voiced pre-sit 10/10 eligible
  seeds (100%, bar >=90%); control strict pre-sit lines
  0 on every seed (strict regex frozen; census loose
  regex false positives excluded by construction).
- TRUTH PASS: 17/17 armed lines audited vs beat-fire
  snapshot — road, state, payable/price/shortfall
  numbers, tribute pair names, speaker present/living/
  non-scholar, seat lesser, undelivered, seq pre-sit.
- CAP/VARIETY PASS: max 3/seed (179112), <=1/day, no
  verbatim repeat in-seed; distinct shapes 8 pooled
  (bar >=6; pilot 7, bar >=3).
- IDENTITY PASS: 16/16 zero-delta modulo voice strip —
  outcomes, daily census JSON (stamp excluded), calls,
  ctx, says-after-strip all exact. Guardrails sat/wins/
  lost/starvation/vp deltas all 0.
- Enablement per frozen rule: GO keeps CAPVOICE
  default ON. Convergence: converging (voice blank
  filled; delivery actor + scholar-split price remain).

## Wall numbers (both legs identical)
National 10/16, regional 16/16, lesser-ever 16/16,
full-ever 2/16, sat 15/16 (13 lesser + 2 full, sit
d90-104), wins 15/16, wave4 16/16, wave5-unlocked
9/16, median gameDays 91, villages lost 1/16 (179102,
never sat), vp deaths 81 pooled, starvation 3 pooled,
all deaths 1,193. Eligible 10/16 (deliverable and/or
payable-short in window; every eligible seed tribute —
charter/feast never ready in corpus, proof-fixture
only). Ineligible 6: never-ready lesser 5 (tribute
max veterans 1, charter 0, feast bundle never — the
census dead-roads picture repeats) + lost 179102.
Fires 17 pooled: deliverable 7, payable-short 10;
every shortfall exactly 1 (scholar split, steve-call
unchanged — voice names it, does not fix price).

## Mechanism / what the voice does
tableAnnounce already runs every dawn of the floor-wait
(waiting from ~offer, announced day 90); the beat reads
ladderCapstoneReady per road, derives deliverable
(ready+payable) vs payable-short vs never-ready
(silent by design), and one present villager names the
deed: road actually ready, the two named veterans who
would leave (waveKillLog order, the pair delivery
would pay) or nothing-more-to-pay for charter/feast,
that it can be delivered now from Haven — or payable
count of 2, shortfall, and the scholar-split truth
("The count that calls it ready includes you, and you
cannot be the one who leaves."). State-change key =
deliverable road-set or shortfall count, so a village
hears onset, loss, and recovery (179112: short d51 ->
deliverable d61 -> short d68, cap reached) but never
daily repetition. No table/seat claim pre-90; the
ladder paperwork named is already public in the Haven
panel. A human now hears, weeks before sitting, that
the deed is in hand and which button pays it; whether
they press it stays their choice.

## Sense-test (every distinct shape, verbatim samples)
17 lines, 8 shapes; read all. Villagers sound like
people naming paperwork they owe/hold, not a System
banner: 179109 d91 Ursula Weber names herself in the
pair — "Paperwork, but ours: the capstone deed — the
military tribute — deliverable now, from Haven,
whenever we choose. Gianna Lee and Ursula Weber would
be the two who leave — 2 payable veterans stand ready
and the price is 2." 179103 d70 Luis Fernandez:
"Nobody has said it aloud, so I will: the capstone
deed, the military tribute, is ready to deliver from
Haven today. Thabo Maseko and Jhon Alzate would be
the two who leave..." Short lines carry the grievance
honestly: 179104 d59 Linda Davis: "The military
tribute is the capstone deed we almost hold: 1 of 2
payable, short by 1. Almost is not delivered. The
count that calls it ready includes you, and you
cannot be the one who leaves." Residual template feel:
"Paperwork again: ..." fired 5/17 (hash spread across
10 frames is uneven at n=17; shapes still 8 distinct,
no in-seed verbatim repeat). No line claims a seat,
a delivery, or a price change.

## Village assessment
179112 (lesser, feared, sat d104): offer d35, eligible
38 census days, the full arc voiced — short d51,
deliverable d61, short again d68 after the pair broke;
capstone class ready-but-undelivered with deed overlap
yet no delivery (policy actor gate, census blank 1 —
voice does not deliver, by design). 13 vp deaths, the
bloodiest village that still sat. 179102: offer d47,
never eligible, village lost — no deed in hand, voice
correctly silent; the blank there is survival, not
paperwork. Who thrived: 15/16 sat and won, 2 full
seats (179108/179113, both voiced short->deliverable
in window before delivering). Blank filled: the deed
in hand is now spoken in-world during the floor-wait.
Blanks documented, not filled: delivery actor (human
button only), scholar-split price (5/16-ish shortfall
1 here: payable-short class 4 lesser + short phases
on deliverable seeds), charter/feast roads absent
from ordinary play (0 ready-days again).

## Panel / telemetry / instrument note
§15 panel (competent, 16 seeds, 120d, substrate env,
before CAPVOICE=0 after unset, intervention CAPVOICE
declared): decision review_required, zero delta on
every observed metric (win/entry/sitting/national/
deaths/community-loss all paired delta 0); review flag
is unobserved/insufficient luck rows only
(capvoice-panel-compare.md). Panel is instrument, bars
above are judge. Telemetry-check vs scale-wall:
recorder-corpus refusal exit 2; baseline not rolled.
Pilot v1 instrument flaws (disclosed, bars unchanged,
summary kept as capvoice-pilot-v1-instrument-
summary.json): sit seq assigned after return counted
the sit-audit ledger line pre-sit (control strict 5,
all audit lines), says bucket cap 800 truncated one
identity compare, short frame 3 said "the tribute"
not "military tribute". Fixed in 6758322c7, pilot
rerun same seeds: control strict 0, truth 9/9,
identity 8/8. No bar was moved; the seq fix implements
the prereg's own "audit line is post-sit" definition.

## Findings for coordinator (verbatim)
- [open] 2026-12-06 — table/capstone — CAPVOICE GO
  (sim-capvoice-a): floor-wait deed voice default ON,
  presence 10/10 eligible, truth 17/17, identity
  16/16, shapes 8, wall national 10/16 wins 15/16
  full 2/16 median 91 lost 1; charter/feast 0
  ready-days again (tribute-or-nothing), shortfall
  exactly 1 on every payable-short line (scholar
  split steve-call unchanged). Next: delivery actor
  remains human-button-only; voice now tells them.
- [open] 2026-12-06 — table/capstone — "Paperwork
  again" frame 5/17 fires (hash spread uneven at
  small n); widen frame pool or hash on speaker+day
  only if repetition shows in play. [needs-eyes]

## Metric review (§14)
Metrics held. Eligible pool (10/16) was census-day
based; one seed (179114, eligible 2d) voiced on the
sit dawn itself, seq pre-sit — counted present per
prereg seq definition, disclosed here. Charter/feast
truth rests on proof fixtures, not corpus (roads
never ready) — presence/truth bars are tribute-shaped
on this substrate; a charter/feast corpus claim would
need a substrate that stages those roads. Identity
daily-JSON compare excludes only capVoiceStamp by
construction. Next run metric proposal: none — reuse
strict regex + seq discipline for any capstone voice
follow-up.
