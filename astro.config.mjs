// @ts-check
import { fileURLToPath } from "node:url";
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";
import react from "@astrojs/react";

const SITE = "https://buildtechsandiego.com";

// Trailing-slash URL forms, matching the live WordPress site on buildtechsandiego.com
// (see docs/migration/decisions.md). The sitemap lists only these.
const SITEMAP_URLS = new Set([`${SITE}/`, `${SITE}/about/`, `${SITE}/gallery/`, `${SITE}/contact/`]);
const normalize = (/** @type {string} */ url) => `${SITE}${new URL(url).pathname.replace(/\/?$/, "/")}`;

export default defineConfig({
  site: SITE,
  output: "static",
  // Emits about/index.html, contact/index.html, gallery/index.html, so Cloudflare serves /about/, /contact/, /gallery/.
  build: { format: "directory" },
  trailingSlash: "ignore",
  integrations: [
    sitemap({
      filter: (page) => SITEMAP_URLS.has(normalize(page)),
      serialize: (item) => ({ ...item, url: normalize(item.url) }),
    }),
    // Only the gallery island (src/components/gallery/GalleryApp.tsx) uses React.
    react(),
  ],
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    },
  },
});
