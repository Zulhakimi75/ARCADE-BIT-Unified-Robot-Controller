# Troubleshooting

## Code / editor

| Problem | Cause | Fix |
|---|---|---|
| Arcade: error about **image** and **number** (e.g. "number is not assignable to Image") | a variable named `screen`; `screen` is Arcade's built-in display | use the current controller file (it uses `uiScreen`); don't name your own variables `screen` |
| Arcade: `cannot find name 'radio'` | radio extension not added | Extensions → search `radio` → add (may show as **radio-broadcast**), or add `"radio": "*"` to `pxt.json` |
| Arcade: micro:bit V2 isn't in the download hardware list | V2 support is behind a setting | Settings → turn on **Experimental Hardware**, then download again |
| micro:bit editor: `rekabit` / `MotorChannel` not found | REKA:BIT extension not added | Extensions → search `rekabit` |
| micro:bit editor: `sumobit` / `SumobitMotorChannel` not found | SUMO:BIT extension not added | Extensions → search `sumobit` |
| micro:bit editor: `motionbit` / `MotionBitMotorChannel` not found | MOTION:BIT extension not added | Extensions → search `motionbit` |
| Robot code pasted into the Arcade editor (or the reverse) | wrong editor | robots → makecode.microbit.org; controller → arcade.makecode.com |

## Radio / link

| Problem | Fix |
|---|---|
| Screen stays **NO LINK** | Check the robot is switched on and showed its code at boot (for example `R1`). On the controller, pick the **same type and number**. Make sure the robot runs a program from `src/robots/`, not a legacy one |
| Screen shows **WRONG BOT** | The robot answering on that number is a different type. Press reset on the controller and pick the right type. See [ROBOT_NUMBERS.md](ROBOT_NUMBERS.md) |
| One controller moves two robots | Two robots of the same type have the same `ROBOT_NUMBER`. Give them different numbers |
| Link worked, then stopped after re-flashing | The new robot program has a different `ROBOT_NUMBER`, a missing extension (it didn't start; the LEDs don't show its code), or you flashed a legacy program |
| Robot stutters or stops | Weak signal or low battery, so the 0.5 s failsafe is stopping it. Move closer and check the battery % |

## Driving direction

Always do the **wheel test** first (wheels off the ground; buttons A and B on the robot's micro:bit). See [HARDWARE_WIRING.md](HARDWARE_WIRING.md#the-wheel-test-do-this-first-every-time-you-rewire).

| Symptom | Fix |
|---|---|
| ▲ spins right, ▶ goes forward, ▼ spins left, ◀ goes backward | the **right side runs backward**: `INVERT_RIGHT = true` (REKA/SUMO), or `INV_FR = true` and `INV_RR = true` (MOTION) |
| ▲ spins left, ◀ goes forward | the **left side runs backward**: `INVERT_LEFT = true`, or `INV_FL` and `INV_RL = true` |
| ▲ drives backward | both sides are reversed: flip both sides' flags |
| Robot doesn't move at all, the screen shows **STOPPED** | speed is 0%: press **A** |
| Wheels hum but don't move | speed too low for the motors: press **A** a few times, and check the battery |
| MOTION:BIT STRAFE spins instead of sliding | mecanum wheels in the wrong corners: rollers must form an **X** seen from above. Swap FL ↔ FR and RL ↔ RR |
| MOTION:BIT STRAFE goes diagonal | one wheel is reversed or on the wrong port: rerun wheel test A (`1`–`4`) |
| REKA:BIT left/right don't turn | motors paired front/back: rewire **by side** |

## Battery reading

| Problem | Fix |
|---|---|
| MOTION:BIT shows **N/A** | expected until the divider is wired and `BATT_DIVIDER = true` |
| Battery % always 0% or 100% | your pack isn't 2 × 18650: set `BATT_EMPTY` / `BATT_FULL` in the controller (see [HARDWARE_WIRING.md](HARDWARE_WIRING.md#battery-percentage)) |
| MOTION:BIT volts look wrong | check the resistor values match `R_TOP` / `R_BOTTOM`, and that the divider's GND is the MOTION:BIT's GND |
| Shows `--` | not linked yet, or the first battery reading hasn't arrived (it takes up to 1 s) |

## SUMO:BIT edge guard

| Problem | Fix |
|---|---|
| Keeps backing off in the middle of the arena (EDGE! all the time) | it was switched on while sitting on white or on a table. Switch it on while it's on the **black** surface |
| Never reacts to the edge | check the edge sensors underneath aren't blocked or too high; check `EDGE_GUARD = true` |
| You want full manual control | set `EDGE_GUARD = false` |

## Hardware

| Problem | Fix |
|---|---|
| micro:bit resets when the motors start | weak or low battery; use a fresh pack. Avoid stalling the motors |
| Nothing happens at all | check the board's power switch, that the micro:bit is fully inserted, and the motor terminals |
