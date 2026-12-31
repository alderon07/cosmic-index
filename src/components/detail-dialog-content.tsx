"use client";

import { useRef, type ReactNode } from "react";
import { DialogContent } from "@/components/ui/dialog";

export function restoreCardFocus(
  card: Pick<HTMLElement, "focus" | "isConnected"> | null,
  focusOnBody: boolean,
) {
  if (focusOnBody && card?.isConnected) card.focus({ preventScroll: true });
}

export function DetailDialogContent({ children }: { children: ReactNode }) {
  const opener = useRef<HTMLElement | null>(null);

  return (
    <DialogContent
      className="max-w-4xl md:max-w-5xl lg:max-w-6xl max-h-[90vh] overflow-y-auto overflow-x-hidden bg-background border-border"
      onOpenAutoFocus={(event) => {
        // Catalog cards open the dialog through state, without a Radix DialogTrigger.
        const active = document.activeElement;
        opener.current = active instanceof HTMLElement ? active : null;
        if (event.currentTarget instanceof HTMLElement) {
          event.preventDefault();
          event.currentTarget.focus({ preventScroll: true });
        }
      }}
      onCloseAutoFocus={(event) => {
        event.preventDefault();
        restoreCardFocus(opener.current, document.activeElement === document.body);
      }}
    >
      {children}
    </DialogContent>
  );
}
