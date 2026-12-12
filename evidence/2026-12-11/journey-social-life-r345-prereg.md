# Journey social life r345 — PRE-REGISTRATION (Lane B, 2026-12-11)

Run ID `journey2-social-20261211T2355Z` (leg 5, rotation-b read 5;
coordinator closeout writes 6). Base: master at register time
(coordinator: b01624e18 bondflip-b default-ON; branch ff to 578106ea5 at register; ship bump
50c8b4067 under it). Prior social r337: GO all bars, F5W served 2,
outing conversion 23.2% (watch ≥25% missed, blocked-positioning top),
resume stubs 53–60 with occasional mismatched settled quote inside a
resume opener, DOOR-DILUTION serves=0 insufficient-data two panels.
Since r337: talkflip default-ON (sim bot), raise-voice, confession
press fix landed. Endgame r344 ordinary: national 5/8, full 1/8
(unpaired context only — this panel is ordinary, never shaped).

## Leg questions

Q1. Do the r337 carried bars hold on fresh ordinary villages under
current defaults?
Q2. Resume-opener mismatched-quote rate: how often does a resume
opener quote a settled-favor line whose subject differs from the
resume topic (r337 nit: "never finished talking about that foraging
help… 'Never mind the creek water run…'")?
Q3. DOOR-DILUTION exposure: does the door reframe serve at all under
current policy (serves count; 0 again = insufficient-data, name why)?
Q4. Outing conversion + blocked-positioning share (watch ≥25%).

## Instrument (decided before panel)

Clone r337 driver+analyzer → r345 dated scripts. Changes only:
- Fresh seeds (below), OUTDIR evidence/2026-12-11, mode/filenames r345.
- Retire dawn F5-REASK arm (r337 metric review: structurally blind,
  settled-at-last-sight 0 across r328+r337). Keep Arm D settled
  re-ask probe + F5-ALL tally. F5-REASK/funnel lines will read
  retired/no-data, never scored.
- Analyzer Arm E (new): resume-mismatch classifier over NPC resume
  lines. Parse resume label ("talking about X") + quoted snippet
  ('…'). Settled-quote = snippet matches settled-favor shapes
  (Never mind…handled / taken care of, I swear / it's handled /
  already handled / came through on / done-finished-thank-you).
  MISMATCH = settled-quote whose detected favor-kind (water/food/
  forage/wound/sick/watch/snare/night keywords) differs from the
  label's favor-kind, or label is a non-favor topic. Same-kind
  settled quotes counted separately (watch). Print every mismatch
  + samples for the people check. Validate classifier on r337
  corpus BEFORE panel (must find ≥1 mismatch — the r337 nit — or
  name why not).
- Driver end-read (pure read, no RNG/mutation): convergence context
  per seed — nationalLive/nationalDay/globalLive, tableDone,
  alive/end day/endReason. Ordinary villages; context, not a bar.

## Seeds

Pilot 45911–45914, confirm 45915–45918. Word-boundary grep over
evidence/**/*prereg*.md: 0 hits each (checked 2026-12-11).

## Panel

Pilot 4 seeds DAYCAP 140, analyze, then confirm 4 fresh seeds,
same frozen bars. Determinism: one confirm seed re-run to separate
OUTDIR, diff modulo ms. People check: full transcripts — longest
sitting, settled-opener, resume-mismatch examples, bonds/confessions.
Village census in plain words per seed.

## Metrics (binding, frozen before pilot)

Carried from r337, identical bars:
- RECAP-TAUT 0; M4-SPLIT conversational ≤12; DOOR-DILUTION
  dilution sittings 0 (serves reported; serves=0 = insufficient-data,
  not GO-by-absence); M12-NATIVE max≤1, sittings2plus 0, exits≥1;
  TRAIL distinct≥6, max recurrence ≤4; F6 dry 0; OUTING attempts ≥4;
  BLOCKED-FORAGE other 0; F5W ≥1.
New binding (Q2, justified by r337 nit — a resume quoting a settled
line about a different subject is fabricated-feeling shared history,
Steve's conversation bar):
- RESUME-MISMATCH: report rate per panel (mismatches / resume
  stubs); FAIL if >0 mismatches in the CONFIRM panel. Pilot >0
  triggers the fix arm (root-cause + proof test) before confirm;
  confirm then judges the fixed code on fresh seeds. If pilot = 0,
  confirm still binds at 0.
Watch: outing conversion ≥25%, blocked-positioning share of outing
attempts, resume stubs, same-kind settled quotes, invite lines,
moots, bonds, confessions, double-goodbye, convergence context.

Interesting = any bar miss attributed to a named site with a fix
arm, or resume-mismatch reproducing with a named plant/quote site,
or DOOR serves finally >0 (dilution becomes judgeable), or outing
conversion crossing 25% either way with blocker shift named.

## Canon

docs/CANON.md read (manifest); conversation canon is
docs/CONVERSATIONS.md per manifest. No canon doc covers resume-quote
kind-matching — r337 note + code comments (quote-kind match,
crisis r262) are the design record.

## Infra note (pre-panel)

Register timed out twice (300s, then 900s) behind sibling
journey-establishment checkout holding the registry flock; partial
trees cleaned (mine only), third attempt with 3600s timeout.
Main index clobbered by sibling safe-commit (coordinator) — not
touched; merge only if main status completes clean at closeout,
else branch held and reported.

## Instrument validation (pre-panel, r337 corpus)

Arm E classifier on r337 evidence: pilot resume=60 quoted=58
settledQuotes=2 mismatch=2 (45893 foraging-help label quoting
"Never mind the creek water run…"; 45894 water-haul label quoting
"Never mind the food I needed…"); confirmation resume=53 quoted=51
settledQuotes=1 mismatch=1 (45894 same shape). Same-kind settled
quotes 0. Classifier finds the r337 nit; bar binds as written.

## Amendment (pilot judged, before confirm — 2026-12-11)

Pilot 45911–45914: all carried bars GO; DOOR serves read 0 by the
r328 regex but actual first-person door reframes served 62 with 0
dilution sittings (analyzer pool regex fixed, r337 retroactive
serves 54/0). Outing conversion 18.4% watch miss (blocked-forage
50, travel-did-not-arrive 28). RESUME-MISMATCH 3/69 reproduced →
fix arm per prereg: convoSnippetIsRealBeat rejects settled-favor
shapes (679cc543f, proof red 9 → green 15). Confirm 45915–45918
judges fixed code, same frozen bars.
