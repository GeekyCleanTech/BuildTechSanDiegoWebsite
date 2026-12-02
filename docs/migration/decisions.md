# Migration decisions log

Calls made during the Astro migration. "Owner" = approved by the site owner; "Agent" = made on our own, open to review.

| # | Decision | Who | Why |
|---|---|---|---|
| 1 | Retire Figma Make; old Vite app kept under `legacy/` until QA sign-off | Owner | Astro replaces the Make toolchain |
| 2 | Gallery photos, srcset variants, og:image, favicon, videos and posters keep their exact `public/` URLs; astro:assets is not used for them | Owner | URLs are in JSON-LD, og tags, image search and `_headers` cache rules |
| 3 | Unknown URLs return a real 404 (`404.astro` + `not_found_handling: "404-page"`) instead of the homepage with 200 | Owner | Soft 404s hurt SEO |
| 4 | Fix `og:title` "Figma Make App" → each page's own title; one description per page using existing copy (home/about: site.json text, contact: its own) | Owner | Live-site bugs; no new copy written |
| 5 | No new canonical tags (only `/gallery/` had one; kept). `site` stays `https://buildtechsandiego.com` | Agent | Matches existing canonical/JSON-LD; adding canonicals to a domain not yet confirmed as serving this site is risky |
| 6 | `build.format: 'preserve'` → `about.html`, `contact.html`, `gallery/index.html` | Agent | Keeps `/about`, `/contact`, `/gallery/` canonical forms; non-canonical variants 307 via Cloudflare `html_handling` (platform behaviour, not 301) |
| 7 | Added `robots.txt` (allow all + sitemap) and `@astrojs/sitemap` (4 URLs, 404 excluded) | Agent (in approved plan) | Today both return the SPA HTML shell; Lighthouse SEO fails `robots-txt` |
| 8 | 404 page: new heading/copy in existing style, `noindex` | Agent | No 404 existed before |
| 9 | Footer year computed at build time | Agent | Static output; rebuild on each deploy |
| 10 | Mobile menu: native `<dialog>` replaces Radix Sheet; adds a slide-in (off under reduced motion) | Agent | No React needed; legacy had no animation |
| 11 | Logos and decorative images stay in `public/` (not astro:assets) | Agent | Avoids URL churn; files are already optimized svg/webp/avif |
| 12 | pnpm stays the package manager (`pnpm-lock.yaml`); `npm run build` still works | Agent | Workers Builds builds the branch successfully with it |
| 13 | No env var renames | Agent | No `VITE_*` / `import.meta.env` in source; Worker runtime vars unchanged |
| 14 | `public/_redirects` added with no rules | Agent | No page URL changed; file documents where future 301s go |
| 15 | Gallery is the only React island (`client:visible`); everything else is vanilla `<script>` (embla-carousel vanilla for testimonials) | Agent (in approved plan) | 1 of 22 components hydrated; home ships ~9 KB gzip JS instead of 190 KB |
| 16 | Reduced motion now honoured everywhere: Home FadeUp, Counter and hero entrance no longer animate; no video autoplays (hero video included) | Agent | Legacy ignored the setting on Home only; accessibility fix, same visual end state |
| 17 | Videos ship poster-only in static HTML; a script starts playback when visible and motion is allowed | Agent | No autoplay without JS or under reduced motion |
| 18 | Contact form: focus moves to the first server-error field (or the submit button on any error without field errors: network, timeout, 400/403/413/415/5xx), the success panel, or Name after "send another" | Agent | Small a11y improvement over legacy |
| 19 | `/contact` keeps the live site's og:description (site.json text) while its meta description is the contact text | Agent (QA fix) | Decision #4 covered og:title and the description meta only; og:description preserved as-is. Aligning it with the page description is an open question for the owner |
| 20 | Font preload links added for the two self-hosted woff2 files | Agent | Faster first paint of headings/body text; no visual change |
| 21 | 404 page's WHY US / CONTACT nav anchors point to the 404 page's own `#mission` section and `#contact` buttons | Agent | Nav uses the About-page link set for unknown paths; avoids dead anchors |
