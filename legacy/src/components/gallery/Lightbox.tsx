import * as Dialog from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, Columns2, X } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type RefObject,
} from "react";
import { categoryLabel, photoById, photoUrl, type Photo } from "@/data/gallery";
import { cn } from "@/lib/utils";

type Props = {
  /** Photos in the active filter, in display order. Navigation never leaves this list. */
  photos: readonly Photo[];
  openId: string | null;
  onNavigate: (id: string) => void;
  onClose: () => void;
  /** The tile that opened the lightbox; focus returns to it on close. */
  returnFocusRef: RefObject<HTMLElement | null>;
};

// Space reserved above/below the photo (header + padding) when fitting it to the viewport height.
const CHROME = "11rem";
const frameWidth = (ratio: number) => `min(100%, calc((100dvh - ${CHROME}) * ${ratio.toFixed(4)}))`;

const iconButton =
  "focus-ring grid size-11 shrink-0 place-items-center rounded-xl text-white transition-colors hover:bg-white/15 disabled:opacity-40";

export function Lightbox({ photos, openId, onNavigate, onClose, returnFocusRef }: Props) {
  const index = openId ? photos.findIndex((p) => p.id === openId) : -1;
  const open = index >= 0;
  const current = open ? photos[index] : null;

  // Keep the last photo mounted while the close animation plays.
  const lastShown = useRef<Photo | null>(null);
  if (current) lastShown.current = current;
  const photo = current ?? lastShown.current;

  // Compare mode is stored per photo id, so moving to another photo switches it off.
  const [compareFor, setCompareFor] = useState<string | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const preloaded = useRef<HTMLImageElement[]>([]);

  const partner = photo?.pair ? photoById(photo.pair) : undefined;
  const comparing = Boolean(photo && partner && compareFor === photo.id);
  const total = photos.length;

  // Preload the previous and next photos (within the filter) and the before/after partner.
  useEffect(() => {
    if (!current) return;
    const wanted = [photos[(index + 1) % total], photos[(index - 1 + total) % total]];
    if (current.pair) wanted.push(photoById(current.pair)!);
    preloaded.current = wanted.filter(Boolean).map((p) => {
      const img = new Image();
      img.decoding = "async";
      img.src = photoUrl(p.src);
      return img;
    });
  }, [current, index, photos, total]);

  const go = (delta: number) => {
    if (total < 2) return;
    onNavigate(photos[(index + delta + total) % total].id);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    // Arrow keys belong to the comparison slider while it has focus.
    if ((e.target as HTMLElement).closest("input[type=range]")) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      go(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(-1);
    }
  };

  const onPointerDown = (e: PointerEvent) => {
    if (e.pointerType === "mouse" || comparing) return;
    swipeStart.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: PointerEvent) => {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);
  };

  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Content
          data-lightbox
          onKeyDown={onKeyDown}
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            closeRef.current?.focus();
          }}
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            returnFocusRef.current?.focus();
          }}
          className="lb fixed inset-0 z-[100] flex flex-col bg-[#071626] text-white outline-none"
        >
          {photo && (
            <>
              <Dialog.Title className="sr-only">Project photo viewer</Dialog.Title>
              <Dialog.Description className="sr-only" aria-live="polite">
                {`Photo ${index + 1} of ${total}, ${categoryLabel(photo.category)}: ${photo.alt}`}
              </Dialog.Description>

              <header className="flex items-center gap-3 px-4 py-3 sm:px-6">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-heading text-sm font-bold sm:text-base">
                    {categoryLabel(photo.category)}
                  </p>
                  <p className="text-sm text-white/75 tabular-nums">
                    {index + 1} / {total}
                  </p>
                </div>
                {partner && (
                  <button
                    type="button"
                    aria-pressed={comparing}
                    onClick={() => setCompareFor(comparing ? null : photo.id)}
                    aria-label="Compare before and after"
                    className={cn(
                      "focus-ring inline-flex h-11 items-center gap-2 rounded-xl border px-4 text-sm font-semibold transition-colors",
                      comparing
                        ? "border-gold bg-gold text-navy"
                        : "border-white/30 text-white hover:bg-white/15",
                    )}
                  >
                    <Columns2 className="size-4" aria-hidden="true" />
                    <span className="sm:hidden">Compare</span>
                    <span className="hidden sm:inline">Compare before / after</span>
                  </button>
                )}
                <Dialog.Close ref={closeRef} className={iconButton} aria-label="Close photo viewer">
                  <X aria-hidden="true" />
                </Dialog.Close>
              </header>

              <div
                className="relative flex min-h-0 flex-1 touch-pan-y items-center justify-center px-4 pb-6 sm:px-20"
                onPointerDown={onPointerDown}
                onPointerUp={onPointerUp}
                onPointerCancel={() => (swipeStart.current = null)}
                onClick={(e) => e.target === e.currentTarget && onClose()}
              >
                {comparing && partner ? (
                  <CompareSlider
                    key={photo.id}
                    before={photo.kind === "before" ? photo : partner}
                    after={photo.kind === "after" ? photo : partner}
                  />
                ) : (
                  <div
                    key={photo.id}
                    className="overflow-hidden rounded-xl bg-white/10"
                    style={{
                      aspectRatio: `${photo.w} / ${photo.h}`,
                      width: frameWidth(photo.w / photo.h),
                    }}
                  >
                    <img
                      src={photoUrl(photo.src)}
                      width={photo.w}
                      height={photo.h}
                      alt={photo.alt}
                      draggable={false}
                      className="block h-full w-full object-contain"
                    />
                  </div>
                )}

                {total > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => go(-1)}
                      aria-label="Previous photo"
                      className={cn(
                        iconButton,
                        "absolute bottom-4 left-4 bg-white/10 sm:top-1/2 sm:bottom-auto sm:left-6 sm:-translate-y-1/2 sm:bg-black/40",
                      )}
                    >
                      <ChevronLeft aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => go(1)}
                      aria-label="Next photo"
                      className={cn(
                        iconButton,
                        "absolute right-4 bottom-4 bg-white/10 sm:top-1/2 sm:right-6 sm:bottom-auto sm:-translate-y-1/2 sm:bg-black/40",
                      )}
                    >
                      <ChevronRight aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/**
 * Draggable before/after comparison. Pointer dragging works anywhere on the frame; a native
 * (visually hidden) range input provides keyboard and screen-reader control.
 */
function CompareSlider({ before, after }: { before: Photo; after: Photo }) {
  const [pos, setPos] = useState(50);
  const frameRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  // The two photos can differ in shape; the frame fits the taller one and the other is letterboxed (never cropped).
  const ratio = Math.min(before.w / before.h, after.w / after.h);

  const moveTo = (clientX: number) => {
    const rect = frameRef.current!.getBoundingClientRect();
    setPos(Math.round(Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100))));
  };

  return (
    <div
      ref={frameRef}
      className="relative touch-none overflow-hidden rounded-xl bg-white/10 select-none"
      style={{ aspectRatio: ratio, width: frameWidth(ratio), cursor: "ew-resize" }}
      onPointerDown={(e) => {
        dragging.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        moveTo(e.clientX);
      }}
      onPointerMove={(e) => dragging.current && moveTo(e.clientX)}
      onPointerUp={() => (dragging.current = false)}
      onPointerCancel={() => (dragging.current = false)}
    >
      <img
        src={photoUrl(after.src)}
        width={after.w}
        height={after.h}
        alt={after.alt}
        draggable={false}
        className="absolute inset-0 block size-full object-contain"
      />
      <img
        src={photoUrl(before.src)}
        width={before.w}
        height={before.h}
        alt={before.alt}
        draggable={false}
        className="absolute inset-0 block size-full object-contain"
        style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
      />

      <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-navy px-3 py-1 text-xs font-semibold text-white">
        Before
      </span>
      <span className="pointer-events-none absolute top-3 right-3 rounded-full bg-white px-3 py-1 text-xs font-semibold text-navy">
        After
      </span>

      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-label="Before and after comparison"
        aria-valuetext={`${pos}% of the before photo shown`}
        className="compare-input pointer-events-none absolute inset-0 size-full opacity-0"
      />
      <span
        aria-hidden="true"
        className="compare-handle pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_0_1px_rgba(0,0,0,.35)]"
        style={{ left: `${pos}%` }}
      >
        <span className="compare-knob absolute top-1/2 left-1/2 flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-navy text-white shadow-lg">
          <ChevronLeft className="-mr-1 size-4" />
          <ChevronRight className="-ml-1 size-4" />
        </span>
      </span>
    </div>
  );
}
