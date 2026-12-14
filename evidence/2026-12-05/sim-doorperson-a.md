# Door tie-break by scholar temperament (DOORPERSON) — EVIDENCE (arm sim-doorperson-a)

Run: fleshout-20261205T2115Z (Loop A), arm 2 of 2.
Axis: scale-onramp. Base master d9bc79218; prereg+build
4040ef5ac (rebased onto master 2c4b955f7 before
closeout, clean, proof re-green post-rebase
25/25 + 22/22 + 24/24, analyzer go=true;
corpus substrate as run, not re-run); proof 25/25 pre-corpus and post-corpus
(doorchoice 22/22, doortie 24/24 each time; inherited
proofs unchanged, not stale). Fresh band 159101-159116
paired x 120d death-aware win-truncated, control
(DOORCHOICE=1 DOORTIE=1, last judged signal) / armed
(DOORCHOICE=1 DOORPERSON=1, tied-max temperament
tie-break), both pinned COMPETENT_TALK=1 PARTYSTART=1
TIERSTRIKE=1 COUNTER_ANSWER=1 COURT_ANSWER=1
COURT_SHAPE=host; SITVERB/CORPSEGEAR/GRANTVOICE/
BROADCASTGRANT/PRIZEORDER unset default ON (asserted);
WAITFULL/CAPFIRST/RETEND/RETEND2/FLEESTAY/RAISER_SEAT/
ANSWERMAIL_DRIVE unset OFF (asserted). Policy-side
only, no src/js change, no win price/deed gate/bar
touched, standing computation untouched. Tree reused
(sim-capfirst-a, branch sim-doorperson-a); heartbeat
timed out at 60s mid-arm under registry/load, noted.
Pilot extension rule MET — confirm 159109-159116 run,
judged on full 16.

## Verdict vs prereg (metric binding §14 — miss = NO-GO)
- **PILOT GATE: EXTEND.** Errors 0 both legs, armed
  sat 7/8 (159102 village lost d79 both legs, never
  sat), tie-break evaluated 7/7 sittings, tied-max pool
  5/7, distinct armed doors 3 (beloved 3, feared 3,
  witness 1), max door count 3/7, wins 7=7.
- **GATE: PASS.** Control sat 15/16 (bar >=8/16), 0
  instrument errors both legs, corpus 32/32.
- **MECHANISM: PASS.** Armed picks recorded 15/15 and
  tie-break evaluated 15/15 (bar >=12/16), tied-max
  pool present 13/15 sittings = 86.7% (bar >=50%),
  standings parsed for every offered door 15/15
  (parseRate 1.0, bar >=90%), parseFail 0, downgrade
  offers 0, temperament recorded 15/15, fallback 0,
  chosen door in tied-max pool 15/15 (100%), chosen
  standing = max printed standing 15/15 (100%). The
  two non-tied sittings (159105 feared 97 strictly
  highest, 159108 feared 100 > witness 97 > beloved
  95) were left alone by temperament, as frozen.
- **PRIMARY: PASS — GO, at the exact bar.** Distinct
  armed doors **3** (bar >=3): beloved 9, feared 4,
  witness 2. Max single-door share **9/15 = 60.0%**
  (bar <=60% — beloved sits exactly ON the §13
  DEGENERATE line, not under it; one more beloved
  sitting would have failed). Sat 15=15, wins 15=15
  (bars >= control-1). Control (why-count) on the same
  band: beloved 13/15 = 86.7%, feared 2, distinct 2 —
  the per-scholar signal broke the global-ranking
  degeneracy the two prior arms measured (presentation
  order feared 16/16, why-count beloved 15/16), but
  only just: beloved-leaning temperaments (warm x3,
  fidgety x3, steady, mischievous, gentle) were 9 of
  15 scholars on this band.
- **GUARDRAILS: PASS (all pooled paired counts,
  absolute).** Starvation 1 -> 1 pooled (bar <=+2),
  per-seed armed <= control+1 on 16/16; vp (people)
  deaths 64 -> 64 pooled (+0, bar <=+10); villages
  lost 1 -> 1. Outcomes identical seed by seed except
  the door walked on 4 seeds (159106/159110 beloved->
  witness, 159107/159111 beloved->feared; same deaths,
  same days) — every door walked won, so the lever
  cost nothing and bought a different ending.
- **Panel §15:** review_required (16 paired competent,
  120d, DOORTIE+DOORPERSON declared intervention;
  compare attached doorperson-panel-compare.md). Every
  judged row delta exactly 0, no_material_signal
  (table win/entry/sitting 0.9375 flat, national
  0.625 flat, deaths flat); review_required rests only
  on not_observed/insufficient luck rows. Panel =
  instrument, bars = judge; zero delta corroborates
  outcome-identical legs except door walked.
- **Telemetry:** attempted vs scale-wall baseline —
  REFUSED (recorder-corpus, exit 2, known); baseline
  NOT rolled. No LOUD lines beyond the refusal.

## How the variety happened (per-sitting)
Tied-max pool 13/15: feared=beloved 100/100 on 11,
feared=beloved=witness 100/100/100 on 2 (159106,
159110 — both witness-leaning scholars, dry and
sardonic, and both walked witness, rank 0). Feared
picks in tied pool: restless mortician (159107, rank
2 — defiant/relay not tied) and withdrawn army medic
(159111, rank 5 — her first five affinities were not
in the tied pool; feared is simply above beloved in
her ranking). Beloved picks were rank 0-2 affinities
(warm/gentle/mischievous rank 0, steady rank 1,
fidgety rank 2 — indispensable/relay not tied).
Temperaments seated: warm 3, fidgety 3, steady,
prickly, dry, restless, earnest, sardonic, withdrawn,
mischievous, gentle 1 each (11 distinct of 16).
Offered doors 4-6/sitting; indispensable never
offered (full seat 0/16 — full-only door unreachable
on this substrate, waitfull's blank); defiant/relay/
assimilated offered but standings 37-80, never
tied-max. Distinct >=3 therefore rode entirely on
witness reaching cap AND a witness-leaning scholar —
both happened twice. The mechanism is honest but the
pool is thin: on a band where witness never ties or
no dry/sardonic/cautious scholar sits, distinct
collapses to 2 and beloved share is a coin-flip
around the 60% line (7 feared-lean / 9 beloved-lean
temperaments head-to-head).

## Wall numbers (16 paired, both legs)
Control: national-ever 10/16 (253 national-days),
regional 16/16, lesser-ever 16/16, full-ever 0/16,
sat 15/16 all lesser (sit d90-96), wins 15/16
(beloved 13, feared 2), wave4 16/16, wave5 8/16,
median gameDays 91, villages lost 1/16 (159102, d79,
table waiting, starvation 1), vp deaths 64 pooled,
starvation 1 pooled, all deaths 1,168.
Armed: identical wall (national 10/16, sat 15/16
lesser, wins 15/16, wave4 16/16, wave5 8/16, median
91, lost 1, vp 64, starvation 1, deaths 1,168)
except door distribution beloved 9 + feared 4 +
witness 2. No horizon truncation at 120d (latest sit
d96; 159102 lost d79 pre-table both legs).

## Sense-test
Chosen door matches scholar character on the clear
cases. Warm comic-shop owner Aroha Ngata (159101)
walks beloved: "◈ THE BELOVED — The audience is
chanting... Tonight, the cast is your village" ->
"Let the audience speak." Dry HVAC tech Andres Yang
(159106) and sardonic zookeeper Miriam Thomas
(159110) walk witness: "◈ THE WITNESS — You didn't
come to negotiate. You came with a list. Every bribe,
every buried plot, every 'rounding error' — including
theirs. The judges are about to be judged." -> "Read
the charges." A dry/sardonic scholar reading the list
aloud is exactly the fiction the affinity table
promised. Earnest arborist Fadila Bahja (159108) was
NOT given her affinity door — feared was strictly
highest (100 > 97 > 95) and temperament correctly did
not override; the feared walk still resolved through
mercy ("Show mercy... the feared one chose
gentleness"), which reads earnest-true. Weakest fit:
withdrawn army medic Layla Tang (159111) walks feared
at affinity rank 5 — nothing in "present but
elsewhere" asks for terror; she walked it only
because feared outranks beloved for her and her real
doors (relay/witness) weren't tied. Disclosed, not
hidden: rank-5 picks are the table's long tail, and
2 of 15 picks were rank >=4. Audit story vs door:
"protected outnumber the killed; food truth shared;
light road open" on the sampled sittings — beloved/
witness match that story; feared picks contradict it
in the same way control's feared picks did, now with
a named person as the reason. Flags: (1) per-door
beats template-identical across seeds (witness opener
verbatim x2, feared opener + mercy finale verbatim
x2) — same class as doorchoice/doortie flags; variety
of door does not yet mean variety of scene. (2) No
villager voice reacts to the door choice itself —
System/audit-legible, village-silent (same flag).
(3) The scholar's temperament is never voiced at the
door — the choice reads as the player's, which is
correct for a player character, but a villager
seat-taker (succession) would need the reason spoken.

## Village assessment
Who thrived: 15/16 villages sat lesser and won;
10/16 reached national, none full (deed/capstone legs
still bind — waitfull's blank, untouched here);
159102 died d79 with the table waiting, 14 vp deaths
incl. the band's only starvation, identical both
legs. Who the scholars were mattered for the first
time in door choice: 11 distinct temperaments sat,
and the door distribution finally tracks who sat
rather than which global ranking the policy coded.
The blank filled: a per-person tie-break exists,
is readable at sitting time (getPerson personality),
never overrides an earned strictly-highest door, and
produced 3 doors at exactly the 60% degeneracy line
where two global rankings produced 1-2 doors at
87-100%. The blank documented: the tied pool itself
is the ceiling — only feared/beloved/witness ever
reach cap on lesser seats, so 4 of 7 doors
(indispensable/defiant/relay/assimilated) remain
decoration under any tie-break until full seats or
uncapped standing exist.

## Recommendation
GO as an instrument; DOORPERSON stays opt-in default
OFF (no flip rule was frozen; flip is coordinator/
Steve call). If a default door policy is ever chosen
for the competent bot, this is the first measured
candidate that is not degenerate — but it passed at
exactly 60.0% on one band, so a flip decision should
price a second band or accept beloved-at-the-line as
the honest distribution. Do NOT stack DOORTIE under
it (precedence already person-over-count). Game-side
unblockers unchanged from doortie: uncapped standing
or a printed normalized second read (steve-call), and
full-seat conversion for the indispensable door.

## Findings for coordinator
- [open] 2026-12-05 — table/door-choice — DOORPERSON
  GO at exact bar (sim-doorperson-a): temperament
  tie-break inside tied-max pool, distinct 3
  (beloved 9/feared 4/witness 2), max share 9/15 =
  60.0% vs control why-count beloved 13/15; sat/wins
  15=15, guardrails zero-delta, panel zero-delta
  review_required. Opt-in OFF, no flip frozen; second
  band before any default call. Tied pool ceiling:
  only feared/beloved/witness reach cap on lesser
  seats; 4/7 doors decoration under any tie-break.
- [open] 2026-12-05 — table/voice — per-door beats
  template-identical across seeds (witness/feared
  openers + mercy finale verbatim); no villager voice
  reacts to door choice; scholar temperament unvoiced
  at door (succession seat-taker would need it spoken).
  (sim-doorperson-a)

## Metric review (§14)
Metrics held; pooled-count guardrails behaved (all
zero deltas). Notes: (1) max-share <=60% with 15
sittings means <=9 — the bar quantized to exactly the
observed count; on 16 sittings it would mean <=9
(56%) and this same distribution plus one beloved
would fail. Future door arms should state the count
form of the bar alongside the share. (2) The tightened
pilot rule (distinct >=2, max <=6/8) worked as
intended — pilot distinct was already 3. (3) §14b
pool sizing named the witness dependency before sims
and it was exactly the binding constraint (witness
tied 2/15, both converted). Convergence: converging —
door choice is no longer degenerate under a per-person
signal, but scale-onramp not converged until full
seats convert at rate (waitfull blank) and the
remaining four doors are reachable at cap.
