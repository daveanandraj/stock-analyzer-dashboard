"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Search, Star, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Home", icon: BarChart3 },
  { href: "/search", label: "Analyze", icon: Search },
  { href: "/watchlist", label: "Watch", icon: Star },
  { href: "/settings", label: "Settings", icon: Settings },
] as const;

export function MobileNav() {
  const path = usePathname();

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 flex border-t border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
      {NAV.map(({ href, label, icon: Icon }) => {
        const active =
          href === "/" ? path === "/" : path.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex flex-1 flex-col items-center gap-1 py-3 text-xs font-medium transition-colors",
              active
                ? "text-emerald-500"
                : "text-muted-foreground",
            )}
          >
            <Icon className="h-5 w-5" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
