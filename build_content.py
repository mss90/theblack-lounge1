"""
build_content.py — A→Z content pipeline for The Black Barber Lounge & Spa.

Runs the entire content workflow in one shot:

    1. scrape           Download photos from @theblackbarberlounge
                        (uses gallery-dl; requires IG cookies)
    2. curate           Filter out promotional graphics from the photos
                        (white-background / red-sale-tag / flat-bright tests)
    3. consolidate      Walk the curated content into one clean data.json
    4. ai_photos        Generate brand-matched AI photos for missing slots
                        (uses Pollinations.ai / Flux; no API key required)
    5. optimize         Generate WebP variants + favicon + og.jpg
    6. placeholders     Last-resort Pillow fallback for any still-missing slots

Every step is optional and graceful: if cookies are missing, scrape is
skipped and the rest runs on whatever is already on disk. The site
always ends up populated — real content first, placeholders for the rest.

----------------------------------------------------------------------
Usage
----------------------------------------------------------------------
    py build_content.py                # full pipeline
    py build_content.py --skip-scrape  # skip IG download, run the rest
    py build_content.py --only frames  # run only one step
    py build_content.py --only placeholders --force
"""

from __future__ import annotations

import argparse
import io
import subprocess
import sys
from pathlib import Path
from typing import Callable

# Unicode-safe console
for _s in (sys.stdout, sys.stderr):
    try:
        _s.reconfigure(encoding="utf-8", errors="replace")  # type: ignore[union-attr]
    except (AttributeError, io.UnsupportedOperation):
        pass

ROOT = Path(__file__).parent
PY = sys.executable


def _ok(msg: str) -> None:
    print(f"  ✓ {msg}")


def _info(msg: str) -> None:
    print(f"  · {msg}")


def _warn(msg: str) -> None:
    print(f"  ! {msg}")


def _step(label: str, fn: Callable[[], int]) -> bool:
    print(f"\n[{label}]")
    try:
        rc = fn()
    except Exception as e:  # don't let one step kill the pipeline
        _warn(f"{label} raised: {e}")
        return False
    if rc == 0:
        _ok(f"{label} done")
        return True
    _warn(f"{label} exited with code {rc}")
    return False


def _run(script: str, *args: str) -> int:
    return subprocess.call([PY, str(ROOT / script), *args])


# ---------------------------------------------------------------------
# Steps
# ---------------------------------------------------------------------
def step_scrape() -> int:
    cookies = ROOT / "cookies.txt"
    if not cookies.is_file() and "INSTAGRAM_COOKIES" not in __import__("os").environ:
        _warn(
            "no cookies.txt found — Instagram will reject anonymous requests.\n"
            "    Skipping scrape. To enable: export your IG cookies to ./cookies.txt\n"
            "    (Chrome extension: 'Get cookies.txt LOCALLY')"
        )
        return 0  # treat as a non-failure
    return _run("scrape.py")


def step_ai_photos(force: bool = False) -> int:
    args = ["--force"] if force else []
    return _run("generate_ai_photos.py", *args)


def step_curate() -> int:
    posts = ROOT / "site/public/content/posts"
    if not posts.exists() or not any(posts.iterdir()):
        _info("no scraped content yet — curate skipped")
        return 0
    return _run("curate.py")


def step_consolidate() -> int:
    return _run("consolidate.py")


def step_optimize() -> int:
    return _run("optimize_images.py")


def step_placeholders(force: bool = False) -> int:
    args = ["--force"] if force else []
    return _run("generate_placeholders.py", *args)


# ---------------------------------------------------------------------
STEPS = {
    "scrape": ("Scraping Instagram", lambda args: step_scrape()),
    "curate": ("Curating photos", lambda args: step_curate()),
    "consolidate": ("Consolidating into data.json", lambda args: step_consolidate()),
    "ai_photos": ("Generating AI photos for missing slots", lambda args: step_ai_photos(args.force)),
    "optimize": ("Optimizing (WebP, favicon, og)", lambda args: step_optimize()),
    "placeholders": ("Pillow fallback for any still-missing slots", lambda args: step_placeholders(args.force)),
}

DEFAULT_ORDER = ["scrape", "curate", "consolidate", "ai_photos", "optimize", "placeholders"]


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--only", choices=list(STEPS.keys()),
                        help="run a single step instead of the whole pipeline")
    parser.add_argument("--skip-scrape", action="store_true",
                        help="don't try to call Instagram, run the rest")
    parser.add_argument("--skip-placeholders", action="store_true",
                        help="don't regenerate placeholders; leave real content as-is")
    parser.add_argument("--force", action="store_true",
                        help="passed to ai_photos + placeholders")
    args = parser.parse_args()

    print("=" * 64)
    print("  THE BLACK BARBER LOUNGE & SPA — content pipeline")
    print("=" * 64)

    if args.only:
        label, fn = STEPS[args.only]
        ok = _step(label, lambda: fn(args))
        return 0 if ok else 1

    plan = list(DEFAULT_ORDER)
    if args.skip_scrape:
        plan.remove("scrape")
    if args.skip_placeholders:
        plan.remove("placeholders")

    results: list[tuple[str, bool]] = []
    for name in plan:
        label, fn = STEPS[name]
        results.append((label, _step(label, lambda fn=fn: fn(args))))

    print("\n" + "=" * 64)
    print("  Pipeline summary")
    print("=" * 64)
    for label, ok in results:
        mark = "✓" if ok else "✗"
        print(f"  {mark}  {label}")

    failed = [l for l, ok in results if not ok]
    if failed:
        print(f"\n[build_content] {len(failed)} step(s) failed — see logs above.")
        return 1
    print("\n[build_content] All steps completed. Refresh the website.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
