# ARCADE:BIT Unified Robot Controller

One Cytron ARCADE:BIT master controller for **REKA:BIT**, **SUMO:BIT**, **MOTION:BIT** fighting robots and the **TINY:BIT** smart robot car.

Remote-controlled battle robots built with BBC micro:bit V2 and Cytron boards.
**One controller program** runs on every **Cytron ARCADE:BIT** gamepad. At start-up you pick which robot to drive. It can be a **REKA:BIT**, a **SUMO:BIT**, a **MOTION:BIT** or a **TINY:BIT**, and each robot has a number from 1 to 9. Several controllers can drive several robots in the same arena at the same time, including robots of the same type.

```
  +----------------------+      micro:bit radio       +------------------------+
  | ARCADE:BIT           | --- drive + speed ------>  | REKA:BIT    R1 ... R9  |
  | (master controller)  |                            | SUMO:BIT    S1 ... S9  |
  | pick type + number   | <-- type, status --------- | MOTION:BIT  M1 ... M9  |
  +----------------------+                            | TINY:BIT    T1 ... T9  |
                                                        +------------------------+
```

| Pick a robot | Pick its number | Drive |
|---|---|---|
| <img src="docs/images/master-1-select-robot.png" alt="Select robot" width="230"> | <img src="docs/images/master-2-robot-number.png" alt="Robot number" width="230"> | <img src="docs/images/master-3-sumobit-forward.png" alt="SUMO:BIT driving" width="230"> |

## Features

- **One controller program for all four boards.** Pick the robot type and robot number at start-up.
- **D-pad driving:** up and down drive forward and backward, left and right spin on the spot, and pressing two directions at once makes a curve.
- **Speed from 0% to 100%:** **A** adds 10% and **B** takes away 10%. A 10-segment bar shows the speed, and at 0% the screen shows a red **STOPPED**.
- **Signal-strength bars** next to **LINK / NO LINK / WRONG BOT**. *WRONG BOT* means a robot of another type answered on that number.
- **Lost-link beep:** a falling tone when the robot stops answering, and a short beep when it's back.
- **RESET! warning** when the robot restarts while you're driving it. That usually means a power dip, not a radio problem.
- **Failsafe:** a robot stops by itself if it hears nothing from its controller for 0.7 s.
- **SUMO:BIT edge guard:** if an edge sensor sees the white ring, the robot backs away by itself, and the controller flashes **EDGE!**.
- **SUMO:BIT auto-attack:** hold **A + B**. The robot uses its five opponent sensors to turn towards the opponent and charge, and searches by spinning when it sees nothing.
- **REKA:BIT claw:** **A + B** opens and closes the claw. While it's open, it **grabs by itself** when the ultrasonic sensor sees something within 8 cm. The controller shows the distance and whether the claw is OPEN or CLOSED.
- **MOTION:BIT strafe mode:** press A + B to switch between **TANK** (spin) and **STRAFE** (slide sideways with mecanum wheels).
- **TINY:BIT obstacle stop:** using its built-in ultrasonic sensor, the car brakes itself and ignores forward drive once something is within 10 cm (backing away and spinning still work). The controller shows the distance and flashes **OBSTACLE!**. **A + B** toggles the car's front headlights.
- **TINY:BIT claps:** using its built-in mic, alongside normal radio driving - **1 clap** toggles the headlights (same as A + B), **2 claps** are a ~1.5 s emergency brake in any direction. The car's own buzzer beeps to confirm lights, claps, and the car being blocked / released by the obstacle or clap stop.
- **Wheel test** on every robot's own micro:bit buttons, to check the wiring without the controller.
- Each robot shows its type letter and number at boot, for example `R1`, `S2`, `M1` or `T1`.

## More screens

| SUMO:BIT edge guard | SUMO:BIT auto-attack | REKA:BIT claw open, 23 cm |
|---|---|---|
| <img src="docs/images/master-4-sumobit-edge.png" alt="Edge" width="230"> | <img src="docs/images/master-10-sumobit-attack.png" alt="Attack" width="230"> | <img src="docs/images/master-5-rekabit-claw-open.png" alt="Claw" width="230"> |

| Robot restarted (power dip) | MOTION:BIT strafe | No link, speed 0% |
|---|---|---|
| <img src="docs/images/master-11-robot-reset.png" alt="Reset" width="230"> | <img src="docs/images/master-6-motionbit-strafe.png" alt="Strafe" width="230"> | <img src="docs/images/master-8-no-link-stopped.png" alt="No link" width="230"> |

| TINY:BIT driving, lights on | TINY:BIT obstacle stop |
|---|---|
| <img src="docs/images/master-12-tinybit-forward.png" alt="TINY:BIT forward" width="230"> | <img src="docs/images/master-13-tinybit-obstacle.png" alt="TINY:BIT obstacle" width="230"> |

| Wrong robot type on that number |
|---|
| <img src="docs/images/master-9-wrong-robot.png" alt="Wrong robot" width="230"> |

> These images are previews rendered from the drawing code in `controller_master_arcadebit.ts` by `tools/render_master_ui.py`. They use the 160×120 screen and the MakeCode Arcade default palette, shown 4× larger. The real ARCADE:BIT uses Arcade's pixel font. See [docs/images/README.md](docs/images/README.md).

## Repository layout

```
controller_master_arcadebit.ts → every ARCADE:BIT            (MakeCode Arcade)
robot_rekabit.ts               → micro:bit in a REKA:BIT     (MakeCode for micro:bit)
robot_sumobit.ts               → micro:bit in a SUMO:BIT     (MakeCode for micro:bit)
robot_motionbit.ts             → micro:bit in a MOTION:BIT   (MakeCode for micro:bit)
robot_tinybit.ts               → micro:bit in a TINY:BIT     (MakeCode for micro:bit)
src/
  controller/
    controller_master_arcadebit.ts   (same file as the one at the top)
  robots/
    robot_rekabit.ts                 (same file as the one at the top)
    robot_sumobit.ts                 (same file as the one at the top)
    robot_motionbit.ts               (same file as the one at the top)
    robot_tinybit.ts                 (same file as the one at the top)
  legacy/
    pair1/, pair2/                   → the original REKA:BIT-only pair programs
docs/
  TUTORIAL.md          step-by-step build and upload guide
  SOFTWARE.md          the two MakeCode editors and their extensions
  HARDWARE_WIRING.md   motor wiring for each board, claw and sensor wiring, wheel tests
  ROBOT_NUMBERS.md     robot types, numbers and radio groups (running several robots)
  HOW_IT_WORKS.md      radio protocol, drive mixing, failsafe, screen layout
  TROUBLESHOOTING.md   common problems and fixes
  legacy/              docs for the original pair programs
tools/
  render_master_ui.py  makes the screen preview images
  sync_src.py          copies the programs in src/ to the top of the repo
```

The four programs are kept in **two places**: at the top of the repo, so they're easy to find and open, and in `src/`, next to the legacy programs. Both copies are the same. If you change a program, edit it in `src/` and run `python3 tools/sync_src.py` to update the copy at the top, or copy the file across by hand.

## Software at a glance

| Device | Editor | Extension | File |
|---|---|---|---|
| ARCADE:BIT (controller) | [MakeCode Arcade](https://arcade.makecode.com) | `radio` | [`controller_master_arcadebit.ts`](controller_master_arcadebit.ts) |
| REKA:BIT robot | [MakeCode for micro:bit](https://makecode.microbit.org) | `rekabit` | [`robot_rekabit.ts`](robot_rekabit.ts) |
| SUMO:BIT robot | MakeCode for micro:bit | `sumobit` | [`robot_sumobit.ts`](robot_sumobit.ts) |
| MOTION:BIT robot | MakeCode for micro:bit | `motionbit` | [`robot_motionbit.ts`](robot_motionbit.ts) |
| TINY:BIT robot | MakeCode for micro:bit | `https://github.com/YahboomTechnology/Tiny-bitLib` | [`robot_tinybit.ts`](robot_tinybit.ts) |

The controller and the robots run in **different editors**, because each robot board needs its own MakeCode extension. They all use the micro:bit radio and the same message format, so they can talk to each other. See [docs/SOFTWARE.md](docs/SOFTWARE.md).

TINY:BIT doesn't have its own Cytron-branded extension in the MakeCode search box (Cytron's TINY:BIT is built by Yahboom): add it by pasting its GitHub URL, `https://github.com/YahboomTechnology/Tiny-bitLib`, into Extensions -> search box instead of typing a keyword.

## Quick start

1. Wire the motors (REKA:BIT / SUMO:BIT / MOTION:BIT only - TINY:BIT comes pre-wired). See [docs/HARDWARE_WIRING.md](docs/HARDWARE_WIRING.md).
2. Open the robot's file, set `ROBOT_NUMBER` (1–9) at the top, add the board's extension, and flash it.
3. Run the wheel test with buttons **A** and **B** on the robot's micro:bit, and fix any `INVERT_…` settings it shows are needed (REKA:BIT / SUMO:BIT / MOTION:BIT - TINY:BIT has no `INVERT_…` settings, since its motors are driven over I2C; swap the two wires at the terminal instead if a side runs backwards).
4. Flash `controller_master_arcadebit.ts` to the ARCADE:BIT from arcade.makecode.com, after adding the **radio** extension.
5. Switch on the robot. It shows its code, for example `R1` or `T1`. On the controller, pick its type, then its number, then press **A**. The screen should show **LINK**.

The full walkthrough is in **[docs/TUTORIAL.md](docs/TUTORIAL.md)**.

## Controls

| Controller (ARCADE:BIT) | Menu screens | Drive screen |
|---|---|---|
| D-pad ▲ / ▼ | choose robot type | forward / backward |
| D-pad ◀ / ▶ | choose robot number | spin left / right (MOTION:BIT STRAFE: slide left / right) |
| two directions | – | curve (MOTION:BIT STRAFE: diagonal slide) |
| A | next / go | speed +10% (when you let go) |
| B | back | speed −10% (when you let go) |
| A + B together | – | SUMO:BIT: **hold** for auto-attack · REKA:BIT: claw open / close · MOTION:BIT: TANK / STRAFE · TINY:BIT: headlights on / off |
| reset button | – | start again and pick another robot |

| Robot's own micro:bit | REKA:BIT / SUMO:BIT | MOTION:BIT | TINY:BIT |
|---|---|---|---|
| A | left side forward for 1 s | each wheel in turn: 1 = FL, 2 = FR, 3 = RL, 4 = RR | left side forward for 1 s |
| B | right side forward for 1 s | all wheels forward for 1 s | right side forward for 1 s |

## Original REKA:BIT pair version

The first version of this project used two fixed controller and robot pairs, both REKA:BIT, on radio groups 42 and 43. Those programs are kept in [`src/legacy/`](src/legacy/), with their notes in [docs/legacy/](docs/legacy/). They don't work with the master controller.

## License

MIT. Free to use for teaching and competitions.
