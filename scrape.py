"""
scrape.py — Download the brand's Instagram photos + captions.

Uses `gallery-dl` to grab posts from @theblackbarberlounge and writes them
to ./site/public/content/posts/.

----------------------------------------------------------------------
Setup
----------------------------------------------------------------------
    pip install -r requirements.txt

Instagram requires session cookies for most scraping. Two ways to supply
them:

  1. Export your browser cookies (e.g. "Get cookies.txt LOCALLY" Chrome
     extension) while logged into Instagram and save them next to this
     script as `cookies.txt`. Easiest.

  2. Set the INSTAGRAM_COOKIES env var to a custom cookie-file path.

  3. Or have gallery-dl pull cookies straight from your browser:
        gallery-dl --cookies-from-browser firefox ...
     Set the env var COOKIES_FROM_BROWSER=firefox to enable that path.

----------------------------------------------------------------------
Usage
----------------------------------------------------------------------
    python scrape.py                          # default: theblackbarberlounge
    python scrape.py someotherhandle          # override handle
    python scrape.py @someotherhandle         # @-prefix is fine
"""

from __future__ import annotations

import io
import os
import shutil
import subprocess
import sys
from pathlib import Path

# Unicode-safe console output on Windows (default cp1252) and elsewhere.
for _stream in (sys.stdout, sys.stderr):
    try:
        _stream.reconfigure(encoding="utf-8", errors="replace")  # type: ignore[union-attr]
    except (AttributeError, io.UnsupportedOperation):
        pass

DEFAULT_HANDLE = "theblackbarberlounge"
OUTPUT_DIR = Path("site/public/content/posts")


def main() -> int:
    handle = (sys.argv[1] if len(sys.argv) > 1 else DEFAULT_HANDLE).lstrip("@")
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    if shutil.which("gallery-dl") is None:
        print(
            "[scrape] ERROR: `gallery-dl` is not installed or not on PATH.\n"
            "         Install with: pip install -r requirements.txt",
            file=sys.stderr,
        )
        return 1

    cmd: list[str] = [
        "gallery-dl",
        # Pin output directly into OUTPUT_DIR (skip gallery-dl's default
        # nested {category}/{username}/ tree).
        "--directory",
        str(OUTPUT_DIR),
        # Write a JSON sidecar next to each image with caption / date /
        # likes / shortcode. consolidate.py reads these.
        "--write-metadata",
        # Predictable filename so consolidate.py can pair image ↔ sidecar.
        # `shortcode` is the IG post code (e.g. "Cabc123"); `num` is the
        # 1-based index inside carousels.
        "--filename",
        "{shortcode}_{num}.{extension}",
        # Don't redownload anything already on disk.
        "--no-skip-files",
        "--abort",
        "3",
        f"https://www.instagram.com/{handle}/",
    ]

    # ------------------------------------------------------------------
    # Auth — prefer cookies.txt next to the script; fall back to browser.
    # ------------------------------------------------------------------
    cookies_path = Path(
        os.environ.get("INSTAGRAM_COOKIES")
        or (Path(__file__).parent / "cookies.txt")
    )
    browser = os.environ.get("COOKIES_FROM_BROWSER")

    if cookies_path.is_file():
        cmd.extend(["--cookies", str(cookies_path)])
        print(f"[scrape] Using cookies from {cookies_path}")
    elif browser:
        cmd.extend(["--cookies-from-browser", browser])
        print(f"[scrape] Pulling cookies from {browser}")
    else:
        print(
            "[scrape] WARNING: no cookies configured. Instagram will likely\n"
            "         reject anonymous requests. See header docstring.",
            file=sys.stderr,
        )

    print(f"[scrape] Scraping @{handle} → {OUTPUT_DIR}")
    print(f"[scrape] $ {' '.join(cmd)}")
    try:
        return subprocess.call(cmd)
    except KeyboardInterrupt:
        print("\n[scrape] Interrupted.", file=sys.stderr)
        return 130


if __name__ == "__main__":
    sys.exit(main())
