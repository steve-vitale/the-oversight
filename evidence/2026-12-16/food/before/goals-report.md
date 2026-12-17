# Goals eval

Source 3113a189ba81cca1, seeds 5001, 5002, 5003, 5004, 5005, 5006, 5007, 5008, 5009, 5010, 5011, 5012, 5013, 5014, 5015, 5016, 90 days, 2026-12-16T21:17:11.092Z.

| goal | verdict | threshold by | ledger | measures |
|---|---|---|---|---|
| food-limits | **not met** | proposed | C14 | capable: not met `{"hungryShare":0.077,"residentDaysGain":0.013,"lostSaved":1,"aliveGain":0.688}`<br>playloop: met `{"hungryShare":0.066,"residentDaysGain":0.392,"lostSaved":2,"aliveGain":1.5}` |
| food-solution-power | met | proposed | C14 | capable: met `{"spearman":0.65,"meanIntakePerResidentDay":194.647,"meanPowerPerResident":6.704}`<br>playloop: met `{"spearman":0.788,"meanIntakePerResidentDay":103.317,"meanPowerPerResident":1.713}` |
| skills-make-or-break | met | proposed | C15 | capable: met `{"residentDaysLoss":0.122,"lostMore":7,"aliveLoss":4.188,"lostNone":7,"lostCut":14}`<br>playloop: met `{"residentDaysLoss":0.251,"lostMore":0,"aliveLoss":0,"lostNone":16,"lostCut":16}` |
| abilities-make-or-break | **not met** | proposed | C15 | capable: met `{"residentDaysLoss":0.055,"lostMore":4,"aliveLoss":2.125,"lostNone":7,"lostCut":11}`<br>playloop: not met `{"residentDaysLoss":-0.118,"lostMore":0,"aliveLoss":0,"lostNone":16,"lostCut":16}` |
| abilities-used | **not met** | proposed | C15 | capable: not met `{"playerUsedShare":0.864,"playerHeld":22,"villagerUsedShare":0.806,"villagerHeld":36,"playerNeverUsed":["blink","long_table","trophy_room"],"villagerNeverUsed":["blink","freeze_tag","gravity_well","leech","molt","second_wind","water_breathing"]}`<br>playloop: not met `{"playerUsedShare":0.68,"playerHeld":25,"villagerUsedShare":0.733,"villagerHeld":30,"playerNeverUsed":["aegis_link","gravity_well","iron_stomach","long_table","molt","second_wind","trophy_room","water_breathing"],"villagerNeverUsed":["aegis_link","bribe","freeze_tag","gravity_well","landslide","molt","turncoat","water_breathing"]}` |
| builds-gained | met | steve | C15 | capable: met `{"pathShare":1,"paths":10,"missing":[]}`<br>playloop: met `{"pathShare":1,"paths":10,"missing":[]}` |
| villagers-own-paths | **not met** | proposed | C6 | capable: met `{"villagers":175,"grewShare":0.909,"topGoal":"alone","topGoalShare":0.08}`<br>playloop: not met `{"villagers":119,"grewShare":0.58,"topGoal":"understand","topGoalShare":0.101}` |
| selfishness-by-personality | **not met** | proposed | C6 | capable: not met `{"generous":73,"selfish":39,"generousWorkPerDay":388.497,"selfishWorkPerDay":483.785,"ratio":0.803}`<br>playloop: not met `{"generous":75,"selfish":37,"generousWorkPerDay":408.699,"selfishWorkPerDay":501.848,"ratio":0.814}` |
| gardens-worth-it | met | proposed | C14 | capable: met `{"gardenKcal":1209574,"gardenWorkDays":103.354,"gardenKcalPerDay":11703.195,"forageKcalPerDay":832.124,"ratio":14.064,"harvests":229,"bedsDiedToWeeds":15,"casts":{"player":422,"keeper":54,"other":148}}`<br>playloop: met `{"gardenKcal":634044,"gardenWorkDays":103.521,"gardenKcalPerDay":6124.796,"forageKcalPerDay":825.907,"ratio":7.416,"harvests":322,"bedsDiedToWeeds":0,"casts":{"player":368,"keeper":64,"other":306}}` |
| info-both-ways | met | proposed | C5 | playloop: met `{"runShare":0.938,"heardPer10":6.625,"toldPer10":9.674}` |
| run-length | **not met** | steve | C10 | capable: not met `"1 runs missing (errors)"` |

Failed runs:

- capable/none/5008: probe exit 1:     at Object.writeFileSync (node:fs:2427:20) |     at C:\ow\w9-base\scripts\goals-probe.js:282:75

Slipped since baseline: food-limits (capable), abilities-make-or-break (playloop), run-length (capable)
