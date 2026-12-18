// =====================================================================
//  ARCADE:BIT REMOTE CONTROLLER 2  (micro:bit V2 + Cytron ARCADE:BIT)
//  Editor : https://arcade.makecode.com  -> New Project -> JavaScript tab
//  Needs  : Extensions -> search "radio" -> add it
//           (or add  "radio": "*"  to "dependencies" in pxt.json)
//           Cytron ARCADE:BIT extension (optional for this code):
//           Extensions -> paste github.com/CytronTechnologies/pxt-arcadebit
//  Download: pick the micro:bit V2 / ARCADE:BIT hardware option
//  Pairs with robot2_rekabit.ts ONLY (radio group 43)
//
//  Controls
//    D-pad          drive (hold). Up+Left / Up+Right etc. = curve
//    A              speed +
//    B              speed -
//  Packet sent every 100 ms:  drive*1000 + speed   (e.g. 1150 = forward @150)
//  Robot answers with 9999 -> "LINK" indicator on screen
// =====================================================================

const RADIO_GROUP = 43        // ROBOT 2 (robot 1 uses 42)
const SEND_MS = 100           // how often we transmit
const LINK_TIMEOUT_MS = 600   // no ack for this long = "NO LINK"
const SPEED_MIN = 50
const SPEED_MAX = 255
const SPEED_STEP = 25
const ACK = 9999

radio.setGroup(RADIO_GROUP)

// Drive codes (must match robot)
const STOP = 0, FWD = 1, BACK = 2, LEFT = 3, RIGHT = 4
const FWD_L = 5, FWD_R = 6, BACK_L = 7, BACK_R = 8
const DRIVE_NAMES = ["STOP", "FORWARD", "REVERSE", "SPIN LEFT", "SPIN RIGHT",
    "FWD-LEFT", "FWD-RIGHT", "REV-LEFT", "REV-RIGHT"]

let speed = 150
let drive = STOP
let lastAck = -100000

// ---------- buttons ----------
function changeSpeed(delta: number) {
    speed = Math.max(SPEED_MIN, Math.min(SPEED_MAX, speed + delta))
}
controller.A.onEvent(ControllerButtonEvent.Pressed, () => changeSpeed(SPEED_STEP))
controller.A.onEvent(ControllerButtonEvent.Repeated, () => changeSpeed(SPEED_STEP))
controller.B.onEvent(ControllerButtonEvent.Pressed, () => changeSpeed(-SPEED_STEP))
controller.B.onEvent(ControllerButtonEvent.Repeated, () => changeSpeed(-SPEED_STEP))

function readDrive(): number {
    const u = controller.up.isPressed()
    const d = controller.down.isPressed()
    const l = controller.left.isPressed()
    const r = controller.right.isPressed()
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
    drive = readDrive()
    radio.sendNumber(drive * 1000 + speed)
})

radio.onReceivedNumber((n: number) => {
    if (n == ACK) lastAck = game.runtime()
})

// ---------- UI (160 x 120 screen) ----------
// palette: 1 white, 2 red, 5 yellow, 7 green, 12 dark purple, 15 black
scene.setBackgroundColor(15)

function pad(target: Image, x: number, y: number, label: string, on: boolean) {
    target.fillRect(x, y, 18, 18, on ? 5 : 12)
    target.drawRect(x, y, 18, 18, 1)
    target.print(label, x + 6, y + 5, on ? 15 : 1, image.font8)
}

scene.createRenderable(0, (target: Image, camera: scene.Camera) => {
    const linked = game.runtime() - lastAck < LINK_TIMEOUT_MS

    // header
    target.print("ROBOT 2 DRIVE", 4, 4, 1, image.font8)
    target.fillRect(112, 2, 46, 12, linked ? 7 : 2)
    target.print(linked ? " LINK" : "NO LINK", 115, 4, 15, image.font5)
    target.drawLine(0, 16, 160, 16, 12)

    // D-pad mirror (lights up what you're pressing)
    const cx = 22, cy = 32
    const up = drive == FWD || drive == FWD_L || drive == FWD_R
    const dn = drive == BACK || drive == BACK_L || drive == BACK_R
    const lf = drive == LEFT || drive == FWD_L || drive == BACK_L
    const rt = drive == RIGHT || drive == FWD_R || drive == BACK_R
    pad(target, cx + 20, cy, "^", up)
    pad(target, cx + 20, cy + 40, "v", dn)
    pad(target, cx, cy + 20, "<", lf)
    pad(target, cx + 40, cy + 20, ">", rt)
    target.fillRect(cx + 20, cy + 20, 18, 18, drive == STOP ? 2 : 12)
    target.drawRect(cx + 20, cy + 20, 18, 18, 1)

    // state + speed
    target.print("MODE", 92, 26, 11, image.font5)
    target.print(DRIVE_NAMES[drive], 92, 34, 5, image.font8)

    target.print("SPEED", 92, 54, 11, image.font5)
    target.drawRect(92, 62, 64, 10, 1)
    const w = Math.floor((speed / SPEED_MAX) * 62)
    target.fillRect(93, 63, w, 8, 7)
    target.print(Math.round(speed * 100 / SPEED_MAX) + "%", 92, 76, 1, image.font8)

    // help line
    target.drawLine(0, 104, 160, 104, 12)
    target.print("D-PAD drive A:spd+ B:spd-", 4, 109, 11, image.font5)   // 25 chars x 6 px fits 160 px
})
