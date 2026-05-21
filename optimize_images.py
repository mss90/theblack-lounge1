"""
optimize_images.py — Generate web-ready WebP variants, plus favicon & og.jpg.

For every image left in ./site/public/content/posts/ (after curate.py
has done its work), this produces three WebP variants at widths 800,
1200, and 1600 px:

    Cabc123_1.jpg  →  optimized/Cabc123_1-800.webp
                      optimized/Cabc123_1-1200.webp
                      optimized/Cabc123_1-1600.webp

It also generates two brand artifacts the rest of the site references:

  - site/public/favicon.ico       (multi-size .ico from a black tile +
                                   red "THE" + bold "B" monogram)
  - site/public/og.jpg            (1200×630 social-share image with the
                                   logo lockup and the tagline)

----------------------------------------------------------------------
Usage
----------------------------------------------------------------------
    python optimize_images.py
"""

from __future__ import annotations

import io
import sys
from pathlib import Path

# Unicode-safe console output on Windows (default cp1252) and elsewhere.
for stream in (sys.stdout, sys.stderr):
    try:
        stream.reconfigure(encoding="utf-8", errors="replace")  # type: ignore[union-attr]
    except (AttributeError, io.UnsupportedOperation):
        pass

try:
    from PIL import Image, ImageDraw, ImageFont
except ImportError as e:  # pragma: no cover
    sys.exit(
        f"[optimize] Missing dependency: {e.name}.\n"
        "Run: pip install -r requirements.txt"
    )

POSTS_DIR = Path("site/public/content/posts")
OPT_DIR = Path("site/public/content/optimized")
FAVICON_PATH = Path("site/public/favicon.ico")
OG_PATH = Path("site/public/og.jpg")

SIZES_PX = (800, 1200, 1600)
WEBP_QUALITY = 80
WEBP_METHOD = 6  # 0–6; higher = slower + smaller
IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".webp"}

# Brand tokens — keep in sync with lib/theme.ts
BRAND_RED = "#E5202A"
BRAND_BLACK = "#0A0A0A"
BRAND_OFF = "#F5F1EA"
BRAND_ASH = "#8A8A8A"
BRAND_NAME_WORD = "BLACK"
BRAND_THE = "THE"
BRAND_SUB = "Barber Lounge & Spa · Beirut"
BRAND_TAG = "Barbershop is not a hobby. It's a lifestyle."
BRAND_FOUNDER = "— By Mohamad Taki —"


# ----------------------------------------------------------------------
# Font loading — try platform-native bold sans first, then DejaVu, then
# fall back to PIL's default bitmap font. Default is only readable at
# small sizes, so we warn when it's used.
# ----------------------------------------------------------------------
_FONT_CANDIDATES_BOLD = [
    "arialbd.ttf",                                                   # Windows
    "Arial Bold.ttf",                                                # macOS
    "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",          # Debian/Ubuntu
    "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",  # Fedora
    "DejaVuSans-Bold.ttf",
]
_FONT_CANDIDATES_REG = [
    "arial.ttf",
    "Arial.ttf",
    "/System/Library/Fonts/Supplemental/Arial.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    "DejaVuSans.ttf",
]


def _load_font(size: int, *, bold: bool = True):
    candidates = _FONT_CANDIDATES_BOLD if bold else _FONT_CANDIDATES_REG
    for name in candidates:
        try:
            return ImageFont.truetype(name, size)
        except (OSError, IOError):
            continue
    print(
        f"[optimize] WARNING: no TTF font found, falling back to bitmap "
        f"default (size {size} will look small/jagged).",
        file=sys.stderr,
    )
    return ImageFont.load_default()


def _text_size(draw: ImageDraw.ImageDraw, text: str, font) -> tuple[int, int]:
    bbox = draw.textbbox((0, 0), text, font=font)
    return bbox[2] - bbox[0], bbox[3] - bbox[1]


# ----------------------------------------------------------------------
# WebP optimization
# ----------------------------------------------------------------------
def optimize_one(src: Path, out_dir: Path) -> list[Path]:
    out_dir.mkdir(parents=True, exist_ok=True)
    outputs: list[Path] = []

    with Image.open(src) as img:
        img = img.convert("RGB")
        orig_w, orig_h = img.size
        ratio = orig_h / orig_w if orig_w else 1.0

        for target_w in SIZES_PX:
            # Never upscale — cap at original width.
            w = min(target_w, orig_w)
            h = max(1, round(w * ratio))
            resized = img.resize((w, h), Image.LANCZOS) if (w, h) != (orig_w, orig_h) else img

            out_path = out_dir / f"{src.stem}-{target_w}.webp"
            resized.save(
                out_path,
                "WEBP",
                quality=WEBP_QUALITY,
                method=WEBP_METHOD,
            )
            outputs.append(out_path)

    return outputs


# ----------------------------------------------------------------------
# Favicon — multi-size .ico, the "THE + B" mark on black
# ----------------------------------------------------------------------
def build_favicon() -> None:
    FAVICON_PATH.parent.mkdir(parents=True, exist_ok=True)
    canvas = 256
    img = Image.new("RGB", (canvas, canvas), BRAND_BLACK)
    draw = ImageDraw.Draw(img)

    # Red THE box
    box_w, box_h = 100, 84
    box_left = 30
    box_top = (canvas - box_h) // 2
    draw.rectangle(
        [box_left, box_top, box_left + box_w, box_top + box_h],
        fill=BRAND_RED,
    )

    font_the = _load_font(42, bold=True)
    font_b = _load_font(116, bold=True)

    tw, th = _text_size(draw, BRAND_THE, font_the)
    draw.text(
        (
            box_left + (box_w - tw) // 2,
            box_top + (box_h - th) // 2 - int(th * 0.12),
        ),
        BRAND_THE,
        fill=BRAND_OFF,
        font=font_the,
    )

    # Bold "B" to the right
    bw, bh = _text_size(draw, "B", font_b)
    draw.text(
        (box_left + box_w + 20, (canvas - bh) // 2 - int(bh * 0.08)),
        "B",
        fill=BRAND_OFF,
        font=font_b,
    )

    img.save(
        FAVICON_PATH,
        format="ICO",
        sizes=[(16, 16), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)],
    )
    print(f"[optimize] wrote {FAVICON_PATH}")


# ----------------------------------------------------------------------
# Social share image — 1200×630 with the lockup + tagline
# ----------------------------------------------------------------------
def build_og_image() -> None:
    OG_PATH.parent.mkdir(parents=True, exist_ok=True)
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), BRAND_BLACK)
    draw = ImageDraw.Draw(img)

    # Subtle red hairline at top
    draw.rectangle([80, 80, 200, 82], fill=BRAND_RED)

    # Red THE box
    box_w, box_h = 150, 110
    box_left = 80
    box_top = 260
    draw.rectangle(
        [box_left, box_top, box_left + box_w, box_top + box_h],
        fill=BRAND_RED,
    )

    font_the = _load_font(64, bold=True)
    font_black = _load_font(150, bold=True)
    font_sub = _load_font(34, bold=False)
    font_tag = _load_font(28, bold=False)
    font_founder = _load_font(22, bold=False)

    tw, th = _text_size(draw, BRAND_THE, font_the)
    draw.text(
        (
            box_left + (box_w - tw) // 2,
            box_top + (box_h - th) // 2 - int(th * 0.12),
        ),
        BRAND_THE,
        fill=BRAND_OFF,
        font=font_the,
    )

    # BLACK to the right
    bx = box_left + box_w + 28
    by = box_top - 32
    draw.text((bx, by), BRAND_NAME_WORD, fill=BRAND_OFF, font=font_black)

    # Subtitle
    draw.text(
        (bx, by + 158),
        BRAND_SUB,
        fill=BRAND_OFF,
        font=font_sub,
    )

    # Tagline (bottom)
    draw.text(
        (80, H - 130),
        BRAND_TAG,
        fill=BRAND_ASH,
        font=font_tag,
    )

    # Founder credit (bottom right)
    fw, _ = _text_size(draw, BRAND_FOUNDER, font_founder)
    draw.text(
        (W - 80 - fw, H - 90),
        BRAND_FOUNDER,
        fill=BRAND_OFF,
        font=font_founder,
    )

    # Bottom red hairline
    draw.rectangle([80, H - 50, 230, H - 48], fill=BRAND_RED)

    img.save(OG_PATH, "JPEG", quality=92, optimize=True, progressive=True)
    print(f"[optimize] wrote {OG_PATH}")


# ----------------------------------------------------------------------
def main() -> int:
    if not POSTS_DIR.exists():
        print(
            f"[optimize] WARNING: {POSTS_DIR} doesn't exist — skipping photo "
            "resize step, but still building favicon + og.jpg.",
            file=sys.stderr,
        )
    else:
        count = 0
        for image in sorted(POSTS_DIR.iterdir()):
            if image.suffix.lower() not in IMAGE_EXTS:
                continue
            try:
                outs = optimize_one(image, OPT_DIR)
                print(f"  ✓ {image.name:40s} → {len(outs)} sizes")
                count += 1
            except (OSError, ValueError) as e:
                print(f"  ✗ {image.name}: {e}", file=sys.stderr)
        print(f"\n[optimize] resized {count} images → {OPT_DIR}")

    build_favicon()
    build_og_image()
    return 0


if __name__ == "__main__":
    sys.exit(main())
