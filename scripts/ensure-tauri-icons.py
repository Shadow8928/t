#!/usr/bin/env python3
"""Copy official System logo derivatives into src-tauri/icons (never redesign)."""
from __future__ import annotations

import struct
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "apps" / "desktop" / "public" / "icons"
DEST = ROOT / "apps" / "desktop" / "src-tauri" / "icons"


def png_to_ico(png_path: Path, ico_path: Path) -> None:
    """Wrap a PNG as a single-image ICO (Vista+ PNG-in-ICO)."""
    data = png_path.read_bytes()
    header = struct.pack("<HHH", 0, 1, 1)
    entry = struct.pack("<BBBBHHII", 0, 0, 0, 0, 1, 32, len(data), 22)
    ico_path.write_bytes(header + entry + data)


def main() -> None:
    DEST.mkdir(parents=True, exist_ok=True)
    (DEST / "32x32.png").write_bytes((PUBLIC / "icon-32.png").read_bytes())
    (DEST / "128x128.png").write_bytes((PUBLIC / "icon-128.png").read_bytes())
    (DEST / "henry.w@example.net").write_bytes((PUBLIC / "icon-256.png").read_bytes())
    (DEST / "icon.png").write_bytes((PUBLIC / "icon-512.png").read_bytes())
    # Linux bundler uses PNGs; keep a PNG-backed stub for tooling that expects .icns
    (DEST / "icon.icns").write_bytes((PUBLIC / "icon-512.png").read_bytes())
    png_to_ico(PUBLIC / "icon-256.png", DEST / "icon.ico")
    print("Tauri icons ready in", DEST)


if __name__ == "__main__":
    main()
