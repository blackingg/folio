"use client";

import { ChevronLeft, GalleryVertical, LayoutGrid } from "lucide-react";
import Link from "next/link";
import { useEffect, useLayoutEffect, useState } from "react";
import {
  ViscoseCarousel,
  type ViscoseProject,
} from "@/components/viscose/viscose-carousel";
import { cn } from "@/lib/utils";

type View = "wheel" | "grid";
const VIEWS = [
  { id: "wheel", label: "Wheel", icon: GalleryVertical },
  { id: "grid", label: "Grid", icon: LayoutGrid },
] as const;
const VIEW_KEY = "projects-view";

// Before paint on the client, so coming back to the grid neither flashes the
// wheel nor loses the scroll position; a no-op on the server.
const useBeforePaint =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * The full portfolio — every project, no pagination — as one wheel, or as a
 * plain grid for anyone who would rather scan than turn it.
 *
 * Breaks out of the layout's centred max-w-3xl column: an arc boxed into 720px
 * is a list with a curve, not a slice of something bigger going past. body has
 * overflow-x-hidden, so 100vw cannot open a horizontal scrollbar.
 *
 * The grid arrives as `children`, and is also the no-WebGL fallback.
 * It comes in as a node because ProjectCard renders an icon per link, which
 * cannot cross the server/client boundary as a prop.
 */
export function ProjectsExplorer({
  projects,
  children,
}: {
  projects: readonly ViscoseProject[];
  children: React.ReactNode;
}) {
  const [view, setView] = useState<View>("wheel");

  // Remembered for the visit, so "back" from a project returns to the same view.
  useBeforePaint(() => {
    try {
      if (sessionStorage.getItem(VIEW_KEY) === "grid") setView("grid");
    } catch {}
  }, []);

  const choose = (next: View) => {
    setView(next);
    try {
      sessionStorage.setItem(VIEW_KEY, next);
    } catch {}
  };

  return (
    <div
      className={cn(
        "relative left-1/2 -mt-12 flex w-screen -translate-x-1/2 flex-col sm:-mt-24",
        view === "wheel" && "-mb-20 h-[100svh] sm:-mb-32",
      )}
    >
      <header className="flex shrink-0 items-center justify-between px-6 pt-6 sm:px-10 sm:pt-8">
        <Link
          href="/"
          className="group inline-flex items-center gap-2 text-sm text-neutral-600 transition-colors hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
        >
          <ChevronLeft className="size-4 transition-transform group-hover:-translate-x-1" />
          Back to overview
        </Link>
        <div
          role="group"
          aria-label="View"
          className="flex rounded-full border p-0.5"
        >
          {VIEWS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={view === id}
              onClick={() => choose(id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                view === id
                  ? "bg-foreground text-background"
                  : "text-neutral-500 hover:text-foreground",
              )}
            >
              <Icon className="size-3.5" />
              {label}
            </button>
          ))}
        </div>
      </header>

      {view === "grid" ? (
        <div className="mx-auto w-full max-w-3xl px-6 pt-10">{children}</div>
      ) : (
        <ViscoseCarousel
          projects={projects}
          heading="All Projects"
          layout="full"
          // Not a loop: wrapping hides where the list ends, so there is no way
          // to tell you have seen everything.
          loop={false}
          // No FullPageScroll here, so the ring takes the wheel itself.
          className="min-h-0 flex-1 touch-none pb-16"
          fallback={
            <div className="mx-auto h-full max-w-3xl overflow-y-auto px-6 pb-28">
              {children}
            </div>
          }
        />
      )}
    </div>
  );
}
