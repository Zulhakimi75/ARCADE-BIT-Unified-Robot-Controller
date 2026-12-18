# Software Used

This project uses **two Microsoft MakeCode editors**. The controller and each robot are separate micro:bits running separate programs, and they talk over the micro:bit's built-in radio.

| | Controller (ARCADE:BIT) | REKA:BIT robot | SUMO:BIT robot | MOTION:BIT robot | TINY:BIT robot |
|---|---|---|---|---|---|
| Editor | **MakeCode Arcade**: https://arcade.makecode.com | **MakeCode for micro:bit**: https://makecode.microbit.org | MakeCode for micro:bit | MakeCode for micro:bit | MakeCode for micro:bit |
| Extension | `radio` (optional: Cytron `pxt-arcadebit`) | `rekabit` | `sumobit` | `motionbit` | `Tinybit` (by GitHub URL) |
| Extension link | – | github.com/cytrontechnologies/pxt-rekabit | github.com/CytronTechnologies/pxt-sumobit | github.com/CytronTechnologies/pxt-motionbit | github.com/YahboomTechnology/Tiny-bitLib |
| Controls | colour screen, D-pad, A/B | 2 motor channels, LEDs | 2 motors, edge + opponent sensors, RGB LEDs | 4 motor channels, RGB LEDs | 2 motors (over I2C), ultrasonic, RGB headlights |
| Source file | `controller_master_arcadebit.ts` | `robot_rekabit.ts` | `robot_sumobit.ts` | `robot_motionbit.ts` | `robot_tinybit.ts` |
| micro:bit | **V2 required** | V1 or V2 | V2 (what we use) | V1 or V2 | V1 or V2 |

## Why one controller but four robot programs?

- Each robot board has its **own** MakeCode extension, with its own motor blocks: `rekabit.runMotor`, `sumobit.setMotorsSpeed`, `motionbit.runMotor`, `Tinybit.car_sport`. A micro:bit program is built for one board, so each board gets its own robot program.
- The **controller** never touches a motor. It only sends drive codes and the speed over the radio, so a single program can drive all four boards.
- All the robot programs use the **same radio message format** (see [HOW_IT_WORKS.md](HOW_IT_WORKS.md)) and reply with their **robot type**, so the controller can check it is talking to the robot you picked.

## Why two editors?

- The ARCADE:BIT's colour screen and buttons are driven by **MakeCode Arcade**, which gives `controller.up.isPressed()` and drawing on a 160×120 screen. The normal micro:bit editor can't drive that screen.
- The robot boards' extensions run in the **normal micro:bit editor**.
- Both editors share the same micro:bit **radio** library, so a number sent with `radio.sendNumber()` in Arcade is received by `radio.onReceivedNumber()` in the micro:bit editor, and the other way round.

## 1. Robot programs (MakeCode for micro:bit)

1. Open https://makecode.microbit.org and click **New Project**.
2. Click **Extensions**. For REKA:BIT, SUMO:BIT or MOTION:BIT, search for **`rekabit`**, **`sumobit`** or **`motionbit`** and click its card. For TINY:BIT, paste `https://github.com/YahboomTechnology/Tiny-bitLib` into the search box instead - it doesn't show up for a plain `tinybit` keyword search.
3. Switch to the **JavaScript** tab, delete everything, and paste in the robot file.
4. Set `ROBOT_NUMBER` at the top.
5. Connect the micro:bit by USB, click **Download**, and copy the `.hex` file onto the `MICROBIT` drive (or use WebUSB "Connect device").

The radio blocks are built into the micro:bit editor, so no extra extension is needed.

## 2. Master controller (MakeCode Arcade)

1. Open https://arcade.makecode.com and click **New Project**.
2. **Add the radio extension** (required): click **Extensions**, search **`radio`** and add the first result. It may appear as **radio-broadcast**, which also works.
   - If the search shows nothing: in the **JavaScript** view, open **Explorer** → `pxt.json` and add `"radio": "*"`:
     ```json
     "dependencies": {
         "device": "*",
         "radio": "*"
     }
     ```
3. Optional: **Extensions** → paste `https://github.com/CytronTechnologies/pxt-arcadebit`. The controller only uses standard Arcade blocks (`controller.*`, `scene.*`, `image.*`, `music.*`, `radio.*`), so it compiles without this extension.
4. Switch to **JavaScript**, delete everything, and paste in `controller_master_arcadebit.ts`.
5. Click **Download** and choose **micro:bit V2 / ARCADE:BIT**. If it's missing, turn on **Experimental Hardware** in settings first.

> **Don't name a variable `screen` in Arcade code.** `screen` is Arcade's built-in display image, and storing a number in it gives an image/number type error. The controller uses `uiScreen` for its menu state.

## Simulator notes

- **Arcade simulator:** the menus and the drive screen can be tested in the browser. The drive screen stays on **NO LINK** because no robot is answering.
- **micro:bit simulator:** the robot boards' blocks don't move anything in the simulator. Test on real hardware.
