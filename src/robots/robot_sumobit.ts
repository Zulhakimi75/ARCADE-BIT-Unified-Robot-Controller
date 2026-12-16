// =====================================================================
//  SUMO:BIT ROBOT  (micro:bit V2 + Cytron SUMO:BIT)  - for MASTER CONTROLLER
//  Editor : https://makecode.microbit.org -> New Project -> JavaScript tab
//  Needs  : Extensions -> search "sumobit" -> add it
//
//  ROBOT_NUMBER: give every SUMO:BIT its own number (1-9).
//    The robot shows "S<number>" at boot. Pick the same number on the
//    controller. Radio group = 10 + ROBOT_NUMBER.
//
//  START-UP: put the robot on the BLACK part of the arena before power-on.
//            It reads the floor once to set the white-edge threshold.
//
//  WHEEL TEST (wheels off the ground):  A = left side   B = right side
// =====================================================================

const ROBOT_NUMBER = 1
const ROBOT_TYPE = 1               // 1 = SUMO:BIT (don't change)

const FAILSAFE_MS = 500
const TURN_RATIO = 0.35
const ACCEL = 9                    // SUMO:BIT acceleration factor 1-9
const INVERT_LEFT = false
const INVERT_RIGHT = true          // right side was spinning backward
const TEST_SPEED = 150

const EDGE_GUARD = true
const EDGE_BACK_SPEED = 200
const EDGE_BACK_MS = 300
const EDGE_FLAG_MS = 800           // how long "edge" is reported to the controller

const STATUS_BASE = 1000000

// Drive codes (must match controller)
const STOP = 0, FWD = 1, BACK = 2, LEFT = 3, RIGHT = 4
const FWD_L = 5, FWD_R = 6, BACK_L = 7, BACK_R = 8
const SLIDE_L = 9, SLIDE_R = 10
const DIAG_FL = 11, DIAG_FR = 12, DIAG_BL = 13, DIAG_BR = 14

radio.setGroup(ROBOT_TYPE * 10 + ROBOT_NUMBER)

let lastPacket = -100000
let lastBatt = -100000
let voltsCode = 0
let curDrive = -1
let curSpeed = -1
let failsafeActive = true
let backoffUntil = 0
let edgeUntil = 0

// ---------- motors ----------
function tank(left: number, right: number) {
    let l = Math.round(Math.constrain(left, -255, 255))
    let r = Math.round(Math.constrain(right, -255, 255))
    if (INVERT_LEFT) l = -l
    if (INVERT_RIGHT) r = -r
    if (l == 0 && r == 0) sumobit.stopMotor(SumobitMotorChannel.Both)
    else sumobit.setMotorsSpeed(l, r, ACCEL)
}

function leds(color: number) {
    sumobit.setAllRgbPixelsColor(color)
}

function apply(drive: number, pct: number) {
    const s = Math.round(pct * 255 / 100)
    const k = s * TURN_RATIO
    // two-wheel robot: strafe codes act like spin / curve
    if (drive == SLIDE_L) drive = LEFT
    else if (drive == SLIDE_R) drive = RIGHT
    else if (drive == DIAG_FL) drive = FWD_L
    else if (drive == DIAG_FR) drive = FWD_R
    else if (drive == DIAG_BL) drive = BACK_L
    else if (drive == DIAG_BR) drive = BACK_R

    if (s == 0 || drive == STOP) { tank(0, 0); basic.showIcon(IconNames.SmallSquare, 0); return }
    if (drive == FWD) { tank(s, s); images.arrowImage(ArrowNames.North).showImage(0, 0) }
    else if (drive == BACK) { tank(-s, -s); images.arrowImage(ArrowNames.South).showImage(0, 0) }
    else if (drive == LEFT) { tank(-s, s); images.arrowImage(ArrowNames.West).showImage(0, 0) }
    else if (drive == RIGHT) { tank(s, -s); images.arrowImage(ArrowNames.East).showImage(0, 0) }
    else if (drive == FWD_L) { tank(k, s); images.arrowImage(ArrowNames.NorthWest).showImage(0, 0) }
    else if (drive == FWD_R) { tank(s, k); images.arrowImage(ArrowNames.NorthEast).showImage(0, 0) }
    else if (drive == BACK_L) { tank(-k, -s); images.arrowImage(ArrowNames.SouthWest).showImage(0, 0) }
    else if (drive == BACK_R) { tank(-s, -k); images.arrowImage(ArrowNames.SouthEast).showImage(0, 0) }
}

function isForward(drive: number): boolean {
    return drive == FWD || drive == FWD_L || drive == FWD_R || drive == LEFT || drive == RIGHT ||
        drive == SLIDE_L || drive == SLIDE_R || drive == DIAG_FL || drive == DIAG_FR
}

// ---------- radio ----------
radio.onReceivedNumber(function (n) {
    if (n >= STATUS_BASE) return
    const drive = Math.idiv(n, 1000)
    const pct = n % 1000
    if (drive < 0 || drive > 14 || pct > 100) return

    lastPacket = input.runningTime()
    if (failsafeActive) leds(SumobitRgbColors.Green)
    failsafeActive = false

    const edge = input.runningTime() < edgeUntil ? 1 : 0
    radio.sendNumber(STATUS_BASE + ROBOT_TYPE * 100000 + edge * 10000 + voltsCode)

    if (input.runningTime() < backoffUntil) return
    if (drive != curDrive || pct != curSpeed) {
        curDrive = drive
        curSpeed = pct
        apply(drive, pct)
    }
})

// ---------- failsafe + edge guard + battery ----------
basic.forever(function () {
    const now = input.runningTime()

    if (!failsafeActive && now - lastPacket > FAILSAFE_MS) {
        failsafeActive = true
        curDrive = -1
        curSpeed = -1
        tank(0, 0)
        leds(SumobitRgbColors.Red)
        basic.showIcon(IconNames.No, 0)
    }

    if (EDGE_GUARD && !failsafeActive && now >= backoffUntil && curSpeed > 0 && isForward(curDrive)) {
        const edgeL = sumobit.compareEdgeCalibrated(SumobitEdgeSelection.Left)
        const edgeR = sumobit.compareEdgeCalibrated(SumobitEdgeSelection.Right)
        if (edgeL || edgeR) {
            backoffUntil = now + EDGE_BACK_MS
            edgeUntil = now + EDGE_FLAG_MS
            if (edgeL && !edgeR) tank(-EDGE_BACK_SPEED * 0.5, -EDGE_BACK_SPEED)
            else if (edgeR && !edgeL) tank(-EDGE_BACK_SPEED, -EDGE_BACK_SPEED * 0.5)
            else tank(-EDGE_BACK_SPEED, -EDGE_BACK_SPEED)
            leds(SumobitRgbColors.Yellow)
            basic.pause(EDGE_BACK_MS)
            tank(0, 0)
            leds(SumobitRgbColors.Green)
            curDrive = -1
            curSpeed = -1
        }
    }

    if (now - lastBatt > 1000) {
        lastBatt = now
        voltsCode = Math.constrain(Math.round(sumobit.readBatteryValue() * 100), 0, 9998)
    }
    basic.pause(20)
})

// ---------- wheel test ----------
input.onButtonPressed(Button.A, function () {
    basic.showString("L", 0)
    tank(TEST_SPEED, 0)
    basic.pause(1000)
    tank(0, 0)
    curDrive = -1
    basic.showIcon(IconNames.No, 0)
})
input.onButtonPressed(Button.B, function () {
    basic.showString("R", 0)
    tank(0, TEST_SPEED)
    basic.pause(1000)
    tank(0, 0)
    curDrive = -1
    basic.showIcon(IconNames.No, 0)
})

// ---------- start-up ----------
tank(0, 0)
sumobit.setRgbBrightness(60)
leds(SumobitRgbColors.Blue)
sumobit.calibrateEdgeThreshold(5)        // robot must be on the black surface now
basic.showString("S" + ROBOT_NUMBER)     // shows its number, e.g. S1
leds(SumobitRgbColors.Red)
basic.showIcon(IconNames.No, 0)
