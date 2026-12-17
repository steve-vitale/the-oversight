# Goals eval

Source 25a0444fc10886ed, seeds 5001, 5002, 5003, 5004, 5005, 5006, 5007, 5008, 5009, 5010, 5011, 5012, 5013, 5014, 5015, 5016, 90 days, 2026-12-16T23:00:43.895Z.

| goal | verdict | threshold by | ledger | measures |
|---|---|---|---|---|
| food-limits | met | proposed | C14 | capable: met `{"hungryShare":0.08,"residentDaysGain":0.084,"lostSaved":5,"aliveGain":2.75}`<br>playloop: met `{"hungryShare":0.093,"residentDaysGain":0.202,"lostSaved":2,"aliveGain":1.375}` |
| food-solution-power | met | proposed | C14 | capable: met `{"spearman":0.485,"meanIntakePerResidentDay":171.728,"meanPowerPerResident":4.833}`<br>playloop: met `{"spearman":0.529,"meanIntakePerResidentDay":120.243,"meanPowerPerResident":2.239}` |
| skills-make-or-break | **not met** | proposed | C15 | capable: not met `{"residentDaysLoss":-0.049,"lostMore":-2,"aliveLoss":-1.437,"lostNone":13,"lostCut":11}`<br>playloop: met `{"residentDaysLoss":0.142,"lostMore":0,"aliveLoss":-0.375,"lostNone":15,"lostCut":15}` |
| abilities-make-or-break | **not met** | proposed | C15 | capable: not met `{"residentDaysLoss":-0.014,"lostMore":1,"aliveLoss":0.563,"lostNone":13,"lostCut":14}`<br>playloop: not met `{"residentDaysLoss":-0.021,"lostMore":-1,"aliveLoss":-0.562,"lostNone":15,"lostCut":14}` |
| abilities-used | **not met** | proposed | C15 | capable: not met `{"playerUsedShare":0.786,"playerHeld":28,"villagerUsedShare":0.743,"villagerHeld":35,"playerNeverUsed":["aegis_link","blink","gravity_well","iron_stomach","trophy_room","turncoat"],"villagerNeverUsed":["blink","freeze_tag","leech","molt","second_wind","switcheroo","turncoat","war_cry","water_breathing"]}`<br>playloop: not met `{"playerUsedShare":0.64,"playerHeld":25,"villagerUsedShare":0.688,"villagerHeld":32,"playerNeverUsed":["blink","iron_stomach","long_table","molt","raise_earth","second_wind","trophy_room","turncoat","unbreakable"],"villagerNeverUsed":["aegis_link","blink","bribe","freeze_tag","gravity_well","trophy_room","turncoat","unbreakable","war_cry","water_breathing"]}` |
| builds-gained | met | steve | C15 | capable: met `{"pathShare":1,"paths":10,"missing":[]}`<br>playloop: met `{"pathShare":1,"paths":10,"missing":[]}` |
| villagers-own-paths | **not met** | proposed | C6 | capable: not met `{"villagers":180,"grewShare":0.694,"topGoal":"alone","topGoalShare":0.083}`<br>playloop: not met `{"villagers":156,"grewShare":0.59,"topGoal":"family","topGoalShare":0.115}` |
| selfishness-by-personality | **not met** | proposed | C6 | capable: not met `{"generous":81,"selfish":47,"generousWorkPerDay":391.943,"selfishWorkPerDay":490.145,"ratio":0.8}`<br>playloop: not met `{"generous":83,"selfish":48,"generousWorkPerDay":333.283,"selfishWorkPerDay":359.337,"ratio":0.927}` |
| gardens-worth-it | met | proposed | C14 | capable: met `{"gardenKcal":505057,"gardenWorkDays":102.437,"gardenKcalPerDay":4930.392,"forageKcalPerDay":818.108,"ratio":6.027,"harvests":125,"bedsDiedToWeeds":22,"casts":{"player":186,"keeper":94,"other":149}}`<br>playloop: met `{"gardenKcal":1287388,"gardenWorkDays":133.688,"gardenKcalPerDay":9629.831,"forageKcalPerDay":852.008,"ratio":11.303,"harvests":466,"bedsDiedToWeeds":0,"casts":{"player":450,"keeper":71,"other":384}}` |
| info-both-ways | met | proposed | C5 | playloop: met `{"runShare":1,"heardPer10":7.458,"toldPer10":13.514}` |
| run-length | met | steve | C10 | capable: met `{"meanEndDay":93.75,"ended":7,"runs":8,"capped":1}` |

Slipped since baseline: skills-make-or-break (capable), abilities-make-or-break (capable), abilities-make-or-break (playloop), villagers-own-paths (capable)
