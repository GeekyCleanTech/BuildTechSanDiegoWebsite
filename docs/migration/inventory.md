# Phase 0 — Inventory of the current Vite/React site

Baseline: https://buildtechsandiego.misty-star-f3c9.workers.dev/ (captured 2026-12-02). Machine-readable head data for QA: [`inventory.json`](./inventory.json). Screenshots + Lighthouse: [`baseline/`](./baseline/).

Stack today: Vite 8 + React 19 SPA (`react-router` `createBrowserRouter`), Tailwind v4 (`@tailwindcss/vite`), deployed as Cloudflare Worker `buildtechsandiego` with static assets from `./dist`. One JS bundle for every page: `/assets/index-*.js` 603 KB (190 KB gzip); CSS 58 KB (11 KB gzip).

## 1. Route → file map

| URL | Source file | Astro target | Live status (no redirect follow) |
|---|---|---|---|
| `/` | `src/pages/HomePage.tsx` | `src/pages/index.astro` | 200 |
| `/about` | `src/pages/AboutPage.tsx` | `src/pages/about.astro` | `/about` 200, `/about/` 200 (same SPA shell) |
| `/gallery/` | `src/pages/GalleryPage.tsx` (+ prerendered `dist/gallery/index.html`) | `src/pages/gallery/index.astro` | `/gallery` **307** → `/gallery/`, `/gallery/` 200 |
| `/contact` | `src/pages/ContactPage.tsx` | `src/pages/contact.astro` | `/contact` 200, `/contact/` 200 |
| `*` | `HomePage` (route `*`) | `src/pages/404.astro` | `/nonexistent` **200** (soft 404, renders Home) |
| `/robots.txt` | none | — | 200 **SPA HTML shell** (no real file) |
| `/sitemap.xml` | none | — | 200 **SPA HTML shell** (no real file) |
| `/api/submit` | `worker/index.ts` → `worker/submit.ts` | unchanged (Worker) | GET 405 JSON; `/api/<other>` 404 JSON |

Also: `/index.html` 307 → `/`, `/gallery/index.html` 307 → `/gallery/` (Cloudflare assets `html_handling` default "auto-trailing-slash"). The 307 on `/gallery` comes from Cloudflare, not app code.

Gallery filter: `/gallery/?cat=<slug>`, slugs from `CATEGORIES` in `src/data/gallery.ts`: `custom-home` (6), `adu` (5), `renovation` (6), `project-management` (5), `engineering` (10), `kitchen-bath` (8), `trustee-sale` (4) = 44. `?cat=all` or no param = all; any other value → empty state "No matching category". Filter changes push history (`setParams`, `preventScrollReset`).

## 2. Per-page head tags

All pages: `<html lang="en">`, `<meta charset="UTF-8">`, `viewport width=device-width, initial-scale=1.0`, `<link rel="icon" href="/favicon.png">` (96×96 PNG, injected by `figmaSiteConfiguration`). No `robots` meta, no `twitter:*` and no `og:image` except on the gallery, no `apple-touch-icon`, no `theme-color`.

Source of tags: `index.html` (static title + description 1), `vite.config.ts → figmaSiteConfiguration(.figma/make/site.json)` (description 2, icon, `og:title`, `og:description`). site.json has **no `title`**, so `og:title` falls back to the literal `"Figma Make App"`.

### `/` (raw = rendered)
- title: `BuildTech Unlimited San Diego – Building Inspiring Spaces` (static in index.html; HomePage sets the same string in `useEffect`)
- description ×2 (**duplicate**):
  1. `BuildTech Unlimited, Inc. — construction, real estate development, and project management throughout San Diego County.`
  2. `Explore BuildTech Unlimited’s residential, multifamily, and commercial construction services in San Diego, view homeowner testimonials, and request a free quote.`
- `og:title`: `Figma Make App` (**bug**); `og:description`: same as description 2
- canonical: none; JSON-LD: none

### `/about`
- raw: identical to `/` (same SPA shell).
- rendered: title changes to `About BuildTech Unlimited, Inc. – San Diego General Contractor`. Everything else identical to `/` (same 2 descriptions, `og:title` "Figma Make App"). **No page-specific description at all.**

### `/gallery/` (raw = rendered; raw is the prerendered `dist/gallery/index.html`)
- title: `Project Gallery | BuildTech Unlimited San Diego`
- description (single; prerender strips the shell's two): `Browse 44 photos of custom homes, ADUs, remodels, grading and engineering work by BuildTech Unlimited, a San Diego general contractor for 35+ years.`
- canonical: `https://buildtechsandiego.com/gallery/`
- `og:type` website · `og:title` = title · `og:description` = description · `og:url` = canonical · `og:image` `https://buildtechsandiego.com/images/projects/2025/10/124.webp`
- `twitter:card` summary_large_image · `twitter:image` = og:image
- JSON-LD `<script type="application/ld+json" id="gallery-jsonld">`: `ImageGallery`, `@id …/gallery/#gallery`, `inLanguage en-US`, publisher Organization (`BuildTech Unlimited, Inc.`, `https://buildtechsandiego.com`, `+1-619-679-7051`), `primaryImageOfPage`, `hasPart` = 44 `ImageObject` (absolute `contentUrl`, name/description = alt, width, height, genre = category label). Built by `src/data/gallerySeo.ts`, used by both the prerender plugin and `useGallerySeo` (upserts by id, so no duplicates after hydration).
- Raw-vs-rendered: identical tag set; in raw HTML the gallery tags sit after the bundle `<script>`/`<link>`.

### `/contact`
- raw: identical to `/`.
- rendered: title `Get a Free Quote | BuildTech Unlimited`; `usePageMeta` overwrites only the **first** description → `Request a free quote from BuildTech Unlimited for custom homes, ADUs, remodels, and engineering across San Diego County.`; the second (site.json) description stays → **two conflicting descriptions**. `og:*` still home values ("Figma Make App").

## 3. Components

S = can be static `.astro`; I = needs client JS. "Vanilla" = JS needed but small enough for an Astro `<script>` instead of a React island.

| Component | File | Pages | S/I | State / effects / libs |
|---|---|---|---|---|
| SiteHeader | `src/components/site/SiteHeader.tsx` | all | I | `scrolled` state (scroll > 24px → solid bar; always solid off home), `useLocation` for nav hrefs, mobile menu via Sheet; lucide `Menu`, `Phone`, `Mail` |
| Sheet (mobile menu) | `src/components/ui/sheet.tsx` | all (in header, `< xl`) | I | `@radix-ui/react-dialog` (portal, overlay, focus trap, `SheetClose` on links); lucide `X` |
| SiteFooter | `src/components/site/SiteFooter.tsx` | all | S | `useLocation` only for per-page nav hrefs; `new Date().getFullYear()` at runtime |
| Button | `src/components/ui/button.tsx` | all | S | `@radix-ui/react-slot` (`asChild`), `clsx` + `tailwind-merge`; variants default/outlineGold/outlineLight/ghostLight, sizes default/sm/lg/icon |
| Hero entrance | `HomePage.tsx` (inline `motion.div`) | `/` | I (anim) | motion `animate` opacity/y 0.75s; hero `<video autoPlay muted loop>` `/videos/hero-background.mp4`, no poster, plays even with reduced motion |
| FadeUp | `HomePage.tsx` | `/` | I (anim) | motion `whileInView` (once, amount .2), 0.6s; **ignores reduced motion** |
| Counter | `HomePage.tsx` | `/` | I | `useInView` + rAF count-up 1.2s (35+/250+/300+); ignores reduced motion |
| ServiceDeck (services carousel) | `HomePage.tsx` | `/` | I (vanilla possible) | native scroll-snap track, `active` state from scroll, dots + prev/next, arrow keys, `useReducedMotion`; lucide `Check`, arrows; 4 slides with lazy bg images |
| Testimonials track | `HomePage.tsx` | `/` | I | `embla-carousel-react` (`align:start, loop:true`), selected dot state, arrow keys; 4 testimonials |
| LoopVideo | `src/components/site/LoopVideo.tsx` | `/` (`#gallery` section) | I (vanilla possible) | IntersectionObserver play/pause (threshold .25), reduced motion → poster only (`preload=none`); `role="img"` + aria-label |
| Reveal | `AboutPage.tsx` | `/about` | I (anim) | motion `whileInView` 0.3s; respects `useReducedMotion` |
| SectionHeader | `AboutPage.tsx` | `/about` | S | — |
| TimelineStep | `AboutPage.tsx` | `/about` | S (+Reveal) | lucide icons |
| ServiceCard (+ service-card videos) | `AboutPage.tsx` | `/about` | I (vanilla possible) | 6 cards with `<video>` (webm+mp4+poster), IO play/pause, reduced motion → poster; 3 compact icon cards are static; "View projects" → `/#gallery` |
| StatTile | `AboutPage.tsx` | `/about` | I | `useInView` count-up; reduced motion → final value |
| CTABand | `AboutPage.tsx` | `/about` | S (+Reveal) | — |
| Sticky mobile CTA | `AboutPage.tsx` (inline) | `/about` | I (vanilla possible) | scroll listener, shown at ≥50% scroll, `md:hidden`; lucide `KeyRound` |
| Service-area SVG map | `AboutPage.tsx` (inline SVG) | `/about` | S | `role="img"` aria-label |
| ContactForm | `src/components/widgets/ContactForm.tsx` | `/contact` | I | `useState` status/fieldErrors, `useId`, fetch + AbortController; lucide `CheckCircle2`, `Loader2`, `TriangleAlert` |
| FilterBar | `src/components/gallery/FilterBar.tsx` | `/gallery/` | I | sticky chips, `aria-pressed`, scrolls active chip into view |
| GalleryGrid / GalleryTile / BeforeAfterBadge | `src/components/gallery/GalleryGrid.tsx` | `/gallery/` | I | justified flex rows (CSS vars), all 44 `<li>` always in DOM (`hidden` when filtered), FLIP animation via WAAPI, ResizeObserver, `onError` → "Photo unavailable" |
| Lightbox + CompareSlider | `src/components/gallery/Lightbox.tsx` | `/gallery/` | I | radix Dialog, prev/next within filter, arrow keys, swipe, preloading, before/after slider (range input); lucide chevrons, `Columns2`, `X` |
| GalleryPage state | `src/pages/GalleryPage.tsx` | `/gallery/` | I | `useSearchParams` (`?cat`), `openId`, return-focus ref |
| useGallerySeo | `src/components/gallery/useGallerySeo.ts` | `/gallery/` | head only | becomes static `<head>` in Astro |
| usePageMeta | `ContactPage.tsx` | `/contact` | head only | becomes static `<head>` |

Totals: 16 interactive (5 of them only animation/IO/scroll that fit a vanilla `<script>`), 8 static, 2 head-only hooks. Islands that really need React: ContactForm, Gallery (FilterBar + Grid + Lightbox as one island sharing state), Testimonials (embla; or embla vanilla), mobile Sheet (or native `<dialog>`).

## 4. In-page anchors / ids (link targets)

Nav (`src/lib/nav.ts`, header + footer + mobile sheet) hrefs per page:

| Label | on `/` | on `/about` | on `/gallery/` | on `/contact` |
|---|---|---|---|---|
| HOME | `#home` | `/#home` | `/#home` | `/#home` |
| ABOUT | `/about` | `/about` | `/about` | `/about` |
| WHY US | `#president` | `#mission` | `/#president` | `/#president` |
| GALLERY | `/gallery/` | `/gallery/` | `#top` | `/gallery/` |
| CONTACT | `#contact` | `#contact` | `#contact` | `#contact` |

Logo link: `#home` on `/`, `/#home` elsewhere. `aria-current="page"` on GALLERY (gallery) and CONTACT (contact).

Ids that are link targets: `home`, `president`, `gallery` (from About "View projects" `/#gallery`), `contact` (every page has one `#contact` section), `mission` (about). `#top` has **no element**; it works only through the browser's built-in "#top scrolls to top" rule.
Other ids (aria-labelledby only): `/`: `about`, `about-title`, `overview`, `services`, `services-title`, `testimonials`, `testimonials-title`; `/about`: `about-hero-title`, `why-us`, `what-we-build`, `mission-title`, `service-area-title`, `contact-title`; `/gallery/`: `gallery-title`, `gallery-heading`, `gallery-jsonld`; `/contact`: `contact-page-title`, `direct-contact-title`, React `useId` form ids (`_r_N_-name` etc., unstable, not linked).
HomePage has an effect that re-scrolls to `location.hash` after render (needed only because of the SPA). `scroll-padding-top: 80px` in `index.css` offsets anchors under the fixed header.

## 5. Forms — ContactForm (`/contact`, submit label "Request My Quote")

Fields (`name` attr): `name` (text, required, max 100, autocomplete name, placeholder "Jane Smith"), `email` (email, required, max 254, placeholder "jane@example.com"), `phone` (tel, optional, max 30, placeholder "619-555-0123"), `message` (textarea rows 5, required, max 5000, placeholder "Tell us about your project — location, scope, timeline."), honeypot `website` (off-screen, tabIndex -1, label "Leave this field empty").
Labels: "Full Name *", "Email Address *", "Phone Number (optional)", "Message *".
Client validation: native HTML only (`required`, `type=email`, `maxLength`); server field errors shown under fields with `aria-invalid`/`aria-describedby`.

Request: `POST /api/submit`, `Content-Type: application/json`, `Accept: application/json`, body `{name, email, phone, message, website}`, 20 s timeout (AbortController). Success = `res.ok && body.ok`.
Response: `{ ok: true }` or `{ ok: false, error: string, fields?: {name?, email?, phone?, message?} }`.

User-visible strings (verbatim):
- Loading button: `Sending…`
- Success: heading `Thank you — message received`, text `We'll review your project details and get back to you shortly.`, button `Send another message`
- Generic fallback error: `Something went wrong while sending your message. Please try again.`
- Timeout: `The request timed out. Please check your connection and try again.`
- Network: `We couldn't reach the server. Please check your connection and try again.`
- Every error is followed by: `You can also call us at 619-679-7051 or email info@buildtechsandiego.com.` (both linked)
- Server `error` strings are shown as-is (below).

Worker (`worker/submit.ts`) checks, in order:
| Check | Status | `error` |
|---|---|---|
| `Origin` present and ≠ request origin | 403 | `Forbidden.` |
| Content-Type not JSON | 415 | `Expected application/json.` |
| Content-Length or body > 16 000 chars | 413 | `Request too large.` |
| JSON parse fails | 400 | `Invalid JSON.` |
| not an object | 400 | `Invalid payload.` |
| honeypot `website` non-empty | 400 | `Invalid submission.` |
| field validation fails | 422 | `Please check the highlighted fields.` + `fields` |
| Sheets **and** email both fail | 502 | `We couldn't send your message right now.` |
| otherwise | 200 | `{ ok: true }` |
| non-POST `/api/submit` | 405 | `Method not allowed.` (`Allow: POST`) |
| other `/api/*` | 404 | `Not found.` |

Field messages: `Please enter your name.` / `Name must be 100 characters or fewer.` / `Name contains invalid characters.` / `Please enter your email address.` / `Please enter a valid email address.` / `Please enter a valid phone number.` (7–15 digits, `[\d\s().+\-x#]`) / `Please tell us a bit about your project.` / `Message must be 5000 characters or fewer.`
Side effects: append row to Google Sheet (service-account JWT, RAW) and email via Cloudflare Email Service REST, in parallel; success if either works. All responses `Cache-Control: no-store`.

## 6. Env vars

Build time: **no `VITE_*` vars and no `import.meta.env` use anywhere in `src/`** (nothing to rename to `PUBLIC_*`). `vite.config.ts` reads `process.env.FIGMA_PUBLIC_URL` (sets `base`), `FIGMA_DEV_SERVER_HOST`, `PORT` (dev server, default 8443). Build `--mode development` (Figma preview) turns on inline sourcemaps and turns off minification.
Worker runtime (`.env.example`, Worker Settings → Variables and Secrets; previews need them on "Previews Base"): `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_EMAIL_API_TOKEN` (secret), `EMAIL_FROM`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY` (secret), `GOOGLE_SHEET_ID`, `GOOGLE_SHEET_RANGE` (optional, default `Sheet1!A:E`), `RECIPIENT_EMAIL`. Binding: `ASSETS`.

## 7. Analytics / third-party scripts

None. Verified live: every request on all 4 pages goes to the site's own host only; the only `<script src>` is the app bundle. `site.json` has no `analytics.googleAnalyticsId` and no `customScripts`, so `figmaSiteConfiguration` injects no GA or custom scripts. No external fonts, CDNs or embeds.

## 8. Fonts

Self-hosted in `src/assets/fonts/` (Vite hashes them to `/assets/*.woff2`, so their URLs are not stable or SEO-relevant):
- `inter-latin-variable.woff2` (48 KB): `@font-face` Inter, weight 400–700, `font-display: swap`. Body text (`body`, `--font-sans`).
- `montserrat-latin-700.woff2` (19 KB): `@font-face` Montserrat 700, swap. Headings (`--font-heading`, `font-heading`, `.section-title`, `.about-heading`, buttons).
Defined in `src/index.css`, together with `@theme` colors `navy #0f2a44`, `steel #2b6ba9`, `gold #ffc72c`, `slate #334155`, `offwhite #f7f8fa`, component classes (`container-shell`, `section-space`, `section-title`, `eyebrow`, `focus-ring`, `about-*`, `gallery-*`, `lb`, `compare-*`), a `dark` custom variant, and a global reduced-motion override. No preload links.

## 9. Images & videos

★ = SEO-relevant, keep the exact public path.

| Path (under `public/`) | Used in |
|---|---|
| `/favicon.png` ★ | `<link rel=icon>` on all pages |
| `/images/header-logo.svg` | SiteHeader logo (alt "BuildTech Unlimited, Inc") |
| `/images/footer-logo.svg` | SiteFooter (alt "BuildTech Unlimited, Inc", lazy) |
| `/images/hero-home.avif` | Home hero (alt "Finished BuildTech home") behind the video |
| `/videos/hero-background.mp4` (9.4 MB) | Home hero video, aria-hidden, no poster |
| `/images/service-design-build.webp`, `service-project-management.webp` (438×324), `service-build-from-plans.webp`, `service-engineering.webp` | Home ServiceDeck slide backgrounds (alt "", aria-hidden) |
| `/images/gallery-custom-homes.{webm,mp4}` + `-poster.jpg` | Home `#gallery` LoopVideo ("BuildTech custom home project") |
| `/images/cta-build.jpg` | Home CTA bg (alt "BuildTech construction project"); About renovation card fallback image |
| `/images/michael-corless.jpg` | About hero (alt "Michael Corless, president of BuildTech Unlimited, at a San Diego project") |
| `/images/custom-homes.*`, `adu-income-properties.*`, `sell-renovate.*`, `renovations.*`, `buildtech-kitchen.*`, `bathroom-remodel.*` (each `.webm` + `.mp4` + `-poster.jpg`) | About ServiceCard videos (aria-label = card alt / custom label) |
| `/images/home-02.jpg`, `home-03.jpg`, `home-04.jpg`, `buildtech-kitchen.jpg` | About card fallback stills (only used if `video` entry is removed) |
| `/images/buildtech-framing.jpg` | About CTABand bg (alt "BuildTech residential framing job site"); card fallback |
| `/images/projects/YYYY/MM/*.webp` ★ (+ one `.avif`) | Gallery: **44 photos**, 134 files total (44 full-size + 90 WordPress `-768x/-1024x/-1536x` variants in `srcset`, 36 photos have variants). Folders `2020/04`, `2025/03`, `2025/10`. 12 before/after pairs. All referenced files exist; `2025/10/124.webp` is also og:image / `primaryImageOfPage`; every full-size URL is in JSON-LD `hasPart` (absolute, `https://buildtechsandiego.com/images/projects/...`). |
| `/images/buildtech-logo.webp` | **Unreferenced** |

Alt text for the 44 photos lives in `src/data/gallery.ts` (`alt`), reused as tile `aria-label` ("View larger: …"), lightbox alt and JSON-LD name. Sizes: `public/images` 18 MB (projects 16 MB), `public/videos` 8.1 MB.

## 10. Headers / redirects

- `public/_headers`: `Cache-Control: public, max-age=86400, stale-while-revalidate=604800` for `/images/*.mp4`, `/images/*.webm`, `/images/*-poster.jpg` (confirmed live). HTML: `max-age=0, must-revalidate` (Cloudflare default). No security headers.
- `wrangler.jsonc`: `main ./worker/index.ts`, `assets.directory ./dist`, binding `ASSETS`, `not_found_handling: "single-page-application"`, `run_worker_first: ["/api/*"]`, `compatibility_date 2026-12-01`, `previews: {}`. `html_handling` not set (default auto-trailing-slash).
- Redirects: none in repo (no `_redirects`, no Worker redirects). Only Cloudflare's automatic 307s (`/gallery` → `/gallery/`, `/index.html` → `/`).

## 11. External links

- `tel:6196797051` (displayed `619-679-7051`): header, mobile sheet, home hero, about CTA, gallery hero + CTA, contact aside, footer, form error.
- `mailto:info@buildtechsandiego.com`: footer, contact aside, form error.
- `https://www.cslb.ca.gov/OnlineServices/CheckLicenseII/CheckLicense.aspx` ("Verify our license", About hero), `target="_blank" rel="noreferrer"`.
- Canonical/OG/JSON-LD domain: `https://buildtechsandiego.com` (`SITE_URL` in `src/data/gallerySeo.ts`), not the workers.dev host.

## 12. Risks / notes for migration

- **SEO bugs to decide on (human decision: preserve or fix):** `og:title` = "Figma Make App" on `/`, `/about`, `/contact`; duplicate `description` on those 3 pages (two different texts on `/contact` after JS). "Preserve every meta" literally would keep these bugs.
- **Raw HTML gets better, rendered must not get worse:** today `/about` and `/contact` titles/description exist only after JS. Astro will emit them statically; QA should compare against the `rendered` block in `inventory.json`, and the gallery against `raw` (= rendered).
- **Trailing slashes:** today `/about` and `/about/` both 200; `/gallery` 307 → `/gallery/`. With Cloudflare assets auto-trailing-slash, `about.html` gives `/about` 200 + `/about/` 307 → `/about`, and `gallery/index.html` keeps `/gallery/`. Use Astro `build.format: 'preserve'` (about.astro → about.html, gallery/index.astro → gallery/index.html) and check that nav links (`/gallery/`, `/about`, `/contact`) match.
- **404:** today `*` is a soft 404 (200 + Home content). `404.astro` with `not_found_handling: "404-page"` returns a real 404. This is a behavior change (good for SEO); `wrangler.jsonc` must drop `single-page-application`.
- **astro:assets vs fixed URLs:** gallery photos (and their WordPress-style `srcset` variants), `og:image`, JSON-LD URLs and `/favicon.png` must keep exact `public/` paths; running them through astro:assets would rename them. Videos/posters must stay at `/images/*` for the `_headers` cache rules. Only decorative/UI images (logos, hero, service slides, about photos) are good candidates for astro:assets, and moving them changes their URLs (not SEO-critical, but check og/alt parity).
- **Gallery must stay crawlable:** all 44 `<li>`/`<img>` in the static HTML, filter by `?cat` on the client (no per-category pages unless redirects are added). One React island for FilterBar + Grid + Lightbox (they share `visible`/`openId`); read `?cat` from `location.search` on hydrate. Static HTML will show "All projects" until hydration for `?cat=` URLs.
- **Footer year** is computed at runtime; a static build freezes it at build year (fine, but rebuild yearly or keep a tiny script).
- **Reduced motion inconsistency:** Home FadeUp/Counter and the hero video ignore `prefers-reduced-motion`; About respects it. Keep the visual result the same; screenshots were taken with `reducedMotion: 'reduce'`.
- **Testimonials (embla loop, align start)** renders the first slide shifted, with a partial slide visible on the left on desktop (see `home-desktop.jpg`). Expect the same in any re-implementation, or flag the visual diff.
- **Figma Make tooling** (`.figma/make/*`, `vite.config.ts` plugins, `index.html` `<!-- figma:* -->` slots, `FIGMA_PUBLIC_URL` base) is Vite-specific. Moving Vite source to `/legacy` breaks Figma Make preview/deploy for this repo. Decide whether that matters.
- **Package manager:** repo has `pnpm-lock.yaml` + `.mise.toml` (pnpm 10.34.3), but CLAUDE.md says `npm run build`. Check what Workers Builds runs before you change lockfiles.
- No robots.txt/sitemap today (`figmaSiteConfiguration` only emits robots.txt for noindex). Adding `@astrojs/sitemap` + `public/robots.txt` would be new URLs (additive, low risk); needs sign-off.
- Lighthouse baseline (mobile, `baseline/lighthouse.json`): perf 88/94/96/98 (home/about/gallery/contact), a11y 96/99/100/96, BP 100, SEO 92 on all (fails `robots-txt`: the SPA HTML is served as robots.txt). Flagged a11y audits: `aria-allowed-role` (home, about: `role="img"` on `<video>`), `target-size` (home), `label-content-name-mismatch` (gallery), `color-contrast` (contact). CLS 0 everywhere. A migration must not regress these.
- Screenshots: `home-desktop`, `gallery-desktop`, `gallery-mobile` were over 3 MB as PNG, so they are saved as JPEG q80 (`.jpg`). The rest are PNG.
- Hero video 9.4 MB with no poster, single 603 KB JS bundle on every page: the main Lighthouse performance levers.
- `#top` anchor has no target element (works via browser rule); `why-us`/`what-we-build` ids exist but nothing links to them.
- `public/images/buildtech-logo.webp` is unused.
