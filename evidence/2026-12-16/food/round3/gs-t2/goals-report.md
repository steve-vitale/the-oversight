# Goals eval

Source 4244a2d2c8193317, seeds 5001, 5002, 5003, 5004, 5005, 5006, 5007, 5008, 5009, 5010, 5011, 5012, 5013, 5014, 5015, 5016, 90 days, 2026-12-17T04:05:58.105Z.

| goal | verdict | threshold by | ledger | measures |
|---|---|---|---|---|
| food-limits | met | proposed | C14 | capable: met `{"hungryShare":0.097,"residentDaysGain":0.076,"lostSaved":5,"aliveGain":3.5}`<br>playloop: met `{"hungryShare":0.258,"residentDaysGain":0.053,"lostSaved":6,"aliveGain":2.563}` |
| food-solution-power | **not met** | proposed | C14 | capable: met `{"spearman":0.421,"meanIntakePerResidentDay":191.078,"meanPowerPerResident":6.63}`<br>playloop: not met `{"spearman":0.177,"meanIntakePerResidentDay":151.534,"meanPowerPerResident":4.494}` |
| skills-make-or-break | **not met** | proposed | C15 | capable: not met `{"residentDaysLoss":0.071,"lostMore":-2,"aliveLoss":-1.25,"lostNone":9,"lostCut":7}`<br>playloop: met `{"residentDaysLoss":0.349,"lostMore":3,"aliveLoss":1.063,"lostNone":13,"lostCut":16}` |
| abilities-make-or-break | **not met** | proposed | C15 | capable: not met `{"residentDaysLoss":-0.003,"lostMore":0,"aliveLoss":-0.062,"lostNone":9,"lostCut":9}`<br>playloop: not met `{"residentDaysLoss":0.067,"lostMore":2,"aliveLoss":0.75,"lostNone":13,"lostCut":15}` |
| abilities-used | **not met** | proposed | C15 | capable: not met `{"playerUsedShare":0.72,"playerHeld":25,"villagerUsedShare":0.694,"villagerHeld":36,"playerNeverUsed":["iron_stomach","long_table","molt","trophy_room","unbreakable","war_cry","water_breathing"],"villagerNeverUsed":["aegis_link","blink","coin_guard","freeze_tag","gravity_well","molt","raise_earth","retribution","second_wind","war_cry","water_breathing"]}`<br>playloop: not met `{"playerUsedShare":0.828,"playerHeld":29,"villagerUsedShare":0.889,"villagerHeld":36,"playerNeverUsed":["blink","iron_stomach","second_wind","unbreakable","water_breathing"],"villagerNeverUsed":["gravity_well","second_wind","war_cry","water_breathing"]}` |
| builds-gained | met | steve | C15 | capable: met `{"pathShare":1,"paths":10,"missing":[]}`<br>playloop: met `{"pathShare":1,"paths":10,"missing":[]}` |
| villagers-own-paths | **not met** | proposed | C6 | capable: met `{"villagers":173,"grewShare":0.884,"topGoal":"record","topGoalShare":0.098}`<br>playloop: not met `{"villagers":159,"grewShare":0.748,"topGoal":"legacy","topGoalShare":0.094}` |
| selfishness-by-personality | **not met** | proposed | C6 | capable: not met `{"generous":69,"selfish":36,"generousWorkPerDay":437.84,"selfishWorkPerDay":470.162,"ratio":0.931}`<br>playloop: not met `{"generous":68,"selfish":44,"generousWorkPerDay":450.39,"selfishWorkPerDay":418.444,"ratio":1.076}` |
| gardens-worth-it | met | proposed | C14 | capable: met `{"gardenKcal":1234592,"gardenWorkDays":163.187,"gardenKcalPerDay":7565.481,"forageKcalPerDay":780.003,"ratio":9.699,"harvests":314,"bedsDiedToWeeds":34,"casts":{"player":300,"keeper":55,"other":218}}`<br>playloop: met `{"gardenKcal":2004836,"gardenWorkDays":290.313,"gardenKcalPerDay":6905.786,"forageKcalPerDay":772.347,"ratio":8.941,"harvests":644,"bedsDiedToWeeds":0,"casts":{"player":404,"keeper":181,"other":537}}` |
| info-both-ways | met | proposed | C5 | playloop: met `{"runShare":1,"heardPer10":8.076,"toldPer10":24.771}` |
| run-length | met | steve | C10 | capable: met `{"meanEndDay":88.875,"ended":8,"runs":8,"capped":0}` |

Slipped since baseline: food-solution-power (playloop), skills-make-or-break (capable), abilities-make-or-break (capable), abilities-make-or-break (playloop)
