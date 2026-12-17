# Goals eval

Source 7c47207d0f7f492d, seeds 5001, 5002, 5003, 5004, 5005, 5006, 5007, 5008, 5009, 5010, 5011, 5012, 5013, 5014, 5015, 5016, 90 days, 2026-12-16T23:43:25.577Z.

| goal | verdict | threshold by | ledger | measures |
|---|---|---|---|---|
| food-limits | met | proposed | C14 | capable: met `{"hungryShare":0.077,"residentDaysGain":0.11,"lostSaved":7,"aliveGain":3.813}`<br>playloop: met `{"hungryShare":0.101,"residentDaysGain":0.473,"lostSaved":2,"aliveGain":4.125}` |
| food-solution-power | met | proposed | C14 | capable: met `{"spearman":0.383,"meanIntakePerResidentDay":174.64,"meanPowerPerResident":6.034}`<br>playloop: met `{"spearman":0.526,"meanIntakePerResidentDay":276.872,"meanPowerPerResident":1.365}` |
| skills-make-or-break | **not met** | proposed | C15 | capable: not met `{"residentDaysLoss":0.089,"lostMore":1,"aliveLoss":0.375,"lostNone":13,"lostCut":14}`<br>playloop: not met `{"residentDaysLoss":-0.223,"lostMore":-1,"aliveLoss":-2.812,"lostNone":16,"lostCut":15}` |
| abilities-make-or-break | **not met** | proposed | C15 | capable: not met `{"residentDaysLoss":-0.037,"lostMore":1,"aliveLoss":0.188,"lostNone":13,"lostCut":14}`<br>playloop: met `{"residentDaysLoss":0.11,"lostMore":0,"aliveLoss":0,"lostNone":16,"lostCut":16}` |
| abilities-used | **not met** | proposed | C15 | capable: not met `{"playerUsedShare":0.667,"playerHeld":24,"villagerUsedShare":0.639,"villagerHeld":36,"playerNeverUsed":["blink","iron_stomach","long_table","molt","retribution","stoke","trophy_room","water_breathing"],"villagerNeverUsed":["aegis_link","blink","coin_guard","freeze_tag","gravity_well","leech","molt","retribution","second_wind","trade_of_blows","turncoat","unbreakable","water_breathing"]}`<br>playloop: not met `{"playerUsedShare":0.679,"playerHeld":28,"villagerUsedShare":0.688,"villagerHeld":32,"playerNeverUsed":["aegis_link","gravity_well","iron_stomach","long_table","mending_hands","raise_earth","second_wind","trophy_room","unbreakable"],"villagerNeverUsed":["bribe","coin_guard","freeze_tag","leech","molt","second_wind","switcheroo","trophy_room","turncoat","war_cry"]}` |
| builds-gained | met | steve | C15 | capable: met `{"pathShare":1,"paths":10,"missing":[]}`<br>playloop: met `{"pathShare":1,"paths":10,"missing":[]}` |
| villagers-own-paths | **not met** | proposed | C6 | capable: met `{"villagers":179,"grewShare":0.905,"topGoal":"family","topGoalShare":0.089}`<br>playloop: not met `{"villagers":215,"grewShare":0.633,"topGoal":"family","topGoalShare":0.084}` |
| selfishness-by-personality | **not met** | proposed | C6 | capable: not met `{"generous":77,"selfish":41,"generousWorkPerDay":388.582,"selfishWorkPerDay":449.768,"ratio":0.864}`<br>playloop: not met `{"generous":173,"selfish":74,"generousWorkPerDay":339.24,"selfishWorkPerDay":427.179,"ratio":0.794}` |
| gardens-worth-it | met | proposed | C14 | capable: met `{"gardenKcal":879265,"gardenWorkDays":102.25,"gardenKcalPerDay":8599.169,"forageKcalPerDay":834.295,"ratio":10.307,"harvests":217,"bedsDiedToWeeds":17,"casts":{"player":294,"keeper":69,"other":172}}`<br>playloop: met `{"gardenKcal":1118692,"gardenWorkDays":236.396,"gardenKcalPerDay":4732.283,"forageKcalPerDay":845.88,"ratio":5.595,"harvests":325,"bedsDiedToWeeds":0,"casts":{"player":322,"keeper":49,"other":437}}` |
| info-both-ways | met | proposed | C5 | playloop: met `{"runShare":1,"heardPer10":6.535,"toldPer10":21.486}` |
| run-length | met | steve | C10 | capable: met `{"meanEndDay":85,"ended":8,"runs":8,"capped":0}` |

Slipped since baseline: skills-make-or-break (capable), skills-make-or-break (playloop), abilities-make-or-break (capable)
