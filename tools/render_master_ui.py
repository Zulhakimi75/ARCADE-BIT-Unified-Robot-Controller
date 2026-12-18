"""Render previews of the master controller screens.

Mirrors the drawing code in controller_master_arcadebit.ts:
160x120 screen, MakeCode Arcade default palette, shown 4x larger.
Arcade fonts are 6 px per character; a monospace TTF stands in for them.
"""
import sys
from PIL import Image, ImageDraw, ImageFont

S = 4
PAL = {1: "#ffffff", 2: "#ff2121", 4: "#ff8135", 5: "#fff609", 7: "#78dc52",
       9: "#87f2ff", 11: "#a4839f", 12: "#5c406c", 15: "#000000"}
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf"
F8 = ImageFont.truetype(BOLD, 28)
F5 = ImageFont.truetype(BOLD, 19)


class Scr:
    def __init__(self):
        self.im = Image.new("RGB", (160 * S, 120 * S), PAL[15])
        self.d = ImageDraw.Draw(self.im)

    def fillRect(self, x, y, w, h, c):
        self.d.rectangle([x * S, y * S, (x + w) * S - 1, (y + h) * S - 1], fill=PAL[c])

    def drawRect(self, x, y, w, h, c):
        for (a, b, ww, hh) in [(x, y, w, 1), (x, y + h - 1, w, 1), (x, y, 1, h), (x + w - 1, y, 1, h)]:
            self.fillRect(a, b, ww, hh, c)

    def drawLine(self, x0, y0, x1, y1, c):
        self.fillRect(x0, y0, x1 - x0, 1, c)

    def print(self, text, x, y, c, font):
        f = F8 if font == 8 else F5
        top = y * S - (3 if font == 8 else 2)
        for i, ch in enumerate(text):
            self.d.text((x * S + i * 6 * S + 1, top), ch, fill=PAL[c], font=f)


TYPE_NAMES = ["", "SUMO:BIT", "REKA:BIT", "MOTION:BIT", "TINY:BIT"]
LETTER = ["", "S", "R", "M", "T"]
DRIVE_NAMES = ["STOP", "FORWARD", "REVERSE", "SPIN LEFT", "SPIN RIGHT",
               "FWD-LEFT", "FWD-RIGHT", "REV-LEFT", "REV-RIGHT",
               "SLIDE LEFT", "SLIDE RIGHT", "DIAG F-L", "DIAG F-R", "DIAG B-L", "DIAG B-R"]


def header(t, title):
    t.print(title, 4, 4, 1, 8)
    t.drawLine(0, 16, 160, 16, 12)


def footer(t, text):
    t.drawLine(0, 102, 160, 102, 12)
    t.print(text, 4, 108, 11, 5)


def pad(t, x, y, label, on):
    t.fillRect(x, y, 18, 18, 5 if on else 12)
    t.drawRect(x, y, 18, 18, 1)
    t.print(label, x + 6, y + 5, 15 if on else 1, 8)


def type_screen(sel):
    t = Scr()
    header(t, "MASTER CONTROLLER")
    t.print("SELECT ROBOT", 8, 24, 11, 5)
    for k in range(1, 5):
        y = 31 + (k - 1) * 17
        s = k == sel
        if s:
            t.fillRect(6, y - 3, 148, 13, 5)
        t.print(("> " if s else "  ") + TYPE_NAMES[k], 12, y, 15 if s else 1, 8)
    footer(t, "UP/DOWN choose  A: next")
    return t


def number_screen(rt, n):
    t = Scr()
    header(t, TYPE_NAMES[rt])
    t.print("ROBOT NUMBER", 8, 24, 11, 5)
    t.print("<", 44, 50, 5, 8)
    t.fillRect(62, 40, 36, 28, 12)
    t.print(str(n), 77, 50, 1, 8)
    t.print(">", 110, 50, 5, 8)
    t.print('robot shows "%s%d" at boot' % (LETTER[rt], n), 8, 82, 11, 5)
    footer(t, "L/R change A:go B:back")
    return t


def badge(t, x, y, w, text, bg, fg):
    t.fillRect(x, y, w, 11, bg)
    t.print(text, x + 3, y + 3, fg, 5)


def drive_screen(rt, n, drive, speed, link="link", dist=None,
                 claw_open=False, strafe=False, lights_on=False, signal=4, banner=None, blink=True):
    """dist: cm, 255 = far, None = no sensor; banner: reset/edge"""
    t = Scr()
    linked = link == "link"
    wrong = link == "wrong"
    t.print("%s %s%d" % (TYPE_NAMES[rt], LETTER[rt], n), 4, 4, 1, 8)
    bars = signal if linked else 0
    if not wrong:
        for i in range(4):
            h = 3 + i * 2
            t.fillRect(96 + i * 3, 13 - h, 2, h, 7 if i < bars else 12)
    if wrong:
        badge(t, 101, 2, 57, "WRONG BOT", 4, 15)
    elif linked:
        badge(t, 112, 2, 46, " LINK", 7, 15)
    else:
        badge(t, 112, 2, 46, "NO LINK", 2, 15)
    t.drawLine(0, 16, 160, 16, 12)

    cx, cy = 10, 22
    up = drive in (1, 5, 6, 11, 12)
    dn = drive in (2, 7, 8, 13, 14)
    lf = drive in (3, 5, 7, 9, 11, 13)
    rtt = drive in (4, 6, 8, 10, 12, 14)
    pad(t, cx + 20, cy, "^", up)
    pad(t, cx + 20, cy + 40, "v", dn)
    pad(t, cx, cy + 20, "<", lf)
    pad(t, cx + 40, cy + 20, ">", rtt)
    t.fillRect(cx + 20, cy + 20, 18, 18, 2 if drive == 0 else (4 if drive == 15 else 12))
    t.drawRect(cx + 20, cy + 20, 18, 18, 1)

    if banner == "reset":
        t.fillRect(4, 84, 70, 13, 2); t.print("RESET!", 8, 87, 1, 8)
    elif banner == "edge":
        t.fillRect(4, 84, 70, 13, 4); t.print("EDGE!", 8, 87, 15, 8)
    elif banner == "obstacle":
        t.fillRect(4, 84, 70, 13, 2 if blink else 4); t.print("OBSTACLE!", 6, 87, 15, 5)
    elif drive == 15:
        t.fillRect(4, 84, 70, 13, 2 if blink else 4); t.print("ATTACK!", 8, 87, 1, 8)
    else:
        t.print(DRIVE_NAMES[drive], 6, 88, 5, 5)

    t.print("SPEED", 80, 20, 11, 5)
    for i in range(10):
        t.fillRect(80 + i * 7, 27, 5, 9, 7 if i < speed // 10 else 12)
    t.print("%d%%" % speed, 80, 39, 1, 8)
    if speed == 0:
        t.print("STOPPED", 110, 40, 2, 5)

    if rt == 2:
        d = "--"
        if linked and dist is not None:
            d = "far" if dist >= 255 else "%dcm" % dist
        t.print("DISTANCE", 80, 52, 11, 5)
        t.print(d, 80, 60, 1, 8)
        op = linked and claw_open
        t.print("CLAW", 80, 74, 11, 5)
        badge(t, 80, 81, 44, "OPEN" if op else "CLOSED", 5 if op else 11, 15)
    elif rt == 3:
        t.print("MODE", 80, 52, 11, 5)
        badge(t, 80, 60, 48, "STRAFE" if strafe else "TANK", 9 if strafe else 11, 15)
    elif rt == 4:
        d = "--"
        if linked and dist is not None:
            d = "far" if dist >= 255 else "%dcm" % dist
        t.print("DISTANCE", 80, 52, 11, 5)
        t.print(d, 80, 60, 1, 8)
        on = linked and lights_on
        t.print("LIGHTS", 80, 74, 11, 5)
        badge(t, 80, 81, 44, "ON" if on else "OFF", 5 if on else 11, 15)
    else:
        atk = linked and drive == 15
        t.print("MODE", 80, 52, 11, 5)
        badge(t, 80, 60, 48, "ATTACK" if atk else "MANUAL", 2 if atk else 11, 1 if atk else 15)

    if rt == 3:
        footer(t, "A:+10 B:-10 A+B:mode")
    elif rt == 2:
        footer(t, "A:+10 B:-10 A+B:claw")
    elif rt == 4:
        footer(t, "A:+10 B:-10 A+B:lights")
    else:
        footer(t, "A:+10 B:-10 hold A+B:atk")
    return t


out = sys.argv[1]
shots = {
    "master-1-select-robot.png": type_screen(1),
    "master-2-robot-number.png": number_screen(2, 2),
    "master-3-sumobit-forward.png": drive_screen(1, 1, 1, 70, signal=4),
    "master-4-sumobit-edge.png": drive_screen(1, 1, 1, 100, banner="edge", signal=3),
    "master-5-rekabit-claw-open.png": drive_screen(2, 2, 1, 100, dist=23, claw_open=True, signal=4),
    "master-6-motionbit-strafe.png": drive_screen(3, 1, 9, 80, strafe=True, signal=3),
    "master-8-no-link-stopped.png": drive_screen(2, 1, 0, 0, link="none"),
    "master-9-wrong-robot.png": drive_screen(1, 3, 0, 50, link="wrong"),
    "master-10-sumobit-attack.png": drive_screen(1, 1, 15, 70, signal=4),
    "master-11-robot-reset.png": drive_screen(2, 1, 0, 50, dist=40, banner="reset", signal=1),
    "master-12-tinybit-forward.png": drive_screen(4, 1, 1, 70, dist=48, lights_on=True, signal=4),
    "master-13-tinybit-obstacle.png": drive_screen(4, 1, 1, 70, dist=6, banner="obstacle", signal=4),
}
for name, scr in shots.items():
    scr.im.save(out + "/" + name)
    print(name)
