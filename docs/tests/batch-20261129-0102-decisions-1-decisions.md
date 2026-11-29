# Decision consistency, 20 runs

Author: Tov Binyamin Brog. Built by `tools/decision-report.js` from the decision logs (`F44_DECLOG=1`). Seeds: 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120.

## Decisions logged

| Commander / decision point | Choices (count) |
| --- | --- |
| army / corps | attack 1155, main 506, supply 165 |
| theater / arrive | hold 473, reroute 65, reserve 1 |
| theater / assign | back 7391, sec 3755, res 3 |
| theater / ca | none 94, attack 4 |
| theater / event | turned 20, withdraw 20 |
| theater / lend | none 2363, lend 2 |
| theater / reserve | wait 21575, commit 2909, home 30 |
| theater / step | stay 756, step 136 |

## Flip-flops

| Commander | Changes of task | Within 24 h of the last | Back to an earlier task (theater 48 h, army 72 h) | Per run |
| --- | --- | --- | --- | --- |
| Theater commander, division tasks | 954 | 530 (56%) | 93 (10%) | 4.65 |
| Army AI, corps objectives | 1324 | 230 (17%) | 11 (1%) | 0.55 |

Most reversals, theater: 91st Airlanding Division (17), 716th Division (17), 243rd Division (12), 3rd Parachute Division (7). Army: US XX Corps (4), US VIII Corps (3), US XII Corps (3), US XV Corps (1).

## Same situation, same call

A bin needs 5 decisions to count. Coverage is the share of decisions that fall in such bins.

| Decision point | Decisions | Coverage | Usual choice taken | Runs agreeing on each bin's usual choice | Least settled bin (choices) |
| --- | --- | --- | --- | --- | --- |
| arrive | 539 | 97% | 100% | 100% | all bins settled |
| reserve | 3060 | 100% | 100% | 100% | all bins settled |
| lend | 2365 | 100% | 100% | 100% | worst 3-5 (none 2203, lend 2), 100% |
| ca | 98 | 93% | 96% | 94% | targets >=2, odds <0.4, str >=0.8 (none 37, attack 3), 93% |
| step | 892 | 100% | 100% | 99% | behind 5-10, ratio 1-2 (stay 40, step 1), 98% |
| corps | 1826 | 100% | 73% | 82% | supply >=0.6, km <10, divisions >=3 (main 20, attack 20), 50% |

Reserve checks left out above because no sector lay within reach (`commitKm`): 21454, about 6436 division-hours a run. Most: 266th Division (Kampfgruppe) (1166 h a run), 265th Division (Kampfgruppe) (1150 h a run), 353rd Division (Kampfgruppe) (1108 h a run), 275th Division (Kampfgruppe) (977 h a run).

## Outcome by choice

A day after the decision (72 hours for corps objectives). Pressure is enemy battalions near the sector over our own; strength counts only divisions on the map.

| Decision point | Choice | Decisions | Pressure then | Pressure after | Strength then | Strength after | Objective held or taken after |
| --- | --- | --- | --- | --- | --- | --- | --- |
| arrive | hold | 473 | 0.59 | 0.81 | - | 0.64 | - |
| arrive | reroute | 65 | 4.7 | 2.86 | - | 0.37 | - |
| arrive | reserve | 1 | 0.3 | 1.35 | - | 0.83 | - |
| ca | attack | 4 | - | - | 0.98 | 0.53 | 50% |
| ca | none | 94 | - | - | 0.96 | 0.8 | - |
| corps | attack | 1052 | - | - | - | - | 92% |
| corps | main | 465 | - | - | - | - | 94% |
| lend | lend | 2 | 3.26 | 2.24 | - | - | - |
| lend | none | 2295 | 3.37 | 3.08 | - | - | - |
| reserve | commit | 2909 | 3.66 | 3.21 | 0.09 | 0.09 | - |
| reserve | home | 30 | 0.88 | 1.66 | 0.46 | 0.14 | - |
| reserve | wait | 21575 | 0 | 0.01 | 0.99 | 0.98 | - |
| step | stay | 756 | - | 1.37 | - | 0.68 | - |
| step | step | 136 | - | 2.35 | - | 0.53 | - |

The bins and windows are report settings (inference), chosen to make the measure readable; the decisions themselves come from the engine rules in `engine/src/theater.js` and `engine/src/command.js`.
