# Sweep-gate census — EVIDENCE (arm sim-sweepgate-a)

Run fleshout-20261212T0515Z Loop A, axis scale-onramp.
Base d0636fe03, prereg bfd3f8f05 + addendum/instruments
07e670266 frozen before corpus. Instrument-only, no src
change. Fresh band 207101-207116, single leg
FIRSTCONTACT=1, firstcontact substrate (W5SEEK=1
MEETSUPPLY=1 SIGNSCHOLAR=1 DEEDPARTY=0 SIGNLAUNCH=0
HOLDERSUCC=0, INITSTAMP default ON), 120d death-aware.
Pilot 8 residual 0 / errors 0 — extended pooled 16 per
prereg. Proof scripts/test-sim-sweepgate-a.js 20/20 pre-
and post-corpus. Summaries sweepgate-{pilot-,}summary
.json; perseed-sweepgate-a/ (16 files). Panel N/A
single-leg census. Telemetry vs scale-wall baseline
attempted — REFUSED recorder-corpus exit 2 (known);
baseline NOT rolled. Index clobber after both
safe-commits, repaired per AGENTS.md, tree clean.

## Verdict vs frozen bar: GO (instrument validity)

366 classified seed-days (unlock -> sit/end, 12 unlocked
seeds), residual 0, errors 0, other-named 8 days (2% —
no unnamed bucket dominates). Both residual shapes from
sim-firstcontact-a are now priced and named.

## Bucket census (pooled; pre-deed = 153 days)

deed-met 213 (entering-day; transition day classifies
by gate), fresh-sign 82, gate-never-asked 50,
sweep-blocked 13, sweep-fired 6, no-fit-holder 2,
residual 0. Pre-deed split: fresh-sign 82/153 (54%),
never-asked 50 (33%), blocked 13 (8%), fired 6 (4%),
no-fit 2 (1%).
Never-asked subs: engaged 15, profile 15, away-absent
10, indoor-objective 6, other-named:upstream 3,
on-expedition 1. Blocked subs: companion 7, cooldown
2, food 1, other-named:stamped-mid-tick 3. No-fit subs:
other-named:eligible-but-not-stamped 2 (both deed-met
transition days — holder stood down at faced 2,
INITSTAMP correctly refuses; bucket artifact, not a
gap). Stage / wound / holder-busy blocks: 0.

## The two residual shapes, priced

203105 shape (gate never opens, zero blocks) is
gate-never-asked, and it is common: 50 days, and on
28/50 every fit holder that day was a non-ranger
profile. INITSTAMP stamps foragers (9 of 28 holders
ever were forager-profile; wanderer 16, explorer 3),
but agencyTick's profile gate (villager-agency.js)
never calls winPlanHavenTick for a forager, so the
dawn ask is never evaluated — zero blocks, zero
sweeps, exactly 203105. 207110: unlock d88, Kateryna
(forager) stamped d87, 19/19 window days never-asked
(profile/engaged), faced 0, sat lesser d106. 207111:
Nina (forager) stamped d85, 7/7 never-asked, faced 0.
207115: Carlos (wanderer) 5/5 never-asked
(indoor-objective 3) — indoor errands also starve the
ask. Engaged (15) is favor-holding/waiting isEngaged
wraps at census; on most such days the holder was also
non-ranger or indoor, so profile/indoor is the root,
engagement the label. Stamp voice ("I'm going out to
meet one") is untruthful in effect for forager holders
— they never walk. Sense-test flag.
203102 shape (zero fit-holder days) did NOT recur:
0/12 unlocked seeds zero-fit, no-fit days 2/366, both
transition artifacts above. INITSTAMP (14 stamps)
owns fit-holder existence on this band; the binding
term moved downstream to ask-reachability.

## What binds, in order

1. Ask-reachability (never-asked 50 pre-deed days):
   holder profile / indoor objective / engagement keep
   winPlanHavenTick from ever running. Three seeds
   (207110/111/115) faced 0 with a fit holder the whole
   window; unlock was late (d85-88) so the window was
   short, but every day was lost upstream of the gate.
2. Fresh-sign conversion (82 days, directed launches
   only 7 pooled, sign-ground picks 18): a fresh sign
   withholds the sweep (by design) but the directed
   path rarely launches. 207112: unlock d50, fresh-sign
   36d, sweeps 2, faced 1 in 48 pre-deed days, sat
   lesser — the long tail is sign-present/no-contact,
   not blind ranging.
3. Companion (7/13 blocked days; blocks 16, noCompanion
   15): when the ask is reached and no sign, the
   non-widened companion pool is the binding post-try
   term (207106 companion x3, 207116 x2). Cooldown 2,
   food 1 — minor. Stage/wound/busy never bound.
Sweeps fired 6 on 5 seeds, voices 6 = sweeps, all
truthful (holder + companion + direction, faced count
honest, no sign claimed).

## Wall numbers (pooled 16, single leg)

national 15/16, sat 14, full-ever 4/16, wins 14/16,
wave5-unlocked 12/16 (never: 207101/103/105/107),
faced pooled 27, deed-met ever/at-sit 8/8, median
gameDays 95, lost 2, starvation 5, deaths 1262,
sweeps 6, blocks 16, initStamps 14. Organic read:
ordinary villages sit and win; full seat gated first
by wave-5 unlock (4/16 never), then by ask-reachability
+ sign conversion on unlocked seeds (4/12 unlocked
never deed-met: 207110/111/112/115).

## Per-seed window (unlock -> deed/sit)

207102 u62 deed64 faced4; 207104 u56 deed62 f4 full;
207106 u63 deed80 f2 full (companion-blocked 3);
207108 u47 deed56 f3; 207109 u69 deed76 f3;
207110 u88 deed- f0 (never-asked 19); 207111 u85
deed- f0 (never-asked 7); 207112 u50 deed- f1
(fresh-sign 36); 207113 u75 deed81 f3; 207114 u63
deed71 f4 full; 207115 u86 deed- f0 (never-asked 5);
207116 u57 deed68 f3 full. Never-unlock 207101/103/
105/107 (207101/107 village-lost).

## Village assessment

207110 is the cautionary village: national, wave 5
released d88, a fit holder stamped and willing on
paper — and the errand never once reached the dawn
ask because Kateryna forages. The village sat lesser
without ever facing a Producer; nobody in-world could
say why. 207112 is the opposite: Farid/LaToya swept
twice, signs kept arriving (36 fresh days), contact
stayed at one kind — effort and information both
present, conversion absent. Blanks filled: both 0315Z
residuals named and priced. Blank documented:
fresh-sign days are not directed-path days (7 launches
/ 82 days) — SIGNLAUNCH was OFF on this substrate, so
this prices the baseline, not the lever.

## Successor lever (smallest first, named not landed)

1. Holder ask-reachability: INITSTAMP candidate ranking
   prefers wanderer/explorer profile (deterministic sort
   key ahead of armored), falling back to any profile
   only when no ranger candidate exists — plus, if a
   non-ranger must hold, agency profile-gate bypass for
   the w5seek holder (PROFILEGATE party_launch
   precedent). One-file (win-plan.js) ranking change is
   the smallest; measure never-asked days + faced.
2. Companion pool widening for the sweep (DEEDPARTY
   widened candidates already exist; FIRSTCONTACT
   filters them out) — only if (1) leaves companion
   binding.
3. Fresh-sign conversion is SIGNLAUNCH territory
   (already built, opt-in, prior NO-GO on deed-met
   seeds) — re-price on never-asked-fixed substrate
   before inventing anything.

## Metric review (§14)

Bars held. (1) deed-met entering-day inflates deed-met
share (213/366) — pre-deed split is the honest
denominator and is reported alongside. (2) Fresh-sign
bucket priority over never-asked understates
never-asked where a sign existed but holder never
ticked (tag recorded; directed launches 7 shows the
sign mostly did not convert). (3) Engaged sub-label is
census-moment state; root-cause read (profile/indoor)
needed the candidate census — sub-bucket alone would
have misled. (4) stamped-mid-tick (3) is instrument
blindness at w5seekTick stamp ticks, named and small;
a pre-capture for non-w5seek plans would close it.
Convergence: converging — fit-holder existence is
solved on this band (INITSTAMP), sweep gate terms are
priced; choke order: wave-5 unlock (4/16) >
ask-reachability (50d) > sign conversion (82d, 7
launches) > companion (7 blocked days).

## Findings lines for coordinator

- [open] 2026-12-12 — win-plan — sweep-gate census GO
  (sim-sweepgate-a, 366d residual 0): never-asked 50
  pre-deed days is the 203105 shape — INITSTAMP stamps
  forager holders agencyTick never HavenTicks (28/50
  days all holders non-ranger; 207110/111 faced 0).
  Successor: ranger-preferring stamp ranking.
- [open] 2026-12-12 — win-plan — zero-fit-holder shape
  did not recur (0/12 seeds, 2 transition-artifact
  days); fresh-sign 82d vs 7 directed launches is the
  long tail (207112 faced 1/48d); companion binds
  7/13 blocked days.
