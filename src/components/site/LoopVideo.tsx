import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";

type Props = {
  webm: string;
  mp4: string;
  poster: string;
  label: string;
  className?: string;
};

// Silent, looping, autoplaying clip. Same behavior as the service cards on the About page:
// reduced-motion users get the poster only, and playback pauses while the clip is off screen.
export function LoopVideo({ webm, mp4, poster, label, className }: Props) {
  const reduceMotion = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || reduceMotion) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) el.play().catch(() => {});
        else el.pause();
      },
      { threshold: 0.25 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [reduceMotion]);

  return (
    // `key` remounts the element if the OS preference changes mid-session.
    <video
      key={reduceMotion ? "static" : "motion"}
      ref={(el) => {
        videoRef.current = el;
        // React doesn't reliably emit the `muted` attribute; autoplay needs it.
        if (el) el.muted = true;
      }}
      role="img"
      aria-label={label}
      autoPlay={!reduceMotion}
      muted
      loop={!reduceMotion}
      playsInline
      preload={reduceMotion ? "none" : "metadata"}
      poster={poster}
      className={className}
    >
      <source src={webm} type="video/webm" />
      <source src={mp4} type="video/mp4" />
    </video>
  );
}
