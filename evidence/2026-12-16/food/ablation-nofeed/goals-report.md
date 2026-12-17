# Goals eval

Source 1fd936367b2252fd, seeds 5001, 5002, 5003, 5004, 5005, 5006, 5007, 5008, 5009, 5010, 5011, 5012, 5013, 5014, 5015, 5016, 90 days, 2026-12-16T22:14:16.589Z.

| goal | verdict | threshold by | ledger | measures |
|---|---|---|---|---|
| food-limits | met | proposed | C14 | capable: met `{"hungryShare":0.107,"residentDaysGain":0.107,"lostSaved":6,"aliveGain":3.5}`<br>playloop: met `{"hungryShare":0.068,"residentDaysGain":0.166,"lostSaved":1,"aliveGain":0.375}` |
| food-solution-power | met | proposed | C14 | capable: met `{"spearman":0.418,"meanIntakePerResidentDay":182.26,"meanPowerPerResident":6.083}`<br>playloop: met `{"spearman":0.441,"meanIntakePerResidentDay":124.384,"meanPowerPerResident":1.838}` |
| skills-make-or-break | met | proposed | C15 | capable: met `{"residentDaysLoss":0.161,"lostMore":0,"aliveLoss":0.438,"lostNone":13,"lostCut":13}`<br>playloop: met `{"residentDaysLoss":0.226,"lostMore":0,"aliveLoss":0,"lostNone":16,"lostCut":16}` |
| abilities-make-or-break | **not met** | proposed | C15 | capable: not met `{"residentDaysLoss":0.035,"lostMore":1,"aliveLoss":0.813,"lostNone":13,"lostCut":14}`<br>playloop: not met `{"residentDaysLoss":-0.083,"lostMore":0,"aliveLoss":0,"lostNone":16,"lostCut":16}` |
| abilities-used | **not met** | proposed | C15 | capable: not met `{"playerUsedShare":0.69,"playerHeld":29,"villagerUsedShare":0.686,"villagerHeld":35,"playerNeverUsed":["bribe","freeze_tag","green_whisper","iron_stomach","live_broadcast","long_table","second_wind","trophy_room","unbreakable"],"villagerNeverUsed":["aegis_link","blink","coin_guard","freeze_tag","gravity_well","leech","retribution","second_wind","unbreakable","war_cry","water_breathing"]}`<br>playloop: not met `{"playerUsedShare":0.75,"playerHeld":24,"villagerUsedShare":0.645,"villagerHeld":31,"playerNeverUsed":["iron_stomach","molt","pocket_sand","second_wind","the_crowd_moves","water_breathing"],"villagerNeverUsed":["aegis_link","blink","freeze_tag","gravity_well","leech","long_table","scream_cheese","trade_of_blows","turncoat","war_cry","water_breathing"]}` |
| builds-gained | met | steve | C15 | capable: met `{"pathShare":1,"paths":10,"missing":[]}`<br>playloop: met `{"pathShare":1,"paths":10,"missing":[]}` |
| villagers-own-paths | **not met** | proposed | C6 | capable: met `{"villagers":185,"grewShare":0.914,"topGoal":"family","topGoalShare":0.086}`<br>playloop: not met `{"villagers":139,"grewShare":0.655,"topGoal":"lead","topGoalShare":0.079}` |
| selfishness-by-personality | **not met** | proposed | C6 | capable: not met `{"generous":75,"selfish":39,"generousWorkPerDay":356.769,"selfishWorkPerDay":375.056,"ratio":0.951}`<br>playloop: not met `{"generous":74,"selfish":38,"generousWorkPerDay":366.355,"selfishWorkPerDay":361.468,"ratio":1.014}` |
| gardens-worth-it | met | proposed | C14 | capable: met `{"gardenKcal":533134,"gardenWorkDays":108.292,"gardenKcalPerDay":4923.13,"forageKcalPerDay":801.686,"ratio":6.141,"harvests":193,"bedsDiedToWeeds":33,"casts":{"player":148,"keeper":107,"other":148}}`<br>playloop: met `{"gardenKcal":837319,"gardenWorkDays":99.563,"gardenKcalPerDay":8409.984,"forageKcalPerDay":862,"ratio":9.756,"harvests":359,"bedsDiedToWeeds":0,"casts":{"player":366,"keeper":96,"other":349}}` |
| info-both-ways | met | proposed | C5 | playloop: met `{"runShare":1,"heardPer10":6.694,"toldPer10":10.181}` |
| run-length | met | steve | C10 | capable: met `{"meanEndDay":83.5,"ended":8,"runs":8,"capped":0}` |

Slipped since baseline: abilities-make-or-break (capable), abilities-make-or-break (playloop)
