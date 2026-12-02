// Shared client helpers for the Phase 4 vanilla islands (bundled by Astro, deduped per page).

export const reducedMotionQuery = () => window.matchMedia("(prefers-reduced-motion: reduce)");
export const prefersReducedMotion = () => reducedMotionQuery().matches;

/** Calls `cb` once, the first time at least `amount` (0-1) of `el` is in the viewport (motion's `once` + `amount`). */
export function onceInView(el: Element, amount: number, cb: () => void) {
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        observer.disconnect();
        cb();
      }
    },
    { threshold: amount },
  );
  observer.observe(el);
}

/** Fade + rise entrance (WAAPI, nothing left inline afterwards). Clears the CSS start state via data-anim. */
export function entrance(
  el: HTMLElement,
  opts: { amount: number; duration: number; delay: number; easing: string },
) {
  el.dataset.anim = "pending";
  if (!document.documentElement.classList.contains("motion-ok")) {
    el.dataset.anim = "in";
    return;
  }
  onceInView(el, opts.amount, () => {
    el.animate(
      [
        { opacity: 0, transform: "translateY(24px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: opts.duration, delay: opts.delay, easing: opts.easing, fill: "backwards" },
    );
    el.dataset.anim = "in";
  });
}

/** rAF count-up from 0 to `value` over 1200ms with easeOutCubic, rounding each frame (legacy Counter/StatTile). */
export function countUp(value: number, render: (n: number) => void) {
  const start = performance.now();
  const tick = (now: number) => {
    const progress = Math.min((now - start) / 1200, 1);
    render(Math.round(value * (1 - Math.pow(1 - progress, 3))));
    if (progress < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/**
 * Silent looping clip (legacy LoopVideo.tsx / About ServiceCard). The static HTML is the reduced-motion
 * variant (poster only, preload="none"). When motion is allowed: autoplay, loop, preload="metadata", and
 * play only while >= 25% visible. Re-applied if the OS preference changes (legacy remounted via `key`).
 */
export function loopVideo(el: HTMLVideoElement) {
  const query = reducedMotionQuery();
  let observer: IntersectionObserver | undefined;
  const apply = (changed: boolean) => {
    observer?.disconnect();
    observer = undefined;
    el.muted = true;
    if (query.matches) {
      el.autoplay = false;
      el.loop = false;
      el.preload = "none";
      el.pause();
      // A remount in legacy showed the poster again.
      if (changed) el.load();
      return;
    }
    el.autoplay = true;
    el.loop = true;
    el.preload = "metadata";
    observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) el.play().catch(() => {});
        else el.pause();
      },
      { threshold: 0.25 },
    );
    observer.observe(el);
  };
  apply(false);
  query.addEventListener("change", () => apply(true));
}
