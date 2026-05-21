"""
extract_frames.py — Pull the best still photos out of the brand's reels.

After scrape.py downloads videos from @theblackbarberlounge into
./site/public/content/posts/, this script:

  1. Walks every .mp4 / .mov / .webm in there
  2. Samples a candidate frame every N seconds (default 1.5)
  3. Scores each candidate on:
       - Sharpness   (Laplacian variance — rejects blurry frames)
       - Brightness  (rejects too-dark or blown-out frames)
       - Edge density (rejects flat / featureless frames)
  4. Deduplicates near-identical frames via 64-bit dhash
  5. Keeps the top K diverse stills per video (default 3)
  6. Writes them as JPGs to ./public/assets/images/reels/
  7. Writes ./lib/reels.json — the manifest the site reads at build time

The new "In Motion" section on the website auto-populates from that
manifest. No code edits required after running this.

----------------------------------------------------------------------
Usage
----------------------------------------------------------------------
    py extract_frames.py
    py extract_frames.py --per-video 5     # keep top 5 stills per video
    py extract_frames.py --interval 2      # sample every 2s (default 1.5)
    py extract_frames.py --force           # wipe + regenerate all stills
"""

from __future__ import annotations

import argparse
import io
import json
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import NamedTuple

try:
    import cv2  # type: ignore
    import numpy as np
except ImportError as e:  # pragma: no cover
    sys.exit(
        f"[frames] Missing dependency: {e.name}.\n"
        "Run: pip install -r requirements.txt"
    )

# Unicode-safe console output on Windows
for _s in (sys.stdout, sys.stderr):
    try:
        _s.reconfigure(encoding="utf-8", errors="replace")  # type: ignore[union-attr]
    except (AttributeError, io.UnsupportedOperation):
        pass


VIDEO_DIR = Path("site/public/content/posts")
OUTPUT_DIR = Path("public/assets/images/reels")
MANIFEST_PATH = Path("lib/reels.json")
WEB_PREFIX = "/assets/images/reels"

VIDEO_EXTS = {".mp4", ".mov", ".webm", ".m4v"}

# ----- Tunables --------------------------------------------------------
SHARPNESS_MIN = 80         # Laplacian variance below = blurry, skip
BRIGHTNESS_MIN = 30        # too dark, skip
BRIGHTNESS_MAX = 225       # blown out, skip
EDGE_DENSITY_MIN = 3.0     # too flat / no detail, skip
HASH_DIFF_MIN = 12         # hamming distance between kept hashes (0..64)
JPEG_QUALITY = 88
# -----------------------------------------------------------------------


class FrameCandidate(NamedTuple):
    timestamp_sec: float
    sharpness: float
    brightness: float
    edges: float
    score: float
    image: "np.ndarray"
    phash: int


# ----------------------------------------------------------------------
# Image analysis
# ----------------------------------------------------------------------
def perceptual_hash(gray: "np.ndarray") -> int:
    """dhash: 8x9 grayscale, horizontal diff -> 64-bit int."""
    small = cv2.resize(gray, (9, 8), interpolation=cv2.INTER_AREA)
    diff = small[:, 1:] > small[:, :-1]
    bits = diff.flatten().astype(np.uint8)
    out = 0
    for b in bits:
        out = (out << 1) | int(b)
    return out


def hamming(a: int, b: int) -> int:
    return (a ^ b).bit_count()


def score_frame(frame_bgr: "np.ndarray") -> tuple[float, float, float, float]:
    """Return (sharpness, brightness, edge_density, composite_score)."""
    gray = cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2GRAY)
    sharp = float(cv2.Laplacian(gray, cv2.CV_64F).var())
    brightness = float(gray.mean())
    edges = float(cv2.Canny(gray, 80, 160).mean())
    # Composite: sharpness dominates; edges add texture; penalize extreme
    # exposures. Tuned to favor low-key warm interiors (the brand vibe).
    bright_penalty = max(0.0, abs(brightness - 130.0) - 50.0) * 0.6
    score = sharp + edges * 1.2 - bright_penalty
    return sharp, brightness, edges, score


# ----------------------------------------------------------------------
# Per-video extraction
# ----------------------------------------------------------------------
def extract_from_video(video_path: Path, args: argparse.Namespace) -> list[FrameCandidate]:
    cap = cv2.VideoCapture(str(video_path))
    if not cap.isOpened():
        print(f"  [skip] could not open {video_path.name}", file=sys.stderr)
        return []

    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT) or 0)
    duration_sec = total_frames / fps if fps > 0 else 0.0
    step_frames = max(1, int(round(fps * args.interval)))

    print(
        f"  scan  {video_path.name}  "
        f"({duration_sec:.1f}s @ {fps:.1f}fps, step={step_frames}f)"
    )

    candidates: list[FrameCandidate] = []
    f_idx = 0
    while f_idx < total_frames:
        cap.set(cv2.CAP_PROP_POS_FRAMES, f_idx)
        ok, frame = cap.read()
        if not ok or frame is None:
            break

        sharp, bright, edges, score = score_frame(frame)

        keep_candidate = (
            sharp >= SHARPNESS_MIN
            and BRIGHTNESS_MIN <= bright <= BRIGHTNESS_MAX
            and edges >= EDGE_DENSITY_MIN
        )
        if keep_candidate:
            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            candidates.append(FrameCandidate(
                timestamp_sec=f_idx / fps,
                sharpness=sharp,
                brightness=bright,
                edges=edges,
                score=score,
                image=frame,
                phash=perceptual_hash(gray),
            ))

        f_idx += step_frames

    cap.release()

    # Greedy diversity selection: sort by score, accept if hash-distinct
    # from everything already kept.
    candidates.sort(key=lambda c: -c.score)
    kept: list[FrameCandidate] = []
    for cand in candidates:
        if all(hamming(cand.phash, k.phash) >= HASH_DIFF_MIN for k in kept):
            kept.append(cand)
        if len(kept) >= args.per_video:
            break

    return kept


# ----------------------------------------------------------------------
# Manifest I/O
# ----------------------------------------------------------------------
def format_timecode(seconds: float) -> str:
    mm = int(seconds // 60)
    ss = int(seconds % 60)
    return f"{mm:02d}:{ss:02d}"


def write_manifest(entries: list[dict]) -> None:
    MANIFEST_PATH.parent.mkdir(parents=True, exist_ok=True)
    payload = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "count": len(entries),
        "source": "extract_frames.py",
        "reels": entries,
    }
    MANIFEST_PATH.write_text(
        json.dumps(payload, indent=2, ensure_ascii=False),
        encoding="utf-8",
    )


# ----------------------------------------------------------------------
def main() -> int:
    parser = argparse.ArgumentParser(
        description="Extract still photos from Instagram reels.",
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    parser.add_argument("--per-video", type=int, default=3,
                        help="top K stills to keep per video (default 3)")
    parser.add_argument("--interval", type=float, default=1.5,
                        help="seconds between candidate frames (default 1.5)")
    parser.add_argument("--force", action="store_true",
                        help="wipe existing reel stills before extracting")
    args = parser.parse_args()

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    videos: list[Path] = []
    if VIDEO_DIR.exists():
        videos = [
            p for p in sorted(VIDEO_DIR.iterdir())
            if p.suffix.lower() in VIDEO_EXTS
        ]
    if not videos:
        # No videos to process — preserve any existing manifest (placeholder
        # data or otherwise) instead of wiping the site's Reels section.
        msg = f"[frames] No videos found in {VIDEO_DIR}. "
        if MANIFEST_PATH.exists():
            print(msg + "Preserving existing manifest.", file=sys.stderr)
        else:
            print(msg + "Writing empty manifest.", file=sys.stderr)
            write_manifest([])
        return 0

    if args.force:
        for f in OUTPUT_DIR.glob("reel-*.jpg"):
            f.unlink()
        print(f"[frames] cleared existing stills in {OUTPUT_DIR}")

    reel_idx = 1
    manifest_entries: list[dict] = []

    for video in videos:
        kept = extract_from_video(video, args)
        for c in kept:
            out_name = f"reel-{reel_idx}.jpg"
            out_path = OUTPUT_DIR / out_name
            cv2.imwrite(
                str(out_path),
                c.image,
                [
                    int(cv2.IMWRITE_JPEG_QUALITY), JPEG_QUALITY,
                    int(cv2.IMWRITE_JPEG_PROGRESSIVE), 1,
                    int(cv2.IMWRITE_JPEG_OPTIMIZE), 1,
                ],
            )
            timecode = format_timecode(c.timestamp_sec)
            shortcode = video.stem.split("_", 1)[0]
            manifest_entries.append({
                "src": f"{WEB_PREFIX}/{out_name}",
                "source_video": video.name,
                "shortcode": shortcode,
                "timestamp": timecode,
                "sharpness": round(c.sharpness, 1),
                "brightness": round(c.brightness, 1),
            })
            print(
                f"    save  {out_name}  @{timecode}  "
                f"sharp={c.sharpness:7.1f}  bright={c.brightness:5.1f}"
            )
            reel_idx += 1

    write_manifest(manifest_entries)
    print(
        f"\n[frames] extracted {len(manifest_entries)} stills "
        f"from {len(videos)} video(s)"
    )
    print(f"[frames] manifest -> {MANIFEST_PATH}")
    print(f"[frames] images   -> {OUTPUT_DIR}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
