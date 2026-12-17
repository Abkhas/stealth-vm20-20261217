#!/usr/bin/env python3
"""Render 4 screenshots 1024x640. Clean hierarchy: one headline bar,
one scene, one NEXT MOVE strip, one footer line. No side rail."""
import math
from PIL import Image, ImageDraw, ImageFont

W, H = 1024, 640
INK = (29, 39, 51); PAPER = (255, 250, 240); CREAM = (244, 234, 210)
TEAL = (20, 102, 107); SHADOW = (43, 74, 94); ORANGE = (232, 112, 42)
RED = (199, 62, 46); GOLD = (217, 164, 65); STONE = (216, 201, 163)
HEDGE = (62, 125, 78); WATER = (127, 179, 176); SKIN = (232, 185, 141)
FB = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FR = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

def f(size, bold=True):
    return ImageFont.truetype(FB if bold else FR, size)

def pill(d, cx, cy, text, size=16, bg=PAPER, fg=INK):
    font = f(size)
    tw = d.textlength(text, font=font)
    d.rounded_rectangle([cx - tw/2 - 11, cy - size*0.85,
                         cx + tw/2 + 11, cy + size*0.85],
                        radius=size*0.85, fill=bg, outline=INK, width=2)
    d.text((cx, cy), text, font=font, fill=fg, anchor="mm")

def figure(d, x, y, coat, hat, s=1.25, ghost=False):
    if ghost:
        coat, hat = (150, 175, 180), (120, 145, 155)
    d.ellipse([x-22*s, y+30*s, x+22*s, y+40*s], fill=(190, 178, 150))
    d.rounded_rectangle([x-16*s, y-10*s, x+16*s, y+34*s], radius=11*s,
                        fill=coat, outline=INK, width=3)
    d.line([x-14*s, y+2*s, x-26*s, y+20*s], fill=coat, width=int(8*s))
    d.line([x+14*s, y+2*s, x+26*s, y+20*s], fill=coat, width=int(8*s))
    d.rectangle([x-16*s, y+16*s, x+16*s, y+22*s], fill=GOLD)
    d.ellipse([x-13*s, y-34*s, x+13*s, y-8*s], fill=SKIN,
              outline=INK, width=3)
    d.rounded_rectangle([x-19*s, y-42*s, x+19*s, y-30*s], radius=5*s,
                        fill=hat, outline=INK, width=3)

def cone(img, x, y, ang, reach, half, color, alpha=78):
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(ov)
    pts = [(x, y)] + [(x + reach*math.cos(ang + half*(i/12*2-1)),
                       y + reach*math.sin(ang + half*(i/12*2-1)))
                      for i in range(13)]
    od.polygon(pts, fill=color + (alpha,))
    img.paste(Image.alpha_composite(img.convert("RGBA"), ov).convert("RGB"),
              (0, 0))
    return ImageDraw.Draw(img)

def scene(dark=False, hour_label="First Light", echo="3.5s"):
    img = Image.new("RGB", (W, H), (46, 52, 72) if dark else CREAM)
    d = ImageDraw.Draw(img)
    cx, cy = 512, 318
    ring = (69, 78, 110) if dark else STONE
    for r in (86, 162, 238):
        d.ellipse([cx-r, cy-r*0.82, cx+r, cy+r*0.82], outline=ring, width=9)
    for i in range(12):
        a = i * math.pi / 6
        x, y = cx + 238*math.cos(a), cy + 195*math.sin(a)
        d.ellipse([x-6, y-6, x+6, y+6], fill=TEAL if not dark else GOLD)
    # Turning shadow band (the moving shade, in our own form).
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(ov)
    od.polygon([(cx, cy-24), (1024, 128), (1024, 372), (cx, cy+24)],
               fill=SHADOW + (118 if not dark else 150,))
    img = Image.alpha_composite(img.convert("RGBA"), ov).convert("RGB")
    d = ImageDraw.Draw(img)
    # Few big blockers only.
    for (x, y, w, h, c) in [(84, 150, 150, 46, HEDGE),
                            (790, 132, 150, 46, HEDGE),
                            (104, 438, 160, 48, STONE),
                            (758, 452, 168, 48, WATER)]:
        d.rounded_rectangle([x, y, x+w, y+h], radius=10, fill=c,
                            outline=INK, width=3)
    # Clean props: two stalls, trees, crates.
    for (x, y) in [(70, 300)]:
        d.rounded_rectangle([x, y, x+74, y+52], radius=6, fill=STONE,
                            outline=INK, width=3)
        for i in range(4):
            d.polygon([(x+i*19, y), (x+i*19+19, y), (x+i*19+12, y-22),
                       (x+i*19-7, y-22)],
                      fill=ORANGE if i % 2 else PAPER, outline=INK, width=2)
    for (x, y) in [(262, 178)]:
        d.ellipse([x-30, y-30, x+30, y+30], fill=HEDGE, outline=INK, width=3)
        d.ellipse([x-18, y-38, x+18, y-2], fill=(84, 148, 96),
                   outline=INK, width=2)
    for (x, y) in [(618, 470), (652, 470), (635, 436)]:
        d.rounded_rectangle([x, y, x+32, y+32], radius=4, fill=(176, 132, 82),
                            outline=INK, width=3)
    # Gnomon + bell.
    d.polygon([(cx-38, cy+34), (cx+46, cy+34), (cx+6, cy-64)],
              fill=GOLD, outline=INK, width=3)
    d.ellipse([cx-24, cy-118, cx+24, cy-70], fill=GOLD, outline=INK, width=3)
    pill(d, cx+86, cy-96, "bell $500", 16)
    return img

def header(d, title, right, right_bg=RED):
    d.rectangle([0, 0, W, 66], fill=INK)
    d.text((24, 33), title, font=f(27), fill=PAPER, anchor="lm")
    pill(d, W-128, 33, right, 19, bg=right_bg, fg=PAPER)

def footer(d, options, line):
    d.rectangle([0, 528, W, H], fill=INK)
    d.text((24, 550), "NEXT MOVE", font=f(17), fill=GOLD, anchor="lm")
    for i, (head, sub) in enumerate(options):
        x = 24 + i * 336
        d.ellipse([x, 564, x+30, 594], fill=ORANGE, outline=PAPER, width=2)
        d.text((x+15, 579), str(i+1), font=f(17), fill=PAPER, anchor="mm")
        d.text((x+40, 572), head, font=f(17), fill=PAPER, anchor="lm")
        d.text((x+40, 594), sub, font=f(14, False), fill=(205, 214, 224),
               anchor="lm")
    d.text((24, 622), line, font=f(14), fill=(205, 214, 224), anchor="lm")

FOOT = ("36 courts x 4 sun-hours = 144 levels · 432 medals · "
        "9 districts · 10 warden kinds · bot 144/144 unseen")

def cover():
    img = scene()
    d = ImageDraw.Draw(img)
    # Cones first (only three, to keep one glance path).
    d = cone(img, 742, 238, math.pi*0.94, 215, 0.44, ORANGE)
    d = cone(img, 420, 210, math.pi/2, 185, 0.40, ORANGE)
    d = cone(img, 300, 392, -0.5, 180, 0.44, RED, alpha=62)
    # Echo ghost + rings where Ansel hunts.
    for r in (22, 40, 58):
        d.ellipse([356-r, 330-r*0.7, 356+r, 330+r*0.7], outline=RED, width=3)
    figure(d, 356, 316, TEAL, TEAL, ghost=True)
    # Wardens, big, named, with timers.
    figure(d, 742, 238, RED, INK)
    pill(d, 742, 168, "Captain Sorrel Vane · turns 0.4s", 16)
    figure(d, 420, 210, TEAL, INK)
    pill(d, 420, 140, "Tove · watching, fixed cone", 15)
    figure(d, 300, 392, TEAL, INK)
    pill(d, 300, 462, "Ansel · searching 38%, losing you", 15)
    figure(d, 168, 258, TEAL, GOLD)
    pill(d, 168, 196, "Bram · dozing, wakes 4.0s", 15)
    figure(d, 872, 410, TEAL, INK)
    pill(d, 842, 342, "Mireille · shadow edge 6.0s", 15)
    # Player inside the shadow band, carrying the bell.
    figure(d, 648, 392, ORANGE, TEAL, s=1.4)
    d.ellipse([676, 372, 706, 402], fill=GOLD, outline=INK, width=3)
    pill(d, 648, 468, "you · $500 bell · shadow leaves 6.0s", 16,
         bg=INK, fg=PAPER)
    pill(d, 852, 292, "turning shadow: unseen inside", 14, bg=SHADOW, fg=PAPER)
    pill(d, 318, 252, "your echo knocks here in 1.2s", 15, bg=RED, fg=PAPER)
    header(d, "WHEN THE SHADOW TURNS",
           "NEAR MISS 86% ↓")
    d.text((24, 92), "Echo knocks 3.5s late — wardens answer it, not you.",
           font=f(20), fill=INK, anchor="lm")
    d.text((24, 120), "Level 73/144 · Sundial Court · First Light · purse $118",
           font=f(15, False), fill=TEAL, anchor="lm")
    footer(d, [
        ("Sprint the dial in 4s", "echo 2.5s behind you · seen +0%"),
        ("Crouch silent 11s", "lose the $60 medal, keep the bell"),
        ("Pebble the canal $18", "Sorrel hunts the wrong bank +2s"),
    ], FOOT)
    img.save("screenshots/1-when-the-shadow-turns.png")

def last_bell():
    img = scene(dark=True)
    d = ImageDraw.Draw(img)
    d = cone(img, 700, 250, math.pi, 240, 0.44, ORANGE, alpha=92)
    d = cone(img, 330, 380, -0.4, 210, 0.44, RED, alpha=70)
    figure(d, 700, 250, RED, INK)
    pill(d, 700, 182, "Captain Sorrel Vane · turns 0.2s", 16)
    figure(d, 330, 380, TEAL, INK)
    pill(d, 330, 450, "Ansel · searching 71%", 15)
    figure(d, 600, 420, ORANGE, TEAL, s=1.4)
    pill(d, 600, 492, "you · echo now 2.2s · shadow leaves 2.0s", 16,
         bg=INK, fg=PAPER)
    header(d, "LAST BELL — the same court, harder",
           "DETECTION 64% ↑")
    d.text((24, 92),
           "Each sun-hour shortens the echo: 3.5s → 3.0s → 2.6s → 2.2s.",
           font=f(21), fill=PAPER, anchor="lm")
    footer(d, [
        ("Ride the shadow edge", "unseen in a cone, band sweeps 15°"),
        ("Muffle wraps $26", "8s silent, crouch speed only"),
        ("Borrowed sandals $52", "5s silent sprint, then a squeak"),
    ], FOOT)
    img.save("screenshots/2-last-bell.png")

def almanac():
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    header(d, "COURT ALMANAC", "144 LEVELS", right_bg=TEAL)
    d.text((24, 96),
           "36 courts x 4 sun-hours · 9 districts · 10 warden kinds · "
           "663 shifts · 933 hides", font=f(18), fill=INK, anchor="lm")
    districts = ["Gnomon Steps", "Marble Hours", "Quiet Meridian",
                 "Copper Courts", "Shadow Market", "Bellshadow Row",
                 "Turning Garden", "Solstice Yards", "Vane's Court"]
    for i in range(144):
        x = 24 + (i % 24) * 40
        y = 128 + (i // 24) * 56
        c = ORANGE if i == 72 else (STONE if i % 4 else TEAL)
        d.rounded_rectangle([x, y, x+34, y+46], radius=7, fill=c,
                            outline=INK, width=2)
        d.text((x+17, y+23), str(i+1), font=f(13),
               fill=PAPER if i % 4 == 0 or i == 72 else INK, anchor="mm")
    d.text((24, 492), " · ".join(districts), font=f(12, False),
           fill=TEAL, anchor="lm")
    footer(d, [
        ("Bot proof 144/144", "never noticed, worst peak 69%"),
        ("Bot spent $4,472", "pebbles, muffles, priced routes"),
        ("432 medals", "finish · unseen · under par"),
    ], FOOT)
    img.save("screenshots/3-court-almanac.png")

def debrief():
    img = scene()
    d = ImageDraw.Draw(img)
    # Route: dashed path + where she searched.
    pts = [(120, 500), (300, 430), (430, 360), (560, 330),
           (700, 380), (880, 470)]
    for a, b in zip(pts, pts[1:]):
        for t in range(0, 10, 2):
            x = a[0] + (b[0]-a[0]) * t/10
            y = a[1] + (b[1]-a[1]) * t/10
            d.ellipse([x-4, y-4, x+4, y+4], fill=TEAL)
    for r in (24, 44):
        d.ellipse([356-r, 330-r*0.7, 356+r, 330+r*0.7], outline=RED, width=3)
    figure(d, 300, 392, TEAL, INK)
    pill(d, 300, 462, "Ansel searched here — you, 3.5s ago", 15,
         bg=RED, fg=PAPER)
    figure(d, 880, 470, ORANGE, TEAL, s=1.4)
    pill(d, 880, 402, "you · bell $500 kept", 16, bg=INK, fg=PAPER)
    header(d, "UNSEEN — Grade S", "PEAK 58%", right_bg=TEAL)
    d.text((24, 92),
           "Where she thought you were is where you were 3.5 seconds ago.",
           font=f(21), fill=INK, anchor="lm")
    footer(d, [
        ("3 medals earned", "finish · unseen · under par"),
        ("Spent $18 of $118", "one pebble, wrong bank"),
        ("Next: level 74, Noon", "echo 3.0s, cones +12%"),
    ], FOOT)
    img.save("screenshots/4-unseen-debrief.png")

if __name__ == "__main__":
    cover(); last_bell(); almanac(); debrief()
    print("rendered 4 screenshots")
