# Step-by-Step Tutorial

Build two remote-controlled fighting robots: a **REKA:BIT** robot driven by an **ARCADE:BIT** controller, ×2.

> Do one pair completely (steps 1–6), then repeat for pair 2 with the `pair2` files (step 7).

---

## Step 1: Gather the parts

For each pair you need:
- 2 × micro:bit **V2** (ARCADE:BIT needs V2)
- 1 × Cytron REKA:BIT and its battery pack
- 1 × Cytron ARCADE:BIT
- 4 × DC gear motors with wheels (robot 2 uses mecanum wheels)
- 2 × splice connectors, a small screwdriver, and a USB cable

Label the micro:bits with tape, for example **R1**, **C1**, **R2** and **C2**, so you flash the right program onto each one.

## Step 2: Wire the robot's motors (by side)

1. Splice **front-left + rear-left** motor wires together, matching red to red and black to black, and connect them to the **M1** terminal.
2. Splice **front-right + rear-right** together and connect them to the **M2** terminal.
3. Tighten the terminal screws and give each wire a gentle tug to check it's held.

```
M1 ← Front-Left + Rear-Left
M2 ← Front-Right + Rear-Right
```

Don't put the two front motors on one channel: the robot won't be able to turn. Details are in [HARDWARE_WIRING.md](HARDWARE_WIRING.md).

## Step 3: Program the robot (MakeCode for micro:bit + REKA:BIT extension)

1. Go to **https://makecode.microbit.org** → **New Project** → name it `robot1`.
2. **Extensions** → search **`rekabit`** → click the REKA:BIT card.
3. Click the **JavaScript** tab at the top, delete all the code, and paste the whole of **`src/pair1/robot1_rekabit.ts`**.
4. Plug micro:bit **R1** into the computer by USB → **Download** → copy the `.hex` file to the `MICROBIT` drive.
5. Put R1 into the REKA:BIT (LEDs facing up) and switch the REKA:BIT on. The LEDs show ✘, which means it's waiting for the controller.

## Step 4: Run the wheel test

1. Lift the robot so the wheels are off the ground.
2. Press **A** on the robot's micro:bit. The LEDs show `L`, and **both left wheels** should roll **forward** for 1 s.
3. Press **B**. The LEDs show `R`, and **both right wheels** should roll **forward** for 1 s.
4. If something is wrong, use the table below, change the setting at the top of the robot code, download again and retest:

| Wheel test result | Change |
|---|---|
| A spins the right wheels | add/set `SWAP_SIDES = true` (copy the `tank()` function from `robot2_rekabit.ts`) |
| a side rolls backward | `INVERT_LEFT = true` or `INVERT_RIGHT = true` |
| front and rear on a side spin opposite | swap the wires of one motor on that side |

Repeat until **A = left wheels forward** and **B = right wheels forward**.

## Step 5: Program the controller (MakeCode Arcade + radio + ARCADE:BIT extension)

1. Go to **https://arcade.makecode.com** → **New Project** → name it `controller1`.
2. **Extensions** → search **`radio`** → add the first result (it may be called *radio-broadcast*).
   - If nothing appears: JavaScript view → **Explorer** → `pxt.json` → add `"radio": "*"` under `"dependencies"`.
3. **Extensions** → paste `https://github.com/CytronTechnologies/pxt-arcadebit` → add the Cytron ARCADE:BIT extension.
4. Click **JavaScript**, delete all the code, and paste the whole of **`src/pair1/controller1_arcadebit.ts`**.
5. Check the simulator: you should see the UI with **NO LINK** in red. Press the arrow keys and the D-pad mirror lights up.

   ![Controller UI with no robot connected](images/controller1-ui-no-link.png)
6. Plug micro:bit **C1** in by USB → **Download** → choose the **micro:bit V2 / ARCADE:BIT** hardware.
   - If it isn't listed: settings → enable **Experimental Hardware** → download again.
7. Copy the `.hex` file to the `MICROBIT` drive, put C1 into the ARCADE:BIT and switch it on.

## Step 6: Drive it

1. Switch on the robot (REKA:BIT) and the controller (ARCADE:BIT).
2. The top-right of the screen should turn green and show **LINK**.

   ![Controller UI linked and driving forward](images/controller1-ui-forward.png)
3. Put the robot on the floor and test:
   - **▲**: forward, and **▼**: backward
   - **◀ / ▶**: spin left / right
   - **▲+◀** etc.: curves
   - **A / B**: change the speed (watch the speed bar)
4. Switch the controller off: within 0.5 s the robot should stop and show ✘ (failsafe).

## Step 7: Build pair 2

Repeat steps 2–6 using:
- **`src/pair2/robot2_rekabit.ts`** on micro:bit **R2** (MakeCode for micro:bit + `rekabit`)
- **`src/pair2/controller2_arcadebit.ts`** on micro:bit **C2** (MakeCode Arcade + `radio` + ARCADE:BIT extension)

Pair 2 uses **radio group 43**, so it won't interfere with pair 1 (group 42).
Robot 2 starts up showing **2**, and controller 2's screen says **ROBOT 2 DRIVE**.

![Controller 2 UI](images/controller2-ui-fwd-left.png)

Robot 2's code already contains `SWAP_SIDES = true` and `INVERT_LEFT = true` to match its wiring. **Still run the wheel test**. If you wired robot 2 differently, adjust those settings. See [PAIR_DIFFERENCES.md](PAIR_DIFFERENCES.md).

## Step 8: Battle check

1. Switch on **all four** devices.
2. Check that **controller 1 moves only robot 1** and **controller 2 moves only robot 2**.
3. Both screens should show **LINK**.
4. Fight! 🥊

---

### Customising

| Setting | File | Default | Effect |
|---|---|---|---|
| `RADIO_GROUP` | controller **and** robot | 42 / 43 | pairing; must match within a pair |
| `speed` (start value) | controller | 150 | starting speed |
| `SPEED_STEP` | controller | 25 | how much A/B change the speed |
| `TURN_RATIO` | robot | 0.35 | sharpness of curves (0 = pivot, 1 = straight) |
| `FAILSAFE_MS` | robot | 500 | stop delay after losing the signal |
