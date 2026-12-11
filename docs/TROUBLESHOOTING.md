# Troubleshooting

## Code / editor

| Problem | Cause | Fix |
|---|---|---|
| Arcade: `cannot find name 'radio'` | radio extension not added | Extensions → search `radio` → add (may show as **radio-broadcast**). Or add `"radio": "*"` to `pxt.json` dependencies |
| Arcade: micro:bit V2 isn't in the download hardware list | V2 support is behind a setting | Settings → turn on **Experimental Hardware**, then download again |
| micro:bit editor: `rekabit` / `MotorChannel` not found | REKA:BIT extension not added | Extensions → search `rekabit` → add |
| Robot code pasted into the Arcade editor (or the reverse) | wrong editor | robot → makecode.microbit.org; controller → arcade.makecode.com |

## Radio / link

| Problem | Fix |
|---|---|
| Screen stays **NO LINK** | Check the controller and robot use the **same `RADIO_GROUP`** (pair 1 = 42, pair 2 = 43). Check the robot is powered (REKA:BIT switch on) and shows ✘ on its LEDs |
| Controller 1 moves robot 2 | Both programs are on the same group; set pair 2's files to 43 |
| Robot stutters or stops | Weak signal or low battery; the 0.5 s failsafe is stopping it. Move closer and replace the batteries |

## Driving direction

Always do the **wheel test** first (wheels off the ground; robot's micro:bit **A** = left side, **B** = right side, both should roll forward).

| Symptom | Fix |
|---|---|
| UP makes the robot **spin** | one side is reversed: set `INVERT_LEFT` or `INVERT_RIGHT = true` |
| UP drives **backward** | set both `INVERT_` flags the other way (flip both) |
| Wheel test **A spins the right wheels** | `SWAP_SIDES = true` (see robot 2's code) |
| UP makes it **slide sideways** (mecanum) / LEFT-RIGHT move it forward-back | the front and rear wheels on a side spin opposite ways, or the motors are paired front/back. Rewire by side, then rerun the wheel test |
| Left/right **don't turn** | the motors are paired front/back: rewire **by side** |
| Wheels hum but don't move | not enough power: press **A** on the controller to raise the speed, check the battery |

## Hardware

| Problem | Fix |
|---|---|
| micro:bit resets when the motors start | weak or low battery; use a fresh pack. Avoid stalling the motors |
| Nothing happens at all | check the REKA:BIT power switch, that the micro:bit is fully inserted, and the motor terminal screws |
