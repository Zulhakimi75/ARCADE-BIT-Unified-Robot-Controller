# Images

## Master controller (`src/controller/controller_master_arcadebit.ts`)

| File | Shows |
|---|---|
| `master-1-select-robot.png` | start-up menu, SUMO:BIT selected |
| `master-2-robot-number.png` | robot number screen, REKA:BIT number 2 |
| `master-3-sumobit-forward.png` | SUMO:BIT S1 linked, ▲ held, 70%, battery 75% (7.8 V) |
| `master-4-sumobit-edge.png` | SUMO:BIT S1 at 100%, edge guard fired (**EDGE!**) |
| `master-5-rekabit-curve.png` | REKA:BIT R2 linked, ▲+◀ curve, 60%, battery 50% (yellow) |
| `master-6-motionbit-strafe.png` | MOTION:BIT M1 in **STRAFE**, ◀ = slide left, 80%, battery **N/A** (no divider) |
| `master-7-motionbit-tank-low-batt.png` | MOTION:BIT M1 in **TANK**, spin right, 50%, battery 17% (red) |
| `master-8-no-link-stopped.png` | REKA:BIT R1, red **NO LINK**, speed 0% (**STOPPED**) |
| `master-9-wrong-robot.png` | SUMO:BIT S3 picked but another robot type answered: **WRONG BOT** |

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
