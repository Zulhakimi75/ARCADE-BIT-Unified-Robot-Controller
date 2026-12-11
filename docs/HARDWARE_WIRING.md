# Hardware & Wiring

## Parts (per pair)

| Qty | Part | Used for |
|---|---|---|
| 2 | BBC micro:bit **V2** | one in the robot, one in the controller |
| 1 | Cytron **REKA:BIT** | robot motor driver (2 DC motor channels, M1 and M2) |
| 1 | Cytron **ARCADE:BIT** | handheld controller with colour screen and buttons |
| 4 | DC gear motors + wheels | robot 1: standard wheels; robot 2: **mecanum** wheels |
| 1 | Battery pack for REKA:BIT | motor power |
| – | Splice connectors / wire | joining two motors onto one channel |

Pair 2 uses the same parts list.

## Why 4 motors on 2 channels?

REKA:BIT has only **two** DC motor channels, M1 and M2. With four motors, the two motors on **the same side** share one channel, wired in parallel with a splice connector. This is **skid steering**, like a tank:

- Both sides forward: the robot drives forward.
- Left side backward and right side forward: the robot spins left.

## Correct wiring: pair the motors BY SIDE

```
            FRONT
   ┌──────────────────────┐
   │ [FL]            [FR] │
   │   │               │  │
   │   ├── M1     M2 ──┤  │
   │   │               │  │
   │ [RL]            [RR] │
   └──────────────────────┘
            REAR
  M1 = Front-Left + Rear-Left     (spliced in parallel)
  M2 = Front-Right + Rear-Right   (spliced in parallel)
```

> ⚠️ **Don't** pair the motors front/back (front-left + front-right on one channel). Mirrored motors on the two sides then always fight each other: the robot spins on "forward" (or, with mecanum wheels, slides sideways), and it can't steer.

## Current limit

REKA:BIT motor channels are rated about **1 A continuous** and **1.5 A peak** (for under 5 s). Each channel drives two motors, so:
- Use a fresh battery pack.
- Avoid long stalls, such as pushing into a wall at full speed.

## The wheel test (do this first, every time you rewire)

Both robot programs include a wheel test on the **robot's own micro:bit buttons**:

| Button | Should happen |
|---|---|
| **A** | **both LEFT wheels** roll **forward** for 1 s (LEDs show `L`) |
| **B** | **both RIGHT wheels** roll **forward** for 1 s (LEDs show `R`) |

Lift the robot so the wheels are off the ground, then press A and B:

| What you see | Fix |
|---|---|
| A spins the **right** wheels (and B spins the left) | set `SWAP_SIDES = true` (only robot 2's code has this setting) |
| A side spins **backward** | set that side's flag: `INVERT_LEFT = true` or `INVERT_RIGHT = true` |
| Front and rear on the **same side** spin **opposite** ways | swap the two wires of **one** motor on that side, at the splice |
| A spins the **two front** wheels | motors are paired front/back; **rewire by side** |

## Robot 2: mecanum wheels

Robot 2 uses **mecanum wheels** (wheels with angled rollers).
- Wire it **by side**, the same as robot 1. When all four wheels turn forward, a mecanum robot drives straight ahead, and opposite sides make it spin.
- Put the wheels in the right corners: **front-left and rear-right** have rollers angled one way, and **front-right and rear-left** have rollers angled the other way.
- With only two motor channels, robot 2 drives like a tank (forward, back and spin) and **can't strafe sideways**. Full mecanum moves need four separately controlled motors, for example on a 4-channel driver such as Cytron MOTION:BIT.

Robot 2's wiring came out with M1 on the right side and the left side reversed, so its code uses `SWAP_SIDES = true` and `INVERT_LEFT = true`. See [PAIR_DIFFERENCES.md](PAIR_DIFFERENCES.md).
