# Journey social life r337 — PRE-REGISTRATION (Lane B, 2026-12-06)

Run ID `journey2-social-20261206T0555Z` (leg 5). Rotation-b read 5;
writes 6 at closeout. Base `9e66f2074`. Prior social r328: NO-GO F5W only; metric
review debts: (1) F5W seed-lifetime design, (2) outing blocked-forage
attribution (9, top blocker after zombie-favor fix), (3) resume stubs /
invite follow-through not tallied (r297/r314 filing).

## Leg question

Does social life hold on fresh seeds, and can the three r328 debts be
attributed to named sites: why does a settled favor never serve in the
wild (F5W), what exactly blocks forage outings now, and how often do
resume openers / invite lines fire without follow-through?

## Arms (instrument first, decided before panel)

- Arm A (analyzer): blocked-forage sub-classifier over outingArm
  stages (candidates-empty / readiness reason / pack-full /
  nothing-came / travel-did-not-arrive / combat / other). Validated on
  r328 corpus BEFORE panel: must classify all 9 blocked-forage entries
  with 0 'other' or name why not.
- Arm B (analyzer): resume-stub + invite tally over transcripts.
  Resume stub = NPC resume-opener line (convoResumeOpener shapes);
  invite line = NPC invite phrasing. Count + print samples for the
  people check. Watch-only (no bar; first native tally).
- Arm C (driver, pure read): F5 seed-lifetime census — at each dawn
  scan also record ask_favor seed age + favor state transitions per
  funnel entry (firstState/lastState already; add seedDay + age at
  last sight + how the seed died: expired>7d / consumed / overwritten /
  favor-settled-while-alive). No RNG, no state mutation beyond what
  convoCheckSeeds already does.

## Seeds

Fresh band 45893–45896, backup 45897–45900. Word-boundary prereg grep
0 hits each (checked 2026-12-06). 45889–45892 were r328 backup, skipped.

## Panel

4 seeds, DAYCAP 140, competent-player driver cloned r328→r337
(seeds/filenames/mode + Arm C census only). Determinism: one seed
re-run to separate OUTDIR, diff modulo ms.

## Metrics (binding, frozen before panel)

- RECAP-TAUT 0; M4-SPLIT conversational ≤12; DOOR-DILUTION 0;
  M12-NATIVE max≤1, sittings2plus 0, exits≥1; TRAIL distinct≥6
  max≤4; F6 dry 0; OUTING attempts≥4. (r328 bars carried.)
- F5W ≥1 (standing bar, not re-scored).
- BLOCKED-FORAGE attribution: every blocked-forage entry classified
  to a named sub-reason, 0 'other' (new).
- WATCH: outing conversion ≥25%, resume stubs, invite lines, moots,
  bonds, confessions, double-goodbye.

Interesting = any bar miss attributed to a named site with a fix arm,
or F5W funnel showing seeds die by expiry/overwrite before settling
(seed-lifetime design input), or a dominant blocked-forage sub-reason
that is a game defect rather than honest scarcity.

## Canon

docs/CANON.md + docs/CONVERSATIONS.md read. No canon doc covers
seed lifetime / outing blockers — r328 note + code comments are the
design record.

## Instrument validation (pre-panel, r328 corpus)

Arm A classifier on r328 evidence: blocked-forage 9/9 classified,
other=0 — nothing-came-of-press 7, forage-together-no-haul 1,
combat-on-travel-out 1. Arm B on r328: resumeStubs=42, inviteLines=9
(shape tally; speaker field is 'NPC' — first cut read 0, fixed and
re-validated before panel). Arm C fields absent on r328 corpus:
reported no-data, not zero.

## Amendment (pilot judged, before Arm D — 2026-12-06)

Pilot 45893–45896: RECAP-TAUT 0 GO; M4 conv 6 GO; TRAIL 24/3 GO;
F6 0 GO; M12-native 1/0/135 GO; DOOR-DILUTION 0 sittings, serves 0
(insufficient-data); OUTING attempts 57 GO, conversion 19.3% watch
miss (blocked-positioning 20, blocked-forage 18: nothing-came 14,
combat 2, no-haul 1, pack-full 1 — attribution GO, other=0);
RESUME-INVITE 60/11 watch. **F5W 0 NO-GO.** Seed-lifetime census:
137 funnel entries, statesSeen only 'asked' (3144 sightings),
settledWhileAlive 0, maxAge 7, mean 3.06 — an ask_favor seed's favor
never settles while the seed lives at dawn. Attribution: favors
settle AT the sitting opener (convoFavorFollowup asked+need-dead ->
moot, "Never mind X — we got it handled" 11x; engageBeat settled
pool 1x); the F5W pool serves only on alive:want re-ask after that,
which driver policy never presses. Harness/policy attribution, not
engine absence. Arm D: driver settled re-ask probe (once per
sitting, only when menu offers alive:want:*) + analyzer F5-ALL
watch tally. Confirmation: same seeds, same frozen bars.
Arm D v1 probe fired 0: alive:want is offered only after dlg:subject,
by which time the settled opener is no longer the last NPC line.
Probe v2 remembers the settled opener for the sitting and presses
alive:want when it appears. Confirmation re-run, same seeds/bars;
v1 panel numbers identical to pilot (probe never fired).
