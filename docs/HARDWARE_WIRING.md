# Hardware & Wiring

## Parts

| Qty | Part | Used for |
|---|---|---|
| 1 per robot + 1 per controller | BBC micro:bit **V2** | one in each robot and each controller |
| 1 per controller | Cytron **ARCADE:BIT** | handheld controller with colour screen and buttons |
| 1 per robot | Cytron **REKA:BIT**, **SUMO:BIT**, **MOTION:BIT** or **TINY:BIT** | robot motor driver (TINY:BIT is a complete pre-wired car) |
| 2 or 4 per robot | DC gear motors + wheels | see each board below |
| 1 per robot | battery pack | REKA:BIT / MOTION:BIT: 4 × AA or 1 × 18650 (3.6–6 V input) · SUMO:BIT: 2S–6S LiPo (7–25 V input) · TINY:BIT: its own built-in Li-ion pack |
| REKA:BIT claw | 1 × RC servo + claw | servo on **S4** |
| REKA:BIT, optional | HC-SR04-style ultrasonic sensor | distance on the controller + auto-grab |
| TINY:BIT | built-in ultrasonic sensor | fixed `TRIG = P16`, `ECHO = P15`; distance on the controller + obstacle stop |
| TINY:BIT | built-in mic + buzzer | mic on `P1` for clap commands; buzzer on the usual speaker pin for feedback beeps |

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

**Power:** the REKA:BIT takes 3.6–6 V, normally from its 4 × AA holder. Above 7 V it cuts power to the motors and servos.

### REKA:BIT claw and ultrasonic sensor

| Part | Connect to | Setting in `robot_rekabit.ts` |
|---|---|---|
| claw servo | servo port **S4** | `CLAW_SERVO`, `CLAW_OPEN = 45`, `CLAW_CLOSED = 135` |
| ultrasonic TRIG | **P12** | `TRIG_PIN` |
| ultrasonic ECHO | **P2** | `ECHO_PIN` |

- Only the claw servo is moved. Other servos on S1–S3 are left where they are.
- Find your claw's real open and closed angles with the claw empty, and keep both settings inside that range. A servo pushed past its stop **stalls**, draws a lot of current, and the voltage dip can drop the radio link or reset the micro:bit. The controller then shows **RESET!**.
- Auto-grab: while the claw is open, it closes by itself when something is within `PICK_DISTANCE` (8 cm). Set `AUTO_GRAB = false` to only grab by hand.
- No ultrasonic sensor? Set `ULTRASONIC = false`. The controller then shows `--` for the distance.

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

## TINY:BIT: 2 motors, driven over I2C

TINY:BIT is a complete, pre-wired robot car - there's nothing to wire up. Its two DC motors, ultrasonic sensor (`TRIG = P16`, `ECHO = P15`), tracking sensors (`P13`/`P14`), mic (`P1`) and RGB headlights (`P12`) are all built in; the micro:bit just plugs into the car's socket.

The motors themselves aren't driven directly from micro:bit pins. The micro:bit talks over **I2C** to a small motor-driver chip built into the car, using `Tinybit.car_sport(left, right)` (signed speed, -255 to 255, per side). That's why there's no `SWAP_SIDES` or `INVERT_…` setting in `robot_tinybit.ts`: if a side runs backward, swap that motor's two wires at its terminal instead of changing a setting.

- `SAFE_DISTANCE` (10 cm, in `robot_tinybit.ts`) sets how close something has to be before forward motion is cut. Set `ULTRASONIC = false` to turn this off entirely.
- The obstacle stop only blocks **forward** drive codes; reversing and spinning always work, so you can still back out.
- The mic (`P1`) just measures loudness, not speech - a clap or a sharp sound crosses `CLAP_THRESHOLD`, the same way it would for any clap-switch project. One clap toggles the headlights; two or more trigger a short brake in every direction. This runs on the robot itself and works alongside the controller, not instead of it. `CLAP_THRESHOLD` will need tuning per room; set `CLAP_CONTROL = false` to turn claps off entirely.
- The buzzer (the usual micro:bit speaker pin) beeps to confirm headlight changes, claps, and the car being blocked/released.

## The wheel test (do this first, every time you rewire)

Lift the robot so the wheels are off the ground.

| Robot | A | B |
|---|---|---|
| REKA:BIT / SUMO:BIT / TINY:BIT | left side forward 1 s (`L`) | right side forward 1 s (`R`) |
| MOTION:BIT | each wheel in turn: `1` FL, `2` FR, `3` RL, `4` RR | all wheels forward 1 s (`F`) |

| What you see | Fix |
|---|---|
| a side / wheel spins **backward** | set its `INVERT_…` flag (`INV_…` on MOTION:BIT) to `true` - on TINY:BIT, swap that motor's two wires at the terminal instead, there's no `INVERT_…` setting |
| REKA:BIT: A spins the **right** wheels | `SWAP_SIDES = true` |
| MOTION:BIT: the wrong wheel spins for a number | fix the `FL` / `FR` / `RL` / `RR` port lines |
| REKA:BIT: front and rear on the **same side** spin opposite | swap the two wires of **one** motor on that side |
| REKA:BIT: A spins the **two front** wheels | motors are paired front/back; **rewire by side** |

**Symptom we met:** ▲ made the robot spin right, ▶ drove it forward, ▼ spun it left, and ◀ drove it backward. That means the **right side runs backward**. The fix is `INVERT_RIGHT = true` (SUMO:BIT), or `INV_FR = true` and `INV_RR = true` (MOTION:BIT).
