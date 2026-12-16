"""Render previews of the master controller screens.

Mirrors the drawing code in src/controller/controller_master_arcadebit.ts:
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


TYPE_NAMES = ["", "SUMO:BIT", "REKA:BIT", "MOTION:BIT"]
LETTER = ["", "S", "R", "M"]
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
    for k in range(1, 4):
        y = 34 + (k - 1) * 20
        s = k == sel
        if s:
            t.fillRect(6, y - 3, 148, 15, 5)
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


def drive_screen(rt, n, drive, speed, link="link", volts=None, edge=False, strafe=False):
    t = Scr()
    t.print("%s %s%d" % (TYPE_NAMES[rt], LETTER[rt], n), 4, 4, 1, 8)
    if link == "wrong":
        t.fillRect(100, 2, 58, 12, 4)
        t.print("WRONG BOT", 103, 5, 15, 5)
    else:
        linked = link == "link"
        t.fillRect(112, 2, 46, 12, 7 if linked else 2)
        t.print(" LINK" if linked else "NO LINK", 115, 5, 15, 5)
    t.drawLine(0, 16, 160, 16, 12)
    linked = link == "link"

    cx, cy = 10, 22
    up = drive in (1, 5, 6, 11, 12)
    dn = drive in (2, 7, 8, 13, 14)
    lf = drive in (3, 5, 7, 9, 11, 13)
    rtt = drive in (4, 6, 8, 10, 12, 14)
    pad(t, cx + 20, cy, "^", up)
    pad(t, cx + 20, cy + 40, "v", dn)
    pad(t, cx, cy + 20, "<", lf)
    pad(t, cx + 40, cy + 20, ">", rtt)
    t.fillRect(cx + 20, cy + 20, 18, 18, 2 if drive == 0 else 12)
    t.drawRect(cx + 20, cy + 20, 18, 18, 1)

    if rt == 1 and edge:
        t.fillRect(6, 84, 66, 13, 4)
        t.print("EDGE!", 10, 87, 15, 8)
    else:
        t.print(DRIVE_NAMES[drive], 6, 88, 5, 5)

    t.print("SPEED", 80, 22, 11, 5)
    segs = speed // 10
    for i in range(10):
        t.fillRect(80 + i * 7, 30, 5, 9, 7 if i < segs else 12)
    t.print("%d%%" % speed, 80, 43, 1, 8)
    if speed == 0:
        t.print("STOPPED", 108, 43, 2, 5)

    t.print("BATTERY", 80, 58, 11, 5)
    t.drawRect(80, 66, 60, 10, 1)
    t.fillRect(140, 69, 3, 4, 1)
    if linked and volts is not None and volts >= 0:
        p = max(0, min(100, round((volts - 6.0) * 100 / (8.4 - 6.0))))
        col = 7 if p > 50 else (5 if p >= 20 else 2)
        t.fillRect(81, 67, round(58 * p / 100), 8, col)
        t.print("%d%% %sV" % (p, ("%.1f" % volts).rstrip("0").rstrip(".")), 80, 80, 1, 5)
    elif linked and volts == -2:
        t.print("N/A", 80, 80, 11, 5)
    else:
        t.print("--", 80, 80, 11, 5)

    if rt == 3:
        t.fillRect(110, 88, 48, 11, 9 if strafe else 11)
        t.print("STRAFE" if strafe else "TANK", 114, 91, 15, 5)

    footer(t, "A:+10 B:-10 A+B:mode" if rt == 3 else "A:+10%  B:-10%")
    return t


out = sys.argv[1]
shots = {
    "master-1-select-robot.png": type_screen(1),
    "master-2-robot-number.png": number_screen(2, 2),
    "master-3-sumobit-forward.png": drive_screen(1, 1, 1, 70, volts=7.8),
    "master-4-sumobit-edge.png": drive_screen(1, 1, 1, 100, volts=7.6, edge=True),
    "master-5-rekabit-curve.png": drive_screen(2, 2, 5, 60, volts=7.2),
    "master-6-motionbit-strafe.png": drive_screen(3, 1, 9, 80, volts=-2, strafe=True),
    "master-7-motionbit-tank-low-batt.png": drive_screen(3, 1, 4, 50, volts=6.4),
    "master-8-no-link-stopped.png": drive_screen(2, 1, 0, 0, link="none"),
    "master-9-wrong-robot.png": drive_screen(1, 3, 0, 50, link="wrong"),
}
for name, scr in shots.items():
    scr.im.save(out + "/" + name)
    print(name)
