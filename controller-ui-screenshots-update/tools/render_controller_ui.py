# Usage: python3 tools/render_controller_ui.py docs/images   (needs Pillow + DejaVu Sans Mono)
# Renders the ARCADE:BIT controller UI exactly as drawn by controllerN_arcadebit.ts
# (160x120 MakeCode Arcade screen, default palette, font8/font5 cell sizes), scaled 4x.
import sys
from PIL import Image, ImageDraw, ImageFont
S = 4
PAL = {1:(255,255,255),2:(255,33,33),5:(255,246,9),7:(120,220,82),11:(164,131,159),12:(92,64,108),15:(0,0,0)}
F8 = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf", 9*S)
F5 = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf", 6*S)
NAMES = ["STOP","FORWARD","REVERSE","SPIN LEFT","SPIN RIGHT","FWD-LEFT","FWD-RIGHT","REV-LEFT","REV-RIGHT"]

def render(title, linked, drive, speed, path):
    im = Image.new("RGB", (160*S, 120*S), PAL[15]); d = ImageDraw.Draw(im)
    def fill(x,y,w,h,c): d.rectangle([x*S,y*S,(x+w)*S-1,(y+h)*S-1], fill=PAL[c])
    def rect(x,y,w,h,c):
        fill(x,y,w,1,c); fill(x,y+h-1,w,1,c); fill(x,y,1,h,c); fill(x+w-1,y,1,h,c)
    def line(x0,y,x1,c): fill(x0,y,x1-x0,1,c)
    def text(t,x,y,c,big):
        f, ch = (F8,8) if big else (F5,5)
        for i,k in enumerate(t):   # one 6-px cell per character, like Arcade fonts
            cx = (x+i*6)*S
            if cx >= 160*S: break  # Arcade clips at the screen edge
            base = (y + (7 if big else 5)) * S      # common baseline for the row
            d.text((cx + 3*S, base), k, font=f, fill=PAL[c], anchor="ms")
    text(title,4,4,1,True)
    fill(112,2,46,12, 7 if linked else 2)
    text(" LINK" if linked else "NO LINK",115,4,15,False)
    line(0,16,160,12)
    cx,cy = 22,32
    up = drive in (1,5,6); dn = drive in (2,7,8); lf = drive in (3,5,7); rt = drive in (4,6,8)
    def pad(x,y,l,on):
        fill(x,y,18,18,5 if on else 12); rect(x,y,18,18,1); text(l,x+6,y+5,15 if on else 1,True)
    pad(cx+20,cy,"^",up); pad(cx+20,cy+40,"v",dn); pad(cx,cy+20,"<",lf); pad(cx+40,cy+20,">",rt)
    fill(cx+20,cy+20,18,18, 2 if drive==0 else 12); rect(cx+20,cy+20,18,18,1)
    text("MODE",92,26,11,False); text(NAMES[drive],92,34,5,True)
    text("SPEED",92,54,11,False); rect(92,62,64,10,1)
    w = int(speed/255*62)
    if w: fill(93,63,w,8,7)
    text(f"{round(speed*100/255)}%",92,76,1,True)
    line(0,104,160,12)
    text("D-PAD drive A:spd+ B:spd-",4,109,11,False)
    im.save(path)

out = sys.argv[1]
render("REKA:BIT DRIVE", False, 0, 150, f"{out}/controller1-ui-no-link.png")
render("REKA:BIT DRIVE", True, 1, 150, f"{out}/controller1-ui-forward.png")
render("REKA:BIT DRIVE", True, 4, 200, f"{out}/controller1-ui-spin-right.png")
render("ROBOT 2 DRIVE", True, 5, 255, f"{out}/controller2-ui-fwd-left.png")
