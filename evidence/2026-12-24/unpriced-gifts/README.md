# Gifts that do something and charge nothing

For the lead, 2026-12-24 (w6). Nothing here has been changed or priced. Read
from the cards (`src/data/abilities.json`) and from the code that uses them.
"No price" means the card has no daily cost and nothing charges at the moment
it works.

## The bearer pays, a villager does not

Cast on the board by each in turn; villagers' hunger read before and after.
All seven only ask that the villager is not starving. None takes any food.

| Gift | The bearer pays | A villager pays |
|---|---|---|
| fear_aura | 120 kcal | nothing |
| unbreakable (the brace) | 80 | nothing |
| rage | 60 | nothing |
| pocket_sand | 40 | nothing |
| trade_of_blows (both halves) | 40 | nothing |
| war_cry | 30 | nothing |
| scream_cheese | 20 | nothing |

For comparison, stoke, freeze_tag, bird_strike and mending_hands do charge a
villager, through a newer path. In a fight away from the bearer, the brace, the
cry, the scream and the settled debt are free as well (`fieldFights.js`).

## Works, and never costs anyone anything

| Gift | What it does for free |
|---|---|
| adrenaline_control | strikes hit 1.3 times as hard |
| adrenaline_surge | 15% of blows miss |
| survivor (Scar Tissue) | 10 more health, and once a fight holds the bearer up near death |
| feast_engine | 25% harder at full health |
| cornucopia | up to 150% more from gathering |
| hoarders_interest | makes food in the pantry at dawn |
| bloodhound | finds game 1.3 times as often |
| beast_calm | animals notice you a quarter less |
| the_touch | the bearer's own wounds close faster overnight. Laid on someone else it now costs food (this branch) |
| crowd_favorite, translator, nowhere_man, cartographers_eye | smaller, social or travel |

The two that touch the food problem directly are cornucopia and
hoarders_interest. They bring food in, so the rule that a gift which finds no
food lies still on a hungry day would not reach them even with a price.

## Has a price for its action, but a free part that is always on

iron_stomach (food poisoning a quarter as likely), green_whisper (hidden
finds), war_cry (0.2 more intimidation), trade_of_blows (its window).

## The card and the code disagree

- **blood_frenzy**: the card says the hard blow costs 50 kcal. The code never
  charges it.
- **battlefield_grace**: does nothing at all. Nothing grants the free action it
  promises. About one villager in ten holds it.

## Not in question

Gifts with no daily price whose action pays the standard or its own price:
water_breathing, static_toss, cheese_wheel, bird_strike, turncoat,
freeze_tag, retribution, trophy_room, stoke, purify.
