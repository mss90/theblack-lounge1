"""
curate.py — Drop promotional graphics, keep editorial barbershop photos.

Real barbershop photography is dark, warm, low-saturation. Promo graphics
on a brand's Instagram tend to look very different: white backgrounds,
red SALE / OFFER tags, flat saturated fills, big bright headlines. This
script encodes that contrast as three Pillow + NumPy heuristics.

For each image in ./site/public/content/posts/:

  1. "Too much white background"
     > 40% of pixels are near-white. Editorial photos don't blow out
     white; product / promo graphics do.

  2. "Red sale tag"
     A meaningful share of pixels are saturated red (R high, G/B low).
     Catches sale tags, OFFER ribbons, callout banners. The branding
     uses red sparingly, so a real shop photo never trips this.

  3. "Flat bright color graphic"
     Mean HSV saturation AND mean brightness both high → no shadows,
     no warm low-light vibe → it's a graphic, not a photograph.

Rejected images + their JSON sidecars are MOVED (not deleted) to
./site/public/content/rejected/ so the owner can review them before
deletion. A `curate-report.json` summary is written alongside.

----------------------------------------------------------------------
Usage
----------------------------------------------------------------------
    python curate.py
    python curate.py --dry-run    # print decisions, move nothing
"""

from __future__ import annotations

import io
import json
import shutil
import sys
from pathlib import Path

# Unicode-safe console output on Windows (default cp1252) and elsewhere.
for _stream in (sys.stdout, sys.stderr):
    try:
        _stream.reconfigure(encoding="utf-8", errors="replace")  # type: ignore[union-attr]
    except (AttributeError, io.UnsupportedOperation):
        pass

try:
    import numpy as np
    from PIL import Image, UnidentifiedImageError
except ImportError as e:  # pragma: no cover
    sys.exit(
        f"[curate] Missing dependency: {e.name}.\n"
        "Run: pip install -r requirements.txt"
    )

POSTS_DIR = Path("site/public/content/posts")
REJECTED_DIR = POSTS_DIR.parent / "rejected"
REPORT_PATH = POSTS_DIR.parent / "curate-report.json"

IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".webp"}

# --- Tunable thresholds -----------------------------------------------
# All thresholds reasoned about for 8-bit RGB / HSV.
WHITE_PIXEL_RGB_MIN = 240          # R, G, B all above this == "near-white"
WHITE_RATIO_MAX = 0.40             # > 40% near-white = drop
RED_RATIO_MAX = 0.06               # > 6% saturated-red pixels = drop
SAT_MEAN_PROMO = 145               # HSV S mean above this is "very colorful"
VAL_MEAN_PROMO = 180               # AND V mean above this is "very bright"
ANALYSIS_MAX_DIM = 512             # downsample for speed
# ----------------------------------------------------------------------


def analyze(path: Path) -> tuple[bool, str, dict[str, float]]:
    """Return (approved, reason, metrics)."""
    try:
        with Image.open(path) as img:
            img = img.convert("RGB")
            img.thumbnail((ANALYSIS_MAX_DIM, ANALYSIS_MAX_DIM))
            rgb = np.asarray(img, dtype=np.uint8)
            hsv = np.asarray(img.convert("HSV"), dtype=np.uint8)
    except (UnidentifiedImageError, OSError) as e:
        return False, f"unreadable ({e})", {}

    h, w, _ = rgb.shape
    total = float(h * w) or 1.0
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    sat, val = hsv[..., 1], hsv[..., 2]

    # 1. Near-white pixel ratio
    white_mask = (
        (r > WHITE_PIXEL_RGB_MIN)
        & (g > WHITE_PIXEL_RGB_MIN)
        & (b > WHITE_PIXEL_RGB_MIN)
    )
    white_ratio = float(white_mask.sum()) / total

    # 2. Saturated-red ratio. "Red" = R clearly dominant, G & B both low.
    red_mask = (r > 180) & (g < 100) & (b < 100)
    red_ratio = float(red_mask.sum()) / total

    # 3. Flat bright graphic
    sat_mean = float(sat.mean())
    val_mean = float(val.mean())

    metrics = {
        "white_ratio": round(white_ratio, 3),
        "red_ratio": round(red_ratio, 3),
        "sat_mean": round(sat_mean, 1),
        "val_mean": round(val_mean, 1),
    }

    if white_ratio > WHITE_RATIO_MAX:
        return False, f"white background ({white_ratio:.0%})", metrics
    if red_ratio > RED_RATIO_MAX:
        return False, f"red promo region ({red_ratio:.0%})", metrics
    if sat_mean > SAT_MEAN_PROMO and val_mean > VAL_MEAN_PROMO:
        return False, (
            f"flat bright graphic (sat={sat_mean:.0f}, val={val_mean:.0f})"
        ), metrics

    return True, "ok", metrics


def _sidecar_for(image: Path) -> Path:
    """gallery-dl sidecar is `<image-filename>.json`."""
    return image.with_name(image.name + ".json")


def main() -> int:
    dry = "--dry-run" in sys.argv[1:]

    if not POSTS_DIR.exists():
        print(f"[curate] ERROR: {POSTS_DIR} doesn't exist. Run scrape.py first.", file=sys.stderr)
        return 1

    if not dry:
        REJECTED_DIR.mkdir(parents=True, exist_ok=True)

    report: dict[str, list[dict]] = {"approved": [], "rejected": []}

    for image in sorted(POSTS_DIR.iterdir()):
        if image.suffix.lower() not in IMAGE_EXTS:
            continue

        approved, reason, metrics = analyze(image)
        entry = {"file": image.name, "reason": reason, "metrics": metrics}

        if approved:
            report["approved"].append(entry)
            print(f"  keep  · {image.name:40s} {reason}")
        else:
            report["rejected"].append(entry)
            print(f"  drop  · {image.name:40s} {reason}")
            if not dry:
                for fp in (image, _sidecar_for(image)):
                    if fp.exists():
                        shutil.move(str(fp), str(REJECTED_DIR / fp.name))

    if not dry:
        REPORT_PATH.parent.mkdir(parents=True, exist_ok=True)
        REPORT_PATH.write_text(
            json.dumps(report, indent=2, ensure_ascii=False),
            encoding="utf-8",
        )

    print(
        f"\n[curate] approved: {len(report['approved'])}, "
        f"rejected: {len(report['rejected'])}"
        + ("  (dry run — nothing moved)" if dry else f"\n[curate] report: {REPORT_PATH}")
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
