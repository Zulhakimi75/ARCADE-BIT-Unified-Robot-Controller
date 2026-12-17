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
//  CLAW (servo on S4):  A + B on the controller = open / close.
//    While the claw is open, it closes by itself when the ultrasonic
//    sensor sees something within PICK_DISTANCE (auto-grab).
//    Keep CLAW_OPEN / CLAW_CLOSED inside what the claw can really reach:
//    a servo pushed past its stop stalls, draws a lot of current, and the
//    voltage dip can drop the radio link or reset the micro:bit.
//    Only the claw servo is moved; S1-S3 are left alone.
//
//  ULTRASONIC (HC-SR04 style): TRIG = P12, ECHO = P2. The distance is
//    shown on the controller. No sensor? set ULTRASONIC = false.
//
//  WHEEL TEST (wheels off the ground):  A = left side   B = right side
// =====================================================================

const ROBOT_NUMBER = 1
const ROBOT_TYPE = 2               // 2 = REKA:BIT (don't change)

const FAILSAFE_MS = 700            // stop if the controller goes quiet this long
const TURN_RATIO = 0.35
const SWAP_SIDES = false           // your robot 2 used true
const INVERT_LEFT = false          // your robot 2 used true
const INVERT_RIGHT = false
const TEST_SPEED = 150

// ---- claw ----
const CLAW_SERVO = ServoChannel.S4
const CLAW_OPEN = 45               // degrees, claw open
const CLAW_CLOSED = 135            // degrees, claw closed (gripping)
const AUTO_GRAB = true             // close by itself when something is close
const PICK_DISTANCE = 8            // cm
const AUTO_GRAB_DELAY_MS = 800     // after opening, wait this long before auto-grab is armed

// ---- ultrasonic ----
const ULTRASONIC = true
const TRIG_PIN = DigitalPin.P12
const ECHO_PIN = DigitalPin.P2

// ---- radio codes (must match controller) ----
const CLAW_CMD = 20000
const STATUS_BASE = 1000000000
const NA = 999
const F_EDGE = 1, F_CLAW_OPEN = 2, F_ATTACK = 4, F_BOOT = 8
const BOOT_FLAG_MS = 4000          // "just booted" is reported this long after power-on

// Drive codes (must match controller)
const STOP = 0, FWD = 1, BACK = 2, LEFT = 3, RIGHT = 4
const FWD_L = 5, FWD_R = 6, BACK_L = 7, BACK_R = 8
const SLIDE_L = 9, SLIDE_R = 10
const DIAG_FL = 11, DIAG_FR = 12, DIAG_BL = 13, DIAG_BR = 14

radio.setGroup(ROBOT_TYPE * 10 + ROBOT_NUMBER)
radio.setTransmitPower(7)          // strongest signal

let lastPacket = -100000
let lastDist = -100000
let curDrive = -1
let curSpeed = -1
let failsafeActive = true

let distCm = NA

let clawOpen = false
let clawOpenedAt = 0
let lastClawSeq = -1

// micro:bit V2 = 58, V1 = 39 (same as the ultrasonic extension)
let US_DIV = 58
if (control.hardwareVersion() == "1") US_DIV = 39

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

    if (s == 0 || drive == STOP || drive > DIAG_BR) { tank(0, 0); basic.showIcon(IconNames.SmallSquare, 0); return }
    if (drive == FWD) { tank(s, s); images.arrowImage(ArrowNames.North).showImage(0, 0) }
    else if (drive == BACK) { tank(-s, -s); images.arrowImage(ArrowNames.South).showImage(0, 0) }
    else if (drive == LEFT) { tank(-s, s); images.arrowImage(ArrowNames.West).showImage(0, 0) }
    else if (drive == RIGHT) { tank(s, -s); images.arrowImage(ArrowNames.East).showImage(0, 0) }
    else if (drive == FWD_L) { tank(k, s); images.arrowImage(ArrowNames.NorthWest).showImage(0, 0) }
    else if (drive == FWD_R) { tank(s, k); images.arrowImage(ArrowNames.NorthEast).showImage(0, 0) }
    else if (drive == BACK_L) { tank(-k, -s); images.arrowImage(ArrowNames.SouthWest).showImage(0, 0) }
    else if (drive == BACK_R) { tank(-s, -k); images.arrowImage(ArrowNames.SouthEast).showImage(0, 0) }
}

// ---------- claw ----------
function setClaw(open: boolean) {
    clawOpen = open
    if (open) clawOpenedAt = input.runningTime()
    rekabit.setServoPosition(CLAW_SERVO, open ? CLAW_OPEN : CLAW_CLOSED)
}

// ---------- ultrasonic: distance in cm (255 = no echo) ----------
function readDistance(): number {
    pins.digitalWritePin(TRIG_PIN, 0)
    control.waitMicros(2)
    pins.digitalWritePin(TRIG_PIN, 1)
    control.waitMicros(10)
    pins.digitalWritePin(TRIG_PIN, 0)
    const pulse = pins.pulseIn(ECHO_PIN, PulseValue.High, 255 * US_DIV + 20000)
    const cm = Math.idiv(pulse, US_DIV)
    if (pulse == 0 || cm < 2) return 255
    return Math.min(cm, 254)
}

// ---------- status reply ----------
function sendStatus() {
    let f = 0
    if (clawOpen) f += F_CLAW_OPEN
    if (input.runningTime() < BOOT_FLAG_MS) f += F_BOOT
    radio.sendNumber(STATUS_BASE + ROBOT_TYPE * 100000000 + distCm * 100 + f)
}

// ---------- radio ----------
radio.onReceivedNumber(function (n) {
    if (n >= STATUS_BASE) return                 // another robot's reply
    if (n >= CLAW_CMD && n < CLAW_CMD + 10) {
        const seq = n - CLAW_CMD
        if (seq != lastClawSeq) {                // ignore the repeated copy
            lastClawSeq = seq
            setClaw(!clawOpen)
        }
        lastPacket = input.runningTime()
        sendStatus()
        return
    }
    const drive = Math.idiv(n, 1000)
    const pct = n % 1000
    if (drive < 0 || drive > 15 || pct > 100) return

    lastPacket = input.runningTime()
    failsafeActive = false
    sendStatus()

    if (drive != curDrive || pct != curSpeed) {
        curDrive = drive
        curSpeed = pct
        apply(drive, pct)
    }
})

// ---------- failsafe + sensors ----------
basic.forever(function () {
    const now = input.runningTime()
    if (!failsafeActive && now - lastPacket > FAILSAFE_MS) {
        failsafeActive = true
        curDrive = -1
        curSpeed = -1
        tank(0, 0)
        basic.showIcon(IconNames.No, 0)
    }

    if (ULTRASONIC && now - lastDist > 100) {
        lastDist = now
        distCm = readDistance()
        if (AUTO_GRAB && clawOpen && distCm <= PICK_DISTANCE &&
            now - clawOpenedAt > AUTO_GRAB_DELAY_MS) {
            setClaw(false)                       // grab
        }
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
setClaw(false)
basic.showString("R" + ROBOT_NUMBER)     // shows its number, e.g. R1
basic.showIcon(IconNames.No, 0)
