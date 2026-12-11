// SEO constants + JSON-LD for /gallery/. Imported by the page at runtime and by
// vite-plugins/galleryPrerender.ts at build time, so both emit identical tags.
import { CATEGORIES, PHOTOS, photoUrl } from "./gallery";

export const SITE_URL = "https://buildtechsandiego.com";
export const GALLERY_PATH = "/gallery/";

// Photos are self-hosted with root-relative URLs; crawlers and social cards need absolute ones.
const absoluteUrl = (path: string) => `${SITE_URL}${photoUrl(path)}`;

export const GALLERY_SEO = {
  title: "Project Gallery | BuildTech Unlimited San Diego",
  description: `Browse ${PHOTOS.length} photos of custom homes, ADUs, remodels, grading and engineering work by BuildTech Unlimited, a San Diego general contractor for 35+ years.`,
  canonical: `${SITE_URL}${GALLERY_PATH}`,
  // First Custom Home photo, per the brief. 600px wide webp: fine for most previews,
  // but a 1200x630 jpg would render larger on Facebook/LinkedIn.
  ogImage: absoluteUrl(PHOTOS[0].src),
} as const;

export const GALLERY_JSON_LD_ID = "gallery-jsonld";

export function galleryJsonLd() {
  const label = (slug: string) => CATEGORIES.find((c) => c.slug === slug)?.label;
  return {
    "@context": "https://schema.org",
    "@type": "ImageGallery",
    "@id": `${GALLERY_SEO.canonical}#gallery`,
    name: "Project Gallery | BuildTech Unlimited San Diego",
    description: GALLERY_SEO.description,
    url: GALLERY_SEO.canonical,
    inLanguage: "en-US",
    publisher: {
      "@type": "Organization",
      name: "BuildTech Unlimited, Inc.",
      url: SITE_URL,
      telephone: "+1-619-679-7051",
    },
    primaryImageOfPage: { "@type": "ImageObject", contentUrl: GALLERY_SEO.ogImage },
    hasPart: PHOTOS.map((p) => ({
      "@type": "ImageObject",
      contentUrl: absoluteUrl(p.src),
      name: p.alt,
      description: p.alt,
      width: p.w,
      height: p.h,
      genre: label(p.category),
    })),
  };
}
