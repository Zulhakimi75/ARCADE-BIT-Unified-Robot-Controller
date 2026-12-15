# Fighting REKA:BIT + ARCADE:BIT Robots

Two remote-controlled battle robots built with BBC micro:bit V2 and Cytron boards.
Each robot runs on a **Cytron REKA:BIT** motor board. Each one is driven over the micro:bit's built-in radio by a handheld **Cytron ARCADE:BIT** gamepad that has its own colour-screen UI.

```
  ┌──────────────────────┐     micro:bit radio      ┌──────────────────────┐
  │  CONTROLLER 1        │  ── group 42 ─────────▶  │  ROBOT 1             │
  │  micro:bit V2 +      │  ◀──── "LINK" ack ─────  │  micro:bit V2 +      │
  │  ARCADE:BIT          │                          │  REKA:BIT, 4 motors  │
  └──────────────────────┘                          └──────────────────────┘
  ┌──────────────────────┐                          ┌──────────────────────┐
  │  CONTROLLER 2        │  ── group 43 ─────────▶  │  ROBOT 2 (mecanum)   │
  │  micro:bit V2 +      │  ◀──── "LINK" ack ─────  │  micro:bit V2 +      │
  │  ARCADE:BIT          │                          │  REKA:BIT, 4 motors  │
  └──────────────────────┘                          └──────────────────────┘
```

## Features

- **D-pad driving:** up and down drive forward and backward, left and right spin on the spot, and pressing two directions at once (for example up + left) makes a curve.
- **Speed control:** **A** raises the speed and **B** lowers it, from 20% to 100%. A speed bar shows on the screen.
- **Live screen UI:** a D-pad mirror, the current drive mode, the speed in %, and a green **LINK** / red **NO LINK** indicator.
- **Failsafe:** a robot stops by itself if it hears nothing from its controller for 0.5 s.
- **Wheel test:** buttons A and B on the robot's own micro:bit spin each side, to check the wiring without the controller.
- **Two independent pairs** on different radio groups, so both robots can fight at the same time.

## Controller UI

| No robot connected | Driving forward | Spinning right | Controller 2, curve at 100% |
|---|---|---|---|
| ![No link](docs/images/controller1-ui-no-link.png) | ![Forward](docs/images/controller1-ui-forward.png) | ![Spin right](docs/images/controller1-ui-spin-right.png) | ![Controller 2](docs/images/controller2-ui-fwd-left.png) |

> These images are previews rendered from the drawing code in `controllerN_arcadebit.ts` (160×120 screen, MakeCode Arcade default palette, shown 4× larger). The colours and layout match the code; the lettering on the real ARCADE:BIT uses Arcade's pixel font. See [docs/images/README.md](docs/images/README.md).

## Repository layout

```
src/
  pair1/
    controller1_arcadebit.ts   → micro:bit in ARCADE:BIT #1   (MakeCode Arcade)
    robot1_rekabit.ts          → micro:bit in REKA:BIT  #1    (MakeCode for micro:bit)
  pair2/
    controller2_arcadebit.ts   → micro:bit in ARCADE:BIT #2   (MakeCode Arcade)
    robot2_rekabit.ts          → micro:bit in REKA:BIT  #2    (MakeCode for micro:bit)
docs/
  TUTORIAL.md          step-by-step build and upload guide
  SOFTWARE.md          the two MakeCode editors and their extensions
  HARDWARE_WIRING.md   parts list, motor wiring and the wheel test
  PAIR_DIFFERENCES.md  exactly how pair 1 and pair 2 differ
  HOW_IT_WORKS.md      radio protocol, drive mixing, failsafe
  TROUBLESHOOTING.md   common problems and fixes
```

## Software at a glance

| Device | Editor | Extension(s) | File |
|---|---|---|---|
| micro:bit in **REKA:BIT** (robot) | [MakeCode for micro:bit](https://makecode.microbit.org) | `rekabit` (Cytron REKA:BIT) | `robotN_rekabit.ts` |
| micro:bit in **ARCADE:BIT** (controller) | [MakeCode Arcade](https://arcade.makecode.com) | `radio`, plus Cytron ARCADE:BIT extension (`pxt-arcadebit`) | `controllerN_arcadebit.ts` |

The robot and the controller run in **different editors**. The ARCADE:BIT's screen and buttons are handled by MakeCode Arcade, while the REKA:BIT motor driver needs the normal micro:bit editor. Both editors use the same micro:bit radio, so they can talk to each other. See [docs/SOFTWARE.md](docs/SOFTWARE.md).

## Quick start

1. Wire the motors **by side**: M1 = front-left + rear-left, M2 = front-right + rear-right. See [docs/HARDWARE_WIRING.md](docs/HARDWARE_WIRING.md).
2. Flash `robot1_rekabit.ts` to robot 1's micro:bit from makecode.microbit.org, after adding the **rekabit** extension.
3. Flash `controller1_arcadebit.ts` to controller 1's micro:bit from arcade.makecode.com, after adding the **radio** extension.
4. Run the wheel test on the robot (buttons **A** and **B** on its micro:bit), then switch on the controller and check it shows **LINK**.
5. Repeat for pair 2 with the `pair2` files.

The full walkthrough is in **[docs/TUTORIAL.md](docs/TUTORIAL.md)**.

## Pair 1 vs pair 2 (short version)

The two pairs use **different radio groups**: 42 for pair 1 and 43 for pair 2. Robot 2 also has its own motor settings (`SWAP_SIDES = true`, `INVERT_LEFT = true`) to match its wiring. Everything else is identical. See [docs/PAIR_DIFFERENCES.md](docs/PAIR_DIFFERENCES.md).

## Controls

| Controller (ARCADE:BIT) | Robot does |
|---|---|
| D-pad ▲ | forward |
| D-pad ▼ | backward |
| D-pad ◀ / ▶ | spin left / right on the spot |
| ▲+◀, ▲+▶, ▼+◀, ▼+▶ | curve forward-left, forward-right, back-left, back-right |
| A / B (tap or hold) | speed + / speed − (steps of 25, from 50 to 255) |
| release all | stop |

| Robot's own micro:bit | Action |
|---|---|
| A | wheel test: left side forward for 1 s |
| B | wheel test: right side forward for 1 s |

## License

MIT. Free to use for teaching and competitions.
