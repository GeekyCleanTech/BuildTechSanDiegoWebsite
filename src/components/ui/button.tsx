import { Slot } from "@radix-ui/react-slot";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  asChild?: boolean;
  variant?: "default" | "outlineGold" | "outlineLight" | "ghostLight";
  size?: "default" | "sm" | "lg" | "icon";
};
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
export function Button({
  asChild = false,
  variant = "default",
  size = "default",
  className,
  ...props
}: ButtonProps) {
  const Component = asChild ? Slot : "button";
  return (
    <Component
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
