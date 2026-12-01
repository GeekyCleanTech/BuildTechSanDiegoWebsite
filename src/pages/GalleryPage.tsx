import { useMemo, useRef, useState } from "react";
import { Mail, Phone } from "lucide-react";
import { useSearchParams } from "react-router";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { FilterBar } from "@/components/gallery/FilterBar";
import { GalleryGrid } from "@/components/gallery/GalleryGrid";
import { Lightbox } from "@/components/gallery/Lightbox";
import { useGallerySeo } from "@/components/gallery/useGallerySeo";
import { Button } from "@/components/ui/button";
import { PHOTOS, categoryLabel, isCategorySlug, photosIn, type CategorySlug } from "@/data/gallery";
import { phoneDisplay, phoneHref, quoteMailto } from "@/lib/site";

export default function GalleryPage() {
  useGallerySeo();
  const [params, setParams] = useSearchParams();
  const rawCat = params.get("cat");
  const active: CategorySlug | null = isCategorySlug(rawCat) ? rawCat : null;
  // ?cat=all is the same as no filter; any other unknown value shows the empty state.
  const unknownCat = rawCat !== null && rawCat !== "all" && active === null;

  const visible = useMemo(() => (unknownCat ? [] : photosIn(active)), [active, unknownCat]);
  const visibleIds = useMemo(() => new Set(visible.map((p) => p.id)), [visible]);

  const [openId, setOpenId] = useState<string | null>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  // Pushes a history entry, so the back button steps through filters.
  const selectCategory = (slug: CategorySlug | null) =>
    setParams(slug ? { cat: slug } : {}, { preventScrollReset: true });

  const heading = unknownCat
    ? "No matching category"
    : active
      ? categoryLabel(active)
      : "All projects";

  return (
    <>
      <SiteHeader />
      <main>
        <section className="bg-white pt-32 pb-10 md:pt-40 md:pb-14" aria-labelledby="gallery-title">
          <div className="container-shell">
            <div className="mb-8 h-1 w-14 bg-gold" />
            <h1 id="gallery-title" className="section-title text-navy">
              Our Work
            </h1>
            <p className="mt-6 max-w-[34rem] text-lg text-slate-600">
              Thirty-five years of custom homes, ADUs, remodels, and engineering across San Diego
              County.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
              <Button asChild size="lg">
                <a href={quoteMailto}>
                  <Mail aria-hidden="true" />
                  GET A FREE QUOTE
                </a>
              </Button>
              <a
                href={phoneHref}
                className="gallery-focus inline-flex items-center gap-2 rounded font-heading text-lg font-bold text-navy hover:text-steel"
              >
                <Phone className="size-5" aria-hidden="true" />
                {phoneDisplay}
              </a>
            </div>
          </div>
        </section>

        <FilterBar active={active} onSelect={selectCategory} />

        <section className="container-shell py-10 md:py-14" aria-labelledby="gallery-heading">
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <h2 id="gallery-heading" className="font-heading text-2xl font-bold text-navy">
              {heading}
            </h2>
            <p className="text-sm text-slate-600">
              {visible.length} of {PHOTOS.length} photos
            </p>
          </div>
          {/* Announces filter changes to screen readers. */}
          <p role="status" className="sr-only">
            Showing {visible.length} of {PHOTOS.length} photos: {heading}
          </p>

          {/* Every photo stays in the DOM (hidden when filtered out) so crawlers can read them all. */}
          <GalleryGrid
            photos={PHOTOS}
            visibleIds={visibleIds}
            filterKey={active ?? (unknownCat ? `x:${rawCat}` : "all")}
            onOpen={(id, trigger) => {
              returnFocusRef.current = trigger;
              setOpenId(id);
            }}
          />

          {visible.length === 0 && (
            <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-slate-50 px-6 py-12 text-center">
              <p className="font-heading text-xl font-bold text-navy">No photos in this category</p>
              <p className="mt-2 text-slate-600">
                We couldn&apos;t find a project type called &ldquo;{rawCat}&rdquo;. Pick one of the
                filters above, or view every photo.
              </p>
              <Button className="mt-6" onClick={() => selectCategory(null)}>
                SHOW ALL PHOTOS
              </Button>
            </div>
          )}
        </section>

        <section id="contact" className="bg-navy py-20 text-white md:py-24">
          <div className="container-shell flex flex-col items-start gap-8 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl">
              <h2 className="font-heading text-[clamp(1.9rem,4vw,2.75rem)] leading-[1.1] font-bold tracking-[-.02em]">
                Have a project in mind?
              </h2>
              <p className="mt-4 text-lg text-white/80">
                Tell us what you&apos;re planning and ask for a free quote.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
              <Button asChild size="lg">
                <a href={quoteMailto}>
                  <Mail aria-hidden="true" />
                  GET A FREE QUOTE
                </a>
              </Button>
              <a
                href={phoneHref}
                className="focus-ring inline-flex items-center gap-2 rounded font-heading text-xl font-bold text-white hover:text-gold"
              >
                <Phone className="size-5" aria-hidden="true" />
                {phoneDisplay}
              </a>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />

      <Lightbox
        photos={visible}
        openId={openId}
        onNavigate={setOpenId}
        onClose={() => setOpenId(null)}
        returnFocusRef={returnFocusRef}
      />
    </>
  );
}
