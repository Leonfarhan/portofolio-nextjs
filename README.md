# Farhan Alwahid — Portfolio

Swiss/Modernist brutalist Software Engineer portfolio built in an **Obsidian Ink (`#08080A`) / Editorial Chalk (`#F3F1EC`) / Signal Vermilion (`#FF5500`)** palette with self-hosted condensed display typography, a calm WebGL dark-silk background shader, an interactive faceless ASCII silhouette canvas, and smooth GSAP + Lenis motion. Design tokens and architecture notes live in [`DESIGN.md`](DESIGN.md).

## Stack

- **Framework**: Next.js 14 (App Router, static export/prerender) & TypeScript
- **Styling**: Plain CSS tokens (`app/globals.css`) + CSS Modules per component
- **Fonts**: Self-hosted `Oswald` and `JetBrains Mono` via `next/font/local` (`app/fonts.ts`)
- **Motion & Graphics**: GSAP 3.15 (`ScrollTrigger`, `SplitText`, `Flip`, `ScrambleTextPlugin`, `CustomEase`), Lenis smooth scroll, custom WebGL fragment shader (`SilkBackground`), and 2D Canvas particle silhouette (`AsciiSilhouette`)

## Run

```bash
npm install
npm run dev                      # development
npm run build && npm start       # production
npm run lint                     # ESLint check
```

## Structure

| What | Where |
|---|---|
| Verified site copy, experience, stack, and projects | `data/site.ts` |
| Case study lookup helpers | `lib/case.ts` |
| GSAP plugin registration & custom eases | `lib/gsap.ts` |
| App shell (`PortfolioProvider`, `Preloader`, `TopRail`, `AboutDrawer`, `CustomCursor`) | `components/layout/` |
| Visual & motion effects (`SilkBackground`, `AsciiSilhouette`, `KineticMarquee`, `Magnetic`) | `components/effects/` |
| Reusable UI primitives (`RollText`, `TransitionLink`, `CopyEmailButton`, `Monogram`, `CodePoster`) | `components/ui/` |
| Home sections (`HeroSection`, `WorkIndex`, `StackSection`, `FooterSection`) | `components/home/` |
| Case study detail pages | `app/work/[slug]/page.tsx`, `components/work/ProjectDetail.tsx` |
| Direct `/about` route opening the native `<dialog>` drawer | `app/about/page.tsx` |
| Project screenshots & Open Graph images (1200×630) | `public/work/`, `public/og.png`, `public/og/` |

## Deploy

All routes are statically prerendered. Deploy with `npx vercel --prod`. `site.url` in `data/site.ts` drives canonical URLs, `app/sitemap.ts`, and Open Graph metadata.
