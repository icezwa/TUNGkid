# Fix the blank page

## What's happening

The app has no errors — the console and runtime error log are clean. What you see is the
starter placeholder that ships with every new project: `src/routes/index.tsx` renders a single
placeholder image on a cream background and nothing else. Nothing has been built yet, so the
home page looks blank.

Since no product direction was given, I'll replace the placeholder with a real, polished home
page you can then point in any direction.

## What I'll build

A single-page site at `/` with a clear structure:

- Hero: headline, supporting line, primary and secondary call-to-action buttons
- Three-up feature/highlight row
- A short "how it works" or about band
- Contact/closing section with a simple form layout (visual only, no backend yet)
- Shared footer

Design direction: warm off-white canvas, deep ink text, one confident accent color, generous
spacing, large editorial headings paired with a clean body face — deliberately not the generic
purple-gradient look.

## Technical notes

- Rewrite `src/routes/index.tsx`, removing the `data-lovable-blank-page-placeholder` element.
- Add real page metadata via the route's `head()` (unique title, description, og:title,
  og:description) and replace the "Lovable App" defaults in `src/routes/__root.tsx`.
- Define the palette, radii, and font tokens in `src/styles.css` as semantic design tokens; no
  hardcoded color utilities in components.
- Load fonts with a `<link>` in the root route head, not a CSS `@import`.
- Extract sections into small components under `src/components/` for easy iteration.
- No backend needed for this step; the contact form is presentational until you want it wired up.

## Next step

Tell me what the app actually is (product, portfolio, tool, shop) and I'll retarget the copy,
structure, and any backend from this base.
