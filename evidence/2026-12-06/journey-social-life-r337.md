# Journey — social life r337 (Lane B, leg 5)

Run ID `journey2-social-20261206T0555Z`. Rotation-b read 5; writes 6
at closeout. Base `9e66f2074`. Prior social r328: NO-GO F5W only;
debts were F5W seed-lifetime, blocked-forage attribution, resume/
invite tally. Prereg: `journey-social-life-r337-prereg.md` (+ pilot
and Arm D amendments). No src/js change this run — the blank was in
the instrument, and it is now named and closed.

## Verdict: GO on every binding bar — F5W serves in the wild (2)

| Metric | Bar | Pilot | Confirmation | Verdict |
|---|---|---|---|---|
| RECAP-TAUT | 0 | 0 | 0 | GO |
| M4-SPLIT conv | ≤12 | 6 | 3 | GO |
| DOOR-DILUTION | 0 | 0 (serves 0) | 0 (serves 0) | GO, insufficient-data |
| M12-NATIVE | max≤1, 0, exits≥1 | 1/0/135 | 1/0/118 | GO |
| TRAIL | distinct≥6, max≤4 | 24/3 | 27/3 | GO |
| F6 dry | 0 | 0 | 0 | GO |
| OUTING attempts | ≥4 | 57 | 56 | GO |
| BLOCKED-FORAGE other | 0 | 0/18 | 0/18 | GO |
| F5W | ≥1 | 0 | **2** | GO |

Watch: outing conversion 19.3% pilot → 23.2% confirmation (watch
≥25% still missed); resume stubs 60→53, invite lines 11→9.

## F5W root cause: settled at the opener, re-ask never pressed

Seed-lifetime census (Arm C): 137 pilot funnel entries, favor state
seen only 'asked' in 3,144 dawn sightings, settledWhileAlive 0,
max seed age 7d, mean 3.06d. An ask_favor seed's favor never settles
while the seed lives — because settling happens AT the sitting
opener: convoFavorFollowup finds the need dead, marks the favor
moot, and speaks "Never mind X — we got it handled. Thanks anyway."
(11 pilot servings; engageBeat settled pool 1; cameThrough 8). The
F5W pool serves only on an alive:want re-ask after that opener,
which driver policy never pressed. Harness/policy attribution, not
engine absence — settled favors were serving all along through
other pools (F5-ALL watch tally now counts them).

Arm D driver probe: remember a settled opener for the sitting,
press alive:want once when the menu offers it (it appears only
after dlg:subject — v1 probe, checking only the last line, fired
0). Confirmation: probes 2, both served V2 named variants
("The creek water run — it's taken care of, I swear…", "The food I
needed — it's taken care of, I swear…"). F5W bar finally GO in the
wild; the dawn F5-REASK arm remains structurally blind
(settled-at-last-sight 0) and can retire next social run.

## Blocked-forage attribution (Arm A)

Classifier validated pre-panel on r328 corpus: 9/9, other=0.
Pilot+confirmation: nothing-came-of-press dominates (14, then 15 of
18). Stage detail: presses gather, but early haul is inedible/
unknown ("wood and green we cannot name yet"), haulKcal stays 0,
and delivery needs kcal>0 — honest scarcity/knowledge gating, not
a wedge. Blocked-positioning (20→17) is again the top outing
blocker overall; conversion watch miss stands.

## People check (384 pilot / 325 confirmation transcripts)

Longest sitting (45894 d18, Jasper): confession arc resolves —
deflect, evidence, admission, "I told you the truth… it's told" —
then party invite accepted with character ("I'm not carrying your
stuff"). Settled-opener sitting (45893 d12) flows naturally into
naming debate and a warm close. Nits: resume openers are frequent
(53–60) and sometimes quote a mismatched settled line inside the
resume ("never finished talking about that foraging help… 'Never
mind the creek water run…'"); driver pressed investigate-bribery
5x in one sitting (policy loop, NPC answers stayed honest and
varied). Bonds: 109 villager-proposed pilot, 38 accepted;
confessions with 0 double-sittings; funeral feasts mended links.

## Village assessment (plain words)

No village reached day 140. 45893 ended d90, 4 alive, 17 fallen,
trust 76–91. 45894 healthiest: d99, 11 alive, trust 91–96, Marta
carrying 5 abilities and proposing 13 bonds. 45895 lost d81, one
survivor (Nino, trust 55), 14 fallen. 45896 d93, 5 alive, trust
81–98. Social fabric held — feasts, bonds 55–109 per village at
end — hunger and the wild did the killing, not isolation.

## Reachable / fun / winnable

Social content reachable and coherent; conversations resolve,
plant, or owe. Settled-favor re-ask now proven reachable in the
wild, not just staged. Winnability: villages ending d81–99 is a
survival-pressure datapoint for other legs; trust stayed high
where people lived.

## Determinism / telemetry / proofs

Seed 45893 re-run identical modulo `ms`. Telemetry vs social.json:
LOUD lines are schema mismatch (baseline l3.* keys absent from this
driver's JSON shape; same class as r314/r328), explained, baseline
NOT rolled. No src/js change; targeted proofs r328 set re-run.

## Metric review (next run)

- Retire dawn F5-REASK arm (structurally blind, 0 settled-at-last-
  sight across r328+r337); keep Arm D probe + F5-ALL tally.
- DOOR-DILUTION serves=0 two panels running — insufficient-data;
  check whether door reframe serves at all under current policy.
- Resume-opener frequency/mismatched quote: watch; stub count is
  now native (53–60/panel).
- Outing conversion watch (<25%): positioning 17 is the lever.

## Infra

Registration queued ~10 min behind Lane A (registry contention);
reap SKIP (registry lock, 4th consecutive — holder not identified).
Safe-commit index clobber once, repaired via ls-tree pipe, diff
empty. Heartbeat skipped twice on registry lock; hbloop 9-min.
