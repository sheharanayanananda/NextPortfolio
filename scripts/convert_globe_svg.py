#!/usr/bin/env python3
"""
Convert nordic_globe_hero.png into a clean, academic geographical vector SVG
(public/nordic_globe_hero.svg, zero embedded raster images):
- Original PNG 3D sunlit warm vellum sphere (#faf3e1 -> #d4bba0)
- Subtle antique watercolor border & coastal washes (#d89a95, #cdc088, #8ba69d)
- Two crisp, thin, non-blobby academic ink layers (no muddy shading blobs)
"""

import re
import subprocess
import tempfile
from pathlib import Path
import numpy as np
from PIL import Image

BACKUP_PNG = Path(
    "/Users/thinethshehara/.gemini/antigravity/brain/b27d8d10-8eb1-4958-814a-25fefe528654/scratch/nordic_globe_hero.orig.png"
)
FALLBACK_PNG = Path(
    "/Users/thinethshehara/Documents/Projects/NextPortfolio/public/nordic_globe_hero.png"
)
OUT_SVG = Path(
    "/Users/thinethshehara/Documents/Projects/NextPortfolio/public/nordic_globe_hero.svg"
)

VIEW_W = 2496
VIEW_H = 1664
CX, CY, R = 1336.17, 1431.67, 1307.48


def resize_float(arr: np.ndarray, size: tuple[int, int]) -> np.ndarray:
    im = Image.fromarray(arr.astype(np.float32))
    return np.asarray(im.resize(size, resample=Image.Resampling.LANCZOS), dtype=np.float32)


def blur_float(arr: np.ndarray, radius: float) -> np.ndarray:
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


def circ_dist(h: np.ndarray, center: float) -> np.ndarray:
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
    m = diff > 1e-5
    rm = m & (mx == r)
    gm = m & (mx == g) & ~rm
    bm = m & ~rm & ~gm
    h[rm] = (60.0 * ((g[rm] - b[rm]) / diff[rm]) + 360.0) % 360.0
    h[gm] = 60.0 * ((b[gm] - r[gm]) / diff[gm]) + 120.0
    h[bm] = 60.0 * ((r[bm] - g[bm]) / diff[bm]) + 240.0
    return h, s, v


def trace_mask_to_svg_group(
    mask_bool: np.ndarray,
    tmpdir: Path,
    name: str,
    turdsize: int,
    alphamax: float,
    opttolerance: float,
) -> tuple[str, list[str]]:
    h, w = mask_bool.shape
    pgm_path = tmpdir / f"{name}.pgm"
    svg_path = tmpdir / f"{name}.svg"

    pgm_bytes = np.where(mask_bool, np.uint8(0), np.uint8(255))
    with open(pgm_path, "wb") as f:
        f.write(f"P5\n{w} {h}\n255\n".encode("ascii"))
        f.write(pgm_bytes.tobytes())

    cmd = [
        "potrace",
        str(pgm_path),
        "-s",
        "--flat",
        "-W",
        f"{VIEW_W}pt",
        "-H",
        f"{VIEW_H}pt",
        "-t",
        str(turdsize),
        "-a",
        f"{alphamax:.3f}",
        "-O",
        f"{opttolerance:.3f}",
        "-o",
        str(svg_path),
    ]
    subprocess.run(cmd, check=True)

    raw = svg_path.read_text(encoding="utf-8")
    g_match = re.search(r'<g\s+transform="([^"]+)"', raw)
    transform = g_match.group(1) if g_match else ""
    paths = re.findall(r'<path\s+d="([^"]+)"\s*/>', raw)
    return transform, paths


def estimate_local_paper(luma_2x: np.ndarray, alpha_2x: np.ndarray) -> np.ndarray:
    h2, w2 = luma_2x.shape
    small_sz = (w2 // 4, h2 // 4)
    l_small = resize_float(luma_2x, small_sz)
    a_small = resize_float(alpha_2x, small_sz)

    rim_val = float(np.median(l_small[a_small > 0.9]))
    l_filled = np.where(a_small > 0.7, l_small, rim_val)

    env = blur_float(l_filled, radius=7.0)
    for _ in range(4):
        l_upper = np.maximum(l_filled, env)
        env = blur_float(l_upper, radius=9.0)

    return resize_float(env, (w2, h2))


def main() -> None:
    src = BACKUP_PNG if BACKUP_PNG.exists() else FALLBACK_PNG
    im = Image.open(src).convert("RGBA")
    rgba = np.asarray(im, dtype=np.float32) / 255.0
    rgb_1x = rgba[..., :3]
    a_1x = rgba[..., 3]

    # 1. Build 2x (2496x1664) premultiplied RGB for watercolor border extraction
    premult = rgb_1x * a_1x[..., None]
    a_2x = np.clip(resize_float(a_1x, (VIEW_W, VIEW_H)), 0.0, 1.0)
    denom_2x = np.maximum(a_2x, 1e-4)
    rgb_2x = np.stack(
        [np.clip(resize_float(premult[..., c], (VIEW_W, VIEW_H)) / denom_2x, 0.0, 1.0) for c in range(3)],
        axis=-1,
    )
    inside_2x = blur_float((a_2x > 0.98).astype(np.float32), radius=3.0) > 0.95

    luma_2x = 0.2126 * rgb_2x[..., 0] + 0.7152 * rgb_2x[..., 1] + 0.0722 * rgb_2x[..., 2]
    paper_2x = estimate_local_paper(luma_2x, a_2x)

    # Smooth HSV at 2x for subtle watercolor border washes
    rgb_wash = np.stack([blur_float(rgb_2x[..., c], radius=2.4) for c in range(3)], axis=-1)
    hue, sat, val = rgb_to_hsv(rgb_wash)
    not_heavy_ink = val > 0.44

    rose_score = hue_bell(hue, 358.0, 24.0) * sat
    mask_rose = inside_2x & not_heavy_ink & (rose_score > 0.088)

    gold_score = hue_bell(hue, 63.0, 20.0) * sat
    mask_ochre = inside_2x & not_heavy_ink & (gold_score > 0.090) & ~mask_rose

    teal_score = hue_bell(hue, 165.0, 82.0) * sat
    mask_teal = inside_2x & not_heavy_ink & (teal_score > 0.054)

    # 2. Build 4x (4992x3328) sharpened luminance for crisp, thin, non-blobby linework
    ink_w, ink_h = VIEW_W * 2, VIEW_H * 2
    a_4x = np.clip(resize_float(a_1x, (ink_w, ink_h)), 0.0, 1.0)
    luma_1x = 0.2126 * rgb_1x[..., 0] + 0.7152 * rgb_1x[..., 1] + 0.0722 * rgb_1x[..., 2]
    luma_premult_4x = resize_float(luma_1x * a_1x, (ink_w, ink_h))
    luma_4x = np.clip(luma_premult_4x / np.maximum(a_4x, 1e-4), 0.0, 1.0)

    d4 = luma_4x - blur_float(luma_4x, radius=1.25)
    luma_4x_sharp = np.clip(luma_4x + 1.35 * d4, 0.0, 1.0)

    paper_4x = resize_float(paper_2x, (ink_w, ink_h))
    inside_4x = a_4x > 0.65
    rel_dark_4x = np.where(inside_4x, (paper_4x - luma_4x_sharp) / np.maximum(paper_4x, 0.25), 0.0)

    # Two clean, non-blobby academic layers (no muddy shading layers)
    mask_ink_sec = inside_4x & (rel_dark_4x > 0.360)
    mask_ink_pri = inside_4x & (rel_dark_4x > 0.540)

    with tempfile.TemporaryDirectory() as td:
        tmp = Path(td)
        tr_rose, p_rose = trace_mask_to_svg_group(mask_rose, tmp, "rose", 32, 1.20, 0.45)
        tr_ochre, p_ochre = trace_mask_to_svg_group(mask_ochre, tmp, "ochre", 32, 1.20, 0.45)
        tr_teal, p_teal = trace_mask_to_svg_group(mask_teal, tmp, "teal", 28, 1.20, 0.45)
        tr_sec, p_sec = trace_mask_to_svg_group(mask_ink_sec, tmp, "ink_sec", 26, 0.55, 0.06)
        tr_pri, p_pri = trace_mask_to_svg_group(mask_ink_pri, tmp, "ink_pri", 10, 0.55, 0.06)

    def render_group(transform: str, paths: list[str], attrs: str) -> str:
        if not paths:
            return ""
        joined = "\n      ".join(f'<path d="{d}"/>' for d in paths)
        return f'    <g transform="{transform}" {attrs}>\n      {joined}\n    </g>'

    svg_parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {VIEW_W} {VIEW_H}" width="{VIEW_W}" height="{VIEW_H}">',
        "  <defs>",
        '    <clipPath id="globe-sphere">',
        f'      <circle cx="{CX:.2f}" cy="{CY:.2f}" r="{R:.2f}"/>',
        "    </clipPath>",
        f'    <radialGradient id="vellum-sphere" cx="{CX:.2f}" cy="{CY:.2f}" r="{R:.2f}" fx="840" fy="740" gradientUnits="userSpaceOnUse">',
        '      <stop offset="0%" stop-color="#faf3e1"/>',
        '      <stop offset="52%" stop-color="#f7f1df"/>',
        '      <stop offset="80%" stop-color="#f2e7d3"/>',
        '      <stop offset="100%" stop-color="#ecdbbe"/>',
        "    </radialGradient>",
        '    <filter id="watercolor-soft" x="-4%" y="-4%" width="108%" height="108%">',
        '      <feGaussianBlur stdDeviation="2.2"/>',
        "    </filter>",
        '    <filter id="paper-grain" x="0%" y="0%" width="100%" height="100%">',
        '      <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="3" seed="7" stitchTiles="stitch" result="noise"/>',
        '      <feColorMatrix type="saturate" values="0" in="noise" result="grayNoise"/>',
        '      <feComponentTransfer in="grayNoise" result="softNoise">',
        '        <feFuncA type="linear" slope="0.09" intercept="0"/>',
        '      </feComponentTransfer>',
        "    </filter>",
        "  </defs>",
        "",
        "  <!-- 100% Opaque 3D Sunlit Warm Vellum Sphere (Original PNG Palette) -->",
        f'  <circle cx="{CX:.2f}" cy="{CY:.2f}" r="{R:.2f}" fill="url(#vellum-sphere)"/>',
        "",
        '  <!-- Clipped Academic Cartographic Layers -->',
        '  <g clip-path="url(#globe-sphere)">',
        '    <!-- Vibrant Antique Watercolor Border & Coastal Washes -->',
        '    <g filter="url(#watercolor-soft)">',
        render_group(tr_ochre, p_ochre, 'fill="#d4a02c" fill-opacity="0.46" stroke="none"'),
        render_group(tr_teal, p_teal, 'fill="#4c9689" fill-opacity="0.42" stroke="none"'),
        render_group(tr_rose, p_rose, 'fill="#d66b5c" fill-opacity="0.44" stroke="none"'),
        "    </g>",
        '    <!-- Secondary Graticules, Rivers & Fine Borders -->',
        render_group(tr_sec, p_sec, 'fill="#7d7160" fill-opacity="0.48" stroke="none"'),
        '    <!-- Primary Crisp Thin Coastlines & Academic Serif Typography -->',
        render_group(tr_pri, p_pri, 'fill="#4e4437" fill-opacity="0.82" stroke="none"'),
        '    <!-- Subtle Antique Paper Grain Texture -->',
        f'    <circle cx="{CX:.2f}" cy="{CY:.2f}" r="{R:.2f}" fill="#3d352b" filter="url(#paper-grain)" style="mix-blend-mode:multiply"/>',
        "  </g>",
        "  <!-- Subtle Warm Rim Definition -->",
        f'  <circle cx="{CX:.2f}" cy="{CY:.2f}" r="{R - 0.75:.2f}" fill="none" stroke="#c4946c" stroke-opacity="0.45" stroke-width="1.5"/>',
        "</svg>",
        "",
    ]

    OUT_SVG.write_text("\n".join(p for p in svg_parts if p != ""), encoding="utf-8")
    size_kb = OUT_SVG.stat().st_size / 1024.0
    print(f"Saved {OUT_SVG} ({size_kb:.1f} KB)")


if __name__ == "__main__":
    main()
