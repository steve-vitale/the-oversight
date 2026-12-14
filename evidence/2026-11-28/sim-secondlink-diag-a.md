# sim-secondlink-diag-a — why the village stops at one link (Loop A run fleshout-20261128T1136Z)

**Arm:** sim-secondlink-diag-a · **Loop A run:**
fleshout-20261128T1136Z · **Axis:** scale-onramp (the scale wall)
**Type:** DIAG (instruments + evidence only — no game-code fix
lands; no lever flipped; no default changed)
**Prereg:** `evidence/2026-11-28/sim-secondlink-diag-a-prereg.md`
(frozen 2026-11-28 ~12:00 UTC, before any judged sim)
**Branch:** `sim-secondlink-diag-a` (worktree
`~/workspace/worktrees/sim-secondlink-diag-a`).
**Commits:** (prereg) 934f13021; (instruments + proof,
18/18) bb335b49; (evidence + corpus) this run — see closeout.
**Band:** 113701–113708 (fresh — see prereg §5: 0 hits in
`evidence/**/*.md` per seed; the 113702 all-evidence hits are
incidental numbers, not seed usage), competent verbatim,
default env, 150d death-aware.
**Corpus:** `evidence/2026-11-28/perseed-secondlink-diag-a-arm/`
(16 per-seed JSONs: 8 ON + 8 OFF) +
`evidence/2026-11-28/secondlink-summary-secondlink-diag-a.json`.

## Verdict: DIAG-GO

| Bar (§3) | Result |
|---|---|
| Pool floor (≥6/8 alive day 80) | 8/8 — met |
| Classification completeness (0 seeds UNCLASSIFIED, 0 villages `unknown`) | 8/8 seeds classified; 44 villages classified (34 staged-and-lost, 10 never-staged, 0 raised, 0 unknown) |
| Reconciliation (staged tele events match snapshot transitions) | 179/179, 0 irreconcilable |
| Neutrality (ON vs OFF, days + standing) | 8/8 + 8/8 |
| Instrument errors | 0 |
| Determinism (one seed re-run byte-identical) | 113701, byte-identical |
| Mechanism answer | written (§0, per-seed §1) |
| Staging sniff (regional ≥1 seed + links ≥1 seed) | pass (regional 8/8, links 8/8) |

## §0. The answer, in plain words — the contradiction resolved

Scalerank and the Nov-10 secondlink diagnostic disagreed
about the mechanism, and on current master the Nov-10
reading wins outright — with the proof now captured
directly instead of by elimination.

**The first link is a gift, not an earned bond.** On all
eight seeds the village's one link arrives as the System's
stage-3 ladder reward (`_ladderRewardLink` →
`_formLink`), proven by the `_formLink` caller stack on
every seed — not by elimination, by capture. The System
says it aloud each time: "Word of Haven's standing
reaches Emberhold before any speaker does — they send word
back: they will bow to Haven." A named villager carries
the news home ("Diana brings it home: Emberhold bows to
Haven — one organization, us primary. Tribute: 4,000
kcal/week."). Scalerank's reading — that the one link
"arrives through a villager raising the idea and the bot
accepting it" — does not survive the instrument: on this
band `proposeLink` was never called (0 calls),
`acceptLinkRaise` was never called (0 calls), and no
raise was ever accepted. The one raise staged for the
first-link village on most seeds expired before the grant
arrived (1–3 stagings per seed, all pre-grant, all
expired); on 113707 no raise was ever staged for the
granted village at all.

**The second link is asked for constantly and never
answered.** Villagers raised the idea of a second link
169 times across the band — Thornfield raised 15 times on 113701
alone (45 snapshot-days with the ask pending), Stonebridge
raised 21 times on 113705 (58 snapshot-days) — and every single
ask died the same way: 163 expired after three days
unanswered, 6 still sitting unanswered when their
villages died. Not one was accepted. Not one was even
refused. Nobody said no — nobody was ever asked in a way
that could be answered. The listening half, measured in
judged corpus this time (not a scratch probe): the scholar
held 1,129 conversations across the band and took ZERO
turns in any of them. On 444 days a raise was pending;
440 conversations happened on those pending days — and
took zero turns. The conversation opens, the scholar
walks straight out, the ask expires three days later.
Competent verbatim talks to one random villager a day and
leaves; that is the whole answering mechanism on the
plain road, and it answers nothing.

**The five candidate mechanisms, separated:**

1. **The drive never proposes a second link — TRUE, and
   measured.** `proposeLink` 0 calls, `acceptLinkRaise` 0,
   `declineLinkRaise` 0, on all 8 seeds. Competent has no
   propose verb at all (grep-verified before the run).
   There is nothing to refuse because nothing is ever
   proposed.
2. **Proposals are made but refused — FALSE.** Zero
   proposes, zero counters staged (pendingCounter 0 days
   on all 8 seeds), zero declines. The refusal band of
   the courtship (score 35–54) is never even reached.
3. **The scalerank gate blocks it — NOT AT FORMATION.**
   The gate cannot block a link from forming, only a
   polity from qualifying — and the downstream check
   agrees: max seasoned links 1 (5 seeds) or 0 (3
   seeds), polity ever 0/8. The gate is the wall *after*
   the links; the missing links are the wall *before* it.
4. **The village never meets a second candidate
   (perception) — FALSE as the binding cause.** The
   village knows plenty: 5–7 villages in the region roll
   per seed, the scholar knowing 3–6 by end. Only 10 of
   44 candidate villages were never staged, and all 10
   were gated on `no-build-standing` — known, but nobody
   who knew them carried the standing goal. Perception is
   not the choke; the raiser pool is thin, and the
   staging pipeline still fired 179 times anyway.
5. **The first link consumes the capacity — FALSE.**
   Staging does not collapse after the first link; it
   grows: 32 stagings before the first link formed, 147
   after; 65 eligible-raiser-days before, 422 after.
   There is no link-count gate in the staging path
   (code-read, prereg §1), and the numbers agree — the
   village keeps asking more often after its one link,
   not less. (The one place raises do stop: for the
   linked village itself, by the unlinked-gate in
   `stageLinkRaise` — as designed, not a capacity
   effect.)

So the wall on the plain road is exactly one mechanism:
**the ask is staged and the answer never comes.** The
village's diplomacy is one gift from above plus ~170
invitations from below, all left to expire. Linkdrive
already proved the other side of this coin on its band:
answer the raises in conversation and links form
(2–6/village, realms 6/8). The plain road has no
answering at all.

## §1. Per-seed table

firstLink = the single link (day, village, provenance).
stagings = link-kind stagings (second = stagings after
the first link formed or for another village). fates are
all `expired` except the pending-at-end counts shown.
elig = eligible-raiser-days. talk = talks / turns, with
turns-while-pending in brackets.

| seed | days | end | firstLink | stagings | second | fates | elig | lottery | talk | reconcile |
|---|---|---|---|---|---|---|---|---|---|---|
| 113701 | 150 | survived | village_0 (Emberhold) d20 ladder | 30 | 29 | 29 exp + 1 pend | 73 | 29/73 | 150t / 0 [0] | 30/30 |
| 113702 | 149 | lost | village_2 (Thornfield) d35 ladder | 28 | 27 | 28 exp | 71 | 30/71 | 145t / 0 [0] | 28/28 |
| 113703 | 150 | survived | village_0 (Emberhold) d25 ladder | 8 | 7 | 8 exp | 24 | 10/24 | 150t / 0 [0] | 8/8 |
| 113704 | 150 | survived | village_1 (Stonebridge) d40 ladder | 21 | 20 | 20 exp + 1 pend | 65 | 25/65 | 149t / 0 [0] | 21/21 |
| 113705 | 150 | survived | village_0 (Emberhold) d33 ladder | 36 | 35 | 34 exp + 2 pend | 112 | 42/112 | 154t / 0 [0] | 36/36 |
| 113706 | 85 | lost | village_1 (Stonebridge) d36 ladder | 12 | 10 | 11 exp + 1 pend | 30 | 12/30 | 86t / 0 [0] | 12/12 |
| 113707 | 148 | lost | village_1 (Stonebridge) d44 ladder | 14 | 14 | 14 exp | 39 | 15/39 | 145t / 0 [0] | 14/14 |
| 113708 | 150 | survived | village_3 (Ashford) d20 ladder | 30 | 27 | 29 exp + 1 pend | 73 | 33/73 | 150t / 0 [0] | 30/30 |

Band: 179 stagings (169 second), fates 173 expired + 6
pending-at-end, 0 accepted, 0 refused, 0 countered.
Villages: 34 staged-and-lost, 10 never-staged, 0 raised,
0 unknown. First-link provenance: ladder 8/8.
`_formLink` calls: 1 per seed, all via
`_ladderRewardLink` (stack-captured). `proposeLink` /
`acceptLinkRaise` / `declineLinkRaise`: 0 calls band-wide.
`pendingCounter`: 0 days on all 8 seeds. The first
accord — staged by the ladder grant — sits unanswered
49–132 days per seed (competent never answers accords;
answermail's territory, not this arm's).

Wall: wins 0/8, national 0/8, regional 8/8, median survival
150d (days 150/149/150/150/150/85/148/150). Wave-4 bar 8/8,
wave-5 bar 5/8. Seasoned links max 1 (5 seeds) / 0 (3
seeds). Polity ever 0/8. (The analyzer's `wall.table`
field counts wins, not lesser-seat offers — this arm
carried no table-timeline instrument, so no lesser-seat
count is claimed for this band; scalerank measured
lesser 8/8 on its band.)

## §2. Village assessment — the diagnostic in plain words

Eight villages, each holding exactly one friendship —
one other fire that bowed to them early, granted by the
System when their standing crossed a line, not earned by
anyone asking. And meanwhile, all around the fire, their
own people keep bringing up the next friendship: 169
times, someone who knows another village says "we should
link with them — we'd be stronger together." The ask is
put on the table, written down as a thing to talk about.
And three days later it is gone, unanswered, because the
scholar never sits down long enough to hear it. The
villagers are not shy. They are not ignorant — on 113708
the scholar knows six fires by name. They ask, and the
asking itself works fine: the staging fires, the line is
spoken, the talk request is written. What doesn't work is
the answering: the player never takes a turn in a
conversation, and the one link the village holds arrived
before any speaker did.

- **113701 — the loudest asker.** Survived, 150d, standing
  735 (the band's highest). Thornfield was raised 15 times
  across the run — "I've heard good things about
  Thornfield" pending on 24 snapshot-days, "Word is Thornfield
  holds together" on 21 — and every ask went unanswered
  (29 expired, 1 still pending when the run ended). The
  village's one bond is Emberhold, granted day 20.
- **113702 — the long goodbye.** Lost day 149, one day
  short of the horizon. 28 stagings, all expired. Its
  link (Thornfield, granted d35) seasoned — one of five —
  and still the village died with one bond and 27
  unanswered asks behind it.
- **113703 — the quiet one.** Survived, 150d. Only 8
  stagings on the whole run — the thinnest asking on the
  band (24 eligible-raiser-days) — and all expired. Two
  villages never staged at all, both gated on nobody
  carrying the standing goal.
- **113704 — the patient one.** Survived, 150d. 21
  stagings, 20 of them second asks. Its link seasoned.
  The Red Table asked 10 times; nothing came of any of
  them.
- **113705 — the most persistent.** Survived, 150d.
  Stonebridge was raised 21 times ("I've heard good things
  about Stonebridge" pending on 37 snapshot-days, "Word is
  Stonebridge holds together" on 21) — the single most
  repeated unanswered ask on the band. 112
  eligible-raiser-days, the most asking, the same
  silence.
- **113706 — the short life.** Lost day 85, the band's
  earliest death. 12 stagings in 85 days; three villages
  never staged, all gated on the standing goal. Its link
  seasoned before the village fell.
- **113707 — the pure case.** Lost day 148. Its granted
  village (Stonebridge, d44) NEVER had a raise staged for
  it — the link arrived with no villager ever having
  asked for it. The purest proof that the first link is
  a grant, not a courtship outcome.
- **113708 — the fullest map.** Survived, 150d. Seven
  villages in the roll, six known to the scholar, one
  linked (Ashford, granted d20). 30 stagings, 29 expired
  and 1 still pending at the end. Perception is not the
  choke here — the village knows everyone and binds no
  one.

What they knew: every village reached regional, wave 4 on
8/8, wave 5 on 5/8. What was missing: a second link of
any kind — and behind it, a single answered conversation.

## §3. People check — transcripts read

Three seeds read in full (raise lines + formation lines
+ system scale lines): 113701, 113705, 113708. The talk
is coherent and the asking has a voice — and the
answering has none:

- **The grant reads as a gift, honestly.** "Word of
  Haven's standing reaches Emberhold before any speaker
  does — they send word back: they will bow to Haven."
  The line does not pretend anyone earned it; the System
  says the standing did the talking. Then a named
  villager carries it home ("Diana brings it home:
  Emberhold bows to Haven — one organization, us
  primary. Tribute: 4,000 kcal/week. The relationship
  starts at trust 30. Everything from here is earned.").
  The last sentence is the irony the whole diagnostic
  turns on: "everything from here is earned" — and then
  nothing more is ever earned.
- **The asks read like people, and the r248 variety
  pools ARE working.** Three rumor variants rotate now
  ("I've heard good things about X", "Word is X holds
  together", "They speak well of X wherever I've asked")
  — the Nov-10 single-template complaint is fixed in
  the voice. But every raise on these seeds still cites
  rumor: the lore these villagers hold is secondhand,
  and the line is honest about that. No visit or
  seen-nearby raise appears on any seed read — nobody
  has actually been to these fires.
- **The same ask, forty-five times.** On 113701
  Thornfield is proposed, in so many words, across four
  months — and the village never once hears an answer.
  That reads as a real social wound (a question left
  hanging for a season), not a number. A player watching
  this would feel the village asking and being ignored —
  by their own scholar.
- **Nobody at the fire ever talks about the climb.**
  Confirmed again on this band (scalerank §3, linkdrive
  §6): the System narrates the nation prod, traders
  narrate foreign realms, and the fireside pool never
  mentions binding another fire. The raise lines ARE the
  villagers' climb talk — and they are the only place it
  lives.
- No robotic villager behavior was flagged by this arm's
  corpus beyond the template repetition above; the
  sense-test gap is the unanswered mail, not behavior.

## §4. Reachable / fun / winnable — the scale leg

- **Reachable: YES for the lesser seat, NO for the full —
  and now the why is measured twice over.** The TABLE.md
  target holds on scalerank's band (lesser 8/8); this arm
  carried no table-timeline instrument, so it claims no
  lesser-seat count of its own — and sitpolicy proved
  sitting 3/3 where the seat is reached. The full seat is
  unreachable on this band because no polity ever qualifies
  (stage 0 on 8/8): the scale bar binds before the court,
  the rung, or the answer can even be tested — and the polity
  never qualifies because the second link never forms,
  and the second link never forms because no raise is
  ever answered.
- **Fun: the asking works, the answering doesn't exist.**
  The raise lines vary now, the grant is voiced, the
  asks repeat like real persistence. But a 150-day run
  in which the village asks 169 times and is answered
  zero times will read to a player as the game ignoring
  its own people — because on the plain road, it is.
- **Winnable: unmeasured, not disproven.** No seed won
  (0/8). The road TO the seat is now measured to the link:
  one granted link, no polity, no nation. The win itself
  needs a sitting policy or a player; this arm does not
  claim the win is impossible.

## §5. The never-staged ten (which gate blocks staging)

All 10 never-staged villages share one dominant gate:
`no-build-standing` — on every raiser-day when the
village was known and unlinked, the villagers who knew
it did not carry a `build_standing` goal weight ≥ 1.
Band-wide gate census (raiser-days): no-build-standing
6,804; no-lore 2,948; talk-blocked 852;
all-open-cooldown 756; trust<20 589; has-pending 524;
all-known-linked 413. Two readings, both true (same as
Nov-10): (a) the staging pipeline is NOT starved — 487
eligible-raiser-days band-wide, lottery passing on 196
of them, 179 stagings actually fired; (b) the pool of
possible raisers is thin — most villagers never carry
the standing goal, and most villagers know only one or
two villages (often only the already-linked one).
113703 is the pure case: 8 stagings all run, two
villages never staged, both gated on the standing goal.

## §6. Metric review

- Frozen bars held; no re-scoring. The pool floor was
  exceeded (8/8 alive day 80, not the 6/8 floor) — the
  band is healthy, which makes the stage-0 result
  stronger: these are not dying villages failing to
  climb, they are surviving villages that never start.
- The prereg's falsifier did NOT engage: no seed's first
  link formed via an accepted raise, and no second raise
  was accepted anywhere. The Nov-10 shape holds on
  current master with the provenance now captured
  directly — the contradiction resolves to Nov-10, 8/8.
- The `stageLinkRaise` wrap is dead as documented (0
  stageCalls on all seeds — `npcLinkRaiseTick` calls the
  closure, not `G.stageLinkRaise`). The verdict never
  depended on it (staging is read from tele events +
  snapshots, which reconcile 179/179), but the wrap's
  zero is not evidence of zero stagings — recorded here
  so a future reader doesn't mistake it.
- **Analyzer labeling artifact (mine, recorded
  honestly):** the summary's `wall.survivors` reads 0
  because it checks `endReason === 'horizon'`, while
  this driver's endReasons are `'survived'` /
  `'village-lost'`. Five seeds survived to day 150
  (113701/113703/113704/113705/113708); the per-seed
  list is authoritative, not the field. A future
  analyzer should count `'survived'` too.
- **Determinism wrinkle (mine, recorded honestly):** the
  first determinism re-run used a different RUN label
  (`secondlink-diag-a-determinism`), so `cmp` differed
  at exactly one field — the run name I had changed.
  JSON comparison confirmed everything else identical;
  the re-run was then repeated with the SAME run label
  and `cmp` reported byte-identical. The corpus file
  in place is that byte-identical re-run.
- Coverage: daily snapshots carry the full census block
  on all 1,119 ON-leg snapshots (149+148+149+148+149+82+
  145+149; OFF leg carries no snapshots by design). The
  `talk` block read cleanly on every snapshot (0 accessor
  failures). The `_formLink` wrap captured all 8
  formations with caller stacks.
- **Instrument note (new, for the next arm):**
  `_formLink` performs NO target validation — a direct
  call with an unknown village id still returns a link
  object (found by the proof test's bogus call, which
  formed `link_mgpsphcf557` for `'nowhere-village'`).
  Not a live defect path: the only in-game callers
  (`proposeLink`, `answerCounter`, `answerRaid`,
  `_ladderRewardLink`) all validate the village first.
  Filed here, not chased — the proof test pins the
  behavior so a future reader knows it is known.
- **Telemetry deviation check:** NOT run by this worker
  — coordinator step (loop body §10). The corpus glob
  for it is
  `evidence/2026-11-28/perseed-secondlink-diag-a-arm/*.json`
  with metrics national,table,wins,exiled against
  `hidden_files/telemetry-baselines/scale-wall.json`.
  Expected: national/wins LOUD at 0 (same regime
  artifact the census reported — competent verbatim, no
  seat stack — baseline NOT to be rolled without the
  coordinator's verdict).
- Convergence: scale-onramp is **not converged** — the
  blocking mechanism is now named with direct capture
  (one ladder-granted link; 169 raises staged and lost
  unanswered), but nothing has moved it on the plain
  road. The axis stays open.

## §7. Next arm (named from this proof — sketched, not built)

**Isolated raise-answering (the answer-the-mail effect,
raise path only).** Linkdrive proved answering raises in
conversation forms links — but it also proposes directly
and tends weekly, so the raise-answering effect alone
was never isolated. The next arm: competent + a policy
that answers pending link raises in conversation ONLY
(`link:accept` when the raised village is
courtship-ready as-primary, `link:decline` otherwise;
at most one raise/day; NO direct proposes, NO tends,
NO counter/accord/national answers) — same band
113701–113708, 150d death-aware, paired before/after
on identical seeds. Primary: second links formed via
accepted raises (bar: ≥4/8 seeds form ≥1 link via
raise, vs 0/8 here); secondary: raises accepted vs
expired, polity qualification. GO/NO-GO per the
pre-registered bar. If it goes, the plain road gains an
answering without the linkdrive's proposing/tending
costs; if it fails, the wall is in the courtship
itself (scores, counters, the 35–54 band) and not in
the conversation. The thin-raiser-pool question (§5:
`no-build-standing` 6,804 gate-days) stays second order
behind the answering problem — the pipeline fires 179
times without it.

## §8. Blanks filled / documented

**Filled:**
- scalerank §7 arm 1 (the second-link diagnostic): **the
  contradiction is resolved with direct capture.** First
  link = ladder grant 8/8 (stack-proven); second raises
  staged 169, fates 163 expired + 6 pending-at-end, 0
  accepted, 0 refused. Scalerank's raise-accept reading
  of the first link does not hold on current master.
- The listening half, in judged corpus: 1,129 talks, 0
  turns; 440 talks while a raise was pending, 0 turns.
  The Nov-10 "never asked" outcome is re-measured, not
  re-asserted.
- Capacity mechanism falsified: staging 32 before / 147
  after the first link; eligible days 65 / 422. The
  first link does not consume the capacity to raise.
- Perception mechanism falsified as the binding cause:
  5–7 villages known per seed, 1 linked; only 10/44
  candidates never staged, all on the standing-goal
  gate.

**Documented, still open:**
- **National (the beat):** staged on 0/8 — the polity
  never qualifies, so the beat never stages. The next
  arm is the isolated raise-answering (§7), not
  answercourt: there is no beat to answer yet on the
  plain road.
- **The first accord:** staged by the ladder grant,
  unanswered 49–132 days per seed. Answering it is
  answermail's territory (already measured: GO on
  seasoning); the accord is not this arm's wall.
- **Thin raiser pool:** 10 never-staged villages, all
  `no-build-standing`; 6,804 gate-days band-wide.
  Whether more villagers should carry the standing
  goal is a design question for the build arm — second
  order behind answering.
- **Fireside climb talk:** nobody at the fire talks
  about the realm or the court; the raise lines are the
  only villager voice for the climb. (Findings backlog;
  census §7 arm 3 family.)
- **`_formLink` has no target validation** (proof-only
  finding, §6): a direct call with an unknown id still
  returns a link object. All in-game callers validate
  first; filed, not chased.

## §9. Findings backlog (for the coordinator's sim-findings.md)

- The first link is a ladder grant on 8/8 seeds
  (stack-proven) — the village's diplomacy starts as a
  gift, and the second link needs an answering. Next arm
  §7 (isolated raise-answering).
- `_formLink` returns a link object for an unknown
  village id (no target validation; in-game callers all
  validate first). Proof-only finding; filed, not chased.
- The first accord sits unanswered 49–132 days per
  seed on the plain road — answermail territory, already
  measured; noted for the tracker, not a new arm.
- The climb has no villager voice beyond the raise
  lines themselves (scalerank §7 arm 4 family, still
  open).

## §10. Files

- Prereg: `evidence/2026-11-28/sim-secondlink-diag-a-prereg.md`
  (commit 934f13021)
- Instrument: `scripts/secondlink-instrument-diag-a.js`
  (clone of `scripts/secondlink-instrument-20261110.js` +
  `_formLink` stack wrap + `talkTo`/`convoTurn`
  counters); driver:
  `scripts/secondlink-diag-a-driver.js`; analyzer:
  `scripts/analyze-secondlink-diag-a.js`; proof:
  `scripts/test-secondlink-diag-a.js` (18/18) — commit
  bb335b49
- Corpus: `evidence/2026-11-28/perseed-secondlink-diag-a-arm/`
  (16 per-seed JSONs: 8 ON + 8 OFF)
- Summary: `evidence/2026-11-28/secondlink-summary-secondlink-diag-a.json`
- Pilot logs: `/tmp/secondlink-diag-a-pilot-on.log`,
  `/tmp/secondlink-diag-a-pilot-off.log` (driver per-seed
  lines); determinism logs:
  `/tmp/secondlink-diag-a-determinism.log`,
  `/tmp/secondlink-diag-a-determinism2.log`
  (byte-identical)

## §11. Infrastructure

- **Heartbeat:** not applicable — this worker runs in a
  worktree owned by the coordinator run
  fleshout-20261128T1136Z; no separate registry entry.
- **Safe-commit index clobber** struck on BOTH commits
  (prereg + instruments): the committed files showed
  staged-deleted in the worktree index. Repaired via the
  ls-tree pipe both times; both commits verified correct
  (`git status` empty, `git diff HEAD` empty after
  repair, disk hashes == HEAD blobs).
- **Write flap:** none. No EPERM. No VM restart this run.
- **Git ops slow under load** (status/diff 12–30s);
  all state conclusions come from completed runs, never
  from timed-out empty output.
- **Determinism:** seed 113701 full-150d re-run is
  byte-identical to its pilot file. Proof test 18/18
  green before the pilot.
- **Sibling tree:** sim-secondlink-a (Nov-23, owner
  unknown, uncommitted changes) NOT touched, per brief
  — never read as a source, never committed into.
