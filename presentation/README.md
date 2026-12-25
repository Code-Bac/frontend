# `<CodeBac/>` — UI/UX Presentation Export Package

Complete UI/UX and design-system presentation package for **CodeBac**, generated directly from the live application without modifying `frontend/` source code.

## Package Contents

1. **Graduation Defense Deck (`defense/`)**
   - `defense/index.html` — Interactive 16:9, 25-slide presentation (Arabic-first `RTL`), supporting keyboard navigation (`←` / `→`), slide grid overview (`G`), speaker notes (`N`), dark mode, fullscreen (`F`), and live comparison sliders.
   - `defense/CodeBac-Defense-Deck-AR.pdf` — Ready-to-present and print PDF version (25 pages, 16:9).

2. **Portfolio / Behance Case Study (`portfolio/`)**
   - `portfolio/index.html` — Vertical editorial case study featuring device frames, an interactive color palette (click to copy), 4 draggable comparison sliders (`Light ↔ Dark` and `AR ↔ EN`), and a filterable gallery of all screens.
   - `portfolio/CodeBac-Case-Study-AR.pdf` — Multi-page editorial PDF version (comparison sliders automatically render side-by-side for print).

3. **Assets & Screenshots (`assets/`)**
   - `assets/screenshots/` — High-resolution PNG gallery organized into 9 folders (`01-landing` through `09-tablet`) with a `manifest.json` index.
   - `assets/fonts/` — Bundled local `Thmanyah Sans` (`woff2`) font files for reliable offline Arabic rendering.

## Viewing the Presentations

You can open `defense/index.html` or `portfolio/index.html` directly in your browser (double-click / `file://`) with no server required, or view the live deployment under `/presentation/` on GitHub Pages.

## Regenerating Screenshots & PDFs

```bash
cd presentation/scripts
npm install
npm run capture      # Re-captures all screens into assets/screenshots/
npm run export-pdf   # Verifies links and updates manifest-data.js and both PDFs
```

To quickly re-capture a single screen:

```bash
node capture.mjs --only=dashboard
```
