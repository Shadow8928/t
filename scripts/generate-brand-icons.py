#!/usr/bin/env python3
"""Generate packaging icon sizes from the official System logo.

Source of truth: assets/branding/original-logo/system-logo.png
Resizes only — does not redesign the mark.
Opaque icon canvases use a light token color so the black mark remains visible.
In-app dark UI uses a display derivative that keeps the official jester/stars
geometry (the PNG holes) as light ink on transparent, without the filled tile.
"""
from __future__ import annotations

from collections import deque
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "assets/branding/original-logo/system-logo.png"
CANVAS = (240, 243, 240, 255)  # --text-primary
ON_DARK_INK = (238, 242, 239, 255)  # --text-primary


def resize_transparent(orig: Image.Image, size: int, dest: Path) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    orig.resize((size, size), Image.Resampling.LANCZOS).save(dest, "PNG")


def knockout_on_dark(orig: Image.Image) -> Image.Image:
    """Display-only: official PNG is a black tile with jester/star holes.

    Keep those holes as light ink on transparent so the mark sits on charcoal
    with no white square. Does not rewrite the official source file.
    """
    src = orig.convert("RGBA")
    w, h = src.size
    px = src.load()
    outside = [[False] * w for _ in range(h)]
    q: deque[tuple[int, int]] = deque()

    def passable(x: int, y: int) -> bool:
        return px[x, y][3] < 250

    for x in range(w):
        for y in (0, h - 1):
            if passable(x, y) and not outside[y][x]:
                outside[y][x] = True
                q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            if passable(x, y) and not outside[y][x]:
                outside[y][x] = True
                q.append((x, y))
    while q:
        x, y = q.popleft()
        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if 0 <= nx < w and 0 <= ny < h and not outside[ny][nx] and passable(nx, ny):
                outside[ny][nx] = True
                q.append((nx, ny))

    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    op = out.load()
    ink_r, ink_g, ink_b, _ = ON_DARK_INK
    for y in range(h):
        for x in range(w):
            if outside[y][x]:
                continue
            na = 255 - px[x, y][3]
            if na:
                op[x, y] = (ink_r, ink_g, ink_b, na)
    return out


def resize_opaque(orig: Image.Image, size: int, dest: Path, pad_ratio: float = 0.12) -> None:
    canvas = Image.new("RGBA", (size, size), CANVAS)
    inner = max(1, int(size * (1 - 2 * pad_ratio)))
    mark = orig.resize((inner, inner), Image.Resampling.LANCZOS)
    offset = (size - inner) // 2
    canvas.alpha_composite(mark, (offset, offset))
    dest.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(dest, "PNG")


def main() -> None:
    orig = Image.open(SRC).convert("RGBA")
    on_dark = knockout_on_dark(orig)
    desktop = ROOT / "apps/desktop/public"
    (desktop / "branding/system-logo.png").write_bytes(SRC.read_bytes())
    on_dark.save(desktop / "branding/system-logo-on-dark.png", "PNG")
    resize_transparent(orig, 256, desktop / "branding/system-logo-256.png")
    resize_transparent(orig, 128, desktop / "branding/system-logo-128.png")
    resize_transparent(on_dark, 256, desktop / "branding/system-logo-on-dark-256.png")
    resize_transparent(on_dark, 128, desktop / "branding/system-logo-on-dark-128.png")
    for s in (16, 32, 48, 72, 96, 128, 144, 152, 180, 192, 256, 384, 512):
        resize_opaque(orig, s, desktop / f"icons/icon-{s}.png")
    resize_opaque(orig, 32, desktop / "favicon-32.png")
    resize_opaque(orig, 180, desktop / "apple-touch-icon.png")

    ios = ROOT / "apps/ios/System/Assets.xcassets/AppIcon.appiconset"
    for name, size in {
        "Icon-20.png": 20,
        "Icon-20@2x.png": 40,
        "Icon-20@3x.png": 60,
        "Icon-29.png": 29,
        "Icon-29@2x.png": 58,
        "Icon-29@3x.png": 87,
        "Icon-40.png": 40,
        "Icon-40@2x.png": 80,
        "Icon-40@3x.png": 120,
        "Icon-60@2x.png": 120,
        "Icon-60@3x.png": 180,
        "Icon-76.png": 76,
        "Icon-76@2x.png": 152,
        "Icon-83.5@2x.png": 167,
        "Icon-1024.png": 1024,
    }.items():
        resize_opaque(orig, size, ios / name, pad_ratio=0.14)

    launch = ROOT / "apps/ios/System/Assets.xcassets/LaunchLogo.imageset"
    resize_transparent(on_dark, 200, launch / "LaunchLogo.png")
    resize_transparent(on_dark, 400, launch / "LaunchLogo@2x.png")
    resize_transparent(on_dark, 600, launch / "LaunchLogo@3x.png")
    print(f"Generated icons from {SRC}")


if __name__ == "__main__":
    main()
