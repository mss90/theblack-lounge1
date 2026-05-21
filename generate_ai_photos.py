"""
generate_ai_photos.py — AI-generated photography matching the brand aesthetic.

Studies the @theblackbarberlounge Instagram feed: dark moody bearded
portraits, dramatic warm tungsten lighting, low-key cinematic editorial
photography, deep blacks, slight film grain. Each image slot gets a
purpose-built prompt that asks for exactly that mood.

Powered by Pollinations.ai (free, no API key, Flux model).

Idempotent — skips slots that already have a real photo. Pass `--force`
to regenerate everything.

----------------------------------------------------------------------
Usage
----------------------------------------------------------------------
    py generate_ai_photos.py                    # fill missing slots
    py generate_ai_photos.py --force            # regenerate all
    py generate_ai_photos.py --only hero,about  # specific slots only
"""

from __future__ import annotations

import argparse
import io
import sys
import time
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from typing import NamedTuple

# Unicode-safe console
for _s in (sys.stdout, sys.stderr):
    try:
        _s.reconfigure(encoding="utf-8", errors="replace")  # type: ignore[union-attr]
    except (AttributeError, io.UnsupportedOperation):
        pass


OUTPUT = Path("public/assets/images")
BASE_URL = "https://image.pollinations.ai/prompt"

# Master style suffix appended to every prompt — keeps the gallery
# visually consistent: dark moody, warm tungsten, editorial, slightly
# desaturated. Matches the @theblackbarberlounge IG feed.
COMMON_STYLE = (
    "dark moody cinematic photography, dramatic warm tungsten side "
    "lighting, low-key editorial style, slight film grain, high "
    "contrast deep blacks, shallow depth of field, professional "
    "Beirut luxury barber lounge, slightly desaturated except for warm "
    "amber tones, Tom Ford editorial mood, premium masculine atmosphere"
)


class AISpec(NamedTuple):
    name: str
    w: int
    h: int
    prompt: str
    seed: int


# ----------------------------------------------------------------------
# Slot list — one entry per image the site references.
# ----------------------------------------------------------------------
SPECS: list[AISpec] = [
    # ----- Hero & About ------------------------------------------------
    AISpec(
        "hero.jpg", 1920, 1200,
        "Wide cinematic shot of luxurious dark barbershop interior at "
        "night, two leather barber chairs, warm tungsten pendant lamps, "
        "large vintage mirror, dark wood paneling, polished concrete "
        "floor, no people, atmospheric empty",
        seed=101,
    ),
    AISpec(
        "about.jpg", 900, 1200,
        "Vertical portrait of distinguished bearded master barber in "
        "his thirties, dark beard, focused expression, dark shirt, "
        "standing in dark barbershop, dramatic warm side lighting from "
        "left, professional editorial portrait",
        seed=102,
    ),

    # ----- Gallery (12, varied subjects) -------------------------------
    AISpec("gallery-1.jpg", 1000, 1250,
           "Close-up portrait of stylish bearded man with fresh modern "
           "fade haircut, dark luxury barbershop background, dramatic "
           "side light", seed=201),
    AISpec("gallery-2.jpg", 900, 1200,
           "Detail shot of barber hands trimming dark beard with shiny "
           "scissors, very dark background, dramatic warm light on the "
           "scissor blades", seed=202),
    AISpec("gallery-3.jpg", 1100, 1100,
           "Empty luxury leather barber chair in dark elegant "
           "barbershop, single warm spotlight from above, atmospheric, "
           "no people", seed=203),
    AISpec("gallery-4.jpg", 1000, 1250,
           "Side profile portrait of fashionable bearded man with "
           "fresh perfect haircut, dark moody background, rim lighting",
           seed=204),
    AISpec("gallery-5.jpg", 1500, 900,
           "Wide landscape shot of dark luxury barbershop interior, "
           "multiple chairs, warm pendant lamps overhead, dark wood "
           "and leather, no people", seed=205),
    AISpec("gallery-6.jpg", 900, 1350,
           "Hot towel shave in progress, white towel wrapped on man's "
           "face, steam rising, dark moody barbershop, warm light from "
           "the side", seed=206),
    AISpec("gallery-7.jpg", 1000, 1250,
           "Flat lay detail of professional barber tools on dark wood "
           "counter, straight razor, scissors, comb, shaving brush, "
           "warm tungsten light from the side", seed=207),
    AISpec("gallery-8.jpg", 1100, 1100,
           "Square portrait of well groomed bearded man in barber "
           "chair, satisfied calm expression, looking off camera, dark "
           "moody background", seed=208),
    AISpec("gallery-9.jpg", 1000, 1400,
           "Vertical portrait of handsome bearded man in stylish "
           "tailored dark suit, dark elegant barbershop interior "
           "behind, dramatic warm side light", seed=209),
    AISpec("gallery-10.jpg", 1500, 900,
           "Wide shot of barber hands at work with electric clippers "
           "fading sides of man's hair, dark warm atmosphere, dramatic "
           "lighting on the clippers", seed=210),
    AISpec("gallery-11.jpg", 1000, 1250,
           "Reflection of well dressed bearded man in vintage "
           "barbershop mirror, warm tungsten lights visible in the "
           "reflection, atmospheric", seed=211),
    AISpec("gallery-12.jpg", 900, 1200,
           "Close-up of beard oil being applied to man's beard with "
           "dropper, very dark moody background, warm rim light",
           seed=212),

    # ----- Experience chapters -----------------------------------------
    AISpec("experience-1.jpg", 1800, 1200,
           "Dark elegant barbershop entrance seen from the street at "
           "night, warm tungsten light glowing through the windows, "
           "subtle THE BLACK signage visible, atmospheric Beirut "
           "evening", seed=301),
    AISpec("experience-2.jpg", 1800, 1200,
           "Single empty leather barber chair in dramatic spotlight, "
           "dark luxurious barbershop, polished chrome details "
           "catching warm light, no people, atmospheric", seed=302),
    AISpec("experience-3.jpg", 1800, 1200,
           "Close-up of skilled barber hands at work shaping a beard "
           "with sharp shiny scissors, dramatic warm side lighting, "
           "very dark background, intense focus", seed=303),
    AISpec("experience-4.jpg", 1800, 1200,
           "Satisfied bearded man examining his fresh sharp haircut in "
           "a barbershop mirror, warm tungsten reflection, dark moody "
           "atmosphere, final approval moment", seed=304),

    # ----- Team portraits + hover-action shots -------------------------
    AISpec("team-1.jpg", 900, 1200,
           "Confident professional portrait of bald barber owner with "
           "thick full dark beard, dark shirt, arms folded, dark "
           "barbershop background, looking at camera, master craftsman",
           seed=401),
    AISpec("team-1-action.jpg", 900, 1200,
           "Bald bearded master barber from the side intensely focused "
           "on cutting a client's hair with scissors, dark moody "
           "barbershop, warm tungsten light", seed=411),
    AISpec("team-2.jpg", 900, 1200,
           "Portrait of senior barber in his thirties with neat full "
           "beard and slicked back hair, white shirt, dark moody "
           "barbershop background", seed=402),
    AISpec("team-2-action.jpg", 900, 1200,
           "Barber shaping a client's beard with precision scissors, "
           "concentrated expression, close-up hands and tools, "
           "dramatic warm light", seed=412),
    AISpec("team-3.jpg", 900, 1200,
           "Portrait of stylish young barber with short modern beard "
           "and undercut haircut, dark shirt, dark moody atmosphere",
           seed=403),
    AISpec("team-3-action.jpg", 900, 1200,
           "Barber applying hair color with a tinting brush to a "
           "client's hair, focused expression, dark warm atmosphere",
           seed=413),
    AISpec("team-4.jpg", 900, 1200,
           "Portrait of dignified bearded barber holding a classic "
           "straight razor in one hand, dark professional pose, dark "
           "moody barbershop", seed=404),
    AISpec("team-4-action.jpg", 900, 1200,
           "Hot towel shave in progress, barber pressing a steaming "
           "white towel onto a client's face, steam rising, dark "
           "intimate atmosphere", seed=414),

    # ----- Instagram 3x3 grid -----------------------------------------
    AISpec("ig-1.jpg", 1080, 1080,
           "Square portrait of bearded man getting his hair cut, dark "
           "warm moody barbershop", seed=501),
    AISpec("ig-2.jpg", 1080, 1080,
           "Square flat lay of polished barber tools on dark wood, "
           "shears scissors comb brush, warm light", seed=502),
    AISpec("ig-3.jpg", 1080, 1080,
           "Square portrait of well dressed bearded man in dark "
           "barbershop, fresh haircut, looking off camera", seed=503),
    AISpec("ig-4.jpg", 1080, 1080,
           "Square detail of barber scissors trimming a thick dark "
           "beard, very close up, warm light", seed=504),
    AISpec("ig-5.jpg", 1080, 1080,
           "Square interior of dark luxury barbershop with neon red "
           "THE BLACK signage on the wall, atmospheric", seed=505),
    AISpec("ig-6.jpg", 1080, 1080,
           "Square portrait of bearded barber with arms folded, "
           "confident professional pose, dark background", seed=506),
    AISpec("ig-7.jpg", 1080, 1080,
           "Square side profile of perfectly groomed fresh fade "
           "haircut, dark moody background", seed=507),
    AISpec("ig-8.jpg", 1080, 1080,
           "Square close-up of white hot towel on a man's face during "
           "shave, steam, intimate atmospheric moment", seed=508),
    AISpec("ig-9.jpg", 1080, 1080,
           "Square detail of polished leather and chrome barber chair "
           "in dark warm light, no people", seed=509),

    # ----- Marquee row ------------------------------------------------
    AISpec("marquee-1.jpg", 1200, 800,
           "Wide shot of professional barber tools and amber glass "
           "bottles arranged on dark wood counter, warm side light",
           seed=601),
    AISpec("marquee-2.jpg", 1200, 800,
           "Wide barbershop interior with rows of warm pendant lamps "
           "and dark wood paneling, no people, atmospheric", seed=602),
    AISpec("marquee-3.jpg", 1200, 800,
           "Wide shot of bearded man being groomed in barber chair, "
           "warm moody atmosphere", seed=603),
    AISpec("marquee-4.jpg", 1200, 800,
           "Wide moody detail of luxurious leather barber chair with "
           "polished chrome footrest, warm light catching the chrome",
           seed=604),
    AISpec("marquee-5.jpg", 1200, 800,
           "Wide shot of vintage gold-framed barbershop mirror "
           "reflecting warm tungsten lights, atmospheric blur",
           seed=605),
    AISpec("marquee-6.jpg", 1200, 800,
           "Wide shot of master barber working with deep focus, hands "
           "and scissors in sharp light, dark surroundings", seed=606),
    AISpec("marquee-7.jpg", 1200, 800,
           "Wide shot of classic straight razor and shaving brush on "
           "dark marble surface, dramatic warm light", seed=607),
    AISpec("marquee-8.jpg", 1200, 800,
           "Wide shot of barbershop entrance with subtle red THE BLACK "
           "branded signage glowing, dark exterior at night", seed=608),
]


def generate_one(spec: AISpec, output_path: Path, max_attempts: int = 8) -> bool:
    """
    Generate one image. Pollinations.ai sometimes paywalls or 502s; we cycle
    through several model names with backoff so we get whatever's free
    at the moment.
    """
    full_prompt = f"{spec.prompt}, {COMMON_STYLE}"
    encoded = urllib.parse.quote(full_prompt)
    # Models in preference order. Some are paywalled and some are free
    # at any given moment — we try until one works.
    models = ["midjourney", "flux", "turbo", "fast", "free"]

    for attempt in range(max_attempts):
        model = models[attempt % len(models)]
        url = (
            f"{BASE_URL}/{encoded}"
            f"?width={spec.w}&height={spec.h}&seed={spec.seed + attempt}"
            f"&model={model}&nologo=true"
        )
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=180) as resp:
                data = resp.read()
            if len(data) < 5_000:
                raise ValueError(f"response too small ({len(data)} bytes)")
            # Validate it's actually an image
            if not (data[:3] == b"\xff\xd8\xff" or data[:8].startswith(b"\x89PNG")):
                raise ValueError("not a valid JPEG/PNG response")
            output_path.parent.mkdir(parents=True, exist_ok=True)
            output_path.write_bytes(data)
            return True
        except urllib.error.HTTPError as e:
            if e.code == 402:
                # Paid tier — try the next model in the list
                time.sleep(1.0)
                continue
            if e.code in (502, 503, 504):
                # Server hiccup — backoff and retry same model
                time.sleep(4.0)
                continue
            time.sleep(2.0)
        except Exception:
            time.sleep(2.0)
    return False


def _process(spec: AISpec, force: bool) -> tuple[AISpec, str, float, int]:
    """Worker for the thread pool. Returns (spec, status, seconds, size_kb)."""
    out_path = OUTPUT / spec.name
    if out_path.exists() and not force:
        return spec, "skipped", 0.0, out_path.stat().st_size // 1024
    t1 = time.time()
    ok = generate_one(spec, out_path)
    elapsed = time.time() - t1
    if ok:
        size_kb = out_path.stat().st_size // 1024
        return spec, "ok", elapsed, size_kb
    return spec, "failed", elapsed, 0


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--force", action="store_true",
                        help="regenerate even if file already exists")
    parser.add_argument("--only", type=str, default="",
                        help="comma-separated slot names (e.g. hero,about,gallery-3)")
    parser.add_argument("--workers", type=int, default=6,
                        help="parallel request workers (default 6)")
    args = parser.parse_args()

    only = {s.strip() for s in args.only.split(",") if s.strip()}
    targets = [s for s in SPECS if not only or s.name.removesuffix(".jpg") in only]

    OUTPUT.mkdir(parents=True, exist_ok=True)
    print(f"[ai-photos] processing {len(targets)} slot(s) with {args.workers} workers...", flush=True)

    t0 = time.time()
    ok = 0
    skipped = 0
    failed = 0
    completed = 0

    with ThreadPoolExecutor(max_workers=args.workers) as pool:
        futures = {pool.submit(_process, spec, args.force): spec for spec in targets}
        for fut in as_completed(futures):
            spec, status, elapsed, size_kb = fut.result()
            completed += 1
            if status == "ok":
                ok += 1
                print(f"  [{completed:>2}/{len(targets)}] ✓ {spec.name:25s} {size_kb:>4} KB  {elapsed:>4.1f}s", flush=True)
            elif status == "skipped":
                skipped += 1
                print(f"  [{completed:>2}/{len(targets)}] · {spec.name:25s} skipped (exists)", flush=True)
            else:
                failed += 1
                print(f"  [{completed:>2}/{len(targets)}] ✗ {spec.name:25s} failed", flush=True)

    print(
        f"\n[ai-photos] done in {time.time()-t0:.1f}s — "
        f"generated: {ok}, skipped: {skipped}, failed: {failed}"
    )
    if not args.force and skipped:
        print("[ai-photos] re-run with --force to regenerate existing files")
    return 0 if failed == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
