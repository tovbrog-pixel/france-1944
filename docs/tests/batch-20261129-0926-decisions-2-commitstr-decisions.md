# Decision consistency, 20 runs

Author: Tov Binyamin Brog. Built by `tools/decision-report.js` from the decision logs (`F44_DECLOG=1`). Seeds: 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120.

## Decisions logged

| Commander / decision point | Choices (count) |
| --- | --- |
| army / corps | attack 1173, main 514, supply 118 |
| theater / arrive | hold 492, reroute 77, reserve 1 |
| theater / assign | back 7549, sec 994, res 351 |
| theater / ca | none 145, attack 6 |
| theater / event | turned 20, withdraw 20 |
| theater / lend | none 2143, lend 1 |
| theater / reserve | wait 22334, refit 7947, home 14, commit 7 |
| theater / step | stay 786, step 154 |

## Flip-flops

| Commander | Changes of task | Within 24 h of the last | Back to an earlier task (theater 48 h, army 72 h) | Per run |
| --- | --- | --- | --- | --- |
| Theater commander, division tasks | 823 | 78 (9%) | 1 (0%) | 0.05 |
| Army AI, corps objectives | 1336 | 236 (18%) | 22 (2%) | 1.1 |

Most reversals, theater: 91st Airlanding Division (1). Army: US XX Corps (9), US XII Corps (5), US VIII Corps (4), US XV Corps (4).

## Same situation, same call

A bin needs 5 decisions to count. Coverage is the share of decisions that fall in such bins.

| Decision point | Decisions | Coverage | Usual choice taken | Runs agreeing on each bin's usual choice | Least settled bin (choices) |
| --- | --- | --- | --- | --- | --- |
| arrive | 570 | 98% | 100% | 100% | all bins settled |
| reserve | 7970 | 100% | 100% | 100% | pressure >=3, km 10-25, home <0.6, str <0.4, rested <24 (refit 5, commit 1), 83% |
| lend | 2144 | 100% | 100% | 100% | worst 3-5 (none 2015, lend 1), 100% |
| ca | 151 | 96% | 96% | 100% | targets >=2, odds <0.4, str >=0.8 (none 35, attack 5), 88% |
| step | 940 | 100% | 100% | 98% | behind 5-10, ratio 1-2 (stay 13, step 2), 87% |
| corps | 1805 | 100% | 72% | 82% | supply >=0.6, km <10, divisions >=3 (main 21, attack 21), 50% |

Reserve checks left out above because no sector lay within reach (`commitKm`): 22332, about 6700 division-hours a run. Most: 266th Division (Kampfgruppe) (1250 h a run), 265th Division (Kampfgruppe) (1200 h a run), 353rd Division (Kampfgruppe) (1142 h a run), 275th Division (Kampfgruppe) (1016 h a run).

## Outcome by choice

A day after the decision (72 hours for corps objectives). Pressure is enemy battalions near the sector over our own; strength counts only divisions on the map.

| Decision point | Choice | Decisions | Pressure then | Pressure after | Strength then | Strength after | Objective held or taken after |
| --- | --- | --- | --- | --- | --- | --- | --- |
| arrive | hold | 492 | 0.66 | 0.8 | - | 0.67 | - |
| arrive | reroute | 77 | 4.87 | 3.18 | - | 0.41 | - |
| arrive | reserve | 1 | 0.3 | 1.35 | - | 0.83 | - |
| ca | attack | 6 | - | - | 0.85 | 0.56 | 67% |
| ca | none | 145 | - | - | 0.94 | 0.67 | - |
| corps | attack | 1071 | - | - | - | - | 91% |
| corps | main | 464 | - | - | - | - | 92% |
| lend | lend | 1 | 3.85 | 6.19 | - | - | - |
| lend | none | 2067 | 3.42 | 3.18 | - | - | - |
| reserve | commit | 7 | 3.38 | 2.08 | 0.45 | 0.26 | - |
| reserve | home | 14 | 1 | 2.56 | 0.95 | 0.33 | - |
| reserve | refit | 7947 | 0.89 | 0.82 | 0.11 | 0.11 | - |
| reserve | wait | 22334 | 0 | 0 | 0.99 | 0.99 | - |
| step | stay | 786 | - | 1.31 | - | 0.68 | - |
| step | step | 154 | - | 2.2 | - | 0.56 | - |

The bins and windows are report settings (inference), chosen to make the measure readable; the decisions themselves come from the engine rules in `engine/src/theater.js` and `engine/src/command.js`.
