# Journey — social life r363 (Lane B, leg 5)

Run `playtest-loop-2-20261212T2059Z`, base 643cf12e6. Prereg+
instruments 854dc288a before pilot. Pilot 244101–104, confirm
244105–108 fresh, ordinary, DAYCAP 140 (ended d61–116; 244104
lost d61, 244108 lost d69, rest table/over-other).

## Verdict: NO-GO on F6 only (1 dry line); RESUME-WINDDOWN GO 0/157

| Metric | Bar | Pilot | Confirm | Verdict |
|---|---|---|---|---|
| RESUME-WINDDOWN | 0 | 0/70 | 0/87 | GO |
| RECAP-TAUT | 0 | 0 | 0 | GO |
| M4-SPLIT conv | ≤12 | 3 | 6 | GO |
| DOOR-DILUTION | 0 sittings | 0 (serves 47) | 0 (serves 31) | GO |
| M12-NATIVE | max≤1,0,exits≥1 | 1/0/143 | 1/0/113 | GO |
| TRAIL | distinct≥6,max≤4 | 18/2 | 25/2 | GO |
| F6 dry | 0 | 0 | 1 | NO-GO |
| OUTING attempts | ≥4 | 54 | 27 | GO |
| BLOCKED-FORAGE other | 0 | 0/28 | 0/8 | GO |
| F5W | ≥1 | 2 | 2 | GO |
| RESUME-MISMATCH | confirm 0 | 0/70 | 0/87 | GO |

Q1 answered: the r353 winddown-quote fix holds in the wild —
0/157 resumes quote a goodbye (r353 pre-fix 34/181). Arm G
validated exactly 34/181 on the r353 corpus pre-panel.
Resumes now quote real memory: Sigrun's Reykjavík songs,
Catalina's burned farmhouse ("I'll mark it on your map"),
Sari's pantry promise ("The promise died, not the need").

## F6 miss attributed (no fix this run)

244106 Aroha (D-talk-request): "...Sorry, lost my train of
thought." after the player's orphaned shower-singing answer,
songs line served next press. Site: sayLine run-ledger/self
block fallback (convoDryLine) — the primary personal-answer
beat was ledger-blocked (shared pool, another speaker or an
earlier sitting), so the honest dry line served. 1 dry in
725 transcripts. A narrow fix needs exact-state reproduction
of which ledger blocked which primary; recorded as next-run
debt, not patched blind. Same family as endgame r361's
orphaned opener.

## Watches

Outing: attempts recovered pilot 54 (r353 28) but conversion
14.8% (kept 8; blocked-forage 28 — nothing-came 20, no-haul
6, combat 2; blocked-positioning 10, unexpected-action 6);
confirm attempts 27, conversion 44.4% (kept 12). Pooled
81 attempts, 20 kept, 24.7% — conversion volatile panel to
panel, attempts no longer collapsed. Q3: favors ask plenty;
the pilot leak is forage presses coming to nothing, not
asking. Invite-template: pilot 13 lines/3 skeletons/9 repeat
serves, confirm 11/3/7 — monotony unchanged, watch only.
Double-goodbye 0 pilot, 2 confirm (finished 59/96, Steve-
call). Confessions: confront 20/10, identity 4/1 — identity
supply up from r353's 0/1. Bonds proposed 65→108, all
villager-initiated; end bonds 64–98 / 50–66. Resume stubs
70→87.

## People check (333 pilot / 399 confirm transcripts)

Longest pilot (244103 Ines, 27 lines): haul favor → cache
secret → recap pressed, answers vary ("going in circles —
ask me something else") → storm-sense → other-villages news
naming Haven's deed → warm close. Resolves/plants/owes.
Longest confirm (244105 Adaeze, 28): remembered joke →
shyness confession → mother's advice → System-as-matchmaking
theory → ability confession ("I just... project calm") →
"This was good." Nits: driver recap loop; double YOU presses
with no NPC beat between (Adaeze); Sigrun plant-lesson resume
quoting a begging line (label/snippet drift, not settled/
winddown class); Catalina thin snippet ("I wish there was
more to tell. That's it.").

## Village assessment + convergence context (ordinary)

National 3/4 pilot (d58–85), 3/4 confirm (d58–88; 244105 sat
without national, 244108 national d58 then lost d69).
tableDone 3/4 + 3/4. Alive end 8/2/4/1 pilot, 5/10/8/1
confirm; fallen 14–16 in the bleeding villages. Feasts
8–16/village, moots 0–2. Social fabric dense even where the
village dies: lost villages still ran 69–84 conversations,
8–9 feasts. Ordinary context only — tableDone is not a
full-seat claim; endgame r361 full priced/sat 0/8 stands as
the convergence picture, unmoved by this leg.

## Reachable / fun / winnable
Social content reachable and coherent; villager-initiated
bonds dense; resumes remember real things now. Villages
routinely reach national+table under current defaults; losses
are survival logistics, not social collapse.

## Determinism / telemetry
244105 re-run identical modulo ms. Telemetry vs social.json:
LOUD l3.bonds/mootsConvened/gossipConvos disappeared — known
schema mismatch (r314–r353 class), explained, baseline NOT
rolled.

## Metric review (next run)
- F6: reproduce the 244106 dry block (which ledger, which
  primary) before any fix; keep bar 0.
- RESUME-WINDDOWN: keep binding 0 one more panel, then
  consider retiring to watch (0/157 first wild panel).
- Outing conversion pooled 24.7%: keep ≥25% watch pooled,
  not per-panel (14.8/44.4 swing is panel noise).
- Invite-template unchanged: pool widening is content work.
- F5W 2+2: thin but stable; keep ≥1.

## Infra
Registration for journey2-social-life timed out twice (240s,
900s) on the 16G+ evidence checkout under load; partial trees
self-removed. Adopted same-loop journey2-endgame tree (r361
merged+clean, heartbeat stale, heartbeated, ff to master).
Safe-commit index clobber on prereg commit, repaired ls-tree
-r pipe, diff empty. VM restart mid-pilot (hb loop restarted,
corpus intact). Registry reaper skips 14 consecutive on held
lock at pre-flight — holder was live sibling work.
