# Pair 1 vs Pair 2: What's Different?

Short answer: the pairs differ in their **radio group** and in **robot 2's motor settings**. Everything else is the same.

## 1. Radio group, not frequency

A common misunderstanding is that the two pairs use different *frequencies*. They don't.

- Both pairs transmit on the **same radio frequency**.
- The **radio group** (`RADIO_GROUP`) is a **label inside each message**:
  - Pair 1: `RADIO_GROUP = 42` (controller 1 and robot 1)
  - Pair 2: `RADIO_GROUP = 43` (controller 2 and robot 2)
- Each robot **ignores messages that don't carry its own group number**.

The effect is the same as having separate frequencies: **controller 1 can't move robot 2, and controller 2 can't move robot 1**, even with both switched on in the same arena.

> Keep the controller and the robot of a pair on the **same** group number. If you add a third pair, give it another unused number, such as 44.

## 2. Robot 2's motor settings

Robot 2's wiring came out different from robot 1's, which the wheel test showed. So `robot2_rekabit.ts` adds one setting and changes another:

| Setting | Robot 1 | Robot 2 | Why |
|---|---|---|---|
| `SWAP_SIDES` | *(not in code)* | `true` | on robot 2, **M1 drives the right side** and M2 drives the left |
| `INVERT_LEFT` | `false` | `true` | robot 2's **left side was wired reversed** |
| `INVERT_RIGHT` | `false` | `false` | same on both |

In code, robot 2's `tank()` function applies these before sending speeds to M1 and M2:

```ts
function tank(left: number, right: number) {
    const l = INVERT_LEFT ? -left : left
    const r = INVERT_RIGHT ? -right : right
    if (SWAP_SIDES) {
        setMotor(MotorChannel.M1, r)   // M1 = right side on robot 2
        setMotor(MotorChannel.M2, l)
    } else {
        setMotor(MotorChannel.M1, l)
        setMotor(MotorChannel.M2, r)
    }
}
```

These are software fixes for the wiring. If you ever rewire robot 2 so that M1 is the left side and nothing is reversed, set `SWAP_SIDES = false` and `INVERT_LEFT = false`.

## 3. Cosmetic differences

| | Pair 1 | Pair 2 |
|---|---|---|
| Controller screen header | `REKA:BIT DRIVE` | `ROBOT 2 DRIVE` |
| Robot start-up LEDs | ✘ (waiting for controller) | shows **2**, then ✘ |

| Controller 1 | Controller 2 |
|---|---|
| ![Controller 1](../images/controller1-ui-forward.png) | ![Controller 2](../images/controller2-ui-fwd-left.png) |

## 4. Everything else is identical

- Controls: D-pad drive, curves, A/B speed
- Speed settings: 50–255, steps of 25, default 150
- The **LINK** indicator (robot replies `9999`)
- The 0.5 s **failsafe** stop
- The wheel test on the robot's A/B buttons
- The radio message format (`drive × 1000 + speed`)

## Full diff summary

```
controller1 → controller2
  RADIO_GROUP 42 → 43
  header "REKA:BIT DRIVE" → "ROBOT 2 DRIVE"

robot1 → robot2
  RADIO_GROUP 42 → 43
  + SWAP_SIDES = true
  INVERT_LEFT false → true
  tank() honours SWAP_SIDES
  start-up shows "2"
```
