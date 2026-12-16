// =====================================================================
//  ROBOT 2 RECEIVER  (micro:bit V2 + Cytron REKA:BIT, 4 motors)
//  Editor : https://makecode.microbit.org -> New Project -> JavaScript tab
//  Needs  : Extensions -> search "rekabit" -> add it
//  Pairs with controller2_arcadebit.ts ONLY (radio group 43)
//
//  ROBOT 2 WIRING (found with the wheel test):
//    M1 = RIGHT side (front-right + rear-right)
//    M2 = LEFT side  (front-left  + rear-left), wired reversed
//  So SWAP_SIDES = true and INVERT_LEFT = true.
//
//  WHEEL TEST (buttons on THIS micro:bit, wheels off the ground):
//    A = left side forward 1 s     B = right side forward 1 s
//    Both sides must roll FORWARD. Adjust the INVERT flags until they do.
// =====================================================================

const RADIO_GROUP = 43   // ROBOT 2 (robot 1 uses 42)
const FAILSAFE_MS = 500     // stop if controller goes silent this long
const TURN_RATIO = 0.35     // inner-side speed on curves (0 = pivot, 1 = straight)
const SWAP_SIDES = true     // M1 drives the RIGHT side on robot 2
const INVERT_LEFT = true    // left side was spinning backward
const INVERT_RIGHT = false
const TEST_SPEED = 150
const ACK = 9999

// Drive codes (must match controller)
const STOP = 0, FWD = 1, BACK = 2, LEFT = 3, RIGHT = 4
const FWD_L = 5, FWD_R = 6, BACK_L = 7, BACK_R = 8

radio.setGroup(RADIO_GROUP)

let lastPacket = -100000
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
    if (SWAP_SIDES) {
        setMotor(MotorChannel.M1, r)
        setMotor(MotorChannel.M2, l)
    } else {
        setMotor(MotorChannel.M1, l)
        setMotor(MotorChannel.M2, r)
    }
}

function apply(drive: number, s: number) {
    const k = s * TURN_RATIO
    if (drive == FWD) { tank(s, s); images.arrowImage(ArrowNames.North).showImage(0, 0) }
    else if (drive == BACK) { tank(-s, -s); images.arrowImage(ArrowNames.South).showImage(0, 0) }
    else if (drive == LEFT) { tank(-s, s); images.arrowImage(ArrowNames.West).showImage(0, 0) }
    else if (drive == RIGHT) { tank(s, -s); images.arrowImage(ArrowNames.East).showImage(0, 0) }
    else if (drive == FWD_L) { tank(k, s); images.arrowImage(ArrowNames.NorthWest).showImage(0, 0) }
    else if (drive == FWD_R) { tank(s, k); images.arrowImage(ArrowNames.NorthEast).showImage(0, 0) }
    else if (drive == BACK_L) { tank(-k, -s); images.arrowImage(ArrowNames.SouthWest).showImage(0, 0) }
    else if (drive == BACK_R) { tank(-s, -k); images.arrowImage(ArrowNames.SouthEast).showImage(0, 0) }
    else { tank(0, 0); basic.showIcon(IconNames.SmallSquare, 0) }
}

// ---------- radio ----------
radio.onReceivedNumber(function (n) {
    if (n == ACK) return
    const drive = Math.idiv(n, 1000)
    const s = n % 1000
    if (drive < 0 || drive > 8 || s > 255) return   // ignore garbage

    lastPacket = input.runningTime()
    failsafeActive = false
    radio.sendNumber(ACK)                            // tells controller "LINK"

    // only touch the motor driver when something changed
    if (drive != curDrive || s != curSpeed) {
        curDrive = drive
        curSpeed = s
        apply(drive, s)
    }
})

// ---------- failsafe ----------
basic.forever(function () {
    if (!failsafeActive && input.runningTime() - lastPacket > FAILSAFE_MS) {
        failsafeActive = true
        curDrive = -1
        curSpeed = -1
        tank(0, 0)
        basic.showIcon(IconNames.No, 0)
    }
    basic.pause(50)
})

// ---------- wheel test (no controller needed) ----------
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

// start-up: show robot number, then wait for controller
tank(0, 0)
basic.showNumber(2)
basic.showIcon(IconNames.No, 0)
