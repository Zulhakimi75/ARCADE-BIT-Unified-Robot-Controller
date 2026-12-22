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
| micro:bit editor: `Tinybit` not found | TINY:BIT extension not added | Extensions → paste `https://github.com/YahboomTechnology/Tiny-bitLib` (a plain `tinybit` search finds nothing) |
| Robot code pasted into the Arcade editor (or the reverse) | wrong editor | robots → makecode.microbit.org; controller → arcade.makecode.com |

## Radio / link

| Problem | Fix |
|---|---|
| Screen stays **NO LINK** | Check the robot is switched on and showed its code at boot (for example `R1`). On the controller, pick the **same type and number**. Make sure the robot runs one of the `robot_….ts` programs at the top of the repo, not a legacy one |
| Screen shows **WRONG BOT** | The robot answering on that number is a different type. Press reset on the controller and pick the right type. See [ROBOT_NUMBERS.md](ROBOT_NUMBERS.md) |
| One controller moves two robots | Two robots of the same type have the same `ROBOT_NUMBER`. Give them different numbers |
| Link worked, then stopped after re-flashing | The new robot program has a different `ROBOT_NUMBER`, a missing extension (it didn't start; the LEDs don't show its code), or you flashed a legacy program |
| Robot stutters or stops | Weak signal or weak batteries, so the 0.7 s failsafe is stopping it. Check the signal bars, and try fresh batteries |
| Link drops often, and the screen shows **RESET!** | The robot is **restarting from power dips**, not losing radio. Use fresh batteries, check the battery wires, and make sure no servo is pushed past its stop (on REKA:BIT, check `CLAW_OPEN` / `CLAW_CLOSED`) |
| Link drops often, signal bars low (0–1), no RESET! | Real radio range problem: move closer, keep the micro:bits' antennas (the top edge) clear of metal and batteries, and use fresh batteries in the controller too |

## Speed

| Problem | Fix |
|---|---|
| Robot is slow even at 100% | 100% already sends the motors full power (255). The rest is the battery: fresh or fully charged batteries make a big difference. REKA:BIT and MOTION:BIT can't go above 6 V (REKA:BIT cuts the motors above 7 V), so for more speed use faster motors or bigger wheels. On REKA:BIT, each channel drives two motors, which also limits speed |

## Driving direction

Always do the **wheel test** first (wheels off the ground; buttons A and B on the robot's micro:bit). See [HARDWARE_WIRING.md](HARDWARE_WIRING.md#the-wheel-test-do-this-first-every-time-you-rewire).

| Symptom | Fix |
|---|---|
| ▲ spins right, ▶ goes forward, ▼ spins left, ◀ goes backward | the **right side runs backward**: `INVERT_RIGHT = true` (REKA/SUMO), or `INV_FR = true` and `INV_RR = true` (MOTION) |
| ▲ spins left, ◀ goes forward | the **left side runs backward**: `INVERT_LEFT = true`, or `INV_FL` and `INV_RL = true` |
| ▲ drives backward | both sides are reversed: flip both sides' flags |
| Robot doesn't move at all, the screen shows **STOPPED** | speed is 0%: press **A** |
| Wheels hum but don't move | speed too low for the motors: press **A** a few times, and try fresh batteries |
| MOTION:BIT STRAFE spins instead of sliding | mecanum wheels in the wrong corners: rollers must form an **X** seen from above. Swap FL ↔ FR and RL ↔ RR |
| MOTION:BIT STRAFE goes diagonal | one wheel is reversed or on the wrong port: rerun wheel test A (`1`–`4`) |
| REKA:BIT left/right don't turn | motors paired front/back: rewire **by side** |

## REKA:BIT claw and ultrasonic## REKA:BIT claw and ultrasonic

| Problem | Fix |
|---|---|
| Claw closes straight away after opening | something is within 8 cm of the ultrasonic sensor (even the claw itself). Aim the sensor past the claw, lower `PICK_DISTANCE`, or set `AUTO_GRAB = false` |
| Claw never closes by itself | check TRIG = P12 and ECHO = P2; the controller should show a distance, not `--` or `far` all the time |
| Claw buzzes or gets hot when closed | `CLAW_CLOSED` asks for more than the claw can close; move it a few degrees towards `CLAW_OPEN` |
| A + B does nothing on REKA:BIT | make sure both the controller and robot run the new programs; the claw state badge should change OPEN / CLOSED |
| Pressing A + B changes the speed | fixed in this version; flash the current controller program. A press that's part of A + B never changes the speed |

## SUMO:BIT auto-attack

| Problem | Fix |
|---|---|
| Robot only spins while A + B is held | no opponent sensor sees anything: check the sensors' wiring and LEDs |
| Robot charges the wrong way | the motor sides are swapped or reversed: redo the wheel test |

## SUMO:BIT edge guard

| Problem | Fix |
|---|---|
| Keeps backing off in the middle of the arena (EDGE! all the time) | it was switched on while sitting on white or on a table. Switch it on while it's on the **black** surface |
| Never reacts to the edge | check the edge sensors underneath aren't blocked or too high; check `EDGE_GUARD = true` |
| You want full manual control | set `EDGE_GUARD = false` |

## TINY:BIT ultrasonic obstacle stop and headlights

| Problem | Fix |
|---|---|
| Car brakes on its own well before 10 cm, or never brakes at all | check nothing is covering the sensor on the front of the car; lower or raise `SAFE_DISTANCE` in `robot_tinybit.ts` |
| Car won't drive forward at all | it's likely stuck seeing an obstacle (or a clap brake, see below): check the controller for **OBSTACLE!**, and check the sensor isn't blocked or aimed at something very close |
| Distance freezes on one number | flash the current `robot_tinybit.ts`: it waits for the sensor's ECHO line to clear before each ping and takes the middle of 3 pings, so a missed echo can't stick. Then touch the micro:bit's **gold logo** for the **sensor test**: the LEDs show the distance as a bar. If the bar follows your hand, the sensor is fine. If the bar is frozen too, switch the car fully off and on, and re-seat the micro:bit |
| Car doesn't brake, controller shows `--` for distance | `ULTRASONIC` is set to `false`, or the `Tinybit` extension wasn't added |
| A + B does nothing on TINY:BIT | make sure both the controller and robot run the current programs; the LIGHTS badge should change ON / OFF |
| Motors don't respond at all, but the robot shows LINK | the `Tinybit` extension (I2C) didn't load, or the micro:bit isn't seated fully in the car's socket |

## TINY:BIT claps and buzzer

| Problem | Fix |
|---|---|
| Claps don't register at all | lower `CLAP_THRESHOLD` in `robot_tinybit.ts`; check `CLAP_CONTROL = true`; make sure you're clapping close to and in front of the car, not behind it |
| Car reacts to normal talking, music, or background noise | raise `CLAP_THRESHOLD` |
| One clap sometimes counts as two (lights flicker, or it brakes when you only clapped once) | raise `CLAP_REFRACTORY_MS` a little so the clap's own echo isn't counted as a second clap |
| Car stays braked for longer than expected, or won't move after a double clap | it's normal for up to `CLAP_STOP_MS` (1.5 s by default); if it's stuck past that, check `failsafeActive` isn't also true (lost link) |
| No beeps at all from the car | that's the car's own buzzer, separate from the controller's sound - check `music`/the buzzer works at all with a simple test program, and that the micro:bit is seated properly |
| Don't want claps | set `CLAP_CONTROL = false` in `robot_tinybit.ts` |

## Hardware

| Problem | Fix |
|---|---|
| micro:bit resets when the motors start | weak or low battery; use a fresh pack. Avoid stalling the motors |
| Nothing happens at all | check the board's power switch, that the micro:bit is fully inserted, and the motor terminals |
