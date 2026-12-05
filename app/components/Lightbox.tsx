"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Media from "./Media";

type LightboxProps = {
  images: string[];
  title: string;
  index: number;
  onIndexChange: (index: number) => void;
  onClose: () => void;
};

/** How long a slide takes to settle after a drag, arrow or key press. */
const SLIDE_MS = 320;
/** Share of the screen width a drag must cover to change image... */
const DISTANCE_THRESHOLD = 0.15;
/** ...unless it's a quick flick faster than this (px per ms). */
const FLICK_VELOCITY = 0.4;

/**
 * Full-screen carousel. The current image sits in the middle with its
 * neighbours just off screen either side, so dragging (mouse) or swiping
 * (touch) pulls the next one in under your finger. It loops at both ends.
 */
export default function Lightbox({
  images,
  title,
  index,
  onIndexChange,
  onClose,
}: LightboxProps) {
  const count = images.length;
  const stageRef = useRef<HTMLDivElement>(null);
  /** How far the slides are pulled sideways, in px. */
  const [offset, setOffset] = useState(0);
  /** True while sliding into place, when the offset is eased instead of followed. */
  const [settling, setSettling] = useState(false);
  const settlingRef = useRef(false);
  /** Set by a drag so the click that ends it doesn't close the carousel. */
  const draggedRef = useRef(false);

  const wrapIndex = useCallback(
    (i: number) => ((i % count) + count) % count,
    [count]
  );

  const width = () => stageRef.current?.clientWidth ?? window.innerWidth;

  /** Ease the slides to `to`, then run `done` once they've arrived. */
  const settle = useCallback((to: number, done?: () => void) => {
    settlingRef.current = true;
    setSettling(true);
    setOffset(to);
    window.setTimeout(() => {
      done?.();
      setOffset(0);
      setSettling(false);
      settlingRef.current = false;
    }, SLIDE_MS);
  }, []);

  const go = useCallback(
    (direction: 1 | -1) => {
      if (count < 2 || settlingRef.current) return;
      settle(-direction * width(), () => onIndexChange(wrapIndex(index + direction)));
    },
    [count, index, onIndexChange, settle, wrapIndex]
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowLeft") go(-1);
      if (event.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, go]);

  const onPointerDown = (event: React.PointerEvent) => {
    if (event.button !== 0) return;
    // A press while a slide is still moving is ignored, and mustn't count
    // as a click on the backdrop either.
    if (settlingRef.current) {
      draggedRef.current = true;
      return;
    }
    if (count < 2) return;
    // Stops the browser starting a text selection or image drag.
    if (event.pointerType === "mouse") event.preventDefault();

    const startX = event.clientX;
    let lastX = startX;
    let lastTime = performance.now();
    let velocity = 0;
    draggedRef.current = false;
    document.documentElement.classList.add("lightbox-dragging");

    const onMove = (move: PointerEvent) => {
      const dx = move.clientX - startX;
      if (!draggedRef.current && Math.abs(dx) < 5) return;
      draggedRef.current = true;
      const now = performance.now();
      velocity = (move.clientX - lastX) / Math.max(now - lastTime, 1);
      lastX = move.clientX;
      lastTime = now;
      setOffset(dx);
    };

    const onUp = (up: PointerEvent) => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      document.documentElement.classList.remove("lightbox-dragging");
      if (!draggedRef.current) return;

      const dx = up.clientX - startX;
      const far = Math.abs(dx) > width() * DISTANCE_THRESHOLD;
      const flick = Math.abs(velocity) > FLICK_VELOCITY;
      if (far || flick) {
        const direction = (flick ? -Math.sign(velocity) : -Math.sign(dx)) as
          | 1
          | -1;
        settle(-direction * width(), () =>
          onIndexChange(wrapIndex(index + direction))
        );
      } else {
        settle(0);
      }
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  };

  /** Clicking the dark area closes; clicking an image or ending a drag doesn't. */
  const onStageClick = (event: React.MouseEvent) => {
    if (draggedRef.current) {
      draggedRef.current = false;
      return;
    }
    const tag = (event.target as HTMLElement).tagName;
    if (tag !== "IMG" && tag !== "VIDEO") onClose();
  };

  const slides = count < 2 ? [0] : [-1, 0, 1];

  return (
    <div className="fixed inset-0 z-[100] bg-black/90 text-white">
      <div
        ref={stageRef}
        onPointerDown={onPointerDown}
        onClick={onStageClick}
        onDragStart={(event) => event.preventDefault()}
        className="lightbox-stage absolute inset-0 touch-none select-none overflow-hidden"
      >
        <div
          className="absolute inset-0"
          style={{
            transform: `translate3d(${offset}px, 0, 0)`,
            transition: settling
              ? `transform ${SLIDE_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`
              : "none",
          }}
        >
          {slides.map((relative) => {
            const i = wrapIndex(index + relative);
            return (
              <div
                key={relative}
                className="absolute inset-0 flex items-center justify-center p-4 md:p-12"
                style={{ transform: `translateX(${relative * 100}%)` }}
                aria-hidden={relative !== 0 || undefined}
              >
                <Media
                  src={images[i]}
                  alt={`${title} - Image ${i + 1}`}
                  optimizeWidth={1920}
                  loading="eager"
                  className="h-auto max-h-full w-auto max-w-full object-contain"
                />
              </div>
            );
          })}
        </div>
      </div>

      <button
        onClick={onClose}
        aria-label="Close"
        className="absolute top-4 right-4 z-10 text-2xl leading-none md:top-6 md:right-6"
      >
        ×
      </button>

      {count > 1 && (
        <>
          <button
            onClick={() => go(-1)}
            aria-label="Previous image"
            className="absolute top-1/2 left-2 z-10 hidden -translate-y-1/2 px-3 py-2 text-3xl leading-none md:left-6 md:block"
          >
            ‹
          </button>
          <button
            onClick={() => go(1)}
            aria-label="Next image"
            className="absolute top-1/2 right-2 z-10 hidden -translate-y-1/2 px-3 py-2 text-3xl leading-none md:right-6 md:block"
          >
            ›
          </button>
          <div className="pointer-events-none absolute bottom-4 left-1/2 z-10 -translate-x-1/2 text-white/70 md:bottom-6">
            {index + 1} / {count}
          </div>
        </>
      )}
    </div>
  );
}
