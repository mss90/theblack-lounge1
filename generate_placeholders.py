"""
generate_placeholders.py — Create dark, on-brand JPG placeholders.

Populates ./public/assets/images/ with ~40 cinematic placeholder JPGs at
every path the site references (hero, gallery, team, experience chapters,
Instagram grid, marquee). Each is a low-key warm-light composition with
subtle film grain and an occasional red accent — designed to demo the
site cleanly until real photography is dropped in.

Behavior:
  - By default, only generates files that DON'T already exist (safe to
    re-run; will never overwrite a real photo you've added).
  - With `--force`, overwrites everything.

Usage:
    py generate_placeholders.py
    py generate_placeholders.py --force
"""

from __future__ import annotations

import io
import sys
from pathlib import Path
from typing import NamedTuple

try:
    import numpy as np
    from PIL import Image, ImageDraw, ImageFilter, ImageFont
except ImportError as e:  # pragma: no cover
    sys.exit(
        f"[placeholders] Missing dependency: {e.name}.\n"
        "Run: pip install -r requirements.txt"
    )

# Unicode-safe console output on Windows
for _s in (sys.stdout, sys.stderr):
    try:
        _s.reconfigure(encoding="utf-8", errors="replace")  # type: ignore[union-attr]
    except (AttributeError, io.UnsupportedOperation):
        pass

OUTPUT = Path("public/assets/images")

BRAND_RED = (229, 32, 42)
BRAND_OFF = (245, 241, 234)


class Spec(NamedTuple):
    name: str
    w: int
    h: int
    label: str
    accent: bool        # show a red hairline / mini "THE" box
    palette: str        # "warm" | "cool" | "neutral"


# ----------------------------------------------------------------------
# Every image the site references, with a clear label so each placeholder
# is visually identifiable in the demo.
# ----------------------------------------------------------------------
SPECS: list[Spec] = [
    Spec("hero.jpg",       2000, 1250, "BEIRUT · BLACK BARBER LOUNGE",  True,  "warm"),
    Spec("about.jpg",       900, 1200, "MOHAMAD TAKI · FOUNDER",         True,  "warm"),

    # ---- Gallery (12) — varied aspect ratios for the masonry --------
    Spec("gallery-1.jpg",  1000, 1250, "GALLERY · 01",  True,  "warm"),
    Spec("gallery-2.jpg",   900, 1200, "GALLERY · 02",  False, "neutral"),
    Spec("gallery-3.jpg",  1100, 1100, "GALLERY · 03",  True,  "cool"),
    Spec("gallery-4.jpg",  1000, 1250, "GALLERY · 04",  False, "warm"),
    Spec("gallery-5.jpg",  1500,  900, "GALLERY · 05",  True,  "warm"),
    Spec("gallery-6.jpg",   900, 1350, "GALLERY · 06",  False, "neutral"),
    Spec("gallery-7.jpg",  1000, 1250, "GALLERY · 07",  True,  "warm"),
    Spec("gallery-8.jpg",  1100, 1100, "GALLERY · 08",  False, "cool"),
    Spec("gallery-9.jpg",  1000, 1400, "GALLERY · 09",  True,  "warm"),
    Spec("gallery-10.jpg", 1500,  900, "GALLERY · 10",  False, "neutral"),
    Spec("gallery-11.jpg", 1000, 1250, "GALLERY · 11",  True,  "warm"),
    Spec("gallery-12.jpg",  900, 1200, "GALLERY · 12",  False, "warm"),

    # ---- Experience (4 chapters) ------------------------------------
    Spec("experience-1.jpg", 1800, 1200, "01 · ARRIVAL",   True, "warm"),
    Spec("experience-2.jpg", 1800, 1200, "02 · THE CHAIR", True, "warm"),
    Spec("experience-3.jpg", 1800, 1200, "03 · THE CRAFT", True, "neutral"),
    Spec("experience-4.jpg", 1800, 1200, "04 · THE FINISH",True, "warm"),

    # ---- Team (portraits + hover-action shots) ----------------------
    Spec("team-1.jpg",        900, 1200, "MOHAMAD TAKI",  True,  "warm"),
    Spec("team-1-action.jpg", 900, 1200, "AT THE CHAIR",  False, "warm"),
    Spec("team-2.jpg",        900, 1200, "ELIE SAAB",     True,  "neutral"),
    Spec("team-2-action.jpg", 900, 1200, "AT WORK",       False, "warm"),
    Spec("team-3.jpg",        900, 1200, "RAMI KHOURY",   True,  "cool"),
    Spec("team-3-action.jpg", 900, 1200, "AT WORK",       False, "warm"),
    Spec("team-4.jpg",        900, 1200, "JAD MANSOUR",   True,  "warm"),
    Spec("team-4-action.jpg", 900, 1200, "AT WORK",       False, "neutral"),

    # ---- Instagram 3x3 grid -----------------------------------------
    Spec("ig-1.jpg", 1080, 1080, "@TBL · 01", True,  "warm"),
    Spec("ig-2.jpg", 1080, 1080, "@TBL · 02", False, "neutral"),
    Spec("ig-3.jpg", 1080, 1080, "@TBL · 03", False, "warm"),
    Spec("ig-4.jpg", 1080, 1080, "@TBL · 04", True,  "warm"),
    Spec("ig-5.jpg", 1080, 1080, "@TBL · 05", False, "cool"),
    Spec("ig-6.jpg", 1080, 1080, "@TBL · 06", False, "warm"),
    Spec("ig-7.jpg", 1080, 1080, "@TBL · 07", True,  "warm"),
    Spec("ig-8.jpg", 1080, 1080, "@TBL · 08", False, "neutral"),
    Spec("ig-9.jpg", 1080, 1080, "@TBL · 09", False, "warm"),

    # ---- Marquee row ------------------------------------------------
    Spec("marquee-1.jpg", 1200, 800, "", True,  "warm"),
    Spec("marquee-2.jpg", 1200, 800, "", False, "neutral"),
    Spec("marquee-3.jpg", 1200, 800, "", False, "warm"),
    Spec("marquee-4.jpg", 1200, 800, "", True,  "cool"),
    Spec("marquee-5.jpg", 1200, 800, "", False, "warm"),
    Spec("marquee-6.jpg", 1200, 800, "", False, "neutral"),
    Spec("marquee-7.jpg", 1200, 800, "", True,  "warm"),
    Spec("marquee-8.jpg", 1200, 800, "", False, "warm"),
]


# ----------------------------------------------------------------------
# Font loading — bold sans for the labels
# ----------------------------------------------------------------------
def _load_font(size: int):
    for name in (
        "arialbd.ttf",
        "Arial Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "DejaVuSans-Bold.ttf",
    ):
        try:
            return ImageFont.truetype(name, size)
        except (OSError, IOError):
            continue
    return ImageFont.load_default()


# ----------------------------------------------------------------------
# Image synthesis
# ----------------------------------------------------------------------
def _palette_base(palette: str) -> tuple[int, int, int]:
    """Deepest shadow color. Tuned to match the warm-amber/deep-black
    palette of the AI-generated samples — the brand baseline."""
    if palette == "warm":
        return (28, 20, 14)         # deep brown-black like the AI hero
    if palette == "cool":
        return (16, 20, 26)
    return (22, 22, 22)


def _palette_glow(palette: str) -> tuple[float, float, float]:
    """Light-blob tint multipliers (R, G, B). Warm palette is biased
    toward the amber tungsten color (~RGB 240, 160, 80) seen in the
    AI brand samples."""
    if palette == "warm":
        return (1.80, 1.15, 0.55)   # warm tungsten lamp — strong amber
    if palette == "cool":
        return (0.70, 1.00, 1.45)   # cool window light
    return (1.10, 1.05, 0.95)       # slightly warm neutral


def make_image(spec: Spec, idx: int) -> Image.Image:
    """
    Compose a moody, photographic-looking interior placeholder by layering:
      1. Dark palette-tinted base
      2. A bright primary light source + 2-4 secondary fill lights
      3. Dark structural silhouettes (suggesting counter, mirror frame, chair back)
      4. Edge highlights where light catches those silhouettes
      5. Mild film grain
      6. Soft vignette
      7. Optional subtle red brand accent (THE box / hairline)

    No wireframe labels — the goal is "moody interior photo," not
    "this slot is GALLERY 3".
    """
    rng = np.random.default_rng(idx * 31 + 7)
    w, h = spec.w, spec.h

    base_r, base_g, base_b = _palette_base(spec.palette)
    arr = np.full((h, w, 3), [base_r, base_g, base_b], dtype=np.float32)
    glow_r, glow_g, glow_b = _palette_glow(spec.palette)

    yy, xx = np.ogrid[:h, :w]

    # ----- Lighting --------------------------------------------------
    # One strong primary light source + several softer fill lights.
    primary_cx = int(rng.integers(int(w * 0.28), int(w * 0.72)))
    primary_cy = int(rng.integers(int(h * 0.30), int(h * 0.70)))

    def add_blob(cx: int, cy: int, radius: float, intensity: float, tint_var: float = 1.0) -> None:
        dist = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2)
        glow = np.clip(1.0 - dist / radius, 0.0, 1.0) ** 1.75
        arr[..., 0] += glow * intensity * glow_r * tint_var
        arr[..., 1] += glow * intensity * glow_g
        arr[..., 2] += glow * intensity * glow_b * (2.0 - tint_var)

    add_blob(
        primary_cx, primary_cy,
        radius=max(w, h) * float(rng.uniform(0.45, 0.75)),
        intensity=float(rng.uniform(115, 170)),
    )
    for _ in range(int(rng.integers(2, 5))):
        add_blob(
            cx=int(rng.integers(int(w * 0.08), int(w * 0.92))),
            cy=int(rng.integers(int(h * 0.08), int(h * 0.92))),
            radius=max(w, h) * float(rng.uniform(0.18, 0.42)),
            intensity=float(rng.uniform(32, 75)),
            tint_var=float(rng.uniform(0.82, 1.18)),
        )

    # ----- Structural silhouettes ------------------------------------
    # 1-3 dark shapes that suggest furniture / architecture.
    num_shapes = int(rng.integers(1, 4))
    for _ in range(num_shapes):
        shape_type = int(rng.integers(0, 4))
        if shape_type == 0:
            # Vertical column / mirror frame on a side
            side = float(rng.choice([0.03, 0.82]))
            sx = int(w * side)
            sw = int(w * float(rng.uniform(0.07, 0.16)))
            sy = int(h * float(rng.uniform(0.0, 0.18)))
            sh = h - sy
        elif shape_type == 1:
            # Bottom counter / chair-back across the lower section
            sx = int(w * float(rng.uniform(0.0, 0.18)))
            sw = int(w * float(rng.uniform(0.6, 1.0)))
            sy = int(h * float(rng.uniform(0.68, 0.82)))
            sh = h - sy
        elif shape_type == 2:
            # Floating mid-frame block (chair seat, mirror, picture frame)
            sx = int(w * float(rng.uniform(0.12, 0.6)))
            sw = int(w * float(rng.uniform(0.14, 0.28)))
            sy = int(h * float(rng.uniform(0.32, 0.65)))
            sh = int(h * float(rng.uniform(0.14, 0.28)))
        else:
            # Wide horizon band — a back wall or shelf line
            sx = 0
            sw = w
            sy = int(h * float(rng.uniform(0.18, 0.34)))
            sh = max(2, int(h * float(rng.uniform(0.005, 0.018))))

        ex = min(w, sx + sw)
        ey = min(h, sy + sh)
        if ex <= sx or ey <= sy:
            continue

        # Darken with a soft gradient inside the shape (not a flat black box)
        darken = float(rng.uniform(0.38, 0.62))
        # Slight gradient on the silhouette so it doesn't look like a sticker
        gradient = np.linspace(darken, darken * 1.08, ey - sy)[:, None, None]
        arr[sy:ey, sx:ex] *= gradient

        # Edge highlight on the side facing the primary light
        edge_color = float(rng.uniform(95, 165))
        edge_w = max(1, int(w * 0.0035))
        shape_cx = (sx + ex) / 2
        if primary_cx < shape_cx and sx > 1:
            # Light hits the left edge of the shape
            arr[sy:ey, sx:sx + edge_w, 0] += edge_color * glow_r * 0.55
            arr[sy:ey, sx:sx + edge_w, 1] += edge_color * glow_g * 0.55
            arr[sy:ey, sx:sx + edge_w, 2] += edge_color * glow_b * 0.55
        elif ex < w - 1:
            arr[sy:ey, ex - edge_w:ex, 0] += edge_color * glow_r * 0.55
            arr[sy:ey, ex - edge_w:ex, 1] += edge_color * glow_g * 0.55
            arr[sy:ey, ex - edge_w:ex, 2] += edge_color * glow_b * 0.55

        # Top edge highlight if light is above
        if primary_cy < (sy + ey) / 2 and sy > 1:
            arr[sy:sy + edge_w, sx:ex, 0] += edge_color * glow_r * 0.35
            arr[sy:sy + edge_w, sx:ex, 1] += edge_color * glow_g * 0.35
            arr[sy:sy + edge_w, sx:ex, 2] += edge_color * glow_b * 0.35

    # ----- Bokeh blobs ----------------------------------------------
    # Tiny bright warm circles in the background — read as out-of-focus
    # lamps / candles. This is what makes the AI samples feel "photographic".
    num_bokeh = int(rng.integers(2, 6))
    for _ in range(num_bokeh):
        bcx = int(rng.integers(0, w))
        bcy = int(rng.integers(0, int(h * 0.55)))  # upper half only
        br = float(rng.uniform(max(w, h) * 0.015, max(w, h) * 0.04))
        intensity = float(rng.uniform(120, 220))
        dist = np.sqrt((xx - bcx) ** 2 + (yy - bcy) ** 2)
        # Sharp core, soft halo
        core = np.exp(-(dist ** 2) / (2 * (br * 0.45) ** 2))
        halo = np.exp(-(dist ** 2) / (2 * (br * 1.6) ** 2)) * 0.4
        bokeh = core + halo
        arr[..., 0] += bokeh * intensity * 1.6
        arr[..., 1] += bokeh * intensity * 0.95
        arr[..., 2] += bokeh * intensity * 0.45

    # ----- Grain & vignette ------------------------------------------
    noise = rng.normal(0.0, 6.5, (h, w, 1)).astype(np.float32)
    arr += noise

    cy_v, cx_v = h / 2.0, w / 2.0
    dist_v = np.sqrt((xx - cx_v) ** 2 + (yy - cy_v) ** 2)
    max_d = float(np.sqrt(cx_v ** 2 + cy_v ** 2))
    vignette = (dist_v / max_d) ** 2.4
    arr -= vignette[..., None] * 24.0

    arr = np.clip(arr, 0, 255).astype(np.uint8)
    img = Image.fromarray(arr, "RGB")

    # Stronger soft-focus blur — matches the bokeh / shallow-DOF feel of
    # the AI samples. Bokeh circles end up appropriately blurred too.
    img = img.filter(ImageFilter.GaussianBlur(radius=1.4))

    draw = ImageDraw.Draw(img)

    # ----- Brand accents (optional, subtle) --------------------------
    if spec.accent:
        choice = int(rng.integers(0, 3))
        if choice == 0:
            bx = int(w * 0.05)
            by = int(h * 0.07)
            box_w, box_h = int(w * 0.07), int(h * 0.045)
            draw.rectangle([bx, by, bx + box_w, by + box_h], fill=BRAND_RED)
            font_the = _load_font(max(10, int(h * 0.024)))
            draw.text(
                (bx + box_w * 0.18, by + box_h * 0.18),
                "THE", fill=BRAND_OFF, font=font_the,
            )
        elif choice == 1:
            y = int(h * float(rng.uniform(0.78, 0.92)))
            x1 = int(w * 0.05)
            x2 = x1 + int(w * float(rng.uniform(0.06, 0.13)))
            draw.line([(x1, y), (x2, y)], fill=BRAND_RED, width=max(2, h // 400))
        else:
            x = int(w * float(rng.uniform(0.86, 0.94)))
            y1 = int(h * 0.1)
            y2 = y1 + int(h * float(rng.uniform(0.10, 0.24)))
            draw.line([(x, y1), (x, y2)], fill=BRAND_RED, width=max(2, w // 400))

    return img


# ----------------------------------------------------------------------
def main() -> int:
    force = "--force" in sys.argv[1:]
    OUTPUT.mkdir(parents=True, exist_ok=True)

    generated = 0
    skipped = 0

    for idx, spec in enumerate(SPECS):
        path = OUTPUT / spec.name
        path.parent.mkdir(parents=True, exist_ok=True)   # supports `reels/` subdir
        if path.exists() and not force:
            skipped += 1
            continue
        img = make_image(spec, idx)
        img.save(path, "JPEG", quality=82, optimize=True, progressive=True)
        print(f"  generated  {spec.name:28s}  {spec.w}x{spec.h}  {spec.palette}")
        generated += 1

    print(
        f"\n[placeholders] generated: {generated}, skipped (already exist): {skipped}"
    )
    if not force and skipped:
        print(
            "[placeholders] (re-run with --force to regenerate existing files)"
        )
    return 0


if __name__ == "__main__":
    sys.exit(main())
