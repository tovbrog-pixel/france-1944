# Decision consistency, 20 runs

Author: Tov Binyamin Brog. Built by `tools/decision-report.js` from the decision logs (`F44_DECLOG=1`). Seeds: 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120.

## Decisions logged

| Commander / decision point | Choices (count) |
| --- | --- |
| army / corps | attack 1197, main 536, supply 112 |
| theater / arrive | hold 518, reroute 103, reserve 5 |
| theater / assign | back 8330, sec 1135, res 375 |
| theater / event | garrison 33, garrisonOut 33, turned 20, withdraw 20 |
| theater / hca | none 1126, attack 97, fail 2 |
| theater / lend | none 2586, lend 5 |
| theater / reserve | refit 11344, wait 8907, commit 14 |
| theater / step | stay 1003, step 185 |

## Flip-flops

| Commander | Changes of task | Within 24 h of the last | Back to an earlier task (theater 48 h, army 72 h) | Per run |
| --- | --- | --- | --- | --- |
| Theater commander, division tasks | 966 | 94 (10%) | 3 (0%) | 0.15 |
| Army AI, corps objectives | 1325 | 259 (20%) | 18 (1%) | 0.9 |

Most reversals, theater: 77th Division (1), 243rd Division (1), 91st Airlanding Division (1). Army: US XX Corps (6), US VIII Corps (5), US XV Corps (5), US XII Corps (2).

## Same situation, same call

A bin needs 5 decisions to count. Coverage is the share of decisions that fall in such bins.

| Decision point | Decisions | Coverage | Usual choice taken | Runs agreeing on each bin's usual choice | Least settled bin (choices) |
| --- | --- | --- | --- | --- | --- |
| arrive | 626 | 97% | 100% | 100% | all bins settled |
| reserve | 11362 | 100% | 100% | 99% | pressure 0.3-1, km >=50, home <0.6, str <0.4, rested >=24 (refit 7, wait 2), 78% |
| lend | 2591 | 100% | 100% | 100% | worst 5-8 (none 111, lend 1), 99% |
| hca | 1225 | 99% | 100% | 99% | targets <2, odds <0.4, str 0.6-0.8 (attack 11, fail 1), 92% |
| step | 1188 | 100% | 100% | 100% | behind 5-10, ratio 1-2 (stay 93, step 2), 98% |
| corps | 1845 | 100% | 73% | 86% | supply >=0.6, km <10, divisions >=3 (main 29, attack 23), 56% |

Reserve checks left out above because no sector lay within reach (`commitKm`): 8903, about 2671 division-hours a run. Most: 116th Panzer Division (890 h a run), 5th Parachute Division (833 h a run), 266th Division (Kampfgruppe) (246 h a run), 353rd Division (Kampfgruppe) (162 h a run).

## Outcome by choice

A day after the decision (72 hours for corps objectives). Pressure is enemy battalions near the sector over our own; strength counts only divisions on the map.

| Decision point | Choice | Decisions | Pressure then | Pressure after | Strength then | Strength after | Objective held or taken after |
| --- | --- | --- | --- | --- | --- | --- | --- |
| arrive | hold | 518 | 0.56 | 0.77 | - | 0.73 | - |
| arrive | reroute | 103 | 4.69 | 3.2 | - | 0.53 | - |
| arrive | reserve | 5 | 0.15 | 0.89 | - | 0.79 | - |
| corps | attack | 1099 | - | - | - | - | 92% |
| corps | main | 490 | - | - | - | - | 92% |
| hca | attack | 97 | - | - | 0.82 | 0.7 | 38% |
| hca | fail | 2 | - | - | 0.8 | 0.43 | 0% |
| hca | none | 1126 | - | - | 0.79 | 0.65 | - |
| lend | lend | 5 | 4.57 | 3.58 | - | - | - |
| lend | none | 2510 | 3.5 | 3.19 | - | - | - |
| reserve | commit | 14 | 3.62 | 2.39 | 0.5 | 0.38 | - |
| reserve | refit | 11344 | 1.25 | 1.17 | 0.1 | 0.1 | - |
| reserve | wait | 8907 | 0 | 0 | 0.99 | 0.99 | - |
| step | stay | 1003 | - | 1.5 | - | 0.73 | - |
| step | step | 185 | - | 2.28 | - | 0.56 | - |

The bins and windows are report settings (inference), chosen to make the measure readable; the decisions themselves come from the engine rules in `engine/src/theater.js` and `engine/src/command.js`.
