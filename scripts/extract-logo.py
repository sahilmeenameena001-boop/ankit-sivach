"""Extract the identity marks from LOGO/ANKIT SIWACH.pdf (Figma identity proposal) into SVG data.

Usage (from the project root):  python -I scripts/extract-logo.py      (needs: pip install pymupdf)
Writes src/marks.js and public/logo/*.svg:
  AS        - the AS monogram (direction 2); AS_CUTS are its cream knock-outs, applied as a mask
  JUSTICE   - the Lady Justice roundel (direction 3), same 60x60 box so the two can morph
  DISPLAY   - the large display lettering "ANKIT SIWACH", one path per letter
  WORDMARK  - the small "ANKIT SIWACH" wordmark, one path per letter
  CHAMBERS  - the "CHAMBERS OF" line, one path per letter
"""
import re
import sys
from pathlib import Path

import pymupdf

ROOT = Path(sys.argv[0]).resolve().parent.parent
page = pymupdf.open(ROOT / 'LOGO' / 'ANKIT SIWACH.pdf')[0]
D = page.get_drawings()

NAVY = (0.1216, 0.1647, 0.2667)
CREAM = (0.9608, 0.9373, 0.8863)


def near(c, ref, tol=0.02):
    return c is not None and all(abs(a - b) < tol for a, b in zip(c, ref))


def inside(d, box):
    r = d['rect']
    return r.x0 >= box[0] and r.y0 >= box[1] and r.x1 <= box[2] and r.y1 <= box[3]


def fmt(v):
    s = f'{v:.2f}'.rstrip('0').rstrip('.')
    return '0' if s in ('-0', '') else s


def to_path(draws, fx):
    out = []
    for d in draws:
        cur = None
        for it in d['items']:
            k = it[0]
            if k == 'l':
                p1, p2 = fx(it[1]), fx(it[2])
                if cur is None or abs(cur[0] - p1[0]) > 1e-3 or abs(cur[1] - p1[1]) > 1e-3:
                    if cur is not None:
                        out.append('Z')
                    out.append(f'M{fmt(p1[0])} {fmt(p1[1])}')
                out.append(f'L{fmt(p2[0])} {fmt(p2[1])}')
                cur = p2
            elif k == 'c':
                p1, c1, c2, p2 = (fx(x) for x in it[1:5])
                if cur is None or abs(cur[0] - p1[0]) > 1e-3 or abs(cur[1] - p1[1]) > 1e-3:
                    if cur is not None:
                        out.append('Z')
                    out.append(f'M{fmt(p1[0])} {fmt(p1[1])}')
                out.append(f'C{fmt(c1[0])} {fmt(c1[1])} {fmt(c2[0])} {fmt(c2[1])} {fmt(p2[0])} {fmt(p2[1])}')
                cur = p2
            elif k == 're':
                r = it[1]
                a, b = fx((r.x0, r.y0)), fx((r.x1, r.y1))
                if cur is not None:
                    out.append('Z')
                out.append(f'M{fmt(a[0])} {fmt(a[1])}H{fmt(b[0])}V{fmt(b[1])}H{fmt(a[0])}')
                cur = None
            elif k == 'qu':
                q = it[1]
                pts = [fx((p.x, p.y)) for p in (q.ul, q.ur, q.lr, q.ll)]
                if cur is not None:
                    out.append('Z')
                out.append('M' + 'L'.join(f'{fmt(x)} {fmt(y)}' for x, y in pts))
                cur = None
        out.append('Z')
    return re.sub(r'Z+', 'Z', ''.join(out))


def bbox(draws):
    r = draws[0]['rect']
    for d in draws[1:]:
        r = r | d['rect']
    return r


def fit(draws, size=60, pad=2):
    b = bbox(draws)
    s = (size - 2 * pad) / max(b.width, b.height)
    ox = (size - b.width * s) / 2 - b.x0 * s
    oy = (size - b.height * s) / 2 - b.y0 * s
    return lambda p: (p[0] * s + ox, p[1] * s + oy)


def glyphs(draws):
    """Split a text drawing into letters: subpaths whose x-extents overlap form one glyph."""
    b = bbox(draws)
    d = to_path(draws, lambda p: (p[0] - b.x0, p[1] - b.y0))
    def ext(sub):
        xs = [float(n) for n in re.findall(r'-?\d*\.?\d+', sub)][0::2]
        return min(xs), max(xs)
    out = []
    for x0, x1, sub in sorted(((*ext('M' + s), 'M' + s) for s in d.split('M') if s), key=lambda t: t[0]):
        if out and x0 <= out[-1][1] + 0.3:
            out[-1] = (out[-1][0], max(out[-1][1], x1), out[-1][2] + sub)
        else:
            out.append((x0, x1, sub))
    return [g[2] for g in out], f'0 0 {fmt(b.width)} {fmt(b.height)}'


# Direction 2: AS monogram (navy shapes + cream knock-outs)
mono_box = (900, 695, 1020, 810)
mono_navy = [d for d in D if near(d.get('fill'), NAVY) and inside(d, mono_box)]
mono_cream = [d for d in D if near(d.get('fill'), CREAM) and inside(d, mono_box)]
f_mono = fit(mono_navy)
AS = to_path(mono_navy, f_mono)
AS_CUTS = to_path(mono_cream, f_mono)  # applied as an SVG mask: the cuts overhang the letters
MASK = f'<defs><mask id="as-cuts"><rect x="-20" y="-20" width="100" height="100" fill="#fff"/><path fill="#000" d="{AS_CUTS}"/></mask></defs>'

# Direction 3: Lady Justice roundel
just_box = (1495, 700, 1615, 825)
just = [d for d in D if near(d.get('fill'), NAVY) and inside(d, just_box)]
JUSTICE = to_path(just, fit(just))

# Large display lettering (cream) and the card-2 wordmark / "CHAMBERS OF"
display = [d for d in D if near(d.get('fill'), (0.9686, 0.9725, 0.9608)) and inside(d, (70, 280, 920, 400))]
word = [d for d in D if d.get('fill') == (0.0, 0.0, 0.0) and inside(d, (840, 850, 1080, 880))]
chambers = [d for d in D if d.get('fill') and abs(d['fill'][0] - 0.6588) < 0.02 and inside(d, (890, 830, 1030, 850))]
assert mono_navy and mono_cream and just and display and word and chambers, 'unexpected logo structure'

DISPLAY, DISPLAY_VB = glyphs(display)
WORD, WORD_VB = glyphs(word)
CHAMB, CHAMB_VB = glyphs(chambers)

arr = lambda xs: '[\n' + ''.join(f"  '{x}',\n" for x in xs) + ']'
(ROOT / 'src' / 'marks.js').write_text(
    '// Generated by scripts/extract-logo.py from LOGO/ANKIT SIWACH.pdf. Do not edit by hand.\n'
    '// AS and JUSTICE share a 60x60 box so MorphSVG can morph one into the other (fill-rule: evenodd).\n'
    '// AS_CUTS are the thin knock-out strokes of the AS monogram, applied as a mask.\n'
    f"export const AS = '{AS}';\nexport const AS_CUTS = '{AS_CUTS}';\n"
    f"export const JUSTICE = '{JUSTICE}';\n"
    f"export const DISPLAY_VIEWBOX = '{DISPLAY_VB}';\nexport const DISPLAY = {arr(DISPLAY)};\n"
    f"export const WORDMARK_VIEWBOX = '{WORD_VB}';\nexport const WORDMARK = {arr(WORD)};\n"
    f"export const CHAMBERS_VIEWBOX = '{CHAMB_VB}';\nexport const CHAMBERS = {arr(CHAMB)};\n",
    encoding='utf-8',
)

out = ROOT / 'public' / 'logo'
out.mkdir(parents=True, exist_ok=True)
svg = lambda vb, body: f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}">{body}</svg>\n'
(out / 'as-monogram.svg').write_text(svg('0 0 60 60', f'{MASK}<path fill="#20282b" mask="url(#as-cuts)" d="{AS}"/>'))
(out / 'justice-roundel.svg').write_text(svg('0 0 60 60', f'<path fill="#20282b" fill-rule="evenodd" d="{JUSTICE}"/>'))
(ROOT / 'public' / 'favicon.svg').write_text(
    svg('-10 -10 80 80', f'{MASK}<rect x="-10" y="-10" width="80" height="80" rx="16" fill="#225b62"/><path fill="#f2f0ea" mask="url(#as-cuts)" d="{AS}"/>')
)
print('AS', len(AS), 'JUSTICE', len(JUSTICE), 'display letters', len(DISPLAY), 'wordmark letters', len(WORD), 'chambers letters', len(CHAMB))
