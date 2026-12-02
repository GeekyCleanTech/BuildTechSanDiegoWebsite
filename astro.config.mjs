// @ts-check
import { fileURLToPath } from "node:url";
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";
import react from "@astrojs/react";

const SITE = "https://buildtechsandiego.com";

// Exact URL forms served today (see docs/migration/inventory.md §1). The sitemap lists only these.
const SITEMAP_URLS = new Set([`${SITE}/`, `${SITE}/about`, `${SITE}/gallery/`, `${SITE}/contact`]);
const normalize = (/** @type {string} */ url) => {
  const { pathname } = new URL(url);
  if (pathname === "/" || pathname.startsWith("/gallery")) return `${SITE}${pathname.replace(/\/?$/, "/")}`;
  return `${SITE}${pathname.replace(/\/$/, "")}`;
};

export default defineConfig({
  site: SITE,
  output: "static",
  // Emits about.html, contact.html, gallery/index.html, so Cloudflare serves /about, /contact, /gallery/ as today.
  build: { format: "preserve" },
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
