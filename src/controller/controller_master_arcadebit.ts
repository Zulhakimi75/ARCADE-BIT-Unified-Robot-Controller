// =====================================================================
//  MASTER CONTROLLER  (micro:bit V2 + Cytron ARCADE:BIT)
//  One controller program for SUMO:BIT, REKA:BIT and MOTION:BIT robots.
//
//  Editor : https://arcade.makecode.com  -> New Project -> JavaScript tab
//  Needs  : Extensions -> search "radio" -> add it
//  Download: pick the micro:bit V2 / ARCADE:BIT hardware option
//
//  START-UP
//    1. Pick robot type   (UP/DOWN, A = next)
//    2. Pick robot number (LEFT/RIGHT 1-9, A = go, B = back)
//       Must match the number the robot shows at boot (S2, R1, M3 ...)
//    To pick another robot, press reset on the controller.
//
//  DRIVE
//    D-pad   drive (hold). Two directions = curve / diagonal
//    A       speed +10%      B   speed -10%     (0% - 100%)
//    A + B   MOTION:BIT only: switch TANK / STRAFE
//
//  RADIO
//    group = type*10 + number   (SUMO 11-19, REKA 21-29, MOTION 31-39)
//    controller -> robot : drive*1000 + speed%          e.g. 1070
//    robot -> controller : 1000000 + type*100000 + edge*10000 + volts*100
//                          (volts*100 = 9999 means no battery reading)
// =====================================================================

// ---------- robot types ----------
const T_SUMO = 1, T_REKA = 2, T_MOTION = 3
const TYPE_NAMES = ["", "SUMO:BIT", "REKA:BIT", "MOTION:BIT"]
const TYPE_LETTER = ["", "S", "R", "M"]

// Battery range per robot type, in volts: [empty, full]
// Default: 2x 18650 Li-ion in series (6.0 V empty, 8.4 V full).
// Change these if a robot uses other batteries (4x AA: 4.4 / 6.0).
const BATT_EMPTY = [0, 6.0, 6.0, 6.0]
const BATT_FULL = [0, 8.4, 8.4, 8.4]

// ---------- settings ----------
const SEND_MS = 100
const LINK_TIMEOUT_MS = 600
const EDGE_SHOW_MS = 800
const SPEED_STEP = 10
const STATUS_BASE = 1000000
const BATT_NA = 9999

// Drive codes (must match robots)
const STOP = 0, FWD = 1, BACK = 2, LEFT = 3, RIGHT = 4
const FWD_L = 5, FWD_R = 6, BACK_L = 7, BACK_R = 8
const SLIDE_L = 9, SLIDE_R = 10
const DIAG_FL = 11, DIAG_FR = 12, DIAG_BL = 13, DIAG_BR = 14
const DRIVE_NAMES = ["STOP", "FORWARD", "REVERSE", "SPIN LEFT", "SPIN RIGHT",
    "FWD-LEFT", "FWD-RIGHT", "REV-LEFT", "REV-RIGHT",
    "SLIDE LEFT", "SLIDE RIGHT", "DIAG F-L", "DIAG F-R", "DIAG B-L", "DIAG B-R"]

// ---------- state ----------
const SCR_TYPE = 0, SCR_NUMBER = 1, SCR_DRIVE = 2
let uiScreen = SCR_TYPE
let robotType = T_SUMO
let robotNumber = 1

let speed = 50          // percent
let drive = STOP
let strafe = false
let comboLatched = false

let lastAck = -100000
let lastWrong = -100000
let lastEdge = -100000
let volts = -1          // -1 = not received, -2 = robot has no reading

// ---------- menu + speed buttons ----------
controller.up.onEvent(ControllerButtonEvent.Pressed, () => {
    if (uiScreen == SCR_TYPE) robotType = robotType == 1 ? 3 : robotType - 1
})
controller.down.onEvent(ControllerButtonEvent.Pressed, () => {
    if (uiScreen == SCR_TYPE) robotType = robotType == 3 ? 1 : robotType + 1
})
controller.left.onEvent(ControllerButtonEvent.Pressed, () => {
    if (uiScreen == SCR_NUMBER) robotNumber = robotNumber == 1 ? 9 : robotNumber - 1
})
controller.right.onEvent(ControllerButtonEvent.Pressed, () => {
    if (uiScreen == SCR_NUMBER) robotNumber = robotNumber == 9 ? 1 : robotNumber + 1
})

function changeSpeed(delta: number) {
    speed = Math.max(0, Math.min(100, speed + delta))
}

controller.A.onEvent(ControllerButtonEvent.Pressed, () => {
    if (uiScreen == SCR_TYPE) uiScreen = SCR_NUMBER
    else if (uiScreen == SCR_NUMBER) {
        radio.setGroup(robotType * 10 + robotNumber)
        uiScreen = SCR_DRIVE
    }
    else changeSpeed(SPEED_STEP)
})
controller.A.onEvent(ControllerButtonEvent.Repeated, () => {
    if (uiScreen == SCR_DRIVE) changeSpeed(SPEED_STEP)
})
controller.B.onEvent(ControllerButtonEvent.Pressed, () => {
    if (uiScreen == SCR_NUMBER) uiScreen = SCR_TYPE
    else if (uiScreen == SCR_DRIVE) changeSpeed(-SPEED_STEP)
})
controller.B.onEvent(ControllerButtonEvent.Repeated, () => {
    if (uiScreen == SCR_DRIVE) changeSpeed(-SPEED_STEP)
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

// ---------- radio ----------
game.onUpdateInterval(SEND_MS, () => {
    if (uiScreen != SCR_DRIVE) return

    // A+B = TANK/STRAFE (MOTION:BIT only). The +10 and -10 cancel out.
    const both = controller.A.isPressed() && controller.B.isPressed()
    if (robotType == T_MOTION && both && !comboLatched) {
        strafe = !strafe
        music.playTone(strafe ? 880 : 440, 80)
    }
    comboLatched = both

    drive = readDrive()
    radio.sendNumber(drive * 1000 + speed)
})

radio.onReceivedNumber((n: number) => {
    if (n < STATUS_BASE) return                 // another controller's packet
    let rest = n - STATUS_BASE
    const type = Math.idiv(rest, 100000)
    rest = rest % 100000
    const edge = Math.idiv(rest, 10000)
    const vcode = rest % 10000

    if (type != robotType) { lastWrong = game.runtime(); return }
    lastAck = game.runtime()
    if (edge == 1) lastEdge = game.runtime()
    volts = vcode == BATT_NA ? -2 : vcode / 100
})

// ---------- drawing helpers ----------
// palette: 1 white, 2 red, 4 orange, 5 yellow, 7 green, 11 grey, 12 dark purple, 15 black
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

function battPercent(v: number): number {
    const e = BATT_EMPTY[robotType], f = BATT_FULL[robotType]
    return Math.max(0, Math.min(100, Math.round((v - e) * 100 / (f - e))))
}

// ---------- screens ----------
function drawTypeScreen(target: Image) {
    header(target, "MASTER CONTROLLER")
    target.print("SELECT ROBOT", 8, 24, 11, image.font5)
    for (let t = 1; t <= 3; t++) {
        const y = 34 + (t - 1) * 20
        const sel = t == robotType
        if (sel) target.fillRect(6, y - 3, 148, 15, 5)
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
    const linked = now - lastAck < LINK_TIMEOUT_MS
    const wrong = !linked && now - lastWrong < LINK_TIMEOUT_MS

    // header: robot + number + link badge
    target.print(TYPE_NAMES[robotType] + " " + TYPE_LETTER[robotType] + robotNumber, 4, 4, 1, image.font8)
    if (wrong) {
        target.fillRect(100, 2, 58, 12, 4)
        target.print("WRONG BOT", 103, 5, 15, image.font5)
    } else {
        target.fillRect(112, 2, 46, 12, linked ? 7 : 2)
        target.print(linked ? " LINK" : "NO LINK", 115, 5, 15, image.font5)
    }
    target.drawLine(0, 16, 160, 16, 12)

    // D-pad mirror
    const cx = 10, cy = 22
    const up = drive == FWD || drive == FWD_L || drive == FWD_R || drive == DIAG_FL || drive == DIAG_FR
    const dn = drive == BACK || drive == BACK_L || drive == BACK_R || drive == DIAG_BL || drive == DIAG_BR
    const lf = drive == LEFT || drive == FWD_L || drive == BACK_L || drive == SLIDE_L || drive == DIAG_FL || drive == DIAG_BL
    const rt = drive == RIGHT || drive == FWD_R || drive == BACK_R || drive == SLIDE_R || drive == DIAG_FR || drive == DIAG_BR
    pad(target, cx + 20, cy, "^", up)
    pad(target, cx + 20, cy + 40, "v", dn)
    pad(target, cx, cy + 20, "<", lf)
    pad(target, cx + 40, cy + 20, ">", rt)
    target.fillRect(cx + 20, cy + 20, 18, 18, drive == STOP ? 2 : 12)
    target.drawRect(cx + 20, cy + 20, 18, 18, 1)

    // current move (or edge warning)
    if (robotType == T_SUMO && now - lastEdge < EDGE_SHOW_MS) {
        target.fillRect(6, 84, 66, 13, 4)
        target.print("EDGE!", 10, 87, 15, image.font8)
    } else {
        target.print(DRIVE_NAMES[drive], 6, 88, 5, image.font5)
    }

    // speed: 10 segments
    target.print("SPEED", 80, 22, 11, image.font5)
    const segs = Math.idiv(speed, 10)
    for (let i = 0; i < 10; i++) {
        target.fillRect(80 + i * 7, 30, 5, 9, i < segs ? 7 : 12)
    }
    target.print(speed + "%", 80, 43, 1, image.font8)
    if (speed == 0) target.print("STOPPED", 108, 43, 2, image.font5)

    // battery
    target.print("BATTERY", 80, 58, 11, image.font5)
    target.drawRect(80, 66, 60, 10, 1)
    target.fillRect(140, 69, 3, 4, 1)
    if (linked && volts >= 0) {
        const p = battPercent(volts)
        const col = p > 50 ? 7 : (p >= 20 ? 5 : 2)
        target.fillRect(81, 67, Math.round(58 * p / 100), 8, col)
        target.print(p + "% " + (Math.round(volts * 10) / 10) + "V", 80, 80, 1, image.font5)
    } else if (linked && volts == -2) {
        target.print("N/A", 80, 80, 11, image.font5)
    } else {
        target.print("--", 80, 80, 11, image.font5)
    }

    // MOTION:BIT mode badge
    if (robotType == T_MOTION) {
        target.fillRect(110, 88, 48, 11, strafe ? 9 : 11)
        target.print(strafe ? "STRAFE" : "TANK", 114, 91, 15, image.font5)
    }

    footer(target, robotType == T_MOTION ? "A:+10 B:-10 A+B:mode" : "A:+10%  B:-10%")
}

scene.createRenderable(0, (target: Image, camera: scene.Camera) => {
    if (uiScreen == SCR_TYPE) drawTypeScreen(target)
    else if (uiScreen == SCR_NUMBER) drawNumberScreen(target)
    else drawDriveScreen(target)
})
