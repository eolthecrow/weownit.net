#!/usr/bin/env python3
"""Generate the light theme from the site's dark CSS. No network, no dependencies.

For every stylesheet a page loads, assets/light/<name>.css repeats only its
colour declarations, remapped to light values and scoped to
:root[data-theme="light"]. Inline <style> blocks get the same treatment. Each
page also gets assets/theme.js, which adds the switch.

The dark design stays the source of truth: edit it as before, then run:

    python tools/theme.py

`--check` fails when a generated file or page is stale.
"""
import argparse
import colorsys
import hashlib
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
LIGHT = 'assets/light'
SCOPE = ':root[data-theme="light"]'

# Colour-bearing properties. Every value is repeated, including `none` and
# `inherit`, so that the cascade between rules stays the same as in dark.
PROP_RE = re.compile(
    r'^(--|color$|color-scheme$|background|border(?!-(radius|collapse|spacing))|outline(?!-offset)|'
    r'box-shadow$|text-shadow$|text-decoration(-color)?$|column-rule|fill$|stroke$|stop-color$|'
    r'caret-color$|accent-color$|scrollbar-color$|-webkit-text-fill-color$)')
COLOR_RE = re.compile(r'url\([^)]*\)|#[0-9a-fA-F]{3,8}\b|(?:rgba?|hsla?)\([^()]*\)|(?<![\w-])(?:white|black)(?![\w-])')

# Dark lightness -> light lightness, for greys and tinted surfaces.
CURVE = ((0, 1.0), (.07, .975), (.12, .945), (.17, .91), (.27, .83), (.40, .66),
         (.55, .43), (.70, .34), (.90, .14), (1, .09))


def curve(value):
    for (x0, y0), (x1, y1) in zip(CURVE, CURVE[1:]):
        if value <= x1:
            return y0 + (y1 - y0) * (value - x0) / (x1 - x0)
    return CURVE[-1][1]


def luminance(rgb):
    lin = [c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in rgb]
    return .2126 * lin[0] + .7152 * lin[1] + .0722 * lin[2]


def parse(token):
    if token in ('white', 'black'):
        return ([1.0] * 3 if token == 'white' else [0.0] * 3), 1.0
    if token.startswith('#'):
        h = token[1:]
        if len(h) in (3, 4):
            h = ''.join(c * 2 for c in h)
        if len(h) not in (6, 8):
            return None
        return [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)], int(h[6:], 16) / 255 if len(h) == 8 else 1.0
    parts = [p for p in re.split(r'[\s,/]+', token[token.index('(') + 1:-1].strip()) if p]
    try:
        num = lambda p, scale: float(p[:-1]) / 100 if p.endswith('%') else float(p.removesuffix('deg')) / scale
        alpha = num(parts[3], 1) if len(parts) > 3 else 1.0
        if token.startswith('hsl'):
            return list(colorsys.hls_to_rgb(float(parts[0].removesuffix('deg')) / 360, num(parts[2], 100), num(parts[1], 100))), alpha
        return [num(p, 255) for p in parts[:3]], alpha
    except (ValueError, IndexError):
        return None  # var() inside rgb(): leave it, the variable is remapped.


def fmt(rgb, alpha):
    r, g, b = (max(0, min(255, round(c * 255))) for c in rgb)
    return f'#{r:02x}{g:02x}{b:02x}' if alpha >= 1 else f'rgba({r},{g},{b},{round(alpha, 3):g})'


def remap(token, shadow=False):
    if token.startswith('url('):
        return token
    parsed = parse(token)
    if parsed is None:
        return token
    rgb, alpha = parsed
    hue, light, sat = colorsys.rgb_to_hls(*rgb)
    if shadow and light < .3:
        return fmt(rgb, alpha * .22)
    chroma = max(rgb) - min(rgb)
    if chroma > .25 and light > .4:
        # Accents (mint, amber, red): keep the hue, darken until readable on white.
        while luminance(rgb) > .13 and light > .1:
            light -= .01
            rgb = colorsys.hls_to_rgb(hue, light, sat)
        return fmt(rgb, alpha)
    # Greys and tints: flip lightness, and calm the saturation of pale surfaces.
    new = curve(light)
    if new > .8:
        sat = min(sat, .3)
    return fmt(colorsys.hls_to_rgb(hue, new, sat), alpha)


def split(text, sep):
    """Split on sep outside quotes, parentheses and brackets."""
    parts, depth, quote, start = [], 0, '', 0
    for i, c in enumerate(text):
        if quote:
            if c == quote and text[i - 1] != '\\':
                quote = ''
        elif c in '"\'':
            quote = c
        elif c in '([':
            depth += 1
        elif c in ')]':
            depth -= 1
        elif c == sep and not depth:
            parts.append(text[start:i])
            start = i + 1
    return parts + [text[start:]]


def blocks(css):
    """Yield (prelude, body) for each top-level rule; statements are skipped."""
    depth, quote, start, opened, prelude = 0, '', 0, 0, ''
    for i, c in enumerate(css):
        if quote:
            if c == quote and css[i - 1] != '\\':
                quote = ''
        elif c in '"\'':
            quote = c
        elif c == '{':
            if not depth:
                prelude, opened = css[start:i].strip(), i + 1
            depth += 1
        elif c == '}':
            depth -= 1
            if not depth:
                yield prelude, css[opened:i]
                start = i + 1
        elif c == ';' and not depth:
            start = i + 1


def scope(selector):
    selector = selector.strip()
    for head in (':root', 'html'):
        if re.match(head + r'(?![\w-])', selector):
            rest = selector[len(head):]
            return (SCOPE + ':root' if head == ':root' else 'html' + SCOPE) + rest
    return SCOPE + ' ' + selector


# Rules of sections that are already light in the dark design (Contact's message
# form). Inverting them would turn them dark in the light theme.
ALREADY_LIGHT = {'.content', '.intro p', 'form', 'label', 'input,textarea', '.consent', '.consent a', '.privacy'}


def declarations(body):
    out = []
    # Text on a solid saturated fill (e.g. the blue send button) stays white.
    solid = any(
        (c := parse(t)) and c[1] >= .9 and max(c[0]) - min(c[0]) > .25 and luminance(c[0]) < .2
        for d in split(body, ';') if d.strip().startswith('background')
        for t in COLOR_RE.findall(d) if not t.startswith('url'))
    for decl in split(body, ';'):
        prop, colon, value = decl.partition(':')
        prop, value = prop.strip(), value.strip()
        if not colon or not PROP_RE.match(prop):
            continue
        if prop == 'color-scheme':
            value = value.replace('dark', 'light')
        elif not (solid and prop == 'color'):
            value = COLOR_RE.sub(lambda m: remap(m.group(0), prop.endswith('shadow')), value)
        out.append(f'{prop}:{value}')
    return ';'.join(out)


def rules(css):
    out = []
    for prelude, body in blocks(css):
        if prelude.startswith(('@media', '@supports', '@container', '@layer')):
            if 'print' in prelude:
                continue
            inner = rules(body)
            if inner:
                out.append(f'{prelude}{{{inner}}}')
        elif not prelude.startswith('@') and prelude not in ALREADY_LIGHT:
            decls = declarations(body)
            if decls:
                out.append(','.join(scope(s) for s in split(prelude, ',')) + f'{{{decls}}}')
    return '\n'.join(out)


def light_css(css, relocate=False):
    out = rules(re.sub(r'/\*.*?\*/', '', css, flags=re.S))
    if relocate:  # assets/light/ is one level deeper than assets/
        out = re.sub(r'url\((["\']?)(?![/#]|data:|https?:)', r'url(\1../', out)
    return out


def source_for(href):
    path = ROOT / 'assets' / Path(href).name
    if not path.exists():  # hashed build output that the generator has not written yet
        path = ROOT / 'assets' / re.sub(r'\.[0-9a-f]{12}(?=\.css$)', '', path.name)
    return path


def stylesheet(name):
    return '/* Generated by tools/theme.py; do not edit. */\n' + light_css(source_for(name).read_text(encoding='utf-8'), relocate=True) + '\n'


LINK_RE = re.compile(r'<link rel="stylesheet" href="((?:\.\./|/)?assets/)([\w.-]+\.css)(?:\?v=[\w-]+)?">')
STYLE_RE = re.compile(r'<style>(.*?)</style>', re.S)
OLD_RE = re.compile(r'<link rel="stylesheet" data-theme-light[^>]*>|<style data-theme-light>.*?</style>|<script data-theme-switch[^>]*></script>', re.S)
CHARSET_RE = re.compile(r'<meta charset="utf-8">(?:<meta http-equiv="Content-Security-Policy"[^>]*>)?', re.I)


def digest(text):
    return hashlib.sha256(text.encode('utf-8')).hexdigest()[:12]


def apply(html):
    """Return html with up-to-date light styles and the switch script."""
    html = OLD_RE.sub('', html)
    if not CHARSET_RE.search(html):
        return html  # redirect stubs

    def link(m):
        css = stylesheet(m[2])
        return f'{m[0]}<link rel="stylesheet" data-theme-light href="{m[1]}light/{m[2]}?v={digest(css)}">'

    def style(m):
        light = light_css(m[1])
        return m[0] + (f'<style data-theme-light>{light}</style>' if light else '')

    # <noscript> styles carry no colours, so they pass through unchanged.
    html = STYLE_RE.sub(style, LINK_RE.sub(link, html))
    prefix = '../' if '"../assets/' in html else '/' if '"/assets/' in html else ''
    version = digest((ROOT / 'assets/theme.js').read_text(encoding='utf-8'))
    # Early and blocking, so a saved light theme never flashes dark.
    tag = f'<script data-theme-switch src="{prefix}assets/theme.js?v={version}"></script>'
    return CHARSET_RE.sub(lambda m: m[0] + tag, html, count=1)


def pages():
    return sorted(ROOT.glob('*.html')) + sorted((ROOT / 'briefing').glob('*.html'))


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument('--check', action='store_true', help='fail if anything needs updating')
    args = parser.parse_args()
    wanted = {}
    for path in pages():
        html = path.read_text(encoding='utf-8')
        wanted[path] = apply(html)
        for m in LINK_RE.finditer(wanted[path]):
            wanted[ROOT / LIGHT / m[2]] = stylesheet(m[2])
    stale = [p for p, text in wanted.items() if not p.exists() or p.read_text(encoding='utf-8') != text]
    stale_names = [str(p.relative_to(ROOT)) for p in stale]
    if args.check:
        if stale:
            raise SystemExit('Light theme is stale; run python tools/theme.py: ' + ', '.join(stale_names))
        print(f'{len(wanted)} theme outputs checked')
        return
    for path in stale:
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(wanted[path], encoding='utf-8')
    print(f'Updated {len(stale)} of {len(wanted)} theme outputs')


if __name__ == '__main__':
    main()
