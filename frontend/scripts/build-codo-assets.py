"""Generate optimized transparent WebP sprites for Codo from layered PNG sources."""

from __future__ import annotations

import argparse
from pathlib import Path
import numpy as np
from PIL import Image


def clean_and_crop(img: Image.Image, alpha_threshold: int = 8, pad: int = 6) -> Image.Image:
    """Zero out stray low-alpha noise pixels and crop tightly around visible pixels."""
    rgba = img.convert("RGBA")
    arr = np.array(rgba)
    alpha = arr[:, :, 3]
    mask = alpha > alpha_threshold
    arr[~mask, 3] = 0

    ys, xs = np.where(mask)
    if len(xs) == 0 or len(ys) == 0:
        raise ValueError("Image has no opaque pixels above threshold.")

    h, w = alpha.shape
    x0 = max(0, int(xs.min()) - pad)
    y0 = max(0, int(ys.min()) - pad)
    x1 = min(w, int(xs.max()) + 1 + pad)
    y1 = min(h, int(ys.max()) + 1 + pad)

    cleaned = Image.fromarray(arr, mode="RGBA")
    return cleaned.crop((x0, y0, x1, y1))


def resize_max_side(img: Image.Image, max_side: int) -> Image.Image:
    w, h = img.size
    longest = max(w, h)
    if longest <= max_side:
        return img
    scale = max_side / longest
    return img.resize((round(w * scale), round(h * scale)), Image.Resampling.LANCZOS)


def make_avatar(body_cropped: Image.Image, size: int = 192) -> Image.Image:
    """Create a square transparent avatar with full Codo body centered and unclipped."""
    w, h = body_cropped.size
    side = max(w, h)
    pad = round(side * 0.04)
    canvas = Image.new("RGBA", (side + pad * 2, side + pad * 2), (0, 0, 0, 0))
    offset_x = (canvas.width - w) // 2
    offset_y = (canvas.height - h) // 2
    canvas.paste(body_cropped, (offset_x, offset_y), body_cropped)
    return canvas.resize((size, size), Image.Resampling.LANCZOS)


def main() -> None:
    parser = argparse.ArgumentParser(description="Build Codo WebP sprites from source PNGs.")
    parser.add_argument("--body", required=True, type=Path, help="Path to transparent body PNG")
    parser.add_argument("--hand-wave", required=True, type=Path, help="Path to transparent right waving hand PNG")
    parser.add_argument("--hand-gesture", required=True, type=Path, help="Path to transparent left gesturing hand PNG")
    parser.add_argument(
        "--out-dir",
        type=Path,
        default=Path(__file__).resolve().parents[1] / "src" / "assets" / "codo",
        help="Output directory for generated WebP assets",
    )
    args = parser.parse_args()
    args.out_dir.mkdir(parents=True, exist_ok=True)

    body_src = Image.open(args.body)
    hand_wave_src = Image.open(args.hand_wave)
    hand_gesture_src = Image.open(args.hand_gesture)

    body_cropped = clean_and_crop(body_src, alpha_threshold=8, pad=8)
    body_out = resize_max_side(body_cropped, 640)
    hand_wave_out = resize_max_side(clean_and_crop(hand_wave_src, alpha_threshold=8, pad=6), 240)
    hand_gesture_out = resize_max_side(clean_and_crop(hand_gesture_src, alpha_threshold=8, pad=6), 240)
    avatar_out = make_avatar(body_cropped, size=192)

    outputs = {
        "codo-body.webp": (body_out, 90),
        "codo-hand-wave.webp": (hand_wave_out, 90),
        "codo-hand-gesture.webp": (hand_gesture_out, 90),
        "codo-avatar.webp": (avatar_out, 90),
    }

    for filename, (img, quality) in outputs.items():
        dest = args.out_dir / filename
        img.save(dest, format="WEBP", quality=quality, method=6)
        print(f"Wrote {dest} ({img.size[0]}x{img.size[1]}, {dest.stat().st_size / 1024:.1f} KB)")


if __name__ == "__main__":
    main()
