// =====================================================================
//  TINY:BIT ROBOT  (micro:bit V2 + Cytron TINY:BIT smart robot car)  - for MASTER CONTROLLER
//  Editor : https://makecode.microbit.org -> New Project -> JavaScript tab
//  Needs  : Extensions -> search or paste "https://github.com/YahboomTechnology/Tiny-bitLib" -> add it
//           (TINY:BIT is built by Yahboom and sold by Cytron; it has no "tinybit"
//           keyword in the MakeCode search box yet, so add it by its GitHub URL.)
//
//  ROBOT_NUMBER: give every TINY:BIT its own number (1-9).
//    The robot shows "T<number>" at boot. Pick the same number on the
//    controller. Radio group = 40 + ROBOT_NUMBER.
//
//  MOTORS: driven over I2C to the car's onboard motor chip (Tinybit.car_sport),
//    not direct GPIO, so there is no SWAP_SIDES/INVERT here - if a side spins
//    the wrong way, swap that motor's two wires at the terminal instead.
//
//  ULTRASONIC (the car's built-in sensor): TRIG = P16, ECHO = P15 (fixed by
//    the board). The distance is shown on the controller. While driving
//    FORWARD or a forward curve, the car brakes itself and ignores forward
//    drive commands once something is within SAFE_DISTANCE - it only stops
//    the forward motion, so BACK / SPIN still work to back away. The
//    controller flashes OBSTACLE! while this is active. No sensor? set
//    ULTRASONIC = false.
//
//  HEADLIGHTS (onboard RGB): A + B on the controller toggles the car's
//    front lights white / off.
//
//  CLAPS (the car's built-in mic, on P1): this runs alongside the radio -
//    the ARCADE:BIT is still driving the car, claps just layer a couple of
//    hands-free extras on top.
//      1 clap  = toggle the headlights, same as A + B
//      2 claps = a ~1.5 s emergency brake (CLAP_STOP_MS): the car ignores
//                every drive command, in any direction, until it passes.
//                The controller flashes OBSTACLE! during this too - to the
//                controller it's the same "car isn't doing what I'm asking"
//                situation as the ultrasonic stop.
//    The mic is just a loudness sensor, not speech recognition - it can't
//    understand words, only loud, sharp sounds. CLAP_THRESHOLD almost
//    certainly needs tuning for your room: too many false triggers ->
//    raise it; claps not registering -> lower it. No mic, or don't want
//    this? Set CLAP_CONTROL = false.
//
//  BUZZER (onboard, the usual micro:bit speaker pin): short beeps confirm
//    what just happened - a change in the headlights, or the car being
//    blocked / released by the obstacle or clap stop.
//
//  WHEEL TEST (wheels off the ground):  A = left side   B = right side
//
//  SENSOR TEST: touch the micro:bit's gold logo to show the ultrasonic
//    distance live on the LEDs as a bar (more lit = further, full = 1 m or
//    more). Move your hand in front of the sensor: the bar should follow.
//    Touch the logo again to go back to the normal display. This checks
//    the sensor on its own, without the controller or radio.
// =====================================================================

const ROBOT_NUMBER = 1
const ROBOT_TYPE = 4               // 4 = TINY:BIT (don't change)

const FAILSAFE_MS = 700            // stop if the controller goes quiet this long
const TURN_RATIO = 0.35
const TEST_SPEED = 150

// ---- ultrasonic / obstacle stop ----
const ULTRASONIC = true
const TRIG_PIN = DigitalPin.P16
const ECHO_PIN = DigitalPin.P15
const SAFE_DISTANCE = 10            // cm: forward motion is cut below this
const PING_GAP_MS = 15              // gap between the 3 pings of one reading (lets echoes die away)
const READ_EVERY_MS = 60            // a new distance reading this often
const BAR_FULL_CM = 100             // SENSOR TEST: a full bar means this far or more

// ---- headlights ----
const LIGHT_CMD = 30000

// ---- claps (mic on P1) ----
const CLAP_CONTROL = true
const CLAP_THRESHOLD = 600          // 0-1023: a clap must push the mic reading at least this high - tune for your room
const CLAP_REFRACTORY_MS = 150      // ignore further peaks for this long after a clap (so one clap's echo isn't counted twice)
const CLAP_GAP_MS = 500             // wait this long after the last clap before acting on how many there were
const CLAP_STOP_MS = 1500           // how long a double-clap brake lasts

// ---- radio codes (must match controller) ----
const STATUS_BASE = 1000000000
const NA = 999
const F_BOOT = 8, F_OBSTACLE = 16, F_LIGHT_ON = 32
const BOOT_FLAG_MS = 4000          // "just booted" is reported this long after power-on

// Drive codes (must match controller)
const STOP = 0, FWD = 1, BACK = 2, LEFT = 3, RIGHT = 4
const FWD_L = 5, FWD_R = 6, BACK_L = 7, BACK_R = 8
const SLIDE_L = 9, SLIDE_R = 10
const DIAG_FL = 11, DIAG_FR = 12, DIAG_BL = 13, DIAG_BR = 14

radio.setGroup(ROBOT_TYPE * 10 + ROBOT_NUMBER)
radio.setTransmitPower(7)          // strongest signal

let lastPacket = -100000
let curDrive = -1
let curSpeed = -1
let failsafeActive = true

let distCm = NA
let sensorTest = false
let obstacleActive = false
let clapStopUntil = -100000

let lightsOn = false
let lastLightSeq = -1

let clapCount = 0
let lastClapAt = -100000

// micro:bit V2 = 58, V1 = 39 (same as the ultrasonic extension)
let US_DIV = 58
if (control.hardwareVersion() == "1") US_DIV = 39

// ---------- sound ----------
function chirp(freq: number, ms: number) {
    music.playTone(freq, ms)
}

// ---------- motors ----------
function tank(left: number, right: number) {
    Tinybit.car_sport(
        Math.round(Math.constrain(left, -255, 255)),
        Math.round(Math.constrain(right, -255, 255))
    )
}

function isForward(d: number): boolean {
    return d == FWD || d == FWD_L || d == FWD_R
}

function apply(drive: number, pct: number) {
    const s = Math.round(pct * 255 / 100)
    const k = s * TURN_RATIO
    // strafe / diagonal codes don't apply to a 2-wheel car: fall back to the
    // nearest tank move
    if (drive == SLIDE_L) drive = LEFT
    else if (drive == SLIDE_R) drive = RIGHT
    else if (drive == DIAG_FL) drive = FWD_L
    else if (drive == DIAG_FR) drive = FWD_R
    else if (drive == DIAG_BL) drive = BACK_L
    else if (drive == DIAG_BR) drive = BACK_R

    if (s == 0 || drive == STOP || drive > BACK_R) { tank(0, 0); basic.showIcon(IconNames.SmallSquare, 0); return }
    if (drive == FWD) { tank(s, s); images.arrowImage(ArrowNames.North).showImage(0, 0) }
    else if (drive == BACK) { tank(-s, -s); images.arrowImage(ArrowNames.South).showImage(0, 0) }
    else if (drive == LEFT) { tank(-s, s); images.arrowImage(ArrowNames.West).showImage(0, 0) }
    else if (drive == RIGHT) { tank(s, -s); images.arrowImage(ArrowNames.East).showImage(0, 0) }
    else if (drive == FWD_L) { tank(k, s); images.arrowImage(ArrowNames.NorthWest).showImage(0, 0) }
    else if (drive == FWD_R) { tank(s, k); images.arrowImage(ArrowNames.NorthEast).showImage(0, 0) }
    else if (drive == BACK_L) { tank(-k, -s); images.arrowImage(ArrowNames.SouthWest).showImage(0, 0) }
    else if (drive == BACK_R) { tank(-s, -k); images.arrowImage(ArrowNames.SouthEast).showImage(0, 0) }
}

// ---------- is something currently forcing a stop? ----------
function isBlocked(now: number): boolean {
    if (now < clapStopUntil) return true                                           // double-clap brake
    if (ULTRASONIC && isForward(curDrive) && distCm <= SAFE_DISTANCE) return true   // obstacle ahead
    return false
}

// ---------- obstacle/clap-aware motor update: run whenever drive, speed,
// distance or the clap brake changes ----------
function updateMotors() {
    const now = input.runningTime()
    if (isBlocked(now)) {
        if (!obstacleActive) {
            obstacleActive = true
            tank(0, 0)
            basic.showIcon(IconNames.Square, 0)
            chirp(392, 120)             // low "blocked" tone
        }
    } else {
        if (obstacleActive) chirp(659, 80)   // higher "released" tone
        obstacleActive = false
        apply(curDrive, curSpeed)
    }
}

// ---------- headlights ----------
function setLights(on: boolean) {
    lightsOn = on
    Tinybit.RGB_Car_Big2(on ? 255 : 0, on ? 255 : 0, on ? 255 : 0)
    chirp(on ? 1568 : 784, 60)
}

// ---------- ultrasonic: distance in cm (255 = nothing in range) ----------
// One ping, with the same pulse timing as Yahboom's own Ultrasonic_CarV2 block.
function pingOnce(): number {
    // If ECHO is still high from the last ping (the module missed its echo),
    // wait for it to drop first - pinging now would give a wrong, repeating number.
    const t0 = control.micros()
    while (pins.digitalReadPin(ECHO_PIN) == 1) {
        if (control.micros() - t0 > 30000) return 255          // stuck high: no reading this time
    }
    pins.setPull(TRIG_PIN, PinPullMode.PullNone)
    pins.digitalWritePin(TRIG_PIN, 0)
    control.waitMicros(4)
    pins.digitalWritePin(TRIG_PIN, 1)
    control.waitMicros(10)
    pins.digitalWritePin(TRIG_PIN, 0)
    const pulse = pins.pulseIn(ECHO_PIN, PulseValue.High, 300 * US_DIV)   // up to about 3 m
    if (pulse <= 0) return 255                                  // no echo
    const cm = Math.idiv(pulse, US_DIV)
    if (cm < 2) return 255
    return Math.min(cm, 254)
}

// Three pings, keep the middle one, so a single bad echo never reaches the screen.
function readDistance(): number {
    const a = pingOnce()
    basic.pause(PING_GAP_MS)
    const b = pingOnce()
    basic.pause(PING_GAP_MS)
    const c = pingOnce()
    return Math.max(Math.min(a, b), Math.min(Math.max(a, b), c))
}

// The sensor runs in its own loop, so its pauses never slow down the
// failsafe or clap checks in the main loop.
control.inBackground(function () {
    while (true) {
        if (ULTRASONIC) {
            distCm = readDistance()
            if (sensorTest) led.plotBarGraph(Math.min(distCm, BAR_FULL_CM), BAR_FULL_CM)
        }
        basic.pause(READ_EVERY_MS)
    }
})

// SENSOR TEST on / off (gold logo)
input.onLogoEvent(TouchButtonEvent.Pressed, function () {
    sensorTest = !sensorTest
    if (!sensorTest) basic.showIcon(failsafeActive ? IconNames.No : IconNames.SmallSquare, 0)
})

// ---------- claps: count claps, then act once they stop coming ----------
function pollClaps(now: number) {
    if (!CLAP_CONTROL) return
    const level = Tinybit.Voice_Sensor()
    if (level >= CLAP_THRESHOLD && now - lastClapAt > CLAP_REFRACTORY_MS) {
        clapCount += 1
        lastClapAt = now
    }
    if (clapCount > 0 && now - lastClapAt > CLAP_GAP_MS) {
        if (clapCount == 1) {
            setLights(!lightsOn)
        } else {
            clapStopUntil = now + CLAP_STOP_MS
            chirp(880, 80)
            basic.pause(100)
            chirp(880, 80)
            updateMotors()          // stop right away, don't wait for the next tick
        }
        clapCount = 0
    }
}

// ---------- status reply ----------
function sendStatus() {
    let f = 0
    if (lightsOn) f += F_LIGHT_ON
    if (obstacleActive) f += F_OBSTACLE
    if (input.runningTime() < BOOT_FLAG_MS) f += F_BOOT
    radio.sendNumber(STATUS_BASE + ROBOT_TYPE * 100000000 + distCm * 100 + f)
}

// ---------- radio ----------
radio.onReceivedNumber(function (n) {
    if (n >= STATUS_BASE) return                 // another robot's reply
    if (n >= LIGHT_CMD && n < LIGHT_CMD + 10) {
        const seq = n - LIGHT_CMD
        if (seq != lastLightSeq) {                // ignore the repeated copy
            lastLightSeq = seq
            setLights(!lightsOn)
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
        updateMotors()
    }
})

// ---------- failsafe + sensors + claps ----------
basic.forever(function () {
    const now = input.runningTime()
    if (!failsafeActive && now - lastPacket > FAILSAFE_MS) {
        failsafeActive = true
        curDrive = -1
        curSpeed = -1
        obstacleActive = false
        clapStopUntil = -100000
        tank(0, 0)
        basic.showIcon(IconNames.No, 0)
    }

    pollClaps(now)

    // pick up any change in whether something is forcing a stop - an
    // obstacle appearing/clearing, or a clap brake starting/ending - even
    // when no new radio message has arrived to trigger it otherwise
    if (!failsafeActive && isBlocked(now) != obstacleActive) updateMotors()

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
setLights(false)
basic.showString("T" + ROBOT_NUMBER)     // shows its number, e.g. T1
basic.showIcon(IconNames.No, 0)
