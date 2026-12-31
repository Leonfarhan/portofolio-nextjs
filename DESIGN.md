# DESIGN.md: Farhan Alwahid

Swiss/Modernist brutalist Software Engineer portfolio pairing monumental condensed grotesque typography, `1px` hairlines, zero border-radius, subtle analog grain, a slow WebGL dark-silk shader, an interactive anonymous ASCII silhouette canvas, and restrained Lenis + GSAP choreography in an **Obsidian / Chalk / Signal Vermilion** palette.

## Visual Tokens

- **Obsidian Ink (`--b`)**: `#08080A` — Hero, Stack Matrix, Project Detail, Route Curtain, and primary ink on light/vermilion blocks.
- **Editorial Chalk (`--w`)**: `#F3F1EC` — Warm print-paper surface for Selected Works Showcase and Profile/CV Drawer.
- **Signal Vermilion (`--a`)**: `#FF5500` — Primary accent, Hero title block, Footer ground, CodePoster header, active badges, and minimal cursor.
- **Deep Vermilion Ink (`--a-ink`)**: `#C23900` — WCAG AA accent ink on `--w` chalk surfaces.
- **Text floors**: `--fs-label` (12px), `--fs-ui` (13px), `--fs-body` (15px) — minimums that hold even when the fluid root size shrinks.
- **Tap target (`--min-tap-target`)**: `24px`, raised to `44px` on coarse pointers.
- **Text over the silk shader**: `--text-on-silk`; label backgrounds use `LABEL_CONTRAST_SAFE_INTENSITY` in `SilkBackground` so vermilion labels stay at 4.5:1.
- **Typography**: Self-hosted `Oswald` (400–700, condensed display) + `JetBrains Mono` (400–500, tabular metadata & code posters) via `next/font/local`.

## Architecture

- **`/`** ([page.tsx](app/page.tsx)):
  - **Preloader & TopRail**: Split-shutter laser-seam loader, plus sliding `TopRail` quick-nav with live `Asia/Jakarta` clock and `gsap.quickSetter` scroll progress bar.
  - **Hero & Career Ledger (`#ho-he`)**: Asymmetric 2-line poster (`FARHAN` / vermilion `SOFTWARE ENGINEER` badge + `ALWAHID`) over the calm WebGL **`SilkBackground`** shader (obsidian folds + slow diagonal stone-ivory light ribbons, with CSS gradient fallback). A framed **`AsciiSilhouette`** (faceless anonymous dot-matrix/code particles reacting to mouse & scroll velocity) expands on scroll into the 2-column Production Track Record & Experience Ledger with live count-up metrics.
  - **Dual-Stream Marquee (`KineticMarquee`)**: Opposing solid/outlined tracks synced to scroll velocity and direction with an accessible `PAUSE` / `PLAY` control.
  - **Selected Works (`#ho-wo`)**: 5/7 split showcase on Chalk with `gsap/Flip` category filters (`ALL`, `PRODUCTS`, `SYSTEMS & AI`, `WEB`), Scroll-Spy preview monitor with directional `clip-path` shutter wipe, clean hairline row reveals, and obsidian curtain hover sweep with vermilion accent bar.
  - **Architecture & Stack (`#ho-st`)**: Dark 4-column `FOUR LAYERS. ONE ENGINEER.` matrix floating over a softer `SilkBackground` variant, with clean staggered reveals and subtle top vermilion hover bars.
  - **Footer (`#ho-fo`)**: Signal Vermilion finale with portal `clip-path` reveal, `CopyEmailButton`, availability invitation, and interactive `FARHAN ALWAHID` wordmark.
- **Custom Cursor (`CustomCursor`)**: Minimal `6px` vermilion square dot + thin `26px` trailing ring + compact labeled pill on `[data-cursor]` targets.
- **`/about`** ([about/page.tsx](app/about/page.tsx)): Opens the native `<dialog id="ab" closedby="any">` Profile/CV drawer featuring the interactive `AsciiSilhouette` with a 3D-tilting metallic `FA` chest emblem.
- **`/work/[slug]`** ([work/[slug]/page.tsx](app/work/[slug]/page.tsx)): Obsidian 60/40 case study over a subtle fixed `SilkBackground`, pinned header + progress bar, scrollable media/code gallery, sticky right dossier, and `NEXT CASE →` curtain transition.
- **Reduced motion**: `PortfolioProvider` follows `prefers-reduced-motion` live and sets `html[data-motion]`; the preloader, Lenis, marquee, cursor, and canvas loops switch off and canvases keep one static frame.
- **`404`** ([not-found.tsx](app/not-found.tsx)): Minimalist obsidian `404` with vermilion `RETURN TO INDEX →` button.
