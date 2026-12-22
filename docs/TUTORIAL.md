# Step-by-Step Tutorial

Build a robot (REKA:BIT, SUMO:BIT, MOTION:BIT or TINY:BIT) and drive it from an ARCADE:BIT running the **master controller**.

> Do one robot completely (steps 1–7), then repeat steps 2–5 for every other robot. Every ARCADE:BIT gets the **same** controller program.

---

## Step 1: Gather the parts

For each robot:
- 1 × micro:bit **V2** (not needed for TINY:BIT if it already came with one)
- 1 × robot board: Cytron **REKA:BIT**, **SUMO:BIT**, **MOTION:BIT** or **TINY:BIT**, with its battery pack (TINY:BIT comes as a complete pre-wired car)
- the motors and wheels for that board (see [HARDWARE_WIRING.md](HARDWARE_WIRING.md)) - not needed for TINY:BIT
- REKA:BIT with a claw: 1 × RC servo for the claw, and optionally an HC-SR04-style ultrasonic sensor

For each controller:
- 1 × micro:bit **V2** (ARCADE:BIT needs V2)
- 1 × Cytron **ARCADE:BIT**

Label the micro:bits with tape, for example **R1**, **S1**, **M1**, **T1** and **C1**, so you flash the right program onto each one.

## Step 2: Wire the motors

| Board | Motors |
|---|---|
| REKA:BIT | 4 motors, paired **by side**: M1 = front-left + rear-left, M2 = front-right + rear-right |
| SUMO:BIT | 2 motors: left motor port = left wheel, right motor port = right wheel |
| MOTION:BIT | 4 motors, one per port: M1 = front-left, M2 = front-right, M3 = rear-left, M4 = rear-right |
| TINY:BIT | nothing to wire - it's a complete car; just plug the micro:bit into its socket |

Diagrams and details are in [HARDWARE_WIRING.md](HARDWARE_WIRING.md).

## Step 3: Program the robot (MakeCode for micro:bit)

1. Go to **https://makecode.microbit.org** → **New Project**. Give it a name, for example `robot-R1`.
2. **Extensions** → search for the board and add its card:

   | Robot | Search | File to paste |
   |---|---|---|
   | REKA:BIT | `rekabit` | `robot_rekabit.ts` |
   | SUMO:BIT | `sumobit` | `robot_sumobit.ts` |
   | MOTION:BIT | `motionbit` | `robot_motionbit.ts` |
   | TINY:BIT | paste `https://github.com/YahboomTechnology/Tiny-bitLib` (no plain keyword finds it) | `robot_tinybit.ts` |

3. Click the **JavaScript** tab, delete all the code, and paste the whole file.
4. At the top, set **`ROBOT_NUMBER`** to a number from 1 to 9. Two robots **of the same type** must have different numbers. See [ROBOT_NUMBERS.md](ROBOT_NUMBERS.md).
5. Plug the micro:bit in by USB → **Download** → copy the `.hex` file to the `MICROBIT` drive.
6. Put the micro:bit into the robot board and switch it on. The LEDs scroll the robot's code (for example `R1`), then show ✘, which means it's waiting for a controller.

> **SUMO:BIT:** switch it on while it sits on the **black** part of the arena. At start-up it reads the floor once to set the white-edge threshold.

## Step 4: Run the wheel test

Lift the robot so the wheels are off the ground, then use the buttons on the **robot's own micro:bit**:

| Robot | A | B |
|---|---|---|
| REKA:BIT / SUMO:BIT / TINY:BIT | left side forward 1 s (`L`) | right side forward 1 s (`R`) |
| MOTION:BIT | each wheel in turn: `1` FL, `2` FR, `3` RL, `4` RR | all wheels forward 1 s (`F`) |

Every wheel must roll **forward**. If not, change the settings at the top of the robot file, download again and retest:

| Wheel test result | Change |
|---|---|
| a side (or a wheel) rolls backward | set its `INVERT_…` flag to `true` (REKA/SUMO: `INVERT_LEFT` / `INVERT_RIGHT`; MOTION: `INV_FL`, `INV_FR`, `INV_RL`, `INV_RR`); TINY:BIT has no such setting - swap that motor's two wires at the terminal instead |
| REKA:BIT: A spins the right wheels | `SWAP_SIDES = true` |
| MOTION:BIT: the wrong wheel spins for `1`–`4` | change the `FL` / `FR` / `RL` / `RR` lines to the right `M` ports |
| REKA:BIT: front and rear on one side spin opposite | swap the wires of one motor on that side |

> The SUMO:BIT and MOTION:BIT files already contain the right-side fix (`INVERT_RIGHT = true`, and `INV_FR` / `INV_RR = true`) found on our robots. Run the test anyway, because your wiring may differ.

## Step 5 (REKA:BIT with a claw): claw and ultrasonic

1. Plug the claw servo into **S4**, the ultrasonic TRIG into **P12** and ECHO into **P2**. See [HARDWARE_WIRING.md](HARDWARE_WIRING.md#rekabit-claw-and-ultrasonic-sensor).
2. Check `CLAW_OPEN` (45°) and `CLAW_CLOSED` (135°) suit your claw. Both must be angles the claw can **really reach**, or the servo stalls and can reset the robot.
3. No ultrasonic sensor? Set `ULTRASONIC = false`.

## Step 5b (TINY:BIT): ultrasonic obstacle stop, claps and the buzzer

TINY:BIT's ultrasonic sensor, mic and buzzer are built in and already wired (`TRIG = P16`, `ECHO = P15`; mic on `P1`), so there's nothing to connect. Just check:

1. `SAFE_DISTANCE` in `robot_tinybit.ts` (10 cm by default) is how close something has to be before the car brakes its own forward motion. No ultrasonic sensor fitted? Set `ULTRASONIC = false`.
   Check the sensor: touch the micro:bit's **gold logo**, and the LEDs show the distance as a bar (full bar = 1 m or more). Move your hand in front of the sensor, and the bar should follow it. Touch the logo again to go back to the normal display.
2. Try a sharp clap near the car. One clap should toggle the headlights with a confirming beep; two claps close together should brake the car for about 1.5 s with a low double-beep. If claps aren't registering, lower `CLAP_THRESHOLD`; if it reacts to normal background noise, raise it. Don't want claps at all? Set `CLAP_CONTROL = false`.

## Step 6: Program the controller (MakeCode Arcade + radio)

1. Go to **https://arcade.makecode.com** → **New Project** → name it `master-controller`.
2. **Extensions** → search **`radio`** → add the first result (it may be called *radio-broadcast*).
   - If nothing appears: JavaScript view → **Explorer** → `pxt.json` → add `"radio": "*"` under `"dependencies"`.
3. Optional: **Extensions** → paste `https://github.com/CytronTechnologies/pxt-arcadebit` to add the Cytron ARCADE:BIT extension.
4. Click **JavaScript**, delete all the code, and paste the whole of **`controller_master_arcadebit.ts`**.
5. The simulator should show the **SELECT ROBOT** menu:

   ![Select robot](images/master-1-select-robot.png)
6. Plug the controller's micro:bit in by USB → **Download** → choose the **micro:bit V2 / ARCADE:BIT** hardware.
   - If it isn't listed: settings → enable **Experimental Hardware** → download again.
7. Copy the `.hex` file to the `MICROBIT` drive, put the micro:bit into the ARCADE:BIT and switch it on.

The same `.hex` works on **every** ARCADE:BIT, so you can copy it to all your controllers.

## Step 7: Pick the robot and drive

1. Switch on the robot and check the code it shows, for example `R2`.
2. On the controller: ▲ / ▼ to pick the robot type → **A**.
3. ◀ / ▶ to pick the same number → **A**.

   ![Robot number](images/master-2-robot-number.png)
4. The top-right turns green and shows **LINK** with signal bars.

   ![Driving](images/master-3-sumobit-forward.png)
5. Test the drive controls:
   - **▲ / ▼**: forward / backward
   - **◀ / ▶**: spin left / right
   - **two directions**, for example ▲+◀: curve
   - **A / B**: speed +10% / −10% (the change happens when you let go)
   - **MOTION:BIT:** press **A + B** together to switch to **STRAFE**, then ◀ / ▶ slide sideways

     ![Strafe](images/master-6-motionbit-strafe.png)
   - **REKA:BIT:** press **A + B** to open the claw. Hold something about 5 cm in front of the ultrasonic sensor, and the claw should close by itself. Press **A + B** again to open it and let go.

     ![Claw](images/master-5-rekabit-claw-open.png)
   - **TINY:BIT:** drive **▲** forward towards an obstacle - within 10 cm the car should brake itself and the screen should flash **OBSTACLE!**, while **▼** and spinning still work. Press **A + B**, or clap once, to turn the headlights on and off. Clap twice and the car should brake for about 1.5 s in whatever direction you're driving, with a beep from the car itself (not the controller).
   - **SUMO:BIT:** in the arena, **hold A + B**. The robot turns towards the opponent and charges, and the screen shows **ATTACK!**.

     ![Attack](images/master-10-sumobit-attack.png)
6. Switch the controller off. Within 0.7 s the robot should stop and show ✘ (failsafe), and when you switch the controller back on it reconnects. Switch the robot off instead, and the controller should play a falling beep and show **NO LINK**.

To drive a different robot, press the controller's **reset** button and pick again.

## Step 8: Battle check

1. Switch on all the robots and controllers.
2. Give each controller a different robot (type + number).
3. Check that each controller moves **only** its own robot, and that every screen shows **LINK**.
4. If a screen shows **WRONG BOT**, a robot of a different type is on that number. Check which robot you picked.
5. Fight! 🥊

---

### Customising

| Setting | File | Default | Effect |
|---|---|---|---|
| `ROBOT_NUMBER` | each robot | 1 | the robot's number, 1–9 |
| `speed` (start value) | controller | 50 | starting speed in % |
| `SPEED_STEP` | controller | 10 | how much A/B change the speed (%) |
| `TURN_RATIO` | robots | 0.35 | sharpness of curves (0 = pivot, 1 = straight) |
| `FAILSAFE_MS` | robots | 700 | stop delay after losing the signal |
| `CLAW_OPEN` / `CLAW_CLOSED` | REKA:BIT | 45 / 135 | claw servo angles |
| `AUTO_GRAB` / `PICK_DISTANCE` | REKA:BIT | true / 8 cm | close the claw by itself when something is this close |
| `ATTACK_CHARGE` / `ATTACK_TURN` / `ATTACK_SEARCH` | SUMO:BIT | 255 / 180 / 90 | motor power for charging, turning and searching |
| `EDGE_GUARD` | SUMO:BIT | true | automatic backing away from the ring edge |
| `ACCEL` | SUMO:BIT | 9 | SUMO:BIT acceleration factor, 1–9 |
| `MECANUM` | MOTION:BIT | true | `false` for normal wheels (STRAFE then acts like spin/curve) |
| `SAFE_DISTANCE` | TINY:BIT | 10 cm | how close something has to be before forward drive is cut |
| `ULTRASONIC` | TINY:BIT | true | `false` to turn the obstacle stop off entirely |
| `CLAP_CONTROL` | TINY:BIT | true | `false` to turn claps off entirely |
| `CLAP_THRESHOLD` | TINY:BIT | 600 | mic level (0-1023) that counts as a clap - tune per room |
| `CLAP_STOP_MS` | TINY:BIT | 1500 | how long a double-clap brake lasts |
