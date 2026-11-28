# Journey social life r297 — PRE-REGISTRATION (Lane B, 2026-11-28)

Run ID `playtest-loop-2-20261128T0955Z` (leg 5, r297). Rotation-b read 5 at
run start (social life); this run plays 5 and writes 6 at closeout. Base at
run start: master `9b7393772`. Prior Lane B social runs: r256, r260, r261,
r265, r266, r268, r277, r283 (NO-GO: TRAIL max recurrence 5 > 4, M12-native
max 2 / 1 sitting 2+; F6 dry 0, F5W 1, M4 9, OUTING 38 kept 15 — all GO).

## Leg question (carried from r238 + r283)

Does social life hold up across a full run — invitations sometimes taken,
bonds proposed/answered by character, moots firing, conversations reading
as people, wants surviving across sittings without drying — and do the
r283 NO-GO items get FIXED: TRAIL max recurrence (5) and M12-native
(1 sitting with 2 "three times now" serves)?

## Seed-band freshness (local_seed_band_freshness)

Chosen band **45869–45872**. Backup band **45873–45876**.
- Word-boundary check (`git grep -w -E "45869|45870|45871|45872" --
  'evidence/*/*-prereg.md'`): 0 hits for each seed of the primary band;
  same check for 45873–45876: 0 hits each.
- **45865–45868: RESERVED** (r283 named backup — treat a named band as
  used, even with no judged corpus behind it).
- **45859, 45863: AVOIDED out of caution** (r277 precedent; each has one
  prereg hit resolving to a code line number, not a seed naming).
- Prior social bands: 44901–44904 (r220), 45701–45704 (r226),
  45705–45708 (r231), 45709–45712 (r234), 45717–45720 (r235),
  45725–45728 (r236), 45733–45736 (r237), 45749–45752 (r238),
  45765–45768 (r239), 45773–45776 (r256), 45785–45788 (r260),
  45793–45796 (r261), 45801–45804 (r265), 45813–45816 (r266),
  45829–45832 (r268), 45845–45848 (r277), 45853–45856 (r283).

## Diagnosis corrections (this run, verified against the r283 corpus)

### TRAIL — the "new lines" conclusion is mechanically incomplete
The r283 note says "new trail lines are the next lever". Verified against
the mechanism in `src/js/favor-forage.js` (`talkLine`, `r.talkUsed` lives
on the forageRun ONLY): each outing starts a fresh run, so the pool walks
0,1,2 again — pool[0] is served once per outing, pool[2] once per outing.
On 45855 (~5 outings) that is exactly the observed 5x for "Two pairs of
eyes..." (pool[0]) and "The pantry is counting on us..." (pool[2]).
Adding lines alone cannot move max recurrence: with 3 presses per outing
the first line of ANY pool size is still served once per outing. The fix
is persistence across outings (the pool walks continuously, like a person
who remembers what they already said on the last walk) PLUS the widening
the metric review asked for.

### M12 — the r283 note misdescribed the sitting; the defect is the shared reframe counter
The r283 note says the miss was "the driver pressed 'Wait — what were we
talking about?' three times". Re-reading the actual sitting in the r283
corpus (`evidence/2026-11-24/journey-social-life-r283-45853.json`,
amina_diallo, D-talk-request, 10 turns, n3=2) shows otherwise: the driver
pressed `dlg:favor_requirements` ("Why can't I do this now?") SIX times
in a row — the NPC escalated honestly (raw -> "As I said" -> "Like I
said" -> "Still the same thing" -> "I've told you three times now" ->
"We're going in circles", choice spent) — then pressed
`dlg:favor_action` ("Forage this patch together") 3x on a picked-clean
patch. The SECOND forage press served "I've told you three times now —
Nothing came of that press." The player had heard that line ZERO times
in this sitting; its first press had served a different line ("Amina
shrugs, hands empty..."). Root cause: `_favorReqReframes` in
`src/js/convo-dialogue.js` is ONE shared counter per sitting — the
reframe rung counts repeats of ANY blocked line, not repeats of the SAME
line — while `_favorReqSaid` persists across sittings. A line first
re-served in a sitting inherits the rung another line earned. The NPC
says "three times now" about something the player heard once. The fix
is a per-raw-line reframe counter; same-line sequences behave exactly
as today (r21/r35/r195/r262 design preserved).

## Arms

### Arm A: TRAIL PERSISTENCE + POOL WIDENING (GAME, binding)
- `talkLine` (`src/js/favor-forage.js`): seed the used-set from the
  favor's `f.trailTalkUsed` (falling back to the run's `r.talkUsed`),
  write the pick back to BOTH, so the pool walks continuously across
  outings of the same favor and resets only on exhaustion. `performForageTalk`
  passes the favor through.
- Widen all four pools 6 -> 8 (bold / warm / cautious / fallback):
  originals stay first, in order; 2 new lines each (drafts below). New
  lines use only live state already in scope (first name, haul kcal) or
  plain trail flavor — no fabricated shared history, no named plants,
  no claims about unseen things.
- Proof test: `scripts/test-journey-social-life-r297-trail-persist-20261128.js`
  — 3 outings x 3 talks on one favor (fresh forageRun per outing, no
  forage presses so kcal slots stay stable): first 8 talks all distinct,
  max recurrence across 9 talks <= 2. RED before (lines 0,1,2 x3 each).

### Arm B: M12 PER-LINE REFRAME COUNTER (GAME, binding)
- `src/js/convo-dialogue.js`, the favor-requirements/action reframe
  block: `_favorReqReframes` becomes a per-raw-line map
  (`c._favorReqReframesByLine[rawReq]`). The ladder rung, the "> 3"
  gate to "three times now", and the circles spend-out path are
  otherwise untouched — the `_favorReqEscalations` / escKey latch
  (r262) is unchanged. A line's first repeat in a sitting now serves
  "As I said — ..." whatever another line did earlier in the sitting.
- Analyzer: add `tallyThreeTimesSplit` to
  `scripts/journey-social-r226-helpers.js` and a M12-SPLIT printout in
  the r297 analyzer — for each sitting with n3 >= 1, the distinct
  normalized "three times now" lines with counts, so any residual n3
  >= 2 is classifiable as same-line loop vs cross-path recount.
  Verified against the r283 corpus first: the split on 45853 must show
  the two distinct lines (requirements + forage-action).
- Proof test: `scripts/test-journey-social-life-r297-reframe-perline-20261128.js`
  — staged forage_help favor with live run: door-block line A pressed
  5x (raw, As, Like, Still, three-times — the intended ladder, kept),
  then state change (scholar steps inside) so requirements serves line
  B ("...nothing to bring home yet..."), pressed 2x: 2nd press serves
  "As I said — B", and the sitting holds exactly ONE "three times now"
  line. RED before (2nd B press serves "three times now — B").

### Arm C: HEED DEEPEN DRY SITE (GAME, binding)
- The r283 Arm B fix covered the heed generic branch (heeds < 4); the
  deepen branch (heeds >= 4, 5 lines, `convo-dialogue.js` dlg:heed)
  has the same un-pre-checked exposure, and `sayLine` dry-replaces
  run-blocked lines even when a fallback is supplied (the fallback
  only covers same-sitting self-repeats; run-blocks get the dry line).
  Fix mirrors Arm B exactly: pre-check each deepen candidate with
  `convoWouldBlock`, serve the first unblocked; if all blocked, fall
  back to `convoWantWarning`; last resort deepen pool[0].
- Proof test: `scripts/test-journey-social-life-r297-heed-deepen-20261128.js`
  (heed-dry test shape: poison the 5 deepen lines through other
  villagers' sittings, plant warn_you, press dlg:heed 4x) — 4th heed
  serves a warning variant, never the dry line. Control: unpoisoned
  4x heed serves a deepen line. RED before (dry on the 4th heed).

### Arm D: F5W + OUTING BLOCKERS (report-only this run)
- F5W seed-lifetime design is NOT built this run: the panel
  re-measures the funnel (dawns scanned, askFavor seeds, settled-at-
  last-sight, attempts, reasks, variants) as evidence for the design.
  Bar stays >= 1; do NOT lower it.
- Outing blockers: panel reports blocked-forage /
  blocked-positioning / blocked-depart tallies (r283: forage 14,
  positioning 10, depart 4 — recompute) and the `unexpected-action:?`
  probe if it recurs (r283: 2 cases).

## Continuity panel

- Fresh seeds **45869–45872** (see band check above).
- DAYCAP 140. Same M1–M12, B5 split, B6 rows, F5 counter, F6 dry
  hold (bar 0), outing-chain tallies as r283. Arm D PANTRY-DAWN
  snapshot carried verbatim.
- Determinism: one panel seed re-run to a separate OUTDIR, JSONs
  diffed identical before judging (r237–r283 precedent).
- Panel runs on the FIXED code (Arms A + B + C proof-green before launch).

## Metrics (binding, same as r283)

- **OUTING:** attempts >= 4 panel-wide.
- **TRAIL WILD HOLD:** distinct >= 6 panel-wide AND max recurrence
  per seed <= 4.
- **F6 WILD HOLD:** dry-line count 0 panel-wide.
- **F5W:** total >= 1 panel-wide.
- **M4-SPLIT-GO:** conversational near-dup flags panel-wide <= 12.
- **M12-NATIVE:** threeTimes maxPerSitting <= 1, sittings2plus = 0,
  exits >= 1.
- **M1–M12, B5, B6:** same bars as r268 (see
  evidence/2026-11-23/journey-social-life-r268.md).
- **WATCH:** re-offer max, dropped threads, NARR scan, scattering,
  M2 rate, moots, BOND ANSWERED, CONFESS, outing conversion
  (watch >= 25%), hunger-plea share of M4, teach-frame pairs.

## Metric review (for the NEXT run, not this one)

- If TRAIL still reads > 4 after persistence + widening, the next
  question is whether outings per seed grew (more outings = more
  presses against the same 8-line pool) — a per-villager (not
  per-favor) carry or a driver-press cap — not more lines.
- If M12 still reads > 1, name the exact sitting and lines from the
  M12-SPLIT: same-line loop (game) vs cross-path recount (analyzer
  taxonomy) vs driver hammer (probe design).
- If F6 still reads > 0, name the exact site (heed generic branch is
  fixed in r283; deepen is fixed here; the next suspect is the
  `dlg:stay` deepen or the favor-action empty-press escalation).
- If F5W still reads 0 with promises flowing, the seed-lifetime
  design is next (funnel from this panel is its evidence).
- If outing conversion stays < 25%, the next question stays the
  depart/forage blockers, not the commit step.
- Cross-path escalation recount (forage-action press inheriting the
  requirements reframe count) is FIXED as a side effect of Arm B's
  per-line counter; if a residual case appears via a different shared
  counter, name it — do not re-open the per-line question.

## Tooling to clone (in the worktree, before the panel)

- Driver: `scripts/journey-social-life-r283-20261124.js` ->
  `scripts/journey-social-life-r297-20261128.js` (seeds 45869–45872,
  OUTDIR evidence/2026-11-28, filenames r297, mode string r297;
  PANTRY-DAWN + Arm A pick-helper wiring carried verbatim).
- Analyzer: `scripts/analyze-journey-social-r283-20261124.js` ->
  `scripts/analyze-journey-social-r297-20261128.js` (reads r297
  JSONs; PANTRY-DAWN rollup carried; + M12-SPLIT printout).
- Helpers: `scripts/journey-social-r226-helpers.js` (+
  `tallyThreeTimesSplit`, exported alongside `tallyThreeTimes`).
- Proof: `scripts/test-journey-social-life-r297-trail-persist-20261128.js`
  (RED before, GREEN after); `scripts/test-journey-social-life-r297-reframe-perline-20261128.js`
  (RED before, GREEN after); `scripts/test-journey-social-life-r297-heed-deepen-20261128.js`
  (RED before, GREEN after).
- Standing proofs re-run on the worktree: M4-split (r250), F5
  harness (r238), F6 proof (r226), TRAILTALK proof (r236),
  repay-fallback (r238), gossip-dry (r256), resume-fallthrough
  (r268), driver-commit (r277), variety-pools (r283), heed-dry (r283).

## Content drafts (Arm A pools — originals stay first)

Bold (add 2 after the existing 6 in `talkLine`):
7. `"${first} scans the treeline once, then nods. 'Nothing following us. Keep picking.'"`
8. `"Another haul like this and the pantry stops worrying for a week."`

Warm (add 2):
7. `"${first} pauses to watch a bird work the far edge. 'Even the birds are gathering. Good sign.'"`
8. `"I keep thinking about the fire tonight, with all this in the packs."`

Cautious (add 2):
7. `"The ground is soft here. Step where I step — the roots trip the careless."`
8. `"${first} counts the packs under their breath. 'Enough. We head back before the light turns.'"`

Fallback (add 2 after the existing 6):
7. `"The trail bends here. Stay on it — the green is thickest where the path runs."`
8. `"${first} wipes their hands on their coat. 'Good ground. We are making a day of it.'"`

## Canon read for this leg

- `docs/CANON.md` + `docs/CONVERSATIONS.md` (re-read 2026-11-28 by
  this run; the no-repeat invariant + dry-line contract live in
  CONVERSATIONS.md and the conversation.js header comments). One
  commit since 2026-11-18: `b4a6bba90` added 8 changelog lines to
  CANON.md (MONSTER-WAVES death-label note) — no change to the
  conversation canon; CONVERSATIONS.md untouched.

## Infra (this occurrence, pre-panel)

- Pre-flight `git status --short` clean (0 files) at tip `9b7393772`;
  `git pull` already up to date; disk 54%.
- Lock `playtest-loop-2.lock` run_id `playtest2-20261128T0955Z`
  (created 09:55:47Z). No stale-lock recovery (no lock existed).
- Worktree registration took ~8 min (registry-lock contention under
  load; register PID 22945 alive throughout; no other register
  processes at check). Heartbeat landed 10:05:53Z; hbloop pid 26991
  (9-min cycle, `journey2-5-hbloop-r297.sh`).
- Dead partial tree `journey2-4` (r281 endgame registration, died
  before registering) still on disk, locked, NO registry entry — not
  mine to remove; does not consume a cap slot (14/16 registry-active
  at pre-flight).
- Write flap: no window observed this run so far; panel driver's
  20-attempt write loop carried verbatim from r283.

## Gate / closeout (standard)

- Proof tests + `node scripts/check.js --quick`
  (`--cacheDirectory=/tmp/jest-cache-playtest2`; expect the standing
  load-artifact/timeout set — see r283 gate note; standalone re-run
  any timeout before attributing). Gate goes to adoption if the
  occurrence budget runs out (r239/r256/r261/r277/r283 precedent).
  Commit via safe-commit.sh in the worktree, ff-merge in main tree,
  release tree, rotation-b 5 -> 6, delete lock.
- Telemetry: `telemetry-check.js` vs the social baseline (no
  canonical baseline exists for the current metric set; r283 built an
  ad-hoc baseline from the r277 panel — this run builds the same from
  the r283 panel and does NOT roll a baseline without adjudication).
- Heartbeat the registered worktree before each major phase
  (`bash scripts/worktree-heartbeat.sh journey2-5`).
