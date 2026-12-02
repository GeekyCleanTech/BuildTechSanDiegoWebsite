@AGENTS.md

# Migration rules
- Goal: port this Vite+React brochure site to plain Astro + Tailwind (CSS-first v4). Same look, same copy, same URLs.
- Work on branch `astro-migration` only. Never push to main. One commit per phase.
- Convert components to .astro. Add React only for components that truly need state; use client:visible.
- No URL changes without a 301 redirect. Preserve every <title>, meta description, OG tag and alt text.
- VITE_* env vars become PUBLIC_*. Images go through astro:assets.
- Before every commit: `npm run build` must pass.
- Never delete the old Vite source until QA signs off; keep it under /legacy.
