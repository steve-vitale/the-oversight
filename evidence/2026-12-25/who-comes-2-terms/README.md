# Terms for the second who-comes 16 on 74981-74996 (w10, written 2026-12-25, before any run)

**Direction, for every figure: A is the base (old), B is the candidate
(new). Every difference is B minus A.**

The question: without the package's famine part, do the changes to who
asks to join Haven and how they are answered (group 2), with the words and
the join log (group 3), make Haven clearly worse than the confirmed base?

The first who-comes 16 (evidence/2026-12-25/who-comes-results) found no harm
but 39 asks again by the same person for the same reason. The lead
(2026-12-25): after a no, a person asks again only when something in their
own life has changed (c5db7e9f0f). The first 16 stands for the version it
measured; this 16 measures the branch with the rule.

The package 64 (evidence/2026-12-25/package-holdout-results) was blocked on
play-loop resident-days. It was tested as one piece. The lead split it
three ways (2026-12-25): group 1 changes neighbour famine and is held until
the coming food changes land; group 2 changes who applies or is refused;
group 3 is neither. This 16 judges groups 2 and 3 together without group 1.

## Arms

- A: lead/next 12b2eed1e9 (batch 36), as confirmed by the lead.
- B: agent/w10-pkg-nofamine 9b14f87c64 (src as at c5db7e9f0f). It is the package (fcfc20d924) merged
  with lead/next, with group 1 reverted whole: 0cb7948786 (every
  neighbour lives its days while Haven is away; Haven knows only what it
  heard) and 8a3b2923b1 (an unvisited village feeds itself). Nothing in B's
  src or bots reads knownFamine, heardFamine or liveFarDays. B's src differs
  from A's in 12 files: membership, villageAgency, betrayal, hierarchy,
  roads, ledger, safetynets, comms, havenLife, app, migration.json, and in
  game.js only villagerExpectedDaily's optional days-settled argument
  (a323a07bb8).
- B also carries one test follow (ffd0b7b18e, test-join-pushes after w16's
  save change; no game code), the roster test's removal (e12ce1dae3), and
  the re-ask rule (c5db7e9f0f, membership.js only).
- Group 2 in B: 475757c265, d2a159e2b3, bede90249f, ccdc7a2ac1, 068e1463c2,
  5af797f6f5, 50547f5452, a323a07bb8, with the two refusal fixes written on
  its card (0b6c3e9d5d, fcfc20d924).
- Group 3 in B: 25c890ac8f (join log, observation only), e02b555fe7 (joins
  leave the source tally; nothing read it), 76e0752ed9 (the petition card's
  food words). The package's naming-rite and roster-card changes give way
  to base's own (base already refuses a use-name in use; base's roster card
  is "felt, not named"), so they are in neither arm as the package wrote
  them. The lead agreed (2026-12-25).

## The bot: changed for the package, and base plays with it too

- One scripts/policies/playloop.js in both arms, blob 2f331e9b65cacccd39d21b1393db9ca0803602d4: base's own
  file with the package bot rules (726786f75e: the petition vote counts the
  petitioners in, 8256c20bcf; the join answer is the card's own, read from
  the answer field when the card has one and from its words when it does
  not, 3659cb485d / 3e243d5b81; w9's lair-loop fix), joined by git
  merge-file with ae55464812's file as the common ancestor. The merge was
  clean.
- The bot was changed for the package. Base plays with it too, so the arms
  differ only by the game.
- capable.js: base's file in both arms (blob 8c70d57904).
- Both roots are slim: src, index.html, manifest.json, scripts/sim-harness.js,
  scripts/lib and scripts/policies, with playloop.js replaced.

## Seeds, bots, observer

- Seeds 74981-74996, 16 seeds, never run before on any root.
- Bots play-loop and capable. Varied landing, 120 days; a won run ends early.
- Observer measure10n (sha1 5b5d5e9274): measure10 (the package 64's) plus
  the naming rite (names asked, names refused as already answered to) and,
  new for this 16, what changed for each ask after a no (the ask's own
  since field, recorded read-only). One file for both
  arms. Read-only. Neutrality: on 74411 (play-loop, B's tree before the
  batch 36 merge, 7a55fb32fd) measure10n's output equals measure10's but the
  naming count (22 names asked, 13 refused). The since field added for
  this 16 copies a field the game already set on the ask; it calls nothing.

## Exposure first (read before the guards)

For each arm and bot:
- petitions shown, by cause, and how each ended;
- applicants by reason (famine, partner, name, ties, shortage, trouble),
  distinct people, and asks again after a no;
- answers: yes and no, and refusals;
- naming: names asked, names refused;
- asks again after a no: how many, days since their last ask, the same
  reason or a changed one, and what changed (since);
- cards the player answers per run (join and petition), and the busiest
  single day.

If B shows no more than one ask a seed that group 2 could have changed (no
new reasons, no answer that differs), the 16 cannot judge group 2 and that
is reported before any guard is read.

## The rule (the standard one)

B is blocked if, in either bot, either is clearly worse:
- resident-days per seed over the days both arms of a seed share;
- lost Havens per seed.

"Clearly worse": the paired 95% t interval over the 16 seeds (B minus A)
lies wholly on the worse side of zero. Wins moving either way are reported
and investigated, never a verdict alone. If it leans the wrong way without
being clear, 16 more seeds once (75001-75016), read together.

## Also recorded

Joiners by route, deaths by cause (residents and newcomers apart; own trip,
out with the bearer, at Haven), Haven's size on days 30, 60 and 90, meals
against need, begs. Raw outputs stay on D:/owtmp/w10; a README and a gzipped
summary are kept here.
