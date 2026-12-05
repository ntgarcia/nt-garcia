/**
 * Source images are full-resolution exports (often several thousand px wide).
 * Route them through Next's image optimizer so the browser downloads a
 * copy sized for how small they're actually displayed. `width` must be one
 * of Next's default deviceSizes: 640, 750, 828, 1080, 1200, 1920, 2048, 3840.
 */
const VIDEO_EXTENSIONS = [".mp4", ".m4v", ".mov", ".webm"];

/** Gallery entries can be videos as well as images. */
export function isVideo(src: string): boolean {
  const lower = src.toLowerCase();
  return VIDEO_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

export function optimizedSrc(src: string, width: number, quality = 75): string {
  // The optimizer only handles images; videos are served as they are.
  if (isVideo(src)) return src;

  // Animated GIFs are served unresized by Next's optimizer anyway, so skip
  // the round-trip and link straight to the original file.
  if (src.toLowerCase().endsWith(".gif")) return src;

  const params = new URLSearchParams({
    url: src,
    w: String(width),
    q: String(quality),
  });
  return `/_next/image?${params.toString()}`;
}
