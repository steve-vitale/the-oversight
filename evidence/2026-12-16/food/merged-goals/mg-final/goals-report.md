# Goals eval

Source d15ae3438b4956d4, seeds 5001, 5002, 5003, 5004, 5005, 5006, 5007, 5008, 5009, 5010, 5011, 5012, 5013, 5014, 5015, 5016, 90 days, 2026-12-17T01:26:23.775Z.

| goal | verdict | threshold by | ledger | measures |
|---|---|---|---|---|
| food-limits | met | proposed | C14 | capable: met `{"hungryShare":0.088,"residentDaysGain":0.161,"lostSaved":11,"aliveGain":6.188}`<br>playloop: met `{"hungryShare":0.074,"residentDaysGain":0.233,"lostSaved":3,"aliveGain":1.375}` |
| food-solution-power | **not met** | proposed | C14 | capable: not met `{"spearman":0.121,"meanIntakePerResidentDay":224.563,"meanPowerPerResident":7.368}`<br>playloop: met `{"spearman":0.644,"meanIntakePerResidentDay":273.917,"meanPowerPerResident":4.653}` |
| skills-make-or-break | **not met** | proposed | C15 | capable: not met `{"residentDaysLoss":0.099,"lostMore":-2,"aliveLoss":-0.937,"lostNone":14,"lostCut":12}`<br>playloop: met `{"residentDaysLoss":0.114,"lostMore":0,"aliveLoss":0,"lostNone":16,"lostCut":16}` |
| abilities-make-or-break | **not met** | proposed | C15 | capable: not met `{"residentDaysLoss":-0.073,"lostMore":-5,"aliveLoss":-2.687,"lostNone":14,"lostCut":9}`<br>playloop: not met `{"residentDaysLoss":-0.027,"lostMore":-1,"aliveLoss":-0.375,"lostNone":16,"lostCut":15}` |
| abilities-used | **not met** | proposed | C15 | capable: not met `{"playerUsedShare":0.724,"playerHeld":29,"villagerUsedShare":0.8,"villagerHeld":35,"playerNeverUsed":["aegis_link","bird_strike","gravity_well","iron_stomach","long_table","molt","trophy_room","water_breathing"],"villagerNeverUsed":["blink","freeze_tag","gravity_well","leech","molt","turncoat","water_breathing"]}`<br>playloop: not met `{"playerUsedShare":0.704,"playerHeld":27,"villagerUsedShare":0.722,"villagerHeld":36,"playerNeverUsed":["iron_stomach","leech","long_table","raise_earth","retribution","second_wind","switcheroo","water_breathing"],"villagerNeverUsed":["aegis_link","blink","freeze_tag","gravity_well","leech","live_broadcast","second_wind","unbreakable","war_cry","water_breathing"]}` |
| builds-gained | met | steve | C15 | capable: met `{"pathShare":1,"paths":10,"missing":[]}`<br>playloop: met `{"pathShare":1,"paths":10,"missing":[]}` |
| villagers-own-paths | met | proposed | C6 | capable: met `{"villagers":174,"grewShare":0.891,"topGoal":"family","topGoalShare":0.092}`<br>playloop: met `{"villagers":141,"grewShare":0.894,"topGoal":"remember","topGoalShare":0.085}` |
| selfishness-by-personality | **not met** | proposed | C6 | capable: not met `{"generous":71,"selfish":39,"generousWorkPerDay":430.116,"selfishWorkPerDay":455.025,"ratio":0.945}`<br>playloop: met `{"generous":76,"selfish":40,"generousWorkPerDay":481.647,"selfishWorkPerDay":336.12,"ratio":1.433}` |
| gardens-worth-it | met | proposed | C14 | capable: met `{"gardenKcal":354801,"gardenWorkDays":135.021,"gardenKcalPerDay":2627.75,"forageKcalPerDay":818.74,"ratio":3.21,"harvests":153,"bedsDiedToWeeds":26,"casts":{"player":152,"keeper":76,"other":181}}`<br>playloop: met `{"gardenKcal":1848884,"gardenWorkDays":112.938,"gardenKcalPerDay":16370.86,"forageKcalPerDay":852.84,"ratio":19.196,"harvests":489,"bedsDiedToWeeds":0,"casts":{"player":452,"keeper":92,"other":487}}` |
| info-both-ways | met | proposed | C5 | playloop: met `{"runShare":0.938,"heardPer10":6.965,"toldPer10":9.806}` |
| run-length | **not met** | steve | C10 | capable: not met `{"meanEndDay":76.5,"ended":8,"runs":8,"capped":0}` |

Slipped since baseline: skills-make-or-break (capable), abilities-make-or-break (capable), abilities-make-or-break (playloop), run-length (capable)
