# Decision consistency, 20 runs

Author: Tov Binyamin Brog. Built by `tools/decision-report.js` from the decision logs (`F44_DECLOG=1`). Seeds: 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120.

## Decisions logged

| Commander / decision point | Choices (count) |
| --- | --- |
| army / corps | attack 1157, main 501, supply 196 |
| theater / arrive | hold 491, reroute 81, reserve 3 |
| theater / assign | back 7062, sec 1082, res 346 |
| theater / ca | none 95, attack 3 |
| theater / event | garrison 20, garrisonOut 20, turned 20, withdraw 20 |
| theater / hca | none 1048, attack 91 |
| theater / lend | none 2026, lend 1 |
| theater / reserve | wait 22443, refit 11049, commit 15, home 13 |
| theater / step | stay 540, step 127 |

## Flip-flops

| Commander | Changes of task | Within 24 h of the last | Back to an earlier task (theater 48 h, army 72 h) | Per run |
| --- | --- | --- | --- | --- |
| Theater commander, division tasks | 898 | 93 (10%) | 1 (0%) | 0.05 |
| Army AI, corps objectives | 1304 | 203 (16%) | 17 (1%) | 0.85 |

Most reversals, theater: 243rd Division (1). Army: US XV Corps (6), US VIII Corps (5), US XX Corps (4), US XII Corps (2).

## Same situation, same call

A bin needs 5 decisions to count. Coverage is the share of decisions that fall in such bins.

| Decision point | Decisions | Coverage | Usual choice taken | Runs agreeing on each bin's usual choice | Least settled bin (choices) |
| --- | --- | --- | --- | --- | --- |
| arrive | 575 | 98% | 100% | 100% | all bins settled |
| reserve | 11090 | 100% | 100% | 99% | pressure 0.3-1, km 25-50, home <0.6, str <0.4, rested >=24 (refit 79, wait 6), 93% |
| lend | 2027 | 100% | 100% | 100% | worst 3-5 (none 1882, lend 1), 100% |
| ca | 98 | 99% | 97% | 100% | targets >=2, odds <0.4, str 0.6-0.8 (none 5, attack 2), 71% |
| hca | 1139 | 99% | 100% | 100% | all bins settled |
| step | 667 | 99% | 100% | 100% | behind 5-10, ratio 1-2 (stay 35, step 2), 95% |
| corps | 1854 | 100% | 74% | 83% | supply 0.3-0.6, km <10, divisions <3 (attack 20, main 21), 51% |

Reserve checks left out above because no sector lay within reach (`commitKm`): 22430, about 6729 division-hours a run. Most: 266th Division (Kampfgruppe) (1228 h a run), 265th Division (Kampfgruppe) (1199 h a run), 353rd Division (Kampfgruppe) (1151 h a run), 275th Division (Kampfgruppe) (1031 h a run).

## Outcome by choice

A day after the decision (72 hours for corps objectives). Pressure is enemy battalions near the sector over our own; strength counts only divisions on the map.

| Decision point | Choice | Decisions | Pressure then | Pressure after | Strength then | Strength after | Objective held or taken after |
| --- | --- | --- | --- | --- | --- | --- | --- |
| arrive | hold | 491 | 0.65 | 0.82 | - | 0.71 | - |
| arrive | reroute | 81 | 4.3 | 2.86 | - | 0.55 | - |
| arrive | reserve | 3 | 0.22 | 1.76 | - | 0.91 | - |
| ca | attack | 3 | - | - | 0.72 | 0.59 | 33% |
| ca | none | 95 | - | - | 0.97 | 0.73 | - |
| corps | attack | 1062 | - | - | - | - | 93% |
| corps | main | 461 | - | - | - | - | 92% |
| hca | attack | 91 | - | - | 0.83 | 0.67 | 38% |
| hca | none | 1048 | - | - | 0.8 | 0.64 | - |
| lend | lend | 1 | 3.62 | 2.24 | - | - | - |
| lend | none | 1962 | 3.49 | 3.17 | - | - | - |
| reserve | commit | 15 | 1.97 | 1.59 | 0.71 | 0.57 | - |
| reserve | home | 13 | 1.02 | 2.32 | 1 | - | - |
| reserve | refit | 11049 | 1.1 | 1.02 | 0.12 | 0.12 | - |
| reserve | wait | 22443 | 0 | 0 | 0.99 | 0.99 | - |
| step | stay | 540 | - | 1.61 | - | 0.63 | - |
| step | step | 127 | - | 2.53 | - | 0.53 | - |

The bins and windows are report settings (inference), chosen to make the measure readable; the decisions themselves come from the engine rules in `engine/src/theater.js` and `engine/src/command.js`.
