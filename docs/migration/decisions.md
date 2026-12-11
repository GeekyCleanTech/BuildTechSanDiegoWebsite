# Migration decisions log

Calls made during the Astro migration. "Owner" = approved by the site owner; "Agent" = made on our own, open to review.

| # | Decision | Who | Why |
|---|---|---|---|
| 1 | Retire Figma Make; old Vite app kept under `legacy/` until QA sign-off | Owner | Astro replaces the Make toolchain |
| 2 | Gallery photos, srcset variants, og:image, favicon, videos and posters keep their exact `public/` URLs; astro:assets is not used for them | Owner | URLs are in JSON-LD, og tags, image search and `_headers` cache rules |
| 3 | Unknown URLs return a real 404 (`404.astro` + `not_found_handling: "404-page"`) instead of the homepage with 200 | Owner | Soft 404s hurt SEO |
| 4 | Fix `og:title` "Figma Make App" → each page's own title; one description per page using existing copy (home/about: site.json text, contact: its own) | Owner | Live-site bugs; no new copy written |
| 5 | ~~No new canonical tags~~ **Superseded by #24.** `site` stays `https://buildtechsandiego.com` | Owner | The real domain is a live WordPress site; see #22 |
| 6 | ~~`build.format: 'preserve'` (`/about`, `/contact`)~~ **Superseded by #23** (`build.format: 'directory'`, slash forms) | Owner | Match the URL forms indexed on the real domain |
| 7 | Added `robots.txt` (allow all + sitemap) and `@astrojs/sitemap` (4 URLs, 404 excluded) | Agent (in approved plan) | Today both return the SPA HTML shell; Lighthouse SEO fails `robots-txt` |
| 8 | 404 page: new heading/copy in existing style, `noindex` | Agent | No 404 existed before |
| 9 | Footer year computed at build time | Agent | Static output; rebuild on each deploy |
| 10 | Mobile menu: native `<dialog>` replaces Radix Sheet; adds a slide-in (off under reduced motion) | Agent | No React needed; legacy had no animation |
| 11 | Logos and decorative images stay in `public/` (not astro:assets) | Agent | Avoids URL churn; files are already optimized svg/webp/avif |
| 12 | pnpm stays the package manager (`pnpm-lock.yaml`); `npm run build` still works | Agent | Workers Builds builds the branch successfully with it |
| 13 | No env var renames | Agent | No `VITE_*` / `import.meta.env` in source; Worker runtime vars unchanged |
| 14 | `public/_redirects` added (no rules at first; rules added in Phase 7, see #23, #25, #29) | Agent | Home for 301s in the format Cloudflare expects |
| 15 | Gallery is the only React island (`client:visible`); everything else is vanilla `<script>` (embla-carousel vanilla for testimonials) | Agent (in approved plan) | 1 of 22 components hydrated; home ships ~9 KB gzip JS instead of 190 KB |
| 16 | Reduced motion now honoured everywhere: Home FadeUp, Counter and hero entrance no longer animate; no video autoplays (hero video included) | Agent | Legacy ignored the setting on Home only; accessibility fix, same visual end state |
| 17 | Videos ship poster-only in static HTML; a script starts playback when visible and motion is allowed | Agent | No autoplay without JS or under reduced motion |
| 18 | Contact form: focus moves to the first server-error field (or the submit button on any error without field errors: network, timeout, 400/403/413/415/5xx), the success panel, or Name after "send another" | Agent | Small a11y improvement over legacy |
| 19 | ~~`/contact` keeps the generic og:description~~ **Superseded:** og:description now equals the page's meta description on every page | Owner | One consistent description per page |
| 20 | Font preload links added for the two self-hosted woff2 files | Agent | Faster first paint of headings/body text; no visual change |
| 21 | 404 page's WHY US / CONTACT nav anchors point to the 404 page's own `#mission` section and `#contact` buttons | Agent | Nav uses the About-page link set for unknown paths; avoids dead anchors |
| 22 | Discovery: `buildtechsandiego.com` is a live WordPress site (pages `/`, `/about/`, `/gallery/`, `/contact/`, `/our-services/`, `/meet-our-president/`, `/company-overview/`). The workers.dev site is a rebuild beside it and is indexable. Canonical domain stays `buildtechsandiego.com` | Owner | Pointing canonicals at workers.dev would create a competing copy of the real site |
| 23 | Page URLs use WordPress's trailing-slash forms: `/about/`, `/contact/`, `/gallery/`. No-slash forms 301 to them via `public/_redirects` | Owner | Same URLs Google has indexed on the real domain, so cutover changes nothing. Differs from the workers.dev baseline (`/about`, `/contact`) |
| 24 | Canonical + og:url added on `/`, `/about/`, `/contact/`, pointing at `https://buildtechsandiego.com/...` | Owner (approved plan) | While both sites are live the workers.dev copy defers to the real domain; self-referencing after cutover |
| 25 | 301s for WordPress-only pages: `/our-services/` → `/#services`, `/meet-our-president/` → `/#president`, `/company-overview/` → `/#overview` (both slash forms) | Owner | Their indexed URLs keep working at cutover |
| 26 | No redirects for WordPress posts, categories, author pages, `elementskit-content/*` or `metform-form/*`; they return 404 | Agent | They are theme demo content (lorem-ipsum posts, categories cameras/explore/portrait) and plugin internals; redirecting junk to the home page creates soft 404s |
| 27 | No `/wp-content/uploads/*` → `/images/projects/*` redirect | Agent | Only 1 of 5 sampled gallery files exists at the mirrored WordPress path, so a wildcard rule would mostly redirect to 404s |
| 28 | Hero video has `preload="none"`. Visible effect: reduced-motion and no-JS visitors see the still photo behind the video (`hero-home.avif`, the finished house) instead of the video's first frame. Motion-allowed visitors are unaffected | Owner | The 9.4 MB file loads only when the script starts playback. QA diffs the home hero with the video forced to frame 0 (0.79% / 0.73%); unforced it is 6.62% / 5.68%, hero band only |
| 29 | `/wp-sitemap.xml` 301s to `/sitemap-index.xml` | Agent (QA note) | WordPress's robots.txt and Search Console point at the old sitemap URL |
| 30 | About page service-area copy follows main's #5 (`f54056d`): heading "Serving the City of San Diego", City of San Diego listed first, intro reworded. Ported word for word from `legacy/src/pages/AboutPage.tsx` | Owner (merged #5 on main) | main changed the copy after the baseline was captured, so `docs/migration/baseline/` and `inventory.json` show the older text in this one section. The map label "San Diego County" is unchanged on main |
