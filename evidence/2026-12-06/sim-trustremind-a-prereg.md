# Periodic trust-shortfall reminder — PREREG (arm sim-trustremind-a)

Run: fleshout-20261206T0215Z (Loop A), axis scale-onramp.
Base: master d99ce2c4f. Voice-only: NO mechanics, bar, price,
or gate change. Seasoning bar frozen (age>=30 AND trust>=40,
conquered age-only). Sibling sim-doorreact-a owns table.js
(untouched); Loop B owns policies/flip drivers (untouched).
File scope: src/js/hierarchy.js + own scripts/evidence/proof
+ ONTOLOGY/header rule lines.

## Question / blank (0115Z next blank 3; trustvoice residual)
Trustvoice (GO, evidence/2026-12-05/sim-trustvoice-a.md) made
the formation line truthful and voiced young once-above-40
crossings. Residual, in its own words: "no periodic shortfall
reminder exists — a cold bond named once at formation can
still sit silent for 100+ days if it never crosses from
above" (161112 Emberhold trust34 at age114; named at d134
and d142 only because new bonds formed). Links formed at
trust30 that decay never cross down from above, so the drift
watch is structurally silent for them (formed-at-30 decay
silence precedent — respected for young links, re-priced
here only past the season: once a bond is old enough to have
seasoned and hasn't, silence stops being patience and becomes
the funeral-at-the-bar failure drift voice was built against).
Does a cadence-capped periodic reminder for old trust-short
links cover the silent stretch truthfully, without spam and
with zero outcome delta?

## Canon / code read before prereg (verified in-tree)
- docs/CANON.md; docs/SCALE.md (seasoned = 30+ days AND
  trust 40+, links form at trust 30 "tending required", one
  rung per season, 1 season = 30 days). docs/ONTOLOGY.md
  polity_links_must_be_seasoned, seasons_are_said_aloud
  ("said once at formation, never ticked daily" — this arm
  amends that rule for the old-cold case only, monthly, and
  the ontology line is updated to say so), trust_drift_is_
  voiced, trust_window_voice_is_truthful. No canon doc covers
  a periodic shortfall reminder — stated, not invented;
  design follows the drift/formation voice rules (named
  fire, no meter numbers, tending verb, conquered skip).
- Trustvoice evidence + prereg read; driver/analyzer shape
  cloned. docs/MEASUREMENT.md §§9-12, 14-15.
- Code moments: hierarchyDaily() is the daily tick;
  _trustDriftWatch() runs inside it right before
  _checkNational (warning lands the day a link un-seasons).
  _courtWaitingVoice is the periodic-voice precedent in the
  same tick (first at 7d waited, then at most weekly).
  The reminder rides the same moment: immediately after
  _trustDriftWatch, before _checkNational, so a same-day
  drift crossing is already voiced and the reminder can
  defer to it (below), and the reminder still lands ahead
  of the realm's verdict that day. No weekly tick exists
  for voice; daily tick + per-link cadence stamp is the
  honest moment. Env pattern TRUSTVOICE/PRIZEORDER: default
  ON, =0 exact old, read at call time, browser = ON.

## Design (frozen)
- TRUSTREMIND default ON; TRUSTREMIND=0 = exact old
  transcript (no line, no state stamp, no link note, no
  ledger entry). Default ON stands only if GO bars pass;
  NO-GO or INSUFFICIENT-DATA flips it to opt-in
  (TRUSTREMIND=1) before the final commit, proof re-run.
- _trustRemindWatch() in hierarchyDaily after drift watch.
  Eligible link: active, Haven lead (primary===haven) or
  peer (a/b===haven) — the drift-watch population, same
  seasoning bar — NOT conquered (age-only bar), age>=30,
  trust<40, not mercy-active (mercyUntil>day holds its
  polity place by grace; reminding then would misname the
  binding term). Subordinate-Haven links excluded (BELONG
  trust-50 bar, different fiction, drift precedent). Young
  links (<30) never reminded: trustvoice's drift watch owns
  that window; no double-voicing.
- Cadence (exact): per-link stamp _trustRemindDay; fire
  only if never reminded or day-last>=30 (one season).
  At most ONE reminder per day across all links
  (deterministic order: longest since last reminder, then
  earliest formed, then other-id; the rest stay due and
  fire on following days, stamps untouched until fired).
  Same-day drift deferral: if the link's history holds a
  drift note dated today, stamp _trustRemindDay=today and
  stay silent (the crossing was just voiced; next reminder
  in 30d if still cold). First fire is the first daily tick
  the link is eligible (typically the day it completes its
  season still cold) — the season boundary is the moment.
- Copy: named fire, tending verb (tend/grain/visit/kept
  promise), waiting explicitly not the verb, no digits, no
  youth claim. Two lead + two peer variants, rotation by
  per-link reminder ordinal _trustRemindCount (30d cadence
  would repeat a day-parity variant verbatim forever;
  ordinal alternates). Every variant carries the marker
  phrase "trust that's short" for audit capture. _linkNote
  kind 'remind' + ledger 'trust-remind:<other>', drift
  pattern. No RNG consumed; identity bar tests that claim.

## Substrate / horizon / seeds (§§9-10, 14b pool sizing)
- 150d SITVERB=0 census substrate cloned from trustvoice:
  sitting/winning truncates exactly the late cold-bond
  pool this voice covers (retendflip lesson), disclosed;
  wall reported both legs, sat/wins 0 by pin.
- Pool sizing: trustvoice confirm had old drift warnings
  11/16 seeds, old-cold formation lines 4, and one bond
  cold from before age30 to age114 (~84 eligible days =
  ~3 reminders alone). Eligible old-cold link-days should
  clear the pilot pool bar below; if they do not, the
  frozen verdict is INSUFFICIENT-DATA, not seed-buying.
- Seeds: pilot 164101-164108, confirm extension
  164109-164116 (16 total, both legs identical). Freshness:
  whole-token grep of 164101-164116 across evidence
  sim-*-prereg.md + scripts + docs — zero hits (trustvoice
  161101-161116, doorvoice 162101-162116, sibling doorreact
  expected 163101+; this band distinct).
- Policy competent only. Env pins both legs, asserted in
  driver flags record: SITVERB=0, COMPETENT_TALK=1,
  PARTYSTART=1, TIERSTRIKE=1, COUNTER_ANSWER=1,
  COURT_ANSWER=1, COURT_SHAPE=host; TRUSTVOICE unset both
  legs (landed default ON is the substrate both legs share);
  RAISER_SEAT/ANSWERMAIL_DRIVE/RETEND/RETEND2/DOORCHOICE/
  DOORTIE/DOORPERSON/CAPFIRST unset. Control TRUSTREMIND=0;
  armed TRUSTREMIND unset (default ON — substrate assertion).

## Metrics / GO bars (frozen, §14 binding)
Driver captures every reminder line WITH link-state snapshot
at fire (other id+name, kind, primary/a/b, age, trust,
conquered, mercyUntil) + daily census (trustvoice pattern).
Definitions frozen:
- Eligible old-cold link-day: census day where link active,
  lead/peer, not conquered, age>=30, trust<40, mercy not
  active (mercyUntil null or <= census day).
- Episode: maximal run of consecutive census days (day
  increments of 1) eligible for the same link id.
- Covered day: eligible day d with a reminder for that link
  fired on day r, 0<=d-r<=29.
PRIMARY (confirm 16): pool present (armed eligible
link-days>=60 AND episodes>=4) AND armed coverage
(covered/eligible link-days) >=90% AND every episode of
length>=31 contains >=1 reminder AND control reminders==0.
ANTI-SPAM (confirm 16): per-link reminder gap >=30d always;
max reminders in any seed-day <=1; total armed reminders
<=64 (<=4/seed avg) AND <= episodes + ceil(eligibleDays/30)
+ 4 (pool-tied budget); per-seed reminders <=8.
TRUTHFULNESS: 100% of armed reminders name a fire whose
snapshot is eligible at fire (age>=30, trust<40, lead/peer,
not conquered, mercy inactive), line contains that name,
contains no digit, contains a tending verb (tend).
IDENTITY guardrail: per-seed outcomes identical both legs —
gameDays, won, villageLost, maxWave, deaths (count + cause
multiset), stageNationalBeat/answerNationalChoice counts,
national-ever, end rank/living — zero differing seeds. Say
bucket may differ only in reminder lines.
PILOT GATE (8 seeds both legs): instrument errors 0,
identity holds, truthfulness 100%, anti-spam holds on pilot,
pool present at pilot scale (eligible link-days>=30 AND
armed reminders>=2). All pass -> confirm extension
164109-164116. Identity/truthfulness/anti-spam breach ->
stop, fix or kill, no confirm spend. Pool below pilot bar
-> INSUFFICIENT-DATA, stop, no confirm, default flips to
opt-in (above). No fallback re-score exists for primary.
GO = primary + anti-spam + truthfulness + identity, all at
confirm. Any guardrail breach = NO-GO regardless of primary.

## Proof / panel / telemetry
- scripts/test-sim-trustremind-a.js: old-cold lead fires
  named/no-digits/tend; peer fires; young silent; warm
  silent; conquered silent; subordinate-Haven silent;
  mercy-active silent; cadence (no refire at +29, refire
  at +30, variant alternates); one-per-day cap with queue
  next day; same-day drift deferral; TRUSTREMIND=0 exact
  old (no line/stamp/note); default ON; identity fixture
  except say; broken control (audit flags planted reminder
  naming a warm/young fire). Pre-corpus, post-corpus,
  post-rebase. Inherited trustvoice proof re-run.
- Panel §15: balance-panel competent, seeds 164101-164116,
  150d, before TRUSTREMIND=0 / after default ON, compare
  --intervention-flags TRUSTREMIND; compare .md attached.
  Zero-delta expected; panel instrument, frozen bars judge.
- Telemetry-check vs scale-wall baseline on armed glob;
  recorder-corpus refusal expected; baseline NOT rolled.
- Sense-read every distinct reminder shape; village
  assessment; wall numbers both legs; metric review.
- Commit via this tree's scripts/safe-commit.sh only;
  completed git status after each commit; [needs-eyes] on
  build commit. No push/bump/live/merge/tracker edits.
