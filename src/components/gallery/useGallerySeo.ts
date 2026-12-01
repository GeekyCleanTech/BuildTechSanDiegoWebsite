import { useEffect } from "react";
import { GALLERY_JSON_LD_ID, GALLERY_SEO, galleryJsonLd } from "@/data/gallerySeo";

type Undo = () => void;

function upsertMeta(attr: "name" | "property", key: string, content: string): Undo {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  const created = !el;
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.append(el);
  }
  const previous = el.getAttribute("content");
  el.setAttribute("content", content);
  return () => {
    if (created) el.remove();
    else if (previous !== null) el.setAttribute("content", previous);
  };
}

function upsertCanonical(href: string): Undo {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  const created = !el;
  if (!el) {
    el = document.createElement("link");
    el.rel = "canonical";
    document.head.append(el);
  }
  const previous = el.getAttribute("href");
  el.setAttribute("href", href);
  return () => {
    if (created) el.remove();
    else if (previous !== null) el.setAttribute("href", previous);
  };
}

function upsertJsonLd(): Undo {
  let el = document.getElementById(GALLERY_JSON_LD_ID) as HTMLScriptElement | null;
  const created = !el;
  if (!el) {
    el = document.createElement("script");
    el.id = GALLERY_JSON_LD_ID;
    el.type = "application/ld+json";
    document.head.append(el);
  }
  const previous = el.textContent;
  el.textContent = JSON.stringify(galleryJsonLd());
  return () => {
    if (created) el.remove();
    else el.textContent = previous;
  };
}

/** Sets the gallery's title, description, canonical, Open Graph tags and JSON-LD; restores them on leave. */
export function useGallerySeo() {
  useEffect(() => {
    const { title, description, canonical, ogImage } = GALLERY_SEO;
    const previousTitle = document.title;
    document.title = title;
    const undo = [
      upsertMeta("name", "description", description),
      upsertCanonical(canonical),
      upsertMeta("property", "og:type", "website"),
      upsertMeta("property", "og:title", title),
      upsertMeta("property", "og:description", description),
      upsertMeta("property", "og:url", canonical),
      upsertMeta("property", "og:image", ogImage),
      upsertMeta("name", "twitter:card", "summary_large_image"),
      upsertMeta("name", "twitter:image", ogImage),
      upsertJsonLd(),
    ];
    return () => {
      document.title = previousTitle;
      undo.forEach((fn) => fn());
    };
  }, []);
}
