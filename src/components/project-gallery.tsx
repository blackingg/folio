"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import type { ProjectImage } from "@/data/projects";
import { cn } from "@/lib/utils";

const arrow =
  "absolute top-1/2 hidden size-9 -translate-y-1/2 items-center justify-center rounded-full border bg-background/90 shadow-sm transition-opacity hover:bg-background disabled:opacity-30 sm:flex";

/**
 * A project's screenshots, one at a time. The strip is a native scroll-snap
 * scroller, so a finger or trackpad moves it without any script; the arrows
 * and thumbnails only ever scroll it.
 */
export function ProjectGallery({
  images,
  title,
}: {
  images: readonly ProjectImage[];
  title: string;
}) {
  const stripRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const many = images.length > 1;

  const goTo = (i: number) => {
    const strip = stripRef.current;
    if (!strip || i < 0 || i > images.length - 1) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    strip.scrollTo({
      left: i * strip.clientWidth,
      behavior: reduced ? "auto" : "smooth",
    });
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!many || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
    e.preventDefault();
    goTo(current + (e.key === "ArrowRight" ? 1 : -1));
  };

  return (
    <section
      aria-label={`${title} images`}
      onKeyDown={onKeyDown}
      className="space-y-3"
    >
      <div className="relative">
        <div
          ref={stripRef}
          tabIndex={many ? 0 : undefined}
          onScroll={(e) => {
            const { scrollLeft, clientWidth } = e.currentTarget;
            setCurrent(Math.round(scrollLeft / clientWidth));
          }}
          className="flex snap-x snap-mandatory overflow-x-auto rounded-xl border bg-muted [scrollbar-width:none] focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-scrollbar]:hidden"
        >
          {images.map((image, i) => (
            <div
              key={image.src}
              className="relative aspect-square w-full shrink-0 snap-center sm:aspect-[3/2]"
            >
              <Image
                src={image.src}
                alt={image.alt}
                fill
                priority={i === 0}
                sizes="(min-width: 768px) 720px, 100vw"
                className="object-contain"
              />
            </div>
          ))}
        </div>

        {many && (
          <>
            <button
              type="button"
              aria-label="Previous image"
              disabled={current === 0}
              onClick={() => goTo(current - 1)}
              className={cn(arrow, "left-3")}
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              aria-label="Next image"
              disabled={current === images.length - 1}
              onClick={() => goTo(current + 1)}
              className={cn(arrow, "right-3")}
            >
              <ChevronRight className="size-4" />
            </button>
          </>
        )}
      </div>

      {many && (
        <div className="flex items-center gap-2">
          <div className="flex min-w-0 flex-1 gap-2 overflow-x-auto p-1">
            {images.map((image, i) => (
              <button
                key={image.src}
                type="button"
                aria-label={`Show image ${i + 1}: ${image.alt}`}
                aria-current={i === current}
                onClick={() => goTo(i)}
                className={cn(
                  "relative h-14 w-20 shrink-0 overflow-hidden rounded-md bg-muted transition-opacity",
                  i === current
                    ? "ring-2 ring-foreground"
                    : "opacity-60 hover:opacity-100",
                )}
              >
                <Image
                  src={image.src}
                  alt=""
                  fill
                  sizes="80px"
                  className="object-cover object-top"
                />
              </button>
            ))}
          </div>
          <p className="shrink-0 text-sm tabular-nums text-neutral-500">
            {current + 1} / {images.length}
          </p>
        </div>
      )}
    </section>
  );
}
