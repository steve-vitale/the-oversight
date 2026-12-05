# sim-prizeorder-b — evidence (prize voice ordering + sender)

**Verdict: GO** (frozen prereg bars A–F,
`sim-prizeorder-b-prereg.md` bba241f17 (pre-rebase 81ef1d273)). A person now reacts
AFTER being handed the thing, naming the sender the
announcement named. Build (2fc449701, [needs-eyes]; pre-rebase 0cbbdda14):
announcement-before-grant on scholar show prize, villager show
gift, and contest prize; arena recipient voice deferred past
the do.note announcement; broadcast opener sender-grounded
("The System sent me the X." scholar / "A viewer sent me the
X." villager — the villager announcement names a viewer, so a
System opener there would have been false); fan (already
announcement-first) and kill (no announcement) pinned
unchanged in proof. Default ON, `PRIZEORDER=0` exact old
order + old "They sent me" opener on every path. No
gate/cast/pool/roll tuning; fusion_pellet pool untouched.

Band 124701–124708 pilot + 124709–124716 confirm on pilot GO,
pooled 16 judged; fresh per prereg grep (only hit a data
value inside a standing199 per-seed JSON, not a seed band),
competent verbatim, 120d death-aware win-truncated horizon
(§10), substrate pinned both legs per prereg, FLEESTAY=0;
sole leg variable before PRIZEORDER=0 / after unset. Validity
clean: seed sets exact 16+16, env labels exact all 32 files
(before prizeorder `0`, after null, fleestay `0`), anchor
0cbbdda14 all files (pre-rebase build hash), 0 instrument errors. Pilot alone:
ordering after 33/33 vs before 0/33, broadcast voiced 9,
GO-pending-F (`prizeorder-b-pilot-analysis.json`). Analyzer
`scripts/analyze-prizeorder-b.js` pooled verdict GO-pending-F,
bars A–E true, notes empty; `--selftest` pass. Telemetry vs
scale-wall baseline: **recorder-refusal as expected**
(anchorCommit rows), exit 2, baseline never re-seeded. Proof:
`test-prizeorder-b.js` 33/33, inherited
`test-broadcastgrant-b.js` 51/51, `test-grantvoice-b.js`
62/62, `test-scholarprize-b.js` 41/41 (minimal opener/ordering
regex updates to the new default, same counts; old behavior
pinned under PRIZEORDER=0 in the new proof).

## Frozen bars — exact numbers (pooled 16)

| Bar | Rule | Result | Pass |
|---|---|---|---|
| A mechanism | voiced scoped ≥16 on ≥10/16, broadcast voiced ≥4, unvoiced explained | staged scoped ledger **199** (contest 168, arena 18, broadcast 13); voiced scoped **65** (contest 34, arena 18, broadcast 13) on **15/16** seeds (124716 staged 3 contest, all tier-gate silent); broadcast voiced **13/13** staged; unvoiced unexplained **0** (contest tier gate / cadence) | pass |
| B ordering | after 100% announcement-before-voice; before 0% | after **65/65**, before **0/65** — defect reproduced on every voiced scoped grant in the before leg, fixed on every one after | pass |
| C truthful | lines join ledger; opener sender = announcement sender; announcement present | all grant lines join exact both legs; broadcast opener System 12/12 scholar, viewer 1/1 villager; before-leg "They sent me" 13/13; announceMissing **0**; no tier word | pass |
| D identity | paired byte-identical except say text/order; sayDiff=0 | deaths/standing/peakWave/maxWave/scaleRank/villageLost/gameDays/won/endReason/pinDaily/takeLines/grantLedger identical all 16; gearLines identical arena-filtered; grantLines identical opener-normalized; tvLines identical multiset; sayDiff **0**, sysDiff **0** every seed | pass |
| E panel | communityLost delta = 0 | 0.0625 → 0.0625, delta **0**; every observed panel metric delta 0 (wins 0.9375=0.9375, national 0=0, village deaths/run 84.5625=84.5625); `prizeorder-b-panel.md` attached, review_required on not-observed rows only | pass |
| F sense-read | announcement then named person reacting, sender matching | pass, weaknesses below | pass |

Instrument note (disclosed, bar C): the driver's apGrantItem
ledger wrapper did not record the scholar `voiceSender`
argument (corpus ledger sender null on the 12 scholar
broadcast rows; villager viewer sender recorded). Sender
truthfulness was still judged two independent ways — ledger
isScholar + announcement-class pairing (presses vs viewer) —
and the wrapper is fixed in this commit for future arms. No
trajectory/ordering effect; corpus not re-run for a recorder
label. Grant suspects 20 after-leg, all benign on read: 17
Dead Phone "unsent" lines, 3 gearvoice spare-gift lines
("handed me the Starfall bow like it was nothing").

## Wall numbers (both legs identical — voice/order only)

| | national | table | wins | wave4 | wave5 | median surv | lost | max standing |
|---|---|---|---|---|---|---|---|---|
| before (PRIZEORDER=0) | 0/16 | — | 15/16 | 15/16 | 3/16 | 93d | 1/16 | 655 |
| after (default on) | 0/16 | — | 15/16 | 15/16 | 3/16 | 93d | 1/16 | 655 |

Scale wall unmoved, as a voice arm must leave it: 15/16
lesser-seat wins ~d90–106, standing pinned 199 on 7/16,
wave-5 trio (124702/709/711) at 300/275/655 still regional,
124714 lost d81, 1,353 deaths pooled (84.6/run). The show
economy inside that wall staged 456 ledger grants pooled
(contest 168, fan 131, kill 126, arena 18, broadcast 13).

## Sense-test (§4) — verbatim corpus moments

All 65 scoped moments read whole (announcement + voice pairs
in `prizeorder-b-analysis.json` samples).

- Scholar broadcast, sender now matching: 124701 d51 "📺 The
  System presses something humming into your hands: Wrong
  bandage…" → Busisiwe: "The System sent me the Wrong
  bandage. Look at it. Whatever it does, it hums like it
  already knows." 124705 d66 Fusion pellet again by
  television → Arnav gratitude ("I didn't expect this…
  I'll make it count for all of us") — pool residual stands.
- Villager broadcast, the band's only one (cast lock-in
  scholar-heavy this band: 12 scholar vs 1 villager):
  124707 d58 "📺 A viewer sends Sofia a gift: Spare battery.
  It belongs to them." → Sofia: "A viewer sent me the Spare
  battery. It scares me a little. I'll carry it anyway."
  Announcement, then reaction, sender named right — the
  exact moment the finding said read backwards.
- Contest: 124702 d49 "📺 The System presses something
  humming into Naran's hands: Worldbreaker Maul…" → Naran:
  "I won the Worldbreaker Maul. Thank you. Whoever's
  listening — thank you." d67 Onni, same maul, fear register.
- Arena: 124701 d39 "📺 You take a spear. Three waves. No
  rest." → August: "They handed me the Hunting spear. My
  hands won't steady. It isn't the weapon. It's what it's
  for." Note first, nerves after — reads as a person being
  handed a weapon on camera.

Weaknesses: (a) gratitude tail "Me. They picked me" after
contest wins (124702 Betty/Raj) still slightly misframes a
thing won as bestowed (grantvoice weakness c, unchanged);
(b) arena gratitude thanks an unseen listener (broadcastgrant
weakness c, unchanged); (c) villager broadcast staged only
1/16 this band — viewer-opener corpus sample is thin (proof
fixture + that one moment; ordering/sender logic identical
code path to scholar); (d) shared wonder idiom ("warm/hums")
unchanged. None break truthfulness or ordering; F passes.

## Village assessment

These villages win ugly and televised: 15/16 lesser-seat
wins, 1,353 deaths, standing to 655 yet never national — the
scale wall is exactly where scholarprize left it. Inside it,
456 grants landed and now every scoped prize moment plays in
human order: the System or a viewer hands the thing over on
camera, then the named person reacts, naming who sent it.
Who thrived: 124711 (standing 655, wave5, 140 deaths — the
bloodiest win) and the wave-5 trio; who died: 124714 (lost
d81, standing pinned 199). Blank filled: prize voice
ordering + sender truthfulness across scholar/villager/
contest/arena. Blanks documented, not chased: fusion_pellet
show pool, gratitude-tail framing, villager cast share.

## Metric review (§14)

Metrics held. Primary (ordering % paired, sender join,
identity) measured exactly the blank; before-leg 0/65 proves
the defect was total, not anecdotal, and after-leg 65/65 with
sayDiff=0 proves the fix is pure presentation. One instrument
lesson: ledger wrappers must record every voice-ctx field the
analyzer judges (scholar sender gap above) — announcement-
class pairing saved the bar, but record the field next time.
Convergence: converged for this blank — announcement-first
everywhere scoped, sender truthful, opt-out exact; remaining
items are pool/casting design questions, not another ordering
round.

## Residuals for coordinator (append to sim-findings)

- [fixed] broadcast/show prize recipient voice fired before
  the announcement; opener "They sent me" sender mismatch —
  announcement-first + sender-grounded opener landed
  sim-prizeorder-b (pooled ordering 65/65 after vs 0/65
  before, identity byte-identical, PRIZEORDER=0 exact old).
- [open] fusion_pellet in show-prize pool: reactor seed by
  television again (124705 d66) — canon pool, flag for Steve
  (unchanged residual).
- [open] villager show gift staged 1/16 this band vs scholar
  12/16 — cast-share lock-in bimodality (scholarprize
  residual, steve-call on casting shape).

Branch rebased onto master 3fdfacf99 before close (journey
r325/r326 evidence-only, no src overlap); proof re-run
post-rebase 33/51/62/41 green, analyzer selftest pass.

Convergence line: prize voice ordering converged (GO, default
ON stands). No push/bump/merge by worker — coordinator merges
--ff-only; [needs-eyes] on the build commit for the
player-visible voice/order.
