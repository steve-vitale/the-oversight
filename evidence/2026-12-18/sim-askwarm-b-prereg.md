# sim-askwarm-b — prereg (FROZEN before any sims)

Arm sim-askwarm-b, Loop B run fleshout-loop-b-20261218T2330Z,
axis winnability-chain blank (1) from 2230Z tracker:
ask-at-warm + lead-restraint/sequential courtship.
Canon: docs/CANON.md read — no hierarchy/charter canon doc
exists; hierarchy.js header + courtship wraps are canon.
Read: sim-charterready-b.md (ranked levers 1+2 + prereg
sketch), sim-opinionrejudge-b.md, MEASUREMENT §§9-12,14-15.
Sibling sim-courtprice-b is zero-src measurement on existing
OPINIONWARM flags; Loop A owns win-plan/table — this arm
touches neither. New flags opt-in default-OFF, absent/=0
exact identity, NO flip in-arm regardless of result.

## Substrate (all legs identical except new flags)

TRADEPEER=1 CHARTERCOURT=1 COURTWARM=1 OPINIONWARM=1
(current substrate; OPINIONWARM stays opt-in, set explicitly
in every leg — this arm does not re-judge it). Driver cloned
from opinionrejudge-b-driver.js (same shipped-default pins,
census, wraps); sole deltas ASKATWARM / LEADRESTRAINT.
Policy: competent. Horizon 150d death-aware (runDays stops
on win/loss; bonds ~d15-45 + 30d seasoning + national beat;
never fixed 200d). Seeds fresh band 276101-276116, verified
unused: no prereg under evidence/ names 276101-276116, no
per-seed filename matches; numeric substring hits inside old
JSON corpora are not seed use. Pilot 276101-276108 (8 paired
x 4 legs = 32 runs); extension 276109-276116 ONLY for a
variant earning it at pilot (below), control extended with it.

## Variants (multi-arm vs ONE shared baseline, identical seeds)

- control: new flags absent.
- A ASKATWARM=1: in tradePeerEligible, when below regional
  and leadLinks<2 (CHARTERCOURT floor unmet), the ask may
  still fire for a peer the scholar has courted (arrived
  courtWarm trip to that fire in ctx) who is known +
  opinion>=10 + unlinked. Waiver is per-fire, courted only;
  non-courted warm fires still wait for leadLinks>=2.
  Perception-clean: known + opinion>=10 + own courtship
  memory only. Proposal log stamps askAtWarm/courted.
- B LEADRESTRAINT=1: while trade bonds<3, restrain lead
  conversion: in holdConversation, if a link raise is pending
  for this villager and its target fire is KNOWN to the
  scholar (knowsVillage) and (leadLinks>=2 OR target courted
  OR target opinion>=10 warm), the picker takes link:decline
  over link:accept (existing engine decline voice, cooldown
  is the engine's). Never restrains a fire the scholar has
  not perceived (unknown target: exact old accept path, the
  raiser's lore is how the scholar learns it). First two lead
  links are never restrained on the cap term (realm seed +
  CHARTERCOURT gate), only on courted/warm. Sequential
  courtship: courtWarm caps raised ONLY under this flag —
  arrived 6->12, attempts 12->24, spacing >=2d kept, gift
  <=700/trip kept; target selection already retargets to the
  next known unlinked opinion<10 fire after each bond
  (bonded/linked and warm fires excluded by construction).
  Restraint decisions logged to ctx.leadRestraintLog.
  Code note: lead absorption is not a policy proposeLink
  call — it is the talk picker's link:accept (score 100)
  answering a villager-raised link idea (bond-initiation
  acceptLinkRaise -> proposeLink). Restraint therefore lives
  in the picker via a seen stamp, the __pendingRaise pattern.
- AB: both flags.

Feasibility: both variants are policy-side in competent.js,
non-overlapping functions (tradePeerEligible vs
holdConversation/pickTalkChoice + courtWarm caps); no src/js
change, no new player-facing voice (decline line is existing
engine voice; no [needs-eyes]).

## Primary bars (per variant, frozen)

- A (one bond per seed expected alone): seeds maxBonds>=1
  pilot >=5/8 AND >=control+2, AND bondsFormed >=control+2.
  Pooled (n=16, if extended): seedsBond1 >=10/16 AND
  >=control+4 AND bondsFormed >=control+4.
- B and AB (pool lever): seeds maxSeasoned>=2 pilot >=3/8
  AND >=control+3 (charterready sketch verbatim). Pooled:
  >=5/16 AND >=control+4.
Secondary (reported, not judged): maxBonds>=3 seeds,
charterReadyDays, bondsFormed, seasoned bond-days, proposals,
early/askAtWarm proposals, restraint declines, courtWarm
arrived/attempts/fires, gift kcal.
Pilot extension per variant: GATE + SENSE + GUARDRAILS +
that variant's pilot primary all pass. A variant failing any
term is killed-at-pilot; its extension seeds stay unspent.
Pooled GO per variant: GATE+SENSE+GUARDRAILS+pooled primary.

## Guardrails (each variant vs control, pilot and pooled)

national/wins/sat/full/wave5 >= control-1; lost <= control+1;
median gameDays >= control-5; people deaths <=
max(ceil(control*1.10), control+5). Wall reported every leg:
national/table sat/full/wins/wave4/wave5/median/lost/people.

## GATE

Flags exact per leg; instrumentErrors 0; residual 0;
off-identity exact: ASKATWARM/LEADRESTRAINT absent vs =0
deep-identical on a seed (proof script, full run compare);
proposals only known+opinion>=10 (log opinion + askAtWarm
implies courted); restraint log entries all known=true,
bonds<3, (leadLinks>=2 or courted or warm); caps per leg
(arrived <=6 control/A, <=12 B/AB; attempts <=12 / <=24;
gift <=800/trip, total <=2400 control/A, <=4800 B/AB).

## SENSE

Quote bond/restraint-decline/ask lines verbatim from corpus;
truthful, no template claiming unperceived knowledge;
decline voice names only the raised fire the scholar knows;
courtship targets known+unlinked+opinion<10, spacing >=2d,
trustAtStudy>=10 when studied (opinionrejudge audit kept).

## Panel + telemetry

Balanced panel §15: best variant (by primary margin, AB
preferred on tie as the combined lever) vs control on judged
seeds, compare attached; panel is instrument, bars judge.
Telemetry-check vs scale-wall baseline; refusal/LOUD quoted
verbatim; baseline not rolled.

## Proof

scripts/test-askwarm-b.js: ask below opinion 10 must not
fire; ask-at-warm fires courted+known+opinion>=10 at
leadLinks<2 and not for non-courted; restraint declines
known courted/warm/cap cases, never unknown, never at
bonds>=3, off identity; caps 6/12 vs 12/24; absent vs =0
deep identity on a full seed run. Analyzer
scripts/analyze-askwarm-b.js --selftest with broken controls
(opinion<10 proposal, restraint on unknown fire, cap breach,
guardrail breach, off-vs-off NO-GO).
