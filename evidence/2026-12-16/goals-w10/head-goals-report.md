# Goals eval

Source df646eb8575a4293, seeds 5001, 5002, 5003, 5004, 5005, 5006, 5007, 5008, 5009, 5010, 5011, 5012, 5013, 5014, 5015, 5016, 90 days, 2026-12-16T22:35:41.990Z.

| goal | verdict | threshold by | ledger | measures |
|---|---|---|---|---|
| food-limits | met | proposed | C14 | capable: met `{"hungryShare":0.085,"residentDaysGain":-0.006,"lostSaved":6,"aliveGain":3.5}`<br>playloop: met `{"hungryShare":0.173,"residentDaysGain":0.121,"lostSaved":1,"aliveGain":1}` |
| food-solution-power | met | proposed | C14 | capable: met `{"spearman":0.629,"meanIntakePerResidentDay":190.887,"meanPowerPerResident":6.722}`<br>playloop: met `{"spearman":0.576,"meanIntakePerResidentDay":119.111,"meanPowerPerResident":3.3}` |
| skills-make-or-break | met | proposed | C15 | capable: met `{"residentDaysLoss":0.182,"lostMore":1,"aliveLoss":0.625,"lostNone":13,"lostCut":14}`<br>playloop: met `{"residentDaysLoss":0.297,"lostMore":4,"aliveLoss":1.813,"lostNone":12,"lostCut":16}` |
| abilities-make-or-break | **not met** | proposed | C15 | capable: not met `{"residentDaysLoss":0.06,"lostMore":-2,"aliveLoss":-1,"lostNone":13,"lostCut":11}`<br>playloop: met `{"residentDaysLoss":0.134,"lostMore":4,"aliveLoss":1.813,"lostNone":12,"lostCut":16}` |
| abilities-used | **not met** | proposed | C15 | capable: not met `{"playerUsedShare":0.75,"playerHeld":20,"villagerUsedShare":0.778,"villagerHeld":36,"playerNeverUsed":["iron_stomach","long_table","pocket_sand","trophy_room","turncoat"],"villagerNeverUsed":["blink","freeze_tag","gravity_well","molt","retribution","second_wind","war_cry","water_breathing"]}`<br>playloop: not met `{"playerUsedShare":0.714,"playerHeld":28,"villagerUsedShare":0.735,"villagerHeld":34,"playerNeverUsed":["aegis_link","coin_guard","iron_stomach","retribution","switcheroo","turncoat","unbreakable","water_breathing"],"villagerNeverUsed":["blink","freeze_tag","raise_earth","second_wind","switcheroo","turncoat","unbreakable","war_cry","water_breathing"]}` |
| builds-gained | met | steve | C15 | capable: met `{"pathShare":1,"paths":10,"missing":[]}`<br>playloop: met `{"pathShare":1,"paths":10,"missing":[]}` |
| villagers-own-paths | **not met** | proposed | C6 | capable: met `{"villagers":178,"grewShare":0.904,"topGoal":"lead","topGoalShare":0.084}`<br>playloop: not met `{"villagers":138,"grewShare":0.739,"topGoal":"legacy","topGoalShare":0.094}` |
| selfishness-by-personality | **not met** | proposed | C6 | capable: not met `{"generous":73,"selfish":41,"generousWorkPerDay":412.014,"selfishWorkPerDay":476.932,"ratio":0.864}`<br>playloop: not met `{"generous":78,"selfish":42,"generousWorkPerDay":551.841,"selfishWorkPerDay":531.966,"ratio":1.037}` |
| gardens-worth-it | met | proposed | C14 | capable: met `{"gardenKcal":903336,"gardenWorkDays":98.188,"gardenKcalPerDay":9200.112,"forageKcalPerDay":816.133,"ratio":11.273,"harvests":216,"bedsDiedToWeeds":16,"casts":{"player":284,"keeper":88,"other":185}}`<br>playloop: met `{"gardenKcal":2487400,"gardenWorkDays":172.521,"gardenKcalPerDay":14417.969,"forageKcalPerDay":872.01,"ratio":16.534,"harvests":504,"bedsDiedToWeeds":0,"casts":{"player":440,"keeper":44,"other":420}}` |
| info-both-ways | met | proposed | C5 | playloop: met `{"runShare":1,"heardPer10":8.007,"toldPer10":23.66}` |
| run-length | **not met** | steve | C10 | capable: not met `{"meanEndDay":76.5,"ended":8,"runs":8,"capped":0}` |

Slipped since baseline: abilities-make-or-break (capable), run-length (capable)
