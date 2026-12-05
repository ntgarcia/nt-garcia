"use client";

import { useEffect, useRef } from "react";
import { isVideo, optimizedSrc } from "../lib/imageUrl";
import { imageSize } from "../lib/projectImages";

type MediaProps = {
  src: string;
  alt: string;
  /** Width to ask the image optimizer for (ignored for videos). */
  optimizeWidth: number;
  className?: string;
  loading?: "lazy" | "eager";
};

/**
 * One gallery entry: an image, or a silent looping video that plays only
 * while it's near the screen.
 */
export default function Media({
  src,
  alt,
  optimizeWidth,
  className,
  loading = "lazy",
}: MediaProps) {
  const size = imageSize(src);

  if (isVideo(src)) {
    return (
      <GalleryVideo
        src={src}
        label={alt}
        width={size?.[0]}
        height={size?.[1]}
        className={className}
        eager={loading === "eager"}
      />
    );
  }

  return (
    <img
      src={optimizedSrc(src, optimizeWidth)}
      alt={alt}
      width={size?.[0]}
      height={size?.[1]}
      // Transparent images (PNG logos) sit on white, even on the dark carousel.
      className={`bg-white ${className ?? ""}`}
      loading={loading}
      decoding="async"
      draggable={false}
    />
  );
}

function GalleryVideo({
  src,
  label,
  width,
  height,
  className,
  eager,
}: {
  src: string;
  label: string;
  width?: number;
  height?: number;
  className?: string;
  /** Load and play straight away (the carousel) rather than when near the screen. */
  eager: boolean;
}) {
  const ref = useRef<HTMLVideoElement>(null);

  // The galleries repeat every entry many times, and browsers only allow so
  // many videos loaded at once, so a video gets its file only while it's
  // near the screen and gives it back when it scrolls away. The element
  // itself stays, keeping its shape in the layout.
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    // React doesn't reliably set the muted attribute; autoplay needs it.
    video.muted = true;
    if (eager) {
      video.play().catch(() => {});
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!video.getAttribute("src")) video.src = src;
          video.play().catch(() => {});
        } else if (video.getAttribute("src")) {
          video.pause();
          video.removeAttribute("src");
          video.load();
        }
      },
      { rootMargin: "400px" }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [src, eager]);

  return (
    <video
      ref={ref}
      src={eager ? src : undefined}
      aria-label={label}
      width={width}
      height={height}
      // Keeps the reserved shape while there's no file loaded.
      style={width && height ? { aspectRatio: `${width} / ${height}` } : undefined}
      className={`bg-black/5 object-cover ${className ?? ""}`}
      muted
      loop
      playsInline
      autoPlay={eager}
      preload={eager ? "auto" : "none"}
      disablePictureInPicture
      draggable={false}
    />
  );
}
