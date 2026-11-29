# Decision consistency, 20 runs

Author: Tov Binyamin Brog. Built by `tools/decision-report.js` from the decision logs (`F44_DECLOG=1`). Seeds: 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120.

## Decisions logged

| Commander / decision point | Choices (count) |
| --- | --- |
| army / corps | attack 1166, main 531, supply 111 |
| theater / arrive | hold 506, reroute 67, reserve 2, relieve 1 |
| theater / assign | back 7670, sec 4345, res 6 |
| theater / ca | none 116, attack 4 |
| theater / event | turned 20, withdraw 20 |
| theater / lend | none 2339, lend 1 |
| theater / reserve | wait 23189, commit 3325, home 41 |
| theater / step | stay 903, step 138 |

## Flip-flops

| Commander | Changes of task | Within 24 h of the last | Back to an earlier task (theater 48 h, army 72 h) | Per run |
| --- | --- | --- | --- | --- |
| Theater commander, division tasks | 1112 | 572 (51%) | 107 (10%) | 5.35 |
| Army AI, corps objectives | 1344 | 246 (18%) | 10 (1%) | 0.5 |

Most reversals, theater: 243rd Division (15), 91st Airlanding Division (12), 716th Division (11), 352nd Division (10). Army: US XX Corps (4), US VIII Corps (4), US XII Corps (1), US XV Corps (1).

## Same situation, same call

A bin needs 5 decisions to count. Coverage is the share of decisions that fall in such bins.

| Decision point | Decisions | Coverage | Usual choice taken | Runs agreeing on each bin's usual choice | Least settled bin (choices) |
| --- | --- | --- | --- | --- | --- |
| arrive | 576 | 97% | 100% | 100% | all bins settled |
| reserve | 3463 | 99% | 100% | 100% | pressure 1-2, km 10-25, home <0.6, str <0.4, rested >=24 (commit 46, wait 1), 98% |
| lend | 2340 | 100% | 100% | 100% | worst 3-5 (none 2193, lend 1), 100% |
| ca | 120 | 97% | 97% | 96% | targets >=2, odds <0.4, str >=0.8 (none 33, attack 4), 89% |
| step | 1041 | 100% | 100% | 98% | behind 5-10, ratio 1-2 (stay 18, step 1), 95% |
| corps | 1808 | 100% | 73% | 78% | supply 0.3-0.6, km <10, divisions <3 (attack 24, main 25), 51% |

Reserve checks left out above because no sector lay within reach (`commitKm`): 23092, about 6928 division-hours a run. Most: 266th Division (Kampfgruppe) (1303 h a run), 265th Division (Kampfgruppe) (1246 h a run), 353rd Division (Kampfgruppe) (1211 h a run), 275th Division (Kampfgruppe) (1044 h a run).

## Outcome by choice

A day after the decision (72 hours for corps objectives). Pressure is enemy battalions near the sector over our own; strength counts only divisions on the map.

| Decision point | Choice | Decisions | Pressure then | Pressure after | Strength then | Strength after | Objective held or taken after |
| --- | --- | --- | --- | --- | --- | --- | --- |
| arrive | hold | 506 | 0.63 | 0.79 | - | 0.68 | - |
| arrive | relieve | 1 | 0.31 | 0.32 | - | - | - |
| arrive | reroute | 67 | 4.79 | 3.34 | - | 0.43 | - |
| arrive | reserve | 2 | 0.15 | 0.68 | - | 0.91 | - |
| ca | attack | 4 | - | - | 0.94 | 0.22 | 0% |
| ca | none | 116 | - | - | 0.97 | 0.71 | - |
| corps | attack | 1077 | - | - | - | - | 92% |
| corps | main | 491 | - | - | - | - | 94% |
| lend | lend | 1 | 3.49 | 6.07 | - | - | - |
| lend | none | 2259 | 3.39 | 3.16 | - | - | - |
| reserve | commit | 3325 | 3.43 | 3.04 | 0.09 | 0.09 | - |
| reserve | home | 41 | 0.82 | 1.54 | 0.47 | 0.2 | - |
| reserve | wait | 23189 | 0 | 0 | 0.99 | 0.98 | - |
| step | stay | 903 | - | 1.41 | - | 0.65 | - |
| step | step | 138 | - | 2.6 | - | 0.54 | - |

The bins and windows are report settings (inference), chosen to make the measure readable; the decisions themselves come from the engine rules in `engine/src/theater.js` and `engine/src/command.js`.
