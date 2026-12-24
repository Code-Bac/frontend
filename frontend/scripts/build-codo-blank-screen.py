"""Generate a blank glossy-screen variant of Codo's body sprite for live LED face overlays.

Reads `frontend/src/assets/codo/codo-body.webp`, masks only the painted glowing facial
features and their cyan halo inside the front screen, fits a smooth 2D quadratic surface
to the surrounding dark glass screen pixels, and writes `codo-body-blank.webp`.
"""

from __future__ import annotations

from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter


def build_blank_screen(src_path: Path, dst_path: Path) -> None:
    img = Image.open(src_path).convert("RGBA")
    arr = np.array(img, dtype=np.float32)
    h, w, _ = arr.shape
    assert (w, h) == (640, 564), f"Expected 640x564 source sprite, got {w}x{h}"

    yy, xx = np.mgrid[0:h, 0:w]
    cx, cy = 463.0, 344.0
    theta = np.deg2rad(-8.8)
    dx = xx - cx
    dy = yy - cy
    rx = dx * np.cos(theta) + dy * np.sin(theta)
    ry = -dx * np.sin(theta) + dy * np.cos(theta)

    # Rounded box (superellipse p=4) tightly covering brows (incl. top tips), eyes, mouth, and cyan bloom
    # while staying completely inside the dark Vantablack screen below the glossy top glass bezel.
    face_ell = (np.abs(rx) / 116.0) ** 4 + (np.abs(ry) / 110.0) ** 4
    clear_zone = face_ell <= 1.0

    # Surrounding clean glass ring for quadratic background fitting
    r, g, b, a = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2], arr[:, :, 3]
    lum = 0.299 * r + 0.587 * g + 0.114 * b
    clean_glass = (
        (face_ell > 1.1)
        & (face_ell < 4.5)
        & (a > 240)
        & (lum < 48)
        & ((b - r) < 12)
        & (xx > 332)
        & (xx < 582)
        & (yy > 205)
        & (yy < 495)
    )
    assert int(clean_glass.sum()) >= 6, "Insufficient clean glass samples for quadratic fit"

    sx = (xx[clean_glass] - cx) / 150.0
    sy = (yy[clean_glass] - cy) / 150.0
    design = np.column_stack([np.ones_like(sx), sx, sy, sx * sx, sx * sy, sy * sy])

    nx = (xx - cx) / 150.0
    ny = (yy - cy) / 150.0
    full_design = np.stack([np.ones_like(nx), nx, ny, nx * nx, nx * ny, ny * ny], axis=-1)

    fitted = np.zeros((h, w, 3), dtype=np.float32)
    for ch in range(3):
        coeffs, *_ = np.linalg.lstsq(design, arr[:, :, ch][clean_glass], rcond=None)
        fitted[:, :, ch] = np.clip(np.tensordot(full_design, coeffs, axes=([-1], [0])), 2.0, 48.0)

    # Feather the clear mask smoothly so the transition onto the glossy screen is invisible
    mask_img = Image.fromarray((clear_zone.astype(np.uint8) * 255), mode="L")
    mask_blur = np.array(mask_img.filter(ImageFilter.GaussianBlur(radius=10)), dtype=np.float32) / 255.0
    core_zone = face_ell <= 0.85
    alpha_blend = np.where(core_zone, 1.0, mask_blur)
    halo_leak = (face_ell <= 1.35) & ((lum > 44) | ((b - r) > 12))
    alpha_blend = np.where(halo_leak, np.maximum(alpha_blend, 0.94), alpha_blend)
    alpha_blend_img = Image.fromarray(np.clip(alpha_blend * 255, 0, 255).astype(np.uint8), mode="L")
    alpha_blend = np.array(alpha_blend_img.filter(ImageFilter.GaussianBlur(radius=3)), dtype=np.float32) / 255.0
    alpha_blend = np.where(face_ell <= 0.80, 1.0, alpha_blend)

    out = arr.copy()
    for ch in range(3):
        out[:, :, ch] = arr[:, :, ch] * (1.0 - alpha_blend) + fitted[:, :, ch] * alpha_blend

    out_img = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), mode="RGBA")
    dst_path.parent.mkdir(parents=True, exist_ok=True)
    out_img.save(dst_path, format="WEBP", quality=92, method=6)
    print(f"Wrote {dst_path} ({out_img.size[0]}x{out_img.size[1]}, {dst_path.stat().st_size / 1024:.1f} KB)")


def main() -> None:
    assets_dir = Path(__file__).resolve().parents[1] / "src" / "assets" / "codo"
    build_blank_screen(assets_dir / "codo-body.webp", assets_dir / "codo-body-blank.webp")


if __name__ == "__main__":
    main()
