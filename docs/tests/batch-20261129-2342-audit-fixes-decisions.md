# Decision consistency, 20 runs

Author: Tov Binyamin Brog. Built by `tools/decision-report.js` from the decision logs (`F44_DECLOG=1`). Seeds: 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120.

## Decisions logged

| Commander / decision point | Choices (count) |
| --- | --- |
| army / corps | attack 1176, main 484, supply 124 |
| theater / arrive | hold 540, reroute 97, reserve 3 |
| theater / assign | back 9764, sec 1152, res 357 |
| theater / event | garrison 20, garrisonOut 20, turned 20, withdraw 20 |
| theater / hca | none 1152, attack 80, fail 1 |
| theater / lend | none 1987, lend 2 |
| theater / reserve | refit 10034, wait 9184, commit 6 |
| theater / step | stay 1261, step 180 |

## Flip-flops

| Commander | Changes of task | Within 24 h of the last | Back to an earlier task (theater 48 h, army 72 h) | Per run |
| --- | --- | --- | --- | --- |
| Theater commander, division tasks | 934 | 79 (8%) | 1 (0%) | 0.05 |
| Army AI, corps objectives | 1308 | 226 (17%) | 17 (1%) | 0.85 |

Most reversals, theater: 91st Airlanding Division (1). Army: US VIII Corps (6), US XX Corps (5), US XV Corps (4), US XII Corps (2).

## Same situation, same call

A bin needs 5 decisions to count. Coverage is the share of decisions that fall in such bins.

| Decision point | Decisions | Coverage | Usual choice taken | Runs agreeing on each bin's usual choice | Least settled bin (choices) |
| --- | --- | --- | --- | --- | --- |
| arrive | 640 | 97% | 100% | 100% | all bins settled |
| reserve | 10042 | 100% | 100% | 100% | pressure >=3, km >=50, home <0.6, str <0.4, rested >=24 (refit 277, commit 1), 100% |
| lend | 1989 | 100% | 100% | 100% | worst 3-5 (none 1822, lend 2), 100% |
| hca | 1233 | 100% | 100% | 99% | targets <2, odds <0.4, str >=0.8 (attack 25, fail 1), 96% |
| step | 1441 | 100% | 100% | 100% | all bins settled |
| corps | 1784 | 100% | 73% | 83% | supply >=0.6, km <10, divisions >=3 (attack 18, main 18), 50% |

Reserve checks left out above because no sector lay within reach (`commitKm`): 9182, about 2755 division-hours a run. Most: 116th Panzer Division (959 h a run), 5th Parachute Division (848 h a run), 266th Division (Kampfgruppe) (246 h a run), 353rd Division (Kampfgruppe) (162 h a run).

## Outcome by choice

A day after the decision (72 hours for corps objectives). Pressure is enemy battalions near the sector over our own; strength counts only divisions on the map.

| Decision point | Choice | Decisions | Pressure then | Pressure after | Strength then | Strength after | Objective held or taken after |
| --- | --- | --- | --- | --- | --- | --- | --- |
| arrive | hold | 540 | 0.52 | 0.71 | - | 0.75 | - |
| arrive | reroute | 97 | 4.16 | 2.93 | - | 0.55 | - |
| arrive | reserve | 3 | 0.22 | 1.76 | - | 0.91 | - |
| corps | attack | 1074 | - | - | - | - | 92% |
| corps | main | 443 | - | - | - | - | 92% |
| hca | attack | 80 | - | - | 0.87 | 0.66 | 31% |
| hca | fail | 1 | - | - | 0.97 | - | 0% |
| hca | none | 1152 | - | - | 0.81 | 0.67 | - |
| lend | lend | 2 | 4.05 | 12.09 | - | - | - |
| lend | none | 1919 | 3.56 | 3.16 | - | - | - |
| reserve | commit | 6 | 3.84 | 2.98 | 0.48 | 0.36 | - |
| reserve | refit | 10034 | 1.04 | 0.97 | 0.12 | 0.11 | - |
| reserve | wait | 9184 | 0 | 0 | 0.99 | 0.99 | - |
| step | stay | 1261 | - | 1.45 | - | 0.67 | - |
| step | step | 180 | - | 2.37 | - | 0.57 | - |

The bins and windows are report settings (inference), chosen to make the measure readable; the decisions themselves come from the engine rules in `engine/src/theater.js` and `engine/src/command.js`.
