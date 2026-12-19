#!/usr/bin/env python3
"""Generate local PNG/GIF previews for ARA 1790 — MoveBreak Arena.

    pip install Pillow
    python3 tools/generate_media.py

Creates assets/screenshot.png and assets/animation.gif locally.
Binary files do not travel through the text-only snapshot push used
to publish this repository, so the README embeds the SVG versions
(assets/screenshot.svg, assets/animated.svg) instead. Upload the
PNG/GIF manually through the GitHub web UI if you want them in-repo.
"""

from __future__ import annotations

from pathlib import Path

try:
    from PIL import Image, ImageDraw
except ImportError as exc:
    raise SystemExit("Pillow not found. Run: pip install Pillow") from exc

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets"
W, H = 860, 540


def draw_scene(frame: int) -> Image.Image:
    img = Image.new("RGB", (W, H), (16, 19, 31))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([30, 26, 830, 514], radius=22, fill=(26, 31, 51), outline=(57, 64, 107), width=3)
    d.text((152, 56), "ARA 1790 - MoveBreak Arena", fill=(244, 246, 255))
    d.text((152, 92), "Move, play, repeat. English / Portugues / Espanol", fill=(167, 176, 208))
    bounce = [0, -14, -26, -14][frame % 4]
    cx, cy = 300, 250 + bounce
    d.ellipse([cx - 26, cy - 82, cx + 26, cy - 30], fill=(251, 146, 60))
    d.rounded_rectangle([cx - 16, cy - 26, cx + 16, cy + 38], radius=16, fill=(163, 230, 53))
    d.line([cx - 16, cy - 14, cx - 64, cy - 58], fill=(34, 211, 238), width=17)
    d.line([cx + 16, cy - 14, cx + 64, cy - 58], fill=(34, 211, 238), width=17)
    d.line([cx - 8, cy + 38, cx - 34, cy + 92], fill=(251, 146, 60), width=17)
    d.line([cx + 8, cy + 38, cx + 34, cy + 92], fill=(251, 146, 60), width=17)
    tx, ty = 560, 300 - [0, 40, 70, 40][frame % 4]
    d.ellipse([tx - 42, ty - 42, tx + 42, ty + 42], fill=(163, 230, 53), outline=(255, 255, 255), width=6)
    d.ellipse([tx - 26, ty - 26, tx + 26, ty + 26], fill=(251, 146, 60))
    d.ellipse([tx - 11, ty - 11, tx + 11, ty + 11], fill=(255, 255, 255))
    d.text((300, 430), "Jumping jacks", fill=(244, 246, 255), anchor="mm")
    d.text((560, 430), "Reaction game", fill=(244, 246, 255), anchor="mm")
    return img


def main() -> int:
    ASSETS.mkdir(exist_ok=True)
    png = draw_scene(2)
    png.save(ASSETS / "screenshot.png")
    print("saved assets/screenshot.png")
    frames = [draw_scene(f) for f in range(8)]
    frames[0].save(ASSETS / "animation.gif", save_all=True,
                   append_images=frames[1:], duration=280, loop=0, optimize=True)
    print("saved assets/animation.gif (8 frames)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
