# Faced-aware ask wording + voiced residual companion block — PREREG (arm sim-askvoice-a, FROZEN)

Run fleshout-20261212T1015Z Loop A, axis scale-onramp.
Base ea1eb8566. Canon read: docs/CANON.md (no canon doc
covers deedparty ask voice — none invented; standing rule
"No silent actions. Every action narrates honestly" is the
canon this arm serves), docs/MEASUREMENT.md §§9-12,14-15,
evidence/2026-12-12/sim-companionsupply-a.md +
sim-holderbypass-a.md (sense blanks), code below.
Game-code file src/js/win-plan.js ONLY; conversation.js /
competent.js untouched (Loop B live).

## Finding + code verification (before corpus)

companionsupply armed leg: ask template "The ledger wants
a second Producer faced" fired at faced 0 (221101 d72) —
count word is fixed text; 2 residual companion-block days
armed still silent. holderbypass: silent companion blocks
(Ada x3, 215102) — holder carries errand, does not walk,
no spoken reason.
Verified in code (src/js/win-plan.js): deedpartyAskVoice
(~1152) 3 templates, two claim "a second Producer faced" /
"two Producers faced" regardless of ledger. True faced
source EXISTS at voice time: deedFaced5(self) (~1497)
counts distinct wave-5 species in scholar prog deeds
wavesFaced — same read meetDirectedDeedUnmet/signlaunch
use. deedpartyDawnAsk (~1185): gates deedpartyOn +
w5seek + needWave 5 + stage party/hunt + armed + not on
expedition + findCompanion null (old gates cannot supply),
stamps plan.deedpartyAskDay, then widened candidates
top-3 launchable+armed; none => `if (!cid) return false`
silent — that is the exact residual companion block.
Ordinary no-ask days (stage/gear/expedition/old-supply)
never reach it. Ask voice also called from winPlanDepart
widened/fallback pick (~3250) — faced-aware wording
applies there too (same function); block voice is
dawn-ask only per assignment.

## Design (frozen)

Opt-in ASKVOICE=1, house guard form
`typeof process !== 'undefined' && process.env &&
process.env.ASKVOICE === '1'`, layered under deedpartyOn()
(which layers W5SEEK). Unset/=0: exact old ask lines
byte-identical, no block voice, no new state writes.
Sole non-voice delta both legs: counter
deedpartyResidualBlocks bumps at the dawn-ask residual
under DEEDPARTY substrate regardless of ASKVOICE (stat
only, no behavior/RNG; makes residual auditable in
control and identity-checkable). Armed only:
deedpartyBlockVoices + village stamp
v.deedpartyBlockVoiceDay (<=1 block line/day village-wide).
1. Faced-aware ask: deedFaced5 at voice time selects pool
   faced 0 / faced 1 / faced >=2, >=3 templates each,
   deterministic hash pick (existing key hash), no RNG,
   no state beyond existing deedpartyVoiceDay stamp.
   Faced >=2 wording must NOT claim ledger still wants
   the deed (deed met shape).
2. Voiced residual block: at dawn-ask !cid residual,
   one truthful line naming holder, nobody asked could
   walk today; <=1/day village-wide; deterministic hash;
   no RNG. Never on stage/gear/expedition/old-supply days
   (unreachable there by construction; proof fixtures).

Fresh band 225101-225116 verified: word-boundary grep
evidence/**/*.md, docs/, scripts/ (no hits), perseed
filenames (none), live claims (Loop B 226/227, sibling
arm 223, this arm 225). Paired identical seeds,
companionsupply armed substrate both legs: W5SEEK=1
MEETSUPPLY=1 SIGNSCHOLAR=1 SIGNLAUNCH=0 HOLDERSUCC=0
RANGERSTAMP=0 FIRSTCONTACT=1 HOLDERBYPASS=1 DEEDPARTY=1,
INITSTAMP default, sole variable ASKVOICE 0 vs 1, 120d
death-aware, competent. Driver/analyzer cloned from
companionsupply (gate-ledger classifier verbatim incl.
analyzer repairs); driver say-capture additionally records
faced5 at say time (record-only ledger read) so every ask
line's faced claim is audited against ledger at that day.
Pilot 8 (225101-108) both legs; extend pooled 16 only if
pilot gate passes (below). Proof
scripts/test-sim-askvoice-a.js pre+post corpus.

## Bars (frozen, §14 binding; judged pooled 16 if extended, else pilot)

GATE: errors 0 both legs, classifier residual 0 both
legs, equal n.
(a) TRUTHFULNESS (primary): every armed ask line's faced
claim class (0 / 1 / >=2, parsed from line markers)
matches ledger faced5 recorded at say time — 100%, zero
mismatches, zero unparseable armed ask lines. Control
mismatch count reported (defect baseline), not judged.
Contact floor for GO: armed ask lines >= 6 pooled
(companionsupply armed had 11/16); below = INSUFFICIENT-
DATA, never GO.
(b) BLOCK VOICE: armed block lines captured ==
deedpartyBlockVoices == residual block-DAYS (distinct
seed-days with >=1 deedpartyResidualBlocks event;
raw residual events also reported, voices <= events);
zero block lines control; zero spurious (every block
line day is a residual day for that seed; <=1/seed/day).
Contact floor for GO: residual block-days >= 1 pooled;
0 = INSUFFICIENT-DATA on block half, never GO.
(c) IDENTITY MODULO VOICE: per-seed legs identical on
won, national, sat, full-ever, deed-met-at-sit/ever,
facedEver, wave5, lost, gameDays, total/person/
starvation deaths, sweeps, blocks, noCompanion,
deedpartyLaunches/Widened/Fallbacks/Voices,
deedpartyResidualBlocks, initStamps. Any divergence =
defect to root-cause, NO-GO until explained+fixed and
re-run on same seeds (voice must not perturb RNG/state).
(d) VARIETY: armed ask lines normalized (names stripped):
distinct templates >= 3 and max template share <= 0.67,
judged when ask lines >= 6 (same contact floor).
(e) GUARDRAILS flat: implied by (c); reported explicitly
wins/national/full/deed/deaths/median both legs equal.
VOICE COUNTS: ask lines captured == deedpartyVoices both
legs; sweep voices == sweeps; stamp lines == initStamps.
GO = all above. GO earns default-ON decision by
coordinator; this arm does NOT flip default. Commit
[needs-eyes] (voice/feel).

Pilot gate (extend pooled 16 unless): gate fail, OR any
truthfulness mismatch/unparseable armed, OR any identity
divergence, OR any spurious/missing block voice vs
residual days in pilot, OR block line in control.
Low contact in pilot (ask lines / residual days) is NOT
a kill — extend to seek contact (residual was 2 days/16
seeds in companionsupply armed; pilot may under-size).

## Reporting

Wall numbers both legs: national/table(sat)/wins/wave5-
unlocked/full-ever/deed-met/faced capped+pooled/median/
lost/deaths total+person (people vs monster split as
analyzer gives: person vs total-person) + starvation.
Sample ask lines per faced class + block lines quoted,
sense-read. §15 panel before/after attached (ASKVOICE
declared intervention flag). Telemetry vs scale-wall
baseline attempted, disclosed, baseline NOT rolled.
Village assessment. Metric review section in evidence.
Convergence state named. Organic-vs-shaped plain: voice
only, substrate opt-in, no convergence claim.
