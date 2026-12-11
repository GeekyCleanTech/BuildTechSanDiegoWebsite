import { useEffect, useRef } from "react";
import { CATEGORIES, PHOTOS, categoryCount, type CategorySlug } from "@/data/gallery";
import { cn } from "@/lib/utils";

type Props = {
  active: CategorySlug | null;
  onSelect: (slug: CategorySlug | null) => void;
};

const chip =
  "gallery-focus shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition-colors";

export function FilterBar({ active, onSelect }: Props) {
  const rowRef = useRef<HTMLDivElement>(null);

  // Keep the active chip visible in the scrollable row (horizontal scroll only, never the page).
  useEffect(() => {
    const row = rowRef.current;
    const el = row?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!row || !el) return;
    row.scrollTo({ left: el.offsetLeft - (row.clientWidth - el.offsetWidth) / 2 });
  }, [active]);

  const items: { slug: CategorySlug | null; label: string; count: number }[] = [
    { slug: null, label: "All", count: PHOTOS.length },
    ...CATEGORIES.map((c) => ({ slug: c.slug, label: c.label, count: categoryCount(c.slug) })),
  ];

  return (
    <div className="sticky top-20 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="container-shell">
        <div
          ref={rowRef}
          role="group"
          aria-label="Filter photos by project type"
          className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-3 [mask-image:linear-gradient(to_right,transparent,#000_12px,#000_calc(100%-28px),transparent)] lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0 lg:[mask-image:none]"
        >
          {items.map(({ slug, label, count }) => {
            const pressed = slug === active;
            return (
              <button
                key={slug ?? "all"}
                type="button"
                aria-pressed={pressed}
                onClick={() => onSelect(slug)}
                className={cn(
                  chip,
                  pressed
                    ? "bg-navy text-white shadow-[inset_0_-3px_0_#ffc72c]"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200",
                )}
              >
                {label} ({count})
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
