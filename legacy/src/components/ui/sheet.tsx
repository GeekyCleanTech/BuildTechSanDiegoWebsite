import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
export const Sheet = Dialog.Root;
export const SheetTrigger = Dialog.Trigger;
export const SheetClose = Dialog.Close;
export function SheetContent({
  className,
  children,
  ...props
}: ComponentProps<typeof Dialog.Content>) {
  return (
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-[70] bg-navy/70 backdrop-blur-sm" />
      <Dialog.Content
        className={cn(
          "fixed inset-y-0 right-0 z-[80] w-[min(88vw,420px)] border-l border-white/10 bg-navy p-7 shadow-2xl outline-none",
          className,
        )}
        {...props}
      >
        <Dialog.Title className="sr-only">Navigation menu</Dialog.Title>
        {children}
        <Dialog.Close className="focus-ring absolute top-6 right-6 grid size-11 place-items-center rounded-xl text-white transition-colors hover:bg-white/10 hover:text-gold">
          <X />
          <span className="sr-only">Close menu</span>
        </Dialog.Close>
      </Dialog.Content>
    </Dialog.Portal>
  );
}
