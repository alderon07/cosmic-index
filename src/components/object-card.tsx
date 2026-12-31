"use client";

import { isCardActivation } from "@/lib/card-key";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AnyCosmicObject,
  ExoplanetData,
  StarData,
  SmallBodyData,
  isExoplanet,
  isSmallBody,
  isStar,
} from "@/lib/types";
import {
  Orbit,
  Sparkles,
  AlertTriangle,
  SquareArrowOutUpRight,
  ChevronRight,
  Star,
  Circle,
  Timer,
  Ruler,
  Calendar,
  Thermometer,
  Scale,
  Globe,
  Gauge,
  GitCompareArrows,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { TOOLTIP_CONTENT } from "@/components/info-tooltip";
import { useCompare } from "@/components/compare/use-compare";
import { SaveButton } from "@/components/save-button";
import { createCompareItem, MAX_COMPARE_ITEMS } from "@/lib/compare-facts";
import { cn } from "@/lib/utils";

// SessionStorage keys for storing list page URLs
const EXOPLANETS_LIST_URL_KEY = "exoplanetsListUrl";
const SMALL_BODIES_LIST_URL_KEY = "smallBodiesListUrl";
const STARS_LIST_URL_KEY = "starsListUrl";

export type ObjectCardVariant = "default" | "compact";

interface ObjectCardProps {
  object: AnyCosmicObject;
  onModalOpen?: (object: AnyCosmicObject) => void;
  variant?: ObjectCardVariant;
}

function getFactIcon(label: string) {
  const normalized = label.toLowerCase();
  if (normalized.includes("distance")) return Ruler;
  if (normalized.includes("period")) return Timer;
  if (normalized.includes("radius") || normalized.includes("diameter")) return Circle;
  if (normalized.includes("mass")) return Scale;
  if (normalized.includes("temperature")) return Thermometer;
  if (normalized.includes("year") || normalized.includes("date")) return Calendar;
  if (normalized.includes("orbit")) return Orbit;
  if (normalized.includes("star")) return Star;
  if (normalized.includes("planet")) return Globe;
  return Gauge;
}

export function ObjectCard({ object, onModalOpen, variant = "default" }: ObjectCardProps) {
  const href = isExoplanet(object)
    ? `/exoplanets/${object.id}`
    : isStar(object)
    ? `/stars/${object.id}`
    : `/small-bodies/${object.id}`;

  const typeLabel = isExoplanet(object)
    ? "Exoplanet"
    : isStar(object)
    ? "Star"
    : isSmallBody(object)
    ? object.bodyKind === "comet"
      ? "Comet"
      : "Asteroid"
    : "Unknown";

  // All type badges use outline variant with consistent styling
  const typeVariant = "outline" as const;

  const typeClassName = isExoplanet(object)
    ? "border-primary/50 text-primary bg-primary/10"
    : isStar(object)
    ? "border-uranium-green/50 text-uranium-green bg-uranium-green/10"
    : isSmallBody(object) && object.bodyKind === "comet"
    ? "border-radium-teal/50 text-radium-teal bg-radium-teal/10"
    : "border-secondary/50 text-secondary bg-secondary/10"; // asteroids

  // Name color based on object type
  const nameColorClass = isExoplanet(object)
    ? "text-primary"
    : isStar(object)
    ? "text-uranium-green"
    : isSmallBody(object) && object.bodyKind === "comet"
    ? "text-radium-teal"
    : "text-secondary";

  // Hover border and glow based on object type
  const hoverStyles = isExoplanet(object)
    ? "hover:border-primary/50 hover:glow-orange"
    : isStar(object)
    ? "hover:border-uranium-green/50 hover:glow-uranium"
    : isSmallBody(object) && object.bodyKind === "comet"
    ? "hover:border-radium-teal/50 hover:glow-teal"
    : "hover:border-secondary/50 hover:glow-amber";

  // View page icon hover: match theme of the card
  const iconLinkHover = isExoplanet(object)
    ? "hover:bg-primary/20"
    : isStar(object)
    ? "hover:bg-uranium-green/20"
    : isSmallBody(object) && object.bodyKind === "comet"
    ? "hover:bg-radium-teal/20"
    : "hover:bg-secondary/20";
  const iconHoverText = isExoplanet(object)
    ? "hover:text-primary"
    : isStar(object)
    ? "hover:text-uranium-green"
    : isSmallBody(object) && object.bodyKind === "comet"
    ? "hover:text-radium-teal"
    : "hover:text-secondary";

  // Get first 3-4 key facts
  const displayFacts = object.keyFacts.slice(0, 4);
  const { addObject, isInCompare, isObjectSupported } = useCompare();
  const compareSupported = isObjectSupported(object);
  const compareId = createCompareItem(object, "list")?.id;
  const alreadyInCompare = Boolean(compareId && isInCompare(compareId));
  const isComet = isSmallBody(object) && object.bodyKind === "comet";
  const compareOutlineClass = isComet
    ? "border-radium-teal/30 bg-radium-teal/5 text-radium-teal/85 hover:bg-radium-teal/10 hover:text-radium-teal"
    : isStar(object)
    ? "border-uranium-green/30 bg-uranium-green/5 text-uranium-green/85 hover:bg-uranium-green/10 hover:text-uranium-green"
    : isSmallBody(object)
    ? "border-secondary/30 bg-secondary/5 text-secondary/85 hover:bg-secondary/10 hover:text-secondary"
    : "border-primary/30 bg-primary/5 text-primary/85 hover:bg-primary/10 hover:text-primary";
  const compareActiveClass = isComet
    ? "border-radium-teal/55 bg-radium-teal/15 text-radium-teal hover:bg-radium-teal/20"
    : isStar(object)
    ? "border-uranium-green/55 bg-uranium-green/15 text-uranium-green hover:bg-uranium-green/20"
    : isSmallBody(object)
    ? "border-secondary/55 bg-secondary/15 text-secondary hover:bg-secondary/20"
    : "border-primary/55 bg-primary/15 text-primary hover:bg-primary/20";
  const compareTooltipText = compareSupported
    ? alreadyInCompare
      ? "Already in compare"
      : `Add to compare (max ${MAX_COMPARE_ITEMS})`
    : "Compare is currently unavailable for this object type.";

  // Store current list page URL when clicking to navigate to detail page
  const storeListUrl = () => {
    if (typeof window !== "undefined") {
      const currentUrl = window.location.pathname + window.location.search;
      const storageKey = isExoplanet(object)
        ? EXOPLANETS_LIST_URL_KEY
        : isStar(object)
        ? STARS_LIST_URL_KEY
        : SMALL_BODIES_LIST_URL_KEY;
      sessionStorage.setItem(storageKey, currentUrl);
    }
  };

  // Handle navigation icon click (navigates to detail page, stops propagation in modal mode)
  const handleNavigateClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    storeListUrl();
  };

  const handleCompareClick = (
    e: React.MouseEvent<HTMLButtonElement>,
    source: "object-card-grid" | "object-card-list"
  ) => {
    e.preventDefault();
    e.stopPropagation();
    addObject(object, source);
  };

  // Handle keyboard interaction for modal mode
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (onModalOpen && isCardActivation(e)) {
      e.preventDefault();
      onModalOpen(object);
    }
  };

  // Compact variant for list view - with type-specific column layouts
  if (variant === "compact") {
    // Type-specific data extraction for optimal list display
    const renderExoplanetColumns = () => {
      const exo = object as ExoplanetData;
      const cellClass = "min-w-0 flex flex-col items-center gap-0.5 justify-start";
      return (
        <>
          <div className={cellClass}>
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="text-muted-foreground cursor-help" aria-hidden="true">
                  <Star className="w-3.5 h-3.5" />
                </span>
              </TooltipTrigger>
              <TooltipContent>Host star</TooltipContent>
            </Tooltip>
            <p className="text-xs font-mono text-foreground wrap-anywhere w-full text-center">{exo.hostStar || "—"}</p>
          </div>
          <div className={cellClass}>
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="text-muted-foreground cursor-help" aria-hidden="true">
                  <Circle className="w-3.5 h-3.5" />
                </span>
              </TooltipTrigger>
              <TooltipContent>Radius (Earth radii)</TooltipContent>
            </Tooltip>
            <p className="text-xs font-mono text-foreground wrap-anywhere w-full text-center">
              {exo.radiusEarth ? `${exo.radiusEarth.toFixed(1)} R⊕` : "—"}
            </p>
          </div>
          <div className={cellClass}>
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="text-muted-foreground cursor-help" aria-hidden="true">
                  <Timer className="w-3.5 h-3.5" />
                </span>
              </TooltipTrigger>
              <TooltipContent>Orbital period</TooltipContent>
            </Tooltip>
            <p className="text-xs font-mono text-foreground wrap-anywhere w-full text-center">
              {exo.orbitalPeriodDays ? `${exo.orbitalPeriodDays.toFixed(1)} d` : "—"}
            </p>
          </div>
          <div className={cellClass}>
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="text-muted-foreground cursor-help" aria-hidden="true">
                  <Ruler className="w-3.5 h-3.5" />
                </span>
              </TooltipTrigger>
              <TooltipContent>Distance (pc)</TooltipContent>
            </Tooltip>
            <p className="text-xs font-mono text-foreground wrap-anywhere w-full text-center">
              {exo.distanceParsecs ? `${exo.distanceParsecs.toFixed(0)} pc` : "—"}
            </p>
          </div>
          <div className={cellClass}>
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="text-muted-foreground cursor-help" aria-hidden="true">
                  <Calendar className="w-3.5 h-3.5" />
                </span>
              </TooltipTrigger>
              <TooltipContent>Discovery year</TooltipContent>
            </Tooltip>
            <p className="text-xs font-mono text-foreground wrap-anywhere w-full text-center">{exo.discoveredYear || "—"}</p>
          </div>
        </>
      );
    };

    const renderStarColumns = () => {
      const star = object as StarData;
      const cellClass = "min-w-0 flex flex-col items-center gap-0.5 justify-start";
      return (
        <>
          <div className={cellClass}>
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="text-muted-foreground cursor-help" aria-hidden="true">
                  <Sparkles className="w-3.5 h-3.5" />
                </span>
              </TooltipTrigger>
              <TooltipContent>Spectral class</TooltipContent>
            </Tooltip>
            <p className="text-xs font-mono text-foreground wrap-anywhere w-full text-center">{star.spectralClass || "—"}</p>
          </div>
          <div className={cellClass}>
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="text-muted-foreground cursor-help" aria-hidden="true">
                  <Thermometer className="w-3.5 h-3.5" />
                </span>
              </TooltipTrigger>
              <TooltipContent>Temperature (K)</TooltipContent>
            </Tooltip>
            <p className="text-xs font-mono text-foreground wrap-anywhere w-full text-center">
              {star.starTempK ? `${star.starTempK.toFixed(0)} K` : "—"}
            </p>
          </div>
          <div className={cellClass}>
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="text-muted-foreground cursor-help" aria-hidden="true">
                  <Scale className="w-3.5 h-3.5" />
                </span>
              </TooltipTrigger>
              <TooltipContent>Mass (solar)</TooltipContent>
            </Tooltip>
            <p className="text-xs font-mono text-foreground wrap-anywhere w-full text-center">
              {star.starMassSolar ? `${star.starMassSolar.toFixed(2)} M☉` : "—"}
            </p>
          </div>
          <div className={cellClass}>
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="text-muted-foreground cursor-help" aria-hidden="true">
                  <Globe className="w-3.5 h-3.5" />
                </span>
              </TooltipTrigger>
              <TooltipContent>Planet count</TooltipContent>
            </Tooltip>
            <p className="text-xs font-mono text-foreground wrap-anywhere w-full text-center">{star.planetCount}</p>
          </div>
          <div className={cellClass}>
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="text-muted-foreground cursor-help" aria-hidden="true">
                  <Ruler className="w-3.5 h-3.5" />
                </span>
              </TooltipTrigger>
              <TooltipContent>Distance (pc)</TooltipContent>
            </Tooltip>
            <p className="text-xs font-mono text-foreground wrap-anywhere w-full text-center">
              {star.distanceParsecs ? `${star.distanceParsecs.toFixed(1)} pc` : "—"}
            </p>
          </div>
        </>
      );
    };

    const renderSmallBodyColumns = () => {
      const sb = object as SmallBodyData;
      const cellClass = "min-w-0 flex flex-col items-center gap-0.5 justify-start";
      return (
        <>
          <div className={cellClass}>
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="text-muted-foreground cursor-help" aria-hidden="true">
                  <Orbit className="w-3.5 h-3.5" />
                </span>
              </TooltipTrigger>
              <TooltipContent>Orbit class</TooltipContent>
            </Tooltip>
            <p className="text-xs font-mono text-foreground wrap-anywhere w-full text-center">{sb.orbitClass || "—"}</p>
          </div>
          <div className={cellClass}>
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="text-muted-foreground cursor-help" aria-hidden="true">
                  <Circle className="w-3.5 h-3.5" />
                </span>
              </TooltipTrigger>
              <TooltipContent>Diameter (km)</TooltipContent>
            </Tooltip>
            <p className="text-xs font-mono text-foreground wrap-anywhere w-full text-center">
              {sb.diameterKm ? `${sb.diameterKm.toFixed(1)} km` : "—"}
            </p>
          </div>
          <div className={cellClass}>
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="text-muted-foreground cursor-help" aria-hidden="true">
                  <Gauge className="w-3.5 h-3.5" />
                </span>
              </TooltipTrigger>
              <TooltipContent>Absolute magnitude (H)</TooltipContent>
            </Tooltip>
            <p className="text-xs font-mono text-foreground wrap-anywhere w-full text-center">
              {sb.absoluteMagnitude ? sb.absoluteMagnitude.toFixed(1) : "—"}
            </p>
          </div>
          <div className={cellClass}>
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="text-muted-foreground cursor-help" aria-hidden="true">
                  <Calendar className="w-3.5 h-3.5" />
                </span>
              </TooltipTrigger>
              <TooltipContent>Discovery year</TooltipContent>
            </Tooltip>
            <p className="text-xs font-mono text-foreground wrap-anywhere w-full text-center">{sb.discoveredYear || "—"}</p>
          </div>
        </>
      );
    };

  const compactContent = (
      <Card className={`w-full py-0 bg-card/95 border-border/50 [background-image:radial-gradient(circle_at_top_right,rgba(255,185,120,0.08),transparent_58%)] transition-all duration-300 ${hoverStyles} bezel overflow-hidden min-h-[44px]`}>
        <CardContent className="w-full py-3 px-4 min-h-[44px] flex flex-col md:grid md:grid-cols-[1fr_2fr_1fr] md:items-center justify-center gap-y-2.5 md:gap-y-0 md:gap-x-6">
          {/* Block 1: Name and subtitle (left on md+; on mobile, subtitle next to title) */}
          <div className="min-w-0 overflow-hidden flex flex-row flex-wrap items-baseline gap-x-2">
            <p className={`font-display text-sm font-medium ${nameColorClass} truncate min-w-0`}>
              {object.displayName}
            </p>
            {isExoplanet(object) && object.discoveryMethod && (
              <span className="text-xs text-muted-foreground shrink-0">
                {object.discoveryMethod}
              </span>
            )}
            {isSmallBody(object) && object.aliases.length > 0 && (
              <span className="text-xs text-muted-foreground truncate shrink-0 max-w-32">
                {object.aliases[0]}
              </span>
            )}
          </div>

          {/* Block 2: Data columns (center on md+, grid for consistent spacing) */}
          <div className="w-full md:w-auto min-w-0">
            <div
              className={`grid min-w-0 w-full md:w-auto gap-x-4 sm:gap-x-6 ${
                isSmallBody(object) ? "grid-cols-4" : "grid-cols-5"
              }`}
            >
              {isExoplanet(object) && renderExoplanetColumns()}
              {isStar(object) && renderStarColumns()}
              {isSmallBody(object) && renderSmallBodyColumns()}
            </div>
          </div>

          {/* Block 3: Badges + navigation icon (right on md+) */}
          <div className="flex shrink-0 items-center justify-end gap-2 min-w-0">
            <SaveButton object={object} variant="icon" />
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  size="icon-xs"
                  variant="outline"
                  onClick={(e) => handleCompareClick(e, "object-card-list")}
                  className={cn("h-6 w-6", {
                    [compareActiveClass]: compareSupported && alreadyInCompare,
                    [compareOutlineClass]: compareSupported && !alreadyInCompare,
                    "border-border/60 text-muted-foreground hover:text-foreground":
                      !compareSupported,
                  })}
                  aria-label={compareTooltipText}
                >
                  <GitCompareArrows className="h-3.5 w-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>{compareTooltipText}</TooltipContent>
            </Tooltip>
            {isSmallBody(object) && object.isNeo && (
              <Badge variant="outline" className="text-[10px] border-amber-glow/50 text-amber-glow py-0 px-1.5">
                NEO
              </Badge>
            )}
            {isSmallBody(object) && object.isPha && (
              <Badge variant="destructive" className="text-[10px] py-0 px-1.5">
                PHA
              </Badge>
            )}
            <Badge variant={typeVariant} className={`font-mono text-[10px] py-0 px-1.5 ${typeClassName}`}>
              {typeLabel}
            </Badge>
            {onModalOpen ? (
              <Link
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleNavigateClick}
                className={`p-1 rounded-md opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity hidden md:block ${iconLinkHover}`}
                aria-label={`Go to ${object.displayName} detail page (opens in new tab)`}
              >
                <SquareArrowOutUpRight className={`w-4 h-4 text-muted-foreground transition-colors ${iconHoverText}`} />
              </Link>
            ) : (
              <ChevronRight className={`w-4 h-4 text-muted-foreground transition-colors hidden md:block ${iconHoverText}`} />
            )}
          </div>
        </CardContent>
      </Card>
    );

    // Handle click behavior for compact variant
    if (onModalOpen) {
      return (
        <div
          role="button"
          tabIndex={0}
          onClick={() => {
            onModalOpen(object);
          }}
          onKeyDown={handleKeyDown}
          className="block w-full group cursor-pointer"
        >
          {compactContent}
        </div>
      );
    }

    return (
      <Link href={href} onClick={storeListUrl} className="block w-full group">
        {compactContent}
      </Link>
    );
  }

  // Handle card click - opens modal if onModalOpen provided
  const handleCardClick = () => {
    if (onModalOpen) {
      onModalOpen(object);
    }
  };

  const cardContent = (
    <>
      {/* Navigation icon (only in modal mode) */}
      {onModalOpen && (
        <Link
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleNavigateClick}
          className={`absolute top-3 right-3 z-10 p-1.5 rounded-md bg-background/80 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity ${iconLinkHover}`}
          aria-label={`Go to ${object.displayName} detail page (opens in new tab)`}
        >
          <SquareArrowOutUpRight className={`w-4 h-4 text-muted-foreground transition-colors ${iconHoverText}`} />
        </Link>
      )}

      <CardHeader className="pb-3">
        <div className="flex-1 min-w-0">
          <CardTitle className={`font-display text-lg ${nameColorClass} transition-colors line-clamp-2`}>
            {object.displayName}
          </CardTitle>
          {isSmallBody(object) && object.aliases.length > 0 && (
            <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
              {object.aliases[0]}
            </p>
          )}
        </div>

        {/* Host star for exoplanets */}
        {isExoplanet(object) && object.hostStar && (
          <p className="text-sm text-muted-foreground mt-1 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-secondary" />
            {object.hostStar}
          </p>
        )}
      </CardHeader>

      <CardContent className="pt-0 flex flex-col flex-1 min-h-0">
        {/* Key Facts Grid */}
        <div className="flex-1">
          <div className="pb-4 grid grid-cols-[repeat(auto-fit,minmax(min(100%,7rem),1fr))] gap-x-3 gap-y-2.5">
            {displayFacts.map((fact) => (
              <div
                key={`${fact.label}:${fact.value}:${fact.unit ?? ""}`}
                className="min-w-0 rounded-md border border-border/40 bg-black/15 px-2.5 py-2"
              >
                <p className="text-[11px] uppercase tracking-wide text-muted-foreground flex items-start gap-1.5">
                  {(() => {
                    const FactIcon = getFactIcon(fact.label);
                    return <FactIcon className="h-3.5 w-3.5 shrink-0" />;
                  })()}
                  <span className="min-w-0 wrap-anywhere">{fact.label}</span>
                </p>
                <p className="mt-1 text-sm font-mono text-foreground wrap-anywhere">
                  {fact.value}
                  {fact.unit && (
                    <span className="block text-muted-foreground text-xs">
                      {fact.unit}
                    </span>
                  )}
                </p>
              </div>
            ))}
          </div>
        </div>
      </CardContent>

      {/* Bottom: line separator + discovery year (if any) + badges */}
      <div className="border-t border-border/50 px-6 pt-3 flex flex-wrap items-center gap-2 min-w-0">
        {object.discoveredYear && (
          <p className="text-xs text-muted-foreground">
            Discovered{" "}
            <span className="font-mono text-foreground">
              {object.discoveredYear}
            </span>
          </p>
        )}
        <div className="flex items-center gap-1.5 shrink-0 ml-auto justify-end">
          <SaveButton object={object} variant="icon" />
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                size="icon-xs"
                variant="outline"
                onClick={(e) => handleCompareClick(e, "object-card-grid")}
                className={cn("h-6 w-6", {
                  [compareActiveClass]: compareSupported && alreadyInCompare,
                  [compareOutlineClass]: compareSupported && !alreadyInCompare,
                  "border-border/60 text-muted-foreground hover:text-foreground":
                    !compareSupported,
                })}
                aria-label={compareTooltipText}
              >
                <GitCompareArrows className="h-3.5 w-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent className="max-w-xs">{compareTooltipText}</TooltipContent>
          </Tooltip>
          {isSmallBody(object) && object.isNeo && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Badge variant="outline" className="text-xs border-amber-glow/50 text-amber-glow cursor-help">
                  <Orbit className="w-3 h-3 mr-1" />
                  NEO
                </Badge>
              </TooltipTrigger>
              <TooltipContent className="max-w-xs border-secondary/30">
                {TOOLTIP_CONTENT.NEO}
              </TooltipContent>
            </Tooltip>
          )}
          {isSmallBody(object) && object.isPha && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Badge variant="destructive" className="text-xs cursor-help">
                  <AlertTriangle className="w-3 h-3 mr-1" />
                  PHA
                </Badge>
              </TooltipTrigger>
              <TooltipContent className="max-w-xs border-destructive/30">
                {TOOLTIP_CONTENT.PHA}
              </TooltipContent>
            </Tooltip>
          )}
          <Badge variant={typeVariant} className={`font-mono text-xs ${typeClassName}`}>
            {typeLabel}
          </Badge>
        </div>
      </div>
    </>
  );

  // Modal mode: card click opens modal, icon navigates
  if (onModalOpen) {
    return (
      <div
        role="button"
        tabIndex={0}
        onClick={handleCardClick}
        onKeyDown={handleKeyDown}
        className="block group cursor-pointer"
      >
        <Card className={`h-full bg-card/95 border-border/50 [background-image:radial-gradient(circle_at_top_right,rgba(255,185,120,0.08),transparent_58%)] transition-all duration-300 ${hoverStyles} bezel overflow-hidden relative`}>
          {cardContent}
        </Card>
      </div>
    );
  }

  // Default mode: entire card is a link
  return (
    <Link href={href} onClick={storeListUrl} className="block group">
      <Card className={`h-full bg-card/95 border-border/50 [background-image:radial-gradient(circle_at_top_right,rgba(255,185,120,0.08),transparent_58%)] transition-all duration-300 ${hoverStyles} bezel overflow-hidden relative`}>
        {cardContent}
      </Card>
    </Link>
  );
}

// Loading skeleton for ObjectCard
interface ObjectCardSkeletonProps {
  variant?: ObjectCardVariant;
}

export function ObjectCardSkeleton({ variant = "default" }: ObjectCardSkeletonProps) {
  if (variant === "compact") {
    const compactFactSkeletonKeys = [
      "compact-fact-1",
      "compact-fact-2",
      "compact-fact-3",
      "compact-fact-4",
    ];

    return (
      <Card className="py-0 bg-card border-border/50 bezel overflow-hidden min-h-[44px]">
        <CardContent className="py-3 px-4 min-h-[44px] flex flex-col md:grid md:grid-cols-[1fr_2fr_1fr] md:items-center justify-center gap-y-2.5 md:gap-y-0 md:gap-x-6">
          <div className="min-w-0">
            <div className="h-4 w-32 data-stream rounded" />
            <div className="h-3 w-20 data-stream rounded mt-1" />
          </div>
          <div className="w-full md:w-auto min-w-0">
            <div className="grid grid-cols-4 gap-x-4 sm:gap-x-6 min-w-0 w-full md:w-auto">
              {compactFactSkeletonKeys.map((key) => (
                <div key={key} className="min-w-0 flex flex-col items-center gap-0.5">
                  <div className="h-3 w-8 data-stream rounded" />
                  <div className="h-3 data-stream rounded w-full max-w-14" />
                </div>
              ))}
            </div>
          </div>
          <div className="flex justify-end min-w-0">
            <div className="h-5 w-14 data-stream rounded shrink-0" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-full bg-card border-border/50 bezel overflow-hidden">
      <CardHeader className="pb-3">
        <div className="h-6 w-3/4 data-stream rounded" />
        <div className="h-4 w-1/2 data-stream rounded mt-2" />
      </CardHeader>
      <CardContent className="pt-0">
        <div className="grid grid-cols-2 gap-x-4 gap-y-3">
          {["default-fact-1", "default-fact-2", "default-fact-3", "default-fact-4"].map((key) => (
            <div key={key}>
              <div className="h-3 w-12 data-stream rounded mb-1" />
              <div className="h-4 w-16 data-stream rounded" />
            </div>
          ))}
        </div>
      </CardContent>
      <div className="border-t border-border/50 px-6 py-3 flex items-center justify-end">
        <div className="h-5 w-16 data-stream rounded" />
      </div>
    </Card>
  );
}
