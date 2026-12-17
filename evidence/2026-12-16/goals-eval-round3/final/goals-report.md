# Goals eval

Source 838d6a21c694678f, seeds 5001, 5002, 5003, 5004, 5005, 5006, 5007, 5008, 5009, 5010, 5011, 5012, 5013, 5014, 5015, 5016, 90 days, 2026-12-17T04:17:45.874Z.

| goal | verdict | threshold by | ledger | measures |
|---|---|---|---|---|
| food-limits | met | proposed | C14 | capable: met `{"hungryShare":0.079,"residentDaysGain":0.026,"lostSaved":2,"aliveGain":1.563}`<br>playloop: met `{"hungryShare":0.169,"residentDaysGain":0.242,"lostSaved":6,"aliveGain":3.625}` |
| food-solution-power | **not met** | proposed | C14 | capable: not met `{"spearman":0.088,"meanIntakePerResidentDay":203.666,"meanPowerPerResident":5.157}`<br>playloop: not met `{"spearman":0.262,"meanIntakePerResidentDay":150.855,"meanPowerPerResident":3.148}` |
| skills-make-or-break | met | proposed | C15 | capable: met `{"residentDaysLoss":0.176,"lostMore":1,"aliveLoss":1.438,"lostNone":9,"lostCut":10}`<br>playloop: met `{"residentDaysLoss":0.044,"lostMore":4,"aliveLoss":2.438,"lostNone":10,"lostCut":14}` |
| abilities-make-or-break | **not met** | proposed | C15 | capable: not met `{"residentDaysLoss":0.009,"lostMore":2,"aliveLoss":1.5,"lostNone":9,"lostCut":11}`<br>playloop: met `{"residentDaysLoss":0.078,"lostMore":5,"aliveLoss":2.688,"lostNone":10,"lostCut":15}` |
| abilities-used | **not met** | proposed | C15 | capable: not met `{"playerUsedShare":0.704,"playerHeld":27,"villagerUsedShare":0.75,"villagerHeld":36,"playerNeverUsed":["aegis_link","blink","coin_guard","iron_stomach","long_table","stoke","trophy_room","war_cry"],"villagerNeverUsed":["aegis_link","blink","coin_guard","freeze_tag","gravity_well","raise_earth","second_wind","war_cry","water_breathing"]}`<br>playloop: not met `{"playerUsedShare":0.724,"playerHeld":29,"villagerUsedShare":0.667,"villagerHeld":36,"playerNeverUsed":["blink","foresight","freeze_tag","iron_stomach","mending_hands","retribution","war_cry","water_breathing"],"villagerNeverUsed":["coin_guard","foresight","freeze_tag","gravity_well","landslide","molt","raise_earth","second_wind","switcheroo","turncoat","war_cry","water_breathing"]}` |
| builds-gained | met | steve | C15 | capable: met `{"pathShare":1,"paths":10,"missing":[]}`<br>playloop: met `{"pathShare":1,"paths":10,"missing":[]}` |
| villagers-own-paths | **not met** | proposed | C6 | capable: not met `{"villagers":199,"grewShare":0.744,"topGoal":"record","topGoalShare":0.09}`<br>playloop: not met `{"villagers":168,"grewShare":0.607,"topGoal":"understand","topGoalShare":0.077}` |
| selfishness-by-personality | **not met** | proposed | C6 | capable: not met `{"generous":76,"selfish":54,"generousWorkPerDay":408.769,"selfishWorkPerDay":412.32,"ratio":0.991}`<br>playloop: not met `{"generous":81,"selfish":47,"generousWorkPerDay":372.314,"selfishWorkPerDay":436.858,"ratio":0.852}` |
| gardens-worth-it | met | proposed | C14 | capable: met `{"gardenKcal":703708,"gardenWorkDays":138.414,"gardenKcalPerDay":5084.079,"forageKcalPerDay":813.119,"ratio":6.253,"harvests":238,"bedsDiedToWeeds":30,"casts":{"player":266,"keeper":54,"other":252}}`<br>playloop: met `{"gardenKcal":1913146,"gardenWorkDays":282.516,"gardenKcalPerDay":6771.824,"forageKcalPerDay":796.722,"ratio":8.5,"harvests":678,"bedsDiedToWeeds":14,"casts":{"player":456,"keeper":185,"other":610}}` |
| info-both-ways | met | proposed | C5 | playloop: met `{"runShare":1,"heardPer10":8.563,"toldPer10":23.069}` |
| run-length | met | steve | C10 | capable: met `{"meanEndDay":102,"ended":8,"runs":8,"capped":0}` |

Slipped since baseline: food-solution-power (playloop), abilities-make-or-break (capable), villagers-own-paths (capable)
