import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { photoSrcSet, photoUrl, type Photo } from "@/data/gallery";
import { cn } from "@/lib/utils";

type Box = { x: number; y: number; w: number; h: number };

type Props = {
  photos: readonly Photo[];
  visibleIds: ReadonlySet<string>;
  /** Changes whenever the filter changes; triggers the FLIP reflow. */
  filterKey: string;
  /** False skips the FLIP animation for this layout change (still re-measures). Astro port addition. */
  animate?: boolean;
  onOpen: (id: string, trigger: HTMLElement) => void;
};

// Approximate rendered width per row height, used for the `sizes` hint only.
const ROW_HINT = 280;

function measure(list: HTMLElement) {
  const boxes = new Map<string, Box>();
  list.querySelectorAll<HTMLElement>("li[data-id]:not([hidden])").forEach((li) => {
    boxes.set(li.dataset.id!, {
      x: li.offsetLeft,
      y: li.offsetTop,
      w: li.offsetWidth,
      h: li.offsetHeight,
    });
  });
  return boxes;
}

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function GalleryGrid({ photos, visibleIds, filterKey, animate = true, onOpen }: Props) {
  const listRef = useRef<HTMLUListElement>(null);
  // Positions (relative to the list, so scrolling doesn't matter) from the previous layout.
  const lastBoxes = useRef(new Map<string, Box>());

  // FLIP: compare the previous layout with the new one and animate each tile from old to new.
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const next = measure(list);
    const previous = lastBoxes.current;
    if (animate && previous.size > 0 && !prefersReducedMotion()) {
      next.forEach((to, id) => {
        const el = list.querySelector<HTMLElement>(`li[data-id="${id}"]`);
        if (!el) return;
        el.getAnimations().forEach((a) => a.cancel());
        const from = previous.get(id);
        if (from) {
          const dx = from.x - to.x;
          const dy = from.y - to.y;
          const scale = from.w / to.w;
          if (dx || dy || scale !== 1) {
            el.animate(
              [{ transform: `translate(${dx}px, ${dy}px) scale(${scale})` }, { transform: "none" }],
              { duration: 380, easing: "cubic-bezier(.2,.7,.2,1)" },
            );
          }
        } else {
          el.animate(
            [
              { opacity: 0, transform: "translateY(10px)" },
              { opacity: 1, transform: "none" },
            ],
            { duration: 300, easing: "ease-out" },
          );
        }
      });
    }
    lastBoxes.current = next;
  }, [filterKey]);

  // Keep the stored layout fresh when the viewport (and so the row breaks) changes.
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const observer = new ResizeObserver(() => {
      lastBoxes.current = measure(list);
    });
    observer.observe(list);
    return () => observer.disconnect();
  }, []);

  return (
    <ul ref={listRef} className="gallery-grid" aria-label="Project photos">
      {photos.map((photo) => (
        <GalleryTile
          key={photo.id}
          photo={photo}
          hidden={!visibleIds.has(photo.id)}
          onOpen={onOpen}
        />
      ))}
    </ul>
  );
}

function GalleryTile({
  photo,
  hidden,
  onOpen,
}: {
  photo: Photo;
  hidden: boolean;
  onOpen: Props["onOpen"];
}) {
  const [failed, setFailed] = useState(false);
  const ratio = photo.w / photo.h;
  const hasPair = Boolean(photo.pair);
  const label = hasPair ? `${photo.alt}. Before and after comparison available.` : photo.alt;

  return (
    <li
      data-id={photo.id}
      hidden={hidden}
      className="gallery-item"
      style={{
        flexGrow: Math.round(ratio * 100),
        flexBasis: `calc(var(--row-h) * ${ratio.toFixed(4)})`,
      }}
    >
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={`View larger: ${label}`}
        onClick={(e) => onOpen(photo.id, e.currentTarget)}
        className="gallery-focus group relative block w-full rounded-xl text-left"
      >
        {/* Fixed aspect ratio = no layout shift; the grey box is the skeleton until the photo paints. */}
        <span
          className="block overflow-hidden rounded-xl bg-slate-200 transition-shadow duration-200 group-hover:shadow-[0_12px_32px_rgba(15,42,68,.22)]"
          style={{ aspectRatio: `${photo.w} / ${photo.h}` }}
        >
          {failed ? (
            <span className="grid h-full place-items-center px-3 text-center text-sm text-slate-600">
              Photo unavailable
            </span>
          ) : (
            <img
              src={photoUrl(photo.src)}
              srcSet={photoSrcSet(photo)}
              sizes={`(max-width: 639px) 100vw, ${Math.round(ratio * ROW_HINT)}px`}
              width={photo.w}
              height={photo.h}
              alt={photo.alt}
              loading="lazy"
              decoding="async"
              draggable={false}
              onError={() => setFailed(true)}
              className="block h-full w-full object-contain"
            />
          )}
        </span>
        {hasPair && <BeforeAfterBadge kind={photo.kind} />}
      </button>
    </li>
  );
}

function BeforeAfterBadge({ kind }: { kind: Photo["kind"] }) {
  const seg = "px-2.5 py-1";
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute top-3 left-3 flex overflow-hidden rounded-full bg-white text-[11px] leading-none font-semibold text-slate-700 shadow-sm"
    >
      <span className={cn(seg, kind === "before" && "bg-navy text-white")}>Before</span>
      <span className={cn(seg, kind === "after" && "bg-navy text-white")}>After</span>
    </span>
  );
}
