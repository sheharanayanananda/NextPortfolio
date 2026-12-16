<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Font Subsetting and Maintenance

All custom local fonts have been split into tiny, optimized Unicode slices located in `public/fonts/` (saving ~90% of file size).

- Full backups of the original font files are stored in `public/fonts/originals/`. Do NOT load these directly on the client.
- The active split ranges are:
  - `*.latin.woff2`: U+0020-007F (Basic Latin)
  - `*.latin1.woff2`: U+00A0-00FF (Latin-1 Supplement for middle dot, etc.)
  - `*.symbols.woff2`: U+2000-27FF (Punctuation, quotes, symbols, arrows)

## How to Regenerate/Update Font Subsets:
If you need to edit the website content in the future and add new characters from other languages or symbol sets not covered by the above ranges (e.g. Cyrillic, extended symbols):
1. Keep the full original fonts in `public/fonts/originals/` as the master files.
2. Edit/run the Python helper script `scripts/subset_fonts.py` (which uses python's `fonttools` library) to update the slice definitions or add a new slice.
   - Command: `python3 scripts/subset_fonts.py`
3. If new ranges are added, declare them in `app/layout.tsx` under the corresponding `localFont` configuration objects.

# Design System & Architecture Notes

## Warm Academia Theme
- **Palette** (`app/globals.css`): `--bg-warm: #faf9f5`, `--text-charcoal: #141413`, `--accent-rust: #d97757`, `--accent-rust-hover: #c6613f`, and `#f5e6ce/40` for highlighted Warm Academia bands.
- **Unified Across Routes**: Both `/` and `/slate` share the Warm Academia theme. Switching between **Genesis** and **Origin** on `/slate` must never change the page theme—only the active tab/CTA highlight and version content/visual update.

## Hero Section (`app/page.tsx` & `app/components/Header.tsx`)
- **Static Header**: `rgba(250, 249, 245, 0.85)` with `12px` blur; `borderOpacity` and `shadowOpacity` stay `0` while in the hero section and appear (`0.12` / `0.04`) on scroll.
- **Nordic Globe**: `public/nordic_globe_hero.png` (`hidden sm:block`, `h-[80%] aspect-[3/2]`, `opacity-80`) right-bottom aligned with a bottom `linear-gradient` fade and a locked animated Tampere ping dot at `left: 49.5%`, `top: 62.5%`.
- **Legibility Halos**: `closest-side` radial-gradient halos (`rgba(250, 249, 245, 0.95)`) behind hero typography and icons for clean contrast over the globe.

## Editorial Ledger Sections
- **`ExperienceSection.tsx`**: 3-column collapsible hairline ledger (all rows collapsed by default). **UNiFY** is marked as a completed USA contract within the ongoing freelance/contract role.
- **`EducationSection.tsx`**: 2-tier hierarchy — **TAMK B.Eng** and **Pearson BTEC Level 5 HND** as expandable primary rows, and **IELTS Academic**, **Pearson Diploma in IT**, **Diploma in English**, and **G.C.E. Ordinary Level** in a 2-column **Certifications & Foundations** sub-ledger.
- **`UpdatesSection.tsx`**: 3-column hairline editorial strip (no eyebrow titles) paired with a full-width **Available for Roles** Warm Academia CTA banner.

## Slate Page (`/slate`)
- **3D Flip Visuals** (`GenesisFlipVisual.tsx` & `OriginFlipVisual.tsx`): Auto-flip every `4.5s`, pause on hover, toggle on click/keyboard, and default to the official iOS light-mode app icons (`flipped = true`).
  - **Genesis**: `public/slate_genesis_logo.png` (official Xcode Icon Composer export `Slate-iOS-Default-1024@1x.png`, `rounded-[22.5%]`) flipping to `GenesisSapling.tsx` (single-texture WebGL UV-bending shader on `public/slate_genesis_plant.png` with static soil/root at `vUv.y >= 0.72`).
  - **Origin**: `public/slate_origin_logo.png` (from `Slate` `main` branch `Untitled-iOS-Default-1024x1024@1x.png`) flipping to `ButterfliesS.tsx`.
