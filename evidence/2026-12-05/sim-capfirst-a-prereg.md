# Capstone-first active wait (CAPFIRST) — PREREG (arm sim-capfirst-a)

Run: fleshout-20261205T1715Z (Loop A). Axis: scale-onramp.
Base: HEAD c9547a839 (SITVERB ON default, COURT_ANSWER ON
host, CORPSEGEAR ON, GRANTVOICE ON; WAITFULL/DOORTIE/
FLEESTAY/RETEND2 default OFF — all pinned/disclosed per leg
below; master may move, rebase before finish, never judge
mixed-substrate pairs). Policy-side only:
scripts/policies/competent.js take-seat/capstone region
gains env-gated CAPFIRST=1, default OFF. No src/js change,
no win price / deed gate / bar touched, door first-option
unchanged. Sibling sim-retend2-a works link-tending region;
no overlap.
Canon read: docs/CANON.md, docs/TABLE.md (seat pricing
full/lesser, seven paths, audit, overtime waiting cost),
docs/MEASUREMENT.md §§9-15, evidence/2026-12-05/
sim-waitfull-a.md + prereg, sim-sitverb-a.md,
sim-doortie-a.md. TABLE.md covers the target; no canon
invention. Code read: competent takeSeatVerb/
sitVerbDeliverFirst/waitFullDecision, ladder.js
ladderCapstoneReady, table.js ladderDeliverCapstone +
tableActive mercy window, game.js checkEncounter.

## Question / investigation findings
Sitting/winning is default (sat/wins 15-16/16) but full
seat 0-2/16. WAITFULL passive wait NO-GO: full 2/16 vs
sit-first 0/16, +30 people deaths; autopsy: last leg is
capstone payability, not deed — 152103/152106 closed the
deed gate yet sat lesser (tribute payable 0/1, scholar-
count split); charter/embassy never ready. Waiting banks
wave deeds while bleeding the veteran roster the tribute
needs.
Investigation of the waitfull corpus (per-seed census,
armed leg): tribute payable>=2 at first preview-ready
dawn on only 2/16 (both regional, w5=0 — delivering then
and sitting lesser would waste the veterans), but payable
>=2 arises DURING the wait on waited seeds 152101 (d102),
152106 (d103, deed closes d123 with payable back to 1),
152107 (d98), 152116 (payable 2 at ready, regional) —
the payable window opens and closes while passive waiting
does nothing with it. Code: ladderDeliverCapstone does
NOT require deedGateReady ok (readiness re-check only;
seat line honestly says "deed done — seat still waits on
the deeds" when gate closed), delivery records
pg.ladderCapstone permanently, and opens the mercy window
(tableActive() true from delivery: ambient villager
monster pressure, patrol contact, win-plan expeditions
suspended — villagers stop bleeding) while scholar tile
travel still rolls checkEncounter (no tableActive gate),
so distinct wave-5 contact remains reachable through the
scholar's own trips. sitVerbDeliverFirst only delivers
when deed already ok — the payable window before deed-ok
is exactly the blank.
Chosen mechanism (ONE): CAPSTONE-FIRST inside the wait —
while WAITFULL is waiting (closable D<=3, bound/deterior-
ation guards passed that dawn), deliver any payable
capstone the dawn it is payable, before the deed closes,
banking it + mercy; then keep waiting for the deed under
the same bound/guards. Not chosen: active deed-seeking
trips (no policy hunt verb exists; scholar trips already
roll encounters — a hunt verb is a bigger arm), charter/
embassy pursuit (never ready on any band; no verb),
deliver-at-first-ready regardless of closability (wastes
veterans on hopeless villages that sit lesser).

## The rule (frozen before sims)
CAPFIRST !== '1': zero extra Game reads, zero ctx writes,
byte-identical WAITFULL behavior (proof by fake-Game
counters). Armed, only inside takeSeatVerb's lesser-ready
branch, only on a dawn waitFullDecision returns 'waiting'
(so closability D<=3, 42-dawn bound, d140 hard stop, and
deterioration guard have all passed that dawn — never
deliver on a dawn the village is about to sit lesser),
only when sitVerbDeliverFirst delivered nothing (deed not
ok, or deed ok but nothing payable — capfirst then also
finds nothing payable and does nothing):
- If a capstone is already delivered: nothing.
- Else first kind in [military_tribute, trade_charter,
  feast_embassy] reading ready AND payable (tribute
  payable>=2; charter/embassy ready is payable) is
  delivered via ladderDeliverCapstone, one attempt/dawn.
- On success: ctx capfirstDelivered=kind, capfirstDay;
  if ctx.waitfullStartLiving is set, decrement it by the
  price paid (2 tribute / 0 charter / 0 embassy) so the
  deterioration living-drop guard measures deaths, not
  the priced payment. Return 'waiting' (do not sit).
- On refusal: ctx capfirstFailed++, keep waiting; retry
  next waiting dawn while payable reads hold.
- Seat already full / deed-ok deliver-first / hopeless /
  bound / deterioration dawns: unchanged from WAITFULL.
All reads player-visible (capstone ready reads = Haven
panel read; deed/wait reads as waitfull prereg). No
Math.random in the rule. ctx counters capfirst*.

## Design
- Two paired legs, identical seeds, single variable =
  CAPFIRST: control (WAITFULL=1 CAPFIRST=0 explicit,
  passive wait — the measured NO-GO rule) vs armed
  (WAITFULL=1 CAPFIRST=1). BOTH pin COMPETENT_TALK=1
  PARTYSTART=1 TIERSTRIKE=1 COUNTER_ANSWER=1
  COURT_ANSWER=1 COURT_SHAPE=host SITVERB=1;
  DOORCHOICE/DOORTIE/FLEESTAY/RETEND/RETEND2/
  RAISER_SEAT/ANSWERMAIL_DRIVE unset (defaults OFF);
  CORPSEGEAR/GRANTVOICE unset (defaults ON at base).
  Competent policy both legs. Comparing against passive
  wait (not sit-first) isolates capstone-first from the
  wait itself.
- Fresh band 157101-157116. Freshness verified
  2026-12-05: exact word-boundary grep of each seed over
  all evidence/**/*.md = 0 hits for every seed; clear of
  used bands through 156xxx. Named anywhere = used.
- Horizon 150d death-aware (§10: offer floor d90, wait
  bound 42d, hard stop d140 < 150, window contains the
  whole wait + sitting; won/lost villages stop).
- Pilot §9: first 8 seeds paired (157101-157108).
  Extend to 16 iff ALL: 0 instrument errors both legs;
  armed waited >0 dawns on >=3/8; armed capfirst
  pre-deed deliveries >=1/8 (mechanism contact — pool
  visible); armed wins >= control wins - 1. Else stop,
  judge pilot only (killed-at-pilot).
- Instrument: copy-extend waitfull driver/analyzer;
  record-only wraps; census unchanged; analyzer adds
  capfirst counters + delivered-ever. Refuses overwrite.
- §15 panel: balance-panel.js, competent, seeds judged
  (8 pilot / 16 confirm), 150d, substrate env both legs
  (WAITFULL=1 both), before CAPFIRST=0 after CAPFIRST=1,
  --intervention-flags CAPFIRST. Attach compare .md.
  Panel = instrument, bars below = judge.
- Telemetry-check vs scale-wall baseline attempted on
  armed per-seed glob; recorder refusal expected;
  baseline NOT rolled.

## Frozen bars (§14 binding; miss = NO-GO, no re-scoring)
Judged on seeds run (16 if extended, else pilot 8 with
scaled clauses: gate control sat >=4/8, mechanism
deliveries >=1/8, primary armed full >= control + 1 and
>=2/8, secondary/guardrails as written). NO per-100d
death-rate bars (sitverb metric review): pooled paired
counts + per-seed paired checks only.
- GATE: control sat >=8/16 (wait pool present; waitfull
  band sat 15/16) AND 0 instrument errors both legs AND
  corpus complete for seeds run.
- MECHANISM: armed capfirst pre-deed deliveries >=3/16
  seeds. (Pool sizing §14b: waitfull corpus payable>=2
  during wait on >=4 waited seeds of 16; >=3 demands the
  rule actually bank the window at rate, not once.)
- PRIMARY (full-seat conversion over passive wait):
  armed full seats >= control full + 2 AND armed full
  >=4/16. (Passive wait converted 2/16 over sit-first
  0/16 at +15 people deaths/conversion; capstone-first
  must beat passive wait by +2 and reach the 4/16 level
  WAITFULL's bar demanded, or banking early is not the
  lever. Deed closure under mercy is the open question
  the arm measures — scholar trips still roll w5.)
- SECONDARY (no collapse): armed sat >= control sat - 1
  AND armed wins >= control wins - 1.
- GUARDRAILS (pooled paired counts): people-starvation
  deaths armed <= control + 2 AND per-seed starvation
  armed <= control + 1 on >=14/16; vp (people) deaths
  pooled armed <= control + 30 (mercy should cut bleed;
  +30 = the whole passive-wait cost, catastrophe bound);
  villages lost armed <= control + 1. Any breach = NO-GO
  even if primary hits.
- Wall numbers every leg regardless: national-ever/days,
  regional-ever, lesser/full ever, sat (+kind, day),
  full seats, wins (+door), wave4/5 unlocked, median
  survival (gameDays), villages lost, vp deaths pooled,
  starvation pooled, waited seeds/dawns, sit delay
  paired, capfirst deliveries (+day/kind), delivered-
  ever, conversions (control lesser -> armed full),
  died-waiting count.
- Sense-test: read delivery/waiting/sitting transcripts;
  quote lines; does banking the capstone early read as a
  priced choice (mercy line honesty, seat line when deed
  still open), villager voice, robotic/repeated flags.
- Flip rule: NONE frozen. CAPFIRST (and WAITFULL) stay
  default OFF whatever the verdict; evidence states a
  recommendation, coordinator/Steve decide.
- Proof scripts/test-sim-capfirst-a.js BEFORE corpus:
  flag pinning both legs, off zero-read/zero-ctx,
  fixtures (payable-during-wait delivers + waits,
  payable-but-hopeless sits without delivering,
  bound/deterioration dawn no delivery, deed-ok
  deliver-first unchanged, already-delivered nothing,
  scholar-split payable<2 no delivery, charter ready
  delivers price 0, startLiving price accounting,
  refusal counted + retry), analyzer/verdict fixtures
  per bar clause incl. pilot gate, overwrite refusal.
  Re-green after corpus and after rebase.
