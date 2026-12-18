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
| TINY:BIT | 4 | 1–9 | 41–49 | `T1` … `T9` |

Example: REKA:BIT number 2 is on radio group **22**, and its LEDs scroll `R2` at boot.

## Setting a robot's number

Change the line at the top of the robot's file, then flash it:

```ts
const ROBOT_NUMBER = 2
```

`ROBOT_TYPE` is already set in each file. Don't change it.

## Rules for running several robots

- Two robots **of the same type** must have **different numbers**. For example, two REKA:BITs can be `R1` and `R2`.
- Robots of **different types** can share a number. `S1`, `R1`, `M1` and `T1` are on groups 11, 21, 31 and 41, so they never clash.
- Give each controller a different robot. Two controllers on the same robot would both drive it.
- **Exception:** TINY:BIT 2 and TINY:BIT 3 (groups 42 and 43) clash with the old REKA:BIT pair programs' fixed groups - see below. Don't run a legacy pair robot in the same area as a TINY:BIT numbered 2 or 3.

## WRONG BOT

Each robot's reply includes its type code. If you pick **SUMO:BIT 3** but the robot answering on group 13 says it's a different type, the controller shows **WRONG BOT** instead of LINK:

![Wrong robot](images/master-9-wrong-robot.png)

With the group rule above this should only happen if someone edited `ROBOT_TYPE` or the group calculation in a robot file.

## Changing robot

The robot is chosen at start-up. To drive a different one, press the ARCADE:BIT's **reset** button and pick again.

## The old pair groups (42 / 43)

The original REKA:BIT pair programs in `src/legacy/` used radio groups 42 and 43, chosen so they never clash with groups 11–39. They use the old message format, though, so a legacy robot can't be driven by the master controller. Adding TINY:BIT (groups 41–49) reopened that gap: TINY:BIT 2 and TINY:BIT 3 now share groups 42 and 43 with the legacy pairs. A legacy robot ignores the master controller's messages and vice versa, so nothing crashes, but a TINY:BIT numbered 2 or 3 and a powered-on legacy pair would each see the other's traffic as noise and could misbehave. Keep them apart, or give the TINY:BIT a different number (1 or 4–9).
