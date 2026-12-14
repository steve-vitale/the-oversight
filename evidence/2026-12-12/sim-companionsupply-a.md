# Companion supply for the evaluated ask — EVIDENCE (arm sim-companionsupply-a)

Run fleshout-20261212T0815Z Loop A, axis scale-onramp.
Base 91f5c9098, prereg bc9a0db82 frozen before corpus,
instruments 8d2291c3a, analyzer repair 1244d4cff (below).
Band 221101-221116 (assigned 219101-116 rejected on
verification: 219101-108 used by journey r353; sibling
arm claims 220101-116). Paired HOLDERBYPASS=1 both legs,
DEEDPARTY 0 vs 1, FIRSTCONTACT substrate exactly as
holderbypass prereg (W5SEEK=1 MEETSUPPLY=1 SIGNSCHOLAR=1
SIGNLAUNCH=0 HOLDERSUCC=0 RANGERSTAMP=0 FIRSTCONTACT=1,
INITSTAMP default ON), 120d death-aware, competent.
Pilot 8 both legs GO, pilotKill false, extended pooled
16 both legs (32/32, errors 0; armed 221108 re-run after
runtime restart killed it mid-seed, driver refuse-
overwrite kept the other 15). No src/js change. Proof
scripts/test-sim-companionsupply-a.js 13/13 pre-corpus,
15/15 post-repair+post-corpus. Summaries companionsupply-
{pilot,pooled}-summary.json; perseed-companionsupply-a/
(32 files). §15 panel attached (companionsupply-panel-
{before,after}.json.gz, compare md/json — see Panel).
Telemetry vs scale-wall baseline attempted — REFUSED
recorder-corpus exit 2 (known); baseline NOT rolled.
Heartbeat registry lock jam once (>120s, known); index
clobber after safe-commits, repaired per AGENTS.md.

## Verdict vs frozen bars (§14 binding, pooled 16): GO

GATE pass: errors 0, residual 0 both legs, equal n.
MECHANISM pass: deedpartyLaunches 13 armed / 0 control,
all 13 widened picks; holderBypassTicks 173 -> 141
(both legs evaluated ask live). PRIMARY pass: companion-
block days 6 -> 2, noCompanion stat 8 -> 3, deed-met-at-
sit 7 = 7, full-ever 2 = 2. Faced capped-2 16 = 16
(reported, not primary), faced pooled 25 -> 27, deed-
met-ever 8 = 8. GUARDRAILS pass (wins 14 = 14, national
14 = 14, wave5-unlocked 10 = 10, lost 2 = 2, median
93 = 93, starvation 0 = 0, no-fit 1 = 1). DEATHS pass
both definitions, village margin thin (82.25 -> 83.0/run
vs +1.0 bar; total 1316 -> 1328, +0.91% vs +3% bar;
person 80 -> 77). VOICE pass (sweep voices 11 = sweeps
11 control, 6 = 6 armed; stamp lines 15 = initStamps 15
both legs; ask lines 11 = deedpartyVoices 11 armed,
0 = 0 control; sense-read below). Pilot read (8): GO
shape already (companion 3 -> 1, deed 4 = 4, full
0 -> 2, launches 7) — extension honestly flattened full
to 2 = 2 (221111/221112 full -> lesser armed offset
221105/221106 lesser -> full). GO earns the pairing a
confirm/default decision by coordinator; no default
flipped in this arm (both flags stay opt-in).

## Instrument repair disclosure (after pilot, bars unchanged)

First pilot analysis read INVALID/voice-fail on two
analyzer defects of mine, neither touching primary
terms: (1) ASK_RE matched stamp/sweep/table lines saying
"seen by one" (control askLines 9 vs voices 0) — narrowed
to the three deedparty templates. (2) 221101 control d74
had no census row (daily census skipped a no-policy-call
day) and classified residual despite gate-ledger evidence
(fresh sign, fit holder in bonds, ticked, blocks 0) —
classifier now classifies missing-census days from gate/
bonds evidence, residual only with no evidence at all;
d74 lands fresh-sign. Proof gained both fixtures (15/15).
Bars, seeds, legs untouched; repair committed 1244d4cff
before extension seeds ran.

## Bucket census (pooled 16, control -> armed)

Classified 207 -> 219 seed-days (armed windows longer:
deed met earlier, sit later on 221111). Pre-deed 116 ->
88: fresh-sign 48 -> 38, gate-never-asked 34 -> 32,
sweep-blocked 22 -> 11, sweep-fired 11 -> 6, no-fit
1 = 1, deed-met (entering) 91 -> 131, residual 0 = 0.
Blocked subs: companion 6 -> 2, cooldown 6 -> 0, stage
4 -> 0, stamped-mid-tick 6 = 6, no-try-stamp 0 -> 3.
Never-asked subs: profile 8 -> 12, away-absent 11 -> 7,
engaged 7 -> 6, on-expedition 6 = 6. Reading: widened
asks pre-empt sweep days (sweeps 11 -> 6, cooldown/stage
blocks vanish because the pair is already walking), and
deed-met days absorb the window. Profile never-asked
rising is composition (more pre-deed days classified on
seeds where deedparty perturbed timing), not ask loss —
bypass ticks fell because holders walk instead of
re-asking.

Per-seed movers (10/16 legs identical in outcome):
221106 deed d80 -> d57, lesser -> full, companion
blocks 2 -> 0, faced 2 -> 6; 221105 lesser -> full
(deed d92 both); 221101 sit d94 -> d90, faced 4 -> 3,
person deaths 5 -> 2; 221111 full -> lesser, sit
d91 -> d105, deaths 81 -> 90, companion 3 -> 1 (supply
worked, calendar paid); 221112 full -> lesser despite
deed d73 -> d67 (seat tier lost elsewhere); 221107
launched once, faced 0 = 0, sat lesser. Never unlocked
wave 5: 221102/108/109/113/114 (sat lesser national)
+ 221110 lost d33 both legs; 221103 lost both legs.

## Wall numbers (pooled 16, judged n; control -> armed)

national 14/16 = 14/16, sat/table 14/16 = 14/16,
full-ever 2/16 = 2/16, wins 14/16 = 14/16, wave5-
unlocked 10/16 = 10/16, faced capped-2 16 = 16, faced
pooled 25 -> 27, deed-met at sit 7/16 = 7/16, median
gameDays 93 = 93, lost 2 = 2, starvation 0 = 0, total
deaths 1316 -> 1328, village deaths 82.25 -> 83.0/run,
person 80 -> 77, sweeps 11 -> 6, blocks 12 -> 6,
deedparty launches 0 -> 13 (widened 13), initStamps
15 = 15. Organic read, plain: ordinary villages on this
band reach national and sit lesser; full seat gated
first by wave-5 unlock (6/16 never), then deed contact
(7/10 unlocked deed-met at sit). The pairing removes
the companion choke (blocks 6 -> 2) at a small deaths
price (+0.75/run, inside bar, panel regression_watch)
and does NOT move full-ever pooled — companion supply
was necessary, not sufficient. Both flags opt-in, so
players do not get this by default; no organic
convergence claimed.

## Sense-test

Ask voices truthful in who/walks: 11 lines name holder +
companion who then walk (221101 Catalina->Luis d72,
Alex->Fatima d73; 221106 Theo->Petra d54, Aria->Daniyar
d56; 221112 Sam->Ruth d59, Andrea->David d60). One
template inaccuracy: "The ledger wants a second Producer
faced" fires even at faced 0 (221101 d72) — the count
word is fixed text, not faced-aware; minor sense blank,
flagged below. Sweep voices truthful both legs (holder+
companion+direction, faced-none honest, no sign claimed
on blind sweep). Stamp lines 15 = 15 truthful. Villagers
read as people here: holders ask a named neighbor
straight out and the neighbor picks up their weapon —
the silent companion block of holderbypass (Ada x3) is
exactly what the widened ask replaces with speech+walk
on 6 seeds. Remaining silence: 2 companion-block days
armed still unvoiced.

## Panel (§15)

review_required screen (16 paired competent cases,
DEEDPARTY declared intervention flag): table win/entry/
sitting 0.875 = 0.875, national 0.875 = 0.875, community
loss 0.125 = 0.125, village deaths 82.25 -> 83/run
regression_watch (cross-checks analyzer exactly; inside
prereg +1.0 bar, interval -0.31..2.25), player deaths
2.19 -> 1.94/run, named-class access -0.0625
regression_watch, NPC class access +0.0245. Panel is the
instrument, prereg bars the judge (§15) — verdict above
stands; deaths price is the watch item for any flip.

## Village assessment

221106 is the pairing working: Aria stamped d47, Theo
asked Petra d54, Aria asked Daniyar d56, deed met d57
(vs d80 control after 4 sweeps and 2 companion blocks),
village sat FULL. 221111 is the caution: Marcus/Kevin
asks supplied companions three times, companion blocks
fell 3 -> 1, yet the village sat lesser 14 days later
than its full-seat control twin with 9 more deaths —
supply converted waiting into walking, and walking
perturbed everything downstream. Who thrived: person
deaths fell overall (80 -> 77) while total deaths rose
— the price is paid in animals/expedition exposure, not
named people. Blank filled: evaluated ask no longer
dies silently for want of a ranger companion. Blanks
documented: "second Producer" template at faced 0;
2 residual silent companion blocks; deaths price near
bar.

## Successor lever (smallest first, named not landed)

1. Confirm/default decision for HOLDERBYPASS+DEEDPARTY
   pairing (coordinator): GO on frozen bars pooled, but
   full-ever flat and deaths +0.75/run — a default flip
   needs its own enablement arm (default-equivalence +
   deaths watch), not this GO alone.
2. Faced-aware ask template ("a Producer" vs "a second
   Producer") + voiced residual companion block —
   sense blanks, [needs-eyes], small.
3. Wave-5 unlock remains first gate (6/16 never) —
   next axis pressure there, not more companion supply.

## Metric review (§14)

Bars held and bit where they should: companion primary
moved 6 -> 2 with deed/full co-primaries flat — exactly
the holderbypass metric-review shape (faced capped 16 =
16 confirms faced was noise; pooled faced 25 -> 27 would
have flattered). Deaths village bar (+1.0) is the binding
constraint on any flip: +0.75 pooled, panel interval
crosses +2. Next prereg on this pairing should keep
deaths co-primary-tight and add sit-day (221111 +14d is
invisible to current bars except median). Convergence:
converging on companion supply (choke 6 -> 2, not zero);
NOT converged on full seat — choke order now wave-5
unlock > deed contact > companion (residual 2).

## Findings lines for coordinator

- [open] 2026-12-12 — win-plan — HOLDERBYPASS+DEEDPARTY
  pairing GO pooled 16 (sim-companionsupply-a, band
  221101-116): companion blocks 6->2, noCompanion 8->3,
  launches 13/13 widened, deed-met 7=7, full 2=2, faced
  capped 16=16, deaths +0.75/run +0.91% total (inside
  bars, panel regression_watch), wins/national/wave5/
  lost flat. Pilot full 0->2 flattened on extension
  (221111/112 full->lesser). No flip; enablement arm
  needed for default decision.
- [open] 2026-12-12 — win-plan — deedparty ask template
  says "a second Producer" at faced 0 (221101 d72);
  faced-aware wording + voiced residual companion block
  (2 days armed) are sense blanks. Analyzer repairs:
  ask-regex templates-only, missing-census day classifies
  from gate ledger (1244d4cff) — successor arms cloning
  holderbypass analyzer inherit both if cloned from this
  arm, not from holderbypass.
