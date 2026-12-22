# How It Works

## Start-up menus (controller)

```
SELECT ROBOT  --A-->  ROBOT NUMBER  --A-->  DRIVE
 up/down type  <--B--  left/right 1-9        radio.setGroup(type x 10 + number)
```

| Select robot | Robot number |
|---|---|
| <img src="images/master-1-select-robot.png" alt="" width="230"> | <img src="images/master-2-robot-number.png" alt="" width="230"> |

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
| 15 | AUTO-ATTACK (SUMO:BIT, while A + B is held) | from the opponent sensors | |

Codes 9–14 are only sent in MOTION:BIT **STRAFE** mode. REKA:BIT, SUMO:BIT, and MOTION:BIT with `MECANUM = false` turn them into the nearest tank move (slide → spin, diagonal → curve). REKA:BIT and MOTION:BIT treat code 15 as STOP.

Each robot converts the percentage to a motor value: `s = speed% × 255 / 100`. `0.35` is `TURN_RATIO`, the speed of the inner side on curves.

**Claw (REKA:BIT):** `20000 + n` toggles the claw, where `n` is a number from 0 to 9 that goes up by one on every A + B press. The controller sends it twice in case one copy is lost. The robot ignores a copy whose `n` it has already seen, so one press never toggles twice.

**Headlights (TINY:BIT):** `30000 + n` toggles the front RGB headlights, the same way and for the same reason as the claw message above (n = 0-9, a repeat is ignored).

### Robot → controller (a reply to every message)

```
status = 1 000 000 000 + type × 100 000 000 + distance × 100 + flags
```

| Part | Values |
|---|---|
| `type` | 1 = SUMO:BIT, 2 = REKA:BIT, 3 = MOTION:BIT, 4 = TINY:BIT |
| `distance` | REKA:BIT / TINY:BIT ultrasonic, in cm; `255` = nothing in range; `999` = no sensor |
| `flags` | add up: `1` edge guard fired in the last 0.8 s · `2` claw open · `4` auto-attacking · `8` robot started less than 4 s ago · `16` TINY:BIT drive blocked (by an obstacle, or a double-clap brake) · `32` TINY:BIT headlights on |

Example: `1200002302` = REKA:BIT, 23 cm, claw open. `1400001016` = TINY:BIT, 10 cm, drive blocked (obstacle or clap brake).

Drive, claw and headlight messages are always under 1 000 000 000, and status messages are always above it. So each side simply ignores the other kind, including messages from other controllers on the same group. Every number fits in the radio's 32-bit integer (the largest, for TINY:BIT, is about 1.4 × 10⁹).

## LINK, NO LINK, WRONG BOT and signal bars

- If the last status from the **right robot type** arrived less than **1 s** ago, the screen shows a green **LINK**. That means about 10 replies in a row have to be lost before it changes.
- If a status came from a **different** type, it shows an orange **WRONG BOT**.
- Otherwise it shows a red **NO LINK**, with a falling two-note beep. A short high beep plays when the link comes back.
- The **signal bars** come from the strength of the last reply (`radio.receivedPacket(RadioPacketProperty.SignalStrength)`): 4 bars above −60 dBm, 3 above −70, 2 above −80, 1 above −90.

## RESET! (robot restarted)

For its first 4 s after power-on, each robot sets flag `8` in its replies. If the controller sees that flag **after it was already linked** to that robot, the robot must have restarted. The controller then shows a red **RESET!** for 3 s and beeps.

![Reset](images/master-11-robot-reset.png)

A reset while driving is nearly always a **power dip**: weak batteries, a stalled servo or motor, or a loose battery wire. Good signal bars plus RESET! means the problem is power, not the radio.

## Failsafe

If a robot hears **no message for 700 ms** (`FAILSAFE_MS`), it stops all motors and shows ✘. On SUMO:BIT and MOTION:BIT the RGB LEDs also turn red. This stops the robot if the controller is switched off, its battery dies, or it goes out of range.

## Speed buttons and A + B

A and B change the speed when you **let go** of them. A press that was part of an **A + B** combo never changes the speed. Each button remembers this for its own press, so it works whichever button you let go of first, or if you let go of both at once. The combo action (claw, strafe) starts the moment the second button goes down, so even a quick tap works, and it only runs once per press.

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

## SUMO:BIT auto-attack

While you **hold A + B**, the controller sends drive code 15. Every 20 ms the robot reads its five opponent sensors and picks a move:

| Opponent seen by | Move |
|---|---|
| front centre, or both front-left and front-right | charge straight at full power (`ATTACK_CHARGE`) |
| front-left only | veer left |
| front-right only | veer right |
| left side | spin left |
| right side | spin right |
| nothing | slow spin to search (`ATTACK_SEARCH`) |

The edge guard still works during the attack. The robot's RGB LEDs turn purple and the controller shows **ATTACK!**. Let go of A + B to drive by hand again.

![Attack](images/master-10-sumobit-attack.png)

## REKA:BIT claw and auto-grab

- **A + B** toggles the claw: closed → open → closed. At power-on it starts closed.
- The ultrasonic sensor is read every 100 ms, and the distance is shown on the controller.
- While the claw is **open**, and has been open for at least 0.8 s, it **closes by itself** as soon as something is within 8 cm (`PICK_DISTANCE`).

![Claw](images/master-5-rekabit-claw-open.png)

## TINY:BIT obstacle stop, claps and headlights

- The ultrasonic sensor (fixed to `TRIG = P16`, `ECHO = P15` by the board) is read about every 0.1 s, in its own loop, and the distance is shown on the controller. Each reading is **3 pings**, using the same pulse timing as Yahboom's `Ultrasonic_CarV2` block, and the robot keeps the **middle** one. Before each ping, it waits for the ECHO line to go low. A missed echo can leave ECHO high, and pinging then would give a wrong number that repeats. If ECHO stays high for 30 ms, that ping counts as "nothing in range".
- **Sensor test:** touching the micro:bit's gold logo shows the distance on the LEDs as a bar (full bar = 1 m or more), so you can check the sensor without the controller.
- While the commanded drive is **FORWARD** or a forward curve, and the distance is at or below `SAFE_DISTANCE` (10 cm), the robot brakes itself and ignores that forward command - **BACK** and the spin/curve moves still work, so you can always back away or turn out of it.
- The controller shows **OBSTACLE!** under the D-pad while this is active.
- **A + B** toggles the car's front RGB headlights white / off. The controller shows **LIGHTS ON/OFF**.
- TINY:BIT's motors are driven over I2C to the car's onboard motor chip, not direct GPIO, so there's no `SWAP_SIDES`/`INVERT_…` setting: if a side runs backwards, swap that motor's two wires at the terminal instead.

<img src="images/master-12-tinybit-forward.png" alt="TINY:BIT forward" width="230"> <img src="images/master-13-tinybit-obstacle.png" alt="TINY:BIT obstacle" width="230">

### Claps (the car's built-in mic, P1)

This runs on the robot itself, alongside the normal radio driving - it doesn't need or go through the controller at all.

- The mic is read continuously; a reading at or above `CLAP_THRESHOLD` (default 600 of 0-1023), at least `CLAP_REFRACTORY_MS` (150 ms) after the last one counted, is one clap.
- `CLAP_GAP_MS` (500 ms) after the last clap with no new one, the car acts on how many it counted:
  - **1 clap** → toggle the headlights, the same as A + B.
  - **2 or more claps** → a `CLAP_STOP_MS` (1.5 s) brake: the car ignores every drive command, in **any** direction, until it passes, then picks back up whatever the controller is currently commanding.
- A double-clap brake sets the same **drive-blocked** flag (`16`) as the ultrasonic obstacle stop, so the controller shows **OBSTACLE!** for this too - from the controller's side, both are "the car isn't doing what I'm asking right now."
- The mic measures **loudness**, not words - it's a clap/loud-sound detector, not speech recognition. `CLAP_THRESHOLD` will almost certainly need tuning for your room (background noise, how hard you clap): raise it if it triggers on its own, lower it if claps aren't registering. No mic fitted, or don't want this? Set `CLAP_CONTROL = false`.

### Buzzer feedback

The car's own buzzer (the usual micro:bit speaker pin) gives a short beep to confirm things happening at the robot itself, separately from any beeps the controller makes:

| Event | Tone |
|---|---|
| Headlights turned on | higher beep |
| Headlights turned off | lower beep |
| Double-clap brake engages | two low beeps |
| Drive blocked (obstacle or clap brake) starts | one low tone |
| Drive blocked ends, car resumes | one higher tone |

## MOTION:BIT mecanum mixing

With `x` = slide right (+), `y` = forward (+) and `r` = turn clockwise (+):

```
FL = y + x + r      FR = y − x − r
RL = y − x + r      RR = y + x − r
```

The four values are scaled so the largest is 1, then multiplied by the speed. **A + B** on a MOTION:BIT switches between TANK (◀ / ▶ spin) and STRAFE (◀ / ▶ slide), with a short beep: high for STRAFE, low for TANK. It doesn't change the speed.

## Controller drive screen (160 × 120)

```
+---------------------------------------+
| REKA:BIT R2           .:|| [ LINK ]   |
+---------------------------------------+
|        [^]           SPEED            |
|     [<][#][>]        ##########       |
|        [v]           100%             |
|                      DISTANCE         |
|                      23cm             |
|                      CLAW             |
| FORWARD              [ OPEN ]         |
+---------------------------------------+
| A:+10 B:-10 A+B:claw                  |
+---------------------------------------+
```

Pressed directions light up yellow, and the centre square turns red when stopped (orange while auto-attacking). Under the speed, the screen depends on the robot: distance and claw **OPEN / CLOSED** on REKA:BIT, **TANK / STRAFE** on MOTION:BIT, **MANUAL / ATTACK** on SUMO:BIT, and distance and **LIGHTS ON / OFF** on TINY:BIT. Warnings (**RESET!**, **EDGE!**, **ATTACK!**, **OBSTACLE!**) appear under the D-pad, in place of the move name.

Arcade's fonts are 6 px per character, so a line of text can hold at most 26 characters within the 160 px width.
