# Doorperson second-band confirm (DOORPERSON) — EVIDENCE (arm sim-doorperson2-a)

Run: fleshout-20261205T2215Z (Loop A), arm 1 of 2.
Axis: scale-onramp. Base master ad7c66bcd; prereg+
instrument ae876d830 (proof 25/25 + 22/22 + 24/24
pre-corpus; index clobber after safe-commit repaired
via ls-tree -r pipe, status/diff verified empty).
Fresh band 160101-160116 paired x 120d death-aware
win-truncated, control (DOORCHOICE=1 DOORTIE=1) /
armed (DOORCHOICE=1 DOORPERSON=1), both pinned
COMPETENT_TALK=1 PARTYSTART=1 TIERSTRIKE=1
COUNTER_ANSWER=1 COURT_ANSWER=1 COURT_SHAPE=host;
SITVERB/CORPSEGEAR/GRANTVOICE/BROADCASTGRANT/
PRIZEORDER unset default ON (asserted, re-verified
against current master — no substrate difference from
band 1); WAITFULL/CAPFIRST/RETEND/RETEND2/FLEESTAY/
RAISER_SEAT/ANSWERMAIL_DRIVE unset OFF (asserted).
Policy-side only, no src/js change, no win price/deed
gate/bar touched. Tree reused (sim-capfirst-a, branch
sim-doorperson2-a); heartbeat timed out at 30s mid-arm
under registry/load, noted. Pilot extension rule MET —
confirm 160109-160116 run, judged pooled on full 16.
Master moved mid-arm (flipproof-b merged, 68f41aebb):
diff ad7c66bcd..master touches only flipproof
evidence/scripts/tests — no competent.js/hierarchy.js/
table substrate — corpus stands as run, not re-run;
branch rebased onto master f99b9ee57 before closeout
(clean, 3 commits db5b24751/c6e33f835/e3dfecc50),
proof re-run post-rebase 25/25 + 22/22 + 24/24,
analyzer go=false unchanged; corpus substrate as run
(ad7c66bcd), not re-run — rebase base touched no
substrate files.

## Verdict vs prereg (metric binding §14 — miss = NO-GO)
- **PILOT GATE: EXTEND.** Errors 0 both legs, armed
  sat 8/8, tie-break evaluated 8/8, tied-max pool 7/8,
  distinct armed doors 2 (feared 5, beloved 3), max
  door count 5/8 (<=6), wins 8=8.
- **GATE: PASS.** Control sat 15/16 (bar >=8/16), 0
  instrument errors both legs, corpus 32/32.
- **MECHANISM: PASS.** Armed picks recorded 15/15 and
  tie-break evaluated 15/15 (bar >=12/16), tied-max
  pool present 14/15 sittings = 93.3% (bar >=50%),
  standings parsed 15/15 (parseRate 1.0, bar >=90%),
  parseFail 0, downgrade offers 0, temperament
  recorded 15/15, fallback 0, chosen door in tied-max
  pool 15/15 (100%), chosen standing = max printed
  standing 15/15 (100%). The one non-tied sitting
  (160107 feared 100 strictly highest) was left alone
  by temperament, as frozen.
- **PRIMARY: FAIL — NO-GO.** Distinct armed doors
  **2** (bar >=3): feared 10, beloved 5. Max
  single-door share **10/15 = 66.7%** (bar <=60%,
  count form <=9/15 — missed by one sitting). Sat
  15=15, wins 15=15 (bars >= control-1, pass).
  Control (why-count) on the same band: beloved
  13/15 = 86.7%, feared 1, indispensable 1, distinct
  3. The per-scholar signal again broke the
  why-count degeneracy (86.7% -> 66.7% max share) but
  crowned the opposite door on this band: feared-
  leaning temperaments (bold x4, restless x2, dry x2,
  stoic, prickly) were 10 of 15 scholars seated.
  Band 1 was beloved-leaning 9/15; band 2 feared-
  leaning 10/15. The distribution tracks who sat —
  which is the mechanism working — and who sat is a
  coin-flip around the 60% line per band.
- **GUARDRAILS: PASS (all pooled paired counts,
  absolute).** Starvation 2 -> 2 pooled (bar <=+2),
  per-seed armed <= control+1 on 16/16; vp (people)
  deaths 86 -> 86 pooled (+0, bar <=+10); villages
  lost 1 -> 1. Outcomes identical seed by seed except
  the door walked on 9 seeds (8x beloved->feared,
  160108 indispensable->feared; same deaths, same
  days) — every door walked won, zero cost, different
  ending.
- **Panel §15:** review_required (16 paired competent,
  120d, DOORTIE+DOORPERSON declared intervention;
  compare attached doorperson2-panel-compare.md).
  Every judged row delta exactly 0, no_material_signal
  (table win/entry/sitting 0.9375 flat, national
  0.6875 flat, community loss 0.0625 flat);
  review_required rests only on not_observed/
  insufficient luck rows. Panel = instrument, bars =
  judge; zero delta corroborates outcome-identical
  legs except door walked. First panel run completed
  into /tmp and was wiped by a VM restart (uptime 1m)
  before copy-out; panel re-run in full into the
  worktree, cases/ removed, only panel.json.gz +
  compare committed.
- **Telemetry:** attempted vs scale-wall baseline —
  REFUSED (recorder-corpus, exit 2, known); baseline
  NOT rolled. No LOUD lines beyond the refusal.

## Flip-rule verdict (frozen in prereg)
Clause (1) this-band primary: FAIL (distinct 2 < 3,
max 10/15 > 9/15). Clause (2) pooled-with-band-1:
PASS — pooled armed 30 sittings, beloved 14 / feared
14 / witness 2, distinct 3, max share 14/30 = 46.7%
(count bar <=18/30). Rule requires BOTH, so:
**do NOT recommend flipping DOORPERSON to default.**
Opt-in settled for now / steve-call. No default was
flipped in code (recommend-only arm, as frozen).
Honest read across both bands: pooled, the person
signal is the least degenerate door policy measured
(46.7% max over 30 sittings vs why-count ~87% and
presentation order 100% feared), but per-band it
swings to whichever temperament family the band seats
more of, and a default chosen on pooled evidence
would still produce single-door-dominant bands about
half the time. That is a Steve design call about what
"variety" should mean (per-run vs across runs), not a
measurement the bot can settle.

## Why distinct collapsed (pool + temperament, counts)
Witness reached tied-max in only 2/15 sittings
(160108 feared=indispensable=beloved=witness 100,
160113 feared=beloved=witness 97) and neither seated
scholar was witness-leaning (restless, bold — both
rank feared above witness). Indispensable reached
tied-max in 4/15 — full seats exist on this band
(4/16 sat full, vs 0/16 band 1) — but no steady/
fidgety scholar (indispensable rank 0) sat in those
villages; bold/restless/dry scholars walked feared
instead, and control's one indispensable pick
(160108, why-count) became feared armed. Defiant/
relay/assimilated offered every sitting, standings
37-65, never tied-max. Temperaments seated: bold 4,
cautious 2, dry 2, restless 2, gentle/stoic/prickly/
mischievous/warm 1 each (9 distinct of 16; no
steady/warm-heavy beloved bench as band 1, no
sardonic/earnest/withdrawn/anxious/fidgety at all).
Classification (§14a): SUBSTRATE/POOL — variety was
not reachable on this band's tied pools with these
scholars (third door tied 6/15 sittings counting
indispensable, converted 0/6 because no matching
temperament sat); not CONCEPT-DEAD (mechanism honest,
chosen-in-pool 15/15, pooled two-band distribution
balanced), not concept/price (sat/wins zero-delta).

## Wall numbers (16 paired, both legs)
Control: national-ever 11/16 (300 national-days),
regional 16/16, lesser-ever 16/16, full-ever 4/16,
sat 15/16 (11 lesser + 4 full, sit d90-113), wins
15/16 (beloved 13, feared 1, indispensable 1), wave4
16/16, wave5 9/16, median gameDays 91, villages lost
1/16 (160110, d75, table waiting, starvation 1 of
band's 2), vp deaths 86 pooled, starvation 2 pooled,
all deaths 1,312.
Armed: identical wall (national 11/16, sat 15/16
11 lesser + 4 full, wins 15/16, wave4 16/16, wave5
9/16, median 91, lost 1, vp 86, starvation 2, deaths
1,312) except door distribution feared 10 + beloved
5. No horizon truncation at 120d (latest sit d113;
160110 lost d75 pre-table both legs). Note vs band 1:
this band is stronger (national 11 vs 10, full 4 vs
0, wave5 9 vs 8) — full-seat conversion is happening
on current substrate without WAITFULL; the
indispensable door is now reachable at cap, it just
needs its person.

## Sense-test
Clear fits: gentle midwife Aurora Carrillo (160103)
and warm radio DJ Nadia Khoury (160115) walk beloved
rank 0 — "◈ THE BELOVED — The audience is chanting...
Tonight, the cast is your village" -> "Let the
audience speak." Bold lifeguard Ruby Callaghan
(160106, and again 160111 — same scholar generated on
two seeds) walks feared rank 0 — "◈ THE FEARED —
'Look what eating built.' The footage plays unasked"
-> "Show mercy... the feared one chose gentleness."
Weakest fits disclosed: cautious plumber David Kim
(160101) and cautious hotel housekeeper Diego Zhang
(160105) walk beloved at affinity rank 3 — their
real doors (witness/assimilated/indispensable) were
not tied (witness 46/73), so beloved is just the
least-bad tied door for a cautious person; dry
dentist Wilson Nascimento (160102) walks feared rank
2 with witness at 94, three points below the tie —
the list-reader denied the list by 3 standing points,
exactly the uncapped-standing blank from doortie.
Restless trail crew lead Leo Martin (160108) had
witness AND indispensable tied at 100 and still
walked feared rank 2 (defiant/relay untied) — honest
per ranking, but the one sitting where a third door
was truly on offer, temperament spent it on terror.
Flags: (1) per-door beats template-identical across
seeds (feared opener + mercy finale verbatim x3
sampled, beloved opener verbatim x3) — same class as
band 1; ten feared walks means ten identical feared
scenes. (2) No villager voice reacts to the door
choice; temperament unvoiced at the door (same flags).
(3) Same scholar (Ruby Callaghan, bold lifeguard)
generated on two seeds — character-gen collision
worth a glance, not this arm's blank.

## Village assessment
Who thrived: 15/16 villages sat and won, 4 at the
full seat; 11/16 national; 160110 died d75 with the
table waiting (17 vp deaths, 1 starvation), identical
both legs. Who the scholars were decided the ending
again — but this band seated fighters (bold/restless/
stoic/prickly/dry = 10/15) and the galaxy got ten
feared endings where band 1's carers gave nine
beloved. The blank priced: a second band does not
replicate band 1's GO; per-band door variety under a
per-person signal is temperament-draw variance, while
pooled across bands it is balanced (14/14/2). The
blank documented: third-door conversion needs pool
AND person to coincide (witness tied 2/15, converted
0; indispensable tied 4/15, converted 0 armed) — the
ceiling is coincidence rate, not the tie-break.

## Recommendation
NO-GO for default flip under the frozen rule;
DOORPERSON stays opt-in default OFF. Keep it as the
measured least-degenerate instrument (pooled 46.7%
max share). If Steve wants per-band variety rather
than across-run variety, the lever is not the
tie-break — it is the pool: uncapped/normalized
standing (steve-call, carried from doortie) so
witness/indispensable tie more often, or a voiced
second read. Do not stack DOORTIE under DOORPERSON.

## Findings for coordinator
- [open] 2026-12-05 — table/door-choice — DOORPERSON
  second band NO-GO (sim-doorperson2-a): distinct 2
  (feared 10/beloved 5), max 10/15 = 66.7% vs bar
  <=9/15; mechanism/guardrails pass, sat/wins 15=15
  zero-delta. Pooled two bands beloved 14/feared 14/
  witness 2 over 30, max 46.7% — flip rule required
  both clauses, clause 1 failed, no flip recommended,
  opt-in settled/steve-call. Per-band variety =
  temperament-draw variance; third-door conversion
  0/6 tied sittings (witness 2, indispensable 4).
- [open] 2026-12-05 — table/full-seat — full seats
  converting on current substrate without WAITFULL:
  4/16 sat full this band (band 1: 0/16), indispensable
  tied-max 4/15. (sim-doorperson2-a)
- [open] 2026-12-05 — table/voice — feared/beloved
  beats verbatim across seeds (x3 sampled each); no
  villager reaction to door choice; temperament
  unvoiced. Same scholar generated on 2 seeds (bold
  lifeguard). (sim-doorperson2-a)

## Metric review (§14)
Metrics held; count-form bar (<=9/15) made the miss
legible as exactly one sitting. Notes: (1) distinct
>=3 + max <=60% on 15 sittings is a joint bar that
temperament-draw variance fails ~half of bands even
when the pooled distribution is balanced — future
door arms should pre-register whether variety is
judged per-band or pooled, since the two verdicts
diverged here (per-band NO-GO, pooled pass) and only
the frozen flip rule prevented re-scoring. (2) Pilot
distinct 2/max 5 extended correctly; pilot alone
would also have missed max-share (5/8 = 62.5%).
(3) Full-seat presence changed the pool (indispensable
tied) without changing the verdict — pool sizing in
prereg should now count indispensable as a live third
door. Convergence: converging — door choice mechanism
honest and pooled-balanced, but per-band degeneracy
not converged; scale-onramp not converged until
third doors convert at rate.
