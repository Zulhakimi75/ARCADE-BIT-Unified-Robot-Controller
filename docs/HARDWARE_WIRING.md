# Hardware & Wiring

## Parts

| Qty | Part | Used for |
|---|---|---|
| 1 per robot + 1 per controller | BBC micro:bit **V2** | one in each robot and each controller |
| 1 per controller | Cytron **ARCADE:BIT** | handheld controller with colour screen and buttons |
| 1 per robot | Cytron **REKA:BIT**, **SUMO:BIT** or **MOTION:BIT** | robot motor driver |
| 2 or 4 per robot | DC gear motors + wheels | see each board below |
| 1 per robot | battery pack | motor power; the battery % assumes 2 × 18650 Li-ion (7.4 V) |
| MOTION:BIT only | 10 kΩ + 4.7 kΩ resistors | battery voltage reading |

---

## REKA:BIT: 4 motors on 2 channels (skid steering)

REKA:BIT has only **two** DC motor channels. The two motors on **the same side** share one channel, wired in parallel with a splice connector.

```
            FRONT
   +----------------------+
   | [FL]            [FR] |
   |   +-- M1     M2 --+  |
   | [RL]            [RR] |
   +----------------------+
            REAR
  M1 = Front-Left + Rear-Left     (spliced in parallel)
  M2 = Front-Right + Rear-Right   (spliced in parallel)
```

> ⚠️ **Don't** pair the motors front/back (front-left + front-right on one channel). The robot then can't steer.

- Each REKA:BIT channel is rated about **1 A continuous** and **1.5 A peak** (for under 5 s), and here each one drives two motors. Avoid long stalls.
- A REKA:BIT with **mecanum** wheels (our robot 2) still drives like a tank. It **can't strafe**, because each side shares one channel. For strafing, use a MOTION:BIT.
- Our robot 2 came out with M1 on the right side and the left side reversed, so its copy of `robot_rekabit.ts` uses `SWAP_SIDES = true` and `INVERT_LEFT = true`.

**Battery:** read by the REKA:BIT itself (`rekabit.readVin()`), so no extra wiring is needed.

---

## SUMO:BIT: 2 motors

```
            FRONT  (edge sensors + opponent sensors)
   +-----------------------+
   | [LEFT]        [RIGHT] |
   | left port  right port |
   +-----------------------+
```

- Left motor → SUMO:BIT **left** motor port, right motor → **right** motor port.
- The **edge sensors** (left and right, underneath) are used by the edge guard. The robot sets their threshold at start-up, so **switch it on while it sits on the black part of the arena**.
- The opponent sensors (pins P12–P16) aren't used by this program, so they're free for your own auto-attack code.

**Battery:** read by the SUMO:BIT itself (`sumobit.readBatteryValue()`), so no extra wiring is needed.

---

## MOTION:BIT: 4 motors, one per port

```
        FRONT
    [M1]-----[M2]
      |       |
      |       |
    [M3]-----[M4]
        REAR
  M1 = Front-Left    M2 = Front-Right
  M3 = Rear-Left     M4 = Rear-Right
```

- Every wheel is controlled on its own, so with **mecanum** wheels the robot can slide sideways (STRAFE mode).
- **Mecanum roller pattern:** looking down from above, the rollers of the four wheels should form an **X**. If STRAFE spins the robot instead of sliding it, swap the front-left and front-right wheels, and the rear-left and rear-right wheels.
- Wired in a different order? Don't rewire; change the `FL` / `FR` / `RL` / `RR` lines in `robot_motionbit.ts`.
- Normal (non-mecanum) wheels? Set `MECANUM = false`.

### MOTION:BIT battery sensing

The MOTION:BIT has no battery voltage reading, so add a **voltage divider** to the micro:bit's **P1** pin:

```
  battery +  --[ 10 kOhm ]--+--[ 4.7 kOhm ]--  GND
                            |
                            P1
```

- P1 sees about 0.32 × the battery voltage. 8.4 V gives about 2.7 V, which is under the micro:bit's 3.3 V limit. This is safe up to about **10 V**.
- Connect GND to the MOTION:BIT's GND, so the battery and the micro:bit share ground.
- Then set `BATT_DIVIDER = true` in `robot_motionbit.ts`. If you use different resistors, change `R_TOP` and `R_BOTTOM`.
- Until it's wired (`BATT_DIVIDER = false`), the controller shows **N/A**.

> ⚠️ Never connect the battery straight to P1. More than 3.3 V on a micro:bit pin can damage it.

---

## Battery percentage

The controller converts volts to a percentage with a straight line between empty and full:

| Pack | Empty (0%) | Full (100%) | Set in controller |
|---|---|---|---|
| 2 × 18650 Li-ion (default) | 6.0 V | 8.4 V | `BATT_EMPTY = 6.0`, `BATT_FULL = 8.4` |
| 4 × AA alkaline | 4.4 V | 6.0 V | `4.4` / `6.0` |
| 1 × 3.7 V Li-ion | 3.3 V | 4.2 V | `3.3` / `4.2` |

`BATT_EMPTY` and `BATT_FULL` are lists with one entry per robot type: `[unused, SUMO, REKA, MOTION]`.

---

## The wheel test (do this first, every time you rewire)

Lift the robot so the wheels are off the ground.

| Robot | A | B |
|---|---|---|
| REKA:BIT / SUMO:BIT | left side forward 1 s (`L`) | right side forward 1 s (`R`) |
| MOTION:BIT | each wheel in turn: `1` FL, `2` FR, `3` RL, `4` RR | all wheels forward 1 s (`F`) |

| What you see | Fix |
|---|---|
| a side / wheel spins **backward** | set its `INVERT_…` flag (`INV_…` on MOTION:BIT) to `true` |
| REKA:BIT: A spins the **right** wheels | `SWAP_SIDES = true` |
| MOTION:BIT: the wrong wheel spins for a number | fix the `FL` / `FR` / `RL` / `RR` port lines |
| REKA:BIT: front and rear on the **same side** spin opposite | swap the two wires of **one** motor on that side |
| REKA:BIT: A spins the **two front** wheels | motors are paired front/back; **rewire by side** |

**Symptom we met:** ▲ made the robot spin right, ▶ drove it forward, ▼ spun it left, and ◀ drove it backward. That means the **right side runs backward**. The fix is `INVERT_RIGHT = true` (SUMO:BIT), or `INV_FR = true` and `INV_RR = true` (MOTION:BIT).
