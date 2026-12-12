# Ranger-preferring INITSTAMP ranking — EVIDENCE (arm sim-rangerstamp-a)

Run fleshout-20261212T0615Z Loop A, axis scale-onramp.
Base d6878cec0, prereg d9fe7e462 frozen before corpus,
build 838eb6b7b. Fresh band 211101-211116, paired
RANGERSTAMP 0 vs 1, FIRSTCONTACT substrate (W5SEEK=1
MEETSUPPLY=1 SIGNSCHOLAR=1 DEEDPARTY=0 SIGNLAUNCH=0
HOLDERSUCC=0, INITSTAMP default ON, FIRSTCONTACT=1
both legs), 120d death-aware. Pilot 8 both legs
(16/16, errors 0); pooled 16 NOT run — pilot kill per
frozen rule (below). Proof
scripts/test-sim-rangerstamp-a.js 10/10 pre+post corpus.
Summary rangerstamp-pilot-summary.json;
perseed-rangerstamp-a/ (16 files). §15 panel attached
(rangerstamp-panel-{before,after}.json.gz, compare
md/json: review_required screen, every paired delta 0,
village deaths 82.25 = 82.25/run cross-checks analyzer).
Telemetry vs scale-wall baseline attempted — REFUSED
recorder-corpus exit 2 (known); baseline NOT rolled.
Heartbeat registry lock jam (known), noted.

## Verdict vs frozen bars (§14 binding, pilot 8): INVALID gate, killed-at-pilot; ranking insufficient

GATE fail: classifier residual 1 in EACH leg (seed
211101 day 86 missing daily census, identical both
legs — instrument artifact, not a leg difference).
Frozen pilot-kill includes gate fail, so judged at
pilot, no extension. PRIMARY fail on substance too:
gate-never-asked 44 -> 44 (bar <=26.4), faced 16 = 16,
deed-met-at-sit 4 = 4, deed-met-ever 4 = 4.
MECHANISM nominal pass (stamps 7, ranger holder share
0.700 = 0.700) but vacuous — see below. GUARDRAILS
pass (all identical). DEATHS pass both definitions
(village 82.25 = 82.25/run; total 658 = 658; person
58 = 58). VOICE pass (stamp lines 7 = stamps 7 both
legs; armed fallback lines truthful). RANGERSTAMP
stays OPT-IN, no flip. Kill class: incidence /
mechanism reach — ranking never got a ranger to rank.

## Why ranking alone cannot fix this (the finding)

Legs are byte-identical in outcome on all 8 seeds;
only stamp voice text differs. Of 7 INITSTAMP stamps,
6 stamped a forager in BOTH legs and 1 (211108 d48
Rodrigo, wanderer) already ranked first under old
keys. At every forager stamp tick, no ranger candidate
passed the existing eligibility gates (at Haven, not
away/engaged/on-expedition, armed, fit): e.g. 211101
d73 Siobhan (forager) stamped while both explorers
were engaged/away and the wanderer was unarmed on
expedition; 211103 d77 Adrian (forager) was the only
holder ever, 14/14 window days never-asked/profile,
faced 1, deed unmet. Rangers are precisely the people
who are out ranging/engaged when the stamp tick fires;
the forager at the fire is who is stampable. Once
stamped, the fit forager blocks any later re-stamp, so
a ranger returning home never takes the errand over.
Ranking within the eligible set therefore cannot move
never-asked days; the binding term is eligibility
timing + holder lock-in, not sort order. This proves
ranking-only insufficient on this band (assignment's
condition for naming the bypass successor).

## Bucket census (pilot, both legs identical)

Classified 165 seed-days/leg: deed-met 58, fresh-sign
36, gate-never-asked 44, sweep-blocked 15, sweep-fired
11, no-fit-holder 0, residual 1. Pre-deed 107:
never-asked 44 (41%), fresh-sign 36 (34%), blocked 15,
fired 11. Never-asked subs: profile 16, on-expedition
8, engaged 7, indoor-objective 6, away-absent 5,
upstream 2. Profile-sub days concentrate in 211103
(14, sole forager holder) — the sweepgate shape,
unchanged by ranking. No-fit 0 both legs: holder
existence did not regress (fallback works as built).

## Wall numbers (pilot 8, judged n; control = armed)

national 7/8, sat/table 8/8, full-ever 0/8, wins 8/8,
wave5-unlocked 6/8 (never 211105/106), faced pooled
16, deed-met at sit 4/8, median gameDays 90, lost 0,
starvation 2, total deaths 658, village deaths
82.25/run, person deaths 58, sweeps 11, blocks 7,
initStamps 7. Organic read: ordinary villages sit and
win lesser; full seat gated first by wave-5 unlock
(2/8 never) and deed contact (4/6 unlocked deed-met),
with never-asked/profile the named contact leak on
211103. No organic movement from this lever — stated
plainly, shaped/paired identity is not convergence.

## Sense-test

Armed stamp voices truthful: 6 fallback lines claim
carrying the errand / walking out with a party ("I
don't range far alone, but I'll carry this until a
party walks" — 211101 Siobhan), never solo ranging;
1 ranger line keeps old text. Control lines retain
the untruthful-in-effect "I'm going out to meet one"
for foragers — the armed voice is the one real change
that fired. Sweep voices name holder+companion+
direction, truthful faced count. One analyzer artifact:
SWEEP_RE matches the fallback stamp line ("range far
alone") — sweepLines overcounts by 1 armed; stats
voices (11) are the truthful count. Flagged, not
re-scored.

## Village assessment

211103 is the cautionary village again: unlock d77,
Adrian the forager stamped the same day, nobody else
ever held the errand, the dawn ask never once ran
(14 profile days), faced 1, sat lesser d90. In-world
nobody could say why the errand stalled — Adrian
honestly said he'd carry it; the village never formed
the party his line waits for. 211104/107/108 show the
opposite: wanderer holders (mostly vbrain-stamped,
not INITSTAMP) sweep repeatedly (11 sweeps pilot) and
contact follows. Blank filled: voice honesty.
Blank documented: stamp eligibility timing + holder
lock-in defeats ranking.

## Successor lever (smallest first, named not landed)

1. Agency profile-gate bypass for the stamped w5seek
   holder (PROFILEGATE party_launch precedent in
   villager-agency.js): let a forager holder reach
   winPlanHavenTick so the dawn ask evaluates; every
   downstream gate still applies. This is now the
   proven-necessary shape, not ranking.
2. Holder upgrade/re-stamp: when a ranger becomes
   eligible and current holder is non-ranger with no
   launch yet, transfer the stamp (voiced handoff).
   More moving parts than (1); only if bypass voice/
   behavior reads wrong.
3. Delay INITSTAMP until a ranger is eligible —
   trades holder existence (INITSTAMP's pooled GO)
   for profile; likely regresses no-fit days.

## Metric review (§14)

Bars held and bit: gate residual (identical artifact
both legs) killed extension per frozen rule — the
cost is pooled truth unknown, traded for not spending
confirm seeds past a frozen kill; the identical-legs
substance (44 = 44, fallback 6/7) makes the mechanism
verdict robust to that trade. Mechanism bar (ranger
share >=) was too weak — it passed vacuously at
identity; a future arm should require share strictly
greater or stamped-profile delta > 0. Never-asked
denominator includes on-expedition/engaged days a
ranger holder would also produce; profile-sub (16)
is the sharper sub-metric for the bypass successor.
Convergence: NOT converged on ask-reachability;
ranking lever killed-at-pilot, bypass is the next
shape. Scale-onramp choke order unchanged: wave-5
unlock > ask-reachability (profile lock-in) > sign
conversion > companion.

## Findings lines for coordinator

- [open] 2026-12-12 — win-plan — RANGERSTAMP ranking
  killed-at-pilot (sim-rangerstamp-a, band 211101-108):
  legs identical, never-asked 44 = 44, faced 16 = 16;
  6/7 stamps fallback forager because no ranger passes
  eligibility at the stamp tick (rangers are out/
  engaged), then fit-holder lock-in blocks re-stamp.
  Ranking-only proven insufficient; successor is agency
  profile-gate bypass for stamped holder. Residual 1
  both legs (211101 d86 missing census) tripped frozen
  gate kill. Opt-in stays, no flip.
- [open] 2026-12-12 — win-plan — armed fallback stamp
  voice truthful in corpus (6 lines, carry/party shape);
  control forager voice still claims solo ranging.
  Analyzer SWEEP_RE false-matches fallback line.
