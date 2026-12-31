"""Draws the illustrations in art/. Change a color or a number, then run:  python3 scripts/draw-art.py"""
import math, random

BIO, LING, CULT, ARCH = '#1d5a40', '#9b2226', '#115b78', '#4a342b'   # same colors as css/style.css

def save(name, w, h, body, defs='', fit='xMaxYMid meet'):
    with open(f'art/{name}.svg', 'w') as f:
        f.write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" preserveAspectRatio="{fit}"><defs>{defs}</defs>{body}</svg>\n')

def frond(x, y, ang, length, curl, col, op=1):
    """One fern frond: a curved stem with leaflets on both sides."""
    leaf, a, n = '', ang, 34
    step, stem = length / n, f'M{x:.1f},{y:.1f}'
    for i in range(n):
        a += curl / n * (.4 + 1.6 * i / n)
        x += math.cos(a) * step; y += math.sin(a) * step
        stem += f'L{x:.1f},{y:.1f}'
        if i < 4: continue
        t = i / n
        l = length * .2 * math.sin(math.pi * min(1, t * .86 + .16)) ** .8
        for side in (1, -1):
            b = a + side * (1.18 - .35 * t); w = step * .44
            ex, ey = x + math.cos(b) * l, y + math.sin(b) * l
            mx, my, nx, ny = x + math.cos(b) * l * .45, y + math.sin(b) * l * .45, -math.sin(b) * w, math.cos(b) * w
            leaf += f'M{x:.1f},{y:.1f}Q{mx+nx:.1f},{my+ny:.1f} {ex:.1f},{ey:.1f}Q{mx-nx:.1f},{my-ny:.1f} {x:.1f},{y:.1f}Z'
    return f'<g opacity="{op}"><path d="{leaf}" fill="{col}"/><path d="{stem}" fill="none" stroke="{col}" stroke-width="2"/></g>'

def tree_fern(x, base, top, size, col, op=1):
    o = f'<path d="M{x-6} {base}L{x-4} {top}h8L{x+7} {base}Z" fill="{col}" opacity="{op}"/>'
    for ang, curl in ((-2.95, -1.1), (-.19, 1.1), (-2.55, -1.3), (-.59, 1.3), (-2.1, -1.2), (-1.04, 1.2), (-1.62, .5)):
        o += frond(x, top, ang, size * random.uniform(.9, 1.08), curl, col, op)
    return o

def lehua(x, y, r, bright='#e5383b', tip='#ffd166'):
    """An ʻōhiʻa lehua blossom: a burst of red stamens with yellow tips."""
    o = ''
    for i in range(84):
        a = -math.pi / 2 + random.gauss(0, 1.05); l = r * random.uniform(.72, 1.04)
        ex, ey = x + math.cos(a) * l, y + math.sin(a) * l
        cx, cy = x + math.cos(a) * l * .55 + random.uniform(-3, 3), y + math.sin(a) * l * .55
        c = random.choice([bright, '#f2545b', '#c81d25'])
        o += f'<path d="M{x:.1f} {y:.1f}Q{cx:.1f} {cy:.1f} {ex:.1f} {ey:.1f}" stroke="{c}" stroke-width="{r*.022:.2f}" fill="none"/><circle cx="{ex:.1f}" cy="{ey:.1f}" r="{r*.024:.2f}" fill="{tip}"/>'
    return o

def leaves(x, y, s, col='#7fa08a', dark='#587a66'):
    o = ''
    for i, a in enumerate((-172, -8, 160, 20, 128, 52, 90)):
        o += f'<g transform="translate({x} {y}) rotate({a})"><path d="M0 0Q{s*.5} {-s*.34} {s} 0Q{s*.5} {s*.34} 0 0Z" fill="{col if i%2 else dark}"/><path d="M0 0H{s*.9}" stroke="#dfe9e2" stroke-width=".8" opacity=".5"/></g>'
    return o

# --- Home: evening over Maunakea, seen from Hilo
random.seed(5)
W, H, HOR = 1600, 760, 640
def slope(x0, x1, px, base, peak, rough):
    pts = []
    for i in range(161):
        x = x0 + (x1 - x0) * i / 160
        s = (x - x0) / (px - x0) if x < px else (x1 - x) / (x1 - px)
        y = base - (base - peak) * math.sin(s * math.pi / 2) ** 1.2
        if s > .82: y -= rough * abs(math.sin(i * 1.1)) * (1 if s < .97 else .6)
        pts.append((x, y))
    return pts
line = lambda p: ' L'.join(f'{x:.0f},{y:.1f}' for x, y in p)
kea = slope(420, 1840, 1130, HOR, 398, 4)
loa = slope(-500, 1000, 200, HOR, 520, 0)
melt = [(x, 428 + 9 * math.sin(x / 23) + 6 * math.sin(x / 11 + 1) - 70 * abs((x - 1130) / 230) ** 4) for x in range(900, 1361, 6)]
snow = f'M900 300L{line(melt)}L1360 300Z'   # cut to the mountain's shape below
stars = ''.join(f'<circle cx="{random.random()*W:.0f}" cy="{random.random()**1.6*400:.0f}" r="{random.choice([.7,.9,1.1,1.4])}" fill="#fff" opacity="{random.uniform(.3,.95):.2f}"/>' for _ in range(260))
trees = 'M0 760V' + '690'
x = 0
while x < W:
    w = random.randint(16, 44); y = 688 - random.randint(0, 34); trees += f'Q{x+w/2:.0f} {y-22} {x+w} {y+random.randint(4,16)}'; x += w
trees += f'L{W} 760Z'
far = trees.replace('M0 760V690', 'M0 760V670')
save('evening', W, H, f'''<rect width="{W}" height="{H}" fill="url(#sky)"/><ellipse cx="1130" cy="600" rx="900" ry="210" fill="url(#glow)"/>{stars}
<path d="M{line(loa)}Z" fill="#46365c"/><path d="M{line(kea)}Z" fill="url(#mt)"/><path d="{snow}" fill="#f6e9ec" clip-path="url(#kea)"/><rect y="{HOR-3}" width="{W}" height="90" fill="#241f42"/>
<path d="{far}" transform="translate(-60 -34) scale(1.08 1)" fill="#17382f"/><rect y="724" width="{W}" height="36" fill="{BIO}"/><path d="{trees}" fill="{BIO}"/>''',
f'<clipPath id="kea"><path d="M{line(kea)}Z"/></clipPath>' + '''<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#0b1533"/><stop offset=".42" stop-color="#2b2a5c"/><stop offset=".66" stop-color="#84436d"/><stop offset=".84" stop-color="#e0714f"/><stop offset="1" stop-color="#f6b25e"/></linearGradient>
<radialGradient id="glow"><stop stop-color="#ffd08a" stop-opacity=".75"/><stop offset="1" stop-color="#ffd08a" stop-opacity="0"/></radialGradient>
<linearGradient id="mt" x2="0" y2="1"><stop stop-color="#3b2f57"/><stop offset="1" stop-color="#241f42"/></linearGradient>''', 'xMidYMax slice')

# --- Biological: the rainforest
random.seed(3)
save('rainforest', 900, 340, ''.join(tree_fern(*t) for t in ((250, 360, 190, 120, '#2c6f50', .75), (470, 360, 165, 140, '#2f7a56', .9), (790, 360, 160, 145, '#2f7a56', .9), (365, 380, 255, 130, '#4a9a6d'), (640, 380, 200, 185, '#5cb07e'), (880, 380, 260, 150, '#4a9a6d'))))

# --- Linguistic: the Kanilehua rain on lehua blossoms
random.seed(8)
rain = ''
for _ in range(150):
    x, y, l = random.randint(140, 930), random.randint(-20, 330), random.randint(14, 42)
    rain += f'<path d="M{x} {y}l{-l*.28:.1f} {l}" stroke="#ffd9d2" stroke-width="1.3" opacity="{min(.6, (x-120)/900):.2f}"/>'
branch = '<path d="M905 330C800 300 720 262 640 232S520 214 470 190" stroke="#3b1512" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M775 288C770 240 790 200 800 160" stroke="#3b1512" stroke-width="5" fill="none"/>'
save('rain', 900, 340, branch + ''.join(leaves(x, y, s) + lehua(x, y - 4, r, '#ff5a52') for x, y, s, r in ((470, 192, 52, 78), (640, 230, 62, 104), (802, 158, 66, 116))) + rain)

# --- Cultural: Hilo Bay, a voyaging canoe and Mokuola's coconut palms
random.seed(4)
swell = ''
for i in range(9):
    y = 196 + i * 17; k = 'M%d %d' % (60 + i * 6, y)
    for j in range(15): k += f'q15 {-5-i*.7:.1f} 30 0t30 0'
    swell += f'<path d="{k}" stroke="#8fd0de" stroke-width="{1+i*.18:.1f}" fill="none" opacity="{.28+i*.05:.2f}"/>'
def palm(x, y, h, lean):
    tx, ty = x + lean, y - h
    o = f'<path d="M{x} {y}Q{x+lean*.2} {y-h*.6} {tx} {ty}" stroke="#0a3344" stroke-width="3.4" fill="none"/>'
    for a in (-170, -140, -100, -60, -25, 5, 165):
        r = math.radians(a); ex, ey = tx + math.cos(r) * 26, ty + math.sin(r) * 17 + 11
        o += f'<path d="M{tx} {ty}Q{tx+math.cos(r)*17:.1f} {ty+math.sin(r)*20-3:.1f} {ex:.1f} {ey:.1f}Q{tx+math.cos(r)*13:.1f} {ty+math.sin(r)*12+3:.1f} {tx} {ty}Z" fill="#0a3344"/>'
    return o
isle = '<path d="M250 190Q300 172 360 175T470 190Z" fill="#0a3344"/>' + ''.join(palm(*p) for p in ((290, 182, 58, -9), (322, 178, 76, 8), (352, 177, 62, -5), (385, 178, 80, 11), (420, 183, 56, 7)))
claw = lambda x, y, s, c: f'<g transform="translate({x} {y}) scale({s})"><path d="M0 0C-14 -50 -12 -100 12 -146C16 -112 30 -92 62 -84C52 -48 30 -18 0 0Z" fill="{c}"/><path d="M0 0C-14 -50 -12 -100 12 -146M0 0C30 -18 52 -48 62 -84" stroke="#2a1711" stroke-width="3.5" fill="none"/></g>'
canoe = claw(655, 232, 1.18, '#e9a35b') + claw(748, 232, 1.02, '#e9a35b') + '<path d="M590 214C606 238 640 246 710 246S812 238 832 208C826 248 800 262 710 262S600 250 590 214Z" fill="#2a1711"/><path d="M632 236H790" stroke="#c98a4b" stroke-width="5"/>'
save('bay', 900, 340, '<circle cx="545" cy="120" r="46" fill="#ffcf7a" opacity=".9"/>' + isle + canoe + swell + '<rect x="50" y="191" width="400" height="149" fill="url(#f)"/>', f'<linearGradient id="f"><stop offset=".3" stop-color="{CULT}"/><stop offset="1" stop-color="{CULT}" stop-opacity="0"/></linearGradient>')

# --- Archaeology: a measured drawing of the soil layers
random.seed(6)
tops, cols = [40, 112, 178, 250], ['#c08a4a', '#8d6a45', '#a2553a', '#6a4a3c']
edge = lambda y, s: [(x, y + 8 * math.sin(x / 88 + s) + 4 * math.sin(x / 33 + s * 2)) for x in range(330, 901, 15)]
sec = ''
for i, c in enumerate(cols):
    low = edge(tops[i + 1], (i + 1) * 1.7) if i < 3 else [(330, 340), (900, 340)]
    sec += f'<path d="M{line(edge(tops[i], i*1.7))} L{line(low[::-1])}Z" fill="{c}"/>'
    for _ in range(60):
        x, y = random.randint(345, 890), random.uniform(tops[i] + 16, (tops + [340])[i + 1] - 12)
        if i == 0: sec += f'<path d="M{x} {y:.0f}v6" stroke="#5d3d18" opacity=".6"/>'
        elif i == 1: sec += f'<circle cx="{x}" cy="{y:.0f}" r="1.8" fill="#2f2114" opacity=".6"/>'
        elif i == 2: sec += f'<path d="M{x} {y:.0f}h13" stroke="#4f2013" opacity=".6"/>'
        else: sec += f'<ellipse cx="{x}" cy="{y:.0f}" rx="{random.uniform(4,12):.1f}" ry="{random.uniform(3,6):.1f}" fill="#a58876" stroke="#2f201a"/>'
for i in range(4): sec += f'<path d="M{line(edge(tops[i], i*1.7))}" fill="none" stroke="#22150f" stroke-width="2"/>'
for k in range(6): sec += f'<rect x="842" y="{30+k*50}" width="11" height="50" fill="{"#fff" if k%2 else "#c8281e"}" stroke="#22150f"/>'
save('ground', 900, 340, f'<g>{sec}</g><rect x="329" width="150" height="340" fill="url(#f)"/>', f'<linearGradient id="f"><stop stop-color="{ARCH}"/><stop offset="1" stop-color="{ARCH}" stop-opacity="0"/></linearGradient>')

# --- App icon
random.seed(2)
save('icon', 100, 100, f'<rect width="100" height="100" fill="url(#s)"/><path d="M0 74Q34 44 50 40Q66 44 100 72V100H0Z" fill="#2b2349"/><path d="M36 48Q50 36 64 48L58 46L54 50L49 46L44 50Z" fill="#f6e9ec"/><path d="M0 80Q25 72 50 79T100 78V100H0Z" fill="{BIO}"/>' + lehua(50, 92, 32), '<linearGradient id="s" x2="0" y2="1"><stop stop-color="#1b1e47"/><stop offset=".45" stop-color="#84436d"/><stop offset=".75" stop-color="#f0935a"/></linearGradient>')
