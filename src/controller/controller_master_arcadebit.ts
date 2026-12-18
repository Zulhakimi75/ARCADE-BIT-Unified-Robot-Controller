// =====================================================================
//  MASTER CONTROLLER  (micro:bit V2 + Cytron ARCADE:BIT)
//  One controller program for SUMO:BIT, REKA:BIT, MOTION:BIT and TINY:BIT robots.
//
//  Editor : https://arcade.makecode.com  -> New Project -> JavaScript tab
//  Needs  : Extensions -> search "radio" -> add it
//  Download: pick the micro:bit V2 / ARCADE:BIT hardware option
//
//  START-UP
//    1. Pick robot type   (UP/DOWN, A = next)
//    2. Pick robot number (LEFT/RIGHT 1-9, A = go, B = back)
//       Must match the number the robot shows at boot (S2, R1, M3, T1 ...)
//    To pick another robot, press reset on the controller.
//
//  DRIVE
//    D-pad   drive (hold). Two directions = curve / diagonal
//    A       speed +10%      B   speed -10%     (0% - 100%)
//    A + B   SUMO:BIT  : hold = auto-attack (turns to the opponent and charges)
//            REKA:BIT  : claw open / close (closes by itself when something is close)
//            MOTION:BIT: switch TANK / STRAFE
//            TINY:BIT  : headlights on / off
//    A and B change the speed when you let go of them, and not at all when
//    they were used together as A + B.
//
//  SCREEN
//    signal bars + LINK / NO LINK / WRONG BOT, speed 0-100%,
//    REKA:BIT distance + claw state, MOTION:BIT TANK/STRAFE, SUMO:BIT MANUAL/ATTACK,
//    TINY:BIT distance + LIGHTS state,
//    warnings: RESET!, EDGE!, ATTACK!, OBSTACLE!
//
//  RADIO  (all numbers sent with radio.sendNumber)
//    group = type*10 + number   (SUMO 11-19, REKA 21-29, MOTION 31-39, TINY 41-49)
//    controller -> robot : drive*1000 + speed%            e.g. 1070
//                          20000 + n  = claw toggle (n = 0-9, a repeat is ignored)
//                          30000 + n  = TINY:BIT headlight toggle (n = 0-9, same idea)
//    robot -> controller : 1 000 000 000 + type*100 000 000 + distanceCm*100 + flags
//                          distance 255 = nothing in range, 999 = no sensor
//                          flags: 1 edge, 2 claw open, 4 attacking, 8 just booted,
//                                 16 TINY:BIT forward blocked by an obstacle, 32 TINY:BIT lights on
// =====================================================================

// ---------- robot types ----------
const T_SUMO = 1, T_REKA = 2, T_MOTION = 3, T_TINY = 4
const TYPE_NAMES = ["", "SUMO:BIT", "REKA:BIT", "MOTION:BIT", "TINY:BIT"]
const TYPE_LETTER = ["", "S", "R", "M", "T"]

// ---------- settings ----------
const SEND_MS = 100
const LINK_TIMEOUT_MS = 1000       // NO LINK after about 10 missed replies
const SPEED_STEP = 10
const EDGE_SHOW_MS = 800
const RESET_SHOW_MS = 3000

// ---------- radio message codes (must match robots) ----------
const CLAW_CMD = 20000
const LIGHT_CMD = 30000
const STATUS_BASE = 1000000000
const NA = 999
const F_EDGE = 1, F_CLAW_OPEN = 2, F_ATTACK = 4, F_BOOT = 8, F_OBSTACLE = 16, F_LIGHT_ON = 32

// Drive codes (must match robots)
const STOP = 0, FWD = 1, BACK = 2, LEFT = 3, RIGHT = 4
const FWD_L = 5, FWD_R = 6, BACK_L = 7, BACK_R = 8
const SLIDE_L = 9, SLIDE_R = 10
const DIAG_FL = 11, DIAG_FR = 12, DIAG_BL = 13, DIAG_BR = 14
const ATTACK = 15
const DRIVE_NAMES = ["STOP", "FORWARD", "REVERSE", "SPIN LEFT", "SPIN RIGHT",
    "FWD-LEFT", "FWD-RIGHT", "REV-LEFT", "REV-RIGHT",
    "SLIDE LEFT", "SLIDE RIGHT", "DIAG F-L", "DIAG F-R", "DIAG B-L", "DIAG B-R",
    "AUTO-ATTACK"]

// ---------- state ----------
// (don't call this "screen": that name is Arcade's built-in display)
const SCR_TYPE = 0, SCR_NUMBER = 1, SCR_DRIVE = 2
let uiScreen = SCR_TYPE
let robotType = T_SUMO
let robotNumber = 1

let speed = 50                     // percent, set with A / B
let drive = STOP
let strafe = false
let aInCombo = false               // this press of A is part of an A + B combo
let bInCombo = false               // this press of B is part of an A + B combo
let clawSeq = randint(0, 9)
let lightSeq = randint(0, 9)

// from the robot
let lastAck = -100000
let lastWrong = -100000
let lastEdge = -100000
let distCm = NA
let flags = 0
let signal = -128                  // dBm of the last reply

// link / warning tracking
let wasLinked = false
let everLinked = false
let bootSeen = false
let resetUntil = -100000

// ---------- sound (in the background so radio sending never waits) ----------
function beep(freq: number, ms: number) {
    control.runInParallel(() => music.playTone(freq, ms))
}
function beep2(f1: number, f2: number, ms: number) {
    control.runInParallel(() => {
        music.playTone(f1, ms)
        music.playTone(f2, ms)
    })
}

// ---------- menu buttons ----------
controller.up.onEvent(ControllerButtonEvent.Pressed, () => {
    if (uiScreen == SCR_TYPE) robotType = robotType == 1 ? 4 : robotType - 1
})
controller.down.onEvent(ControllerButtonEvent.Pressed, () => {
    if (uiScreen == SCR_TYPE) robotType = robotType == 4 ? 1 : robotType + 1
})
controller.left.onEvent(ControllerButtonEvent.Pressed, () => {
    if (uiScreen == SCR_NUMBER) robotNumber = robotNumber == 1 ? 9 : robotNumber - 1
})
controller.right.onEvent(ControllerButtonEvent.Pressed, () => {
    if (uiScreen == SCR_NUMBER) robotNumber = robotNumber == 9 ? 1 : robotNumber + 1
})

// ---------- A + B combo: runs once, the moment the second button goes down ----------
function startCombo() {
    if (aInCombo || bInCombo) return       // already started for this press
    aInCombo = true
    bInCombo = true
    if (uiScreen != SCR_DRIVE) return
    if (robotType == T_MOTION) {
        strafe = !strafe
        beep(strafe ? 880 : 440, 80)
    } else if (robotType == T_REKA) {
        clawSeq = (clawSeq + 1) % 10
        radio.sendNumber(CLAW_CMD + clawSeq)   // sent twice in case one is lost;
        radio.sendNumber(CLAW_CMD + clawSeq)   // the robot ignores the repeat
        beep(660, 80)
    } else if (robotType == T_TINY) {
        lightSeq = (lightSeq + 1) % 10
        radio.sendNumber(LIGHT_CMD + lightSeq) // sent twice in case one is lost;
        radio.sendNumber(LIGHT_CMD + lightSeq) // the robot ignores the repeat
        beep(784, 80)
    }
    // SUMO:BIT: auto-attack runs while both are held (see the send loop)
}

controller.A.onEvent(ControllerButtonEvent.Pressed, () => {
    if (uiScreen == SCR_TYPE) uiScreen = SCR_NUMBER
    else if (uiScreen == SCR_NUMBER) {
        radio.setGroup(robotType * 10 + robotNumber)
        radio.setTransmitPower(7)         // strongest signal
        aInCombo = true                   // so letting go of this A doesn't add +10%
        uiScreen = SCR_DRIVE
    }
    else if (controller.B.isPressed()) startCombo()
})
controller.B.onEvent(ControllerButtonEvent.Pressed, () => {
    if (uiScreen == SCR_NUMBER) uiScreen = SCR_TYPE
    else if (uiScreen == SCR_DRIVE && controller.A.isPressed()) startCombo()
})

// ---------- speed: on release; a button that was part of A + B never changes it ----------
// Each button clears only its own combo flag, so the order you let go in doesn't matter.
function changeSpeed(delta: number) {
    speed = Math.max(0, Math.min(100, speed + delta))
}
controller.A.onEvent(ControllerButtonEvent.Released, () => {
    if (uiScreen == SCR_DRIVE && !aInCombo) changeSpeed(SPEED_STEP)
    aInCombo = false
})
controller.B.onEvent(ControllerButtonEvent.Released, () => {
    if (uiScreen == SCR_DRIVE && !bInCombo) changeSpeed(-SPEED_STEP)
    bInCombo = false
})
controller.A.onEvent(ControllerButtonEvent.Repeated, () => {
    if (uiScreen == SCR_DRIVE && !aInCombo && !controller.B.isPressed()) changeSpeed(SPEED_STEP)
})
controller.B.onEvent(ControllerButtonEvent.Repeated, () => {
    if (uiScreen == SCR_DRIVE && !bInCombo && !controller.A.isPressed()) changeSpeed(-SPEED_STEP)
})

function readDrive(): number {
    const u = controller.up.isPressed()
    const d = controller.down.isPressed()
    const l = controller.left.isPressed()
    const r = controller.right.isPressed()
    if (strafe) {
        if (u && l) return DIAG_FL
        if (u && r) return DIAG_FR
        if (d && l) return DIAG_BL
        if (d && r) return DIAG_BR
        if (u) return FWD
        if (d) return BACK
        if (l) return SLIDE_L
        if (r) return SLIDE_R
        return STOP
    }
    if (u && l) return FWD_L
    if (u && r) return FWD_R
    if (d && l) return BACK_L
    if (d && r) return BACK_R
    if (u) return FWD
    if (d) return BACK
    if (l) return LEFT
    if (r) return RIGHT
    return STOP
}

function isLinked(): boolean {
    return game.runtime() - lastAck < LINK_TIMEOUT_MS
}

// ---------- every 100 ms: combos, link beeps, send ----------
game.onUpdateInterval(SEND_MS, () => {
    if (uiScreen != SCR_DRIVE) return

    // A + B held (the combo action itself starts in the button events above)
    const both = controller.A.isPressed() && controller.B.isPressed()
    if (both && !(aInCombo || bInCombo)) startCombo()   // backup, in case an event was missed

    // link lost / back
    const linked = isLinked()
    if (wasLinked && !linked) beep2(392, 262, 200)     // falling tone: link lost
    if (!wasLinked && linked && everLinked) beep(1047, 60)
    wasLinked = linked

    // drive
    if (robotType == T_SUMO && both) drive = ATTACK     // hold A + B
    else drive = readDrive()
    radio.sendNumber(drive * 1000 + speed)
})

// ---------- replies from the robot ----------
radio.onReceivedNumber((n: number) => {
    const now = game.runtime()
    if (n < STATUS_BASE) return                // another controller's message

    let rest = n - STATUS_BASE
    const type = Math.idiv(rest, 100000000)
    rest = rest % 100000000
    const dist = Math.idiv(rest, 100)
    const f = rest % 100

    if (type != robotType) { lastWrong = now; return }
    lastAck = now
    signal = radio.receivedPacket(RadioPacketProperty.SignalStrength)
    distCm = dist
    flags = f
    if ((f & F_EDGE) != 0) lastEdge = now

    // robot restarted while we were driving it -> usually a power dip
    if ((f & F_BOOT) != 0) {
        if (everLinked && !bootSeen) {
            resetUntil = now + RESET_SHOW_MS
            beep2(523, 262, 150)
        }
        bootSeen = true
    } else {
        bootSeen = false
    }
    everLinked = true
})

// ---------- drawing helpers ----------
// palette: 1 white, 2 red, 4 orange, 5 yellow, 7 green, 9 light blue, 11 grey, 12 dark purple, 15 black
scene.setBackgroundColor(15)

function header(target: Image, title: string) {
    target.print(title, 4, 4, 1, image.font8)
    target.drawLine(0, 16, 160, 16, 12)
}

function footer(target: Image, help: string) {
    target.drawLine(0, 102, 160, 102, 12)
    target.print(help, 4, 108, 11, image.font5)
}

function pad(target: Image, x: number, y: number, label: string, on: boolean) {
    target.fillRect(x, y, 18, 18, on ? 5 : 12)
    target.drawRect(x, y, 18, 18, 1)
    target.print(label, x + 6, y + 5, on ? 15 : 1, image.font8)
}

function badge(target: Image, x: number, y: number, w: number, text: string, bg: number, fg: number) {
    target.fillRect(x, y, w, 11, bg)
    target.print(text, x + 3, y + 3, fg, image.font5)
}

// 0-4 bars from signal strength (about -42 dBm close, -100 dBm far)
function signalBars(): number {
    if (!isLinked()) return 0
    if (signal > -60) return 4
    if (signal > -70) return 3
    if (signal > -80) return 2
    if (signal > -90) return 1
    return 0
}

// ---------- screens ----------
function drawTypeScreen(target: Image) {
    header(target, "MASTER CONTROLLER")
    target.print("SELECT ROBOT", 8, 22, 11, image.font5)
    for (let t = 1; t <= 4; t++) {
        const y = 31 + (t - 1) * 17
        const sel = t == robotType
        if (sel) target.fillRect(6, y - 3, 148, 13, 5)
        target.print((sel ? "> " : "  ") + TYPE_NAMES[t], 12, y, sel ? 15 : 1, image.font8)
    }
    footer(target, "UP/DOWN choose  A: next")
}

function drawNumberScreen(target: Image) {
    header(target, TYPE_NAMES[robotType])
    target.print("ROBOT NUMBER", 8, 24, 11, image.font5)
    target.print("<", 44, 50, 5, image.font8)
    target.fillRect(62, 40, 36, 28, 12)
    target.print("" + robotNumber, 77, 50, 1, image.font8)
    target.print(">", 110, 50, 5, image.font8)
    target.print("robot shows \"" + TYPE_LETTER[robotType] + robotNumber + "\" at boot", 8, 82, 11, image.font5)
    footer(target, "L/R change A:go B:back")
}

function drawDriveScreen(target: Image) {
    const now = game.runtime()
    const linked = isLinked()
    const wrong = !linked && now - lastWrong < LINK_TIMEOUT_MS
    const blink = Math.idiv(now, 300) % 2 == 0

    // ---- header: robot, signal bars, link badge ----
    target.print(TYPE_NAMES[robotType] + " " + TYPE_LETTER[robotType] + robotNumber, 4, 4, 1, image.font8)
    const bars = signalBars()
    if (!wrong) for (let i = 0; i < 4; i++) {
        const h = 3 + i * 2
        target.fillRect(96 + i * 3, 13 - h, 2, h, i < bars ? 7 : 12)
    }
    if (wrong) badge(target, 101, 2, 57, "WRONG BOT", 4, 15)
    else if (linked) badge(target, 112, 2, 46, " LINK", 7, 15)
    else badge(target, 112, 2, 46, "NO LINK", 2, 15)
    target.drawLine(0, 16, 160, 16, 12)

    // ---- D-pad mirror ----
    const cx = 10, cy = 22
    const up = drive == FWD || drive == FWD_L || drive == FWD_R || drive == DIAG_FL || drive == DIAG_FR
    const dn = drive == BACK || drive == BACK_L || drive == BACK_R || drive == DIAG_BL || drive == DIAG_BR
    const lf = drive == LEFT || drive == FWD_L || drive == BACK_L || drive == SLIDE_L || drive == DIAG_FL || drive == DIAG_BL
    const rt = drive == RIGHT || drive == FWD_R || drive == BACK_R || drive == SLIDE_R || drive == DIAG_FR || drive == DIAG_BR
    pad(target, cx + 20, cy, "^", up)
    pad(target, cx + 20, cy + 40, "v", dn)
    pad(target, cx, cy + 20, "<", lf)
    pad(target, cx + 40, cy + 20, ">", rt)
    target.fillRect(cx + 20, cy + 20, 18, 18, drive == STOP ? 2 : (drive == ATTACK ? 4 : 12))
    target.drawRect(cx + 20, cy + 20, 18, 18, 1)

    // ---- banner under the D-pad (most important first) ----
    if (now < resetUntil) {
        target.fillRect(4, 84, 70, 13, 2)
        target.print("RESET!", 8, 87, 1, image.font8)
    } else if (robotType == T_SUMO && now - lastEdge < EDGE_SHOW_MS) {
        target.fillRect(4, 84, 70, 13, 4)
        target.print("EDGE!", 8, 87, 15, image.font8)
    } else if (robotType == T_TINY && linked && (flags & F_OBSTACLE) != 0) {
        target.fillRect(4, 84, 70, 13, blink ? 2 : 4)
        target.print("OBSTACLE!", 6, 87, 15, image.font5)
    } else if (drive == ATTACK) {
        target.fillRect(4, 84, 70, 13, blink ? 2 : 4)
        target.print("ATTACK!", 8, 87, 1, image.font8)
    } else {
        target.print(DRIVE_NAMES[drive], 6, 88, 5, image.font5)
    }

    // ---- speed: 10 segments ----
    target.print("SPEED", 80, 20, 11, image.font5)
    for (let i = 0; i < 10; i++) {
        target.fillRect(80 + i * 7, 27, 5, 9, i < Math.idiv(speed, 10) ? 7 : 12)
    }
    target.print(speed + "%", 80, 39, 1, image.font8)
    if (speed == 0) target.print("STOPPED", 110, 40, 2, image.font5)

    // ---- robot-specific ----
    if (robotType == T_REKA) {
        let d = "--"
        if (linked && distCm != NA) d = distCm >= 255 ? "far" : distCm + "cm"
        target.print("DISTANCE", 80, 52, 11, image.font5)
        target.print(d, 80, 60, 1, image.font8)
        const open = linked && (flags & F_CLAW_OPEN) != 0
        target.print("CLAW", 80, 74, 11, image.font5)
        badge(target, 80, 81, 44, open ? "OPEN" : "CLOSED", open ? 5 : 11, 15)
    } else if (robotType == T_MOTION) {
        target.print("MODE", 80, 52, 11, image.font5)
        badge(target, 80, 60, 48, strafe ? "STRAFE" : "TANK", strafe ? 9 : 11, 15)
    } else if (robotType == T_TINY) {
        let d = "--"
        if (linked && distCm != NA) d = distCm >= 255 ? "far" : distCm + "cm"
        target.print("DISTANCE", 80, 52, 11, image.font5)
        target.print(d, 80, 60, 1, image.font8)
        const on = linked && (flags & F_LIGHT_ON) != 0
        target.print("LIGHTS", 80, 74, 11, image.font5)
        badge(target, 80, 81, 44, on ? "ON" : "OFF", on ? 5 : 11, 15)
    } else {
        const atk = linked && (flags & F_ATTACK) != 0
        target.print("MODE", 80, 52, 11, image.font5)
        badge(target, 80, 60, 48, atk ? "ATTACK" : "MANUAL", atk ? 2 : 11, atk ? 1 : 15)
    }

    // ---- help line ----
    if (robotType == T_MOTION) footer(target, "A:+10 B:-10 A+B:mode")
    else if (robotType == T_REKA) footer(target, "A:+10 B:-10 A+B:claw")
    else if (robotType == T_TINY) footer(target, "A:+10 B:-10 A+B:lights")
    else footer(target, "A:+10 B:-10 hold A+B:atk")
}

scene.createRenderable(0, (target: Image, camera: scene.Camera) => {
    if (uiScreen == SCR_TYPE) drawTypeScreen(target)
    else if (uiScreen == SCR_NUMBER) drawNumberScreen(target)
    else drawDriveScreen(target)
})
