# Legacy: original REKA:BIT pair programs

These are the first version of the project: two fixed pairs, each one ARCADE:BIT controller plus one REKA:BIT robot.

| Pair | Controller | Robot | Radio group |
|---|---|---|---|
| 1 | `pair1/controller1_arcadebit.ts` | `pair1/robot1_rekabit.ts` | 42 |
| 2 | `pair2/controller2_arcadebit.ts` | `pair2/robot2_rekabit.ts` (mecanum) | 43 |

They use the older message format: `drive × 1000 + speed`, where speed is 50–255 and the robot replies `9999`. So they **don't work with the master controller** or the new `robot_….ts` programs at the top of the repo. Flash a pair together, or move both devices to the new programs.

How the two pairs differ is in [docs/legacy/PAIR_DIFFERENCES.md](../../docs/legacy/PAIR_DIFFERENCES.md).

To move a legacy robot to the master controller, flash `robot_rekabit.ts` instead. For robot 2, copy its wiring settings across: `SWAP_SIDES = true` and `INVERT_LEFT = true`.
