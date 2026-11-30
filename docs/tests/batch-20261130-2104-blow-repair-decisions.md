# Decision consistency, 20 runs

Author: Tov Binyamin Brog. Built by `tools/decision-report.js` from the decision logs (`F44_DECLOG=1`). Seeds: 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120.

## Decisions logged

| Commander / decision point | Choices (count) |
| --- | --- |
| army / corps | attack 1157, main 534, supply 170 |
| engineer / event | repair 192 |
| theater / arrive | hold 524, reroute 92, reserve 3 |
| theater / assign | back 7386, sec 1107, res 346 |
| theater / event | garrison 40, garrisonOut 40, turned 20, withdraw 20 |
| theater / hca | none 1050, attack 68 |
| theater / lend | none 2351, lend 3 |
| theater / reserve | wait 8895, refit 7429, commit 15 |
| theater / step | stay 1163, step 184 |

## Flip-flops

| Commander | Changes of task | Within 24 h of the last | Back to an earlier task (theater 48 h, army 72 h) | Per run |
| --- | --- | --- | --- | --- |
| Theater commander, division tasks | 869 | 86 (10%) | 0 (0%) | 0 |
| Army AI, corps objectives | 1329 | 211 (16%) | 23 (2%) | 1.15 |

Most reversals, theater: none. Army: US XX Corps (11), US VIII Corps (6), US XII Corps (4), US XV Corps (2).

## Same situation, same call

A bin needs 5 decisions to count. Coverage is the share of decisions that fall in such bins.

| Decision point | Decisions | Coverage | Usual choice taken | Runs agreeing on each bin's usual choice | Least settled bin (choices) |
| --- | --- | --- | --- | --- | --- |
| arrive | 619 | 95% | 100% | 100% | all bins settled |
| reserve | 7446 | 100% | 100% | 100% | pressure >=3, km >=50, home >=0.6, str <0.4, rested <24 (refit 48, commit 1), 98% |
| lend | 2354 | 100% | 100% | 100% | worst 5-8 (none 131, lend 2), 98% |
| hca | 1118 | 99% | 100% | 100% | all bins settled |
| step | 1347 | 100% | 100% | 100% | behind 10-20, ratio 1-2 (stay 113, step 1), 99% |
| corps | 1861 | 100% | 73% | 81% | supply 0.3-0.6, km 10-25, divisions <3 (attack 45, main 39), 54% |

Reserve checks left out above because no sector lay within reach (`commitKm`): 8893, about 2668 division-hours a run. Most: 116th Panzer Division (911 h a run), 5th Parachute Division (809 h a run), 266th Division (Kampfgruppe) (246 h a run), 353rd Division (Kampfgruppe) (162 h a run).

## Outcome by choice

A day after the decision (72 hours for corps objectives). Pressure is enemy battalions near the sector over our own; strength counts only divisions on the map.

| Decision point | Choice | Decisions | Pressure then | Pressure after | Strength then | Strength after | Objective held or taken after |
| --- | --- | --- | --- | --- | --- | --- | --- |
| arrive | hold | 524 | 0.57 | 0.75 | - | 0.7 | - |
| arrive | reroute | 92 | 4.36 | 3.34 | - | 0.55 | - |
| arrive | reserve | 3 | 0.3 | 2.16 | - | 0.88 | - |
| corps | attack | 1053 | - | - | - | - | 91% |
| corps | main | 492 | - | - | - | - | 94% |
| hca | attack | 68 | - | - | 0.88 | 0.69 | 31% |
| hca | none | 1050 | - | - | 0.81 | 0.67 | - |
| lend | lend | 3 | 5.31 | 4.34 | - | - | - |
| lend | none | 2279 | 3.65 | 3.25 | - | - | - |
| reserve | commit | 15 | 3.78 | 2.36 | 0.43 | 0.37 | - |
| reserve | refit | 7429 | 1.07 | 1.01 | 0.12 | 0.12 | - |
| reserve | wait | 8895 | 0 | 0 | 0.99 | 0.99 | - |
| step | stay | 1163 | - | 1.36 | - | 0.67 | - |
| step | step | 184 | - | 2.3 | - | 0.57 | - |

The bins and windows are report settings (inference), chosen to make the measure readable; the decisions themselves come from the engine rules in `engine/src/theater.js` and `engine/src/command.js`.
