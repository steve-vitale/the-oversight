# Goals eval

Source c913cd2c8a21816e, seeds 5001, 5002, 5003, 5004, 5005, 5006, 5007, 5008, 5009, 5010, 5011, 5012, 5013, 5014, 5015, 5016, 90 days, 2026-12-17T07:21:08.501Z.

| goal | verdict | threshold by | ledger | measures |
|---|---|---|---|---|
| food-limits | met | proposed | C14 | capable: met `{"hungryShare":0.112,"residentDaysGain":0.042,"lostSaved":3,"aliveGain":2.25}`<br>playloop: met `{"hungryShare":0.177,"residentDaysGain":0.194,"lostSaved":3,"aliveGain":4.938}` |
| food-solution-power | **not met** | proposed | C14 | capable: not met `{"spearman":-0.121,"meanIntakePerResidentDay":207.622,"meanPowerPerResident":6.499}`<br>playloop: not met `{"spearman":-0.074,"meanIntakePerResidentDay":371.221,"meanPowerPerResident":2.073}` |
| skills-make-or-break | **not met** | proposed | C15 | capable: met `{"residentDaysLoss":0.148,"lostMore":4,"aliveLoss":2.625,"lostNone":8,"lostCut":12}`<br>playloop: not met `{"residentDaysLoss":0.085,"lostMore":0,"aliveLoss":3.938,"lostNone":8,"lostCut":8}` |
| abilities-make-or-break | **not met** | proposed | C15 | capable: not met `{"residentDaysLoss":-0.028,"lostMore":0,"aliveLoss":0.75,"lostNone":8,"lostCut":8}`<br>playloop: met `{"residentDaysLoss":0.127,"lostMore":3,"aliveLoss":7.25,"lostNone":8,"lostCut":11}` |
| abilities-used | **not met** | proposed | C15 | capable: not met `{"playerUsedShare":0.615,"playerHeld":26,"villagerUsedShare":0.806,"villagerHeld":36,"playerNeverUsed":["blink","bribe","coin_guard","iron_stomach","long_table","molt","trophy_room","unbreakable","war_cry","water_breathing"],"villagerNeverUsed":["aegis_link","foresight","freeze_tag","gravity_well","raise_earth","second_wind","war_cry"]}`<br>playloop: not met `{"playerUsedShare":0.724,"playerHeld":29,"villagerUsedShare":0.806,"villagerHeld":36,"playerNeverUsed":["aegis_link","bribe","iron_stomach","leech","rage","turncoat","war_cry","water_breathing"],"villagerNeverUsed":["aegis_link","freeze_tag","live_broadcast","raise_earth","second_wind","war_cry","water_breathing"]}` |
| builds-gained | met | steve | C15 | capable: met `{"pathShare":1,"paths":10,"missing":[]}`<br>playloop: met `{"pathShare":1,"paths":10,"missing":[]}` |
| villagers-own-paths | **not met** | proposed | C6 | capable: met `{"villagers":187,"grewShare":0.914,"topGoal":"record","topGoalShare":0.091}`<br>playloop: not met `{"villagers":300,"grewShare":0.697,"topGoal":"heal","topGoalShare":0.087}` |
| selfishness-by-personality | **not met** | proposed | C6 | capable: not met `{"generous":69,"selfish":39,"generousWorkPerDay":445.107,"selfishWorkPerDay":460.778,"ratio":0.966}`<br>playloop: met `{"generous":209,"selfish":85,"generousWorkPerDay":364.161,"selfishWorkPerDay":213.891,"ratio":1.703}` |
| gardens-worth-it | met | proposed | C14 | capable: met `{"gardenKcal":780624,"gardenWorkDays":174.312,"gardenKcalPerDay":4478.302,"forageKcalPerDay":780.076,"ratio":5.741,"harvests":215,"bedsDiedToWeeds":36,"casts":{"player":254,"keeper":55,"other":199}}`<br>playloop: met `{"gardenKcal":3811423,"gardenWorkDays":577.818,"gardenKcalPerDay":6596.238,"forageKcalPerDay":813.041,"ratio":8.113,"harvests":713,"bedsDiedToWeeds":0,"casts":{"player":488,"keeper":215,"other":641}}` |
| info-both-ways | met | proposed | C5 | playloop: met `{"runShare":1,"heardPer10":7.5,"toldPer10":31.25}` |
| run-length | met | steve | C10 | capable: met `{"meanEndDay":99.25,"ended":7,"runs":8,"capped":1}` |

Slipped since baseline: food-solution-power (playloop), skills-make-or-break (playloop), abilities-make-or-break (capable)
