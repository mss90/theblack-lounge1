"use client";

import Image, { ImageProps } from "next/image";
import { useState } from "react";
import { cx } from "@/lib/utils";

type Props = Omit<ImageProps, "src" | "alt"> & {
  src: string;
  alt: string;
  /** Aspect ratio for the placeholder when an image is missing (e.g. "3/4", "16/9"). */
  aspect?: string;
  /** When true, applies cinematic high-contrast / desaturated treatment. */
  cinematic?: boolean;
  /** Optional class on the wrapper. */
  wrapperClassName?: string;
};

/**
 * `<SafeImage>` wraps `next/image` with a graceful, on-brand fallback so the
 * site looks finished even before the owner drops in real photography.
 *
 *  - Tries to render the supplied `src` via next/image
 *  - On error (file missing / network), shows a dark gradient placeholder
 *    with a thin red accent — same vibe as the rest of the brand
 *  - Adds a `.img-cinematic` filter when `cinematic` is true
 */
export function SafeImage({
  src,
  alt,
  aspect,
  cinematic = true,
  wrapperClassName,
  className,
  fill,
  sizes,
  priority,
  quality = 85,
  ...rest
}: Props) {
  const [errored, setErrored] = useState(false);

  const wrapperStyle = aspect ? { aspectRatio: aspect } : undefined;

  if (errored) {
    return (
      <div
        className={cx(
          "relative h-full w-full overflow-hidden bg-brand-ink",
          wrapperClassName
        )}
        style={wrapperStyle}
        role="img"
        aria-label={alt}
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(120% 80% at 30% 20%, #1c1c1c 0%, #0a0a0a 60%, #050505 100%)",
          }}
        />
        {/* Red hairline accent */}
        <div className="absolute left-6 top-6 h-px w-12 bg-brand-red" />
        <div className="absolute bottom-6 right-6 flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-brand-red" />
          <span className="text-[10px] uppercase tracking-[0.3em] text-brand-off/40">
            BBL
          </span>
        </div>
        {/* Subtle film texture cue */}
        <div
          className="absolute inset-0 opacity-[0.05] mix-blend-overlay"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
          }}
        />
      </div>
    );
  }

  // When `fill`, the wrapper must be position:relative + sized.
  // We always render the wrapper at h-full / w-full of its parent so the
  // parent's aspect-ratio or explicit height determines the rendered box.
  // Callers MUST size the parent — passing positioning utilities (absolute,
  // inset-*) through `wrapperClassName` is a footgun because Tailwind's
  // source order makes `relative` win and `inset-0` becomes a no-op,
  // collapsing the box to 0px height.
  if (fill) {
    return (
      <div
        className={cx("relative h-full w-full overflow-hidden", wrapperClassName)}
        style={wrapperStyle}
      >
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes ?? "100vw"}
          priority={priority}
          quality={quality}
          onError={() => setErrored(true)}
          className={cx(cinematic && "img-cinematic", className)}
          {...rest}
        />
      </div>
    );
  }

  // Non-fill: caller supplies width/height through `...rest`.
  return (
    <Image
      src={src}
      alt={alt}
      sizes={sizes}
      priority={priority}
      quality={quality}
      onError={() => setErrored(true)}
      className={cx(cinematic && "img-cinematic", className)}
      {...rest}
    />
  );
}
