"use client";

import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, MoreHorizontal } from "lucide-react";
import { PAGE_SIZE_OPTIONS } from "@/lib/constants";
import { ObjectTheme, THEMES } from "@/lib/theme";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  siblingsCount?: number;
  theme?: ObjectTheme;
}

type PaginationItem = number | "ellipsis-left" | "ellipsis-right";

function generatePagination(
  currentPage: number,
  totalPages: number,
  siblingsCount: number = 1
): PaginationItem[] {
  const pages: PaginationItem[] = [];

  // Always show first page
  pages.push(1);

  // Calculate range around current page
  const leftSibling = Math.max(2, currentPage - siblingsCount);
  const rightSibling = Math.min(totalPages - 1, currentPage + siblingsCount);

  // Add ellipsis after first page if needed
  if (leftSibling > 2) {
    pages.push("ellipsis-left");
  }

  // Add pages around current page
  for (let i = leftSibling; i <= rightSibling; i++) {
    if (i !== 1 && i !== totalPages) {
      pages.push(i);
    }
  }

  // Add ellipsis before last page if needed
  if (rightSibling < totalPages - 1) {
    pages.push("ellipsis-right");
  }

  // Always show last page if more than 1 page
  if (totalPages > 1) {
    pages.push(totalPages);
  }

  return pages;
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  siblingsCount = 1,
  theme = "exoplanets",
}: PaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  const pages = generatePagination(currentPage, totalPages, siblingsCount);
  const themeConfig = THEMES[theme];
  const activeStyles = `${themeConfig.selectedButton} ${themeConfig.glow}`;
  const navToneStyles =
    theme === "stars"
      ? "hover:border-uranium-green/45 hover:text-uranium-green"
      : theme === "small-bodies"
      ? "hover:border-secondary/45 hover:text-secondary"
      : "hover:border-primary/45 hover:text-primary";

  return (
    <div className="max-w-full overflow-x-auto">
      <div className="flex w-max min-w-full justify-center">
        <nav
          className="inline-flex min-w-max items-center gap-0 sm:gap-1 rounded-xl border border-border/60 bg-card/72 p-1 sm:p-1.5 shadow-[inset_0_1px_0_rgba(255,210,160,0.04)] backdrop-blur-sm"
          aria-label="Pagination"
        >
          <Button
            variant="ghost"
            size="icon"
            className="size-11 sm:hidden"
            aria-label="Go to first page"
            disabled={currentPage <= 1}
            onClick={() => onPageChange(1)}
          >
            <ChevronsLeft aria-hidden />
          </Button>
          {/* Previous Button */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage <= 1}
            className={`min-h-11 min-w-11 gap-1 border-border/60 bg-card/70 text-foreground sm:min-h-9 ${navToneStyles}`}
            aria-label="Go to previous page"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Prev</span>
          </Button>

          {/* Page Numbers */}
          <span
            aria-current="page"
            aria-label={`Page ${currentPage} of ${totalPages}`}
            className={`px-0.5 text-center font-mono text-xs tabular-nums sm:hidden ${themeConfig.text}`}
          >
            {String(currentPage).length + String(totalPages).length > 5 ? (
              <>
                {currentPage}
                <span className="block text-muted-foreground">{`of ${totalPages}`}</span>
              </>
            ) : `${currentPage} / ${totalPages}`}
          </span>
          <div className="hidden items-center gap-1 sm:flex">
            {pages.map((page) => {
              if (page === "ellipsis-left" || page === "ellipsis-right") {
                return (
                  <span
                    key={page}
                    className="px-2 py-1 text-muted-foreground"
                  >
                    <MoreHorizontal className="w-4 h-4" />
                  </span>
                );
              }

              const isActive = page === currentPage;

              // Use default variant for exoplanets, secondary for small-bodies, outline+override for stars
              const getVariant = () => {
                if (!isActive) return "outline";
                if (theme === "exoplanets") return "default";
                if (theme === "small-bodies") return "secondary";
                return "outline"; // stars uses outline with override classes
              };

              return (
                <Button
                  key={page}
                  variant={getVariant()}
                  size="sm"
                  onClick={() => onPageChange(page)}
                  className={`h-8 min-w-8 border-border/60 px-2 font-mono sm:h-9 sm:min-w-9 ${
                    isActive
                      ? activeStyles
                      : `bg-card/70 text-foreground/90 ${navToneStyles}`
                  }`}
                  aria-label={`Go to page ${page}`}
                  aria-current={isActive ? "page" : undefined}
                >
                  {page}
                </Button>
              );
            })}
          </div>

          {/* Next Button */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage >= totalPages}
            className={`min-h-11 min-w-11 gap-1 border-border/60 bg-card/70 text-foreground sm:min-h-9 ${navToneStyles}`}
            aria-label="Go to next page"
          >
            <span className="hidden sm:inline">Next</span>
            <ChevronRight className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="size-11 sm:hidden"
            aria-label="Go to last page"
            disabled={currentPage >= totalPages}
            onClick={() => onPageChange(totalPages)}
          >
            <ChevronsRight aria-hidden />
          </Button>
        </nav>
      </div>
    </div>
  );
}

// Items per page selector
interface PageSizeSelectorProps {
  value: number;
  onChange: (value: number) => void;
  options?: readonly number[];
}

export function PageSizeSelector({
  value,
  onChange,
  options = PAGE_SIZE_OPTIONS,
}: PageSizeSelectorProps) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <label htmlFor="page-size-selector" className="text-muted-foreground">Show</label>
      <select
        id="page-size-selector"
        value={value}
        onChange={(e) => onChange(parseInt(e.target.value))}
        className="rounded-md border border-border/60 bg-card/80 px-2 py-1 font-mono text-foreground shadow-[inset_0_1px_0_rgba(255,210,160,0.05)] transition-[border-color,box-shadow,background-color] hover:border-brass-light/25 hover:bg-panel-bronze/45 focus:outline-none focus:ring-1 focus:ring-brass-light/25 focus:border-brass-light/30"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      <span className="text-muted-foreground">per page</span>
    </div>
  );
}

// Pagination info component
interface PaginationInfoProps {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  className?: string;
  itemLabel?: string;
}

export function PaginationInfo({
  currentPage,
  pageSize,
  totalItems,
  className,
  itemLabel = "objects",
}: PaginationInfoProps) {
  const start = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const end = totalItems === 0 ? 0 : Math.min(currentPage * pageSize, totalItems);

  return (
    <p className={`text-sm text-muted-foreground ${className ?? ""}`}>
      Showing{" "}
      <span className="font-mono text-foreground">
        {start}-{end}
      </span>{" "}
      of <span className="font-mono text-foreground">{totalItems}</span> {itemLabel}
    </p>
  );
}
