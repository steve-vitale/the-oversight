# ASKSWEEP+ASKGATE flip re-price — EVIDENCE (arm sim-askflip-a)

Run fleshout-20261218T2315Z Loop A, axis scale-onramp.
Base 892eb22dd, prereg b748122b8 (frozen),
instruments 7caca2129, pilot corpus 305fd70de
(hashes pre-rebase; branch rebased onto current
master and proof re-run before merge-ready, see
closeout). Band 275101-275116 whole-token free
(no hits md/js/json/filenames; live claims named
no band; 265-274 avoided). Shipped-defaults
control (ASKSWEEP=0/ASKGATE=0 explicit) vs
treatment (=1/=1, the flip candidate), competent,
150d death-aware. Proof scripts/test-sim-askflip-a.js
16/16. Identity: equiv (LAUNCHCENSUS=0) and
gatealone (ASKGATE=1, ASKSWEEP=0) whole-file exact
vs control on 275101-102 modulo leg/flags/anchor
(+census equiv). Telemetry vs scale-wall baseline
attempted verbatim on treatment perseed glob —
REFUSED recorder-corpus (anchorCommit rows),
exit 2, baseline NOT rolled. NO FLIP: pilot
NO-GO, extension unspent per frozen rule; zero
src change (win-plan.js untouched).

## Verdict vs frozen bars: PILOT NO-GO, killed-at-pilot

Pilot 8 (275101-108), control -> treatment:
- launches 4->5, bar +2 FAIL (asks 7->11,
  contacts 3->4, directed 4->5, blind 0=0);
- never-launch 5->4, bar -2 FAIL;
- people 37->39, PRIMARY bar <=ceil(37x1.10)=41
  pass; 2.0 people per launch gained (n=1 launch,
  noisy — the 275106 conversion, below);
- wins 8=8, national 7=7, sat 8=8 (full 2->1,
  lesser 6->7, within frozen slack 1; full delta
  verbatim -1), wave4 8=8, wave5 8->7 (slack 1),
  all pass;
- lost 0=0 pass; median 93=93 pass;
- heavy-contact-lost verbatim: none (max
  treatment contacts 3 on 275106, won) pass;
- gate/identity exact pass.
Extension to pooled 16 NOT spent (§14: pilot
miss is a miss; no re-scoring). Guardrails all
passed — the flip failed on mechanism supply on
this band, not on safety.

Per-seed: one real conversion, 275106 (never ->
2 launches, contacts 0->3, people 3->5, full ->
lesser: the trio blooded Diana but the village
sat lesser where control sat full). One
counter-conversion, 275105 (launches 2->1,
contacts 2->0, wave5 1->0, people 1=1: gate
blocked 37 days, sweep tried 38, launched once
via sweep, and the ordinary second launch never
happened — binding dawns stretched, heard-none
share rose). Other six seeds identical outcomes
(275101/103/108 sweep tried, ordinary ask did
the work or nobody launched; 275102/107 gate
barely opened, 0-1 open days; 275104 never
binding). Gate engagement: open 85 days, blocked
86, sweep tries 82, sweep-seat launches 3/5.
Blocked-dawn deepest: askgate-closed 56,
no-initiator 36, active-pair-other 20,
heard-none 18 (share 4.2%->11.6% of blocked),
pool-none 16. Binding dawns 142->160: treatment
villages stay binding longer when the gate
delays the ask without converting it (275105).

## Panel (§15, instrument not judge)

Competent pilot 8, LAUNCHCENSUS=0 both,
ASKSWEEP+ASKGATE declared (compare .md/.json +
panel.json.gz pair attached): review_required;
win/national/sitting flat (1/0.875/1), player
deaths/run 1.625->1.875 regression_watch,
village deaths/run +1.0 regression_watch,
named-class access 0.625->0.75. Panel agrees
wall flat, cost small and in deaths; prereg
bars judge NO-GO on supply.

## Sense test

Ask voices truthful to veteran count throughout:
275105 tracks Declan blooded (d53/58/60 "one of
two") then his death (d61 "nobody living has
blooded", d67-88 zero-vet shape); 275106 Diana
the only blooded fighter in every ask (d64/69/
76/81), directed voices name sign source/species/
age ("Diana saw The Influencer east of Haven, 13
days ago", "Consuelo slipped past The Loud Beast
east of Haven, 8 days ago") and claim trick only
as known ("This one's trick we know", d65/77).
No voice claimed unknown sign/trick. Robotic
tells unchanged: two ask templates per veteran
state, standing-shortfall voice repeats verbatim
across seeds, standdown self-reference third
person (275101 Jimena, 275106 Diana/James,
275108 Mia). Gate adds no voice.

## Village assessment

Ordinary unshaped villages win either way on
this band (8/8 both legs, national 7/8, sat 8/8)
— reachability verdict: wave4 8/8, wave5 8->7,
full 2->1, table/wins reachable without the
stack; the stack's blank (launch supply) barely
bound here because control villages mostly
blooded themselves or sat anyway (never-launch
5/8 control yet full on 2 of those). Who died:
~4.6-4.9 people/village, monster/wild/sickness
first both legs, starvation 1=1. Blank NOT
filled: flip unearned on this band — conversion
supply too thin (+1 launch) at +2 people and
full/wave5 each -1. Blank exposed: gate delay
can subtract the ordinary launch (275105:
blocked 37d, launches halved) — the wait prices
safety on askgate's band but can also just
postpone past the useful window.

## Metric review (§14)

Launches/never-launch bars did their job: they
separated askgate's band (launches +10 pooled,
never -5) from this band (+1/-1 pilot) — supply
is band-dependent, and a flip judged on one
band's conversion would ship on noise. People-
per-launch-gained at dLaunches=1 (2.0) is
meaningless alone; the PRIMARY cap held.
Full/wave5 slack 1 absorbed real -1 deltas on
both (275106 full, 275105 wave5) — askgate's
no-slack suggestion would also have NO-GO'd;
either way no flip. Heard-none share-of-blocked
(11.6%) again the honest read vs absolute dawns.
Convergence: converging (axis not converged —
full 1-2/8, national 7/8; stack stays opt-in,
launch supply still the binding blank on bands
where villages don't self-blood).

## Kill class + next blanks (findings for coordinator)

§14a: METRIC-BROKEN-adjacent / substrate-thin,
not CONCEPT-DEAD: mechanism fired (gate open
85d, sweep launches 3, one clean conversion),
guardrails all pass, but this band's addressable
pool (control never-launch villages that need
the sweep) was ~1 seed, so pilot bars +2/-2
could not clear. Concept not refuted — askgate
pooled GO stands — but flip remains unearned
until a band with real supply repeats it.
- Flip re-test successor: screen-first design
  (control-only screen for never-launch+binding
  seeds, then paired flip on selected) or pooled
  16 pilot-equivalent on a fresh band with bars
  scaled to screened pool; do NOT flip on
  askgate band alone, do NOT flip ungated.
- Gate-delay subtraction (275105): when gate
  blocks, ordinary ask also waits (veto restored)
  — price a shorter wait (7d->4d) or gate only
  the sweep seat, not the lesser-hunt veto lift,
  on a screened band.
- Full-seat conversion downstream of contacts
  (carried): contacts 3->4, full 2->1.
- Ask voice variety + standdown self-reference
  (repeat polish, carried).
