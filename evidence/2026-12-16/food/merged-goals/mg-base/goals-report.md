# Goals eval

Source 27c821dd9a840deb, seeds 5001, 5002, 5003, 5004, 5005, 5006, 5007, 5008, 5009, 5010, 5011, 5012, 5013, 5014, 5015, 5016, 90 days, 2026-12-17T01:24:51.428Z.

| goal | verdict | threshold by | ledger | measures |
|---|---|---|---|---|
| food-limits | **not met** | proposed | C14 | capable: met `{"hungryShare":0.077,"residentDaysGain":0.061,"lostSaved":4,"aliveGain":1.563}`<br>playloop: not met `{"hungryShare":0.067,"residentDaysGain":0.007,"lostSaved":1,"aliveGain":0.438}` |
| food-solution-power | met | proposed | C14 | capable: met `{"spearman":0.403,"meanIntakePerResidentDay":188.204,"meanPowerPerResident":6.151}`<br>playloop: met `{"spearman":0.476,"meanIntakePerResidentDay":183.825,"meanPowerPerResident":2.348}` |
| skills-make-or-break | met | proposed | C15 | capable: met `{"residentDaysLoss":0.1,"lostMore":4,"aliveLoss":2.625,"lostNone":10,"lostCut":14}`<br>playloop: met `{"residentDaysLoss":0.14,"lostMore":0,"aliveLoss":0,"lostNone":16,"lostCut":16}` |
| abilities-make-or-break | **not met** | proposed | C15 | capable: not met `{"residentDaysLoss":0.017,"lostMore":1,"aliveLoss":0.563,"lostNone":10,"lostCut":11}`<br>playloop: not met `{"residentDaysLoss":0.059,"lostMore":0,"aliveLoss":0,"lostNone":16,"lostCut":16}` |
| abilities-used | **not met** | proposed | C15 | capable: not met `{"playerUsedShare":0.704,"playerHeld":27,"villagerUsedShare":0.806,"villagerHeld":36,"playerNeverUsed":["blink","freeze_tag","gravity_well","long_table","retribution","second_wind","stoke","trophy_room"],"villagerNeverUsed":["coin_guard","freeze_tag","gravity_well","leech","molt","second_wind","water_breathing"]}`<br>playloop: not met `{"playerUsedShare":0.793,"playerHeld":29,"villagerUsedShare":0.759,"villagerHeld":29,"playerNeverUsed":["iron_stomach","leech","long_table","molt","trophy_room","turncoat"],"villagerNeverUsed":["aegis_link","freeze_tag","gravity_well","leech","scream_cheese","trophy_room","war_cry"]}` |
| builds-gained | met | steve | C15 | capable: met `{"pathShare":1,"paths":10,"missing":[]}`<br>playloop: met `{"pathShare":1,"paths":10,"missing":[]}` |
| villagers-own-paths | **not met** | proposed | C6 | capable: met `{"villagers":171,"grewShare":0.871,"topGoal":"alone","topGoalShare":0.082}`<br>playloop: not met `{"villagers":129,"grewShare":0.674,"topGoal":"alone","topGoalShare":0.085}` |
| selfishness-by-personality | **not met** | proposed | C6 | capable: not met `{"generous":73,"selfish":38,"generousWorkPerDay":392.067,"selfishWorkPerDay":465.299,"ratio":0.843}`<br>playloop: not met `{"generous":70,"selfish":36,"generousWorkPerDay":464.806,"selfishWorkPerDay":580.757,"ratio":0.8}` |
| gardens-worth-it | met | proposed | C14 | capable: met `{"gardenKcal":849915,"gardenWorkDays":88.771,"gardenKcalPerDay":9574.26,"forageKcalPerDay":837.748,"ratio":11.429,"harvests":183,"bedsDiedToWeeds":17,"casts":{"player":348,"keeper":57,"other":152}}`<br>playloop: met `{"gardenKcal":1727550,"gardenWorkDays":101.646,"gardenKcalPerDay":16995.778,"forageKcalPerDay":891.691,"ratio":19.06,"harvests":493,"bedsDiedToWeeds":0,"casts":{"player":480,"keeper":49,"other":380}}` |
| info-both-ways | met | proposed | C5 | playloop: met `{"runShare":0.938,"heardPer10":6.931,"toldPer10":9.66}` |
| run-length | met | steve | C10 | capable: met `{"meanEndDay":88.125,"ended":8,"runs":8,"capped":0}` |

Slipped since baseline: abilities-make-or-break (capable), abilities-make-or-break (playloop)
