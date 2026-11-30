# Decision consistency, 20 runs

Author: Tov Binyamin Brog. Built by `tools/decision-report.js` from the decision logs (`F44_DECLOG=1`). Seeds: 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120.

## Decisions logged

| Commander / decision point | Choices (count) |
| --- | --- |
| army / corps | attack 1146, main 500, supply 133 |
| theater / arrive | hold 553, reroute 106, reserve 3 |
| theater / assign | back 8494, sec 1216, res 378 |
| theater / event | garrison 40, garrisonOut 40, turned 20, withdraw 20 |
| theater / hca | none 1101, attack 94 |
| theater / lend | none 2081 |
| theater / reserve | refit 12496, wait 9314, commit 17 |
| theater / step | stay 1024, step 183 |

## Flip-flops

| Commander | Changes of task | Within 24 h of the last | Back to an earlier task (theater 48 h, army 72 h) | Per run |
| --- | --- | --- | --- | --- |
| Theater commander, division tasks | 1010 | 93 (9%) | 2 (0%) | 0.1 |
| Army AI, corps objectives | 1265 | 204 (16%) | 17 (1%) | 0.85 |

Most reversals, theater: 91st Airlanding Division (2). Army: US XX Corps (6), US VIII Corps (5), US XV Corps (4), US XII Corps (2).

## Same situation, same call

A bin needs 5 decisions to count. Coverage is the share of decisions that fall in such bins.

| Decision point | Decisions | Coverage | Usual choice taken | Runs agreeing on each bin's usual choice | Least settled bin (choices) |
| --- | --- | --- | --- | --- | --- |
| arrive | 662 | 97% | 100% | 100% | all bins settled |
| reserve | 12515 | 100% | 100% | 100% | pressure >=3, km 10-25, home >=0.6, str <0.4, rested <24 (refit 58, commit 1), 98% |
| lend | 2081 | 100% | 100% | 100% | all bins settled |
| hca | 1195 | 99% | 100% | 100% | all bins settled |
| step | 1207 | 100% | 100% | 100% | behind 10-20, ratio 1-2 (stay 77, step 1), 99% |
| corps | 1779 | 100% | 72% | 80% | supply >=0.6, km <10, divisions >=3 (main 26, attack 26), 50% |

Reserve checks left out above because no sector lay within reach (`commitKm`): 9312, about 2794 division-hours a run. Most: 116th Panzer Division (988 h a run), 5th Parachute Division (858 h a run), 266th Division (Kampfgruppe) (246 h a run), 353rd Division (Kampfgruppe) (162 h a run).

## Outcome by choice

A day after the decision (72 hours for corps objectives). Pressure is enemy battalions near the sector over our own; strength counts only divisions on the map.

| Decision point | Choice | Decisions | Pressure then | Pressure after | Strength then | Strength after | Objective held or taken after |
| --- | --- | --- | --- | --- | --- | --- | --- |
| arrive | hold | 553 | 0.58 | 0.74 | - | 0.75 | - |
| arrive | reroute | 106 | 4.19 | 2.77 | - | 0.55 | - |
| arrive | reserve | 3 | 0.27 | 2 | - | 0.86 | - |
| corps | attack | 1054 | - | - | - | - | 89% |
| corps | main | 458 | - | - | - | - | 90% |
| hca | attack | 94 | - | - | 0.84 | 0.67 | 41% |
| hca | none | 1101 | - | - | 0.8 | 0.67 | - |
| lend | none | 2006 | 3.56 | 3.23 | - | - | - |
| reserve | commit | 17 | 3.97 | 3.51 | 0.4 | 0.31 | - |
| reserve | refit | 12496 | 1 | 0.94 | 0.11 | 0.11 | - |
| reserve | wait | 9314 | 0 | 0 | 0.99 | 0.99 | - |
| step | stay | 1024 | - | 1.39 | - | 0.69 | - |
| step | step | 183 | - | 2.1 | - | 0.6 | - |

The bins and windows are report settings (inference), chosen to make the measure readable; the decisions themselves come from the engine rules in `engine/src/theater.js` and `engine/src/command.js`.
