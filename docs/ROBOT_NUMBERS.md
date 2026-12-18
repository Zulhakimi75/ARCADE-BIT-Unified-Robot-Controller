# Robot types, numbers and radio groups

Every robot has a **type** and a **number**. On the controller you pick both, and the controller then uses that robot's radio group.

```
radio group = type × 10 + number
```

| Robot type | Type code | Numbers | Radio groups | Boot display |
|---|---|---|---|---|
| SUMO:BIT | 1 | 1–9 | 11–19 | `S1` … `S9` |
| REKA:BIT | 2 | 1–9 | 21–29 | `R1` … `R9` |
| MOTION:BIT | 3 | 1–9 | 31–39 | `M1` … `M9` |

Example: REKA:BIT number 2 is on radio group **22**, and its LEDs scroll `R2` at boot.

## Setting a robot's number

Change the line at the top of the robot's file, then flash it:

```ts
const ROBOT_NUMBER = 2
```

`ROBOT_TYPE` is already set in each file. Don't change it.

## Rules for running several robots

- Two robots **of the same type** must have **different numbers**. For example, two REKA:BITs can be `R1` and `R2`.
- Robots of **different types** can share a number. `S1`, `R1` and `M1` are on groups 11, 21 and 31, so they never clash.
- Give each controller a different robot. Two controllers on the same robot would both drive it.

## WRONG BOT

Each robot's reply includes its type code. If you pick **SUMO:BIT 3** but the robot answering on group 13 says it's a different type, the controller shows **WRONG BOT** instead of LINK:

![Wrong robot](images/master-9-wrong-robot.png)

With the group rule above this should only happen if someone edited `ROBOT_TYPE` or the group calculation in a robot file.

## Changing robot

The robot is chosen at start-up. To drive a different one, press the ARCADE:BIT's **reset** button and pick again.

## The old pair groups (42 / 43)

The original REKA:BIT pair programs in `src/legacy/` used radio groups 42 and 43, so they never clash with groups 11–39. They use the old message format, though, so a legacy robot can't be driven by the master controller.
