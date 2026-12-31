"use client";

import { catalogState } from "@/lib/catalog-state";
import { useState, useEffect, useCallback, useMemo, startTransition } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import dynamic from "next/dynamic";
import { useQuery } from "@tanstack/react-query";
import { saveListUrl } from "@/lib/list-url-store";
import { ObjectCard, ObjectCardSkeleton } from "@/components/object-card";
import { SearchBar } from "@/components/search-bar";
import { ExoplanetFilterPanel, ExoplanetFilters } from "@/components/filter-panel";
import { Pagination, PaginationInfo } from "@/components/pagination";
import { AnyCosmicObject, ExoplanetData } from "@/lib/types";
import { apiFetchPaginated, PaginatedResult } from "@/lib/api-client";
import { DEFAULT_PAGE_SIZE, PAGE_SIZE_OPTIONS } from "@/lib/constants";
import { THEMES } from "@/lib/theme";
import { ViewToggle, ViewMode } from "@/components/view-toggle";
import { Circle } from "lucide-react";
import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts";
import { SavedSearchControls } from "@/components/saved-search-controls";
import { ExportButton } from "@/components/export-button";
import { LearnBlock } from "@/components/space-weather/learn-block";
import { queryKeys } from "@/lib/query-keys";
import {
  applySearchParamUpdates,
  buildPathWithSearch,
  isNoopUrlUpdate,
} from "@/lib/url-normalize";
import { GuideLink } from "@/components/guide-link";
import { CATALOG_EDUCATION } from "@/lib/catalog-education";

const theme = THEMES.exoplanets;

const ObjectDetailModal = dynamic(
  () => import("@/components/object-detail-modal").then((m) => m.ObjectDetailModal),
  { ssr: false }
);

export interface ExoplanetsPageClientProps {
  initialData: PaginatedResult<ExoplanetData> | null;
  initialError: string | null;
  initialFetchKey: string;
}

function buildExoplanetFetchKey(input: {
  searchQuery: string;
  filters: ExoplanetFilters;
  page: number;
  limit: number;
}) {
  const params = new URLSearchParams();
  if (input.searchQuery) params.set("query", input.searchQuery);
  if (input.filters.discoveryMethod) params.set("discoveryMethod", input.filters.discoveryMethod);
  if (input.filters.year) params.set("year", input.filters.year.toString());
  if (input.filters.hasRadius) params.set("hasRadius", "true");
  if (input.filters.hasMass) params.set("hasMass", "true");
  if (input.filters.sizeCategory) params.set("sizeCategory", input.filters.sizeCategory);
  if (input.filters.habitable) params.set("habitable", "true");
  if (input.filters.facility) params.set("facility", input.filters.facility);
  if (input.filters.multiPlanet) params.set("multiPlanet", "true");
  if (input.filters.maxDistancePc) params.set("maxDistancePc", input.filters.maxDistancePc.toString());
  if (input.filters.sort) params.set("sort", input.filters.sort);
  if (input.filters.order) params.set("order", input.filters.order);
  params.set("page", input.page.toString());
  params.set("limit", input.limit.toString());
  return params.toString();
}

export function ExoplanetsPageClient({
  initialData,
  initialError,
  initialFetchKey,
}: ExoplanetsPageClientProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  // Derive all query state from URL (URL is source of truth)
  const page = (() => {
    const param = searchParams.get("page");
    const parsed = param ? parseInt(param, 10) : 1;
    return isNaN(parsed) || parsed < 1 ? 1 : parsed;
  })();

  const limit = (() => {
    const param = searchParams.get("limit");
    const parsed = param ? parseInt(param, 10) : DEFAULT_PAGE_SIZE;
    if (isNaN(parsed) || !PAGE_SIZE_OPTIONS.includes(parsed as typeof PAGE_SIZE_OPTIONS[number])) {
      return DEFAULT_PAGE_SIZE;
    }
    return parsed;
  })();

  // Derive search query from URL
  const searchQuery = searchParams.get("query") || "";

  // Derive filters from URL (memoized to avoid unnecessary re-renders)
  const discoveryMethod = searchParams.get("discoveryMethod") || undefined;
  const year = searchParams.get("year");
  const hasRadius = searchParams.get("hasRadius") === "true" || undefined;
  const hasMass = searchParams.get("hasMass") === "true" || undefined;
  const sizeCategory = (searchParams.get("sizeCategory") as ExoplanetFilters["sizeCategory"]) || undefined;
  const habitable = searchParams.get("habitable") === "true" || undefined;
  const facility = searchParams.get("facility") || undefined;
  const multiPlanet = searchParams.get("multiPlanet") === "true" || undefined;
  const maxDistancePcRaw = searchParams.get("maxDistancePc");
  const maxDistancePc = maxDistancePcRaw ? Number(maxDistancePcRaw) : undefined;
  const sort = (searchParams.get("sort") as ExoplanetFilters["sort"]) || undefined;
  const order = (searchParams.get("order") as ExoplanetFilters["order"]) || undefined;

  const filters: ExoplanetFilters = useMemo(() => ({
    discoveryMethod,
    year: year ? parseInt(year, 10) : undefined,
    hasRadius,
    hasMass,
    sizeCategory,
    habitable,
    facility,
    multiPlanet,
    maxDistancePc,
    sort,
    order,
  }), [discoveryMethod, year, hasRadius, hasMass, sizeCategory, habitable, facility, multiPlanet, maxDistancePc, sort, order]);

  // Derive view mode from URL (default: grid)
  const viewParam = searchParams.get("view");
  const view: ViewMode = viewParam === "list" ? "list" : "grid";

  // Save current URL to sessionStorage for breadcrumb navigation
  useEffect(() => {
    const query = searchParams.toString();
    saveListUrl("exoplanets", query ? `${pathname}?${query}` : pathname);
  }, [searchParams, pathname]);

  const [selectedObject, setSelectedObject] = useState<AnyCosmicObject | null>(null);
  const [filterAccordionValue, setFilterAccordionValue] = useState<string>("");

  // Update URL helper - preserves existing params
  const updateUrl = useCallback((updates: Record<string, string | null>) => {
    if (isNoopUrlUpdate(searchParams, updates)) return;
    const params = applySearchParamUpdates(searchParams, updates);
    const nextPath = buildPathWithSearch(pathname, params);
    startTransition(() => {
      router.replace(nextPath, { scroll: false });
    });
  }, [searchParams, pathname, router]);

  const currentFetchKey = useMemo(
    () => buildExoplanetFetchKey({ searchQuery, filters, page, limit }),
    [searchQuery, filters, page, limit]
  );

  const shouldUseInitialError = !initialData && !!initialError && currentFetchKey === initialFetchKey;

  const queryResult = useQuery({
    queryKey: queryKeys.exoplanets(currentFetchKey),
    queryFn: ({ signal }) =>
      apiFetchPaginated<ExoplanetData>(`/exoplanets?${currentFetchKey}`, {
        signal,
      }),
    enabled: (query) => !shouldUseInitialError || query.state.data !== undefined,
    initialData: currentFetchKey === initialFetchKey ? (initialData ?? undefined) : undefined,
    staleTime: 30_000,
  });

  const data = queryResult.data ?? null;
  const { isLoading, error } = catalogState(queryResult, shouldUseInitialError ? initialError : null);

  // Page change handler (called by Pagination component)
  const setPage = useCallback(
    (nextPageOrUpdater: number | ((currentPage: number) => number)) => {
      const resolvedPage =
        typeof nextPageOrUpdater === "function"
          ? nextPageOrUpdater(page)
          : nextPageOrUpdater;
      const safePage = Math.max(1, resolvedPage);
      updateUrl({
        page: safePage === 1 ? null : safePage.toString(), // Clean URL for page 1
      });
    },
    [page, updateUrl]
  );

  // Clamp page when data loads (handle out-of-range)
  useEffect(() => {
    if (data && data.total && data.total > 0) {
      const maxPage = Math.ceil(data.total / limit);
      if (page > maxPage) {
        setPage(maxPage);
      }
    }
  }, [data, limit, page, setPage]);

  // Update search query in URL (resets to page 1)
  const handleSearchChange = useCallback((query: string) => {
    updateUrl({
      query: query || null, // Remove from URL if empty
      page: null, // Reset to page 1
    });
  }, [updateUrl]);

  // Update filters in URL (resets to page 1, except for sort/order changes)
  const handleFiltersChange = useCallback((newFilters: ExoplanetFilters) => {
    const sortChanged = newFilters.sort !== filters.sort || newFilters.order !== filters.order;
    updateUrl({
      discoveryMethod: newFilters.discoveryMethod ?? null,
      year: newFilters.year?.toString() ?? null,
      hasRadius: newFilters.hasRadius ? "true" : null,
      hasMass: newFilters.hasMass ? "true" : null,
      sizeCategory: newFilters.sizeCategory ?? null,
      habitable: newFilters.habitable ? "true" : null,
      facility: newFilters.facility ?? null,
      multiPlanet: newFilters.multiPlanet ? "true" : null,
      maxDistancePc: newFilters.maxDistancePc?.toString() ?? null,
      sort: newFilters.sort ?? null,
      order: newFilters.order ?? null,
      // Only reset page if something other than sort/order changed
      page: sortChanged ? page.toString() : null,
    });
  }, [updateUrl, filters.sort, filters.order, page]);

  // Clear all filters from URL (resets to page 1, keeps sort)
  const handleFilterReset = useCallback(() => {
    updateUrl({
      discoveryMethod: null,
      year: null,
      hasRadius: null,
      hasMass: null,
      sizeCategory: null,
      habitable: null,
      facility: null,
      multiPlanet: null,
      maxDistancePc: null,
      page: null, // Reset to page 1
      // Keep sort unchanged
    });
  }, [updateUrl]);

  const handleApplySavedSearch = useCallback(
    (queryParams: Record<string, unknown>) => {
      const asString = (value: unknown): string | null =>
        typeof value === "string" && value ? value : null;
      const asBoolean = (value: unknown): string | null =>
        typeof value === "boolean" && value ? "true" : null;
      const asNumber = (value: unknown): string | null =>
        typeof value === "number" && Number.isFinite(value) ? value.toString() : null;

      updateUrl({
        query: asString(queryParams.query),
        discoveryMethod: asString(queryParams.discoveryMethod),
        year: asNumber(queryParams.year),
        hasRadius: asBoolean(queryParams.hasRadius),
        hasMass: asBoolean(queryParams.hasMass),
        sizeCategory: asString(queryParams.sizeCategory),
        habitable: asBoolean(queryParams.habitable),
        facility: asString(queryParams.facility),
        multiPlanet: asBoolean(queryParams.multiPlanet),
        maxDistancePc: asNumber(queryParams.maxDistancePc),
        sort: asString(queryParams.sort),
        order: asString(queryParams.order),
        page: null,
      });
    },
    [updateUrl]
  );

  // Handle view mode change
  const handleViewChange = useCallback((newView: ViewMode) => {
    updateUrl({
      view: newView === "grid" ? null : newView,
    });
  }, [updateUrl]);

  // Keyboard shortcut handlers
  const toggleFilters = useCallback(() => {
    setFilterAccordionValue((prev) => (prev === "filters" ? "" : "filters"));
  }, []);

  const toggleView = useCallback(() => {
    handleViewChange(view === "grid" ? "list" : "grid");
  }, [view, handleViewChange]);

  const nextPage = useCallback(() => {
    const totalPages = data?.total ? Math.ceil(data.total / limit) : 0;
    if (page < totalPages) {
      setPage((currentPage) => currentPage + 1);
    }
  }, [data, limit, page, setPage]);

  const previousPage = useCallback(() => {
    if (page > 1) {
      setPage((currentPage) => currentPage - 1);
    }
  }, [page, setPage]);

  const pageShortcuts = useMemo(
    () => [
      { key: "f", handler: toggleFilters, description: "Toggle filters" },
      { key: "v", handler: toggleView, description: "Toggle view" },
      { key: "j", handler: nextPage, description: "Next page" },
      { key: "k", handler: previousPage, description: "Previous page" },
    ],
    [toggleFilters, toggleView, nextPage, previousPage]
  );

  // Register page-level keyboard shortcuts
  useKeyboardShortcuts({
    shortcuts: pageShortcuts,
  });

  const totalPages = data?.total ? Math.ceil(data.total / limit) : 0;

  return (
    <div className="shell-container py-8">
      {/* Page Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
            <Circle className="w-5 h-5 text-primary" />
          </div>
        <h1 className="font-display text-3xl md:text-4xl text-foreground">
          Exoplanets
        </h1>
      </div>
      <p className="text-muted-foreground mb-2">
        Explore confirmed exoplanets from NASA&apos;s Exoplanet Archive
      </p>
      <p className="text-sm text-muted-foreground/80">
        An exoplanet, or extrasolar planet, is a planet that orbits a star outside our solar system.
        These distant worlds range from rocky planets similar to Earth to gas giants larger than Jupiter,
        and they may exist in habitable zones where conditions could potentially support life.
      </p>
      <p className="text-sm text-muted-foreground/70 mt-2">
        Data is sourced from NASA&apos;s Exoplanet Archive and may be revised as catalog records improve
        over time. Summaries and comparisons on Cosmic Index are generated from those published catalog fields.
      </p>
      <div className="mt-4">
        <LearnBlock
          title={CATALOG_EDUCATION.exoplanets.title}
          explanation={CATALOG_EDUCATION.exoplanets.explanation}
          impact={CATALOG_EDUCATION.exoplanets.impact}
          theme="exoplanets"
          defaultOpen
        />
        <GuideLink slug="comparing-exoplanets" />
      </div>
      </div>

      {/* Search and Filters */}
      <div className="space-y-4 mb-8">
        <SearchBar
          value={searchQuery}
          onChange={handleSearchChange}
          placeholder="Search exoplanets by name..."
          isLoading={isLoading}
        />
        <p className="text-xs text-muted-foreground/70 italic">
          Search by exoplanet name or host star. Use filters to narrow results by discovery method, year, or other criteria.
        </p>
        <SavedSearchControls
          category="exoplanets"
          currentParams={{
            query: searchQuery || undefined,
            ...filters,
          }}
          onApply={handleApplySavedSearch}
          theme={theme}
        />

        <ExoplanetFilterPanel
          filters={filters}
          onChange={handleFiltersChange}
          onReset={handleFilterReset}
          theme={theme}
          viewToggle={
            <ViewToggle
              view={view}
              onChange={handleViewChange}
              theme={theme}
            />
          }
          accordionValue={filterAccordionValue}
          onAccordionChange={setFilterAccordionValue}
        />
      </div>

      {/* Results Info and Top Pagination */}
      {data && !isLoading && (
        <div className="mb-6 flex flex-col items-center gap-4 md:flex-row md:items-center md:justify-between">
          <PaginationInfo
            currentPage={page}
            pageSize={limit}
            totalItems={data.total ?? 0}
            className="text-center md:text-left"
          />
          <div className="flex w-full flex-col items-center gap-2 md:w-auto md:flex-row md:flex-nowrap md:items-center md:justify-end">
            {totalPages > 1 && (
              <div className="order-1 w-full md:order-2 md:w-auto">
                <Pagination
                  currentPage={page}
                  totalPages={totalPages}
                  onPageChange={setPage}
                />
              </div>
            )}
            <div className="order-2 md:order-1">
              <ExportButton category="exoplanets" theme={theme} />
            </div>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="p-6 bg-destructive/10 border border-destructive/50 rounded-lg text-center">
          <p className="text-destructive">{error}</p>
          <button
            onClick={() => {
              void queryResult.refetch();
            }}
            className="mt-4 text-sm text-primary hover:underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Loading State - Grid */}
      {isLoading && view === "grid" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <ObjectCardSkeleton key={i} />
          ))}
        </div>
      )}

      {/* Loading State - List */}
      {isLoading && view === "list" && (
        <div className="min-w-0 overflow-hidden space-y-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <ObjectCardSkeleton key={i} variant="compact" />
          ))}
        </div>
      )}

      {/* Results Grid */}
      {!isLoading && data && data.objects.length > 0 && view === "grid" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.objects.map((exoplanet) => (
            <ObjectCard key={exoplanet.id} object={exoplanet} onModalOpen={setSelectedObject} />
          ))}
        </div>
      )}

      {/* Results List */}
      {!isLoading && data && data.objects.length > 0 && view === "list" && (
        <div className="min-w-0 overflow-hidden space-y-2">
          {data.objects.map((exoplanet) => (
            <ObjectCard key={exoplanet.id} object={exoplanet} onModalOpen={setSelectedObject} variant="compact" />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && data && data.objects.length === 0 && (
        <div className="p-12 text-center">
          <Circle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h2 className="font-display text-xl text-foreground mb-2">
            No exoplanets found
          </h2>
          <p className="text-muted-foreground">
            Try adjusting your search or filters
          </p>
        </div>
      )}

      {/* Pagination */}
      {!isLoading && data && totalPages > 1 && (
        <div className="mt-8 flex justify-center">
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </div>
      )}

      {/* Object Detail Modal */}
      <ObjectDetailModal
        object={selectedObject}
        open={selectedObject !== null}
        onOpenChange={(open) => !open && setSelectedObject(null)}
      />
    </div>
  );
}

// Loading skeleton for Suspense fallback
export function ExoplanetsLoadingSkeleton() {
  return (
    <div className="shell-container py-8">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
            <Circle className="w-5 h-5 text-primary" />
          </div>
          <h1 className="font-display text-3xl md:text-4xl text-foreground">
            Exoplanets
          </h1>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <ObjectCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
