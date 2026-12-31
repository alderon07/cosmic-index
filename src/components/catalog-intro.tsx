"use client";

import type { ReactNode } from "react";
import { BookOpen, ChevronDown } from "lucide-react";
import { CATALOG_EDUCATION } from "@/lib/catalog-education";
import { THEMES } from "@/lib/theme";

// Set the initial disclosure once. Resizing must preserve the reader's choice.
function initializeDisclosure(element: HTMLDetailsElement | null) {
  if (element) element.open = window.matchMedia("(min-width: 48rem)").matches;
}

export function CatalogIntro({ category, children }: {
  category: keyof typeof CATALOG_EDUCATION | "space-weather";
  children: ReactNode;
}) {
  const theme = THEMES[category];
  const guide = category === "space-weather" ? null : CATALOG_EDUCATION[category];
  return (
    <details ref={initializeDisclosure} className={`group mt-4 ${theme.learnBlockCardItem}`}>
      <summary className={`flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-sm py-3 font-display text-sm focus-visible:outline-primary [&::-webkit-details-marker]:hidden ${theme.learnBlockTrigger}`}>
        <BookOpen className="size-4 shrink-0" aria-hidden />
        {guide?.title ?? "How to read space weather events"}
        <ChevronDown className="ml-auto size-4 shrink-0 group-open:rotate-180" aria-hidden />
      </summary>
      <div className="max-w-3xl space-y-3 pb-4 text-sm leading-relaxed text-muted-foreground">
        {children}
        {guide && (
          <>
            <p>{guide.explanation}</p>
            <div className={`border-t pt-3 ${theme.learnBlockDivider}`}>
              <p className={`mb-1 text-xs font-medium uppercase tracking-wider ${theme.learnBlockSectionLabel}`}>Why it matters</p>
              <p>{guide.impact}</p>
            </div>
          </>
        )}
      </div>
    </details>
  );
}
