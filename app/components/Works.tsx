"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { sortedProjects, type Project } from "../data/projects";
import { optimizedSrc } from "../lib/imageUrl";
import { projectImages } from "../lib/projectImages";
import Lightbox from "./Lightbox";

/** Project pages aren't ready yet — flip this on once they are. */
const PROJECT_LINKS_ENABLED = false;

/** Descriptions are hidden for now — flip this on to show them under each title. */
const PROJECT_DESCRIPTIONS_ENABLED = false;

const ProjectRow = ({
  project,
  onImageClick,
}: {
  project: Project;
  onImageClick: (images: string[], index: number) => void;
}) => {
  const images = projectImages(project);
  const rowRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollState = () => {
    const el = rowRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    updateScrollState();
    const el = rowRef.current;
    if (!el) return;

    const resizeObserver = new ResizeObserver(updateScrollState);
    resizeObserver.observe(el);
    window.addEventListener("resize", updateScrollState);
    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", updateScrollState);
    };
  }, [images]);

  // Set when a drag moved far enough that the click at the end of it
  // shouldn't open the lightbox.
  const draggedRef = useRef(false);

  /** Click-and-drag scrolling for mouse users; touch already swipes natively. */
  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    const el = rowRef.current;
    if (!el || event.pointerType !== "mouse" || event.button !== 0) return;

    // Stops the browser starting a text selection or native drag, which
    // would flash the normal arrow cursor mid-drag.
    event.preventDefault();
    const startX = event.clientX;
    const startScroll = el.scrollLeft;
    draggedRef.current = false;
    // Keep the hand cursor for the whole press, even if the mouse leaves
    // the row or the browser re-checks what's under it while scrolling.
    document.documentElement.classList.add("row-dragging");

    const onMove = (move: PointerEvent) => {
      const dx = move.clientX - startX;
      if (!draggedRef.current && Math.abs(dx) < 5) return;
      if (!draggedRef.current) {
        draggedRef.current = true;
        // Follow the mouse exactly instead of easing (scroll-smooth).
        el.style.scrollBehavior = "auto";
      }
      el.scrollLeft = startScroll - dx;
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      el.style.scrollBehavior = "";
      document.documentElement.classList.remove("row-dragging");
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  };

  const onClickCapture = (event: React.MouseEvent) => {
    if (draggedRef.current) {
      event.stopPropagation();
      event.preventDefault();
      draggedRef.current = false;
    }
  };

  const scrollByAmount = (direction: 1 | -1) => {
    const el = rowRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <div className="py-6 border-t border-black/10">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mb-3">
        {PROJECT_LINKS_ENABLED ? (
          <Link
            href={`/projects/${project.slug}`}
            className="text-base font-medium text-black hover:opacity-70 transition-opacity"
          >
            {project.title}
          </Link>
        ) : (
          <h3 className="text-base font-medium text-black">{project.title}</h3>
        )}
        {project.tags.length > 0 && (
          <ul className="flex flex-wrap gap-1.5">
            {project.tags.map((tag) => (
              <li
                key={tag}
                className="rounded-full border border-black/20 px-2.5 py-0.5 text-sm leading-none text-[#666666]"
              >
                {tag}
              </li>
            ))}
          </ul>
        )}
      </div>

      {PROJECT_DESCRIPTIONS_ENABLED && project.description && (
        <p className="mb-3 max-w-2xl text-[#666666] leading-relaxed">
          {project.description}
        </p>
      )}

      <div className="project-carousel relative">
        <div
          ref={rowRef}
          onScroll={updateScrollState}
          onPointerDown={onPointerDown}
          onClickCapture={onClickCapture}
          // Some browsers still start a native drag or text selection from
          // mousedown, which swaps in the arrow cursor; block both.
          onMouseDown={(event) => event.preventDefault()}
          onDragStart={(event) => event.preventDefault()}
          className="no-scrollbar flex gap-1 overflow-x-auto scroll-smooth select-none"
        >
          {images.map((src, index) => (
            <button
              key={index}
              onClick={() => onImageClick(images, index)}
              className="flex-shrink-0"
            >
              <img
                src={optimizedSrc(src, 828)}
                alt={project.title}
                onLoad={updateScrollState}
                draggable={false}
                className="h-[260px] sm:h-[360px] md:h-[480px] w-auto object-cover"
                loading="lazy"
              />
            </button>
          ))}
        </div>

        {canScrollLeft && (
          <button
            onClick={() => scrollByAmount(-1)}
            aria-label="Scroll images left"
            className="absolute left-0 top-1/2 -translate-y-1/2 h-9 w-9 flex items-center justify-center bg-white/90 border border-black/10 text-black hover:opacity-70 transition-opacity"
          >
            ‹
          </button>
        )}
        {canScrollRight && (
          <button
            onClick={() => scrollByAmount(1)}
            aria-label="Scroll images right"
            className="absolute right-0 top-1/2 -translate-y-1/2 h-9 w-9 flex items-center justify-center bg-white/90 border border-black/10 text-black hover:opacity-70 transition-opacity"
          >
            ›
          </button>
        )}
      </div>

    </div>
  );
};

export default function Works() {
  const projects = sortedProjects();
  const [lightbox, setLightbox] = useState<{
    title: string;
    images: string[];
    index: number;
  } | null>(null);

  return (
    <section id="works" className="py-6">
      <div className="border-b border-black/10">
        {projects.map((project) => (
          <ProjectRow
            key={project.id}
            project={project}
            onImageClick={(images, index) =>
              setLightbox({ title: project.title, images, index })
            }
          />
        ))}
      </div>

      {lightbox && (
        <Lightbox
          images={lightbox.images}
          title={lightbox.title}
          index={lightbox.index}
          onIndexChange={(index) =>
            setLightbox((current) => (current ? { ...current, index } : current))
          }
          onClose={() => setLightbox(null)}
        />
      )}
    </section>
  );
}
