# sim-restraintrelease-b — prereg (FROZEN before any sims)

Arm sim-restraintrelease-b, Loop B run
fleshout-loop-b-20261219T0130Z, axis winnability-chain
blank (1) from 2330Z tracker: restraint-release AB
successor. Canon: docs/CANON.md read — no
hierarchy/charter canon doc exists; hierarchy.js header +
courtship wraps are canon, never invent canon. Read:
sim-askwarm-b.md + sim-askwarm-b-prereg.md +
sim-courtprice-b.md, MEASUREMENT §§9-12,14-15.
Loop A live on win-plan/table — this arm touches
neither. Territory: scripts/policies/competent.js ONLY
(policy-only like askwarm) + own scripts/evidence/test
files. No flip in-arm regardless of result; every flag
stays opt-in.

## Why (askwarm AB, judged)

ASKATWARM+LEADRESTRAINT on substrate
TRADEPEER/CHARTERCOURT/COURTWARM/OPINIONWARM=1: primary
PASS (seedsSeasoned2 0->4, bonds 17, charterReadyDays
14) but national 6->2 guardrail FAIL. Mechanism named:
courted memory never expires AND the lead-cap term
(leadLinks>=2) restrains every known fire while
bonds<3, so sequential courtship makes nearly every
visited fire un-leadable and the lead polity national
rides on never forms. This arm narrows WHO is
protected; it does not add preservation.

## Substrate + legs (one shared baseline, identical seeds)

All legs TRADEPEER=1 CHARTERCOURT=1 COURTWARM=1
OPINIONWARM=1 (OPINIONWARM stays opt-in, set
explicitly; courtprice COST-CONFIRMED its flip as-is,
not re-judged here). Policy competent, horizon 150d
death-aware (runDays stops on win/loss; bonds ~d15-45 +
30d seasoning + national beat; never fixed 200d).

- control: ASKATWARM/LEADRESTRAINT/RESTRAINTRELEASE
  absent (substrate baseline, same control shape as
  askwarm so the seasoned bar is comparable).
- target: ASKATWARM=1 LEADRESTRAINT=1
  RESTRAINTRELEASE=target.
- expiry: ASKATWARM=1 LEADRESTRAINT=1
  RESTRAINTRELEASE=expiry.
- bonds2: ASKATWARM=1 LEADRESTRAINT=1
  RESTRAINTRELEASE=bonds2.

Old AB shape (ASKATWARM+LEADRESTRAINT, RESTRAINTRELEASE
absent/=0) must remain exactly reproducible — proof
script, not a fifth leg. RESTRAINTRELEASE without
LEADRESTRAINT is inert. ASKATWARM courted definition
(courted-ever) and courtship caps (arrived 12,
attempts 24, spacing >=2d, gift <=700/trip) unchanged
in every variant; only the restraint protection set
narrows.

## Release modes (frozen shapes)

Restraint still requires: pending link raise, fire
KNOWN to the scholar (never restrain or release-log an
unperceived fire), bonds<3 (bonds2: bonds<2). Old AB
protects a known fire when courted-ever OR warm
(opinion>=10) OR leadLinks>=2. Each mode replaces that
protection set:

- target: protected iff the fire IS the currently
  targeted courted fire: ctx.courtWarmPendingId if set,
  else the id of the most recent arrived courtWarmLog
  entry (none arrived => nothing protected). Warm/cap
  terms alone never restrain. One fire protected at a
  time; every other known fire is leadable, so the lead
  polity can grow past 2 while the next charter fire is
  held. Known edge: if courtship caps exhaust, the last
  target stays protected while bonds<3 — one fire only.
- expiry: protected iff the scholar arrived at that
  fire on a courtWarm trip within the last 14 days
  (day - lastArrivedDay <= 14; pending target counts as
  age 0). Warm/cap terms alone never restrain.
  N=14 frozen: twice the 7d trade-ask throttle, so a
  warmed fire stays held through its ask plus one
  throttle cycle, and an abandoned/declined fire
  releases ~2 weeks after the last visit instead of
  never. Courted-ever memory is what askwarm indicted;
  14d is the shortest window covering warm(~5d of
  trips)+ask(7d throttle) with margin.
- bonds2: old AB protection set unchanged, but only
  while bonds<2; at bonds>=2 restraint releases
  entirely and the lead polity forms under two seasoned
  routes. Third bond must then race lead absorption —
  that race is the variant's question.

Release logging (variants only): when a pending raise
for a known fire WOULD have been restrained under old
AB but the mode releases it, log once per fire (first
release) to ctx.restraintReleaseLog with day, villageId,
name, known=true, opinion, courted, warm, leadLinks,
bonds, mode, and reason: target='not-current-target'
(+targetId), expiry='courted-expired' (courtedAge>14)
or 'not-recently-courted' (never arrived), bonds2=
'bonds>=2'. Restraint log entries in variant legs stamp
mode + targetId/courtedAge as applicable. Absent/=0:
no release log, restraint log shape unchanged.

## Seeds (fresh band, whole-token verified)

278101-278116. Search scope (local_seed_band_freshness):
git grep whole-token \b2781(0[1-9]|1[0-6])\b over ALL
evidence/*/*.md (includes every evidence/*/sim-*-prereg.md,
dated screens, and any forbidden/contaminated list in
markdown) — zero hits; git ls-files evidence filenames —
zero hits; broader \b278[0-9]{3}\b over evidence md —
zero hits, so no range notation covers the band either.
Numeric substrings inside JSON corpora are not seed use.
Pilot 278101-278108 (8 paired x 4 legs = 32 runs);
extension 278109-278116 ONLY for a variant earning it
(below), control extended once and shared. Proof-only
seed 278999 (outside band, identity probe, not judged).

## Primary + guardrails (per variant, frozen, §14 binds)

Primary (askwarm B bar verbatim): pilot
seedsSeasoned2 >=3 AND >=control+3. Pooled n=16:
seedsSeasoned2 >=5 AND >=control+4.
National guardrail is the term to beat: national
>=control-1, pilot and pooled (askwarm AB failed it
6->2). Other guardrails each variant vs control, pilot
and pooled: wins/sat/full/wave5 >=control-1;
lost <=control+1; median gameDays >=control-5; people
deaths <=max(ceil(control*1.10), control+5).
Wall reported every leg: national/table sat/full/wins/
wave4/wave5/median/lost/people. Secondary (reported,
not judged): bondsFormed, seedsBond3, charterReadyDays,
charteredDays, seasonedDays, proposals, askAtWarm
proposals, restraint declines by reason, release events
by reason, courtWarm arrived/attempts/fires, gift kcal,
eligibleDays.
Pilot extension per variant: GATE + SENSE + GUARDRAILS
(incl. national) + primary all pass. A variant failing
any term is killed-at-pilot; its extension seeds stay
unspent. Pooled GO per variant: GATE+SENSE+GUARDRAILS+
pooled primary. No re-score; metric review in evidence.

## GATE

Flags exact per leg; instrumentErrors 0; residual 0;
caps per leg (arrived <=6 control, <=12 variants;
attempts <=12/<=24; gift <=800/trip, total <=2400
control, <=4800 variants); restraint log all known=true,
bonds<3 (bonds2 <2), mode-shape audit (target entries
villageId==stamped targetId; expiry entries
courtedAge<=14; bonds2 entries bonds<2); release log
all known=true with old-AB term present (courted or
warm or leadLinks>=2 or bonds>=2 under bonds2) and
reason matching the mode; zero restraint and zero
release-log on an unperceived fire; control restraint/
release logs empty. Off identity: RESTRAINTRELEASE
absent vs =0 deep-identical on a full seed run with AB
on (proof script); old-AB decision matrix unchanged.

## SENSE

Proposals only known+opinion>=10; askAtWarm only
courted; courtWarm targets known+unlinked+opinion<10,
spacing >=2d, trustAtStudy>=10 when studied (audits
kept from askwarm); verbatim sense-read of bond/
charter/restraint/release lines from corpus — truthful,
no line claiming unperceived knowledge, villagers act
like people. No new player-facing voice (decline line
is existing engine voice; release is a log, not a line;
no [needs-eyes]).

## Declared instrument fix

Askwarm metric-review census ctx bug fixed in this
arm's driver: census tradeSnap receives the live policy
ctx (tradePeerEligible(Game, ctx), was {}), so
eligibleDays counts askAtWarm-waiver peers. Declared
here before sims; eligibleDays is secondary, not judged.

## Panel + telemetry

Balanced panel §15: best variant vs control on judged
seeds (best = primary margin seedsSeasoned2-control,
tie-break national margin, then target>expiry>bonds2),
compare attached; panel is instrument, bars judge.
Telemetry-check vs scale-wall baseline attempted;
refusal/LOUD quoted verbatim; baseline not rolled.

## Proof

scripts/test-restraintrelease-b.js: each mode restrains
its protected fire and releases a fire old AB restrains,
with release reason logged; unknown fire never
restrained/release-logged; bonds>=3 (bonds2 >=2) no
restraint; absent/=0 old-AB decision matrix exact;
RESTRAINTRELEASE inert without LEADRESTRAINT; caps
12/24 under variants; absent vs =0 deep identity on a
full seed run (AB on). Analyzer
scripts/analyze-restraintrelease-b.js --selftest with
broken controls (opinion<10 proposal, restraint on
unknown fire, mode-shape breach, release without old-AB
term, cap breach, guardrail breach, off-vs-off NO-GO).
