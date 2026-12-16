# Goals eval

Source 26b8f9765ac144db, seeds 5001, 5002, 5003, 5004, 5005, 5006, 5007, 5008, 5009, 5010, 5011, 5012, 5013, 5014, 5015, 5016, 90 days, 2026-12-16T21:59:32.048Z.

| goal | verdict | threshold by | ledger | measures |
|---|---|---|---|---|
| food-limits | met | proposed | C14 | capable: met `{"hungryShare":0.076,"residentDaysGain":0.056,"lostSaved":5,"aliveGain":2.75}`<br>playloop: met `{"hungryShare":0.091,"residentDaysGain":0.17,"lostSaved":1,"aliveGain":0.625}` |
| food-solution-power | met | proposed | C14 | capable: met `{"spearman":0.412,"meanIntakePerResidentDay":198.55,"meanPowerPerResident":6.172}`<br>playloop: met `{"spearman":0.729,"meanIntakePerResidentDay":116.605,"meanPowerPerResident":2.004}` |
| skills-make-or-break | met | proposed | C15 | capable: met `{"residentDaysLoss":0.082,"lostMore":4,"aliveLoss":2.563,"lostNone":10,"lostCut":14}`<br>playloop: met `{"residentDaysLoss":0.184,"lostMore":1,"aliveLoss":0.438,"lostNone":15,"lostCut":16}` |
| abilities-make-or-break | **not met** | proposed | C15 | capable: not met `{"residentDaysLoss":0.012,"lostMore":1,"aliveLoss":0.5,"lostNone":10,"lostCut":11}`<br>playloop: not met `{"residentDaysLoss":0.04,"lostMore":1,"aliveLoss":0.438,"lostNone":15,"lostCut":16}` |
| abilities-used | **not met** | proposed | C15 | capable: not met `{"playerUsedShare":0.704,"playerHeld":27,"villagerUsedShare":0.833,"villagerHeld":36,"playerNeverUsed":["blink","freeze_tag","gravity_well","long_table","retribution","second_wind","stoke","trophy_room"],"villagerNeverUsed":["freeze_tag","gravity_well","leech","molt","second_wind","water_breathing"]}`<br>playloop: not met `{"playerUsedShare":0.667,"playerHeld":30,"villagerUsedShare":0.667,"villagerHeld":33,"playerNeverUsed":["aegis_link","freeze_tag","iron_stomach","landslide","leech","long_table","raise_earth","retribution","second_wind","trophy_room"],"villagerNeverUsed":["bribe","freeze_tag","leech","molt","second_wind","trade_of_blows","trophy_room","turncoat","unbreakable","war_cry","water_breathing"]}` |
| builds-gained | met | steve | C15 | capable: met `{"pathShare":1,"paths":10,"missing":[]}`<br>playloop: met `{"pathShare":1,"paths":10,"missing":[]}` |
| villagers-own-paths | **not met** | proposed | C6 | capable: met `{"villagers":172,"grewShare":0.866,"topGoal":"alone","topGoalShare":0.081}`<br>playloop: not met `{"villagers":126,"grewShare":0.563,"topGoal":"alone","topGoalShare":0.095}` |
| selfishness-by-personality | **not met** | proposed | C6 | capable: not met `{"generous":73,"selfish":38,"generousWorkPerDay":392.693,"selfishWorkPerDay":463.395,"ratio":0.847}`<br>playloop: not met `{"generous":74,"selfish":40,"generousWorkPerDay":583.994,"selfishWorkPerDay":525.1,"ratio":1.112}` |
| gardens-worth-it | met | proposed | C14 | capable: met `{"gardenKcal":849915,"gardenWorkDays":91.771,"gardenKcalPerDay":9261.276,"forageKcalPerDay":843.177,"ratio":10.984,"harvests":183,"bedsDiedToWeeds":17,"casts":{"player":348,"keeper":57,"other":152}}`<br>playloop: met `{"gardenKcal":2477836,"gardenWorkDays":109.063,"gardenKcalPerDay":22719.413,"forageKcalPerDay":878.332,"ratio":25.867,"harvests":601,"bedsDiedToWeeds":0,"casts":{"player":626,"keeper":86,"other":360}}` |
| info-both-ways | met | proposed | C5 | playloop: met `{"runShare":1,"heardPer10":7.132,"toldPer10":8.368}` |
| run-length | met | steve | C10 | capable: met `{"meanEndDay":88.125,"ended":8,"runs":8,"capped":0}` |

Slipped since baseline: abilities-make-or-break (capable), abilities-make-or-break (playloop)
