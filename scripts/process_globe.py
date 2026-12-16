#!/usr/bin/env python3
"""
Upscale (2x Lanczos in premultiplied float32 space), sharpen cartographic
linework (luminance-only asymmetric unsharp mask), and apply a ButterfliesS-
inspired Warm Academia natural-history color grade to public/nordic_globe_hero.png.
"""

import sys
from pathlib import Path
import numpy as np
from PIL import Image

DEFAULT_BACKUP = Path(
    "/Users/thinethshehara/.gemini/antigravity/brain/b27d8d10-8eb1-4958-814a-25fefe528654/scratch/nordic_globe_hero.orig.png"
)
TARGET_PATH = Path(
    "/Users/thinethshehara/Documents/Projects/NextPortfolio/public/nordic_globe_hero.png"
)


def smoothstep(edge0: float, edge1: float, x: np.ndarray) -> np.ndarray:
    t = np.clip((x - edge0) / max(edge1 - edge0, 1e-6), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def circ_dist(h: np.ndarray, center: float) -> np.ndarray:
    """Signed shortest angular distance h - center in [-180, 180)."""
    return ((h - center + 180.0) % 360.0) - 180.0


def hue_bell(h: np.ndarray, center: float, half_width: float) -> np.ndarray:
    t = np.clip(np.abs(circ_dist(h, center)) / half_width, 0.0, 1.0)
    return 1.0 - t * t * (3.0 - 2.0 * t)


def rgb_to_hsv(rgb: np.ndarray) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    mx = np.maximum(np.maximum(r, g), b)
    mn = np.minimum(np.minimum(r, g), b)
    diff = mx - mn

    v = mx
    s = np.where(mx > 1e-5, diff / np.maximum(mx, 1e-5), 0.0)

    h = np.zeros_like(mx)
    mask = diff > 1e-5
    rm = mask & (mx == r)
    gm = mask & (mx == g) & ~rm
    bm = mask & ~rm & ~gm

    h[rm] = (60.0 * ((g[rm] - b[rm]) / diff[rm]) + 360.0) % 360.0
    h[gm] = 60.0 * ((b[gm] - r[gm]) / diff[gm]) + 120.0
    h[bm] = 60.0 * ((r[bm] - g[bm]) / diff[bm]) + 240.0
    return h, s, v


def hsv_to_rgb(h: np.ndarray, s: np.ndarray, v: np.ndarray) -> np.ndarray:
    h6 = (h % 360.0) / 60.0
    i = np.floor(h6).astype(np.int32) % 6
    f = h6 - np.floor(h6)

    p = v * (1.0 - s)
    q = v * (1.0 - s * f)
    t = v * (1.0 - s * (1.0 - f))

    r = np.select([i == 0, i == 1, i == 2, i == 3, i == 4, i == 5], [v, q, p, p, t, v], default=v)
    g = np.select([i == 0, i == 1, i == 2, i == 3, i == 4, i == 5], [t, v, v, q, p, p], default=v)
    b = np.select([i == 0, i == 1, i == 2, i == 3, i == 4, i == 5], [p, p, t, v, v, q], default=v)
    return np.stack([r, g, b], axis=-1).astype(np.float32)


def resize_float_channel(arr: np.ndarray, size: tuple[int, int]) -> np.ndarray:
    im = Image.fromarray(arr.astype(np.float32))
    im_up = im.resize(size, resample=Image.Resampling.LANCZOS)
    return np.asarray(im_up, dtype=np.float32)


def blur_float_channel(arr: np.ndarray, radius: float) -> np.ndarray:
    half = max(1, int(np.ceil(radius * 3.0)))
    x = np.arange(-half, half + 1, dtype=np.float32)
    k = np.exp(-0.5 * (x / radius) ** 2)
    k /= k.sum()

    pad_x = np.pad(arr, ((0, 0), (half, half)), mode="edge")
    tmp = np.zeros_like(arr, dtype=np.float32)
    for idx, w in enumerate(k):
        tmp += w * pad_x[:, idx : idx + arr.shape[1]]

    pad_y = np.pad(tmp, ((half, half), (0, 0)), mode="edge")
    out = np.zeros_like(arr, dtype=np.float32)
    for idx, w in enumerate(k):
        out += w * pad_y[idx : idx + arr.shape[0], :]
    return out


def main() -> None:
    src_path = Path(sys.argv[1]) if len(sys.argv) > 1 else (
        DEFAULT_BACKUP if DEFAULT_BACKUP.exists() else TARGET_PATH
    )
    im = Image.open(src_path).convert("RGBA")
    w, h = im.size
    target_size = (w * 2, h * 2)  # (2496, 1664)

    rgba = np.asarray(im, dtype=np.float32) / 255.0
    rgb = rgba[..., :3]
    alpha = rgba[..., 3]

    # 1. Premultiplied-alpha 2x Lanczos upscale (prevents transparent rim fringing)
    premult = rgb * alpha[..., None]
    a2 = np.clip(resize_float_channel(alpha, target_size), 0.0, 1.0)
    rgb2 = np.zeros((target_size[1], target_size[0], 3), dtype=np.float32)
    denom = np.maximum(a2, 1e-4)
    for c in range(3):
        p_up = resize_float_channel(premult[..., c], target_size)
        rgb2[..., c] = np.clip(p_up / denom, 0.0, 1.0)

    a2_clean = np.where(
        a2 >= 0.995,
        1.0,
        np.where(a2 <= 0.005, 0.0, np.clip((a2 - 0.5) * 1.35 + 0.5, 0.0, 1.0)),
    )

    # 2. Luminance-only asymmetric cartographic sharpening
    luma = 0.2126 * rgb2[..., 0] + 0.7152 * rgb2[..., 1] + 0.0722 * rgb2[..., 2]
    d_fine = luma - blur_float_channel(luma, radius=0.9)
    d_mid = luma - blur_float_channel(luma, radius=2.0)

    gate = np.clip((np.abs(d_fine) - 0.004) / 0.012, 0.0, 1.0)
    delta = (1.45 * d_fine + 0.42 * d_mid) * gate
    delta = np.clip(delta, -0.11, 0.016)
    rgb_sharp = np.clip(rgb2 + delta[..., None], 0.0, 1.0)

    # 3. ButterfliesS-inspired Academic Natural-History Color Grade
    hue, sat, val = rgb_to_hsv(rgb_sharp)

    # Gate chromatic remapping strictly to mid/light watercolor washes inside the rim (not dark ink or horizon edge)
    interior = smoothstep(0.92, 0.995, blur_float_channel((a2_clean >= 0.99).astype(np.float32), radius=3.0))
    wash_val_gate = smoothstep(0.34, 0.56, val)
    wash_sat_gate = smoothstep(0.035, 0.085, sat)
    wash_gate = wash_val_gate * wash_sat_gate * interior

    # 3a. Rose/Pink country borders (Finland, UK: ~333°..23°) -> Warm Terracotta Coral (14.5°)
    w_rose = hue_bell(hue, 358.0, 25.0) * wash_gate
    hue = (hue - circ_dist(hue, 14.5) * 0.85 * w_rose) % 360.0
    sat_rose_target = np.minimum(0.38, sat * 1.55 + 0.055)
    sat = sat * (1.0 - w_rose) + sat_rose_target * w_rose

    # 3b. Golden/Olive country borders (Norway, Sweden, Russia, Baltic: ~45°..86°) -> Honey Ochre (45°)
    w_gold = hue_bell(hue, 64.0, 21.0) * wash_val_gate * smoothstep(0.085, 0.145, sat) * interior
    hue = (hue - circ_dist(hue, 45.0) * 0.60 * w_gold) % 360.0
    sat_gold_target = np.minimum(0.35, sat * 1.50 + 0.045)
    sat = sat * (1.0 - w_gold) + sat_gold_target * w_gold

    # 3c. Coastal sea washes (Baltic, North Sea, Denmark, Iceland: ~82°..252°) -> Academic Verdigris / Sea-Teal (162°)
    w_teal = hue_bell(hue, 167.0, 85.0) * wash_gate
    hue = (hue - circ_dist(hue, 162.0) * 0.78 * w_teal) % 360.0
    sat_teal_target = np.minimum(0.24, sat * 1.45 + 0.03)
    sat = sat * (1.0 - w_teal) + sat_teal_target * w_teal

    # 3d. Warm Vellum Paper & Spherical Rim Shadow (~24°..46°):
    # Keep luminous warm ivory-vellum while taming heavy brown rim muddiness
    w_vellum = hue_bell(hue, 36.0, 14.0) * (1.0 - w_rose) * (1.0 - w_gold)
    vellum_cap = 0.135 + 0.05 * smoothstep(0.65, 0.90, val)
    sat = np.where(
        w_vellum > 0.01,
        sat * (1.0 - 0.55 * w_vellum) + np.minimum(sat, vellum_cap) * (0.55 * w_vellum),
        sat,
    )

    # Lift midtones & spherical rim shadow gently without washing out chroma
    val_lifted = np.power(np.clip(val, 0.0, 1.0), 0.80)
    rgb_colored = hsv_to_rgb(hue, np.clip(sat, 0.0, 1.0), val_lifted)

    # 3e. Warm Charcoal-Umber Engraving Ink (#524a3e) instead of harsh #000000 OR milky veil
    y_col = (
        0.2126 * rgb_colored[..., 0]
        + 0.7152 * rgb_colored[..., 1]
        + 0.0722 * rgb_colored[..., 2]
    )
    ink_mask = (1.0 - smoothstep(0.16, 0.56, y_col))[..., None]
    # Lift deepest black floor to organic natural-history charcoal-umber [82, 74, 62]
    ink_floor = np.array([82.0 / 255.0, 74.0 / 255.0, 62.0 / 255.0], dtype=np.float32)
    rgb_inked = rgb_colored * (1.0 - 0.76 * ink_mask) + ink_floor * (0.76 * ink_mask)

    # Subtle sunlit vellum highlight polish (keeps bright paper harmonious with #faf9f5)
    hi_mask = smoothstep(0.82, 0.99, y_col)[..., None]
    sunlit_vellum = np.array([250.0 / 255.0, 247.0 / 255.0, 239.0 / 255.0], dtype=np.float32)
    rgb_final = np.clip(rgb_inked * (1.0 - 0.18 * hi_mask) + sunlit_vellum * (0.18 * hi_mask), 0.0, 1.0)

    # Zero out fully transparent exterior pixels for clean PNG compression
    rgb_final[a2_clean <= 0.0] = 0.0

    out_rgba = np.empty((target_size[1], target_size[0], 4), dtype=np.uint8)
    out_rgba[..., :3] = np.round(rgb_final * 255.0).astype(np.uint8)
    out_rgba[..., 3] = np.round(a2_clean * 255.0).astype(np.uint8)

    out_im = Image.fromarray(out_rgba)
    out_im.save(TARGET_PATH, format="PNG", optimize=True, compress_level=9)
    print(f"Saved {TARGET_PATH} ({out_im.size[0]}x{out_im.size[1]})")


if __name__ == "__main__":
    main()
