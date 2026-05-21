"""
consolidate.py — Walk the scraped posts and emit a single data.json.

Reads every `*.json` sidecar that scrape.py / gallery-dl wrote into
./site/public/content/posts/, pairs each with its image, and produces
./site/public/content/data.json with brand info + a sorted list of posts.

----------------------------------------------------------------------
Output schema (data.json)
----------------------------------------------------------------------
    {
      "brand":  { name, tagline, founder, ... },
      "posts":  [
        {
          "id":       "Cabc123",                          # IG shortcode
          "image":    "/content/posts/Cabc123_1.jpg",     # web path
          "caption":  "Fade and a hot towel.",
          "date":     "2024-11-02T14:33:00",              # ISO-8601
          "likes":    248,
          "carousel_index": 1                             # for sidecars
        },
        ...
      ],
      "stats":  { total_posts, generated_at }
    }

----------------------------------------------------------------------
Usage
----------------------------------------------------------------------
    python consolidate.py
"""

from __future__ import annotations

import io
import json
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

# Make Unicode console output safe on Windows (default cp1252) and elsewhere.
for stream in (sys.stdout, sys.stderr):
    try:
        stream.reconfigure(encoding="utf-8", errors="replace")  # type: ignore[union-attr]
    except (AttributeError, io.UnsupportedOperation):
        pass

POSTS_DIR = Path("site/public/content/posts")
DATA_JSON = Path("site/public/content/data.json")
WEB_PREFIX = "/content/posts"

IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".webp"}

# Hardcoded so the data.json is self-contained for the site. Keep in sync
# with lib/content.ts when the owner edits brand details.
BRAND: dict[str, Any] = {
    "name": "The Black Barber Lounge & Spa",
    "short": "The Black",
    "tagline": "Barbershop is not a hobby. It's a lifestyle.",
    "founder": "Mohamad Taki",
    "description": (
        "A craft-driven barber lounge and spa in the heart of Beirut. "
        "Precision cuts, hot-towel shaves, and a room built for the modern gentleman."
    ),
    "city": "Beirut",
    "country": "Lebanon",
    "address": "Tallet El Khayat, Road 7 Street, Bachir Kassar, Beirut, Lebanon",
    "phone": "+961 1 000 000",
    "email": "hello@theblackbarberlounge.com",
    "instagram": {
        "handle": "theblackbarberlounge",
        "url": "https://instagram.com/theblackbarberlounge",
        "followers": "13.2K",
    },
    "hours": [
        {"day": "Mon — Thu", "time": "10:00 — 21:00"},
        {"day": "Friday",    "time": "10:00 — 22:00"},
        {"day": "Saturday",  "time": "09:00 — 22:00"},
        {"day": "Sunday",    "time": "By appointment"},
    ],
}


def _coalesce(d: dict[str, Any], *keys: str, default: Any = None) -> Any:
    """Return the first non-empty value across `keys`."""
    for k in keys:
        v = d.get(k)
        if v not in (None, "", 0):
            return v
    return default


def _find_image_for(sidecar: Path) -> Path | None:
    """gallery-dl writes `<image>.json` next to `<image>` — strip `.json`."""
    image = sidecar.parent / sidecar.name.removesuffix(".json")
    if image.exists() and image.suffix.lower() in IMAGE_EXTS:
        return image
    # Fallback: match by stem with any image extension.
    stem = image.stem
    for candidate in sidecar.parent.iterdir():
        if candidate.stem == stem and candidate.suffix.lower() in IMAGE_EXTS:
            return candidate
    return None


def _normalize_date(raw: Any) -> str:
    """Accept ISO strings, epoch ints, or datetime — return ISO-8601."""
    if raw is None:
        return ""
    if isinstance(raw, (int, float)):
        try:
            return datetime.fromtimestamp(raw, tz=timezone.utc).isoformat()
        except (OverflowError, OSError, ValueError):
            return ""
    s = str(raw).strip()
    # gallery-dl uses "YYYY-MM-DD HH:MM:SS" sometimes — make it ISO-ish
    if " " in s and "T" not in s:
        s = s.replace(" ", "T", 1)
    return s


def collect_posts() -> list[dict[str, Any]]:
    if not POSTS_DIR.exists():
        return []

    posts: list[dict[str, Any]] = []
    for sidecar in sorted(POSTS_DIR.glob("*.json")):
        try:
            meta = json.loads(sidecar.read_text(encoding="utf-8"))
        except (json.JSONDecodeError, OSError):
            continue

        image = _find_image_for(sidecar)
        if image is None:
            continue

        shortcode = _coalesce(meta, "shortcode", "code", "post_shortcode")
        if not shortcode:
            # fall back to the filename stem (e.g. "Cabc123_1" → "Cabc123")
            shortcode = image.stem.split("_", 1)[0]

        caption = (_coalesce(meta, "description", "caption", default="") or "").strip()
        date = _normalize_date(_coalesce(meta, "date", "taken_at", "timestamp"))
        likes = int(_coalesce(meta, "likes", "like_count", default=0) or 0)
        carousel_index = int(_coalesce(meta, "num", default=1) or 1)

        posts.append({
            "id": shortcode,
            "image": f"{WEB_PREFIX}/{image.name}",
            "caption": caption,
            "date": date,
            "likes": likes,
            "carousel_index": carousel_index,
        })

    # Most recent first; carousel order preserved within a post.
    posts.sort(key=lambda p: (p["date"] or "", -p["carousel_index"]), reverse=True)
    return posts


def main() -> int:
    posts = collect_posts()

    output = {
        "brand": BRAND,
        "posts": posts,
        "stats": {
            "total_posts": len(posts),
            "generated_at": datetime.now(timezone.utc).isoformat(),
        },
    }

    DATA_JSON.parent.mkdir(parents=True, exist_ok=True)
    DATA_JSON.write_text(
        json.dumps(output, indent=2, ensure_ascii=False),
        encoding="utf-8",
    )

    print(f"[consolidate] Wrote {len(posts)} posts → {DATA_JSON}")
    if not posts:
        print("[consolidate] (No posts found. Did scrape.py run successfully?)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
