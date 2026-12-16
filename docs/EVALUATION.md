# Evaluating the player experience

Start with `node scripts/evaluate.js list`. Use `plan <suite>` to inspect the exact question, policies, seeds, command and limits before `run <suite> --out <fresh-path>`. The executable index is [evaluation-suites.json](../scripts/evaluation-suites.json). It coordinates existing tools; it is not another Game harness.

## Goals: is the whole game slipping? (2026-12-15)

Steve, 2026-12-15: "We need evals on entire game to ensure our goals aren't slipping. Do not game evals. Tests mean nothing without mutation proof."

`node scripts/goals-eval.js` runs the whole game on 16 goal seeds with both reference bots (classic `capable`, play-loop `playloop`) for 90 days, plus counterfactual arms of the same seeds: every human skill removed, every System ability removed, nobody able to go hungry, no garden. It reads each goal in [scripts/goals.json](../scripts/goals.json) off what happened in the world (who is alive, who went hungry, where the pantry's food came from, days of work, abilities held and used, who grew) and says met or not met. It writes `goals-report.md/json` and the raw runs with `--out`, and compares with [scripts/goals-baseline.json](../scripts/goals-baseline.json): a goal that was met and no longer is has **slipped**, and the command exits 1.

Each goal is Steve's own words, verbatim (test-goals.js checks the quote is in its source), one measure, and a threshold. `thresholdBy: proposed` marks a number that is our reading of his words, awaiting his call; `steve` means he gave it. A goal not met yet stays red and names the ledger item that owns it.

Rules, so the eval cannot be gamed:
- Thresholds are written from the words before measuring and are never moved to make a change pass. A changed threshold needs Steve's words or a recorded reason, with the reports before and after.
- The goal seeds (5001-5016) are a holdout: never tune on them. Calibration uses the screening seeds (`scripts/garden-calibrate.js` refuses an overlap).
- Measures read world outcomes, never a counter the code under test keeps about itself for the eval. Game source never refers to the eval or to mutants (test-goals.js checks).
- Counterfactual arms are experiments in `scripts/goals-probe.js`, not changes to the game.
- Ability use is the one measure read from the game's telemetry, because a cast leaves nothing else in the world to read. Only records written at the moment of the effect count (goals-probe.js `npcUses`): a combat-brain cast, a villager's subclass verb (`godpath_verb` with `who`), and `villager_ability_effect` when an ability that works without a turn changed a roll or a hit. Before 2026-12-15 the probe missed the verb casts and reported villagers using 19% of what they hold; counted honestly it was about 70-80%. test-villager-abilities.js proves each record is written when, and only when, the effect happens (a safe meal or a villager without the ability writes none); its mutants include an unrecorded effect and a probe blind to verbs.
- A goal measured on both bots is met only when it is met for each.

Mutation proof: [scripts/mutants.json](../scripts/mutants.json) lists mutants, each breaking one claim in the loaded game (`SIM_MUTANT`, in memory; files on disk never change), with the checks that must notice. `node scripts/mutation.js` runs each check without and with its mutant: **killed** (noticed), **survived** (the check is blind to it), **invalid** (the mutant did not apply, or broke loading instead of behaviour), or **baseline** (the check already gave that result). Every goal has a mutant: a met goal a breaking one that must flip it to not met; an unmet goal a positive control that makes it true and must flip it to met. A goal unmet in the baseline but met today may carry a breaking mutant instead, because mutation.js counts that mutant as killed only if the goal passes without it. A new test is not done until a mutant of the claim it guards is killed (test-mutation-harness.js proves the tool itself).

When to run: `goals-eval.js` after any gameplay change and before a push that touches `src/`. Write a new baseline (`--write-baseline`) only from a clean run with nothing slipped, and keep the report in dated evidence. Never re-baseline to make a slip go away: the slip stays flagged until it is fixed, or until Steve accepts it in his own words. The baseline today is the game before the 2026-12-15 garden revamp (frozen root 3766f83883, `evidence/2026-12-15/goals-eval/before90`). The revamp slips `skills-make-or-break`, `abilities-make-or-break` and `run-length` (`evidence/2026-12-15/goals-eval/README.md`). Survival goals read resident-days, and a Haven that scatters counts as lost: most Havens scatter before day 90, and counting the people who walked away as alive hid every survival effect. A goal with few runs per arm (the 8-seed long panel) needs a larger holdout before a slip is called real or noise. `mutation.js` after adding or changing a test or a goal.

## What we are trying to produce

Steve's recorded directions are the design reference: “Decisions, not chores”; “If you don't know, it doesn't show”; “It's about the village not the villager”; “Knowledge is the pity system”; and “The game should last 80-120 days on average.” See [Steve's answers](godpath/STEVE-ANSWERS.md), [directives](DIRECTIVES.md), [the coherence spine](COHERENCE-SPINE.md), and the November 15 survival record in [the lever register](SURVIVAL-LEVERS.md).

The desired experience is a comprehensible survival decision leading to useful knowledge, equipment and a build; a village whose people matter and retain their own identities through succession; increasing pressure that offers difficult choices; and an earned, playable ending. A test count, cast count or win percentage cannot establish this experience by itself.

The [consequence-report follow-up](../evidence/2026-11-28/consequences/README.md) separates actual original-campaign discovery from prepared night/raid eligibility controls. Its current regression/observer/input proofs establish narrow compatibility and paid recovery, not an earned palisade, ordinary-player comprehension or enjoyment. Older failed pilots and the old-source failure control remain attached.

The [food-recovery follow-up](../evidence/2026-11-28/food-recovery/README.md) starts from a naturally encountered food-loss bug. Real known/unknown Game contrasts and retained old-source failure establish the conservation rule; prepared trusted-touch checks establish actual prices, cancellation, immediate preparation saves and pre-test/post-meal Continue. Neutral maintenance is not a difficulty study. The original campaign retains its earlier loss and has no ending yet.

The [earned-evolution account](../evidence/2026-11-28/evolution-choice/README.md) links an actual earned-but-unreachable choice to its real effect, retained paid cultivation and saved identity. Prepared copies test both forms and deferral at both phone sizes; the unmodified original campaign proves attainment, choice, dawn food and later paid use. An urgent First Grave interrupted a separate warning replay; the isolated summary fixture declares its single prior-crisis marker instead of overwriting the story or treating repeated random runs as evidence.

The [work-refusal account](../evidence/2026-11-28/assignment-refusal/README.md) ties a real renderer exception to a parent-source failure control and actual Leave/deal/appeal inputs. Its trust-only prepared copies are distinct from the natural accepted request and4wood return in the [ongoing campaign](../evidence/2026-11-28/campaign-continuation/README.md). The neutral maintenance comparison retains review_required for its one-seed-per-policy scope even when all33metrics and state hashes agree. This does not become a difficulty or enjoyment claim.

## Choose the question, then the evidence

The [November 28 integration](../evidence/2026-11-28/integration/README.md) retains Muse's incoming journey/launch/scale/endgame drivers as named studies. The evaluation index below remains the main route. A historical study's exact HP/round goldens are source-bound. FLEEGUARD remains 41/9 on the combined source. Its incoming control reaches 50/0 after restoring tracked corpus data and fixing two parent gates that required obsolete child assertion totals. Those gates now require successful completion and the child's own positive, zero-failure result; their mechanic assertions and frozen numbers are unchanged. This fixes a false failure, not the combined game's nine diagnostic failures. Do not enable the default-off lever, rewrite its frozen numbers, or treat direct-call counts as human coverage to obtain a green summary. Reproduce a question on its frozen source, then use an explicitly declared same-Game contrast for a new claim. The new sitting policy is an additive named variant, not a silent replacement of the existing reference/livelihood controllers.

| Question | Canonical tool | What to inspect before deciding |
| --- | --- | --- |
| Did we break a known contract? | `check.js --quick`, then full `check.js` | Actual failures and changed rules; a green suite establishes regression safety only. |
| Can an informed strategy finish? | `campaign-screen` → `scorecard.js` | Every requested case, completed endings versus censored runs, village losses, run length, doors/builds and actual national shape. |
| What did a Game intervention change? | `balance-screen` → `balance-panel.js` on BOTH roots | All current contract metrics (currently 33), uncertainty, missing coverage, warnings, same-controller identities and individual causes. |
| What did a controller intervention change? | The same balance-panel runner and one frozen Game, explicit setting arms | Both manifests identical, all33 metrics, real action counts and exact reproduced cases. See [nearby-request study](../evidence/2026-11-27/controller-requests/README.md). This is separate from a Game-only comparison. |
| Does a small effect persist? | `balance-holdout` after freezing the intervention | 64 distinct eligible matched holdouts per declared policy, plus named job/region cohorts. Never promote the screening seeds into holdouts. |
| What did the bot attempt? | `feature-surface` → `coverage-surface.js` | Attempted calls, absent APIs and eligible opportunities. Truthy returns are not successes, and silence is not proof of dead content. |
| Did observation change the world? | `observer-neutrality`, plus `test-evaluation-tools.js` | Actual on/off state, outcomes and RNG. Scorecard collection must not initialize state. This qualifies the apparatus, not the game. |
| Can controls be used on a phone? | `phone-frame` actual browser recipe | Trusted touches, both heights, screenshots, costs, refusal, interrupted fight/Continue and loaded source bytes. |
| Can a new person understand it? | [Player observation protocol](PLAYER-EXPERIENCE.md) | Their stated expectations, decisions, confusion and actual outcomes. An agent familiar with source code is a separate walkthrough. |
| Can an installed player keep progress? | [Release checklist](RELEASE-CANDIDATE.md), OFFLINE/TIME-SETTLEMENT | Actual committed saves, install/update, stopped network, Continue and rollback. Emulation is separate from physical devices. |

The [day9–11 native journey](../evidence/2026-11-27/build-consequences/DAY-9-11-CONTINUATION.md) exposed an inaccessible response to village pressure. The [implemented phone follow-up](../evidence/2026-11-28/diplomacy/README.md) now tests the actual Place route, changed whole-portion quotes, refusal/payment, immediate bytes and fresh-context Continue at both heights. A natural paid agreement and damaged return stand separately from prepared eligibility contrasts. Application acceptance proves a future arrival record, not an arrival; cleared dead beds prove recovery work, not profitable harvest. Future pressure/raid efficacy needs a declared same-Game contrast. The remaining experience test is whether a person notices the consequence and chooses useful recovery without source guidance. Campaign wins and API-call counts cannot substitute for it.

## Run and interpret

```powershell
node scripts/evaluate.js plan campaign-screen
node scripts/evaluate.js run campaign-screen --out ../campaign-screen-<new>.json
node scripts/evaluate.js run balance-screen --root <frozen-baseline> --out ../balance-before-<new>
node scripts/evaluate.js run balance-screen --root <frozen-candidate> --out ../balance-after-<new>
node scripts/balance-panel.js compare --before ../balance-before-<new>/panel.json.gz --after ../balance-after-<new>/panel.json.gz --out ../balance-comparison-<new>
```

The comparison's `review_required` is a result to investigate, not a broken command to suppress. It deliberately returns exit 2. More wins do not cancel a food, community, gear or coverage warning. Small screens identify causes and cases; they do not establish small effects. `campaign-holdout` is an independent description of one strategy, not a Game-only causal estimate. The 8-god breadth proposal belongs to 256 runs, not a 16-run screen.

Contract revision `human-mortality-separation-2026-11-27` contains33 metrics. Ruling753's `villageDeaths` and per100-day counterpart retain their historical arithmetic over **all recorded deaths, including monsters**. Their labels now say so and they are neutral context: killing foes cannot be a mortality regression. New `humanDeaths` columns count only known `player:`/`villager:` death records, with unknown kinds, invalid counts or absent records staying null. They establish recorded human mortality, not residence or faction. Old31-metric studies remain unchanged and cannot be directly compared with this contract. Reobserve both roots under the same contract.

The scorecard separates proposed targets from Steve's quoted run-length intent. It now targets accepted distinct ability actions rather than merely filling six slots. Acceptance still does not prove damage, useful control, healing or economic value. Synergies listed on a build are held coverage. Pair a natural opportunity with an observed effect and a targeted contrast before claiming usefulness.

“Cooperative” contains lead realms, covenants and trade charters. Read `nationalShape` and real active links; never infer that a league was absent from `road='coop'`. The default reference, chaos, dark and league policies are informed strategies, not independent samples of ordinary human behavior. The livelihood profiles are mixed non-hunting strategies, not pacifists.

## Keep evidence honest

Example: the communal-reserve warning follows a written cause chain, not a new score. An exact campaign trace found empty communal stores despite residents eating their own catches. The mechanic proof uses actual meal settlement and a gift-withdrawal negative control; the prepared phone flow uses normal partial donation, Cancel, committed bytes and Continue. The matched33-metric screen checks compatibility because these bots do not read the warning. The remaining experience question is whether a person predicts scattering and chooses an effective contribution without help. [Evidence and limits](../evidence/2026-11-27/reserve-warning/README.md) keep those four claims separate. Increasing campaign wins would not answer that comprehension question.

- Freeze Game, collector, controller, configuration and Node identities. A changed controller requires an explicitly named controller experiment on the same Game. Copy the same controller into both Game roots before a subsequent Game-only comparison.
- Scorecard and coverage now share one bounded process runner: exactly one policy/seed per child, upfront validation, deterministic ordering, explicit requested/completed counts and retained timeout/corrupt-output failures. A timeout is missing evidence, never a loss, cap survivor or excluded difficult seed.
- Balance panels retain their source-bound cache and on/off controls. They now reject unknown command options (`--par`, not `--jobs`) and bound cases. Reuse only verified cache identities; never rewrite old report identities.
- Preserve nulls, unknown identities, absent offers, failed reads and unobserved opportunities. Endings, lost Table doors, engine losses, day-cap censoring and harness errors are distinct. A generic engine stop without an identified ending is not a completed campaign.
- Keep raw failed pilots. Publish summaries, manifests, selected trajectories and actual browser receipts; keep bulk per-case caches outside the repository. Every conclusion needs a named next action, a tradeoff and a test that could disprove it.
- Human/device entries have no automatic `run` implementation. The CLI refuses to manufacture clearance for them. There is no aggregate “quality score” and no automated lever adjustment.

`sim-harness.js` remains the only Node Game loader. `sweep-compare.js` is its per-case driver; scorecard adds whole-game end facts, balance-panel adds the contracted observer, and coverage adds an API call census. `sim-audit.js`, historical sweep variants and experimental policy files are retained for reproducing named old studies, not as competing release gates. Use a relevant diagnostic only to answer a written question that the main report cannot answer.

After changes, refresh the real neutral and phone proofs through their actual updaters, run quick/full, and follow the existing owner-review and ship-loop rules. Tool validity, campaign evidence, human playability and release safety must retain separate statuses.
