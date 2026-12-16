// =====================================================================
//  REKA:BIT ROBOT  (micro:bit V2 + Cytron REKA:BIT, 4 motors)  - for MASTER CONTROLLER
//  Editor : https://makecode.microbit.org -> New Project -> JavaScript tab
//  Needs  : Extensions -> search "rekabit" -> add it
//
//  ROBOT_NUMBER: give every REKA:BIT its own number (1-9).
//    The robot shows "R<number>" at boot. Pick the same number on the
//    controller. Radio group = 20 + ROBOT_NUMBER.
//
//  WIRING (by side):  M1 = front-left + rear-left
//                     M2 = front-right + rear-right
//  Wired the other way round (M1 = right side)? set SWAP_SIDES = true.
//
//  WHEEL TEST (wheels off the ground):  A = left side   B = right side
// =====================================================================

const ROBOT_NUMBER = 1
const ROBOT_TYPE = 2               // 2 = REKA:BIT (don't change)

const FAILSAFE_MS = 500
const TURN_RATIO = 0.35
const SWAP_SIDES = false           // your robot 2 used true
const INVERT_LEFT = false          // your robot 2 used true
const INVERT_RIGHT = false
const TEST_SPEED = 150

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

// ---------- motors ----------
function setMotor(ch: MotorChannel, s: number) {
    s = Math.round(Math.constrain(s, -255, 255))
    if (s == 0) rekabit.brakeMotor(ch)
    else if (s > 0) rekabit.runMotor(ch, MotorDirection.Forward, s)
    else rekabit.runMotor(ch, MotorDirection.Backward, -s)
}

function tank(left: number, right: number) {
    const l = INVERT_LEFT ? -left : left
    const r = INVERT_RIGHT ? -right : right
    if (SWAP_SIDES) { setMotor(MotorChannel.M1, r); setMotor(MotorChannel.M2, l) }
    else { setMotor(MotorChannel.M1, l); setMotor(MotorChannel.M2, r) }
}

function apply(drive: number, pct: number) {
    const s = Math.round(pct * 255 / 100)
    const k = s * TURN_RATIO
    // wheels wired by side: strafe codes act like spin / curve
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

// ---------- radio ----------
radio.onReceivedNumber(function (n) {
    if (n >= STATUS_BASE) return
    const drive = Math.idiv(n, 1000)
    const pct = n % 1000
    if (drive < 0 || drive > 14 || pct > 100) return

    lastPacket = input.runningTime()
    failsafeActive = false
    radio.sendNumber(STATUS_BASE + ROBOT_TYPE * 100000 + voltsCode)

    if (drive != curDrive || pct != curSpeed) {
        curDrive = drive
        curSpeed = pct
        apply(drive, pct)
    }
})

// ---------- failsafe + battery ----------
basic.forever(function () {
    const now = input.runningTime()
    if (!failsafeActive && now - lastPacket > FAILSAFE_MS) {
        failsafeActive = true
        curDrive = -1
        curSpeed = -1
        tank(0, 0)
        basic.showIcon(IconNames.No, 0)
    }
    if (now - lastBatt > 1000) {
        lastBatt = now
        voltsCode = Math.constrain(Math.round(rekabit.readVin() * 100), 0, 9998)
    }
    basic.pause(50)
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
basic.showString("R" + ROBOT_NUMBER)     // shows its number, e.g. R1
basic.showIcon(IconNames.No, 0)
