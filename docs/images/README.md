# Images

## Master controller (`controller_master_arcadebit.ts`)

| File | Shows |
|---|---|
| `master-1-select-robot.png` | start-up menu, SUMO:BIT selected (4 robot types) |
| `master-2-robot-number.png` | robot number screen, REKA:BIT number 2 |
| `master-3-sumobit-forward.png` | SUMO:BIT S1 linked (4 signal bars), ▲ held, 70% |
| `master-4-sumobit-edge.png` | SUMO:BIT S1 at 100%, edge guard fired (**EDGE!**) |
| `master-5-rekabit-claw-open.png` | REKA:BIT R2, ▲ held, 100%, object at 23 cm, claw **OPEN** |
| `master-6-motionbit-strafe.png` | MOTION:BIT M1 in **STRAFE**, ◀ = slide left, 80% |
| `master-8-no-link-stopped.png` | REKA:BIT R1, red **NO LINK**, speed 0% (**STOPPED**) |
| `master-9-wrong-robot.png` | SUMO:BIT S3 picked but another robot type answered: **WRONG BOT** |
| `master-10-sumobit-attack.png` | SUMO:BIT S1 with A + B held: **ATTACK!** |
| `master-11-robot-reset.png` | REKA:BIT R1 restarted while driving (power dip): **RESET!**, weak signal (1 bar) |
| `master-12-tinybit-forward.png` | TINY:BIT T1, ▲ held, 70%, object far away (48 cm), headlights **ON** |
| `master-13-tinybit-obstacle.png` | TINY:BIT T1, ▲ held, object at 6 cm: forward motion cut, **OBSTACLE!** |

These are made by `tools/render_master_ui.py`, which redraws exactly what the controller's drawing code draws:

```
python3 tools/render_master_ui.py docs/images
```

They use the 160×120 screen and the MakeCode Arcade default palette, shown 4× larger (640×480). A monospace font stands in for Arcade's 6-px pixel font, so the lettering on the real ARCADE:BIT looks blockier. If you change the drawing code in the controller, update the script to match and run it again.

## Legacy pair controllers (`src/legacy/`)

| File | Shows |
|---|---|
| `controller1-ui-no-link.png` | Controller 1 with no robot answering: red **NO LINK**, stopped |
| `controller1-ui-forward.png` | Controller 1 linked, ▲ held, FORWARD at 59% (speed 150) |
| `controller1-ui-spin-right.png` | Controller 1 linked, ▶ held, SPIN RIGHT at 78% (speed 200) |
| `controller2-ui-fwd-left.png` | Controller 2 (**ROBOT 2 DRIVE** header) linked, ▲+◀ held, FWD-LEFT at 100% (speed 255) |
