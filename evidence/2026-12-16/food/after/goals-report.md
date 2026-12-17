# Goals eval

Source 084ef3f75d364c11, seeds 5001, 5002, 5003, 5004, 5005, 5006, 5007, 5008, 5009, 5010, 5011, 5012, 5013, 5014, 5015, 5016, 90 days, 2026-12-16T21:55:45.393Z.

| goal | verdict | threshold by | ledger | measures |
|---|---|---|---|---|
| food-limits | met | proposed | C14 | capable: met `{"hungryShare":0.091,"residentDaysGain":-0.034,"lostSaved":5,"aliveGain":2.375}`<br>playloop: met `{"hungryShare":0.082,"residentDaysGain":0.202,"lostSaved":2,"aliveGain":1.063}` |
| food-solution-power | met | proposed | C14 | capable: met `{"spearman":0.425,"meanIntakePerResidentDay":197.305,"meanPowerPerResident":8.037}`<br>playloop: met `{"spearman":0.693,"meanIntakePerResidentDay":161.239,"meanPowerPerResident":4.842}` |
| skills-make-or-break | met | proposed | C15 | capable: met `{"residentDaysLoss":0.125,"lostMore":-1,"aliveLoss":1.063,"lostNone":12,"lostCut":11}`<br>playloop: met `{"residentDaysLoss":0.245,"lostMore":0,"aliveLoss":0,"lostNone":16,"lostCut":16}` |
| abilities-make-or-break | **not met** | proposed | C15 | capable: met `{"residentDaysLoss":0.106,"lostMore":3,"aliveLoss":1.938,"lostNone":12,"lostCut":15}`<br>playloop: not met `{"residentDaysLoss":0.094,"lostMore":0,"aliveLoss":0,"lostNone":16,"lostCut":16}` |
| abilities-used | **not met** | proposed | C15 | capable: not met `{"playerUsedShare":0.594,"playerHeld":32,"villagerUsedShare":0.778,"villagerHeld":36,"playerNeverUsed":["aegis_link","bribe","fear_aura","gravity_well","iron_stomach","leech","long_table","mending_hands","molt","raise_earth","second_wind","trophy_room","war_cry"],"villagerNeverUsed":["blink","freeze_tag","gravity_well","leech","molt","raise_earth","second_wind","water_breathing"]}`<br>playloop: not met `{"playerUsedShare":0.8,"playerHeld":20,"villagerUsedShare":0.686,"villagerHeld":35,"playerNeverUsed":["iron_stomach","long_table","trophy_room","water_breathing"],"villagerNeverUsed":["aegis_link","blink","coin_guard","freeze_tag","gravity_well","leech","retribution","trade_of_blows","unbreakable","war_cry","water_breathing"]}` |
| builds-gained | met | steve | C15 | capable: met `{"pathShare":1,"paths":10,"missing":[]}`<br>playloop: met `{"pathShare":1,"paths":10,"missing":[]}` |
| villagers-own-paths | met | proposed | C6 | capable: met `{"villagers":181,"grewShare":0.928,"topGoal":"alone","topGoalShare":0.083}`<br>playloop: met `{"villagers":140,"grewShare":0.821,"topGoal":"heal","topGoalShare":0.079}` |
| selfishness-by-personality | met | proposed | C6 | capable: met `{"generous":77,"selfish":43,"generousWorkPerDay":414.066,"selfishWorkPerDay":354.491,"ratio":1.168}`<br>playloop: met `{"generous":74,"selfish":36,"generousWorkPerDay":376.521,"selfishWorkPerDay":285.043,"ratio":1.321}` |
| gardens-worth-it | met | proposed | C14 | capable: met `{"gardenKcal":1931017,"gardenWorkDays":180.354,"gardenKcalPerDay":10706.806,"forageKcalPerDay":813.488,"ratio":13.162,"harvests":270,"bedsDiedToWeeds":20,"casts":{"player":452,"keeper":93,"other":133}}`<br>playloop: met `{"gardenKcal":1327768,"gardenWorkDays":101.521,"gardenKcalPerDay":13078.774,"forageKcalPerDay":878.761,"ratio":14.883,"harvests":410,"bedsDiedToWeeds":0,"casts":{"player":306,"keeper":69,"other":440}}` |
| info-both-ways | met | proposed | C5 | playloop: met `{"runShare":1,"heardPer10":7.035,"toldPer10":11.458}` |
| run-length | **not met** | steve | C10 | capable: not met `{"meanEndDay":78.375,"ended":8,"runs":8,"capped":0}` |

Slipped since baseline: abilities-make-or-break (playloop), run-length (capable)
