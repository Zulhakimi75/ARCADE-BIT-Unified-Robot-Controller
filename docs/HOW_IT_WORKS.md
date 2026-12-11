# How It Works

## Radio message format

Every **100 ms** the controller sends one number:

```
message = drive × 1000 + speed
```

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

`speed` (s) is 50–255. Example: `1150` = forward at speed 150, and `3200` = spin left at speed 200.
`0.35` is `TURN_RATIO`, the speed of the inner side on curves.

## Acknowledgement and the LINK indicator

- Each time the robot receives a valid command, it replies with the number **9999** (`ACK`).
- The controller records when it last heard 9999. If that was less than **600 ms** ago (`LINK_TIMEOUT_MS`), the screen shows a green **LINK**; otherwise it shows a red **NO LINK**.

## Failsafe

- If the robot hears **no command for 500 ms** (`FAILSAFE_MS`), it stops both motors and shows ✘.
- This stops the robot if the controller is switched off, its battery dies, or it goes out of range.

## Only update the motors when something changes

The controller repeats the same command 10 times a second. The robot only calls the REKA:BIT driver when the drive code or the speed **changes**, which keeps the motor driver from being flooded with identical commands.

## Motor helper functions

```ts
setMotor(channel, s)   // s from −255 to +255; 0 = brake
tank(left, right)      // applies INVERT_* (and SWAP_SIDES on robot 2), then calls setMotor
apply(drive, s)        // turns a drive code into tank(left, right) and shows an LED arrow
```

## Controller screen layout (160 × 120)

```
┌───────────────────────────────────────┐
│ REKA:BIT DRIVE              [ LINK ]  │
├───────────────────────────────────────┤
│          [^]          MODE            │
│       [<][■][>]       FORWARD         │
│          [v]          SPEED           │
│                       [██████░░░]     │
│                       59%             │
├───────────────────────────────────────┤
│ D-PAD drive   A speed+   B speed-     │
└───────────────────────────────────────┘
```

The pressed directions light up yellow, and the centre square turns red when stopped.
