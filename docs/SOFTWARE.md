# Software Used

This project uses **two different Microsoft MakeCode editors**, one for each kind of board. The robot and the controller are separate micro:bits running separate programs, and they talk to each other over the micro:bit's built-in radio.

| | Robot (REKA:BIT) | Controller (ARCADE:BIT) |
|---|---|---|
| Editor | **MakeCode for micro:bit**: https://makecode.microbit.org | **MakeCode Arcade**: https://arcade.makecode.com |
| Language used | JavaScript (TypeScript) tab | JavaScript (TypeScript) tab |
| Extensions | `rekabit` | `radio`; Cytron ARCADE:BIT extension (`pxt-arcadebit`) |
| What it controls | the 2 DC motor channels (M1, M2) and the 5×5 LEDs | the colour screen, D-pad and A/B buttons |
| Source files | `src/pairN/robotN_rekabit.ts` | `src/pairN/controllerN_arcadebit.ts` |
| micro:bit version | V1 or V2 | **V2 required** |

## Why two editors?

- **REKA:BIT** is a motor and servo board for the micro:bit. Cytron publishes its driver as a MakeCode extension for the normal micro:bit editor, and that extension gives us blocks such as `rekabit.runMotor(...)` and `rekabit.brakeMotor(...)`.
- **ARCADE:BIT** is Cytron's colour-display gamepad shield for the micro:bit. Its screen and buttons are driven by **MakeCode Arcade**, the game editor, which gives us `controller.up.isPressed()`, sprites and drawing on a 160×120 screen. The normal micro:bit editor can't drive that screen.
- Both editors include the same micro:bit **radio** library, with the same packet format, so a number sent with `radio.sendNumber()` in Arcade is received by `radio.onReceivedNumber()` in the micro:bit editor.

## 1. MakeCode for micro:bit + REKA:BIT extension (robot)

1. Open https://makecode.microbit.org and click **New Project**. Name it, for example `robot1`.
2. Add the extension: click **Extensions** (⚙ gear menu, or the toolbox under *Advanced*), search for **`rekabit`** and click the **REKA:BIT** card.
   - Or paste: `https://github.com/cytrontechnologies/pxt-rekabit`
3. Switch to the **JavaScript** tab, delete everything, and paste in `robot1_rekabit.ts` (or `robot2_rekabit.ts`).
4. Connect the micro:bit by USB and click **Download**. Drag the `.hex` file onto the `MICROBIT` drive, or use WebUSB "Connect device".

The radio blocks are built into the micro:bit editor, so no extra radio extension is needed.

## 2. MakeCode Arcade + radio + ARCADE:BIT extension (controller)

1. Open https://arcade.makecode.com and click **New Project**. Name it, for example `controller1`.
2. **Add the radio extension** (required):
   - Click **Extensions**, search **`radio`** and add the first result. In Arcade it may appear as **radio-broadcast**; that works too, because it brings in the radio library.
   - If the search shows nothing, add it by hand: in the **JavaScript** view, open **Explorer** (under the simulator), open `pxt.json`, and add `"radio": "*"` to `"dependencies"`:
     ```json
     "dependencies": {
         "device": "*",
         "radio": "*"
     }
     ```
3. **Add the Cytron ARCADE:BIT extension** (recommended for the board's hardware support): click **Extensions** and paste `https://github.com/CytronTechnologies/pxt-arcadebit`.
   > The controller code only uses standard MakeCode Arcade blocks (`controller.*`, `scene.*`, `image.*`, `radio.*`), so it compiles without this extension. Follow Cytron's instructions for this extension if your board needs it to run.
4. Switch to **JavaScript**, delete everything, and paste in `controller1_arcadebit.ts` (or `controller2_arcadebit.ts`).
5. Click **Download** and choose the **micro:bit V2 / ARCADE:BIT** hardware option.
   - If micro:bit V2 isn't in the hardware list, open the settings and turn on **Experimental Hardware** (a one-time setting), then download again.
6. Drag the `.hex` file onto the `MICROBIT` drive of the micro:bit that sits in the ARCADE:BIT.

## Simulator notes

- **Arcade simulator:** the screen UI and D-pad can be tested in the browser. **NO LINK** stays red because no robot is answering.
- **micro:bit simulator:** the REKA:BIT extension blocks don't move anything in the simulator. Test on real hardware.
