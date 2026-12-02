# Chambers of Ankit Siwach

Multipage website for Ankit Siwach, Advocate (Delhi High Court). Static site built with Vite, GSAP (ScrollSmoother, MorphSVG, SplitText, ScrambleText, DrawSVG, Flip, Draggable/Inertia) and a three.js shader.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5174
npm run build    # production build in dist/
npm run preview  # serve the build on :4174
```

## Where things live

| Path | What it is |
|------|-----------|
| `src/content.mjs` | All copy: profile, journey, practice areas, FAQs, contact details, image credits |
| `BLOG/*.md` | Insights articles, in the dashboard export format (read by `scripts/blog.mjs`) |
| `scripts/build-pages.mjs` | Generates every HTML page (runs automatically before `dev` / `build`) |
| `scripts/extract-logo.py` | Extracts the AS monogram, Lady Justice roundel and lettering from `LOGO/ANKIT SIWACH.pdf` into `src/marks.js` |
| `src/main.js` | Animations and interactions |
| `src/ink.js` | WebGL "ink in water" hero backdrop |
| `src/style.css` | Design system (colours and fonts from `brand-template.css`) |

Edit content, then restart `npm run dev`. Don't hand-edit the generated `index.html` files.

## Before launch

In `src/content.mjs` → `site`: add `phone`, `email`, `address` (empty values are hidden) and a `formEndpoint` (Formspree/Web3Forms) so the enquiry form sends. Everything is subject to the advocate's approval; Bar Council Rule 36 means no claims of expertise or track record.

Image credits are shown in the footer (`credits` in `src/content.mjs`).
