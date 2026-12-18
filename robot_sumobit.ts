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
//  AUTO-ATTACK: hold A + B on the controller. The robot uses its 5
//    opponent sensors (left, front-left, front, front-right, right) to
//    turn towards the opponent and charge. Nothing seen = slow search spin.
//    Let go of A + B to drive by hand again. The edge guard still works.
//
//  WHEEL TEST (wheels off the ground):  A = left side   B = right side
// =====================================================================

const ROBOT_NUMBER = 1
const ROBOT_TYPE = 1               // 1 = SUMO:BIT (don't change)

const FAILSAFE_MS = 700
const TURN_RATIO = 0.35
const ACCEL = 9                    // SUMO:BIT acceleration factor 1-9
const INVERT_LEFT = false
const INVERT_RIGHT = true          // right side was spinning backward
const TEST_SPEED = 150

const EDGE_GUARD = true
const EDGE_BACK_SPEED = 200
const EDGE_BACK_MS = 300
const EDGE_FLAG_MS = 800           // how long "edge" is reported to the controller

// ---- auto-attack (motor values 0-255) ----
const ATTACK_CHARGE = 255          // opponent straight ahead
const ATTACK_TURN = 180            // opponent to the side
const ATTACK_SEARCH = 90           // nothing seen: slow spin to look for it

// ---- radio codes (must match controller) ----
const STATUS_BASE = 1000000000
const NA = 999
const F_EDGE = 1, F_CLAW_OPEN = 2, F_ATTACK = 4, F_BOOT = 8
const BOOT_FLAG_MS = 4000

// Drive codes (must match controller)
const STOP = 0, FWD = 1, BACK = 2, LEFT = 3, RIGHT = 4
const FWD_L = 5, FWD_R = 6, BACK_L = 7, BACK_R = 8
const SLIDE_L = 9, SLIDE_R = 10
const DIAG_FL = 11, DIAG_FR = 12, DIAG_BL = 13, DIAG_BR = 14
const ATTACK = 15

radio.setGroup(ROBOT_TYPE * 10 + ROBOT_NUMBER)
radio.setTransmitPower(7)          // strongest signal

let lastPacket = -100000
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
    if (drive == ATTACK) return                  // handled in the loop below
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
        drive == SLIDE_L || drive == SLIDE_R || drive == DIAG_FL || drive == DIAG_FR || drive == ATTACK
}

// ---------- auto-attack: one step, from the 5 opponent sensors ----------
function attackStep() {
    // sensor value 0 = opponent detected
    const L = sumobit.oppSensorValue(SumobitSensorSelection1.Left) == 0
    const FL = sumobit.oppSensorValue(SumobitSensorSelection1.FrontLeft) == 0
    const FC = sumobit.oppSensorValue(SumobitSensorSelection1.Center) == 0
    const FR = sumobit.oppSensorValue(SumobitSensorSelection1.FrontRight) == 0
    const R = sumobit.oppSensorValue(SumobitSensorSelection1.Right) == 0
    if (FC || (FL && FR)) tank(ATTACK_CHARGE, ATTACK_CHARGE)               // charge
    else if (FL) tank(ATTACK_TURN * 0.5, ATTACK_TURN)                       // veer left
    else if (FR) tank(ATTACK_TURN, ATTACK_TURN * 0.5)                       // veer right
    else if (L) tank(-ATTACK_TURN, ATTACK_TURN)                             // spin left
    else if (R) tank(ATTACK_TURN, -ATTACK_TURN)                             // spin right
    else tank(ATTACK_SEARCH, -ATTACK_SEARCH)                                // search
}

// ---------- status reply ----------
function sendStatus() {
    let f = 0
    if (input.runningTime() < edgeUntil) f += F_EDGE
    if (curDrive == ATTACK && !failsafeActive) f += F_ATTACK
    if (input.runningTime() < BOOT_FLAG_MS) f += F_BOOT
    radio.sendNumber(STATUS_BASE + ROBOT_TYPE * 100000000 + NA * 100 + f)
}

// ---------- radio ----------
radio.onReceivedNumber(function (n) {
    if (n >= STATUS_BASE) return
    const drive = Math.idiv(n, 1000)
    const pct = n % 1000
    if (drive < 0 || drive > 15 || pct > 100) return

    lastPacket = input.runningTime()
    if (failsafeActive) leds(SumobitRgbColors.Green)
    failsafeActive = false
    sendStatus()

    if (input.runningTime() < backoffUntil) return
    if (drive != curDrive || pct != curSpeed) {
        if (drive == ATTACK) { leds(SumobitRgbColors.Purple); basic.showIcon(IconNames.Angry, 0) }
        else if (curDrive == ATTACK) leds(SumobitRgbColors.Green)
        curDrive = drive
        curSpeed = pct
        apply(drive, pct)
    }
})

// ---------- failsafe + edge guard + attack ----------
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

    if (EDGE_GUARD && !failsafeActive && now >= backoffUntil &&
        (curSpeed > 0 || curDrive == ATTACK) && isForward(curDrive)) {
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

    // auto-attack runs here every loop while A + B is held
    if (!failsafeActive && curDrive == ATTACK && input.runningTime() >= backoffUntil) attackStep()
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
