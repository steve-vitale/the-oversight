# Facts on the data, not in the words

w16, 2026-12-26. Agent decisions, asked for by the lead. Branch agent/w16-facts, from fdf9c375d6. This one changes play: it needs a 16.

## Rows where the word search and the new field disagree

- **Secrets: 0 of 20.** Only "can't read" was read this way, and it matched the right secret and no other. The field makes that safe against new wording.
- **Jobs: 59 of 78** for the kind of work, which picks a liar's believable cover; **7 of 78** for what faking it would fumble. The search took the first word of each listed cover, so "ER nurse" became the letters "er", and a farmer, a plumber and a lawyer all counted as medical: 47 jobs did, 8 are.
- **Evidence: 0 of 153 pieces** in 8 bot runs (39 doubts, 53 presses, seeds 727201-727204, capable and playloop, 90 days asked). Reading the code finds three that can go wrong, each proven by a prepared case in test-what-it-is.js:
  - Hearing somebody's story again added the same note again. The check looked for "heard their own story"; the note says "heard Ana's own story". Each extra note made a confession likelier.
  - A doubt about their work could be answered with a lie about their town, if its words mentioned that town.
  - Your own note of when you heard their story could be the line you say to their face.

26 of the 153 pieces still have no kind: sightings of theft, plots, and "prodded" from the soft probe. They sort by their words, as all evidence in older saves does.

Decided row by row from the job itself. "None" for the kind of work means a liar picks a cover from anywhere; for the fumble it means the general line, "do the work they claim to know". No line was written for this.

### Kind of work: 59 of 78 jobs differ

| Job | By words | Now |
|---|---|---|
| ESL teacher | medical | knowledge |
| interpreter | medical | knowledge |
| farmer | medical | outdoors |
| carpenter | medical | mechanical |
| trail crew lead | none | outdoors |
| army medic | none | medical |
| fishing guide | none | outdoors |
| community gardener | medical | outdoors |
| Dentist | none | medical |
| Firefighter | medical | uniformed |
| Police officer | medical | uniformed |
| emergency dispatcher | medical | uniformed |
| Social worker | medical | care |
| plumber | medical | mechanical |
| locksmith | none | mechanical |
| welder | medical | mechanical |
| roofer | medical | mechanical |
| mason | none | mechanical |
| HVAC tech | none | mechanical |
| appliance repair tech | none | mechanical |
| exterminator | medical | service |
| glazier | medical | mechanical |
| Beekeeper | medical | outdoors |
| Butcher | medical | food |
| Baker | medical | food |
| Fisherman | medical | outdoors |
| Rancher | medical | outdoors |
| Wild food forager | medical | outdoors |
| Vintner | medical | food |
| Mushroom grower | medical | outdoors |
| Sailor | none | outdoors |
| programmer | medical | office |
| truck driver | medical | service |
| street artist | none | craft |
| lawyer | medical | office |
| infantry soldier | medical | uniformed |
| bush pilot | none | outdoors |
| bartender | medical | service |
| barber | medical | service |
| dockworker | medical | service |
| crossing guard | none | service |
| piano tuner | medical | craft |
| florist | none | service |
| postal worker | medical | service |
| taxi driver | medical | service |
| bike messenger | medical | service |
| lifeguard | none | uniformed |
| zookeeper | medical | outdoors |
| pottery instructor | medical | craft |
| hotel housekeeper | medical | service |
| comic shop owner | medical | service |
| chimney sweep | none | mechanical |
| tattoo artist | none | craft |
| aquarium keeper | medical | outdoors |
| arborist | none | outdoors |
| bus driver | medical | service |
| dry cleaner | medical | service |
| sign painter | medical | craft |
| rail conductor | none | service |

### What faking it would fumble: 7 of 78 jobs differ

| Job | By words | Now |
|---|---|---|
| fishing guide | animal | none |
| community gardener | none | soil |
| Veterinarian | none | wound |
| HVAC tech | none | machine |
| appliance repair tech | none | machine |
| Butcher | none | kitchen |
| Fisherman | animal | none |

### Covers nobody at Haven really did (32 names)

Kind of work, 18 differ: delivery driver (medical, now service), engineer (medical, now mechanical), fisher (medical, now outdoors), fishmonger (medical, now food), housekeeper (medical, now service), jeweler (medical, now craft), logger (medical, now outdoors), manager (medical, now office), park ranger (medical, now outdoors), potter (medical, now craft), researcher (medical, now knowledge), retail clerk (medical, now service), server (medical, now service), soldier (medical, now uniformed), teacher (medical, now knowledge), therapist (medical, now care), weaver (medical, now craft), writer (medical, now knowledge).

Fumble, 5 differ: engineer (none, now machine), fisher (animal, now none), fishmonger (animal, now none), machinist (none, now machine), surgeon (none, now wound).

## The 16: terms, written and committed before the first run

- **Before:** 90dc509774 (agent/w16-quoted-words). **After:** 3e6da04b94 (this branch). Same lean recipe for both: `git archive <hash> src scripts index.html sw.js`, without scripts/test-*, analyze*, journey*, probe*, diag* and .visual-baselines.
- **What changes in play:** which cover somebody lying about their work picks; what faking that work is seen to fumble; hearing a story again adds nothing; a doubt is answered only with the lie it is about; your own note is never said aloud. The secrets change nothing: the same one secret is read as before.
- **Runs:** seeds 727301-727316 (the lead's), bots capable and playloop, 90 days, one run at a time: 64 runs. `collect.js` reads one run and changes nothing; `readout.js` pairs by seed.
- **Clear harm:** a paired 95% interval wholly on the bad side in shared-window resident-days or lost Havens, for either bot. That stops the merge.
- **Shared window:** the earlier end of the two runs cuts both; a fallen Haven counts nobody after its fall. This is the corrected readout of the 16 before this one, unchanged but for the seeds.
- Everything else is reported and is neither pass nor fail. A clear move there, wins included, is looked into before the merge.
- An empty or failed run is rerun and named, never dropped.
- **Exposure first:** `expose.js` plays the code before the change on seeds 727205-727208 and counts where each change would have acted. It is read and sent before any outcome is opened.

## Exposure (read before any outcome)

8 runs of the code before, seeds 727205-727208, 90 days asked:

| | capable | playloop |
|---|---|---|
| Lies told about work | 8 | 14 |
| ...where the kind of work differs | 7 | 8 |
| Doubts pressed | 29 | 37 |
| Watching someone fumble a trade | 0 | 0 |
| A story heard again; a press with a repeated note; a doubt answered with another lie; your own note said aloud | 0 | 0 |

A loose pattern first counted 2 "own note" lines; both were the doubt's own wording, so the count is 0.

## Result: no measure moved, in any pair

All 32 pairs are the same in every field collected (`summary.txt.gz` is the readout). Resident-days 879.69 for capable and 1,486.63 for playloop in both arms; lost Havens 1 of 16 per bot in both. No clear harm.

That is not because the same code ran twice: `lies.js` shows the same person in seed 727301, playloop, a locksmith, saying "journalist" before and "welder" after. The believable cover changes what is said, and nothing these bots do depends on which trade it is.

What this 16 cannot show: the three evidence faults never came up in bot play (exposure 0), so their fixes rest on the prepared cases in test-what-it-is.js, not on these runs.
