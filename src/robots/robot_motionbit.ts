// =====================================================================
//  MOTION:BIT ROBOT  (micro:bit V2 + Cytron MOTION:BIT, 4 motors) - for MASTER CONTROLLER
//  Editor : https://makecode.microbit.org -> New Project -> JavaScript tab
//  Needs  : Extensions -> search "motionbit" -> add it
//
//  ROBOT_NUMBER: give every MOTION:BIT its own number (1-9).
//    The robot shows "M<number>" at boot. Pick the same number on the
//    controller. Radio group = 30 + ROBOT_NUMBER.
//
//  WIRING:  M1 = front-left    M2 = front-right
//           M3 = rear-left     M4 = rear-right
//
//  BATTERY READING (MOTION:BIT has no built-in one) - voltage divider on P1:
//     battery +  --[ 10k ]--+--[ 4.7k ]--  GND
//                           |
//                           P1
//  Safe up to about 10 V. Not wired yet? keep BATT_DIVIDER = false
//  and the controller shows N/A.
//
//  WHEEL TEST (wheels off the ground):
//    A = each wheel one by one: 1=FL 2=FR 3=RL 4=RR     B = all forward
// =====================================================================

const ROBOT_NUMBER = 1
const ROBOT_TYPE = 3               // 3 = MOTION:BIT (don't change)

const FAILSAFE_MS = 500
const TURN_RATIO = 0.35
const TEST_SPEED = 150
const MECANUM = true               // false = normal wheels (no sideways slide)

const BATT_DIVIDER = false         // set true once the resistors are on P1
const R_TOP = 10.0                 // kOhm, battery + to P1
const R_BOTTOM = 4.7               // kOhm, P1 to GND

const FL = MotionBitMotorChannel.M1
const FR = MotionBitMotorChannel.M2
const RL = MotionBitMotorChannel.M3
const RR = MotionBitMotorChannel.M4
const INV_FL = false
const INV_FR = true                // right side was spinning backward
const INV_RL = false
const INV_RR = true                // right side was spinning backward

const STATUS_BASE = 1000000
const BATT_NA = 9999

// Drive codes (must match controller)
const STOP = 0, FWD = 1, BACK = 2, LEFT = 3, RIGHT = 4
const FWD_L = 5, FWD_R = 6, BACK_L = 7, BACK_R = 8
const SLIDE_L = 9, SLIDE_R = 10
const DIAG_FL = 11, DIAG_FR = 12, DIAG_BL = 13, DIAG_BR = 14

radio.setGroup(ROBOT_TYPE * 10 + ROBOT_NUMBER)

let lastPacket = -100000
let lastBatt = -100000
let voltsCode = BATT_NA
let curDrive = -1
let curSpeed = -1
let failsafeActive = true

// ---------- motors ----------
function setMotor(ch: MotionBitMotorChannel, s: number, inv: boolean) {
    s = Math.round(Math.constrain(s, -255, 255))
    if (inv) s = -s
    if (s == 0) motionbit.brakeMotor(ch)
    else if (s > 0) motionbit.runMotor(ch, MotionBitMotorDirection.Forward, s)
    else motionbit.runMotor(ch, MotionBitMotorDirection.Backward, -s)
}

function wheels(fl: number, fr: number, rl: number, rr: number) {
    setMotor(FL, fl, INV_FL)
    setMotor(FR, fr, INV_FR)
    setMotor(RL, rl, INV_RL)
    setMotor(RR, rr, INV_RR)
}

function tank(left: number, right: number) {
    wheels(left, right, left, right)
}

// x = slide right (+), y = forward (+), r = turn clockwise (+)
function mecanum(x: number, y: number, r: number, s: number) {
    const fl = y + x + r
    const fr = y - x - r
    const rl = y - x + r
    const rr = y + x - r
    const m = Math.max(1, Math.max(Math.max(Math.abs(fl), Math.abs(fr)),
        Math.max(Math.abs(rl), Math.abs(rr))))
    wheels(fl / m * s, fr / m * s, rl / m * s, rr / m * s)
}

function leds(color: number) {
    motionbit.setAllRgbPixelsColor(color)
}

function apply(drive: number, pct: number) {
    const s = Math.round(pct * 255 / 100)
    const k = s * TURN_RATIO
    if (!MECANUM) {
        if (drive == SLIDE_L) drive = LEFT
        else if (drive == SLIDE_R) drive = RIGHT
        else if (drive == DIAG_FL) drive = FWD_L
        else if (drive == DIAG_FR) drive = FWD_R
        else if (drive == DIAG_BL) drive = BACK_L
        else if (drive == DIAG_BR) drive = BACK_R
    }
    if (s == 0 || drive == STOP) { wheels(0, 0, 0, 0); basic.showIcon(IconNames.SmallSquare, 0); return }
    if (drive == FWD) { tank(s, s); images.arrowImage(ArrowNames.North).showImage(0, 0) }
    else if (drive == BACK) { tank(-s, -s); images.arrowImage(ArrowNames.South).showImage(0, 0) }
    else if (drive == LEFT) { tank(-s, s); basic.showString("L", 0) }
    else if (drive == RIGHT) { tank(s, -s); basic.showString("R", 0) }
    else if (drive == FWD_L) { tank(k, s); images.arrowImage(ArrowNames.NorthWest).showImage(0, 0) }
    else if (drive == FWD_R) { tank(s, k); images.arrowImage(ArrowNames.NorthEast).showImage(0, 0) }
    else if (drive == BACK_L) { tank(-k, -s); images.arrowImage(ArrowNames.SouthWest).showImage(0, 0) }
    else if (drive == BACK_R) { tank(-s, -k); images.arrowImage(ArrowNames.SouthEast).showImage(0, 0) }
    else if (drive == SLIDE_L) { mecanum(-1, 0, 0, s); images.arrowImage(ArrowNames.West).showImage(0, 0) }
    else if (drive == SLIDE_R) { mecanum(1, 0, 0, s); images.arrowImage(ArrowNames.East).showImage(0, 0) }
    else if (drive == DIAG_FL) { mecanum(-1, 1, 0, s); images.arrowImage(ArrowNames.NorthWest).showImage(0, 0) }
    else if (drive == DIAG_FR) { mecanum(1, 1, 0, s); images.arrowImage(ArrowNames.NorthEast).showImage(0, 0) }
    else if (drive == DIAG_BL) { mecanum(-1, -1, 0, s); images.arrowImage(ArrowNames.SouthWest).showImage(0, 0) }
    else if (drive == DIAG_BR) { mecanum(1, -1, 0, s); images.arrowImage(ArrowNames.SouthEast).showImage(0, 0) }
}

// ---------- battery via divider on P1 ----------
function readVolts(): number {
    // micro:bit analog: 0-1023 for 0-3.3 V
    const vPin = pins.analogReadPin(AnalogPin.P1) * 3.3 / 1023
    return vPin * (R_TOP + R_BOTTOM) / R_BOTTOM
}

// ---------- radio ----------
radio.onReceivedNumber(function (n) {
    if (n >= STATUS_BASE) return
    const drive = Math.idiv(n, 1000)
    const pct = n % 1000
    if (drive < 0 || drive > 14 || pct > 100) return

    lastPacket = input.runningTime()
    if (failsafeActive) leds(MotionBitRgbColors.Green)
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
        wheels(0, 0, 0, 0)
        leds(MotionBitRgbColors.Red)
        basic.showIcon(IconNames.No, 0)
    }
    if (BATT_DIVIDER && now - lastBatt > 1000) {
        lastBatt = now
        voltsCode = Math.constrain(Math.round(readVolts() * 100), 0, 9998)
    }
    basic.pause(50)
})

// ---------- wheel test ----------
function testOne(label: number, fl: number, fr: number, rl: number, rr: number) {
    basic.showNumber(label, 0)
    wheels(fl, fr, rl, rr)
    basic.pause(1000)
    wheels(0, 0, 0, 0)
    basic.pause(300)
}
input.onButtonPressed(Button.A, function () {
    const t = TEST_SPEED
    testOne(1, t, 0, 0, 0)
    testOne(2, 0, t, 0, 0)
    testOne(3, 0, 0, t, 0)
    testOne(4, 0, 0, 0, t)
    curDrive = -1
    basic.showIcon(IconNames.No, 0)
})
input.onButtonPressed(Button.B, function () {
    basic.showString("F", 0)
    tank(TEST_SPEED, TEST_SPEED)
    basic.pause(1000)
    wheels(0, 0, 0, 0)
    curDrive = -1
    basic.showIcon(IconNames.No, 0)
})

// ---------- start-up ----------
wheels(0, 0, 0, 0)
motionbit.setRgbBrightness(60)
leds(MotionBitRgbColors.Blue)
basic.showString("M" + ROBOT_NUMBER)     // shows its number, e.g. M1
leds(MotionBitRgbColors.Red)
basic.showIcon(IconNames.No, 0)
