# Engine changes

Tov Binyamin Brog

## 30 November 2026: corps engineers repair blown bridges (setting `engRepair`, asked for by France 1944)

- **Rule (sim.js, `engRepair`, off unless a scenario sets it):** once an hour, an engineer battalion of a computer-run formation goes to a blown bridge on ground its side holds, with no enemy within `clearKm` (2 km), and from no more than `km` away (40 km). It works from up to 1.7 km of the bridge, since a bridge's nearest open cell can sit 1.4 km from its centre (the Douve causeway at Carentan). It rejoins its formation when the bridge opens, or when the enemy comes within 1.5 km. The side whose unit is nearest within 6 km holds the crossing; a bridge the enemy wired and blew is repaired only by the other side. Each dispatch writes an `engineer` record to the decision log.
- **Why:** France 1944's batch blow-log (30 November) wired 11 bridges. 106 were blown across 20 games and 77 were never rebuilt, because a formation sends its engineers only when its own route runs over the gap, and the Carentan causeway's open cells lay outside the 1.2 km repair reach. With the rule, Overlord seed 101 had the causeway blown on 6 June at hour 12 and open again at 09:36 on 7 June.
- **Settings:** 40 km, 2 km and 1.7 km are game settings (inference).

**Checks.** France 1944's regression suite matches its baseline on all nine scenarios; command tests pass; Exercise Cumberland on seed 79: Blue 50, Red 30, Carthage at hour 8. Sarn Corridor: regression fingerprints identical to the engine before this change; corridor scenario, 200 hours, seed 12345, identical result file. The rule is off unless a scenario sets it.

## 29 November 2026 (third): ships stay at sea; theater plan entries that match nothing are reported (audit findings 1 and 2)

- **Ships stay at sea (`S.keepShipsAtSea`, sim.js):** before a formation leaves the map by road or rail (transport.js), by airborne lift or for refit (air.js), each pool ship it holds passes to the nearest other formation of its side on the map. Before this, a battleship attached to an airborne division went off the map with it and came back on land: Overlord seed 101, USS Texas and Arkansas on bocage from hour 324; seed 105, HMS Ajax and HMS Belfast from hour 411.
- **Unmatched theater plan entries:** the theater commander now writes a console warning for a plan entry naming a division or sector that does not exist. Before this, such entries vanished without a word. Play is unchanged.

**Checks.** France 1944's regression suite matches its baseline on all nine scenarios; command tests pass; Exercise Cumberland on seed 79: Blue 50, Red 30, Carthage at hour 8. Overlord seeds 101 and 105 to hour 420: no ship on a land cell in any hour (377 and 580 ship-hours ashore before, to hour 700). Sarn Corridor: regression fingerprints identical to the engine before this change; corridor scenario, 200 hours, seed 12345, identical result file; no plan warnings.

## 29 November 2026 (second): theater commander, sector holders retake objectives (rule 13) and town garrisons (rule 14), asked for by France 1944

- **Rule 13 (settings `holdCA`, off by default, and `holdCAKm`, 10):** a division holding a sector counterattacks an objective of its own side that the enemy took within the last `caLostH` hours, within 10 km of its sector point. It uses rule 6's tests: strength `caStr`, rest `caRestH`, odds `caOdds`. If the attempt fails, it returns to its line. Decision log kind `hca`.
- **Rule 14 (setting `garrisons`, empty by default):** the scenario names a town, a division, a battalion name pattern and a count. At the first tick the commander detaches those battalions to hold the town (`S.detach`). Six hours after the town falls, they rejoin their division (`S.rejoin`). Decision log events `garrison` and `garrisonOut`.
- **Why:** France 1944's trace of Caen (29 November) found 21st Panzer holding a line about 4 km north of an empty town. 3rd Division walked in 14 to 25 hours after landing in every seed traced, and no rule sent anyone back. Two of 21st Panzer's Panzergrenadier battalions in the town kept Caen German to hour 48 in 8 of 8 seeds, against 1 of 8 without them.

**Checks.** France 1944's regression suite matches its baseline on all nine scenarios; command tests pass; Exercise Cumberland on seed 79: Blue 50, Red 30, Carthage at hour 8. Sarn Corridor: regression fingerprints identical to the engine before this change; corridor scenario, 200 hours, seed 12345, identical result file. Both rules are off unless a scenario sets them.

## 29 November 2026: theater commander, wrecks refit in reserve (rule 12, asked for by France 1944)

- **Rule 12 (setting `commitStr`, 0.35):** a reserve below 35 percent strength refits. The reserve rule, the blocking rule, the empty-town rule and the town-assault rule pass it over until replacements bring it back above that line. A division taken into reserve under rule 10 at that strength starts unrested. Its decision log records the choice as `refit`.
- **Why:** France 1944's batch decisions-1 logged 2,909 commitments from reserve at an average strength of 9 percent. A trace of seeds 101 and 105 to hour 700 found the loop: the reserve rule sent a wreck to a sector, the engine refused the order below 28 percent (`canComply`, for commanders with aggression under 0.82) and marked it spent, and rule 10 took it back into reserve as rested 6 hours later. Seed 105 sent the 77th Division 34 times and the 17th SS Panzer Grenadier Division 28 times; 73 of its 74 commitments were below 28 percent.
- **Log:** rule 10 now writes its own `assign` record when it takes a division into reserve; before, those entries went unlogged.
- **Setting:** 0.35 is a game setting (inference), placed above the 0.28 refusal line so a division does not cross it on the march.

**Checks.** France 1944's regression suite matches its baseline on all nine scenarios; command tests pass; Exercise Cumberland on seed 79: Blue 50, Red 30, Carthage at hour 8. Overlord, seed 105, to hour 700: no commitments from reserve, against 74 before. Sarn Corridor: regression fingerprints identical to the engine before this change; corridor scenario, 200 hours, seed 12345, identical result file.

## 28 November 2026 (fifth): theater commander helps a town under assault (asked for by France 1944)

- **Rule 11 (setting `reinPts`, off by default):** a town of his own worth `reinPts` or more, under assault by at least `reinBn` (6) battalions at `reinOdds` (1.5) to one within `reinR` (6 km), gets the nearest division that is out of contact within `reinKm` (25), a reserve first; at most `reinMax` (2) to one town.
- **Rule 9 acts sooner:** the donor's rest after a move is `coverCoolH` (24 hours; it was the 120 hours of a loan), and a division out of contact may go without regard to what its sector keeps.
- In France 1944, 2nd SS Panzer sat 8 km from Saint-Lo while five US divisions took the town, and the town stood empty until 17 June (seed 101).
- **Checks:** France regression baselines unchanged; command tests pass. No effect in a game without a theater commander.

## 28 November 2026 (fourth): decision log hooks (asked for by France 1944; no change to any battle)

- **Hooks:** the theater commander (`theater.js`) and the army AI (`command.js`) pass each decision to `S.dlog` when a runner sets it. A record holds the game hour, the decision point, the formation, the choice, its target and the situation the rule read. A day later (72 hours for a corps objective) it gets the outcome: pressure on the sector, the division's strength, or whether the objective was taken.
- **Decision points:** arrivals, reserve commitments, loans from quiet sectors, counterattacks, steps back, corps objectives, plus every change of a division's task and the line-turned and withdrawal events.
- **Setting:** none in the engine. Without `S.dlog` the hooks do nothing, so Sarn Corridor and the page play as before. France 1944 sets it from `tools/declog.js` when a run has `F44_DECLOG=1`.
- **Purpose:** Tov's consistency measures (flip-flops, same situation and same call across seeds) and, later, a training set for a learned evaluator.

**Checks.** France 1944's regression suite matches its baseline on all nine scenarios; command tests pass; Exercise Cumberland on seed 79: Blue 50, Red 30, Carthage at hour 8. Overlord, 240 hours, seed 101, with the log and without: identical result file and identical daily log lines. First US Army under the army AI from hour 0, 120 hours: identical losses and objectives with and without the log. The log adds about 5 percent to run time (261 s against 248 s for the 240-hour run). Sarn Corridor, on the shared engine at 07a1d06 (before the hooks) and 92a571a (with them): regression fingerprints identical on every scenario; the corridor scenario, 200 hours, seed 12345, gives an identical result file (corridor taken). Both differ from Sarn Corridor's stored baseline because that repository has not yet pulled the shared engine's changes since 25 November.
## 28 November 2026: theater commander, divisions left without orders (asked for by France 1944)

- **Rule 10:** a division of the theater plan that stands with no order and out of contact for `idleH` hours (6) goes on the reserve list where it stands, so the reserve rules can use it. After a general withdrawal it marches to the fallback line.
- **Arrivals after the withdrawal** march to the fallback line. Before, they got no order at all.
- In France 1944 the 363rd Division arrived on 27 July and stood at the map edge for the rest of the game (seed 101).
- **Checks:** France regression baselines unchanged; command tests pass. Sarn Corridor: the theater module changes nothing unless a scenario has a theater commander.

## 28 November 2026 (third): help card, card prompt and a report throttle; no change to any battle

- **Help card:** the River crossings, Cut off, Fire discipline and Supply entries describe today's rules: the steady battalion that secures a bridgehead, engineers called to the bank, the fall-back on the landing, the next order bringing the bridgehead back, orders waiting through a crossing, the hourly road check, rationed fire when encircled, the battery rule below 10 percent and the 1.2 km depot distance.
- **Card prompt:** when a bridge set waits at a crossing and the formation has no engineers, the card says so ("The bridge set is at the Cane River crossing, and the formation has no engineers to lay it.") beside the Attach engineers button. Before, the same button carried the blown-bridge wording.
- **Cut-off report:** "cut off from headquarters" comes once in six hours for each battalion. Before, a link that came and went reported the same battalion again.
- **Build tag:** `BUILD` is 2026-11-28c.

**Checks.** France 1944's regression suite, fingerprints recorded on babf91d and run again on this change: all nine scenarios match, so no battle plays differently. In Tov's save at 0840 on day 1 the card shows the new prompt, and the prompt clears once the engineers are attached at 0844. The page loads Tov's save and shows the new help text with no script errors. Sarn Corridor's corridor scenario, 200 hours, seed 12345, each run alone on the machine: 147.7 s on babf91d against 151.1 s on fd53776, so the slower times reported in the second entry came from runs sharing the machine.

## 28 November 2026 (second): orders held through a crossing, gun rationing, quieter town report

Tov chose these three after the first round of fixes the same day.

- **Orders during a crossing:** an order given while battalions are still crossing stands, and the commander tries again every 10 minutes ("Cannot move off yet: the battalions are still crossing the Cane River. The order stands; we move once we can."). When it goes out, the battalions across come back under command (`releaseBridgehead`). Before, the order was refused and had to be given again.
- **Gun rationing:** under Auto or Conserve, a battery (not a ship) below 10 percent ammunition fires at half rate, for half the shells. Before, a battery fired each refill the moment it arrived: Red's field artillery in Tov's tutorial game sat at zero for most of 22 hours. It now keeps about 7 percent in hand. A first try that rationed from 30 percent weakened the German guns at Carentan enough to let the town fall on D-Day in Overlord, so the threshold is 10 percent.
- **Town report:** "Holding outside the town" (when the commander gives a reason not to go in) comes once in 12 hours, as "Moving in to clear the town" already does. Before, every three hours.
- **Build tag:** `BUILD` is 2026-11-28b.

**Checks, with both of today's changes together, against the engine before today (fd53776).**
- Tov's save: same course as after the first round; the 1225 order to 1st Infantry waits and goes out at 1305 with all three battalions.
- Regression, 48 hours, seed 12345: every fingerprint changes. Objectives held differ in Market Garden (3), Bastogne (2), Sicily (2) and Gazala (1); the same in Kasserine, Salerno, Falaise and both tutorials. German losses rise in Bastogne (7.4 against 3.4) and Falaise (22.2 against 17.4).
- France 1944: command tests pass. Exercise Cumberland on five seeds (79, 7, 11, 23, 101): Blue wins all five (50-30, 70-10, 60-20, 80-0, 70-10), Dixon Springs in four. Overlord, 168 hours, seed 7: Carentan held from 12 June (history 12 June); Caen first entered 6 June and not held after a week (history 9 July; before today, held from 6 June); 7 objectives against 8; losses 26 Allied and 43 German battalion-equivalents (34 and 33 before).
- Sarn Corridor, 200 hours: seed 12345, corridor taken, Valdenmark holds 17 objectives (16 before), losses 10 and 49 (12 and 45); seed 7, corridor taken, 16 objectives (15), losses 14 and 48 (11 and 42). Run times 194 to 199 s against 168 to 180 s before, with two runs sharing the machine each time (not measured alone).
- Lines of Advance page, build 2026-11-28b, in headless Chrome: Tov's save loads and runs on with no script errors.

## 28 November 2026: river crossings, bridgeheads, encirclement and reports (from Tov's Lines of Advance tutorial save)

Found by replaying Tov's Exercise Cane River save (build 22c, 15 June 1943, 1013 hours) in a headless copy of the engine. Every change below fixes a fault, so it applies to every game; none needs a setting.

- **Engineers and the bridge (fault):** a crossing now calls the formation's engineers to the near bank whenever its bridge sets are on site and no engineer stands within 1.5 km, including engineers attached after the crossing was ordered. Before, only engineers already in the formation when the order went out were sent, so engineers attached an hour later stood 2.2 km back and the bridge was never begun. A formation with no engineers says once in 12 hours that it needs them, and asks the staff pool for them (`F.needEng`).
- **Crossing timeout (fault):** the twelve-hour stall rule cancels a crossing only while battalions still wait on the near bank. Before, a crossing with every battalion across and the bridge set waiting for engineers was called off for "no progress" and its set sent back to the pool.
- **Boat loads (fault):** a battalion not yet across starts only when a quarter of it, or all that is left of it, fits in the trip, unless it is the trip's first load. A battalion part-way across counts the men still on the near bank before it is called destroyed. Before, a trip with a tenth of a battalion's room left landed a 9 percent slice, and the 12 percent rule deleted the whole battalion, 87 percent of it still on the near bank, with no enemy within 2 km.
- **Bridgehead secured:** only while a steady battalion of ours (not retreating or broken, cohesion over 0.3) stands within 1.5 km of the landing. Before, it was declared while the only battalion across was breaking.
- **Retreat across the river (fault):** a shaken battalion on the far bank of a crossing with no intact bridge falls back on the landing. Before, it set off for the rear, and one battalion marched about 30 km round through the enemy to another bridge and back.
- **Bridgehead lockout (fault):** a new order to a formation whose only fighting battalions hold a bridgehead brings them back under command. Before, every order was refused with "no fighting units left" until the player found Rejoin in the unit list. An order given while battalions are still crossing is refused with that reason.
- **Encirclement found within two hours (fault):** every hour each formation checks whether a supply road still reaches its headquarters (`map.canRoute`, the route search's own rules without the search). Two hours in a row with no road make it isolated; a road found lifts it. Before, a formation checked only when its stocks fell below 55 percent and it sent for a convoy, so in Tov's game a well-stocked Red regiment stood without a road for 11 hours before the cut-off rules touched it, and Red's armored reserve for 9 hours without ever being flagged. The attrition rates themselves (about 1 percent a day, 4 percent when starving) are unchanged.
- **Fire of an encircled formation:** under Auto or Conserve, an isolated formation fires at 75 percent while its stocks stand at 55 percent or more, and at 25 percent below that, as before. The 25 percent rule dates from when isolation was only found below 55 percent; applied at once to a full garrison, it let the 101st Airborne take Carentan on D-Day in Overlord.
- **Depot overrun (fault):** at 1.2 km, the distance that takes an objective. Before it was 1 km, so a battalion took Tyler Junction 1.16 km from the Red dump and the dump kept supplying Red for the rest of the game.
- **Corps flak (fault):** the corps flak added to each side's pool (`balance.js`) follows the side's nation. Before, the second side always drew a German Flak-Abt, so British-equipped Red forces in both tutorials had one. In the tutorials the unit is named for the side (Red corps light AA).
- **Report wording:** `nearTown` now reads after a verb (at Harlan, near Harlan, at grid 24-15) and the new `townName` gives the place alone, for "toward", "from" and "open to". Before, a point inside a town gave the bare name ("caught 1st Tank Bn in the flank Cedar Grove").
- **Town clearing report:** a formation still going back into an enemy-held town every three hours reports it once in 12 hours. The attacks themselves are unchanged.
- **Build tag:** `BUILD` is 2026-11-28a.

**Hand-off (Tov's decision, 28 November):** each game's own chat takes this change when ready. In the game repository: `tools/engine.sh pull`, then the game's checks (France 1944: `tools/regress.js`, `tools/test-command.js`, `tools/tutorial-run.js` on five seeds; Sarn Corridor: `tools/regress.js` and the corridor scenario at 200 hours), record the new regression baselines, and queue one AI-vs-AI batch on GitHub Actions before other work goes on top. The cut-off attrition rate stays at about 1 percent a day by Tov's choice.

**Checks.**
- Tov's save on this engine: the bridge opens at 1251 on day 1 (never before), the Harlan bridge is repaired at 1441, 3rd Bn, 1st Infantry survives, the battalions across stay at the landing until the bridge opens, and the three bridgehead battalions return to command with the next order.
- Regression (France 1944 and Sarn Corridor, the same nine scenarios): every fingerprint changes, mostly from the hourly encirclement check and the depot distance; both games re-record. Same speed (61 s against 63 s). At 48 hours, seed 12345: objectives held are unchanged in Kasserine, Bastogne, Falaise and both tutorials; Salerno differs by 2, Market Garden by 4, Gazala and Sicily by 1. More formations are flagged isolated at some point (Salerno 15 against 5, Market Garden 19 against 11, Falaise 7 against 2, Sicily 24 against 12); the Salerno cases checked by hand had no supply road by the engine's own rule.
- France 1944: command tests pass. Exercise Cumberland on five seeds (79, 7, 11, 23, 101): Blue wins four (50-30, 70-10, 50-30, 50-30) and loses one (30-50); before, five wins (60-20, 50-30, 80-0, 50-30, 70-10). Dixon Springs falls in one seed of five (three before). The Red corps flak is now British 40 mm in place of German 2 cm, and undoing that change alone gave Dixon Springs in two seeds, so the shift comes from several changes together. The target of a win in three seeds of five is met.
- Sarn Corridor, corridor scenario, 200 hours: seed 12345 (variant 3), corridor not taken (taken before), Valdenmark holds 15 objectives (16), losses 9 and 38 battalion-equivalents (12 and 45). Seed 7 (variant 4), corridor taken on both, Valdenmark holds 13 (15), losses 11 and 41 (11 and 42). The attacker ends one or two objectives short on both seeds; that attackers deep in enemy ground are now found cut off sooner is the likely reason (inference). Sarn Corridor should run a batch before taking this engine.
- France 1944, Overlord, 168 hours, seed 7: Carentan held from 12 June on both engines (history 12 June); Caen first entered 7 June and not held after a week (before: held from 6 June; history 9 July); 7 objectives against 8; losses 26 Allied and 35 German battalion-equivalents (34 and 33 before); same speed. France 1944 should run a batch before taking this engine.
- Lines of Advance page (build 2026-11-28a) built from this engine, opened in headless Chrome: the menu lists the seven scenarios and the tutorial, Tov's save loads to 15 June 1013 hours with the same result as the headless replay, and the game runs on with no script errors.

## 27 November 2026: France 1944's changes since the merge (France commits 01917bd to 32851bd)

- **Arrivals (fault):** a division forming a road or rail column is no longer landed again at its first beach (`arrivals` skips `F.transit`). Every game with arrivals and strategic moves is affected.
- **Corps review (fault):** no crash when a relieved formation has no position.
- **Army AI, pocket bonus:** only for an objective with own ground at eight points on a ring round it.
- **Army AI, mission axis (setting `armyAI.axis`):** an objective ahead on the army's axis scores higher, one behind lower. Off without the setting.
- **Army AI, reach:** a corps that finds no objective within reach looks as far as it must; before, it kept its last order. On by default; `armyAI.far: false` keeps the old rule. In France a corps sat on a taken objective for up to 355 hours.
- **Phase lines (settings `nat`, `west`, `east`):** a line can bind listed nationalities only and can close the ground west or east of a north-south line, for a boundary between armies.
- **Fortresses (formation flag `fortress`, scenario list `forts`):** a fortress garrison does not take the three-kilometre fall-back, and its shaken units fall back on the centre of the works. Inside prepared works a unit of the owning side is dug in to the fort's strength (at most 1.5) within the hour while the objective is held.
- **Theater commander, rule 9 (setting `coverPts`):** an important objective of his own left empty with the enemy near gets a division. Off without the setting.
- **Checks:** Sarn Corridor's regression suite matches its baseline with these changes. France 1944: command tests pass; Exercise Cumberland on five seeds, Blue wins all five (60-20, 50-30, 80-0, 50-30, 70-10); a 96-hour Overlord run completes. France's regression fingerprints change on eight scenarios because France had not yet taken the square axis and coherence changes of 25 November; they are re-recorded in France.
- **Not checked:** Sarn Corridor's own campaign scenario with computer armies, where the reach change applies.

## 25 November 2026: concentration (scenario setting `concentrate`)

- **Corps and army orders:** with `sc.concentrate`, a line much wider than the attack needs (over 1.5 times) is attacked at its decisive point: the most valuable enemy-held objective within 6 km of the line, else straight ahead of the commander. Two children go in abreast (three when there are five or more), each on about the frontage its battalions need. A corps sends the others after them in second echelon; an army leaves its other corps to hold and screen their present sectors. The order note names who attacks and toward what.
- **Computer armies:** with `sc.concentrate`, an army attacks with its three best-placed corps at a time.
- **Off by default:** France 1944 is unchanged; Sarn Corridor turns it on.

## 25 November 2026: coherence fixes from Tov's Sarn Corridor game

Found with the coherence checker (sarn-corridor `tools/coherence.js`) on Tov's 22 Jun save, 200 hours.
- **Halts at the bound end:** a division halted to wait for a lagging neighbour goes on once that neighbour has gained under 2 km in 6 hours (`DOCTRINE.alignMaxH`, `alignGainKm`), and the corps reports it. The 8th Infantry Division had waited 156 hours; the longest halt is now 17 hours.
- **Rear battalions close up during a halt:** a battalion over 3 km from its division's centre and heading nearer keeps moving while the division halts.
- **Retreated battalions rally:** a battalion that fell back over 6 km from its division and is clear of the enemy makes for a point 2 km behind the division's centre. Cut-off battalions fell from 364 to 86 per 100 hours.
- **Refused orders stand:** when a commander refuses because the division is disorganised or out of ammunition or fuel, the order stands and he tries again each hour. Divisions standing refused fell from 581 to 50 division-hours per 100 hours.
- **Effect on France 1944:** every regression scenario changes. Exercise Cumberland on five seeds: Blue wins all five (60-20, 50-30, 80-0, 50-30, 70-10), Carthage at hour 7.5 to 9. Command tests pass. Overlord, 168 hours, seeds 7 and 8: same objectives on seed 7, Caen taken on seed 8, losses within 4.

## 25 November 2026: square axis for corps orders in both games

- **Corps orders:** a corps now takes its axis of advance square to the objective line, as armies already did. On Tov's 22 Jun Sarn Corridor replay, divisions turned back 2 times in 200 hours, against 14 with the old axis from the corps centre to the objective.
- **Tutorial:** the 1st Armored Division starts at 24, 34, behind II Corps, where step 7 says it waits (before: 15, 29.5, west of the corps). From the old spot, Ames sent it to wait 16 km west of Carthage.
- **Exercise Cumberland on five seeds** (79, 7, 11, 23, 101), Hale's plan as written: Blue wins all five, 70-10, 80-0, 70-10, 50-30 and 80-0. Before: 50-30, 50-30, 80-0, 80-0 and 60-20. Carthage now falls at hour 8 to 10 (6.5 to 7.5 before).
- **Regression:** only `tutorial-tn` changes. Overlord, computer against computer, gives identical results over 168 hours on seeds 7 and 8, because the computer's corps lines are already square to their approach.
- **Command tests:** all pass. In two of the jumbled cases the corps keeps a different division in reserve.

## 25 November 2026: one engine for both games

- **Base:** France 1944's engine at 01917bd. It carries fixes A1 to A6 (reserve and lane rules, sister orders, attach stock, reserve area), advance pacing by the rear quarter of the leading battalions, the tutorial panel, label and hover fixes, fix 8 from Sarn Corridor and the Granville rule (an army objective no route reaches is set aside for ten days).
- **Added from Sarn Corridor, each off unless a game sets it:** battalion weight (`bns`), deployment variants, H-hour, the intel module, Sarn division templates, step timers (`S.TT`), `supplyMin`, the built-up radius `t[4]`.
- **New setting:** `game.json` read into `GAMECFG` for the game's name and wording.
