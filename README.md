# Fighting Robots: one ARCADE:BIT master controller for REKA:BIT, SUMO:BIT and MOTION:BIT

Remote-controlled battle robots built with BBC micro:bit V2 and Cytron boards.
**One controller program** runs on every **Cytron ARCADE:BIT** gamepad. At start-up you pick which robot to drive. It can be a **REKA:BIT**, a **SUMO:BIT** or a **MOTION:BIT**, and each robot has a number from 1 to 9. Several controllers can drive several robots in the same arena at the same time, including robots of the same type.

```
  ┌──────────────────────┐       micro:bit radio        ┌────────────────────────┐
  │  ARCADE:BIT          │ ── drive + speed ─────────▶  │  REKA:BIT   R1 … R9    │
  │  (master controller) │                              │  SUMO:BIT   S1 … S9    │
  │  pick type + number  │ ◀── type, battery, edge ──── │  MOTION:BIT M1 … M9    │
  └──────────────────────┘                              └────────────────────────┘
```

| Pick a robot | Pick its number | Drive |
|---|---|---|
| ![Select robot](docs/images/master-1-select-robot.png) | ![Robot number](docs/images/master-2-robot-number.png) | ![SUMO:BIT driving](docs/images/master-3-sumobit-forward.png) |

## Features

- **One controller program for all three boards.** Pick the robot type and robot number at start-up.
- **D-pad driving:** up and down drive forward and backward, left and right spin on the spot, and pressing two directions at once makes a curve.
- **Speed from 0% to 100%:** **A** adds 10% and **B** takes away 10%. A 10-segment bar shows the speed, and at 0% the screen shows a red **STOPPED**.
- **Battery level** of the robot's power supply, as a percentage and in volts. The bar is green above 50%, yellow from 20 to 50%, and red below 20%.
- **LINK / NO LINK / WRONG BOT** indicator. *WRONG BOT* means a robot of another type answered on that number.
- **Failsafe:** a robot stops by itself if it hears nothing from its controller for 0.5 s.
- **SUMO:BIT edge guard:** if an edge sensor sees the white ring, the robot backs away by itself, and the controller flashes **EDGE!**.
- **MOTION:BIT strafe mode:** press A + B to switch between **TANK** (spin) and **STRAFE** (slide sideways with mecanum wheels).
- **Wheel test** on every robot's own micro:bit buttons, to check the wiring without the controller.
- Each robot shows its type letter and number at boot, for example `R1`, `S2` or `M1`.

## More screens

| SUMO:BIT edge guard | REKA:BIT curve | MOTION:BIT strafe (no battery sensor wired) |
|---|---|---|
| ![Edge](docs/images/master-4-sumobit-edge.png) | ![REKA:BIT](docs/images/master-5-rekabit-curve.png) | ![Strafe](docs/images/master-6-motionbit-strafe.png) |

| Low battery | No link, speed 0% | Wrong robot type on that number |
|---|---|---|
| ![Low battery](docs/images/master-7-motionbit-tank-low-batt.png) | ![No link](docs/images/master-8-no-link-stopped.png) | ![Wrong robot](docs/images/master-9-wrong-robot.png) |

> These images are previews rendered from the drawing code in `src/controller/controller_master_arcadebit.ts` by `tools/render_master_ui.py`. They use the 160×120 screen and the MakeCode Arcade default palette, shown 4× larger. The real ARCADE:BIT uses Arcade's pixel font. See [docs/images/README.md](docs/images/README.md).

## Repository layout

```
src/
  controller/
    controller_master_arcadebit.ts → every ARCADE:BIT            (MakeCode Arcade)
  robots/
    robot_rekabit.ts               → micro:bit in a REKA:BIT     (MakeCode for micro:bit)
    robot_sumobit.ts               → micro:bit in a SUMO:BIT     (MakeCode for micro:bit)
    robot_motionbit.ts             → micro:bit in a MOTION:BIT   (MakeCode for micro:bit)
  legacy/
    pair1/, pair2/                 → the original REKA:BIT-only pair programs
docs/
  TUTORIAL.md          step-by-step build and upload guide
  SOFTWARE.md          the two MakeCode editors and their extensions
  HARDWARE_WIRING.md   motor wiring for each board, battery sensing, wheel tests
  ROBOT_NUMBERS.md     robot types, numbers and radio groups (running several robots)
  HOW_IT_WORKS.md      radio protocol, drive mixing, failsafe, screen layout
  TROUBLESHOOTING.md   common problems and fixes
  legacy/              docs for the original pair programs
tools/
  render_master_ui.py  makes the screen preview images
```

## Software at a glance

| Device | Editor | Extension | File |
|---|---|---|---|
| ARCADE:BIT (controller) | [MakeCode Arcade](https://arcade.makecode.com) | `radio` | `src/controller/controller_master_arcadebit.ts` |
| REKA:BIT robot | [MakeCode for micro:bit](https://makecode.microbit.org) | `rekabit` | `src/robots/robot_rekabit.ts` |
| SUMO:BIT robot | MakeCode for micro:bit | `sumobit` | `src/robots/robot_sumobit.ts` |
| MOTION:BIT robot | MakeCode for micro:bit | `motionbit` | `src/robots/robot_motionbit.ts` |

The controller and the robots run in **different editors**, because each robot board needs its own MakeCode extension. They all use the micro:bit radio and the same message format, so they can talk to each other. See [docs/SOFTWARE.md](docs/SOFTWARE.md).

## Quick start

1. Wire the motors. See [docs/HARDWARE_WIRING.md](docs/HARDWARE_WIRING.md).
2. Open the robot's file, set `ROBOT_NUMBER` (1–9) at the top, add the board's extension, and flash it.
3. Run the wheel test with buttons **A** and **B** on the robot's micro:bit, and fix any `INVERT_…` settings it shows are needed.
4. Flash `controller_master_arcadebit.ts` to the ARCADE:BIT from arcade.makecode.com, after adding the **radio** extension.
5. Switch on the robot. It shows its code, for example `R1`. On the controller, pick **REKA:BIT**, then **1**, then press **A**. The screen should show **LINK** and the battery level.

The full walkthrough is in **[docs/TUTORIAL.md](docs/TUTORIAL.md)**.

## Controls

| Controller (ARCADE:BIT) | Menu screens | Drive screen |
|---|---|---|
| D-pad ▲ / ▼ | choose robot type | forward / backward |
| D-pad ◀ / ▶ | choose robot number | spin left / right (MOTION:BIT STRAFE: slide left / right) |
| two directions | – | curve (MOTION:BIT STRAFE: diagonal slide) |
| A | next / go | speed +10% |
| B | back | speed −10% |
| A + B together | – | MOTION:BIT only: switch TANK / STRAFE |
| reset button | – | start again and pick another robot |

| Robot's own micro:bit | REKA:BIT / SUMO:BIT | MOTION:BIT |
|---|---|---|
| A | left side forward for 1 s | each wheel in turn: 1 = FL, 2 = FR, 3 = RL, 4 = RR |
| B | right side forward for 1 s | all wheels forward for 1 s |

## Battery readings

| Board | How it's read | Shown as |
|---|---|---|
| REKA:BIT | built-in input voltage reading | % and volts |
| SUMO:BIT | built-in battery voltage reading | % and volts |
| MOTION:BIT | no built-in reading; add a 2-resistor voltage divider on **P1** ([wiring](docs/HARDWARE_WIRING.md#motionbit-battery-sensing)) | **N/A** until wired |

The percentage assumes 2 × 18650 Li-ion cells (6.0 V = 0%, 8.4 V = 100%). Change `BATT_EMPTY` / `BATT_FULL` in the controller for other batteries.

## Original REKA:BIT pair version

The first version of this project used two fixed controller and robot pairs, both REKA:BIT, on radio groups 42 and 43. Those programs are kept in [`src/legacy/`](src/legacy/), with their notes in [docs/legacy/](docs/legacy/). They don't work with the master controller.

## License

MIT. Free to use for teaching and competitions.
