# Builds the logo and favicon as plain SVG outlines, so they need no font to display.
# Only needed if you change the initials or the name. Run from the project root:
#   pip install fonttools brotli && python3 scripts/make-logo.py
# Then export app/icon.svg at 180 x 180 as app/apple-icon.png.
import sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.varLib.instancer import instantiateVariableFont

hand = instantiateVariableFont(TTFont("app/fonts/shantell-sans-latin-wght-normal.woff2"), {"wght": 700})
body = TTFont("app/fonts/hanken-grotesk-latin-600-normal.woff2")

def outline(font, text, size, x, y):
    """SVG path for text set at size px with its baseline at (x, y)."""
    glyphs, cmap, upm = font.getGlyphSet(), font.getBestCmap(), font["head"].unitsPerEm
    scale, parts, cursor = size / upm, [], x
    for ch in text:
        name = cmap[ord(ch)]
        pen = SVGPathPen(glyphs, ntos=lambda v: f"{v:.1f}".rstrip("0").rstrip("."))
        glyphs[name].draw(TransformPen(pen, (scale, 0, 0, -scale, cursor, y)))
        parts.append(pen.getCommands())
        cursor += glyphs[name].width * scale
    return " ".join(p for p in parts if p), cursor - x

# Keep these two the same as logo and name in content/site.ts.
MARK, NAME = "em.", "Elena Marsh"

LOOP = "M30 5 C48 3 57 15 55 27 C53 41 40 48 27 47 C13 46 4 37 5 24 C6 12 17 4 34 6"
BOARD, INK, BLUE = "#fafaf7", "#1b1b1f", "#1746ff"

em, em_w = outline(hand, MARK, 24, 0, 0)
em_x = (60 - em_w) / 2
em, _ = outline(hand, MARK, 24, em_x, 34.5)
mark = f'<path d="{LOOP}" fill="none" stroke="{BLUE}" stroke-width="3.5" stroke-linecap="round"/><path d="{em}" fill="{INK}"/>'

# Favicon: the mark on a board-white tile, so it reads on light and dark browser tabs.
icon = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="{BOARD}"/><g transform="translate(2 6)">{mark}</g></svg>\n'
open("app/icon.svg", "w").write(icon)

# Logo: mark + wordmark.
name, name_w = outline(body, NAME, 20, 74, 33)
width = round(74 + name_w + 4)
logo = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} 52" role="img" aria-label="{NAME}"><title>{NAME}</title>{mark}<path d="{name}" fill="{INK}"/></svg>\n'
open("public/logo.svg", "w").write(logo)
open("public/mark.svg", "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 52" role="img" aria-label="{MARK}"><title>{MARK}</title>{mark}</svg>\n')
print("icon", len(icon), "logo", len(logo), "width", width)
