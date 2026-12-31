"use client";

import Link from "next/link";
import { BookOpen, Circle, CircleDot, CloudLightning, Crosshair, Flame, Menu, Star } from "lucide-react";
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { THEMES } from "@/lib/theme";

const destinations = [
  { href: "/learn", label: "Field guides", icon: BookOpen, color: "text-primary" },
  { href: "/exoplanets", label: "Exoplanets", icon: Circle, color: THEMES.exoplanets.text },
  { href: "/stars", label: "Stars", icon: Star, color: THEMES.stars.text },
  { href: "/small-bodies", label: "Small Bodies", icon: CircleDot, color: THEMES["small-bodies"].text },
  { href: "/close-approaches", label: "Close Approaches", icon: Crosshair, color: THEMES["close-approaches"].text },
  { href: "/fireballs", label: "Fireballs", icon: Flame, color: THEMES.fireballs.text },
  { href: "/space-weather", label: "Space Weather", icon: CloudLightning, color: THEMES["space-weather"].text },
];

export function MobileNavigation() {
  return (
    <Dialog>
      <DialogTrigger className="inline-flex min-h-11 items-center gap-2 rounded-md px-2 font-display text-sm text-foreground hover:bg-muted focus-visible:outline-primary lg:hidden">
        <Menu className="size-5 text-primary" aria-hidden />
        Menu
      </DialogTrigger>
      <DialogContent aria-describedby={undefined} className="max-h-[90dvh] max-w-[min(24rem,calc(100dvw-2rem))] gap-3 overflow-y-auto p-5 sm:max-w-sm [&>button[data-slot=dialog-close]]:size-11 [&>button[data-slot=dialog-close]]:grid [&>button[data-slot=dialog-close]]:place-items-center">
        <DialogTitle className="pr-10 font-display text-foreground">Explore</DialogTitle>
        <nav aria-label="Explore" className="grid divide-y divide-border">
          {destinations.map(({ href, label, icon: Icon, color }) => (
            <DialogClose key={href} asChild>
              <Link href={href} prefetch={false} className="flex min-h-12 items-center gap-3 rounded-sm px-2 font-display text-sm hover:bg-muted focus-visible:outline-primary">
                <Icon className={`size-5 ${color}`} aria-hidden />
                {label}
              </Link>
            </DialogClose>
          ))}
        </nav>
      </DialogContent>
    </Dialog>
  );
}
