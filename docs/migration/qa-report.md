# QA report: Astro migration (`astro-migration` @ 210f97f)

Independent QA. Latest run: loop 3, 2026-12-03, on 210f97f (Phase 7). Loops 1–2 (2026-12-02) are kept below as written.

Loops 1–2 setup: local = `npm run build` + `wrangler dev` on :8790. Preview = workers.dev Preview URL. Its HTML for all 5 pages is byte-identical to the local build, so **the preview is on be95b25 (latest)**. Old = live site.

## Loop 3 (210f97f)

Local = `npm run build` + `wrangler dev` on :8792. Preview = the workers.dev Preview URL. **The preview serves 210f97f:** `/`, `/about/`, `/contact/`, `/gallery/`, the 404 page, `sitemap-0.xml` and `robots.txt` are byte-identical to local `dist/`.

**Verdict: 1 FAIL (needs an owner decision), 6 PASS, 1 WARN.** Check 9 is report-only.

| # | Check | Local | Preview | Result |
|---|---|---|---|---|
| 1 | Build + dist | exit 0, 5 pages; all files present; sitemap lists exactly the 4 slash URLs | byte-identical files | PASS |
| 2 | URLs and redirects | all as specified; 65 paths probed | identical statuses and targets | PASS |
| 3 | Internal links | 23 internal hrefs, 0 through a redirect or 404, 0 missing anchors | same | PASS |
| 4 | Head tags | only #4, #19, #24 differences | identical HTML | PASS |
| 5 | Visual | home 6.62% / 5.68%; other 7 shots ≤ 0.06% | same numbers | **FAIL** (F2) |
| 6 | Behaviour | all flows work, 0 console errors | same output | PASS |
| 7 | Hero video | 0 requests under reduced motion; plays with motion; still image without JS | same | PASS |
| 8 | Lighthouse mobile, home | perf 86, 86, 84 (baseline 88); a11y 96; BP 100; SEO 100 | perf 99, 95, 100; SEO 69 (W3) | WARN (W9) |
| 9 | WordPress vs new titles/descriptions | table below | | report only |

### F2 (FAIL): home hero differs from the baseline under reduced motion

- Home desktop 6.62% and home mobile 5.68% (limit 2%). The diff is the hero band only (y 0–858 desktop, 0–720 mobile). The rest of the page matches loop 1.
- Cause: `preload="none"` on the hero video (`src/pages/index.astro:39`, decision #28). Under reduced motion, and without JS, the video never loads, so the hero shows the still `hero-home.avif` (finished house). The baseline, and loop 1, show video frame 0 (blueprint drawing).
- Proof: with only the hero video forced to load and paused at 0, the diffs are 0.79% / 0.73%, the loop-1 numbers (testimonials band, W2).
- Visitors with motion allowed are not affected: the video plays as before.
- This is the direct effect of #28, but #28 does not mention the picture change, and the comment at `src/pages/index.astro:177-178` still says reduced-motion visitors "see its first frame".
- Decision needed: accept it (note it in #28, fix the comment, re-shoot the home baseline), or add a `poster` equal to frame 0.
- Shots (baseline left, new right): `qa/loop3-home-hero-desktop.jpg`, `qa/loop3-home-hero-mobile.jpg`.

**Orchestrator follow-up (F2):** accepted as an owner-approved deviation, not reverted. The owner chose `preload="none"` knowing "the hero image shows first, and the video loads only when the script starts it". Decision #28 now states the visible effect, and the stale comment in `src/pages/index.astro` is corrected. The baseline shot shows video frame 0 only because the screenshot method paused the video at 0; the old site ignored reduced motion on the hero, so no real visitor saw a frozen frame 0. No poster was added, since it would cost every visitor an extra image request. Status: **PASS (documented, #28)**. Also added from the cutover notes: `/wp-sitemap.xml` → `/sitemap-index.xml` 301 (#29); #14 updated.

### W9 (WARN): local Lighthouse performance is 2 points under the baseline

| Home, mobile | Perf | A11y | BP | SEO | LCP ms | TBT ms | Total transfer |
|---|---|---|---|---|---|---|---|
| Baseline (old site, deployed) | 88 | 96 | 100 | 92 | 2266 | 363 | 10.59 MB (loop-1 run of the old site) |
| Local 210f97f, 6 runs | 86 ×5, 84 ×1 | 96 | 100 | 100 | 4153–4216 | 0 (158 in the 84 run) | 11.86 MB |
| Local daf8bc9, same harness, 3 runs | 86 ×3 | 96 | 100 | 100 | 4156–4162 | 0 | 11.86 MB |
| Preview 210f97f, 3 runs | 99, 95, 100 | 96 | 100 | 69 | 2130, 2941, 1578 | 0 | 10.3–10.6 MB |

- The drop is exactly 2 points in 5 of 6 runs (not a FAIL by the ">2" rule) and 4 points in one run.
- Phase 7 did not cause it: daf8bc9 built and served the same way scores the same (86, LCP ≈ 4160 ms).
- Likely cause: the local server speaks HTTP/1.1, and Lighthouse's simulated throttling lets the 9.4 MB hero video compete with the hero image. Observed LCP on local is 136 ms. On the preview (HTTP/2) the score is 95–100.
- Preview SEO 69 is the known `x-robots-tag: noindex` platform header (W3). It was 66 in loop 1; the canonical tag added 3 points.
- `preload="none"` does not change the Lighthouse transfer size, because Lighthouse allows motion and the video plays. Under reduced motion the old build still requested the file and buffered about 4.5 of its 10 seconds while paused; the new build makes no request.

### Evidence for the passing checks

- **2 URLs:** `/`, `/about/`, `/contact/`, `/gallery/` return 200. `/about`, `/contact`, `/gallery` return 301 to the slash form and keep the query (`/gallery?cat=adu` → `/gallery/?cat=adu`). The 3 WordPress pages, both slash forms, return 301 to `/#services`, `/#president`, `/#overview`; all 3 ids exist on home. Every redirect is 1 hop and ends in 200. `/nonexistent` returns 404 with the 404 page. `/api/submit`: GET 405, invalid POST 422 JSON, bad JSON 400.
- **2 Adversarial paths:** no loop, no 5xx, no wrong page with 200. `/about//`, `//about`, `/about/index.html`, `/about.html`, `/index.html`, `/about%2F` return 307 to the canonical URL (Cloudflare's own normalisation, 1 hop). `/ABOUT/`, `/about/foo`, `/_redirects`, `/_headers`, `/.git/config` return 404. `/contact/?x=1` returns 200 (contact page). `/404` returns 200 with `noindex` (known from loop 1).
- **3 Links:** rendered DOM at 1440 and 390 on all 5 pages, with the mobile menu open, gallery filters applied and the lightbox open. All page links use `/about/`, `/contact/`, `/gallery/`. No `"/about"` or `"/contact"` string is left in dist HTML or JS.
- **4 Head:** 1 title, 1 description, 1 canonical and 1 og:url per page; the 404 has `noindex` and no canonical. Gallery JSON-LD deep-equals the inventory, and its canonical, og:* and twitter:* are unchanged. The 4 canonical URLs return 200 on buildtechsandiego.com.
- **6 Behaviour:** every visible header and footer link clicked from all 5 pages lands on the expected URL with no redirect. Mobile menu on all 5 pages: opens, Esc closes and returns focus, every link navigates and closes it. Gallery: filter → `/gallery/?cat=adu`, back/forward restore the filter, deep link works, lightbox opens and closes (Esc and button). Contact form with mocked `/api/submit`: 422 shows the alert and the email error with focus on email; 200 shows the thank-you panel. Nothing was posted to a real endpoint.
- **7 Hero video:** reduced motion: 0 requests for `/videos/hero-background.mp4`, `readyState` 0. Motion allowed (1440 and 390): `currentTime` 2.6 → 4.6 s. JS off: no request, and `hero-home.avif` is visible (1000 px wide, stretched to 1440).

### Notes for the domain cutover (info, not counted)

- WordPress `robots.txt` lists `https://buildtechsandiego.com/wp-sitemap.xml`. The new site returns 404 there. Submit `/sitemap-index.xml` in Search Console at cutover, or add a 301.
- WordPress answers `/ABOUT/` with 200 (case-insensitive). The new site returns 404 for upper-case paths.
- The gallery og:image, twitter:image and JSON-LD image URLs (`/images/projects/...`) return 404 on the real domain until cutover. They are unchanged from the inventory.
- `_headers` caches `/images/*.mp4` for a day, but `/videos/hero-background.mp4` (9.4 MB) is served with `max-age=0, must-revalidate`. Not a Phase 7 change.
- Decision #14 ("`_redirects` added with no rules") is out of date; #23 and #25 added rules.

### Check 9: titles and descriptions, WordPress (buildtechsandiego.com) vs new site

WordPress has no meta description and no og tags on any of the 4 pages. Its canonicals are self-referencing and equal the new site's.

| Page | WordPress `<title>` | New `<title>` | New meta description |
|---|---|---|---|
| `/` | BuildTech Unlimited San Diego – Building Inspiring Spaces | same | Explore BuildTech Unlimited’s residential, multifamily, and commercial construction services in San Diego, view homeowner testimonials, and request a free quote. |
| `/about/` | ABOUT US – BuildTech Unlimited San Diego | About BuildTech Unlimited, Inc. – San Diego General Contractor | same text as `/` |
| `/gallery/` | GALLERY – BuildTech Unlimited San Diego | Project Gallery \| BuildTech Unlimited San Diego | Browse 44 photos of custom homes, ADUs, remodels, grading and engineering work by BuildTech Unlimited, a San Diego general contractor for 35+ years. |
| `/contact/` | CONTACT – BuildTech Unlimited San Diego | Get a Free Quote \| BuildTech Unlimited | Request a free quote from BuildTech Unlimited for custom homes, ADUs, remodels, and engineering across San Diego County. |

The 3 redirected WordPress pages have the titles "OUR SERVICES – …", "MEET OUR PRESIDENT – …" and "Company Overview – BuildTech Unlimited San Diego". The WordPress page sitemap lists exactly these 7 pages, so every indexed page has a 200 or a 301 on the new site.

## Loop 2 (dbd7477, local only; the tested tree matches this commit)

Loop 2 re-checked the fix for F1 (`ogDescription` prop in `src/components/SEO.astro`, used in `src/pages/contact.astro`) and decisions #19–#21. **Verdict: 0 FAIL, 10 PASS, 5 WARN** (W2, W3, W4, W7 and new W8; W5 narrowed). **Preview re-verification is pending the next push.** Re-test once the preview serves dbd7477 or later; at test time it served be95b25, where F1 is present.

- **Check 1, build:** `npm run build` exits 0 with 0 warnings and builds 5 pages. **PASS.**
- **Check 3, head tags:** raw HTML of all 4 pages + 404, served by `wrangler dev`, compared with `inventory.json` `rendered`.
  - `/contact` now has `og:description` = the site.json text, which matches `rendered` (#19).
  - The only remaining differences are the #4 ones: og:title on `/`, `/about` and `/contact`, plus the dropped duplicate description.
  - Gallery JSON-LD still deep-equals the inventory; the gallery canonical, og:* and twitter:* are unchanged.
  - Each page has 1 title and 1 description; the 404 has `noindex`; no "Figma" string in `dist/`.
  - **PASS. F1 is resolved.**
- **Check 9, copy parity:** visible text of the new raw HTML (JS off) and of the hydrated page is identical to the old rendered DOM on all 4 pages. Img alt/`aria-hidden` and landmarks are also unchanged. **PASS.**
- Anchors re-checked: all resolve, including the 404's `#mission` and `#contact`.
- **Side effect found:** the CSS hash changed (`Layout.VnQAIarV.css` → `Layout.D8G_4pDw.css`, +165 B) although no styles changed. See W8.

**WARN status after decisions #18–#21:**

| WARN | Status |
|---|---|
| W1 404 nav anchors | **PASS (documented, #21)**. The residual `/404` URL returning 200 (noindex) is info only. |
| W5 focus after a send error | **Narrowed, still WARN.** #18 now covers network/timeout errors. The code also focuses submit after server errors that carry no field errors (400/403/413/415/502; `ContactForm.astro:306`), and #18 does not mention those. |
| W6 font preloads | **PASS (documented, #20).** |
| W2, W3, W4, W7 | Unchanged (no decision covers them). |
| **W8 (new)** | Tailwind scans the whole repo, including `docs/` and `legacy/`, because `src/styles/global.css` has `@import "tailwindcss"` and no `@source` rules. The word "outline" in this untracked report emitted an unused `.outline` rule. Legacy classes can also leak into the shipped CSS. No visible effect today. Fix: `@source not "../../docs"; @source not "../../legacy";`. Area: plumbing/config. |

### Orchestrator follow-up after loop 2
- **W8 fixed:** added `@source not "../../legacy"` and `@source not "../../docs"` to `src/styles/global.css`. Rebuilt and diffed the class selectors: only the unused `.outline` was dropped, and no dropped class appears in any dist HTML or JS. The build passes.
- **W5 documented:** #18 now covers every error without field errors (network, timeout, 400/403/413/415/5xx). Status: PASS (documented).
- Preview re-check on the pushed head: results are in the PR description.

## Loop 1 (be95b25)

**Loop-1 verdict: 1 FAIL (minor, SEO head; resolved in loop 2, see above); everything else passed, with 7 WARNs.** Visual, copy, assets, behaviour and a11y match the legacy site very closely.

| # | Check | Local | Preview | Result |
|---|---|---|---|---|
| 1 | Build | exit 0, 0 warnings, 5 pages | (Workers Builds deployed it) | PASS |
| 2 | URLs, links, anchors | all as expected | identical | PASS (WARN W1) |
| 3 | Head tags (raw HTML vs `rendered`) | 1 unlisted difference | identical HTML | **FAIL** (F1). Loop 2: **PASS** locally; preview pending |
| 4 | Visual (pixelmatch 0.1, >2% fails) | max 0.79% | identical HTML | PASS (WARN W2) |
| 5 | Lighthouse mobile | SEO 100, a11y = baseline | perf ≥ baseline; SEO 66–69 (platform header) | PASS (WARN W3) |
| 6 | Assets / SEO asset paths | 0 broken out of 179 URLs | 0 broken | PASS |
| 7 | JS per page | 1.6–98 KB gzip vs 190 KB | same files | PASS |
| 8 | Behaviour + console | all flows work, 0 console errors | not exercised (same build) | PASS (WARN W4, W5) |
| 9 | Copy parity | 0 lines differ on 4 pages | identical HTML | PASS |
| 10 | Accessibility basics | alts, landmarks and axe fails = legacy | same audits as old | PASS |

Unlisted deviations (W6, W7) are listed at the end.

## Evidence summary

- **2 URLs:** `/`, `/about`, `/gallery/`, `/contact` return 200 on both. These return 307 to the canonical form (decision #6): `/about/`, `/contact/`, `/gallery`, `/index.html`, `/gallery/index.html`, `/about.html`, `/contact.html`. `/nonexistent` returns 404 with the 404 page. `/robots.txt` is 200 `text/plain` (allow all + sitemap). `/sitemap-index.xml` → `sitemap-0.xml` lists exactly `/`, `/about`, `/contact`, `/gallery/`. `/api/submit` returns GET 405 and invalid POST 422 JSON with field errors; `/api/foo` returns 404 JSON. All hrefs on all 5 pages point to canonical paths. Every `#id` target exists, except `#top`, which is browser-native.
- **3 Head:** one `<title>` and one description per page; `lang=en`; icon `/favicon.png`. The gallery JSON-LD deep-equals the inventory (44 `hasPart`); canonical, og:* and twitter:* on the gallery are unchanged. The 404 page has `noindex`. No "Figma" string anywhere in `dist/`. Differences covered by #4: og:title on all 3 pages, plus the dropped duplicate description on `/`, `/about` and `/contact`.
- **4 Visual (local vs baseline):** every page height matches the baseline exactly. Diffs: about, contact and gallery-cat-adu 0.00%; gallery 0.05% / 0.06%; home desktop 0.79% and home mobile 0.73%, all inside the testimonials band (W2). The motion-allowed pass found no element in `main` stuck at opacity 0 on any page, counters end at 35+/250+/300+, and videos play when visible.
- **5 Lighthouse (preview / old live today / baseline):**

| Page | Perf | A11y | BP | SEO | LCP ms | TBT ms | CLS | JS bytes (transfer) |
|---|---|---|---|---|---|---|---|---|
| `/` | 94 (reruns 99, 100) / 92 / 88 | 96 / 96 / 96 | 100 | 66 / 92 / 92 | 2955 (reruns 1611, 1530) / 2306 / 2266 | 111 / 246 / 363 | 0 | 12,493 / 198,168 / 198,150 |
| `/about` | 98 / 93 / 94 | 99 / 99 / 99 | 100 | 66 / 92 / 92 | 2413 / 2452 / 2222 | 1 / 206 / 212 | 0 | 2,638 / 198,179 / 198,221 |
| `/gallery/` | 100 / 93 / 96 | 100 / 100 / 100 | 100 | 69 / 92 / 92 | 1451 / 2525 / 2435 | 6 / 167 / 102 | 0 | 100,806 / 198,214 / 198,184 |
| `/contact` | 100 / 96 / 98 | 96 / 96 / 96 | 100 | 66 / 92 / 92 | 1404 / 1924 / 1873 | 0 / 171 / 87 | 0 | 0 (inline only) / 198,215 / 198,211 |

  On local (no preview header), SEO is 100 on all 4 pages: the `robots-txt` failure is fixed. Failing a11y audits and their node counts are identical to the old site: home `aria-allowed-role` 1 and `target-size` 3; about `aria-allowed-role` 6; contact `color-contrast` 1; gallery `label-content-name-mismatch` 12 (weight 0).
- **6 Assets:** 179 asset URLs from the 5 pages return 200 on local and preview: every img src/srcset entry, poster, video source, font, CSS and JS. No 4xx or failed requests, and no `naturalWidth=0` images, after full scroll at both widths. All 134 gallery files (photos + `-768x/-1024x/-1536x` variants, og:image `2025/10/124.webp`) and `/favicon.png` have the same paths as the old site, and their sha256 matches across old, preview and `dist`.
- **7 JS per page (external + inline, raw / gzip):** home 23.3 KB / 10.2 KB; about 3.6 / 2.0; contact 3.6 / 1.6 (inline only); gallery 313.6 / 98.5 (React island). The old site loads 603 KB / 190 KB on every page.
- **8 Behaviour (local; legacy run side by side, the same where noted):**
  - **Mobile menu (390 px):** the menu opens; Tab stays inside it; Esc closes it and focus returns to the trigger (`aria-expanded` toggles); a link click closes it and scrolls to `#contact`; an overlay click closes it. The open menu diffs 0.02% against legacy, and the slide-in only runs with motion allowed (#10).
  - **Home carousels:**
    - Testimonials: next, prev, loop wrap (prev ×2 from slide 1 → slide 4) and the dots all work, as in legacy.
    - Services: next, dot 4 and ArrowLeft all update the dots and `scrollLeft`.
  - **About sticky CTA:** hidden at the top, shown at 55%, hidden again at 40%. This is the same logic as legacy.
  - **Gallery:**
    - Filter: `?cat=` is pushed on chip click; back/forward work; the deep link `?cat=adu` shows 5 tiles; `?cat=bogus` shows 0 tiles and "No matching category".
    - Lightbox: arrow keys, wrap, the next button, and Esc with focus return to the tile all match legacy exactly.
    - Before/after slider: the range control responds to keys and clicks.
  - **Contact (mocked `page.route`, also mocked on legacy):** loading state "Sending…", disabled controls and `aria-busy` match. The 422 alert text, the email `aria-invalid` + described-by message and the kept values match. The 200 success panel matches. "Send another" gives an empty form. The network-error text matches. The request body is identical. The 422 state diffs 0.05% against legacy; the success state's 9% diff comes only from the fixed header in a page scrolled by the focus move (#18).
  - **Console:** no console errors on any page. The only exceptions are the expected 404 document on `/nonexistent` and the mocked 422/abort.
- **9 Copy:** the visible text (`innerText`) of the new raw HTML (JS off) and of the new hydrated page matches the old rendered DOM line for line on all 4 pages.
- **10 A11y:** every `<img>` has the same src, alt and `aria-hidden` as legacy, both in raw HTML and after hydration (home 8, about 4, gallery 46, contact 2). Videos keep `role="img"` + `aria-label` / `aria-hidden` as in legacy. Landmarks and the heading outline are identical; the only extras are the closed `<dialog>` and nodes inside `[hidden]`, which assistive tech does not see.

## FAIL

### F1: `/contact` og:description changed without a decision entry. Area: contact (SEO head). **RESOLVED in loop 2** (local): it now equals the legacy site.json text, documented as #19. Re-verify on the preview after the next push.
Raw `og:description` on `/contact` is now the contact description ("Request a free quote from BuildTech Unlimited for custom homes, ADUs, remodels, and engineering across San Diego County."). `inventory.json` `rendered` has the site.json text ("Explore BuildTech Unlimited’s residential, multifamily, …"). Decision #4 covers og:title and the `description` meta only. This is probably the intended fix (og and description now agree), but per the spec any difference not in decisions.md is a FAIL. Fix: add it to decision #4, or revert the og:description (`src/pages/contact.astro` → `SEO.astro`).

## WARN

- **W1, `/404` returns 200 (layout/plumbing).** `/404` serves the 404 page with status 200 (`/404.html` → 307 → `/404`). It is `noindex`, so the impact is low. On the 404 page, nav uses the `/about` href set: "WHY US" → `#mission` points at the "Page not found" section, and "CONTACT" → `#contact` points at its button row (`src/pages/404.astro:16,27`). The anchors resolve, but the labels mislead; `/#president` and `/contact` would be clearer. `/sitemap.xml` now returns 404; robots.txt points to `/sitemap-index.xml`.
- **W2, testimonials first slide not shifted (home).** In the full-page baseline, the legacy embla loop renders slide 1 shifted left, with a partial card visible. The new build renders it aligned. Shooting the old live site with the same script reproduces the shift, so the difference is real but only appears after a viewport resize. With an unchanged viewport, both sites measure identical slide offsets. Diff 0.4–0.8%, under threshold; inventory §12 asked for it to be flagged.
- **W3, preview Lighthouse SEO 66–69 (plumbing/platform, not code).** The only failing audit is `is-crawlable`, caused by `x-robots-tag: noindex`. Cloudflare adds that header automatically to workers.dev Preview URLs (Cloudflare docs, Workers → Previews). It is not in `_headers`, the Worker or `wrangler.jsonc`, and the production host does not send it. Read literally, the >2-point rule fails on the preview. The production-equivalent local run scores 100. Re-check SEO on production after cut-over.
- **W4, mobile menu initial focus (layout/header).** On open, focus goes to the first nav link ("01 HOME"); Radix legacy focused "Close menu". The cause is the close button's position after the nav in `SiteHeader.astro` (lines ~89–118). Decision #10 does not mention this.
- **W5, contact form focus on network, timeout or generic errors (contact).** Focus moves to the submit button (`ContactForm.astro:306,311`); legacy left focus on `<body>`. Decision #18 lists only the field, success and "send another" cases.
- **W6, unlisted: font preloads (layout).** Every page adds `<link rel="preload" as="font">` for both woff2 files. Inventory §8 says legacy had none. This is harmless for performance but not in decisions.md.
- **W7, unlisted: hero video without `preload` or poster (home).** Under reduced motion the hero `<video>` has no `preload` attribute and no poster. Chrome holds an open media request for `hero-background.mp4` (0 bytes received), so `networkidle` never settles. Decision #17 says "poster-only"; the hero falls back to `hero-home.avif` behind it (same as legacy). Consider `preload="none"` (`src/pages/index.astro:33`).

Diff images: none saved, because no shot exceeded 2%.
