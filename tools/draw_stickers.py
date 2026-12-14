"""Draws CatCut's picture stickers. Original vector-style artwork."""
import math, os, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

S = 4  # supersample
N = 400
B = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
R = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'

def font(size, bold=True):
    return ImageFont.truetype(B if bold else R, int(size * S))

def P(*xy):
    return [v * S for v in xy]

class Art:
    def __init__(self):
        self.im = Image.new('RGBA', (N * S, N * S), (0, 0, 0, 0))
        self.d = ImageDraw.Draw(self.im)
    def rr(self, box, r, fill, outline=None, w=0):
        self.d.rounded_rectangle(P(*box), r * S, fill=fill, outline=outline, width=int(w * S))
    def circle(self, cx, cy, r, fill, outline=None, w=0):
        self.d.ellipse(P(cx - r, cy - r, cx + r, cy + r), fill=fill, outline=outline, width=int(w * S))
    def poly(self, pts, fill):
        self.d.polygon([(x * S, y * S) for x, y in pts], fill=fill)
    def line(self, pts, fill, w):
        self.d.line([(x * S, y * S) for x, y in pts], fill=fill, width=int(w * S), joint='curve')
        for x, y in (pts[0], pts[-1]):
            self.circle(x, y, w / 2, fill)
    def text(self, cx, cy, s, size, fill, bold=True, anchor='mm'):
        self.d.text((cx * S, cy * S), s, font=font(size, bold), fill=fill, anchor=anchor)
    def text_fit(self, cx, cy, s, size, fill, maxw, bold=True, anchor='mm'):
        while size > 8 and self.d.textlength(s, font=font(size, bold)) > maxw * S:
            size -= 1
        self.text(cx, cy, s, size, fill, bold, anchor)
    def shadow(self, radius=6, alpha=90, dy=6):
        a = self.im.split()[3]
        sh = Image.new('RGBA', self.im.size, (0, 0, 0, 0))
        sh.putalpha(a.point(lambda v: v * alpha // 255))
        sh = sh.filter(ImageFilter.GaussianBlur(radius * S))
        base = Image.new('RGBA', self.im.size, (0, 0, 0, 0))
        base.alpha_composite(sh, (0, int(dy * S)))
        base.alpha_composite(self.im)
        self.im = base
        self.d = ImageDraw.Draw(self.im)
    def save(self, path):
        out = self.im.resize((N, N), Image.LANCZOS)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        out.save(path, optimize=True)

# ---- symbols -------------------------------------------------------------
def heart(a, cx, cy, s, fill):
    pts = []
    for i in range(120):
        t = math.pi * 2 * i / 120
        x = 16 * math.sin(t) ** 3
        y = 13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)
        pts.append((cx + x * s / 34, cy - y * s / 34))
    a.poly(pts, fill)

def bubble(a, cx, cy, s, fill, dots=None):
    w, h = s, s * .78
    a.rr((cx - w/2, cy - h/2, cx + w/2, cy + h/2), s * .28, fill)
    a.poly([(cx - w*.22, cy + h/2 - 2), (cx - w*.38, cy + h/2 + s*.24), (cx - w*.02, cy + h/2 - 2)], fill)
    if dots:
        for k in (-1, 0, 1):
            a.circle(cx + k * s * .24, cy, s * .07, dots)

def share_arrow(a, cx, cy, s, fill):
    # curved forward arrow
    w = s * .16
    pts = []
    for i in range(21):
        t = math.pi * (1 - i / 40)
        pts.append((cx - s*.05 + math.cos(t) * s*.38, cy + s*.38 - math.sin(t) * s*.48))
    pts = [(x, y) for x, y in pts]
    a.line(pts, fill, w)
    tip = (cx + s*.5, cy - s*.1)
    a.poly([(pts[-1][0] - 1, pts[-1][1] - s*.26), tip, (pts[-1][0] - 1, pts[-1][1] + s*.26)], fill)

def thumb(a, cx, cy, s, fill, cuff=None):
    # thumbs-up hand, s = overall height
    u = s / 100
    x0, y0 = cx - 50*u, cy - 50*u
    def X(v): return x0 + v*u
    def Y(v): return y0 + v*u
    # thumb
    a.poly([(X(30), Y(46)), (X(44), Y(10)), (X(52), Y(6)), (X(58), Y(12)), (X(57), Y(30)), (X(54), Y(42))], fill)
    a.circle(X(51), Y(11), 7*u, fill)
    # fingers block
    a.rr((X(28), Y(40), X(82), Y(96)), 10*u, fill)
    for k, top in enumerate((40, 54, 68, 82)):
        a.rr((X(62), Y(top), X(90), Y(top + 15)), 7.5*u, fill)
    # finger separations
    for top in (54, 68, 82):
        a.line([(X(66), Y(top)), (X(86), Y(top))], (0, 0, 0, 55), 1.4*u)
    if cuff:
        a.rr((X(8), Y(42), X(25), Y(98)), 4*u, cuff)

def cursor(a, x, y, s=1.0, fill=(255, 255, 255, 255)):
    pts = [(0, 0), (0, 34), (9, 26), (15, 40), (21, 37), (15, 24), (27, 24)]
    a.d.polygon([((x + px*s) * S, (y + py*s) * S) for px, py in pts], fill=fill,
                 outline=(20, 20, 24, 255), width=int(2.5 * S))

def play_tri(a, cx, cy, s, fill):
    a.poly([(cx - s*.38, cy - s*.5), (cx - s*.38, cy + s*.5), (cx + s*.5, cy)], fill)

def bell(a, cx, cy, s, fill):
    u = s / 100
    a.circle(cx, cy - 40*u, 7*u, fill)
    a.poly([(cx - 30*u, cy + 22*u), (cx - 28*u, cy - 10*u)] +
           [(cx + math.cos(math.pi + math.pi*i/20)*28*u, cy - 10*u + math.sin(math.pi + math.pi*i/20)*28*u) for i in range(21)] +
           [(cx + 28*u, cy - 10*u), (cx + 30*u, cy + 22*u)], fill)
    a.rr((cx - 42*u, cy + 18*u, cx + 42*u, cy + 30*u), 6*u, fill)
    a.circle(cx, cy + 38*u, 10*u, fill)

def pin(a, cx, cy, s, fill, hole):
    u = s / 100
    a.circle(cx, cy - 15*u, 32*u, fill)
    a.poly([(cx - 28*u, cy - 1*u), (cx, cy + 48*u), (cx + 28*u, cy - 1*u)], fill)
    a.circle(cx, cy - 15*u, 13*u, hole)

def check(a, cx, cy, s, fill, w):
    a.line([(cx - s*.32, cy + s*.02), (cx - s*.08, cy + s*.26), (cx + s*.34, cy - s*.24)], fill, w)

def link(a, cx, cy, s, fill, w):
    for dx in (-1, 1):
        box = (cx - s*.34 + dx*s*.16, cy - s*.15, cx + s*.06 + dx*s*.16, cy + s*.15)
        a.d.rounded_rectangle(P(*box), s*.15*S, outline=fill, width=int(w*S))

def starburst(a, cx, cy, r1, r2, n, fill, rot=0):
    pts = []
    for i in range(n * 2):
        r = r1 if i % 2 == 0 else r2
        t = rot + math.pi * i / n
        pts.append((cx + math.cos(t) * r, cy + math.sin(t) * r))
    a.poly(pts, fill)

RED = (230, 33, 41, 255); WHITE = (255, 255, 255, 255); DARK = (28, 28, 32, 255)
YEL = (255, 196, 0, 255); BLUE = (40, 132, 232, 255); PINK = (240, 82, 124, 255)
GREEN = (48, 209, 88, 255); CYAN = (0, 200, 220, 255); PURPLE = (140, 80, 255, 255)
ORANGE = (255, 128, 0, 255); GREY = (70, 70, 78, 255)

def build(out):
    st = {}
    def save(name, art): art.save(f'{out}/{name}.png'); st[name] = True

    # ---- fixed versions of faulty icons ---------------------------------
    a = Art()  # social_cta: like, comment, share
    for i, (col, sym) in enumerate([(RED, 'heart'), (YEL, 'bubble'), (BLUE, 'share')]):
        cx = 92 + i * 108
        a.circle(cx, 200, 48, col)
        if sym == 'heart': heart(a, cx, 203, 52, WHITE)
        elif sym == 'bubble': bubble(a, cx, 196, 50, WHITE, dots=YEL)
        else: share_arrow(a, cx, 204, 54, WHITE)
    a.shadow(5, 70, 4)
    cursor(a, 300, 236, 1.4)
    save('icons/social_cta_v2', a)

    a = Art()  # share + comment pills
    a.rr((60, 110, 340, 186), 18, RED)
    share_arrow(a, 106, 150, 44, WHITE)
    a.text(222, 148, 'SHARE', 36, WHITE)
    a.rr((60, 214, 340, 290), 18, DARK)
    bubble(a, 106, 248, 40, WHITE, dots=DARK)
    a.text(228, 252, 'COMMENT', 32, WHITE)
    a.shadow(5, 80, 4)
    save('icons/share_comment_v2', a)

    a = Art()  # music player
    a.rr((30, 120, 370, 280), 26, (245, 245, 247, 255))
    a.circle(112, 200, 56, DARK); a.circle(112, 200, 40, (55, 55, 62, 255)); a.circle(112, 200, 12, CYAN)
    cx = 270
    a.circle(cx, 200, 30, DARK); play_tri(a, cx + 3, 200, 30, WHITE)
    for dx, flip in ((-68, -1), (68, 1)):
        x = cx + dx
        a.poly([(x - 13*flip, 186), (x - 13*flip, 214), (x + 7*flip, 200)], DARK)
        a.rr((x + 8*flip - 3, 186, x + 8*flip + 3, 214), 2, DARK)
    a.shadow(6, 80, 5)
    save('icons/music_player_v2', a)

    a = Art()  # now-playing card
    a.rr((20, 140, 380, 260), 22, (24, 24, 28, 245))
    a.circle(82, 200, 38, GREEN)
    a.line([(78, 216), (78, 182), (96, 178)], WHITE, 6); a.circle(72, 216, 9, WHITE)
    a.text_fit(134, 186, 'Your Song Title', 26, WHITE, 180, anchor='lm')
    a.text_fit(134, 218, 'Artist name', 20, (170, 170, 178, 255), 180, bold=False, anchor='lm')
    a.circle(340, 200, 22, (70, 70, 78, 255)); play_tri(a, 343, 200, 20, WHITE)
    a.shadow(6, 70, 5)
    save('icons/music_card_v2', a)

    a = Art()  # subscribe (red, play badge)
    a.rr((30, 150, 370, 240), 20, RED)
    a.circle(84, 195, 26, WHITE); play_tri(a, 87, 195, 22, RED)
    a.text_fit(236, 196, 'SUBSCRIBE', 38, WHITE, 230)
    a.shadow(5, 80, 4)
    cursor(a, 300, 214, 1.4)
    save('icons/subscribe_red_v2', a)

    a = Art()  # like circle
    a.circle(200, 190, 130, (40, 40, 46, 255))
    thumb(a, 200, 168, 140, RED)
    a.text(200, 278, 'Like', 34, WHITE, bold=False)
    a.shadow(6, 70, 5)
    save('icons/like_circle_v2', a)

    a = Art()  # like pink
    a.circle(200, 200, 140, PINK)
    thumb(a, 205, 196, 170, WHITE)
    a.shadow(6, 70, 5)
    cursor(a, 290, 270, 1.5)
    save('icons/like_pink_v2', a)

    # ---- new icons -------------------------------------------------------
    a = Art()  # notification bell
    a.circle(200, 200, 120, RED); bell(a, 200, 200, 150, WHITE)
    a.circle(282, 118, 34, YEL); a.text(282, 120, '1', 40, DARK)
    a.shadow(6, 70, 5); save('icons/bell_notify', a)

    a = Art()  # follow button
    a.rr((50, 150, 350, 250), 50, PINK)
    a.text(222, 201, 'Follow', 44, WHITE)
    a.rr((88, 192, 128, 208), 6, WHITE); a.rr((100, 180, 116, 220), 6, WHITE)
    a.shadow(5, 80, 4); cursor(a, 290, 224, 1.4); save('icons/follow_pink', a)

    a = Art()  # heart with count
    heart(a, 200, 180, 220, RED)
    a.rr((120, 270, 280, 330), 30, DARK); a.text(200, 301, '1.2K', 36, WHITE)
    a.shadow(6, 70, 5); save('icons/heart_count', a)

    a = Art()  # comment bubble
    bubble(a, 200, 190, 240, WHITE, dots=BLUE)
    a.shadow(8, 90, 6); save('icons/comment_bubble', a)

    a = Art()  # verified badge
    starburst(a, 200, 200, 130, 112, 16, BLUE)
    check(a, 200, 200, 150, WHITE, 26)
    a.shadow(6, 70, 5); save('icons/verified_badge', a)

    a = Art()  # location pin
    pin(a, 200, 190, 230, RED, WHITE)
    a.d.ellipse(P(140, 300, 260, 330), fill=(0, 0, 0, 70))
    save('icons/location_pin', a)

    a = Art()  # link in bio
    a.rr((30, 155, 370, 245), 45, WHITE)
    link(a, 96, 200, 70, DARK, 10)
    a.text(232, 201, 'Link in bio', 38, DARK)
    a.shadow(6, 80, 5); save('icons/link_in_bio', a)

    a = Art()  # swipe up
    for k, al in ((0, 255), (1, 170), (2, 90)):
        y = 140 + k * 46
        a.line([(150, y + 40), (200, y), (250, y + 40)], (255, 255, 255, al), 18)
    a.text(200, 320, 'SWIPE UP', 40, WHITE)
    a.shadow(5, 120, 3); save('icons/swipe_up', a)

    a = Art()  # play button
    a.circle(200, 200, 120, (255, 255, 255, 235)); play_tri(a, 212, 200, 120, RED)
    a.shadow(8, 90, 6); save('icons/play_button', a)

    a = Art()  # REC
    a.rr((70, 155, 330, 245), 18, (0, 0, 0, 170))
    a.circle(124, 200, 22, RED); a.text(222, 202, 'REC', 50, WHITE)
    save('icons/rec_dot', a)

    a = Art()  # LIVE
    a.rr((80, 160, 320, 240), 14, RED)
    a.circle(124, 200, 13, WHITE); a.text(222, 202, 'LIVE', 50, WHITE)
    a.shadow(5, 80, 4); save('icons/live_badge', a)

    a = Art()  # bookmark / save
    a.circle(200, 200, 120, YEL)
    a.poly([(150, 120), (250, 120), (250, 290), (200, 250), (150, 290)], WHITE)
    a.shadow(6, 70, 5); save('icons/save_bookmark', a)

    # ---- labels ----------------------------------------------------------
    def label(name, txt, bg, fg=WHITE, burst=False, rot=0, size=70, w=300):
        a = Art()
        if burst:
            starburst(a, 200, 200, 175, 135, 14, bg)
            a.text_fit(200, 204, txt, size, fg, 250)
        else:
            h = 120
            a.rr((200 - w/2, 200 - h/2, 200 + w/2, 200 + h/2), 26, bg)
            a.text_fit(200, 203, txt, size, fg, w - 40)
        a.shadow(6, 90, 5)
        if rot:
            a.im = a.im.rotate(rot, resample=Image.BICUBIC)
            a.d = ImageDraw.Draw(a.im)
        save(f'labels/{name}', a)

    label('new', 'NEW', RED, burst=True, size=84)
    label('sale', 'SALE', YEL, DARK, burst=True, size=80)
    label('wow', 'WOW!', PURPLE, burst=True, size=80, rot=8)
    label('omg', 'OMG', ORANGE, burst=True, size=88, rot=-8)
    label('part_2', 'PART 2', DARK, CYAN, size=74)
    label('wait_for_it', 'WAIT FOR IT…', WHITE, DARK, size=52, w=360)
    label('top_5', 'TOP 5', GREEN, DARK, size=80, rot=-5)
    label('before', 'BEFORE', GREY, size=70)
    label('after', 'AFTER', CYAN, DARK, size=74)
    label('like_share', 'LIKE & SHARE', PINK, size=48, w=370)
    label('free', 'FREE', GREEN, DARK, burst=True, size=80)
    label('tips', 'TIPS', BLUE, size=80)
    return st

if __name__ == '__main__':
    build(sys.argv[1])
