# Goals eval

Source da52c81d75b10d1a, seeds 5001, 5002, 5003, 5004, 5005, 5006, 5007, 5008, 5009, 5010, 5011, 5012, 5013, 5014, 5015, 5016, 90 days, 2026-12-17T03:14:26.109Z.

| goal | verdict | threshold by | ledger | measures |
|---|---|---|---|---|
| food-limits | **not met** | proposed | C14 | capable: met `{"hungryShare":0.097,"residentDaysGain":0.137,"lostSaved":8,"aliveGain":6.5}`<br>playloop: not met `{"hungryShare":0.171,"residentDaysGain":0.043,"lostSaved":-2,"aliveGain":-0.125}` |
| food-solution-power | **not met** | proposed | C14 | capable: not met `{"spearman":0.291,"meanIntakePerResidentDay":211.324,"meanPowerPerResident":5.885}`<br>playloop: not met `{"spearman":0.156,"meanIntakePerResidentDay":119.813,"meanPowerPerResident":3.608}` |
| skills-make-or-break | met | proposed | C15 | capable: met `{"residentDaysLoss":0.101,"lostMore":-3,"aliveLoss":-2.5,"lostNone":13,"lostCut":10}`<br>playloop: met `{"residentDaysLoss":0.352,"lostMore":4,"aliveLoss":0.813,"lostNone":12,"lostCut":16}` |
| abilities-make-or-break | **not met** | proposed | C15 | capable: not met `{"residentDaysLoss":0.018,"lostMore":-2,"aliveLoss":-0.937,"lostNone":13,"lostCut":11}`<br>playloop: met `{"residentDaysLoss":0.225,"lostMore":4,"aliveLoss":0.813,"lostNone":12,"lostCut":16}` |
| abilities-used | **not met** | proposed | C15 | capable: not met `{"playerUsedShare":0.667,"playerHeld":30,"villagerUsedShare":0.914,"villagerHeld":35,"playerNeverUsed":["blink","foresight","iron_stomach","landslide","live_broadcast","long_table","molt","trophy_room","unbreakable","water_breathing"],"villagerNeverUsed":["blink","molt","second_wind"]}`<br>playloop: not met `{"playerUsedShare":0.813,"playerHeld":32,"villagerUsedShare":0.824,"villagerHeld":34,"playerNeverUsed":["bribe","coin_guard","iron_stomach","molt","retribution","second_wind"],"villagerNeverUsed":["aegis_link","coin_guard","freeze_tag","gravity_well","raise_earth","water_breathing"]}` |
| builds-gained | met | steve | C15 | capable: met `{"pathShare":1,"paths":10,"missing":[]}`<br>playloop: met `{"pathShare":1,"paths":10,"missing":[]}` |
| villagers-own-paths | **not met** | proposed | C6 | capable: met `{"villagers":170,"grewShare":0.859,"topGoal":"record","topGoalShare":0.1}`<br>playloop: not met `{"villagers":133,"grewShare":0.609,"topGoal":"record","topGoalShare":0.098}` |
| selfishness-by-personality | **not met** | proposed | C6 | capable: not met `{"generous":70,"selfish":33,"generousWorkPerDay":495.596,"selfishWorkPerDay":509.812,"ratio":0.972}`<br>playloop: not met `{"generous":69,"selfish":40,"generousWorkPerDay":671.693,"selfishWorkPerDay":596.464,"ratio":1.126}` |
| gardens-worth-it | met | proposed | C14 | capable: met `{"gardenKcal":324804,"gardenWorkDays":110.664,"gardenKcalPerDay":2935.045,"forageKcalPerDay":797.59,"ratio":3.68,"harvests":131,"bedsDiedToWeeds":46,"casts":{"player":142,"keeper":77,"other":170}}`<br>playloop: met `{"gardenKcal":2932034,"gardenWorkDays":130.688,"gardenKcalPerDay":22435.459,"forageKcalPerDay":748.654,"ratio":29.968,"harvests":843,"bedsDiedToWeeds":0,"casts":{"player":606,"keeper":130,"other":613}}` |
| info-both-ways | met | proposed | C5 | playloop: met `{"runShare":1,"heardPer10":8.896,"toldPer10":18.125}` |
| run-length | met | steve | C10 | capable: met `{"meanEndDay":88.375,"ended":8,"runs":8,"capped":0}` |

Slipped since baseline: food-solution-power (playloop), abilities-make-or-break (capable)
