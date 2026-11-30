# Decision consistency, 20 runs

Author: Tov Binyamin Brog. Built by `tools/decision-report.js` from the decision logs (`F44_DECLOG=1`). Seeds: 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120.

## Decisions logged

| Commander / decision point | Choices (count) |
| --- | --- |
| army / corps | attack 1201, main 505, supply 169 |
| theater / arrive | hold 550, reroute 95, reserve 2 |
| theater / assign | back 9116, sec 1232, res 372 |
| theater / event | garrison 20, garrisonOut 20, turned 20, withdraw 20 |
| theater / hca | none 1084, attack 91 |
| theater / lend | none 2042, lend 5 |
| theater / reserve | refit 10359, wait 9212, commit 13, home 1 |
| theater / step | stay 1110, step 195 |

## Flip-flops

| Commander | Changes of task | Within 24 h of the last | Back to an earlier task (theater 48 h, army 72 h) | Per run |
| --- | --- | --- | --- | --- |
| Theater commander, division tasks | 1021 | 94 (9%) | 2 (0%) | 0.1 |
| Army AI, corps objectives | 1292 | 240 (19%) | 15 (1%) | 0.75 |

Most reversals, theater: 708th Division (1), 243rd Division (1). Army: US XX Corps (6), US XII Corps (4), US VIII Corps (3), US XV Corps (2).

## Same situation, same call

A bin needs 5 decisions to count. Coverage is the share of decisions that fall in such bins.

| Decision point | Decisions | Coverage | Usual choice taken | Runs agreeing on each bin's usual choice | Least settled bin (choices) |
| --- | --- | --- | --- | --- | --- |
| arrive | 647 | 97% | 100% | 100% | all bins settled |
| reserve | 10374 | 100% | 100% | 100% | pressure 0.3-1, km >=50, home >=0.6, str <0.4, rested >=24 (refit 13, home 1), 93% |
| lend | 2047 | 100% | 100% | 100% | worst 5-8 (none 74, lend 1), 99% |
| hca | 1175 | 100% | 100% | 100% | all bins settled |
| step | 1305 | 100% | 100% | 100% | behind 5-10, ratio 1-2 (stay 23, step 1), 96% |
| corps | 1875 | 100% | 74% | 82% | supply >=0.6, km <10, divisions >=3 (main 31, attack 30), 51% |

Reserve checks left out above because no sector lay within reach (`commitKm`): 9211, about 2763 division-hours a run. Most: 116th Panzer Division (968 h a run), 5th Parachute Division (847 h a run), 266th Division (Kampfgruppe) (246 h a run), 353rd Division (Kampfgruppe) (162 h a run).

## Outcome by choice

A day after the decision (72 hours for corps objectives). Pressure is enemy battalions near the sector over our own; strength counts only divisions on the map.

| Decision point | Choice | Decisions | Pressure then | Pressure after | Strength then | Strength after | Objective held or taken after |
| --- | --- | --- | --- | --- | --- | --- | --- |
| arrive | hold | 550 | 0.51 | 0.74 | - | 0.73 | - |
| arrive | reroute | 95 | 4.19 | 2.92 | - | 0.55 | - |
| arrive | reserve | 2 | 0.29 | 1.71 | - | 0.93 | - |
| corps | attack | 1108 | - | - | - | - | 89% |
| corps | main | 466 | - | - | - | - | 91% |
| hca | attack | 91 | - | - | 0.87 | 0.73 | 41% |
| hca | none | 1084 | - | - | 0.79 | 0.64 | - |
| lend | lend | 5 | 3.83 | 5 | - | - | - |
| lend | none | 1970 | 3.48 | 3.12 | - | - | - |
| reserve | commit | 13 | 4.68 | 3.62 | 0.48 | 0.43 | - |
| reserve | home | 1 | 0.63 | 0.47 | 0.35 | 0.35 | - |
| reserve | refit | 10359 | 1.19 | 1.11 | 0.11 | 0.1 | - |
| reserve | wait | 9212 | 0 | 0 | 0.99 | 0.99 | - |
| step | stay | 1110 | - | 1.42 | - | 0.7 | - |
| step | step | 195 | - | 2.31 | - | 0.58 | - |

The bins and windows are report settings (inference), chosen to make the measure readable; the decisions themselves come from the engine rules in `engine/src/theater.js` and `engine/src/command.js`.
