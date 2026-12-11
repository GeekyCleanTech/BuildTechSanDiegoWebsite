# buildtechsandiego

Static brochure site for BuildTech Unlimited (https://buildtechsandiego.com).

## Stack
- Astro (static output, `build.format: "directory"; page URLs end in `/`, e.g. `/about/``), pnpm, Node 22.
- Tailwind CSS v4, CSS-first: tokens and global CSS live in `src/styles/global.css` (no tailwind.config).
- Cloudflare Worker (`wrangler.jsonc`): static assets from `./dist`; `worker/` handles `/api/*` (contact form).

## Structure
- `src/pages/` routes (`index`, `about`, `contact`, `gallery/index`, `404`)
- `src/layouts/`, `src/components/` Astro components; React only for stateful islands (`client:visible`)
- `src/lib/`, `src/data/` shared TS modules; `src/assets/` fonts/images for astro:assets; `@/` = `src/`
- `public/` files served as-is (`_headers`, `robots.txt`, `/images`, `/videos`, `favicon.png`)
- `worker/` Worker code for `/api/*`
- `legacy/` old Vite + React app, reference only until QA signs off. Do not edit, build or import from it.

## Commands
- `pnpm install`
- `pnpm run dev` (local dev server), `pnpm run build` (to `dist/`, must pass before every commit)
- `npx wrangler dev` after a build, to test the Worker + assets together

## Styling
- Use Tailwind utilities in markup; keep existing classes and tokens.
- Global element styles (resets, `body`, headings, `button`, `input`) go inside `@layer base { ... }`, so utilities still win.
- Keep `@import` first in global.css, then `@font-face`, then `@theme`.
