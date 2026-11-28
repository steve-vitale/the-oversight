# Run A, days 9–11: earned power, inaccessible diplomacy, actual crop loss

This is continued source-informed agent play on the preserved candidate, not a novice or human enjoyment study. The GitHub histories remain divergent and integration is awaiting the direction required by AGENTS.md. No runtime edit, merge, rebase, master change or publication was made during this continuation. The earlier checkpoint6 validation still applies to its own frozen source, not a prospective integration.

## Delivery judgement

**Do not hand this to Steve as ready.** There is a promising loop: a named person's errand develops a chosen keepsake, the keepsake develops a useful gift, and the gift changes actual garden work. But the game also directs the player to negotiate with a neighbor through controls that are absent from the active phone interface. That neighbor subsequently destroyed the investment. This is a concrete playability failure, more consequential than an unattractive menu.

The two crop losses stand. No crop, seeds, harvest, weapon, food or time was refunded; there was no rollback, injected favorable encounter or forced ending. The run remains on day 11, with 1,321 kcal, 100 health, 23% hydration and two clean litres. Both beds are dead and empty. Captures0018 (day9/t181) and0019 (day11/t0) preserve matching committed/live bytes before any unload, without a save helper.

## What the player actually did

| Native decision or action | Observed consequence | Limit |
| --- | --- | --- |
| Keep the gate; accept Zoltan Nagy | Chose fewer roaming things for ten days; the mushroom grower was admitted to travel, due day13 | These are decisions, not proof of reduced encounters or useful newcomer labor. Immediate saved admission/ledger state lagged behind the rendered choice until autosave. |
| Appoint Sofia caretaker | Paid16 ticks. Later native messages report Sofia watering and weeding, then bringing five wood and fetching water | Appointment alone was not counted as work. The later log and tended plot state establish execution; no caretaker harvest was observed. |
| Prepare a second bed | Paid120 kcal/64 ticks | The empty bed was deliberately held until the gift improved. |
| Cross the creek and reach Emberhold | Walked the bridge and reached world1,4; the actual generated village was there | No teleport helper. The native Walk home convenience was used for the return; it advances no world time in this run. |
| Attempt to interact at the neighbor | Active phone Map said only “You are here”; Place exposed no village conversation | A pure read of the engine card offered Sit & talk and Talk about the shared ground. Study was correctly gated below trust10; it was not yet an offered action. |
| Report the creek to Hannah | One paid tick; request completed; the Dog Tags demonstration added nine gift experience and Green Thumb reachedL2 | An actual report and earned level, not a grant. The run is source-informed. |
| Sow the two retained Blackberries; Cultivate | Sow16 ticks/two units; cast200 kcal/16 ticks. Both growing beds advanced eight days, next yield2 | Blackberry starts at180 days,171 remaining at day10 before another cast. The immediate sow/cast text exists, though surrounding NPC work is verbose. |
| Work a fresh patch on day9 |60 kcal/17 ticks;17 Muscadine Grapes/1,530 gross kcal plus vine; Perception6 and Trail Eyes tier1 | Different patches/yields are not a matched estimate of Green Thumb's causal gathering bonus. |
| Eat12 selected grapes; sleep | Actual meal1314→2400, twelve ticks. Shelter walk6 kcal. Dawn10:1498 kcal/100 health/31% hydration | Rested from midday, deliberately spending unused day time. This does not establish active-session pacing. |
| Drink; cast on day10 | One clean litre; hydration31→81. After the garden walk, cast1490→1290 kcal,16 ticks; Chickweed10→2 days remaining | Both plot effects and paid costs were immediately committed. No harvest yet. |
| Try the other Haven bushes | Two free depleted-patch refusals; no time/food charged | Forage sweeps a3×3 area. Standing bushes are not evidence of independent fresh stock; these are retained failed attempts, not successful gathering. |
| Eat five grapes and five cherries; rest again |800 kcal/ten ticks in total; after walking,2070 kcal at sleep. Dawn11:1321 kcal/100 health | Deliberately rested most of day10 to advance the crop, through native Sleep. The surviving original grape and Jewelweed remain carried. |
| Overnight raid from Emberhold | Both live beds trampled; actual crop IDs cleared/dead flags set; neighbor trust−10 | No harvest or profitable garden claim. Negotiation's absence is proven; a counterfactual prevention of this particular raid is not. |

The last meal row's payment is ten ticks; “800 kcal” is food gained, not a charge. This distinction matters when assessing whether routine eating feels like work.

## The failure that now sets the priority

At actual world1,4, the engine's pure card returned two eligible actions. Native phone controls returned neither. The active map handler in app.js returns immediately for the current world tile with “You are here”; other village taps are informational. The older inline minimap handler can render village actions, but that handler is not the active phone route observed here.

The engine's existing villageCard in betrayal.js already owns discovery, proximity, trust, food and negotiation eligibility. It offers Study only after trust10, a split after trust20, and a2000-kcal pantry tribute after the commons conversation opens. Reuse those gates and actions. Do not expose remote travel, bypass trust, invent a second diplomacy system or mark a direct engine call as a browser success.

The native day11 report says Emberhold trampled two plots. Source inspection confirms commons raids are pressure-driven: no deal, tension70+, trust below15 and a probabilistic trigger; a garden hit can take the first two live beds. The exact run is not evidence that every early garden is doomed or that every negotiation prevents loss. It is evidence that the player lost an investment after being denied an existing response route.

## Repairs and evidence required after integration direction

1. **Expose the current village in Place.** Render its existing engine card, with eligible native actions and honest costs/reasons. Keep Map for viewing. A two-height trusted-touch replay must walk to the neighbor, open Place, talk, enter the shared-ground conversation and choose an actual response. Direct villageCardAction calls are engine tests, not UI clearance. Retain the original failing day9 evidence.
2. **Checkpoint completed UI decisions consistently.** Gate/applicant decisions changed real admission and ledger data before the committed payload caught up. Paid day9 Forage also showed an immediate gap. Route completed changes through the existing transaction/checkpoint machinery; do not add another queue or rely on the30-second autosave. Read original stored bytes immediately before unload, then recover in a fresh process. Include refusal, Cancel, no-op, stale actor and ended-run controls. A log-only mismatch on a free refusal is not the same claim as missing admission.
3. **Make pressure actionable and dominant.** Surface the commons warning and the reachable response ahead of ordinary gossip. On waking, show destroyed beds, lost investment and a useful next step. An open Ella person card currently survives Sleep and occupies narration; Messages reveals the raid, while the core dawn view does not give it priority. Reuse existing messages/state rather than creating parallel persistent UI state.
4. **Trace contradictory food narration.** A native Sleep with2070 kcal produces the line “You went to bed on an empty stomach,” while the next body reads1321 and health100. Earlier dawn pairs a critical warning with a later1000-kcal communal meal. Trace actor, settlement timing and summary selection before diagnosing starvation or changing food pressure. Match the final warning to the state and recipient it describes.
5. **Finish the actual recovery and campaign.** Once the blocked controls work, continue this damaged run through an affordable recovery, a useful harvest/alternative livelihood, an arrival and pressure, succession if it happens, and an earned ending. No favorable restart to erase this loss. Observe whether the decisions are understandable without the source before recommending it to Steve.

Use the existing shared simulation kit and evaluation index. For diplomacy, pair the real phone path with a small seeded engine contrast asking whether an actually accepted deal changes commons pressure/raid eligibility and pantry payment. Report refusal and missing opportunities separately. Keep the same Game/controller identities across a causal contrast. The seven-policy neutral33-metric screen remains compatibility evidence; a cast counter, direct-call coverage or aggregate win score cannot establish accessible negotiation, a useful harvest or comprehension.

## Professional presentation priorities

The raid exposed the most useful design direction: organize the screen around **what changed, why it matters, and what the player can do next**. Keep the board, current threat, chosen action and its outcome legible; move routine chatter and long inventories into the existing history/management surfaces. A named person and their work should matter through a visible consequence, rather than through another paragraph in the log.

Before adding art or systems, finish one coherent visual hierarchy for resources, warnings, conversation, actions and modal closing; replace misleading quantities with actual amounts; keep selected NPC cards from obscuring unrelated night outcomes; and make known-food/preparation descriptions agree with remembered knowledge. A first bite currently promises a precise calorie value while the belowL2 Pack reader still hides it; later earnedL2 does display it. Resolve that promise against the existing knowledge rule, not by revealing every unknown food.

The salt pouch's preservation promise, Beast-calm's player/villager reader discrepancy, generic Continue narration and berry “bitter leaves” copy remain open from checkpoint6. None was repaired during this history stop.

## Evidence and qualification boundary

- Native day9 records: pressure-choices, caretaker, westward, creek-crossing, Emberhold-arrival, village-ui-missing, creek-report, thumb-return, thumb-l2-cultivate, forage-thumb-l2 and grape-meal JSONs.
- Native day10–11 records: morning10 (full preceding messages), cultivate-day10, forage-day10-r1/r2 (both refusals), meals-day10, dawn10/dawn11 and raid-day11 JSONs.
- Original read-only capsules0017–0019;0017 followed autosave catching up, not immediate decision durability.
- Screenshots show the native village/map dead end, creek fulfillment/earnedL2, and the actual raid message. The earlier cultivation screenshot was captured during a dark animation overlay, so it is not used alone as steady-state readability evidence.
- The checkpoint6 frozen runtime remains the source of430 passing quick/1,171 passing full scripts and current neutral/phone maintenance proofs. No runtime was changed in this continuation; those results are not relabelled as proof of these unimplemented repairs.
- Physical-device, installed-update/offline/rollback, novice comprehension, succession, a played ending and human enjoyment remain unobserved for this candidate.
