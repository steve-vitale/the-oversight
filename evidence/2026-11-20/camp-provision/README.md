# The camp provisions itself like an expedition (2026-11-20)

Steve: "They must have the intelligence like when exploring or anything else to stock up on food and supplies."

## What changed (`titans.js` camp; numbers in `titans.json` `_camp`)

- **Getting ready.** A person's first camp day is their departure. Haven's own get ready the way a villager gets ready for an expedition: `villagerGearUp(vid, true)` and `villagerPocketAmmo(vid)`.
- **Packing.** Everyone packs food from their own home: Haven's real pantry through `pantryDraw` (fresh first), or their village's stores.
  - How many days they pack is their own judgement by temperament: anxious or cautious 5, steady, gentle or warm 4, stoic or curious 3, bold or hotheaded 2, reckless 1.
  - It never exceeds what one person carries (8,000 kcal).
  - It never takes their home below 3 days of food for everyone living there.
- **Eating in camp.** People share what the camp forages first (and anything the bearer carried out), then eat from their own packs.
- **Restocking.** When a pack runs dry and home can spare food, the person goes home to restock (eating there that day) and comes back with a fresh pack.
- **Hunger.** Only with nothing to spare at home do they go hungry, weaken, and walk home for good by temperament.
- **Removed:** the daily food each ally's home sent (2026-11-20 morning). People now fetch it themselves.

**Bot** (`reference.js` R62): once the Finale march has begun, the bot judges readiness by the game's own mid-march check (`finaleNodeReady`, the node floor), not the full starting army. The old check stalled marches for weeks after the first fight's losses, while the camp starved. `finale-trace.js` shows seed 190440: before the fix the bot made no new march attempt after the first part fell; after it, the bot fought the second part 15 times (and lost; it heals to 900 between fights).

**Tests:** `scripts/godpath/test-titan-camp.js` is rewritten and passes 20 checks. They cover:
- packing by temperament, with a control: a home with nothing to spare packs nobody;
- the carry cap, and food coming out of home;
- packs emptying, and restocking at home;
- hunger by temperament when home is empty;
- Haven gearing up and packing from the real pantry;
- eating at the camp instead of Haven;
- the bearer's choice to carry food out.

## Measurement (64 matched seeds 190423-190486, same observer)

| tree | reference | chaos | dark | Finale kills | dark wins |
|---|---|---|---|---|---|
| camp, previous commit (`evidence/2026-11-20/camp`) | 36 | 35 | 41 | 1 | 5 |
| + provisioning (game only) | 35 | 38 | 33 | 0 | 4 |
| + bot mid-march gate | **43** | **42** | 37 | **7** | 0 |

- **Provisioning alone** moves the dark bot back inside the band, with all three bots between 33 and 38 wins.
- **The bot's mid-march gate** brings the Finale back (7 kills) but lifts wins above the 35-60% band: reference 67%, chaos 66%.
- **Dark-branch wins went 4 → 0.** Not investigated.
- **Villages reaching the end:** 86-92%, with 1-4 lost per bot.
