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
 * while it's on screen, since the galleries repeat every entry several times.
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
      />
    );
  }

  return (
    <img
      src={optimizedSrc(src, optimizeWidth)}
      alt={alt}
      width={size?.[0]}
      height={size?.[1]}
      className={className}
      loading={loading}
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
}: {
  src: string;
  label: string;
  width?: number;
  height?: number;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.preload = "auto";
          // Muted autoplay is allowed everywhere; ignore a refused play().
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { rootMargin: "200px" }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      src={src}
      aria-label={label}
      width={width}
      height={height}
      // Keeps the reserved shape before the video has loaded.
      style={width && height ? { aspectRatio: `${width} / ${height}` } : undefined}
      className={`object-cover ${className ?? ""}`}
      muted
      loop
      playsInline
      preload="none"
      disablePictureInPicture
      draggable={false}
    />
  );
}
