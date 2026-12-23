# ASKSWEEP+ASKGATE flip re-test, screen-first — PREREG (arm sim-askscreen-a, FROZEN)

Run fleshout-20261219T0015Z Loop A, axis scale-onramp.
Base 24099304a. Canon read: docs/CANON.md — no canon
doc covers dawn-ask launch gates / their default flip
by name (askflip prereg same finding; docs/ has no
win-plan/ask doc). docs/MEASUREMENT.md §§9-12,14-15
standing. Prior read fully: sim-askflip-a.md + prereg
(pilot NO-GO on supply: launches 4->5 vs +2, never
5->4 vs -2, people 37->39 pass, wall flat, addressable
pool ~1-2 seeds, gate-delay counter-conversion
275105), sim-askgate-a.md (pooled 16 GO: launches
6->16, never 11->6, people 91->96 vs bar 101, wall
flat), sim-launchsupply-a.md census (never-launch
10/16, binding-blocked 8, no-initiator dominant;
heard-none/pool-none are truthful perception blocks
the sweep cannot fix). This arm is askflip's named
successor: screen-first. Do NOT flip ungated, do NOT
flip on askgate band alone. ZERO src this arm either
way: GO earns a flip arm next (askflip precedent);
NO-GO leaves stack opt-in. Territory: own
scripts/*askscreen*, scripts/test-sim-askscreen-a.js,
evidence/2026-12-18/sim-askscreen-a* + corpora/panel.
NEVER table.js (sibling sim-capflip-a flipping CAP
defaults): CAPSPEND=0, CAPRESERVE=0, CAPDAMP=0 pinned
explicitly in BOTH legs (and panel) to isolate —
=0 is off under both current opt-in (=1) and flipped
(!=='0') semantics. No competent.js/conversation.js/
opinion/charter files (Loop B sim-askwarm-b live).

## Screen (frozen, before any sim)

Pool 276101-276148 (48 seeds). Freshness: whole-token
git grep -lwE '2761(0[1-9]|[1-4][0-9])' over scripts/
docs/ src/ evidence/**/*.md = no hits; filenames no
hits. Live lever-claims rechecked: 0015Z this run,
Loop B 2330Z, stale others — none names a band.
265-275k avoided per assignment. (Deep perseed-json
numeric value collisions not searched — value
collisions are not seed use, capdampscreen precedent;
disclosed.)
Control-only screen: shipped-defaults substrate cloned
verbatim from askflip driver (same env pins) +
CAPRESERVE=0/CAPDAMP=0 added, ASKSWEEP=0 + ASKGATE=0
explicit, LAUNCHCENSUS=1, competent, 150d death-aware
win-truncated horizon (askgate/askflip median sit
90-93; never fixed 200).

SELECTION RULE (frozen, seed order, no ranking):
selected iff ALL of, in control screen corpus:
(a) never-launch: vetaskLaunches == 0;
(b) binding with gate-would-open stretch: max
    consecutive binding dawns >= 8, where binding
    dawn = daily gate census defer5.deferred AND
    rd5.short includes 'veterans' (askflip classify
    verbatim). Rationale: ASKGATE opens after
    veterans bind continuously >= 7 days AND
    (vets==1 OR never launched); (a) makes the second
    clause true, so an 8-dawn consecutive binding
    stretch guarantees the gate would open inside it;
(c) heard-or-pool present: >= 1 binding dawn whose
    deepest census code is NOT heard-none and NOT
    pool-none (launchsupply: those two are truthful
    perception blocks; a village blocked only there
    has no addressable supply for the sweep).
Pricing: this rule applied to prior control corpora
selects 8/16 askgate (270102/104/106/107/109/112/114/
115) and 2/8 askflip (275103/106) = 10/24 (~42%).
48 screen seeds expect ~20 selected; P(selected<8)
small, P(selected>=16) good but not certain.
SCREEN GATE: selected < 8 = screen-gate NO-GO, no
paired spend, verdict = incidence selected/48 +
pool size needed at observed rate. No silent pool
extension. Selected >= 8: paired pilot = first 8
selected (seed order). Screen control files ARE the
paired control leg (identical leg/env; no rerun).

## Paired pilot + extension (frozen)

Treatment on selected seeds: ASKSWEEP=1 + ASKGATE=1
+ LAUNCHCENSUS=1, substrate otherwise identical
incl CAP pins =0. Identity: equiv (LAUNCHCENSUS=0)
and gatealone (ASKGATE=1, ASKSWEEP=0) on first 2
selected seeds, whole-file identical to screen
control modulo leg/flags/anchor (+census equiv).
EXTENSION: pilot GO on ALL bars AND selected >= 16
-> treatment on next 8 selected, pooled 16 judged
on pooled bars; final verdict pooled. Pilot GO with
selected 8-15 = GO at 8. Pilot NO-GO = killed-at-
pilot, extension unspent, no re-scoring (§14).

## Bars (frozen, §14 binding; pilot 8 / pooled 16)

Note by construction control launches = 0 and
never-launch = 8 (pilot) / 16 (pooled): bars below
are conversion counts on screened addressable
villages. Justification: askgate unscreened pooled
converted launches +10/16, never -5/16, with 8/16
addressable by this rule and 5 of those 8 converting;
askflip unscreened pilot +1/-1 with 2/8 addressable,
1 converting. On 8 screened-addressable villages,
+3/-3 asks for >= 3 conversions — below askgate's
5/8 screened conversion rate, far above askflip's
unscreened +1. Pooled +5/-5 = askgate's screened
conversion count repeated on 16.
GO iff ALL:
- gate: errors 0, flags exact (incl CAP pins),
  identity exact (equiv + gatealone, 2 seeds);
- launches >= control + 3 pilot / + 5 pooled;
- never-launch <= control - 3 pilot / - 5 pooled;
- people deaths <= ceil(control x 1.10) (PRIMARY,
  askflip bar verbatim); report people-per-launch-
  gained (n/a if dLaunches <= 0);
- wins/national/sat/fullEver/wave5 each >=
  control - 1;
- lost <= control + 1;
- median gameDays >= control - 5;
- heavy-contact-lost verbatim: NO seed where
  treatment village lost AND control same seed not
  lost AND treatment contacts >= 4.
Gate-delay subtraction tracked per-seed: launches
lost vs control named seed-by-seed (structurally
none possible on selected seeds since control
launches = 0; gate open/blocked days + binding
stretch reported so delay-without-conversion is
visible), plus conversions/counter-conversions
named. Report-only: asks, contacts, directed/blind,
sweep tries/launches, gate open/blocked days,
heard-none dawns + share, starvation, causes.
§15 panel: balance-panel competent on paired seeds
(pilot 8; pooled 16 if extended), ASKSWEEP+ASKGATE
declared intervention flags, LAUNCHCENSUS=0 both
panels, substrate env both legs incl CAP pins,
screened selection disclosed, attach compare
.md/.json + panel.json.gz pair. Panel instrument,
bars judge. Telemetry vs scale-wall baseline
attempted verbatim on treatment perseed glob;
recorder refusal recorded, baseline NOT rolled.

## Reporting

Screen incidence/selection + screen-pool organic
wall (labeled organic) vs paired screened wall
(labeled screened, NOT organic rates): national/
sat(full+lesser)/wins/wave4/wave5/median/lost/
people+causes/starvation, launches/never/contacts/
asks, gate open/blocked, sense-read of ask voices
(truthful veteran count/sign/trick), village
assessment, reachability verdict, metric review
§14, convergence state, findings lines for
coordinator (tracker/sim-findings NOT edited).
