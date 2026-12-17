# Goals eval

Source 78eab286ad802e26, seeds 5001, 5002, 5003, 5004, 5005, 5006, 5007, 5008, 5009, 5010, 5011, 5012, 5013, 5014, 5015, 5016, 90 days, 2026-12-17T05:42:59.646Z.

| goal | verdict | threshold by | ledger | measures |
|---|---|---|---|---|
| food-limits | met | proposed | C14 | capable: met `{"hungryShare":0.088,"residentDaysGain":0.04,"lostSaved":4,"aliveGain":1.375}`<br>playloop: met `{"hungryShare":0.18,"residentDaysGain":0.346,"lostSaved":4,"aliveGain":2.125}` |
| food-solution-power | met | proposed | C14 | capable: met `{"spearman":0.432,"meanIntakePerResidentDay":225.334,"meanPowerPerResident":5.466}`<br>playloop: met `{"spearman":0.591,"meanIntakePerResidentDay":146.585,"meanPowerPerResident":3.968}` |
| skills-make-or-break | **not met** | proposed | C15 | capable: not met `{"residentDaysLoss":0.069,"lostMore":-2,"aliveLoss":-0.937,"lostNone":12,"lostCut":10}`<br>playloop: met `{"residentDaysLoss":0.164,"lostMore":0,"aliveLoss":0.438,"lostNone":13,"lostCut":13}` |
| abilities-make-or-break | **not met** | proposed | C15 | capable: not met `{"residentDaysLoss":-0.12,"lostMore":-2,"aliveLoss":-0.375,"lostNone":12,"lostCut":10}`<br>playloop: not met `{"residentDaysLoss":0.068,"lostMore":2,"aliveLoss":0.813,"lostNone":13,"lostCut":15}` |
| abilities-used | **not met** | proposed | C15 | capable: not met `{"playerUsedShare":0.654,"playerHeld":26,"villagerUsedShare":0.694,"villagerHeld":36,"playerNeverUsed":["bribe","iron_stomach","live_broadcast","long_table","mending_hands","molt","trophy_room","war_cry","water_breathing"],"villagerNeverUsed":["aegis_link","blink","coin_guard","freeze_tag","landslide","leech","raise_earth","second_wind","unbreakable","war_cry","water_breathing"]}`<br>playloop: not met `{"playerUsedShare":0.793,"playerHeld":29,"villagerUsedShare":0.882,"villagerHeld":34,"playerNeverUsed":["aegis_link","gravity_well","iron_stomach","turncoat","war_cry","water_breathing"],"villagerNeverUsed":["blink","gravity_well","war_cry","water_breathing"]}` |
| builds-gained | met | steve | C15 | capable: met `{"pathShare":1,"paths":10,"missing":[]}`<br>playloop: met `{"pathShare":1,"paths":10,"missing":[]}` |
| villagers-own-paths | met | proposed | C6 | capable: met `{"villagers":179,"grewShare":0.888,"topGoal":"record","topGoalShare":0.089}`<br>playloop: met `{"villagers":151,"grewShare":0.808,"topGoal":"heal","topGoalShare":0.093}` |
| selfishness-by-personality | **not met** | proposed | C6 | capable: not met `{"generous":67,"selfish":40,"generousWorkPerDay":403.093,"selfishWorkPerDay":551.37,"ratio":0.731}`<br>playloop: not met `{"generous":70,"selfish":42,"generousWorkPerDay":473.162,"selfishWorkPerDay":582.849,"ratio":0.812}` |
| gardens-worth-it | met | proposed | C14 | capable: met `{"gardenKcal":655544,"gardenWorkDays":138.789,"gardenKcalPerDay":4723.312,"forageKcalPerDay":814.582,"ratio":5.798,"harvests":204,"bedsDiedToWeeds":23,"casts":{"player":134,"keeper":83,"other":249}}`<br>playloop: met `{"gardenKcal":2215824,"gardenWorkDays":257.167,"gardenKcalPerDay":8616.296,"forageKcalPerDay":764.833,"ratio":11.266,"harvests":717,"bedsDiedToWeeds":0,"casts":{"player":450,"keeper":270,"other":569}}` |
| info-both-ways | met | proposed | C5 | playloop: met `{"runShare":1,"heardPer10":7.319,"toldPer10":20.979}` |
| run-length | **not met** | steve | C10 | capable: not met `{"meanEndDay":77.5,"ended":8,"runs":8,"capped":0}` |

Missed on the screen, met in the baseline: skills-make-or-break (capable), abilities-make-or-break (capable), abilities-make-or-break (playloop), run-length (capable)

Confirmation (64 seeds): skills-make-or-break (capable) not confirmed: met on the confirmation seeds; abilities-make-or-break (capable) not confirmed: the confirmation baseline did not meet it either; abilities-make-or-break (playloop) not confirmed: the confirmation baseline did not meet it either; run-length (capable) not confirmed: the confirmation baseline did not meet it either
