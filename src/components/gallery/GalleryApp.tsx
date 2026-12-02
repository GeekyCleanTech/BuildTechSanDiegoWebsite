import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { FilterBar } from "./FilterBar";
import { GalleryGrid } from "./GalleryGrid";
import { Lightbox } from "./Lightbox";
import { Button } from "./button";
import { PHOTOS, categoryLabel, isCategorySlug, photosIn, type CategorySlug } from "@/data/gallery";

// The interactive region of legacy/src/pages/GalleryPage.tsx: FilterBar, the grid section and the
// Lightbox, driven by ?cat=. react-router's useSearchParams is replaced by location.search,
// history.pushState (one entry per filter change, no scroll reset) and popstate.

const readCat = () => new URLSearchParams(window.location.search).get("cat");

export default function GalleryApp() {
  // Server render and first client render use no filter (no hydration mismatch); the URL's ?cat is
  // applied in useLayoutEffect, before the browser paints.
  const [rawCat, setRawCat] = useState<string | null>(null);
  // The initial URL sync must not FLIP-animate the grid (legacy rendered deep links already filtered).
  const initialSync = useRef(true);

  useLayoutEffect(() => {
    setRawCat(readCat());
    const onPopState = () => setRawCat(readCat());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);
  useEffect(() => {
    initialSync.current = false;
  }, []);

  const active: CategorySlug | null = isCategorySlug(rawCat) ? rawCat : null;
  // ?cat=all is the same as no filter; any other unknown value shows the empty state.
  const unknownCat = rawCat !== null && rawCat !== "all" && active === null;

  const visible = useMemo(() => (unknownCat ? [] : photosIn(active)), [active, unknownCat]);
  const visibleIds = useMemo(() => new Set(visible.map((p) => p.id)), [visible]);

  const [openId, setOpenId] = useState<string | null>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  // Pushes a history entry, so the back button steps through filters.
  const selectCategory = (slug: CategorySlug | null) => {
    const url = `${window.location.pathname}${slug ? `?cat=${encodeURIComponent(slug)}` : ""}`;
    window.history.pushState(null, "", url);
    setRawCat(slug);
  };

  const heading = unknownCat
    ? "No matching category"
    : active
      ? categoryLabel(active)
      : "All projects";

  return (
    <>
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
          animate={!initialSync.current}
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
