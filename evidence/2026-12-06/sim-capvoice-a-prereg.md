# Capstone floor-wait voice (CAPVOICE) — PREREG (arm sim-capvoice-a)

Run: fleshout-20261206T0615Z (Loop A), axis scale-onramp,
second arm sequential in reused registered tree
~/workspace/worktrees/sim-trustremind-a (fresh-tree
registration timed out twice this run; coordinator-
authorized reuse), branch sim-capvoice-a at master
23888ad2d (sim-deedparty-a merged NO-GO pilot).
Voice-only: src/js/table.js ONLY. Never touched:
hierarchy.js, contests, scripts/policies/competent.js,
win-plan. No delivery auto-pay, no spend, no price /
gate / standing change: paying tribute veterans or
delivering a capstone stays a player choice (player-only
seat path); this arm only voices the deed in hand so a
human knows to press the Haven button that already
exists (app.js ladder bar, always visible, Deliver
button shown when ladderCapstoneReady says ready).

## Question / blank (0515Z capstone census, blank 2)
evidence/2026-12-06/sim-capstone-a.md: lesser villages
held a deliverable capstone 4-41 days with zero attempts
and zero strict capstone voice pre-sit (15/15 ledger
line only at sit audit); payable-short 5/15 shortfall
exactly 1 (scholar split, steve-call — voice names the
shortfall truthfully, does not fix price); never-ready
3/15. Does a truthful villager beat during the lesser-
offer floor-wait — naming the road actually ready, who/
what would be paid, that it can be delivered now, or
the exact payable shortfall — put the deed in the
village's mouth at zero outcome delta?

## Canon / code read before prereg
- docs/CANON.md first, then docs/TABLE.md (seat pricing,
  lesser/full bars, sticky offer, no-spoilers before
  day 90 for the TABLE), docs/MEASUREMENT.md §§9-12,
  14-15. No canon doc covers capstone floor-wait voice
  — stated, not invented; design follows TABLE.md audit
  honesty + the ladder bar's existing public paperwork
  (app.js: standing ladder always visible, capstone
  Deliver button whenever ready, no day-90 gate on the
  ladder/capstone surface — so naming the capstone deed
  pre-90 spoils nothing the UI does not already show;
  the line never names the table or a seat).
- Recon (table.js): tableAnnounce() is the daily dawn
  beat while pg.tableWaiting (ledger endDay wrap); it
  already runs through the whole floor-wait (waiting
  from ~offer day, announced only at day 90). CAPVOICE
  hooks there, gated seat==='lesser' only (full seat
  implies capstone delivered; dipped/none holding beat
  stays silent — lesser-offer window only, no wider).
  Roads read via ladderCapstoneReady(kind) (ladder.js,
  read-only): tribute ready+payable, charter sealed,
  feast bundle+stage. Deliverable = ready AND (tribute
  payable>=2; charter/feast ready is deliverable, no
  price). Payable-short = tribute ready, payable<2, no
  deliverable road. Never-ready = no road ready:
  SILENT by design (no deed in hand to name; voicing
  absence is spam and risks false road claims — the
  sit audit already names it). Speaker: one present
  living non-scholar villager (doorreact presence rule:
  data.villagers, !dead, !away), deterministic FNV-1a
  hash pick; no eligible villager = honest silence.
  Tribute names = first two payable veterans in
  waveKillLog order (the same pair delivery would pay).
- Once per state-change: pg.capVoiceStamp {key,count,
  day} (progState, save-safe like tableHoldingTold;
  proof covers stamp + save round-trip shape).
  key = deliverable road-set, or payable-short count.
  Payable 2->3 under same deliverable road-set does
  NOT re-voice; shortfall change, road-set change, or
  short<->deliverable transition does. Cap 3 lines/seed
  hard, <=1/day by construction (one dawn beat).
  Hash/template variety: >=6 deliverable frames +
  >=4 short frames, hash of speaker|key|day; no RNG,
  no state writes beyond the stamp, no say-side
  effects claimed (identity bar tests it).
- CAPVOICE default ON, =0 exact old (no line, no stamp
  write) — doorvoice/trustvoice precedent. Enablement
  FROZEN: GO keeps default ON; NO-GO flips to opt-in
  =1 only in a follow-up commit on this branch.

## Design (frozen)
- Line marker: `◈ THE CAPSTONE DEED — <FullName>: "..."`
  Deliverable line names: road label (military tribute
  / trade charter / feast embassy — every deliverable
  road if several), that it can be delivered now from
  Haven, and who/what would be paid (tribute: the two
  named veterans + payable count vs price 2; charter/
  feast: nothing more to pay, seal/bundle is the deed).
  Short line names: military tribute, payable count of
  2 who can leave, shortfall number, and that the
  readiness count includes the scholar who cannot be
  the one who leaves (only when veterans>payable, the
  scholar-split truth). No seat/table/full-seat claim,
  no delivery performed or promised.
- STRICT capstone-voice regex (frozen; census loose
  regex had 791 tribute-wagon/gift-bundle false
  positives): /capstone deed|deliver the (military
  tribute|trade charter|feast embassy)|(military
  tribute|trade charter|feast embassy)[^.]{0,80}
  deliverable/i, counted pre-sit by driver seq order
  (rowSeq reset per seed; sit-audit ledger line is
  post-sit by seq and excluded). Control strict pre-sit
  lines must be 0.
- Substrate = capstone census exactly: DOORCHOICE=1
  DOORPERSON=1 both legs, DOORVOICE/DOORREACT unset
  default ON, WAITFULL/CAPFIRST unset OFF (sit-first),
  COMPETENT_TALK/PARTYSTART/TIERSTRIKE/COUNTER_ANSWER/
  COURT_ANSWER=1 COURT_SHAPE=host pinned, SITVERB/
  CORPSEGEAR/GRANTVOICE/BROADCASTGRANT/PRIZEORDER/
  TRUSTVOICE unset default ON asserted, RETEND/RETEND2/
  FLEESTAY/RAISER_SEAT/ANSWERMAIL_DRIVE unset OFF
  asserted. Control CAPVOICE=0, armed CAPVOICE unset
  (default ON). Competent policy both legs. Horizon
  120d death-aware win-truncated (census sittings
  d90-119; unsat at 120 named truncation). NOT 200d.
- Fresh paired band 179101-179116 (coordinator whole-
  token verified unused). Re-verified by this worker
  2026-12-06 before prereg: git grep -w band over
  evidence/*/sim-*-prereg.md + sim-*.md = 1 hit, the
  sim-showendvoice-b prereg reserving "178/179101 Loop
  A next" — this arm is that next arm; no corpus used
  it. A named band is used even without corpus.
- Pilot §9: first 8 paired (179101-179108). Extend to
  16 (179109-179116), judged pooled 16, iff ALL:
  errors 0 both legs; identity exact pilot; control
  strict pre-sit 0; cap <=3/seed and <=1/day; truth
  100% pilot; AND (eligible >=4/8 with presence >=90%
  of eligible, OR eligible <4/8 [pool-sizing extension
  only]). Eligible = lesser-offer window (first seat
  !=none census day .. sit, seq pre-sit) contains a
  deliverable or payable-short census day, either leg
  (identity makes legs agree). Else stop, judge pilot
  only (killed-at-pilot / insufficient-data as below),
  still write evidence. Substrate never widened mid-run.
- Instrument: clone capstone driver/analyzer lineage
  (daily per-road census, sit snapshot, record-only
  wraps incl ladderDeliverCapstone/feastBundleBuyOut)
  to capvoice-* names + LEG, rowSeq reset per seed,
  beat-fire snapshot wrap (seat + per-road ready/
  payable/names at fire time) for truth audit; flags
  asserted per leg; refuses overwrite.
- §15 panel: balance-panel.js competent, judged seeds,
  120d, substrate env both legs, before CAPVOICE=0
  after CAPVOICE unset, --intervention-flags CAPVOICE.
  Attach compare .md/.json + panel json.gz under
  evidence/2026-12-06/capvoice-*; never commit cases/.
  Panel = instrument, bars below = judge.
- Telemetry-check vs scale-wall baseline attempted on
  armed per-seed glob; recorder refusal expected
  (known); baseline NOT rolled; LOUD lines reported.

## Frozen bars (§14 binding; miss = NO-GO, no re-scoring)
Judged pooled 16 if extended, else pilot 8 scaled.
- GATE: corpus complete, errors 0 both legs, control
  sat >=8/16 (pilot >=4/8), eligible >=6/16 (pilot
  >=4/8 for GO; eligible below = INSUFFICIENT-DATA,
  not GO, enablement flips opt-in as NO-GO-shaped).
- PRIMARY presence: armed strict capvoice line pre-sit
  on >=90% of eligible seeds (count form, e.g. 11/12)
  AND control strict pre-sit lines = 0 every seed.
- TRUTH 100%: every armed line audited vs beat-fire
  snapshot — road(s) named == deliverable road-set
  (or tribute for short), state word matches, payable/
  price/shortfall numbers exact, tribute names == the
  payable pair, speaker living/present/non-scholar at
  fire, seat lesser, capstone undelivered, seq pre-sit
  (or no sit), day >= offer day. Any untruthful = NO-GO.
- CAP/VARIETY: <=3 lines/seed, <=1/day/seed, no
  verbatim repeat within a seed; distinct shapes
  (name+numbers stripped) >=6 pooled (pilot >=3).
- IDENTITY (voice-only law): per-seed zero-delta modulo
  voice strip — won/sat/seatKind/sitDay/offerDay/path/
  gameDays/villageLost/maxWave/national-ever/deaths/
  vp/starvation exact, daily census JSON exact, calls
  exact, says exact after stripping capvoice lines,
  on every seed (16/16, pilot 8/8). Stamp is the only
  state write and is excluded by construction (not in
  census). Any delta = identity breach = NO-GO loudly.
- GUARDRAILS (follow identity, reported): sat/wins/
  lost/starvation/vp pooled deltas all 0.
- Wall numbers both legs regardless: national/table/
  full/lesser/sat/wins, wave4/5, median gameDays,
  lost, vp, starvation, eligible/voiced counts.
- Sense-test: read EVERY distinct armed line; judge
  truthful / in-voice / varied, villager-as-person
  naming paperwork they owe/hold; quote lines.
- Classification if primary misses (§14a): eligible
  pool absent = insufficient-data/substrate; lines
  present but untruthful/repetitive = concept (copy);
  identity breach = build defect. Never-ready silence
  is design, not a miss; its count is reported.
- Proof scripts/test-sim-capvoice-a.js BEFORE corpus:
  deliverable tribute/charter/feast + payable-short +
  never-ready fixtures, =0 exact old (no line/no
  stamp), once-per-state-change + cap, truthful
  numbers/names, stamp save-shape, broken controls
  (analyzer audit flags planted wrong road/number/
  name/state). Re-green post-corpus and post-rebase.
