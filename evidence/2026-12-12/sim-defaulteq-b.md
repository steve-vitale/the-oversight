# sim-defaulteq-b — evidence (default-equivalence fresh confirm, post-ship)

**Verdict: FAIL (browser default) — node equivalence GO,
browser audit FAIL, per the frozen two-part rule (prereg
§5). No fix in this arm; coordinator owns the one-line
guard fix.** Prereg `sim-defaulteq-b-prereg.md` (committed
`56013bb35` before corpus), instruments `9231985dc`,
pilot corpus `f3fa8970e` + `bbed8c9f8`. Band
210101–210116 (fresh: whole-token zero hits across
sim/journey preregs, sim-findings, tracker, lever-claims),
paired risk-aware, 120d death-aware, substrate pins
identical both legs, runs under `env -i` so Leg D unset
is truly deleted, never blank.

**Node corpus: Leg D (TURNPICK/ENDFILLER/ACCEPTFLOOR/
ACCEPTRATION/ROLETRIM all unset, labels `null`) is
byte-identical to Leg E (all five `=1`) on 16/16 seed
pairs** — deep-equal after dropping exactly the frozen
label keys {mode, leg, turnpickEnv, endfillerEnv,
acceptfloorEnv, acceptrationEnv, roletrimEnv} at any
depth; normalized sha256 equal per seed (210101
`125b30a9e950` … 210116 `766c14f1d0c7`, full list in
`defaulteq-b-pooled-analysis.json`), zero divergences,
validity/completeness/coverage clean, residual 0,
0 instrument errors. The shipped-default spelling and
the judged explicit spelling are the same game in node,
for all five flipped gates together, trajectories and
turn census included.

**Browser audit: ROLETRIM's shipped guard reads OFF for
a player.** `src/js/party-formal.js`:
`typeof process !== 'undefined' && process.env &&
process.env.ROLETRIM !== '0'` — the browser has no
`process` global and `index.html` defines no shim, so
browser-unset evaluates **false**; the role sub-menu trim
protection that pooled GO flipped "default-ON (browser
unset = on)" is **not on in the shipped game**. Proof
pins this by evaluating the verbatim shipped expression
with `process` undefined (false) vs node unset (true)
vs the house pattern
`!(typeof process !== 'undefined' && process.env &&
process.env.ROLETRIM === '0')` (true in browser — the
RAISEVOICE/PRIZEORDER shape). The four conversation
gates are policy-only (`competent.js` is not loaded by
`index.html`), so their browser semantics are N/A; only
ROLETRIM is player-facing. **Fix owed (coordinator, not
this arm — no frozen fix rule): change the guard to the
house pattern; then browser-unset ≡ node-unset ≡ `=1`,
and this arm's node corpus already proves the rest.**
Until then, players still get the old trim (healer/point
eaten first in long role menus — proof `=0` menu
`goon,party_rolepick:scout,party_rolepick:talker,
party_rolepick:carrier,recap,dlg:subject,leave`).

## Frozen bars

Pilot (210101–108): **8/8 identical**, validity clean,
Leg D convoTurns 5,678 (≥1,000), filler 13.5%, accepts
79 (38/33/8, ratio 16.7%), national 7/8, wins 8/8,
median 90.5d, deaths 897 — **pilot extension MET**,
confirm 210109–116 run.

| Bar (pooled 16) | Rule | Result | Pass |
|---|---|---|---|
| Equivalence | 16/16 seed pairs identical modulo frozen labels | **16/16, 0 divergences** | pass |
| Validity/completeness/coverage | env labels exact (D five `null`, E five `'1'`, ROLEFIT/ROLEVACANCY/ROLEPICK unset), residual 0, census contiguous, capture complete, 0 errors | clean | pass |
| INSUFFICIENT | Leg D convoTurns ≥2,000 pooled | 11,274 | not hit |
| SENSE refusal | ≤2/seed-day | 0 pooled | pass |
| **Browser audit** | **ROLETRIM browser-unset evaluates ON** | **OFF (no `process` in browser, guard polarity)** | **FAIL** |

No bar amended, no re-scoring, exclusion list not
widened. Corpus anchors: pilot `9231985dc`, confirm
`bbed8c9f8` (pilot-corpus commit; game/policy code
identical between anchors, both legs share an anchor
per seed, so equivalence is unaffected — named here
because anchorCommit is inside the compared records).
Heartbeat stalled on registry lock twice (>120s,
skipped, retried OK later); index-clobber struck after
every safe-commit, repaired via `git ls-tree -r HEAD --
<paths> | git update-index --add --index-info`, verified
clean each time; commits themselves correct.
safe-commit does not take directory paths (pilot corpora
committed with expanded file globs).

Proof `scripts/test-defaulteq-b.js` **45/45**: all five
gates unset ≡ `=1`, `=0` differs (picker sequences over
battery×salts for TURNPICK/ACCEPTFLOOR/ACCEPTRATION,
fake-Game sittings for ENDFILLER, role-menu construction
for ROLETRIM); `=''` reads ON for policy gates (pinned —
why Leg D deletes vars); browser expression pinned
actual (above); no RNG in unit sections; staged
encounter-gear fixture (geared scholar + party): role
menu unset `goon,party_rolepick:point,
party_rolepick:healer,party_rolepick:carrier,
party_rolepick:talker,party_rolepick:scout,leave` ≡
`=1`, all five offered, `=0` eats healer+point; defaults
commit taken 90/600 salts (sometimes, rationed rate).
Analyzer `--selftest` **40/40** incl. broken controls:
one divergent trajectory field and one divergent turn
choice each fail equivalence and block extension/GO with
named divergence path; nested `leg` label correctly
ignored; Leg D spelled gate fails validity.

## Turn census + context (pooled 16, both legs identical)

Turns 11,274; sittings 4,519; filler **13.7%**
(1,549/11,274; recap+silence 9, menu:more 1,540);
accepts **156** (commit 84 / betrayal:accept 60 /
promise 12), ratio **16.5%** (156/(156+789)); distinct
302, entropy 5.0632; endfiller ends 2,065. Against
acceptration pooled as context (different band, not a
bar): filler 11.8% → 13.7% here, accepts 137 → 156,
ratio 18.1% → 16.5% — same sometimes-yes shape, no
collapse. One sharp context finding: **rolepick is
1,184/1,184 `party_rolepick:point`** — with ROLETRIM
default-on (menu block in PARTY_ROLES order, point
first) and ROLEFIT/ROLEVACANCY still opt-in off, the
picker staffs point every time; acceptration's monotony
was scout (old menu order), now it is point. The menu
defect is fixed but the staffing stack (ROLEFIT +
ROLEVACANCY) is still not default, so default staffing
is a different monoculture, not judgement. That makes
the roletrim evidence's successor arm (stack enablement
verdict) more urgent, not less. trade_yes/hawker_yes
still 0 (price-aware picker blank stands).

## Wall numbers (pooled 16, risk-aware, both legs identical)

| | Leg D (defaults unset) | Leg E (explicit =1) |
|---|---|---|
| National | 14/16 | 14/16 |
| Second link | 16/16 | 16/16 |
| Table offered / sat (full/lesser) | 16/16 / 16/16 (4/12) | 16/16 / 16/16 (4/12) |
| Wins | 16/16 | 16/16 |
| Wave-4 / wave-5 | 16/16 / 10/16 | 16/16 / 10/16 |
| Median survival | 92d | 92d |
| Villages lost | 0/16 | 0/16 |
| Max standing / links | 736 / 6 | 736 / 6 |
| Raise accepted post-first (staged/expired) | 50 (54/6) | 50 (54/6) |
| Deaths pooled (per run) | 1,682 (105.1) | 1,682 (105.1) |

Shaped-substrate risk-aware villages (substrate pins
on), not ordinary unshaped play; this arm verifies
spelling equivalence, it does not claim organic
convergence moved.

## Sense-testing

Accept taken (210109 d2, defaults leg):
`teach,dlg:help,dlg:commit` — teaches, helps, then says
yes; (210101 d15) `dlg:help,dlg:commit,confront:…`;
declines stand beside them (`dlg:favor_requirements,
dlg:cant,party_role,party_rolepick:point`, 210101 d19 —
hears the terms, can't, staffs a role instead). Role
sitting (210109 d13): `betrayal:decline,dlg:react,
confront:…,party_role,party_rolepick:point` — the
sub-menu is reached and answered inside a real sitting;
the offered menu itself is proven in the fixture above
(all five picks, defaults ≡ explicit). The wart is the
point monoculture (1,184/1,184): sittings read
people-like until the role pick, which is currently a
rubber stamp under defaults. Refusals pooled 0.

## Village assessment

All 16 villages win and sit (4 full, 12 lesser), 14
reach national, none lost, median 92d — identical in
both spellings, seed by seed (days 89–102). Who
thrived/who died is literally the same answer in both
legs; that is the result. Blank verified closed: the
four conversation gates + ROLETRIM default spelling in
node. Blank found open, loudly: **ROLETRIM browser
default is OFF** — the one player-facing flip of the
five does not reach players until the guard takes the
house pattern. Blank sharpened: default role staffing
is point-only without the ROLEFIT/ROLEVACANCY stack.

## Panel + telemetry

Balanced panel (§15) pooled attached
(`defaulteq-b-panel.md`): decision `review_required`
(screen only, 16 paired) with every observed metric
delta exactly 0 (national 0.875=0.875, table 1=1,
deaths/run 105.125=105.125, loss 0=0) — panel agrees
with byte-equivalence; prereg bars are judge. Telemetry
vs scale-wall baseline: **recorder-refusal as
expected**, verbatim: "telemetry-check: refusing
recorder-corpus input: all 16 --current rows carry
top-level anchorCommit, so they are sweep recorder rows,
not runs." Baseline not re-seeded, not rolled.

## Metric review (§14)

Byte-equivalence measured exactly the claim a default
flip makes in node — and the two-part frozen rule is
what caught what a node corpus alone cannot see: the
browser has no `process`, so a `!== '0'` guard behind a
`typeof process` conjunction silently defaults OFF for
players while every sim reads ON. Lesson for the next
flip: any `src/js` gate's prereg must pin the
browser-unset evaluation (house pattern
`!(… === '0')`), not just node unset ≡ `=1`; policy-only
gates are exempt by construction. Pooled-16 identity
was not stronger than needed — equivalence is a wiring
claim and 16/16 with zero divergences is the cheapest
complete proof; the pilot gate still earned its keep
as the instrument check. Convergence: **converged** for
node default equivalence (four conversation gates +
ROLETRIM spelling); **not converged** for the shipped
player default until the ROLETRIM guard fix lands and
is re-verified (one-line change + proof re-run; corpus
need not re-run, node semantics unchanged by the fix).

## Findings (for coordinator to append to sim-findings.md)

- [open] 2026-12-12 — party menu / default flip —
  defaulteq FAIL (browser default): node Leg D (five
  gates unset) byte-identical to Leg E (all `=1`) 16/16
  seeds band 210101–210116, but ROLETRIM guard in
  party-formal.js (`typeof process !== 'undefined' &&
  … !== '0'`) evaluates OFF in browser (no process
  global/shim), so shipped players do not get trim
  protection. Fix: house pattern `!(typeof process !==
  'undefined' && process.env && process.env.ROLETRIM ===
  '0')`, re-run test-defaulteq-b.js browser audit.
  Four conversation gates verified equivalent (policy-
  only). Context: default rolepick 1,184/1,184 point
  (ROLEFIT/ROLEVACANCY still opt-in) — stack enablement
  successor arm sharpened.

## Files

Prereg `sim-defaulteq-b-prereg.md`; corpora
`perseed-defaulteq-b-{before,after}/` (32 files, pilot +
confirm); `defaulteq-b-pilot-analysis.json`,
`defaulteq-b-pooled-analysis.json`; panel
`defaulteq-b-panel.md` + `.json` + `-{before,after}.json.gz`.
Instruments `scripts/defaulteq-field-driver-b.js`,
`scripts/analyze-defaulteq-b.js`,
`scripts/build-defaulteq-b-panels.js`, proof
`scripts/test-defaulteq-b.js` 45/45, analyzer selftest
40/40. Zero `src/js`, zero policy change, `win-plan.js`
untouched. No push/bump/live-verify/merge — coordinator
lands and owns the guard fix.

## Coordinator fix addendum (2026-12-12, same run)

Guard changed to the house pattern in `src/js/party-formal.js`
(`!(typeof process !== 'undefined' && process.env &&
process.env.ROLETRIM === '0')`, catch returns true);
`test-defaulteq-b.js` browser audit updated to pin the fixed
expression (browser-unset ON, node unset/=1 ON, =0 OFF).
Node semantics unchanged, so the 16/16 equivalence corpus
stands without re-run. Findings line above becomes [fixed]
on landing. Note: journey r350 concurrently used band
210101-210108 in a different harness (disclosed, paired
within-arm equivalence unaffected; do not reuse 210101-116).
