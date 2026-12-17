# Goals eval

Source 5c8fd8562612a109, seeds 5001, 5002, 5003, 5004, 5005, 5006, 5007, 5008, 5009, 5010, 5011, 5012, 5013, 5014, 5015, 5016, 90 days, 2026-12-17T02:11:32.027Z.

| goal | verdict | threshold by | ledger | measures |
|---|---|---|---|---|
| food-limits | met | proposed | C14 | capable: met `{"hungryShare":0.101,"residentDaysGain":0.126,"lostSaved":6,"aliveGain":3.875}`<br>playloop: met `{"hungryShare":0.092,"residentDaysGain":0.198,"lostSaved":1,"aliveGain":0.063}` |
| food-solution-power | **not met** | proposed | C14 | capable: not met `{"spearman":0.147,"meanIntakePerResidentDay":229.043,"meanPowerPerResident":7.225}`<br>playloop: not met `{"spearman":-0.159,"meanIntakePerResidentDay":274.506,"meanPowerPerResident":4.369}` |
| skills-make-or-break | **not met** | proposed | C15 | capable: not met `{"residentDaysLoss":0.089,"lostMore":1,"aliveLoss":0.563,"lostNone":12,"lostCut":13}`<br>playloop: met `{"residentDaysLoss":0.188,"lostMore":-1,"aliveLoss":-0.187,"lostNone":16,"lostCut":15}` |
| abilities-make-or-break | **not met** | proposed | C15 | capable: not met `{"residentDaysLoss":0.015,"lostMore":0,"aliveLoss":0.688,"lostNone":12,"lostCut":12}`<br>playloop: not met `{"residentDaysLoss":0.072,"lostMore":0,"aliveLoss":0,"lostNone":16,"lostCut":16}` |
| abilities-used | **not met** | proposed | C15 | capable: not met `{"playerUsedShare":0.773,"playerHeld":22,"villagerUsedShare":0.829,"villagerHeld":35,"playerNeverUsed":["iron_stomach","long_table","stoke","trophy_room","turncoat"],"villagerNeverUsed":["blink","freeze_tag","landslide","leech","second_wind","water_breathing"]}`<br>playloop: not met `{"playerUsedShare":0.808,"playerHeld":26,"villagerUsedShare":0.806,"villagerHeld":36,"playerNeverUsed":["iron_stomach","leech","long_table","trophy_room","war_cry"],"villagerNeverUsed":["blink","freeze_tag","gravity_well","leech","switcheroo","unbreakable","water_breathing"]}` |
| builds-gained | met | steve | C15 | capable: met `{"pathShare":1,"paths":10,"missing":[]}`<br>playloop: met `{"pathShare":1,"paths":10,"missing":[]}` |
| villagers-own-paths | met | proposed | C6 | capable: met `{"villagers":173,"grewShare":0.902,"topGoal":"family","topGoalShare":0.087}`<br>playloop: met `{"villagers":140,"grewShare":0.757,"topGoal":"alone","topGoalShare":0.086}` |
| selfishness-by-personality | **not met** | proposed | C6 | capable: not met `{"generous":71,"selfish":40,"generousWorkPerDay":379.915,"selfishWorkPerDay":518.8,"ratio":0.732}`<br>playloop: not met `{"generous":75,"selfish":38,"generousWorkPerDay":432.394,"selfishWorkPerDay":444.764,"ratio":0.972}` |
| gardens-worth-it | met | proposed | C14 | capable: met `{"gardenKcal":465000,"gardenWorkDays":221.854,"gardenKcalPerDay":2095.971,"forageKcalPerDay":812.756,"ratio":2.579,"harvests":179,"bedsDiedToWeeds":33,"casts":{"player":154,"keeper":77,"other":169}}`<br>playloop: met `{"gardenKcal":2163005,"gardenWorkDays":280.682,"gardenKcalPerDay":7706.24,"forageKcalPerDay":821.995,"ratio":9.375,"harvests":520,"bedsDiedToWeeds":0,"casts":{"player":602,"keeper":118,"other":433}}` |
| info-both-ways | met | proposed | C5 | playloop: met `{"runShare":1,"heardPer10":7.125,"toldPer10":10.194}` |
| run-length | **not met** | steve | C10 | capable: not met `{"meanEndDay":79.125,"ended":8,"runs":8,"capped":0}` |

Slipped since baseline: food-solution-power (playloop), skills-make-or-break (capable), abilities-make-or-break (capable), abilities-make-or-break (playloop), run-length (capable)
