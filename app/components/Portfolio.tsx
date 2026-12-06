"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { sortedProjects, type Project } from "../data/projects";
import { projectImages } from "../lib/projectImages";
import Lightbox from "./Lightbox";
import Media from "./Media";

const LINKS = [
  { label: "Email", href: "mailto:naninf.work@gmail.com" },
  { label: "IG", href: "https://www.instagram.com/nan____inf/" },
  { label: "X", href: "https://x.com/nt__ns" },
  {
    label: "CV",
    href: "https://drive.google.com/file/d/1KPDohm-_RfX1UokEPrMhu2JRlBBkNl2l/view?usp=sharing",
  },
];

/**
 * On desktop the project columns are rendered three times side by side.
 * The rail is kept within the middle copy (give or take half a set), and
 * whenever it drifts out it's shifted by exactly one set width, which looks
 * identical, so scrolling never reaches an end.
 */
const COPIES = [0, 1, 2];
const MIDDLE = 1;

// One live media query, read on every scroll, instead of a new one each time.
let desktopQuery: MediaQueryList | null = null;
const isDesktop = () =>
  (desktopQuery ??= window.matchMedia("(min-width: 768px)")).matches;

/** Keeps a project's scroll inside its second set of images (see ProjectColumn). */
function wrapLoop(scroller: HTMLElement) {
  const size = Number(scroller.dataset.loopSize) || 0;
  if (!size) return;
  const key = scroller.dataset.loopAxis === "x" ? "scrollLeft" : "scrollTop";
  if (scroller[key] < size) scroller[key] += size;
  else if (scroller[key] >= size * 2) scroller[key] -= size;
}

/**
 * One project. On desktop it's a column that scrolls down; on mobile it's a
 * row that scrolls sideways. Either way its images are repeated along that
 * axis the same way the columns are repeated across the rail: the scroll
 * position is kept within the second set and shifted by one set whenever it
 * leaves, so it scrolls forever in both directions. Enough sets are
 * rendered that the second one plus a screenful always fits.
 */
function ProjectColumn({
  project,
  primary,
  register,
  onScrolled,
  onImageClick,
}: {
  project: Project;
  /** The copy screen readers, keyboards and phones use. */
  primary: boolean;
  register: (el: HTMLElement | null) => void;
  onScrolled: (el: HTMLElement) => void;
  onImageClick: (images: string[], index: number) => void;
}) {
  const images = projectImages(project);
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const firstSetRef = useRef<HTMLDivElement>(null);
  const previousRef = useRef<{ vertical: boolean; size: number } | null>(null);
  const [loop, setLoop] = useState({ vertical: true, size: 0, repeats: 3 });

  // Measure one set of images along the scrolling axis, and how many sets
  // fill the screen.
  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    const set = firstSetRef.current;
    if (!scroller || !set) return;

    const measure = () => {
      const vertical = isDesktop();
      const size = vertical ? set.offsetHeight : set.offsetWidth;
      const view = vertical ? scroller.clientHeight : scroller.clientWidth;
      const repeats = size ? Math.max(3, Math.ceil(2 + view / size)) : 3;
      setLoop((current) =>
        current.vertical === vertical &&
        current.size === size &&
        current.repeats === repeats
          ? current
          : { vertical, size, repeats }
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(set);
    observer.observe(scroller);
    return () => observer.disconnect();
  }, []);

  // Start at the second set, and keep the same spot when the size changes.
  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || !loop.size) return;
    scroller.dataset.loopSize = String(loop.size);
    scroller.dataset.loopAxis = loop.vertical ? "y" : "x";

    const key = loop.vertical ? "scrollTop" : "scrollLeft";
    const other = loop.vertical ? "scrollLeft" : "scrollTop";
    const previous = previousRef.current;
    scroller[other] = 0;
    scroller[key] =
      previous && previous.vertical === loop.vertical
        ? loop.size + ((scroller[key] - previous.size) / previous.size) * loop.size
        : loop.size;
    wrapLoop(scroller);
    previousRef.current = { vertical: loop.vertical, size: loop.size };
  }, [loop]);

  return (
    <section
      aria-hidden={!primary || undefined}
      // Only one copy shows on mobile, where projects stack as rows.
      className={`relative md:h-dvh md:w-[var(--col)] md:flex-shrink-0 ${
        primary ? "" : "hidden md:block"
      }`}
    >

      <div
        ref={(el) => {
          scrollerRef.current = el;
          register(el);
        }}
        onScroll={(event) => {
          wrapLoop(event.currentTarget);
          onScrolled(event.currentTarget);
        }}
        className="no-scrollbar flex h-[40dvh] overflow-x-auto overflow-y-hidden md:block md:h-full md:overflow-x-hidden md:overflow-y-auto"
      >
        {Array.from({ length: loop.repeats }, (_, set) => (
          <div
            key={set}
            ref={set === 0 ? firstSetRef : undefined}
            aria-hidden={set > 0 || undefined}
            className="flex h-full flex-shrink-0 md:block md:h-auto"
          >
            {images.map((src, index) => {
              return (
                <button
                  key={src}
                  onClick={() => onImageClick(images, index)}
                  tabIndex={primary && set === 0 ? undefined : -1}
                  className="block h-full flex-shrink-0 hover:opacity-100 md:h-auto md:w-full"
                >
                  <Media
                    src={src}
                    alt={`${project.title} - Image ${index + 1}`}
                    optimizeWidth={828}
                    className="block h-full w-auto max-w-none md:h-auto md:w-full"
                  />
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </section>
  );
}

/** Description and client, shown when a project is opened in the list. */
function ProjectInfo({ project }: { project: Project }) {
  return (
    <div className="flex flex-col gap-3">
      {project.description && <p>{project.description}</p>}
      {project.client && (
        <p>
          Client:{" "}
          <a
            href={project.client.url}
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            {project.client.name}
          </a>
        </p>
      )}
    </div>
  );
}

export default function Portfolio() {
  const projects = sortedProjects();
  const [active, setActive] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<{
    title: string;
    images: string[];
    index: number;
  } | null>(null);

  const railRef = useRef<HTMLDivElement>(null);
  /** Every rendered column, keyed `${copy}:${slug}`. */
  const columnRefs = useRef<Record<string, HTMLElement | null>>({});
  const animationRef = useRef<number | null>(null);
  const draggedRef = useRef(false);

  /** Width of one copy of the columns; measured on resize, not every scroll. */
  const setWidthRef = useRef(0);
  const setWidth = () => {
    const rail = railRef.current;
    return rail ? rail.scrollWidth / COPIES.length : 0;
  };

  /** Moves the rail back into the middle copy if it has drifted out of it. */
  const wrap = () => {
    const rail = railRef.current;
    const width = setWidthRef.current;
    if (!rail || !width || !isDesktop()) return;
    if (rail.scrollLeft < width * 0.5) rail.scrollLeft += width;
    else if (rail.scrollLeft > width * 1.5) rail.scrollLeft -= width;
  };

  // Start on the first project of the middle copy, and stay in the middle
  // when the window is resized.
  useLayoutEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    setWidthRef.current = setWidth();
    if (isDesktop()) rail.scrollLeft = setWidthRef.current;

    let lastWidth = setWidthRef.current;
    const observer = new ResizeObserver(() => {
      const width = setWidth();
      setWidthRef.current = width;
      if (lastWidth && width && isDesktop()) {
        rail.scrollLeft = (rail.scrollLeft / lastWidth) * width;
      }
      lastWidth = width;
      wrap();
    });
    observer.observe(rail);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(
    () => () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    },
    []
  );

  /**
   * Smooth horizontal scroll that cooperates with the wrapping: it moves by
   * a distance rather than to a position, so a wrap mid-way doesn't derail it.
   */
  const scrollRailBy = (distance: number) => {
    const rail = railRef.current;
    if (!rail) return;
    if (animationRef.current) cancelAnimationFrame(animationRef.current);

    const duration = 600;
    const start = performance.now();
    let moved = 0;
    const step = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const target = distance * eased;
      rail.scrollLeft += target - moved;
      moved = target;
      wrap();
      animationRef.current = t < 1 ? requestAnimationFrame(step) : null;
    };
    animationRef.current = requestAnimationFrame(step);
  };

  const select = (slug: string) => {
    const next = active === slug ? null : slug;
    setActive(next);
    if (!next) return;

    const rail = railRef.current;
    if (!rail) return;

    if (!isDesktop()) {
      const row = columnRefs.current[`${MIDDLE}:${slug}`];
      if (!row) return;
      // The row sits inside a section, which is what's on the rail.
      rail.scrollTo({
        top: (row.parentElement ?? row).offsetTop,
        behavior: "smooth",
      });
      rewind(row);
      return;
    }

    // Go to whichever copy of the project is nearest.
    let best = Infinity;
    let nearest: HTMLElement | null = null;
    for (const copy of COPIES) {
      const column = columnRefs.current[`${copy}:${slug}`];
      if (!column) continue;
      // The scroller sits inside the column, which is what's on the rail.
      const distance =
        (column.parentElement ?? column).offsetLeft - rail.scrollLeft;
      if (Math.abs(distance) < Math.abs(best)) {
        best = distance;
        nearest = column;
      }
    }
    if (!nearest) return;
    scrollRailBy(best);

    // The other copies follow through syncColumn.
    rewind(nearest);
  };

  /** Back to the first image: the start of whichever set of images is closest. */
  const rewind = (scroller: HTMLElement) => {
    const size = Number(scroller.dataset.loopSize) || 0;
    const sideways = scroller.dataset.loopAxis === "x";
    const current = sideways ? scroller.scrollLeft : scroller.scrollTop;
    const target = size ? Math.round(current / size) * size : 0;
    scroller.scrollTo({
      [sideways ? "left" : "top"]: target,
      behavior: "smooth",
    });
  };

  /** Keeps every copy of a column at the same height, so a wrap is invisible. */
  const syncColumn = (slug: string, from: HTMLElement) => {
    if (!isDesktop()) return;
    for (const copy of COPIES) {
      const column = columnRefs.current[`${copy}:${slug}`];
      if (column && column !== from && column.scrollTop !== from.scrollTop) {
        column.scrollTop = from.scrollTop;
      }
    }
  };

  /** Click-and-drag to scroll the rail sideways (touch already swipes). */
  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    const rail = railRef.current;
    if (!rail || event.pointerType !== "mouse" || event.button !== 0) return;
    if (!isDesktop()) return;

    event.preventDefault();
    if (animationRef.current) cancelAnimationFrame(animationRef.current);
    const startX = event.clientX;
    let lastX = startX;
    draggedRef.current = false;
    document.documentElement.classList.add("rail-dragging");

    const onMove = (move: PointerEvent) => {
      if (!draggedRef.current && Math.abs(move.clientX - startX) < 5) return;
      draggedRef.current = true;
      rail.scrollLeft -= move.clientX - lastX;
      lastX = move.clientX;
      wrap();
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      document.documentElement.classList.remove("rail-dragging");
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  };

  /** A drag ends in a click; don't let it open the lightbox. */
  const onClickCapture = (event: React.MouseEvent) => {
    if (draggedRef.current) {
      event.stopPropagation();
      event.preventDefault();
      draggedRef.current = false;
    }
  };

  return (
    // Mobile: a bar of at most half the screen on top, projects scrolling
    // in the rest. Desktop: a quarter on the left, projects on the right.
    <div className="flex h-dvh flex-col overflow-hidden md:grid md:grid-cols-[var(--col)_1fr]">
      {/* Logo, about, links, project list. */}
      <aside className="no-scrollbar flex max-h-[50dvh] flex-shrink-0 flex-col overflow-y-auto p-[10px] md:h-dvh md:max-h-none">
        {/* Side by side on mobile, stacked on desktop. */}
        <div className="flex items-start gap-3 md:flex-col md:gap-0">
          <a href="/" className="block w-fit flex-shrink-0 md:w-full">
            <img
              src="/signature.png"
              alt="Nathan Garcia"
              className="h-auto w-[90px] md:w-full"
            />
          </a>

          <p className="max-w-[44ch] md:mt-3">
            is a graphic designer based in Calgary, Alberta working across
            brand identity, digital and physical assets for artists,
            festivals, and organizations. Currently finishing a Bachelor in
            Computer Information Systems at Mount Royal University.
          </p>
        </div>

        <nav className="mt-3 flex flex-wrap gap-x-4 gap-y-1 uppercase underline">
          {LINKS.map(({ label, href }) => {
            const external = href.startsWith("http");
            return (
              <a
                key={label}
                href={href}
                {...(external && {
                  target: "_blank",
                  rel: "noopener noreferrer",
                })}
              >
                {label}
              </a>
            );
          })}
        </nav>

        <ol className="mt-6 md:mt-12">
          {projects.map((project) => {
            const open = active === project.slug;
            return (
              <li key={project.id}>
                <button
                  onClick={() => select(project.slug)}
                  aria-expanded={open}
                  className={`flex w-full justify-between gap-4 py-[2px] text-left ${
                    active && !open ? "opacity-30" : ""
                  }`}
                >
                  <span>{project.title}</span>
                  <span className="flex-shrink-0">{project.year}</span>
                </button>
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: "easeInOut" }}
                      className="overflow-hidden"
                    >
                      <div className="pt-2 pb-5">
                        <ProjectInfo project={project} />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ol>

        <footer className="mt-auto hidden pt-12 md:block">
          ©{new Date().getFullYear()} Nathan Garcia
        </footer>
      </aside>

      {/* Right three quarters: one quarter-width column per project, looping. */}
      <div
        ref={railRef}
        onScroll={wrap}
        onPointerDown={onPointerDown}
        onClickCapture={onClickCapture}
        onDragStart={(event) => event.preventDefault()}
        className="project-rail no-scrollbar relative min-h-0 flex-1 select-none overflow-y-auto md:flex md:h-dvh md:overflow-x-auto md:overflow-y-hidden"
      >
        {COPIES.map((copy) =>
          projects.map((project) => {
            const key = `${copy}:${project.slug}`;
            return (
              <ProjectColumn
                key={key}
                project={project}
                primary={copy === MIDDLE}
                register={(el) => {
                  columnRefs.current[key] = el;
                }}
                onScrolled={(el) => syncColumn(project.slug, el)}
                onImageClick={(images, index) =>
                  setLightbox({ title: project.title, images, index })
                }
              />
            );
          })
        )}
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
    </div>
  );
}
