import fs from "node:fs";
import path from "node:path";
import type { Plugin } from "vite";
import {
  GALLERY_JSON_LD_ID,
  GALLERY_PATH,
  GALLERY_SEO,
  galleryJsonLd,
} from "../src/data/gallerySeo";

const esc = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/**
 * After the build, writes dist/gallery/index.html: a copy of the app shell whose <head> already has the
 * gallery's title, description, canonical, Open Graph tags and ImageGallery JSON-LD. Social scrapers and
 * crawlers that don't run JavaScript read these; the React page then takes over as usual.
 * Cloudflare Workers serves it for /gallery/ before falling back to the SPA index.html.
 */
export function galleryPrerender(): Plugin {
  let outDir = "dist";
  return {
    name: "gallery-prerender",
    apply: "build",
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const shell = path.join(outDir, "index.html");
      if (!fs.existsSync(shell)) return;
      const { title, description, canonical, ogImage } = GALLERY_SEO;
      const meta = (attr: "name" | "property", key: string, content: string) =>
        `<meta ${attr}="${key}" content="${esc(content)}" />`;

      let html = fs.readFileSync(shell, "utf8");
      html = html
        .replace(/<title>[\s\S]*?<\/title>\s*/i, "")
        .replace(
          /<meta\s+(?:name|property)="(?:description|og:[^"]*|twitter:[^"]*)"[^>]*>\s*/gi,
          "",
        )
        .replace(/<link\s+rel="canonical"[^>]*>\s*/gi, "");

      const head = [
        `<title>${esc(title)}</title>`,
        meta("name", "description", description),
        `<link rel="canonical" href="${esc(canonical)}" />`,
        meta("property", "og:type", "website"),
        meta("property", "og:title", title),
        meta("property", "og:description", description),
        meta("property", "og:url", canonical),
        meta("property", "og:image", ogImage),
        meta("name", "twitter:card", "summary_large_image"),
        meta("name", "twitter:image", ogImage),
        `<script type="application/ld+json" id="${GALLERY_JSON_LD_ID}">${JSON.stringify(galleryJsonLd()).replace(/</g, "\\u003c")}</script>`,
      ].join("\n    ");
      html = html.replace("</head>", `    ${head}\n  </head>`);

      const target = path.join(outDir, GALLERY_PATH.replace(/^\/|\/$/g, ""), "index.html");
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, html);
    },
  };
}
