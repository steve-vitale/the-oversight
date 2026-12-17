# Goals eval

Source 49311e1c03f715e3, seeds 5001, 5002, 5003, 5004, 5005, 5006, 5007, 5008, 5009, 5010, 5011, 5012, 5013, 5014, 5015, 5016, 90 days, 2026-12-16T22:11:01.594Z.

| goal | verdict | threshold by | ledger | measures |
|---|---|---|---|---|
| food-limits | met | proposed | C14 | capable: met `{"hungryShare":0.119,"residentDaysGain":0.014,"lostSaved":5,"aliveGain":2.438}`<br>playloop: met `{"hungryShare":0.051,"residentDaysGain":0.183,"lostSaved":1,"aliveGain":0.75}` |
| food-solution-power | **not met** | proposed | C14 | capable: not met `{"spearman":0.247,"meanIntakePerResidentDay":163.315,"meanPowerPerResident":5.544}`<br>playloop: met `{"spearman":0.786,"meanIntakePerResidentDay":109.807,"meanPowerPerResident":1.88}` |
| skills-make-or-break | met | proposed | C15 | capable: met `{"residentDaysLoss":0.175,"lostMore":0,"aliveLoss":0.188,"lostNone":14,"lostCut":14}`<br>playloop: met `{"residentDaysLoss":0.256,"lostMore":0,"aliveLoss":0,"lostNone":16,"lostCut":16}` |
| abilities-make-or-break | **not met** | proposed | C15 | capable: not met `{"residentDaysLoss":0.09,"lostMore":-3,"aliveLoss":-1.5,"lostNone":14,"lostCut":11}`<br>playloop: not met `{"residentDaysLoss":0.084,"lostMore":0,"aliveLoss":0,"lostNone":16,"lostCut":16}` |
| abilities-used | **not met** | proposed | C15 | capable: not met `{"playerUsedShare":0.567,"playerHeld":30,"villagerUsedShare":0.778,"villagerHeld":36,"playerNeverUsed":["aegis_link","coin_guard","freeze_tag","iron_stomach","long_table","molt","raise_earth","retribution","second_wind","stoke","trophy_room","unbreakable","water_breathing"],"villagerNeverUsed":["aegis_link","blink","coin_guard","freeze_tag","leech","molt","second_wind","water_breathing"]}`<br>playloop: not met `{"playerUsedShare":0.72,"playerHeld":25,"villagerUsedShare":0.833,"villagerHeld":30,"playerNeverUsed":["bribe","iron_stomach","long_table","mending_hands","second_wind","switcheroo","trophy_room"],"villagerNeverUsed":["freeze_tag","gravity_well","leech","second_wind","war_cry"]}` |
| builds-gained | met | steve | C15 | capable: met `{"pathShare":1,"paths":10,"missing":[]}`<br>playloop: met `{"pathShare":1,"paths":10,"missing":[]}` |
| villagers-own-paths | **not met** | proposed | C6 | capable: met `{"villagers":173,"grewShare":0.838,"topGoal":"alone","topGoalShare":0.075}`<br>playloop: not met `{"villagers":130,"grewShare":0.577,"topGoal":"lead","topGoalShare":0.085}` |
| selfishness-by-personality | **not met** | proposed | C6 | capable: not met `{"generous":73,"selfish":41,"generousWorkPerDay":443.28,"selfishWorkPerDay":531.174,"ratio":0.835}`<br>playloop: not met `{"generous":78,"selfish":40,"generousWorkPerDay":526.671,"selfishWorkPerDay":529.332,"ratio":0.995}` |
| gardens-worth-it | met | proposed | C14 | capable: met `{"gardenKcal":360221,"gardenWorkDays":114.708,"gardenKcalPerDay":3140.321,"forageKcalPerDay":800.431,"ratio":3.923,"harvests":174,"bedsDiedToWeeds":19,"casts":{"player":182,"keeper":71,"other":223}}`<br>playloop: met `{"gardenKcal":1024998,"gardenWorkDays":58.693,"gardenKcalPerDay":17463.805,"forageKcalPerDay":841.02,"ratio":20.765,"harvests":343,"bedsDiedToWeeds":0,"casts":{"player":424,"keeper":18,"other":286}}` |
| info-both-ways | met | proposed | C5 | playloop: met `{"runShare":1,"heardPer10":7.16,"toldPer10":6.222}` |
| run-length | met | steve | C10 | capable: met `{"meanEndDay":97.25,"ended":7,"runs":8,"capped":1}` |

Slipped since baseline: abilities-make-or-break (capable), abilities-make-or-break (playloop)
