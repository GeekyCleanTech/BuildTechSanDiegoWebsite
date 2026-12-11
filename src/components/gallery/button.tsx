import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

// React twin of src/components/Button.astro (button form only) for use inside the gallery island.
// Keep the class strings in sync with Button.astro.
const variants = {
  default: "bg-gold text-navy hover:bg-[#ffda63] border-gold",
  outlineGold: "border-gold bg-transparent text-gold hover:bg-gold hover:text-navy",
  outlineLight: "border-white/25 bg-white/5 text-white hover:border-gold hover:text-gold",
  ghostLight: "border-transparent bg-transparent text-white hover:bg-white/10",
};
const sizes = {
  default: "h-12 px-6",
  sm: "h-10 px-4 text-[11px]",
  lg: "h-14 px-7 sm:px-8",
  icon: "size-11 p-0",
};

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
};

export function Button({ variant = "default", size = "default", className, ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        "focus-ring inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border font-heading text-xs font-bold tracking-[.08em] transition-all duration-200 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  );
}
