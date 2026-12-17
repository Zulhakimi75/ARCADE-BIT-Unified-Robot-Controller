# How It Works

## Start-up menus (controller)

```
SELECT ROBOT  --A-->  ROBOT NUMBER  --A-->  DRIVE
 up/down type  <--B--  left/right 1-9        radio.setGroup(type x 10 + number)
```

| Select robot | Robot number |
|---|---|
| ![](images/master-1-select-robot.png) | ![](images/master-2-robot-number.png) |

The controller only starts sending radio messages once you reach the drive screen.

## Radio messages

### Controller → robot (every 100 ms)

```
message = drive × 1000 + speed%
```

`speed%` is 0–100 in steps of 10. Example: `1070` = forward at 70%, and `3040` = spin left at 40%.

| `drive` | Meaning | Left side | Right side |
|---|---|---|---|
| 0 | STOP | 0 | 0 |
| 1 | FORWARD | +s | +s |
| 2 | REVERSE | −s | −s |
| 3 | SPIN LEFT | −s | +s |
| 4 | SPIN RIGHT | +s | −s |
| 5 | FWD-LEFT | +s × 0.35 | +s |
| 6 | FWD-RIGHT | +s | +s × 0.35 |
| 7 | REV-LEFT | −s × 0.35 | −s |
| 8 | REV-RIGHT | −s | −s × 0.35 |
| 9 / 10 | SLIDE LEFT / RIGHT | mecanum (see below) | |
| 11–14 | DIAG F-L / F-R / B-L / B-R | mecanum (see below) | |

Codes 9–14 are only sent in MOTION:BIT **STRAFE** mode. REKA:BIT, SUMO:BIT, and MOTION:BIT with `MECANUM = false` turn them into the nearest tank move (slide → spin, diagonal → curve).

Each robot converts the percentage to a motor value: `s = speed% × 255 / 100`. `0.35` is `TURN_RATIO`, the speed of the inner side on curves.

### Robot → controller (a reply to every message)

```
status = 1 000 000 + type × 100 000 + edge × 10 000 + volts × 100
```

| Part | Values |
|---|---|
| `type` | 1 = SUMO:BIT, 2 = REKA:BIT, 3 = MOTION:BIT |
| `edge` | 1 if the SUMO:BIT edge guard fired in the last 0.8 s, otherwise 0 |
| `volts × 100` | battery voltage, for example `782` = 7.82 V; `9999` = no reading (MOTION:BIT without divider) |

Example: `1200782` = REKA:BIT, no edge, 7.82 V.

Status numbers are always 1 000 000 or more, and drive messages are always under 15 000. So each side simply ignores the other kind, including messages from other controllers on the same group.

## LINK, NO LINK and WRONG BOT

- If the last status from the **right robot type** arrived less than **600 ms** ago, the screen shows a green **LINK**.
- If a status came from a **different** type, it shows an orange **WRONG BOT**.
- Otherwise it shows a red **NO LINK**.

## Battery percentage

```
percent = (volts − BATT_EMPTY) × 100 / (BATT_FULL − BATT_EMPTY)     (kept within 0–100)
```

The bar is green above 50%, yellow from 20 to 50%, and red below 20%. Robots read their battery once a second.

## Failsafe

If a robot hears **no drive message for 500 ms** (`FAILSAFE_MS`), it stops all motors and shows ✘. On SUMO:BIT and MOTION:BIT the RGB LEDs also turn red. This stops the robot if the controller is switched off, its battery dies, or it goes out of range.

## Only update the motors when something changes

The controller repeats the same command 10 times a second. A robot only calls its motor driver when the drive code or the speed **changes**.

## SUMO:BIT edge guard

While the robot is driving forward, spinning or curving forward, it checks both edge sensors every 20 ms. If one sees the white ring:
1. it reverses for 0.3 s, twisting away from the side that saw the edge,
2. it ignores drive commands while it backs off, and the RGB LEDs turn yellow,
3. its status reply sets `edge = 1` for 0.8 s, so the controller flashes **EDGE!**,
4. then it carries on with whatever the driver is pressing.

![Edge](images/master-4-sumobit-edge.png)

The edge guard doesn't run while reversing, because the edge sensors are at the front. Set `EDGE_GUARD = false` to turn it off.

## MOTION:BIT mecanum mixing

With `x` = slide right (+), `y` = forward (+) and `r` = turn clockwise (+):

```
FL = y + x + r      FR = y − x − r
RL = y − x + r      RR = y + x − r
```

The four values are scaled so the largest is 1, then multiplied by the speed. **A + B** on the controller switches between TANK (◀ / ▶ spin) and STRAFE (◀ / ▶ slide), with a short beep: high for STRAFE, low for TANK. Pressing A and B together also changes the speed by +10% and −10%, which cancel out.

## Controller drive screen (160 × 120)

```
+---------------------------------------+
| SUMO:BIT S1                 [ LINK ]  |
+---------------------------------------+
|        [^]           SPEED            |
|     [<][#][>]        #######...       |
|        [v]           70%              |
|                      BATTERY          |
|                      [######..]|      |
| FORWARD              75% 7.8V         |
+---------------------------------------+
| A:+10%  B:-10%                        |
+---------------------------------------+
```

Pressed directions light up yellow, and the centre square turns red when stopped. MOTION:BIT adds a **TANK / STRAFE** badge in the bottom-right corner.

Arcade's fonts are 6 px per character, so a line of text can hold at most 26 characters within the 160 px width.
