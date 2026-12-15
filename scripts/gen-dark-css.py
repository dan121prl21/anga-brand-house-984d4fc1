#!/usr/bin/env python3
"""Builds src/anga-dark.css, the dark appearance of the site's original styles.

The original light styles in src/styles.css stay untouched. For every rule between the
"ANGA site styles" and "ANGA additions" markers that sets a colour, this writes the same rule
under html[data-theme="dark"] with the colour mapped to the dark palette, according to what the
colour is used for (text, surface, border or shadow). Run it again after changing colours there:

    python3 scripts/gen-dark-css.py
"""
import colorsys
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "src" / "styles.css"
TARGET = ROOT / "src" / "anga-dark.css"
START = "/* ===== ANGA site styles"
END = "/* ===== ANGA additions"
PREFIX = 'html[data-theme="dark"]'

TEXT_PROPS = {"color", "fill", "stroke", "caret-color", "text-decoration-color"}
# var() references that must change with their use: dark text colours become light ones.
TEXT_VARS = {
    "--navy": "var(--dk-heading)",
    "--ink": "var(--dk-text)",
    "--green": "var(--dk-green)",
    "--mint": "var(--dk-green)",
    "--mint-deep": "var(--dk-green)",
    "--turquoise": "var(--dk-green)",
    "--green-ink": "var(--dk-green)",
    "--blue": "var(--dk-blue)",
    "--bright-blue": "var(--dk-blue)",
    "--white": "var(--dk-heading)",
}
HEX = re.compile(r"#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b")
VAR = re.compile(r"var\((--[a-z-]+)\)")


def kind_of(prop):
    if prop in TEXT_PROPS:
        return "text"
    if prop.startswith("border") or prop.startswith("outline"):
        return "border"
    if "shadow" in prop or prop == "filter":
        return "shadow"
    if prop.startswith("background"):
        return "surface"
    return None


def parse_hex(value):
    if len(value) in (3, 4):
        value = "".join(ch * 2 for ch in value)
    r, g, b = (int(value[i : i + 2], 16) / 255 for i in (0, 2, 4))
    a = int(value[6:8], 16) / 255 if len(value) == 8 else 1.0
    return r, g, b, a


def to_hex(h, l, s, a=1.0):
    r, g, b = colorsys.hls_to_rgb(h, max(0, min(1, l)), max(0, min(1, s)))
    out = "#" + "".join(f"{round(c * 255):02x}" for c in (r, g, b))
    return out + (f"{round(a * 255):02x}" if a < 0.999 else "")


def map_hex(kind, raw):
    r, g, b, a = parse_hex(raw)
    h, l, s = colorsys.rgb_to_hls(r, g, b)
    neutral = s < 0.12
    blue_hue = 215 / 360
    if kind == "shadow":
        # Shadows read as depth on dark surfaces only when they are black and stronger.
        return to_hex(0, 0, 0, min(0.6, a * 2.4 if a < 1 else 0.5))
    if a < 0.999:
        if l > 0.9 and kind == "surface" and a >= 0.5:
            return to_hex(blue_hue, 0.15, 0.3, a)  # frosted white panels
        if l < 0.3 and kind in ("surface", "border") and a <= 0.13:
            return to_hex(0, 1, 0, a)  # faint navy tints become faint light tints
        return None
    if kind == "text":
        if l >= 0.5:
            return None
        return to_hex(h if not neutral else blue_hue, 0.95 - l * 0.6, min(s, 0.75) if not neutral else 0.18)
    if kind == "surface":
        if l <= 0.8:
            return None
        return to_hex(h if not neutral else blue_hue, 0.075 + (l - 0.8) * 0.4, 0.26 if neutral else min(s, 0.55) * 0.55)
    if kind == "border":
        if l <= 0.7:
            return None
        return to_hex(h if not neutral else blue_hue, 0.2 + (1 - l) * 0.35, 0.2 if neutral else min(s, 0.5) * 0.5)
    return None


def map_value(prop, value):
    kind = kind_of(prop)
    if kind is None:
        return None
    changed = False

    def swap_hex(match):
        nonlocal changed
        mapped = map_hex(kind, match.group(1))
        if mapped is None:
            return match.group(0)
        changed = True
        return mapped

    def swap_var(match):
        nonlocal changed
        target = TEXT_VARS.get(match.group(1)) if kind == "text" else None
        if target is None:
            return match.group(0)
        changed = True
        return target

    result = VAR.sub(swap_var, HEX.sub(swap_hex, value))
    return result if changed else None


def split_top(text, sep):
    parts, depth, current = [], 0, []
    for ch in text:
        if ch in "([":
            depth += 1
        elif ch in ")]":
            depth -= 1
        if ch == sep and depth == 0:
            parts.append("".join(current))
            current = []
        else:
            current.append(ch)
    parts.append("".join(current))
    return [part.strip() for part in parts if part.strip()]


def prefix_selector(selector):
    out = []
    for part in split_top(selector, ","):
        if part in (":root", "html"):
            out.append(PREFIX)
        elif part.startswith("html "):
            out.append(PREFIX + part[4:])
        else:
            out.append(f"{PREFIX} {part}")
    return ", ".join(out)


def blocks(css):
    """Yields (prelude, body) for each top-level block of a stylesheet fragment."""
    i, n = 0, len(css)
    while i < n:
        start = css.find("{", i)
        if start == -1:
            return
        prelude = css[i:start].strip()
        depth, j = 1, start + 1
        while j < n and depth:
            depth += css[j] == "{"
            depth -= css[j] == "}"
            j += 1
        yield prelude, css[start + 1 : j - 1]
        i = j


def convert(css, indent=""):
    out = []
    for prelude, body in blocks(css):
        if prelude.startswith("@media") or prelude.startswith("@supports"):
            inner = convert(body, indent + "  ")
            if inner:
                out.append(f"{indent}{prelude} {{\n" + "\n".join(inner) + f"\n{indent}}}")
            continue
        if prelude.startswith("@"):
            continue
        declarations = []
        for declaration in split_top(body, ";"):
            prop, _, value = declaration.partition(":")
            prop, value = prop.strip(), value.strip()
            if not value or prop.startswith("--"):
                continue
            mapped = map_value(prop, value)
            if mapped:
                declarations.append(f"{prop}: {mapped}")
        if declarations:
            out.append(f"{indent}{prefix_selector(prelude)} {{ " + "; ".join(declarations) + "; }")
    return out


def main():
    css = SOURCE.read_text()
    start = css.index(START)
    end = css.index(END) if END in css else len(css)
    fragment = re.sub(r"/\*.*?\*/", "", css[start:end], flags=re.S)
    rules = convert(fragment)
    header = (
        "/* Generated by scripts/gen-dark-css.py from the site styles in styles.css. Do not edit:\n"
        "   change the light styles or the script, then run it again. */\n"
    )
    TARGET.write_text(header + "\n".join(rules) + "\n")
    print(f"{len(rules)} dark rules written to {TARGET.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
