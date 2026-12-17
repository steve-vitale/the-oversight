# Goals eval

Source 6d027a6c9ee64210, seeds 5001, 5002, 5003, 5004, 5005, 5006, 5007, 5008, 5009, 5010, 5011, 5012, 5013, 5014, 5015, 5016, 90 days, 2026-12-17T03:52:48.498Z.

| goal | verdict | threshold by | ledger | measures |
|---|---|---|---|---|
| food-limits | met | proposed | C14 | capable: met `{"hungryShare":0.091,"residentDaysGain":-0.035,"lostSaved":5,"aliveGain":2.938}`<br>playloop: met `{"hungryShare":0.167,"residentDaysGain":0.222,"lostSaved":2,"aliveGain":3.313}` |
| food-solution-power | **not met** | proposed | C14 | capable: met `{"spearman":0.668,"meanIntakePerResidentDay":225.323,"meanPowerPerResident":6.398}`<br>playloop: not met `{"spearman":-0.053,"meanIntakePerResidentDay":312.437,"meanPowerPerResident":1.719}` |
| skills-make-or-break | **not met** | proposed | C15 | capable: met `{"residentDaysLoss":0.232,"lostMore":6,"aliveLoss":2.875,"lostNone":8,"lostCut":14}`<br>playloop: not met `{"residentDaysLoss":0.063,"lostMore":2,"aliveLoss":-0.062,"lostNone":9,"lostCut":11}` |
| abilities-make-or-break | **not met** | proposed | C15 | capable: not met `{"residentDaysLoss":0.066,"lostMore":2,"aliveLoss":0.813,"lostNone":8,"lostCut":10}`<br>playloop: met `{"residentDaysLoss":0.144,"lostMore":4,"aliveLoss":5.5,"lostNone":9,"lostCut":13}` |
| abilities-used | **not met** | proposed | C15 | capable: not met `{"playerUsedShare":0.654,"playerHeld":26,"villagerUsedShare":0.806,"villagerHeld":36,"playerNeverUsed":["aegis_link","coin_guard","iron_stomach","live_broadcast","long_table","molt","trophy_room","turncoat","water_breathing"],"villagerNeverUsed":["aegis_link","foresight","freeze_tag","gravity_well","molt","second_wind","water_breathing"]}`<br>playloop: not met `{"playerUsedShare":0.889,"playerHeld":27,"villagerUsedShare":0.909,"villagerHeld":33,"playerNeverUsed":["gravity_well","iron_stomach","water_breathing"],"villagerNeverUsed":["gravity_well","war_cry","water_breathing"]}` |
| builds-gained | met | steve | C15 | capable: met `{"pathShare":1,"paths":10,"missing":[]}`<br>playloop: met `{"pathShare":1,"paths":10,"missing":[]}` |
| villagers-own-paths | **not met** | proposed | C6 | capable: met `{"villagers":183,"grewShare":0.885,"topGoal":"record","topGoalShare":0.093}`<br>playloop: not met `{"villagers":305,"grewShare":0.689,"topGoal":"escape","topGoalShare":0.089}` |
| selfishness-by-personality | **not met** | proposed | C6 | capable: not met `{"generous":70,"selfish":40,"generousWorkPerDay":349.631,"selfishWorkPerDay":435.18,"ratio":0.803}`<br>playloop: not met `{"generous":210,"selfish":76,"generousWorkPerDay":328.091,"selfishWorkPerDay":355.985,"ratio":0.922}` |
| gardens-worth-it | met | proposed | C14 | capable: met `{"gardenKcal":745029,"gardenWorkDays":111.831,"gardenKcalPerDay":6662.113,"forageKcalPerDay":816.564,"ratio":8.159,"harvests":263,"bedsDiedToWeeds":38,"casts":{"player":218,"keeper":122,"other":252}}`<br>playloop: met `{"gardenKcal":2466768,"gardenWorkDays":270.599,"gardenKcalPerDay":9115.955,"forageKcalPerDay":809.198,"ratio":11.265,"harvests":634,"bedsDiedToWeeds":0,"casts":{"player":526,"keeper":138,"other":652}}` |
| info-both-ways | met | proposed | C5 | playloop: met `{"runShare":1,"heardPer10":7.771,"toldPer10":32.556}` |
| run-length | met | steve | C10 | capable: met `{"meanEndDay":105.375,"ended":8,"runs":8,"capped":0}` |

Slipped since baseline: food-solution-power (playloop), skills-make-or-break (playloop), abilities-make-or-break (capable)
